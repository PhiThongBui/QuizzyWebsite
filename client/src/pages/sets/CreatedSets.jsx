/* eslint-disable */
import React, { useEffect, useState, useMemo } from 'react';
import { Typography, Row, Col, Card, Tag, Button, Empty, Spin, Input, Pagination, Flex } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserCreatedStudySets } from '@/redux/slices/studySetSlice';
import { useAuth } from '@/contexts/AuthContext';
import { usePageAds } from '@/hooks/usePageAds';
import AdSlot from '@/components/AdSlot';
import '../../styles/pages/sets/CreatedSets.css';

const { Title, Text, Paragraph } = Typography;

const CreatedSets = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();

  const {
    created: rawCreated,
    loadingCreated,
    errorCreated,
    totalCreated,
    pageCreated,
    limitCreated,
  } = useSelector((state) => state.studySet);

  const [searchTerm, setSearchTerm] = useState('');

  const { ads } = usePageAds('created-sets');

  const studySets = useMemo(() => {
    if (Array.isArray(rawCreated)) return rawCreated;
    if (Array.isArray(rawCreated?.data)) return rawCreated.data;
    return [];
  }, [rawCreated]);

  useEffect(() => {
    dispatch(fetchUserCreatedStudySets({ search: searchTerm, page: pageCreated, limit: limitCreated }));
  }, [dispatch, searchTerm, pageCreated, limitCreated]);

  const handleSearch = (value) => {
    setSearchTerm(value);
    dispatch(fetchUserCreatedStudySets({ search: value, page: 1, limit: limitCreated }));
  };

  const handlePageChange = (page) => {
    dispatch(fetchUserCreatedStudySets({ search: searchTerm, page, limit: limitCreated }));
  };

  return (
    <Flex align="flex-start" justify="center" gap={24}>
      {/* Ad bên trái */}
      <AdSlot ad={ads[2]?.[0]} />

      {/* Main content */}
      <div style={{ flex: 1, maxWidth: 1100 }}>
        <div className="created-sets-container">
          <div className="page-header">
            <div className="header-content">
              <div>
                <Title level={2}>Your Study Sets</Title>
                <Button type="primary" icon={<Plus size={16} />} onClick={() => navigate('/sets/create')}>
                  Create Study Set
                </Button>
              </div>
              <Input.Search
                placeholder="Search study sets"
                onSearch={handleSearch}
                enterButton
                style={{ width: 300, marginTop: 10 }}
              />
            </div>
          </div>

          {/* Ad center */}
          <section style={{ margin: '24px 0', display: 'flex', justifyContent: 'center' }}>
            <AdSlot ad={ads[1]?.[0]} />
          </section>

          {loadingCreated ? (
            <Spin size="large" style={{ display: 'block', margin: '40px auto' }} />
          ) : errorCreated ? (
            <Empty description={errorCreated.message || 'Failed to load study sets'} image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : studySets.length > 0 ? (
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
                          <div className="tags custom-tags">
                            {set.tags.slice(0, 2).map((tag) => (
                              <Tag key={tag} className="custom-tag">
                                {tag}
                              </Tag>
                            ))}
                            {set.tags.length > 2 && <Tag className="custom-tag">+{set.tags.length - 2}</Tag>}
                          </div>
                          <Text style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <BookOpen size={16} /> {set.flashcards.length} terms
                          </Text>
                        </div>
                      </Card>
                    </Link>
                  </Col>
                ))}
              </Row>
              <Pagination
                current={pageCreated}
                pageSize={limitCreated}
                total={totalCreated}
                onChange={handlePageChange}
                style={{ marginTop: 20, textAlign: 'center' }}
              />
            </>
          ) : (
            <Empty
              description={
                <>
                  <Paragraph>You haven't created any study sets yet</Paragraph>
                  <Button type="primary" onClick={() => navigate('/sets/create')}>
                    Create Your First Study Set
                  </Button>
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

export default CreatedSets;
