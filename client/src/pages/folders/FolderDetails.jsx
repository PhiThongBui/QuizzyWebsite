/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Typography,
  Card,
  Button,
  Space,
  Input,
  Modal,
  Row,
  Col,
  Tag,
  Popconfirm,
  message,
  Form,
  App as AntdApp,
} from 'antd';
import { ArrowLeft, Edit, BookOpen, Trash2, Save, X as Remove } from 'lucide-react';
import '../../styles/pages/folders/FolderDetails.css';
import { useSelector, useDispatch } from 'react-redux';
import { fetchFolderDetails, removeStudySetFromFolder, deleteFolder } from '../../redux/slices/folderSlice';
// import { message as AntdMessage } from 'antd';
import NotFound from '../public/NotFound';
import axiosInstance from '@/configs/config.axios';

const { Title, Text, Paragraph } = Typography;

const FolderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const { folderDetails, loading, error } = useSelector((state) => state.folder);
  // const { message } = AntdApp.useApp();

  // Định nghĩa hàm xóa folder bên trong component để dùng được dispatch, id, navigate
  const handleDeleteFolder = async () => {
    try {
      await dispatch(deleteFolder(id)).unwrap();
      AntdMessage.success('Folder deleted successfully');
      navigate('/folders/all');
    } catch (error) {
      AntdMessage.error(error?.message || 'Failed to delete folder');
    }
  };

  useEffect(() => {
    dispatch(fetchFolderDetails(id));
  }, [id, dispatch]);

  useEffect(() => {}, [folderDetails, loading, error]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error?.response?.status === 403) {
    return <NotFound />; // Render NotFound component when access is denied
  }

  if (!folderDetails && !loading) {
    return <NotFound />; // Render NotFound component when folder details are not found and not loading
  }

  if (error) {
    message.error('An unexpected error occurred.');
    return <NotFound />; // Render NotFound for unexpected errors
  }

  const { name, description, studySets } = folderDetails;

  const handleEdit = () => {
    form.setFieldsValue({
      name: folderDetails?.name,
      description: folderDetails?.description,
    });
    setEditModalVisible(true);
  };

  const handleSaveEdit = async (values) => {
    try {
      await axiosInstance.put(`folder/update/${id}`, values);
      message.success('Folder updated successfully');
      setEditModalVisible(false);
      dispatch(fetchFolderDetails(id));
    } catch (error) {
      message.error('Failed to update folder');
    }
  };

  const handleRemoveStudySet = async (studySetId) => {
    try {
      await dispatch(removeStudySetFromFolder({ folderId: id, studySetId })).unwrap();
      message.success('Study set removed from folder');
    } catch (error) {
      message.error('Failed to remove study set from folder');
    }
  };

  return (
    <div className="folder-details-container">
      <div className="page-header">
        <Space align="center">
          <Button icon={<ArrowLeft size={16} />} onClick={() => navigate('/folders/all')}>
            Back
          </Button>
          <Title level={2}>{name}</Title>
        </Space>
        <Space>
          <Button type="primary" icon={<Edit size={16} />} onClick={handleEdit}>
            Edit Folder
          </Button>
          <Popconfirm
            title="Delete folder"
            description="Are you sure you want to delete this folder?"
            onConfirm={handleDeleteFolder}
            okText="Yes"
            cancelText="No"
          >
            <Button danger type="default">
              Delete Folder
            </Button>
          </Popconfirm>
        </Space>
      </div>

      <Paragraph className="folder-description">{description}</Paragraph>

      <Title level={3} className="sets-header">
        Study Sets ({studySets?.length || 0})
      </Title>

      <Row gutter={[16, 16]} className="study-sets-grid">
        {studySets?.map((set) => (
          <Col xs={24} sm={12} lg={8} key={set.id}>
            <Card
              className="study-set-card"
              actions={[
                <Popconfirm
                  title="Remove from folder"
                  description="Are you sure you want to remove this study set from the folder?"
                  onConfirm={() => handleRemoveStudySet(set.id)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button type="text" icon={<Remove size={16} />} danger>
                    Remove
                  </Button>
                </Popconfirm>,
              ]}
            >
              <Link to={`/sets/${set.id}`}>
                <Title level={4} ellipsis={{ rows: 2 }}>
                  {set.title}
                </Title>
                <Paragraph ellipsis={{ rows: 2 }}>{set.description}</Paragraph>
              </Link>
            </Card>
          </Col>
        ))}
      </Row>

      <Modal title="Edit Folder" open={editModalVisible} onCancel={() => setEditModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSaveEdit}>
          <Form.Item
            name="name"
            label="Folder Name"
            rules={[
              { required: true, message: 'Please enter a folder name' },
              { max: 100, message: 'Folder name cannot exceed 100 characters' },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ max: 500, message: 'Description cannot exceed 500 characters' }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>

          <Form.Item className="form-actions">
            <Space>
              <Button onClick={() => setEditModalVisible(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" icon={<Save size={16} />}>
                Save Changes
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FolderDetails;
