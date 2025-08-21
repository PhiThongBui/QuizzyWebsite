/* eslint-disable */
import Account from '../models/Account.js';
import StudySet from '../models/StudySet.js';
import Folder from '../models/Folder.js';
// import Term from '../models/Term.js';
import StudySetAnalytics from '../models/StudySetAnalytics.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import { messages } from '../constant/messages.js';
import mongoose from 'mongoose';

export const getUserStudySets = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.account?.id;

    // Kiểm tra user có tồn tại không
    const user = await Account.findById(id);
    if (!user) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: messages.notFound,
        }),
      );
    }

    // Xác định quyền xem
    let studySetFilter = {
      ownerId: new mongoose.Types.ObjectId(id),
      visibility: 'visible',
    };

    if (currentUserId && currentUserId === id) {
      studySetFilter = { ownerId: new mongoose.Types.ObjectId(id) };
    } else {
      studySetFilter = {
        ownerId: new mongoose.Types.ObjectId(id),
        accessType: 'public',
        visibility: 'visible',
      };
    }

    // Sử dụng aggregation để join với Term collection
    const studySetsWithTermCount = await StudySet.aggregate([
      { $match: studySetFilter },
      {
        $lookup: {
          from: 'terms', // Tên collection của Term model
          localField: '_id',
          foreignField: 'setId',
          as: 'termsList',
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          termCount: { $size: '$termsList' },
        },
      },
      { $sort: { createdAt: -1 } },
    ]);

    // Format kết quả theo đúng format yêu cầu
    const studySetsWithTerms = studySetsWithTermCount.map((set) => ({
      id: set._id,
      title: set.title,
      terms: set.termCount,
    }));

    return res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: {
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
          },
          studySets: studySetsWithTerms,
          totalCount: studySetsWithTerms.length,
          isOwner: currentUserId === id,
        },
      }),
    );
  } catch (error) {
    console.error('Error getting user study sets:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const getUserFolders = async (req, res) => {
  try {
    const { id } = req.params;

    const currentUserId = req.account?.id;

    // Kiểm tra user có tồn tại không
    const user = await Account.findById(id);
    if (!user) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: messages.notFound,
        }),
      );
    }

    // // Chỉ owner mới xem được folders
    // if (currentUserId !== id) {
    //   return res.status(403).json(
    //     new BaseResponse({
    //       code: 403,
    //       message: 'Access denied. Only owner can view folders.',
    //     }),
    //   );
    // }

    // Lấy folders
    const folders = await Folder.find({ createdBy: id })
      .populate({
        path: 'studySets',
        select: 'title description accessType visibility tags createdAt',
        populate: {
          path: 'ownerId',
          select: 'username email avatar',
        },
      })
      .populate('createdBy', 'username email avatar')
      .sort({ createdAt: -1 })
      .lean();

    // Format folders
    const foldersWithDetails = folders.map((folder) => ({
      ...folder,
      studySetCount: folder.studySets ? folder.studySets.length : 0,
      studySets: folder.studySets || [],
    }));

    return res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: {
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
          },
          folders: foldersWithDetails,
          totalCount: foldersWithDetails.length,
          isOwner: true,
        },
      }),
    );
  } catch (error) {
    console.error('Error getting user folders:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const incrementStudySetView = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.account?.id;
    // Kiểm tra study set có tồn tại không
    const studySet = await StudySet.findById(id);
    if (!studySet) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: messages.notFound,
        }),
      );
    }

    // Tìm hoặc tạo analytics record
    let analytics = await StudySetAnalytics.findOne({ studySetId: id });
    if (!analytics) {
      analytics = new StudySetAnalytics({ studySetId: id });
      await analytics.save();
    }

    // Kiểm tra rate limiting cho user đã đăng nhập
    if (userId) {
      const lastView = analytics.lastViewedBy.find((item) => item.userId.toString() === userId.toString());

      if (lastView && Date.now() - lastView.lastViewTime < 60000) {
        // Trả về success nhưng không tăng view
        return res.json(
          new BaseResponse({
            code: 200,
            message: 'View đã được ghi nhận trước đó',
            result: {
              views: analytics.totalViews,
              viewsToday: analytics.viewsToday,
              viewsThisWeek: analytics.viewsThisWeek,
              viewsThisMonth: analytics.viewsThisMonth,
              rateLimited: true, // Flag để frontend biết
              retryAfter: Math.ceil((60000 - (Date.now() - lastView.lastViewTime)) / 1000),
            },
          }),
        );
      }
    }

    // Cập nhật views (code giữ nguyên)
    if (userId) {
      await StudySetAnalytics.findOneAndUpdate(
        { studySetId: id },
        {
          $pull: { lastViewedBy: { userId: userId } },
        },
      );

      const result = await StudySetAnalytics.findOneAndUpdate(
        { studySetId: id },
        {
          $push: {
            lastViewedBy: {
              userId: userId,
              lastViewTime: new Date(),
            },
          },
          $inc: {
            totalViews: 1,
            viewsToday: 1,
            viewsThisWeek: 1,
            viewsThisMonth: 1,
          },
          updatedAt: new Date(),
        },
        { new: true },
      );

      return res.json(
        new BaseResponse({
          code: 200,
          message: messages.success,
          result: {
            views: result.totalViews,
            viewsToday: result.viewsToday,
            viewsThisWeek: result.viewsThisWeek,
            viewsThisMonth: result.viewsThisMonth,
            rateLimited: false,
          },
        }),
      );
    } else {
      // Xử lý anonymous user (code giữ nguyên)
      const result = await StudySetAnalytics.findOneAndUpdate(
        { studySetId: id },
        {
          $inc: {
            totalViews: 1,
            viewsToday: 1,
            viewsThisWeek: 1,
            viewsThisMonth: 1,
          },
          updatedAt: new Date(),
        },
        { new: true },
      );

      return res.json(
        new BaseResponse({
          code: 200,
          message: messages.success,
          result: {
            views: result.totalViews,
            viewsToday: result.viewsToday,
            viewsThisWeek: result.viewsThisWeek,
            viewsThisMonth: result.viewsThisMonth,
            rateLimited: false,
          },
        }),
      );
    }
  } catch (error) {
    console.error('Error incrementing study set view:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const getTopCreators = async (req, res) => {
  try {
    const { timeframe = '7days' } = req.params;
    const { limit = 9 } = req.query;

    const validTimeframes = ['1day', '7days', '30days', 'alltime'];
    if (!validTimeframes.includes(timeframe)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid timeframe. Use: 1day, 7days, 30days, or alltime',
        }),
      );
    }

    const viewField = {
      '1day': 'viewsToday',
      '7days': 'viewsThisWeek',
      '30days': 'viewsThisMonth',
      alltime: 'totalViews',
    }[timeframe];

    const topCreators = await StudySetAnalytics.aggregate([
      // Join với StudySet để lấy thông tin study set
      {
        $lookup: {
          from: 'studysets',
          localField: 'studySetId',
          foreignField: '_id',
          as: 'studySet',
        },
      },
      {
        $unwind: '$studySet',
      },
      // Lọc chỉ lấy study set public và visible
      {
        $match: {
          'studySet.accessType': 'public',
          'studySet.visibility': 'visible',
        },
      },
      // Group theo ownerId
      {
        $group: {
          _id: '$studySet.ownerId',
          totalViews: { $sum: `$${viewField}` },
          studySetCount: { $sum: 1 },
          avgViews: { $avg: `$${viewField}` },
        },
      },
      // Lọc chỉ lấy những creator có views > 0
      {
        $match: {
          totalViews: { $gt: 0 },
        },
      },
      // Sắp xếp theo totalViews giảm dần
      { $sort: { totalViews: -1 } },
      // Giới hạn số lượng
      { $limit: parseInt(limit) },
      // Join với Account để lấy thông tin user
      {
        $lookup: {
          from: 'accounts',
          localField: '_id',
          foreignField: '_id',
          as: 'owner',
        },
      },
      // Format output
      {
        $project: {
          id: '$_id',
          name: { $arrayElemAt: ['$owner.username', 0] },
          avatar: { $arrayElemAt: ['$owner.avatar', 0] },
          avatarColor: { $arrayElemAt: ['$owner.avatarColor', 0] },
          avatarText: {
            $substr: [{ $toUpper: { $arrayElemAt: ['$owner.username', 0] } }, 0, 2],
          },
          totalViews: 1,
          studySetCount: 1,
          avgViews: { $round: ['$avgViews', 1] },
        },
      },
    ]);

    if (topCreators.length === 0) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: messages.notFound,
        }),
      );
    }

    // Format response để match với frontend structure
    const formattedCreators = topCreators.map((creator, index) => ({
      id: creator.id,
      name: creator.name || 'Unknown User',
      avatar: creator.avatar || '',
      avatarColor: creator.avatarColor || '#4257B2',
      avatarText: creator.avatarText || creator.name?.substring(0, 2).toUpperCase() || 'UN',
      totalViews: creator.totalViews,
      studySetCount: creator.studySetCount,
      avgViews: creator.avgViews,
    }));

    res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: formattedCreators,
      }),
    );
  } catch (error) {
    console.error('Error getting top creators:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const getCreatorStats = async (req, res) => {
  try {
    const { ownerId } = req.params;

    const stats = await StudySetAnalytics.aggregate([
      // Join với StudySet để lấy thông tin study set
      {
        $lookup: {
          from: 'studysets',
          localField: 'studySetId',
          foreignField: '_id',
          as: 'studySet',
        },
      },
      {
        $unwind: '$studySet',
      },
      // Lọc theo ownerId và điều kiện public/visible
      {
        $match: {
          'studySet.ownerId': new mongoose.Types.ObjectId(ownerId),
          'studySet.accessType': 'public',
          'studySet.visibility': 'visible',
        },
      },
      // Group theo ownerId để tính tổng stats
      {
        $group: {
          _id: '$studySet.ownerId',
          totalViews: { $sum: '$totalViews' },
          viewsToday: { $sum: '$viewsToday' },
          viewsThisWeek: { $sum: '$viewsThisWeek' },
          viewsThisMonth: { $sum: '$viewsThisMonth' },
          studySetCount: { $sum: 1 },
          avgViews: { $avg: '$totalViews' },
        },
      },
      // Join với Account để lấy thông tin owner
      {
        $lookup: {
          from: 'accounts',
          localField: '_id',
          foreignField: '_id',
          as: 'owner',
        },
      },
      // Format output
      {
        $project: {
          ownerInfo: { $arrayElemAt: ['$owner', 0] },
          totalViews: 1,
          viewsToday: 1,
          viewsThisWeek: 1,
          viewsThisMonth: 1,
          studySetCount: 1,
          avgViews: { $round: ['$avgViews', 1] },
        },
      },
    ]);

    if (stats.length === 0) {
      // Kiểm tra xem owner có tồn tại không
      const ownerExists = await mongoose.model('Account').findById(ownerId);
      if (!ownerExists) {
        return res.status(404).json(
          new BaseResponse({
            code: 404,
            message: 'Owner not found',
          }),
        );
      }

      // Owner tồn tại nhưng không có study set public nào
      return res.json(
        new BaseResponse({
          code: 200,
          message: messages.success,
          result: {
            _id: ownerId,
            ownerInfo: ownerExists,
            totalViews: 0,
            viewsToday: 0,
            viewsThisWeek: 0,
            viewsThisMonth: 0,
            studySetCount: 0,
            avgViews: 0,
          },
        }),
      );
    }

    res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: stats[0],
      }),
    );
  } catch (error) {
    console.error('Error getting creator stats:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const resetViewCounters = async (req, res) => {
  try {
    const { type } = req.body; // 'daily', 'weekly', 'monthly'

    let updateField = {};
    let resetField = '';
    let message = '';

    switch (type) {
      case 'daily':
        updateField = {
          viewsToday: 0,
          lastDayReset: new Date(),
        };
        resetField = 'lastDayReset';
        message = 'Daily views reset successfully';
        break;
      case 'weekly':
        updateField = {
          viewsThisWeek: 0,
          lastWeekReset: new Date(),
        };
        resetField = 'lastWeekReset';
        message = 'Weekly views reset successfully';
        break;
      case 'monthly':
        updateField = {
          viewsThisMonth: 0,
          lastMonthReset: new Date(),
        };
        resetField = 'lastMonthReset';
        message = 'Monthly views reset successfully';
        break;
      case 'all':
        updateField = {
          viewsToday: 0,
          viewsThisWeek: 0,
          viewsThisMonth: 0,
          lastDayReset: new Date(),
          lastWeekReset: new Date(),
          lastMonthReset: new Date(),
        };
        message = 'All view counters reset successfully';
        break;
      default:
        return res.status(400).json(
          new BaseResponse({
            code: 400,
            message: 'Invalid reset type. Use: daily, weekly, monthly, or all',
          }),
        );
    }

    // Cập nhật tất cả analytics records
    const result = await StudySetAnalytics.updateMany(
      {},
      {
        $set: {
          ...updateField,
          updatedAt: new Date(),
        },
      },
    );

    res.json(
      new BaseResponse({
        code: 200,
        message: message,
        result: {
          modifiedCount: result.modifiedCount,
          resetType: type,
          resetTime: new Date(),
        },
      }),
    );
  } catch (error) {
    console.error('Error resetting view counters:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

// Hàm tự động reset counters theo thời gian thực
export const autoResetCounters = async (req, res) => {
  try {
    const now = new Date();
    let resetCount = 0;

    // Tìm tất cả analytics cần reset
    const analyticsToReset = await StudySetAnalytics.find({});

    for (const analytics of analyticsToReset) {
      const updates = {};
      let needUpdate = false;

      // Check daily reset
      if (shouldResetDaily(analytics.lastDayReset, now)) {
        updates.viewsToday = 0;
        updates.lastDayReset = now;
        needUpdate = true;
      }

      // Check weekly reset
      if (shouldResetWeekly(analytics.lastWeekReset, now)) {
        updates.viewsThisWeek = 0;
        updates.lastWeekReset = now;
        needUpdate = true;
      }

      // Check monthly reset
      if (shouldResetMonthly(analytics.lastMonthReset, now)) {
        updates.viewsThisMonth = 0;
        updates.lastMonthReset = now;
        needUpdate = true;
      }

      if (needUpdate) {
        await StudySetAnalytics.updateOne(
          { _id: analytics._id },
          {
            $set: {
              ...updates,
              updatedAt: now,
            },
          },
        );
        resetCount++;
      }
    }

    res.json(
      new BaseResponse({
        code: 200,
        message: 'Auto reset completed',
        result: {
          resetCount,
          resetTime: now,
        },
      }),
    );
  } catch (error) {
    console.error('Error in auto reset:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const toggleStarTerm = async (req, res) => {
  try {
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    const { termId, studySetId } = req.body;

    if (!termId || !studySetId) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Term ID and Study Set ID are required',
        }),
      );
    }

    const account = await Account.findById(userId);
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found' }));
    }

    // Kiểm tra xem term đã được star chưa
    const existingStarIndex = account.starredTerms.findIndex(
      (star) => star.termId.toString() === termId && star.studySetId.toString() === studySetId,
    );

    let isStarred = false;
    let message = '';

    if (existingStarIndex > -1) {
      // Unstar term
      account.starredTerms.splice(existingStarIndex, 1);
      message = 'Term unstarred successfully';
      isStarred = false;
    } else {
      // Star term
      account.starredTerms.push({
        termId,
        studySetId,
        starredAt: new Date(),
      });
      message = 'Term starred successfully';
      isStarred = true;
    }

    await account.save();

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message,
        result: { isStarred, termId, studySetId },
      }),
    );
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getStarredTerms = async (req, res) => {
  try {
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    const { studySetId } = req.query;

    const account = await Account.findById(userId)
      .populate({
        path: 'starredTerms.termId',
        select: 'term definition',
      })
      .populate({
        path: 'starredTerms.studySetId',
        select: 'title',
      });

    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found' }));
    }

    let starredTerms = account.starredTerms;

    // Lọc theo studySetId nếu có
    if (studySetId) {
      starredTerms = starredTerms.filter((star) => star.studySetId._id.toString() === studySetId);
    }

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Starred terms retrieved successfully',
        result: starredTerms,
      }),
    );
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Helper functions
