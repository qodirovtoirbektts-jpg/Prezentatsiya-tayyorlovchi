// GET /api/health — server ishlayaptimi va Gemini kaliti sozlanganmi
export default function handler(_req: any, res: any) {
  res.status(200).json({ ok: true, ai: Boolean(process.env.GEMINI_API_KEY) });
}
