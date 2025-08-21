/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Layout, Row, Col, Card, Typography, Spin, Radio } from 'antd';
import { DollarOutlined, UserOutlined, UserAddOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Column } from '@ant-design/charts';
import { Pie, Line } from 'react-chartjs-2';

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale, // Thêm này
  PointElement, // Thêm này
  LineElement, // Thêm này
} from 'chart.js';
import moment from 'moment';
import {
  fetchNewUsersStatistics,
  fetchUsersOverview,
  clearError,
  fetchNewFoldersAndSetsStatistics,
} from '@/redux/slices/dashboardSlice';
import { fetchUserPercentage } from '@/redux/slices/dashboardSlice';

// Đăng ký các component cần thiết cho Chart.js
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale, // Thêm này
  PointElement, // Thêm này
  LineElement, // Thêm này
);
const { Content } = Layout;
const { Title, Text } = Typography;

const DashboardAdmin = () => {
  const dispatch = useDispatch();
  const {
    newUsersStatistics,
    usersOverview,
    newFoldersAndSetsStatistics, // Thêm selector mới
    isLoading,
    isOverviewLoading,
    isFoldersAndSetsLoading, // Thêm loading state mới
    error,
    userPercentages,
  } = useSelector((state) => state.dashboard || {});
  // Filter period state
  const [filterPeriod, setFilterPeriod] = useState('lastWeek');
  const [foldersSetsPeriod, setFoldersSetsPeriod] = useState('lastYear'); // Thêm state mới

  // Dữ liệu cho biểu đồ tròn User Roles
  const userRolesData = {
    labels: userPercentages?.labels || [],
    datasets: [
      {
        label: 'User Distribution by Role (%)',
        data: userPercentages?.percentages || [],
        backgroundColor: [
          'rgba(54, 162, 235, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 99, 132, 0.8)',
        ],
        borderColor: ['rgba(54, 162, 235, 1)', 'rgba(75, 192, 192, 1)', 'rgba(153, 102, 255, 1)', 'rgba(255, 99, 132, 1)'],
        borderWidth: 2,
      },
    ],
  };

  // Cấu hình cho biểu đồ tròn
  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.parsed;
            return `${label}: ${value}%`;
          },
        },
      },
    },
  };

  // Calculate date range based on filter period
  const getDateRangeFromFilter = (period) => {
    const today = moment();
    let start, end;

    switch (period) {
      case 'lastWeek':
        start = today.clone().subtract(7, 'days').startOf('day');
        end = today.clone().endOf('day');
        break;
      case 'last15Days':
        start = today.clone().subtract(15, 'days').startOf('day');
        end = today.clone().endOf('day');
        break;
      case 'lastMonth':
        start = today.clone().subtract(1, 'month').startOf('day');
        end = today.clone().endOf('day');
        break;
      default:
        start = today.clone().subtract(7, 'days').startOf('day');
        end = today.clone().endOf('day');
    }

    return [start, end];
  };

  useEffect(() => {
    dispatch(fetchUserPercentage());
  }, [dispatch]);

  // Auto fetch data khi filterPeriod thay đổi
  useEffect(() => {
    try {
      const [start, end] = getDateRangeFromFilter(filterPeriod);

      const params = {
        timeFilter: 'day',
        startDate: start.format('YYYY-MM-DD'),
        endDate: end.format('YYYY-MM-DD'),
      };

      dispatch(fetchNewUsersStatistics(params));
    } catch (error) {
      console.error('Error in useEffect:', error);
    }
  }, [dispatch, filterPeriod]);

  // Existing useEffect for users statistics
  useEffect(() => {
    try {
      const [start, end] = getDateRangeFromFilter(filterPeriod);
      const params = {
        timeFilter: 'day',
        startDate: start.format('YYYY-MM-DD'),
        endDate: end.format('YYYY-MM-DD'),
      };
      dispatch(fetchNewUsersStatistics(params));
    } catch (error) {
      console.error('Error in useEffect:', error);
    }
  }, [dispatch, filterPeriod]);

  // Thêm useEffect mới cho Folders & Sets
  useEffect(() => {
    try {
      const params = {
        period: foldersSetsPeriod,
      };
      dispatch(fetchNewFoldersAndSetsStatistics(params));
    } catch (error) {
      console.error('Error fetching folders and sets:', error);
    }
  }, [dispatch, foldersSetsPeriod]);

  useEffect(() => {
    dispatch(fetchUsersOverview());
  }, [dispatch]);

  // Cleanup error on unmount
  useEffect(() => {
    return () => {
      if (error) {
        dispatch(clearError());
      }
    };
  }, [dispatch, error]);

  const getCurrentData = () => {
    return newUsersStatistics?.data || [];
  };

  const newUserConfig = {
    data: getCurrentData(),
    xField: 'period',
    yField: 'newUsers',
    height: 280,
    autoFit: true,
    columnWidthRatio: 0.6,
    color: '#52c41a',
    appendPadding: [10, 10, 10, 10],
    label: {
      position: 'top',
      offsetY: -8,
      style: {
        fill: '#666',
        fontSize: 10,
      },
    },
    xAxis: {
      label: {
        autoHide: true,
        autoRotate: true,
        style: {
          fontSize: 9,
        },
      },
      line: {
        style: {
          stroke: '#e8e8e8',
        },
      },
    },
    yAxis: {
      label: {
        style: {
          fontSize: 10,
        },
      },
      grid: {
        line: {
          style: {
            stroke: '#f0f0f0',
            lineWidth: 1,
          },
        },
      },
    },
    meta: {
      period: { alias: 'Date' },
      newUsers: { alias: 'New Users' },
    },
  };

  // Handle filter period change
  const handleFilterChange = (e) => {
    setFilterPeriod(e.target.value);
  };
  const handleFoldersSetsPeriodChange = (e) => {
    setFoldersSetsPeriod(e.target.value);
  };

  // Thêm function để tạo data cho Folders & Sets chart
  // Transform data để có 2 đường cho Folders và Sets
  const getFoldersAndSetsChartData = () => {
    const data = newFoldersAndSetsStatistics?.data || [];

    // Tạo datasets cho Chart.js với 2 đường
    const periods = data.map((item) => item.period);
    const foldersData = data.map((item) => item.folders || 0);
    const setsData = data.map((item) => item.sets || 0);

    return {
      labels: periods,
      datasets: [
        {
          label: 'Folders',
          data: foldersData,
          borderColor: '#722ed1',
          backgroundColor: 'rgba(114, 46, 209, 0.1)',
          borderWidth: 3,
          fill: false,
          tension: 0.4,
          pointBackgroundColor: '#722ed1',
          pointBorderColor: '#722ed1',
          pointRadius: 4,
          pointHoverRadius: 6,
        },
        {
          label: 'Study Sets',
          data: setsData,
          borderColor: '#52c41a',
          backgroundColor: 'rgba(82, 196, 26, 0.1)',
          borderWidth: 3,
          fill: false,
          tension: 0.4,
          pointBackgroundColor: '#52c41a',
          pointBorderColor: '#52c41a',
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  };

  // Config cho Folders & Sets chart
  // Options cho Folders và Sets Line chart
  const foldersAndSetsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '500',
          },
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#262626',
        bodyColor: '#595959',
        borderColor: '#d9d9d9',
        borderWidth: 1,
        cornerRadius: 6,
        displayColors: true,
        callbacks: {
          title: function (context) {
            return `Period: ${context[0].label}`;
          },
          label: function (context) {
            return `${context.dataset.label}: ${context.parsed.y}`;
          },
          afterBody: function (context) {
            const total = context.reduce((sum, item) => sum + item.parsed.y, 0);
            return [`Total: ${total}`];
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
          color: '#8c8c8c',
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#f0f0f0',
          lineWidth: 1,
        },
        ticks: {
          font: {
            size: 11,
          },
          color: '#8c8c8c',
          stepSize: 1,
        },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
    elements: {
      point: {
        hoverBorderWidth: 3,
      },
    },
  };

  const getStatsText = () => {
    return newUsersStatistics?.summary?.changePercentage || '+0%';
  };

  const getChartTitle = () => {
    switch (filterPeriod) {
      case 'lastWeek':
        return 'New Users - Last 7 Days';
      case 'last15Days':
        return 'New Users - Last 15 Days';
      case 'lastMonth':
        return 'New Users - Last Month';
      default:
        return 'New Users Daily';
    }
  };

  if (error) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        {/* <Navbar /> */}
        <Layout>
          {/* <Header /> */}
          <Content style={{ margin: '24px 16px', padding: 24, background: '#f0f2f5' }}>
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <Text type="danger">Error: {error.message || 'Something went wrong'}</Text>
            </div>
          </Content>
        </Layout>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* <Navbar /> */}
      <Layout>
        {/* <Header /> */}
        <Content style={{ margin: '24px 16px', padding: 24, background: '#f0f2f5', overflow: 'initial' }}>
          {/* Dashboard Stats Cards */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card styles={{ body: { padding: '20px' } }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text type="secondary">Total Users</Text>
                    <Title level={3} style={{ margin: '0' }}>
                      {isOverviewLoading ? <Spin size="small" /> : usersOverview?.totalUsers?.toLocaleString() || '0'}
                    </Title>
                    {/* <Text type="success">{usersOverview?.monthlyChange || '+0%'}</Text> */}
                  </div>
                  <div style={{ backgroundColor: '#1890ff', borderRadius: '8px', padding: '10px' }}>
                    <UserOutlined style={{ fontSize: '24px', color: 'white' }} />
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card styles={{ body: { padding: '20px' } }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text type="secondary">Today's Users</Text>
                    <Title level={3} style={{ margin: '0' }}>
                      {isOverviewLoading ? <Spin size="small" /> : usersOverview?.todayUsers?.toLocaleString() || '0'}
                    </Title>
                    {/* <Text type="success">{usersOverview?.dailyChange || '+0%'}</Text> */}
                  </div>
                  <div style={{ backgroundColor: '#1890ff', borderRadius: '8px', padding: '10px' }}>
                    <UserAddOutlined style={{ fontSize: '24px', color: 'white' }} />
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card styles={{ body: { padding: '20px' } }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text type="secondary">This Week's Users</Text>
                    <Title level={3} style={{ margin: '0' }}>
                      {isOverviewLoading ? <Spin size="small" /> : usersOverview?.thisWeekUsers?.toLocaleString() || '0'}
                    </Title>
                    {/* <Text type="success">{usersOverview?.weeklyChange || '+0%'}</Text> */}
                  </div>
                  <div style={{ backgroundColor: '#1890ff', borderRadius: '8px', padding: '10px' }}>
                    <DollarOutlined style={{ fontSize: '24px', color: 'white' }} />
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card styles={{ body: { padding: '20px' } }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text type="secondary">This Month's Users</Text>
                    <Title level={3} style={{ margin: '0' }}>
                      {isOverviewLoading ? <Spin size="small" /> : usersOverview?.thisMonthUsers?.toLocaleString() || '0'}
                    </Title>
                    {/* <Text type="success">{usersOverview?.monthlyChange || '+0%'}</Text> */}
                  </div>
                  <div style={{ backgroundColor: '#1890ff', borderRadius: '8px', padding: '10px' }}>
                    <ShoppingCartOutlined style={{ fontSize: '24px', color: 'white' }} />
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Charts Section */}
          <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
            <Col xs={24} lg={24}>
              <Card
                title={getChartTitle()}
                extra={
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Radio.Group value={filterPeriod} onChange={handleFilterChange} buttonStyle="solid" size="small">
                      <Radio.Button value="lastWeek">Last Week</Radio.Button>
                      <Radio.Button value="last15Days">15 Days</Radio.Button>
                      <Radio.Button value="lastMonth">Last Month</Radio.Button>
                    </Radio.Group>

                    <Text type="success" style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>
                      {getStatsText()}
                    </Text>
                  </div>
                }
                styles={{ body: { padding: '16px' } }}
              >
                <div style={{ width: '100%', height: '300px', overflow: 'hidden' }}>
                  {isLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                      <Spin size="large" />
                    </div>
                  ) : (
                    <Column {...newUserConfig} />
                  )}
                </div>
              </Card>
            </Col>

            {/* Biểu đồ tròn User Distribution by Role */}
          </Row>
          <Row gutter={[16, 16]} className="charts-row">
            <Col xs={24} lg={16}>
              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>New Folder and New Sets Recents</span>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '12px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div style={{ width: '8px', height: '8px', background: '#722ed1', borderRadius: '50%' }}></div>
                        Folders
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div style={{ width: '8px', height: '8px', background: '#52c41a', borderRadius: '50%' }}></div>
                        Study Sets
                      </span>
                    </div>
                  </div>
                }
                loading={isFoldersAndSetsLoading}
                className="chart-card"
                extra={
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Radio.Group
                      value={foldersSetsPeriod}
                      onChange={handleFoldersSetsPeriodChange}
                      buttonStyle="solid"
                      size="small"
                    >
                      <Radio.Button value="lastWeek">Last Week</Radio.Button>
                      <Radio.Button value="lastMonth">Last Month</Radio.Button>
                      <Radio.Button value="lastYear">Last Year</Radio.Button>
                    </Radio.Group>
                    <Text
                      type={newFoldersAndSetsStatistics?.summary?.changePercentage?.includes('+') ? 'success' : 'danger'}
                      style={{ fontSize: '11px', whiteSpace: 'nowrap', fontWeight: '600' }}
                    >
                      {newFoldersAndSetsStatistics?.summary?.changePercentage || '+0%'}
                    </Text>
                  </div>
                }
              >
                <div style={{ height: '300px' }}>
                  <Line data={getFoldersAndSetsChartData()} options={foldersAndSetsOptions} />
                </div>

                {/* Summary Statistics */}
                {newFoldersAndSetsStatistics?.summary && (
                  <Row gutter={8} style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f0f0f0' }}>
                    <Col span={6}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#722ed1' }}>
                          {newFoldersAndSetsStatistics.summary.totalFolders || 0}
                        </div>
                        <Text type="secondary" style={{ fontSize: '11px' }}>
                          Folders
                        </Text>
                      </div>
                    </Col>
                    <Col span={6}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#52c41a' }}>
                          {newFoldersAndSetsStatistics.summary.totalStudySets || 0}
                        </div>
                        <Text type="secondary" style={{ fontSize: '11px' }}>
                          Sets
                        </Text>
                      </div>
                    </Col>
                    <Col span={6}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#1890ff' }}>
                          {newFoldersAndSetsStatistics.summary.totalItems || 0}
                        </div>
                        <Text type="secondary" style={{ fontSize: '11px' }}>
                          Total
                        </Text>
                      </div>
                    </Col>
                    <Col span={6}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#595959' }}>
                          {newFoldersAndSetsStatistics.summary.averagePerPeriod || 0}
                        </div>
                        <Text type="secondary" style={{ fontSize: '11px' }}>
                          Avg
                        </Text>
                      </div>
                    </Col>
                  </Row>
                )}
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card
                title="User Distribution by Role"
                extra={
                  <Text type="success" style={{ fontSize: '12px' }}>
                    {/* Sử dụng tổng từ API thay vì số cứng */}
                    Total: {userPercentages?.totalUsers?.toLocaleString() || 0} users
                  </Text>
                }
                styles={{ body: { padding: '16px' } }}
              >
                <div style={{ width: '100%', height: '300px', overflow: 'hidden' }}>
                  <Pie
                    data={userRolesData}
                    options={{
                      ...pieChartOptions,
                      plugins: {
                        ...pieChartOptions.plugins,
                        legend: {
                          position: 'bottom',
                          labels: {
                            usePointStyle: true,
                            padding: 15,
                            font: {
                              size: 11,
                            },
                            generateLabels: function (chart) {
                              const data = chart.data;
                              if (data.labels.length && data.datasets.length) {
                                const dataset = data.datasets[0];

                                return data.labels.map((label, i) => {
                                  const percentage = dataset.data[i];

                                  return {
                                    text: `${label}: ${percentage}%`,
                                    fillStyle: dataset.backgroundColor[i],
                                    strokeStyle: dataset.borderColor[i],
                                    lineWidth: dataset.borderWidth,
                                    hidden: false,
                                    index: i,
                                  };
                                });
                              }
                              return [];
                            },
                          },
                        },
                        tooltip: {
                          callbacks: {
                            label: function (context) {
                              const label = context.label || '';
                              const percentage = context.parsed;
                              return `${label}: ${percentage}%`;
                            },
                          },
                          backgroundColor: 'rgba(0, 0, 0, 0.8)',
                          titleColor: '#fff',
                          bodyColor: '#fff',
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          borderWidth: 1,
                        },
                      },
                    }}
                  />
                </div>
              </Card>
            </Col>
          </Row>
        </Content>
      </Layout>
    </Layout>
  );
};

export default DashboardAdmin;
