/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Tabs,
  Row,
  Col,
  Card,
  Avatar,
  Button,
  Statistic,
  Space,
  Empty,
  Divider,
  Form,
  Input,
  Upload,
  message,
  Modal,
  DatePicker,
  Spin,
  Select,
  Progress,
  Table,
  Tag,
} from 'antd';
import {
  User,
  BookOpen,
  Users,
  Shield,
  BarChart3,
  Settings,
  AlertTriangle,
  TrendingUp,
  Database,
  Activity,
  Edit,
  Camera,
  LogOut,
  Key,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import moment from 'moment';
import '@/styles/components/profiles.css';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const AdminProfile = () => {
  const { user, logout, updateProfile, changePassword, uploadAvatar } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm] = Form.useForm();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for admin dashboard
  const [adminStats] = useState({
    totalUsers: 15420,
    activeUsers: 12350,
    totalStudySets: 45600,
    totalQuestions: 890,
    pendingReports: 23,
    systemHealth: 98.5,
    storageUsed: 75.2,
    dailyActiveUsers: 8540,
  });

  const [recentActivities] = useState([
    { id: 1, user: 'john_doe', action: 'Created study set', time: '2 minutes ago', type: 'create' },
    { id: 2, user: 'admin_system', action: 'User banned for violation', time: '15 minutes ago', type: 'ban' },
    { id: 3, user: 'jane_smith', action: 'Reported inappropriate content', time: '1 hour ago', type: 'report' },
    { id: 4, user: 'system_backup', action: 'Database backup completed', time: '2 hours ago', type: 'system' },
    { id: 5, user: 'content_creator', action: 'Published new article', time: '3 hours ago', type: 'content' },
  ]);

  const [userGrowth] = useState([
    { month: 'Jan', users: 12000 },
    { month: 'Feb', users: 13200 },
    { month: 'Mar', users: 14100 },
    { month: 'Apr', users: 14800 },
    { month: 'May', users: 15200 },
    { month: 'Jun', users: 15420 },
  ]);

  const [topUsers] = useState([
    { id: 1, name: 'Alice Johnson', studySets: 156, followers: 1240, status: 'active' },
    { id: 2, name: 'Bob Smith', studySets: 134, followers: 980, status: 'active' },
    { id: 3, name: 'Carol Wilson', studySets: 112, followers: 856, status: 'inactive' },
    { id: 4, name: 'David Brown', studySets: 98, followers: 720, status: 'active' },
    { id: 5, name: 'Eva Davis', studySets: 87, followers: 650, status: 'suspended' },
  ]);

  useEffect(() => {
    if (user && isEditing) {
      form.setFieldsValue({
        username: user.username,
        email: user.email,
        bio: user.bio || '',
        dob: user.dob ? moment(user.dob) : undefined,
      });
    }
  }, [user, isEditing, form]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSaveProfile = async (values) => {
    try {
      setLoading(true);
      const profileData = {
        username: values.username,
        bio: values.bio,
        dob: values.dob ? values.dob.format('YYYY-MM-DD') : undefined,
      };

      await updateProfile(profileData);
      message.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const showChangePasswordModal = () => {
    passwordForm.resetFields();
    setIsChangingPassword(true);
  };

  const handleChangePassword = async (values) => {
    try {
      setLoading(true);
      await changePassword(values.currentPassword, values.newPassword);
      message.success('Password changed successfully!');
      setIsChangingPassword(false);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to change password';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const uploadProps = {
    name: 'avatar',
    showUploadList: false,
    customRequest: async ({ file, onSuccess, onError }) => {
      try {
        setLoading(true);
        const response = await uploadAvatar(file);
        message.success(`${file.name} file uploaded successfully`);
        onSuccess(response, file);
        setLoading(false);
      } catch (error) {
        message.error(`${file.name} file upload failed.`);
        onError(error);
        setLoading(false);
      }
    },
  };

  const getActivityTypeTag = (type) => {
    const colors = {
      create: 'green',
      ban: 'red',
      report: 'orange',
      system: 'blue',
      content: 'purple',
    };
    return <Tag color={colors[type]}>{type.toUpperCase()}</Tag>;
  };

  const getUserStatusTag = (status) => {
    const colors = {
      active: 'green',
      inactive: 'default',
      suspended: 'red',
    };
    return <Tag color={colors[status]}>{status.toUpperCase()}</Tag>;
  };

  const topUsersColumns = [
    {
      title: 'User',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Study Sets',
      dataIndex: 'studySets',
      key: 'studySets',
    },
    {
      title: 'Followers',
      dataIndex: 'followers',
      key: 'followers',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getUserStatusTag(status),
    },
  ];

  return (
    <div className="profile-container admin-profile">
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card className="profile-card admin-card">
            {isEditing ? (
              <Form form={form} layout="vertical" onFinish={handleSaveProfile} className="profile-edit-form">
                <div className="avatar-upload">
                  <Avatar size={100} src={user?.avatar?.url} icon={<Shield />} className="profile-avatar" />
                  <Upload {...uploadProps}>
                    <Button
                      icon={loading ? <Spin size="small" /> : <Camera size={16} />}
                      shape="circle"
                      className="avatar-edit-button"
                      disabled={loading}
                    />
                  </Upload>
                </div>

                <Form.Item
                  name="username"
                  label="Username"
                  rules={[{ required: true, message: 'Please enter your username' }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Please enter your email' },
                    { type: 'email', message: 'Please enter a valid email' },
                  ]}
                  tooltip="You cannot change your email address."
                >
                  <Input disabled />
                </Form.Item>

                <Form.Item name="bio" label="Bio">
                  <Input.TextArea rows={4} maxLength={300} placeholder="Administrator notes" />
                </Form.Item>

                <Form.Item>
                  <Space>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      Save
                    </Button>
                    <Button onClick={() => setIsEditing(false)}>Cancel</Button>
                  </Space>
                </Form.Item>
              </Form>
            ) : (
              <div className="profile-info">
                <div className="avatar-section">
                  <Avatar size={100} src={user?.avatar?.url} icon={<User />} className="profile-avatar admin-avatar" />
                  <div className="user-badge">
                    <Shield size={16} />
                    <span>Administrator</span>
                  </div>
                </div>

                <div className="user-details">
                  <Title level={3}>{user?.username}</Title>
                  <Text type="secondary">{user?.email}</Text>
                </div>

                <Paragraph className="user-bio">
                  {user?.bio || 'System Administrator - Managing platform operations and user security.'}
                </Paragraph>
                <Divider />

                <div className="profile-actions">
                  <Button icon={<Edit size={16} />} onClick={handleEdit} block>
                    Edit Profile
                  </Button>
                  {user.loginType !== 'google' && (
                    <Button icon={<Key size={16} />} onClick={showChangePasswordModal} block>
                      Change Password
                    </Button>
                  )}
                  {/* <Button icon={<Settings size={16} />} onClick={() => navigate('/admin/settings')} block>
                    System Settings
                  </Button> */}
                  <Button icon={<LogOut size={16} />} onClick={handleLogout} danger block>
                    Log Out
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Tabs
            defaultActiveKey="overview"
            className="profile-tabs"
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key)}
          >
            <TabPane
              tab={
                <span>
                  <BarChart3 size={16} />
                  Overview
                </span>
              }
              key="overview"
            >
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Daily Active Users"
                      value={adminStats.dailyActiveUsers}
                      prefix={<TrendingUp size={16} />}
                      valueStyle={{ color: '#3f8600' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Study Sets"
                      value={adminStats.totalStudySets}
                      prefix={<BookOpen size={16} />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Storage Used"
                      value={adminStats.storageUsed}
                      suffix="%"
                      prefix={<Database size={16} />}
                      valueStyle={{ color: adminStats.storageUsed > 80 ? '#cf1322' : '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Open Reports"
                      value={adminStats.pendingReports}
                      prefix={<AlertTriangle size={16} />}
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </Card>
                </Col>
              </Row>

              <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col span={24}>
                  <Card title="System Health">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text>CPU Usage</Text>
                        <Progress percent={45} status="active" />
                      </div>
                      <div>
                        <Text>Memory Usage</Text>
                        <Progress percent={62} status="active" />
                      </div>
                      <div>
                        <Text>Storage</Text>
                        <Progress
                          percent={adminStats.storageUsed}
                          status={adminStats.storageUsed > 80 ? 'exception' : 'active'}
                        />
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>
            </TabPane>
          </Tabs>
        </Col>
      </Row>

      {/* Change Password Modal */}
      <Modal
        title="Change Password"
        open={isChangingPassword}
        onCancel={() => setIsChangingPassword(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            name="currentPassword"
            label="Current Password"
            rules={[{ required: true, message: 'Please enter your current password' }]}
          >
            <Input.Password placeholder="Enter your current password" />
          </Form.Item>

          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[
              { required: true, message: 'Please enter your new password' },
              { min: 8, message: 'Password must be at least 8 characters' },
            ]}
          >
            <Input.Password placeholder="Enter your new password" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm New Password"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Please confirm your new password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('The two passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm your new password" />
          </Form.Item>

          <Form.Item>
            <div style={{ textAlign: 'right' }}>
              <Space>
                <Button onClick={() => setIsChangingPassword(false)}>Cancel</Button>
                <Button type="primary" htmlType="submit" loading={loading}>
                  Change Password
                </Button>
              </Space>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminProfile;
