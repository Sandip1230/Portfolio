const SECTION_NAMES = Object.freeze([
  'hero',
  'about',
  'skills',
  'work',
  'achievements',
  'experience',
  'contact',
]);

function getAnalyticsRange(days, now = new Date()) {
  if (days !== 7 && days !== 30) {
    throw new RangeError('Analytics range must be 7 or 30 days');
  }

  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days + 1);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

function toSectionObject(value) {
  if (value instanceof Map) return Object.fromEntries(value);
  return value && typeof value === 'object' ? value : {};
}

function buildAnalyticsResponse(records, days, now = new Date()) {
  const range = getAnalyticsRange(days, now);
  const byDate = new Map(records.map(record => [record.date, record]));
  const daily = [];
  const sectionTotals = new Map();
  const start = new Date(`${range.start}T00:00:00.000Z`);

  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + offset);
    const dateKey = date.toISOString().slice(0, 10);
    const record = byDate.get(dateKey);
    const sectionViews = toSectionObject(record?.sectionViews);
    const sectionCount = Object.values(sectionViews).reduce((sum, count) => sum + count, 0);

    daily.push({
      date: dateKey,
      pageViews: record?.pageViews || 0,
      sectionViews: sectionCount,
    });

    Object.entries(sectionViews).forEach(([section, count]) => {
      sectionTotals.set(section, (sectionTotals.get(section) || 0) + count);
    });
  }

  return {
    range: { days, ...range },
    totals: {
      pageViews: daily.reduce((sum, day) => sum + day.pageViews, 0),
      sectionViews: daily.reduce((sum, day) => sum + day.sectionViews, 0),
    },
    daily,
    sections: SECTION_NAMES
      .map(section => ({ section, views: sectionTotals.get(section) || 0 }))
      .filter(section => section.views > 0)
      .sort((a, b) => b.views - a.views || a.section.localeCompare(b.section)),
  };
}

module.exports = { SECTION_NAMES, getAnalyticsRange, buildAnalyticsResponse };
