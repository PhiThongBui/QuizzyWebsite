import {
  getAllUsers,
  getNewUsersStatistics,
  getUsersOverview,
  changeStatusUser,
  getNewFoldersAndSetsStatistics,
  getUserRolePercentages,
  registerAdmin,
  updateRoleOfMangage,
  deleteUser,
} from '../controllers/AdminController.js';

import { autoResetMiddleware } from '../middlewares/autoResetMiddleware.js';
import { isAuthenticated, isAdmin } from '../middlewares/auth.js';

export default (router) => {
  router.get('/admin/users', [isAuthenticated, isAdmin], autoResetMiddleware, getAllUsers);
  router.delete('/admin/users/:userId', [isAuthenticated, isAdmin], deleteUser);
  router.put('/admin/updaterole', [isAuthenticated, isAdmin], updateRoleOfMangage);
  router.post('/admin/registeradmin', [isAuthenticated, isAdmin], registerAdmin);
  router.get('/admin/dashboard/usersrolepercentage', [isAuthenticated, isAdmin], getUserRolePercentages);

  router.get('/admin/dashboard/new-users-statistics', [isAuthenticated, isAdmin], getNewUsersStatistics);
  router.get('/admin/dashboard/new-folderandsets-statistics', [isAuthenticated, isAdmin], getNewFoldersAndSetsStatistics);
  router.get('/admin/dashboard/users-overview', [isAuthenticated, isAdmin], getUsersOverview);
  router.put('/admin/dashboard/changestatususer', [isAuthenticated, isAdmin], changeStatusUser);
};
