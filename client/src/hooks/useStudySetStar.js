/* eslint-disable */
import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import STAR_STUDYSET_API from '@/apis/studyset/star';

const useStudySetStar = (studySetId, currentUserId = null) => {
  const [isStarred, setIsStarred] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const checkStarStatus = useCallback(async () => {
    if (!studySetId) return;

    setLoading(true);
    try {
      const result = await STAR_STUDYSET_API.checkIfStarred(studySetId, currentUserId);

      if (result.success) {
        setIsStarred(result.isStarred);
      } else {
        console.error('Failed to check star status:', result.error);
      }
    } catch (err) {
      console.error('Error checking star status:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [studySetId, currentUserId]);

  const toggleStar = useCallback(async () => {
    if (!studySetId) {
      message.error('Study set ID not found');
      return { success: false };
    }

    setLoading(true);
    try {
      const result = await STAR_STUDYSET_API.toggleStar(studySetId, isStarred);

      if (result.success) {
        const newStarred = !isStarred;
        setIsStarred(newStarred);

        if (newStarred) {
          message.success('Study set starred!');
        } else {
          message.info('Study set unstarred');
        }

        return { success: true, isStarred: newStarred };
      } else {
        message.error(result.error || 'Failed to update star status');
        return { success: false, error: result.error };
      }
    } catch (err) {
      console.error('Error toggling star:', err);
      message.error('Failed to update star status');
      return { success: false, error: err };
    } finally {
      setLoading(false);
    }
  }, [studySetId, isStarred]);

  const starStudySet = useCallback(async () => {
    if (!studySetId) return { success: false };

    setLoading(true);
    try {
      const result = await STAR_STUDYSET_API.starStudySet(studySetId);

      if (result.success) {
        setIsStarred(true);
        message.success('Study set starred!');
        return { success: true };
      } else {
        message.error(result.error || 'Failed to star study set');
        return { success: false };
      }
    } catch (err) {
      console.error('Error starring study set:', err);
      message.error('Failed to star study set');
      return { success: false };
    } finally {
      setLoading(false);
    }
  }, [studySetId]);

  const unstarStudySet = useCallback(async () => {
    if (!studySetId) return { success: false };

    setLoading(true);
    try {
      const result = await STAR_STUDYSET_API.unstarStudySet(studySetId);

      if (result.success) {
        setIsStarred(false);
        message.info('Study set unstarred');
        return { success: true };
      } else {
        message.error(result.error || 'Failed to unstar study set');
        return { success: false };
      }
    } catch (err) {
      console.error('Error unstarring study set:', err);
      message.error('Failed to unstar study set');
      return { success: false };
    } finally {
      setLoading(false);
    }
  }, [studySetId]);

  useEffect(() => {
    if (studySetId && currentUserId) {
      checkStarStatus();
    }
  }, [studySetId, currentUserId, checkStarStatus]);

  return {
    isStarred,
    loading,
    error,
    toggleStar,
    starStudySet,
    unstarStudySet,
    refreshStarStatus: checkStarStatus,
  };
};

export default useStudySetStar;
