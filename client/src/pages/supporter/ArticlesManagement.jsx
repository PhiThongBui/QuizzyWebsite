/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Row,
  Col,
  Statistic,
  List,
  Typography,
  Button,
  Space,
  Tag,
  Badge,
  Avatar,
  Tabs,
  Input,
  Select,
  Modal,
  message,
  Popconfirm,
  Tooltip,
  Switch,
} from 'antd';
import {
  FileTextOutlined,
  EyeOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  FilterOutlined,
  SortAscendingOutlined,
  FireOutlined,
  FolderOutlined,
  CalendarOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import {
  fetchAllFaqArticles,
  fetchMostPopularArticlesByCategory,
  incrementArticleView,
  hardDeleteFaqArticle, // Hard delete - permanent deletion
  clearError,
  clearArticles,
  clearDeleteError,
  clearDeleteSuccess,
  selectFaqArticles,
  selectFaqArticlesPagination,
  selectFaqArticlesLoading,
  selectFaqArticlesError,
  selectFaqStats,
  selectFaqStatsLoading,
  selectFaqStatsError,
  selectDeleteFaqArticleLoading,
  selectDeleteFaqArticleError,
  selectDeleteFaqArticleSuccess,
  fetchFaqArticleStats,
  createFaqArticle,
  // Import update slice actions and selectors
  updateFaqArticle,
  selectUpdateFaqArticleLoading,
  selectUpdateFaqArticleSuccess,
  selectUpdateFaqArticleError,
  clearUpdateSuccess,
  clearUpdateError,
  //delete
  selectHardDeleteFaqArticleSuccess,
  selectHardDeleteFaqArticleError,
  selectHardDeleteFaqArticleLoading,
  clearHardDeleteSuccess,
} from '@/redux/slices/faqArticleSlice';
import {
  fetchAllCategories,
  selectCategories,
  selectCategoriesLoading,
  selectCategoriesError,
} from '@/redux/slices/categorySlice';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Search } = Input;
const { Option } = Select;
const { confirm } = Modal;

const ArticleManagement = () => {
  const dispatch = useDispatch();

  // Redux selectors
  const articles = useSelector(selectFaqArticles);
  const pagination = useSelector(selectFaqArticlesPagination);
  const loading = useSelector(selectFaqArticlesLoading);
  const error = useSelector(selectFaqArticlesError);

  // Delete related selectors (only for permanent delete)
  const deleteLoading = useSelector(selectHardDeleteFaqArticleLoading);
  const deleteError = useSelector(selectHardDeleteFaqArticleError);
  const deleteSuccess = useSelector(selectHardDeleteFaqArticleSuccess);

  // Update related selectors (for status change)
  const updateLoading = useSelector(selectUpdateFaqArticleLoading);
  const updateSuccess = useSelector(selectUpdateFaqArticleSuccess);
  const updateError = useSelector(selectUpdateFaqArticleError);

  // Local state
  const [activeTab, setActiveTab] = useState('all');
  const [searchValue, setSearchValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('all'); // New status filter
  const [sortBy, setSortBy] = useState('views');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [deletingArticleId, setDeletingArticleId] = useState(null);
  const [statusChangingArticleId, setStatusChangingArticleId] = useState(null); // New state for status changes

  const categories = useSelector(selectCategories);
  const categoriesLoading = useSelector(selectCategoriesLoading);
  const categoriesError = useSelector(selectCategoriesError);

  const stats = useSelector(selectFaqStats);
  const statsLoading = useSelector(selectFaqStatsLoading);
  const statsError = useSelector(selectFaqStatsError);

  // Create modal state - Enhanced with subcategory support
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    content: '',
    categoryId: null,
    subcategory: null, // Added subcategory field
  });
  const [selectedCreateCategory, setSelectedCreateCategory] = useState(null); // Track selected category for subcategory filtering

  // Form validation state
  const [formErrors, setFormErrors] = useState({
    title: '',
    content: '',
    categoryId: '',
  });

  // Helper function to build filters
  const buildFilters = () => ({
    page: currentPage,
    limit: pageSize,
    sortBy,
    sortOrder,
    ...(selectedCategory && { categoryId: selectedCategory }),
    ...(searchValue && { search: searchValue }),
    ...(selectedStatus !== 'all' && { status: selectedStatus }),
  });

  // Fetch data on component mount and when filters change
  useEffect(() => {
    const filters = buildFilters();
    dispatch(fetchAllFaqArticles(filters));
  }, [dispatch, currentPage, pageSize, sortBy, sortOrder, selectedCategory, searchValue, selectedStatus]);

  // Fetch popular articles and categories once
  useEffect(() => {
    dispatch(fetchMostPopularArticlesByCategory({ limit: 6 }));
    dispatch(fetchAllCategories());
    dispatch(fetchFaqArticleStats());
  }, [dispatch]);

  // Handle permanent delete success/error
  useEffect(() => {
    if (deleteSuccess) {
      message.success('Article permanently deleted successfully');
      dispatch(clearHardDeleteSuccess());
      setDeletingArticleId(null);

      // Refresh the articles list
      dispatch(fetchAllFaqArticles(buildFilters()));
      // Refresh stats
      dispatch(fetchFaqArticleStats());
    }
  }, [deleteSuccess, dispatch]);

  useEffect(() => {
    if (deleteError) {
      message.error(`Delete operation failed: ${deleteError}`);
      dispatch(clearDeleteError());
      setDeletingArticleId(null);
    }
  }, [deleteError, dispatch]);

  // Handle update success/error (for status changes)
  useEffect(() => {
    if (updateSuccess) {
      message.success('Article status updated successfully');
      dispatch(clearUpdateSuccess());
      setStatusChangingArticleId(null);

      // Refresh the articles list
      dispatch(fetchAllFaqArticles(buildFilters()));
      // Refresh stats
      dispatch(fetchFaqArticleStats());
    }
  }, [updateSuccess, dispatch]);

  useEffect(() => {
    if (updateError) {
      message.error(`Status update failed: ${updateError}`);
      dispatch(clearUpdateError());
      setStatusChangingArticleId(null);
    }
  }, [updateError, dispatch]);

  // Validation functions
  const validateTitle = (title) => {
    if (!title.trim()) {
      return 'Title is required';
    }
    return '';
  };

  const validateContent = (content) => {
    if (!content.trim()) {
      return 'Content is required';
    }
    if (content.trim().length < 10) {
      return 'Content must be at least 10 characters long';
    }
    return '';
  };

  const validateCategory = (categoryId) => {
    if (!categoryId) {
      return 'Category is required';
    }
    return '';
  };

  const validateForm = () => {
    const errors = {
      title: validateTitle(createForm.title),
      content: validateContent(createForm.content),
      categoryId: validateCategory(createForm.categoryId),
    };

    setFormErrors(errors);
    return !Object.values(errors).some((error) => error !== '');
  };

  const showCreateModal = () => {
    setIsCreateModalVisible(true);
  };

  const handleCreateCancel = () => {
    setIsCreateModalVisible(false);
    setCreateForm({ title: '', content: '', categoryId: null, subcategory: null });
    setSelectedCreateCategory(null);
    setFormErrors({ title: '', content: '', categoryId: '' });
  };

  const handleCreateChange = (field, value) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }

    // Real-time validation for content
    if (field === 'content') {
      const contentError = validateContent(value);
      setFormErrors((prev) => ({ ...prev, content: contentError }));
    }
  };

  // Handle category change in create modal - Enhanced with subcategory logic
  const handleCreateCategoryChange = (categoryId) => {
    const category = categories.find((cat) => cat._id === categoryId);
    setSelectedCreateCategory(category);

    // Update form with selected category
    setCreateForm((prev) => ({
      ...prev,
      categoryId: categoryId,
      subcategory: null, // Reset subcategory when category changes
    }));

    // Clear category error when user selects a category
    if (formErrors.categoryId) {
      setFormErrors((prev) => ({ ...prev, categoryId: '' }));
    }
  };

  const handleCreateSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const submitData = {
        title: createForm.title.trim(),
        content: createForm.content.trim(),
        categoryId: createForm.categoryId,
        ...(createForm.subcategory && { subcategory: createForm.subcategory }),
      };

      await dispatch(createFaqArticle(submitData)).unwrap();
      message.success('Article created successfully');
      handleCreateCancel();
      dispatch(fetchAllFaqArticles(buildFilters()));
      dispatch(fetchFaqArticleStats());
    } catch (err) {
      message.error(err || 'Failed to create article');
    }
  };

  // Handle search
  const handleSearch = (value) => {
    setSearchValue(value);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Handle category filter
  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    setCurrentPage(1); // Reset to first page when filtering
  };

  // Handle status filter
  const handleStatusChange = (value) => {
    setSelectedStatus(value);
    setCurrentPage(1); // Reset to first page when filtering
  };

  // Handle sort change
  const handleSortChange = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
    setCurrentPage(1); // Reset to first page when sorting
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setSearchValue('');
    setSelectedCategory('');
    setSelectedStatus('all');
    setSortBy('views');
    setSortOrder('desc');
    setCurrentPage(1);
  };

  // Handle pagination
  const handlePageChange = (page, size) => {
    setCurrentPage(page);
    if (size !== pageSize) {
      setPageSize(size);
      setCurrentPage(1); // Reset về trang 1 khi thay đổi page size
    }
  };

  // Handle view article
  const handleViewArticle = async (articleId) => {
    try {
      await dispatch(incrementArticleView(articleId));
    } catch (error) {
      console.error('Error incrementing view:', error);
    }
  };

  // Handle status toggle (soft delete/activate) - UPDATED TO USE UPDATE SLICE
  const handleStatusToggle = async (article) => {
    const isCurrentlyActive = !article.isDeleted;
    const actionText = isCurrentlyActive ? 'deactivate' : 'activate';
    const confirmText = isCurrentlyActive
      ? 'This will hide the article from users but keep it in the system.'
      : 'This will make the article visible to users again.';

    confirm({
      title: `Confirm ${actionText.charAt(0).toUpperCase() + actionText.slice(1)}`,
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>Are you sure you want to {actionText} this article?</p>
          <p>
            <strong>Title:</strong> {article.title}
          </p>
          <p>
            <strong>Current Status:</strong> {isCurrentlyActive ? 'Active' : 'Inactive'}
          </p>
          <p style={{ color: '#1890ff', fontSize: '12px', marginTop: '8px' }}>{confirmText}</p>
        </div>
      ),
      okText: `Yes, ${actionText.charAt(0).toUpperCase() + actionText.slice(1)}`,
      okType: isCurrentlyActive ? 'danger' : 'primary',
      cancelText: 'Cancel',
      width: 480,
      onOk: async () => {
        try {
          setStatusChangingArticleId(article._id);
          // Use updateFaqArticle for status change
          await dispatch(
            updateFaqArticle({
              id: article._id,
              isDeleted: !article.isDeleted,
            }),
          ).unwrap();
        } catch (error) {
          console.error('Status change failed:', error);
          setStatusChangingArticleId(null);
        }
      },
      onCancel: () => {
        setStatusChangingArticleId(null);
      },
    });
  };

  // Handle permanent delete - UPDATED FUNCTION
  const handlePermanentDelete = (article) => {
    confirm({
      title: 'Permanent Delete - WARNING',
      icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
      content: (
        <div>
          <p style={{ color: '#ff4d4f', fontWeight: 'bold' }}>⚠️ This action cannot be undone!</p>
          <p>Are you sure you want to permanently delete this article?</p>
          <p>
            <strong>Title:</strong> {article.title}
          </p>
          <p>
            <strong>Category:</strong> {article.categoryId?.name || 'Unknown'}
          </p>
          <p style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '8px' }}>
            This will completely remove the article from the database. All data will be lost forever.
          </p>
        </div>
      ),
      okText: 'Permanently Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      width: 520,
      onOk: async () => {
        try {
          setDeletingArticleId(article._id);
          // Use hardDeleteFaqArticle for permanent deletion
          await dispatch(hardDeleteFaqArticle(article._id)).unwrap();
        } catch (error) {
          console.error('Permanent delete failed:', error);
          setDeletingArticleId(null);
        }
      },
      onCancel: () => {
        setDeletingArticleId(null);
      },
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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

  // Get status display information - NEW FUNCTION
  const getStatusInfo = (article) => {
    const isActive = !article.isDeleted;
    return {
      text: isActive ? 'Active' : 'Inactive',
      color: isActive ? '#52c41a' : '#faad14',
      icon: isActive ? <CheckCircleOutlined /> : <StopOutlined />,
    };
  };

  // Filter out deleted subcategories for selected category
  const availableSubcategories = selectedCreateCategory?.subcategories?.filter((sub) => !sub.isDeleted) || [];

  if (error) {
    return (
      <div className="article-management-container">
        <Card>
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Text type="danger">Error loading articles: {error}</Text>
            <br />
            <Button
              type="primary"
              onClick={() => dispatch(fetchAllFaqArticles({ page: 1, limit: 10 }))}
              style={{ marginTop: '16px' }}
            >
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="article-management-container" style={{ padding: '24px' }}>
      {/* Header */}
      <div className="article-management-header" style={{ marginBottom: '24px' }}>
        <Title level={2}>Article Management</Title>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={showCreateModal}>
            New Article
          </Button>
        </Space>
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading || statsLoading}>
            <Statistic title="Total Articles" value={stats.totalArticles} prefix={<FileTextOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading || statsLoading}>
            <Statistic
              title="Total Views"
              value={stats.totalViews}
              prefix={<EyeOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading || statsLoading}>
            <Statistic
              title="Average Views"
              value={stats.avgViews}
              prefix={<FireOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading || statsLoading}>
            <Statistic
              title="Recent Articles"
              value={stats.recentArticles}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Main Articles Section */}
      <Card>
        {/* Filters - ENHANCED WITH STATUS FILTER */}
        <div style={{ marginBottom: '16px' }}>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={12} md={6}>
              <Search
                placeholder="Search articles..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onSearch={handleSearch}
                enterButton={<SearchOutlined />}
              />
            </Col>
            <Col xs={24} sm={12} md={3}>
              <Select
                placeholder="Category"
                value={selectedCategory}
                onChange={handleCategoryChange}
                style={{ width: '100%' }}
                allowClear
                loading={categoriesLoading}
              >
                {categories.map((category) => (
                  <Option key={category._id} value={category._id}>
                    {category.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={3}>
              <Select placeholder="Status" value={selectedStatus} onChange={handleStatusChange} style={{ width: '100%' }}>
                <Option value="all">All Status</Option>
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                value={`${sortBy}-${sortOrder}`}
                onChange={(value) => {
                  const [field, order] = value.split('-');
                  handleSortChange(field, order);
                }}
                style={{ width: '100%' }}
              >
                <Option value="views-desc">Most Views</Option>
                <Option value="views-asc">Least Views</Option>
                <Option value="createdAt-desc">Newest</Option>
                <Option value="createdAt-asc">Oldest</Option>
                <Option value="title-asc">Title A-Z</Option>
                <Option value="title-desc">Title Z-A</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Button
                icon={<FilterOutlined />}
                onClick={handleClearFilters}
                disabled={
                  !searchValue && !selectedCategory && selectedStatus === 'all' && sortBy === 'views' && sortOrder === 'desc'
                }
                style={{ width: '100%' }}
              >
                Clear Filters
              </Button>
            </Col>
          </Row>
        </div>

        {/* Articles List - ENHANCED WITH STATUS AND NEW ACTIONS */}
        <List
          loading={loading}
          itemLayout="horizontal"
          dataSource={articles}
          pagination={{
            current: pagination.currentPage,
            total: pagination.total,
            pageSize: pagination.pageSize,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${pagination.startIndex || range[0]}-${pagination.endIndex || range[1]} of ${total} articles`,
            onChange: handlePageChange,
            onShowSizeChange: handlePageChange,
            pageSizeOptions: ['5', '15', '20', '40'],
            size: 'default',
          }}
          renderItem={(article) => {
            const statusInfo = getStatusInfo(article);
            const isStatusChanging = statusChangingArticleId === article._id;
            const isDeleting = deletingArticleId === article._id;

            return (
              <List.Item
                actions={[
                  <Tooltip title="View Details" key="view">
                    <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewArticle(article._id)}>
                      <Link to={`/supporter/articles/${article._id}`}>View</Link>
                    </Button>
                  </Tooltip>,
                  <Tooltip title={`${statusInfo.text === 'Active' ? 'Deactivate' : 'Activate'} Article`} key="status">
                    <Button
                      type="link"
                      icon={statusInfo.text === 'Active' ? <StopOutlined /> : <CheckCircleOutlined />}
                      loading={isStatusChanging}
                      onClick={() => handleStatusToggle(article)}
                      disabled={isStatusChanging || isDeleting || updateLoading}
                      style={{
                        color: statusInfo.text === 'Active' ? '#faad14' : '#52c41a',
                      }}
                    >
                      {statusInfo.text === 'Active' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </Tooltip>,
                  <Tooltip title="Permanently Delete Article" key="delete">
                    <Button
                      type="link"
                      danger
                      icon={<DeleteOutlined />}
                      loading={isDeleting}
                      onClick={() => handlePermanentDelete(article)}
                      disabled={isStatusChanging || isDeleting || deleteLoading}
                    >
                      Delete
                    </Button>
                  </Tooltip>,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Badge status={statusInfo.text === 'Active' ? 'success' : 'warning'} offset={[-8, 8]}>
                      <Avatar
                        shape="square"
                        size="large"
                        icon={<FileTextOutlined />}
                        style={{
                          backgroundColor: statusInfo.text === 'Active' ? '#1890ff' : '#d9d9d9',
                          color: statusInfo.text === 'Active' ? '#fff' : '#666',
                        }}
                      />
                    </Badge>
                  }
                  title={
                    <Space style={{ marginBottom: '3px' }}>
                      <Link
                        to={`/supporter/articles/${article._id}`}
                        style={{
                          fontSize: '16px',
                          color: statusInfo.text === 'Active' ? 'inherit' : '#999',
                        }}
                      >
                        {article.title}
                      </Link>
                      <Tag color={getCategoryColor(article.categoryId?.name)}>
                        {article.categoryId?.name || 'Unknown Category'}
                      </Tag>
                      <Tag icon={statusInfo.icon} color={statusInfo.color} style={{ marginLeft: '8px' }}>
                        {statusInfo.text}
                      </Tag>
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size={4}>
                      <Space style={{ marginBottom: '3px' }}>
                        <Text type="secondary" style={{ color: '#222222ff' }}>
                          <EyeOutlined /> {article.views || 0} views
                        </Text>
                        <Text type="secondary" style={{ color: '#222222ff' }}>
                          •
                        </Text>
                        <Text type="secondary" style={{ color: '#222222ff' }}>
                          Created At: {formatDate(article.createdAt)}
                        </Text>
                      </Space>
                      {article.createdBy && (
                        <>
                          <Text type="secondary" style={{ color: '#222222ff' }}>
                            Created By: {article.createdBy.name || article.createdBy.email}
                          </Text>
                        </>
                      )}
                    </Space>
                  }
                />
              </List.Item>
            );
          }}
        />
      </Card>

      {/* Enhanced Create Article Modal with Validation */}
      <Modal
        title="Create New Article"
        open={isCreateModalVisible}
        onCancel={handleCreateCancel}
        onOk={handleCreateSubmit}
        okText="Create"
        confirmLoading={loading}
        width={600}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          {/* Title Field */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
              Title <span style={{ color: '#ff4d4f' }}>*</span>
            </label>
            <Input
              placeholder="Enter article title"
              value={createForm.title}
              onChange={(e) => handleCreateChange('title', e.target.value)}
              showCount
              maxLength={200}
              status={formErrors.title ? 'error' : ''}
            />
            {formErrors.title && (
              <div style={{ color: '#ff4d4f', fontSize: '14px', marginTop: '4px' }}>{formErrors.title}</div>
            )}
          </div>

          {/* Category Selection */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
              Category <span style={{ color: '#ff4d4f' }}>*</span>
            </label>
            <Select
              placeholder="Select a category"
              value={createForm.categoryId}
              onChange={handleCreateCategoryChange}
              style={{ width: '100%' }}
              loading={categoriesLoading}
              status={formErrors.categoryId ? 'error' : ''}
            >
              {categories
                .filter((category) => !category.isDeleted)
                .map((category) => (
                  <Option key={category._id} value={category._id}>
                    {category.name}
                  </Option>
                ))}
            </Select>
            {formErrors.categoryId && (
              <div style={{ color: '#ff4d4f', fontSize: '14px', marginTop: '4px' }}>{formErrors.categoryId}</div>
            )}
          </div>

          {/* Subcategory Selection - Only show if category is selected and has subcategories */}
          {selectedCreateCategory && availableSubcategories.length > 0 && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Subcategory</label>
              <Select
                placeholder="Select a subcategory (optional)"
                value={createForm.subcategory}
                onChange={(value) => handleCreateChange('subcategory', value)}
                style={{ width: '100%' }}
                allowClear
              >
                {availableSubcategories.map((sub) => (
                  <Option key={sub._id || sub.name} value={sub.name}>
                    {sub.name}
                  </Option>
                ))}
              </Select>
            </div>
          )}

          {/* Content Field with Enhanced Validation */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
              Content <span style={{ color: '#ff4d4f' }}>*</span>
            </label>
            <Input.TextArea
              rows={6}
              placeholder="Enter article content (minimum 10 characters)"
              value={createForm.content}
              onChange={(e) => handleCreateChange('content', e.target.value)}
              status={formErrors.content ? 'error' : ''}
            />
            {formErrors.content && (
              <div style={{ color: '#ff4d4f', fontSize: '14px', marginTop: '4px' }}>{formErrors.content}</div>
            )}
            {/* Character count indicator */}
            <div
              style={{
                fontSize: '12px',
                color: createForm.content.length < 10 ? '#ff4d4f' : '#52c41a',
                marginTop: '4px',
              }}
            >
              {createForm.content.length >= 10 ? '✓' : '✗'} {createForm.content.length}/10 characters minimum
            </div>
          </div>
        </Space>
      </Modal>
    </div>
  );
};
export default ArticleManagement;
