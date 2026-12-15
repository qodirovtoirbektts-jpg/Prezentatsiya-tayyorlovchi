import React from 'react';
import { Trash2 } from 'lucide-react';
import type { PresentationDeck } from '../types/presentation';
import { STARTER_DECKS } from '../data/seedDeck';

interface TemplatesDrawerProps {
  savedDecks: PresentationDeck[];
  activeDeckId: string;
  onSelectDeck: (deck: PresentationDeck) => void;
  onDeleteSavedDeck: (deckId: string) => void;
}

export const TemplatesDrawer: React.FC<TemplatesDrawerProps> = ({
  savedDecks,
  activeDeckId,
  onSelectDeck,
  onDeleteSavedDeck,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Tayyor shablonlar va saqlanganlar
        </h2>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          Namuna taqdimotlardan birini oching yoki o‘zingiz yaratgan taqdimotlarga qayting.
        </p>
      </div>

      {savedDecks.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-900">Saqlangan taqdimotlar</p>
          <div className="space-y-2">
            {savedDecks.map((deck) => {
              const isActive = deck.id === activeDeckId;
              return (
                <div
                  key={deck.id}
                  className={`rounded-lg border p-3 transition-colors ${
                    isActive
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDeck(deck)}
                      className="text-left flex-1 min-w-0"
                    >
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {deck.title}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        <span className="tabular-nums">{deck.slides.length} slayd</span>
                        <span aria-hidden="true"> · </span>
                        <span>{deck.audience}</span>
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedDeck(deck.id)}
                      aria-label={`"${deck.title}" taqdimotini o'chirish`}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-slate-900">Boshlang‘ich shablonlar</p>
        <div className="space-y-2">
          {STARTER_DECKS.map((deck) => {
            const isActive = deck.id === activeDeckId;
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => onSelectDeck(deck)}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${
                  isActive
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-semibold text-slate-900">{deck.title}</p>
                <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">
                  {deck.subtitle}
                </p>
                <p className="mt-2 text-[11px] text-slate-500">
                  <span className="tabular-nums">{deck.slides.length} slayd</span>
                  <span aria-hidden="true"> · </span>
                  <span>{deck.audience}</span>
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
