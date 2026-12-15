import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, X } from 'lucide-react';
import type { PresentationDeck } from '../types/presentation';
import { SlideRenderer } from './SlideRenderer';

interface PresentationModeProps {
  deck: PresentationDeck;
  initialIndex: number;
  onClose: () => void;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  deck,
  initialIndex,
  onClose,
}) => {
  const [index, setIndex] = useState(
    Math.min(Math.max(0, initialIndex), deck.slides.length - 1)
  );
  const [showNotes, setShowNotes] = useState(false);

  const currentSlide = deck.slides[index];
  const progressPercent = ((index + 1) / deck.slides.length) * 100;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setIndex((prev) => Math.min(deck.slides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'n' || e.key === 'N') {
        setShowNotes((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deck.slides.length, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Taqdimot namoyish rejimi"
      className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col"
    >
      {/* Top thin progress track */}
      <div className="h-1 w-full bg-slate-800 shrink-0">
        <div
          className="h-full bg-white transition-all duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Header controls */}
      <div className="px-6 py-3 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0 flex items-center gap-3 text-xs text-slate-300">
          <span className="font-semibold text-white truncate">{deck.title}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums shrink-0">
            {String(index + 1).padStart(2, '0')} / {String(deck.slides.length).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              showNotes
                ? 'bg-white text-slate-900 border-white'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-slate-500'
            }`}
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Izohlar (N)</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Namoyish rejimidan chiqish"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chiqish (Esc)</span>
          </button>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div className="flex-1 px-4 sm:px-10 py-4 flex items-center justify-center overflow-hidden">
        <div className="w-full max-w-6xl">
          <SlideRenderer
            slide={currentSlide}
            slideIndex={index}
            totalSlides={deck.slides.length}
            themeId={deck.theme}
          />
        </div>
      </div>

      {/* Speaker notes drawer when toggled */}
      {showNotes && (
        <div className="mx-auto mb-3 w-full max-w-4xl px-6">
          <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
            <span className="font-semibold text-white mr-2">Ma’ruzachi izohi:</span>
            {currentSlide.notes || 'Ushbu slayd uchun qo‘shimcha izoh kiritilmagan.'}
          </div>
        </div>
      )}

      {/* Bottom slide navigation */}
      <div className="px-6 py-4 flex items-center justify-center gap-4 shrink-0">
        <button
          type="button"
          onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
          disabled={index === 0}
          aria-label="Oldingi slayd"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 border border-slate-700 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Oldingi</span>
        </button>
        <button
          type="button"
          onClick={() => setIndex((prev) => Math.min(deck.slides.length - 1, prev + 1))}
          disabled={index === deck.slides.length - 1}
          aria-label="Keyingi slayd"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-40 transition-colors"
        >
          <span>Keyingi</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
