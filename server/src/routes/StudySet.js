import {
  createStudySet,
  getAllStudySets,
  getStudySetById,
  updateStudySet,
  deleteStudySet,
  getStudySetDetail,
  getRecentStudySets,
  getCreatedStudySets,
  duplicateStudySet,
  starStudySet,
  unstarStudySet,
  exportStudySet,
  getAccessInfo,
  verifyPassword,
  getStars,
  getStudySetForEdit,
  searchAll,
} from '../controllers/StudySetController.js';
import { isAuthenticated } from '../middlewares/auth.js';
import { addToRecentStudySets } from '../controllers/RecentController.js';
import { startSession, updateSessionProgress, getSessionStatus, completeSession } from '../controllers/SessionController.js';

export default (router) => {
  // Prefix: /study-set
  router.get('/study-set/recent', isAuthenticated, getRecentStudySets); // Lấy 10 bộ study set mới nhất (yêu cầu đăng nhập)
  router.get('/study-set/created', isAuthenticated, getCreatedStudySets); // Lấy các bộ do user tạo (lấy từ req.account)
  router.get('/study-set/stars', isAuthenticated, getStars); // Get starred study sets for the current user
  router.post('/study-set', isAuthenticated, createStudySet); // Tạo mới StudySet (yêu cầu đăng nhập)
  router.get('/study-set', isAuthenticated, getAllStudySets); // Lấy tất cả StudySet (yêu cầu đăng nhập)
  router.get('/study-set/:id', isAuthenticated, getStudySetById); // Lấy StudySet theo id (yêu cầu đăng nhập)
  router.get('/study-set/:id/detail', getStudySetDetail); // Lấy StudySet detail đúng format FE
  router.put('/study-set/:id', isAuthenticated, updateStudySet); // Cập nhật StudySet (yêu cầu đăng nhập)
  router.delete('/study-set/:id', isAuthenticated, deleteStudySet); // Xóa StudySet (yêu cầu đăng nhập)
  router.post('/study-set/:id/recent', isAuthenticated, addToRecentStudySets); // Lưu vào recent khi user truy cập study set
  router.post('/study-set/:id/duplicate', isAuthenticated, duplicateStudySet); // API duplicate study set
  router.post('/study-set/:id/star', isAuthenticated, starStudySet); // Star study set
  router.post('/study-set/:id/unstar', isAuthenticated, unstarStudySet); // Unstar study set
  router.get('/study-set/:id/export', isAuthenticated, exportStudySet); // Export study set (yêu cầu đăng nhập)

  router.post('/start', isAuthenticated, startSession); // Bắt đầu phiên học với study set (yêu cầu đăng nhập)
  router.put('/session/progress', isAuthenticated, updateSessionProgress); // Cập nhật tiến độ session (yêu cầu đăng nhập)
  router.get('/session/:sessionId', isAuthenticated, getSessionStatus); // Lấy trạng thái session (yêu cầu đăng nhập)
  router.post('/session/:sessionId/complete', isAuthenticated, completeSession); // Hoàn thành session (yêu cầu đăng nhập)

  // New APIs for access control
  router.get('/study-set/:id/access-info', isAuthenticated, getAccessInfo); // API 1: Get access info
  router.post('/study-set/:id/verify-password', isAuthenticated, verifyPassword); // API 2: Verify password

  // Fetch StudySet details for editing
  router.get('/study-set/:id/edit', isAuthenticated, getStudySetForEdit);

  // Search
  router.get('/search', searchAll);
};
