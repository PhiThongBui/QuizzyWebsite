/* eslint-disable */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Typography, Checkbox } from 'antd';
import { Mail, Lock, User, BookOpen, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import '@/styles/pages/public/Auth.css';
import BaseResponse from '@/libs/services/baseResponse';
import URI_FE from '@/constant/URI_FE';
import { MESSAGE } from '@/constant/message';

const { Title, Text, Paragraph } = Typography;

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const onFinish = async (values) => {
    try {
      setLoading(true);
      await register(values.username, values.email, values.password, values.dob, values.confirmPassword);

      BaseResponse.success(MESSAGE.REGISTER.STATUS.SUCCESS);

      navigate(URI_FE.VERIFY_OTP, { state: { email: values.email } });
    } catch (error) {
      BaseResponse.error(error.response?.data?.message || MESSAGE.REGISTER.STATUS.ERROR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card register-card">
        <div className="auth-header">
          <Link to={URI_FE.HOME} className="logo">
            <BookOpen size={32} />
            <span className="logo-text">Quizzy</span>
          </Link>
          <Title level={2}>Create your account</Title>
          <Paragraph>Join millions of students using Quizzy to ace their exams.</Paragraph>
        </div>

        <Form
          name="register"
          initialValues={{ agreement: true }}
          onFinish={onFinish}
          layout="vertical"
          className="register-form"
        >
          <Form.Item
            name="username"
            label="Username"
            hasFeedback
            rules={[
              { required: true, message: MESSAGE.REGISTER.VALIDATE.USERNAME.REQUIRED },
              {
                pattern: /^[a-zA-Z0-9_-]+$/,
                message: MESSAGE.REGISTER.VALIDATE.USERNAME.PATTERN,
              },
              {
                min: 4,
                max: 20,
                message: MESSAGE.REGISTER.VALIDATE.USERNAME.MIN,
              },
            ]}
          >
            <Input prefix={<User size={16} className="site-form-item-icon" />} placeholder="Username" size="large" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            hasFeedback
            rules={[
              { required: true, message: MESSAGE.REGISTER.VALIDATE.EMAIL.REQUIRED },
              { type: 'email', message: MESSAGE.REGISTER.VALIDATE.EMAIL.INVALID },
            ]}
          >
            <Input prefix={<Mail size={16} className="site-form-item-icon" />} placeholder="Email" size="large" />
          </Form.Item>

          <Form.Item
            name="dob"
            label="Date of Birth"
            hasFeedback
            rules={[
              {
                required: true,
                message: MESSAGE.REGISTER.VALIDATE.DOB.REQUIRED,
              },
              {
                validator: (_, value) => {
                  if (value) {
                    const today = new Date();
                    const inputDate = new Date(value);
                    const minAgeDate = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate());

                    if (inputDate > minAgeDate) {
                      return Promise.reject(MESSAGE.REGISTER.VALIDATE.DOB.INVALID);
                    }
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              prefix={<Calendar size={16} className="site-form-item-icon" />}
              type="date"
              size="large"
              max={new Date().toISOString().split('T')[0]}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            hasFeedback
            rules={[
              { required: true, message: MESSAGE.REGISTER.VALIDATE.PASSWORD.REQUIRED },
              {
                min: 8,
                message: MESSAGE.REGISTER.VALIDATE.PASSWORD.MIN,
              },
              {
                max: 64,
                message: MESSAGE.REGISTER.VALIDATE.PASSWORD.MAX,
              },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/,
                message: MESSAGE.REGISTER.VALIDATE.PASSWORD.PATTERN,
              },
            ]}
          >
            <Input.Password
              prefix={<Lock size={16} className="site-form-item-icon" />}
              placeholder="Password"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm Password"
            hasFeedback
            dependencies={['password']}
            rules={[
              { required: true, message: MESSAGE.REGISTER.VALIDATE.CONFIRM_PASSWORD.REQUIRED },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(MESSAGE.REGISTER.VALIDATE.CONFIRM_PASSWORD.MISMATCH));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<Lock size={16} className="site-form-item-icon" />}
              placeholder="Confirm Password"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="agreement"
            valuePropName="checked"
            rules={[
              {
                validator: (_, value) =>
                  value ? Promise.resolve() : Promise.reject(new Error(MESSAGE.REGISTER.VALIDATE.AGREEMENT.REQUIRED)),
              },
            ]}
          >
            <Checkbox>
              I agree to the <Link to={URI_FE.TERM}>Terms of Service and Privacy</Link>
            </Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              disabled={loading}
              size="large"
              block
              className="register-button"
            >
              Sign up
            </Button>
          </Form.Item>
        </Form>

        <div className="auth-footer">
          <Text>Already have an account? </Text>
          <Link to={URI_FE.LOGIN} className="switch-auth-link">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
