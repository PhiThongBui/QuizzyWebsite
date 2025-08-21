/* eslint-disable */
import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Input,
  Typography,
  Avatar,
  Dropdown,
  Modal,
  Form,
  Select,
  message,
  Divider,
  Tooltip,
} from 'antd';
import {
  UserOutlined,
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  MoreOutlined,
  DeleteOutlined,
  EditOutlined,
  LockOutlined,
  UnlockOutlined,
  ExportOutlined,
  ImportOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import '@/styles/pages/admin/UsersList.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { confirm } = Modal;

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [form] = Form.useForm();

  // Mock data - replace with actual API calls
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockUsers = [
        {
          id: 'U1001',
          name: 'John Smith',
          email: 'john.smith@example.com',
          role: 'student',
          status: 'active',
          joined: '2025-02-15',
          lastActive: '2025-05-24',
          studySets: 12,
          studySessions: 45,
          avatar: null,
        },
        {
          id: 'U1002',
          name: 'Emily Johnson',
          email: 'emily.j@example.com',
          role: 'teacher',
          status: 'active',
          joined: '2024-11-21',
          lastActive: '2025-05-24',
          studySets: 28,
          studySessions: 72,
          avatar: null,
        },
        {
          id: 'U1003',
          name: 'Michael Wong',
          email: 'michael.w@example.com',
          role: 'student',
          status: 'inactive',
          joined: '2025-03-10',
          lastActive: '2025-04-15',
          studySets: 5,
          studySessions: 12,
          avatar: null,
        },
        {
          id: 'U1004',
          name: 'Sarah Garcia',
          email: 'sarah.g@example.com',
          role: 'student',
          status: 'active',
          joined: '2025-01-05',
          lastActive: '2025-05-23',
          studySets: 18,
          studySessions: 103,
          avatar: null,
        },
        {
          id: 'U1005',
          name: 'David Chen',
          email: 'david.chen@example.com',
          role: 'content',
          status: 'active',
          joined: '2024-12-20',
          lastActive: '2025-05-20',
          studySets: 42,
          studySessions: 28,
          avatar: null,
        },
        {
          id: 'U1006',
          name: 'Maria Rodriguez',
          email: 'maria.r@example.com',
          role: 'support',
          status: 'active',
          joined: '2025-02-28',
          lastActive: '2025-05-24',
          studySets: 8,
          studySessions: 15,
          avatar: null,
        },
        {
          id: 'U1007',
          name: 'James Wilson',
          email: 'james.w@example.com',
          role: 'admin',
          status: 'active',
          joined: '2024-10-15',
          lastActive: '2025-05-25',
          studySets: 3,
          studySessions: 7,
          avatar: null,
        },
        {
          id: 'U1008',
          name: 'Lisa Taylor',
          email: 'lisa.t@example.com',
          role: 'student',
          status: 'inactive',
          joined: '2025-04-02',
          lastActive: '2025-04-10',
          studySets: 2,
          studySessions: 4,
          avatar: null,
        },
      ];

      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
      setLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchText, users]);

  const filterUsers = () => {
    const filtered = users.filter((user) => {
      return (
        user.name.toLowerCase().includes(searchText.toLowerCase()) ||
        user.email.toLowerCase().includes(searchText.toLowerCase()) ||
        user.id.toLowerCase().includes(searchText.toLowerCase())
      );
    });
    setFilteredUsers(filtered);
  };

  const handleSearch = (e) => {
    setSearchText(e.target.value);
  };

  const handleAddEdit = (user = null) => {
    setCurrentUser(user);

    if (user) {
      form.setFieldsValue({
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      });
    } else {
      form.resetFields();
    }

    setIsModalVisible(true);
  };

  const handleModalOk = () => {
    form
      .validateFields()
      .then((values) => {
        if (currentUser) {
          // Edit existing user
          const updatedUsers = users.map((user) => {
            if (user.id === currentUser.id) {
              return { ...user, ...values };
            }
            return user;
          });
          setUsers(updatedUsers);
          message.success(`User ${values.name} updated successfully`);
        } else {
          // Add new user
          const newUser = {
            id: `U${Math.floor(1000 + Math.random() * 9000)}`,
            ...values,
            joined: new Date().toISOString().split('T')[0],
            lastActive: new Date().toISOString().split('T')[0],
            studySets: 0,
            studySessions: 0,
            avatar: null,
          };
          setUsers([...users, newUser]);
          message.success(`User ${values.name} created successfully`);
        }

        setIsModalVisible(false);
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  const showDeleteConfirm = (user) => {
    confirm({
      title: `Are you sure you want to delete user ${user.name}?`,
      content: 'This action cannot be undone.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk() {
        handleDeleteUser(user.id);
      },
    });
  };

  const handleDeleteUser = (userId) => {
    const updatedUsers = users.filter((user) => user.id !== userId);
    setUsers(updatedUsers);
    message.success('User deleted successfully');
  };

  const handleStatusChange = (userId, newStatus) => {
    const updatedUsers = users.map((user) => {
      if (user.id === userId) {
        return { ...user, status: newStatus };
      }
      return user;
    });
    setUsers(updatedUsers);
    message.success(`User status changed to ${newStatus}`);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#ff4d4f';
      case 'teacher':
        return '#faad14';
      case 'content':
        return '#52c41a';
      case 'support':
        return '#1890ff';
      default:
        return '#8c8c8c';
    }
  };

  const getRoleName = (role) => {
    switch (role) {
      case 'content':
        return 'Content Manager';
      default:
        return role.charAt(0).toUpperCase() + role.slice(1);
    }
  };

  const columns = [
    {
      title: 'User',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} src={record.avatar} />
          <Space direction="vertical" size={0}>
            <Text strong>{text}</Text>
            <Text type="secondary">{record.email}</Text>
          </Space>
        </Space>
      ),
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      sorter: (a, b) => a.id.localeCompare(b.id),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color={getRoleColor(role)}>{getRoleName(role).toUpperCase()}</Tag>,
      filters: [
        { text: 'Student', value: 'student' },
        { text: 'Teacher', value: 'teacher' },
        { text: 'Content Manager', value: 'content' },
        { text: 'Support Writer', value: 'support' },
        { text: 'Admin', value: 'admin' },
      ],
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={status === 'active' ? 'green' : 'volcano'}>{status.toUpperCase()}</Tag>,
      filters: [
        { text: 'Active', value: 'active' },
        { text: 'Inactive', value: 'inactive' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Joined',
      dataIndex: 'joined',
      key: 'joined',
      sorter: (a, b) => new Date(a.joined) - new Date(b.joined),
    },
    {
      title: 'Last Active',
      dataIndex: 'lastActive',
      key: 'lastActive',
      sorter: (a, b) => new Date(a.lastActive) - new Date(b.lastActive),
    },
    {
      title: 'Study Sets',
      dataIndex: 'studySets',
      key: 'studySets',
      sorter: (a, b) => a.studySets - b.studySets,
    },
    {
      title: 'Study Sessions',
      dataIndex: 'studySessions',
      key: 'studySessions',
      sorter: (a, b) => a.studySessions - b.studySessions,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Dropdown
          menu={{
            items: [
              {
                key: 'view',
                label: 'View Details',
                icon: <UserOutlined />,
              },
              {
                key: 'edit',
                label: 'Edit User',
                icon: <EditOutlined />,
                onClick: () => handleAddEdit(record),
              },
              record.status === 'active'
                ? {
                    key: 'deactivate',
                    label: 'Deactivate',
                    icon: <LockOutlined />,
                    onClick: () => handleStatusChange(record.id, 'inactive'),
                  }
                : {
                    key: 'activate',
                    label: 'Activate',
                    icon: <UnlockOutlined />,
                    onClick: () => handleStatusChange(record.id, 'active'),
                  },
              {
                key: 'delete',
                label: 'Delete',
                icon: <DeleteOutlined />,
                danger: true,
                onClick: () => showDeleteConfirm(record),
              },
            ],
          }}
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="admin-users-list-container">
      <Card className="users-list-card">
        <div className="users-list-header">
          <Title level={2}>Users Management</Title>
          <Space>
            <Input
              placeholder="Search users..."
              prefix={<SearchOutlined />}
              onChange={handleSearch}
              style={{ width: 240 }}
              allowClear
            />
            <Button icon={<FilterOutlined />}>Filters</Button>
            <Button icon={<ReloadOutlined />} onClick={() => window.location.reload()}>
              Refresh
            </Button>
            <Tooltip title="Import Users">
              <Button icon={<ImportOutlined />} />
            </Tooltip>
            <Tooltip title="Export Users">
              <Button icon={<ExportOutlined />} />
            </Tooltip>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAddEdit()}>
              Add User
            </Button>
          </Space>
        </div>

        <Divider />

        <div className="users-stats">
          <Space size="large">
            <Text>
              Total Users: <Text strong>{users.length}</Text>
            </Text>
            <Text>
              Active:{' '}
              <Text strong style={{ color: '#52c41a' }}>
                {users.filter((user) => user.status === 'active').length}
              </Text>
            </Text>
            <Text>
              Inactive:{' '}
              <Text strong style={{ color: '#ff4d4f' }}>
                {users.filter((user) => user.status === 'inactive').length}
              </Text>
            </Text>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={filteredUsers}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
          }}
        />

        <Modal
          title={currentUser ? 'Edit User' : 'Add New User'}
          open={isModalVisible}
          onOk={handleModalOk}
          onCancel={() => setIsModalVisible(false)}
          okText={currentUser ? 'Update' : 'Create'}
          width={500}
        >
          <Form form={form} layout="vertical">
            <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Please enter user name' }]}>
              <Input placeholder="Enter user name" prefix={<UserOutlined />} />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Please enter user email' },
                { type: 'email', message: 'Please enter a valid email' },
              ]}
            >
              <Input placeholder="Enter user email" />
            </Form.Item>
            <Form.Item name="role" label="Role" rules={[{ required: true, message: 'Please select user role' }]}>
              <Select placeholder="Select a role">
                <Option value="student">Student</Option>
                <Option value="teacher">Teacher</Option>
                <Option value="content">Content Manager</Option>
                <Option value="support">Support Writer</Option>
                <Option value="admin">Admin</Option>
              </Select>
            </Form.Item>
            <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select user status' }]}>
              <Select placeholder="Select status">
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default UsersList;
