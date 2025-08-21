/* eslint-disable */
import axiosInstance from '@/configs/config.axios';
import API_BE from '@/constant/API_BE';

const SESSION_API = {
  startSession: async (setId, mode = 'flashcard') => {
    try {
      const response = await axiosInstance.post(API_BE.SESSION_START, {
        setId,
        mode,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  updateSessionProgress: async (sessionId, termId, action) => {
    try {
      const response = await axiosInstance.put(API_BE.SESSION_PROGRESS, {
        sessionId,
        termId,
        action,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getSessionStatus: async (sessionId) => {
    try {
      const url = API_BE.SESSION_STATUS.replace(':sessionId', sessionId);
      const response = await axiosInstance.get(url);
      return response.data;
    } catch (error) {
      console.error('Error details:', error.response?.data || error.message || error);
      throw error.response?.data || error;
    }
  },
  completeSession: async (sessionId, totalCardsStudied = null, timeSpent = null) => {
    try {
      const url = API_BE.SESSION_COMPLETE.replace(':sessionId', sessionId);
      const response = await axiosInstance.post(url, {
        sessionId,
        totalCardsStudied,
        timeSpent,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default SESSION_API;
