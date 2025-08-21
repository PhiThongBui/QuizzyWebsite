import { messages } from '../constant/messages.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import PolicyRevision from '../models/PolicyRevision.js';
import StaticPage from '../models/StaticPage.js';

export const getAllPages = async (req, res) => {
  try {
    const pages = await StaticPage.find();
    if (!pages || pages.length === 0) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'No pages found' }));
    }
    res.json(new BaseResponse({ code: 200, message: messages.success, result: pages }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const createPage = async (req, res) => {
  try {
    const { title, contentDelta, contentHtml, category, status } = req.body;

    if (!title || !contentDelta || !contentHtml || !category || !status) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing required fields' }));
    }

    if (title.length > 50) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Title cannot exceed 50 characters' }));
    }
    if (category.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Category cannot exceed 100 characters' }));
    }
    if (status.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Status cannot exceed 100 characters' }));
    }

    const page = await StaticPage.create({
      title,
      contentDelta,
      contentHtml,
      category,
      status,
      lastEditedBy: req.account.id,
    });

    res.status(201).json(new BaseResponse({ code: 201, message: messages.created, result: page }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const updatePage = async (req, res) => {
  try {
    const { title, contentDelta, contentHtml, category, status } = req.body;
    if (!title || !contentDelta || !contentHtml || !category || !status) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing required fields' }));
    }

    if (title.length > 50) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Title cannot exceed 50 characters' }));
    }
    if (category.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Category cannot exceed 100 characters' }));
    }
    if (status.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Status cannot exceed 100 characters' }));
    }
    const currentPage = await StaticPage.findById(req.params.id);
    if (!currentPage) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));

    const revisionCount = await PolicyRevision.countDocuments({ policyId: currentPage._id });
    const newVersion = revisionCount + 1;

    const newRevision = new PolicyRevision({
      version: newVersion,
      date: new Date(),
      author: req.account.id,
      policyId: currentPage._id,
    });
    await newRevision.save();

    const page = await StaticPage.findByIdAndUpdate(
      req.params.id,
      {
        title,
        contentDelta,
        contentHtml,
        category,
        status,
        updatedAt: new Date(),
      },
      { new: true },
    );

    if (!page) return res.status(404).json(new BaseResponse({ code: 404, message: "Page doesn't exist" }));

    res.status(201).json(new BaseResponse({ code: 201, message: messages.updated, result: page }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const deletePage = async (req, res) => {
  try {
    const page = await StaticPage.findByIdAndDelete(req.params.id);
    if (!page) return res.status(404).json(new BaseResponse({ code: 404, message: 'Page not found' }));
    res.json(new BaseResponse({ code: 200, message: messages.deleted }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getPageById = async (req, res) => {
  try {
    const page = await StaticPage.findById(req.params.id).populate('lastEditedBy', 'username');
    res.json(new BaseResponse({ code: 200, message: messages.success, result: page }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getPolicyStats = async (req, res) => {
  try {
    const totalPolicies = await StaticPage.countDocuments();
    res.json(new BaseResponse({ code: 200, message: messages.success, result: { totalPolicies } }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getRecentPolicies = async (req, res) => {
  try {
    const recentPolicies = await StaticPage.find({})
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('title updatedAt status category');

    res.json(new BaseResponse({ code: 200, message: messages.success, result: recentPolicies }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getRevisionsByPolicyId = async (req, res) => {
  try {
    const policyId = req.params.policyId;

    const revisions = await PolicyRevision.find({ policyId })
      .populate('author', 'username')
      .sort({ version: -1 })
      .limit(5)
      .lean();

    res.status(200).json({
      code: 200,
      message: 'Revisions fetched successfully',
      result: revisions,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: error.message,
    });
  }
};

export const getTotalActivePolicies = async (req, res) => {
  try {
    const totalActivePolicies = await StaticPage.countDocuments({ status: 'active' });
    res.json(new BaseResponse({ code: 200, message: messages.success, result: { totalActivePolicies } }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getTotalDraftPolicies = async (req, res) => {
  try {
    const totalDraftPolicies = await StaticPage.countDocuments({ status: 'draft' });
    res.json(new BaseResponse({ code: 200, message: messages.success, result: { totalDraftPolicies } }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const changeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const page = await StaticPage.findByIdAndUpdate(id, { status }, { new: true });
    if (!page) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    res.json(new BaseResponse({ code: 200, message: messages.updated, result: page }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getPageByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const pages = await StaticPage.find({ category, status: 'active' });
    if (!pages || pages.length === 0) {
      return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    }
    res.json(new BaseResponse({ code: 200, message: messages.success, result: pages }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// export const getPageAll = async (req, res) => {
//   try {
//     const pages = await StaticPage.find().populate('lastEditedBy', 'username');
//     res.json(new BaseResponse({ code: 200, message: messages.success, result: pages }));
//   } catch (error) {
//     res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
//   }
// };
