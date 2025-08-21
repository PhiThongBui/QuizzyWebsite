import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Typography } from 'antd';
import {
  Home,
  BookOpen,
  Folder,
  Star,
  Clock,
  PlusCircle,
  FileText,
  Users,
  Settings,
  HelpCircle,
  BarChart2,
  Shield,
  MessageCircle,
  Edit,
  Newspaper,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSelector } from 'react-redux';
import { selectUser } from '@/redux/slices/userSlice';
import '@/styles/layout/Sidebar.css';

const { Sider } = Layout;
const { Text } = Typography;

const Sidebar = () => {
  const { isAuthenticated } = useAuth();
  const user = useSelector(selectUser);
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(true);

  // Auto collapse when route changes
  useEffect(() => {
    setCollapsed(true);
  }, [location.pathname]);

  if (!isAuthenticated) {
    return null; // Don't show sidebar for unauthenticated users
  }

  // Base menu items for students/teachers
  const baseMenuItems = [
    {
      key: '/dashboard',
      icon: <Home size={20} />,
      label: 'Home',
    },
    {
      key: 'study-sets',
      icon: <BookOpen size={20} />,
      label: 'Study Sets',
      children: [
        {
          key: '/sets/recent',
          label: 'Recent',
          icon: <Clock size={16} />,
        },
        {
          key: '/sets/created',
          label: 'Created by you',
          icon: <Star size={16} />,
        },
      ],
    },
    {
      key: 'folders',
      icon: <Folder size={20} />,
      label: 'Folders',
      children: [
        {
          key: '/folders/all',
          label: 'All Folders',
        },
        {
          key: '/folders/create',
          label: 'Create New Folder',
          icon: <PlusCircle size={16} />,
        },
      ],
    },
    {
      key: 'questions',
      icon: <MessageCircle size={20} />,
      label: 'Questions',
      children: [
        {
          key: '/questions/my-questions',
          label: 'My Questions',
          icon: <Edit size={16} />,
        },
        {
          key: '/questions/create',
          label: 'Create Questions',
          icon: <PlusCircle size={16} />,
        },
      ],
    },
    {
      key: '/help',
      icon: <HelpCircle size={20} />,
      label: 'Help Center',
    },
    {
      key: '/terms',
      icon: <FileText size={20} />,
      label: 'Terms & Policies',
    },
  ];

  // Content Creator specific menu items
  const contentCreatorMenuItems = [
    {
      key: '/creator/dashboard',
      icon: <Home size={20} />,
      label: 'Creator Dashboard',
    },
    {
      key: '/creator/terms-policies',
      icon: <FileText size={20} />,
      label: 'Terms & Policies',
    },
    {
      key: '/creator/ads-manager',
      icon: <Star size={20} />,
      label: 'Ads Manager',
    },
  ];

  // Supporter specific menu items
  const supporterMenuItems = [
    {
      key: '/supporter/dashboard',
      icon: <Home size={20} />,
      label: 'Support Dashboard',
    },
    {
      key: '/supporter/articles',
      icon: <Newspaper size={20} />,
      label: 'Articles Management',
    },
  ];

  // Admin specific menu items
  const adminMenuItems = [
    {
      key: '/admin/dashboard',
      icon: <BarChart2 size={20} />,
      label: 'Admin Dashboard',
    },
    {
      key: '/admin/users',
      icon: <Users size={20} />,
      label: 'Users Management',
    },
    {
      key: 'admin-settings',
      icon: <Settings size={20} />,
      label: 'Admin Settings',
      children: [
        {
          key: '/admin/settings/general',
          label: 'General Settings',
        },
        {
          key: '/admin/settings/security',
          label: 'Security',
          icon: <Shield size={16} />,
        },
      ],
    },
  ];

  // Determine which menu items to show based on user role
  let menuItems = [...baseMenuItems];

  if (user) {
    switch (user.role) {
      case 'content':
        menuItems = [...contentCreatorMenuItems];
        break;
      case 'support':
        menuItems = [...supporterMenuItems];
        break;
      case 'admin':
        menuItems = [...adminMenuItems];
        break;
      default:
        break;
    }
  }

  return (
    <Sider
      className="app-sidebar"
      width={220}
      collapsible
      collapsed={collapsed}
      onCollapse={(value) => setCollapsed(value)}
      breakpoint="lg"
      trigger={null}
    >
      <div className="sidebar-content">
        {/* Add a manual trigger button */}
        <div
          className="sidebar-trigger"
          onClick={() => setCollapsed(!collapsed)}
          style={{
            padding: '16px',
            cursor: 'pointer',
            textAlign: `${collapsed ? 'center' : 'end'}`,
          }}
        >
          {collapsed ? '☰' : '✕'}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          className="sidebar-menu"
        />

        {/* For content creator */}
        {user && user.role === 'content' && (
          <div className="create-set-button-container">
            <Button
              type="primary"
              icon={<PlusCircle size={16} />}
              onClick={() => navigate('/creator/terms-policies')}
              block
              className="create-set-button"
            >
              {!collapsed && <Text>Create Policy</Text>}
            </Button>
          </div>
        )}

        {/* For supporter */}
        {/* {user && user.role === 'support' && (
          <div className="create-set-button-container">
            <Button
              type="primary"
              icon={<PlusCircle size={16} />}
              onClick={() => navigate('/supporter/articles/create')}
              block
              className="create-set-button"
              style={{ marginBottom: '8px' }}
            >
              {!collapsed && <Text>Create Article</Text>}
            </Button>
            <Button
              type="default"
              icon={<HelpCircle size={16} />}
              onClick={() => navigate('/supporter/tickets/new')}
              block
              className="create-set-button"
            >
              {!collapsed && <Text>New Ticket</Text>}
            </Button>
          </div>
        )} */}
      </div>
    </Sider>
  );
};

export default Sidebar;
