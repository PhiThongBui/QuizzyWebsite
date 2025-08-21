import {
  register,
  login,
  refreshToken,
  verifyOTP,
  resendOTP,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  updateProfile,
  uploadAvatar,
  googleLogin,
} from '../controllers/AccountController.js';
import { isAuthenticated } from '../middlewares/auth.js';
import upload from '../middlewares/multer.js';
import { resendOTPLimiter, verifyOTPLimiter } from '../middlewares/rateLimit.js';

export default (router) => {
  router.post('/register', register);
  router.post('/verify-otp', verifyOTPLimiter, verifyOTP);
  router.post('/resend-otp', resendOTPLimiter, resendOTP);
  router.post('/login', login);
  router.post('/google-login', googleLogin);
  router.post('/refresh-token', refreshToken);
  router.post('/logout', logout);
  router.post('/forgot-password', forgotPassword);
  router.post('/reset-password', resetPassword);
  router.post('/change-password', isAuthenticated, changePassword);
  router.put('/profile', isAuthenticated, upload.single('avatar'), updateProfile);
  router.post('/avatar', isAuthenticated, upload.single('avatar'), uploadAvatar);
};
