/* eslint-disable */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/configs/config.axios';
import API_BE from '@/constant/API_BE';

// Thunk to fetch study set detail
export const fetchStudySetDetail = createAsyncThunk('studySet/fetchStudySetDetail', async (id, { rejectWithValue }) => {
  const MAX_RETRIES = 3;
  let attempt = 0;
  while (attempt < MAX_RETRIES) {
    try {
      const response = await axiosInstance.get(`study-set/${id}/detail`);
      return response.data.result;
    } catch (error) {
      attempt++;
      if (attempt >= MAX_RETRIES) {
        return rejectWithValue(error.response?.data || error.message);
      }
    }
  }
});

// Thunk to fetch study set details for editing
export const fetchStudySetForEdit = createAsyncThunk('studySet/fetchStudySetForEdit', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`study-set/${id}/edit`);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Thunk to fetch recent study sets
export const fetchRecentStudySets = createAsyncThunk(
  'studySet/fetchRecentStudySets',
  async ({ search, page = 1, limit = 9 }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`study-set/recent`, {
        params: { search, page, limit },
      });
      return response.data.result; // Expecting { data, total, page, limit }
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Thunk to fetch created study sets
export const fetchUserCreatedStudySets = createAsyncThunk(
  'studySet/fetchUserCreatedStudySets',
  async ({ search, page = 1, limit = 9 }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`study-set/created`, {
        params: { search, page, limit },
      });
      return response.data.result; // Expecting { data, total, page, limit }
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Thunk to fetch starred study sets
export const fetchStarredStudySets = createAsyncThunk(
  'studySet/fetchStarredStudySets',
  async ({ search, page = 1, limit = 9 }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(API_BE.GET_STARRED_SETS, {
        params: { search, page, limit },
      });
      return response.data.result; // Expecting { data, total, page, limit }
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Thunk để lưu study set vào recent
export const addToRecentStudySets = createAsyncThunk('studySet/addToRecentStudySets', async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.post(`study-set/${id}/recent`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Star study set
export const starStudySet = createAsyncThunk('studySet/starStudySet', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(`study-set/${id}/star`);
    // Trả về toàn bộ thông tin study set đã được star
    return {
      id: response.data.result.id || response.data.result._id,
      ...response.data.result,
    };
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Unstar study set
export const unstarStudySet = createAsyncThunk('studySet/unstarStudySet', async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.post(`study-set/${id}/unstar`);
    // Chỉ cần trả về id để xóa khỏi danh sách starred
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Export study set
export const exportStudySet = createAsyncThunk('studySet/exportStudySet', async ({ id, type }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`study-set/${id}/export?type=${type}`, { responseType: 'blob' });
    return { blob: response.data, type };
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Duplicate study set
export const duplicateStudySet = createAsyncThunk(
  'studySet/duplicateStudySet',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`study-set/${id}/duplicate`, data);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Add study set to folder
export const addStudySetToFolder = createAsyncThunk(
  'studySet/addStudySetToFolder',
  async ({ folderId, setId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/folder/${folderId}/add-set`, { setId });
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Thunk to create a new StudySet
export const createStudySet = createAsyncThunk('studySet/createStudySet', async (studySetData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('study-set', studySetData);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Thunk to update an existing StudySet
export const updateStudySet = createAsyncThunk(
  'studySet/updateStudySet',
  async ({ id, studySetData }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`study-set/${id}`, studySetData);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Thunk to fetch access info
export const fetchAccessInfo = createAsyncThunk('studySet/fetchAccessInfo', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`study-set/${id}/access-info`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Thunk to verify password
export const verifyPassword = createAsyncThunk('studySet/verifyPassword', async ({ id, password }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(`study-set/${id}/verify-password`, { password });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// New thunk to delete a study set
export const deleteStudySet = createAsyncThunk('studySet/deleteStudySet', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.delete(`study-set/${id}`);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

const studySetSlice = createSlice({
  name: 'studySet',
  initialState: {
    data: null,
    loading: false,
    error: null,
    recent: [], // Ensure recent is initialized as an empty array
    created: [],
    starred: [],
    loadingRecent: false,
    loadingCreated: false,
    loadingStarred: false,
    errorRecent: null,
    errorCreated: null,
    errorStarred: null,
    totalRecent: 0, // Total items for recent sets
    totalCreated: 0, // Total items for created sets
    totalStarred: 0,
    pageRecent: 1, // Current page for recent sets
    pageCreated: 1, // Current page for created sets
    pageStarred: 1,
    limitRecent: 9, // Items per page for recent sets
    limitCreated: 9, // Items per page for created sets
    limitStarred: 9,
    accessStates: {}, // Track access state for each study set
    needPassword: false,
    isOwner: false,
  },
  reducers: {
    setStudySetAccess: (state, action) => {
      const { id, hasAccess } = action.payload;
      state.accessStates[id] = hasAccess;
    },
    resetStudySetAccess: (state, action) => {
      if (action.payload) {
        delete state.accessStates[action.payload];
      } else {
        state.accessStates = {};
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudySetDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudySetDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchStudySetDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchStudySetForEdit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudySetForEdit.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchStudySetForEdit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRecentStudySets.pending, (state) => {
        state.loadingRecent = true;
        state.errorRecent = null;
      })
      .addCase(fetchRecentStudySets.fulfilled, (state, action) => {
        state.loadingRecent = false;
        state.recent = action.payload.data; // Access the `data` field from the response
        state.totalRecent = action.payload.total; // Access the `total` field
        state.pageRecent = action.payload.page; // Access the `page` field
        state.limitRecent = action.payload.limit; // Access the `limit` field
      })
      .addCase(fetchRecentStudySets.rejected, (state, action) => {
        state.loadingRecent = false;
        state.errorRecent = action.payload;
      })
      .addCase(fetchUserCreatedStudySets.pending, (state) => {
        state.loadingCreated = true;
        state.errorCreated = null;
      })
      .addCase(fetchUserCreatedStudySets.fulfilled, (state, action) => {
        state.loadingCreated = false;
        state.created = action.payload.data;
        state.totalCreated = action.payload.total;
        state.pageCreated = action.payload.page;
        state.limitCreated = action.payload.limit;
      })
      .addCase(fetchUserCreatedStudySets.rejected, (state, action) => {
        state.loadingCreated = false;
        state.errorCreated = action.payload;
      })
      .addCase(fetchStarredStudySets.pending, (state) => {
        state.loadingStarred = true;
        state.errorStarred = null;
      })
      .addCase(fetchStarredStudySets.fulfilled, (state, action) => {
        state.loadingStarred = false;
        state.starred = action.payload.data; // Access the `data` field from the response
        state.totalStarred = action.payload.total; // Access the `total` field
        state.pageStarred = action.payload.page; // Access the `page` field
        state.limitStarred = action.payload.limit; // Access the `limit` field
      })
      .addCase(fetchStarredStudySets.rejected, (state, action) => {
        state.loadingStarred = false;
        state.errorStarred = action.payload;
      })
      .addCase(addToRecentStudySets.pending, (state) => {
        state.loadingRecent = true;
        state.errorRecent = null;
      })
      .addCase(addToRecentStudySets.fulfilled, (state, action) => {
        state.loadingCreated = false;
        state.created = action.payload;
      })
      .addCase(addToRecentStudySets.rejected, (state, action) => {
        state.loadingRecent = false;
        state.errorRecent = action.payload;
      })
      .addCase(starStudySet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(starStudySet.fulfilled, (state, action) => {
        state.loading = false;
        if (!state.starred.some((set) => set.id === action.payload.id)) {
          state.starred = [action.payload, ...state.starred];
          state.totalStarred += 1;
        }
        if (state.created) {
          state.created = state.created.map((set) => (set.id === action.payload.id ? { ...set, isStarred: true } : set));
        }
        if (state.recent) {
          state.recent = state.recent.map((set) => (set.id === action.payload.id ? { ...set, isStarred: true } : set));
        }
      })
      .addCase(starStudySet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(unstarStudySet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(unstarStudySet.fulfilled, (state, action) => {
        state.loading = false;
        state.starred = state.starred.filter((set) => set.id !== action.payload);
        if (state.totalStarred > 0) {
          state.totalStarred -= 1;
        }
        if (state.created) {
          state.created = state.created.map((set) => (set.id === action.payload ? { ...set, isStarred: false } : set));
        }
        if (state.recent) {
          state.recent = state.recent.map((set) => (set.id === action.payload ? { ...set, isStarred: false } : set));
        }
      })
      .addCase(unstarStudySet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(exportStudySet.pending, (state) => {
        state.loadingRecent = true;
        state.errorRecent = null;
      })
      .addCase(exportStudySet.fulfilled, (state, action) => {
        state.loadingCreated = false;
        state.created = action.payload;
      })
      .addCase(exportStudySet.rejected, (state, action) => {
        state.loadingRecent = false;
        state.errorRecent = action.payload;
      })
      .addCase(duplicateStudySet.pending, (state) => {
        state.loadingRecent = true;
        state.errorRecent = null;
      })
      .addCase(duplicateStudySet.fulfilled, (state, action) => {
        state.loadingCreated = false;
        state.created = action.payload;
      })
      .addCase(duplicateStudySet.rejected, (state, action) => {
        state.loadingRecent = false;
        state.errorRecent = action.payload;
      })
      .addCase(addStudySetToFolder.pending, (state) => {
        state.loadingRecent = true;
        state.errorRecent = null;
      })
      .addCase(addStudySetToFolder.fulfilled, (state, action) => {
        state.loadingCreated = false;
        state.created = action.payload;
      })
      .addCase(addStudySetToFolder.rejected, (state, action) => {
        state.loadingRecent = false;
        state.errorRecent = action.payload;
      })
      .addCase(createStudySet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStudySet.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(createStudySet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateStudySet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStudySet.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(updateStudySet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAccessInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccessInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.needPassword = action.payload.needPassword;
        state.isOwner = action.payload.isOwner;
      })
      .addCase(fetchAccessInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(verifyPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyPassword.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(verifyPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteStudySet.pending, (state) => {
        state.loadingRecent = true;
        state.errorRecent = null;
      })
      .addCase(deleteStudySet.fulfilled, (state, action) => {
        state.loadingCreated = false;
        state.created = action.payload;
      })
      .addCase(deleteStudySet.rejected, (state, action) => {
        state.loadingRecent = false;
        state.errorRecent = action.payload;
      });
  },
});

export const { setStudySetAccess, resetStudySetAccess } = studySetSlice.actions;

export default studySetSlice.reducer;
