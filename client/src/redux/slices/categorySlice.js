import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/configs/config.axios';

// Async thunk to fetch all categories
export const fetchAllCategories = createAsyncThunk('category/fetchAllCategories', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/category');
    return response.data.result; // This should be the categories array
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Async thunk to fetch category by ID
export const getCategoryById = createAsyncThunk('category/getCategoryById', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/category/${id}`);
    return response.data.result; // This should be the category object
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

const initialState = {
  categories: [],
  currentCategory: null, // Add current category for getCategoryById
  loading: false,
  categoryLoading: false, // Separate loading state for single category
  error: null,
  categoryError: null, // Separate error state for single category
};

const categorySlice = createSlice({
  name: 'category',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.categoryError = null;
    },
    clearCurrentCategory: (state) => {
      state.currentCategory = null;
      state.categoryError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchAllCategories cases
      .addCase(fetchAllCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.categories = action.payload;
      })
      .addCase(fetchAllCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // getCategoryById cases
      .addCase(getCategoryById.pending, (state) => {
        state.categoryLoading = true;
        state.categoryError = null;
      })
      .addCase(getCategoryById.fulfilled, (state, action) => {
        state.categoryLoading = false;
        state.categoryError = null;
        state.currentCategory = action.payload;
      })
      .addCase(getCategoryById.rejected, (state, action) => {
        state.categoryLoading = false;
        state.categoryError = action.payload;
      });
  },
});

// Selectors
export const selectCategories = (state) => state.category?.categories || [];
export const selectCategoriesLoading = (state) => state.category?.loading || false;
export const selectCategoriesError = (state) => state.category?.error;

// New selectors for getCategoryById
export const selectCurrentCategory = (state) => state.category?.currentCategory;
export const selectCategoryLoading = (state) => state.category?.categoryLoading || false;
export const selectCategoryError = (state) => state.category?.categoryError;

// Actions
export const { clearError, clearCurrentCategory } = categorySlice.actions;

export default categorySlice.reducer;
