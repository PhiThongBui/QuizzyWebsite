import { startConversation, sendMessage } from '../controllers/GeminiChatController.js';
import { isAuthenticated } from '../middlewares/auth.js';

export default (router) => {
  // Prefix: /chat
  router.post('/chat/start', isAuthenticated, startConversation);
  router.post('/chat/:id/message', isAuthenticated, sendMessage);
};
