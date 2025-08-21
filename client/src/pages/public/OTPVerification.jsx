import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Typography, Divider, Alert } from 'antd';
import { Mail, Lock, BookOpen, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSelector } from 'react-redux';
import { selectIsLoading } from '@/redux/slices/userSlice';
import '@/styles/pages/public/Auth.css';
import BaseResponse from '@/libs/services/baseResponse';
import URI_FE from '@/constant/URI_FE';

const { Title, Paragraph } = Typography;

const OTPVerification = () => {
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [expiryTime, setExpiryTime] = useState(null);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTime, setLockTime] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const otpInputRef = useRef(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOTP, resendOTP } = useAuth();
  const loading = useSelector(selectIsLoading);

  const email = location.state?.email || '';

  useEffect(() => {
    if (otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    if (!email) {
      BaseResponse.error('No email provided for verification');
      navigate(URI_FE.REGISTER, { replace: true });
      return;
    }

    form.setFieldsValue({ email });
    setExpiryTime(new Date(Date.now() + 5 * 60 * 1000));
  }, [email, form, navigate]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => timer && clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    let timer;
    if (lockTime > 0) {
      timer = setTimeout(() => {
        setLockTime((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => timer && clearTimeout(timer);
  }, [lockTime]);

  const handleVerifyOTP = async (values) => {
    try {
      if (isLocked) {
        BaseResponse.error(`Please wait ${lockTime} seconds before trying again`);
        return;
      }

      if (expiryTime && Date.now() > expiryTime) {
        BaseResponse.error('OTP has expired. Please request a new one.');
        return;
      }

      await verifyOTP(values.email, values.otp);
      BaseResponse.success('Email verification successful! Welcome to Quizzy.');
      navigate(URI_FE.DASHBOARD_LEARNER, { replace: true });
    } catch (error) {
      const newAttempts = otpAttempts + 1;
      setOtpAttempts(newAttempts);

      if (newAttempts >= 5) {
        setIsLocked(true);
        setLockTime(900);
        BaseResponse.error('Too many attempts. Account locked for 15 minutes.');
        return;
      }

      let errorMessage = error.response?.data?.message || 'OTP verification failed. Please try again.';

      if (error.response?.data?.code === 400) {
        if (errorMessage.includes('expired')) {
          errorMessage = 'OTP has expired. Please request a new one.';
        } else if (errorMessage.includes('Invalid')) {
          errorMessage = `Invalid OTP. You have ${5 - newAttempts} attempts remaining`;
        }
      }

      BaseResponse.error(errorMessage);
    }
  };

  const handleResendOTP = async () => {
    try {
      if (resendCount >= 3) {
        BaseResponse.error('You have reached maximum resend attempts. Please try again later.');
        return;
      }

      setResendLoading(true);
      await resendOTP(email);
      setResendCount((prev) => prev + 1);
      BaseResponse.success('A new OTP has been sent to your email (valid for 5 minutes).');
      setCountdown(60);
      setExpiryTime(new Date(Date.now() + 5 * 60 * 1000));
      setOtpAttempts(0);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to resend OTP. Please try again.';
      BaseResponse.error(errorMessage);
    } finally {
      setResendLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="auth-container">
      <div className="auth-card otp-card">
        <div className="auth-header">
          <div className="logo">
            <BookOpen size={32} />
            <span className="logo-text">Quizzy</span>
          </div>
          <Title level={2}>Email Verification</Title>
          <Paragraph>We have sent an OTP code to your email. Please enter the code to verify your account.</Paragraph>
        </div>

        {isLocked && (
          <Alert
            message={`Account locked. Please try again after ${formatTime(lockTime)}`}
            type="error"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Form form={form} name="otp-verification" onFinish={handleVerifyOTP} layout="vertical" className="otp-form">
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Email is not empty!' },
              { type: 'email', message: 'Email is invalid!' },
            ]}
          >
            <Input prefix={<Mail size={16} />} disabled />
          </Form.Item>

          <Form.Item
            name="otp"
            label="OTP Code"
            rules={[
              { required: true, message: 'Please enter the OTP code' },
              { len: 6, message: 'OTP code must be 6 digits' },
            ]}
          >
            <Input prefix={<Lock size={16} />} placeholder="Enter 6-digit OTP code" maxLength={6} ref={otpInputRef} />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              disabled={loading || isLocked || (expiryTime && Date.now() > expiryTime)}
              block
              size="large"
              className="register-button"
            >
              Verify Account
            </Button>
          </Form.Item>
        </Form>

        <Divider>Didn&apos;t receive code?</Divider>

        <Button
          icon={<RefreshCw size={16} />}
          onClick={handleResendOTP}
          disabled={countdown > 0 || resendLoading || resendCount >= 3}
          loading={resendLoading}
          block
        >
          {countdown > 0 ? `Resend in ${countdown}s` : `Resend OTP (${3 - resendCount} left)`}
        </Button>
      </div>
    </div>
  );
};

export default OTPVerification;
