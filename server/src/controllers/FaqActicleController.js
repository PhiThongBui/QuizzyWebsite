/* eslint-disable */
import FaqArticle from '../models/FaqArticle.js';
import faqChunk from '../models/FaqChunk.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import mongoose from 'mongoose';
import { embed } from '../libs/utils/embed.js';

async function generateChunksForArticle(faq) {
  const maxLen = 1500;
  const parts = [`${faq.title}. ${faq.content}`, ...(faq.content.match(new RegExp(`.{1,${maxLen}}`, 'gs')) || [])];
  const chunks = await Promise.all(
    parts.map(async (text) => ({
      faqId: faq._id,
      text,
      embedding: await embed(text),
    })),
  );
  return chunks;
}
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

const isValidString = (str) => {
  return str && typeof str === 'string' && str.trim().length > 0;
};

// Tạo bài viết FAQ mới
export const createFaqArticle = async (req, res) => {
  try {
    const { title, content, categoryId, subcategory } = req.body;
    const createdBy = req.account?.id;

    // Validate required fields
    if (!isValidString(title)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Title không được để trống.',
        }),
      );
    }

    // Validate ObjectId formats
    if (categoryId && !isValidObjectId(categoryId)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid categoryId format',
        }),
      );
    }

    if (createdBy && !isValidObjectId(createdBy)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid createdBy format',
        }),
      );
    }

    const newArticle = new FaqArticle({
      title,
      content,
      categoryId: categoryId || null,
      subcategory: subcategory || null,
      createdBy: createdBy || null,
    });

    const savedArticle = await newArticle.save();
    try {
      const chunks = await generateChunksForArticle(savedArticle);
      await faqChunk.insertMany(chunks);
    } catch (error) {
      return res.status(500).json(
        new BaseResponse({
          code: 500,
          message: 'Failed to generate FAQ chunks',
        }),
      );
    }

    return res.status(201).json(
      new BaseResponse({
        code: 201,
        message: 'FAQ article created successfully',
        result: savedArticle,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

// Cập nhật bài viết FAQ
export const updateFaqArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, categoryId, isDeleted } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid article ID format' }));
    }

    if (categoryId && !isValidObjectId(categoryId)) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid categoryId format' }));
    }

    // ❗ Cho phép cập nhật kể cả khi đã bị xóa
    const article = await FaqArticle.findById(id);

    if (!article) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'FAQ article not found' }));
    }

    // ✅ Cho phép cập nhật isDeleted
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (isDeleted !== undefined) updateData.isDeleted = isDeleted;

    const updatedArticle = await FaqArticle.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'username email')
      .populate('categoryId', 'name');

    try {
      // Kiểm tra nếu title hoặc content thay đổi
      if (title !== undefined || content !== undefined) {
        // Xóa các chunk cũ
        await faqChunk.deleteMany({ faqId: id });
        // Tạo và lưu các chunk mới
        const chunks = await generateChunksForArticle(updatedArticle);
        await faqChunk.insertMany(chunks);
      }
    } catch (error) {
      return res.status(500).json(
        new BaseResponse({
          code: 500,
          message: 'Failed to generate FAQ chunks',
        }),
      );
    }
    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'FAQ article updated successfully',
        result: updatedArticle,
      }),
    );
  } catch (error) {
    return res.status(500).json(new BaseResponse({ code: 500, message: 'Internal server error' }));
  }
};

// Soft delete bài viết FAQ
export const softDeleteFaqArticle = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid article ID format',
        }),
      );
    }

    // Tìm bài viết chưa bị xóa
    const article = await FaqArticle.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!article) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'FAQ article not found',
        }),
      );
    }

    // Thực hiện soft delete
    article.isDeleted = true;
    article.deletedAt = new Date();
    await article.save();
    try {
      await faqChunk.deleteMany({ faqId: id });
    } catch (error) {
      return res.status(500).json(
        new BaseResponse({
          code: 500,
          message: 'Failed to delete FAQ chunks',
        }),
      );
    }
    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'FAQ article deleted successfully',
        result: null,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

// Lấy danh sách bài viết theo category
export const getFaqArticlesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Validate ObjectId
    if (!isValidObjectId(categoryId)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid category ID format',
        }),
      );
    }

    // Validate pagination parameters
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    if (pageNum < 1 || limitNum < 1) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Page and limit must be positive numbers',
        }),
      );
    }

    // Tạo sort object
    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (pageNum - 1) * limitNum;

    // Query bài viết theo category (không bao gồm bài viết đã xóa)
    const articles = await FaqArticle.find({
      categoryId: categoryId,
      isDeleted: false,
    })
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .populate('categoryId', 'name')
      .populate('createdBy', 'name email');

    // Đếm tổng số bài viết trong category
    const totalArticles = await FaqArticle.countDocuments({
      categoryId: categoryId,
      isDeleted: false,
    });

    const totalPages = Math.ceil(totalArticles / limitNum);

    const result = {
      articles,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalArticles,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    };

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'FAQ articles retrieved successfully',
        result: result,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

// Lấy bài viết phổ biến nhất của từng category
export const getMostPopularArticlesByCategory = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const limitNum = parseInt(limit);

    if (limitNum < 1) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Limit must be a positive number',
        }),
      );
    }

    // Aggregation pipeline để lấy bài viết phổ biến nhất của từng category
    const popularArticles = await FaqArticle.aggregate([
      // Chỉ lấy bài viết chưa bị xóa và có categoryId
      {
        $match: {
          isDeleted: false,
          categoryId: { $ne: null },
        },
      },
      // Sắp xếp theo views giảm dần, sau đó theo createdAt giảm dần (mới hơn)
      {
        $sort: {
          views: -1,
          createdAt: -1,
        },
      },
      // Nhóm theo categoryId và lấy bài viết đầu tiên (phổ biến nhất) của mỗi nhóm
      {
        $group: {
          _id: '$categoryId',
          mostPopularArticle: { $first: '$$ROOT' },
        },
      },
      // Thay thế root document bằng mostPopularArticle
      {
        $replaceRoot: {
          newRoot: '$mostPopularArticle',
        },
      },
      // Sắp xếp kết quả theo views giảm dần
      {
        $sort: {
          views: -1,
          createdAt: -1,
        },
      },
      // Giới hạn số lượng kết quả
      {
        $limit: limitNum,
      },
      // Populate category và createdBy
      {
        $lookup: {
          from: 'categories',
          localField: 'categoryId',
          foreignField: '_id',
          as: 'category',
        },
      },
      {
        $lookup: {
          from: 'accounts',
          localField: 'createdBy',
          foreignField: '_id',
          as: 'author',
        },
      },
      // Unwind để chuyển array thành object
      {
        $addFields: {
          category: { $arrayElemAt: ['$category', 0] },
          author: { $arrayElemAt: ['$author', 0] },
        },
      },
      // Chỉ lấy các field cần thiết
      {
        $project: {
          _id: 1,
          title: 1,
          content: 1,
          views: 1,
          createdAt: 1,
          updatedAt: 1,
          'category._id': 1,
          'category.name': 1,
          'author._id': 1,
          'author.name': 1,
          'author.email': 1,
        },
      },
    ]);

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Most popular FAQ articles by category retrieved successfully',
        result: popularArticles,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

// Tăng view count cho bài viết (với throttling)
export const incrementArticleView = async (req, res) => {
  try {
    const { id } = req.params;
    const userIdentifier = req.account?.id;

    // Validate ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid article ID format',
        }),
      );
    }

    if (!userIdentifier) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'User identifier is required',
        }),
      );
    }

    // Tìm bài viết chưa bị xóa
    const article = await FaqArticle.findById(id);

    if (!article) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'FAQ article not found',
        }),
      );
    }

    if (article.isDeleted) {
      return res.status(403).json(
        new BaseResponse({
          code: 403,
          message: 'This article is inactive and cannot be viewed',
        }),
      );
    }

    // Sử dụng method incrementView từ schema
    const result = await article.incrementView(userIdentifier);

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'View tracking updated',
        result: result,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

// Lấy chi tiết bài viết theo ID
export const getFaqArticleById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid article ID format',
        }),
      );
    }

    const article = await FaqArticle.findOne({
      _id: id,
    })
      .populate('categoryId', 'name')
      .populate('createdBy', 'username email');

    if (!article) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'FAQ article not found',
        }),
      );
    }

    // Transform thành plain object và đảm bảo views được serialize đúng
    const articleData = {
      _id: article._id,
      title: article.title,
      content: article.content,
      categoryId: article.categoryId,
      createdBy: article.createdBy,
      views: article.views || 0,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
      isDeleted: article.isDeleted,
    };

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'FAQ article retrieved successfully',
        result: articleData,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

// Lấy tất cả bài viết FAQ với sắp xếp theo view
export const getAllFaqArticles = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'views',
      sortOrder = 'desc',
      categoryId,
      subCategory,
      search,
      status,
    } = req.query;

    // Validate pagination parameters
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));

    // Validate categoryId if provided
    if (categoryId && !isValidObjectId(categoryId)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid categoryId format',
        }),
      );
    }

    // Tạo filter object
    const filter = {};

    // Xử lý status filter
    if (status) {
      if (status === 'active') {
        filter.isDeleted = false;
      } else if (status === 'inactive') {
        filter.isDeleted = true;
      }
    }

    // Thêm filter theo category nếu được cung cấp
    if (categoryId) {
      filter.categoryId = categoryId;
    }

    // Thêm filter theo subcategory nếu được cung cấp
    if (subCategory) {
      filter.subCategory = subCategory;
    }

    // Xử lý search - tìm kiếm trong title và content
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i'); // Case-insensitive search
      filter.$or = [{ title: searchRegex }, { content: searchRegex }];
    }

    // Tạo sort object với fallback
    const validSortFields = ['views', 'createdAt', 'updatedAt', 'title'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'views';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const sortObj = {};
    sortObj[sortField] = sortDirection;
    // Thêm secondary sort để đảm bảo kết quả nhất quán
    if (sortField !== 'createdAt') {
      sortObj['createdAt'] = -1;
    }

    // Đếm tổng số bài viết trước khi query
    const totalArticles = await FaqArticle.countDocuments(filter);

    // Tính toán skip và validate page
    const totalPages = Math.ceil(totalArticles / limitNum);
    const validPage = Math.min(pageNum, Math.max(1, totalPages));
    const skip = (validPage - 1) * limitNum;

    // Query bài viết
    const articles = await FaqArticle.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .populate('categoryId', 'name')
      .populate('createdBy', 'name email')
      .lean();

    const result = {
      articles,
      pagination: {
        currentPage: validPage,
        pageSize: limitNum,
        total: totalArticles,
        totalPages: totalPages,
        hasNextPage: validPage < totalPages,
        hasPrevPage: validPage > 1,
        startIndex: totalArticles > 0 ? skip + 1 : 0,
        endIndex: Math.min(skip + limitNum, totalArticles),
      },
      filters: {
        sortBy: sortField,
        sortOrder,
        categoryId: categoryId || null,
        subCategory: subCategory || null,
        search: search || null,
        status: status || null,
      },
    };

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'FAQ articles retrieved successfully',
        result: result,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

export const getFaqStats = async (req, res) => {
  try {
    const articles = await FaqArticle.find().lean();

    const totalArticles = articles.length;
    const totalViews = articles.reduce((sum, article) => sum + (article.views || 0), 0);
    const avgViews = totalArticles > 0 ? Math.round(totalViews / totalArticles) : 0;

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const recentArticles = articles.filter((article) => {
      const createdDate = new Date(article.createdAt);
      return createdDate > weekAgo;
    }).length;

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'FAQ statistics retrieved successfully',
        result: {
          totalArticles,
          totalViews,
          avgViews,
          recentArticles,
        },
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};

// Xóa vĩnh viễn bài viết FAQ
export const hardDeleteFaqArticle = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Invalid article ID format',
        }),
      );
    }

    // Tìm bài viết (bao gồm cả những bài đã bị soft delete)
    const article = await FaqArticle.findById(id);

    if (!article) {
      return res.status(404).json(
        new BaseResponse({
          code: 404,
          message: 'FAQ article not found',
        }),
      );
    }

    // Thực hiện hard delete - xóa vĩnh viễn khỏi database
    await FaqArticle.findByIdAndDelete(id);

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'FAQ article permanently deleted successfully',
        result: null,
      }),
    );
  } catch (error) {
    return res.status(500).json(
      new BaseResponse({
        code: 500,
        message: 'Internal server error',
      }),
    );
  }
};
