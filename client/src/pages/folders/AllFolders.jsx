/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { Typography, Row, Col, Card, Button, Empty, Input, Select, Pagination, Flex } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getUserFolders, deleteFolder } from '@/redux/slices/folderSlice';
import { Popconfirm, message as AntdMessage } from 'antd';
import { usePageAds } from '@/hooks/usePageAds';
import AdSlot from '@/components/AdSlot';
import '../../styles/pages/folders/AllFolders.css';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;
const { Option } = Select;

const AllFolders = () => {
  const dispatch = useDispatch();

  const handleDeleteFolder = async (folderId) => {
    try {
      await dispatch(deleteFolder(folderId)).unwrap();
      AntdMessage.success('Folder deleted successfully');
    } catch (error) {
      AntdMessage.error(error?.message || 'Failed to delete folder');
    }
  };
  const { folders, loading, error, total, page, limit } = useSelector((state) => state.folder);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('none');
  const [sortOrder, setSortOrder] = useState('desc');

  const { ads, loading: adsLoading } = usePageAds('all-folders');

  useEffect(() => {
    dispatch(getUserFolders({ search: searchTerm, sort: sortField, order: sortOrder, page, limit }));
  }, [dispatch, searchTerm, sortField, sortOrder, page, limit]);

  const handleSearch = (value) => {
    setSearchTerm(value);
    dispatch(getUserFolders({ search: value, sort: sortField, order: sortOrder, page: 1, limit }));
  };

  const handleSortChange = (value) => {
    const [field, order] = value.split('-');
    setSortField(field);
    setSortOrder(order);
    dispatch(getUserFolders({ search: searchTerm, sort: field, order, page: 1, limit }));
  };

  const handlePageChange = (newPage) => {
    dispatch(getUserFolders({ search: searchTerm, sort: sortField, order: sortOrder, page: newPage, limit }));
  };

  return (
    <Flex align="flex-start" justify="center" gap={100}>
      {/* Ad bên trái */}

      <AdSlot ad={ads[2]?.[0]} />

      {/* Main content + ad center */}
      <div style={{ flex: 1, maxWidth: 1100 }}>
        <div className="all-folders-container">
          <div className="page-header">
            <div className="header-content">
              <div>
                <Title level={2}>Your Folders</Title>
                <Text type="secondary">Organize your study sets into folders</Text>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Search placeholder="Search folders" onSearch={handleSearch} enterButton style={{ width: 200 }} />
                <Select defaultValue="none-desc" onChange={handleSortChange} style={{ width: 200 }}>
                  <Option value="none-desc">No Sorting</Option>
                  <Option value="createdAt-asc">Time (Oldest First)</Option>
                  <Option value="createdAt-desc">Time (Newest First)</Option>
                </Select>
                <Button type="primary" icon={<Plus size={16} />} onClick={() => navigate('/folders/create')}>
                  Create Folder
                </Button>
              </div>
            </div>
          </div>

          {/* Ad ở giữa (center) */}
          <section style={{ margin: '24px 0', display: 'flex', justifyContent: 'center' }}>
            <AdSlot ad={ads[1]?.[0]} />
          </section>

          {loading ? (
            <div style={{ textAlign: 'center', margin: '40px 0' }}>Loading...</div>
          ) : error ? (
            <Empty description={error?.message || 'Failed to load folders'} image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : folders.length > 0 ? (
            <>
              <Row gutter={[16, 16]} className="folders-grid">
                {folders.map((folder) => (
                  <Col xs={24} sm={12} lg={8} key={folder.id}>
                    <Card
                      className="folder-card"
                      hoverable
                      actions={[
                        <Popconfirm
                          title="Delete folder"
                          description="Are you sure you want to delete this folder?"
                          onConfirm={() => handleDeleteFolder(folder.id)}
                          okText="Yes"
                          cancelText="No"
                        >
                          <Button type="text" danger>
                            Delete
                          </Button>
                        </Popconfirm>,
                      ]}
                    >
                      <Link to={`/folders/${folder.id}`}>
                        <Title level={4} ellipsis={{ rows: 1 }}>
                          {folder.name}
                        </Title>
                        <Paragraph ellipsis={{ rows: 2 }}>{folder.description}</Paragraph>
                        <div className="folder-meta">
                          <Text style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <BookOpen size={16} /> {folder.studySets.length} sets
                          </Text>
                        </div>
                      </Link>
                    </Card>
                  </Col>
                ))}
              </Row>
              <Pagination
                current={page}
                pageSize={limit}
                total={total}
                onChange={handlePageChange}
                style={{ marginTop: '20px', textAlign: 'center' }}
              />
            </>
          ) : (
            <Empty
              description={
                <>
                  <Paragraph>You haven't created any folders yet</Paragraph>
                  <Button type="primary" onClick={() => navigate('/folders/create')}>
                    Create Your First Folder
                  </Button>
                </>
              }
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
        </div>
      </div>

      {/* Ad bên phải */}

      <AdSlot ad={ads[4]?.[0]} />
    </Flex>
  );
};

export default AllFolders;
