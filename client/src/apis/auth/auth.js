/* eslint-disable */
import axiosInstance from '@/configs/config.axios';
import axios from 'axios';
import API_BE from '@/constant/API_BE';

const AUTH = {
  LOGIN: async (email, password) => {
    try {
      const response = await axiosInstance.post(API_BE.LOGIN, {
        email,
        password,
      });
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
  GOOGLE_LOGIN: async (userInfo) => {
    try {
      const response = await axiosInstance.post(API_BE.GOOGLE_LOGIN, userInfo);
      return response.data;
    } catch (error) {
      console.error('Google login error:', error);
      throw error;
    }
  },
  REGISTER: async (username, email, password, dob, confirmPassword) => {
    try {
      const response = await axiosInstance.post(API_BE.REGISTER, {
        username,
        email,
        password,
        dob,
        confirmPassword,
      });

      return response.data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },
  VERIFY_OTP: async (email, otp) => {
    try {
      const response = await axiosInstance.post(API_BE.VERIFY_OTP, {
        email,
        otp,
      });
      return response.data;
    } catch (error) {
      console.error('OTP verification error:', error);
      throw error;
    }
  },
  RESEND_OTP: async (email) => {
    try {
      const response = await axiosInstance.post(API_BE.RESEND_OTP, {
        email,
      });
      return response.data;
    } catch (error) {
      console.error('Resend OTP error:', error);
      throw error;
    }
  },
  LOGOUT: async (refreshToken) => {
    try {
      const response = await axiosInstance.post(API_BE.LOGOUT, {
        refreshToken,
      });
      return response.data;
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  },
  FORGOT_PASSWORD: async (email) => {
    try {
      const response = await axiosInstance.post(API_BE.FORGOT_PASSWORD, {
        email,
      });
      return response.data;
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  },
  RESET_PASSWORD: async (email, otp, newPassword) => {
    try {
      const response = await axiosInstance.post(API_BE.RESET_PASSWORD, {
        email,
        otp,
        newPassword,
      });
      return response.data;
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  },
  CHANGE_PASSWORD: async (currentPassword, newPassword) => {
    try {
      const response = await axiosInstance.post(API_BE.CHANGE_PASSWORD, {
        currentPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  },
  UPDATE_PROFILE: async (profileData) => {
    try {
      const response = await axiosInstance.put(API_BE.UPDATE_PROFILE, profileData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },
  UPLOAD_AVATAR: async (file) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await axiosInstance.post(API_BE.UPLOAD_AVATAR, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Upload avatar error:', error);
      throw error;
    }
  },
  REFRESH_TOKEN: async (refreshToken) => {
    try {
      // Tạo một instance axios mới không có interceptor để tránh vòng lặp vô tận
      const axiosWithoutInterceptor = axios.create({
        baseURL: axiosInstance.defaults.baseURL,
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await axiosWithoutInterceptor.post(API_BE.REFRESH_TOKEN, {
        refreshToken,
      });
      return response.data;
    } catch (error) {
      console.error('Refresh token error:', error);
      throw error;
    }
  },
};

export default AUTH;
