/* eslint-disable */
// services/autoReset.js
import cron from 'node-cron';
import StudySetAnalytics from '../../models/StudySetAnalytics.js';

const resetJobs = [
  {
    schedule: '0 0 * * *',
    name: 'daily',
    action: async () => {
      const result = await StudySetAnalytics.updateMany(
        {},
        {
          $set: {
            viewsToday: 0,
            lastDayReset: new Date(),
            updatedAt: new Date(),
          },
        },
      );
      console.log(`✅ Daily reset: ${result.modifiedCount} records updated`);
    },
  },
  {
    schedule: '0 0 * * 0',
    name: 'weekly',
    action: async () => {
      const result = await StudySetAnalytics.updateMany(
        {},
        {
          $set: {
            viewsThisWeek: 0,
            lastWeekReset: new Date(),
            updatedAt: new Date(),
          },
        },
      );
      console.log(`✅ Weekly reset: ${result.modifiedCount} records updated`);
    },
  },
  {
    schedule: '0 0 1 * *',
    name: 'monthly',
    action: async () => {
      const result = await StudySetAnalytics.updateMany(
        {},
        {
          $set: {
            viewsThisMonth: 0,
            lastMonthReset: new Date(),
            updatedAt: new Date(),
          },
        },
      );
      console.log(`✅ Monthly reset: ${result.modifiedCount} records updated`);
    },
  },
];

// Khởi tạo tất cả cron jobs
resetJobs.forEach((job) => {
  if (cron.validate(job.schedule)) {
    cron.schedule(
      job.schedule,
      async () => {
        try {
          console.log(`🕒 Running ${job.name} reset at:`, new Date());
          await job.action();
        } catch (error) {
          console.error(`❌ ${job.name} reset error:`, error);
        }
      },
      {
        timezone: 'Asia/Ho_Chi_Minh',
      },
    );
    console.log(`✅ ${job.name} reset scheduled`);
  } else {
    console.error(`❌ Invalid cron expression for ${job.name}: ${job.schedule}`);
  }
});

console.log('🕒 Auto reset scheduler started');
