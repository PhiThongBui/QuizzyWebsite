/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Typography, Card, Row, Col, Button, Tag, Skeleton, Alert, Divider, Breadcrumb, Space, Tooltip } from 'antd';
import { ArrowLeft, Eye, Calendar, User, BookOpen, ChevronLeft, ChevronRight, Share2 } from 'lucide-react';
import {
  fetchFaqArticleById,
  fetchFaqArticlesByCategory,
  incrementArticleView,
  selectCurrentFaqArticle,
  selectCurrentFaqArticleError,
  selectCurrentFaqArticleLoading,
  selectCategoryFaqArticles,
  selectCategoryFaqArticlesLoading,
  selectCategoryFaqArticlesError,
} from '@/redux/slices/faqArticleSlice';
import '../../styles/pages/learner/ArticleDetail.css';

const { Title, Text, Paragraph } = Typography;

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [relatedCurrentPage, setRelatedCurrentPage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const relatedArticlesPerPage = 3;

  const article = useSelector(selectCurrentFaqArticle);
  const loading = useSelector(selectCurrentFaqArticleLoading);
  const error = useSelector(selectCurrentFaqArticleError);

  const relatedArticles = useSelector(selectCategoryFaqArticles);
  const relatedLoading = useSelector(selectCategoryFaqArticlesLoading);
  const relatedError = useSelector(selectCategoryFaqArticlesError);

  useEffect(() => {
    if (id) {
      dispatch(fetchFaqArticleById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (article && article.categoryId?._id) {
      dispatch(
        fetchFaqArticlesByCategory({
          categoryId: article.categoryId._id,
          limit: 20,
        }),
      );
    }
  }, [dispatch, article]);

  useEffect(() => {
    if (article && id) {
      // Increment view count when article is loaded
      dispatch(incrementArticleView(id));
    }
  }, [dispatch, article, id]);

  useEffect(() => {
    if (id) {
      dispatch(fetchFaqArticleById(id)).then((res) => {
        // Sau khi fetch xong article, mới gọi tăng views
        if (!res.error) {
          dispatch(incrementArticleView(id));
        }
      });
    }
  }, [dispatch, id]);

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Function to format content with proper line breaks
  const formatContent = (content) => {
    if (!content) return '';

    // Check if content already contains HTML tags
    const hasHtmlTags = /<[^>]*>/g.test(content);

    if (hasHtmlTags) {
      // Content already has HTML tags, use as is
      return content;
    } else {
      // Content is plain text, convert line breaks to HTML
      return content
        .replace(/\n\n/g, '</p><p>') // Double line breaks become paragraph breaks
        .replace(/\n/g, '<br/>') // Single line breaks become <br> tags
        .replace(/^(.*)$/, '<p>$1</p>'); // Wrap entire content in paragraph tags
    }
  };

  const handleRelatedArticleClick = (articleId) => {
    if (articleId !== id) {
      navigate(`/help/articles/${articleId}`);
    }
  };

  const handleBackToHelp = () => {
    navigate('/help');
  };

  // Filter out current article from related articles
  const filteredRelatedArticles = relatedArticles.filter((relatedArticle) => relatedArticle._id !== id);

  const totalRelatedPages = Math.ceil(filteredRelatedArticles.length / relatedArticlesPerPage);
  const relatedStartIndex = relatedCurrentPage * relatedArticlesPerPage;
  const relatedEndIndex = relatedStartIndex + relatedArticlesPerPage;
  const currentRelatedArticles = filteredRelatedArticles.slice(relatedStartIndex, relatedEndIndex);

  const handlePrevRelated = () => {
    if (relatedCurrentPage > 0 && !isTransitioning) {
      setIsTransitioning(true);
      setTimeout(() => {
        setRelatedCurrentPage(relatedCurrentPage - 1);
        setIsTransitioning(false);
      }, 300);
    }
  };

  const handleNextRelated = () => {
    if (relatedCurrentPage < totalRelatedPages - 1 && !isTransitioning) {
      setIsTransitioning(true);
      setTimeout(() => {
        setRelatedCurrentPage(relatedCurrentPage + 1);
        setIsTransitioning(false);
      }, 300);
    }
  };

  if (loading) {
    return (
      <div className="article-detail-container">
        <Skeleton.Button size="small" className="loading-skeleton-button" />
        <Skeleton.Input size="large" className="loading-skeleton-input" />
        <Card>
          <Skeleton paragraph={{ rows: 8 }} />
        </Card>
        <div className="loading-related-section">
          <Skeleton.Input size="large" className="loading-skeleton-input" />
          <Row gutter={[16, 16]}>
            {[1, 2, 3].map((item) => (
              <Col xs={24} sm={8} key={item}>
                <Card>
                  <Skeleton paragraph={{ rows: 3 }} />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="article-detail-container">
        <Alert
          message="Error Loading Article"
          description={error || 'Failed to load the article. Please try again.'}
          type="error"
          showIcon
          action={
            <Button size="small" onClick={() => dispatch(fetchFaqArticleById(id))}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (!article && !loading) {
    return (
      <div className="article-detail-container">
        <Alert
          message="Article Not Found"
          description="The article you're looking for doesn't exist or has been removed."
          type="warning"
        />
      </div>
    );
  }

  const categoryColor = getCategoryColor(article.categoryId?.name);

  return (
    <div className="article-detail-container">
      {/* Navigation */}
      <div className="navigation-section">
        <Breadcrumb>
          <Breadcrumb.Item>
            <Link to="/help">Help Center</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>{article.categoryId?.name || 'Articles'}</Breadcrumb.Item>
          <Breadcrumb.Item>{article.title}</Breadcrumb.Item>
        </Breadcrumb>
      </div>

      {/* Article Header */}
      <div className="article-header">
        {article.categoryId && (
          <Tag color={categoryColor} className="category-tag">
            {article.categoryId.name}
          </Tag>
        )}

        <Title level={1} className="article-title">
          {article.title}
        </Title>

        <Space size="large" className="article-meta">
          <Space size="small">
            <Eye size={16} />
            <Text type="secondary">{article.views} views</Text>
          </Space>

          <Space size="small">
            <Calendar size={16} />
            <Text type="secondary">Created {formatDate(article.createdAt)}</Text>
          </Space>

          {article.createdBy && (
            <Space size="small">
              <User size={16} />
              <Text type="secondary">{article.createdBy.name || 'Support Team'}</Text>
            </Space>
          )}
        </Space>
      </div>

      {/* Article Content */}
      <Card className="article-content-card">
        <div className="article-content" dangerouslySetInnerHTML={{ __html: formatContent(article.content) }} />
      </Card>

      {/* Related Articles Section */}
      {filteredRelatedArticles.length > 0 && (
        <div className="related-articles-section">
          <div className="related-articles-header">
            <Title level={3} className="related-articles-title">
              <BookOpen size={24} />
              Related Articles
            </Title>

            {totalRelatedPages > 1 && (
              <div className="navigation-buttons">
                <Button
                  type="text"
                  icon={<ChevronLeft size={16} />}
                  onClick={handlePrevRelated}
                  disabled={relatedCurrentPage === 0 || isTransitioning}
                  className="nav-button"
                />
                <Button
                  type="text"
                  icon={<ChevronRight size={16} />}
                  onClick={handleNextRelated}
                  disabled={relatedCurrentPage >= totalRelatedPages - 1 || isTransitioning}
                  className="nav-button"
                />
              </div>
            )}
          </div>

          {relatedLoading ? (
            <Row gutter={[16, 16]}>
              {[1, 2, 3].map((item) => (
                <Col xs={24} sm={8} key={item}>
                  <Card>
                    <Skeleton paragraph={{ rows: 3 }} />
                  </Card>
                </Col>
              ))}
            </Row>
          ) : relatedError ? (
            <Alert message="Failed to load related articles" description={relatedError} type="error" showIcon />
          ) : (
            <div className={`related-articles-grid ${isTransitioning ? 'transitioning' : ''}`}>
              <Row gutter={[16, 16]}>
                {currentRelatedArticles.map((relatedArticle) => {
                  const relatedCategoryColor = getCategoryColor(relatedArticle.categoryId?.name);

                  return (
                    <Col xs={24} sm={8} key={relatedArticle._id}>
                      <Card
                        hoverable
                        className="related-article-card"
                        onClick={() => handleRelatedArticleClick(relatedArticle._id)}
                      >
                        <div className="related-card-header" style={{ backgroundColor: relatedCategoryColor }}>
                          <Tag className="related-card-tag" style={{ color: relatedCategoryColor }}>
                            {relatedArticle.categoryId?.name || 'General'}
                          </Tag>
                        </div>

                        <Title level={5} className="related-card-title" ellipsis={{ rows: 2 }}>
                          {relatedArticle.title}
                        </Title>

                        <Text type="secondary" className="related-card-content" ellipsis={{ rows: 2 }}>
                          {relatedArticle.content?.replace(/<[^>]*>/g, '').substring(0, 100) || 'Click to read more...'}
                        </Text>

                        <div className="related-card-footer">
                          <span className="related-card-views">
                            <Eye size={12} />
                            {(relatedArticle.views || 0).toLocaleString()}
                          </span>
                          <Button
                            type="link"
                            size="small"
                            className="read-more-button"
                            style={{ color: relatedCategoryColor }}
                          >
                            Read more →
                          </Button>
                        </div>
                      </Card>
                    </Col>
                  );
                })}
              </Row>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <Divider />
      <div className="article-footer">
        <Text type="secondary">Was this article helpful? If you need more assistance, feel free to ask a question.</Text>
        <div className="footer-actions">
          <Link to="/questions/create">
            <Button type="primary">Ask a Question</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetail;
