// src/redux/slices/chatSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/configs/config.axios';

export const startConversation = createAsyncThunk('chat/startConversation', async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.post('/chat/start');
    return res.data.conversationId;
  } catch (err) {
    return rejectWithValue(err.response?.data || 'Error starting conversation');
  }
});

export const sendMessage = createAsyncThunk('chat/sendMessage', async ({ conversationId, text }, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.post(`/chat/${conversationId}/message`, { text });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || 'Error sending message');
  }
});
const AI_NAME = 'Quizzy';
const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversationId: null,
    messages: [],
    sources: [],
    status: 'idle',
    error: null,
    isTyping: false,
  },
  reducers: {
    resetChat: (state) => {
      state.conversationId = null;
      state.messages = [];
      state.sources = [];
      state.status = 'idle';
      state.error = null;
      state.isTyping = false;
    },
    addLocalMessages: (state, action) => {
      state.messages.push(...action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startConversation.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(startConversation.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.conversationId = action.payload;
        state.messages = [
          {
            id: '1',
            text: `Hello! I'm ${AI_NAME}. How can I help you today?`,
            isUser: false,
            timestamp: new Date().toISOString(),
          },
        ];
      })
      .addCase(startConversation.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(sendMessage.pending, (state) => {
        state.isTyping = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isTyping = false;
        state.messages.push({
          id: Date.now().toString(),
          text: action.meta.arg.text,
          isUser: true,
          timestamp: new Date().toISOString(),
        });
        state.messages.push({
          id: (Date.now() + 1).toString(),
          text: action.payload.answer,
          isUser: false,
          timestamp: new Date().toISOString(),
        });
        state.sources = action.payload.sources || [];
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isTyping = false;
        state.error = action.payload;
      });
  },
});

export const { resetChat, addLocalMessages } = chatSlice.actions;
export default chatSlice.reducer;
