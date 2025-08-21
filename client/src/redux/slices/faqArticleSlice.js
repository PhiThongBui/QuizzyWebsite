/* eslint-disable */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/configs/config.axios';

// Async thunk để lấy tất cả FAQ articles với pagination và filter
export const fetchAllFaqArticles = createAsyncThunk(
  'faqArticle/fetchAllFaqArticles',
  async (
    { page = 1, limit = 10, sortBy = 'views', sortOrder = 'desc', categoryId, search, subCategory, status } = {},
    { rejectWithValue },
  ) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sortBy,
        sortOrder,
      });

      if (categoryId) {
        params.append('categoryId', categoryId.toString());
      }

      if (subCategory) {
        params.append('subCategory', subCategory.toString());
      }

      if (search && search.trim()) {
        params.append('search', search.trim());
      }

      if (status) {
        params.append('status', status);
      }

      const response = await axiosInstance.get(`/article?${params.toString()}`);

      // Validate response structure
      if (!response.data?.result) {
        throw new Error('Invalid response structure');
      }

      return response.data.result;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch articles';
      return rejectWithValue(errorMessage);
    }
  },
);

// Async thunk để lấy FAQ article theo ID
export const fetchFaqArticleById = createAsyncThunk(
  'faqArticle/fetchFaqArticleById',
  async (articleId, { rejectWithValue }) => {
    try {
      if (!articleId) {
        throw new Error('Article ID is required');
      }

      const response = await axiosInstance.get(`/article/${articleId}`);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Async thunk để lấy FAQ theo category (sử dụng path parameter)
export const fetchFaqArticlesByCategory = createAsyncThunk(
  'faqArticle/fetchFaqArticlesByCategory',
  async ({ categoryId, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' }, { rejectWithValue }) => {
    try {
      if (!categoryId) {
        throw new Error('Category ID is required');
      }

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sortBy,
        sortOrder,
      });

      const response = await axiosInstance.get(`/article/category/${categoryId}?${params.toString()}`);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Async thunk để lấy bài viết phổ biến nhất của mỗi category
export const fetchMostPopularArticlesByCategory = createAsyncThunk(
  'faqArticle/fetchMostPopularArticlesByCategory',
  async ({ limit = 6 } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/article/popular/by-category?limit=${limit}`);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Async thunk để tăng view count
export const incrementArticleView = createAsyncThunk(
  'faqArticle/incrementArticleView',
  async (articleId, { rejectWithValue }) => {
    try {
      if (!articleId) {
        throw new Error('Article ID is required');
      }

      const response = await axiosInstance.post(`/article/${articleId}/view`);
      return {
        articleId,
        ...response.data.result,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Async thunk để lấy thống kê FAQ articles
export const fetchFaqArticleStats = createAsyncThunk('faqArticle/fetchFaqArticleStats', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/article/stats');
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

// *** NHỮNG ASYNC THUNKS THIẾU - TẠO MỚI, CẬP NHẬT, XÓA ***

// Async thunk để tạo FAQ article mới
export const createFaqArticle = createAsyncThunk(
  'faqArticle/createFaqArticle',
  async ({ title, content, categoryId, subcategory }, { rejectWithValue }) => {
    try {
      if (!title || !title.trim()) {
        throw new Error('Title is required');
      }

      const response = await axiosInstance.post('/article', {
        title: title.trim(),
        content,
        categoryId,
        subcategory,
      });

      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Async thunk để cập nhật FAQ article
export const updateFaqArticle = createAsyncThunk(
  'faqArticle/updateFaqArticle',
  async ({ id, title, content, categoryId, isDeleted }, { rejectWithValue }) => {
    try {
      if (!id) {
        throw new Error('Article ID is required');
      }

      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (content !== undefined) updateData.content = content;
      if (categoryId !== undefined) updateData.categoryId = categoryId;
      if (isDeleted !== undefined) updateData.isDeleted = isDeleted;

      const response = await axiosInstance.put(`/article/${id}`, updateData);
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Async thunk để xóa mềm FAQ article
export const deleteFaqArticle = createAsyncThunk('faqArticle/deleteFaqArticle', async (articleId, { rejectWithValue }) => {
  try {
    if (!articleId) {
      throw new Error('Article ID is required');
    }

    const response = await axiosInstance.delete(`/article/${articleId}`);
    return {
      articleId,
      ...response.data,
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

// Async thunk để xóa cứng FAQ article (hard delete)
export const hardDeleteFaqArticle = createAsyncThunk(
  'faqArticle/hardDeleteFaqArticle',
  async (articleId, { rejectWithValue }) => {
    try {
      if (!articleId) {
        throw new Error('Article ID is required');
      }

      const response = await axiosInstance.delete(`/article/${articleId}/permanent`);
      return {
        articleId,
        ...response.data,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

const initialState = {
  // Danh sách tất cả articles
  articles: [],
  pagination: {
    currentPage: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  filters: {
    sortBy: 'views',
    sortOrder: 'desc',
    categoryId: null,
    search: null,
  },
  stats: {
    totalArticles: 0,
    totalViews: 0,
    avgViews: 0,
    recentArticles: 0,
  },

  // Chi tiết một article
  currentArticle: null,

  // Bài viết theo category
  categoryArticles: [],
  categoryPagination: {
    currentPage: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },

  // Bài viết phổ biến nhất theo category
  popularArticles: [],

  // Loading states
  loading: false,
  articleLoading: false,
  categoryLoading: false,
  popularLoading: false,
  viewLoading: false,
  statsLoading: false,
  createLoading: false,
  updateLoading: false,
  deleteLoading: false,
  hardDeleteLoading: false,

  // Error states
  error: null,
  articleError: null,
  categoryError: null,
  popularError: null,
  viewError: null,
  statsError: null,
  createError: null,
  updateError: null,
  deleteError: null,
  hardDeleteError: null,

  // Success states (cho UI feedback)
  createSuccess: false,
  updateSuccess: false,
  deleteSuccess: false,
  hardDeleteSuccess: false,
};

const faqArticleSlice = createSlice({
  name: 'faqArticle',
  initialState,
  reducers: {
    // Clear errors
    clearError: (state) => {
      state.error = null;
    },
    clearArticleError: (state) => {
      state.articleError = null;
    },
    clearCategoryError: (state) => {
      state.categoryError = null;
    },
    clearPopularError: (state) => {
      state.popularError = null;
    },
    clearViewError: (state) => {
      state.viewError = null;
    },
    clearCreateError: (state) => {
      state.createError = null;
    },
    clearUpdateError: (state) => {
      state.updateError = null;
    },
    clearDeleteError: (state) => {
      state.deleteError = null;
    },
    clearHardDeleteError: (state) => {
      state.hardDeleteError = null;
    },
    clearStatsError: (state) => {
      state.statsError = null;
    },

    // Clear success states
    clearCreateSuccess: (state) => {
      state.createSuccess = false;
    },
    clearUpdateSuccess: (state) => {
      state.updateSuccess = false;
    },
    clearDeleteSuccess: (state) => {
      state.deleteSuccess = false;
    },
    clearHardDeleteSuccess: (state) => {
      state.hardDeleteSuccess = false;
    },

    // Clear data
    clearArticles: (state) => {
      state.articles = [];
      state.pagination = initialState.pagination;
      state.filters = initialState.filters;
    },
    clearCurrentArticle: (state) => {
      state.currentArticle = null;
    },
    clearCategoryArticles: (state) => {
      state.categoryArticles = [];
      state.categoryPagination = initialState.categoryPagination;
    },
    clearPopularArticles: (state) => {
      state.popularArticles = [];
    },
    clearStats: (state) => {
      state.stats = initialState.stats;
      state.statsError = null;
      state.statsLoading = false;
    },

    // Update filters
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    // Reset all
    resetFaqArticleState: (state) => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle fetchAllFaqArticles
      .addCase(fetchAllFaqArticles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllFaqArticles.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const { articles = [], pagination = {}, filters = {} } = action.payload;

        state.articles = articles;
        state.pagination = {
          currentPage: pagination.currentPage || 1,
          pageSize: pagination.pageSize || 10,
          total: pagination.total || 0,
          totalPages: pagination.totalPages || 0,
          hasNextPage: pagination.hasNextPage || false,
          hasPrevPage: pagination.hasPrevPage || false,
          startIndex: pagination.startIndex || 0,
          endIndex: pagination.endIndex || 0,
        };
        state.filters = {
          sortBy: filters.sortBy || 'views',
          sortOrder: filters.sortOrder || 'desc',
          categoryId: filters.categoryId || null,
          search: filters.search || null,
        };
      })
      .addCase(fetchAllFaqArticles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch articles';
      })

      // Handle fetchFaqArticleById
      .addCase(fetchFaqArticleById.pending, (state) => {
        state.articleLoading = true;
        state.articleError = null;
      })
      .addCase(fetchFaqArticleById.fulfilled, (state, action) => {
        state.articleLoading = false;
        state.articleError = null;
        state.currentArticle = action.payload;
      })
      .addCase(fetchFaqArticleById.rejected, (state, action) => {
        state.articleLoading = false;
        state.articleError = action.payload || 'Failed to fetch article';
      })

      // Handle fetchFaqArticlesByCategory
      .addCase(fetchFaqArticlesByCategory.pending, (state) => {
        state.categoryLoading = true;
        state.categoryError = null;
      })
      .addCase(fetchFaqArticlesByCategory.fulfilled, (state, action) => {
        state.categoryLoading = false;
        state.categoryError = null;

        const { articles = [], pagination = {} } = action.payload;

        state.categoryArticles = articles;
        state.categoryPagination = {
          currentPage: pagination.currentPage || 1,
          pageSize: pagination.pageSize || 10,
          total: pagination.total || 0,
          totalPages: pagination.totalPages || 0,
          hasNextPage: pagination.hasNextPage || false,
          hasPrevPage: pagination.hasPrevPage || false,
        };
      })
      .addCase(fetchFaqArticlesByCategory.rejected, (state, action) => {
        state.categoryLoading = false;
        state.categoryError = action.payload || 'Failed to fetch category articles';
      })

      // Handle fetchMostPopularArticlesByCategory
      .addCase(fetchMostPopularArticlesByCategory.pending, (state) => {
        state.popularLoading = true;
        state.popularError = null;
      })
      .addCase(fetchMostPopularArticlesByCategory.fulfilled, (state, action) => {
        state.popularLoading = false;
        state.popularError = null;
        state.popularArticles = action.payload || [];
      })
      .addCase(fetchMostPopularArticlesByCategory.rejected, (state, action) => {
        state.popularLoading = false;
        state.popularError = action.payload || 'Failed to fetch popular articles';
      })

      // Handle incrementArticleView
      .addCase(incrementArticleView.pending, (state) => {
        state.viewLoading = true;
        state.viewError = null;
      })
      .addCase(incrementArticleView.fulfilled, (state, action) => {
        state.viewLoading = false;
        state.viewError = null;

        const { articleId, currentViews } = action.payload;

        // Update current article views
        if (state.currentArticle && state.currentArticle._id === articleId) {
          state.currentArticle.views = currentViews;
        }

        // Update articles list views
        const articleIndex = state.articles.findIndex((a) => a._id === articleId);
        if (articleIndex !== -1) {
          state.articles[articleIndex].views = currentViews;
        }

        // Update category articles views
        const categoryArticleIndex = state.categoryArticles.findIndex((a) => a._id === articleId);
        if (categoryArticleIndex !== -1) {
          state.categoryArticles[categoryArticleIndex].views = currentViews;
        }
      })
      .addCase(incrementArticleView.rejected, (state, action) => {
        state.viewLoading = false;
        state.viewError = action.payload || 'Failed to increment view';
      })

      // Handle fetchFaqArticleStats
      .addCase(fetchFaqArticleStats.pending, (state) => {
        state.statsLoading = true;
        state.statsError = null;
      })
      .addCase(fetchFaqArticleStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.statsError = null;
        state.stats = action.payload || initialState.stats;
      })
      .addCase(fetchFaqArticleStats.rejected, (state, action) => {
        state.statsLoading = false;
        state.statsError = action.payload || 'Failed to fetch stats';
      })

      // Handle createFaqArticle
      .addCase(createFaqArticle.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
        state.createSuccess = false;
      })
      .addCase(createFaqArticle.fulfilled, (state, action) => {
        state.createLoading = false;
        state.createError = null;
        state.createSuccess = true;

        // Thêm article mới vào đầu danh sách
        state.articles.unshift(action.payload);

        // Cập nhật pagination
        state.pagination.total += 1;
        state.pagination.totalPages = Math.ceil(state.pagination.total / state.pagination.pageSize);

        // Nếu đang ở trang đầu và danh sách đã đầy, loại bỏ item cuối
        if (state.pagination.currentPage === 1 && state.articles.length > state.pagination.pageSize) {
          state.articles.pop();
        }
      })
      .addCase(createFaqArticle.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload || 'Failed to create article';
        state.createSuccess = false;
      })

      // Handle updateFaqArticle
      .addCase(updateFaqArticle.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
        state.updateSuccess = false;
      })
      .addCase(updateFaqArticle.fulfilled, (state, action) => {
        state.updateLoading = false;
        state.updateError = null;
        state.updateSuccess = true;

        const updatedArticle = action.payload;

        // Update current article if it's the same
        if (state.currentArticle && state.currentArticle._id === updatedArticle._id) {
          state.currentArticle = updatedArticle;
        }

        // Update in articles list
        const articleIndex = state.articles.findIndex((a) => a._id === updatedArticle._id);
        if (articleIndex !== -1) {
          state.articles[articleIndex] = updatedArticle;
        }

        // Update in category articles
        const categoryArticleIndex = state.categoryArticles.findIndex((a) => a._id === updatedArticle._id);
        if (categoryArticleIndex !== -1) {
          state.categoryArticles[categoryArticleIndex] = updatedArticle;
        }

        // Update in popular articles
        const popularArticleIndex = state.popularArticles.findIndex((a) => a._id === updatedArticle._id);
        if (popularArticleIndex !== -1) {
          state.popularArticles[popularArticleIndex] = updatedArticle;
        }
      })
      .addCase(updateFaqArticle.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload || 'Failed to update article';
        state.updateSuccess = false;
      })

      // Handle deleteFaqArticle (soft delete)
      .addCase(deleteFaqArticle.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
        state.deleteSuccess = false;
      })
      .addCase(deleteFaqArticle.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = null;
        state.deleteSuccess = true;

        const { articleId } = action.payload;

        // Clear current article if it's the deleted one
        if (state.currentArticle && state.currentArticle._id === articleId) {
          state.currentArticle = null;
        }

        // Remove from articles list
        state.articles = state.articles.filter((a) => a._id !== articleId);

        // Remove from category articles
        state.categoryArticles = state.categoryArticles.filter((a) => a._id !== articleId);

        // Remove from popular articles
        state.popularArticles = state.popularArticles.filter((a) => a._id !== articleId);

        // Update pagination
        state.pagination.total = Math.max(0, state.pagination.total - 1);
        state.pagination.totalPages = Math.ceil(state.pagination.total / state.pagination.pageSize);
      })
      .addCase(deleteFaqArticle.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload || 'Failed to delete article';
        state.deleteSuccess = false;
      })

      // Handle hardDeleteFaqArticle (permanent delete)
      .addCase(hardDeleteFaqArticle.pending, (state) => {
        state.hardDeleteLoading = true;
        state.hardDeleteError = null;
        state.hardDeleteSuccess = false;
      })
      .addCase(hardDeleteFaqArticle.fulfilled, (state, action) => {
        state.hardDeleteLoading = false;
        state.hardDeleteError = null;
        state.hardDeleteSuccess = true;

        const { articleId } = action.payload;

        // Clear current article if it's the hard deleted one
        if (state.currentArticle && state.currentArticle._id === articleId) {
          state.currentArticle = null;
        }

        // Remove from articles list
        state.articles = state.articles.filter((a) => a._id !== articleId);

        // Remove from category articles
        state.categoryArticles = state.categoryArticles.filter((a) => a._id !== articleId);

        // Remove from popular articles
        state.popularArticles = state.popularArticles.filter((a) => a._id !== articleId);

        // Update pagination
        state.pagination.total = Math.max(0, state.pagination.total - 1);
        state.pagination.totalPages = Math.ceil(state.pagination.total / state.pagination.pageSize);

        // Update category pagination if necessary
        state.categoryPagination.total = Math.max(0, state.categoryPagination.total - 1);
        state.categoryPagination.totalPages = Math.ceil(state.categoryPagination.total / state.categoryPagination.pageSize);
      })
      .addCase(hardDeleteFaqArticle.rejected, (state, action) => {
        state.hardDeleteLoading = false;
        state.hardDeleteError = action.payload || 'Failed to permanently delete article';
        state.hardDeleteSuccess = false;
      });
  },
});

// Enhanced Selectors
export const selectFaqArticles = (state) => state.faqArticle?.articles || [];
export const selectFaqArticlesPagination = (state) => state.faqArticle?.pagination || initialState.pagination;
export const selectFaqArticlesFilters = (state) => state.faqArticle?.filters || initialState.filters;
export const selectFaqArticlesLoading = (state) => state.faqArticle?.loading || false;
export const selectFaqArticlesError = (state) => state.faqArticle?.error || null;

export const selectCurrentFaqArticle = (state) => state.faqArticle?.currentArticle || null;
export const selectCurrentFaqArticleLoading = (state) => state.faqArticle?.articleLoading || false;
export const selectCurrentFaqArticleError = (state) => state.faqArticle?.articleError || null;

export const selectCategoryFaqArticles = (state) => state.faqArticle?.categoryArticles || [];
export const selectCategoryFaqArticlesPagination = (state) =>
  state.faqArticle?.categoryPagination || initialState.categoryPagination;
export const selectCategoryFaqArticlesLoading = (state) => state.faqArticle?.categoryLoading || false;
export const selectCategoryFaqArticlesError = (state) => state.faqArticle?.categoryError || null;

export const selectPopularFaqArticles = (state) => state.faqArticle?.popularArticles || [];
export const selectPopularFaqArticlesLoading = (state) => state.faqArticle?.popularLoading || false;
export const selectPopularFaqArticlesError = (state) => state.faqArticle?.popularError || null;

export const selectViewLoading = (state) => state.faqArticle?.viewLoading || false;
export const selectViewError = (state) => state.faqArticle?.viewError || null;

export const selectFaqStats = (state) => state.faqArticle?.stats || initialState.stats;
export const selectFaqStatsLoading = (state) => state.faqArticle?.statsLoading || false;
export const selectFaqStatsError = (state) => state.faqArticle?.statsError || null;

// Selectors cho các operations tạo, cập nhật, xóa
export const selectCreateFaqArticleLoading = (state) => state.faqArticle?.createLoading || false;
export const selectCreateFaqArticleError = (state) => state.faqArticle?.createError || null;
export const selectCreateFaqArticleSuccess = (state) => state.faqArticle?.createSuccess || false;

export const selectUpdateFaqArticleLoading = (state) => state.faqArticle?.updateLoading || false;
export const selectUpdateFaqArticleError = (state) => state.faqArticle?.updateError || null;
export const selectUpdateFaqArticleSuccess = (state) => state.faqArticle?.updateSuccess || false;

export const selectDeleteFaqArticleLoading = (state) => state.faqArticle?.deleteLoading || false;
export const selectDeleteFaqArticleError = (state) => state.faqArticle?.deleteError || null;
export const selectDeleteFaqArticleSuccess = (state) => state.faqArticle?.deleteSuccess || false;

// Selectors cho hard delete
export const selectHardDeleteFaqArticleLoading = (state) => state.faqArticle?.hardDeleteLoading || false;
export const selectHardDeleteFaqArticleError = (state) => state.faqArticle?.hardDeleteError || null;
export const selectHardDeleteFaqArticleSuccess = (state) => state.faqArticle?.hardDeleteSuccess || false;

// Actions
export const {
  clearError,
  clearArticleError,
  clearCategoryError,
  clearPopularError,
  clearViewError,
  clearCreateError,
  clearUpdateError,
  clearDeleteError,
  clearHardDeleteError,
  clearStatsError,
  clearCreateSuccess,
  clearUpdateSuccess,
  clearDeleteSuccess,
  clearHardDeleteSuccess,
  clearArticles,
  clearCurrentArticle,
  clearCategoryArticles,
  clearPopularArticles,
  updateFilters,
  clearStats,
  resetFaqArticleState,
} = faqArticleSlice.actions;

export default faqArticleSlice.reducer;
