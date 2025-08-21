/* eslint-disable */
// models/studySetAnalytics.js
import mongoose from 'mongoose';

const studySetAnalyticsSchema = new mongoose.Schema({
  studySetId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySet', required: true, unique: true },

  // View counters
  totalViews: { type: Number, default: 0 },
  viewsToday: { type: Number, default: 0 },
  viewsThisWeek: { type: Number, default: 0 },
  viewsThisMonth: { type: Number, default: 0 },

  // Rate limiting
  lastViewedBy: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
      lastViewTime: { type: Date },
      _id: false,
    },
  ],

  // Reset tracking
  lastDayReset: { type: Date, default: Date.now },
  lastWeekReset: { type: Date, default: Date.now },
  lastMonthReset: { type: Date, default: Date.now },

  updatedAt: { type: Date, default: Date.now },
});

// Indexes cho analytics
studySetAnalyticsSchema.index({ studySetId: 1 });
studySetAnalyticsSchema.index({ totalViews: -1 });
studySetAnalyticsSchema.index({ viewsToday: -1 });
studySetAnalyticsSchema.index({ viewsThisWeek: -1 });
studySetAnalyticsSchema.index({ viewsThisMonth: -1 });
studySetAnalyticsSchema.index({ 'lastViewedBy.userId': 1, 'lastViewedBy.lastViewTime': -1 });

export default mongoose.model('StudySetAnalytics', studySetAnalyticsSchema);
