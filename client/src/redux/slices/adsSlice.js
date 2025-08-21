import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/configs/config.axios';

// Fetch popup ads from API
export const fetchPopupAds = createAsyncThunk('popupAds/fetchPopupAds', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/ads/popup');
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

const initialState = {
  ads: [],
  loading: false,
  error: null,
};

const popupAdsSlice = createSlice({
  name: 'popupAds',
  initialState,
  reducers: {
    clearPopupAdsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPopupAds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPopupAds.fulfilled, (state, action) => {
        state.loading = false;
        state.ads = action.payload;
      })
      .addCase(fetchPopupAds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Selectors
export const selectPopupAds = (state) => state.popupAds.ads || [];
export const selectPopupAdsLoading = (state) => state.popupAds.loading;
export const selectPopupAdsError = (state) => state.popupAds.error;

// Actions
export const { clearPopupAdsError } = popupAdsSlice.actions;

export default popupAdsSlice.reducer;
