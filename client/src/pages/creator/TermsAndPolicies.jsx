/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Space, Input, Typography, Tag, Modal, Form, message, Select } from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import '@/styles/pages/creator/TermsAndPolicies.css';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import StaticPageAPI from '@/apis/auth/staticPage.js';
import { Link } from 'react-router-dom';

const { Title, Text } = Typography;
const { confirm } = Modal;

const MAX_CONTENT_LENGTH = 15000;

// ===== PHẦN MỚI: Hàm lấy plain text từ policy (Delta hoặc HTML) =====
function getPlainTextFromPolicy(policy) {
  if (policy && policy.contentDelta && Array.isArray(policy.contentDelta.ops)) {
    let text = '';
    policy.contentDelta.ops.forEach((op) => {
      if (typeof op.insert === 'string') text += op.insert;
    });
    return text.endsWith('\n') ? text.slice(0, -1) : text;
  }
  if (policy && policy.contentHtml) {
    const tmpDiv = document.createElement('div');
    tmpDiv.innerHTML = policy.contentHtml;
    let text = tmpDiv.innerText || '';
    return text.endsWith('\n') ? text.slice(0, -1) : text;
  }
  return '';
}

const TermsAndPolicies = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingPolicy, setEditingPolicy] = useState(null);

  const [contentHtml, setContentHtml] = useState('');
  const [contentDelta, setContentDelta] = useState(null);
  const [showQuill, setShowQuill] = useState(false);

  // ===== PHẦN MỚI: State đếm ký tự và lỗi =====
  const [contentCharCount, setContentCharCount] = useState(0);
  const [contentError, setContentError] = useState('');

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const handleTableChange = (paginationConfig) => {
    setPagination(paginationConfig);
  };

  useEffect(() => {
    const fetchPolicies = async () => {
      setLoading(true);
      try {
        const data = await StaticPageAPI.getAll();
        setPolicies(data.result);
      } catch (error) {
        message.error('Failed to fetch policies...');
      } finally {
        setTimeout(() => {
          setLoading(false);
        }, 400);
      }
    };

    fetchPolicies();
  }, []);

  const handleSearch = (value) => {
    setSearchText(value);
  };

  const filteredPolicies = policies.filter(
    (policy) =>
      policy.title.toLowerCase().includes(searchText.toLowerCase()) ||
      policy.category.toLowerCase().includes(searchText.toLowerCase()),
  );

  // ===== PHẦN MỚI: Reset lại bộ đếm khi mở modal =====
  const handleAddEdit = (policy = null) => {
    setEditingPolicy(policy);
    setIsModalVisible(true);
    setShowQuill(false);

    if (policy) {
      form.setFieldsValue({
        title: policy.title,
        category: policy.category,
        status: policy.status,
        content: policy.contentHtml,
      });
      setContentHtml(policy.contentHtml || '');
      setContentDelta(policy.contentDelta || null);
      // Đếm ký tự theo content hiện tại (nếu sửa)
      const plainText = getPlainTextFromPolicy(policy);
      setContentCharCount(plainText.length);
      setContentError('');
    } else {
      form.resetFields();
      setContentHtml('');
      setContentDelta(null);
      // Đếm lại ký tự về 0 khi tạo mới
      setContentCharCount(0);
      setContentError('');
    }

    setTimeout(() => {
      setShowQuill(true);
    }, 20);
  };

  // ===== PHẦN MỚI: Đếm ký tự và báo lỗi khi nhập trong editor =====
  const handleQuillChange = (html, delta, source, editor) => {
    setContentHtml(html);
    setContentDelta(editor.getContents());

    // Lấy plain text từ editor, bỏ enter cuối nếu có
    let plainText = editor.getText() || '';
    if (plainText.endsWith('\n')) {
      plainText = plainText.slice(0, -1);
    }
    const charCount = plainText.length;
    setContentCharCount(charCount);

    if (charCount > MAX_CONTENT_LENGTH) {
      setContentError(`Content exceeds maximum allowed characters (${MAX_CONTENT_LENGTH}).`);
    } else {
      setContentError('');
    }
  };

  const handleDelete = (policy) => {
    confirm({
      title: 'Are you sure you want to delete this policy?',
      icon: <ExclamationCircleOutlined />,
      content: 'This action cannot be undone.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      async onOk() {
        try {
          await StaticPageAPI.delete(policy._id);
          message.success('Policy deleted');
          const data = await StaticPageAPI.getAll();
          setPolicies(data.result);
        } catch {
          message.error('Delete failed');
        }
      },
    });
  };

  // ===== PHẦN MỚI: Kiểm tra số ký tự khi lưu =====
  const handleModalOk = async () => {
    if (contentCharCount > MAX_CONTENT_LENGTH) {
      setContentError(`Content exceeds maximum allowed characters (${MAX_CONTENT_LENGTH}).`);
      return;
    }
    try {
      const values = await form.validateFields();
      const payload = {
        title: values.title,
        contentHtml: contentHtml,
        contentDelta: contentDelta,
        category: values.category,
        status: values.status,
      };

      if (editingPolicy) {
        await StaticPageAPI.update(editingPolicy._id, payload);
        message.success('Policy updated successfully');
      } else {
        await StaticPageAPI.create(payload);
        message.success('Policy added successfully');
      }

      setIsModalVisible(false);
      setShowQuill(false);
      const data = await StaticPageAPI.getAll();
      setPolicies(data.result);
    } catch (error) {
      message.error('Failed to save policy');
    }
  };

  // ===== PHẦN MỚI: Reset bộ đếm khi đóng modal =====
  const handleModalCancel = () => {
    setIsModalVisible(false);
    setShowQuill(false);
    setContentCharCount(0);
    setContentError('');
  };

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      sorter: (a, b) => a.title.localeCompare(b.title),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={status === 'active' ? 'green' : 'orange'}>{status.toUpperCase()}</Tag>,
    },
    {
      title: 'Last Updated',
      dataIndex: 'updatedAt',
      key: 'lastUpdated',
      sorter: (a, b) => new Date(a.updatedAt) - new Date(b.updatedAt),
      render: (text) => new Date(text).toLocaleDateString('en-GB'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="small">
          <Button type="primary" icon={<EditOutlined />} onClick={() => handleAddEdit(record)} size="small">
            Edit
          </Button>
          <Link to={`/creator/terms-policies/${record._id}`}>
            <Button type="dashed" icon={<EyeOutlined />} size="small">
              Detail
            </Button>
          </Link>
          <Button danger icon={<DeleteOutlined />} onClick={() => handleDelete(record)} size="small">
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="terms-policies-container">
      <Card className="terms-policies-card">
        <div className="terms-policies-header">
          <Title level={2}>Terms & Policies Management</Title>
          <div className="terms-policies-actions">
            <Input
              placeholder="Search policies..."
              prefix={<SearchOutlined />}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ width: 250, marginRight: 16 }}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAddEdit()}>
              Add New Policy
            </Button>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={filteredPolicies}
          rowKey="_id"
          loading={loading}
          onChange={handleTableChange}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '2'],
          }}
        />

        <Modal
          title={editingPolicy ? 'Edit Policy' : 'Add New Policy'}
          visible={isModalVisible}
          onOk={handleModalOk}
          onCancel={handleModalCancel}
          width={700}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="title"
              label="Title"
              rules={[
                { required: true, message: 'Please enter the policy title' },
                { max: 120, message: 'Title cannot exceed 120 characters' }, // <--- GIỚI HẠN ở đây!
              ]}
            >
              <Input maxLength={50} showCount />
            </Form.Item>

            <Form.Item name="category" label="Category" rules={[{ required: true, message: 'Please select a category' }]}>
              <Select defaultValue={editingPolicy ? editingPolicy.category : ''}>
                <Select.Option value="privacy">Privacy</Select.Option>
                <Select.Option value="terms">Terms</Select.Option>
                <Select.Option value="security">Security</Select.Option>
                {/* Add other categories here */}
              </Select>
            </Form.Item>

            <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select the status' }]}>
              <Select defaultValue={editingPolicy ? editingPolicy.status : 'draft'}>
                <Select.Option value="draft">Draft</Select.Option>
                <Select.Option value="active">Active</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Content"
              required
              validateStatus={contentError ? 'error' : ''}
              help={
                <div>
                  <span style={{ color: contentCharCount > MAX_CONTENT_LENGTH ? 'red' : undefined }}>
                    {contentCharCount.toLocaleString()}/{MAX_CONTENT_LENGTH.toLocaleString()} characters
                  </span>
                  {contentError && <div style={{ color: 'red' }}>{contentError}</div>}
                </div>
              }
            >
              {showQuill ? (
                <ReactQuill theme="snow" value={contentHtml} onChange={handleQuillChange} />
              ) : (
                <div
                  style={{
                    height: '200px',
                    border: '1px solid #d9d9d9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  Loading editor...
                </div>
              )}
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default TermsAndPolicies;
