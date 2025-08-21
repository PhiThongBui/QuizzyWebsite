import { getStatistical } from '../controllers/StatisticalController.js';
import { isAuthenticated } from '../middlewares/auth.js';

export default (router) => {
  // Thống kê người dùng
  router.get('/statistical', isAuthenticated, getStatistical);
};
