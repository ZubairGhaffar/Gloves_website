import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HERO_SLIDES,
  buildGridCells,
  computeClipInsetFromRect,
  computeSlideIndex,
  formatInsetClipPath,
  formatSlideCounter,
  getColumnDriftDirection,
  normalizeHeroSlides,
  splitTextIntoWords,
} from './heroTransition';

test('computeSlideIndex wraps forward and backward safely', () => {
  assert.equal(computeSlideIndex(0, 1, 6), 1);
  assert.equal(computeSlideIndex(5, 1, 6), 0);
  assert.equal(computeSlideIndex(0, -1, 6), 5);
  assert.equal(computeSlideIndex(2, -5, 6), 3);
  assert.equal(computeSlideIndex(0, 1, 0), 0);
});

test('formatSlideCounter returns zero-padded current and total values', () => {
  assert.deepEqual(formatSlideCounter(0, 6), { current: '01', total: '06' });
  assert.deepEqual(formatSlideCounter(4, 6), { current: '05', total: '06' });
  assert.deepEqual(formatSlideCounter(6, 6), { current: '01', total: '06' });
  assert.deepEqual(formatSlideCounter(9, 12), { current: '10', total: '12' });
});

test('splitTextIntoWords separates words and characters cleanly', () => {
  const words = splitTextIntoWords('  Protection  Without\nCompromise ');
  assert.equal(words.length, 3);
  assert.equal(words[0].word, 'Protection');
  assert.deepEqual(words[1].chars, ['W', 'i', 't', 'h', 'o', 'u', 't']);
  assert.equal(words[2].index, 2);
  assert.deepEqual(splitTextIntoWords('   '), []);
});

test('buildGridCells creates symmetrical grid with target slide at exact center', () => {
  const desktopCells = buildGridCells(DEFAULT_HERO_SLIDES, 5, 3, 0);
  assert.equal(desktopCells.length, 15);
  const centerCells = desktopCells.filter((c) => c.isCenter);
  assert.equal(centerCells.length, 1);
  assert.equal(centerCells[0].col, 2);
  assert.equal(centerCells[0].row, 1);
  assert.equal(centerCells[0].image, DEFAULT_HERO_SLIDES[0].desktopImage);

  const mobileCells = buildGridCells(DEFAULT_HERO_SLIDES, 3, 3, 2);
  assert.equal(mobileCells.length, 9);
  const mobileCenter = mobileCells.find((c) => c.isCenter);
  assert.ok(mobileCenter);
  assert.equal(mobileCenter.col, 1);
  assert.equal(mobileCenter.row, 1);
  assert.equal(mobileCenter.image, DEFAULT_HERO_SLIDES[2].desktopImage);
});

test('getColumnDriftDirection alternates vertically across columns', () => {
  assert.equal(getColumnDriftDirection(0, 2), -1);
  assert.equal(getColumnDriftDirection(1, 2), 1);
  assert.equal(getColumnDriftDirection(3, 2), 1);
  assert.equal(getColumnDriftDirection(4, 2), -1);
});

test('computeClipInsetFromRect computes exact percentage clip inset and formats CSS string', () => {
  const inset = computeClipInsetFromRect(
    { left: 0, top: 0, width: 1000, height: 500 },
    { left: 400, top: 150, width: 200, height: 200 },
  );
  assert.deepEqual(inset, { top: 30, right: 40, bottom: 30, left: 40 });
  assert.equal(formatInsetClipPath(inset), 'inset(30% 40% 30% 40%)');

  // Out-of-bounds rects clamp safely between 0 and 100.
  const clamped = computeClipInsetFromRect(
    { left: 0, top: 0, width: 100, height: 100 },
    { left: -20, top: -10, width: 150, height: 140 },
  );
  assert.deepEqual(clamped, { top: 0, right: 0, bottom: 0, left: 0 });
});

test('normalizeHeroSlides filters inactive items, sorts by displayOrder, and falls back', () => {
  assert.equal(normalizeHeroSlides([]).length, DEFAULT_HERO_SLIDES.length);

  const custom = [
    { ...DEFAULT_HERO_SLIDES[0], id: 'b', displayOrder: 2, active: true },
    { ...DEFAULT_HERO_SLIDES[1], id: 'inactive', displayOrder: 0, active: false },
    { ...DEFAULT_HERO_SLIDES[2], id: 'a', displayOrder: 1, active: true },
  ];
  const normalized = normalizeHeroSlides(custom);
  assert.deepEqual(
    normalized.map((s) => s.id),
    ['a', 'b'],
  );
});
