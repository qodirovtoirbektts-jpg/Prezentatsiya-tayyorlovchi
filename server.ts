// Lokal ishga tushirish uchun server: `npm run dev` (Vite bilan) yoki `npm start` (dist papkasidan).
// Vercelʼda bu fayl ishlatilmaydi — u yerda api/ papkasidagi funksiyalar ishlaydi.
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { generatePresentation, refineSlide } from './lib/presentationService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

async function createAppServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ai: Boolean(process.env.GEMINI_API_KEY) });
  });
  app.post('/api/presentations/generate', async (req, res) => {
    const r = await generatePresentation(req.body);
    res.status(r.status).json(r.json);
  });
  app.post('/api/presentations/refine-slide', async (req, res) => {
    const r = await refineSlide(req.body);
    res.status(r.status).json(r.json);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server: http://localhost:${PORT}`);
  });
}

createAppServer().catch((err) => {
  console.error('Serverni ishga tushirib boʻlmadi:', err);
  process.exit(1);
});
