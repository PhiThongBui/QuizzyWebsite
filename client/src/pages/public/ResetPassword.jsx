/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Form, Input, Button, Typography, Card, message, Space } from 'antd';
import { LockOutlined, ArrowLeftOutlined, MailOutlined } from '@ant-design/icons';
import { Lock } from 'lucide-react';
import AUTH from '@/apis/auth/auth';
import URI_FE from '@/constant/URI_FE';
import '@/styles/pages/public/Auth.css';

const { Title, Text } = Typography;

const ResetPassword = () => {
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const email = searchParams.get('email') || '';

  useEffect(() => {
    if (email) {
      form.setFieldsValue({ email });
    }
  }, [email, form]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleResendOTP = async () => {
    try {
      const emailValue = form.getFieldValue('email');
      if (!emailValue) {
        message.error('Please enter email');
        return;
      }

      const response = await AUTH.FORGOT_PASSWORD(emailValue);
      message.success('A new OTP has been sent to your email!');
      setCountdown(60);
    } catch (error) {
      const errorMessage = error?.response?.data?.message || 'An error occurred, please try again later.';
      message.error(errorMessage);
    }
  };

  const onFinish = async (values) => {
    const { email, otp, newPassword } = values;
    setLoading(true);

    try {
      const response = await AUTH.RESET_PASSWORD(email, otp, newPassword);
      message.success('Password has been reset successfully!');
      navigate(URI_FE.LOGIN);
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
            <Link to={URI_FE.FORGOT_PASSWORD} className="back-link">
              <ArrowLeftOutlined /> Back
            </Link>
            <Title level={2} className="auth-title">
              Reset Password
            </Title>
            <Text className="auth-subtitle">Enter the OTP sent to your email and your new password</Text>
          </div>

          <Form form={form} layout="vertical" name="reset_password_form" onFinish={onFinish} initialValues={{ email }}>
            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Please enter email' },
                { type: 'email', message: 'Invalid email' },
              ]}
            >
              <Input
                prefix={<MailOutlined className="site-form-item-icon" />}
                placeholder="Email"
                size="large"
                disabled={email !== ''}
              />
            </Form.Item>

            <Form.Item
              name="otp"
              label="OTP Code"
              rules={[
                { required: true, message: 'Please enter the OTP code' },
                { len: 6, message: 'OTP code must be 6 digits' },
              ]}
            >
              <Input prefix={<Lock size={16} />} placeholder="Enter 6-digit OTP code" maxLength={6} />
            </Form.Item>

            <div className="resend-otp">
              <Button type="link" onClick={handleResendOTP} disabled={countdown > 0}>
                {countdown > 0 ? `Resend OTP (${countdown}s)` : 'Resend OTP'}
              </Button>
            </div>

            <Form.Item
              name="newPassword"
              rules={[
                { required: true, message: 'Please enter new password' },
                { min: 8, message: 'Password must be at least 8 characters' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="site-form-item-icon" />}
                placeholder="New Password"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: 'Please confirm your password' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Passwords do not match!'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="site-form-item-icon" />}
                placeholder="Confirm New Password"
                size="large"
              />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" className="auth-button" loading={loading} block>
                Reset Password
              </Button>
            </Form.Item>
          </Form>
        </Space>
      </Card>
    </div>
  );
};

export default ResetPassword;
