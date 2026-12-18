import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Printer } from 'lucide-react';
import { STARTER_DECKS } from './data/seedDeck';
import type {
  GeneratePresentationInput,
  PresentationDeck,
  PresentationThemeId,
  Slide,
} from './types/presentation';
import {
  createBlankSlide,
  deleteSlideAt,
  duplicateSlideAt,
  reorderSlides,
  THEME_MAP,
} from './utils/deckLogic';
import { exportDeckToPptx } from './utils/exportPptx';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import { SlideOutlineSidebar } from './components/SlideOutlineSidebar';
import { SlideRenderer } from './components/SlideRenderer';
import { GeneratorPanel } from './components/GeneratorPanel';
import { SlideEditorPanel } from './components/SlideEditorPanel';
import { TemplatesDrawer } from './components/TemplatesDrawer';
import { PresentationMode } from './components/PresentationMode';

const STORAGE_ACTIVE_DECK_KEY = 'taqdimot_active_deck_v1';
const STORAGE_SAVED_DECKS_KEY = 'taqdimot_saved_decks_v1';

function loadInitialDeck(): PresentationDeck {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_DECK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PresentationDeck;
      if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to starter deck
  }
  return STARTER_DECKS[0];
}

function loadSavedDecks(): PresentationDeck[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_DECKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PresentationDeck[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage parse issues
  }
  return [];
}

export default function App() {
  const [deck, setDeck] = useState<PresentationDeck>(loadInitialDeck);
  const [savedDecks, setSavedDecks] = useState<PresentationDeck[]>(loadSavedDecks);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('create');
  const [isPresenting, setIsPresenting] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_DECK_KEY, JSON.stringify(deck));
    } catch {
      // Ignore quota errors
    }
  }, [deck]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_DECKS_KEY, JSON.stringify(savedDecks));
    } catch {
      // Ignore quota errors
    }
  }, [savedDecks]);

  const safeIndex = Math.min(selectedSlideIndex, Math.max(0, deck.slides.length - 1));
  const currentSlide = deck.slides[safeIndex];

  const updateDeck = (updater: (prev: PresentationDeck) => PresentationDeck) => {
    setDeck((prev) => {
      const next = updater(prev);
      const stamped = { ...next, updatedAt: new Date().toISOString() };
      setSavedDecks((existing) => {
        const idx = existing.findIndex((d) => d.id === stamped.id);
        if (idx === -1) return existing;
        const copy = [...existing];
        copy[idx] = stamped;
        return copy;
      });
      return stamped;
    });
  };

  const handleGeneratePresentation = async (input: GeneratePresentationInput) => {
    setIsGenerating(true);
    setGenerateError(null);

    try {
      const res = await fetch('/api/presentations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Taqdimot yaratishda xatolik yuz berdi.');
      }

      const newDeck = data.deck as PresentationDeck;
      setDeck(newDeck);
      setSelectedSlideIndex(0);
      setSavedDecks((prev) => [newDeck, ...prev.filter((d) => d.id !== newDeck.id)].slice(0, 12));
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Server bilan bogʻlanishda xatolik yuz berdi.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefineSlide = async (instruction: string) => {
    setIsRefining(true);
    setRefineError(null);

    try {
      const res = await fetch('/api/presentations/refine-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slide: currentSlide,
          instruction,
          deckTitle: deck.title,
          language: deck.language,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Slaydni yangilashda xatolik yuz berdi.');
      }

      const updatedSlide = data.slide as Slide;
      updateDeck((prev) => ({
        ...prev,
        slides: prev.slides.map((s, i) => (i === safeIndex ? updatedSlide : s)),
      }));
    } catch (err) {
      setRefineError(
        err instanceof Error ? err.message : 'Slaydni yangilashda xatolik yuz berdi.'
      );
    } finally {
      setIsRefining(false);
    }
  };

  const handleAddSlide = () => {
    const nextSlide = createBlankSlide(deck.slides.length);
    updateDeck((prev) => ({
      ...prev,
      slides: [...prev.slides, nextSlide],
    }));
    setSelectedSlideIndex(deck.slides.length);
  };

  const handleMoveSlide = (fromIndex: number, toIndex: number) => {
    const nextSlides = reorderSlides(deck.slides, fromIndex, toIndex);
    updateDeck((prev) => ({ ...prev, slides: nextSlides }));
    setSelectedSlideIndex(toIndex);
  };

  const handleDuplicateSlide = (index: number) => {
    const nextSlides = duplicateSlideAt(deck.slides, index);
    updateDeck((prev) => ({ ...prev, slides: nextSlides }));
    setSelectedSlideIndex(index + 1);
  };

  const handleDeleteSlide = (index: number) => {
    if (deck.slides.length <= 1) return;
    const nextSlides = deleteSlideAt(deck.slides, index);
    updateDeck((prev) => ({ ...prev, slides: nextSlides }));
    setSelectedSlideIndex((prev) => Math.min(prev, nextSlides.length - 1));
  };

  const handleSelectDeck = (chosen: PresentationDeck) => {
    setDeck(chosen);
    setSelectedSlideIndex(0);
    setGenerateError(null);
    setRefineError(null);
  };

  const handleDeleteSavedDeck = (deckId: string) => {
    setSavedDecks((prev) => prev.filter((d) => d.id !== deckId));
  };

  const handleChangeTheme = (theme: PresentationThemeId) => {
    updateDeck((prev) => ({ ...prev, theme }));
  };

  const handleExportPptx = async () => {
    setIsExporting(true);
    try {
      await exportDeckToPptx(deck);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onStartPresentation={() => setIsPresenting(true)}
        onExportPptx={handleExportPptx}
        isExporting={isExporting}
      />

      {/* Mobile workspace tabs */}
      <div className="no-print md:hidden px-4 py-2 bg-white border-b border-slate-200 flex items-center gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('create')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeTab === 'create' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          Mavzu yaratish
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeTab === 'templates' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          Shablonlar
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('edit')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeTab === 'edit' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          Tahrirlash
        </button>
        <button
          type="button"
          onClick={() => setIsPresenting(true)}
          className="px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 text-slate-600"
        >
          Namoyish
        </button>
      </div>

      {/* Main 3-column studio workspace */}
      <div className="no-print flex-1 flex flex-col lg:flex-row min-h-0">
        <SlideOutlineSidebar
          slides={deck.slides}
          selectedIndex={safeIndex}
          onSelectSlide={setSelectedSlideIndex}
          onAddSlide={handleAddSlide}
          onMoveSlide={handleMoveSlide}
          onDuplicateSlide={handleDuplicateSlide}
          onDeleteSlide={handleDeleteSlide}
        />

        {/* Center Slide Stage */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col justify-between overflow-y-auto">
          <div className="max-w-5xl w-full mx-auto space-y-4">
            {/* Deck context toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                  {deck.title}
                </h1>
                <p className="text-xs text-slate-500">
                  <span>{THEME_MAP[deck.theme]?.name}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{deck.slides.length} ta slayd</span>
                  <span aria-hidden="true"> · </span>
                  <span>{deck.audience}</span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-slate-300 transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PDF / Chop etish</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPresenting(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Slayd-shou</span>
                </button>
              </div>
            </div>

            {/* Active 16:9 Slide Canvas */}
            <div data-testid="active-slide-canvas" className="relative">
              {isGenerating ? (
                <div className="w-full aspect-video rounded-xl border border-slate-200 bg-white p-10 flex flex-col justify-between animate-pulse">
                  <div className="space-y-4">
                    <div className="h-4 w-32 bg-slate-200 rounded" />
                    <div className="h-10 w-3/4 bg-slate-200 rounded" />
                    <div className="h-5 w-1/2 bg-slate-100 rounded" />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="h-28 bg-slate-100 rounded-lg" />
                    <div className="h-28 bg-slate-100 rounded-lg" />
                    <div className="h-28 bg-slate-100 rounded-lg" />
                  </div>
                </div>
              ) : (
                <SlideRenderer
                  slide={currentSlide}
                  slideIndex={safeIndex}
                  totalSlides={deck.slides.length}
                  themeId={deck.theme}
                />
              )}
            </div>

            {/* Slide Stepper & Speaker Notes Preview */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500 mb-1">Maʼruzachi izohi</p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {currentSlide.notes || 'Ushbu slayd uchun izoh mavjud emas.'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedSlideIndex((prev) => Math.max(0, prev - 1))}
                  disabled={safeIndex === 0}
                  aria-label="Oldingi slaydga oʻtish"
                  className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-600 px-2">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(deck.slides.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSlideIndex((prev) => Math.min(deck.slides.length - 1, prev + 1))
                  }
                  disabled={safeIndex === deck.slides.length - 1}
                  aria-label="Keyingi slaydga oʻtish"
                  className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Right Contextual Studio Panel */}
        <aside
          aria-label="Boshqaruv paneli"
          className="w-full lg:w-[340px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-5 overflow-y-auto lg:h-[calc(100vh-3.5rem)]"
        >
          <div className="mb-5 grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('create')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'create'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mavzu
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'edit'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tahrir
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'templates'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shablonlar
            </button>
          </div>

          {activeTab === 'create' && (
            <GeneratorPanel
              currentTheme={deck.theme}
              onChangeTheme={handleChangeTheme}
              onGenerate={handleGeneratePresentation}
              isGenerating={isGenerating}
              errorMessage={generateError}
            />
          )}

          {activeTab === 'edit' && (
            <SlideEditorPanel
              slide={currentSlide}
              slideIndex={safeIndex}
              onChangeSlide={(updatedSlide) =>
                updateDeck((prev) => ({
                  ...prev,
                  slides: prev.slides.map((s, i) => (i === safeIndex ? updatedSlide : s)),
                }))
              }
              onRefineSlide={handleRefineSlide}
              isRefining={isRefining}
              refineError={refineError}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesDrawer
              savedDecks={savedDecks}
              activeDeckId={deck.id}
              onSelectDeck={handleSelectDeck}
              onDeleteSavedDeck={handleDeleteSavedDeck}
            />
          )}
        </aside>
      </div>

      {/* Print-only full slide deck */}
      <div className="hidden print-only-deck">
        {deck.slides.map((slide, idx) => (
          <div key={slide.id} className="print-slide-page p-6 flex items-center justify-center">
            <SlideRenderer
              slide={slide}
              slideIndex={idx}
              totalSlides={deck.slides.length}
              themeId={deck.theme}
            />
          </div>
        ))}
      </div>

      {isPresenting && (
        <PresentationMode
          deck={deck}
          initialIndex={safeIndex}
          onClose={() => setIsPresenting(false)}
        />
      )}
    </div>
  );
}
