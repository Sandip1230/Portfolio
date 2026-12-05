const mongoose = require('mongoose');

const dailyAnalyticsSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true },
  pageViews: { type: Number, default: 0, min: 0 },
  sectionViews: { type: Map, of: Number, default: {} },
});

module.exports = mongoose.model('DailyAnalytics', dailyAnalyticsSchema);
