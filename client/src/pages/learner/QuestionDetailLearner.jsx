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
  Timeline,
  Form,
  Input,
} from 'antd';
import {
  ArrowLeftOutlined,
  UserOutlined,
  CalendarOutlined,
  MessageOutlined,
  SendOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import {
  fetchQuestionById,
  addResponse,
  selectCurrentQuestion,
  selectQuestionsLoading,
  selectQuestionsError,
  selectAddingResponse,
  selectAddResponseError,
  clearAddResponseError,
} from '@/redux/slices/questionSlice';
import { selectUser, selectIsAuthenticated } from '@/redux/slices/userSlice';
import '@/styles/pages/supporter/QuestionDetail.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const QuestionDetailLearner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  // Redux selectors
  const question = useSelector(selectCurrentQuestion);
  const loading = useSelector(selectQuestionsLoading);
  const error = useSelector(selectQuestionsError);
  const addingResponse = useSelector(selectAddingResponse);
  const addResponseError = useSelector(selectAddResponseError);

  // User selectors
  const currentUser = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Local state
  const [canAddResponse, setCanAddResponse] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchQuestionById(id));
    }
  }, [dispatch, id]);

  // Updated logic to check if user can add response
  useEffect(() => {
    if (!question || !currentUser || !isAuthenticated) {
      setCanAddResponse(false);
      return;
    }

    // User can add response if:
    // 1. Question belongs to them
    // 2. Question has an official answer from admin
    // 3. Question status is 'resolved' (admin has answered)
    const isQuestionOwner =
      question.userId &&
      (question.userId._id === currentUser._id ||
        question.userId._id === currentUser.id ||
        question.userId.id === currentUser._id ||
        question.userId.id === currentUser.id);

    const hasAdminAnswer = question.answer && question.answer.content;
    const isResolved = question.status === 'resolved';

    // User can respond when question is resolved and has admin answer
    setCanAddResponse(isQuestionOwner && hasAdminAnswer && isResolved);
  }, [question, currentUser, isAuthenticated]);

  // Handle add response error
  useEffect(() => {
    if (addResponseError) {
      message.error(addResponseError.message || 'Failed to add response');
      dispatch(clearAddResponseError());
    }
  }, [addResponseError, dispatch]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      message.warning('You need to be logged in to view question details');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleBack = () => {
    navigate('/questions/my-questions');
  };

  const handleSubmitResponse = async (values) => {
    if (!isAuthenticated || !currentUser) {
      message.error('You need to be logged in to respond');
      return;
    }

    if (!canAddResponse) {
      message.error('You cannot add a response to this question');
      return;
    }

    try {
      await dispatch(
        addResponse({
          questionId: id,
          content: values.response,
          isInternal: false, // User responses are not internal
        }),
      ).unwrap();

      message.success('Response added successfully!');
      form.resetFields();

      // Refresh question data to show the updated response
      dispatch(fetchQuestionById(id));
    } catch (error) {
      // Error handling được xử lý trong useEffect
      console.error('Add response error:', error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ff4d4f';
      case 'medium':
        return '#faad14';
      case 'low':
        return '#52c41a';
      default:
        return '#1890ff';
    }
  };

  // Updated status badge function to only show 'Open' for learners
  const getStatusBadge = (status) => {
    // For learners, show both 'open' and 'in-progress' as 'Open'
    // Only show 'Resolved' when question is actually resolved
    switch (status) {
      case 'resolved':
        return <Badge status="success" text="Resolved" />;
      case 'open':
      case 'in-progress':
      default:
        return <Badge status="processing" text="Open" />;
    }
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

  // Show loading if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="question-detail-container">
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
      <div className="question-detail-container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="question-detail-container">
        <Alert
          message="Error"
          description={error.message || 'Failed to load question details'}
          type="error"
          showIcon
          action={
            <Button size="small" onClick={() => dispatch(fetchQuestionById(id))}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (!question) {
    return (
      <div className="question-detail-container">
        <Alert message="Not Found" description="Question not found" type="warning" showIcon />
      </div>
    );
  }

  return (
    <div className="question-detail-container">
      {/* Back Button */}
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
          Back to My Questions
        </Button>
      </div>

      {/* Header */}
      <div className="question-detail-header" style={{ marginBottom: 16 }}>
        <Title level={2} style={{ margin: 0 }}>
          Question Details
        </Title>
      </div>

      <Row gutter={[24, 24]}>
        {/* Main Content */}
        <Col xs={24} lg={16}>
          {/* Question Info Card */}
          <Card className="question-info-card">
            <div className="question-header">
              <div className="question-title-section">
                <Title level={3} style={{ margin: 0 }}>
                  {question.title || question.subject}
                </Title>
                <Space style={{ marginTop: 8 }}>
                  <Text type="secondary">
                    <CalendarOutlined /> Created {formatDate(question.createdAt)}
                  </Text>
                </Space>
              </div>
            </div>

            <Divider />

            {/* Question Content */}
            <div className="question-content">
              <Title level={4}>Question</Title>
              <Paragraph
                style={{
                  fontSize: '16px',
                  lineHeight: '1.6',
                  background: '#f5f5f5',
                  padding: '16px',
                  borderRadius: '6px',
                  border: '1px solid #d9d9d9',
                }}
              >
                {question.content || question.description}
              </Paragraph>
            </div>

            {/* Answer Section (if exists) */}
            {question.answer && question.answer.content && (
              <>
                <Divider />
                <div className="answer-section">
                  <Title level={4}>Official Answer</Title>
                  <div
                    style={{
                      background: '#e6f7ff',
                      padding: '16px',
                      borderRadius: '6px',
                      border: '1px solid #91d5ff',
                    }}
                  >
                    <Paragraph style={{ marginBottom: 8 }}>{question.answer.content}</Paragraph>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Avatar size="small" icon={<UserOutlined />} />
                      <Text type="secondary">
                        Answered by {question.answer.answeredBy?.name || 'Support Team'} on{' '}
                        {formatDate(question.answer.answeredAt)}
                      </Text>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Response Form - Show when user can add response (question is resolved with admin answer) */}
            {canAddResponse && !question.answer && (
              <>
                <Divider />
                <div className="response-form-section">
                  <Title level={4}>
                    <MessageOutlined /> Add Your Response
                  </Title>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                    You can add a follow-up response or ask additional questions about the answer provided.
                  </Text>
                  <Form form={form} onFinish={handleSubmitResponse} layout="vertical">
                    <Form.Item
                      name="response"
                      label="Write your response or follow-up question"
                      rules={[
                        { required: true, message: 'Please enter your response' },
                        { min: 10, message: 'Response must be at least 10 characters long' },
                      ]}
                    >
                      <TextArea
                        rows={4}
                        placeholder="Type your response or follow-up question here..."
                        style={{ fontSize: '14px' }}
                        disabled={addingResponse}
                      />
                    </Form.Item>
                    <Form.Item>
                      <Space>
                        <Button
                          type="primary"
                          htmlType="submit"
                          icon={<SendOutlined />}
                          loading={addingResponse}
                          size="large"
                        >
                          {addingResponse ? 'Sending...' : 'Send Response'}
                        </Button>
                        <Button onClick={() => form.resetFields()} disabled={addingResponse}>
                          Clear
                        </Button>
                      </Space>
                    </Form.Item>
                  </Form>
                </div>
              </>
            )}

            {/* Info message when user cannot add response */}
            {!canAddResponse && question.status !== 'resolved' && (
              <>
                <Divider />
                <div className="info-message-section">
                  <Alert
                    message="Waiting for Answer"
                    description="You can add a response once our support team provides an answer to your question."
                    type="info"
                    showIcon
                  />
                </div>
              </>
            )}

            {/* Message when question has no admin answer yet */}
            {!canAddResponse && question.status === 'resolved' && (!question.answer || !question.answer.content) && (
              <>
                <Divider />
                <div className="info-message-section">
                  <Alert
                    message="No Answer Available"
                    description="This question appears to be resolved but doesn't have an official answer yet."
                    type="warning"
                    showIcon
                  />
                </div>
              </>
            )}
          </Card>
        </Col>

        {/* Sidebar */}
        <Col xs={24} lg={8}>
          {/* Question Details */}
          <Card title="Question Information">
            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>ID:</Text>
              <Text copyable style={{ marginLeft: '8px' }}>
                {question._id || question.id}
              </Text>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Category:</Text>
              <Text style={{ marginLeft: '8px' }}>{question.category?.name || question.category || 'N/A'}</Text>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Priority:</Text>
              <Tag color={getPriorityColor(question.priority)} style={{ marginLeft: '8px' }}>
                {question.priority?.toUpperCase() || 'MEDIUM'}
              </Tag>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Status:</Text>
              <span style={{ marginLeft: '8px' }}>{getStatusBadge(question.status)}</span>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Created:</Text>
              <Text style={{ marginLeft: '8px' }}>{formatDate(question.createdAt)}</Text>
            </div>

            {/* Show if question has been answered */}
            {question.answer && question.answer.content && (
              <div className="detail-item" style={{ marginTop: '12px' }}>
                <Text strong>Answered:</Text>
                <Text style={{ marginLeft: '8px', color: '#52c41a' }}>Yes</Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default QuestionDetailLearner;
