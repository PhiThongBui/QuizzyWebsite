import { configureStore } from '@reduxjs/toolkit';
import studySetReducer from '@/redux/slices/studySetSlice';
import folderReducer from '@/redux/slices/folderSlice';
import userReducer from '@/redux/slices/userSlice';
import questionReducer from '@/redux/slices/questionSlice';
import categoryReducer from '@/redux/slices/categorySlice';
import popupAdsReducer from '@/redux/slices/adsSlice';
import pageAdsReducer from '@/redux/slices/pageAdsSlice';
import searchReducer from '@/redux/slices/searchSlice';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from 'redux';
import adminReducer from '../slices/adminSlice';
import dashboardReducer from '../slices/dashboardSlice';
import topCreatorsReducer from '../slices/topCreator';
import faqArticleReducer from '../slices/faqArticleSlice';
import testReducer from '../slices/testSlice';
import chatReducer from '../slices/chatSlice';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['user'],
};

const rootReducer = combineReducers({
  studySet: studySetReducer,
  folder: folderReducer,
  user: userReducer,
  admin: adminReducer,
  dashboard: dashboardReducer,
  question: questionReducer,
  category: categoryReducer,
  popupAds: popupAdsReducer,
  pageAds: pageAdsReducer,
  search: searchReducer,
  topcreator: topCreatorsReducer,
  faqArticle: faqArticleReducer,
  test: testReducer,
  chat: chatReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore redux-persist actions
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'persist/PAUSE',
          'persist/FLUSH',
          'persist/PURGE',
          'persist/REGISTER',
        ],
        ignoredPaths: ['register'],
      },
    }),
});

export const persistor = persistStore(store);
