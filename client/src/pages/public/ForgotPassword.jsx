/* eslint-disable */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Typography, Card, message, Space } from 'antd';
import { MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import AUTH from '@/apis/auth/auth';
import URI_FE from '@/constant/URI_FE';
import '@/styles/pages/public/Auth.css';

const { Title, Text } = Typography;

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    const { email } = values;
    setLoading(true);

    try {
      const response = await AUTH.FORGOT_PASSWORD(email);
      message.success('An OTP has been sent to your email!');

      navigate(`${URI_FE.RESET_PASSWORD}?email=${encodeURIComponent(email)}`);
    } catch (error) {
      const errorMessage = error?.response?.data?.message || 'An error occurred, please try again later.';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Card className="auth-card">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div className="auth-header">
            <Link to={URI_FE.LOGIN} className="back-link">
              <ArrowLeftOutlined /> Back to Login
            </Link>
            <Title level={2} className="auth-title">
              Forgot Password
            </Title>
            <Text className="auth-subtitle">Enter your email to receive a password reset OTP</Text>
          </div>

          <Form form={form} layout="vertical" name="forgot_password_form" onFinish={onFinish}>
            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Please enter email' },
                { type: 'email', message: 'Invalid email' },
              ]}
            >
              <Input prefix={<MailOutlined className="site-form-item-icon" />} placeholder="Email" size="large" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" className="auth-button" loading={loading} block>
                Send Mail
              </Button>
            </Form.Item>
          </Form>
        </Space>
      </Card>
    </div>
  );
};

export default ForgotPassword;
