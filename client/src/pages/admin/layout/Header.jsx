/* eslint-disable */
import React from 'react';
import { Layout, Input, Button, Badge, Dropdown, Space } from 'antd';
import { SearchOutlined, SettingOutlined, BellOutlined, UserOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';

const { Header: AntHeader } = Layout;

const Header = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);

  console.log(user);

  const items = [
    {
      key: '1',
      label: 'Profile',
    },
    {
      key: '2',
      label: 'Settings',
    },
    {
      key: '3',
      label: 'Logout',
    },
  ];

  return (
    <AntHeader
      style={{
        background: '#fff',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #f0f0f0',
        height: '64px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ marginRight: '15px' }}>
          <span>Pages / </span>
          <span style={{ fontWeight: 'bold' }}>Dashboard</span>
        </div>
        <h2 style={{ margin: 0 }}>Dashboard</h2>
      </div>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Dropdown menu={{ items }} placement="bottomRight">
          <Button type="text">
            {user ? (
              <span>
                Xin chào <b>{user?.username}</b>
              </span>
            ) : (
              <Space>
                <UserOutlined />
                Sign In
              </Space>
            )}
          </Button>
        </Dropdown>
      </div>
    </AntHeader>
  );
};

export default Header;
