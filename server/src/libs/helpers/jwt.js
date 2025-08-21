import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import CryptoJS from 'crypto-js';

dotenv.config();

const encryptData = (data) => {
  const key = CryptoJS.enc.Hex.parse(process.env.ENCRYPTION_KEY);
  const iv = CryptoJS.lib.WordArray.random(16);
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key, { iv });
  return iv.toString(CryptoJS.enc.Hex) + ':' + encrypted.toString();
};

const decryptData = (encryptedData) => {
  try {
    const key = CryptoJS.enc.Hex.parse(process.env.ENCRYPTION_KEY);
    const [ivHex, encryptedText] = encryptedData.split(':');
    const iv = CryptoJS.enc.Hex.parse(ivHex);
    const decrypted = CryptoJS.AES.decrypt(encryptedText, key, { iv });
    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  } catch (error) {
    return null;
  }
};

const createAccessToken = (payload) => {
  const encryptedPayload = encryptData(payload);
  return jwt.sign({ data: encryptedPayload }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30m',
  });
};

const createRefreshToken = () => {
  return jwt.sign({}, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || '7d',
  });
};

const verifyAccessToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    decoded.data = decryptData(decoded.data);
    return decoded;
  } catch (error) {
    return null;
  }
};

const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  } catch (error) {
    return null;
  }
};

export { createAccessToken, createRefreshToken, verifyAccessToken, verifyRefreshToken, encryptData, decryptData };
