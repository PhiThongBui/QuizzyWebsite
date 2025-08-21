/* eslint-disable */
// middleware/autoResetMiddleware.js
import StudySetAnalytics from '../models/StudySetAnalytics.js';

// Helper functions
const shouldResetDaily = (lastReset, now) => {
  return (
    now.getDate() !== lastReset.getDate() ||
    now.getMonth() !== lastReset.getMonth() ||
    now.getFullYear() !== lastReset.getFullYear()
  );
};

const shouldResetWeekly = (lastReset, now) => {
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  return lastReset < weekStart;
};

const shouldResetMonthly = (lastReset, now) => {
  return now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear();
};

const performAutoReset = async () => {
  try {
    const now = new Date();
    let resetCount = 0;

    const analyticsToReset = await StudySetAnalytics.find({});

    for (const analytics of analyticsToReset) {
      const updates = {};
      let needUpdate = false;

      if (shouldResetDaily(analytics.lastDayReset, now)) {
        updates.viewsToday = 0;
        updates.lastDayReset = now;
        needUpdate = true;
      }

      if (shouldResetWeekly(analytics.lastWeekReset, now)) {
        updates.viewsThisWeek = 0;
        updates.lastWeekReset = now;
        needUpdate = true;
      }

      if (shouldResetMonthly(analytics.lastMonthReset, now)) {
        updates.viewsThisMonth = 0;
        updates.lastMonthReset = now;
        needUpdate = true;
      }

      if (needUpdate) {
        await StudySetAnalytics.updateOne({ _id: analytics._id }, { $set: { ...updates, updatedAt: now } });
        resetCount++;
      }
    }

    if (resetCount > 0) {
      console.log(`✅ Auto reset completed: ${resetCount} records updated`);
    }

    return resetCount;
  } catch (error) {
    console.error('❌ Auto reset error:', error);
    return 0;
  }
};

// Middleware tự động reset
export const autoResetMiddleware = async (req, res, next) => {
  try {
    // Chỉ chạy cho các route liên quan đến analytics
    const analyticsRoutes = ['/topcreator', '/studyset', '/library'];
    const shouldRun = analyticsRoutes.some((route) => req.path.includes(route));

    if (shouldRun) {
      // Kiểm tra cache để tránh chạy quá nhiều
      const lastCheck = global.lastAutoResetCheck || 0;
      const FIVE_MINUTES = 5 * 60 * 1000;

      if (Date.now() - lastCheck > FIVE_MINUTES) {
        // Chạy trong background để không block request
        setImmediate(async () => {
          await performAutoReset();
        });

        global.lastAutoResetCheck = Date.now();
      }
    }

    next();
  } catch (error) {
    console.error('Auto reset middleware error:', error);
    next(); // Không block request chính
  }
};
