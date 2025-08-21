/* eslint-disable */
import { useState } from 'react';
import SESSION_API from '@/apis/session/session';

const useStudySession = (setId, mode = 'flashcard') => {
  const [sessionId, setSessionId] = useState(null);
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const initializeSession = async () => {
    if (!setId) return null;

    if (mode !== 'flashcard') {
      console.warn('Session is supported only for Flashcards mode');
      return null;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await SESSION_API.startSession(setId, mode);
      setSessionId(response.sessionId);
      setSessionData(response);

      return response;
    } catch (err) {
      setError(err);
      console.warn('Could not initiate learning session');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (termId, action) => {
    if (!sessionId || !termId) return null;

    try {
      setLoading(true);
      setError(null);

      const response = await SESSION_API.updateSessionProgress(sessionId, termId, action);
      setSessionData(response);

      return response;
    } catch (err) {
      setError(err);
      console.warn('Unable to update progress');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getStatus = async () => {
    if (!sessionId) return null;

    try {
      setLoading(true);
      setError(null);

      const response = await SESSION_API.getSessionStatus(sessionId);
      setSessionData(response);

      return response;
    } catch (err) {
      setError(err);
      console.warn('Could not retrieve session status');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const completeSession = async (totalCardsStudied = null, timeSpent = null) => {
    if (!sessionId) return null;

    try {
      setLoading(true);
      setError(null);

      const response = await SESSION_API.completeSession(sessionId, totalCardsStudied, timeSpent);

      return response;
    } catch (err) {
      setError(err);
      console.warn('Unable to complete session');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetSession = () => {
    setSessionId(null);
    setSessionData(null);
    setError(null);
  };

  return {
    sessionId,
    sessionData,
    loading,
    error,
    initializeSession,
    updateProgress,
    getStatus,
    completeSession,
    resetSession,
  };
};

export default useStudySession;
