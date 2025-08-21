/* eslint-disable */
import AUTH from '@/apis/auth/auth';
import { resetChat } from '@/redux/slices/chatSlice';
import React, { createContext, useContext, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setUser, setTokens, setLoading, clearUserData, selectUser, selectIsLoading } from '@/redux/slices/userSlice';
import { store } from '@/redux/store/store';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const isLoading = useSelector(selectIsLoading);

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    const savedUser = localStorage.getItem('user');

    if (savedUser) {
      dispatch(setUser(JSON.parse(savedUser)));

      if (accessToken) {
        dispatch(setTokens({ accessToken, refreshToken: null }));
      }

      localStorage.removeItem('user');
    }

    dispatch(setLoading(false));
  }, [dispatch]);

  const login = async (email, password) => {
    dispatch(setLoading(true));

    try {
      const response = await AUTH.LOGIN(email, password);

      dispatch(setUser(response.result.account));
      dispatch(
        setTokens({
          accessToken: response.result.accessToken,
          refreshToken: response.result.refreshToken,
        }),
      );

      localStorage.setItem('accessToken', response.result.accessToken);

      dispatch(setLoading(false));
      return response;
    } catch (error) {
      dispatch(setLoading(false));
      throw error;
    }
  };

  const register = async (username, email, password, dob, confirmPassword) => {
    dispatch(setLoading(true));

    try {
      const response = await AUTH.REGISTER(username, email, password, dob, confirmPassword);
      dispatch(setLoading(false));
      return response;
    } catch (error) {
      dispatch(setLoading(false));
      throw error;
    }
  };

  const verifyOTP = async (email, otp) => {
    dispatch(setLoading(true));

    try {
      const response = await AUTH.VERIFY_OTP(email, otp);

      dispatch(setUser(response.result.account));
      dispatch(
        setTokens({
          accessToken: response.result.accessToken,
          refreshToken: response.result.refreshToken,
        }),
      );

      localStorage.setItem('accessToken', response.result.accessToken);

      dispatch(setLoading(false));
      return response;
    } catch (error) {
      dispatch(setLoading(false));
      throw error;
    }
  };

  const resendOTP = async (email) => {
    try {
      const response = await AUTH.RESEND_OTP(email);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      const refreshToken = store.getState().user.refreshToken;

      if (refreshToken) {
        await AUTH.LOGOUT(refreshToken).catch((error) => {
          console.error('Logout API error:', error);
        });
      }
    } catch (error) {
      console.error('Logout process error:', error);
    } finally {
      try {
        dispatch(clearUserData());
        dispatch(resetChat()); // Reset chat state khi logout

        const itemsToRemove = ['accessToken', 'user', 'persist:root', 'accessedPasswordSets'];

        itemsToRemove.forEach((item) => localStorage.removeItem(item));
      } catch (cleanupError) {
        console.error('Cleanup error during logout:', cleanupError);
      }
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await AUTH.CHANGE_PASSWORD(currentPassword, newPassword);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await AUTH.UPDATE_PROFILE(profileData);

      if (response && response.result && response.result.account) {
        dispatch(setUser(response.result.account));
      }

      return response;
    } catch (error) {
      throw error;
    }
  };

  const uploadAvatar = async (file) => {
    try {
      const response = await AUTH.UPLOAD_AVATAR(file);

      if (response && response.result && response.result.account) {
        dispatch(setUser(response.result.account));
      }

      return response;
    } catch (error) {
      throw error;
    }
  };

  const googleLogin = async (userInfo) => {
    dispatch(setLoading(true));

    try {
      const response = await AUTH.GOOGLE_LOGIN(userInfo);

      dispatch(setUser(response.result.account));
      dispatch(
        setTokens({
          accessToken: response.result.accessToken,
          refreshToken: response.result.refreshToken,
        }),
      );

      localStorage.setItem('accessToken', response.result.accessToken);

      dispatch(setLoading(false));
      return response;
    } catch (error) {
      dispatch(setLoading(false));
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        verifyOTP,
        resendOTP,
        changePassword,
        updateProfile,
        uploadAvatar,
        googleLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
