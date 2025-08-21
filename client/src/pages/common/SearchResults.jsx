/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Typography, Tabs, Card, Row, Col, Avatar, Empty, Spin, Tag, Button, Flex, Pagination } from 'antd';
import { BookOpen, User, TrendingUp, Search as SearchIcon, FileText, Folder } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSearchResults } from '@/redux/slices/searchSlice';
import '@/styles/pages/common/SearchResults.css';
import { apiIncrementStudySetView } from '@/apis/topcreator/topcreator';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('q') || '';

  const { results, loading, error } = useSelector((state) => state.search);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (query) {
      dispatch(fetchSearchResults({ query, tab: 'all' }));
    }
  }, [query, dispatch]);

  const handleTabChange = (key) => {
    setActiveTab(key);
    dispatch(
      fetchSearchResults({
        query,
        tab: key,
        page: 1,
      }),
    );
  };

  const handlePageChange = (page, tab) => {
    dispatch(
      fetchSearchResults({
        query,
        tab,
        page,
      }),
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getTotalResultsCount = () => {
    return results.studySets.pagination.total + results.users.pagination.total + results.popularArticles.pagination.total;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getCategoryColor = (categoryName) => {
    const colorMap = {
      Account: '#FF8A52',
      'Learning Sets': '#3CCFCF',
      'Study Modes': '#4257B2',
      'Search & Discover': '#FFCD1F',
      'Collaboration & Sharing': '#34C759',
      'General Support': '#FF6B81',
    };
    return colorMap[categoryName] || '#999999';
  };
  const hanldeIncreaseView = async (id) => {
    await apiIncrementStudySetView(id);
    navigate(`/sets/${id}/view`);
    // alert(id)
  };
  const renderStudySetCard = (studySet) => {
    return (
      <Col xs={24} md={12} lg={8} key={studySet.id}>
        <Card className="search-result-card study-set-card" hoverable onClick={() => hanldeIncreaseView(studySet?.id)}>
          <Title level={5} ellipsis={{ rows: 1 }} style={{ marginBottom: '8px' }}>
            {studySet.title}
          </Title>

          <Paragraph ellipsis={{ rows: 2 }} type="secondary" style={{ fontSize: '14px', marginBottom: '12px' }}>
            {studySet.description}
          </Paragraph>

          <div style={{ marginBottom: '12px' }} className="tags-input my-tag-input">
            {studySet.tags?.slice(0, 3).map((tag) => (
              <Tag key={tag} className="my-tag">
                {tag}
              </Tag>
            ))}
            {studySet.tags?.length > 3 && <Tag className="my-tag">+{studySet.tags.length - 3}</Tag>}
          </div>

          <Flex justify="space-between" align="center">
            <Flex align="center" gap={8}>
              <Avatar src={studySet.creator?.avatar} size="small">
                {studySet.creator?.avatar ? null : studySet.creator?.username?.charAt(0).toUpperCase()}
              </Avatar>
              <Text style={{ fontSize: '13px' }}>{studySet.creator?.username}</Text>
            </Flex>

            <Flex align="center" gap={4}>
              <BookOpen size={14} />
              <Text style={{ fontSize: '13px' }}>{studySet.flashcards} cards</Text>
            </Flex>
          </Flex>

          {studySet.createdAt && (
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '8px', display: 'block' }}>
              Created {formatDate(studySet.createdAt)}
            </Text>
          )}
        </Card>
      </Col>
    );
  };

  const renderUserCard = (user) => {
    return (
      <Col xs={24} sm={12} md={8} key={user.id}>
        <Card className="search-result-card user-card" hoverable onClick={() => navigate(`/library/${user.id}`)}>
          <Flex align="center" gap={12}>
            <Avatar
              src={user.avatar?.url}
              size={64}
              style={{
                backgroundColor: user.avatar?.url ? undefined : '#4257B2',
                fontSize: '24px',
                fontWeight: 'bold',
                color: 'white',
              }}
            >
              {user.avatar?.url ? null : user.username?.charAt(0).toUpperCase()}
            </Avatar>
          </Flex>

          <Flex justify="start" style={{ marginTop: '16px' }}>
            <Title level={5} style={{ margin: '0 0 4px 0' }}>
              {user.username}
            </Title>
          </Flex>

          <Flex gap={6} style={{ marginTop: '16px' }}>
            <Flex gap={3} align="center">
              <BookOpen size={14} color="#4257B2" />
              <Text style={{ fontSize: '13px' }}>{user.studySetsCount} sets</Text>
            </Flex>
            <Flex gap={3} align="center">
              <Folder size={14} color="#4257B2" />
              <Text style={{ fontSize: '13px' }}>{user.foldersCount} folders</Text>
            </Flex>
          </Flex>
        </Card>
      </Col>
    );
  };

  const renderArticleCard = (article, index) => {
    const categoryColor = getCategoryColor(article.category);

    return (
      <Col xs={24} sm={12} md={8} key={article.id}>
        <div
          className="quizlet-article-card"
          style={{
            borderRadius: '10px',
            border: '1px solid #E3E6EF',
            backgroundColor: 'white',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
            position: 'relative',
            height: '100%',
            overflow: 'hidden',
            boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
            animation: `fadeIn 0.5s ease forwards ${0.2 + index * 0.15}s`,
            opacity: 0,
            transform: 'translateY(10px)',
          }}
          onClick={() => navigate(`/help/articles/${article.id}`)}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1)';
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.borderColor = categoryColor;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.03)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = '#E3E6EF';
          }}
        >
          <div style={{ padding: '6px 18px', backgroundColor: categoryColor }}>
            <Tag
              color="white"
              style={{
                margin: 0,
                padding: '3px 10px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '600',
                color: categoryColor,
                borderColor: 'white',
              }}
            >
              {article.category}
            </Tag>
          </div>

          <Flex align="flex-start" style={{ padding: '20px' }}>
            <div
              style={{
                minWidth: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: categoryColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                marginRight: '16px',
                color: 'white',
              }}
            >
              <FileText size={20} />
            </div>

            <div style={{ flex: 1 }}>
              <Title
                level={4}
                style={{
                  margin: '0 0 8px 0',
                  fontWeight: '700',
                  fontSize: '16px',
                  lineHeight: '1.4',
                }}
                ellipsis={{ rows: 2 }}
              >
                {article.title}
              </Title>

              <Text
                style={{
                  fontSize: '14px',
                  marginBottom: '16px',
                  lineHeight: '1.6',
                  color: '#646f90',
                  maxWidth: '30%',
                }}
                ellipsis={{ rows: 2 }}
              >
                {article.content}
              </Text>

              <Button
                type="link"
                style={{
                  color: categoryColor,
                  fontWeight: '500',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                Read article <span>→</span>
              </Button>
            </div>
          </Flex>

          <div
            style={{
              position: 'absolute',
              bottom: '8px',
              right: '8px',
              color: '#A0A6BC',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'rgba(0,0,0,0.03)',
              padding: '3px 8px',
              borderRadius: '12px',
            }}
          >
            <TrendingUp size={14} color="#A0A6BC" />
            {(article.views || 0).toLocaleString()} views
          </div>
        </div>
      </Col>
    );
  };

  const renderAllResults = () => {
    if (getTotalResultsCount() === 0) {
      return <Empty description={`No results found for "${query}"`} />;
    }

    return (
      <>
        {results.studySets.data?.length > 0 && (
          <div className="result-section">
            <Flex align="center" justify="space-between" style={{ marginBottom: '16px' }}>
              <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <BookOpen size={18} style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} />
                Study Sets ({results.studySets.pagination.total})
              </Title>
              <Button type="link" onClick={() => setActiveTab('studySets')}>
                See all
              </Button>
            </Flex>
            <Row gutter={[16, 16]}>{results.studySets.data.slice(0, 3).map(renderStudySetCard)}</Row>
          </div>
        )}

        {results.users.data?.length > 0 && (
          <div className="result-section" style={{ marginTop: '32px' }}>
            <Flex align="center" justify="space-between" style={{ marginBottom: '16px' }}>
              <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <User size={18} style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} />
                Top Creators ({results.users.pagination.total})
              </Title>
              <Button type="link" onClick={() => setActiveTab('creators')}>
                See all
              </Button>
            </Flex>
            <Row gutter={[16, 16]}>{results.users.data.slice(0, 3).map(renderUserCard)}</Row>
          </div>
        )}

        {results.popularArticles.data?.length > 0 && (
          <div className="result-section" style={{ marginTop: '32px' }}>
            <Flex align="center" justify="space-between" style={{ marginBottom: '16px' }}>
              <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <FileText size={18} style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} />
                Popular Articles ({results.popularArticles.pagination.total})
              </Title>
              <Button type="link" onClick={() => setActiveTab('articles')}>
                See all
              </Button>
            </Flex>
            <Row gutter={[16, 16]}>{results.popularArticles.data.slice(0, 3).map(renderArticleCard)}</Row>
          </div>
        )}
      </>
    );
  };

  const renderPagination = (pagination, tab) => {
    return (
      <Pagination
        current={pagination.page}
        pageSize={pagination.limit}
        total={pagination.total}
        onChange={(page) => handlePageChange(page, tab)}
        style={{ marginTop: 24, textAlign: 'center' }}
        showSizeChanger={false}
        className="search-pagination"
      />
    );
  };

  return (
    <div className="search-results-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <div className="search-header" style={{ marginBottom: '32px' }}>
        {query && !loading && (
          <Title level={3} style={{ margin: '24px 0 0', fontWeight: 'bold' }}>
            Results for "{query}"
            <Text type="secondary" style={{ fontSize: '16px', fontWeight: 'normal', marginLeft: '12px' }}>
              {getTotalResultsCount()} results found
            </Text>
          </Title>
        )}
      </div>

      {error ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Text type="danger">{error}</Text>
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <Text style={{ display: 'block', marginTop: '16px' }}>Searching for "{query}"</Text>
        </div>
      ) : (
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          size="large"
          tabBarStyle={{ marginBottom: '24px', fontWeight: 600 }}
        >
          <TabPane
            tab={
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <SearchIcon size={16} />
                All Results
              </span>
            }
            key="all"
          >
            {renderAllResults()}
          </TabPane>

          <TabPane
            tab={
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <BookOpen size={16} />
                Study Sets ({results.studySets.pagination.total || 0})
              </span>
            }
            key="studySets"
          >
            {results.studySets.data?.length > 0 ? (
              <>
                <Row gutter={[16, 16]}>{results.studySets.data.map(renderStudySetCard)}</Row>
                {renderPagination(results.studySets.pagination, 'studySets')}
              </>
            ) : (
              <Empty description={`No study sets found for "${query}"`} />
            )}
          </TabPane>

          <TabPane
            tab={
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <User size={16} />
                Top Creators ({results.users.pagination.total || 0})
              </span>
            }
            key="creators"
          >
            {results.users.data?.length > 0 ? (
              <>
                <Row gutter={[16, 16]}>{results.users.data.map(renderUserCard)}</Row>
                {renderPagination(results.users.pagination, 'creators')}
              </>
            ) : (
              <Empty description={`No creators found for "${query}"`} />
            )}
          </TabPane>

          <TabPane
            tab={
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FileText size={16} />
                Popular Articles ({results.popularArticles.pagination.total || 0})
              </span>
            }
            key="articles"
          >
            {results.popularArticles.data?.length > 0 ? (
              <>
                <Row gutter={[16, 16]}>{results.popularArticles.data.map(renderArticleCard)}</Row>
                {renderPagination(results.popularArticles.pagination, 'articles')}
              </>
            ) : (
              <Empty description={`No articles found for "${query}"`} />
            )}
          </TabPane>
        </Tabs>
      )}
    </div>
  );
};

export default SearchResults;
