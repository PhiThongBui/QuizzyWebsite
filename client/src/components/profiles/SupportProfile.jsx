/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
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
  Badge,
  Alert,
} from 'antd';
import {
  User,
  MessageCircle,
  HelpCircle,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  TrendingDown,
  MessageSquare,
  PhoneCall,
  Mail,
  Edit,
  Camera,
  LogOut,
  Key,
  Search,
  RefreshCw,
} from 'lucide-react';
import {
  selectTopIssues,
  selectFetchingTopIssues,
  selectTopIssuesError,
  fetchTopIssues,
  // Thêm các selector cho thống kê
  selectQuestions,
  selectQuestionsStats,
  selectQuestionsLoading,
  selectQuestionsError,
  fetchAllQuestions,
} from '@/redux/slices/questionSlice';
import { useAuth } from '@/contexts/AuthContext';
import moment from 'moment';
import '@/styles/components/profiles.css';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const SupportProfile = () => {
  const { user, logout, updateProfile, changePassword, uploadAvatar } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux selectors
  const topIssuesFromRedux = useSelector(selectTopIssues);
  const isLoadingTopIssues = useSelector(selectFetchingTopIssues);
  const topIssuesError = useSelector(selectTopIssuesError);

  // Thêm selectors cho thống kê từ dashboard
  const questions = useSelector(selectQuestions);
  const statsFromRedux = useSelector(selectQuestionsStats);
  const questionsLoading = useSelector(selectQuestionsLoading);
  const questionsError = useSelector(selectQuestionsError);

  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm] = Form.useForm();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('analysis');

  // State để lưu thống kê đã tính toán
  const [calculatedStats, setCalculatedStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    resolvedTickets: 0,
    inProgressTickets: 0,
    avgResponseTime: 0,
    satisfactionRate: 94.5, // Giá trị mặc định
    pendingReview: 0,
    escalatedIssues: 0,
    knowledgeBaseArticles: 167, // Giá trị mặc định
    resolvedToday: 0,
  });

  // Hàm tính toán thống kê từ dữ liệu questions
  const calculateStatsFromQuestions = (questionsData) => {
    if (!questionsData || questionsData.length === 0) {
      return {
        totalTickets: 0,
        openTickets: 0,
        resolvedTickets: 0,
        inProgressTickets: 0,
        avgResponseTime: 0,
        resolvedToday: 0,
        pendingReview: 0,
        escalatedIssues: 0,
      };
    }

    const today = moment().startOf('day');

    const stats = {
      totalTickets: questionsData.length,
      openTickets: questionsData.filter((q) => q.status === 'open').length,
      resolvedTickets: questionsData.filter((q) => q.status === 'resolved').length,
      inProgressTickets: questionsData.filter((q) => q.status === 'in-progress').length,
      resolvedToday: questionsData.filter((q) => q.status === 'resolved' && moment(q.updatedAt).isSame(today, 'day')).length,
      pendingReview: questionsData.filter((q) => q.status === 'pending-review').length,
      escalatedIssues: questionsData.filter((q) => q.priority === 'high' && q.status === 'open').length,
    };

    // Tính avg response time
    const resolvedQuestions = questionsData.filter((q) => q.status === 'resolved');
    if (resolvedQuestions.length > 0) {
      const totalResponseTime = resolvedQuestions.reduce((total, question) => {
        const createdAt = moment(question.createdAt);
        const resolvedAt = moment(question.updatedAt);
        const responseTime = resolvedAt.diff(createdAt, 'hours', true);
        return total + responseTime;
      }, 0);
      stats.avgResponseTime = (totalResponseTime / resolvedQuestions.length).toFixed(1);
    } else {
      stats.avgResponseTime = 0;
    }

    return stats;
  };

  // Fetch tất cả questions để tính thống kê
  const fetchAllQuestionsForStats = async () => {
    try {
      const allFilters = {
        status: 'all',
        priority: '',
        category: '',
        search: '',
        assignedTo: '',
        userId: '',
        sortBy: 'lastUpdated',
        sortOrder: 'desc',
        page: 1,
        limit: 1000, // Lấy nhiều để đảm bảo có đầy đủ dữ liệu
      };

      const result = await dispatch(fetchAllQuestions(allFilters));

      if (result.payload && result.payload.questions) {
        const calculatedStatsData = calculateStatsFromQuestions(result.payload.questions);

        // Kết hợp với stats từ Redux nếu có
        const combinedStats = {
          ...calculatedStatsData,
          satisfactionRate: statsFromRedux?.satisfactionRate || 94.5,
          knowledgeBaseArticles: statsFromRedux?.knowledgeBaseArticles || 167,
        };

        setCalculatedStats(combinedStats);
      }
    } catch (error) {
      console.error('Error fetching questions for stats:', error);
      // Sử dụng stats từ Redux làm fallback
      if (statsFromRedux) {
        setCalculatedStats({
          totalTickets: statsFromRedux.totalTickets || 0,
          openTickets: statsFromRedux.openTickets || 0,
          resolvedTickets: statsFromRedux.resolvedTickets || 0,
          inProgressTickets: statsFromRedux.inProgressTickets || 0,
          avgResponseTime: statsFromRedux.avgResponseTime || 0,
          satisfactionRate: statsFromRedux.satisfactionRate || 94.5,
          resolvedToday: statsFromRedux.resolvedToday || 0,
          pendingReview: statsFromRedux.pendingReview || 0,
          escalatedIssues: statsFromRedux.escalatedIssues || 0,
          knowledgeBaseArticles: statsFromRedux.knowledgeBaseArticles || 167,
        });
      }
    }
  };

  // Fallback data nếu Redux chưa có dữ liệu
  const fallbackTopIssues = [
    { id: 1, subcategory: 'Password Reset Problems', count: 78, category: 'Account' },
    { id: 2, subcategory: 'Payment & Billing Issues', count: 56, category: 'Payment' },
    { id: 3, subcategory: 'Study Set Access Problems', count: 45, category: 'Access' },
    { id: 4, subcategory: 'Mobile App Crashes', count: 34, category: 'Technical' },
    { id: 5, subcategory: 'Export Feature Errors', count: 28, category: 'Features' },
  ];

  const getCategoryColor = (categoryName) => {
    const colorMap = {
      Account: '#FF8A52',
      'Learning Sets': '#3CCFCF',
      'Study Modes': '#4257B2',
      'Search & Discover': '#FFCD1F',
      'Collaboration & Sharing': '#34C759',
      'General Support': '#FF6B81',
      Payment: '#FA8C16',
      Access: '#13C2C2',
      Technical: '#722ED1',
      Features: '#52C41A',
    };

    return colorMap[categoryName] || '#999999';
  };

  // Sử dụng dữ liệu từ Redux hoặc fallback
  const topIssues = topIssuesFromRedux && topIssuesFromRedux.length > 0 ? topIssuesFromRedux : fallbackTopIssues;

  // Fetch dữ liệu khi component mount
  useEffect(() => {
    // Fetch top issues
    dispatch(fetchTopIssues());

    // Fetch questions data để tính thống kê
    fetchAllQuestionsForStats();
  }, [dispatch]);

  // Update stats khi có dữ liệu mới từ Redux
  useEffect(() => {
    if (questions && questions.length > 0) {
      const newStats = calculateStatsFromQuestions(questions);
      setCalculatedStats((prev) => ({
        ...prev,
        ...newStats,
        satisfactionRate: statsFromRedux?.satisfactionRate || prev.satisfactionRate,
        knowledgeBaseArticles: statsFromRedux?.knowledgeBaseArticles || prev.knowledgeBaseArticles,
      }));
    }
  }, [questions, statsFromRedux]);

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

  const handleRefreshTopIssues = () => {
    dispatch(fetchTopIssues());
  };

  const handleRefreshStats = () => {
    fetchAllQuestionsForStats();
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

  const topIssuesColumns = [
    {
      title: 'Issue Type',
      dataIndex: 'subcategory',
      key: 'subcategory',
      render: (subcategory) => <Text strong>{subcategory}</Text>,
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (category) => <Tag color={getCategoryColor(category)}>{category}</Tag>,
    },
    {
      title: 'Count',
      dataIndex: 'count',
      key: 'count',
      render: (count) => <Badge count={count} style={{ backgroundColor: '#52c41a' }} overflowCount={999} />,
    },
  ];

  // Render Top Issues với error handling
  const renderTopIssuesTable = () => {
    if (topIssuesError) {
      return (
        <Alert
          message="Error Loading Top Issues"
          description={topIssuesError}
          type="error"
          action={
            <Button size="small" danger onClick={handleRefreshTopIssues}>
              Retry
            </Button>
          }
          showIcon
        />
      );
    }

    if (isLoadingTopIssues) {
      return (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text type="secondary">Loading top issues...</Text>
          </div>
        </div>
      );
    }

    if (!topIssues || topIssues.length === 0) {
      return (
        <Empty description="No top issues data available" image={Empty.PRESENTED_IMAGE_SIMPLE}>
          <Button type="primary" onClick={handleRefreshTopIssues}>
            Refresh Data
          </Button>
        </Empty>
      );
    }

    return <Table dataSource={topIssues} columns={topIssuesColumns} pagination={false} size="small" rowKey="id" />;
  };

  return (
    <div className="profile-container support-profile">
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card className="profile-card support-card">
            {isEditing ? (
              <Form form={form} layout="vertical" onFinish={handleSaveProfile} className="profile-edit-form">
                <div className="avatar-upload">
                  <Avatar size={100} src={user?.avatar?.url} icon={<HelpCircle />} className="profile-avatar" />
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
                  <Input.TextArea rows={4} maxLength={300} placeholder="Support team member - helping users succeed" />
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
                  <Avatar size={100} src={user?.avatar?.url} icon={<User />} className="profile-avatar support-avatar" />
                  <div className="user-badge">
                    <MessageCircle size={16} />
                    <span>Support Specialist</span>
                  </div>
                </div>

                <Title level={3} className="username">
                  {user?.username}
                </Title>
                <Text type="secondary" className="email">
                  {user?.email}
                </Text>

                <Paragraph className="user-bio">
                  {user?.bio || 'Dedicated support specialist helping users resolve issues and improve their experience.'}
                </Paragraph>

                <div className="profile-stats">
                  <Row gutter={[16, 16]}>
                    <Col span={12}>
                      <Statistic title="Total Tickets" value={calculatedStats.totalTickets} loading={questionsLoading} />
                    </Col>
                    <Col span={12}>
                      <Statistic title="Resolved Today" value={calculatedStats.resolvedToday} loading={questionsLoading} />
                    </Col>
                    <Col span={12}>
                      <Statistic
                        title="Avg Response"
                        value={calculatedStats.avgResponseTime}
                        suffix="h"
                        loading={questionsLoading}
                      />
                    </Col>
                    <Col span={12}>
                      <Statistic title="Open Tickets" value={calculatedStats.openTickets} loading={questionsLoading} />
                    </Col>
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
                  <Button
                    icon={<MessageCircle size={16} />}
                    onClick={() => navigate('/supporter/dashboard')}
                    type="primary"
                    block
                  >
                    View Tickets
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
            defaultActiveKey="analysis"
            className="profile-tabs"
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key)}
          >
            {/* <TabPane
              tab={
                <span>
                  <MessageCircle size={16} />
                  Overview
                </span>
              }
              key="overview"
            >
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Tickets"
                      value={calculatedStats.totalTickets}
                      prefix={<MessageSquare size={16} />}
                      valueStyle={{ color: '#1890ff' }}
                      loading={questionsLoading}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Pending Review"
                      value={calculatedStats.pendingReview}
                      prefix={<Clock size={16} />}
                      valueStyle={{ color: '#fa8c16' }}
                      loading={questionsLoading}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Escalated"
                      value={calculatedStats.escalatedIssues}
                      prefix={<AlertTriangle size={16} />}
                      valueStyle={{ color: '#f5222d' }}
                      loading={questionsLoading}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="KB Articles"
                      value={calculatedStats.knowledgeBaseArticles}
                      prefix={<HelpCircle size={16} />}
                      valueStyle={{ color: '#52c41a' }}
                    />
                  </Card>
                </Col>
              </Row>

              <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col span={24}>
                  <Card 
                    title="Performance Metrics"
                    extra={
                      <Button 
                        icon={<RefreshCw size={16} />} 
                        onClick={handleRefreshStats}
                        loading={questionsLoading}
                        size="small"
                      >
                        Refresh
                      </Button>
                    }
                  >
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text>Response Time (Target: &lt;4h)</Text>
                        <Progress 
                          percent={Math.min(Math.round(((4 - parseFloat(calculatedStats.avgResponseTime)) / 4) * 100), 100)} 
                          status="active" 
                        />
                      </div>
                      <div>
                        <Text>Customer Satisfaction</Text>
                        <Progress percent={calculatedStats.satisfactionRate} status="active" />
                      </div>
                      <div>
                        <Text>Resolution Rate</Text>
                        <Progress 
                          percent={calculatedStats.totalTickets > 0 ? 
                            Math.round((calculatedStats.resolvedTickets / calculatedStats.totalTickets) * 100) : 0
                          } 
                          status="active" 
                        />
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>

              {questionsError && (
                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                  <Col span={24}>
                    <Alert
                      message="Error Loading Statistics"
                      description={questionsError}
                      type="error"
                      action={
                        <Button size="small" danger onClick={handleRefreshStats}>
                          Retry
                        </Button>
                      }
                      showIcon
                    />
                  </Col>
                </Row>
              )}
            </TabPane> */}

            <TabPane
              tab={
                <span>
                  <TrendingDown size={16} />
                  Issue Analysis
                </span>
              }
              key="analysis"
            >
              <Card
                title="Top Issues This Month"
                extra={
                  <Button
                    icon={<RefreshCw size={16} />}
                    onClick={handleRefreshTopIssues}
                    loading={isLoadingTopIssues}
                    size="small"
                  >
                    Refresh
                  </Button>
                }
              >
                {renderTopIssuesTable()}
              </Card>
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

export default SupportProfile;
