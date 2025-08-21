/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { message } from 'antd';
import FlashcardView from '@/components/study/FlashcardView';
import SessionLoader from '@/components/study/SessionLoader';
import STUDY_SET from '@/apis/study-set/study-set';

const StudyFlashcardsPage = () => {
  const { setId } = useParams();
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studySet, setStudySet] = useState(null);

  useEffect(() => {
    if (setId) {
      fetchStudySetData();
    }
  }, [setId]);

  const fetchStudySetData = async () => {
    try {
      setLoading(true);

      // Lấy thông tin study set và terms
      const [setResponse, termsResponse] = await Promise.all([
        STUDY_SET.getStudySetById(setId),
        STUDY_SET.getTermsBySetId(setId),
      ]);

      setStudySet(setResponse.data);
      setFlashcards(termsResponse.data || []);
    } catch (error) {
      console.error('Error fetching study set data:', error);
      message.error('Failed to load study set data');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = () => {
    message.success('You have completed your review!');
    // You can redirect or perform other actions here
  };

  if (loading) {
    return <SessionLoader message="Loading study set data..." />;
  }

  if (!flashcards.length) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '50px',
          fontSize: '16px',
          color: '#666',
        }}
      >
        There are no cards to review
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <FlashcardView flashcards={flashcards} onComplete={handleComplete} setId={setId} studySetId={setId} />
    </div>
  );
};

export default StudyFlashcardsPage;
