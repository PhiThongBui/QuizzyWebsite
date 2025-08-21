/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Button, Card, Typography, Progress, Space, Flex, Radio } from 'antd';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import '@/styles/components/LearnView.css';
import { useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;
const { Group: RadioGroup } = Radio;

const LearnView = ({ flashcards, onComplete }) => {
  const [learnCards, setLearnCards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [phase, setPhase] = useState('question');
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [options, setOptions] = useState([]);
  const [progress, setProgress] = useState(0);
  const [answerCorrect, setAnswerCorrect] = useState(null);
  // const [confidence, setConfidence] = useState(null);
  // Initialize learn session
  useEffect(() => {
    if (flashcards.length > 0) {
      const initialLearnCards = flashcards.map((card) => ({
        ...card,
      }));

      setLearnCards(initialLearnCards);
      prepareCurrentCard(0, initialLearnCards);
    }
  }, [flashcards]);

  const prepareCurrentCard = (index, cards = learnCards) => {
    if (index >= cards.length) {
      onComplete();
      return;
    }

    const currentCard = cards[index];

    // Generate multiple choice options
    let allOptions = [currentCard.definition];

    // Add incorrect options from other cards
    const incorrectOptions = flashcards
      .filter((f) => f.id !== currentCard.id)
      .map((f) => f.definition)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    allOptions = [...allOptions, ...incorrectOptions].sort(() => Math.random() - 0.5);

    setOptions(allOptions);
    setCorrectAnswer(currentCard.definition);
    setPhase('question');
    setSelectedAnswer(null);
    setAnswerCorrect(null);
    // setConfidence(null);

    // Update progress
    const newProgress = (index / cards.length) * 100;
    setProgress(newProgress);
  };

  const handleSelectAnswer = (answer) => {
    setSelectedAnswer(answer);
  };

  const handleCheckAnswer = () => {
    if (!selectedAnswer) return;

    const isCorrect = selectedAnswer === correctAnswer;
    setAnswerCorrect(isCorrect);
    setPhase('answer');
  };

  // const handleConfidenceSelect = (value) => {
  //   setConfidence(value);
  // };

  const handleNextCard = () => {
    if (phase === 'question') {
      handleCheckAnswer();
      return;
    }

    // if (phase === 'answer') {
    //   setPhase('confidence');
    //   return;
    // }

    // Update card confidence based on answer correctness and confidence rating
    const updatedLearnCards = [...learnCards];
    const currentCard = updatedLearnCards[currentCardIndex];

    if (currentCard) {
      currentCard.lastReviewTime = Date.now();
      setLearnCards(updatedLearnCards);
    }

    // Move to next card
    const nextIndex = currentCardIndex + 1;
    setCurrentCardIndex(nextIndex);
    prepareCurrentCard(nextIndex, updatedLearnCards);
  };
  const handleRestart = () => {
    setCurrentCardIndex(0);
    prepareCurrentCard(0, learnCards);
  };

  if (currentCardIndex >= learnCards.length) {
    return (
      <div className="completion-container">
        <Title level={4}>Well done! Lesson completed.</Title>
        <Paragraph type="secondary">
          There are no questions available for this test. Please try a different configuration or come back later.
        </Paragraph>
        <Space>
          <Button type="primary" onClick={handleRestart}>
            Try Again
          </Button>
        </Space>
      </div>
    );
  }

  if (learnCards.length === 0) {
    return <Text>Loading learning session...</Text>;
  }

  const currentCard = learnCards[currentCardIndex];

  if (!currentCard) {
    return <Text>Loading next card...</Text>;
  }

  return (
    <div className="learn-container">
      <div className="progress-container">
        <Progress percent={progress} showInfo={false} status="active" />
        <Text>
          {currentCardIndex + 1} / {learnCards.length}
        </Text>
      </div>

      <Card className="learn-card">
        {phase === 'question' && (
          <>
            <Title level={4}>Definition of:</Title>
            <Title level={3} className="term-text">
              {currentCard.term}
            </Title>

            <RadioGroup
              onChange={(e) => handleSelectAnswer(e.target.value)}
              value={selectedAnswer}
              className="answer-options"
            >
              <Space direction="vertical" className="radio-space">
                {options.map((option, index) => (
                  <Radio key={index} value={option} className="answer-option">
                    {option}
                  </Radio>
                ))}
              </Space>
            </RadioGroup>

            <Button type="primary" onClick={handleNextCard} disabled={!selectedAnswer} className="check-button">
              Check
            </Button>
          </>
        )}

        {phase === 'answer' && (
          <>
            <div className={`answer-result ${answerCorrect ? 'correct' : 'incorrect'}`}>
              {answerCorrect ? (
                <CheckCircle size={50} className="result-icon" />
              ) : (
                <XCircle size={50} className="result-icon" />
              )}
              <Title level={3}>{answerCorrect ? 'Correct!' : 'Incorrect'}</Title>
            </div>

            <div className="answer-explanation">
              <Paragraph>
                <Text strong>Term:</Text> {currentCard.term}
              </Paragraph>
              <Paragraph>
                <Text strong>Correct definition:</Text> {correctAnswer}
              </Paragraph>
              {!answerCorrect && (
                <Paragraph>
                  <Text strong>Your answer:</Text> <Text type="danger">{selectedAnswer}</Text>
                </Paragraph>
              )}
            </div>

            <Button type="primary" onClick={handleNextCard} className="next-button" icon={<ArrowRight size={16} />}>
              Continue
            </Button>
          </>
        )}

        {/* {phase === 'confidence' && (
          <>
            <Title level={4}>How well did you know this?</Title>
            <Paragraph>Rate your confidence with this term:</Paragraph>

            <Flex vertical className="confidence-buttons">
              <Button
                className={`confidence-btn low ${confidence === 'low' ? 'selected' : ''}`}
                onClick={() => handleConfidenceSelect('low')}
              >
                Not well at all
              </Button>
              <Button
                className={`confidence-btn medium ${confidence === 'medium' ? 'selected' : ''}`}
                onClick={() => handleConfidenceSelect('medium')}
              >
                Somewhat well
              </Button>
              <Button
                className={`confidence-btn high ${confidence === 'high' ? 'selected' : ''}`}
                onClick={() => handleConfidenceSelect('high')}
              >
                Very well
              </Button>
            </Flex>

            <Button type="primary" onClick={handleNextCard} disabled={!confidence} className="next-button">
              {currentCardIndex === learnCards.length - 1 ? 'Finish' : 'Next'}
            </Button>
          </>
        )} */}
      </Card>
    </div>
  );
};

export default LearnView;
