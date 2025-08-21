import {
  getUserFolders,
  createFolder,
  addSetToFolder,
  getFolderById,
  getTopFolders,
  searchFolders,
  removeSetFromFolder,
  deleteFolder,
  updateFolder,
} from '../controllers/FolderController.js';
import { isAuthenticated } from '../middlewares/auth.js';

export default (router) => {
  router.get('/folder', isAuthenticated, getUserFolders); // Updated to handle search and sort
  router.post('/folder', isAuthenticated, createFolder); // Tạo folder mới
  router.post('/folder/:folderId/add-set', isAuthenticated, addSetToFolder); // Thêm study set vào folder
  router.get('/folder/top', isAuthenticated, getTopFolders); // Fetch top 3 folders with the most study sets
  router.get('/folder/search', isAuthenticated, searchFolders); // Search folders by name
  router.get('/folder/:id', isAuthenticated, getFolderById); // Fetch folder details by ID
  router.delete('/folder/:folderId/remove-set/:studySetId', isAuthenticated, removeSetFromFolder); // Remove study set from folder
  router.delete('/folder/:folderId', isAuthenticated, deleteFolder); // Xóa folder
  router.put('/folder/update/:id', isAuthenticated, updateFolder); // Cập nhật folder
};
