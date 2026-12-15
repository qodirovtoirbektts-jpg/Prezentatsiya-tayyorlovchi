import PptxGenJS from 'pptxgenjs';
import type { PresentationDeck } from '../types/presentation';
import { getThemeTokens } from './deckLogic';

export async function exportDeckToPptx(deck: PresentationDeck): Promise<void> {
  const pptx = new PptxGenJS();
  const theme = getThemeTokens(deck.theme);

  pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 inches (16:9)
  pptx.title = deck.title;
  pptx.subject = deck.topic;
  pptx.author = 'Taqdimot Studio';

  const displayFont = theme.displayFont === 'serif' ? 'Georgia' : 'Arial';
  const bodyFont = 'Arial';

  deck.slides.forEach((slideData, idx) => {
    const slide = pptx.addSlide();
    slide.background = { color: theme.slideBgHex };

    if (slideData.notes) {
      slide.addNotes(slideData.notes);
    }

    // Subtle top accent bar / kicker
    const slideNum = `${String(idx + 1).padStart(2, '0')} / ${String(deck.slides.length).padStart(2, '0')}`;

    if (slideData.layout === 'title') {
      // Hero cover layout
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.9,
        y: 1.1,
        w: 1.2,
        h: 0.06,
        fill: { color: theme.accentHex },
      });

      if (slideData.kicker) {
        slide.addText(slideData.kicker, {
          x: 0.9,
          y: 1.35,
          w: 11.5,
          h: 0.35,
          fontFace: bodyFont,
          fontSize: 13,
          bold: true,
          color: theme.textSecondaryHex,
        });
      }

      slide.addText(slideData.title, {
        x: 0.9,
        y: 1.9,
        w: 11.2,
        h: 1.9,
        fontFace: displayFont,
        fontSize: 40,
        bold: true,
        color: theme.textPrimaryHex,
        valign: 'top',
      });

      if (slideData.subtitle) {
        slide.addText(slideData.subtitle, {
          x: 0.9,
          y: 3.9,
          w: 10.5,
          h: 1.1,
          fontFace: bodyFont,
          fontSize: 18,
          color: theme.textSecondaryHex,
          valign: 'top',
        });
      }

      if (slideData.bullets.length > 0) {
        slide.addText(slideData.bullets.join('   ·   '), {
          x: 0.9,
          y: 6.1,
          w: 11.5,
          h: 0.5,
          fontFace: bodyFont,
          fontSize: 12,
          color: theme.textSecondaryHex,
        });
      }
      return;
    }

    // Standard header for content slides
    if (slideData.kicker) {
      slide.addText(slideData.kicker, {
        x: 0.8,
        y: 0.55,
        w: 9.0,
        h: 0.3,
        fontFace: bodyFont,
        fontSize: 12,
        bold: true,
        color: theme.textSecondaryHex,
      });
    }

    slide.addText(slideNum, {
      x: 11.2,
      y: 0.55,
      w: 1.3,
      h: 0.3,
      fontFace: bodyFont,
      fontSize: 11,
      align: 'right',
      color: theme.textSecondaryHex,
    });

    slide.addText(slideData.title, {
      x: 0.8,
      y: 0.95,
      w: 11.7,
      h: 0.9,
      fontFace: displayFont,
      fontSize: 28,
      bold: true,
      color: theme.textPrimaryHex,
      valign: 'top',
    });

    if (slideData.subtitle) {
      slide.addText(slideData.subtitle, {
        x: 0.8,
        y: 1.85,
        w: 11.5,
        h: 0.55,
        fontFace: bodyFont,
        fontSize: 15,
        color: theme.textSecondaryHex,
        valign: 'top',
      });
    }

    slide.addShape(pptx.ShapeType.line, {
      x: 0.8,
      y: 2.5,
      w: 11.7,
      h: 0,
      line: { color: theme.borderHex, width: 1 },
    });

    if (slideData.layout === 'two-column') {
      const left = slideData.leftColumn ?? { heading: 'Asosiy jihat', points: [] };
      const right = slideData.rightColumn ?? { heading: 'Yechim', points: [] };

      [left, right].forEach((col, colIdx) => {
        const xPos = colIdx === 0 ? 0.8 : 6.85;
        slide.addShape(pptx.ShapeType.rect, {
          x: xPos,
          y: 2.8,
          w: 5.65,
          h: 3.9,
          fill: { color: theme.surfaceBgHex },
          line: { color: theme.borderHex, width: 1 },
        });
        slide.addText(col.heading, {
          x: xPos + 0.3,
          y: 3.05,
          w: 5.05,
          h: 0.45,
          fontFace: bodyFont,
          fontSize: 16,
          bold: true,
          color: theme.textPrimaryHex,
        });
        const pointsText = col.points.map((p) => `•  ${p}`).join('\n\n');
        slide.addText(pointsText, {
          x: xPos + 0.3,
          y: 3.65,
          w: 5.05,
          h: 2.8,
          fontFace: bodyFont,
          fontSize: 14,
          color: theme.textSecondaryHex,
          valign: 'top',
        });
      });
    } else if (slideData.layout === 'metrics') {
      const metrics = (slideData.metrics ?? []).slice(0, 4);
      const count = Math.max(1, metrics.length);
      const gap = 0.3;
      const cardW = (11.7 - gap * (count - 1)) / count;

      metrics.forEach((m, mIdx) => {
        const xPos = 0.8 + mIdx * (cardW + gap);
        slide.addShape(pptx.ShapeType.rect, {
          x: xPos,
          y: 2.9,
          w: cardW,
          h: 3.6,
          fill: { color: theme.surfaceBgHex },
          line: { color: theme.borderHex, width: 1 },
        });
        slide.addText(m.label, {
          x: xPos + 0.25,
          y: 3.2,
          w: cardW - 0.5,
          h: 0.4,
          fontFace: bodyFont,
          fontSize: 13,
          bold: true,
          color: theme.textSecondaryHex,
        });
        slide.addText(m.value, {
          x: xPos + 0.25,
          y: 3.8,
          w: cardW - 0.5,
          h: 1.0,
          fontFace: displayFont,
          fontSize: 36,
          bold: true,
          color: theme.accentHex,
        });
        slide.addText(m.detail, {
          x: xPos + 0.25,
          y: 5.0,
          w: cardW - 0.5,
          h: 1.2,
          fontFace: bodyFont,
          fontSize: 13,
          color: theme.textSecondaryHex,
          valign: 'top',
        });
      });
    } else if (slideData.layout === 'timeline') {
      const steps = (slideData.steps ?? []).slice(0, 4);
      const count = Math.max(1, steps.length);
      const gap = 0.28;
      const cardW = (11.7 - gap * (count - 1)) / count;

      steps.forEach((step, sIdx) => {
        const xPos = 0.8 + sIdx * (cardW + gap);
        slide.addShape(pptx.ShapeType.rect, {
          x: xPos,
          y: 2.9,
          w: cardW,
          h: 3.6,
          fill: { color: theme.surfaceBgHex },
          line: { color: theme.borderHex, width: 1 },
        });
        slide.addText(step.phase, {
          x: xPos + 0.25,
          y: 3.15,
          w: cardW - 0.5,
          h: 0.35,
          fontFace: bodyFont,
          fontSize: 12,
          bold: true,
          color: theme.accentHex,
        });
        slide.addText(step.title, {
          x: xPos + 0.25,
          y: 3.6,
          w: cardW - 0.5,
          h: 0.65,
          fontFace: bodyFont,
          fontSize: 16,
          bold: true,
          color: theme.textPrimaryHex,
          valign: 'top',
        });
        slide.addText(step.description, {
          x: xPos + 0.25,
          y: 4.35,
          w: cardW - 0.5,
          h: 1.8,
          fontFace: bodyFont,
          fontSize: 13,
          color: theme.textSecondaryHex,
          valign: 'top',
        });
      });
    } else {
      // agenda or closing
      const items = slideData.bullets.length > 0 ? slideData.bullets : [slideData.subtitle];
      const formatted = items.map((b, i) => `${i + 1}.  ${b}`).join('\n\n');
      slide.addText(formatted, {
        x: 0.8,
        y: 2.85,
        w: 11.7,
        h: 4.0,
        fontFace: bodyFont,
        fontSize: 16,
        color: theme.textPrimaryHex,
        valign: 'top',
      });
    }
  });

  const safeSlug = deck.title
    .toLowerCase()
    .replace(/[^a-z0-9\u0400-\u04FF]+/gi, '-')
    .replace(/^-|-$/g, '') || 'taqdimot';

  await pptx.writeFile({ fileName: `${safeSlug}.pptx` });
}
