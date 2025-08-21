/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// import '@/styles/pages/creator/TermAndPolicies.css';
import {
  Card,
  Typography,
  Button,
  Divider,
  Space,
  Descriptions,
  Timeline,
  Spin,
  Form,
  Input,
  message,
  Tag,
  Select,
} from 'antd';
import { ArrowLeftOutlined, EditOutlined, SaveOutlined, ClockCircleOutlined } from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import StaticPageAPI from '@/apis/auth/staticPage.js'; // API bạn phải tự tạo

const { Title, Text } = Typography;

// ===== PHẦN MỚI THÊM: Hàm lấy plain text từ policy (Delta hoặc HTML) =====
function getPlainTextFromPolicy(policy) {
  // Nếu có Delta (Quill), ưu tiên lấy từ Delta
  if (policy && policy.contentDelta && Array.isArray(policy.contentDelta.ops)) {
    let text = '';
    policy.contentDelta.ops.forEach((op) => {
      if (typeof op.insert === 'string') text += op.insert;
    });
    // Loại bỏ ký tự xuống dòng cuối (nếu có)
    return text.endsWith('\n') ? text.slice(0, -1) : text;
  }
  // Nếu không có Delta, lấy từ HTML
  if (policy && policy.contentHtml) {
    const tmpDiv = document.createElement('div');
    tmpDiv.innerHTML = policy.contentHtml;
    let text = tmpDiv.innerText || '';
    return text.endsWith('\n') ? text.slice(0, -1) : text;
  }
  // Không có gì thì trả về chuỗi rỗng
  return '';
}

const TermsPoliciesDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [form] = Form.useForm();
  const [revisionHistory, setRevisionHistory] = useState([]);

  // Quill editor state
  const [contentHtml, setContentHtml] = useState('');
  const [contentDelta, setContentDelta] = useState(null);

  // PHẦN MỚI THÊM: State đếm ký tự và lỗi
  const [contentCharCount, setContentCharCount] = useState(0);
  const [contentError, setContentError] = useState('');
  const MAX_CONTENT_LENGTH = 15000;

  // Lấy dữ liệu policy từ API (khi id thay đổi)
  useEffect(() => {
    const fetchPolicyAndRevisions = async () => {
      setLoading(true);
      try {
        const resPolicy = await StaticPageAPI.getPageById(id);
        if (resPolicy.code === 200) {
          setPolicy(resPolicy.result);
          setContentHtml(resPolicy.result.contentHtml || '');
          setContentDelta(resPolicy.result.contentDelta || null);
          // ===== PHẦN MỚI THÊM: Đếm ký tự sau khi lấy policy =====
          const plainText = getPlainTextFromPolicy(resPolicy.result);
          setContentCharCount(plainText.length);
          setContentError('');
        } else {
          message.error('Failed to load policy data');
          return;
        }
        const resRevisions = await StaticPageAPI.getRevisionsByPolicyId(id);
        if (resRevisions.code === 200) {
          setRevisionHistory(resRevisions.result);
        } else {
          setRevisionHistory([]);
        }
      } catch (error) {
        message.error('Failed to load policy data');
      } finally {
        setLoading(false);
      }
    };

    fetchPolicyAndRevisions();
  }, [id]);

  // Đồng bộ giá trị form & đếm ký tự khi policy thay đổi
  useEffect(() => {
    if (policy) {
      form.setFieldsValue({
        title: policy.title,
        category: policy.category,
        status: policy.status,
      });
      // ===== PHẦN MỚI THÊM: Đếm lại ký tự mỗi khi policy đổi =====
      const plainText = getPlainTextFromPolicy(policy);
      setContentCharCount(plainText.length);
      setContentError('');
    }
  }, [policy, form]);

  // PHẦN MỚI THÊM: Hàm xử lý khi editor thay đổi
  const handleQuillChange = (html, delta, source, editor) => {
    setContentHtml(html);
    setContentDelta(editor.getContents());
    // Lấy plain text từ editor (không tính HTML)
    let plainText = editor.getText() || '';
    if (plainText.endsWith('\n')) {
      plainText = plainText.slice(0, -1); // Bỏ ký tự enter cuối nếu có
    }
    setContentCharCount(plainText.length);

    // Nếu quá giới hạn thì báo lỗi
    if (plainText.length > MAX_CONTENT_LENGTH) {
      setContentError(`You have exceeded the limit of ${MAX_CONTENT_LENGTH} characters.`);
    } else {
      setContentError('');
    }
  };

  // Khi bấm Edit: set form và đếm lại ký tự
  const handleEdit = () => {
    form.setFieldsValue({
      title: policy.title,
      category: policy.category,
      status: policy.status,
    });
    // ===== PHẦN MỚI THÊM: Đếm lại ký tự khi vào edit mode =====
    const plainText = getPlainTextFromPolicy(policy);
    setContentCharCount(plainText.length);
    setContentError('');
    setEditing(true);
  };

  // Khi bấm Save: kiểm tra ký tự, validate form, gọi API
  const handleSave = async () => {
    if (contentCharCount > MAX_CONTENT_LENGTH) {
      setContentError(`You have exceeded the limit of ${MAX_CONTENT_LENGTH} characters.`);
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

      const res = await StaticPageAPI.update(id, payload);
      if (res.code === 201) {
        const refreshed = await StaticPageAPI.getPageById(id);
        if (refreshed.code === 200) {
          setPolicy(refreshed.result);
        }
        message.success('Policy updated successfully');
        setEditing(false);

        const resRevisions = await StaticPageAPI.getRevisionsByPolicyId(id);
        setRevisionHistory(resRevisions.code === 200 ? resRevisions.result : []);
      } else {
        message.error('Update failed');
      }
    } catch (error) {
      message.error('Validation failed');
    }
  };

  // Khi bấm Cancel: huỷ edit, trả về nội dung cũ và đếm lại ký tự
  const handleCancel = () => {
    setEditing(false);
    setContentHtml(policy.contentHtml || '');
    setContentDelta(policy.contentDelta || null);
    // ===== PHẦN MỚI THÊM: Đếm lại ký tự khi huỷ sửa =====
    const plainText = getPlainTextFromPolicy(policy);
    setContentCharCount(plainText.length);
    setContentError('');
  };

  // Loading UI
  if (loading || !policy) {
    return (
      <div className="terms-policies-detail-loading">
        <Spin size="large" />
        <Text>Loading policy details...</Text>
      </div>
    );
  }

  return (
    <div className="terms-policies-detail-container">
      <Card className="terms-policies-detail-card">
        <div className="terms-policies-detail-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button icon={<ArrowLeftOutlined />} type="link" onClick={() => navigate(-1)}>
            Back to Policies
          </Button>
          <Space>
            {editing ? (
              <>
                <Button onClick={handleCancel}>Cancel</Button>
                <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>
                  Save Changes
                </Button>
              </>
            ) : (
              <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
                Edit Policy
              </Button>
            )}
          </Space>
        </div>

        {editing ? (
          <Form form={form} layout="vertical">
            <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Please enter the policy title' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="category" label="Category" rules={[{ required: true, message: 'Please select a category' }]}>
              <Select>
                <Select.Option value="privacy">Privacy</Select.Option>
                <Select.Option value="terms">Terms</Select.Option>
                <Select.Option value="security">Security</Select.Option>
                {/* Thêm các lựa chọn khác tại đây */}
              </Select>
            </Form.Item>
            <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select the status' }]}>
              <Select>
                <Select.Option value="draft">Draft</Select.Option>
                <Select.Option value="active">Active</Select.Option>
              </Select>
            </Form.Item>
            {/* ===== PHẦN MỚI THÊM: Hiển thị bộ đếm ký tự và lỗi ===== */}
            <Form.Item
              label="Content"
              required
              validateStatus={contentError ? 'error' : ''}
              help={
                <div>
                  <span style={{ color: contentCharCount > MAX_CONTENT_LENGTH ? 'red' : undefined }}>
                    {contentCharCount.toLocaleString()}/{MAX_CONTENT_LENGTH.toLocaleString()} ký tự
                  </span>
                  {contentError && <div style={{ color: 'red' }}>{contentError}</div>}
                </div>
              }
            >
              <ReactQuill theme="snow" value={contentHtml} onChange={handleQuillChange} />
            </Form.Item>
          </Form>
        ) : (
          <>
            <div className="terms-policies-detail-info">
              <Title level={2}>{policy.title}</Title>
              <Descriptions bordered column={2}>
                <Descriptions.Item label="Category">
                  <Tag color={'blue'}>{policy.category?.toUpperCase() || 'N/A'}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  <Tag color={policy.status === 'active' ? 'green' : 'orange'}>{policy.status?.toUpperCase()}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Last Updated">
                  {policy.updatedAt ? new Date(policy.updatedAt).toLocaleDateString() : 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="Created By">{policy.lastEditedBy?.username || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Created On">
                  {policy.createdAt ? new Date(policy.createdAt).toLocaleDateString() : 'N/A'}
                </Descriptions.Item>
              </Descriptions>
            </div>

            <Divider />

            <div className="terms-policies-detail-content">
              <Title level={3}>Content</Title>
              <div className="rich-text-content" dangerouslySetInnerHTML={{ __html: policy.contentHtml || '' }} />
            </div>

            <Divider />

            <div className="terms-policies-detail-history">
              <Title level={3}>Revision History</Title>
              <Timeline mode="left">
                {revisionHistory.map((revision, index) => (
                  <Timeline.Item
                    key={index}
                    dot={index === 0 ? <ClockCircleOutlined style={{ color: '#1890ff' }} /> : undefined}
                  >
                    <Text strong>Version {revision.version}</Text>
                    <br />
                    <Text type="secondary">{new Date(revision.date).toLocaleDateString()}</Text> by{' '}
                    <Text mark>{revision.author.username}</Text>
                  </Timeline.Item>
                ))}
              </Timeline>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default TermsPoliciesDetail;
