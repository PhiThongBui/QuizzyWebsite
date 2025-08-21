import { apiChangeStatusUsers, apiGetAllUser, apiRegisterAdmin } from '@/apis/admin/admin';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export const fetchAllUsers = createAsyncThunk('admin/getAllUsers', async (params = {}, { rejectWithValue }) => {
  try {
    const response = await apiGetAllUser(params);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

export const changeStatusUsers = createAsyncThunk(
  'admin/changeStatusUser',
  async ({ userId, typeactive }, { rejectWithValue }) => {
    try {
      const response = await apiChangeStatusUsers(userId, typeactive);
      return {
        userId,
        typeactive,
        ...response.data,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Thêm action tạo user mới
export const createUser = createAsyncThunk('admin/createUser', async (userData, { rejectWithValue }) => {
  try {
    const response = await apiRegisterAdmin(userData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    users: [],
    pagination: {},
    filters: {},
    isLoading: false,
    isUpdatingStatus: false,
    updatingUserId: null,
    isCreatingUser: false, // Thêm state cho việc tạo user
    error: null,
    successMessage: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    updateUserStatusOptimistic: (state, action) => {
      const { userId, typeactive } = action.payload;
      const userIndex = state.users.findIndex((user) => user._id === userId);
      if (userIndex !== -1) {
        const active = typeof typeactive === 'boolean' ? typeactive : typeactive === 'active';
        state.users[userIndex].active = active;
        state.users[userIndex].status = active ? 'active' : 'inactive';
      }
    },
    revertUserStatusUpdate: (state, action) => {
      const { userId, previousStatus } = action.payload;
      const userIndex = state.users.findIndex((user) => user._id === userId);
      if (userIndex !== -1) {
        state.users[userIndex].active = previousStatus;
        state.users[userIndex].status = previousStatus ? 'active' : 'inactive';
      }
    },
  },
  extraReducers: (builder) => {
    // fetchAllUsers
    builder.addCase(fetchAllUsers.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });

    builder.addCase(fetchAllUsers.fulfilled, (state, action) => {
      state.isLoading = false;
      if (action.payload.users) {
        state.users = action.payload.users;
        state.pagination = action.payload.pagination;
        state.filters = action.payload.filters;
      } else {
        state.users = action.payload;
      }
    });

    builder.addCase(fetchAllUsers.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // changeStatusUsers
    builder.addCase(changeStatusUsers.pending, (state, action) => {
      state.isUpdatingStatus = true;
      state.updatingUserId = action.meta.arg.userId;
      state.error = null;
    });

    builder.addCase(changeStatusUsers.fulfilled, (state, action) => {
      state.isUpdatingStatus = false;
      state.updatingUserId = null;
      state.successMessage = action.payload.message;

      // Cập nhật user với data từ server
      if (action.payload.result?.user) {
        const updatedUser = action.payload.result.user;
        const userIndex = state.users.findIndex((user) => user._id === updatedUser._id);
        if (userIndex !== -1) {
          state.users[userIndex] = {
            ...state.users[userIndex],
            ...updatedUser,
            status: updatedUser.active ? 'active' : 'inactive',
          };
        }
      }
    });

    builder.addCase(changeStatusUsers.rejected, (state, action) => {
      state.isUpdatingStatus = false;
      state.updatingUserId = null;
      state.error = action.payload;
    });

    // createUser - Thêm cases cho việc tạo user
    // createUser - Thêm cases cho việc tạo user
    builder.addCase(createUser.pending, (state) => {
      state.isCreatingUser = true;
      state.error = null;
      // Clear previous success message để tránh duplicate
      state.successMessage = null;
    });

    builder.addCase(createUser.fulfilled, (state, action) => {
      state.isCreatingUser = false;

      // Kiểm tra cấu trúc response và set message phù hợp
      const message = action.payload?.message || action.payload?.result?.message || 'User created successfully';

      state.successMessage = message;

      // Thêm user mới vào danh sách
      if (action.payload.result || action.payload.user) {
        const userData = action.payload.result || action.payload.user;
        const newUser = {
          ...userData,
          status: userData.active ? 'active' : 'inactive',
        };

        // Chỉ thêm nếu user chưa tồn tại trong danh sách
        const existingUserIndex = state.users.findIndex((user) => user._id === newUser._id);
        if (existingUserIndex === -1) {
          state.users.unshift(newUser);

          // Cập nhật pagination nếu có
          if (state.pagination.totalUsers !== undefined) {
            state.pagination.totalUsers += 1;
          }
        }
      }
    });

    builder.addCase(createUser.rejected, (state, action) => {
      state.isCreatingUser = false;
      state.error = action.payload;
      state.successMessage = null; // Clear success message khi có lỗi
    });
  },
});

export const { clearError, clearSuccessMessage, updateUserStatusOptimistic, revertUserStatusUpdate } = adminSlice.actions;

export default adminSlice.reducer;
