/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Layout,
  Typography,
  Card,
  Button,
  Input,
  Space,
  Row,
  Col,
  Select,
  Tag,
  DatePicker,
  Divider,
  message,
  Modal,
  Form,
} from 'antd';
import { PlusOutlined, SearchOutlined, FilterOutlined, ReloadOutlined } from '@ant-design/icons';
import Header from '../layout/Header';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';
import UserTable from './UserTable';
import { fetchAllUsers, clearError, createUser, clearSuccessMessage } from '../../../redux/slices/adminSlice';

const { Content } = Layout;
const { Title } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const UsersPage = () => {
  const dispatch = useDispatch();
  const { users, pagination, isLoading, error, isCreatingUser, successMessage } = useSelector((state) => state.admin);
  const [form] = Form.useForm();

  // Filter states
  const [filters, setFilters] = useState({
    status: null,
    role: null,
    ageRange: null,
    dateRange: null,
    search: '',
  });

  // Add User Modal state
  const [isAddUserModalVisible, setIsAddUserModalVisible] = useState(false);

  // Fetch users on component mount
  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  // Handle error messages
  useEffect(() => {
    if (error) {
      message.error(error.message || 'Something went wrong');
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // Handle success messages
  // useEffect(() => {
  //   if (successMessage) {
  //     message.success(successMessage);
  //     dispatch(clearSuccessMessage());
  //   }
  // }, [successMessage, dispatch]);

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters
  const handleApplyFilters = () => {
    const filterParams = {
      page: 1,
      limit: pagination?.usersPerPage || 10,
    };

    if (filters.status) filterParams.status = filters.status;
    if (filters.role) filterParams.role = filters.role;
    if (filters.ageRange) filterParams.ageRange = filters.ageRange;
    if (filters.search) filterParams.search = filters.search;

    if (filters.dateRange && filters.dateRange.length === 2) {
      filterParams.startDate = filters.dateRange[0].format('YYYY-MM-DD');
      filterParams.endDate = filters.dateRange[1].format('YYYY-MM-DD');
    }

    dispatch(fetchAllUsers(filterParams));
    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters({
      status: null,
      role: null,
      ageRange: null,
      dateRange: null,
      search: '',
    });

    dispatch(fetchAllUsers({ page: 1, limit: pagination?.usersPerPage || 10 }));
    message.success('Filters reset successfully');
  };

  // Handle search
  const handleSearch = (value) => {
    handleFilterChange('search', value);
    if (value.trim()) {
      const filterParams = {
        search: value,
        page: 1,
        limit: pagination?.usersPerPage || 10,
      };
      dispatch(fetchAllUsers(filterParams));
    }
  };

  // Handle pagination
  const handlePageChange = (page, pageSize) => {
    const filterParams = {
      page,
      limit: pageSize,
      ...Object.fromEntries(Object.entries(filters).filter(([_, value]) => value !== null && value !== '')),
    };

    if (filters.dateRange && filters.dateRange.length === 2) {
      filterParams.startDate = filters.dateRange[0].format('YYYY-MM-DD');
      filterParams.endDate = filters.dateRange[1].format('YYYY-MM-DD');
    }

    dispatch(fetchAllUsers(filterParams));
  };

  // Modal handlers
  const showAddUserModal = () => {
    setIsAddUserModalVisible(true);
  };

  const handleAddUserCancel = () => {
    setIsAddUserModalVisible(false);
    form.resetFields();
  };

  // Validate date of birth (must be at least 13 years old)
  const validateDOB = (_, value) => {
    if (!value) {
      return Promise.reject(new Error('Date of birth is required'));
    }

    const today = new Date();
    const minAgeDate = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate());
    const maxAgeDate = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate());

    if (value.toDate() > minAgeDate) {
      return Promise.reject(new Error('User must be at least 13 years old'));
    }

    if (value.toDate() < maxAgeDate) {
      return Promise.reject(new Error('Please enter a valid date of birth'));
    }

    return Promise.resolve();
  };

  // Handle form submission
  const handleAddUserSubmit = async (values) => {
    try {
      const userData = {
        username: values.username,
        email: values.email,
        password: values.password,
        confirmPassword: values.password,
        dob: values.dob.format('YYYY-MM-DD'),
        role: values.role,
        avatar: {
          public_id: null,
          url: 'https://res.cloudinary.com/da3dn0jrv/image/upload/v1752490401/avatars/ux2ee3lj2nhd0x9xrbio.png',
        },
      };

      // Debug: Kiểm tra userData trước khi gửi
      console.log('userData before dispatch:', userData);
      console.log('avatar data:', userData.avatar);

      const result = await dispatch(createUser(userData)).unwrap();

      // Debug: Kiểm tra response
      console.log('Create user result:', result);

      setIsAddUserModalVisible(false);
      form.resetFields();
      dispatch(fetchAllUsers({ page: 1, limit: pagination?.usersPerPage || 10 }));
    } catch (error) {
      console.error('Failed to create user:', error);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* <Navbar /> */}
      <Layout>
        {/* <Header /> */}
        <Content style={{ margin: '24px 16px', padding: 24, background: '#f0f2f5', overflow: 'initial' }}>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Title level={4} style={{ margin: 0 }}>
                Users List ({pagination?.totalUsers || 0})
              </Title>
              <Space>
                <Input
                  placeholder="Search users"
                  prefix={<SearchOutlined />}
                  style={{ width: 250 }}
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  onPressEnter={(e) => handleSearch(e.target.value)}
                  allowClear
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={showAddUserModal} loading={isCreatingUser}>
                  Add User
                </Button>
              </Space>
            </div>

            {/* Filter Section */}
            <Card style={{ marginBottom: 16 }} styles={{ body: { padding: '12px 24px' } }}>
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} sm={24} md={24} lg={24}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <FilterOutlined style={{ marginRight: 8 }} />
                    <Typography.Text strong>Filters</Typography.Text>
                    <Button
                      type="link"
                      icon={<ReloadOutlined />}
                      style={{ marginLeft: 'auto' }}
                      onClick={handleResetFilters}
                    >
                      Reset
                    </Button>
                  </div>
                  <Divider style={{ margin: '8px 0' }} />
                </Col>

                <Col xs={24} sm={12} md={8} lg={6}>
                  <Typography.Text>Status</Typography.Text>
                  <Select
                    placeholder="Select Status"
                    style={{ width: '100%', marginTop: 4 }}
                    allowClear
                    value={filters.status}
                    onChange={(value) => handleFilterChange('status', value)}
                  >
                    <Option value="active">
                      <Tag color="green">ACTIVE</Tag>
                    </Option>
                    <Option value="inactive">
                      <Tag color="volcano">INACTIVE</Tag>
                    </Option>
                  </Select>
                </Col>

                <Col xs={24} sm={12} md={8} lg={6}>
                  <Typography.Text>Role</Typography.Text>
                  <Select
                    placeholder="Select Role"
                    style={{ width: '100%', marginTop: 4 }}
                    allowClear
                    value={filters.role}
                    onChange={(value) => handleFilterChange('role', value)}
                  >
                    <Option value="admin">
                      <Tag color="purple">ADMIN</Tag>
                    </Option>
                    <Option value="learner">
                      <Tag color="blue">LEARNER</Tag>
                    </Option>
                    <Option value="content">
                      <Tag color="green">CONTENT</Tag>
                    </Option>
                    <Option value="support">
                      <Tag color="red">SUPPORT</Tag>
                    </Option>
                  </Select>
                </Col>

                <Col xs={24} sm={12} md={8} lg={6}>
                  <Typography.Text>Age Range</Typography.Text>
                  <Select
                    placeholder="Select Age Range"
                    style={{ width: '100%', marginTop: 4 }}
                    allowClear
                    value={filters.ageRange}
                    onChange={(value) => handleFilterChange('ageRange', value)}
                  >
                    <Option value="18-25">18-25</Option>
                    <Option value="26-35">26-35</Option>
                    <Option value="36-45">36-45</Option>
                    <Option value="46+">46+</Option>
                  </Select>
                </Col>

                <Col xs={24} sm={12} md={8} lg={6}>
                  <Typography.Text>Registration Date</Typography.Text>
                  <RangePicker
                    style={{ width: '100%', marginTop: 4 }}
                    value={filters.dateRange}
                    onChange={(dates) => handleFilterChange('dateRange', dates)}
                    format="YYYY-MM-DD"
                  />
                </Col>

                <Col xs={24}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                    <Space>
                      <Button onClick={handleResetFilters}>Cancel</Button>
                      <Button type="primary" icon={<FilterOutlined />} onClick={handleApplyFilters} loading={isLoading}>
                        Apply Filters
                      </Button>
                    </Space>
                  </div>
                </Col>
              </Row>
            </Card>

            <UserTable users={users} loading={isLoading} pagination={pagination} onPageChange={handlePageChange} />
          </Card>

          {/* Add User Modal */}
          <Modal
            title="Add New User"
            open={isAddUserModalVisible}
            onCancel={handleAddUserCancel}
            footer={null}
            width={600}
            confirmLoading={isCreatingUser}
          >
            <Form form={form} layout="vertical" onFinish={handleAddUserSubmit} autoComplete="off">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="username"
                    label="Username"
                    rules={[
                      { required: true, message: 'Username is required' },
                      { min: 4, message: 'Username must be at least 4 characters' },
                      { max: 20, message: 'Username must be at most 20 characters' },
                      {
                        pattern: /^[a-zA-Z0-9_-]+$/,
                        message: 'Username can only contain letters, numbers, underscores, and hyphens',
                      },
                    ]}
                  >
                    <Input placeholder="Enter username" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[
                      { required: true, message: 'Email is required' },
                      { type: 'email', message: 'Please enter a valid email address' },
                    ]}
                  >
                    <Input placeholder="Enter email address" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="password"
                    label="Password"
                    rules={[
                      { required: true, message: 'Password is required' },
                      { min: 8, message: 'Password must be at least 8 characters' },
                      { max: 64, message: 'Password must be at most 64 characters' },
                      {
                        pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/,
                        message: 'Password must contain: 8-64 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char',
                      },
                    ]}
                  >
                    <Input.Password placeholder="Enter password" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="dob"
                    label="Date of Birth"
                    rules={[{ required: true, message: 'Date of birth is required' }, { validator: validateDOB }]}
                  >
                    <DatePicker style={{ width: '100%' }} placeholder="Select date of birth" format="YYYY-MM-DD" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="role" label="Role" rules={[{ required: true, message: 'Role is required' }]}>
                <Select placeholder="Select user role">
                  <Option value="content">Content</Option>
                  <Option value="support">Support</Option>
                </Select>
              </Form.Item>

              <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <Button onClick={handleAddUserCancel} disabled={isCreatingUser}>
                    Cancel
                  </Button>
                  <Button type="primary" htmlType="submit" loading={isCreatingUser} icon={<PlusOutlined />}>
                    Create User
                  </Button>
                </div>
              </Form.Item>
            </Form>
          </Modal>
        </Content>
      </Layout>
    </Layout>
  );
};

export default UsersPage;
