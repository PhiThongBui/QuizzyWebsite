import axios from '../../configs/config.axios';

export const createTestSession = (payload) => axios.post('tests', payload);
export const getTestQuestions = (sid) => axios.get(`tests/${sid}/questions`);
export const answerTestQuestion = (sid, data) => axios.put(`tests/${sid}/answer`, data);
export const finishTestSession = (sid, data) => axios.put(`tests/${sid}/finish`, data);
export const getTestResults = (sid) => axios.get(`tests/${sid}/results`);
