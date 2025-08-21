import { isAuthenticated } from '../middlewares/auth.js';
import {
  changeStatus,
  createPage,
  deletePage,
  getAllPages,
  getPageByCategory,
  getPageById,
  getPolicyStats,
  getRecentPolicies,
  getRevisionsByPolicyId,
  getTotalActivePolicies,
  getTotalDraftPolicies,
  updatePage,
} from '../controllers/StaticPageController.js';

export default (router) => {
  router.get('/page', isAuthenticated, getAllPages);
  router.post('/page/create', isAuthenticated, createPage);
  router.put('/page/update/:id', isAuthenticated, updatePage);
  router.delete('/page/delete/:id', isAuthenticated, deletePage);
  router.get('/total-policies', isAuthenticated, getPolicyStats);
  router.get('/page/get-recent-policies', isAuthenticated, getRecentPolicies);
  router.get('/page/:id', isAuthenticated, getPageById);
  router.get('/page-revisions/:policyId', isAuthenticated, getRevisionsByPolicyId);
  router.get('/total-active-policies', isAuthenticated, getTotalActivePolicies);
  router.get('/total-draft-policies', isAuthenticated, getTotalDraftPolicies);
  router.post('/page/status-change', isAuthenticated, changeStatus);
  router.get('/page/static-page/:category', getPageByCategory);
};
