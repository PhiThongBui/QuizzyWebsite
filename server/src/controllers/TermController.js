import Term from '../models/Term.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import { messages } from '../constant/messages.js';

export const createTerm = async (req, res) => {
  try {
    const { setId, term, definition, langTerm, langDef, imageId, audioId } = req.body;
    const newTerm = await Term.create({ setId, term, definition, langTerm, langDef, imageId, audioId });
    res.status(201).json(new BaseResponse({ code: 201, message: messages.created, result: newTerm }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getTermsBySetId = async (req, res) => {
  try {
    const { setId } = req.params;
    const terms = await Term.find({ setId });
    res.json(new BaseResponse({ code: 200, message: messages.success, result: terms }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const getTermById = async (req, res) => {
  try {
    const { id } = req.params;
    const term = await Term.findById(id);
    if (!term) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    res.json(new BaseResponse({ code: 200, message: messages.success, result: term }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const updateTerm = async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body;
    const term = await Term.findByIdAndUpdate(id, update, { new: true });
    if (!term) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    res.json(new BaseResponse({ code: 200, message: messages.updated, result: term }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const deleteTerm = async (req, res) => {
  try {
    const { id } = req.params;
    const term = await Term.findByIdAndDelete(id);
    if (!term) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    res.json(new BaseResponse({ code: 200, message: messages.deleted, result: term }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};
