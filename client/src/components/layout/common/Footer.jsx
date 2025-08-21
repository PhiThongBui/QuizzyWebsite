import React from 'react';
import { Layout, Typography, Space, Divider } from 'antd';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import '@/styles/layout/common/Footer.css';

const { Footer } = Layout;
const { Text, Title } = Typography;

const AppFooter = () => {
  return (
    <Footer className="app-footer">
      <div className="footer-content">
        <div className="footer-section">
          <Title level={5}>Quizzy</Title>
          <Text style={{ color: '#888', marginRight: '20px' }}>Learn anything, anywhere</Text>
        </div>

        <div className="footer-section">
          <Title level={5}>Quizzy</Title>
          <ul className="footer-links">
            <li>
              <Link to="">About</Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <Title level={5}>Resources</Title>
          <ul className="footer-links">
            <li>
              <Link to="/help">Help Center</Link>
            </li>
            <li>
              <Link to="/terms">Terms and Policies</Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <Title level={5}>Language</Title>
          <ul className="footer-links">
            <li>
              <Link to="">English</Link>
            </li>
          </ul>
        </div>
      </div>

      <Divider className="footer-divider" />

      <div className="footer-bottom">
        <Text style={{ color: '#888' }}>© {new Date().getFullYear()} Quizzy Inc.</Text>
        <Space>
          <Link to="">
            <Space align="center">
              <Mail size={16} />
              <Text style={{ color: '#888' }}>Contact Us</Text>
            </Space>
          </Link>
        </Space>
      </div>
    </Footer>
  );
};

export default AppFooter;
