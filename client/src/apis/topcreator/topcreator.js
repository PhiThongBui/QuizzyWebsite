/* eslint-disable */
import axiosInstance from '@/configs/config.axios';

export const apiGetTopCreators = (timeframe, params = {}) => {
  const url = timeframe ? `topcreator/${timeframe}` : 'topcreator';

  return axiosInstance.get(url, params);
};
export const apiIncrementStudySetView = (id) => axiosInstance.post(`studyset/${id}/view`);

export const apiGetFlashCardSet = (id) => axiosInstance.get(`library/set/${id}`);
export const apiGetFolderCard = (id) => axiosInstance.get(`library/folder/${id}`);

export const apiToggleStar = (termId, studySetId) => axiosInstance.post('user/togglestar', { termId, studySetId });
export const apiFillStar = () => axiosInstance.get('user/fillstar');
