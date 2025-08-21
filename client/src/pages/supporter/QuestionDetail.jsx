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
  Collapse,
} from 'antd';
import {
  ArrowLeftOutlined,
  UserOutlined,
  CalendarOutlined,
  MessageOutlined,
  SendOutlined,
  HistoryOutlined,
  LockOutlined,
  EyeOutlined,
  // ReplyOutlined,
} from '@ant-design/icons';
import {
  fetchQuestionById,
  assignQuestion,
  submitAnswer,
  addResponse,
  selectCurrentQuestion,
  selectQuestionsLoading,
  selectQuestionsError,
  selectSubmittingAnswer,
  selectSubmitAnswerError,
  selectAddingResponse,
  selectAddResponseError,
  clearSubmitAnswerError,
  clearAddResponseError,
  markAsResolved,
  selectMarkingResolved,
  selectMarkResolvedError,
  clearMarkResolvedError,
} from '@/redux/slices/questionSlice';
// Import user selectors
import { selectUser, selectIsAuthenticated } from '@/redux/slices/userSlice';
import '@/styles/pages/supporter/QuestionDetail.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;

const QuestionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const [replyForms] = Form.useForm();

  // Redux selectors
  const question = useSelector(selectCurrentQuestion);
  const loading = useSelector(selectQuestionsLoading);
  const error = useSelector(selectQuestionsError);
  const submittingAnswer = useSelector(selectSubmittingAnswer);
  const submitAnswerError = useSelector(selectSubmitAnswerError);
  const addingResponse = useSelector(selectAddingResponse);
  const addResponseError = useSelector(selectAddResponseError);
  const markingResolved = useSelector(selectMarkingResolved);
  const markResolvedError = useSelector(selectMarkResolvedError);

  // User selectors
  const currentUser = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Local state
  const [assignLoading, setAssignLoading] = useState(false);
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [canRespond, setCanRespond] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [canTakeQuestion, setCanTakeQuestion] = useState(false);
  const [replyingToResponse, setReplyingToResponse] = useState(null);
  const [showReplyForm, setShowReplyForm] = useState({});
  const [resolveLoading, setResolveLoading] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchQuestionById(id));
    }
  }, [dispatch, id]);

  // Check if user IDs match (handle different ID field names)
  const isUserMatch = (user1, user2) => {
    if (!user1 || !user2) return false;
    const id1 = user1._id || user1.id;
    const id2 = user2._id || user2.id;
    return id1 === id2;
  };

  // Check user permissions when question loads
  useEffect(() => {
    if (!question || !currentUser || !isAuthenticated) {
      setCanRespond(false);
      setShowResponseForm(false);
      setIsReadOnly(true);
      setCanTakeQuestion(false);
      return;
    }

    const isAssignedToCurrentUser = question.assignedTo && isUserMatch(question.assignedTo, currentUser);
    const isUnassigned = !question.assignedTo;
    const isResolved = question.status === 'resolved';
    const isClosed = question.status === 'closed';
    const isSupport = currentUser?.role === 'support';

    // User can respond if:
    // 1. Question is assigned to them AND not resolved/closed
    setCanRespond(
      isSupport ? (isAssignedToCurrentUser && !isClosed) || isResolved : isAssignedToCurrentUser && !isResolved && !isClosed,
    );

    // Show response form if assigned to current user and can respond
    setShowResponseForm(isAssignedToCurrentUser && !isResolved && !isClosed);

    setCanTakeQuestion(isUnassigned && !isResolved && !isClosed);

    setIsReadOnly((question.assignedTo && !isAssignedToCurrentUser) || isResolved || isClosed || !isAuthenticated);
  }, [question, currentUser, isAuthenticated]);

  // Handle submit answer error
  useEffect(() => {
    if (submitAnswerError) {
      message.error(submitAnswerError.message || 'Failed to submit answer');
      dispatch(clearSubmitAnswerError());
    }
  }, [submitAnswerError, dispatch]);

  // Handle add response error
  useEffect(() => {
    if (addResponseError) {
      message.error(addResponseError.message || 'Failed to add response');
      dispatch(clearAddResponseError());
    }
  }, [addResponseError, dispatch]);

  useEffect(() => {
    if (markResolvedError) {
      message.error(markResolvedError.message || 'Failed to mark question as resolved');
      dispatch(clearMarkResolvedError());
    }
  }, [markResolvedError, dispatch]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      message.warning('You need to be logged in to view question details');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleMarkAsResolved = async () => {
    if (!isAuthenticated || !currentUser) {
      message.error('You need to be logged in to resolve questions');
      return;
    }

    if (!question.assignedTo || !isUserMatch(question.assignedTo, currentUser)) {
      message.error('You can only resolve questions assigned to you');
      return;
    }

    if (question.status === 'resolved' || question.status === 'closed') {
      message.warning('This question is already resolved or closed');
      return;
    }

    setResolveLoading(true);
    try {
      await dispatch(markAsResolved(id)).unwrap();
      message.success('Question has been marked as resolved');
      // Refresh question data
      dispatch(fetchQuestionById(id));
    } catch (error) {
      message.error(error.message || 'Failed to mark question as resolved');
    } finally {
      setResolveLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/supporter/dashboard');
  };

  const handleAssign = async () => {
    if (!isAuthenticated || !currentUser) {
      message.error('You need to be logged in to take questions');
      return;
    }

    if (!canTakeQuestion) {
      if (question.assignedTo) {
        message.warning('This question is already assigned to someone else');
      } else if (question.status === 'resolved' || question.status === 'closed') {
        message.warning('This question is already resolved and cannot be taken');
      } else {
        message.warning('You cannot take this question at this time');
      }
      return;
    }

    setAssignLoading(true);
    try {
      await dispatch(assignQuestion(id)).unwrap();
      message.success('You have successfully taken responsibility for this question');
      // Refresh question data to show updated assignment
      dispatch(fetchQuestionById(id));
    } catch (error) {
      message.error(error.message || 'Failed to assign question');
    } finally {
      setAssignLoading(false);
    }
  };

  const handleSubmitResponse = async (values) => {
    if (!isAuthenticated || !currentUser) {
      message.error('You need to be logged in to respond');
      return;
    }

    if (!canRespond) {
      message.error('You are not authorized to respond to this question');
      return;
    }

    try {
      await dispatch(
        submitAnswer({
          questionId: id,
          content: values.response,
        }),
      ).unwrap();

      message.success('Answer submitted successfully!');
      form.resetFields();

      // Refresh question data to show the updated answer
      dispatch(fetchQuestionById(id));
    } catch (error) {
      // Error handling được xử lý trong useEffect
      console.error('Submit answer error:', error);
    }
  };

  const handleReplyToResponse = async (responseId, values) => {
    if (!isAuthenticated || !currentUser) {
      message.error('You need to be logged in to reply');
      return;
    }

    if (!canRespond) {
      message.error('You are not authorized to reply to responses');
      return;
    }

    try {
      await dispatch(
        addResponse({
          questionId: id,
          content: values.reply,
          isInternal: false,
          parentResponseId: responseId, // Link to parent response
        }),
      ).unwrap();

      message.success('Reply submitted successfully!');
      replyForms.resetFields();
      setShowReplyForm({ ...showReplyForm, [responseId]: false });
      setReplyingToResponse(null);

      // Refresh question data to show the updated responses
      dispatch(fetchQuestionById(id));
    } catch (error) {
      console.error('Reply to response error:', error);
    }
  };

  const toggleReplyForm = (responseId) => {
    setShowReplyForm({
      ...showReplyForm,
      [responseId]: !showReplyForm[responseId],
    });
    setReplyingToResponse(responseId);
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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return <Badge status="error" text="Open" />;
      case 'in-progress':
        return <Badge status="processing" text="In Progress" />;
      case 'resolved':
        return <Badge status="success" text="Resolved" />;
      case 'closed':
        return <Badge status="default" text="Closed" />;
      default:
        return <Badge status="default" text={status} />;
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

  const isResponseFromUser = (response) => {
    // Check if response is from the original question user (not from support staff)
    const questionUserId = question.userId?._id || question.userId?.id || question.user?._id || question.user?.id;
    const responseUserId = response.respondedBy?._id || response.respondedBy?.id;
    return questionUserId === responseUserId;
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
          Back to Dashboard
        </Button>
      </div>

      {/* Header */}
      <div
        className="question-detail-header"
        style={{ marginBottom: 16, alignItems: 'center', display: 'flex', justifyContent: 'space-between', width: '100%' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          <Title level={2} style={{ margin: 0 }}>
            Question Details
          </Title>
          {isReadOnly && (
            <Tag icon={<LockOutlined />} color="orange" style={{ marginLeft: 12 }}>
              Read Only
            </Tag>
          )}
        </div>
        {isReadOnly && (
          <Tag icon={<EyeOutlined />} color="blue">
            Viewing Mode
          </Tag>
        )}
      </div>

      {/* Read-only warning */}
      {isReadOnly && question.assignedTo && !isUserMatch(question.assignedTo, currentUser) && (
        <Alert
          message="Read-Only Access"
          description={`This question is assigned to ${question.assignedTo?.name || 'another user'}. You can view the details but cannot make changes or respond.`}
          type="info"
          icon={<LockOutlined />}
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Resolved/Closed warning */}
      {(question.status === 'resolved' || question.status === 'closed') && (
        <Alert
          message={`Question ${question.status === 'resolved' ? 'Resolved' : 'Closed'}`}
          description={`This question has been ${question.status} and cannot be modified.`}
          type="success"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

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
                  <Tag color={getPriorityColor(question.priority)}>{question.priority}</Tag>
                  {getStatusBadge(question.status)}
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

            {/* User Info */}
            <div className="user-info-section">
              <Title level={5}>From User</Title>
              <div
                className="user-info"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  background: '#fafafa',
                  borderRadius: '6px',
                  border: '1px solid #e8e8e8',
                }}
              >
                <Avatar size="large" icon={<UserOutlined />} src={question.userId?.avatar?.url} />
                <div className="user-details">
                  <Text strong style={{ display: 'block' }}>
                    {question.userId?.username || question.user?.username || 'Unknown User'}
                  </Text>
                  <Text type="secondary">{question.userId?.email || question.user?.email || 'No email provided'}</Text>
                </div>
              </div>
            </div>

            {/* Read-only message for non-assignee */}
            {!canRespond && question.assignedTo && question.status !== 'resolved' && question.status !== 'closed' && (
              <>
                <Divider />
                <div className="read-only-response-section">
                  <Alert
                    message="Response Form Unavailable"
                    description={`This question is currently assigned to ${question.assignedTo?.name || 'another supporter'}. Only the assigned supporter can respond to this question.`}
                    type="warning"
                    icon={<LockOutlined />}
                    showIcon
                  />
                </div>
              </>
            )}

            {/* Answer Section (if exists) */}
            {question.answer && question.answer.answeredBy && (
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
                      <Avatar size="small" icon={<UserOutlined />} src={question.answer.answeredBy?.avatar?.url} />
                      <Text type="secondary">
                        Answered by {question.answer.answeredBy?.username || 'Support Team'} on{' '}
                        {formatDate(question.answer.answeredAt)}
                      </Text>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Response Form - Only show if user can respond */}
            {showResponseForm && canRespond && !question.answer && (
              <>
                <Divider />
                <div className="response-form-section">
                  <Title level={4}>
                    <MessageOutlined /> Your Response
                  </Title>
                  <Form form={form} onFinish={handleSubmitResponse} layout="vertical">
                    <Form.Item
                      name="response"
                      label="Write your response to this question"
                      rules={[
                        { required: true, message: 'Please enter your response' },
                        { min: 10, message: 'Response must be at least 10 characters long' },
                      ]}
                    >
                      <TextArea
                        rows={6}
                        placeholder="Type your detailed answer here..."
                        style={{ fontSize: '14px' }}
                        disabled={submittingAnswer}
                      />
                    </Form.Item>
                    <Form.Item>
                      <Space>
                        <Button
                          type="primary"
                          htmlType="submit"
                          icon={<SendOutlined />}
                          loading={submittingAnswer}
                          size="large"
                        >
                          {submittingAnswer ? 'Submitting...' : 'Send Response'}
                        </Button>
                        <Button
                          style={{ fontSize: '16px', padding: '20px 16px' }}
                          onClick={() => form.resetFields()}
                          disabled={submittingAnswer}
                        >
                          Clear
                        </Button>
                      </Space>
                    </Form.Item>
                  </Form>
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
                {question.priority}
              </Tag>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Status:</Text>
              <span style={{ marginLeft: '8px' }}>{getStatusBadge(question.status)}</span>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Assigned To:</Text>
              <Text style={{ marginLeft: '8px' }}>
                {question.assignedTo ? `${question.assignedTo.name || ''} ${question.assignedTo.email}` : 'Unassigned'}
              </Text>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Created:</Text>
              <Text style={{ marginLeft: '8px' }}>{formatDate(question.createdAt)}</Text>
            </div>

            <div className="detail-item" style={{ marginBottom: '12px' }}>
              <Text strong>Last Updated:</Text>
              <Text style={{ marginLeft: '8px' }}>{formatDate(question.updatedAt)}</Text>
            </div>
          </Card>

          {/* Assignment Section */}
          <Card title="Assignment" style={{ marginTop: 16 }}>
            <div style={{ textAlign: 'center' }}>
              {question.assignedTo ? (
                <div style={{ marginBottom: '16px' }}>
                  <Avatar
                    size={64}
                    icon={<UserOutlined />}
                    src={question.assignedTo?.avatar?.url}
                    style={{ marginBottom: '8px' }}
                  />
                  <div>
                    <Text strong style={{ display: 'block' }}>
                      {question.assignedTo.name}
                    </Text>
                    <Text type="secondary">{question.assignedTo.email}</Text>
                  </div>
                  {isUserMatch(question.assignedTo, currentUser) && (
                    <Tag color="green" style={{ marginTop: 4 }}>
                      Assigned to you
                    </Tag>
                  )}
                </div>
              ) : (
                <div style={{ marginBottom: '16px' }}>
                  <Avatar
                    size={64}
                    style={{
                      backgroundColor: '#f0f0f0',
                      color: '#999',
                      marginBottom: '8px',
                    }}
                  />
                  <div>
                    <Text type="secondary">Not assigned yet</Text>
                  </div>
                </div>
              )}

              <Space direction="vertical" style={{ width: '100%' }}>
                <Button type="primary" onClick={handleAssign} disabled={!canTakeQuestion} loading={assignLoading} block>
                  {question.assignedTo
                    ? isUserMatch(question.assignedTo, currentUser)
                      ? 'Already Assigned to You'
                      : 'Already Assigned'
                    : 'Take This Question'}
                </Button>
              </Space>

              {!canTakeQuestion && (
                <Text type="secondary" style={{ marginTop: 8, display: 'block', fontSize: '12px' }}>
                  {question.assignedTo && !isUserMatch(question.assignedTo, currentUser)
                    ? 'This question is assigned to someone else'
                    : question.status === 'resolved' || question.status === 'closed'
                      ? `This question is ${question.status} and cannot be taken`
                      : 'You cannot take this question at this time'}
                </Text>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default QuestionDetail;
