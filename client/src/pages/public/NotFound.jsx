/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Typography, Space } from 'antd';
import '../../styles/pages/public/NotFound.css';
import { Home, Search, ArrowLeft, RefreshCw, BookOpen, Brain, Target, Lightbulb } from 'lucide-react';

const { Title, Text } = Typography;

const NotFound = () => {
  const [clickCount, setClickCount] = useState(0);
  const [floatingElements, setFloatingElements] = useState([]);

  useEffect(() => {
    const elements = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
    }));
    setFloatingElements(elements);
  }, []);

  const handleEasterEgg = () => {
    setClickCount((prev) => prev + 1);
  };

  const handleGoHome = () => {
    // Navigate to home page
    window.location.href = '/';
  };

  const handleSearch = () => {
    // Navigate to search page
    window.location.href = '/search';
  };

  const handleGoBack = () => {
    window.history.back();
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  const messages = [
    'This page is taking extra classes! 📚',
    '404: Not found, but the learning spirit is still here! 🎯',
    'The website is studying... 🧠',
    "Error 404: Let's explore new knowledge together! 💡",
    'This page is on a study break! ☕',
  ];

  const currentMessage = messages[clickCount % messages.length];

  return (
    <div className="notfound-page-container">
      <div className="notfound-background-pattern">
        <div className="notfound-grid-pattern"></div>
      </div>

      {floatingElements.map((element) => (
        <div
          key={element.id}
          className="notfound-floating-element"
          style={{
            left: `${element.x}%`,
            top: `${element.y}%`,
            animationDelay: `${element.delay}s`,
          }}
        >
          {element.id % 4 === 0 && (
            <BookOpen style={{ width: '32px', height: '32px', color: '#60A5FA' }} className="notfound-animate-float" />
          )}
          {element.id % 4 === 1 && (
            <Brain style={{ width: '32px', height: '32px', color: '#818CF8' }} className="notfound-animate-float" />
          )}
          {element.id % 4 === 2 && (
            <Target style={{ width: '32px', height: '32px', color: '#3B82F6' }} className="notfound-animate-float" />
          )}
          {element.id % 4 === 3 && (
            <Lightbulb style={{ width: '32px', height: '32px', color: '#6366F1' }} className="notfound-animate-float" />
          )}
        </div>
      ))}

      <div className="notfound-main-content">
        <div className="notfound-error-section">
          <div className="notfound-interactive-404" onClick={handleEasterEgg}>
            <h1 className="notfound-error-text">
              <span className="notfound-gradient-text">404</span>
            </h1>
            {clickCount > 0 && <div className="notfound-click-counter">{clickCount} clicks</div>}
          </div>
        </div>

        <div className="notfound-message-section">
          <div className="notfound-message-box">
            <h2 className="notfound-message-title">{currentMessage}</h2>
            <p className="notfound-message-text">
              Don't worry! Every error is a lesson. Let's go back and continue our learning journey! 🚀
            </p>
          </div>
        </div>

        <div className="notfound-action-buttons">
          <button className="notfound-primary-button" onClick={handleGoHome}>
            <Home style={{ width: '20px', height: '20px' }} className="notfound-button-icon" />
            <span>Go Home</span>
          </button>
          {/* <button className="notfound-secondary-button" onClick={handleSearch}>
            <Search style={{ width: '20px', height: '20px' }} className="notfound-button-icon" />
            <span>Search</span>
          </button> */}
        </div>

        <div className="notfound-quick-actions">
          <button className="notfound-quick-action" onClick={handleGoBack}>
            <ArrowLeft style={{ width: '16px', height: '16px' }} className="notfound-action-icon" />
            <span>Go Back</span>
          </button>
          <button className="notfound-quick-action" onClick={handleRefresh}>
            <RefreshCw style={{ width: '16px', height: '16px' }} className="notfound-action-icon" />
            <span>Refresh</span>
          </button>
        </div>
      </div>
      <div className="notfound-decorative-elements">
        <div
          className="notfound-decorative-circle"
          style={{
            top: '25%',
            left: '16.666%',
            width: '128px',
            height: '128px',
            backgroundColor: 'rgba(147, 197, 253, 0.3)',
          }}
        ></div>
        <div
          className="notfound-decorative-circle"
          style={{
            top: '50%',
            right: '16.666%',
            width: '96px',
            height: '96px',
            backgroundColor: 'rgba(165, 180, 252, 0.3)',
          }}
        ></div>
        <div
          className="notfound-decorative-circle"
          style={{
            bottom: '25%',
            left: '33.333%',
            width: '160px',
            height: '160px',
            backgroundColor: 'rgba(191, 219, 254, 0.4)',
          }}
        ></div>
      </div>
    </div>
  );
};

export default NotFound;
