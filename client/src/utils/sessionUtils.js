/* eslint-disable */

/**
 * Utility functions for session management
 */

// Tính toán phần trăm tiến độ
export const calculateProgress = (current, total) => {
  if (!total || total === 0) return 0;
  return Math.round((current / total) * 100);
};

// Format thời gian học tập
export const formatStudyTime = (seconds) => {
  if (!seconds || seconds < 0) return '0 seconds';

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    return `${remainingSeconds}s`;
  }
};

// Tạo session summary
export const createSessionSummary = (sessionData) => {
  if (!sessionData) return null;

  return {
    totalCards: sessionData.totalTerms || 0,
    studiedCards: sessionData.cardsStudied || 0,
    progress: sessionData.progress || 0,
    isCompleted: sessionData.isCompleted || false,
    mode: sessionData.studyMode || 'flashcard',
    timeSpent: sessionData.timeSpent || 0,
  };
};

// Validate session data
export const validateSessionData = (sessionData) => {
  if (!sessionData) return false;

  const requiredFields = ['sessionId', 'totalTerms', 'currentPosition'];
  return requiredFields.every((field) => sessionData.hasOwnProperty(field));
};

// Get next action based on mode and progress
export const getNextAction = (trackProgressEnabled, isLastCard) => {
  if (trackProgressEnabled) {
    return 'study_completed';
  }

  return isLastCard ? 'study_completed' : 'next';
};

// Check if session should be auto-saved
export const shouldAutoSave = (currentPosition, lastSavedPosition, interval = 5) => {
  return currentPosition - lastSavedPosition >= interval;
};
