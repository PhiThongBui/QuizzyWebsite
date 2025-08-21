/* eslint-disable */
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Typography, Divider, Space } from 'antd';
import { Mail, Lock, BookOpen } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/contexts/AuthContext';
import { useSelector } from 'react-redux';
import { selectIsLoading } from '@/redux/slices/userSlice';
import URI_FE from '@/constant/URI_FE';
import '@/styles/pages/public/Auth.css';
import { isRouterByRole } from '@/libs/utils/routerByRole';
import BaseResponse from '@/libs/services/baseResponse';

const { Title, Text, Paragraph } = Typography;

const Login = () => {
  const { login, googleLogin } = useAuth();
  const loading = useSelector(selectIsLoading);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const response = await login(values.email, values.password);

      navigate(isRouterByRole(response.result?.account?.role));
      BaseResponse.success('Login successful!');
    } catch (error) {
      if (error.response?.data?.code === 400 && error.response?.data?.result?.needVerification) {
        BaseResponse.info('Your account is not verified. Please verify your email.');
        navigate(URI_FE.VERIFY_OTP, { state: { email: values.email } }, { replace: true });
        return;
      }

      if (error.response?.data?.code === 423) {
        BaseResponse.warning('Your account is locked. Please contact support.');
        return;
      }

      BaseResponse.error(error.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (codeResponse) => {
      try {
        if (codeResponse.access_token) {
          const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: {
              Authorization: `Bearer ${codeResponse.access_token}`,
            },
          });

          const userInfo = await userInfoResponse.json();

          if (!userInfoResponse.ok) {
            throw new Error('Failed to get user info from Google');
          }

          const response = await googleLogin({
            email: userInfo.email,
            name: userInfo.email.split('@')[0],
            picture: userInfo.picture,
            googleId: userInfo.sub,
          });

          BaseResponse.success('Google login successful!');
          navigate(isRouterByRole(response.result?.account?.role));
        }
      } catch (error) {
        console.error('Google login error:', error);
        BaseResponse.error(error.response?.data?.message || 'Google login failed. Please try again.');
      }
    },
    onError: (error) => {
      console.error('Google login error:', error);
      BaseResponse.error('Google login failed. Please try again.');
    },
  });

  return (
    <div className="auth-container">
      <div className="auth-card login-card">
        <div className="auth-header">
          <Link to="/" className="logo">
            <BookOpen size={32} />
            <span className="logo-text">Quizzy</span>
          </Link>
          <Title level={2}>Log in to Quizzy</Title>
          <Paragraph>Welcome back! Log in to continue your learning journey.</Paragraph>
        </div>

        <Form name="login" initialValues={{ remember: true }} onFinish={onFinish} layout="vertical" className="login-form">
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input prefix={<Mail size={16} className="site-form-item-icon" />} placeholder="Email" size="large" />
          </Form.Item>

          <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Please enter your password' }]}>
            <Input.Password
              prefix={<Lock size={16} className="site-form-item-icon" />}
              placeholder="Password"
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <div className="form-footer">
              <Link to={URI_FE.FORGOT_PASSWORD} className="forgot-password">
                Forgot password?
              </Link>
            </div>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large" block className="login-button">
              Log in
            </Button>
          </Form.Item>
        </Form>

        <Divider plain>or</Divider>

        <Space direction="vertical" className="auth-alternatives">
          <Button
            size="large"
            block
            className="google-button"
            onClick={handleGoogleLogin}
            icon={
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                style={{ width: 18, height: 18, marginRight: 8 }}
              />
            }
          >
            Continue with Google
          </Button>
        </Space>

        <div className="auth-footer">
          <Text>Don't have an account? </Text>
          <Link to="/register" className="switch-auth-link">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
