/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, List, Typography, Button, Space, Tag } from 'antd';
import {
  CheckCircleOutlined,
  EditOutlined,
  FileDoneOutlined,
  FileTextOutlined,
  RightOutlined,
  TagOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import StaticPageAPI from '@/apis/auth/staticPage.js'; // API của bạn cho policies
import '@/styles/pages/creator/Dashboard.css';
import AdsAPI from '@/apis/auth/Ads';

const { Title, Text } = Typography;

const CreatorDashboard = () => {
  const [stats, setStats] = useState({
    totalPolicies: 0,
    activePolicies: 0,
    draftPolicies: 0,
    totalAdvertisements: 0,
  });

  const [recentPolicies, setRecentPolicies] = useState([]);
  const [upcomingTasks, setUpcomingTasks] = useState([
    {
      id: '1',
      title: 'Update Privacy Policy for GDPR compliance',
      dueDate: '2025-06-15',
      priority: 'high',
      status: 'pending',
    },
    {
      id: '2',
      title: 'Review and finalize Content Guidelines',
      dueDate: '2025-05-30',
      priority: 'medium',
      status: 'in-progress',
    },
    {
      id: '3',
      title: 'Create new Accessibility Policy',
      dueDate: '2025-06-20',
      priority: 'medium',
      status: 'pending',
    },
    {
      id: '4',
      title: 'Update Terms of Service',
      dueDate: '2025-06-10',
      priority: 'high',
      status: 'in-progress',
    },
  ]);

  const [loading, setLoading] = useState(true);

  const [recentAds, setRecentAds] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const resStats = await StaticPageAPI.getTotalPolicies();
        const resActive = await StaticPageAPI.getTotalActivePolicies();
        const resDraft = await StaticPageAPI.getTotalDraftPolicies();
        const resTotalAds = await AdsAPI.getTotalAds();

        setStats({
          totalPolicies: resStats.result.totalPolicies,
          activePolicies: resActive.result.totalActivePolicies,
          draftPolicies: resDraft.result.totalDraftPolicies,
          totalAdvertisements: resTotalAds.result.total,
        });

        const resRecent = await StaticPageAPI.getRecent();
        setRecentPolicies(resRecent.result);

        const resRecentAds = await AdsAPI.getRecentAds();
        setRecentAds(resRecentAds.result); // Giả sử API trả về { result: [...] }
      } catch (error) {
        console.error(error);
      } finally {
        setTimeout(() => {
          setLoading(false);
        }, 400);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="creator-dashboard-container">
      <div className="creator-dashboard-header">
        <Title level={2}>Content Creator Dashboard</Title>
        <Space>
          <Button type="primary" icon={<FileTextOutlined />}>
            <Link to="/creator/terms-policies">Manage Policies</Link>
          </Button>
        </Space>
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="stats-row">
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic title="Total Policies" value={stats.totalPolicies} prefix={<FileDoneOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="Active Policies"
              value={stats.activePolicies}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="Draft Policies"
              value={stats.draftPolicies}
              prefix={<EditOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="Total Advertisements"
              value={stats.totalAdvertisements}
              prefix={<TagOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Recent Policies */}
        <Col xs={24} lg={12}>
          <Card
            title={<Title level={4}>Recent Policies</Title>}
            extra={<Link to="/creator/terms-policies">View All</Link>}
            loading={loading}
            className="list-card"
          >
            <List
              dataSource={recentPolicies}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={<Link to={`/creator/terms-policies/${item._id || item.id}`}>{item.title}</Link>}
                    description={
                      <>
                        <Text type="secondary">Last updated: {item.updatedAt.slice(0, 10)}</Text>
                        <br />
                        <Space>
                          <Tag color="blue">{item.category.toUpperCase()}</Tag>
                          <Tag color={item.status === 'active' ? 'green' : 'orange'}>{item.status.toUpperCase()}</Tag>
                        </Space>
                      </>
                    }
                  />
                  <Link to={`/creator/terms-policies/${item._id || item.id}`}>
                    <Button type="link" icon={<RightOutlined />}>
                      Details
                    </Button>
                  </Link>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Recent Ads */}
        <Col xs={24} lg={12}>
          <Card
            title={<Title level={4}>Recent Ads</Title>}
            extra={<Link to="/creator/ads-manager">View All</Link>}
            loading={loading}
            className="list-card"
          >
            <List
              dataSource={recentAds}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={<Link to={'#'}>{item.title}</Link>}
                    description={
                      <>
                        <Text type="secondary">Created at: {item.createdAt?.slice(0, 10)}</Text>
                        <br />
                        <Space>
                          <Tag color="purple">{item.type?.toUpperCase()}</Tag>
                          <Tag color={item.isActive ? 'green' : 'red'}>{item.isActive ? 'ACTIVE' : 'INACTIVE'}</Tag>
                        </Space>
                      </>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CreatorDashboard;
