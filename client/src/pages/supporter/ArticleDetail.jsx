/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Tag,
  Badge,
  Avatar,
  Divider,
  message,
  Spin,
  Alert,
  Form,
  Input,
  Modal,
  Tooltip,
} from 'antd';
import {
  ArrowLeftOutlined,
  UserOutlined,
  CalendarOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  TagOutlined,
} from '@ant-design/icons';
import {
  fetchFaqArticleById,
  incrementArticleView,
  updateFaqArticle,
  deleteFaqArticle,
  selectCurrentFaqArticle,
  selectCurrentFaqArticleLoading,
  selectCurrentFaqArticleError,
  selectViewLoading,
  selectViewError,
  selectUpdateFaqArticleLoading,
  selectUpdateFaqArticleError,
  selectUpdateFaqArticleSuccess,
  selectDeleteFaqArticleLoading,
  selectDeleteFaqArticleError,
  selectDeleteFaqArticleSuccess,
  clearCurrentArticle,
  clearUpdateError,
  clearDeleteError,
  clearUpdateSuccess,
  clearDeleteSuccess,
} from '@/redux/slices/faqArticleSlice';
// Import user selectors
import { selectUser, selectIsAuthenticated } from '@/redux/slices/userSlice';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { confirm } = Modal;

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  // Redux selectors
  const article = useSelector(selectCurrentFaqArticle);
  const loading = useSelector(selectCurrentFaqArticleLoading);
  const error = useSelector(selectCurrentFaqArticleError);
  const viewLoading = useSelector(selectViewLoading);
  const viewError = useSelector(selectViewError);
  const updateLoading = useSelector(selectUpdateFaqArticleLoading);
  const updateError = useSelector(selectUpdateFaqArticleError);
  const updateSuccess = useSelector(selectUpdateFaqArticleSuccess);
  const deleteLoading = useSelector(selectDeleteFaqArticleLoading);
  const deleteError = useSelector(selectDeleteFaqArticleError);
  const deleteSuccess = useSelector(selectDeleteFaqArticleSuccess);

  // User selectors
  const currentUser = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Local state
  const [isEditMode, setIsEditMode] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [viewIncremented, setViewIncremented] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchFaqArticleById(id));
    }

    // Cleanup khi component unmount
    return () => {
      dispatch(clearCurrentArticle());
    };
  }, [dispatch, id]);

  // Increment view count khi article load (chỉ 1 lần)
  useEffect(() => {
    if (article && !viewIncremented && !viewLoading) {
      dispatch(incrementArticleView(id));
      setViewIncremented(true);
    }
  }, [article, dispatch, id, viewIncremented, viewLoading]);

  // Check user permissions when article loads
  useEffect(() => {
    if (!article || !currentUser || !isAuthenticated) {
      setCanEdit(false);
      setCanDelete(false);
      return;
    }

    // Check if user is author or has admin/support role
    const isAuthor =
      article.createdBy &&
      (article.createdBy._id === currentUser._id ||
        article.createdBy.id === currentUser.id ||
        article.createdBy._id === currentUser.id ||
        article.createdBy.id === currentUser._id);
    const isAdmin = currentUser?.role === 'admin';
    const isSupport = currentUser?.role === 'support';

    setCanEdit(isAuthor || isAdmin || isSupport);
    setCanDelete(isAuthor || isAdmin);
  }, [article, currentUser, isAuthenticated]);

  // Handle update success
  useEffect(() => {
    if (updateSuccess) {
      message.success('Article updated successfully!');
      setIsEditMode(false);
      dispatch(clearUpdateSuccess());
    }
  }, [updateSuccess, dispatch]);

  // Handle update error
  useEffect(() => {
    if (updateError) {
      message.error(updateError.message || updateError || 'Failed to update article');
      dispatch(clearUpdateError());
    }
  }, [updateError, dispatch]);

  // Handle delete success
  useEffect(() => {
    if (deleteSuccess) {
      message.success('Article deleted successfully!');
      dispatch(clearDeleteSuccess());
      navigate('/supporter/articles');
    }
  }, [deleteSuccess, dispatch, navigate]);

  // Handle delete error
  useEffect(() => {
    if (deleteError) {
      message.error(deleteError.message || deleteError || 'Failed to delete article');
      dispatch(clearDeleteError());
    }
  }, [deleteError, dispatch]);

  // Handle view error
  useEffect(() => {
    if (viewError) {
      console.warn('Failed to increment view count:', viewError);
      // Don't show error message to user for view increment failures
    }
  }, [viewError]);

  const handleBack = () => {
    navigate('/supporter/articles');
  };

  const handleEdit = () => {
    if (!canEdit) {
      message.error('You do not have permission to edit this article');
      return;
    }

    form.setFieldsValue({
      title: article.title,
      content: article.content,
    });
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    form.resetFields();
  };

  const handleUpdate = async (values) => {
    if (!canEdit) {
      message.error('You do not have permission to edit this article');
      return;
    }

    try {
      await dispatch(
        updateFaqArticle({
          id: article._id || article.id,
          title: values.title,
          content: values.content,
        }),
      ).unwrap();
    } catch (error) {
      // Error handling được xử lý trong useEffect
      console.error('Update article error:', error);
    }
  };

  const handleDelete = () => {
    if (!canDelete) {
      message.error('You do not have permission to delete this article');
      return;
    }

    confirm({
      title: 'Delete Article',
      icon: <ExclamationCircleOutlined />,
      content: 'Are you sure you want to delete this article? This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await dispatch(deleteFaqArticle(article._id || article.id)).unwrap();
        } catch (error) {
          // Error handling được xử lý trong useEffect
          console.error('Delete article error:', error);
        }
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

  const getCategoryColor = (category) => {
    const colors = ['blue', 'green', 'purple', 'orange', 'cyan', 'magenta'];
    const hash = (category || '').split('').reduce((a, b) => {
      a = (a << 5) - a + b.charCodeAt(0);
      return a & a;
    }, 0);
    return colors[Math.abs(hash) % colors.length];
  };

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      message.warning('You need to be logged in to view article details');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Show loading if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="article-detail-container" style={{ padding: '24px', maxWidth: '100%' }}>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text>Checking authentication...</Text>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="article-detail-container" style={{ padding: '24px', maxWidth: '100%' }}>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text>Loading article...</Text>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="article-detail-container" style={{ padding: '24px', maxWidth: '100%' }}>
        <Alert
          message="Error"
          description={error.message || error || 'Failed to load article details'}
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

  if (!article) {
    return (
      <div className="article-detail-container" style={{ padding: '24px' }}>
        <Alert message="Not Found" description="Article not found" type="warning" showIcon />
      </div>
    );
  }

  return (
    <div className="article-detail-container" style={{ padding: '24px', maxWidth: '100%' }}>
      {/* Back Button */}
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
          Back to FAQ
        </Button>
      </div>

      {/* Header */}
      <div
        className="article-detail-header"
        style={{
          marginBottom: 16,
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          <Title level={2} style={{ margin: 0 }}>
            {isEditMode ? 'Edit Article' : 'Article Details'}
          </Title>
          {!isEditMode && (
            <Tag icon={<FileTextOutlined />} color="blue" style={{ marginLeft: 12 }}>
              FAQ Article
            </Tag>
          )}
        </div>

        {!isEditMode && (canEdit || canDelete) && (
          <Space>
            {canEdit && (
              <Tooltip title="Edit Article">
                <Button type="primary" icon={<EditOutlined />} onClick={handleEdit} disabled={updateLoading}>
                  Edit
                </Button>
              </Tooltip>
            )}
            {canDelete && (
              <Tooltip title="Delete Article">
                <Button type="primary" danger icon={<DeleteOutlined />} onClick={handleDelete} loading={deleteLoading}>
                  Delete
                </Button>
              </Tooltip>
            )}
          </Space>
        )}
      </div>

      <Row gutter={[24, 24]}>
        {/* Main Content */}
        <Col xs={24} lg={16}>
          <Card className="article-info-card">
            {isEditMode ? (
              // Edit Form
              <Form form={form} onFinish={handleUpdate} layout="vertical" style={{ width: '100%' }}>
                <Form.Item
                  name="title"
                  label="Article Title"
                  rules={[
                    { required: true, message: 'Please enter article title' },
                    { min: 5, message: 'Title must be at least 5 characters long' },
                    { max: 200, message: 'Title must not exceed 200 characters' },
                  ]}
                >
                  <Input placeholder="Enter article title..." disabled={updateLoading} size="large" />
                </Form.Item>

                <Form.Item
                  name="content"
                  label="Article Content"
                  rules={[
                    { required: true, message: 'Please enter article content' },
                    { min: 20, message: 'Content must be at least 20 characters long' },
                  ]}
                >
                  <TextArea
                    rows={15}
                    placeholder="Write your article content here..."
                    disabled={updateLoading}
                    style={{ fontSize: '14px' }}
                  />
                </Form.Item>

                <Form.Item>
                  <Space>
                    <Button type="primary" htmlType="submit" loading={updateLoading} size="large">
                      {updateLoading ? 'Updating...' : 'Update Article'}
                    </Button>
                    <Button onClick={handleCancelEdit} disabled={updateLoading} size="large">
                      Cancel
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            ) : (
              // View Mode
              <>
                <div className="article-header">
                  <div className="article-title-section">
                    <Title level={3} style={{ margin: 0, marginBottom: 8 }}>
                      {article.title}
                    </Title>
                    <Space style={{ marginBottom: 16 }}>
                      {article.category && (
                        <Tag color={getCategoryColor(article.category?.name || article.category)} icon={<TagOutlined />}>
                          {article.category?.name || article.category}
                        </Tag>
                      )}
                      <Text type="secondary">
                        <EyeOutlined /> {article.views || 0} views
                      </Text>
                      <Text type="secondary">
                        <CalendarOutlined /> Created {formatDate(article.createdAt)}
                      </Text>
                    </Space>
                  </div>
                </div>

                <Divider />

                {/* Article Content */}
                <div className="article-content">
                  <Title level={4}>Content</Title>
                  <div
                    style={{
                      fontSize: '16px',
                      lineHeight: '1.8',
                      background: '#fafafa',
                      padding: '20px',
                      borderRadius: '8px',
                      border: '1px solid #e8e8e8',
                      minHeight: '200px',
                    }}
                  >
                    {article.content ? (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{article.content}</div>
                    ) : (
                      <Text type="secondary" style={{ fontStyle: 'italic' }}>
                        No content available
                      </Text>
                    )}
                  </div>
                </div>

                {/* Author Info */}
                {article.createdBy && (
                  <>
                    <Divider />
                    <div className="author-info-section">
                      <Title level={5}>Author</Title>
                      <div
                        className="author-info"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '16px',
                          background: '#f0f7ff',
                          borderRadius: '8px',
                          border: '1px solid #d6e4ff',
                        }}
                      >
                        <Avatar size="large" icon={<UserOutlined />} src={article.createdBy.avatar} />
                        <div className="author-details">
                          <Text strong style={{ display: 'block', fontSize: '16px' }}>
                            {article.createdBy.name || article.createdBy.username || 'Unknown Author'}
                          </Text>
                          <Text type="secondary">{article.createdBy.email || 'No email provided'}</Text>
                          {article.createdBy.role && (
                            <Tag color="blue" size="small" style={{ marginTop: 4 }}>
                              {article.createdBy.role}
                            </Tag>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </Card>
        </Col>

        {/* Sidebar */}
        <Col xs={24} lg={8}>
          {/* Article Information */}
          <Card title="Article Information">
            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>ID:</Text>
              <Text copyable style={{ marginLeft: '8px' }}>
                {article._id || article.id}
              </Text>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Category:</Text>
              <Text style={{ marginLeft: '8px' }}>{article.categoryId?.name || article.category || 'N/A'}</Text>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Views:</Text>
              <Badge count={article.views || 0} style={{ marginLeft: '8px' }} showZero color="blue" />
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Status: {article.isDeleted}</Text>
              <Badge
                status={article.isDeleted ? 'error' : 'success'}
                text={article.isDeleted ? 'Inactive' : 'Active'}
                style={{ marginLeft: '8px' }}
              />
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Created:</Text>
              <Text style={{ marginLeft: '8px' }}>{formatDate(article.createdAt)}</Text>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Last Updated:</Text>
              <Text style={{ marginLeft: '8px' }}>{formatDate(article.updatedAt)}</Text>
            </div>
          </Card>

          {/* Quick Actions
          {!isEditMode && (canEdit || canDelete) && (
            <Card title="Quick Actions" style={{ marginTop: 16 }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                {canEdit && (
                  <Button type="primary" icon={<EditOutlined />} onClick={handleEdit} disabled={updateLoading} block>
                    Edit Article
                  </Button>
                )}
                {canDelete && (
                  <Button
                    type="primary"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={handleDelete}
                    loading={deleteLoading}
                    block
                  >
                    Delete Article
                  </Button>
                )}
              </Space>
            </Card>
          )} */}

          {/* Article Stats */}
          <Card title="Statistics" style={{ marginTop: 16 }}>
            <Row gutter={16}>
              <Col span={24}>
                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>{article.views || 0}</div>
                  <Text type="secondary">Total Views</Text>
                </div>
              </Col>
            </Row>

            {/* <Divider style={{ margin: '12px 0' }} /> */}

            {/* <div style={{ fontSize: '12px', color: '#999', textAlign: 'center' }}>
              <div>Created: {formatDate(article.createdAt)}</div>
              <div>Updated: {formatDate(article.updatedAt)}</div>
            </div> */}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ArticleDetail;
