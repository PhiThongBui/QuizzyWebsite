import React, { useEffect, useState } from 'react';
import { Typography, Card, Collapse, Spin, Alert, Button, Breadcrumb, Row, Col } from 'antd';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  BookOpen,
  Settings,
  Shield,
  HelpCircle,
  Book,
  Globe,
  Share2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  getCategoryById,
  selectCurrentCategory,
  selectCategoryLoading,
  selectCategoryError,
  clearCurrentCategory,
} from '@/redux/slices/categorySlice';
import {
  fetchFaqArticlesByCategory,
  selectCategoryFaqArticles,
  selectCategoryFaqArticlesLoading,
  selectCategoryFaqArticlesError,
} from '@/redux/slices/faqArticleSlice';

const { Title, Text } = Typography;
const { Panel } = Collapse;

const ArticleCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [expandedPanels, setExpandedPanels] = useState(['']);
  const [popularPostsStartIndex, setPopularPostsStartIndex] = useState(0);

  // Redux selectors
  const currentCategory = useSelector(selectCurrentCategory);
  const categoryLoading = useSelector(selectCategoryLoading);
  const categoryError = useSelector(selectCategoryError);
  const categoryArticles = useSelector(selectCategoryFaqArticles);
  const articlesLoading = useSelector(selectCategoryFaqArticlesLoading);
  const articlesError = useSelector(selectCategoryFaqArticlesError);

  // Fetch data on component mount
  useEffect(() => {
    if (id) {
      dispatch(getCategoryById(id));
      dispatch(fetchFaqArticlesByCategory({ categoryId: id, limit: 50 }));
    }

    return () => {
      dispatch(clearCurrentCategory());
    };
  }, [id, dispatch]);

  const getIconByName = (categoryName) => {
    const name = categoryName?.toLowerCase() || '';

    if (name.includes('account') || name.includes('profile') || name.includes('user')) {
      return <User size={32} />;
    } else if (name.includes('study') || name.includes('flashcard') || name.includes('mode')) {
      return <BookOpen size={32} />;
    } else if (name.includes('technical') || name.includes('support') || name.includes('setting')) {
      return <Settings size={32} />;
    } else if (name.includes('security') || name.includes('privacy')) {
      return <Shield size={32} />;
    } else if (name.includes('learning') || name.includes('education') || name.includes('set')) {
      return <Book size={32} />;
    } else if (name.includes('web') || name.includes('online') || name.includes('search')) {
      return <Globe size={32} />;
    } else if (name.includes('share') || name.includes('collaboration') || name.includes('permission')) {
      return <Share2 size={32} />;
    } else {
      return <HelpCircle size={32} />;
    }
  };

  const getCategoryColor = (categoryName) => {
    const colorMap = {
      Account: '#4A90E2',
      'Learning Sets': '#3CCFCF',
      'Study Modes': '#4257B2',
      'Search & Discover': '#FFCD1F',
      'Collaboration & Sharing': '#34C759',
      'General Support': '#FF6B81',
    };
    return colorMap[categoryName] || '#4A90E2';
  };

  const handleArticleClick = (articleId) => {
    navigate(`/help/articles/${articleId}`);
  };

  const handleCollapseChange = (key) => {
    setExpandedPanels(key);
  };

  // Get popular posts (first 3 articles)
  const getPopularPosts = () => {
    if (!categoryArticles || categoryArticles.length === 0) return [];
    const itemsPerPage = 3;
    return categoryArticles.slice(popularPostsStartIndex, popularPostsStartIndex + itemsPerPage);
  };

  const handlePopularPostsNext = () => {
    if (categoryArticles && popularPostsStartIndex + 3 < categoryArticles.length) {
      setPopularPostsStartIndex(popularPostsStartIndex + 3);
    }
  };

  const handlePopularPostsPrev = () => {
    if (popularPostsStartIndex > 0) {
      setPopularPostsStartIndex(Math.max(0, popularPostsStartIndex - 3));
    }
  };

  // Group articles by subcategory or create sections
  const groupedArticles = React.useMemo(() => {
    if (!categoryArticles || categoryArticles.length === 0) {
      return {};
    }

    const groups = {};

    categoryArticles.forEach((article) => {
      const section = article.subCategory || 'General';
      if (!groups[section]) {
        groups[section] = [];
      }
      groups[section].push(article);
    });

    return groups;
  }, [categoryArticles]);

  const createSections = (categoryId) => {
    const sectionsMap = {
      // Account Category - 665f00000000000000000001
      '665f00000000000000000001': [
        {
          key: 'login',
          title: 'Login & Access',
          articles: groupedArticles['Login'] || categoryArticles.slice(0, Math.ceil(categoryArticles.length / 3)),
        },
        {
          key: 'security',
          title: 'Account Security',
          articles:
            groupedArticles['Security'] ||
            categoryArticles.slice(Math.ceil(categoryArticles.length / 3), Math.ceil((categoryArticles.length * 2) / 3)),
        },
        {
          key: 'manage',
          title: 'Manage Account',
          articles: groupedArticles['Manage'] || categoryArticles.slice(Math.ceil((categoryArticles.length * 2) / 3)),
        },
      ],

      // Learning Sets Category - 665f00000000000000000002
      '665f00000000000000000002': [
        {
          key: 'create',
          title: 'Create & Setup',
          articles: groupedArticles['Create'] || categoryArticles.slice(0, Math.ceil(categoryArticles.length / 2)),
        },
        {
          key: 'manage',
          title: 'Manage Sets',
          articles: groupedArticles['Manage'] || categoryArticles.slice(Math.ceil(categoryArticles.length / 2)),
        },
      ],

      // Study Modes Category - 665f00000000000000000003
      '665f00000000000000000003': [
        {
          key: 'basic',
          title: 'Basic Study Tools',
          articles: groupedArticles['Basic'] || categoryArticles.slice(0, Math.ceil(categoryArticles.length / 3)),
        },
        {
          key: 'advanced',
          title: 'Advanced Learning',
          articles:
            groupedArticles['Advanced'] ||
            categoryArticles.slice(Math.ceil(categoryArticles.length / 3), Math.ceil((categoryArticles.length * 2) / 3)),
        },
        {
          key: 'games',
          title: 'Interactive Games',
          articles: groupedArticles['Games'] || categoryArticles.slice(Math.ceil((categoryArticles.length * 2) / 3)),
        },
      ],

      // Search & Discover Category - 665f00000000000000000004
      '665f00000000000000000004': [
        {
          key: 'search',
          title: 'Search & Find',
          articles: groupedArticles['Search'] || categoryArticles.slice(0, Math.ceil(categoryArticles.length / 2)),
        },
        {
          key: 'safety',
          title: 'Content Safety',
          articles: groupedArticles['Safety'] || categoryArticles.slice(Math.ceil(categoryArticles.length / 2)),
        },
      ],

      // Collaboration & Sharing Category - 665f00000000000000000005
      '665f00000000000000000005': [
        {
          key: 'share',
          title: 'Share Content',
          articles: groupedArticles['Share'] || categoryArticles.slice(0, Math.ceil(categoryArticles.length / 2)),
        },
        {
          key: 'permissions',
          title: 'Privacy & Permissions',
          articles: groupedArticles['Permissions'] || categoryArticles.slice(Math.ceil(categoryArticles.length / 2)),
        },
      ],

      // General Support Category - 665f00000000000000000006
      '665f00000000000000000006': [
        {
          key: 'issues',
          title: 'Report Issues',
          articles: groupedArticles['Issues'] || categoryArticles.slice(0, Math.ceil(categoryArticles.length / 3)),
        },
        {
          key: 'feedback',
          title: 'Feedback & Ideas',
          articles:
            groupedArticles['Feedback'] ||
            categoryArticles.slice(Math.ceil(categoryArticles.length / 3), Math.ceil((categoryArticles.length * 2) / 3)),
        },
        {
          key: 'other',
          title: 'Other Support',
          articles: groupedArticles['Other'] || categoryArticles.slice(Math.ceil((categoryArticles.length * 2) / 3)),
        },
      ],
    };

    // Default fallback sections if categoryId not found
    const defaultSections = [
      {
        key: 'prepare',
        title: 'Prepare',
        articles: groupedArticles['Prepare'] || categoryArticles.slice(0, Math.ceil(categoryArticles.length / 3)),
      },
      {
        key: 'access',
        title: 'Access your account',
        articles:
          groupedArticles['Access'] ||
          categoryArticles.slice(Math.ceil(categoryArticles.length / 3), Math.ceil((categoryArticles.length * 2) / 3)),
      },
      {
        key: 'update',
        title: 'Update your account',
        articles: groupedArticles['Update'] || categoryArticles.slice(Math.ceil((categoryArticles.length * 2) / 3)),
      },
    ];

    return sectionsMap[categoryId] || defaultSections;
  };

  // Loading state
  if (categoryLoading || articlesLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  // Error state for category
  if (categoryError) {
    return (
      <Alert
        message="Error Loading Category"
        description={categoryError?.message || 'Failed to load category information'}
        type="error"
        showIcon
        style={{ margin: '20px' }}
        action={
          <Button size="small" onClick={() => dispatch(getCategoryById(id))}>
            Retry
          </Button>
        }
      />
    );
  }

  // Category not found
  if (!currentCategory) {
    return (
      <Alert
        message="Category Not Found"
        description="The requested category could not be found."
        type="warning"
        showIcon
        style={{ margin: '20px' }}
        action={
          <Button size="small" onClick={() => navigate('/help')}>
            Go Back
          </Button>
        }
      />
    );
  }

  const sections = createSections(id);
  const categoryColor = getCategoryColor(currentCategory.name);
  const popularPosts = getPopularPosts();
  const canGoNext = categoryArticles && popularPostsStartIndex + 3 < categoryArticles.length;
  const canGoPrev = popularPostsStartIndex > 0;

  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '20px',
        backgroundColor: '#f8f9fa',
        minHeight: '100vh',
      }}
    >
      {/* Breadcrumb */}
      <Breadcrumb style={{ marginBottom: '20px' }}>
        <Breadcrumb.Item>
          <Link to="/help">Help Center</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item style={{ color: '#666' }}>{currentCategory.name}</Breadcrumb.Item>
      </Breadcrumb>

      {/* Category Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '30px',
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}
      >
        <div
          style={{
            backgroundColor: categoryColor,
            color: 'white',
            padding: '12px',
            borderRadius: '50%',
            marginRight: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {getIconByName(currentCategory.name)}
        </div>
        <div>
          <Title level={1} style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#333' }}>
            {currentCategory.name}
          </Title>
        </div>
      </div>

      {/* Popular Posts Section */}
      <div
        style={{
          marginBottom: '32px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <Title level={3} style={{ margin: 0, color: '#333', fontWeight: '600' }}>
            Popular Posts
          </Title>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              type="text"
              icon={<ChevronLeft size={16} />}
              onClick={handlePopularPostsPrev}
              disabled={!canGoPrev}
              style={{
                color: canGoPrev ? '#666' : '#ccc',
                border: 'none',
                padding: '4px 8px',
              }}
            />
            <Button
              type="text"
              icon={<ChevronRight size={16} />}
              onClick={handlePopularPostsNext}
              disabled={!canGoNext}
              style={{
                color: canGoNext ? '#666' : '#ccc',
                border: 'none',
                padding: '4px 8px',
              }}
            />
          </div>
        </div>

        {/* Popular Posts Cards */}
        <Row gutter={[16, 16]}>
          {popularPosts.map((article) => (
            <Col xs={24} md={8} key={article._id}>
              <Card
                hoverable
                style={{
                  height: '120px',
                  cursor: 'pointer',
                  border: '1px solid #e8e8e8',
                  borderRadius: '8px',
                }}
                bodyStyle={{
                  padding: '16px',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
                onClick={() => handleArticleClick(article._id)}
              >
                <div>
                  <Text
                    style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#333',
                      display: 'block',
                      marginBottom: '8px',
                      lineHeight: '1.3',
                    }}
                  >
                    {article.title}
                  </Text>
                  <Text
                    // type="secondary"
                    style={{
                      fontSize: '12px',
                      lineHeight: '1.4',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      color: '#4e4c4cff',
                    }}
                  >
                    {article.content?.substring(0, 120) || article.description?.substring(0, 120)}
                    {(article.content?.length > 120 || article.description?.length > 120) && '...'}
                    {/* {article.content || article.description || 'Click to read more...'} */}
                  </Text>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {popularPosts.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '40px',
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #e8e8e8',
            }}
          >
            <Text type="secondary">No popular posts available for this category.</Text>
          </div>
        )}
      </div>

      {/* Articles Sections */}
      {articlesError ? (
        <Alert
          message="Error Loading Articles"
          description={articlesError?.message || 'Failed to load articles for this category'}
          type="error"
          showIcon
          style={{ marginBottom: '20px' }}
          action={
            <Button size="small" onClick={() => dispatch(fetchFaqArticlesByCategory({ categoryId: id, limit: 50 }))}>
              Retry
            </Button>
          }
        />
      ) : (
        <Collapse
          activeKey={expandedPanels}
          onChange={handleCollapseChange}
          style={{ backgroundColor: 'transparent' }}
          expandIcon={({ isActive }) =>
            isActive ? (
              <ChevronUp size={16} style={{ marginTop: '10px' }} />
            ) : (
              <ChevronDown size={16} style={{ marginTop: '10px' }} />
            )
          }
          ghost
        >
          {sections.map((section) => (
            <Panel
              header={
                <Title level={4} style={{ margin: 0, fontWeight: '600', color: '#333' }}>
                  {section.title}
                </Title>
              }
              key={section.key}
              style={{
                backgroundColor: 'white',
                border: '1px solid #e8e8e8',
                borderRadius: '8px',
                marginBottom: '16px',
                overflow: 'hidden',
                padding: '18px 16px',
              }}
            >
              <div style={{ padding: '0 16px' }}>
                {section.articles.map((article, index) => (
                  <div
                    key={article._id}
                    style={{
                      padding: '16px 0',
                      borderBottom: index < section.articles.length - 1 ? '1px solid #f0f0f0' : 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                    }}
                    onClick={() => handleArticleClick(article._id)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f8f9fa';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: '16px' }}>
                        <Text
                          style={{
                            fontSize: '14px',
                            fontWeight: '500',
                            color: '#333',
                            display: 'block',
                            marginBottom: '4px',
                            lineHeight: '1.4',
                          }}
                        >
                          {article.title}
                        </Text>
                        <Text
                          // type="secondary"
                          style={{
                            fontSize: '13px',
                            lineHeight: '1.4',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            color: '#4e4c4cff',
                          }}
                        >
                          {article.content?.substring(0, 100) || article.description?.substring(0, 100)}
                          {(article.content?.length > 100 || article.description?.length > 100) && '...'}
                        </Text>
                      </div>
                      <ChevronRight size={16} style={{ color: '#bfbfbf', marginTop: '2px' }} />
                    </div>
                  </div>
                ))}

                {section.articles.length === 0 && (
                  <div style={{ padding: '16px 0', textAlign: 'center' }}>
                    <Text type="secondary" style={{ fontStyle: 'italic' }}>
                      No articles available in this section.
                    </Text>
                  </div>
                )}
              </div>
            </Panel>
          ))}
        </Collapse>
      )}

      {/* Empty State */}
      {!articlesLoading && !articlesError && (!categoryArticles || categoryArticles.length === 0) && (
        <Alert
          message="No Articles Found"
          description="This category doesn't have any articles yet."
          type="info"
          showIcon
          style={{ marginTop: '20px' }}
        />
      )}
    </div>
  );
};

export default ArticleCategory;
