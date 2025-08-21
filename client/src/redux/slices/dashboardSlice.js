import {
  apiGetNewUsersStatistics,
  apiGetUsersOverview,
  apiGetNewFoldersAndSetsStatistics,
  apiGetUserPercentage,
} from '@/apis/admin/admin';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

// Async thunks
export const fetchNewUsersStatistics = createAsyncThunk(
  'dashboard/getNewUsersStatistics',
  async (params, { rejectWithValue }) => {
    try {
      const response = await apiGetNewUsersStatistics(params);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const fetchUsersOverview = createAsyncThunk('dashboard/getUsersOverview', async (_, { rejectWithValue }) => {
  try {
    const response = await apiGetUsersOverview();
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});
export const fetchNewFoldersAndSetsStatistics = createAsyncThunk(
  'dashboard/getNewFoldersAndSetsStatistics',
  async (params, { rejectWithValue }) => {
    try {
      const response = await apiGetNewFoldersAndSetsStatistics(params);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);
export const fetchUserPercentage = createAsyncThunk('dashboard/getUsersPercentage', async (_, { rejectWithValue }) => {
  try {
    const response = await apiGetUserPercentage();
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    newUsersStatistics: {
      data: [],
      summary: {},
    },
    userPercentages: null, // Thêm dòng này

    usersOverview: {
      totalUsers: 0,
      todayUsers: 0,
      thisMonthUsers: 0,
      dailyChange: '0%',
      monthlyChange: '0%',
    },
    // Thêm state mới cho Folders and Sets
    newFoldersAndSetsStatistics: {
      data: [],
      summary: {},
    },
    isLoading: false,
    isOverviewLoading: false,
    isFoldersAndSetsLoading: false, // Thêm loading state riêng
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetStatistics: (state) => {
      state.newUsersStatistics = {
        data: [],
        summary: {},
      };
    },
    // Thêm reducer mới
    resetFoldersAndSetsStatistics: (state) => {
      state.newFoldersAndSetsStatistics = {
        data: [],
        summary: {},
      };
    },
  },
  extraReducers: (builder) => {
    // New Users Statistics
    builder.addCase(fetchNewUsersStatistics.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });

    builder.addCase(fetchNewUsersStatistics.fulfilled, (state, action) => {
      state.isLoading = false;
      state.newUsersStatistics = action.payload;
    });

    builder.addCase(fetchNewUsersStatistics.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Users Overview
    builder.addCase(fetchUsersOverview.pending, (state) => {
      state.isOverviewLoading = true;
      state.error = null;
    });

    builder.addCase(fetchUsersOverview.fulfilled, (state, action) => {
      state.isOverviewLoading = false;
      state.usersOverview = action.payload;
    });

    builder.addCase(fetchUsersOverview.rejected, (state, action) => {
      state.isOverviewLoading = false;
      state.error = action.payload;
    });

    // Thêm cases mới cho New Folders and Sets Statistics
    builder.addCase(fetchNewFoldersAndSetsStatistics.pending, (state) => {
      state.isFoldersAndSetsLoading = true;
      state.error = null;
    });

    builder.addCase(fetchNewFoldersAndSetsStatistics.fulfilled, (state, action) => {
      state.isFoldersAndSetsLoading = false;
      state.newFoldersAndSetsStatistics = action.payload;
    });

    builder.addCase(fetchNewFoldersAndSetsStatistics.rejected, (state, action) => {
      state.isFoldersAndSetsLoading = false;
      state.error = action.payload;
    });

    // fetchUserPercentage
    builder.addCase(fetchUserPercentage.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchUserPercentage.fulfilled, (state, action) => {
      state.isLoading = false;
      state.userPercentages = action.payload;
    });
    builder.addCase(fetchUserPercentage.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });
  },
});

export const { clearError, resetStatistics, resetFoldersAndSetsStatistics } = dashboardSlice.actions;
export default dashboardSlice.reducer;
