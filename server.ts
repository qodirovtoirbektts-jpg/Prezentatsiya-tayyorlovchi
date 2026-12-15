import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import {
  normalizeDeck,
  normalizeSlide,
  validateGenerationRequest,
} from './src/utils/deckLogic';
import type { PresentationLanguage, Slide } from './src/types/presentation';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY topilmadi. Iltimos, Settings > Secrets bo‘limida API kalitni tekshiring.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const LANGUAGE_LABELS: Record<PresentationLanguage, string> = {
  uz: "O'zbek tili (lotin yozuvi, adabiy va ravon uslubda)",
  en: 'English (clear, executive presentation tone)',
  ru: 'Русский язык (деловой и грамотный стиль)',
};

const SLIDE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    layout: {
      type: Type.STRING,
      description:
        "Must be one of: 'title', 'agenda', 'two-column', 'metrics', 'timeline', 'closing'",
    },
    kicker: {
      type: Type.STRING,
      description: 'Short 1-3 word section label above the title.',
    },
    title: {
      type: Type.STRING,
      description: 'Concise, high-impact slide headline (max 10 words).',
    },
    subtitle: {
      type: Type.STRING,
      description: 'One clear sentence summarizing the slide insight.',
    },
    bullets: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Used for 'title', 'agenda', and 'closing' layouts. 3-5 crisp, scannable points.",
    },
    leftColumn: {
      type: Type.OBJECT,
      properties: {
        heading: { type: Type.STRING },
        points: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      description: "Used when layout is 'two-column'.",
    },
    rightColumn: {
      type: Type.OBJECT,
      properties: {
        heading: { type: Type.STRING },
        points: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      description: "Used when layout is 'two-column'.",
    },
    metrics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.STRING },
          detail: { type: Type.STRING },
        },
      },
      description: "Used when layout is 'metrics'. Provide 3 concise metrics.",
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
        },
      },
      description: "Used when layout is 'timeline'. Provide 3-4 chronological steps.",
    },
    notes: {
      type: Type.STRING,
      description: 'Helpful speaker notes (2-3 sentences) for presenting this slide.',
    },
  },
  required: ['layout', 'kicker', 'title', 'subtitle', 'bullets', 'notes'],
};

const DECK_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    subtitle: { type: Type.STRING },
    slides: {
      type: Type.ARRAY,
      items: SLIDE_SCHEMA,
    },
  },
  required: ['title', 'subtitle', 'slides'],
};

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 503, message: msg };
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID') || msg.includes('403')) {
    return {
      status: 403,
      message:
        "Gemini API kaliti yaroqsiz yoki ruxsat berilmagan. Iltimos, Settings > Secrets panelidan tekshiring.",
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message:
        "So'rovlar limiti vaqtincha tugadi. Bir oz kutib qayta urinib ko'ring.",
    };
  }
  return {
    status: 500,
    message: `Prezentatsiya yaratishda xatolik yuz berdi: ${msg}`,
  };
}

async function createAppServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/presentations/generate', async (req, res) => {
    const validation = validateGenerationRequest(req.body ?? {});
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { topic, audience, slideCount, language, style, theme } =
      validation.normalized;

    try {
      const ai = getGeminiClient();
      const langInstruction = LANGUAGE_LABELS[language];

      const prompt = [
        `Create a complete, high-impact ${slideCount}-slide presentation deck on the topic: "${topic}".`,
        `Target audience: ${audience}.`,
        `Presentation style: ${style}.`,
        `Output language: ${langInstruction}. Every single text field (titles, subtitles, bullets, metrics, steps, speaker notes) MUST be written naturally in this language.`,
        `Design rules:`,
        `1. Slide 1 MUST use layout 'title'.`,
        `2. Slide 2 SHOULD use layout 'agenda' outlining the deck structure.`,
        `3. Vary the middle slides purposefully across 'two-column', 'metrics', 'timeline', and 'agenda' so the deck feels thoughtfully designed and never repetitive.`,
        `4. Final slide MUST use layout 'closing' with key takeaways and next steps.`,
        `5. Keep headlines crisp (under 10 words), bullets scannable (no walls of text), and speaker notes practical for a live presenter.`,
        `6. Populate the matching structured fields for each layout ('leftColumn'/'rightColumn' for 'two-column', 'metrics' for 'metrics', 'steps' for 'timeline', 'bullets' for 'title'/'agenda'/'closing').`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a world-class presentation strategist and editorial slide designer. Produce accurate, structured, persuasive slide content tailored to the requested language and audience.',
          responseMimeType: 'application/json',
          responseSchema: DECK_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Model bo‘sh javob qaytardi.');
      }

      const parsed = JSON.parse(rawText);
      const deck = normalizeDeck(parsed, {
        topic,
        audience,
        language,
        style,
        theme,
      });

      res.json({ deck });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/presentations/refine-slide', async (req, res) => {
    const slide = req.body?.slide as Partial<Slide> | undefined;
    const instruction = String(req.body?.instruction ?? '').trim();
    const deckTitle = String(req.body?.deckTitle ?? '').trim();
    const language = (req.body?.language ?? 'uz') as PresentationLanguage;

    if (!slide || !instruction) {
      res.status(400).json({
        error: "Slayd ma'lumotlari va yaxshilash bo'yicha ko'rsatma talab qilinadi.",
      });
      return;
    }

    try {
      const ai = getGeminiClient();
      const langInstruction = LANGUAGE_LABELS[language] ?? LANGUAGE_LABELS.uz;

      const prompt = [
        `Presentation title: "${deckTitle}"`,
        `Language: ${langInstruction}`,
        `User refinement instruction: "${instruction}"`,
        `Current slide JSON:\n${JSON.stringify(slide)}`,
        `Return the improved slide matching the JSON schema while keeping the same clarity and conciseness.`,
      ].join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You refine individual presentation slides according to user feedback while preserving crisp editorial structure.',
          responseMimeType: 'application/json',
          responseSchema: SLIDE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Model bo‘sh javob qaytardi.');
      }

      const parsed = JSON.parse(rawText);
      const updated = normalizeSlide(
        { ...parsed, id: slide.id },
        0
      );

      res.json({ slide: updated });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createAppServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
