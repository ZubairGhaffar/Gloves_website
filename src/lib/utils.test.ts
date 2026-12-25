import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugify,
  classifyExhibition,
  isSlideScheduleActive,
  generateReferenceNumber,
  mergeBasketItem,
  getTotalBasketUnits,
  isSafeHref,
  escapeCsvCell,
  buildCatalogSearchParams,
} from './utils';

test('slugify normalizes industrial product titles cleanly', () => {
  assert.equal(slugify('High-Impact & Cut-Resistant Gloves!'), 'high-impact-cut-resistant-gloves');
  assert.equal(slugify('  Oil & Gas  TPR Pro  '), 'oil-gas-tpr-pro');
});

test('classifyExhibition separates upcoming and past events automatically', () => {
  const ref = new Date('2026-06-15T12:00:00Z');
  assert.equal(classifyExhibition({ endDate: '2026-10-20' }, ref), 'upcoming');
  assert.equal(classifyExhibition({ endDate: '2026-01-10' }, ref), 'past');
});

test('isSlideScheduleActive honors active toggle and schedule windows', () => {
  const now = new Date('2026-06-15T12:00:00Z');
  assert.equal(isSlideScheduleActive({ active: false }, now), false);
  assert.equal(isSlideScheduleActive({ active: true, startDate: '2026-07-01' }, now), false);
  assert.equal(isSlideScheduleActive({ active: true, endDate: '2026-05-01' }, now), false);
  assert.equal(
    isSlideScheduleActive({ active: true, startDate: '2026-06-01', endDate: '2026-07-01' }, now),
    true
  );
});

test('generateReferenceNumber produces padded B2B tracking numbers', () => {
  assert.equal(generateReferenceNumber('ZE-Q', 7, 2026), 'ZE-Q-2026-0007');
  assert.equal(generateReferenceNumber('ZE-CM', 142, 2026), 'ZE-CM-2026-0142');
});

test('mergeBasketItem merges matching SKU/size/color and preserves distinct variants', () => {
  const initial = [{ productId: 'p1', name: 'WeldPro Split', sku: 'ZE-WLD-101', size: 'L', color: 'Brown', quantity: 100 }];
  const merged = mergeBasketItem(initial, {
    productId: 'p1',
    name: 'WeldPro Split',
    sku: 'ZE-WLD-101',
    size: 'l',
    color: 'Brown',
    quantity: 50,
  });
  assert.equal(merged.length, 1);
  assert.equal(merged[0].quantity, 150);

  const distinct = mergeBasketItem(merged, {
    productId: 'p1',
    name: 'WeldPro Split',
    sku: 'ZE-WLD-101',
    size: 'XL',
    color: 'Brown',
    quantity: 40,
  });
  assert.equal(distinct.length, 2);
  assert.equal(getTotalBasketUnits(distinct), 190);
});

test('isSafeHref rejects javascript: and data: schemes', () => {
  assert.equal(isSafeHref('/products/assembly-gloves'), true);
  assert.equal(isSafeHref('https://zenthent.com'), true);
  assert.equal(isSafeHref('mailto:info@zenthent.com'), true);
  assert.equal(isSafeHref('javascript:alert(1)'), false);
  assert.equal(isSafeHref('data:text/html,<script>alert(1)</script>'), false);
});

test('escapeCsvCell quotes commas and double quotes properly', () => {
  assert.equal(escapeCsvCell('Heavy Duty, Split Leather'), '"Heavy Duty, Split Leather"');
  assert.equal(escapeCsvCell('14" Gauntlet'), '"14"" Gauntlet"');
});

test('buildCatalogSearchParams omits empty values and page 1', () => {
  const params = buildCatalogSearchParams({ q: 'welding', category: '', page: 1, sort: 'featured' });
  assert.equal(params.toString(), 'q=welding&sort=featured');
});
