# Taqdimot Studio

Mavzu yozasiz — Gemini sunʼiy intellekti tuzilgan prezentatsiya tayyorlaydi. Slaydlarni tahrirlash, tartibini oʻzgartirish, namoyish rejimi va PPTX yoki PDF qilib yuklab olish mumkin. Matn oʻzbek, ingliz yoki rus tilida boʻladi.

## Imkoniyatlar

- Mavzu, auditoriya, til, slaydlar soni va uslub boʻyicha taqdimot yaratish (Gemini).
- Bitta slaydni koʻrsatma bilan qayta yozdirish («qisqaroq qil», «raqamlar qoʻsh»).
- Olti xil slayd turi: muqova, reja, ikki ustun, koʻrsatkichlar, bosqichlar, yakuniy.
- Toʻrtta dizayn mavzusi, maʼruzachi izohlari, slayd-shou rejimi.
- PPTX yuklab olish (pptxgenjs), PDF — brauzerda chop etish orqali.
- Tayyor shablonlar — Gemini kalitisiz ham ishlaydi.

## Ishga tushirish

Node.js 20.19 yoki undan yangi versiya kerak.

```bash
npm install
cp .env.example .env    # GEMINI_API_KEY ni yozing
npm run dev             # http://localhost:3000
```

Boshqa buyruqlar: `npm run build` (dist papkasiga), `npm start` (dist papkasidan ishga tushirish), `npm run lint` (tiplarni tekshirish), `npm test` (deckLogic testlari).

## Tuzilishi

- `src/` — React ilova (Vite, Tailwind)
- `lib/presentationService.ts` — Gemini bilan ishlaydigan umumiy mantiq
- `api/` — Vercel serverless funksiyalari (`/api/presentations/generate`, `/api/presentations/refine-slide`, `/api/health`)
- `server.ts` — lokal ishga tushirish uchun Express server

## Vercelʼga joylash

- **Root Directory** — boʻsh (repo ildizi), **Framework** — Vite. Qolgan sozlamalar `vercel.json` faylida.
- **Environment Variables** boʻlimiga `GEMINI_API_KEY` qoʻshing. Kalit boʻlmasa, sayt ochiladi va shablonlar ishlaydi, faqat yangi taqdimot yaratishda «kalit sozlanmagan» xabari chiqadi.
