/* eslint-disable */
import React from 'react';
import { Menu, Layout } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  TableOutlined,
  CreditCardOutlined,
  RetweetOutlined,
  UserOutlined,
  LoginOutlined,
  UserAddOutlined,
} from '@ant-design/icons';

const { Sider } = Layout;

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Xác định key được chọn dựa trên đường dẫn hiện tại
  const getSelectedKey = () => {
    const path = location.pathname;
    if (path === '/') return 'dashboard';
    if (path === '/users') return 'users';
    return '';
  };

  return (
    <Sider width={250} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
      <div style={{ padding: '16px', display: 'flex', alignItems: 'center' }}>
        <DashboardOutlined style={{ fontSize: '24px', marginRight: '10px' }} />
        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>Quizzy Dashboard</span>
      </div>

      <Menu
        mode="inline"
        selectedKeys={[getSelectedKey()]}
        style={{ borderRight: 0 }}
        onClick={({ key }) => {
          switch (key) {
            case 'dashboard':
              navigate('/admin/dashboard');
              break;
            case 'users':
              navigate('/admin/users');
              break;
            default:
              // Xử lý các trường hợp khác nếu cần
              break;
          }
        }}
        items={[
          {
            key: 'dashboard',
            icon: <DashboardOutlined />,
            label: 'Dashboard',
          },
          {
            key: 'users',
            icon: <TableOutlined />,
            label: 'Users',
          },
          {
            type: 'divider',
          },
          {
            key: 'account',
            label: 'ACCOUNT PAGES',
            type: 'group',
          },
          {
            key: 'profile',
            icon: <UserOutlined />,
            label: 'Profile',
          },
          {
            key: 'signin',
            icon: <LoginOutlined />,
            label: 'Sign In',
          },
          {
            key: 'signup',
            icon: <UserAddOutlined />,
            label: 'Sign Up',
          },
        ]}
      />
    </Sider>
  );
};

export default Navbar;
