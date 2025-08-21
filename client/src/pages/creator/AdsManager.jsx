/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Upload, message, Space, Typography, Tag, Switch, Select } from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import AdsAPI from '@/apis/auth/Ads';

const { Title } = Typography;
const { confirm } = Modal;

const AdsManager = () => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingAd, setEditingAd] = useState(null);
  const [previewAd, setPreviewAd] = useState(null);
  const [file, setFile] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [saving, setSaving] = useState(false);
  const [positionOptions, setPositionOptions] = useState([]);

  const [pageData, setPageData] = useState([]);
  const [loadingPages, setLoadingPages] = useState(false);

  const fetchPageOptions = async () => {
    setLoadingPages(true);
    try {
      const data = await AdsAPI.getAdPages();
      setPageData(data);
    } catch (error) {
      console.error('Failed to fetch page options:', error);
      message.error('Failed to load page options');
    } finally {
      setLoadingPages(false);
    }
  };

  const getPageOptions = () => pageData.map((page) => ({ value: page.value, label: page.label }));

  const getPositionOptions = (pageValue) => {
    const page = pageData.find((p) => p.value === pageValue);
    return page ? page.positions : [];
  };

  const getPageLabel = (pageValue) => {
    const page = pageData.find((p) => p.value === pageValue);
    return page ? page.label : pageValue;
  };

  const getPositionLabel = (pageValue, positionValue) => {
    const page = pageData.find((p) => p.value === pageValue);
    if (!page) return positionValue;
    const position = page.positions.find((pos) => pos.value === positionValue);
    return position ? position.label : positionValue;
  };

  const fetchAds = async () => {
    setLoading(true);
    try {
      const data = await AdsAPI.getAll();
      setAds(data);
    } catch {
      message.error('Failed to fetch ads');
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 400);
    }
  };

  useEffect(() => {
    fetchAds();
    fetchPageOptions();
  }, []);

  const handleAddEdit = (ad = null) => {
    setEditingAd(ad);
    setIsModalVisible(true);
    form.resetFields();
    setFile(null);

    if (ad) {
      form.setFieldsValue({ ...ad });
      if (ad.type !== 'popup') {
        const options = getPositionOptions(ad.page);
        setPositionOptions(options);
      } else {
        setPositionOptions([]);
      }
    } else {
      setPositionOptions([]);
    }
  };

  const handleStatusChange = (record, checked) => {
    confirm({
      title: `Are you sure you want to ${checked ? 'activate' : 'deactivate'} this ad?`,
      icon: <ExclamationCircleOutlined />,
      onOk: async () => {
        try {
          await AdsAPI.updateStatus(record._id, checked);
          message.success(`Ad ${checked ? 'activated' : 'deactivated'}`);
          fetchAds();
        } catch {
          message.error('Failed to update status');
        }
      },
    });
  };

  const handleDelete = (ad) => {
    confirm({
      title: 'Are you sure you want to delete this ad?',
      icon: <ExclamationCircleOutlined />,
      async onOk() {
        try {
          await AdsAPI.delete(ad._id);
          message.success('Ad deleted');
          fetchAds();
        } catch {
          message.error('Delete failed');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();

      if (values.type === 'popup') {
        values.page = 'all';
        values.position = null;
      }

      const isPositionChanged = editingAd && values.position !== editingAd.position;

      const submit = async () => {
        setSaving(true);
        const formData = new FormData();
        Object.entries(values).forEach(([key, val]) => formData.append(key, val));
        if (file) formData.append('image', file);

        try {
          if (editingAd) {
            await AdsAPI.update(editingAd._id, formData);
            message.success('Ad updated');
          } else {
            await AdsAPI.create(formData);
            message.success('Ad created');
          }
          setIsModalVisible(false);
          fetchAds();
        } catch (err) {
          const msg = err?.response?.data?.message || err?.message || 'Unknown error';
          message.error(msg);
        } finally {
          setSaving(false);
        }
      };

      if (isPositionChanged) {
        confirm({
          title: 'Change Position Warning',
          icon: <ExclamationCircleOutlined />,
          content: 'You changed the ad position. This may affect its appearance. Do you want to proceed?',
          onOk: () => submit(),
        });
      } else {
        await submit();
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Unknown error';
      message.error(msg);
      setSaving(false);
    }
  };

  const filteredAds = ads.filter(
    (ad) =>
      ad.title.toLowerCase().includes(searchText.toLowerCase()) || ad.page?.toLowerCase().includes(searchText.toLowerCase()),
  );

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Page',
      dataIndex: 'page',
      key: 'page',
      render: (pageValue) => getPageLabel(pageValue),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (value, record) => <Switch checked={value} onChange={(checked) => handleStatusChange(record, checked)} />,
    },
    {
      title: 'Link',
      dataIndex: 'link',
      key: 'link',
      render: (link) => (
        <Button icon={<LinkOutlined />} size="small" onClick={() => window.open(link, '_blank')}>
          Visit
        </Button>
      ),
    },
    {
      title: 'Position',
      dataIndex: 'position',
      key: 'position',
      render: (pos, record) => (pos != null ? getPositionLabel(record.page, pos) : 'N/A'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleAddEdit(record)}>
            Edit
          </Button>
          <Button type="dashed" size="small" icon={<EyeOutlined />} onClick={() => setPreviewAd(record)}>
            Detail
          </Button>
          <Button size="small" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record)}>
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: '#fff', borderRadius: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={2} style={{ margin: 0 }}>
          Ad Management
        </Title>
        <Space>
          <Input
            placeholder="Search ads..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAddEdit()}>
            Add New Ad
          </Button>
        </Space>
      </div>

      <Table dataSource={filteredAds} columns={columns} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />

      <Modal
        title={editingAd ? 'Edit Ad' : 'Add Ad'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={handleModalOk}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Please enter Title' }]}>
            <Input />
          </Form.Item>

          <Form.Item name="type" label="Ad Type" rules={[{ required: true, message: 'Please select ad type' }]}>
            <Select
              onChange={(type) => {
                if (type === 'popup') {
                  setPositionOptions([]);
                  form.setFieldsValue({ page: undefined, position: undefined });
                } else {
                  const currentPage = form.getFieldValue('page');
                  const posOptions = getPositionOptions(currentPage);
                  setPositionOptions(posOptions);
                  form.setFieldsValue({ page: currentPage || undefined, position: undefined });
                }
              }}
            >
              <Select.Option value="image">Image</Select.Option>
              <Select.Option value="popup">Popup</Select.Option>
            </Select>
          </Form.Item>

          {form.getFieldValue('type') !== 'popup' && (
            <Form.Item name="page" label="Page" rules={[{ required: true, message: 'Please select a Page' }]}>
              <Select
                loading={loadingPages}
                placeholder="Select a page"
                onChange={(value) => {
                  const posOptions = getPositionOptions(value);
                  setPositionOptions(posOptions);
                  form.setFieldsValue({ position: undefined });
                }}
              >
                {getPageOptions().map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          {form.getFieldValue('type') !== 'popup' && (
            <Form.Item name="position" label="Position" rules={[{ required: true, message: 'Please select Position' }]}>
              <Select disabled={positionOptions.length === 0} placeholder="Select a position">
                {positionOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          <Form.Item name="link" label="Link">
            <Input />
          </Form.Item>

          <Form.Item name="isActive" label="Status" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item label="Image">
            <Upload
              beforeUpload={(file) => {
                setFile(file);
                return false;
              }}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>Select Image</Button>
            </Upload>
            <div style={{ marginTop: 8, color: '#888', fontSize: 13 }}>
              <span>
                <b>Note:</b> Landscape images should have a ratio of <b>500x100px</b>, and portrait images should have a
                ratio of <b>160x300px</b> for the best display quality.
              </span>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="Ad Detail" open={!!previewAd} footer={null} onCancel={() => setPreviewAd(null)}>
        {previewAd && (
          <div>
            <p>
              <strong>Title:</strong> {previewAd.title}
            </p>
            <p>
              <strong>Type:</strong> {previewAd.type}
            </p>
            <p>
              <strong>Page:</strong> {getPageLabel(previewAd.page)}
            </p>
            <p>
              <strong>Position:</strong> {previewAd.position ? getPositionLabel(previewAd.page, previewAd.position) : 'N/A'}
            </p>
            <p>
              <strong>Layout:</strong> {previewAd.position && previewAd.position % 2 === 1 ? 'Horizontal' : 'Vertical'}
            </p>
            <p>
              <strong>Status:</strong>{' '}
              <Tag color={previewAd.isActive ? 'green' : 'red'}>{previewAd.isActive ? 'Active' : 'Inactive'}</Tag>
            </p>
            <p>
              <strong>Link:</strong>{' '}
              <Button icon={<LinkOutlined />} size="small" onClick={() => window.open(previewAd.link, '_blank')}>
                Visit
              </Button>
            </p>
            {previewAd.imageUrl && (
              <img src={previewAd.imageUrl} alt={previewAd.title} style={{ width: '100%', marginTop: 8 }} />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdsManager;
