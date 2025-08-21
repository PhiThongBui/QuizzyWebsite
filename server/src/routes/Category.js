import {
  createCategory,
  getAllCategories,
  getCategoryById,
  softDeleteCategory,
  updateCategory,
} from '../controllers/CategoryController.js';
import { isAuthenticated, isSupport } from '../middlewares/auth.js';

export default (router) => {
  router.post('/category', [isAuthenticated, isSupport], createCategory);

  // router.get('/category', isAuthenticated, getAllCategories);
  router.get('/category', getAllCategories);
  // router.get('/category/:id', isAuthenticated, getCategoryById);
  router.get('/category/:id', getCategoryById);
  router.put('/category/:id', [isAuthenticated, isSupport], updateCategory);
  router.delete('/category/:id', [isAuthenticated, isSupport], softDeleteCategory);
};
