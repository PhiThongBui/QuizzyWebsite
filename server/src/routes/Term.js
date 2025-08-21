import { createTerm, getTermsBySetId, getTermById, updateTerm, deleteTerm } from '../controllers/TermController.js';
import { isAuthenticated } from '../middlewares/auth.js';

export default (router) => {
  router.post('/term', isAuthenticated, createTerm); // Tạo mới Term
  router.get('/term/set/:setId', isAuthenticated, getTermsBySetId); // Lấy tất cả Term theo StudySet ID
  router.get('/term/:id', isAuthenticated, getTermById); // Lấy Term theo ID
  router.put('/term/:id', isAuthenticated, updateTerm); // Cập nhật Term
  router.delete('/term/:id', isAuthenticated, deleteTerm); // Xóa Term
};
