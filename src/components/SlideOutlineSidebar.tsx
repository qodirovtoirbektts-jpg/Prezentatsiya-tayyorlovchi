import React from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import type { Slide, SlideLayout } from '../types/presentation';

interface SlideOutlineSidebarProps {
  slides: Slide[];
  selectedIndex: number;
  onSelectSlide: (index: number) => void;
  onAddSlide: () => void;
  onMoveSlide: (fromIndex: number, toIndex: number) => void;
  onDuplicateSlide: (index: number) => void;
  onDeleteSlide: (index: number) => void;
}

const LAYOUT_LABELS: Record<SlideLayout, string> = {
  title: 'Muqova',
  agenda: 'Reja / Roʻyxat',
  'two-column': 'Ikki ustun',
  metrics: 'Koʻrsatkichlar',
  timeline: 'Bosqichlar',
  closing: 'Yakuniy',
};

export const SlideOutlineSidebar: React.FC<SlideOutlineSidebarProps> = ({
  slides,
  selectedIndex,
  onSelectSlide,
  onAddSlide,
  onMoveSlide,
  onDuplicateSlide,
  onDeleteSlide,
}) => {
  return (
    <aside
      aria-label="Slaydlar roʻyxati"
      className="no-print w-full lg:w-[272px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:h-[calc(100vh-3.5rem)]"
    >
      <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <span className="text-slate-900 font-semibold">Slaydlar</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{slides.length} ta</span>
        </div>
        <button
          type="button"
          onClick={onAddSlide}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Slayd qoʻshish</span>
        </button>
      </div>

      <div className="flex-1 overflow-x-auto lg:overflow-y-auto p-3 flex lg:flex-col gap-2">
        {slides.map((slide, index) => {
          const isSelected = index === selectedIndex;
          const slideLabel = `${index + 1}-slayd: ${slide.title}`;

          return (
            <div
              key={slide.id}
              className={`w-[200px] lg:w-full shrink-0 rounded-lg border transition-colors ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-900 border-slate-200 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSlide(index)}
                aria-current={isSelected ? 'true' : undefined}
                aria-label={slideLabel}
                className="w-full text-left px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 rounded-t-lg"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                  <span
                    className={`font-mono tabular-nums font-medium ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={isSelected ? 'text-slate-300' : 'text-slate-500'}>
                    {LAYOUT_LABELS[slide.layout] ?? slide.layout}
                  </span>
                </div>
                <p className="text-xs font-semibold truncate">{slide.title}</p>
              </button>

              <div
                className={`px-2 py-1.5 border-t flex items-center justify-end gap-1 ${
                  isSelected ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onMoveSlide(index, index - 1)}
                  disabled={index === 0}
                  aria-label={`${index + 1}-slaydni yuqoriga koʻtarish`}
                  className={`p-1 rounded transition-colors disabled:opacity-30 ${
                    isSelected ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveSlide(index, index + 1)}
                  disabled={index === slides.length - 1}
                  aria-label={`${index + 1}-slaydni pastga tushirish`}
                  className={`p-1 rounded transition-colors disabled:opacity-30 ${
                    isSelected ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateSlide(index)}
                  aria-label={`${index + 1}-slayddan nusxa olish`}
                  className={`p-1 rounded transition-colors ${
                    isSelected ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSlide(index)}
                  disabled={slides.length <= 1}
                  aria-label={`${index + 1}-slaydni oʻchirish`}
                  className={`p-1 rounded transition-colors disabled:opacity-30 ${
                    isSelected ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-rose-600'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
