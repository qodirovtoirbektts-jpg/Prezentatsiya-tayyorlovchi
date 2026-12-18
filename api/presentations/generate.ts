import { generatePresentation } from '../../lib/presentationService.js';

// Vercel serverless funksiyasi: POST /api/presentations/generate
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Faqat POST soʻrovi qabul qilinadi.' });
    return;
  }
  const result = await generatePresentation(req.body);
  res.status(result.status).json(result.json);
}
