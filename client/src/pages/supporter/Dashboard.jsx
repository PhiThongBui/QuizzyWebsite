/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, Row, Col, Statistic, List, Typography, Button, Space, Tag, Badge, Avatar, Tabs, Input } from 'antd';
import {
  TeamOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  UserOutlined,
  SearchOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import {
  fetchAllQuestions,
  setFilters,
  clearFilters,
  selectQuestions,
  selectQuestionsError,
  selectQuestionsStats,
  selectQuestionsFilters,
  selectQuestionsPagination,
  selectQuestionsLoading,
} from '@/redux/slices/questionSlice';
import '@/styles/pages/supporter/Dashboard.css';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Search } = Input;

const SupporterDashboard = () => {
  const dispatch = useDispatch();

  // Redux selectors with fallback values and better error handling
  const questions = useSelector(selectQuestions);

  const loading = useSelector(selectQuestionsLoading);
  const error = useSelector(selectQuestionsError);
  const stats = useSelector(
    selectQuestionsStats || {
      totalTickets: 0,
      openTickets: 0,
      resolvedTickets: 0,
      avgResponseTime: 0,
    },
  );
  const filters = useSelector(
    selectQuestionsFilters || {
      status: 'all',
      priority: '',
      category: '',
      search: '',
      assignedTo: '',
      userId: '',
      sortBy: 'lastUpdated',
      sortOrder: 'desc',
    },
  );
  const pagination = useSelector(
    selectQuestionsPagination || {
      currentPage: 1,
      totalPages: 1,
      totalQuestions: 0,
      limit: 10,
      hasNextPage: false,
      hasPrevPage: false,
    },
  );

  // Local state
  const [activeTab, setActiveTab] = useState('all');
  const [searchValue, setSearchValue] = useState('');

  // Store ALL questions data for counting purposes - this will hold complete data
  const [allQuestionsData, setAllQuestionsData] = useState([]);
  // Store status counts separately to ensure consistency
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    open: 0,
    'in-progress': 0,
    resolved: 0,
  });

  // Fetch ALL data first to get accurate counts
  const fetchAllQuestionsForCounting = async () => {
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
        limit: 1000, // Get a large number to ensure we get all records
      };

      // Dispatch để lấy tất cả questions
      const result = await dispatch(fetchAllQuestions(allFilters));

      if (result.payload && result.payload.questions) {
        const allData = result.payload.questions;
        setAllQuestionsData(allData);

        // Tính toán số lượng cho từng status
        const counts = {
          all: allData.length,
          open: allData.filter((q) => q.status === 'open').length,
          'in-progress': allData.filter((q) => q.status === 'in-progress').length,
          resolved: allData.filter((q) => q.status === 'resolved').length,
        };
        setStatusCounts(counts);
      }
    } catch (error) {
      console.error('Error fetching all questions for counting:', error);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    const defaultFilters = {
      status: 'all',
      priority: '',
      category: '',
      search: '',
      assignedTo: '',
      userId: '',
      sortBy: 'lastUpdated',
      sortOrder: 'desc',
    };

    const filtersToUse = filters && Object.keys(filters).length > 0 ? filters : defaultFilters;

    // First, fetch all questions to get accurate counts
    fetchAllQuestionsForCounting();

    // Then fetch filtered questions for display
    dispatch(fetchAllQuestions(filtersToUse));
  }, [dispatch]);

  // Handle search
  const handleSearch = (value) => {
    setSearchValue(value);
    const newFilters = { ...filters, search: value, page: 1 };
    dispatch(setFilters({ search: value }));
    dispatch(fetchAllQuestions(newFilters));
  };

  // Handle tab change (filter by status)
  const handleTabChange = (key) => {
    setActiveTab(key);
    const status = key === 'all' ? 'all' : key;
    const newFilters = { ...filters, status, page: 1 };
    dispatch(setFilters({ status }));
    dispatch(fetchAllQuestions(newFilters));
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setSearchValue('');
    setActiveTab('all');
    dispatch(clearFilters());

    // Reset to show all questions
    const defaultFilters = {
      status: 'all',
      priority: '',
      category: '',
      search: '',
      assignedTo: '',
      userId: '',
      sortBy: 'lastUpdated',
      sortOrder: 'desc',
    };
    dispatch(fetchAllQuestions(defaultFilters));
  };

  // Handle pagination
  const handlePageChange = (page, pageSize) => {
    const newFilters = { ...filters, page, limit: pageSize || filters.limit };
    dispatch(fetchAllQuestions(newFilters));
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ff4d4f';
      case 'medium':
        return '#faad14';
      case 'low':
        return '#52c41a';
      default:
        return '#1890ff';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return <Badge status="error" text="Open" />;
      case 'in-progress':
        return <Badge status="processing" text="In Progress" />;
      case 'resolved':
        return <Badge status="success" text="Resolved" />;
      default:
        return <Badge status="default" text={status} />;
    }
  };

  const filterTickets = (status) => {
    if (!questions || questions.length === 0) return [];
    if (status === 'all') {
      return questions;
    }
    return questions.filter((question) => question.status === status);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get status count - always use the pre-calculated counts
  const getStatusCount = (status) => {
    // Prioritize stats from API if available and no filters are applied
    if (!filters.search && filters.status === 'all' && stats && stats.totalTickets) {
      switch (status) {
        case 'all':
          return stats.totalTickets;
        case 'open':
          return stats.openTickets || 0;
        case 'in-progress':
          return stats.inProgressTickets || 0;
        case 'resolved':
          return stats.resolvedTickets || 0;
        default:
          return 0;
      }
    }

    // Use pre-calculated status counts
    return statusCounts[status] || 0;
  };

  // Debug logging
  useEffect(() => {
    console.log('Status counts:', statusCounts);
    console.log('All questions data length:', allQuestionsData.length);
    console.log('Current questions length:', questions?.length || 0);
  }, [statusCounts, allQuestionsData, questions]);

  if (error) {
    return (
      <div className="supporter-dashboard-container">
        <Card>
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Text type="danger">Error loading data: {error.message || 'Something went wrong'}</Text>
            <br />
            <Button type="primary" onClick={() => dispatch(fetchAllQuestions(filters))} style={{ marginTop: '16px' }}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="supporter-dashboard-container">
      <div className="supporter-dashboard-header">
        <Title level={2}>Support Dashboard</Title>
        {/* <Space>
          <Button type="primary" icon={<MessageOutlined />}>
            New Ticket
          </Button>
        </Space> */}
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="stats-row">
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic title="Total Tickets" value={getStatusCount('all')} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="Open Tickets"
              value={getStatusCount('open')}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="Resolved Tickets"
              value={getStatusCount('resolved')}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="Avg. Response Time"
              value={stats.avgResponseTime}
              suffix="hours"
              prefix={<SyncOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="tickets-card">
        <div className="tickets-header">
          <Search
            placeholder="Search tickets..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onSearch={handleSearch}
            style={{ width: 300, marginBottom: 16 }}
            enterButton={<SearchOutlined />}
          />
          <Space>
            <Button
              icon={<FilterOutlined />}
              onClick={handleClearFilters}
              disabled={filters.search === '' && filters.status === 'all'}
            >
              Clear Filters
            </Button>
          </Space>
        </div>

        <Tabs activeKey={activeTab} onChange={handleTabChange} type="card">
          <TabPane tab={`All Tickets (${getStatusCount('all')})`} key="all">
            <TicketsTable
              tickets={filterTickets('all')}
              loading={loading}
              formatDate={formatDate}
              getStatusBadge={getStatusBadge}
              getPriorityColor={getPriorityColor}
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          </TabPane>
          <TabPane tab={`Open (${getStatusCount('open')})`} key="open">
            <TicketsTable
              tickets={filterTickets('open')}
              loading={loading}
              formatDate={formatDate}
              getStatusBadge={getStatusBadge}
              getPriorityColor={getPriorityColor}
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          </TabPane>
          <TabPane tab={`In Progress (${getStatusCount('in-progress')})`} key="in-progress">
            <TicketsTable
              tickets={filterTickets('in-progress')}
              loading={loading}
              formatDate={formatDate}
              getStatusBadge={getStatusBadge}
              getPriorityColor={getPriorityColor}
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          </TabPane>
          <TabPane tab={`Resolved (${getStatusCount('resolved')})`} key="resolved">
            <TicketsTable
              tickets={filterTickets('resolved')}
              loading={loading}
              formatDate={formatDate}
              getStatusBadge={getStatusBadge}
              getPriorityColor={getPriorityColor}
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

// Extracted Tickets table component
const TicketsTable = ({ tickets, loading, formatDate, getStatusBadge, getPriorityColor, pagination, onPageChange }) => {
  console.log('TicketsTable tickets:', tickets);

  return (
    <List
      loading={loading}
      itemLayout="horizontal"
      dataSource={tickets}
      pagination={{
        current: pagination.currentPage,
        total: pagination.totalQuestions,
        pageSize: pagination.limit,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
        onChange: onPageChange,
        onShowSizeChange: (current, size) => {
          onPageChange(1, size);
        },
      }}
      renderItem={(ticket) => (
        <List.Item
          actions={[
            <Button key="view" type="link">
              <Link to={`/supporter/tickets/${ticket._id || ticket.id}`}>View</Link>
            </Button>,
          ]}
        >
          <List.Item.Meta
            avatar={
              <div style={{ position: 'relative' }}>
                <Avatar icon={<UserOutlined />} src={ticket.userId?.avatar?.url} />
                {ticket.unread && <Badge dot status="error" style={{ position: 'absolute', right: 2, top: 2 }} />}
              </div>
            }
            title={
              <Space>
                <Link
                  to={`/supporter/tickets/${ticket._id || ticket.id}`}
                  style={{ fontWeight: ticket.unread ? 'bold' : 'normal' }}
                >
                  {ticket.title || ticket.subject}
                </Link>
                <Tag color={getPriorityColor(ticket.priority)}>{ticket.priority}</Tag>
              </Space>
            }
            description={
              <Space direction="vertical" size={0}>
                <Space style={{ marginBottom: '7px' }}>
                  <Text type="secondary" style={{ color: '#222222ff' }}>
                    ID: {ticket._id || ticket.id}
                  </Text>
                  <Text type="secondary" style={{ color: '#222222ff' }}>
                    •
                  </Text>
                  <Text type="secondary" style={{ color: '#222222ff' }}>
                    From: {ticket.userId?.email || ticket.user?.name}
                  </Text>
                  <Text type="secondary" style={{ color: '#222222ff' }}>
                    •
                  </Text>
                  <Text type="secondary" style={{ color: '#222222ff' }}>
                    Category: {ticket.category?.name || ticket.category}
                  </Text>
                </Space>
                <Space style={{ marginBottom: '7px' }}>
                  {getStatusBadge(ticket.status)}
                  <Text type="secondary" style={{ color: '#222222ff' }}>
                    •
                  </Text>
                  <Text type="secondary" style={{ color: '#222222ff' }}>
                    Created: {formatDate(ticket.createdAt)}
                  </Text>
                </Space>
              </Space>
            }
          />
        </List.Item>
      )}
    />
  );
};

export default SupporterDashboard;
