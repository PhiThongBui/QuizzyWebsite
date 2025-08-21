/* eslint-disable */

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Select, Button, Card, Typography, Spin, Alert, Space, message, Flex } from 'antd';
import { SendOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  fetchAllCategories,
  selectCategories,
  selectCategoriesLoading,
  selectCategoriesError,
} from '@/redux/slices/categorySlice';
import { selectUser, selectIsAuthenticated } from '@/redux/slices/userSlice';
import {
  createQuestion,
  selectCreatingQuestion,
  selectCreateQuestionError,
  clearCreateQuestionError,
} from '@/redux/slices/questionSlice';
import '../../styles/pages/learner/CreateQuestion.css';
import AdSlot from '@/components/AdSlot'; // <--- để hiển thị quảng cáo
import { usePageAds } from '@/hooks/usePageAds'; // <--- hook lấy ads theo trang

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const CreateQuestion = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const categories = useSelector(selectCategories);
  const categoriesLoading = useSelector(selectCategoriesLoading);
  const categoriesError = useSelector(selectCategoriesError);
  const currentUser = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Question creation states
  const creatingQuestion = useSelector(selectCreatingQuestion);
  const createQuestionError = useSelector(selectCreateQuestionError);

  const [selectedCategory, setSelectedCategory] = useState(null);

  // Lấy quảng cáo cho trang này
  const { ads, loading: adsLoading } = usePageAds('create-question');

  // Category priority mapping
  const categoryPriorityMap = {
    'Technical Support': 'high',
    'Privacy & Security': 'high',
    'Account & Profile': 'medium',
    'Study Sets': 'high',
    // Add more mappings as needed
  };

  // Load categories when component mounts
  useEffect(() => {
    dispatch(fetchAllCategories());
  }, [dispatch]);

  // Set user email when currentUser changes
  useEffect(() => {
    if (currentUser?.email) {
      form.setFieldsValue({
        email: currentUser.email,
      });
    }
  }, [currentUser, form]);

  // Clear create question error when component unmounts or on retry
  useEffect(() => {
    return () => {
      dispatch(clearCreateQuestionError());
    };
  }, [dispatch]);

  // Handle create question error display
  useEffect(() => {
    if (createQuestionError) {
      const errorMessage =
        typeof createQuestionError === 'object'
          ? createQuestionError.message || 'Failed to create question'
          : createQuestionError;
      message.error(errorMessage);
    }
  }, [createQuestionError]);

  const handleCategoryChange = (categoryId) => {
    const category = categories.find((cat) => cat._id === categoryId);
    setSelectedCategory(category);

    // Reset subcategory when category changes
    form.setFieldsValue({
      subcategory: undefined,
    });

    // Auto-set priority based on category
    const priority = categoryPriorityMap[category?.name] || 'medium';
    form.setFieldsValue({
      priority: priority,
    });
  };

  // Function to reset form while keeping email
  const resetFormKeepEmail = () => {
    const currentEmail = form.getFieldValue('email');
    form.resetFields();
    setSelectedCategory(null);
    // Reset email field after form reset
    form.setFieldsValue({
      email: currentEmail,
    });
  };

  const handleSubmit = async (values) => {
    try {
      // Clear any previous errors
      dispatch(clearCreateQuestionError());

      // Get the selected category to determine priority
      const category = categories.find((cat) => cat._id === values.category);
      const priority = categoryPriorityMap[category?.name] || 'medium';

      const submitData = {
        userId: currentUser._id,
        category: values.category,
        subcategory: values.subcategory || undefined,
        title: values.title.trim(),
        content: values.content.trim(),
        priority: priority,
      };

      // Dispatch the create question action
      const result = await dispatch(createQuestion(submitData)).unwrap();

      // Success handling
      message.success('Message sent successfully!');
      navigate('/questions/my-questions');

      // Reset form but keep email
      resetFormKeepEmail();

      // Optional: Navigate to questions list or question detail
      // navigate('/questions');
      // or navigate(`/questions/${result._id}`);
    } catch (error) {
      // Error is already handled by the useEffect above
      console.error('Failed to create question:', error);
    }
  };

  const handleRetry = () => {
    dispatch(fetchAllCategories());
    dispatch(clearCreateQuestionError());
  };

  const handleClearError = () => {
    dispatch(clearCreateQuestionError());
  };

  const handleReset = () => {
    resetFormKeepEmail();
    dispatch(clearCreateQuestionError());
  };

  // Check if user is authenticated
  if (!isAuthenticated || !currentUser) {
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <Alert message="Authentication Required" description="Please log in to create a question." type="warning" showIcon />
      </div>
    );
  }

  // Filter out deleted subcategories
  const availableSubcategories = selectedCategory?.subcategories?.filter((sub) => !sub.isDeleted) || [];

  // Show loading state
  if (categoriesLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Space direction="vertical" align="center">
          <Spin size="large" />
          <Text>Loading categories...</Text>
        </Space>
      </div>
    );
  }

  // Show error state
  if (categoriesError) {
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <Alert
          message="Error Loading Categories"
          description={typeof categoriesError === 'string' ? categoriesError : 'Unknown error occurred'}
          type="error"
          showIcon
          action={
            <Button size="small" icon={<ReloadOutlined />} onClick={handleRetry}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <Flex align="flex-start" justify="center" gap={24}>
      {/* Ad bên trái */}
      <AdSlot ad={ads[2]?.[0]} />
      <div style={{ width: '1000px', margin: '0 auto', padding: '2rem' }}>
        <Card>
          <div style={{ marginBottom: '2rem' }}>
            <Title level={2}>Send a message to Quizzy</Title>
            <Text type="secondary">Fields marked with an asterisk (*) are required.</Text>
          </div>

          {/* Show create question error if exists */}
          {createQuestionError && (
            <Alert
              message="Error Creating Question"
              description={
                typeof createQuestionError === 'object'
                  ? createQuestionError.message || 'Failed to create question'
                  : createQuestionError
              }
              type="error"
              showIcon
              closable
              onClose={handleClearError}
              style={{ marginBottom: '1rem' }}
              action={
                <Button size="small" onClick={handleClearError}>
                  Dismiss
                </Button>
              }
            />
          )}

          <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark="optional">
            {/* Email Field - Disabled and pre-filled */}
            <Form.Item
              label="Your email address"
              name="email"
              rules={[
                { required: true, message: 'Email is required' },
                { type: 'email', message: 'Please enter a valid email address' },
              ]}
            >
              <Input placeholder="your.email@example.com" disabled={true} style={{ backgroundColor: '#f5f5f5' }} />
            </Form.Item>

            {/* Category Selection */}
            <Form.Item
              label="How can we help you? Please select an item."
              name="category"
              rules={[{ required: true, message: 'Please select a category' }]}
            >
              <Select
                placeholder="Select a category"
                onChange={handleCategoryChange}
                disabled={categoriesLoading || creatingQuestion}
              >
                {categories
                  .filter((category) => !category.isDeleted)
                  .map((category) => (
                    <Option key={category._id} value={category._id}>
                      {category.name}
                    </Option>
                  ))}
              </Select>
            </Form.Item>

            {/* Subcategory Selection - Only show if category is selected and has subcategories */}
            {selectedCategory && availableSubcategories.length > 0 && (
              <Form.Item label="Please select a specific topic" name="subcategory">
                <Select placeholder="Select a subcategory" disabled={creatingQuestion} allowClear>
                  {availableSubcategories.map((sub) => (
                    <Option key={sub._id || sub.name} value={sub.name}>
                      {sub.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            )}

            {/* Hidden Priority Field - Auto-set based on category */}
            <Form.Item name="priority" style={{ display: 'none' }}>
              <Input />
            </Form.Item>

            {/* Title Field */}
            <Form.Item
              label="Title"
              name="title"
              rules={[
                { required: true, message: 'Title cannot be left blank' },
                { min: 5, message: 'Title must be at least 5 characters long' },
                { max: 200, message: 'Title cannot exceed 200 characters' },
              ]}
            >
              <Input placeholder="Brief description of your issue" disabled={creatingQuestion} showCount maxLength={200} />
            </Form.Item>

            {/* Content Field */}
            <Form.Item
              label="Please enter your inquiry details"
              name="content"
              rules={[
                { required: true, message: 'Please enter your inquiry details - cannot be left blank' },
                { min: 10, message: 'Content must be at least 10 characters long' },
              ]}
            >
              <TextArea
                rows={6}
                placeholder="Please provide detailed information about your question or issue..."
                disabled={creatingQuestion}
              />
            </Form.Item>

            {/* Submit Button */}
            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={creatingQuestion ? <Spin size="small" /> : <SendOutlined />}
                  loading={creatingQuestion}
                  size="large"
                  disabled={creatingQuestion}
                >
                  {creatingQuestion ? 'Sending...' : 'Send Message'}
                </Button>

                <Button type="default" onClick={handleReset} disabled={creatingQuestion} size="large">
                  Reset
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </div>
      {/* Ad bên phải */}
      <AdSlot ad={ads[4]?.[0]} />
    </Flex>
  );
};

export default CreateQuestion;
