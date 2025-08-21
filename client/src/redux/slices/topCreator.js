/* eslint-disable */
import {
  apiGetTopCreators,
  apiGetFlashCardSet,
  apiGetFolderCard,
  apiFillStar,
  apiToggleStar,
} from '@/apis/topcreator/topcreator';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchTopCreators = createAsyncThunk(
  'topCreators/fetchTopCreators',
  async ({ timeframe, param }, { rejectWithValue }) => {
    try {
      const response = await apiGetTopCreators(timeframe, param);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const fetchFlashCardSet = createAsyncThunk('topCreators/fetchFlashCardSet', async (id, { rejectWithValue }) => {
  try {
    const response = await apiGetFlashCardSet(id);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

export const fetchFolderCard = createAsyncThunk('topCreators/fetchFolderCard', async (id, { rejectWithValue }) => {
  try {
    const response = await apiGetFolderCard(id);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

export const fetchFillAllStar = createAsyncThunk('topCreators/fillstar', async (_, { rejectWithValue }) => {
  try {
    const response = await apiFillStar();
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || error.message);
  }
});

// Thêm toggle star action
export const toggleStarTerm = createAsyncThunk(
  'topCreators/toggleStar',
  async ({ termId, studySetId }, { rejectWithValue }) => {
    try {
      const response = await apiToggleStar(termId, studySetId);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

const topCreatorSlice = createSlice({
  name: 'topCreators',
  initialState: {
    creators: [],
    cardSet: [],
    folderCard: [],
    staruser: [],
    loadingStarUser: false,
    errorStarUser: null,
    loadingToggleStar: false,
    errorToggleStar: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCardSet: (state) => {
      state.cardSet = [];
    },
    clearFolderCard: (state) => {
      state.folderCard = [];
    },
    clearStarUser: (state) => {
      state.staruser = [];
      state.errorStarUser = null;
    },
    // Thêm reducer để update star status local
    updateTermStarStatus: (state, action) => {
      const { termId, isStarred } = action.payload;
      if (state.cardSet && state.cardSet.flashcards) {
        state.cardSet.flashcards = state.cardSet.flashcards.map((card) =>
          card._id === termId ? { ...card, isStarred } : card,
        );
      }
    },
  },
  extraReducers: (builder) => {
    // Top Creators cases
    builder.addCase(fetchTopCreators.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchTopCreators.fulfilled, (state, action) => {
      state.loading = false;
      state.creators = action.payload;
    });

    builder.addCase(fetchTopCreators.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Flash Card Set cases
    builder.addCase(fetchFlashCardSet.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchFlashCardSet.fulfilled, (state, action) => {
      state.loading = false;
      state.cardSet = action.payload;
    });

    builder.addCase(fetchFlashCardSet.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Folder Card cases
    builder.addCase(fetchFolderCard.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchFolderCard.fulfilled, (state, action) => {
      state.loading = false;
      state.folderCard = action.payload;
    });

    builder.addCase(fetchFolderCard.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Star User cases
    builder.addCase(fetchFillAllStar.pending, (state) => {
      state.loadingStarUser = true;
      state.errorStarUser = null;
    });

    builder.addCase(fetchFillAllStar.fulfilled, (state, action) => {
      state.loadingStarUser = false;
      state.staruser = action.payload;
    });

    builder.addCase(fetchFillAllStar.rejected, (state, action) => {
      state.loadingStarUser = false;
      state.errorStarUser = action.payload;
    });

    // Toggle Star cases
    builder.addCase(toggleStarTerm.pending, (state) => {
      state.loadingToggleStar = true;
      state.errorToggleStar = null;
    });

    builder.addCase(toggleStarTerm.fulfilled, (state, action) => {
      state.loadingToggleStar = false;
      const { termId, isStarred } = action.payload;

      if (isStarred) {
        // Thêm vào staruser array - kiểm tra cả termId và termId._id
        const exists = state.staruser.some((star) => star.termId === termId || star.termId?._id === termId);
        if (!exists) {
          state.staruser.push({
            termId,
            studySetId: action.meta.arg.studySetId,
            starredAt: new Date().toISOString(),
          });
        }
      } else {
        // Xóa khỏi staruser array - kiểm tra cả termId và termId._id
        state.staruser = state.staruser.filter((star) => star.termId !== termId && star.termId?._id !== termId);
      }
    });

    builder.addCase(toggleStarTerm.rejected, (state, action) => {
      state.loadingToggleStar = false;
      state.errorToggleStar = action.payload;
    });
  },
});

export const { clearError, clearCardSet, clearFolderCard, clearStarUser, updateTermStarStatus } = topCreatorSlice.actions;

export default topCreatorSlice.reducer;
