/* eslint-disable */
import React, { useState, useEffect, useRef } from 'react';
import { Button, Card, Progress, Space, Typography, Flex, Switch, message, Modal } from 'antd';
import { ArrowLeft, ArrowRight, Volume2, Star, Shuffle, Settings, ShieldX, ShieldCheck, RefreshCw, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useStudySession from '@/hooks/useStudySession';
import SESSION_API from '@/apis/session/session';
import SessionLoader from './SessionLoader';
import '@/styles/components/FlashcardView.css';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFillAllStar, toggleStarTerm } from '@/redux/slices/topCreator';

const { Text, Title } = Typography;

const FlashcardView = ({ flashcards, onComplete, setId, studySetId }) => {
  const dispatch = useDispatch();
  const { starred: starredSets } = useSelector((state) => state.studySet);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showAdBanner, setShowAdBanner] = useState(false);

  const clickCountRef = useRef(0);
  const lastClickTimeRef = useRef(Date.now());
  const clickTimerRef = useRef(null);

  const navigate = useNavigate();

  const {
    sessionId,
    sessionData,
    loading,
    error,
    initializeSession,
    updateProgress,
    completeSession,
    resetSession,
    getStatus,
  } = useStudySession(setId, 'flashcard');
  const currentCard = flashcards[currentIndex];
  const [displayPosition, setDisplayPosition] = useState(0);
  const [displayTotal, setDisplayTotal] = useState(flashcards?.length || 1);

  const progress = Math.min(Math.round(((displayPosition + 1) / displayTotal) * 100), 100);
  //star

  const { staruser, loadingStarUser, loadingToggleStar, errorStarUser } = useSelector((state) => state.topcreator); // Đảm bảo tên selector đúng

  useEffect(() => {
    dispatch(fetchFillAllStar());
  }, [dispatch]);

  const isTermStarred = (termId) => {
    if (!termId || !staruser || staruser.length === 0) return false;

    return staruser.some((star) => {
      if (typeof star.termId === 'string') {
        return star.termId === termId;
      }
      if (typeof star.termId === 'object' && star.termId?._id) {
        return star.termId._id === termId;
      }
      return false;
    });
  };

  useEffect(() => {
    if (setId && flashcards.length > 0) {
      handleInitializeSession();
    }
  }, [setId, flashcards]);

  useEffect(() => {
    if (sessionData) {
      if (typeof sessionData.currentPosition === 'number') {
        const safePosition = Math.max(0, Math.min(sessionData.currentPosition, flashcards.length - 1));
        setCurrentIndex(safePosition);

        setDisplayPosition(safePosition);
        setDisplayTotal(sessionData.totalTerms || flashcards.length);
      }

      setIsCompleted(sessionData.isCompleted || false);
    }
  }, [sessionData, flashcards.length]);

  useEffect(() => {
    if (sessionData) {
      if (sessionData.totalTerms) {
        setDisplayTotal(sessionData.totalTerms);
      }

      if (typeof sessionData.currentPosition === 'number') {
        const validPosition = Math.max(0, Math.min(sessionData.currentPosition, flashcards.length - 1));
        setDisplayPosition(validPosition);
        setCurrentIndex(validPosition);
      }
    }
  }, [sessionData, flashcards.length]);

  const handleInitializeSession = async () => {
    try {
      const response = await initializeSession();
      if (response) {
        const position =
          typeof response.currentPosition === 'number'
            ? Math.max(0, Math.min(response.currentPosition, flashcards.length - 1))
            : 0;

        const total = response.totalTerms || flashcards.length;

        setCurrentIndex(position);
        setDisplayPosition(position);
        setDisplayTotal(total);
        setIsCompleted(response.isCompleted || false);
      }
    } catch (error) {
      console.error('Failed to initialize session:', error);
    }
  };

  const handleBackToLastQuestion = async () => {
    try {
      const response = await SESSION_API.getSessionStatus(sessionId);
      if (response && typeof response.currentPosition === 'number') {
        const validPosition = Math.max(0, Math.min(response.currentPosition, flashcards.length - 1));

        setCurrentIndex(validPosition);
        setDisplayPosition(validPosition);
        setDisplayTotal(response.totalTerms || flashcards.length);
        setIsCompleted(false);
        setFlipped(false);

        setTimeout(() => {
          message.success('Returned to review mode');
        }, 100);
      } else {
        if (flashcards.length > 0) {
          setCurrentIndex(0);
          setDisplayPosition(0);
          setDisplayTotal(flashcards.length);
          setIsCompleted(false);
          setFlipped(false);
          message.info('Starting review from the beginning');
        } else {
          message.warning('Could not find the last question position');
        }
      }
    } catch (error) {
      console.error('Error details:', error.response?.data || error.message || error);

      if (flashcards.length > 0 && isCompleted) {
        setCurrentIndex(0);
        setDisplayPosition(0);
        setIsCompleted(false);
        setFlipped(false);
        message.info('Returning to review mode from the beginning');
      } else {
        message.error(
          'Could not return to last question: ' + (error?.message || error?.response?.data?.error || 'Unknown error'),
        );
      }
    }
  };
  const handleNext = async () => {
    if (!checkRapidClicks()) return;

    if (showAdBanner) return;

    if (!sessionId || !currentCard) return;

    try {
      const action = 'next';
      const termId = currentCard._id || currentCard.id || currentCard.termId || currentIndex.toString();

      const response = await updateProgress(termId, action);

      if (response.isCompleted) {
        setIsCompleted(true);
        await completeSession(flashcards.length);
        onComplete?.();
      } else if (typeof response.currentPosition === 'number') {
        const newPosition = Math.max(0, Math.min(response.currentPosition, flashcards.length - 1));

        setCurrentIndex(newPosition);
        setDisplayPosition(newPosition);
        setDisplayTotal(response.totalTerms || flashcards.length);
        setFlipped(false);
      }
    } catch (error) {
      console.error('Session update error:', error);
      if (currentIndex === flashcards.length - 1) {
        setIsCompleted(true);
        onComplete?.();
      } else {
        const nextIndex = currentIndex + 1;

        setCurrentIndex(nextIndex);
        setDisplayPosition(nextIndex);
        setFlipped(false);
      }
    }
  };

  const handlePrevious = async () => {
    if (!checkRapidClicks()) return;

    if (showAdBanner) return;

    if (!sessionId || !currentCard) return;

    try {
      const termId = currentCard._id || currentCard.id || currentCard.termId || currentIndex.toString();

      if (currentIndex > 0) {
        const prevIndex = currentIndex - 1;
        setCurrentIndex(prevIndex);
        setDisplayPosition(prevIndex);
        setFlipped(false);
      }

      const response = await updateProgress(termId, 'previous');

      if (typeof response.currentPosition === 'number') {
        if (response.currentPosition !== currentIndex - 1) {
          const newPosition = Math.max(0, Math.min(response.currentPosition, flashcards.length - 1));

          setCurrentIndex(newPosition);
          setDisplayPosition(newPosition);
          setDisplayTotal(response.totalTerms || flashcards.length);
        }
      }
    } catch (error) {
      console.error('Session update error:', error);
    }
  };

  const toggleStar = async () => {
    if (!currentCard) return;

    const termId = currentCard._id || currentCard.id;

    if (!termId) {
      message.error('Term ID not found');
      return;
    }

    try {
      const result = await dispatch(
        toggleStarTerm({
          termId,
          studySetId: studySetId || setId,
        }),
      ).unwrap();

      if (result.isStarred) {
        message.success('⭐ Term starred!');
      } else {
        message.info('Term unstarred');
      }
    } catch (error) {
      console.error('Error toggling star:', error);
      message.error('Failed to toggle star');
    }
  };

  const handlePracticeAgain = async () => {
    if (!setId) return;

    try {
      resetSession();
      const response = await initializeSession('standard');

      setCurrentIndex(0);
      setDisplayPosition(0);
      if (response && response.totalTerms) {
        setDisplayTotal(response.totalTerms);
      }

      setIsCompleted(false);
      setFlipped(false);
    } catch (error) {
      console.error('Error restarting practice:', error);
    }
  };

  const checkRapidClicks = () => {
    if (showAdBanner) {
      return false;
    }

    const now = Date.now();
    const timeDiff = now - lastClickTimeRef.current;

    if (timeDiff < 800) {
      clickCountRef.current += 1;
    } else {
      clickCountRef.current = 1;
    }

    lastClickTimeRef.current = now;

    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 1500);

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      setShowAdBanner(true);

      return false;
    }

    return true;
  };

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  if (loading && !sessionId) {
    return <SessionLoader message="Initializing learning session..." />;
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

  if (!currentCard) {
    return <SessionLoader message="Loading current card..." />;
  }

  return (
    <div className="flashcard-container">
      {!isCompleted ? (
        <>
          <div className="flashcard-controls"></div>

          <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
            <div className="flashcard-inner">
              <div className="flashcard-front">
                <Card className="flashcard-content">
                  <Title level={3}>{currentCard.term}</Title>
                </Card>
              </div>
              <div className="flashcard-back">
                <Card className="flashcard-content">
                  <Title level={3}>{currentCard.definition}</Title>
                </Card>
              </div>
            </div>
          </div>

          <Flex justify="space-between" align="center" className="navigation-controls" style={{ width: '100%' }}>
            <div style={{ flex: 1, gap: '2%', display: 'flex', alignItems: 'center', cursor: 'pointer' }}></div>
            <Flex justify="center" align="center" style={{ flex: 2, justifyContent: 'center', gap: '2%' }}>
              <Button
                icon={<ArrowLeft size={18} />}
                onClick={handlePrevious}
                disabled={currentIndex === 0 || loading}
                loading={loading}
              >
                Previous
              </Button>
              <Text>{`${displayPosition + 1} / ${displayTotal}`}</Text>
              <Button
                icon={<ArrowRight size={18} />}
                onClick={handleNext}
                type="primary"
                disabled={loading}
                loading={loading}
              >
                {currentIndex === flashcards.length - 1 ? 'Finish' : 'Next'}
              </Button>
            </Flex>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                icon={<Star size={18} />}
                onClick={toggleStar}
                type={isTermStarred(currentCard._id || currentCard.id) ? 'primary' : 'default'}
                className="control-button"
              >
                {isTermStarred(currentCard._id || currentCard.id) ? 'Starred' : 'Star'}
              </Button>
            </div>
          </Flex>
          <div className="progress-container">
            <Progress
              percent={progress}
              showInfo={false}
              status="active"
              title={`Progress: ${progress.toFixed(0)}%`}
              key={`progress-${displayPosition}`}
            />
          </div>
        </>
      ) : (
        <>
          <div className="completion-header">
            <div className="celebration-icon">🎉</div>
            <Title level={2} className="completion-title">
              Congratulations! You have reviewed all the cards.
            </Title>
          </div>

          <div className="completion-stats">
            <div className="stats-section">
              <Title level={4} className="stats-title">
                Your Progress
              </Title>

              <div className="progress-circle-container">
                <div className="progress-circle">
                  <div className="circle-progress">
                    <svg width="120" height="120" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="#1f2937" strokeWidth="8" opacity="0.1" />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="8"
                        strokeDasharray={`${2 * Math.PI * 50}`}
                        strokeDashoffset="0"
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                      />
                    </svg>
                    <div className="circle-content">
                      <div className="check-icon">✓</div>
                    </div>
                  </div>
                </div>

                <Button
                  type="text"
                  icon={<ArrowLeft size={16} />}
                  className="back-to-questions"
                  onClick={handleBackToLastQuestion}
                  loading={loading}
                  disabled={loading || !sessionId}
                >
                  {isCompleted ? 'Return to review mode' : 'Back to last question'}
                </Button>
              </div>
            </div>

            <div className="stats-details">
              <div className="stat-item completed">
                <Text className="stat-label">Completed</Text>
                <Text className="stat-value">{flashcards.length}</Text>
              </div>
            </div>
          </div>

          <div className="next-steps">
            <div className="action-buttons">
              <Button
                type="primary"
                size="large"
                icon={<RefreshCw size={18} />}
                className="practice-again-btn"
                onClick={handlePracticeAgain}
              >
                Practice with Questions
              </Button>
            </div>

            <div className="additional-actions">
              <Button type="text" onClick={() => navigate(`/sets/${studySetId}`)} className="back-to-set">
                Back to Set
              </Button>
              <Button type="text" onClick={() => navigate(`/sets/${studySetId}/learn`)} className="try-learn-mode">
                Try Learn Mode
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Show ad modal in the center of the screen */}
      {showAdBanner && (
        <div className="ad-banner">
          <div className="ad-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>✨ Important Notice!</h3>
              <Button type="text" icon={<X size={16} />} onClick={() => setShowAdBanner(false)} className="close-button" />
            </div>

            <p style={{ fontSize: '16px', lineHeight: '1.6' }}>
              You are clicking too quickly! To ensure the system works stably and to avoid sending too many requests, please
              wait a moment between clicks.
            </p>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', margin: '15px 0', padding: '15px 0 5px' }}>
              <p style={{ fontWeight: 'bold' }}>Benefits of studying slowly:</p>
              <ul style={{ paddingLeft: '20px', margin: '10px 0' }}>
                <li>Increase your ability to remember information</li>
                <li>Helps your brain process knowledge more effectively</li>
                <li>Improve long-term learning results</li>
              </ul>
            </div>

            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <Button
                type="primary"
                style={{
                  background: 'white',
                  color: '#3b82f6',
                  fontWeight: 'bold',
                  height: '40px',
                  width: '80%',
                  fontSize: '16px',
                }}
                onClick={() => {
                  setShowAdBanner(false);
                }}
              >
                I understand
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlashcardView;
