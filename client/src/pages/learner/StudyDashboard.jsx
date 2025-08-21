/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Typography, Card, Row, Col, Button, Avatar, Flex, Tabs, Empty, Tag, Progress, Spin, Skeleton, Tooltip } from 'antd';
import {
  Plus,
  Clock,
  Star,
  BookOpen,
  UserIcon,
  Search,
  TrendingUp,
  Award,
  Book,
  Users,
  Mail,
  Lock,
  School,
  Laptop,
  Share,
  ChevronLeft,
  ChevronRight,
  Eye,
  Folder,
  Settings,
  Globe,
  Share2,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRecentStudySets, fetchUserCreatedStudySets } from '@/redux/slices/studySetSlice';
import { getUserFolders } from '@/redux/slices/folderSlice';
import { fetchTopCreators } from '@/redux/slices/topCreator';
import '@/styles/pages/learner/Dashboard.css';
import { store } from '@/redux/store/store';
import { usePageAds } from '@/hooks/usePageAds';
import { apiGetTopCreators, apiIncrementStudySetView } from '@/apis/topcreator/topcreator';
import AdSlot from '@/components/AdSlot';
import {
  fetchMostPopularArticlesByCategory,
  selectPopularFaqArticles,
  selectPopularFaqArticlesError,
  selectPopularFaqArticlesLoading,
} from '@/redux/slices/faqArticleSlice';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

// Custom styles for enhanced UI/UX
const styles = {
  sectionTitle: {
    fontWeight: '700',
    margin: 0,
    position: 'relative',
    paddingBottom: '8px',
    display: 'inline-block',
  },
  viewAllButton: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#3B4C9B',
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateX(4px)',
    },
  },
  sectionContainer: {
    marginBottom: '48px',
    position: 'relative',
    padding: '16px',
    background: '#FFFFFF',
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  },
  cardHover: {
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    },
  },
  dashboardHero: {
    background: 'linear-gradient(135deg, #4257B2 0%, #3B4C9B 100%)',
    padding: '32px 24px',
    borderRadius: '16px',
    marginBottom: '32px',
    overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 8px 32px rgba(66, 87, 178, 0.25)',
  },
  contentSection: {
    background: '#FFFFFF',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  },
  tabStyle: {
    fontSize: '16px',
    padding: '12px 16px',
  },
};

const StudyDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    recent: recentSets,
    loadingRecent,
    errorRecent,
    created: createdSets,
    loadingCreated,
    errorCreated,
  } = useSelector((state) => state.studySet);
  const { folders, loading: loadingFolders, error: errorFolders } = useSelector((state) => state.folder);

  const popularArticles = useSelector(selectPopularFaqArticles);
  const popularArticlesLoading = useSelector(selectPopularFaqArticlesLoading);
  const popularArticlesError = useSelector(selectPopularFaqArticlesError);

  const [activeTab, setActiveTab] = useState('recent');
  const { ads, loading: adsLoading } = usePageAds('dashboard');

  useEffect(() => {
    const state = store.getState();
    console.log('Full Redux State:', state);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    dispatch(fetchRecentStudySets({ search: '', limit: 6 })); // Pass limit: 6
    dispatch(fetchUserCreatedStudySets({ search: '', limit: 6 })); // Pass limit: 6
    dispatch(getUserFolders({ search: '', limit: 6 }));
    dispatch(fetchMostPopularArticlesByCategory({ limit: 4 }));
  }, [isAuthenticated, navigate, dispatch]);

  React.useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(30px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes scaleUp {
        from {
          opacity: 0;
          transform: scale(0.95);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      .dashboard-item {
        opacity: 0;
        animation: fadeIn 0.5s ease forwards;
      }
      .dashboard-container section {
        transition: all 0.3s ease;
      }
      .dashboard-container .study-set-card,
      .dashboard-container .folder-card,
      .dashboard-container .create-folder-card {
        transform-origin: center;
        transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .dashboard-container .study-set-card:hover,
      .dashboard-container .folder-card:hover,
      .dashboard-container .create-folder-card:hover {
        transform: translateY(-6px);
        box-shadow: 0 12px 20px rgba(0, 0, 0, 0.1);
      }
      .popular-articles-section, .top-authors-section {
        animation: scaleUp 0.5s ease forwards;
        animation-delay: 0.1s;
        opacity: 0;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const getCategoryColor = (categoryName) => {
    const colorMap = {
      Account: '#FF8A52',
      'Learning Sets': '#3CCFCF',
      'Study Modes': '#4257B2',
      'Search & Discover': '#FFCD1F',
      'Collaboration & Sharing': '#34C759',
      'General Support': '#FF6B81',
    };

    return colorMap[categoryName] || '#999999'; // fallback: xám trung tính
  };

  const getCategoryClassName = (categoryName) => {
    const baseClass = 'pa-custom-tag';
    const categoryClass = categoryName?.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-');

    switch (categoryClass) {
      case 'account':
        return `${baseClass} pa-tag-account`;
      case 'learning-sets':
        return `${baseClass} pa-tag-learning-sets`;
      case 'study-modes':
        return `${baseClass} pa-tag-study-modes`;
      case 'search-discover':
        return `${baseClass} pa-tag-search-discover`;
      case 'collaboration-sharing':
        return `${baseClass} pa-tag-collaboration-sharing`;
      case 'general-support':
        return `${baseClass} pa-tag-general-support`;
      default:
        return `${baseClass} pa-tag-default`;
    }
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

  const handleArticleClick = (articleId) => {
    navigate(`/help/articles/${articleId}`);
  };

  const renderPopularArticlesSection = () => {
    if (popularArticlesLoading) {
      return (
        <section className="popular-articles-section" style={{ ...styles.sectionContainer, marginTop: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <Flex align="center" gap={12}>
              <div
                style={{
                  backgroundColor: '#FFCD1F20',
                  borderRadius: '50%',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(255, 205, 31, 0.2)',
                }}
              >
                <Search size={24} color="#FFCD1F" />
              </div>
              <Title level={3} style={{ margin: 0, fontWeight: 'bold', fontSize: '24px' }}>
                Popular Articles
              </Title>
            </Flex>
          </div>

          <Row gutter={[24, 24]}>
            {[1, 2, 3, 4].map((item) => (
              <Col xs={24} md={12} key={item}>
                <Card loading style={{ height: '200px' }} />
              </Col>
            ))}
          </Row>
        </section>
      );
    }

    if (popularArticlesError) {
      return (
        <section className="popular-articles-section" style={{ ...styles.sectionContainer, marginTop: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <Flex align="center" gap={12}>
              <div
                style={{
                  backgroundColor: '#FFCD1F20',
                  borderRadius: '50%',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(255, 205, 31, 0.2)',
                }}
              >
                <Search size={24} color="#FFCD1F" />
              </div>
              <Title level={3} style={{ margin: 0, fontWeight: 'bold', fontSize: '24px' }}>
                Popular Articles
              </Title>
            </Flex>
          </div>

          <Empty description="Failed to load popular articles" style={{ margin: '40px 0' }}>
            <Button type="primary" onClick={() => dispatch(fetchMostPopularArticlesByCategory({ limit: 4 }))}>
              Try Again
            </Button>
          </Empty>
        </section>
      );
    }

    if (!popularArticles || popularArticles.length === 0) {
      return (
        <section className="popular-articles-section" style={{ ...styles.sectionContainer, marginTop: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <Flex align="center" gap={12}>
              <div
                style={{
                  backgroundColor: '#FFCD1F20',
                  borderRadius: '50%',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(255, 205, 31, 0.2)',
                }}
              >
                <Search size={24} color="#FFCD1F" />
              </div>
              <Title level={3} style={{ margin: 0, fontWeight: 'bold', fontSize: '24px' }}>
                Popular Articles
              </Title>
            </Flex>
          </div>

          <Empty description="No popular articles available" style={{ margin: '40px 0' }} />
        </section>
      );
    }

    return (
      <section className="popular-articles-section" style={{ ...styles.sectionContainer, marginTop: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <Flex align="center" gap={12}>
            <div
              style={{
                backgroundColor: '#FFCD1F20',
                borderRadius: '50%',
                width: '44px',
                height: '44px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(255, 205, 31, 0.2)',
              }}
            >
              <Search size={24} color="#FFCD1F" />
            </div>
            <Title level={3} style={{ margin: 0, fontWeight: 'bold', fontSize: '24px' }}>
              Popular Articles
            </Title>
          </Flex>
          <Tooltip title="Explore more support articles">
            <Button
              type="link"
              style={{ ...styles.viewAllButton, color: '#FFCD1F', fontSize: '15px' }}
              onClick={() => navigate('/help')}
            >
              Help Center <span style={{ marginLeft: '4px' }}>→</span>
            </Button>
          </Tooltip>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <Text style={{ fontSize: '15px', color: '#646f90' }}>
            Most viewed guides and support articles in our community
          </Text>
        </div>

        <Row gutter={[24, 24]}>
          {popularArticles.slice(0, 6).map((article, index) => {
            const categoryColor = getCategoryColor(article.category?.name);

            return (
              <Col xs={24} md={12} key={article._id}>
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
                  onClick={() => handleArticleClick(article._id)}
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
                    <div className={getCategoryClassName(article.category?.name)}>{article.category?.name || 'General'}</div>
                  </div>

                  <Flex align="flex-start" style={{ padding: '20px' }}>
                    {/* Icon circle */}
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
                      {getIconByName(article.category.name || 'book')}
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
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                          width: '53ch',
                        }}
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
                  </Flex>

                  {index === 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '50px',
                        right: '-30px',
                        transform: 'rotate(45deg)',
                        backgroundColor: categoryColor,
                        color: 'white',
                        padding: '2px 30px',
                        fontWeight: 'bold',
                        fontSize: '10px',
                        letterSpacing: '1px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                      }}
                    >
                      TRENDING
                    </div>
                  )}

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
      </section>
    );
  };

  const handleStudySetClick = async (id) => {
    try {
      await apiIncrementStudySetView(id);
    } finally {
      navigate(`/sets/${id}`);
    }
  };

  const renderStudySetCard = (studySet) => (
    <Col xs={24} sm={12} lg={8} key={studySet.id}>
      <Card
        className="study-set-card study-set-link"
        onClick={() => handleStudySetClick(studySet.id)}
        style={{ cursor: 'pointer' }}
      >
        <Title level={4} ellipsis={{ rows: 1 }}>
          {studySet.title}
        </Title>
        <Paragraph ellipsis={{ rows: 2 }} className="set-description">
          {studySet.description}
        </Paragraph>
        <div className="set-meta">
          <div className="set-tags">
            {studySet.tags.slice(0, 3).map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
            {studySet.tags.length > 3 && <Tag>+{studySet.tags.length - 3}</Tag>}
          </div>
          <Text className="cards-count">
            <BookOpen size={16} /> {studySet.flashcards.length} cards
          </Text>
        </div>
      </Card>
    </Col>
  );

  const renderFolderCard = (folder) => {
    const allSets = [...recentSets, ...createdSetsSafe];
    const folderSets = allSets.filter((set) => folder.studySets.includes(set.id));
    return (
      <Col xs={24} sm={12} lg={8} key={folder.id}>
        <Link to={`/folders/${folder.id}`} className="folder-link">
          <Card className="folder-card">
            <Title level={4} ellipsis={{ rows: 1 }}>
              {folder.name}
            </Title>
            <Paragraph ellipsis={{ rows: 2 }} className="folder-description">
              {folder.description}
            </Paragraph>
            <div className="folder-meta">
              <Text className="sets-count">
                <BookOpen size={16} /> {folder.studySets.length} sets
              </Text>
            </div>
          </Card>
        </Link>
      </Col>
    );
  };
  const createdSetsSafe = Array.isArray(createdSets) ? createdSets : [];

  //top author
  // Mock data cho từng timeframe

  const { creators, loading, error } = useSelector((state) => state.topcreator);

  const [activeTimeframe, setActiveTimeframe] = useState('7days');
  const [currentPage, setCurrentPage] = useState(0);
  const [displayedCreators, setDisplayedCreators] = useState([]);

  // Calculations dựa trên Redux data
  const itemsPerPage = 3;
  const allCreators = creators || []; // Sử dụng data từ Redux
  const totalPages = Math.ceil(allCreators.length / itemsPerPage);
  const maxPages = Math.max(0, totalPages - 1);

  // Function để load 3 items theo page
  // Function để load 3 items theo page từ Redux data
  const loadCreatorsForPage = (pageIndex) => {
    const startIndex = pageIndex * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return allCreators.slice(startIndex, endIndex);
  };

  // Functions
  const handleTimeframeChange = (timeframe) => {
    setActiveTimeframe(timeframe);
    setCurrentPage(0);

    // Gọi API để lấy data mới từ server
    dispatch(fetchTopCreators({ timeframe }));
  };

  const handleSlide = (direction) => {
    let newPage = currentPage;

    if (direction === 'next' && currentPage < maxPages) {
      newPage = currentPage + 1;
    } else if (direction === 'prev' && currentPage > 0) {
      newPage = currentPage - 1;
    }

    if (newPage !== currentPage) {
      setCurrentPage(newPage);
      setDisplayedCreators(loadCreatorsForPage(newPage));
    }
  };

  // useEffect
  useEffect(() => {
    // Fetch data ban đầu
    dispatch(fetchTopCreators({ timeframe: activeTimeframe }));
  }, [dispatch, activeTimeframe]);

  // useEffect để update displayedCreators khi Redux data thay đổi
  useEffect(() => {
    if (creators && creators.length > 0) {
      setDisplayedCreators(loadCreatorsForPage(currentPage));
    }
  }, [creators, currentPage]);

  // Reset currentPage khi timeframe thay đổi
  useEffect(() => {
    setCurrentPage(0);
  }, [activeTimeframe]);

  // ----  RETURN (Đã CHÈN AD BÊN TRÁI PHẢI) ----
  return (
    <Flex style={{ animation: 'fadeIn 0.4s ease-in-out', padding: '0 16px' }} justify="center" align="flex-start" gap={24}>
      {/* Left Ad with close button */}

      <AdSlot ad={ads[2]?.[0]} />

      {/* Main Dashboard Content */}
      <div className="dashboard-container" style={{ maxWidth: '1100px', width: '100%' }}>
        <section className="dashboard-header" style={styles.dashboardHero}>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.1,
              backgroundImage:
                'url("https://img.freepik.com/free-vector/geometric-science-education-background-vector-blue-digital-remix_53876-140234.jpg")',
              backgroundSize: 'cover',
            }}
          ></div>
          <Flex justify="space-between" align="center" style={{ position: 'relative', zIndex: 1 }}>
            <div className="user-welcome">
              <Title
                level={2}
                style={{
                  color: '#fff',
                  margin: 0,
                  fontWeight: '700',
                  fontSize: '32px',
                  marginBottom: '8px',
                  textShadow: '0 1px 4px rgba(0,0,0,0.15)',
                }}
              >
                Welcome back, {user?.username}!
              </Title>
              <Paragraph
                style={{
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '16px',
                  maxWidth: '600px',
                  lineHeight: '1.6',
                }}
              >
                Continue your learning journey or create new study materials. We've prepared resources tailored just for you.
              </Paragraph>
              <Flex gap={16} style={{ marginTop: '24px' }}>
                <Button
                  type="primary"
                  icon={<Plus size={16} />}
                  onClick={() => navigate('/sets/create')}
                  size="large"
                  style={{
                    backgroundColor: 'rgba(2,109,209,1)',
                    color: '#FFFFFF',
                    borderColor: 'white',
                    fontWeight: '600',
                    height: '48px',
                    padding: '0 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    borderRadius: '8px',
                  }}
                >
                  Create Study Set
                </Button>
              </Flex>
            </div>
          </Flex>
        </section>

        {/* Small Ad Banner */}

        <section style={{ margin: '24px 0', display: 'flex', justifyContent: 'center' }}>
          <AdSlot ad={ads[1]?.[0]} />
        </section>

        <section className="content-tabs-section">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            className="dashboard-tabs"
            size="large"
            tabBarStyle={{
              marginBottom: '20px',
              fontWeight: 600,
            }}
          >
            <TabPane
              tab={
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={16} />
                  Recent
                </span>
              }
              key="recent"
            >
              {loadingRecent ? (
                <Spin size="large" style={{ display: 'block', margin: '40px auto' }} />
              ) : errorRecent ? (
                <Empty
                  description={errorRecent.message || 'Failed to load study sets'}
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ) : recentSets.length > 0 ? (
                <Row gutter={[16, 16]}>{[...recentSets].map(renderStudySetCard)}</Row>
              ) : (
                <Empty description="No recent study sets found" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </TabPane>
            <TabPane
              tab={
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={16} />
                  Created by You
                </span>
              }
              key="created"
            >
              {loadingCreated ? (
                <Spin size="large" style={{ display: 'block', margin: '40px auto' }} />
              ) : errorCreated ? (
                <Empty
                  description={errorCreated.message || 'Failed to load study sets'}
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ) : createdSetsSafe.length > 0 ? (
                <Row gutter={[16, 16]}>{createdSetsSafe.map(renderStudySetCard)}</Row>
              ) : (
                <Empty description="You haven't created any study sets yet." image={Empty.PRESENTED_IMAGE_SIMPLE}>
                  <Button type="primary" onClick={() => navigate('/sets/create')}>
                    Create Your First Study Set
                  </Button>
                </Empty>
              )}
            </TabPane>
            <TabPane
              tab={
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <UserIcon size={16} />
                  Folders
                </span>
              }
              key="folders"
            >
              {loadingFolders ? (
                <Spin size="large" style={{ display: 'block', margin: '40px auto' }} />
              ) : errorFolders ? (
                <Empty description={errorFolders.message || 'Failed to load folders'} image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : folders.length > 0 ? (
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12} lg={8} key="create-folder">
                    <Card className="create-folder-card" onClick={() => navigate('/folders/create')}>
                      <div className="create-folder-content">
                        <Plus size={40} />
                        <Text>Create a new folder</Text>
                      </div>
                    </Card>
                  </Col>
                  {folders.map(renderFolderCard)}
                </Row>
              ) : (
                <Empty description="You haven't created any folders yet." image={Empty.PRESENTED_IMAGE_SIMPLE}>
                  <Button type="primary" onClick={() => navigate('/folders/create')}>
                    Create Your First Folder
                  </Button>
                </Empty>
              )}
            </TabPane>
          </Tabs>
        </section>

        {/* Popular Articles Section - Quizlet Style */}
        {renderPopularArticlesSection()}

        <section style={{ margin: '24px 0', display: 'flex', justifyContent: 'center' }}>
          <AdSlot ad={ads[3]?.[0]} />
        </section>

        {/* Top Authors Section - Quizlet Style */}
        <section className="top-authors-section" style={{ ...styles.sectionContainer, marginTop: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <Flex align="center" gap={12}>
              <div
                style={{
                  backgroundColor: '#4257B220',
                  borderRadius: '50%',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(66, 87, 178, 0.2)',
                }}
              >
                <Users size={24} color="#4257B2" />
              </div>
              <Title level={3} style={{ margin: 0, fontWeight: 'bold', fontSize: '24px' }}>
                Top Creators
              </Title>
            </Flex>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <Text style={{ fontSize: '15px', color: '#646f90' }}>
              Leading contributors with the most viewed study materials
            </Text>
          </div>

          {/* Timeframe Tabs */}
          <div style={{ marginBottom: '24px' }}>
            <div
              style={{
                display: 'flex',
                gap: '8px',
                backgroundColor: '#f5f6fa',
                padding: '4px',
                borderRadius: '12px',
                width: 'fit-content',
              }}
            >
              {[
                { key: '1day', label: 'Today', icon: '📅' },
                { key: '7days', label: 'This week', icon: '📊' },
                { key: '30days', label: 'This month', icon: '🏆' },
                { key: 'alltime', label: 'All', icon: '⭐' },
              ].map((timeframe) => (
                <button
                  key={timeframe.key}
                  onClick={() => handleTimeframeChange(timeframe.key)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: activeTimeframe === timeframe.key ? '#4257B2' : 'transparent',
                    color: activeTimeframe === timeframe.key ? 'white' : '#666',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>{timeframe.icon}</span>
                  {timeframe.label}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              margin: '0 40px',
            }}
          >
            <button
              onClick={() => handleSlide('prev')}
              disabled={currentPage === 0}
              style={{
                position: 'absolute',
                left: '1px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'white',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                cursor: currentPage === 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                opacity: currentPage === 0 ? 0.4 : 1,
              }}
            >
              <ChevronLeft size={20} color="#4257B2" />
            </button>
            <button
              onClick={() => handleSlide('next')}
              disabled={currentPage >= totalPages - 1}
              style={{
                position: 'absolute',
                right: '1px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'white',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                cursor: currentPage >= totalPages - 1 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                opacity: currentPage >= totalPages - 1 ? 0.4 : 1,
              }}
            >
              <ChevronRight size={20} color="#4257B2" />
            </button>
            {!loading && !error && displayedCreators.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  transition: 'opacity 0.3s ease-in-out',
                }}
              >
                {displayedCreators.map((creator, index) => {
                  const globalIndex = currentPage * itemsPerPage + index;
                  return (
                    <div
                      key={creator.id}
                      style={{
                        flex: '1',
                        minWidth: 0,
                      }}
                    >
                      <div
                        className="quizlet-creator-card"
                        style={{
                          borderRadius: '12px',
                          background: 'white',
                          padding: '24px',
                          cursor: 'pointer',
                          height: '280px',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                          position: 'relative',
                          overflow: 'hidden',
                          border: '1px solid #E3E6EF',
                        }}
                        onClick={() => navigate(`/library/${creator.id}`)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(0px)';
                          e.currentTarget.style.boxShadow = '0 10px 25px rgba(66, 87, 178, 0.15)';
                          e.currentTarget.style.borderColor = '#4257B2';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)';
                          e.currentTarget.style.borderColor = '#E3E6EF';
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            top: '16px',
                            right: '16px',
                            backgroundColor: globalIndex < 3 ? '#FFD700' : '#4257B2',
                            color: globalIndex < 3 ? '#333' : 'white',
                            borderRadius: '20px',
                            padding: '4px 12px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            zIndex: 2,
                          }}
                        >
                          #{globalIndex + 1}
                        </div>

                        <Flex vertical gap={16} style={{ position: 'relative', zIndex: 1, marginTop: '10px' }}>
                          <div>
                            {creator.avatar ? (
                              <Avatar
                                src={creator?.avatar?.url}
                                size={64}
                                style={{
                                  border: '3px solid rgba(66, 87, 178, 0.1)',
                                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                                }}
                              />
                            ) : (
                              <Avatar
                                size={64}
                                style={{
                                  backgroundColor: creator.avatarColor || '#4257B2',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  fontSize: '28px',
                                  border: '3px solid rgba(66, 87, 178, 0.1)',
                                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                                }}
                              >
                                {creator.avatarText}
                              </Avatar>
                            )}
                          </div>

                          <div>
                            <Title
                              level={5}
                              style={{
                                color: '#333',
                                margin: '0 0 6px 0',
                                fontWeight: '600',
                                fontSize: '18px',
                                lineHeight: '1.2',
                              }}
                            >
                              {creator.name}
                            </Title>
                          </div>

                          <Flex vertical gap={8}>
                            <Flex gap={6} align="center">
                              <Eye size={16} color="#4257B2" />
                              <Text style={{ color: '#555', fontWeight: '600', fontSize: '16px' }}>
                                <Folder size={16} color="#4257B2" />
                                {creator.totalViews?.toLocaleString() || 0} views
                              </Text>
                            </Flex>
                            <Flex gap={6} align="center">
                              <BookOpen size={16} color="#666" />
                              <Text style={{ color: '#666', fontWeight: '500' }}>
                                {creator.studySetCount?.toLocaleString() || 0} study sets
                              </Text>
                            </Flex>
                            <Flex gap={6} align="center">
                              <TrendingUp size={16} color="#666" />
                              <Text style={{ color: '#666', fontWeight: '500' }}>
                                {creator.avgViews?.toFixed(1) || 0} avg views/set
                              </Text>
                            </Flex>
                          </Flex>
                        </Flex>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentPage(index);
                  setDisplayedCreators(loadCreatorsForPage(index, activeTimeframe));
                }}
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: currentPage === index ? '#4257B2' : '#E3E6EF',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Right Ad */}

      <AdSlot ad={ads[4]?.[0]} />
    </Flex>
  );
};

export default StudyDashboard;
