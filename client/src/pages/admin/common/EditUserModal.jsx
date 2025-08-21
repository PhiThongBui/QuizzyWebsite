/* eslint-disable */
import React from 'react';
import { Modal, Form, Select, Row, Col, Avatar, Typography, Input } from 'antd';
import { UserOutlined } from '@ant-design/icons';

const { Option } = Select;
const { Title, Text } = Typography;

const EditUserModal = ({ open, onCancel, onSave, userData }) => {
  const [form] = Form.useForm();

  // Thiết lập giá trị form khi userData thay đổi
  React.useEffect(() => {
    if (open && userData) {
      form.setFieldsValue({
        name: userData.name,
        email: userData.email,
        age: userData.age,
        address: userData.address,
        status: userData.status,
        role: userData.role,
      });
    }
  }, [open, userData, form]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        // Chỉ truyền role mới vì chỉ cho phép sửa role
        onSave({ ...userData, role: values.role });
        form.resetFields();
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  // Nếu không có userData, không render modal
  if (!userData) {
    return null;
  }

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Avatar size={40} icon={<UserOutlined />} />
          <div>
            <Title level={5} style={{ margin: 0 }}>
              Update User Role
            </Title>
            <Text type="secondary">Change user role permissions</Text>
          </div>
        </div>
      }
      open={open}
      onCancel={onCancel}
      onOk={handleOk}
      okText="Update Role"
      cancelText="Cancel"
      width={600}
      bodyStyle={{ padding: '20px' }}
    >
      <Form form={form} layout="vertical" name="edit_user_role_form">
        {/* Hiển thị thông tin user (read-only) */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Full Name">
              <Input value={userData.name} disabled />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Email">
              <Input value={userData.email} disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Age">
              <Input value={userData.age} disabled />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Status">
              <Input value={userData.status} disabled />
            </Form.Item>
          </Col>
          <Col span={8}>
            {/* Chỉ trường role này có thể edit */}
            <Form.Item name="role" label="Role" rules={[{ required: true, message: 'Please select role' }]}>
              <Select placeholder="Select role">
                <Option value="support">Support</Option>
                <Option value="content">Content</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Address">
          <Input.TextArea rows={3} value={userData.address} disabled />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditUserModal;
