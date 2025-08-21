/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { Typography, Row, Col, Card, Tag, Progress, Empty, Spin, Input, Pagination, Flex } from 'antd';
import { Link } from 'react-router-dom';
import { BookOpen, Clock } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRecentStudySets } from '@/redux/slices/studySetSlice';
import { usePageAds } from '@/hooks/usePageAds'; // import hook lấy ads
import AdSlot from '@/components/AdSlot'; // import component hiển thị ads
import '../../styles/pages/sets/RecentSets.css';

const { Title, Text, Paragraph } = Typography;

const RecentSets = () => {
  const dispatch = useDispatch();
  const {
    recent: studySets,
    loadingRecent,
    errorRecent,
    totalRecent,
    pageRecent,
    limitRecent,
  } = useSelector((state) => state.studySet);
  const [searchTerm, setSearchTerm] = useState('');

  // Lấy quảng cáo cho page này
  const { ads, loading: adsLoading } = usePageAds('recent-sets');

  useEffect(() => {
    dispatch(fetchRecentStudySets({ search: searchTerm, page: pageRecent, limit: limitRecent }));
  }, [dispatch, searchTerm, pageRecent, limitRecent]);

  const handleSearch = (value) => {
    setSearchTerm(value);
    dispatch(fetchRecentStudySets({ search: value, page: 1, limit: limitRecent }));
  };

  const handlePageChange = (page) => {
    dispatch(fetchRecentStudySets({ search: searchTerm, page, limit: limitRecent }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Flex align="flex-start" justify="center" gap={100}>
      {/* Ad bên trái */}

      <AdSlot ad={ads[2]?.[0]} />

      {/* Main content + ad center */}
      <div style={{ flex: 1, maxWidth: 1100 }}>
        <div className="recent-sets-container">
          <div className="page-header">
            <Title level={2}>Recent Study Sets</Title>
            <Text type="secondary">Your recently viewed and studied sets</Text>
            <Input.Search
              placeholder="Search recent sets"
              onSearch={handleSearch}
              enterButton
              style={{ width: 300, marginTop: 10 }}
            />
          </div>

          {/* Ad ở giữa (center) */}

          <section style={{ margin: '24px 0', display: 'flex', justifyContent: 'center' }}>
            <AdSlot ad={ads[1]?.[0]} />
          </section>

          {loadingRecent ? (
            <Spin size="large" style={{ display: 'block', margin: '40px auto' }} />
          ) : errorRecent ? (
            <Empty description={errorRecent.message || 'Failed to load study sets'} image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : Array.isArray(studySets) && studySets.length > 0 ? (
            <>
              <Row gutter={[16, 16]} className="sets-grid">
                {studySets.map((set) => (
                  <Col xs={24} sm={12} lg={8} key={set.id}>
                    <Link to={`/sets/${set.id}`}>
                      <Card className="study-set-card" hoverable>
                        <Title level={4} ellipsis={{ rows: 2 }}>
                          {set.title}
                        </Title>
                        <Paragraph ellipsis={{ rows: 2 }}>{set.description}</Paragraph>
                        <div className="card-meta">
                          <div className="tags scoped-tags">
                            {set.tags.slice(0, 2).map((tag) => (
                              <Tag key={tag} className="scoped-tag">
                                {tag}
                              </Tag>
                            ))}
                            {set.tags.length > 2 && <Tag className="scoped-tag">+{set.tags.length - 2}</Tag>}
                          </div>
                          <div className="stats">
                            <Text style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <BookOpen size={16} /> {set.flashcards.length} terms
                            </Text>
                            <Text style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Clock size={16} /> {formatDate(set.updatedAt)}
                            </Text>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </Col>
                ))}
              </Row>
              <Pagination
                current={pageRecent}
                pageSize={limitRecent}
                total={totalRecent}
                onChange={handlePageChange}
                style={{ marginTop: 20, textAlign: 'center' }}
              />
            </>
          ) : (
            <Empty
              description={
                <>
                  <Paragraph>No recent study sets found</Paragraph>
                </>
              }
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
        </div>
      </div>

      {/* Ad bên phải */}

      <AdSlot ad={ads[4]?.[0]} />
    </Flex>
  );
};

export default RecentSets;
