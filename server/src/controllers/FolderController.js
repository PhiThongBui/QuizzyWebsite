import Folder from '../models/Folder.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import { messages } from '../constant/messages.js';

// Lấy tất cả folder của user (KHÔNG mock, lấy từ DB)
export const getUserFolders = async (req, res) => {
  try {
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    const { search = '', sort = 'none', order = 'desc', page = 1, limit = 2 } = req.query;

    const sortOptions = {
      none: {},
      createdAt: { createdAt: order === 'asc' ? 1 : -1 },
    };

    const skip = (page - 1) * limit;

    const [folders, total] = await Promise.all([
      Folder.find({
        createdBy: userId,
        name: { $regex: search, $options: 'i' },
      })
        .sort(sortOptions[sort]) // Ensure correct sorting by createdAt
        .skip(skip)
        .limit(parseInt(limit))
        .populate('studySets')
        .lean(),

      Folder.countDocuments({
        createdBy: userId,
        name: { $regex: search, $options: 'i' },
      }),
    ]);

    const result = folders.map((folder) => ({
      id: folder._id.toString(),
      name: folder.name,
      description: folder.description,
      createdBy: folder.createdBy?.toString() || '',
      createdAt: folder.createdAt?.toISOString(),
      updatedAt: folder.updatedAt?.toISOString(),
      studySets: folder.studySets.map((set) => set._id?.toString?.() || set.toString()),
    }));

    res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: { folders: result, total, page: parseInt(page), limit: parseInt(limit) },
      }),
    );
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Tạo folder mới
export const createFolder = async (req, res) => {
  try {
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));
    const { name, description, studySets } = req.body;
    const folder = await Folder.create({
      name,
      description,
      createdBy: userId,
      studySets: studySets || [],
    });
    res.status(201).json(new BaseResponse({ code: 201, message: messages.created, result: folder }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Thêm study set vào folder
export const addSetToFolder = async (req, res) => {
  try {
    const userId = req.account?.id;
    const { folderId } = req.params;
    const { setId } = req.body;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));
    const folder = await Folder.findOne({ _id: folderId, createdBy: userId });
    if (!folder) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    if (!folder.studySets.includes(setId)) {
      folder.studySets.push(setId);
      await folder.save();
    }
    res.json(new BaseResponse({ code: 200, message: messages.success, result: folder }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Remove a study set from a folder
export const removeSetFromFolder = async (req, res) => {
  try {
    const userId = req.account?.id;
    const { folderId, studySetId } = req.params;
    const folder = await Folder.findById(folderId).populate('studySets');
    if (!folder) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Folder not found' }));
    }
    // Chỉ cho phép xóa nếu là owner folder hoặc là người tạo study set
    const isOwner = userId && folder.createdBy?.toString() === userId;
    // Tìm study set trong folder
    const studySet = folder.studySets.find((set) => set._id?.toString() === studySetId || set.toString() === studySetId);
    if (!studySet) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Study set not found in folder' }));
    }
    let canRemove = false;
    if (isOwner) {
      canRemove = true;
    } else if (typeof studySet === 'object' && studySet.createdBy && studySet.createdBy.toString() === userId) {
      canRemove = true;
    }
    if (!canRemove) {
      return res
        .status(403)
        .json(
          new BaseResponse({ code: 403, message: 'You do not have permission to remove this study set from the folder' }),
        );
    }
    folder.studySets = folder.studySets.filter((set) => {
      if (typeof set === 'object' && set._id) {
        return set._id.toString() !== studySetId;
      }
      return set.toString() !== studySetId;
    });
    await folder.save();
    res.json(new BaseResponse({ code: 200, message: 'Study set removed from folder successfully' }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: 'Internal server error', error: error.message }));
  }
};

// Fetch folder details by ID
export const getFolderById = async (req, res) => {
  try {
    const folderId = req.params.id;
    const userId = req.account?.id;

    // Find the folder by ID and populate studySets
    const folder = await Folder.findById(folderId).populate('studySets').lean();

    if (!folder) {
      return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    }

    // Check if the user is the owner of the folder
    // if (folder.createdBy.toString() !== userId) {
    //   return res.status(403).json({ message: 'Access denied' });
    // }

    // Filter studySets based on ownership and accessType
    const filteredSets = (folder.studySets || []).filter((set) => {
      if (typeof set === 'object' && set.ownerId) {
        if (userId && set.ownerId.toString() === userId) return true;
        return set.accessType === 'public';
      }
      return true;
    });
    const result = {
      id: folder._id.toString(),
      name: folder.name,
      description: folder.description,
      createdBy: folder.createdBy?.toString() || '',
      createdAt: folder.createdAt?.toISOString(),
      updatedAt: folder.updatedAt?.toISOString(),
      studySets: filteredSets.map((set) => ({
        id: set._id.toString(),
        title: set.title,
        description: set.description,
        flashcards: set.flashcards,
        createdAt: set.createdAt?.toISOString(),
        updatedAt: set.updatedAt?.toISOString(),
        tags: set.tags,
        coverImage: set.coverImage,
      })),
    };

    res.json(new BaseResponse({ code: 200, message: messages.success, result }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Fetch top 3 folders with the most study sets
export const getTopFolders = async (req, res) => {
  try {
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    const folders = await Folder.find({ createdBy: userId })
      .sort({ 'studySets.length': -1 }) // Sort by the number of study sets in descending order
      .limit(3); // Limit to top 3 folders

    res.json(new BaseResponse({ code: 200, message: messages.success, result: folders }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Search folders by name
export const searchFolders = async (req, res) => {
  try {
    const userId = req.account?.id;
    const { search } = req.query;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    const folders = await Folder.find({
      createdBy: userId,
      name: { $regex: search || '', $options: 'i' },
    });

    res.json(new BaseResponse({ code: 200, message: messages.success, result: folders }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Xóa folder
export const deleteFolder = async (req, res) => {
  try {
    const userId = req.account?.id;
    const { folderId } = req.params;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));
    const folder = await Folder.findById(folderId);
    if (!folder) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    if (folder.createdBy.toString() !== userId) {
      return res
        .status(403)
        .json(new BaseResponse({ code: 403, message: 'You do not have permission to delete this folder' }));
    }
    await Folder.deleteOne({ _id: folderId });
    res.json(new BaseResponse({ code: 200, message: 'Folder deleted successfully' }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const updateFolder = async (req, res) => {
  try {
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    const folderId = req.params.id;
    const { name, description, studySets } = req.body;

    // Tìm folder và kiểm tra quyền sở hữu
    const folder = await Folder.findById(folderId);
    if (!folder) return res.status(404).json(new BaseResponse({ code: 404, message: 'Folder not found' }));

    if (folder.createdBy.toString() !== userId)
      return res.status(403).json(new BaseResponse({ code: 403, message: messages.forbidden }));

    // Cập nhật thông tin
    if (name !== undefined) folder.name = name;
    if (description !== undefined) folder.description = description;
    if (studySets !== undefined) folder.studySets = studySets;

    await folder.save();

    res.status(200).json(new BaseResponse({ code: 200, message: 'Folder updated successfully', result: folder }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};
