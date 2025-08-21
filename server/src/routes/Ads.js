// import multer from 'multer';
import { isAuthenticated } from '../middlewares/auth.js';
import upload from '../middlewares/multer.js';
import {
  createAds,
  deleteAds,
  getAds,
  getAdsByPage,
  getPageForAds,
  getPopupAds,
  recentAds,
  totalAds,
  updateAds,
  updateAdStatus,
} from '../controllers/AdsController.js';

export default (router) => {
  router.get('/ads', isAuthenticated, getAds);
  router.post('/ads/create', isAuthenticated, upload.single('image'), createAds);
  router.put('/ads/update/:id', isAuthenticated, upload.single('image'), updateAds);
  router.delete('/ads/delete/:id', isAuthenticated, deleteAds);
  router.patch('/ads/update-status/:id', isAuthenticated, updateAdStatus);
  router.get('/ads/total', isAuthenticated, totalAds);
  router.get('/ads/page', getAdsByPage);
  router.get('/ads/popup', getPopupAds);
  router.get('/ads/pages', isAuthenticated, getPageForAds);
  router.get('/ads/recent', isAuthenticated, recentAds);
};
