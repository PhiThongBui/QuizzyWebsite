/* eslint-disable */
import React from 'react';
import { Layout } from 'antd';

const { Footer: AntFooter } = Layout;

const Footer = () => {
  return (
    <AntFooter
      style={{
        textAlign: 'center',
        background: '#fff',
        padding: '12px 50px',
        position: 'absolute',
        bottom: 0,
        width: '100%',
        borderTop: '1px solid #f0f0f0',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>© 2025, Made with ❤️ by Quizzy Dashboard</div>
        <div>
          <a href="#" style={{ marginRight: '15px' }}>
            Dashboard
          </a>
          <a href="#" style={{ marginRight: '15px' }}>
            Tables
          </a>
          <a href="#" style={{ marginRight: '15px' }}>
            Billing
          </a>
          <a href="#">RTL</a>
        </div>
      </div>
    </AntFooter>
  );
};

export default Footer;
