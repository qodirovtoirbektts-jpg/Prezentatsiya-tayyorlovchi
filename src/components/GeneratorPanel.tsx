import React, { useState } from 'react';
import { AlertCircle, Loader2, Wand2 } from 'lucide-react';
import type {
  GeneratePresentationInput,
  PresentationLanguage,
  PresentationStyle,
  PresentationThemeId,
} from '../types/presentation';
import { THEME_MAP, validateGenerationRequest } from '../utils/deckLogic';

interface GeneratorPanelProps {
  currentTheme: PresentationThemeId;
  onChangeTheme: (theme: PresentationThemeId) => void;
  onGenerate: (input: GeneratePresentationInput) => Promise<void>;
  isGenerating: boolean;
  errorMessage: string | null;
}

const EXAMPLE_TOPICS = [
  "Sun'iy intellektning tibbiyotdagi o'rni",
  "O'zbekistonda ekologik turizmni rivojlantirish",
  "Kichik biznes uchun raqamli marketing strategiyasi",
];

export const GeneratorPanel: React.FC<GeneratorPanelProps> = ({
  currentTheme,
  onChangeTheme,
  onGenerate,
  isGenerating,
  errorMessage,
}) => {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [slideCount, setSlideCount] = useState<number>(8);
  const [language, setLanguage] = useState<PresentationLanguage>('uz');
  const [style, setStyle] = useState<PresentationStyle>('business');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateGenerationRequest({
      topic,
      audience,
      slideCount,
      language,
      style,
      theme: currentTheme,
    });

    if (!validation.valid) {
      setLocalError(validation.error ?? "Mavzu kiritishda xatolik.");
      return;
    }

    setLocalError(null);
    await onGenerate(validation.normalized);
  };

  const displayError = localError || errorMessage;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Mavzu bo‘yicha prezentatsiya yaratish
        </h2>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          Istalgan mavzuni kiriting — tizim mantiqiy tuzilma, slayd matnlari va ma’ruzachi izohlarini tayyorlaydi.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="topic-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Taqdimot mavzusi
          </label>
          <textarea
            id="topic-input"
            rows={3}
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder="Masalan: O'zbekistonda yashil energetika va quyosh stansiyalari istiqboli"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EXAMPLE_TOPICS.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setTopic(ex);
                  setLocalError(null);
                }}
                className="text-[11px] text-slate-600 hover:text-slate-900 underline underline-offset-2 text-left"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="audience-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Maqsadli auditoriya
          </label>
          <input
            id="audience-input"
            type="text"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="Masalan: Talabalar, investorlar yoki rahbarlar"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="language-select"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Til
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as PresentationLanguage)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="uz">O‘zbekcha</option>
              <option value="en">English</option>
              <option value="ru">Русский</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="slide-count-select"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Slaydlar soni
            </label>
            <select
              id="slide-count-select"
              value={slideCount}
              onChange={(e) => setSlideCount(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none"
            >
              <option value={5}>5 ta slayd</option>
              <option value={8}>8 ta slayd</option>
              <option value={10}>10 ta slayd</option>
              <option value={12}>12 ta slayd</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="style-select"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Taqdimot uslubi
          </label>
          <select
            id="style-select"
            value={style}
            onChange={(e) => setStyle(e.target.value as PresentationStyle)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="business">Biznes va strategiya</option>
            <option value="academic">Akademik / O‘quv</option>
            <option value="pitch">Startap Pitch Deck</option>
            <option value="creative">Ijodiy hikoya</option>
          </select>
        </div>

        {displayError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 flex items-start gap-2 text-xs text-rose-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{displayError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Slaydlar tayyorlanmoqda...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" aria-hidden="true" />
              <span>Prezentatsiya yaratish</span>
            </>
          )}
        </button>
      </form>

      <div className="pt-5 border-t border-slate-200">
        <p className="text-xs font-medium text-slate-700 mb-2.5">Dizayn mavzusi</p>
        <div className="grid grid-cols-2 gap-2">
          {Object.values(THEME_MAP).map((t) => {
            const active = t.id === currentTheme;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTheme(t.id)}
                className={`p-2.5 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="w-4 h-4 rounded border border-slate-300 shrink-0"
                    style={{ backgroundColor: t.slideBg }}
                  />
                  <span
                    className="w-4 h-4 rounded shrink-0"
                    style={{ backgroundColor: t.accentBg }}
                  />
                </div>
                <p className="text-xs font-semibold text-slate-900 truncate">{t.name}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
