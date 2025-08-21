import { uploadToCloudinary, deleteFromCloudinary } from '../libs/helpers/cloudinary.js';
import { messages } from '../constant/messages.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import Ad from '../models/Ads.js';
import AdsPage from '../models/AdsPage.js';

export const createAds = async (req, res) => {
  try {
    const { title, link, page, position, isActive, type = 'image' } = req.body;
    if (!req.file || !req.file.buffer) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Image file is required' }));
    }

    const { url, public_id } = await uploadToCloudinary(req.file.buffer, 'ads');

    if (!title || !link || !req.file || (!page && type !== 'popup') || (!position && type !== 'popup')) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing required fields' }));
    }

    if (title.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Title cannot exceed 100 characters' }));
    }

    if (link.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Link cannot exceed 100 characters' }));
    }

    if (page && page.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Page cannot exceed 100 characters' }));
    }

    if (position && position.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Position cannot exceed 100 characters' }));
    }

    const adData = {
      title,
      link,
      imageUrl: url,
      publicId: public_id,
      isActive,
      page: type === 'popup' ? 'all' : page,
      position: type === 'popup' ? null : position,
      type,
      createdBy: req.account.id,
    };
    const newAd = await Ad.create(adData);
    res.status(201).json(new BaseResponse({ code: 200, message: messages.created, result: newAd }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getAds = async (req, res) => {
  try {
    const ads = await Ad.find().sort({ position: 1 });
    if (!ads || ads.length === 0) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'No ads found' }));
    }
    res.status(200).json(ads);
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const updateAds = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, link, page, position, isActive, type } = req.body;
    if (!title || title.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid or missing title (max 100 characters)' }));
    }

    if (!link || link.length > 100) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid or missing link (max 100 characters)' }));
    }

    if (type !== 'popup') {
      if (!page || page.length > 100) {
        return res
          .status(400)
          .json(new BaseResponse({ code: 400, message: 'Invalid or missing page (max 100 characters)' }));
      }
      if (!position || position.length > 100) {
        return res
          .status(400)
          .json(new BaseResponse({ code: 400, message: 'Invalid or missing position (max 100 characters)' }));
      }
    }

    const ad = await Ad.findById(id);
    if (!ad) return res.status(404).json(new BaseResponse({ code: 404, message: 'Ad not found' }));

    let imageUrl = ad.imageUrl;
    let publicId = ad.publicId;

    if (req.file) {
      if (publicId) await deleteFromCloudinary(publicId);
      const uploadRes = await uploadToCloudinary(req.file.buffer, 'ads');
      imageUrl = uploadRes.url;
      publicId = uploadRes.public_id;
    }

    // Normalize isActive
    const activeStatus = String(isActive).toLowerCase() === 'true' || isActive === true || isActive === 1;

    // Update fields
    ad.title = title;
    ad.link = link;
    ad.isActive = activeStatus;
    ad.imageUrl = imageUrl;
    ad.publicId = publicId;
    ad.updatedAt = Date.now();

    // Với popup thì mặc định page = 'all' và position = null
    if (type === 'popup') {
      ad.type = 'popup';
      ad.page = 'all';
      ad.position = null;
    } else {
      ad.type = 'image'; // fallback
      ad.page = page;
      ad.position = position;
    }

    await ad.save();
    res.status(200).json(new BaseResponse({ code: 200, message: messages.updated, result: ad }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const deleteAds = async (req, res) => {
  try {
    const { id } = req.params;
    const ad = await Ad.findById(id);
    if (!ad) return res.status(404).json(new BaseResponse({ code: 404, message: 'Ad not found' }));

    // Xoá ảnh nếu có
    if (ad.publicId) {
      await deleteFromCloudinary(ad.publicId);
    }

    await Ad.deleteOne({ _id: id });
    res.status(200).json(new BaseResponse({ code: 200, message: messages.deleted }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const updateAdStatus = async (req, res) => {
  try {
    const { id } = req.params;
    let isActive = req.body.isActive;

    // console.log(typeof isActive);
    // if (typeof isActive === 'boolean') {
    //   isActive = isActive === 'true';
    // } else {
    //   isActive = !!isActive;
    // }

    // isActive = typeof isActive === 'string' ? isActive === 'true' : !!isActive;
    // console.log(isActive);

    const ad = await Ad.findById(id);
    if (!ad) return res.status(404).json({ message: 'Ad not found' });

    ad.isActive = isActive;
    ad.updatedAt = Date.now();

    await ad.save();
    res.json({ message: 'Status updated', result: ad });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdsByPage = async (req, res) => {
  try {
    const { page } = req.query;
    if (!page) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing required query param: page' }));
    }

    // Lấy tất cả ads active cho trang này
    const ads = await Ad.find({ page });

    // Nhóm theo position number (1, 2, 3, ...)
    const grouped = {};
    for (const ad of ads) {
      const key = ad.position;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(ad);
    }

    return res.status(200).json(new BaseResponse({ code: 200, message: 'Fetched successfully', result: grouped }));
  } catch (error) {
    return res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getPopupAds = async (req, res) => {
  try {
    const ads = await Ad.find({ type: 'popup', isActive: true }).sort({ createdAt: -1 });
    res.status(200).json(new BaseResponse({ code: 200, message: 'Fetched popup ads', result: ads }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const totalAds = async (req, res) => {
  try {
    const total = await Ad.countDocuments();
    res.status(200).json(new BaseResponse({ code: 200, message: 'Total ads fetched', result: { total } }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getPageForAds = async (req, res) => {
  try {
    const pages = await AdsPage.find({}, { value: 1, label: 1, positions: 1 }).sort({ label: 1 });

    res.status(200).json(pages);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const recentAds = async (req, res) => {
  try {
    const ads = await Ad.find().sort({ createdAt: -1 }).limit(5);
    res.status(200).json(new BaseResponse({ code: 200, message: 'Recent ads fetched', result: ads }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};
