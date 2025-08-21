/* eslint-disable */
import axiosInstance from '@/configs/config.axios';
import API_BE from '@/constant/API_BE';

const STATISTICAL_API = {
  getUserStatistics: async () => {
    try {
      const response = await axiosInstance.get(API_BE.GET_USER_STATISTICS);
      return response.data;
    } catch (error) {
      console.error('Error details:', error.response || error);
      throw error.response?.data || error;
    }
  },
};

export default STATISTICAL_API;
