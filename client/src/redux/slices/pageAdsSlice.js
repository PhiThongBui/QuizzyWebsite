import axiosInstance from '@/configs/config.axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Thunk gọi API lấy quảng cáo theo page
export const fetchPageAds = createAsyncThunk('pageAds/fetchPageAds', async (page, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get(`/ads/page?page=${page}`);

    return { page, ads: res.data?.result || {} };
  } catch (err) {
    return rejectWithValue({ page, error: err.message });
  }
});

const pageAdsSlice = createSlice({
  name: 'pageAds',
  initialState: {
    byPage: {}, // Lưu quảng cáo theo page
    loadingByPage: {}, // Lưu loading từng page
    errorByPage: {}, // Lưu error từng page
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPageAds.pending, (state, action) => {
        const page = action.meta.arg;
        state.loadingByPage[page] = true;
        state.errorByPage[page] = null;
      })
      .addCase(fetchPageAds.fulfilled, (state, action) => {
        const { page, ads } = action.payload;
        state.byPage[page] = ads;
        state.loadingByPage[page] = false;
        state.errorByPage[page] = null;
      })
      .addCase(fetchPageAds.rejected, (state, action) => {
        const { page, error } = action.payload || {};
        state.loadingByPage[page] = false;
        state.errorByPage[page] = error || 'Unknown error';
      });
  },
});

// Selectors
export const selectPageAds = (state, page) => state.pageAds.byPage[page] || {};
export const selectPageAdsLoading = (state, page) => state.pageAds.loadingByPage[page] || false;
export const selectPageAdsError = (state, page) => state.pageAds.errorByPage[page] || null;

export default pageAdsSlice.reducer;
