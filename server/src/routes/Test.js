import {
  createTestSession,
  getAllTestQuestions,
  answerTestQuestion,
  finishTestSession,
  getTestResults,
} from '../controllers/TestController.js';
import { isAuthenticated } from '../middlewares/auth.js';

export default (router) => {
  // Prefix: /tests
  router.post('/tests', isAuthenticated, createTestSession); // Tạo test session mới
  router.get('/tests/:sid/questions', isAuthenticated, getAllTestQuestions); // Lấy tất cả câu hỏi
  router.put('/tests/:sid/answer', isAuthenticated, answerTestQuestion); // Trả lời câu hỏi
  router.put('/tests/:sid/finish', isAuthenticated, finishTestSession); // Kết thúc test session
  router.get('/tests/:sid/results', isAuthenticated, getTestResults); // Lấy kết quả test session
};
