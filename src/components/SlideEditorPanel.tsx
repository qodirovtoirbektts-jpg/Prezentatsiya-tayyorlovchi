import React, { useState } from 'react';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import type { Slide, SlideLayout } from '../types/presentation';

interface SlideEditorPanelProps {
  slide: Slide;
  slideIndex: number;
  onChangeSlide: (updated: Slide) => void;
  onRefineSlide: (instruction: string) => Promise<void>;
  isRefining: boolean;
  refineError: string | null;
}

const LAYOUT_OPTIONS: { value: SlideLayout; label: string }[] = [
  { value: 'title', label: 'Muqova (Title)' },
  { value: 'agenda', label: 'Reja / Ro‘yxat' },
  { value: 'two-column', label: 'Ikki ustunli qiyos' },
  { value: 'metrics', label: 'Ko‘rsatkichlar (Metrics)' },
  { value: 'timeline', label: 'Bosqichlar (Timeline)' },
  { value: 'closing', label: 'Yakuniy xulosa' },
];

export const SlideEditorPanel: React.FC<SlideEditorPanelProps> = ({
  slide,
  slideIndex,
  onChangeSlide,
  onRefineSlide,
  isRefining,
  refineError,
}) => {
  const [instruction, setInstruction] = useState('');

  const handleLayoutChange = (nextLayout: SlideLayout) => {
    const updated: Slide = { ...slide, layout: nextLayout };
    if (nextLayout === 'two-column' && (!updated.leftColumn || !updated.rightColumn)) {
      updated.leftColumn = updated.leftColumn ?? {
        heading: 'Asosiy jihat',
        points: ['Birinchi nuqta', 'Ikkinchi nuqta'],
      };
      updated.rightColumn = updated.rightColumn ?? {
        heading: 'Tavsiya etilgan yechim',
        points: ['Birinchi yechim', 'Ikkinchi yechim'],
      };
    }
    if (nextLayout === 'metrics' && (!updated.metrics || updated.metrics.length === 0)) {
      updated.metrics = [
        { label: 'O‘sish', value: '+35%', detail: 'Yillik natija' },
        { label: 'Samaradorlik', value: '2.5x', detail: 'Tezlik oshishi' },
        { label: 'Qamrov', value: '10K+', detail: 'Foydalanuvchilar' },
      ];
    }
    if (nextLayout === 'timeline' && (!updated.steps || updated.steps.length === 0)) {
      updated.steps = [
        { phase: '01', title: 'Tayyorgarlik', description: 'Asosiy tahlil va reja' },
        { phase: '02', title: 'Amaliyot', description: 'Pilot loyihani ishga tushirish' },
        { phase: '03', title: 'Natija', description: 'Tizimli kengaytirish' },
      ];
    }
    onChangeSlide(updated);
  };

  const handleRefineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed) return;
    await onRefineSlide(trimmed);
    setInstruction('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          {slideIndex + 1}-slaydni tahrirlash
        </h2>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          #{String(slideIndex + 1).padStart(2, '0')}
        </span>
      </div>

      <div>
        <label
          htmlFor="slide-layout-select"
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          Slayd maketi
        </label>
        <select
          id="slide-layout-select"
          value={slide.layout}
          onChange={(e) => handleLayoutChange(e.target.value as SlideLayout)}
          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        >
          {LAYOUT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="slide-kicker-input"
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          Yuqori sarlavha (Kicker)
        </label>
        <input
          id="slide-kicker-input"
          type="text"
          value={slide.kicker}
          onChange={(e) => onChangeSlide({ ...slide, kicker: e.target.value })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="slide-title-input"
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          Slayd sarlavhasi
        </label>
        <input
          id="slide-title-input"
          type="text"
          value={slide.title}
          onChange={(e) => onChangeSlide({ ...slide, title: e.target.value })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="slide-subtitle-input"
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          Qisqa tavsif
        </label>
        <textarea
          id="slide-subtitle-input"
          rows={2}
          value={slide.subtitle}
          onChange={(e) => onChangeSlide({ ...slide, subtitle: e.target.value })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      {(slide.layout === 'title' || slide.layout === 'agenda' || slide.layout === 'closing') && (
        <div>
          <label
            htmlFor="slide-bullets-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Asosiy bandlar (har bir qator — bitta band)
          </label>
          <textarea
            id="slide-bullets-input"
            rows={4}
            value={slide.bullets.join('\n')}
            onChange={(e) =>
              onChangeSlide({
                ...slide,
                bullets: e.target.value.split('\n'),
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>
      )}

      {slide.layout === 'two-column' && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor="left-col-heading"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Chap ustun sarlavhasi
            </label>
            <input
              id="left-col-heading"
              type="text"
              value={slide.leftColumn?.heading ?? ''}
              onChange={(e) =>
                onChangeSlide({
                  ...slide,
                  leftColumn: {
                    heading: e.target.value,
                    points: slide.leftColumn?.points ?? [],
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="left-col-points"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Chap ustun bandlari
            </label>
            <textarea
              id="left-col-points"
              rows={3}
              value={(slide.leftColumn?.points ?? []).join('\n')}
              onChange={(e) =>
                onChangeSlide({
                  ...slide,
                  leftColumn: {
                    heading: slide.leftColumn?.heading ?? 'Asosiy jihat',
                    points: e.target.value.split('\n'),
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="right-col-heading"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              O‘ng ustun sarlavhasi
            </label>
            <input
              id="right-col-heading"
              type="text"
              value={slide.rightColumn?.heading ?? ''}
              onChange={(e) =>
                onChangeSlide({
                  ...slide,
                  rightColumn: {
                    heading: e.target.value,
                    points: slide.rightColumn?.points ?? [],
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="right-col-points"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              O‘ng ustun bandlari
            </label>
            <textarea
              id="right-col-points"
              rows={3}
              value={(slide.rightColumn?.points ?? []).join('\n')}
              onChange={(e) =>
                onChangeSlide({
                  ...slide,
                  rightColumn: {
                    heading: slide.rightColumn?.heading ?? 'Yechim',
                    points: e.target.value.split('\n'),
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      )}

      {slide.layout === 'metrics' && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-700">Ko‘rsatkichlar</p>
          {(slide.metrics ?? []).map((m, idx) => (
            <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  aria-label={`${idx + 1}-ko'rsatkich nomi`}
                  value={m.label}
                  onChange={(e) => {
                    const next = [...(slide.metrics ?? [])];
                    next[idx] = { ...m, label: e.target.value };
                    onChangeSlide({ ...slide, metrics: next });
                  }}
                  placeholder="Nomi"
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900"
                />
                <input
                  type="text"
                  aria-label={`${idx + 1}-ko'rsatkich qiymati`}
                  value={m.value}
                  onChange={(e) => {
                    const next = [...(slide.metrics ?? [])];
                    next[idx] = { ...m, value: e.target.value };
                    onChangeSlide({ ...slide, metrics: next });
                  }}
                  placeholder="Qiymat"
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-slate-900"
                />
              </div>
              <input
                type="text"
                aria-label={`${idx + 1}-ko'rsatkich izohi`}
                value={m.detail}
                onChange={(e) => {
                  const next = [...(slide.metrics ?? [])];
                  next[idx] = { ...m, detail: e.target.value };
                  onChangeSlide({ ...slide, metrics: next });
                }}
                placeholder="Qisqa izoh"
                className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900"
              />
            </div>
          ))}
        </div>
      )}

      {slide.layout === 'timeline' && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-700">Bosqichlar</p>
          {(slide.steps ?? []).map((step, idx) => (
            <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  aria-label={`${idx + 1}-bosqich vaqti`}
                  value={step.phase}
                  onChange={(e) => {
                    const next = [...(slide.steps ?? [])];
                    next[idx] = { ...step, phase: e.target.value };
                    onChangeSlide({ ...slide, steps: next });
                  }}
                  placeholder="Davr"
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-slate-900"
                />
                <input
                  type="text"
                  aria-label={`${idx + 1}-bosqich sarlavhasi`}
                  value={step.title}
                  onChange={(e) => {
                    const next = [...(slide.steps ?? [])];
                    next[idx] = { ...step, title: e.target.value };
                    onChangeSlide({ ...slide, steps: next });
                  }}
                  placeholder="Sarlavha"
                  className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900"
                />
              </div>
              <input
                type="text"
                aria-label={`${idx + 1}-bosqich tavsifi`}
                value={step.description}
                onChange={(e) => {
                  const next = [...(slide.steps ?? [])];
                  next[idx] = { ...step, description: e.target.value };
                  onChangeSlide({ ...slide, steps: next });
                }}
                placeholder="Tavsif"
                className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900"
              />
            </div>
          ))}
        </div>
      )}

      <div>
        <label
          htmlFor="slide-notes-input"
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          Ma’ruzachi izohlari (Speaker Notes)
        </label>
        <textarea
          id="slide-notes-input"
          rows={3}
          value={slide.notes}
          onChange={(e) => onChangeSlide({ ...slide, notes: e.target.value })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <form onSubmit={handleRefineSubmit} className="pt-4 border-t border-slate-200 space-y-2.5">
        <label
          htmlFor="ai-refine-input"
          className="block text-xs font-medium text-slate-700"
        >
          Slaydni AI bilan yaxshilash
        </label>
        <input
          id="ai-refine-input"
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Masalan: Matnni qisqartir va aniq fakt qo‘sh"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
        />
        {refineError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 flex items-start gap-2 text-xs text-rose-800"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{refineError}</span>
          </div>
        )}
        <button
          type="submit"
          disabled={isRefining || !instruction.trim()}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors"
        >
          {isRefining ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>Yaxshilanmoqda...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ushbu slaydni yangilash</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
