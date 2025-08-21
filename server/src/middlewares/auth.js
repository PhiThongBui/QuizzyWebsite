import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import Account from '../models/Account.js';
import { decryptData } from '../libs/helpers/jwt.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';

dotenv.config();

export const getToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

export const isAuthenticated = (req, res, next) => {
  const accessToken = getToken(req);
  if (!accessToken) {
    return res.status(401).json(new BaseResponse({ code: 401, message: 'You are not logged in' }));
  }
  jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
    if (err) return res.status(403).json(new BaseResponse({ code: 403, message: 'Invalid or expired token' }));
    const decryptedData = decryptData(decoded.data);
    if (!decryptedData || !decryptedData.id)
      return res.status(403).json(new BaseResponse({ code: 403, message: 'Invalid token' }));
    req.account = { id: decryptedData.id, role: decryptedData.role };
    return next();
  });
};

export const isRole = (role) => async (req, res, next) => {
  const accessToken = getToken(req);
  if (!accessToken) {
    return res.status(401).json(new BaseResponse({ code: 401, message: 'You are not logged in' }));
  }
  let decoded;
  try {
    decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
  } catch {
    return res.status(403).json(new BaseResponse({ code: 403, message: 'Invalid or expired token' }));
  }
  const decryptedData = decryptData(decoded.data);
  if (!decryptedData || !decryptedData.id)
    return res.status(403).json(new BaseResponse({ code: 403, message: 'Invalid token' }));
  const account = await Account.findById(decryptedData.id);
  if (!account || account.role !== role)
    return res.status(403).json(new BaseResponse({ code: 403, message: 'Insufficient permissions' }));
  req.account = { id: account._id, role: account.role };
  return next();
};

export const isAdmin = isRole('admin');
export const isContent = isRole('content');
export const isLearner = isRole('learner');
export const isSupport = isRole('support');
