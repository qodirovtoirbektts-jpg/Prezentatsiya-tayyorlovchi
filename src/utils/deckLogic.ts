import type {
  GeneratePresentationInput,
  PresentationDeck,
  PresentationLanguage,
  PresentationStyle,
  PresentationThemeId,
  Slide,
  SlideLayout,
  ThemeTokens,
} from '../types/presentation';

export const VALID_LAYOUTS: SlideLayout[] = [
  'title',
  'agenda',
  'two-column',
  'metrics',
  'timeline',
  'closing',
];

export const VALID_THEMES: PresentationThemeId[] = [
  'editorial-light',
  'midnight-slate',
  'forest-sage',
  'royal-cobalt',
];

export const THEME_MAP: Record<PresentationThemeId, ThemeTokens> = {
  'editorial-light': {
    id: 'editorial-light',
    name: 'Klassik Tahririyat',
    description: 'Oq qogʻoz foni, serif sarlavha va toʻq siyoh aksenti',
    slideBg: '#FFFFFF',
    surfaceBg: '#F8FAFC',
    borderColor: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accentBg: '#1E293B',
    accentText: '#FFFFFF',
    accentHex: '1E293B',
    slideBgHex: 'FFFFFF',
    surfaceBgHex: 'F8FAFC',
    borderHex: 'E2E8F0',
    textPrimaryHex: '0F172A',
    textSecondaryHex: '475569',
    isDark: false,
    displayFont: 'serif',
  },
  'midnight-slate': {
    id: 'midnight-slate',
    name: 'Tungi Shifer',
    description: 'Chuqur toʻq fon va oltin-och rangli kontrast',
    slideBg: '#0F172A',
    surfaceBg: '#1E293B',
    borderColor: '#334155',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    accentBg: '#38BDF8',
    accentText: '#0F172A',
    accentHex: '38BDF8',
    slideBgHex: '0F172A',
    surfaceBgHex: '1E293B',
    borderHex: '334155',
    textPrimaryHex: 'F8FAFC',
    textSecondaryHex: 'CBD5E1',
    isDark: true,
    displayFont: 'sans',
  },
  'forest-sage': {
    id: 'forest-sage',
    name: 'Zumrad Oʻrmon',
    description: 'Yengil kulrang-oq fon va chuqur zumrad aksent',
    slideBg: '#F7FAF8',
    surfaceBg: '#ECF3EE',
    borderColor: '#D1E0D6',
    textPrimary: '#112218',
    textSecondary: '#3F5648',
    accentBg: '#14532D',
    accentText: '#FFFFFF',
    accentHex: '14532D',
    slideBgHex: 'F7FAF8',
    surfaceBgHex: 'ECF3EE',
    borderHex: 'D1E0D6',
    textPrimaryHex: '112218',
    textSecondaryHex: '3F5648',
    isDark: false,
    displayFont: 'serif',
  },
  'royal-cobalt': {
    id: 'royal-cobalt',
    name: 'Qirollik Kobalt',
    description: 'Toza oq fon va biznes kobalt koʻk aksenti',
    slideBg: '#FFFFFF',
    surfaceBg: '#EFF6FF',
    borderColor: '#DBEAFE',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    accentBg: '#1D4ED8',
    accentText: '#FFFFFF',
    accentHex: '1D4ED8',
    slideBgHex: 'FFFFFF',
    surfaceBgHex: 'EFF6FF',
    borderHex: 'DBEAFE',
    textPrimaryHex: '0F172A',
    textSecondaryHex: '334155',
    isDark: false,
    displayFont: 'sans',
  },
};

export function getThemeTokens(themeId: PresentationThemeId): ThemeTokens {
  return THEME_MAP[themeId] ?? THEME_MAP['editorial-light'];
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalized: {
    topic: string;
    audience: string;
    slideCount: number;
    language: PresentationLanguage;
    style: PresentationStyle;
    theme: PresentationThemeId;
  };
}

export function validateGenerationRequest(input: GeneratePresentationInput): ValidationResult {
  const topic = (input.topic ?? '').trim();
  const audience = (input.audience ?? '').trim() || 'Umumiy auditoriya';
  const rawCount = Number(input.slideCount ?? 8);
  const slideCount = Number.isFinite(rawCount)
    ? Math.min(15, Math.max(4, Math.round(rawCount)))
    : 8;
  const language: PresentationLanguage =
    input.language === 'en' || input.language === 'ru' || input.language === 'uz'
      ? input.language
      : 'uz';
  const style: PresentationStyle =
    input.style === 'academic' ||
    input.style === 'business' ||
    input.style === 'pitch' ||
    input.style === 'creative'
      ? input.style
      : 'business';
  const theme: PresentationThemeId = VALID_THEMES.includes(
    input.theme as PresentationThemeId
  )
    ? (input.theme as PresentationThemeId)
    : 'editorial-light';

  if (topic.length < 3) {
    return {
      valid: false,
      error: "Iltimos, kamida 3 ta belgidan iborat taqdimot mavzusini kiriting.",
      normalized: { topic, audience, slideCount, language, style, theme },
    };
  }

  if (topic.length > 300) {
    return {
      valid: false,
      error: "Mavzu matni juda uzun (maksimum 300 ta belgi).",
      normalized: { topic, audience, slideCount, language, style, theme },
    };
  }

  return {
    valid: true,
    normalized: { topic, audience, slideCount, language, style, theme },
  };
}

export function makeSlideId(index: number): string {
  return `slide-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;
}

export function normalizeSlide(raw: Partial<Slide>, index: number): Slide {
  const layout: SlideLayout = VALID_LAYOUTS.includes(raw.layout as SlideLayout)
    ? (raw.layout as SlideLayout)
    : index === 0
      ? 'title'
      : 'agenda';

  const bullets = Array.isArray(raw.bullets)
    ? raw.bullets.map((b) => String(b ?? '').trim()).filter(Boolean).slice(0, 6)
    : [];

  const metrics = Array.isArray(raw.metrics)
    ? raw.metrics
        .map((m) => ({
          label: String(m?.label ?? '').trim() || 'Koʻrsatkich',
          value: String(m?.value ?? '').trim() || '0%',
          detail: String(m?.detail ?? '').trim(),
        }))
        .slice(0, 4)
    : undefined;

  const steps = Array.isArray(raw.steps)
    ? raw.steps
        .map((s, idx) => ({
          phase: String(s?.phase ?? '').trim() || `0${idx + 1}`,
          title: String(s?.title ?? '').trim() || 'Bosqich',
          description: String(s?.description ?? '').trim(),
        }))
        .slice(0, 5)
    : undefined;

  const leftColumn = raw.leftColumn
    ? {
        heading: String(raw.leftColumn.heading ?? '').trim() || 'Asosiy jihat',
        points: Array.isArray(raw.leftColumn.points)
          ? raw.leftColumn.points.map((p) => String(p ?? '').trim()).filter(Boolean).slice(0, 5)
          : [],
      }
    : undefined;

  const rightColumn = raw.rightColumn
    ? {
        heading: String(raw.rightColumn.heading ?? '').trim() || 'Amaliy yechim',
        points: Array.isArray(raw.rightColumn.points)
          ? raw.rightColumn.points.map((p) => String(p ?? '').trim()).filter(Boolean).slice(0, 5)
          : [],
      }
    : undefined;

  return {
    id: raw.id && String(raw.id).trim() ? String(raw.id) : makeSlideId(index),
    layout,
    kicker: String(raw.kicker ?? '').trim(),
    title: String(raw.title ?? '').trim() || `Slayd ${index + 1}`,
    subtitle: String(raw.subtitle ?? '').trim(),
    bullets,
    leftColumn,
    rightColumn,
    metrics,
    steps,
    notes: String(raw.notes ?? '').trim(),
  };
}

export function normalizeDeck(
  raw: Partial<PresentationDeck>,
  fallback: {
    topic: string;
    audience: string;
    language: PresentationLanguage;
    style: PresentationStyle;
    theme: PresentationThemeId;
  }
): PresentationDeck {
  const now = new Date().toISOString();
  const slides = Array.isArray(raw.slides) && raw.slides.length > 0
    ? raw.slides.map((s, i) => normalizeSlide(s, i))
    : [createBlankSlide(0, fallback.topic)];

  return {
    id: raw.id && String(raw.id).trim() ? String(raw.id) : `deck-${Date.now()}`,
    topic: String(raw.topic ?? fallback.topic).trim(),
    title: String(raw.title ?? fallback.topic).trim(),
    subtitle: String(raw.subtitle ?? '').trim(),
    audience: String(raw.audience ?? fallback.audience).trim(),
    language: fallback.language,
    style: fallback.style,
    theme: fallback.theme,
    createdAt: raw.createdAt || now,
    updatedAt: now,
    slides,
  };
}

export function createBlankSlide(index: number, title?: string): Slide {
  return {
    id: makeSlideId(index),
    layout: index === 0 ? 'title' : 'agenda',
    kicker: `Boʻlim ${String(index + 1).padStart(2, '0')}`,
    title: title || `Yangi slayd ${index + 1}`,
    subtitle: "Asosiy gʻoya va qisqa izohni bu yerga yozing.",
    bullets: [
      "Birinchi asosiy fikr va dalil",
      "Ikkinchi muhim tahlil nuqtasi",
      "Uchinchi amaliy xulosa",
    ],
    leftColumn: {
      heading: "Hozirgi holat",
      points: ["Asosiy muammo yoki imkoniyat", "Muhim kuzatuv"],
    },
    rightColumn: {
      heading: "Tavsiya etilgan yechim",
      points: ["Aniq harakat rejasi", "Kutilayotgan natija"],
    },
    metrics: [
      { label: "Oʻsish surʼati", value: "+42%", detail: "Yillik koʻrsatkich" },
      { label: "Samaradorlik", value: "3.4x", detail: "Vaqt tejalishi" },
      { label: "Qamrov", value: "120K", detail: "Faol foydalanuvchilar" },
    ],
    steps: [
      { phase: "01", title: "Tahlil", description: "Boshlangʻich maʼlumotlarni yigʻish" },
      { phase: "02", title: "Loyihalash", description: "Asosiy strategiyani tuzish" },
      { phase: "03", title: "Joriy etish", description: "Natijalarni amaliyotga tatbiq etish" },
    ],
    notes: "Ushbu slaydni taqdimot davomida qisqacha izohlab bering.",
  };
}

export function reorderSlides(slides: Slide[], fromIndex: number, toIndex: number): Slide[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= slides.length ||
    toIndex >= slides.length ||
    fromIndex === toIndex
  ) {
    return slides;
  }
  const next = [...slides];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function duplicateSlideAt(slides: Slide[], index: number): Slide[] {
  if (index < 0 || index >= slides.length) return slides;
  const source = slides[index];
  const copy: Slide = {
    ...source,
    id: makeSlideId(index + 1),
    title: `${source.title} (nusxa)`,
    bullets: [...source.bullets],
    leftColumn: source.leftColumn
      ? { ...source.leftColumn, points: [...source.leftColumn.points] }
      : undefined,
    rightColumn: source.rightColumn
      ? { ...source.rightColumn, points: [...source.rightColumn.points] }
      : undefined,
    metrics: source.metrics ? source.metrics.map((m) => ({ ...m })) : undefined,
    steps: source.steps ? source.steps.map((s) => ({ ...s })) : undefined,
  };
  const next = [...slides];
  next.splice(index + 1, 0, copy);
  return next;
}

export function deleteSlideAt(slides: Slide[], index: number): Slide[] {
  if (slides.length <= 1 || index < 0 || index >= slides.length) {
    return slides;
  }
  return slides.filter((_, i) => i !== index);
}
