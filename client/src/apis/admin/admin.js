import axiosInstance from '@/configs/config.axios';

export const apiGetAllUser = (params) => axiosInstance.get(`admin/users`, { params });

export const apiGetUserPercentage = () => axiosInstance.get(`admin/dashboard/usersrolepercentage`);

export const apiGetNewUsersStatistics = (params) => axiosInstance.get(`admin/dashboard/new-users-statistics`, { params });

export const apiGetNewFoldersAndSetsStatistics = (params) =>
  axiosInstance.get(`admin/dashboard/new-folderandsets-statistics`, { params });

export const apiChangeStatusUsers = (userId, typeactive) =>
  axiosInstance.put(`admin/dashboard/changestatususer`, { userId, typeactive });

export const apiGetUsersOverview = () => axiosInstance.get(`admin/dashboard/users-overview`);

export const apiRegisterAdmin = (userData) => axiosInstance.post(`admin/registeradmin`, userData);

export const apiUpdateRoleOfManage = (accountId, newRole) => axiosInstance.put(`admin/updaterole`, { accountId, newRole });

// Trong file @/apis/admin/admin.js
export const apiDeleteUser = (userId) => {
  return axiosInstance.delete(`admin/users/${userId}`);
};
