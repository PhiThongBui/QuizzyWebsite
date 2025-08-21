import { Account } from '../models/index.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';

export const addToRecentStudySets = async (req, res) => {
  try {
    const userId = req.account?.id;
    const { id } = req.params; // <-- Fix: use 'id' instead of 'setId'
    if (!userId || !id) return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing userId or setId' }));
    const account = await Account.findById(userId);
    if (!account) return res.status(404).json(new BaseResponse({ code: 404, message: 'User not found' }));
    // Xóa nếu đã có trong mảng
    account.recentStudySets = (account.recentStudySets || []).filter((setId) => setId.toString() !== id);
    // Thêm vào cuối mảng
    account.recentStudySets.push(id);
    // Giới hạn tối đa 20 bộ gần nhất
    if (account.recentStudySets.length > 20) {
      account.recentStudySets = account.recentStudySets.slice(-20);
    }
    await account.save();
    res.json(new BaseResponse({ code: 200, message: 'Added to recent', result: account.recentStudySets }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};
