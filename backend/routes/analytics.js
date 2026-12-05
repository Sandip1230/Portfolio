const express = require('express');
const DailyAnalytics = require('../models/DailyAnalytics');
const checkAdmin = require('../middleware/checkAdmin');
const { SECTION_NAMES, buildAnalyticsResponse, getAnalyticsRange } = require('../lib/analytics');

const router = express.Router();

router.post('/', async (req, res) => {
  const { type, section } = req.body || {};
  let increment;

  if (type === 'page') {
    increment = { pageViews: 1 };
  } else if (type === 'section' && SECTION_NAMES.includes(section)) {
    increment = { [`sectionViews.${section}`]: 1 };
  } else {
    return res.status(400).json({ error: 'Invalid analytics event' });
  }

  try {
    const date = new Date().toISOString().slice(0, 10);
    await DailyAnalytics.updateOne(
      { date },
      { $inc: increment, $setOnInsert: { date } },
      { upsert: true },
    );
    res.status(204).end();
  } catch (error) {
    console.error('Could not store aggregate analytics:', error.message);
    res.status(500).json({ error: 'Could not store analytics event' });
  }
});

router.get('/', checkAdmin, async (req, res) => {
  const days = Number(req.query.days || 7);
  if (days !== 7 && days !== 30) {
    return res.status(400).json({ error: 'Range must be 7 or 30 days' });
  }

  try {
    const now = new Date();
    const range = getAnalyticsRange(days, now);
    const response = buildAnalyticsResponse(
      await DailyAnalytics.find({
        date: { $gte: range.start, $lte: range.end },
      }).lean(),
      days,
      now,
    );
    res.json(response);
  } catch (error) {
    console.error('Could not load aggregate analytics:', error.message);
    res.status(500).json({ error: 'Could not load analytics' });
  }
});

module.exports = router;
