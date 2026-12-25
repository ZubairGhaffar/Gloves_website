import test from 'node:test';
import assert from 'node:assert/strict';
import type { Category } from './types';
import {
  clampNumber,
  computeProductLayerStyle,
  formatShowcaseCategoryTitle,
  getAccessibleKickerColor,
  isTransparencyCapableUrl,
  isValidHexColor,
  resolveCategoryShowcase,
  splitShowcaseCategories,
} from './categoryShowcase';

const makeCategory = (overrides: Partial<Category> = {}): Category => ({
  id: 'c1',
  name: 'Assembly Gloves',
  slug: 'assembly-gloves',
  description: 'Test',
  image: '/src/assets/images/hero_assembly_gloves_1798190449855.jpg',
  parentId: null,
  displayOrder: 1,
  active: true,
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

test('resolveCategoryShowcase applies slug presets and validates custom overrides', () => {
  const cat = makeCategory();
  const resolved = resolveCategoryShowcase(cat, 0);
  assert.equal(resolved.productImage, '/src/assets/images/cutouts/assembly-glove.png');
  assert.equal(resolved.isTransparentCutout, true);
  assert.equal(resolved.stageVariant, 'diagonal-charcoal');
  assert.equal(resolved.isDarkStage, true);

  const custom = resolveCategoryShowcase(
    makeCategory({
      slug: 'custom-heat-gloves',
      showcase: {
        accentColor: 'not-a-hex',
        imageScale: 99,
        imageOffsetX: -120,
        stageVariant: 'architectural-light',
        productImage: '/uploads/custom.png',
      },
    }),
    2
  );
  assert.equal(custom.accentColor, '#F5B820');
  assert.equal(custom.imageScale, 1.65);
  assert.equal(custom.imageOffsetX, -40);
  assert.equal(custom.isDarkStage, false);
  assert.equal(custom.isTransparentCutout, true);
});

test('isTransparencyCapableUrl distinguishes PNG/WebP from opaque JPGs', () => {
  assert.equal(isTransparencyCapableUrl('/uploads/glove.png'), true);
  assert.equal(isTransparencyCapableUrl('/uploads/glove.WEBP?v=2'), true);
  assert.equal(isTransparencyCapableUrl('/uploads/glove.jpg'), false);
  assert.equal(isTransparencyCapableUrl(''), false);
});

test('isValidHexColor enforces strict 6-digit hex codes', () => {
  assert.equal(isValidHexColor('#F5B820'), true);
  assert.equal(isValidHexColor('#ea580c'), true);
  assert.equal(isValidHexColor('#fff'), false);
  assert.equal(isValidHexColor('red'), false);
});

test('computeProductLayerStyle computes negative overflow top offset and transform', () => {
  const resolved = resolveCategoryShowcase(makeCategory(), 0);
  const style = computeProductLayerStyle(resolved);
  assert.ok(style.topOffsetPx < 0);
  assert.ok(style.transform.includes('scale(1.06)'));
  assert.ok(style.hoverLiftPx >= 10);
});

test('getAccessibleKickerColor improves contrast on both dark and light stages', () => {
  // Industrial blue on dark panel gets lightened toward rgb(...)
  const lifted = getAccessibleKickerColor('#174D82', true);
  assert.ok(lifted.startsWith('rgb('));
  // Safety gold on light slab gets darkened toward rgb(...)
  const darkened = getAccessibleKickerColor('#F5B820', false);
  assert.ok(darkened.startsWith('rgb('));
  // Safety gold on dark panel stays exact brand hex
  assert.equal(getAccessibleKickerColor('#F5B820', true), '#F5B820');
  // Deep industrial blue on light slab stays exact brand hex
  assert.equal(getAccessibleKickerColor('#174D82', false), '#174D82');
});

test('splitShowcaseCategories separates featured 6 grid from full 10 list', () => {
  const slugs = [
    'assembly-gloves',
    'welding-gloves',
    'driving-gloves',
    'canadian-gloves',
    'gardening-gloves',
    'high-performance-gloves',
    'oil-gas-gloves',
    'winter-gloves',
    'high-impact-cut-resistant-gloves',
    'cotton-gloves',
  ];
  const cats = slugs.map((slug, idx) =>
    makeCategory({ id: `c-${idx}`, slug, name: slug, displayOrder: idx + 1 })
  );
  const { featured, all, hasExtra } = splitShowcaseCategories(cats);
  assert.equal(all.length, 10);
  assert.equal(featured.length, 6);
  assert.equal(hasExtra, true);
});

test('clampNumber and formatShowcaseCategoryTitle handle bounds and long names', () => {
  assert.equal(clampNumber(undefined, 0, 10, 5), 5);
  assert.equal(clampNumber(NaN, 0, 10, 5), 5);
  assert.equal(clampNumber(15, 0, 10, 5), 10);
  assert.equal(formatShowcaseCategoryTitle('High-Impact & Cut-Resistant Gloves'), 'Cut Resistant Gloves');
  assert.equal(formatShowcaseCategoryTitle('High-Performance Gloves'), 'Hi-Performance Gloves');
  assert.equal(formatShowcaseCategoryTitle('Welding Gloves'), 'Welding Gloves');
});
