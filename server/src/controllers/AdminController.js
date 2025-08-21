/* eslint-disable */
import { messages } from '../constant/messages.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import Account from '../models/Account.js';
import Folder from '../models/Folder.js';
import StudySet from '../models/StudySet.js';
import moment from 'moment';
import mongoose from 'mongoose';

export const getAllUsers = async (req, res) => {
  try {
    const { status, role, ageRange, startDate, endDate, page = 1, limit = 10, search } = req.query;

    // Tạo filter condition
    let filterCondition = {};

    // Filter theo status
    if (status) {
      filterCondition.active = status === 'active';
    }

    // Filter theo role
    if (role) {
      filterCondition.role = role;
    }

    // Filter theo registration date
    if (startDate && endDate) {
      filterCondition.createdAt = {
        $gte: moment(startDate).startOf('day').toDate(),
        $lte: moment(endDate).endOf('day').toDate(),
      };
    }

    // Filter theo search (username hoặc email)
    if (search) {
      filterCondition.$or = [{ username: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    }
    // Pagination
    const pageNumber = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNumber - 1) * pageSize;

    // Query với filter và pagination
    const users = await Account.find(filterCondition).sort({ createdAt: -1 }).skip(skip).limit(pageSize);

    // Đếm tổng số records
    const totalUsers = await Account.countDocuments(filterCondition);

    // Tính tuổi và filter theo age range
    let filteredUsers = users.map((user) => {
      const age = user.dob ? moment().diff(moment(user.dob), 'years') : null;
      return {
        ...user.toObject(),
        age: age,
      };
    });

    // Filter theo age range nếu có
    if (ageRange) {
      filteredUsers = filteredUsers.filter((user) => {
        if (!user.age) return false;

        switch (ageRange) {
          case '18-25':
            return user.age >= 18 && user.age <= 25;
          case '26-35':
            return user.age >= 26 && user.age <= 35;
          case '36-45':
            return user.age >= 36 && user.age <= 45;
          case '46+':
            return user.age >= 46;
          default:
            return true;
        }
      });
    }

    const result = filteredUsers.map((user) => ({
      id: user._id.toString(),
      name: user.username,
      email: user.email,
      role: user.role,
      status: user.active ? 'active' : 'inactive',
      loginType: user.loginType,
      isEmailVerified: user.isEmailVerified,
      bio: user.bio || '',
      dob: user.dob ? user.dob.toISOString() : null,
      age: user.age,
      preferredLang: user.preferredLang,
      profilePicture: user.profilePicture || user.avatar?.url || null,
      createdAt: user.createdAt?.toISOString(),
      updatedAt: user.updatedAt?.toISOString(),
    }));

    // Pagination info
    const pagination = {
      currentPage: pageNumber,
      totalPages: Math.ceil(totalUsers / pageSize),
      totalUsers: totalUsers,
      usersPerPage: pageSize,
      hasNextPage: pageNumber < Math.ceil(totalUsers / pageSize),
      hasPrevPage: pageNumber > 1,
    };

    res.json(
      new BaseResponse({
        code: 200,
        message: 'Users retrieved successfully',
        result: {
          users: result,
          pagination,
          filters: {
            status,
            role,
            ageRange,
            dateRange: startDate && endDate ? { startDate, endDate } : null,
            search,
          },
        },
      }),
    );
  } catch (error) {
    console.error('Error in getAllUsers:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const getUserRolePercentages = async (req, res) => {
  try {
    const roleLabels = ['Learner', 'Content', 'Support', 'Admin'];
    const roleKeys = ['learner', 'content', 'support', 'admin'];

    // Đếm số lượng user từng role
    const roleCounts = await Promise.all(roleKeys.map((role) => Account.countDocuments({ role })));

    const totalUsers = roleCounts.reduce((a, b) => a + b, 0);

    // Tính phần trăm cho từng role, làm tròn 2 số thập phân
    const rolePercentages =
      totalUsers === 0
        ? roleCounts.map(() => 0)
        : roleCounts.map((count) => Number(((count / totalUsers) * 100).toFixed(2)));

    // Trả về labels và percentages
    res.json(
      new BaseResponse({
        code: 200,
        message: 'User role percentages',
        result: {
          labels: roleLabels,
          percentages: rolePercentages,
        },
      }),
    );
  } catch (error) {
    console.error('Error in getUserRolePercentages:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};

export const getNewUsersStatistics = async (req, res) => {
  try {
    const { startDate, endDate, period } = req.query;

    // Xác định khoảng thời gian
    let start, end;
    if (startDate && endDate) {
      start = moment(startDate).startOf('day');
      end = moment(endDate).endOf('day');
    } else if (period) {
      // Xử lý theo period từ frontend
      const today = moment();
      switch (period) {
        case 'lastWeek':
          start = today.clone().subtract(7, 'days').startOf('day');
          end = today.clone().endOf('day');
          break;
        case 'last15Days':
          start = today.clone().subtract(15, 'days').startOf('day');
          end = today.clone().endOf('day');
          break;
        case 'lastMonth':
          start = today.clone().subtract(1, 'month').startOf('day');
          end = today.clone().endOf('day');
          break;
        default:
          start = today.clone().subtract(7, 'days').startOf('day');
          end = today.clone().endOf('day');
      }
    } else {
      // Mặc định lấy 7 ngày gần nhất (Last Week)
      start = moment().subtract(7, 'days').startOf('day');
      end = moment().endOf('day');
    }

    // Tạo match condition
    const matchCondition = {
      createdAt: {
        $gte: start.toDate(),
        $lte: end.toDate(),
      },
    };

    // Group dữ liệu theo ngày
    const groupBy = {
      year: { $year: '$createdAt' },
      month: { $month: '$createdAt' },
      day: { $dayOfMonth: '$createdAt' },
    };

    // Tạo danh sách các ngày trong khoảng thời gian
    const periods = [];
    let currentDay = start.clone();
    while (currentDay.isSameOrBefore(end, 'day')) {
      periods.push({
        period: currentDay.format('DD/MM'),
        fullDate: currentDay.format('YYYY-MM-DD'),
        sortKey: currentDay.format('YYYY-MM-DD'),
        dayOfWeek: currentDay.format('dddd'),
        newUsers: 0,
      });
      currentDay.add(1, 'day');
    }

    // Aggregation pipeline
    const pipeline = [
      { $match: matchCondition },
      {
        $group: {
          _id: groupBy,
          count: { $sum: 1 },
          users: {
            $push: {
              id: '$_id',
              username: '$username',
              email: '$email',
              createdAt: '$createdAt',
              role: '$role',
            },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ];

    const aggregationResult = await Account.aggregate(pipeline);

    // Xử lý kết quả và map với periods
    const resultMap = new Map();

    aggregationResult.forEach((item) => {
      const date = moment({
        year: item._id.year,
        month: item._id.month - 1,
        day: item._id.day,
      });
      const key = date.format('DD/MM');

      resultMap.set(key, {
        period: key,
        newUsers: item.count,
        details: item.users,
      });
    });

    // Merge với periods để đảm bảo có đầy đủ dữ liệu
    const finalResult = periods.map((period) => {
      const data = resultMap.get(period.period);
      return {
        period: period.period,
        newUsers: data ? data.newUsers : 0,
        fullDate: period.fullDate,
        dayOfWeek: period.dayOfWeek,
        details: data ? data.details : [],
      };
    });

    // Tính toán thống kê bổ sung
    const totalNewUsers = finalResult.reduce((sum, item) => sum + item.newUsers, 0);
    const averagePerPeriod = finalResult.length > 0 ? totalNewUsers / finalResult.length : 0;

    // Tính phần trăm thay đổi so với kỳ trước
    const daysDiff = end.diff(start, 'days') + 1;
    let previousStart, previousEnd;

    // Tính toán kỳ trước dựa trên period
    if (period === 'lastWeek') {
      previousStart = start.clone().subtract(7, 'days');
      previousEnd = end.clone().subtract(7, 'days');
    } else if (period === 'last15Days') {
      previousStart = start.clone().subtract(15, 'days');
      previousEnd = end.clone().subtract(15, 'days');
    } else if (period === 'lastMonth') {
      previousStart = start.clone().subtract(1, 'month');
      previousEnd = end.clone().subtract(1, 'month');
    } else {
      // Default: so sánh với cùng số ngày trước đó
      previousStart = start.clone().subtract(daysDiff, 'days');
      previousEnd = start.clone().subtract(1, 'day').endOf('day');
    }

    const previousPeriodCount = await Account.countDocuments({
      createdAt: {
        $gte: previousStart.toDate(),
        $lte: previousEnd.toDate(),
      },
    });

    const changePercentage =
      previousPeriodCount > 0
        ? (((totalNewUsers - previousPeriodCount) / previousPeriodCount) * 100).toFixed(1)
        : totalNewUsers > 0
          ? 100
          : 0;

    // Xác định period label cho response
    const getPeriodLabel = () => {
      if (period === 'lastWeek') return 'Last 7 Days';
      if (period === 'last15Days') return 'Last 15 Days';
      if (period === 'lastMonth') return 'Last Month';
      return `${daysDiff} Days`;
    };

    const result = {
      data: finalResult,
      summary: {
        totalNewUsers,
        averagePerPeriod: Math.round(averagePerPeriod),
        changePercentage: `${changePercentage > 0 ? '+' : ''}${changePercentage}%`,
        timeFilter: 'day',
        period: period || 'custom',
        periodLabel: getPeriodLabel(),
        dateRange: {
          start: start.format('YYYY-MM-DD'),
          end: end.format('YYYY-MM-DD'),
        },
        // Thêm metadata cho frontend
        metadata: {
          hasData: totalNewUsers > 0,
          periodCount: finalResult.length,
          daysDiff: daysDiff,
          previousPeriodCount,
          queryExecutedAt: new Date().toISOString(),
        },
      },
    };

    res.json(
      new BaseResponse({
        code: 200,
        message: `New users statistics retrieved successfully for ${getPeriodLabel()}`,
        result,
      }),
    );
  } catch (error) {
    console.error('Error in getNewUsersStatistics:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
        result: null,
      }),
    );
  }
};

// API getUsersOverview đã được cải thiện
export const getUsersOverview = async (req, res) => {
  try {
    const today = moment().startOf('day');
    const yesterday = moment().subtract(1, 'day').startOf('day');
    const thisWeek = moment().startOf('week');
    const lastWeek = moment().subtract(1, 'week').startOf('week');
    const thisMonth = moment().startOf('month');
    const lastMonth = moment().subtract(1, 'month').startOf('month');

    // Đếm users hôm nay
    const todayUsers = await Account.countDocuments({
      createdAt: { $gte: today.toDate() },
    });

    // Đếm users hôm qua
    const yesterdayUsers = await Account.countDocuments({
      createdAt: {
        $gte: yesterday.toDate(),
        $lt: today.toDate(),
      },
    });

    // Đếm users tuần này
    const thisWeekUsers = await Account.countDocuments({
      createdAt: { $gte: thisWeek.toDate() },
    });

    // Đếm users tuần trước
    const lastWeekUsers = await Account.countDocuments({
      createdAt: {
        $gte: lastWeek.toDate(),
        $lt: thisWeek.toDate(),
      },
    });

    // Đếm users tháng này
    const thisMonthUsers = await Account.countDocuments({
      createdAt: { $gte: thisMonth.toDate() },
    });

    // Đếm users tháng trước
    const lastMonthUsers = await Account.countDocuments({
      createdAt: {
        $gte: lastMonth.toDate(),
        $lt: thisMonth.toDate(),
      },
    });

    // Tổng số users
    const totalUsers = await Account.countDocuments();

    // Đếm active users (đăng nhập trong 30 ngày qua)
    const activeUsers = await Account.countDocuments({
      active: true,
      createdAt: { $gte: moment().subtract(30, 'days').toDate() },
    });

    // Tính phần trăm thay đổi
    const dailyChange =
      yesterdayUsers > 0 ? (((todayUsers - yesterdayUsers) / yesterdayUsers) * 100).toFixed(1) : todayUsers > 0 ? 100 : 0;

    const weeklyChange =
      lastWeekUsers > 0 ? (((thisWeekUsers - lastWeekUsers) / lastWeekUsers) * 100).toFixed(1) : thisWeekUsers > 0 ? 100 : 0;

    const monthlyChange =
      lastMonthUsers > 0
        ? (((thisMonthUsers - lastMonthUsers) / lastMonthUsers) * 100).toFixed(1)
        : thisMonthUsers > 0
          ? 100
          : 0;

    const result = {
      totalUsers,
      todayUsers,
      thisWeekUsers,
      thisMonthUsers,
      dailyChange: `${dailyChange > 0 ? '+' : ''}${dailyChange}%`,
      weeklyChange: `${weeklyChange > 0 ? '+' : ''}${weeklyChange}%`,
      monthlyChange: `${monthlyChange > 0 ? '+' : ''}${monthlyChange}%`,
      // Thêm thông tin chi tiết
      details: {
        yesterdayUsers,
        lastWeekUsers,
        lastMonthUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
      },
    };

    res.json(
      new BaseResponse({
        code: 200,
        message: 'Users overview retrieved successfully',
        result,
      }),
    );
  } catch (error) {
    console.error('Error in getUsersOverview:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
        result: null,
      }),
    );
  }
};

export const changeStatusUser = async (req, res) => {
  // const userId = req.account?.id;
  try {
    const { userId, typeactive } = req.body;
    const actives = typeactive === 'active' ? true : false;
    console.log(typeactive);

    const active = Boolean(actives);
    // Validate input
    if (!userId) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'User ID is required',
        }),
      );
    }

    if (typeof active !== 'boolean') {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Active status must be a boolean value',
        }),
      );
    }

    // Tìm user theo ID
    const user = await Account.findById(userId);
    if (!user) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'User not found',
        }),
      );
    }

    // Kiểm tra quyền - không cho phép deactivate admin
    if (!active && user.role === 'admin') {
      return res.status(403).json(
        new BaseResponse({
          code: 403,
          message: 'Cannot deactivate admin account',
        }),
      );
    }
    // Cập nhật trạng thái
    const updatedUser = await Account.findByIdAndUpdate(userId, { active }, { new: true, runValidators: true }).select(
      '-passwordHash -refreshTokens -emailVerificationOTP -resetPasswordOTP',
    );

    // Format result data
    const result = {
      user: {
        _id: updatedUser._id,
        email: updatedUser.email,
        username: updatedUser.username,
        role: updatedUser.role,
        active: updatedUser.active,
        isEmailVerified: updatedUser.isEmailVerified,
        avatar: updatedUser.avatar,
        profilePicture: updatedUser.profilePicture,
        bio: updatedUser.bio,
        preferredLang: updatedUser.preferredLang,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
      statusChanged: {
        from: !active,
        to: active,
        changedAt: new Date().toISOString(),
      },
    };
    res.json(new BaseResponse({ code: 200, message: messages?.success, result }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getNewFoldersAndSetsStatistics = async (req, res) => {
  try {
    const { startDate, endDate, period } = req.query;

    // Xác định khoảng thời gian
    let start, end;
    if (startDate && endDate) {
      start = moment(startDate).startOf('day');
      end = moment(endDate).endOf('day');
    } else if (period) {
      const today = moment();
      switch (period) {
        case 'lastWeek':
          start = today.clone().subtract(7, 'days').startOf('day');
          end = today.clone().endOf('day');
          break;
        case 'last15Days':
          start = today.clone().subtract(15, 'days').startOf('day');
          end = today.clone().endOf('day');
          break;
        case 'lastMonth':
          start = today.clone().subtract(1, 'month').startOf('day');
          end = today.clone().endOf('day');
          break;
        case 'lastYear':
          start = today.clone().subtract(1, 'year').startOf('day');
          end = today.clone().endOf('day');
          break;
        default:
          start = today.clone().subtract(1, 'year').startOf('day');
          end = today.clone().endOf('day');
      }
    } else {
      // Mặc định lấy 1 năm gần nhất
      start = moment().subtract(1, 'year').startOf('day');
      end = moment().endOf('day');
    }

    // Match condition cho cả folders và sets
    const matchCondition = {
      createdAt: {
        $gte: start.toDate(),
        $lte: end.toDate(),
      },
    };

    // Xác định group by dựa trên period
    let groupBy, dateFormat;
    if (period === 'lastYear' || !period) {
      // Group theo tháng cho yearly view
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
      };
      dateFormat = 'MMM';
    } else {
      // Group theo ngày cho các period khác
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
        day: { $dayOfMonth: '$createdAt' },
      };
      dateFormat = 'DD/MM';
    }

    // Tạo danh sách periods
    const periods = [];
    let currentPeriod = start.clone();

    if (period === 'lastYear' || !period) {
      // Tạo 12 tháng
      while (currentPeriod.isSameOrBefore(end, 'month')) {
        periods.push({
          period: currentPeriod.format('MMM'),
          fullDate: currentPeriod.format('YYYY-MM'),
          sortKey: currentPeriod.format('YYYY-MM'),
          folders: 0,
          sets: 0,
          total: 0,
        });
        currentPeriod.add(1, 'month');
      }
    } else {
      // Tạo theo ngày
      while (currentPeriod.isSameOrBefore(end, 'day')) {
        periods.push({
          period: currentPeriod.format('DD/MM'),
          fullDate: currentPeriod.format('YYYY-MM-DD'),
          sortKey: currentPeriod.format('YYYY-MM-DD'),
          dayOfWeek: currentPeriod.format('dddd'),
          folders: 0,
          sets: 0,
          total: 0,
        });
        currentPeriod.add(1, 'day');
      }
    }

    // Aggregation pipeline cho Folders
    const foldersPipeline = [
      { $match: matchCondition },
      {
        $group: {
          _id: groupBy,
          count: { $sum: 1 },
          items: {
            $push: {
              id: '$_id',
              name: '$name',
              description: '$description',
              createdBy: '$createdBy',
              createdAt: '$createdAt',
              type: 'folder',
            },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ];

    // Aggregation pipeline cho StudySets
    const studySetsPipeline = [
      { $match: matchCondition },
      {
        $group: {
          _id: groupBy,
          count: { $sum: 1 },
          items: {
            $push: {
              id: '$_id',
              title: '$title',
              description: '$description',
              ownerId: '$ownerId',
              accessType: '$accessType',
              visibility: '$visibility',
              tags: '$tags',
              createdAt: '$createdAt',
              type: 'studyset',
            },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ];

    // Thực hiện aggregation với models thực tế
    const [foldersResult, studySetsResult] = await Promise.all([
      Folder.aggregate(foldersPipeline),
      StudySet.aggregate(studySetsPipeline),
    ]);

    // Xử lý kết quả
    const resultMap = new Map();

    // Process folders data
    foldersResult.forEach((item) => {
      let date, key;
      if (period === 'lastYear' || !period) {
        date = moment({
          year: item._id.year,
          month: item._id.month - 1,
        });
        key = date.format('MMM');
      } else {
        date = moment({
          year: item._id.year,
          month: item._id.month - 1,
          day: item._id.day,
        });
        key = date.format('DD/MM');
      }

      if (!resultMap.has(key)) {
        resultMap.set(key, { folders: 0, sets: 0, folderDetails: [], setDetails: [] });
      }

      const existing = resultMap.get(key);
      existing.folders = item.count;
      existing.folderDetails = item.items;
      resultMap.set(key, existing);
    });

    // Process study sets data
    studySetsResult.forEach((item) => {
      let date, key;
      if (period === 'lastYear' || !period) {
        date = moment({
          year: item._id.year,
          month: item._id.month - 1,
        });
        key = date.format('MMM');
      } else {
        date = moment({
          year: item._id.year,
          month: item._id.month - 1,
          day: item._id.day,
        });
        key = date.format('DD/MM');
      }

      if (!resultMap.has(key)) {
        resultMap.set(key, { folders: 0, sets: 0, folderDetails: [], setDetails: [] });
      }

      const existing = resultMap.get(key);
      existing.sets = item.count;
      existing.setDetails = item.items;
      resultMap.set(key, existing);
    });

    // Merge với periods để đảm bảo có đầy đủ dữ liệu
    const finalResult = periods.map((period) => {
      const data = resultMap.get(period.period);
      const folders = data ? data.folders : 0;
      const sets = data ? data.sets : 0;

      return {
        period: period.period,
        folders,
        sets,
        total: folders + sets,
        fullDate: period.fullDate,
        dayOfWeek: period.dayOfWeek,
        folderDetails: data ? data.folderDetails : [],
        setDetails: data ? data.setDetails : [],
      };
    });

    // Tính toán thống kê bổ sung
    const totalFolders = finalResult.reduce((sum, item) => sum + item.folders, 0);
    const totalSets = finalResult.reduce((sum, item) => sum + item.sets, 0);
    const totalItems = totalFolders + totalSets;
    const averagePerPeriod = finalResult.length > 0 ? totalItems / finalResult.length : 0;

    // Tính phần trăm thay đổi so với kỳ trước
    const daysDiff = end.diff(start, 'days') + 1;
    let previousStart, previousEnd;

    if (period === 'lastWeek') {
      previousStart = start.clone().subtract(7, 'days');
      previousEnd = end.clone().subtract(7, 'days');
    } else if (period === 'last15Days') {
      previousStart = start.clone().subtract(15, 'days');
      previousEnd = end.clone().subtract(15, 'days');
    } else if (period === 'lastMonth') {
      previousStart = start.clone().subtract(1, 'month');
      previousEnd = end.clone().subtract(1, 'month');
    } else if (period === 'lastYear') {
      previousStart = start.clone().subtract(1, 'year');
      previousEnd = end.clone().subtract(1, 'year');
    } else {
      previousStart = start.clone().subtract(daysDiff, 'days');
      previousEnd = start.clone().subtract(1, 'day').endOf('day');
    }

    // Đếm items trong kỳ trước
    const [previousFoldersCount, previousStudySetsCount] = await Promise.all([
      Folder.countDocuments({
        createdAt: {
          $gte: previousStart.toDate(),
          $lte: previousEnd.toDate(),
        },
      }),
      StudySet.countDocuments({
        createdAt: {
          $gte: previousStart.toDate(),
          $lte: previousEnd.toDate(),
        },
      }),
    ]);

    const previousTotalCount = previousFoldersCount + previousStudySetsCount;
    const changePercentage =
      previousTotalCount > 0
        ? (((totalItems - previousTotalCount) / previousTotalCount) * 100).toFixed(1)
        : totalItems > 0
          ? 100
          : 0;

    // Xác định period label cho response
    const getPeriodLabel = () => {
      if (period === 'lastWeek') return 'Last 7 Days';
      if (period === 'last15Days') return 'Last 15 Days';
      if (period === 'lastMonth') return 'Last Month';
      if (period === 'lastYear') return 'Last Year';
      return `${daysDiff} Days`;
    };

    const result = {
      data: finalResult,
      summary: {
        totalFolders,
        totalStudySets: totalSets,
        totalItems,
        averagePerPeriod: Math.round(averagePerPeriod),
        changePercentage: `${changePercentage > 0 ? '+' : ''}${changePercentage}%`,
        timeFilter: period === 'lastYear' || !period ? 'month' : 'day',
        period: period || 'lastYear',
        periodLabel: getPeriodLabel(),
        dateRange: {
          start: start.format('YYYY-MM-DD'),
          end: end.format('YYYY-MM-DD'),
        },
        metadata: {
          hasData: totalItems > 0,
          periodCount: finalResult.length,
          daysDiff: daysDiff,
          previousPeriodCount: previousTotalCount,
          previousFoldersCount,
          previousStudySetsCount,
          queryExecutedAt: new Date().toISOString(),
        },
      },
    };

    res.json(
      new BaseResponse({
        code: 200,
        message: `New folders and study sets statistics retrieved successfully for ${getPeriodLabel()}`,
        result,
      }),
    );
  } catch (error) {
    console.error('Error in getNewFoldersAndSetsStatistics:', error);
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
        result: null,
      }),
    );
  }
};

export const registerAdmin = async (req, res) => {
  try {
    const { email, username, password, dob, confirmPassword, role, avatar } = req.body;

    // Validate password confirmation
    if (password !== confirmPassword) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Passwords do not match.' }));
    }

    // Validate role - chỉ cho phép support và content
    const allowedRoles = ['support', 'content'];

    if (!role) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Role is required. Allowed roles: support, content',
        }),
      );
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid role. Only support and content roles are allowed for registration',
        }),
      );
    }

    // Create account với avatar
    const account = new Account({
      email,
      username,
      passwordHash: password,
      dob: dob,
      role: role,
      loginType: 'email',
      active: true,
      isEmailVerified: true,
      // Thêm xử lý avatar
      avatar: avatar || {
        public_id: null,
        url: 'https://res.cloudinary.com/da3dn0jrv/image/upload/v1752490401/avatars/ux2ee3lj2nhd0x9xrbio.png',
      },
    });

    console.log('Account data before save:', {
      email: account.email,
      username: account.username,
      avatar: account.avatar,
      role: account.role,
    });

    await account.save();

    console.log('Account saved successfully:', {
      id: account._id,
      avatar: account.avatar,
    });

    // Return success response với avatar
    res.status(201).json(
      new BaseResponse({
        code: 201,
        message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully. Ready to use immediately.`,
        result: {
          id: account._id,
          email,
          username,
          role: role,
          active: true,
          isEmailVerified: true,
          avatar: account.avatar, // Thêm avatar vào response
          createdAt: account.createdAt,
        },
      }),
    );
  } catch (error) {
    console.error('Full error object:', error);

    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      console.error('Validation error details:', errorValidation);
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      const message = field === 'email' ? 'Email already exists' : 'Username already exists';
      return res.status(400).json(new BaseResponse({ code: 400, message }));
    } else {
      console.error('Registration error:', error);
      res.status(500).json(new BaseResponse({ code: 500, message: 'Internal server error during registration' }));
    }
  }
};

export const updateRoleOfMangage = async (req, res) => {
  try {
    const { accountId, newRole } = req.body;

    // Validate required fields
    if (!accountId) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Account ID is required',
        }),
      );
    }

    if (!newRole) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'New role is required. Allowed roles: support, content',
        }),
      );
    }

    // Validate role - chỉ cho phép support và content
    const allowedRoles = ['support', 'content'];

    if (!allowedRoles.includes(newRole)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid role. Only support and content roles are allowed for update',
        }),
      );
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(accountId)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid account ID format',
        }),
      );
    }

    // Find account
    const account = await Account.findById(accountId);

    if (!account) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'Account not found',
        }),
      );
    }

    // Check if account is management role (content or support)
    const managementRoles = ['content', 'support'];
    if (!managementRoles.includes(account.role)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Can only update roles for content and support accounts',
        }),
      );
    }

    // Check if new role is different from current role
    if (account.role === newRole) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: `Account already has ${newRole} role`,
        }),
      );
    }

    // Update role
    const oldRole = account.role;

    // Update role
    account.role = newRole;
    await account.save();

    // Return success response
    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: `Role updated successfully from ${oldRole} to ${newRole}`,
        result: {
          id: account._id,
          email: account.email,
          username: account.username,
          role: newRole,
          active: account.active,
          isEmailVerified: account.isEmailVerified,
          updatedAt: account.updatedAt,
        },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else if (error.name === 'CastError') {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid account ID format' }));
    } else {
      console.error('Update role error:', error);
      res.status(500).json(new BaseResponse({ code: 500, message: 'Internal server error during role update' }));
    }
  }
};

// Trong file controller
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate required fields
    if (!userId) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'User ID is required',
        }),
      );
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid user ID format',
        }),
      );
    }

    // Find user
    const user = await Account.findById(userId);

    if (!user) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'User not found',
        }),
      );
    }

    // Không cho phép xóa admin
    if (user.role === 'admin') {
      return res.status(403).json(
        new BaseResponse({
          code: 403,
          message: 'Cannot delete admin user',
        }),
      );
    }

    // Xóa user
    await Account.findByIdAndDelete(userId);

    // Return success response
    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'User deleted successfully',
        result: {
          deletedUser: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            deletedAt: new Date().toISOString(),
          },
        },
      }),
    );
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid user ID format' }));
    } else {
      console.error('Delete user error:', error);
      res.status(500).json(new BaseResponse({ code: 500, message: 'Internal server error during user deletion' }));
    }
  }
};
