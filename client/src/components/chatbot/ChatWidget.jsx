/* eslint-disable */
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Headphones } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { startConversation, sendMessage, addLocalMessages } from '@/redux/slices/chatSlice';
import '../../styles/components/ChatBot.css';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const dispatch = useDispatch();
  const { conversationId, messages, isTyping, status, error } = useSelector((state) => state.chat);
  const AI_NAME = 'Quizzy';
  const GREETING_REGEX = /^(hi|hello|hey)\b/i;
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Khi mở chat lần đầu, gọi startConversation
  useEffect(() => {
    if (isOpen && !conversationId) {
      dispatch(startConversation());
    }
  }, [isOpen, conversationId, dispatch]);

  const handleSendMessage = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    if (GREETING_REGEX.test(trimmed.toLowerCase())) {
      dispatch(
        addLocalMessages([
          {
            id: Date.now().toString(),
            text: trimmed,
            isUser: true,
            timestamp: new Date().toISOString(),
          },
          {
            id: (Date.now() + 1).toString(),
            text: `Hi there! I'm ${AI_NAME}. How can I help you today?`,
            isUser: false,
            timestamp: new Date().toISOString(),
          },
        ]),
      );
      setInputValue('');
      return;
    }

    if (!conversationId) return; // wait until startConversation resolves
    dispatch(sendMessage({ conversationId, text: trimmed }));
    setInputValue('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chat-widget">
      <button onClick={() => setIsOpen(!isOpen)} className={`chat-button ${isOpen ? 'open' : ''}`}>
        {isOpen ? <X size={24} /> : <Headphones size={24} />}
      </button>

      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-content">
              <Headphones size={20} />
              <h3 className="chat-title">AI Support Assistant</h3>
            </div>
            <h3 className="chat-title">{AI_NAME}</h3>
          </div>

          <div className="chat-messages">
            {messages.map((message, idx) => (
              <div key={message.id || idx} className={`message ${message.isUser ? 'user' : 'ai'}`}>
                <div className="message-bubble">{message.text}</div>
              </div>
            ))}

            {isTyping && (
              <div className="typing-indicator">
                <div className="typing-bubble">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-container">
            <div className="chat-input-wrapper">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="chat-input"
                disabled={status === 'loading' || !conversationId}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping || !conversationId}
                className="send-button"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
          {error && <div className="chat-error">{error}</div>}
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
