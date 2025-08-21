/* eslint-disable */
import React from 'react';
import { Spin, Typography } from 'antd';
import '@/styles/components/SessionLoader.css';

const { Text } = Typography;

const SessionLoader = ({ message = 'Initializing study session...', size = 'large' }) => {
  return (
    <div className="session-loader-container">
      <div className="session-loader-content">
        <Spin size={size} />
        <Text className="session-loader-text">{message}</Text>
      </div>
    </div>
  );
};

export default SessionLoader;
