/* eslint-disable */
import {
  createFaqArticle,
  updateFaqArticle,
  softDeleteFaqArticle,
  hardDeleteFaqArticle,
  getFaqArticleById,
  getFaqArticlesByCategory,
  getMostPopularArticlesByCategory,
  incrementArticleView,
  getAllFaqArticles,
  getFaqStats,
} from '../controllers/FaqActicleController.js';
import { isAuthenticated, isSupport } from '../middlewares/auth.js';

export default (router) => {
  // Tạo mới bài viết FAQ
  router.post('/article', [isAuthenticated, isSupport], createFaqArticle);

  router.get('/article/stats', isAuthenticated, getFaqStats);

  router.get('/article', isAuthenticated, getAllFaqArticles);
  // Cập nhật bài viết FAQ
  router.put('/article/:id', [isAuthenticated, isSupport], updateFaqArticle);

  // Xóa mềm bài viết FAQ
  router.delete('/article/:id', [isAuthenticated, isSupport], softDeleteFaqArticle);

  // Xóa vĩnh viễn bài viết FAQ
  router.delete('/article/:id/permanent', [isAuthenticated, isSupport], hardDeleteFaqArticle);

  // Lấy chi tiết bài viết theo ID
  router.get('/article/:id', isAuthenticated, getFaqArticleById);

  // Tăng view bài viết (có throttling)
  router.post('/article/:id/view', isAuthenticated, incrementArticleView);

  // Lấy các bài viết FAQ theo category (dùng path param)
  router.get('/article/category/:categoryId', isAuthenticated, getFaqArticlesByCategory);

  // Lấy bài viết phổ biến nhất của mỗi category
  router.get('/article/popular/by-category', isAuthenticated, getMostPopularArticlesByCategory);
};
