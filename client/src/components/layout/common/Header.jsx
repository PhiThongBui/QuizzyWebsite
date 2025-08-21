import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Button, Input, Dropdown, Avatar, Space, Typography } from 'antd';
import { BookOpen, Search as SearchIcon, User, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchQuery, clearSearchResults } from '@/redux/slices/searchSlice';
import { isRouterByRole } from '@/libs/utils/routerByRole';
import '@/styles/layout/common/Header.css';
import { ROLE } from '@/constant/ROLES';
import URI_FE from '@/constant/URI_FE';

const { Header } = Layout;
const { Search: AntSearch } = Input;
const { Text } = Typography;

const AppHeader = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const searchQuery = useSelector((state) => state.search.query);

  const searchParams = new URLSearchParams(location.search);
  const urlQuery = searchParams.get('q') || '';

  const [localSearchValue, setLocalSearchValue] = useState(urlQuery || searchQuery);

  useEffect(() => {
    setLocalSearchValue(urlQuery || searchQuery);
  }, [urlQuery, searchQuery]);

  useEffect(() => {
    if (!location.pathname.startsWith('/search')) {
      dispatch(clearSearchResults());
    }
  }, [location.pathname, dispatch]);

  const onSearch = (value) => {
    const trimmedValue = value.trim();
    if (trimmedValue) {
      dispatch(setSearchQuery(trimmedValue));
      navigate(`/search?q=${encodeURIComponent(trimmedValue)}`);
    }
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <User size={16} />,
      label: 'Profile',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'logout',
      icon: <LogOut size={16} />,
      label: 'Log out',
      onClick: () => {
        logout();
        navigate('/');
      },
    },
  ];

  return (
    <Header className="app-header">
      <div className="logo-container">
        <Link
          to={`${isAuthenticated ? isRouterByRole(user?.role) : '/'}`}
          className="logo"
          onClick={() => dispatch(clearSearchResults())}
        >
          <BookOpen size={24} />
          <span className="logo-text">Quizzy</span>
        </Link>
      </div>

      <div className="search-container">
        {(() => {
          const userRole = user?.role;
          const isLearnerType = [ROLE.ADMIN, ROLE.CONTENT, ROLE.SUPPORT].includes(userRole);
          const hasSearchAccess = userRole && isLearnerType;

          return hasSearchAccess ? null : (
            <AntSearch
              placeholder="Search for study sets, creators, or articles..."
              onSearch={onSearch}
              onChange={(e) => setLocalSearchValue(e.target.value)}
              value={localSearchValue}
              className="search-input"
              allowClear
              enterButton={<SearchIcon size={16} />}
            />
          );
        })()}
      </div>

      <div className="header-actions">
        {isAuthenticated ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div className="user-dropdown">
              <div className="avatar-username-wrapper">
                <Avatar src={user?.avatar?.url} alt={user?.username} className="user-avatar">
                  {user?.username?.charAt(0).toUpperCase()}
                </Avatar>
                <Text className="username-text ellipsis-text" ellipsis>
                  {user?.username}
                </Text>
              </div>
            </div>
          </Dropdown>
        ) : (
          <Space className="auth-buttons">
            <Button onClick={() => navigate(URI_FE.LOGIN)}>Log in</Button>
            <Button type="primary" onClick={() => navigate(URI_FE.REGISTER)}>
              Sign up
            </Button>
          </Space>
        )}
      </div>
    </Header>
  );
};

export default AppHeader;
