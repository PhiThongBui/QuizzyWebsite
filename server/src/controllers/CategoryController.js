import Category from '../models/Category.js';
import mongoose from 'mongoose';
import { BaseResponse } from '../libs/utils/BaseRespone.js';

const isValidName = (str) => {
  return typeof str === 'string' && str.trim().length > 0 && /^[A-Za-zÀ-ỹ\s]+$/.test(str.trim());
};

const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

export const createCategory = async (req, res) => {
  try {
    const { name, subcategories } = req.body;

    if (!isValidName(name)) {
      return res
        .status(400)
        .json(
          new BaseResponse({ code: 400, message: 'Tên category không hợp lệ. Chỉ bao gồm chữ cái và không được để trống.' }),
        );
    }

    if (subcategories) {
      if (!Array.isArray(subcategories)) {
        return res.status(400).json(new BaseResponse({ code: 400, message: 'Subcategories phải là một mảng.' }));
      }

      for (let sub of subcategories) {
        if (!isValidName(sub.name)) {
          return res.status(400).json(
            new BaseResponse({
              code: 400,
              message: 'Tên subcategory không hợp lệ. Chỉ bao gồm chữ cái và không được để trống.',
            }),
          );
        }
      }
    }

    const newCategory = new Category({ name, subcategories });
    await newCategory.save();
    res.status(201).json(new BaseResponse({ code: 201, message: 'Tạo category thành công.', result: newCategory }));
  } catch (err) {
    res.status(500).json(new BaseResponse({ code: 500, message: err.message }));
  }
};

export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isDeleted: false });
    res.json(new BaseResponse({ code: 200, message: 'Lấy danh sách categories thành công.', result: categories }));
  } catch (err) {
    res.status(500).json(new BaseResponse({ code: 500, message: err.message }));
  }
};

export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'ID không hợp lệ.' }));
    }

    const category = await Category.findOne({ _id: id, isDeleted: false });
    if (!category) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Category không tồn tại.' }));
    }

    res.json(new BaseResponse({ code: 200, message: 'Lấy category thành công.', result: category }));
  } catch (err) {
    res.status(500).json(new BaseResponse({ code: 500, message: err.message }));
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'ID không hợp lệ.' }));
    }

    if (!isValidName(name)) {
      return res
        .status(400)
        .json(
          new BaseResponse({ code: 400, message: 'Tên category không hợp lệ. Chỉ bao gồm chữ cái và không được để trống.' }),
        );
    }

    const category = await Category.findOneAndUpdate({ _id: id, isDeleted: false }, { name }, { new: true });

    if (!category) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Không tìm thấy category để cập nhật.' }));
    }

    res.json(new BaseResponse({ code: 200, message: 'Cập nhật category thành công.', result: category }));
  } catch (err) {
    res.status(500).json(new BaseResponse({ code: 500, message: err.message }));
  }
};

export const softDeleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'ID không hợp lệ.' }));
    }

    const category = await Category.findByIdAndUpdate(id, { isDeleted: true }, { new: true });

    if (!category) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Không tìm thấy category để xoá.' }));
    }

    res.json(new BaseResponse({ code: 200, message: 'Đã xoá mềm category thành công.' }));
  } catch (err) {
    res.status(500).json(new BaseResponse({ code: 500, message: err.message }));
  }
};
