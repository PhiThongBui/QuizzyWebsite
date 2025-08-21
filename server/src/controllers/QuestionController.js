/* eslint-disable */
import Question from '../models/Question.js';
import Category from '../models/Category.js';
import mongoose from 'mongoose';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import questionAutoResetService from '../libs/services/QuestionAutoResetService.js';

const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

const isValidString = (str) => {
  return typeof str === 'string' && str.trim().length > 0;
};

/**
 * Get all questions with filtering, sorting and pagination
 * GET /api/questions?page=1&limit=10&status=open&priority=high&search=term&sortBy=createdAt&sortOrder=desc
 */
export const getQuestions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      search,
      category,
      assignedTo,
      userId,
      sortBy = 'lastUpdated',
      sortOrder = 'desc',
      dateFilter = '7days', // Thêm param để control date filter
    } = req.query;

    // Build filter object
    const filter = {};

    // Handle date filter
    let dateFilterApplied = null;
    if (dateFilter && dateFilter !== 'all') {
      const now = new Date();
      switch (dateFilter) {
        case '7days':
          dateFilterApplied = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30days':
          dateFilterApplied = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90days':
          dateFilterApplied = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default:
          // Default to 7 days if invalid value
          dateFilterApplied = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }
      filter.createdAt = { $gte: dateFilterApplied };
    }

    // Handle status filter - support multiple statuses
    if (status && status !== 'all') {
      // Check if status contains comma (multiple values)
      if (status.includes(',')) {
        const statusArray = status
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s);
        filter.status = { $in: statusArray };
      } else {
        filter.status = status;
      }
    }

    if (priority) {
      filter.priority = priority;
    }

    if (category) {
      filter.category = category;
    }

    if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    if (userId) {
      filter.userId = userId;
    }

    // Text search in title and content
    if (search) {
      filter.$or = [{ title: { $regex: search, $options: 'i' } }, { content: { $regex: search, $options: 'i' } }];
    }

    // Build sort object
    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query with population
    const questions = await Question.find(filter)
      .populate('userId', 'name email avatar')
      .populate('category', 'name')
      .populate('assignedTo', 'name email')
      .populate('answer.answeredBy', 'name email')
      .populate('responses.respondedBy', 'name email')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Get total count for pagination
    const totalQuestions = await Question.countDocuments(filter);
    const totalPages = Math.ceil(totalQuestions / limitNum);

    // **UPDATED: Calculate stats with proper date filter**
    const stats = await getQuestionStats(dateFilterApplied);

    const responseData = {
      questions: questions.map((question) => ({
        ...question,
        responseCount: question.responses ? question.responses.length : 0,
      })),
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalQuestions,
        limit: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
      stats: {
        totalTickets: stats.total,
        openTickets: stats.byStatus.open,
        inProgressTickets: stats.byStatus['in-progress'],
        resolvedTickets: stats.byStatus.resolved,
        avgResponseTime: stats.avgResponseTime, // **FIX: Use calculated avgResponseTime**
      },
      dateRange: dateFilterApplied
        ? {
            from: dateFilterApplied.toISOString(),
            to: new Date().toISOString(),
            description: `Questions from last ${dateFilter === '30days' ? '30' : dateFilter === '90days' ? '90' : '7'} days`,
          }
        : {
            description: 'All questions',
          },
    };

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: dateFilterApplied
          ? `Lấy danh sách câu hỏi trong ${dateFilter === '30days' ? '30' : dateFilter === '90days' ? '90' : '7'} ngày qua thành công.`
          : 'Lấy danh sách câu hỏi thành công.',
        result: responseData,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};
/**
 * Get question by ID
 * GET /api/questions/:id
 */
export const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'ID không hợp lệ.',
        }),
      );
    }

    const question = await Question.findById(id)
      .populate('userId', 'username email avatar')
      .populate('category', 'name')
      .populate('assignedTo', 'username email avatar')
      .populate('answer.answeredBy', 'username email avatar')
      .populate('responses.respondedBy', 'username email avatar');

    if (!question) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'Không tìm thấy câu hỏi.',
        }),
      );
    }

    // Mark as read when viewed
    if (question.unread) {
      question.unread = false;
      await question.save();
    }

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Lấy thông tin câu hỏi thành công.',
        result: question,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};

/**
 * Create new question
 * POST /api/questions
 */
export const createQuestion = async (req, res) => {
  try {
    // const { category, subcategory, title, content, priority = 'medium' } = req.body;
    const { userId, category, subcategory, title, content, priority = 'medium' } = req.body;
    // const userId = req.account?.id;

    // Validation
    if (!isValidObjectId(userId)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'User ID không hợp lệ.',
        }),
      );
    }

    if (!isValidObjectId(category)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Category ID không hợp lệ.',
        }),
      );
    }

    if (!isValidString(title)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Title không được để trống.',
        }),
      );
    }

    if (title.trim().length < 5 || title.trim().length > 200) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Title phải có độ dài từ 5-200 ký tự.',
        }),
      );
    }

    if (!isValidString(content)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Content không được để trống.',
        }),
      );
    }

    if (content.trim().length < 10) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Content phải có ít nhất 10 ký tự.',
        }),
      );
    }

    if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Priority phải là low, medium, high hoặc urgent.',
        }),
      );
    }

    // Verify category exists and not deleted
    const categoryExists = await Category.findById(category);
    if (!categoryExists || categoryExists.isDeleted) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Category không tồn tại hoặc đã bị xóa.',
        }),
      );
    }

    // Validate subcategory if provided
    if (subcategory) {
      const subcategoryExists = categoryExists.subcategories.find((sub) => sub.name === subcategory && !sub.isDeleted);
      if (!subcategoryExists) {
        return res.status(400).json(
          new BaseResponse({
            code: 400,
            message: 'Subcategory không tồn tại trong category này.',
          }),
        );
      }
    }

    // Create question
    const question = new Question({
      userId,
      category,
      subcategory,
      title: title.trim(),
      content: content.trim(),
      priority,
      status: 'open',
      unread: true,
    });

    await question.save();

    // Populate the created question
    const populatedQuestion = await Question.findById(question._id)
      .populate('userId', 'name email avatar')
      .populate('category', 'name');

    res.status(201).json(
      new BaseResponse({
        code: 201,
        message: 'Tạo câu hỏi thành công.',
        result: populatedQuestion,
      }),
    );
  } catch (error) {
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: messages.join(', '),
        }),
      );
    }

    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};

/**
 * Update question
 * PUT /api/questions/:id
 */
export const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'ID không hợp lệ.',
        }),
      );
    }

    // Remove fields that shouldn't be updated directly
    const allowedUpdates = ['title', 'content', 'priority', 'status', 'category', 'subcategory', 'assignedTo'];

    const updateData = {};
    allowedUpdates.forEach((field) => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    });

    // Validate fields if they are being updated
    if (updateData.title && !isValidString(updateData.title)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Title không được để trống.',
        }),
      );
    }

    if (updateData.content && !isValidString(updateData.content)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Content không được để trống.',
        }),
      );
    }

    if (updateData.priority && !['low', 'medium', 'high', 'urgent'].includes(updateData.priority)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Priority phải là low, medium, high hoặc urgent.',
        }),
      );
    }

    if (updateData.status && !['open', 'in-progress', 'resolved'].includes(updateData.status)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Status phải là open, in-progress hoặc resolved.',
        }),
      );
    }

    if (updateData.category && !isValidObjectId(updateData.category)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Category ID không hợp lệ.',
        }),
      );
    }

    if (updateData.assignedTo && !isValidObjectId(updateData.assignedTo)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'AssignedTo ID không hợp lệ.',
        }),
      );
    }

    // Get current question state before update
    const currentQuestion = await Question.findById(id);
    if (!currentQuestion) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'Không tìm thấy câu hỏi.',
        }),
      );
    }

    // Handle status transitions
    if (updateData.status) {
      // If status is being changed to resolved, set resolvedAt and hasAdminResponse
      if (updateData.status === 'resolved' && currentQuestion.status !== 'resolved') {
        updateData.resolvedAt = new Date();
        updateData.hasAdminResponse = true; // Đánh dấu admin đã response
        // Cancel auto-reset when question is resolved
        questionAutoResetService.onQuestionResolved(id);
      }

      // If status is being changed from resolved to in-progress, clear resolvedAt
      if (updateData.status === 'in-progress' && currentQuestion.status === 'resolved') {
        updateData.resolvedAt = null;
        // Start auto-reset timer for in-progress questions if assigned
        if (currentQuestion.assignedTo) {
          questionAutoResetService.scheduleAutoReset(id);
        }
      }

      // If status is being changed from in-progress to open, cancel auto-reset
      if (updateData.status === 'open' && currentQuestion.status === 'in-progress') {
        questionAutoResetService.cancelAutoReset(id);
        updateData.resolvedAt = null;
        // Reset assignment when moving back to open
        updateData.assignedTo = null;
        updateData.assignedAt = null;
        // Có thể reset hasAdminResponse tùy theo logic business
        // updateData.hasAdminResponse = false;
      }

      // If status is being changed to open from resolved, reset some fields
      if (updateData.status === 'open' && currentQuestion.status === 'resolved') {
        updateData.resolvedAt = null;
        updateData.assignedTo = null;
        updateData.assignedAt = null;
        // Có thể reset hasAdminResponse nếu muốn cho phép reset hoàn toàn
        // updateData.hasAdminResponse = false;
      }
    }

    // Handle assignment changes
    if (updateData.assignedTo !== undefined && updateData.assignedTo !== currentQuestion.assignedTo?.toString()) {
      if (updateData.assignedTo) {
        // New assignment
        updateData.assignedAt = new Date();
        // If assigning and status is open, change to in-progress
        if (currentQuestion.status === 'open' && !updateData.status) {
          updateData.status = 'in-progress';
        }
        // Schedule auto-reset for new assignment
        setTimeout(() => {
          questionAutoResetService.scheduleAutoReset(id);
        }, 100); // Small delay to ensure question is saved first
      } else {
        // Removing assignment
        updateData.assignedAt = null;
        // Cancel auto-reset if removing assignment
        questionAutoResetService.cancelAutoReset(id);
        // If removing assignment and status is in-progress, change back to open
        if (currentQuestion.status === 'in-progress' && !updateData.status) {
          updateData.status = 'open';
        }
      }
    }

    const question = await Question.findByIdAndUpdate(
      id,
      {
        ...updateData,
        lastUpdated: new Date(),
      },
      { new: true, runValidators: true },
    )
      .populate('userId', 'name email avatar')
      .populate('category', 'name')
      .populate('assignedTo', 'name email');

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Cập nhật câu hỏi thành công.',
        result: question,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};
/**
 * Add response to question
 * POST /api/questions/:id/responses
 */
export const addResponse = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, isInternal = false, parentResponseId } = req.body;
    const respondedBy = req.account?.id;

    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'ID không hợp lệ.',
        }),
      );
    }

    if (!isValidString(content)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Content không được để trống.',
        }),
      );
    }

    const question = await Question.findById(id).populate('userId assignedTo');
    if (!question) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'Không tìm thấy câu hỏi.',
        }),
      );
    }

    // Check if the user is the question owner or admin
    const isQuestionOwner = question.userId._id.toString() === respondedBy;
    const isAdmin = req.account?.role === 'support';

    if (isQuestionOwner) {
      // Logic for question owner (user) response

      // User can only respond if question is resolved (has admin answer)
      if (question.status !== 'resolved') {
        return res.status(400).json(
          new BaseResponse({
            code: 400,
            message: 'Bạn chỉ có thể phản hồi sau khi admin đã trả lời câu hỏi.',
          }),
        );
      }

      // Check if question has an admin answer
      if (!question.answer || !question.answer.content) {
        return res.status(400).json(
          new BaseResponse({
            code: 400,
            message: 'Câu hỏi chưa có câu trả lời từ admin.',
          }),
        );
      }

      // Add user response
      const newResponse = {
        content,
        respondedBy,
        respondedAt: new Date(),
        isInternal: isInternal || false,
        parentResponseId: parentResponseId || null,
      };

      question.responses.push(newResponse);

      // Change status back to in-progress when user responds
      question.status = 'in-progress';
      question.lastUpdated = new Date();

      // Clear resolvedAt since question is back in progress
      question.resolvedAt = null;

      await question.save();

      // Cancel any scheduled auto-reset since question is back in progress
      questionAutoResetService.cancelAutoReset(id);
    } else if (isAdmin) {
      // Logic for admin response (FIXED LOGIC)

      // FIXED: Admin can respond in more scenarios:
      // 1. Question is not closed
      // 2. Admin can reply to user responses even when question is resolved

      if (question.status === 'closed') {
        return res.status(400).json(
          new BaseResponse({
            code: 400,
            message: 'Không thể thêm phản hồi cho câu hỏi đã đóng.',
          }),
        );
      }

      // REMOVED: The restriction that prevents admin from responding to resolved questions
      // Now admin can reply to user responses even when question is resolved

      // Check assignment only for non-resolved questions or when there's no parentResponseId
      if (question.status !== 'resolved' || !parentResponseId) {
        // Check if the question is assigned to someone else
        if (question.assignedTo && question.assignedTo._id.toString() !== respondedBy) {
          return res.status(403).json(
            new BaseResponse({
              code: 403,
              message: 'Bạn không có quyền phản hồi câu hỏi này. Chỉ người được phân công mới có thể phản hồi.',
            }),
          );
        }

        // Check if the assignment has expired (if question was assigned)
        if (question.assignedTo && question.assignedAt) {
          const assignedTime = new Date(question.assignedAt);
          const currentTime = new Date();
          const timeElapsed = currentTime.getTime() - assignedTime.getTime();
          const autoResetMinutes = questionAutoResetService.constructor.getAutoResetMinutes();
          const maxAssignTime = autoResetMinutes * 60 * 1000;

          // Check if assignment has expired
          if (timeElapsed > maxAssignTime) {
            if (question.status === 'open') {
              return res.status(400).json(
                new BaseResponse({
                  code: 400,
                  message: `Thời gian xử lý câu hỏi đã hết hạn (${autoResetMinutes} phút). Câu hỏi đã được đưa về trạng thái chờ xử lý. Vui lòng làm mới trang và nhận lại câu hỏi nếu muốn tiếp tục.`,
                }),
              );
            }
          }
        }

        // Additional check: If question status is 'open' but user thinks they're assigned
        if (question.status === 'open' && !question.assignedTo) {
          return res.status(400).json(
            new BaseResponse({
              code: 400,
              message:
                'Câu hỏi này không còn được phân công cho bạn. Vui lòng làm mới trang và nhận lại câu hỏi nếu muốn tiếp tục.',
            }),
          );
        }
      }

      // Add admin response
      const newResponse = {
        content,
        respondedBy,
        respondedAt: new Date(),
        isInternal,
        parentResponseId: parentResponseId || null,
      };

      question.responses.push(newResponse);
      question.lastUpdated = new Date();

      // If admin is replying to a user response in a resolved question,
      // change status back to in-progress to indicate ongoing conversation
      if (question.status === 'resolved' && parentResponseId) {
        question.status = 'in-progress';
        question.resolvedAt = null;
      }

      await question.save();

      // Notify auto-reset service that question has response
      questionAutoResetService.onQuestionResponded(id);
    } else {
      // User is neither question owner nor admin
      return res.status(403).json(
        new BaseResponse({
          code: 403,
          message: 'Bạn không có quyền phản hồi câu hỏi này.',
        }),
      );
    }

    const updatedQuestion = await Question.findById(id)
      .populate('userId', 'name email avatar')
      .populate('category', 'name')
      .populate('assignedTo', 'name email')
      .populate('answer.answeredBy', 'name email')
      .populate('responses.respondedBy', 'name email');

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Thêm phản hồi thành công.',
        result: updatedQuestion,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};

/**
 * Set answer for question (mark as resolved)
 * POST /api/questions/:id/answer
 */
export const setAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const answeredBy = req.account?.id;

    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'ID không hợp lệ.',
        }),
      );
    }

    if (!isValidString(content)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Content không được để trống.',
        }),
      );
    }

    if (!isValidObjectId(answeredBy)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'AnsweredBy ID không hợp lệ.',
        }),
      );
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'Không tìm thấy câu hỏi.',
        }),
      );
    }

    // Check if question is already resolved
    if (question.status === 'resolved') {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Câu hỏi này đã được giải quyết.',
        }),
      );
    }

    if (question.assignedTo && !question.assignedTo.equals(answeredBy)) {
      return res.status(403).json(
        new BaseResponse({
          code: 403,
          message: 'Bạn không có quyền trả lời câu hỏi này. Chỉ người được phân công mới có thể trả lời.',
        }),
      );
    }

    // if (question.assignedTo && question.assignedTo.toString() !== answeredBy.toString()) {
    //   return res.status(403).json(
    //     new BaseResponse({
    //       code: 403,
    //       message: 'Bạn không có quyền trả lời câu hỏi này. Chỉ người được phân công mới có thể trả lời.',
    //     }),
    //   );
    // }

    // NEW: Check if the assignment has expired (if question was assigned)
    if (question.assignedTo && question.assignedAt) {
      const assignedTime = new Date(question.assignedAt);
      const currentTime = new Date();
      const timeElapsed = currentTime.getTime() - assignedTime.getTime();
      const autoResetMinutes = questionAutoResetService.constructor.getAutoResetMinutes();
      const maxAssignTime = autoResetMinutes * 60 * 1000; // Convert to milliseconds

      // Check if assignment has expired
      if (timeElapsed > maxAssignTime) {
        // Double check current status - if it's back to 'open', assignment has expired
        if (question.status === 'open') {
          return res.status(400).json(
            new BaseResponse({
              code: 400,
              message: `Thời gian xử lý câu hỏi đã hết hạn (${autoResetMinutes} phút). Câu hỏi đã được đưa về trạng thái chờ xử lý. Vui lòng làm mới trang và nhận lại câu hỏi nếu muốn tiếp tục.`,
            }),
          );
        }
      }
    }

    // Additional check: If question status is 'open' but user thinks they're assigned
    if (question.status === 'open' && !question.assignedTo) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message:
            'Câu hỏi này không còn được phân công cho bạn. Vui lòng làm mới trang và nhận lại câu hỏi nếu muốn tiếp tục.',
        }),
      );
    }

    // Set answer
    question.answer = {
      content,
      answeredBy,
      answeredAt: new Date(),
    };

    question.status = 'resolved';
    question.resolvedAt = new Date();
    question.lastUpdated = new Date();

    await question.save();

    // Notify auto-reset service that question is resolved
    questionAutoResetService.onQuestionResolved(id);

    const updatedQuestion = await Question.findById(id)
      .populate('userId', 'name email avatar')
      .populate('category', 'name')
      .populate('assignedTo', 'name email')
      .populate('answer.answeredBy', 'name email')
      .populate('responses.respondedBy', 'name email');

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Đặt câu trả lời thành công.',
        result: updatedQuestion,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};

/**
 * Assign question to supporter
 * PUT /api/questions/:id/assign
 */
export const assignQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    // Lấy ID của người đang đăng nhập từ middleware auth
    const assignedTo = req.account?.id;

    if (!assignedTo) {
      return res.status(401).json(
        new BaseResponse({
          code: 401,
          message: 'Không thể xác định người dùng.',
        }),
      );
    }

    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'ID không hợp lệ.',
        }),
      );
    }

    // Kiểm tra xem question có tồn tại không
    const existingQuestion = await Question.findById(id);
    if (!existingQuestion) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'Không tìm thấy câu hỏi.',
        }),
      );
    }

    // Kiểm tra xem câu hỏi đã được resolve chưa
    if (existingQuestion.status === 'resolved') {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Không thể phân công câu hỏi đã được giải quyết.',
        }),
      );
    }

    // Kiểm tra xem câu hỏi đã được assign cho người khác chưa
    if (existingQuestion.assignedTo && existingQuestion.assignedTo.toString() !== assignedTo) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Câu hỏi này đã được phân công cho người khác.',
        }),
      );
    }

    // Cập nhật question với người assign và thay đổi status thành 'in-progress'
    const question = await Question.findByIdAndUpdate(
      id,
      {
        assignedTo,
        status: existingQuestion.status === 'open' ? 'in-progress' : existingQuestion.status,
        assignedAt: new Date(), // Thêm thời gian assign
        lastUpdated: new Date(),
      },
      { new: true },
    )
      .populate('userId', 'name email avatar')
      .populate('category', 'name')
      .populate('assignedTo', 'name email avatar')
      .populate('answer.answeredBy', 'name email')
      .populate('responses.respondedBy', 'name email');

    // Notify auto-reset service that question has been assigned
    questionAutoResetService.onQuestionAssigned(id);

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Đã nhận phụ trách câu hỏi thành công.',
        result: question,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};

/**
 * Get question statistics
 */
const getQuestionStats = async (fromDate = null) => {
  // Build base filter
  const baseFilter = {};
  if (fromDate) {
    baseFilter.createdAt = { $gte: fromDate };
  }

  // Get total questions
  const totalQuestions = await Question.countDocuments(baseFilter);

  // Get questions by status
  const statusStats = await Question.aggregate([
    { $match: baseFilter },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  // Get questions by priority
  const priorityStats = await Question.aggregate([
    { $match: baseFilter },
    {
      $group: {
        _id: '$priority',
        count: { $sum: 1 },
      },
    },
  ]);

  // Get questions by category
  const categoryStats = await Question.aggregate([
    { $match: baseFilter },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryInfo',
      },
    },
    {
      $project: {
        categoryName: { $arrayElemAt: ['$categoryInfo.name', 0] },
        count: 1,
      },
    },
  ]);

  // **TÍNH TOÁN THỜI GIAN PHẢN HỒI TRUNG BÌNH**
  const avgResponseTimeStats = await Question.aggregate([
    {
      $match: {
        ...baseFilter,
        $and: [
          { 'answer.answeredAt': { $exists: true, $ne: null } },
          { 'answer.content': { $exists: true, $nin: [null, ''] } },
          { createdAt: { $exists: true, $ne: null } },
        ],
      },
    },
    {
      $project: {
        createdAt: 1,
        answeredAt: '$answer.answeredAt',
        responseTimeHours: {
          $divide: [
            { $subtract: ['$answer.answeredAt', '$createdAt'] },
            1000 * 60 * 60, // Convert milliseconds to hours
          ],
        },
      },
    },
    {
      $match: {
        responseTimeHours: { $gte: 0 }, // Chỉ lấy những giá trị >= 0
      },
    },
    {
      $group: {
        _id: null,
        avgResponseTime: { $avg: '$responseTimeHours' },
        totalAnsweredQuestions: { $sum: 1 },
        minResponseTime: { $min: '$responseTimeHours' },
        maxResponseTime: { $max: '$responseTimeHours' },
      },
    },
  ]);

  // Lấy giá trị thời gian phản hồi trung bình
  const avgResponseTime =
    avgResponseTimeStats.length > 0 && avgResponseTimeStats[0].avgResponseTime
      ? Math.round(avgResponseTimeStats[0].avgResponseTime * 100) / 100 // Làm tròn 2 chữ số thập phân
      : 0;

  // Format stats
  const formattedStatusStats = {
    open: statusStats.find((s) => s._id === 'open')?.count || 0,
    'in-progress': statusStats.find((s) => s._id === 'in-progress')?.count || 0,
    resolved: statusStats.find((s) => s._id === 'resolved')?.count || 0,
  };

  const formattedPriorityStats = {
    low: priorityStats.find((p) => p._id === 'low')?.count || 0,
    medium: priorityStats.find((p) => p._id === 'medium')?.count || 0,
    high: priorityStats.find((p) => p._id === 'high')?.count || 0,
    urgent: priorityStats.find((p) => p._id === 'urgent')?.count || 0,
  };

  return {
    total: totalQuestions,
    avgResponseTime: avgResponseTime, // **THỜI GIAN PHẢN HỒI TRUNG BÌNH**
    byStatus: formattedStatusStats,
    byPriority: formattedPriorityStats,
    byCategory: categoryStats,
    responseTimeStats: avgResponseTimeStats.length > 0 ? avgResponseTimeStats[0] : null, // Debug info
    dateFilter: fromDate
      ? {
          from: fromDate.toISOString(),
          description: fromDate ? `Stats from ${fromDate.toLocaleDateString()}` : 'All time stats',
        }
      : null,
  };
};

/**
 * Get dashboard statistics
 * GET /api/questions/stats
 */
export const getStats = async (req, res) => {
  try {
    const stats = await getQuestionStats();

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Lấy thống kê thành công.',
        result: stats,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Lỗi hệ thống.',
        error: error.message,
      }),
    );
  }
};

export const getTopIssues = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    // Aggregation pipeline để lấy top subcategories từ các câu hỏi thực tế
    const pipeline = [
      {
        // Chỉ lấy các câu hỏi có subcategory
        $match: {
          subcategory: { $ne: null, $ne: '', $exists: true },
        },
      },
      {
        // Group theo subcategory và đếm số lượng
        $group: {
          _id: {
            subcategory: '$subcategory',
            categoryId: '$category', // Lấy ObjectId của category
          },
          count: { $sum: 1 },
        },
      },
      {
        // Sắp xếp theo count giảm dần
        $sort: { count: -1 },
      },
      {
        // Giới hạn số lượng kết quả
        $limit: parseInt(limit),
      },
      {
        // Lookup để lấy thông tin category
        $lookup: {
          from: 'categories', // Tên collection categories
          localField: '_id.categoryId',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      {
        // Format kết quả cuối cùng
        $project: {
          _id: 0,
          subcategory: '$_id.subcategory',
          count: 1,
          categoryId: '$_id.categoryId',
          category: {
            $cond: {
              if: { $gt: [{ $size: '$categoryInfo' }, 0] },
              then: { $arrayElemAt: ['$categoryInfo.name', 0] },
              else: 'Unknown',
            },
          },
        },
      },
    ];

    const topIssues = await Question.aggregate(pipeline);

    // Format response với id tuần tự
    const formattedTopIssues = topIssues.map((issue, index) => ({
      id: index + 1,
      subcategory: issue.subcategory,
      count: issue.count,
      category: issue.category,
      categoryId: issue.categoryId,
    }));

    res.status(200).json({
      success: true,
      result: formattedTopIssues,
    });
  } catch (error) {
    console.error('Error getting top issues:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy danh sách vấn đề phổ biến',
      error: error.message,
    });
  }
};
