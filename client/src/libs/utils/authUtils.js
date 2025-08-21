// Helper functions to work with Redux authentication state
import { store } from '@/redux/store/store';
import {
  selectUser,
  selectIsAuthenticated,
  selectIsLoading,
  selectAccessToken,
  selectRefreshToken,
} from '@/redux/slices/userSlice';

export const getCurrentUser = () => {
  return selectUser(store.getState());
};

export const isAuthenticated = () => {
  return selectIsAuthenticated(store.getState());
};

export const isAuthLoading = () => {
  return selectIsLoading(store.getState());
};

export const getAccessToken = () => {
  return selectAccessToken(store.getState());
};

export const getRefreshToken = () => {
  return selectRefreshToken(store.getState());
};
