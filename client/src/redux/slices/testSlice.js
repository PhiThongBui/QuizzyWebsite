/* eslint-disable */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as testApi from '../../apis/study/test';

// -------------------- THUNKS --------------------
export const createTestSession = createAsyncThunk(
  'test/createTestSession',
  async ({ setId, uiConfig }, { rejectWithValue }) => {
    try {
      const questionTypes = [];
      if (uiConfig.trueFalse) questionTypes.push('tf');
      if (uiConfig.multipleChoice) questionTypes.push('mcq');
      if (uiConfig.matching) questionTypes.push('match');
      if (uiConfig.written) questionTypes.push('written');

      const beConfig = {
        questionCount: uiConfig.questionCount,
        answerWith: uiConfig.answerWith === 'terms' ? 'term' : uiConfig.answerWith === 'definitions' ? 'definition' : 'both',
        questionTypes,
      };

      const res = await testApi.createTestSession({ setId, config: beConfig });
      return res.data; // { sessionId, questionIds }
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
);

export const getTestQuestions = createAsyncThunk('test/getTestQuestions', async (sid, { rejectWithValue }) => {
  try {
    const res = await testApi.getTestQuestions(sid);
    return res.data.questions;
  } catch (err) {
    return rejectWithValue(err.response?.data || err.message);
  }
});

export const answerTestQuestion = createAsyncThunk('test/answerTestQuestion', async ({ sid, data }, { rejectWithValue }) => {
  try {
    const res = await testApi.answerTestQuestion(sid, data);
    return res.data; // { isCorrect, nextIndex }
  } catch (err) {
    return rejectWithValue(err.response?.data || err.message);
  }
});

export const finishTestSession = createAsyncThunk('test/finishTestSession', async ({ sid, data }, { rejectWithValue }) => {
  try {
    const res = await testApi.finishTestSession(sid, data);
    return res.data; // { score, correct, total }
  } catch (err) {
    return rejectWithValue(err.response?.data || err.message);
  }
});

export const getTestResults = createAsyncThunk('test/getTestResults', async (sid, { rejectWithValue }) => {
  try {
    const res = await testApi.getTestResults(sid);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || err.message);
  }
});

// -------------------- SLICE --------------------
const testSlice = createSlice({
  name: 'test',
  initialState: {
    session: null,
    questions: [],
    currentIndex: 0,
    loading: false,
    error: null,
    results: null,
  },
  reducers: {
    resetTestState: (state) => {
      state.session = null;
      state.questions = [];
      state.currentIndex = 0;
      state.loading = false;
      state.error = null;
      state.results = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ----- create session -----
      .addCase(createTestSession.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(createTestSession.fulfilled, (s, a) => {
        s.loading = false;
        s.session = a.payload;
      })
      .addCase(createTestSession.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      // ----- get questions -----
      .addCase(getTestQuestions.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(getTestQuestions.fulfilled, (s, a) => {
        s.loading = false;
        s.questions = a.payload;
        s.currentIndex = 0;
      })
      .addCase(getTestQuestions.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      // ----- answer -----
      .addCase(answerTestQuestion.pending, (s) => {
        s.loading = true;
      })
      .addCase(answerTestQuestion.fulfilled, (s, a) => {
        s.loading = false;
        if (typeof a.payload.nextIndex === 'number') s.currentIndex = a.payload.nextIndex;
      })
      .addCase(answerTestQuestion.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      // ----- finish -----
      .addCase(finishTestSession.pending, (s) => {
        s.loading = true;
      })
      .addCase(finishTestSession.fulfilled, (s, a) => {
        s.loading = false;
        s.results = a.payload;
      })
      .addCase(finishTestSession.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      // ----- get results again -----
      .addCase(getTestResults.pending, (s) => {
        s.loading = true;
      })
      .addCase(getTestResults.fulfilled, (s, a) => {
        s.loading = false;
        s.results = a.payload;
      })
      .addCase(getTestResults.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
  },
});

export const { resetTestState } = testSlice.actions;
export default testSlice.reducer;
