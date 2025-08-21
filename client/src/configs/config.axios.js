/* eslint-disable */
import AUTH from '@/apis/auth/auth';
import axios from 'axios';
import { store } from '@/redux/store/store';
import BaseResponse from '@/libs/services/baseResponse';

const axiosInstance = axios.create({
  baseURL: `http://127.0.0.1:${import.meta.env.VITE_API_PORT}/api/`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if ((error.response?.status === 403 || error.response?.status === 401) && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const state = store.getState();
        const refreshToken = state.user?.refreshToken;
        if (refreshToken) {
          const response = await AUTH.REFRESH_TOKEN(refreshToken);
          localStorage.setItem('accessToken', response.result.accessToken);
          originalRequest.headers.Authorization = `Bearer ${response.result.accessToken}`;
          return axiosInstance(originalRequest);
        } else {
          throw new Error('No refresh token available');
        }
      } catch (refreshError) {
        console.error('Error refreshing token:', refreshError);
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
