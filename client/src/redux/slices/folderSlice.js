import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/configs/config.axios';

// Async thunk to fetch all folders of the user
export const fetchUserFolders = createAsyncThunk(
  'folder/fetchUserFolders',
  async ({ search, sort, order, page, limit }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/folder', {
        params: { search, sort, order, page, limit },
      });
      return response.data.result; // Response now includes folders, total, page, and limit
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Async thunk to add a new folder
export const addFolder = createAsyncThunk('folder/addFolder', async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/folder', data);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Async thunk to fetch folder details by ID
export const fetchFolderDetails = createAsyncThunk('folder/fetchFolderDetails', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/folder/${id}`);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Async thunk to add a study set to a folder
export const addStudySetToFolder = createAsyncThunk(
  'folder/addStudySetToFolder',
  async ({ folderId, setId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/folder/${folderId}/add-set`, { setId });
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Async thunk to remove a study set from a folder
export const removeStudySetFromFolder = createAsyncThunk(
  'folder/removeStudySetFromFolder',
  async ({ folderId, studySetId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(`/folder/${folderId}/remove-set/${studySetId}`);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// Async thunk to fetch the top 3 folders with the most study sets
export const getTopFolders = createAsyncThunk('folder/getTopFolders', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/folder/top');
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});
// Async thunk để xóa folder
export const deleteFolder = createAsyncThunk('folder/deleteFolder', async (folderId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.delete(`/folder/${folderId}`);
    return { folderId, ...response.data };
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});
const folderSlice = createSlice({
  name: 'folder',
  initialState: {
    folders: [],
    total: 0, // Total number of folders
    page: 1, // Current page
    limit: 6, // Items per page
    folderDetails: null, // Added for folder details
    loading: false,
    error: null,
    createLoading: false,
    createError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(deleteFolder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteFolder.fulfilled, (state, action) => {
        state.loading = false;
        const folderId = action.payload.folderId;
        state.folders = state.folders.filter((folder) => folder.id !== folderId);
        if (state.folderDetails?.id === folderId) {
          state.folderDetails = null;
        }
      })
      .addCase(deleteFolder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUserFolders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserFolders.fulfilled, (state, action) => {
        state.loading = false;
        state.folders = action.payload.folders;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
      })
      .addCase(fetchUserFolders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addFolder.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(addFolder.fulfilled, (state, action) => {
        state.createLoading = false;
        state.folders.unshift(action.payload);
      })
      .addCase(addFolder.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload;
      })
      .addCase(fetchFolderDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFolderDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.folderDetails = action.payload;
      })
      .addCase(fetchFolderDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addStudySetToFolder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addStudySetToFolder.fulfilled, (state, action) => {
        state.loading = false;
        const updatedFolder = action.payload;
        const index = state.folders.findIndex((folder) => folder.id === updatedFolder.id);
        if (index !== -1) {
          state.folders[index] = updatedFolder;
        }
      })
      .addCase(addStudySetToFolder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(removeStudySetFromFolder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeStudySetFromFolder.fulfilled, (state, action) => {
        state.loading = false;
        const { folderId, studySetId } = action.meta.arg;
        if (state.folderDetails?.id === folderId) {
          state.folderDetails.studySets = state.folderDetails.studySets.filter((set) => set.id !== studySetId);
        }
      })
      .addCase(removeStudySetFromFolder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getTopFolders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTopFolders.fulfilled, (state, action) => {
        state.loading = false;
        state.folders = action.payload;
      })
      .addCase(getTopFolders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export { fetchUserFolders as getUserFolders };

export default folderSlice.reducer;
