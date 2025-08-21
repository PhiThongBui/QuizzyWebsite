import Account from '../models/Account.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import { createAccessToken, createRefreshToken, verifyRefreshToken } from '../libs/helpers/jwt.js';
import { generateOTP, sendVerificationEmail } from '../libs/helpers/email.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../libs/helpers/cloudinary.js';

export const register = async (req, res) => {
  try {
    const { email, username, password, dob, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Passwords do not match.' }));
    }

    const otp = generateOTP();
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + 5);

    const account = new Account({
      email,
      username,
      passwordHash: password,
      dob: dob,
      emailVerificationOTP: otp,
      otpExpiry: otpExpiry,
    });

    await account.save();

    const emailSent = await sendVerificationEmail(email, username, otp);

    if (!emailSent) {
      return res.status(201).json(
        new BaseResponse({
          code: 201,
          message: 'Account created but failed to send verification email. Try resending the OTP or contact support.',
          result: { email, username, needVerification: true },
        }),
      );
    }

    const accountObj = account.toObject();
    delete accountObj.passwordHash;
    delete accountObj.emailVerificationOTP;

    res.status(201).json(
      new BaseResponse({
        code: 201,
        message: 'Registration successful. Check your email for OTP verification.',
        result: { email, username },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Email and OTP are required.' }));
    }

    const account = await Account.findOne({ email });
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found.' }));
    }

    if (account.isEmailVerified) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Account already verified.' }));
    }

    if (account.emailVerificationOTP !== otp) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid OTP.' }));
    }

    if (account.otpExpiry < new Date()) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'OTP expired.' }));
    }

    account.isEmailVerified = true;
    account.active = true;
    account.avatar.url = 'https://res.cloudinary.com/da3dn0jrv/image/upload/v1752490401/avatars/ux2ee3lj2nhd0x9xrbio.png';
    account.emailVerificationOTP = undefined;
    account.otpExpiry = undefined;

    await account.save();

    const accessToken = createAccessToken({ id: account._id, role: account.role });
    const refreshToken = createRefreshToken();

    account.refreshToken = refreshToken;
    await account.save();

    const accountObj = account.toObject();
    delete accountObj.passwordHash;

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Account verified successfully.',
        result: { account: accountObj, accessToken, refreshToken },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Email is required.' }));
    }

    const account = await Account.findOne({ email });
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found.' }));
    }

    if (account.isEmailVerified) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Account already verified.' }));
    }

    const otp = generateOTP();
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + 5);

    account.emailVerificationOTP = otp;
    account.otpExpiry = otpExpiry;

    await account.save();

    const emailSent = await sendVerificationEmail(email, account.username, otp);

    if (!emailSent) {
      return res.status(500).json(new BaseResponse({ code: 500, message: 'Failed to send verification email.' }));
    }

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'New OTP sent to your email.',
        result: { email },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing email or password.' }));
    }

    const account = await Account.findOne({ email });
    if (!account) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Email or password is incorrect.' }));
    }

    if (account.loginType !== 'email') {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Please login with your account.',
        }),
      );
    }

    if (!account.isEmailVerified) {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: 'Email not verified',
          result: { email, needVerification: true },
        }),
      );
    }

    if (!account.active) {
      return res.status(423).json(new BaseResponse({ code: 423, message: 'Account is locked.' }));
    }

    const isMatch = await account.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Email or password is incorrect.' }));
    }
    const accessToken = createAccessToken({ id: account._id, role: account.role });
    const refreshToken = createRefreshToken();

    account.refreshToken = refreshToken;
    account.avatar.url = 'https://res.cloudinary.com/da3dn0jrv/image/upload/v1752490401/avatars/ux2ee3lj2nhd0x9xrbio.png';
    await account.save();

    const accountObj = account.toObject();
    delete accountObj.passwordHash;

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Login successful.',
        result: { account: accountObj, accessToken, refreshToken },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { email, name, picture, googleId } = req.body;

    let existingAccount = await Account.findOne({ email });

    if (existingAccount) {
      if (existingAccount.loginType === 'google') {
        if (!existingAccount.active) {
          return res
            .status(423)
            .json(new BaseResponse({ code: 423, message: 'Account is locked. Please contact support.' }));
        }

        existingAccount.googleId = googleId;
        existingAccount.avatar = { url: picture, public_id: null };
        await existingAccount.save();
      } else {
        return res.status(400).json(
          new BaseResponse({
            code: 400,
            message: 'This email is linked to a password account. Please log in with email and password.',
          }),
        );
      }
    } else {
      existingAccount = new Account({
        email,
        username: name || email.split('@')[0],
        googleId,
        avatar: { url: picture },
        loginType: 'google',
        isEmailVerified: true,
        active: true,
      });
      await existingAccount.save();
    }

    const accessToken = createAccessToken({ id: existingAccount._id, role: existingAccount.role });
    const refreshToken = createRefreshToken();

    existingAccount.refreshToken = refreshToken;
    await existingAccount.save();

    const accountObj = existingAccount.toObject();
    delete accountObj.passwordHash;

    return res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Google login successful.',
        result: { account: accountObj, accessToken, refreshToken },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing refresh token' }));
    }

    const account = await Account.findOne({ refreshToken });
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Session not found' }));
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json(new BaseResponse({ code: 401, message: 'Invalid or expired refresh token' }));
    }

    account.refreshToken = null;
    await account.save();

    res.status(200).json(new BaseResponse({ code: 200, message: 'Logout successful' }));
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    const account = await Account.findOne({ refreshToken });

    if (!account || !account.refreshToken) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing or invalid refresh token' }));
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json(new BaseResponse({ code: 401, message: 'Invalid or expired refresh token' }));
    }

    if (refreshToken !== account.refreshToken) {
      return res.status(401).json(new BaseResponse({ code: 401, message: 'Refresh token does not match' }));
    }

    const accessToken = createAccessToken({ id: account._id, role: account.role });
    res.status(200).json(new BaseResponse({ code: 200, message: 'Refresh token success', result: { accessToken } }));
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Email is required' }));
    }

    const account = await Account.findOne({ email });
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found' }));
    }

    if (account.loginType !== 'email') {
      return res.status(400).json(
        new BaseResponse({
          code: 400,
          message: "This email is linked to a Google account. You can't reset the password.",
        }),
      );
    }

    if (!account.isEmailVerified) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Account email is not verified' }));
    }

    const otp = generateOTP();
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + 5);

    account.resetPasswordOTP = otp;
    account.otpExpiry = otpExpiry;

    await account.save();

    const emailSent = await sendVerificationEmail(email, account.username, otp, 'reset_password');

    if (!emailSent) {
      return res.status(500).json(new BaseResponse({ code: 500, message: 'Failed to send reset password email' }));
    }

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Password reset instructions sent to your email',
        result: { email },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Email, OTP, and new password are required' }));
    }

    const account = await Account.findOne({ email });

    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found' }));
    }

    if (account.resetPasswordOTP !== otp) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid OTP' }));
    }

    if (account.otpExpiry < new Date()) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'OTP expired' }));
    }

    account.passwordHash = newPassword;
    account.resetPasswordOTP = undefined;
    account.otpExpiry = undefined;

    await account.save();

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Password reset successfully',
        result: { email },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { username, bio, dob } = req.body;
    const accountId = req.account.id;
    const avatarFile = req.file;

    const account = await Account.findById(accountId);
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found' }));
    }

    if (username) account.username = username;
    account.bio = bio;
    if (dob) account.dob = new Date(dob);
    if (avatarFile) {
      if (account.avatar?.public_id) {
        await deleteFromCloudinary(account.avatar.public_id);
      }

      const result = await uploadToCloudinary(req.file.buffer);

      account.avatar = {
        public_id: result.public_id,
        url: result.url,
      };
    }

    await account.save();

    const accountObj = account.toObject();
    delete accountObj.passwordHash;
    delete accountObj.emailVerificationOTP;
    delete accountObj.resetPasswordOTP;

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Profile updated successfully',
        result: { account: accountObj },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};

export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'No file uploaded' }));
    }

    const accountId = req.account.id;

    const account = await Account.findById(accountId);
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found' }));
    }

    if (account.avatar?.public_id) {
      await deleteFromCloudinary(account.avatar.public_id);
    }

    const result = await uploadToCloudinary(req.file.buffer);

    account.avatar = {
      public_id: result.public_id,
      url: result.url,
    };

    await account.save();

    const accountObj = account.toObject();
    delete accountObj.passwordHash;
    delete accountObj.emailVerificationOTP;
    delete accountObj.resetPasswordOTP;

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'Avatar uploaded successfully',
        result: { account: accountObj },
      }),
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message || 'Error uploading avatar' }));
    }
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const accountId = req.account.id;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json(new BaseResponse({ code: 400, message: 'Current password and new password are required' }));
    }

    if (currentPassword === newPassword) {
      return res
        .status(400)
        .json(new BaseResponse({ code: 400, message: 'New password cannot be the same as current password' }));
    }

    const account = await Account.findById(accountId);
    if (!account) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'Account not found' }));
    }

    const isMatch = await account.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Current password is incorrect' }));
    }

    account.passwordHash = newPassword;
    await account.save();

    res.status(200).json(new BaseResponse({ code: 200, message: 'Password changed successfully' }));
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errorValidation = Object.values(error.errors)[0];
      return res.status(400).json(new BaseResponse({ code: 400, message: errorValidation.message }));
    } else {
      res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
    }
  }
};
