import React from 'react';
import type { PresentationThemeId, Slide } from '../types/presentation';
import { getThemeTokens } from '../utils/deckLogic';

interface SlideRendererProps {
  slide: Slide;
  slideIndex: number;
  totalSlides: number;
  themeId: PresentationThemeId;
  compact?: boolean;
}

const LAYOUT_DISPLAY_NAMES: Record<Slide['layout'], string> = {
  title: 'Muqova',
  agenda: 'Reja',
  'two-column': 'Ikki ustun',
  metrics: 'Ko‘rsatkichlar',
  timeline: 'Bosqichlar',
  closing: 'Xulosa',
};

export const SlideRenderer: React.FC<SlideRendererProps> = ({
  slide,
  slideIndex,
  totalSlides,
  themeId,
  compact = false,
}) => {
  const theme = getThemeTokens(themeId);
  const displayFontClass = theme.displayFont === 'serif' ? 'font-serif' : 'font-sans';
  const slideNumberText = `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;

  if (slide.layout === 'title') {
    return (
      <div
        className={`w-full sm:aspect-video min-h-[260px] rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
          compact ? 'p-4' : 'p-6 sm:p-10 lg:p-12'
        }`}
        style={{
          backgroundColor: theme.slideBg,
          borderColor: theme.borderColor,
          color: theme.textPrimary,
        }}
      >
        <div>
          <div
            className={compact ? 'w-8 h-0.5 mb-3' : 'w-12 h-1 mb-5'}
            style={{ backgroundColor: theme.accentBg }}
          />
          {slide.kicker && (
            <p
              className={`${compact ? 'text-[10px]' : 'text-xs sm:text-sm'} font-medium tracking-wide mb-2.5`}
              style={{ color: theme.textSecondary }}
            >
              {slide.kicker}
            </p>
          )}
          <h2
            className={`${displayFontClass} font-semibold tracking-tight leading-[1.12] [text-wrap:balance] ${
              compact
                ? 'text-base line-clamp-2'
                : 'text-2xl sm:text-3xl lg:text-[2.5rem] max-w-4xl'
            }`}
          >
            {slide.title}
          </h2>
          {slide.subtitle && (
            <p
              className={`mt-3 leading-relaxed max-w-3xl ${
                compact ? 'text-xs line-clamp-2' : 'text-sm sm:text-base lg:text-lg'
              }`}
              style={{ color: theme.textSecondary }}
            >
              {slide.subtitle}
            </p>
          )}
        </div>

        <div
          className={`pt-3.5 border-t flex items-center justify-between gap-4 ${
            compact ? 'text-[10px]' : 'text-xs'
          }`}
          style={{ borderColor: theme.borderColor, color: theme.textSecondary }}
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
            {slide.bullets.slice(0, 3).map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
          <span className="font-mono tabular-nums shrink-0">{slideNumberText}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full sm:aspect-video min-h-[280px] rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
        compact ? 'p-4' : 'p-5 sm:p-7 lg:p-9'
      }`}
      style={{
        backgroundColor: theme.slideBg,
        borderColor: theme.borderColor,
        color: theme.textPrimary,
      }}
    >
      {/* Header */}
      <div
        className={`border-b flex items-start justify-between gap-4 shrink-0 ${
          compact ? 'pb-2' : 'pb-3.5'
        }`}
        style={{ borderColor: theme.borderColor }}
      >
        <div className="min-w-0">
          {slide.kicker && (
            <p
              className={`${compact ? 'text-[10px]' : 'text-xs'} font-medium mb-1`}
              style={{ color: theme.textSecondary }}
            >
              {slide.kicker}
            </p>
          )}
          <h2
            className={`${displayFontClass} font-semibold tracking-tight leading-tight [text-wrap:balance] ${
              compact ? 'text-sm line-clamp-1' : 'text-lg sm:text-2xl lg:text-[1.65rem]'
            }`}
          >
            {slide.title}
          </h2>
          {slide.subtitle && !compact && (
            <p
              className="mt-1.5 text-xs sm:text-sm max-w-3xl leading-snug line-clamp-2"
              style={{ color: theme.textSecondary }}
            >
              {slide.subtitle}
            </p>
          )}
        </div>
        <span
          className={`font-mono tabular-nums shrink-0 ${
            compact ? 'text-[10px]' : 'text-xs'
          }`}
          style={{ color: theme.textSecondary }}
        >
          {slideNumberText}
        </span>
      </div>

      {/* Body based on layout */}
      <div className={`flex-1 min-h-0 flex flex-col justify-center ${compact ? 'py-2' : 'py-3 sm:py-4'}`}>
        {slide.layout === 'two-column' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 items-stretch">
            {[
              slide.leftColumn ?? { heading: 'Asosiy jihat', points: [] },
              slide.rightColumn ?? { heading: 'Tavsiya etilgan yechim', points: [] },
            ].map((col, colIdx) => (
              <div
                key={colIdx}
                className="rounded-lg border p-3.5 sm:p-5 flex flex-col"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.borderColor,
                }}
              >
                <h3
                  className={`font-semibold mb-2.5 ${
                    compact ? 'text-xs' : 'text-sm sm:text-base'
                  }`}
                >
                  {col.heading}
                </h3>
                <ul className="space-y-2">
                  {col.points.slice(0, 4).map((pt, pIdx) => (
                    <li
                      key={pIdx}
                      className={`flex items-start gap-2 leading-snug ${
                        compact ? 'text-[10px]' : 'text-xs sm:text-[13px]'
                      }`}
                      style={{ color: theme.textSecondary }}
                    >
                      <span
                        className="font-mono tabular-nums text-[11px] mt-0.5 shrink-0"
                        style={{ color: theme.textPrimary }}
                      >
                        {String(pIdx + 1).padStart(2, '0')}
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {slide.layout === 'metrics' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-stretch">
            {(slide.metrics ?? []).slice(0, 3).map((metric, mIdx) => (
              <div
                key={mIdx}
                className="rounded-lg border p-3.5 sm:p-5 flex flex-col justify-between gap-2"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.borderColor,
                }}
              >
                <p
                  className={`font-medium ${compact ? 'text-[10px]' : 'text-xs'}`}
                  style={{ color: theme.textSecondary }}
                >
                  {metric.label}
                </p>
                <p
                  className={`${displayFontClass} font-bold tabular-nums leading-tight ${
                    compact ? 'text-lg' : 'text-2xl sm:text-3xl lg:text-[2rem]'
                  }`}
                  style={{ color: theme.accentBg }}
                >
                  {metric.value}
                </p>
                <p
                  className={`leading-snug ${
                    compact ? 'text-[10px]' : 'text-xs'
                  }`}
                  style={{ color: theme.textSecondary }}
                >
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>
        )}

        {slide.layout === 'timeline' && (
          <div
            className={`grid gap-3 items-stretch ${
              (slide.steps?.length ?? 0) >= 4
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {(slide.steps ?? []).slice(0, 4).map((step, sIdx) => (
              <div
                key={sIdx}
                className="rounded-lg border p-3.5 sm:p-4 flex flex-col"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.borderColor,
                }}
              >
                <span
                  className="font-mono text-[11px] font-semibold tabular-nums mb-1.5"
                  style={{ color: theme.accentBg }}
                >
                  {step.phase}
                </span>
                <h3
                  className={`font-semibold mb-1.5 leading-snug ${
                    compact ? 'text-xs' : 'text-sm'
                  }`}
                >
                  {step.title}
                </h3>
                <p
                  className={`leading-snug ${
                    compact ? 'text-[10px]' : 'text-xs'
                  }`}
                  style={{ color: theme.textSecondary }}
                >
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {(slide.layout === 'agenda' || slide.layout === 'closing') && (
          <div
            className="rounded-lg border p-4 sm:p-6"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.borderColor,
            }}
          >
            <ul className="space-y-2.5 sm:space-y-3">
              {(slide.bullets.length > 0 ? slide.bullets : [slide.subtitle]).map(
                (bullet, bIdx) => (
                  <li
                    key={bIdx}
                    className={`flex items-start gap-3 leading-snug ${
                      compact ? 'text-xs' : 'text-xs sm:text-sm lg:text-[15px]'
                    }`}
                  >
                    <span
                      className="font-mono tabular-nums text-xs font-semibold mt-0.5 shrink-0"
                      style={{ color: theme.accentBg }}
                    >
                      {String(bIdx + 1).padStart(2, '0')}
                    </span>
                    <span style={{ color: theme.textPrimary }}>{bullet}</span>
                  </li>
                )
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Subtle footer line */}
      {!compact && (
        <div
          className="pt-2.5 border-t flex items-center justify-between text-[11px] shrink-0"
          style={{ borderColor: theme.borderColor, color: theme.textSecondary }}
        >
          <span>Taqdimot Studio</span>
          <span>{LAYOUT_DISPLAY_NAMES[slide.layout] ?? slide.layout}</span>
        </div>
      )}
    </div>
  );
};
