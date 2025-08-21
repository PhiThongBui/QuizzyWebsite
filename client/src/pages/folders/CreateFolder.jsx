/* eslint-disable */
import React from 'react';
import { Typography, Form, Input, Button, Card, message, Flex } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addFolder } from '@/redux/slices/folderSlice';
import { usePageAds } from '@/hooks/usePageAds';
import AdSlot from '@/components/AdSlot';
import '../../styles/pages/folders/CreateFolder.css';

const { Title, Text } = Typography;
const { TextArea } = Input;

const CreateFolder = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { createLoading } = useSelector((state) => state.folder);

  // Lấy quảng cáo cho trang tạo folder, key có thể là 'create-folder' hoặc 'folders-create'
  const { ads } = usePageAds('create-folder');

  const handleSubmit = async (values) => {
    try {
      await dispatch(addFolder(values)).unwrap();
      message.success('Folder created successfully!');
      navigate('/folders/all');
    } catch (error) {
      message.error(error?.message || 'Failed to create folder');
    }
  };

  return (
    <Flex align="flex-start" justify="center" gap={200}>
      {/* Ad bên trái */}
      {/* Ad ở giữa (center) */}

      <AdSlot ad={ads[2]?.[0]} />

      {/* Main content + ad center */}
      <div style={{ flex: 1, maxWidth: 600 }}>
        <div className="create-folder-container">
          <div className="page-header">
            <Button icon={<ArrowLeft size={16} />} onClick={() => navigate('/folders/all')} className="back-button">
              Back
            </Button>
            <Title level={2}>Create a new folder</Title>
          </div>

          {/* Ad ở giữa (center) */}
          <section style={{ margin: '24px 0', display: 'flex', justifyContent: 'center' }}>
            <AdSlot ad={ads[1]?.[0]} />
          </section>

          <Card className="folder-form-card">
            <Form form={form} layout="vertical" onFinish={handleSubmit} className="folder-form">
              <Form.Item
                name="name"
                label="Folder Name"
                rules={[
                  { required: true, message: 'Please enter a folder name' },
                  { max: 100, message: 'Folder name cannot exceed 100 characters' },
                ]}
              >
                <Input placeholder="Enter folder name" />
              </Form.Item>

              <Form.Item
                name="description"
                label="Description"
                rules={[{ max: 500, message: 'Description cannot exceed 500 characters' }]}
              >
                <TextArea placeholder="Add a description to help organize your folders" rows={4} />
              </Form.Item>

              <div className="form-actions">
                <Button onClick={() => navigate('/folders/all')}>Cancel</Button>
                <Button type="primary" htmlType="submit" loading={createLoading}>
                  Create Folder
                </Button>
              </div>
            </Form>
          </Card>
        </div>
      </div>

      {/* Ad bên phải */}

      <AdSlot ad={ads[4]?.[0]} />
    </Flex>
  );
};

export default CreateFolder;
