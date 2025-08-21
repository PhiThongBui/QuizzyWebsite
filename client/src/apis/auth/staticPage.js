/* eslint-disable */
import axiosInstance from '@/configs/config.axios';
import API_BE from '@/constant/API_BE';

const StaticPageAPI = {
  getAll: async () => {
    const res = await axiosInstance.get(API_BE.STATIC_PAGE);
    return res.data;
  },
  create: async (data) => {
    const res = await axiosInstance.post(API_BE.STATIC_PAGE_CREATE, data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await axiosInstance.put(`${API_BE.STATIC_PAGE_UPDATE}/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await axiosInstance.delete(`${API_BE.STATIC_PAGE_DELETE}/${id}`);
    return res.data;
  },
  getById: async (id) => {
    const res = await axiosInstance.get(`${API_BE.STATIC_PAGE}/${id}`);
    return res.data;
  },
  getRecent: async () => {
    const res = await axiosInstance.get(API_BE.STATIC_PAGE_RECENT);
    return res.data;
  },
  getTotalPolicies: async () => {
    const res = await axiosInstance.get(API_BE.TOTAL_POLICIES);
    return res.data;
  },
  getPageById: async (id) => {
    const res = await axiosInstance.get(`${API_BE.STATIC_PAGE_BY_ID}/${id}`);
    return res.data;
  },
  getRevisionsByPolicyId: async (id) => {
    const res = await axiosInstance.get(`${API_BE.STATIC_PAGE_REVISIONS}/${id}`);
    return res.data;
  },
  getTotalActivePolicies: async () => {
    const res = await axiosInstance.get(API_BE.TOTAL_ACTIVE_POLICIES);
    console.log(res);
    return res.data;
  },
  getTotalDraftPolicies: async () => {
    const res = await axiosInstance.get(API_BE.TOTAL_DRAFT_POLICIES);
    return res.data;
  },
  getPagesByCategory: async (category) => {
    const res = await axiosInstance.get(`${API_BE.STATIC_PAGE_BY_CATEGORY}/${category}`);
    return res.data;
  },
};

export default StaticPageAPI;
