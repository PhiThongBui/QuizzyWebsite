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
  List,
} from 'antd';
import {
  User,
  BookOpen,
  PenTool,
  FileText,
  Eye,
  Heart,
  TrendingUp,
  Calendar,
  Award,
  Edit,
  Camera,
  LogOut,
  Key,
  Plus,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import moment from 'moment';
import '@/styles/components/profiles.css';
import AdsAPI from '@/apis/auth/Ads';
import StaticPageAPI from '@/apis/auth/staticPage';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const ContentCreatorProfile = () => {
  const { user, logout, updateProfile, changePassword, uploadAvatar } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm] = Form.useForm();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for content creator dashboard
  const [creatorStats, setCreatorStats] = useState({
    totalContent: 0,
    totalViews: 0,
    totalLikes: 0,
    totalAds: 0,
    totalActive: 0,
    totalDrafts: 0,
    followers: 0,
    monthlyViews: 0,
    publishedThisMonth: 0,
    avgRating: 0,
    topPerformingContent: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [resTotalPolicies, resActivePolicies, resDraftPolicies, resTotalAds, resRecent] = await Promise.all([
          StaticPageAPI.getTotalPolicies(),
          StaticPageAPI.getTotalActivePolicies(),
          StaticPageAPI.getTotalDraftPolicies(),
          AdsAPI.getTotalAds(),
          StaticPageAPI.getRecent(),
        ]);

        setCreatorStats({
          totalContent: resTotalPolicies.result.totalPolicies || 0,
          totalAds: resTotalAds.result.total || 0,
          totalDrafts: resDraftPolicies.result.totalDraftPolicies || 0,
          totalActive: resActivePolicies.result.totalActivePolicies || 0,
          totalViews: 125420, // placeholder
          totalLikes: 8930, // placeholder
          followers: 2450,
          monthlyViews: 32540,
          publishedThisMonth: 0,
          avgRating: 4.7,
          topPerformingContent: 156,
        });

        setRecentContent(resRecent.result || []);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  const [recentContent, setRecentContent] = useState([]);

  // const [recentContent] = useState([
  //   {
  //     id: 1,
  //     title: 'Advanced JavaScript Concepts',
  //     type: 'Study Set',
  //     views: 2340,
  //     likes: 189,
  //     status: 'published',
  //     publishedAt: '2024-06-28',
  //     category: 'Programming',
  //   },
  //   {
  //     id: 2,
  //     title: 'React Hooks Deep Dive',
  //     type: 'Article',
  //     views: 1820,
  //     likes: 156,
  //     status: 'published',
  //     publishedAt: '2024-06-25',
  //     category: 'Frontend',
  //   },
  //   {
  //     id: 3,
  //     title: 'Database Design Principles',
  //     type: 'Study Set',
  //     views: 3100,
  //     likes: 245,
  //     status: 'published',
  //     publishedAt: '2024-06-22',
  //     category: 'Database',
  //   },
  //   {
  //     id: 4,
  //     title: 'Machine Learning Basics',
  //     type: 'Article',
  //     views: 890,
  //     likes: 67,
  //     status: 'draft',
  //     publishedAt: '2024-06-20',
  //     category: 'AI/ML',
  //   },
  //   {
  //     id: 5,
  //     title: 'CSS Grid Layout Guide',
  //     type: 'Study Set',
  //     views: 1560,
  //     likes: 134,
  //     status: 'published',
  //     publishedAt: '2024-06-18',
  //     category: 'CSS',
  //   },
  // ]);

  const [monthlyStats] = useState([
    { month: 'Jan', views: 28000, content: 12 },
    { month: 'Feb', views: 31000, content: 15 },
    { month: 'Mar', views: 29500, content: 14 },
    { month: 'Apr', views: 33000, content: 16 },
    { month: 'May', views: 35600, content: 19 },
    { month: 'Jun', views: 32540, content: 18 },
  ]);

  const [topContent] = useState([
    { id: 1, title: 'Complete Python Programming', views: 15420, likes: 890, type: 'Study Set' },
    { id: 2, title: 'Web Development Fundamentals', views: 12340, likes: 756, type: 'Article' },
    { id: 3, title: 'Data Structures & Algorithms', views: 11200, likes: 687, type: 'Study Set' },
    { id: 4, title: 'Modern JavaScript ES6+', views: 9870, likes: 543, type: 'Article' },
    { id: 5, title: 'React Component Patterns', views: 8920, likes: 498, type: 'Study Set' },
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

  const getStatusTag = (status) => {
    const colors = {
      active: 'green',
      draft: 'orange',
      review: 'blue',
    };
    return <Tag color={colors[status]}>{status.toUpperCase()}</Tag>;
  };

  const getTypeTag = (type) => {
    const colors = {
      privacy: 'blue',
      security: 'volcano',
      terms: 'red',
      cookies: 'cyan',
      accessibility: 'purple',
      // fallback default
      default: 'blue',
    };

    const lower = (type || '').toLowerCase();
    return <Tag color={colors[lower] || colors.default}>{type}</Tag>;
  };

  const topContentColumns = [
    {
      title: 'Content',
      dataIndex: 'title',
      key: 'title',
      render: (title, record) => (
        <div>
          <Text strong>{title}</Text>
          <br />
          {getTypeTag(record.type)}
        </div>
      ),
    },
    {
      title: 'Views',
      dataIndex: 'views',
      key: 'views',
      render: (views) => <Text>{views.toLocaleString()}</Text>,
    },
    {
      title: 'Likes',
      dataIndex: 'likes',
      key: 'likes',
      render: (likes) => <Text>{likes}</Text>,
    },
  ];

  return (
    <div className="profile-container content-profile">
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card className="profile-card content-card">
            {isEditing ? (
              <Form form={form} layout="vertical" onFinish={handleSaveProfile} className="profile-edit-form">
                <div className="avatar-upload">
                  <Avatar size={100} src={user?.avatar?.url} icon={<PenTool />} className="profile-avatar" />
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
                  <Input.TextArea
                    rows={4}
                    maxLength={300}
                    placeholder="Tell your audience about yourself and your expertise"
                  />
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
                  <Avatar size={100} src={user?.avatar?.url} icon={<User />} className="profile-avatar content-avatar" />
                  <div className="user-badge">
                    <PenTool size={16} />
                    <span>Content Creator</span>
                  </div>
                </div>

                <div className="user-info">
                  <Title level={3}>{user?.username}</Title>
                  <Text type="secondary">{user?.email}</Text>
                </div>

                <Paragraph className="user-bio">
                  {user?.bio ||
                    'Creating educational content to help others learn and grow. Passionate about sharing knowledge!'}
                </Paragraph>

                <div className="profile-stats">
                  <Row gutter={[16, 16]}>
                    <Col span={12}>
                      <Statistic title="Total Content" value={creatorStats.totalContent} />
                    </Col>
                    <Col span={12}>
                      <Statistic title="Total Ads" value={creatorStats.totalAds} />
                    </Col>
                    {/* <Col span={12}>
                      <Statistic title="Followers" value={creatorStats.followers} />
                    </Col>
                    <Col span={12}>
                      <Statistic title="Avg Rating" value={creatorStats.avgRating} suffix="/5" />
                    </Col> */}
                  </Row>
                </div>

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
                  <Button icon={<Plus size={16} />} onClick={() => navigate('/creator/terms-policies')} type="primary" block>
                    Create Term and Policy
                  </Button>
                  <Button icon={<Plus size={16} />} onClick={() => navigate('/creator/ads-manager')} type="primary" block>
                    Create Ads
                  </Button>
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
                  <TrendingUp size={16} />
                  Overview
                </span>
              }
              key="overview"
            >
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Active Content"
                      value={creatorStats.totalActive}
                      prefix={<Eye size={16} />}
                      valueStyle={{ color: '#3f8600' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Draft Content"
                      value={creatorStats.totalDrafts}
                      prefix={<Calendar size={16} />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Ads"
                      value={creatorStats.totalAds}
                      prefix={<Award size={16} />}
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </Card>
                </Col>
                {/* <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Achievement Score"
                      value={85}
                      suffix="/100"
                      prefix={<Award size={16} />}
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </Card>
                </Col> */}
              </Row>

              <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col span={24}>
                  <Card title="Content Performance">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text>Engagement Rate</Text>
                        <Progress percent={78} status="active" />
                      </div>
                      <div>
                        <Text>Content Quality Score</Text>
                        <Progress percent={92} status="active" />
                      </div>
                      <div>
                        <Text>Audience Growth</Text>
                        <Progress percent={65} status="active" />
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>
            </TabPane>

            <TabPane
              tab={
                <span>
                  <FileText size={16} />
                  My Content
                </span>
              }
              key="content"
            >
              <Card
                title="Recent Content"
                extra={
                  <Button type="primary" onClick={() => navigate('/creator/terms-policies')} icon={<Plus size={16} />}>
                    Create New
                  </Button>
                }
              >
                <List
                  dataSource={recentContent}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>{item.title}</span>
                            <Space>
                              {getTypeTag(item.category)}
                              {getStatusTag(item.status)}
                            </Space>
                          </div>
                        }
                        description={
                          <div>
                            <Text type="secondary">
                              {item.category} • Published: {moment(item.publishedAt).format('MMM DD, YYYY')}
                            </Text>
                            <br />
                            <Space>
                              <Text>
                                <Eye size={14} /> {item.views}
                              </Text>
                              <Text>
                                <Heart size={14} /> {item.likes}
                              </Text>
                            </Space>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </TabPane>

            {/* <TabPane
              tab={
                <span>
                  <Award size={16} />
                  Top Performance
                </span>
              }
              key="performance"
            >
              <Card title="Top Performing Content">
                <Table dataSource={topContent} columns={topContentColumns} pagination={false} size="small" />
              </Card>
            </TabPane> */}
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

export default ContentCreatorProfile;
