const test = require('node:test');
const assert = require('node:assert/strict');
const { buildAnalyticsResponse, getAnalyticsRange } = require('../lib/analytics');

const now = new Date('2026-03-10T18:45:00.000Z');

test('builds a UTC date range including today', () => {
  assert.deepEqual(getAnalyticsRange(7, now), {
    start: '2026-03-04',
    end: '2026-03-10',
  });
});

test('fills missing dates and aggregates only records within the requested range', () => {
  const result = buildAnalyticsResponse([
    { date: '2026-03-04', pageViews: 3, sectionViews: { hero: 3, work: 2 } },
    { date: '2026-03-07', pageViews: 2, sectionViews: { about: 1, work: 1 } },
    { date: '2026-03-03', pageViews: 50, sectionViews: { hero: 50 } },
  ], 7, now);

  assert.equal(result.daily.length, 7);
  assert.equal(result.daily[0].date, '2026-03-04');
  assert.equal(result.daily[1].pageViews, 0);
  assert.equal(result.daily[3].sectionViews, 2);
  assert.deepEqual(result.totals, { pageViews: 5, sectionViews: 7 });
  assert.deepEqual(result.sections, [
    { section: 'hero', views: 3 },
    { section: 'work', views: 3 },
    { section: 'about', views: 1 },
  ]);
});

test('rejects unsupported ranges', () => {
  assert.throws(() => getAnalyticsRange(14, now), RangeError);
});
