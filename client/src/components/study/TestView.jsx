/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createTestSession, getTestQuestions } from '@/redux/slices/testSlice'; // <-- thunk đã có
import { Button, Card, Radio, Typography, Space, Progress, Input, Spin } from 'antd';
import { CheckCircle, XCircle, Volume2 } from 'lucide-react';
import TestConfigModal from './TestConfigModal';
import '../../styles/components/TestView.css';

const { Title, Text, Paragraph } = Typography;
const { Group: RadioGroup } = Radio;
const { TextArea } = Input;

/* ====================================================================== */
/*                                 COMPONENT                              */
/* ====================================================================== */
const TestView = ({
  studySetId, // <- StudyPage truyền vào
  studySetTitle = 'Study Set',
  maxQuestions = 20, // <- StudyPage truyền length flashcards
  minQuestions = 1,
  onComplete,
}) => {
  const dispatch = useDispatch();
  const { questions, loading } = useSelector((state) => state.test);

  /* ----------------------------- LOCAL STATE ---------------------------- */
  const [configModalVisible, setConfigModalVisible] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  /* đáp án tạm thời của người dùng trước khi ấn Next */
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [writtenAnswer, setWrittenAnswer] = useState('');
  const [matchingAnswers, setMatchingAnswers] = useState({});
  const [trueFalseAnswer, setTrueFalseAnswer] = useState('');

  /* kết quả */
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]); // lưu review

  /* ---------------------------------------------------------------------- */
  /*                        BUILD PAYLOAD & CALL API                        */
  /* ---------------------------------------------------------------------- */
  const handleConfigSubmit = async (configUI) => {
    try {
      // Gọi thunk – truyền đúng prop uiConfig mà slice mong đợi
      const { sessionId } = await dispatch(createTestSession({ setId: studySetId, uiConfig: configUI })).unwrap();

      // Lấy danh sách câu hỏi
      await dispatch(getTestQuestions(sessionId)).unwrap();

      /* ----- reset local state ----- */
      setConfigModalVisible(false);
      setCurrentIndex(0);
      setScore(0);
      setSelectedAnswer('');
      setWrittenAnswer('');
      setMatchingAnswers({});
      setTrueFalseAnswer('');
      setUserAnswers([]);
      setShowResults(false);
    } catch (err) {
      console.error(err);
      window?.message?.error?.('Unable to create the test. Please try again later!');
    }
  };

  /* ---------------------------------------------------------------------- */
  /*                            CHECK – ANSWER LOGIC                        */
  /* ---------------------------------------------------------------------- */
  const checkMatchingAnswer = (userMatches, correctAnswer) => {
    try {
      const correct = JSON.parse(correctAnswer);
      if (Object.keys(userMatches).length !== Object.keys(correct).length) return false;
      return Object.entries(userMatches).every(([k, v]) => correct[k] === v);
    } catch {
      return false;
    }
  };

  const checkWrittenAnswer = (user, correct) => {
    const norm = (s) => s.toLowerCase().trim();
    const u = norm(user);
    const c = norm(correct);
    if (u === c) return true;
    // fuzzy 70 %
    return u.length >= c.length * 0.7 && (u.includes(c) || c.includes(u));
  };

  /* ---------------------------------------------------------------------- */
  /*                              NAVIGATION                                */
  /* ---------------------------------------------------------------------- */
  const handleNext = () => {
    if (!questions[currentIndex]) return;

    const q = questions[currentIndex];
    let isCorrect = false;
    let userAnswer = '';

    switch (q.type) {
      case 'written':
        userAnswer = writtenAnswer;
        isCorrect = checkWrittenAnswer(writtenAnswer, q.correctAnswer);
        break;
      case 'matching':
        userAnswer = matchingAnswers;
        isCorrect = checkMatchingAnswer(matchingAnswers, q.correctAnswer);
        break;
      case 'true-false':
        userAnswer = trueFalseAnswer;
        isCorrect = trueFalseAnswer === q.correctAnswer;
        break;
      default: // multiple-choice
        userAnswer = selectedAnswer;
        isCorrect = selectedAnswer === q.correctAnswer;
    }

    if (isCorrect) setScore((s) => s + 1);
    setUserAnswers((arr) => [...arr, { ...q, userAnswer, isCorrect, userMatches: matchingAnswers }]);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((idx) => idx + 1);
      // reset selections
      setSelectedAnswer('');
      setWrittenAnswer('');
      setMatchingAnswers({});
      setTrueFalseAnswer('');
    } else {
      setShowResults(true);
      onComplete?.(score + (isCorrect ? 1 : 0));
    }
  };

  const handleRestart = () => {
    setConfigModalVisible(true);
  };

  const canProceed = () => {
    const q = questions[currentIndex] || {};
    switch (q.type) {
      case 'written':
        return writtenAnswer.trim().length > 0;
      case 'matching':
        return q.matchingPairs && Object.keys(matchingAnswers).length === q.matchingPairs.length;
      case 'true-false':
        return !!trueFalseAnswer;
      default:
        return !!selectedAnswer;
    }
  };

  /* ---------------------------------------------------------------------- */
  /*                               RENDER                                   */
  /* ---------------------------------------------------------------------- */
  if (configModalVisible) {
    return (
      <TestConfigModal
        visible={configModalVisible}
        onCancel={() => setConfigModalVisible(false)}
        onStart={handleConfigSubmit}
        studySetTitle={studySetTitle}
        maxQuestions={maxQuestions}
        minQuestions={minQuestions}
      />
    );
  }

  if (loading && !questions.length) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="test-container">
        <div className="empty-test-content">
          <Space direction="vertical" align="center" size="large">
            <Title level={3}>No Questions Available</Title>
            <Paragraph type="secondary">
              There are no questions available for this test. Please try a different configuration or come back later.
            </Paragraph>
            <Button type="primary" onClick={() => setConfigModalVisible(true)}>
              Back to Configuration
            </Button>
          </Space>
        </div>
      </div>
    );
  }

  /* ------------ Kết quả ------------- */
  if (showResults) {
    const finalScore = (score / questions.length) * 100;
    return (
      <div className="test-results">
        <Card className="results-card">
          <Title level={2}>Test Results</Title>
          <Paragraph>
            You scored {score} / {questions.length}
          </Paragraph>

          <div className="score-display">
            <Progress
              type="circle"
              percent={Math.round(finalScore)}
              status={finalScore >= 70 ? 'success' : 'exception'}
              width={120}
            />
            <Text className="score-text">{Math.round(finalScore)}%</Text>
          </div>

          <Space direction="vertical" className="questions-review">
            <Title level={4}>Review Questions</Title>
            {userAnswers.map((q, i) => (
              <Card key={i} className={`review-question ${q.isCorrect ? 'correct' : 'incorrect'}`}>
                <Space align="start">
                  {q.isCorrect ? (
                    <CheckCircle size={24} className="correct-icon" />
                  ) : (
                    <XCircle size={24} className="incorrect-icon" />
                  )}
                  <div>
                    <Text strong>
                      Question {i + 1}: {q.question}
                    </Text>

                    {/* TRUE/FALSE review */}
                    {q.type === 'true-false' && (
                      <>
                        <Paragraph>
                          Your answer: <Text type={q.isCorrect ? 'success' : 'danger'}>{q.userAnswer}</Text>
                        </Paragraph>
                        {!q.isCorrect && (
                          <Paragraph>
                            Correct: <Text type="success">{q.correctAnswer}</Text>
                          </Paragraph>
                        )}
                      </>
                    )}

                    {/* MATCHING review */}
                    {q.type === 'matching' && (
                      <>
                        <Paragraph>Your matches:</Paragraph>
                        {Object.entries(q.userMatches).map(([term, def]) => (
                          <Text key={term}>
                            {term} → {def}
                            <br />
                          </Text>
                        ))}
                        {!q.isCorrect && (
                          <>
                            <Paragraph>Correct matches:</Paragraph>
                            {Object.entries(JSON.parse(q.correctAnswer)).map(([term, def]) => (
                              <Text key={term} type="success">
                                {term} → {def}
                                <br />
                              </Text>
                            ))}
                          </>
                        )}
                      </>
                    )}

                    {/* MCQ & WRITTEN */}
                    {q.type !== 'matching' && q.type !== 'true-false' && (
                      <>
                        <Paragraph>
                          Your answer: <Text type={q.isCorrect ? 'success' : 'danger'}>{q.userAnswer}</Text>
                        </Paragraph>
                        {!q.isCorrect && (
                          <Paragraph>
                            Correct: <Text type="success">{q.correctAnswer}</Text>
                          </Paragraph>
                        )}
                      </>
                    )}
                  </div>
                </Space>
              </Card>
            ))}
          </Space>

          <div className="action-buttons">
            <Button type="primary" onClick={handleRestart}>
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  /* ------------ Hiển thị câu hỏi ------------- */
  const q = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="test-container">
      <div className="progress-container">
        <Progress percent={progress} showInfo={false} status="active" />
        <Text>
          Question {currentIndex + 1} of {questions.length}
        </Text>
      </div>

      <Card className="question-card">
        <Title level={4}>{q.question}</Title>

        {/* TRUE / FALSE */}
        {q.type === 'true-false' && (
          <div className="true-false-section">
            <div className="true-false-content">
              <div className="tf-column">
                <Text strong>Term</Text>
                <div className="tf-text">{q.term}</div>
              </div>
              <div className="tf-column">
                <Text strong>Definition</Text>
                <div className="tf-text">{q.definition}</div>
              </div>
            </div>

            <div className="tf-answer-section">
              <Text className="tf-instruction">Select an answer:</Text>
              <div className="tf-buttons">
                {['True', 'False'].map((opt) => (
                  <Button
                    key={opt}
                    size="large"
                    className={`tf-button ${trueFalseAnswer === opt ? 'selected' : ''}`}
                    onClick={() => setTrueFalseAnswer(opt)}
                  >
                    {opt}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MULTIPLE CHOICE */}
        {q.type === 'multiple-choice' && (
          <RadioGroup onChange={(e) => setSelectedAnswer(e.target.value)} value={selectedAnswer} className="answer-options">
            <Space direction="vertical" className="radio-space">
              {q.options.map((opt, idx) => (
                <Radio key={idx} value={opt} className="answer-option">
                  {opt}
                </Radio>
              ))}
            </Space>
          </RadioGroup>
        )}

        {/* WRITTEN */}
        {q.type === 'written' && (
          <div className="written-answer-section">
            <TextArea
              value={writtenAnswer}
              onChange={(e) => setWrittenAnswer(e.target.value)}
              placeholder="Type your answer here..."
              rows={4}
              className="written-answer-input"
            />
          </div>
        )}

        {/* MATCHING */}
        {q.type === 'matching' && (
          <div className="matching-section">
            <div className="matching-instructions">
              <Text type="secondary">Select a term and then the correct definition to match them</Text>
            </div>
            <div className="matching-container">
              <div className="matching-column">
                <Title level={5}>Terms</Title>
                {q.matchingPairs.map((pair) => (
                  <Button
                    key={`left-${pair.id}`}
                    className={`matching-item ${matchingAnswers[pair.left] ? 'matched' : ''}`}
                    onClick={() => {
                      if (matchingAnswers[pair.left]) {
                        const next = { ...matchingAnswers };
                        delete next[pair.left];
                        setMatchingAnswers(next);
                      }
                    }}
                    block
                  >
                    {pair.left}
                    {matchingAnswers[pair.left] && <Text type="secondary"> → {matchingAnswers[pair.left]}</Text>}
                  </Button>
                ))}
              </div>

              <div className="matching-column">
                <Title level={5}>Definitions</Title>
                {q.matchingPairs.map((pair) => {
                  const isUsed = Object.values(matchingAnswers).includes(pair.right);
                  const awaitingTerm = Object.keys(matchingAnswers).find((k) => !matchingAnswers[k]);
                  return (
                    <Button
                      key={`right-${pair.id}`}
                      className={`matching-item ${isUsed ? 'used' : ''}`}
                      onClick={() => {
                        if (awaitingTerm) {
                          setMatchingAnswers((prev) => ({ ...prev, [awaitingTerm]: pair.right }));
                        } else {
                          const freeTerm = q.matchingPairs.find((p) => !matchingAnswers[p.left])?.left;
                          if (freeTerm) setMatchingAnswers((prev) => ({ ...prev, [freeTerm]: pair.right }));
                        }
                      }}
                      disabled={isUsed}
                      block
                    >
                      {pair.right}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <Button type="primary" onClick={handleNext} disabled={!canProceed()} className="next-button">
          {currentIndex === questions.length - 1 ? 'Finish' : 'Next'}
        </Button>
      </Card>
    </div>
  );
};

export default TestView;
