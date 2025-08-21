/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { Typography, Card, Row, Col, Input, Button, Collapse, Spin, Alert, Skeleton, Flex, Tag } from 'antd';
import {
  Search,
  BookOpen,
  Users,
  Settings,
  Shield,
  HelpCircle,
  Star,
  Book,
  Database,
  Globe,
  ChevronLeft,
  ChevronRight,
  Share2,
} from 'lucide-react';
import '../../styles/pages/public/HelpCenter.css';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAllCategories,
  selectCategories,
  selectCategoriesError,
  selectCategoriesLoading,
} from '@/redux/slices/categorySlice';

import {
  fetchAllFaqArticles,
  fetchFaqArticlesByCategory,
  selectFaqArticles,
  selectFaqArticlesLoading,
  selectFaqArticlesError,
  selectCategoryFaqArticles,
  selectCategoryFaqArticlesLoading,
  selectCategoryFaqArticlesError,
} from '@/redux/slices/faqArticleSlice';

const { Title, Text, Paragraph } = Typography;
const { Panel } = Collapse;

const HelpCenter = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const articlesPerPage = 3;

  const categories = useSelector(selectCategories);
  const categoriesLoading = useSelector(selectCategoriesLoading);
  const categoriesError = useSelector(selectCategoriesError);

  const allFaqArticles = useSelector(selectFaqArticles);
  const allFaqArticlesLoading = useSelector(selectFaqArticlesLoading);
  const allFaqArticlesError = useSelector(selectFaqArticlesError);

  const categoryFaqArticles = useSelector(selectCategoryFaqArticles);
  const categoryFaqArticlesLoading = useSelector(selectCategoryFaqArticlesLoading);
  const categoryFaqArticlesError = useSelector(selectCategoryFaqArticlesError);

  const faqArticles = selectedCategoryId ? categoryFaqArticles : allFaqArticles;
  const faqArticlesLoading = selectedCategoryId ? categoryFaqArticlesLoading : allFaqArticlesLoading;
  const faqArticlesError = selectedCategoryId ? categoryFaqArticlesError : allFaqArticlesError;

  useEffect(() => {
    dispatch(fetchAllCategories());
    dispatch(fetchAllFaqArticles({ limit: 50 }));
  }, [dispatch]);

  useEffect(() => {
    if (selectedCategoryId) {
      dispatch(fetchFaqArticlesByCategory({ categoryId: selectedCategoryId, limit: 50 }));
    }
    setCurrentPage(0);
  }, [selectedCategoryId, dispatch]);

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

  const getIconByName = (categoryName) => {
    const name = categoryName.toLowerCase();

    if (name.includes('study') || name.includes('flashcard') || name.includes('mode')) {
      return <BookOpen size={24} />;
    } else if (name.includes('account') || name.includes('profile') || name.includes('user')) {
      return <Users size={24} />;
    } else if (name.includes('technical') || name.includes('support') || name.includes('setting')) {
      return <Settings size={24} />;
    } else if (name.includes('general') || name.includes('basic')) {
      return <Star size={24} />;
    } else if (name.includes('learning') || name.includes('education') || name.includes('set')) {
      return <Book size={24} />;
    } else if (name.includes('web') || name.includes('online') || name.includes('search')) {
      return <Globe size={24} />;
    } else if (name.includes('share') || name.includes('collaboration') || name.includes('permission')) {
      return <Share2 size={24} />;
    } else {
      return <HelpCircle size={24} />;
    }
  };

  const handleRetry = () => {
    dispatch(fetchAllCategories());
    if (selectedCategoryId) {
      dispatch(fetchFaqArticlesByCategory({ categoryId: selectedCategoryId, limit: 50 }));
    } else {
      dispatch(fetchAllFaqArticles({ limit: 50 }));
    }
  };

  const handleCategorySelect = (categoryId) => {
    navigate(`/help/category/${categoryId}`);
  };

  const handleArticleClick = (articleId) => {
    navigate(`/help/articles/${articleId}`);
  };

  const selectedCategory = categories.find((cat) => cat._id === selectedCategoryId);

  const filteredFaqArticles = faqArticles.filter((item) => {
    const matchSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase());

    return matchSearch;
  });

  const totalPages = Math.ceil(filteredFaqArticles.length / articlesPerPage);
  const startIndex = currentPage * articlesPerPage;
  const endIndex = startIndex + articlesPerPage;
  const currentArticles = filteredFaqArticles.slice(startIndex, endIndex);

  // Updated navigation with transition
  const handlePrevPage = () => {
    if (currentPage > 0 && !isTransitioning) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentPage(currentPage - 1);
        setIsTransitioning(false);
      }, 300);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1 && !isTransitioning) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentPage(currentPage + 1);
        setIsTransitioning(false);
      }, 300);
    }
  };

  const renderCategorySkeleton = () => (
    <Row gutter={[24, 24]}>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <Col xs={24} sm={12} lg={8} key={item}>
          <Card className="category-card">
            <Skeleton.Avatar size={64} className="category-skeleton-avatar" />
            <Skeleton.Input className="category-skeleton-title" />
            <Skeleton.Input size="small" className="category-skeleton-desc" />
            <Skeleton.Input size="small" className="category-skeleton-desc-2" />
          </Card>
        </Col>
      ))}
    </Row>
  );

  const renderCategoryError = () => (
    <Alert
      message="Error Loading Categories"
      description={categoriesError || 'Failed to load help categories. Please try again.'}
      type="error"
      showIcon
      action={
        <Button size="small" danger onClick={handleRetry}>
          Retry
        </Button>
      }
      className="category-error-alert"
    />
  );

  const renderArticlesSkeleton = () => (
    <Row gutter={[16, 16]}>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <Col xs={24} sm={12} lg={12} key={item}>
          <Card className="article-skeleton-card">
            <Skeleton.Input className="article-skeleton-title" />
            <Skeleton.Input size="small" className="article-skeleton-desc" />
            <Skeleton.Input size="small" className="article-skeleton-desc-2" />
          </Card>
        </Col>
      ))}
    </Row>
  );

  const categoriesToShow = !categoriesLoading && !categoriesError && categories.length > 0 ? categories : [];

  return (
    <div className="help-center-container">
      <div className="help-header">
        <Title level={1}>Frequently Asked Questions</Title>
      </div>

      <section className="help-categories">
        {categoriesLoading && renderCategorySkeleton()}
        {categoriesError && !categoriesLoading && renderCategoryError()}

        {!categoriesLoading && (
          <Row gutter={[24, 24]}>
            {categoriesToShow.map((category, index) => (
              <Col xs={24} sm={12} lg={8} key={category._id || index}>
                <Card
                  className={`category-card ${selectedCategoryId === category._id ? 'active' : ''}`}
                  hoverable
                  onClick={() => handleCategorySelect(category._id)}
                >
                  <div className="category-icon">{getIconByName(category.name)}</div>
                  <Title level={4}>{category.name}</Title>
                  <Text type="secondary">{category.description}</Text>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </section>

      <section className="popular-articles">
        <div className="articles-header">
          <Title level={2} className="articles-title">
            Popular Articles
          </Title>

          {totalPages > 1 && (
            <div className="navigation-controls">
              <Button
                type="text"
                icon={<ChevronLeft size={16} />}
                onClick={handlePrevPage}
                disabled={currentPage === 0 || isTransitioning}
                className="nav-button"
              />
              <Button
                type="text"
                icon={<ChevronRight size={16} />}
                onClick={handleNextPage}
                disabled={currentPage >= totalPages - 1 || isTransitioning}
                className="nav-button"
              />
            </div>
          )}
        </div>

        <div className="articles-container">
          {faqArticlesLoading ? (
            renderArticlesSkeleton()
          ) : faqArticlesError ? (
            <Alert
              message="Failed to load FAQ articles."
              description={faqArticlesError}
              type="error"
              showIcon
              className="articles-error-alert"
            />
          ) : (
            <>
              <div className={`articles-grid ${isTransitioning ? 'transitioning' : ''}`}>
                <Row gutter={[24, 24]}>
                  {currentArticles.map((article, index) => {
                    const categoryColor = getCategoryColor(article.categoryId?.name);

                    return (
                      <Col xs={24} md={8} key={article._id}>
                        <div className="help-article-card" onClick={() => handleArticleClick(article._id)}>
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
                              {article.categoryId?.name || 'General'}
                            </Tag>
                          </div>

                          <div style={{ padding: '20px' }}>
                            <Title
                              level={4}
                              style={{
                                margin: '0 0 8px 0',
                                fontWeight: '700',
                                fontSize: '16px',
                                lineHeight: '1.4',
                              }}
                            >
                              {article.title}
                            </Title>

                            <Text
                              style={{
                                fontSize: '14px',
                                display: 'block',
                                marginBottom: '16px',
                                lineHeight: '1.6',
                                color: '#646f90',
                              }}
                              ellipsis={{ rows: 2 }}
                            >
                              {article.content || article.description || 'Click to read more...'}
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
                            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path
                                  d="M12 4.5C7 4.5 2.73 7.61 1 12C2.73 16.39 7 19.5 12 19.5C17 19.5 21.27 16.39 23 12C21.27 7.61 17 4.5 12 4.5ZM12 17C9.24 17 7 14.76 7 12C7 9.24 9.24 7 12 7C14.76 7 17 9.24 17 12C17 14.76 14.76 17 12 17ZM12 9C10.34 9 9 10.34 9 12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12C15 10.34 13.66 9 12 9Z"
                                  fill="#A0A6BC"
                                />
                              </svg>
                            </span>
                            {(article.views || 0).toLocaleString()} views
                          </div>
                        </div>
                      </Col>
                    );
                  })}
                </Row>
              </div>

              {searchQuery && filteredFaqArticles.length === 0 && (
                <Alert
                  message="No Results Found"
                  description="Try adjusting your search terms or choose a different category."
                  type="info"
                  showIcon
                  className="no-results-alert"
                />
              )}

              {!searchQuery && filteredFaqArticles.length === 0 && (
                <Alert
                  message="No articles available"
                  description={
                    selectedCategoryId ? 'This category has no articles yet.' : 'No articles have been created yet.'
                  }
                  type="info"
                  showIcon
                  className="empty-state-alert"
                />
              )}
            </>
          )}
        </div>
      </section>

      <div className="help-footer">
        <Text type="secondary">
          Can't find what you're looking for? Our support team is here to help you with any questions.
        </Text>
        <div className="footer-button-container">
          <Link to={'/questions/create'}>
            <Button type="primary" size="middle">
              Ask Questions
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HelpCenter;
