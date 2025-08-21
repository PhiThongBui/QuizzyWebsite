/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  List,
  Typography,
  Button,
  Space,
  Tag,
  Badge,
  Input,
  Select,
  Row,
  Col,
  Pagination,
  Empty,
  Spin,
  message,
  Flex,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  ReloadOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import {
  fetchAllQuestions,
  setFilters,
  clearFilters,
  selectQuestions,
  selectQuestionsError,
  selectQuestionsFilters,
  selectQuestionsPagination,
  selectQuestionsLoading,
} from '@/redux/slices/questionSlice';
import '../../styles/pages/learner/MyQuestions.css';
import { selectUser } from '@/redux/slices/userSlice';
import AdSlot from '@/components/AdSlot'; // <--- để hiển thị quảng cáo
import { usePageAds } from '@/hooks/usePageAds'; // <--- hook lấy ads theo trang

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

const MyQuestions = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux selectors
  const questions = useSelector(selectQuestions);
  const loading = useSelector(selectQuestionsLoading);
  const error = useSelector(selectQuestionsError);
  const filters = useSelector(selectQuestionsFilters);
  const pagination = useSelector(selectQuestionsPagination);

  // Local state
  const [searchValue, setSearchValue] = useState('');
  const [localFilters, setLocalFilters] = useState({
    status: 'all',
    category: '',
  });

  // Store ALL questions data for counting purposes
  const [allQuestionsData, setAllQuestionsData] = useState([]);

  // Get current user
  const currentUser = useSelector(selectUser);
  const { ads, loading: adsLoading } = usePageAds('my-questions');

  // Helper function to convert UI status to API status
  const getAPIStatusValue = (uiStatus) => {
    switch (uiStatus) {
      case 'open':
        return 'open,in-progress'; // Send both statuses to API
      case 'resolved':
        return 'resolved';
      case 'all':
      default:
        return 'all';
    }
  };

  // Fetch ALL data first to get accurate counts (similar to dashboard)
  const fetchAllQuestionsForCounting = async () => {
    if (!currentUser) return;

    try {
      const allFilters = {
        userId: currentUser._id,
        status: 'all',
        category: '',
        search: '',
        sortBy: 'createdAt',
        sortOrder: 'desc',
        page: 1,
        limit: 1000, // Get a large number to ensure we get all records
      };

      const result = await dispatch(fetchAllQuestions(allFilters));
      if (result.payload && result.payload.questions) {
        const allData = result.payload.questions;
        setAllQuestionsData(allData);
      }
    } catch (error) {
      console.error('Error fetching all questions for counting:', error);
    }
  };

  // Fetch questions on component mount and when filters change
  useEffect(() => {
    if (currentUser) {
      // First, fetch all questions to get accurate counts
      fetchAllQuestionsForCounting();

      // Then fetch filtered questions for display
      const queryFilters = {
        userId: currentUser._id,
        status: getAPIStatusValue(localFilters.status), // Use helper function
        category: localFilters.category,
        search: searchValue,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };

      dispatch(fetchAllQuestions(queryFilters));
    }
  }, [dispatch, currentUser, localFilters, searchValue]);

  // Handle search
  const handleSearch = (value) => {
    setSearchValue(value);
  };

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setLocalFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setSearchValue('');
    setLocalFilters({
      status: 'all',
      category: '',
    });
    dispatch(clearFilters());
  };

  // Handle pagination
  const handlePageChange = (page, pageSize) => {
    const queryFilters = {
      userId: currentUser._id,
      status: getAPIStatusValue(localFilters.status), // Use helper function
      category: localFilters.category,
      search: searchValue,
      page,
      limit: pageSize,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    };
    dispatch(fetchAllQuestions(queryFilters));
  };

  // Handle refresh
  const handleRefresh = () => {
    if (!currentUser) return;

    // Refresh both counting data and display data
    fetchAllQuestionsForCounting();

    const queryFilters = {
      userId: currentUser._id,
      status: getAPIStatusValue(localFilters.status), // Use helper function
      category: localFilters.category,
      search: searchValue,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    };
    dispatch(fetchAllQuestions(queryFilters));
  };

  // Navigate to create question
  const handleCreateQuestion = () => {
    navigate('/questions/create');
  };

  // Navigate to question detail
  const handleViewQuestion = (questionId) => {
    navigate(`/questions/${questionId}`);
  };

  // Get status badge - treat 'in-progress' as 'open' for user display
  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
      case 'in-progress': // Show in-progress as open for users
        return <Badge status="error" text="Open" />;
      case 'resolved':
        return <Badge status="success" text="Resolved" />;
      default:
        return <Badge status="default" text={status} />;
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Get priority text in English
  const getPriorityText = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'Urgent';
      case 'high':
        return 'High';
      case 'medium':
        return 'Medium';
      case 'low':
        return 'Low';
      default:
        return priority;
    }
  };

  if (error) {
    return (
      <div className="my-questions-container">
        <Card>
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Text type="danger">Error occurred while loading data: {error.message || 'Please try again later'}</Text>
            <br />
            <Button type="primary" onClick={handleRefresh} style={{ marginTop: '16px' }} icon={<ReloadOutlined />}>
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <Flex align="flex-start" justify="center" gap={100}>
      {/* Ad trái */}
      <AdSlot ad={ads[2]?.[0]} />

      <div style={{ flex: 1, maxWidth: 1100 }}>
        {/* GIỮ NGUYÊN className để không ảnh hưởng đến style */}
        <div className="my-questions-container">
          {/* Header */}
          <div className="my-questions-header">
            <Title level={2}>My Questions</Title>
            <Space>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateQuestion}>
                Create New Question
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={loading}>
                Refresh
              </Button>
            </Space>
          </div>

          {/* Filters */}
          <Card className="filters-card" style={{ marginBottom: 16 }}>
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <Search
                  placeholder="Search questions..."
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onSearch={handleSearch}
                  enterButton={
                    <Button
                      type="primary"
                      icon={<SearchOutlined />}
                      size="small"
                      style={{
                        height: '32px',
                        minWidth: '32px',
                        padding: '0 8px',
                      }}
                    />
                  }
                  allowClear
                  style={{ width: '100%', maxWidth: '300px' }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Select
                  placeholder="Status"
                  value={localFilters.status}
                  onChange={(value) => handleFilterChange('status', value)}
                  style={{ width: '100%' }}
                >
                  <Option value="all">All Status</Option>
                  <Option value="open">Open</Option>
                  <Option value="resolved">Resolved</Option>
                </Select>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Button
                  icon={<FilterOutlined />}
                  onClick={handleClearFilters}
                  disabled={searchValue === '' && localFilters.status === 'all' && localFilters.category === ''}
                  style={{ width: '100%' }}
                >
                  Clear Filters
                </Button>
              </Col>
              <Col xs={24} sm={12} md={4}>
                <Text type="secondary" style={{ fontSize: '14px' }}>
                  Total: {allQuestionsData.length} questions
                </Text>
              </Col>
            </Row>
          </Card>

          {/* Questions List */}
          <Card className="questions-list-card">
            <Spin spinning={loading}>
              {questions && questions.length > 0 ? (
                <>
                  <List
                    itemLayout="horizontal"
                    dataSource={questions}
                    renderItem={(question) => (
                      <List.Item
                        key={question._id}
                        style={{
                          padding: '16px 0',
                          borderBottom: '1px solid #f0f0f0',
                          alignItems: 'flex-start',
                        }}
                        actions={[
                          <Button
                            key="view"
                            type="link"
                            onClick={() => handleViewQuestion(question._id)}
                            style={{ padding: 0 }}
                          >
                            View Details
                          </Button>,
                        ]}
                      >
                        <List.Item.Meta
                          title={
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Link
                                to={`/questions/${question._id}`}
                                style={{
                                  fontWeight: '500',
                                  fontSize: '16px',
                                  color: '#1890ff',
                                  textDecoration: 'none',
                                  flex: 1,
                                }}
                              >
                                {question.title}
                              </Link>
                            </div>
                          }
                          description={
                            <Space direction="vertical" size={4} style={{ width: '100%' }}>
                              <Space split={<span style={{ color: '#222222ff' }}>•</span>} wrap>
                                <Text type="secondary" style={{ fontSize: '14px', color: '#222222ff' }}>
                                  ID: {question._id.slice(-8)}
                                </Text>
                                <Text type="secondary" style={{ fontSize: '14px', color: '#222222ff' }}>
                                  Email: {currentUser?.email || 'N/A'}
                                </Text>
                                <Text type="secondary" style={{ fontSize: '14px', color: '#222222ff' }}>
                                  Category: {question.category?.name || 'Uncategorized'}
                                </Text>
                              </Space>
                              <Space split={<span style={{ color: '#222222ff' }}>•</span>} wrap>
                                <Text type="secondary" style={{ fontSize: '14px', color: '#222222ff' }}>
                                  Created: {formatDate(question.createdAt)}
                                </Text>
                              </Space>
                              <div>{getStatusBadge(question.status)}</div>
                            </Space>
                          }
                        />
                      </List.Item>
                    )}
                  />

                  {/* Pagination */}
                  <div style={{ textAlign: 'center', marginTop: 24 }}>
                    <Pagination
                      current={pagination.currentPage}
                      total={pagination.totalQuestions}
                      pageSize={pagination.limit}
                      showSizeChanger
                      showQuickJumper
                      showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} questions`}
                      onChange={handlePageChange}
                      onShowSizeChange={(current, size) => handlePageChange(1, size)}
                      style={{ color: 'black' }}
                    />
                  </div>
                </>
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    // Show different messages based on whether filters are applied
                    searchValue || localFilters.status !== 'all' || localFilters.category
                      ? 'No data found with current filters'
                      : "You don't have any questions yet"
                  }
                >
                  {/* Only show create button if no filters are applied */}
                  {!searchValue && localFilters.status === 'all' && !localFilters.category && (
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateQuestion}>
                      Create your first question
                    </Button>
                  )}
                </Empty>
              )}
            </Spin>
          </Card>
        </div>
      </div>
      {/* Ad phải */}
      <AdSlot ad={ads[4]?.[0]} />
    </Flex>
  );
};

export default MyQuestions;
