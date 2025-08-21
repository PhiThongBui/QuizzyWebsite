/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Typography, Button, Card, message } from 'antd';
import { Timer, RefreshCw } from 'lucide-react';
import '@/styles/components/MatchView.css';

const { Title, Text } = Typography;

const MatchView = ({ flashcards, onComplete }) => {
  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  // Initialize the game
  useEffect(() => {
    initializeGame();
  }, [flashcards]);

  // Timer logic
  useEffect(() => {
    let interval = null;

    if (isActive && !isComplete) {
      interval = setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 100);
    } else if (!isActive && interval) {
      clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isComplete, startTime]);

  // Check if game is complete
  useEffect(() => {
    if (matchedPairs === flashcards.length && flashcards.length > 0) {
      setIsActive(false);
      setIsComplete(true);
      onComplete(elapsedTime);
    }
  }, [matchedPairs, flashcards.length, elapsedTime, onComplete]);

  const initializeGame = () => {
    if (flashcards.length === 0) return;

    const terms = flashcards.map((card) => ({
      id: `term-${card.id}`,
      content: card.term,
      isMatched: false,
      isSelected: false,
      type: 'term',
      originalId: card.id,
    }));

    const definitions = flashcards.map((card) => ({
      id: `def-${card.id}`,
      content: card.definition,
      isMatched: false,
      isSelected: false,
      type: 'definition',
      originalId: card.id,
    }));

    // Combine and shuffle
    const allCards = [...terms, ...definitions].sort(() => Math.random() - 0.5);

    setCards(allCards);
    setMatchedPairs(0);
    setSelectedCard(null);
    setIsComplete(false);

    // Start the timer
    const now = Date.now();
    setStartTime(now);
    setElapsedTime(0);
    setIsActive(true);
  };

  const handleCardClick = (card) => {
    if (card.isMatched || card.isSelected) return;

    // Update the selected card
    const updatedCards = cards.map((c) => (c.id === card.id ? { ...c, isSelected: true } : c));

    if (!selectedCard) {
      // First card selection
      setSelectedCard(card);
      setCards(updatedCards);
    } else {
      // Second card selection - check for match
      setCards(updatedCards);

      // Check if the cards match (i.e., they have the same originalId but different types)
      if (selectedCard.originalId === card.originalId && selectedCard.type !== card.type) {
        // Match found
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === card.id || c.id === selectedCard.id ? { ...c, isMatched: true, isSelected: false } : c,
            ),
          );
          setMatchedPairs((prev) => prev + 1);
          setSelectedCard(null);
          message.success('Match found!');
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.id === card.id || c.id === selectedCard.id ? { ...c, isSelected: false } : c)),
          );
          setSelectedCard(null);
        }, 1000);
      }
    }
  };

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  return (
    <div className="match-game-container">
      <div className="match-header">
        <Title level={3}>Match Game</Title>
        <div className="match-stats">
          <div className="timer">
            <Timer size={18} />
            <Text>{formatTime(elapsedTime)}</Text>
          </div>
          <Button icon={<RefreshCw size={18} />} onClick={initializeGame} className="restart-button">
            Restart
          </Button>
        </div>
      </div>

      <div className="match-grid">
        {cards.map((card) => (
          <Card
            key={card.id}
            onClick={() => handleCardClick(card)}
            className={`match-card ${card.isSelected ? 'selected' : ''} ${card.isMatched ? 'matched' : ''}`}
          >
            {(card.isSelected || card.isMatched) && (
              <div className="card-content">
                <Text>{card.content}</Text>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MatchView;
