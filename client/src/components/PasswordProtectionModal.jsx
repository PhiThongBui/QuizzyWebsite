/* eslint-disable */
import React, { useState } from 'react';
import { Modal, Input, Form, Button, Typography } from 'antd';
import { Lock } from 'lucide-react';
import { encryptData } from '@/libs/helpers/crypto';

const { Text } = Typography;
const { Password } = Input;

const PasswordProtectionModal = ({ visible, onCancel, onSubmit, title }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const encryptedPassword = encryptData(values.password);
      await onSubmit(encryptedPassword);
      form.resetFields();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lock size={20} />
          <span>Password Protected Study Set</span>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
    >
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <Text>This study set is password protected:</Text>
        <Text strong style={{ display: 'block', marginTop: '8px' }}>
          {title}
        </Text>
      </div>

      <Form form={form} onFinish={handleSubmit} layout="vertical">
        <Form.Item name="password" rules={[{ required: true, message: 'Please enter the password' }]}>
          <Password placeholder="Enter password to view" size="large" />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={onCancel} style={{ marginRight: 8 }}>
            Cancel
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            Submit
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default PasswordProtectionModal;
