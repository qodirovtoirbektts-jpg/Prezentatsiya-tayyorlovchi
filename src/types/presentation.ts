export type SlideLayout =
  | 'title'
  | 'agenda'
  | 'two-column'
  | 'metrics'
  | 'timeline'
  | 'closing';

export type PresentationThemeId =
  | 'editorial-light'
  | 'midnight-slate'
  | 'forest-sage'
  | 'royal-cobalt';

export type PresentationLanguage = 'uz' | 'en' | 'ru';

export type PresentationStyle = 'academic' | 'business' | 'pitch' | 'creative';

export interface SlideMetric {
  label: string;
  value: string;
  detail: string;
}

export interface SlideColumn {
  heading: string;
  points: string[];
}

export interface SlideStep {
  phase: string;
  title: string;
  description: string;
}

export interface Slide {
  id: string;
  layout: SlideLayout;
  kicker: string;
  title: string;
  subtitle: string;
  bullets: string[];
  leftColumn?: SlideColumn;
  rightColumn?: SlideColumn;
  metrics?: SlideMetric[];
  steps?: SlideStep[];
  notes: string;
}

export interface PresentationDeck {
  id: string;
  topic: string;
  title: string;
  subtitle: string;
  audience: string;
  language: PresentationLanguage;
  style: PresentationStyle;
  theme: PresentationThemeId;
  createdAt: string;
  updatedAt: string;
  slides: Slide[];
}

export interface GeneratePresentationInput {
  topic: string;
  audience?: string;
  slideCount?: number;
  language?: PresentationLanguage;
  style?: PresentationStyle;
  theme?: PresentationThemeId;
}

export interface ThemeTokens {
  id: PresentationThemeId;
  name: string;
  description: string;
  slideBg: string;
  surfaceBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  accentBg: string;
  accentText: string;
  accentHex: string;
  slideBgHex: string;
  surfaceBgHex: string;
  borderHex: string;
  textPrimaryHex: string;
  textSecondaryHex: string;
  isDark: boolean;
  displayFont: 'serif' | 'sans';
}
