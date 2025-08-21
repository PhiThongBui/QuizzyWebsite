/* eslint-disable */
import axiosInstance from '@/configs/config.axios';
import API_BE from '@/constant/API_BE';

const AdsAPI = {
  getAll: async () => {
    const res = await axiosInstance.get(API_BE.ADS);
    return res.data;
  },
  create: async (formData) => {
    const res = await axiosInstance.post(API_BE.ADS_CREATE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 10000, // thêm nếu Cloudinary chậm
    });
    return res.data;
  },
  update: async (id, data) => {
    const res = await axiosInstance.put(`${API_BE.ADS_UPDATE}/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  delete: async (id) => {
    const res = await axiosInstance.delete(`${API_BE.ADS_DELETE}/${id}`);
    return res.data;
  },
  updateStatus: async (id, isActive) => {
    const res = await axiosInstance.patch(`${API_BE.ADS_UPDATE_STATUS}/${id}`, { isActive });
    return res.data;
  },

  getByPage: async (page) => {
    const res = await axiosInstance.get(`${API_BE.ADS_PAGE}?page=${page}`);
    return res.data;
  },
  getTotalAds: async () => {
    const res = await axiosInstance.get(API_BE.TOTAL_ADS);
    return res.data;
  },
  getAdPages: async () => {
    const res = await axiosInstance.get(`${API_BE.ADS_PAGES}`);
    return res.data;
  },
  getRecentAds: async () => {
    const res = await axiosInstance.get(API_BE.ADS_RECENT);
    return res.data;
  },
  // getById: async (id) => {
  //   const res = await axiosInstance.get(`${API_BE.ADS}/${id}`);
  //   return res.data;
  // },
};

export default AdsAPI;
