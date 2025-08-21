import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/configs/config.axios';

// Async thunk để fetch và filter questions
export const fetchAllQuestions = createAsyncThunk(
  'questions/fetchAllQuestions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const {
        page = 1,
        limit = 10,
        status,
        priority,
        search,
        category,
        assignedTo,
        userId,
        sortBy = 'lastUpdated',
        sortOrder = 'desc',
      } = params;

      const response = await axiosInstance.get('/questions', {
        params: {
          page,
          limit,
          status,
          priority,
          search,
          category,
          assignedTo,
          userId,
          sortBy,
          sortOrder,
        },
      });

      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const fetchQuestionById = createAsyncThunk('questions/fetchQuestionById', async (questionId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/questions/${questionId}`);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Failed to fetch question' });
  }
});

// Fixed: Async thunk để fetch top issues
export const fetchTopIssues = createAsyncThunk('questions/fetchTopIssues', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/questions/top-issues`);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Failed to fetch top issues' });
  }
});

export const assignQuestion = createAsyncThunk('questions/assignQuestion', async (questionId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/questions/${questionId}/assign`);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Failed to assign question' });
  }
});

// Updated async thunk để submit answer/response
export const submitAnswer = createAsyncThunk(
  'questions/submitAnswer',
  async ({ questionId, content }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/questions/${questionId}/answer`, {
        content,
      });
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Failed to submit answer' });
    }
  },
);

// New async thunk để add response (for users responding to admin answers)
export const addResponse = createAsyncThunk(
  'questions/addResponse',
  async ({ questionId, content, isInternal = false, parentResponseId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/questions/${questionId}/responses`, {
        content,
        isInternal,
        parentResponseId,
      });
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Failed to add response' });
    }
  },
);

// New async thunk để create question
export const createQuestion = createAsyncThunk('questions/createQuestion', async (questionData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/questions', questionData);
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Failed to create question' });
  }
});

// NEW: Async thunk để mark question as resolved
export const markAsResolved = createAsyncThunk('questions/markAsResolved', async (questionId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/questions/${questionId}`, {
      status: 'resolved',
    });
    return response.data.result;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Failed to mark question as resolved' });
  }
});

// NEW: Async thunk để update question status
export const updateQuestionStatus = createAsyncThunk(
  'questions/updateQuestionStatus',
  async ({ questionId, status }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/questions/${questionId}`, {
        status,
      });
      return response.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Failed to update question status' });
    }
  },
);

const initialState = {
  questions: [],
  currentQuestion: null,
  topIssues: [], // NEW: Top issues data
  loading: false,
  error: null,
  submittingAnswer: false, // Loading state for answer submission
  submitAnswerError: null, // Error state for answer submission
  addingResponse: false, // New loading state for adding response
  addResponseError: null, // New error state for adding response
  creatingQuestion: false, // Loading state for question creation
  createQuestionError: null, // Error state for question creation
  markingResolved: false, // NEW: Loading state for marking as resolved
  markResolvedError: null, // NEW: Error state for marking as resolved
  updatingStatus: false, // NEW: Loading state for updating status
  updateStatusError: null, // NEW: Error state for updating status
  fetchingTopIssues: false, // NEW: Loading state for fetching top issues
  topIssuesError: null, // NEW: Error state for fetching top issues
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalQuestions: 0,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false,
  },
  stats: {
    totalTickets: 0,
    openTickets: 0,
    resolvedTickets: 0,
    avgResponseTime: 0,
  },
  filters: {
    status: 'all',
    priority: '',
    category: '',
    search: '',
    assignedTo: '',
    userId: '',
    sortBy: 'lastUpdated',
    sortOrder: 'desc',
  },
};

const questionSlice = createSlice({
  name: 'questions',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSubmitAnswerError: (state) => {
      state.submitAnswerError = null;
    },
    clearAddResponseError: (state) => {
      state.addResponseError = null;
    },
    clearCreateQuestionError: (state) => {
      state.createQuestionError = null;
    },
    clearMarkResolvedError: (state) => {
      state.markResolvedError = null;
    },
    clearUpdateStatusError: (state) => {
      state.updateStatusError = null;
    },
    clearTopIssuesError: (state) => {
      // NEW: Clear top issues error
      state.topIssuesError = null;
    },
    clearCurrentQuestion: (state) => {
      state.currentQuestion = null;
    },
    clearTopIssues: (state) => {
      // NEW: Clear top issues data
      state.topIssues = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all questions
      .addCase(fetchAllQuestions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const payload = action.payload;

        if (payload?.questions) {
          state.questions = payload.questions;
          state.pagination = payload.pagination || state.pagination;
          state.stats = payload.stats || state.stats;
        } else if (Array.isArray(payload)) {
          state.questions = payload;
        } else {
          state.questions = [];
        }
      })
      .addCase(fetchAllQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch question by ID
      .addCase(fetchQuestionById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuestionById.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.currentQuestion = action.payload;
      })
      .addCase(fetchQuestionById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.currentQuestion = null;
      })

      // NEW: Fetch top issues
      .addCase(fetchTopIssues.pending, (state) => {
        state.fetchingTopIssues = true;
        state.topIssuesError = null;
      })
      .addCase(fetchTopIssues.fulfilled, (state, action) => {
        state.fetchingTopIssues = false;
        state.topIssuesError = null;
        state.topIssues = action.payload || [];
      })
      .addCase(fetchTopIssues.rejected, (state, action) => {
        state.fetchingTopIssues = false;
        state.topIssuesError = action.payload;
        state.topIssues = [];
      })

      // Assign question
      .addCase(assignQuestion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(assignQuestion.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        // Update the current question if it exists
        if (state.currentQuestion && state.currentQuestion._id === action.payload._id) {
          state.currentQuestion = action.payload;
        }

        // Update the question in the questions array if it exists
        const questionIndex = state.questions.findIndex((q) => q._id === action.payload._id);
        if (questionIndex !== -1) {
          state.questions[questionIndex] = action.payload;
        }
      })
      .addCase(assignQuestion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Submit answer
      .addCase(submitAnswer.pending, (state) => {
        state.submittingAnswer = true;
        state.submitAnswerError = null;
      })
      .addCase(submitAnswer.fulfilled, (state, action) => {
        state.submittingAnswer = false;
        state.submitAnswerError = null;

        // Update the current question with the answer
        if (state.currentQuestion && state.currentQuestion._id === action.payload._id) {
          state.currentQuestion = action.payload;
        }

        // Update the question in the questions array if it exists
        const questionIndex = state.questions.findIndex((q) => q._id === action.payload._id);
        if (questionIndex !== -1) {
          state.questions[questionIndex] = action.payload;
        }
      })
      .addCase(submitAnswer.rejected, (state, action) => {
        state.submittingAnswer = false;
        state.submitAnswerError = action.payload;
      })

      // Add response (new)
      .addCase(addResponse.pending, (state) => {
        state.addingResponse = true;
        state.addResponseError = null;
      })
      .addCase(addResponse.fulfilled, (state, action) => {
        state.addingResponse = false;
        state.addResponseError = null;

        // Update the current question with the new response
        if (state.currentQuestion && state.currentQuestion._id === action.payload._id) {
          state.currentQuestion = action.payload;
        }

        // Update the question in the questions array if it exists
        const questionIndex = state.questions.findIndex((q) => q._id === action.payload._id);
        if (questionIndex !== -1) {
          state.questions[questionIndex] = action.payload;
        }
      })
      .addCase(addResponse.rejected, (state, action) => {
        state.addingResponse = false;
        state.addResponseError = action.payload;
      })

      // Create question
      .addCase(createQuestion.pending, (state) => {
        state.creatingQuestion = true;
        state.createQuestionError = null;
      })
      .addCase(createQuestion.fulfilled, (state, action) => {
        state.creatingQuestion = false;
        state.createQuestionError = null;

        // Add the new question to the beginning of the questions array
        state.questions.unshift(action.payload);

        // Update stats if they exist
        if (state.stats) {
          state.stats.totalTickets += 1;
          state.stats.openTickets += 1;
        }
      })
      .addCase(createQuestion.rejected, (state, action) => {
        state.creatingQuestion = false;
        state.createQuestionError = action.payload;
      })

      // NEW: Mark as resolved
      .addCase(markAsResolved.pending, (state) => {
        state.markingResolved = true;
        state.markResolvedError = null;
      })
      .addCase(markAsResolved.fulfilled, (state, action) => {
        state.markingResolved = false;
        state.markResolvedError = null;

        // Update the current question
        if (state.currentQuestion && state.currentQuestion._id === action.payload._id) {
          state.currentQuestion = action.payload;
        }

        // Update the question in the questions array
        const questionIndex = state.questions.findIndex((q) => q._id === action.payload._id);
        if (questionIndex !== -1) {
          state.questions[questionIndex] = action.payload;
        }

        // Update stats
        if (state.stats) {
          state.stats.resolvedTickets += 1;
          if (action.payload.status === 'resolved') {
            state.stats.openTickets = Math.max(0, state.stats.openTickets - 1);
          }
        }
      })
      .addCase(markAsResolved.rejected, (state, action) => {
        state.markingResolved = false;
        state.markResolvedError = action.payload;
      })

      // NEW: Update question status
      .addCase(updateQuestionStatus.pending, (state) => {
        state.updatingStatus = true;
        state.updateStatusError = null;
      })
      .addCase(updateQuestionStatus.fulfilled, (state, action) => {
        state.updatingStatus = false;
        state.updateStatusError = null;

        // Update the current question
        if (state.currentQuestion && state.currentQuestion._id === action.payload._id) {
          state.currentQuestion = action.payload;
        }

        // Update the question in the questions array
        const questionIndex = state.questions.findIndex((q) => q._id === action.payload._id);
        if (questionIndex !== -1) {
          state.questions[questionIndex] = action.payload;
        }
      })
      .addCase(updateQuestionStatus.rejected, (state, action) => {
        state.updatingStatus = false;
        state.updateStatusError = action.payload;
      });
  },
});

export const {
  setFilters,
  clearFilters,
  clearError,
  clearSubmitAnswerError,
  clearAddResponseError,
  clearCreateQuestionError,
  clearMarkResolvedError,
  clearUpdateStatusError,
  clearTopIssuesError, // NEW
  clearCurrentQuestion,
  clearTopIssues, // NEW
} = questionSlice.actions;

// Selectors
export const selectQuestions = (state) => state.question?.questions || [];
export const selectCurrentQuestion = (state) => state.question?.currentQuestion || null;
export const selectTopIssues = (state) => state.question?.topIssues || []; // NEW
export const selectQuestionsLoading = (state) => state.question?.loading || false;
export const selectQuestionsError = (state) => state.question?.error || null;
export const selectSubmittingAnswer = (state) => state.question?.submittingAnswer || false;
export const selectSubmitAnswerError = (state) => state.question?.submitAnswerError || null;
export const selectAddingResponse = (state) => state.question?.addingResponse || false;
export const selectAddResponseError = (state) => state.question?.addResponseError || null;
export const selectCreatingQuestion = (state) => state.question?.creatingQuestion || false;
export const selectCreateQuestionError = (state) => state.question?.createQuestionError || null;
export const selectMarkingResolved = (state) => state.question?.markingResolved || false;
export const selectMarkResolvedError = (state) => state.question?.markResolvedError || null;
export const selectUpdatingStatus = (state) => state.question?.updatingStatus || false;
export const selectUpdateStatusError = (state) => state.question?.updateStatusError || null;
export const selectFetchingTopIssues = (state) => state.question?.fetchingTopIssues || false; // NEW
export const selectTopIssuesError = (state) => state.question?.topIssuesError || null; // NEW
export const selectQuestionsPagination = (state) => state.question?.pagination || initialState.pagination;
export const selectQuestionsStats = (state) => state.question?.stats || initialState.stats;
export const selectQuestionsFilters = (state) => state.question?.filters || initialState.filters;

export default questionSlice.reducer;
