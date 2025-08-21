/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Button, Space, Tabs, Table, Avatar, Dropdown, Tag } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  BookOutlined,
  AreaChartOutlined,
  RiseOutlined,
  MoreOutlined,
  FilterOutlined,
  ReloadOutlined,
  ExportOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import '@/styles/pages/admin/Dashboard.css';

// Import Chart.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

const { Title: AntTitle, Text } = Typography;
const { TabPane } = Tabs;

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalStudySets: 0,
    totalStudySessions: 0,
    dailyActiveUsers: 0,
    userGrowth: 0,
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');
  const [chartData, setChartData] = useState({
    userActivity: {},
    studySessions: {},
    userRoles: {},
  });

  useEffect;
  // Mock data - replace with actual API calls
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setStats({
        totalUsers: 12458,
        activeUsers: 8723,
        totalStudySets: 45926,
        totalStudySessions: 189754,
        dailyActiveUsers: 3256,
        userGrowth: 14.5,
      });

      // Mock user data
      setUsers([
        {
          id: 'U1001',
          name: 'John Smith',
          email: 'john.smith@example.com',
          role: 'student',
          status: 'active',
          joined: '2025-02-15',
          lastActive: '2025-05-24',
          studySets: 12,
          studySessions: 45,
        },
        {
          id: 'U1002',
          name: 'Emily Johnson',
          email: 'emily.j@example.com',
          role: 'teacher',
          status: 'active',
          joined: '2024-11-21',
          lastActive: '2025-05-24',
          studySets: 28,
          studySessions: 72,
        },
        {
          id: 'U1003',
          name: 'Michael Wong',
          email: 'michael.w@example.com',
          role: 'student',
          status: 'inactive',
          joined: '2025-03-10',
          lastActive: '2025-04-15',
          studySets: 5,
          studySessions: 12,
        },
        {
          id: 'U1004',
          name: 'Sarah Garcia',
          email: 'sarah.g@example.com',
          role: 'student',
          status: 'active',
          joined: '2025-01-05',
          lastActive: '2025-05-23',
          studySets: 18,
          studySessions: 103,
        },
        {
          id: 'U1005',
          name: 'David Chen',
          email: 'david.chen@example.com',
          role: 'content',
          status: 'active',
          joined: '2024-12-20',
          lastActive: '2025-05-20',
          studySets: 42,
          studySessions: 28,
        },
      ]);

      // Chart data
      const labels = ['May 19', 'May 20', 'May 21', 'May 22', 'May 23', 'May 24', 'May 25'];

      setChartData({
        userActivity: {
          labels,
          datasets: [
            {
              label: 'Active Users',
              data: [2856, 3218, 2950, 3102, 3256, 3180, 3256],
              borderColor: 'rgb(53, 162, 235)',
              backgroundColor: 'rgba(53, 162, 235, 0.5)',
            },
          ],
        },
        studySessions: {
          labels,
          datasets: [
            {
              label: 'Study Sessions',
              data: [4250, 4820, 5100, 4780, 5300, 4950, 5150],
              backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
          ],
        },
        userRoles: {
          labels: ['Student', 'Teacher', 'Content Manager', 'Support Writer', 'Admin'],
          datasets: [
            {
              label: 'User Distribution by Role',
              data: [8450, 2100, 850, 120, 50],
              backgroundColor: [
                'rgba(54, 162, 235, 0.6)',
                'rgba(255, 206, 86, 0.6)',
                'rgba(75, 192, 192, 0.6)',
                'rgba(153, 102, 255, 0.6)',
                'rgba(255, 99, 132, 0.6)',
              ],
              borderWidth: 1,
            },
          ],
        },
      });

      setLoading(false);
    }, 500);
  }, [timeRange]);

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    // Re-fetch data with new time range
  };

  const timeRangeMenu = (
    <Dropdown
      menu={{
        items: [
          { key: '7d', label: 'Last 7 days' },
          { key: '30d', label: 'Last 30 days' },
          { key: '90d', label: 'Last 90 days' },
          { key: '1y', label: 'Last year' },
        ],
        onClick: ({ key }) => handleTimeRangeChange(key),
      }}
    >
      <Button>
        {timeRange === '7d'
          ? 'Last 7 days'
          : timeRange === '30d'
            ? 'Last 30 days'
            : timeRange === '90d'
              ? 'Last 90 days'
              : 'Last year'}
        <DownOutlined />
      </Button>
    </Dropdown>
  );

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#ff4d4f';
      case 'teacher':
        return '#faad14';
      case 'content':
        return '#52c41a';
      case 'support':
        return '#1890ff';
      default:
        return '#8c8c8c';
    }
  };

  const userColumns = [
    {
      title: 'User',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <Space direction="vertical" size={0}>
            <Text strong>{text}</Text>
            <Text type="secondary">{record.email}</Text>
          </Space>
        </Space>
      ),
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color={getRoleColor(role)}>{role.replace('_', ' ').toUpperCase()}</Tag>,
      filters: [
        { text: 'Student', value: 'student' },
        { text: 'Teacher', value: 'teacher' },
        { text: 'Content Manager', value: 'content' },
        { text: 'Support Writer', value: 'support' },
        { text: 'Admin', value: 'admin' },
      ],
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={status === 'active' ? 'green' : 'volcano'}>{status.toUpperCase()}</Tag>,
      filters: [
        { text: 'Active', value: 'active' },
        { text: 'Inactive', value: 'inactive' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Joined',
      dataIndex: 'joined',
      key: 'joined',
      sorter: (a, b) => new Date(a.joined) - new Date(b.joined),
    },
    {
      title: 'Last Active',
      dataIndex: 'lastActive',
      key: 'lastActive',
      sorter: (a, b) => new Date(a.lastActive) - new Date(b.lastActive),
    },
    {
      title: 'Study Sets',
      dataIndex: 'studySets',
      key: 'studySets',
      sorter: (a, b) => a.studySets - b.studySets,
    },
    {
      title: 'Study Sessions',
      dataIndex: 'studySessions',
      key: 'studySessions',
      sorter: (a, b) => a.studySessions - b.studySessions,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Dropdown
          menu={{
            items: [
              { key: 'view', label: 'View Details' },
              { key: 'edit', label: 'Edit User' },
              record.status === 'active'
                ? { key: 'deactivate', label: 'Deactivate', danger: true }
                : { key: 'activate', label: 'Activate' },
              { key: 'delete', label: 'Delete', danger: true },
            ],
          }}
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="admin-dashboard-container">
      <div className="admin-dashboard-header">
        <AntTitle level={2}>Admin Dashboard</AntTitle>
        <Space>
          {timeRangeMenu}
          <Button icon={<ReloadOutlined />} onClick={() => window.location.reload()} />
          <Button type="primary" icon={<ExportOutlined />}>
            Export Data
          </Button>
        </Space>
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="stats-row">
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Total Users" value={stats.totalUsers} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Active Users"
              value={stats.activeUsers}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Daily Active Users"
              value={stats.dailyActiveUsers}
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="User Growth"
              value={stats.userGrowth}
              suffix="%"
              prefix={<AreaChartOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Total Study Sets"
              value={stats.totalStudySets}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Study Sessions"
              value={stats.totalStudySessions}
              prefix={<AreaChartOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[16, 16]} className="charts-row">
        <Col xs={24} lg={12}>
          <Card
            title="Active Users Trend"
            loading={loading}
            className="chart-card"
            extra={<Link to="/admin/analytics/users">Details</Link>}
          >
            <Line
              data={chartData.userActivity}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
                scales: {
                  y: {
                    beginAtZero: false,
                  },
                },
              }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title="Daily Study Sessions"
            loading={loading}
            className="chart-card"
            extra={<Link to="/admin/analytics/sessions">Details</Link>}
          >
            <Bar
              data={chartData.studySessions}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
              }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            title="User Distribution by Role"
            loading={loading}
            className="chart-card"
            extra={<Link to="/admin/analytics/users">Details</Link>}
          >
            <Pie
              data={chartData.userRoles}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'right',
                  },
                },
              }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card
            title="Latest Key Performance Indicators"
            loading={loading}
            className="kpi-card"
            extra={<Link to="/admin/analytics/kpi">View All</Link>}
          >
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Statistic title="Study Set Creation Rate" value={42} suffix="per day" valueStyle={{ color: '#3f8600' }} />
              </Col>
              <Col span={8}>
                <Statistic title="User Retention" value={78.5} suffix="%" valueStyle={{ color: '#1890ff' }} />
              </Col>
              <Col span={8}>
                <Statistic title="Avg. Session Duration" value={18.2} suffix="min" valueStyle={{ color: '#722ed1' }} />
              </Col>
              <Col span={8}>
                <Statistic title="Flashcard Creation" value={312} suffix="per day" valueStyle={{ color: '#fa8c16' }} />
              </Col>
              <Col span={8}>
                <Statistic title="Quiz Completion Rate" value={64.8} suffix="%" valueStyle={{ color: '#eb2f96' }} />
              </Col>
              <Col span={8}>
                <Statistic title="Avg. Quiz Score" value={72.3} suffix="%" valueStyle={{ color: '#faad14' }} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Users Table */}
      <Card
        title="Users List"
        loading={loading}
        className="users-table-card"
        extra={
          <Space>
            <Button icon={<FilterOutlined />}>Filter</Button>
            <Link to="/admin/users">
              <Button type="primary">View All Users</Button>
            </Link>
          </Space>
        }
      >
        <Table dataSource={users} columns={userColumns} rowKey="id" pagination={{ pageSize: 5 }} />
      </Card>
    </div>
  );
};

export default AdminDashboard;
