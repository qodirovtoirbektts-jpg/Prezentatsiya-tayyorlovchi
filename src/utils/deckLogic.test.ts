import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateGenerationRequest,
  normalizeSlide,
  normalizeDeck,
  reorderSlides,
  duplicateSlideAt,
  deleteSlideAt,
  createBlankSlide,
  getThemeTokens,
} from './deckLogic';

test('validateGenerationRequest rejects empty or short topic', () => {
  const res = validateGenerationRequest({ topic: '  ai ' });
  assert.equal(res.valid, false);
  assert.ok(res.error);
});

test('validateGenerationRequest clamps slideCount and accepts valid topic', () => {
  const res = validateGenerationRequest({
    topic: "O'zbekistonda raqamli iqtisodiyot istiqbollari",
    slideCount: 99,
    language: 'uz',
    style: 'pitch',
    theme: 'midnight-slate',
  });
  assert.equal(res.valid, true);
  assert.equal(res.normalized.slideCount, 15);
  assert.equal(res.normalized.theme, 'midnight-slate');
});

test('normalizeSlide ensures safe arrays and valid layout fallback', () => {
  const slide = normalizeSlide(
    {
      layout: 'unknown-layout' as never,
      title: '  Kirish  ',
      bullets: ['Bir', '', 'Ikki'],
    },
    0
  );
  assert.equal(slide.layout, 'title');
  assert.equal(slide.title, 'Kirish');
  assert.deepEqual(slide.bullets, ['Bir', 'Ikki']);
});

test('reorderSlides moves slide immutably', () => {
  const s1 = createBlankSlide(0, 'A');
  const s2 = createBlankSlide(1, 'B');
  const s3 = createBlankSlide(2, 'C');
  const reordered = reorderSlides([s1, s2, s3], 0, 2);
  assert.deepEqual(
    reordered.map((s) => s.title),
    ['B', 'C', 'A']
  );
});

test('duplicateSlideAt inserts a distinct copy after target index', () => {
  const s1 = createBlankSlide(0, 'A');
  const s2 = createBlankSlide(1, 'B');
  const duped = duplicateSlideAt([s1, s2], 0);
  assert.equal(duped.length, 3);
  assert.equal(duped[1].title, 'A (nusxa)');
  assert.notEqual(duped[0].id, duped[1].id);
});

test('deleteSlideAt removes slide while keeping minimum of 1 slide', () => {
  const s1 = createBlankSlide(0, 'A');
  const single = deleteSlideAt([s1], 0);
  assert.equal(single.length, 1);

  const s2 = createBlankSlide(1, 'B');
  const removed = deleteSlideAt([s1, s2], 0);
  assert.equal(removed.length, 1);
  assert.equal(removed[0].title, 'B');
});

test('normalizeDeck fills missing deck metadata and getThemeTokens resolves safely', () => {
  const deck = normalizeDeck(
    { title: 'Test Deck', slides: [] },
    {
      topic: 'Test Topic',
      audience: 'Talabalar',
      language: 'uz',
      style: 'academic',
      theme: 'forest-sage',
    }
  );
  assert.equal(deck.slides.length, 1);
  assert.equal(deck.theme, 'forest-sage');
  const tokens = getThemeTokens(deck.theme);
  assert.equal(tokens.id, 'forest-sage');
});
