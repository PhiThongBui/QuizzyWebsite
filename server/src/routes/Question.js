import {
  getQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  addResponse,
  setAnswer,
  assignQuestion,
  getStats,
  getTopIssues,
  // bulkUpdate
} from '../controllers/QuestionController.js';
import { isAuthenticated, isSupport, isLearner } from '../middlewares/auth.js';

export default (router) => {
  // Get all questions with filtering, sorting, pagination
  router.get('/questions', isAuthenticated, getQuestions);
  // router.get('/questions', getQuestions);

  // Get question statistics
  // router.get('/questions/stats', isAuthenticated, getStats);
  router.get('/questions/stats', getStats);

  router.get('/questions/top-issues', getTopIssues);

  // Get question by ID
  router.get('/questions/:id', isAuthenticated, getQuestionById);
  // router.get('/questions/:id', getQuestionById);

  // Create new question
  // router.post('/questions', isAuthenticated, createQuestion);
  router.post('/questions', [isAuthenticated, isLearner], createQuestion);

  // Update question
  // router.put('/questions/:id', [isAuthenticated, isSupporter], updateQuestion);
  router.put('/questions/:id', updateQuestion);

  // Add response to question
  // router.post('/questions/:id/responses', isAuthenticated, addResponse);
  router.post('/questions/:id/responses', isAuthenticated, addResponse);

  // Set answer for question (mark as resolved)
  router.post('/questions/:id/answer', [isAuthenticated, isSupport], setAnswer);
  // router.post('/questions/:id/answer', setAnswer);

  // Assign question to supporter
  router.put('/questions/:id/assign', [isAuthenticated, isSupport], assignQuestion);
  // router.put('/questions/:id/assign', assignQuestion);
};
