/* eslint-disable */
import axiosInstance from '@/configs/config.axios';

const STAR_STUDYSET_API = {
  starStudySet: async (studySetId) => {
    try {
      const response = await axiosInstance.post(`/study-set/${studySetId}/star`);
      return {
        success: true,
        data: response.data,
        message: 'Study set starred successfully',
      };
    } catch (error) {
      console.error('Error starring study set:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to star study set',
      };
    }
  },
  unstarStudySet: async (studySetId) => {
    try {
      const response = await axiosInstance.post(`/study-set/${studySetId}/unstar`);
      return {
        success: true,
        data: response.data,
        message: 'Study set unstarred successfully',
      };
    } catch (error) {
      console.error('Error unstarring study set:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to unstar study set',
      };
    }
  },
  getStarredStudySets: async () => {
    try {
      const response = await axiosInstance.get('/study-set/stars');
      return {
        success: true,
        data: response.data.result || response.data || [],
      };
    } catch (error) {
      console.error('Error fetching starred study sets:', error);
      return {
        success: false,
        data: [],
        error: error.response?.data?.message || 'Failed to fetch starred study sets',
      };
    }
  },
  toggleStar: async (studySetId, currentIsStarred) => {
    if (currentIsStarred) {
      return await STAR_STUDYSET_API.unstarStudySet(studySetId);
    } else {
      return await STAR_STUDYSET_API.starStudySet(studySetId);
    }
  },
  checkIfStarred: async (studySetId, currentUserId = null) => {
    try {
      const response = await axiosInstance.get(`/study-set/${studySetId}`);
      const studySet = response.data.result;

      if (!currentUserId) {
        console.warn('⚠️ No user ID provided to check star status');
        return {
          success: true,
          isStarred: false,
        };
      }

      const isStarred =
        Array.isArray(studySet?.starredBy) &&
        studySet.starredBy.some((userId) => userId.toString() === currentUserId?.toString());

      return {
        success: true,
        isStarred: isStarred,
      };
    } catch (error) {
      console.error('❌ Error checking star status:', error);
      return {
        success: false,
        isStarred: false,
        error: error.response?.data?.message || 'Failed to check star status',
      };
    }
  },
};

export default STAR_STUDYSET_API;
