import { Router } from 'express';
import studySet from './StudySet.js';
import term from './Term.js';
import account from './Account.js';
import folder from './Folder.js';
import admindashboard from './Admin.js';
import staticPage from './StaticPage.js';
import ads from './Ads.js';
import category from './Category.js';
import question from './Question.js';
import statistical from './Statistical.js';
import topcreator from './TopCreator.js';
import faqarticle from './FaqArticle.js';
import testRoutes from './Test.js';
import geminiChat from './GeminiChat.js';

const router = Router();

export default () => {
  studySet(router);
  term(router);
  account(router);
  folder(router);
  admindashboard(router);
  staticPage(router);
  ads(router);
  account(router);
  folder(router);
  category(router);
  question(router);
  statistical(router);
  topcreator(router);
  faqarticle(router);
  testRoutes(router);
  geminiChat(router);
  return router;
};
