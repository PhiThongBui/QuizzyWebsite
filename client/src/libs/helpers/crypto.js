import CryptoJS from 'crypto-js';

export const encryptData = (data) => {
  const key = CryptoJS.enc.Hex.parse(import.meta.env.VITE_ENCRYPTION_KEY);
  const iv = CryptoJS.lib.WordArray.random(16);
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key, { iv });
  return iv.toString(CryptoJS.enc.Hex) + ':' + encrypted.toString();
};

export const decryptData = (encryptedData) => {
  try {
    const key = CryptoJS.enc.Hex.parse(import.meta.env.VITE_ENCRYPTION_KEY);
    const [ivHex, encryptedText] = encryptedData.split(':');
    const iv = CryptoJS.enc.Hex.parse(ivHex);
    const decrypted = CryptoJS.AES.decrypt(encryptedText, key, { iv });
    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  } catch (error) {
    return null;
  }
};
