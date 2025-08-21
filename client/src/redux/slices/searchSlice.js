import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API_BE from '@/constant/API_BE';
import axiosInstance from '@/configs/config.axios';

export const fetchSearchResults = createAsyncThunk(
  'search/fetchSearchResults',
  async ({ query, page = 1, limit = 9, tab = 'all' }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`${API_BE.SEARCH}`, {
        params: {
          q: query,
          page,
          limit,
        },
      });
      return {
        results: response.data.result,
        query,
        page,
        limit,
        tab,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Error fetching search results');
    }
  },
);

const initialState = {
  loading: false,
  query: '',
  results: {
    studySets: {
      data: [],
      pagination: {
        page: 1,
        limit: 9,
        total: 0,
        totalPages: 0,
      },
    },
    users: {
      data: [],
      pagination: {
        page: 1,
        limit: 9,
        total: 0,
        totalPages: 0,
      },
    },
    popularArticles: {
      data: [],
      pagination: {
        page: 1,
        limit: 9,
        total: 0,
        totalPages: 0,
      },
    },
  },
  error: null,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.query = action.payload;
    },
    clearSearchResults: (state) => {
      state.results = initialState.results;
      state.query = '';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSearchResults.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSearchResults.fulfilled, (state, action) => {
        state.loading = false;
        state.query = action.payload.query;

        if (action.payload.tab === 'all' || action.payload.tab === 'studySets') {
          state.results.studySets = action.payload.results.studySets;
        }
        if (action.payload.tab === 'all' || action.payload.tab === 'creators') {
          state.results.users = action.payload.results.users;
        }
        if (action.payload.tab === 'all' || action.payload.tab === 'articles') {
          state.results.popularArticles = action.payload.results.popularArticles;
        }
      })
      .addCase(fetchSearchResults.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch search results';
      });
  },
});

export const { setSearchQuery, clearSearchResults } = searchSlice.actions;
export default searchSlice.reducer;
