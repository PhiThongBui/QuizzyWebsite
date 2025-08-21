/* eslint-disable */
import {
  getCreatorStats,
  incrementStudySetView,
  getTopCreators,
  resetViewCounters,
  getUserStudySets,
  getUserFolders,
  getStarredTerms,
  toggleStarTerm,
} from '../controllers/TopcreatorController.js';

import { autoResetMiddleware } from '../middlewares/autoResetMiddleware.js';
import { isAuthenticated, isAdmin } from '../middlewares/auth.js';

export default (router) => {
  router.use(autoResetMiddleware);
  //get chỉ Folders
  router.get('/library/set/:id', isAuthenticated, getUserStudySets);

  //get chỉ Sets
  router.get('/library/folder/:id', isAuthenticated, getUserFolders);

  // Route lấy danh sách top creators theo timeframe
  router.get('/topcreator/:timeframe?', isAuthenticated, getTopCreators);

  // Route lấy thống kê chi tiết của creator
  router.get('/topcreator/stats/:ownerId', isAuthenticated, getCreatorStats);

  // Route tăng view cho study set (cần authentication)
  router.post('/studyset/:id/view', isAuthenticated, incrementStudySetView);

  // Route reset counters (admin only)
  router.post('/topcreator/reset-views', isAuthenticated, isAdmin, resetViewCounters);

  // Toggle Star

  router.post('/user/togglestar', isAuthenticated, toggleStarTerm);

  // Fill Star
  router.get('/user/fillstar', isAuthenticated, getStarredTerms);
  //
};
