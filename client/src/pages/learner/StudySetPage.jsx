/* eslint-disable */
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Typography,
  Button,
  Card,
  Tabs,
  Table,
  Space,
  Tag,
  Avatar,
  Dropdown,
  Divider,
  message,
  Modal,
  Input,
  Empty,
  Form,
  Switch,
} from 'antd';
import {
  BookOpen,
  Brain,
  Award,
  Clock,
  Users,
  Star,
  StarOff,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  Share2,
  Folder,
  Download,
  PlusCircle,
  Search,
  Lock,
} from 'lucide-react';
import { StarOutlined, StarFilled } from '@ant-design/icons';

import { useAuth } from '@/contexts/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import useStudySetStar from '@/hooks/useStudySetStar';
import {
  fetchStudySetDetail,
  addToRecentStudySets,
  exportStudySet,
  duplicateStudySet,
  addStudySetToFolder,
  deleteStudySet,
} from '@/redux/slices/studySetSlice';
import { getTopFolders } from '@/redux/slices/folderSlice';
import '@/styles/pages/learner/StudySetPage.css';
import PasswordProtectionModal from '@/components/PasswordProtectionModal';
import { fetchFillAllStar, toggleStarTerm } from '@/redux/slices/topCreator';
import axiosInstance from '@/configs/config.axios';
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Password } = Input;

const StudySetPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const dispatch = useDispatch();

  // Get user ID from auth context
  const userId = user?.account?._id || user?._id || user?.id;

  // Star functionality using custom hook
  const { isStarred, loading: starLoading, toggleStar } = useStudySetStar(id, userId);

  const { data: studySet, loading: isLoading, error } = useSelector((state) => state.studySet);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [addToFolderModalVisible, setAddToFolderModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [duplicateModalVisible, setDuplicateModalVisible] = useState(false);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [isPasswordProtected, setIsPasswordProtected] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [duplicateForm] = Form.useForm();
  // Folder state
  const { folders } = useSelector((state) => state.folder || { folders: [] });
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [folderSearchTerm, setFolderSearchTerm] = useState('');
  const [filteredFolders, setFilteredFolders] = useState([]);
  const [searchTimeout, setSearchTimeout] = useState(null);

  const MAX_RETRIES = 3;
  const [retryCount, setRetryCount] = useState(0);

  const { staruser, loadingStarUser, loadingToggleStar, errorStarUser } = useSelector((state) => state.topcreator);

  //star

  useEffect(() => {
    dispatch(fetchFillAllStar());
  }, [dispatch]);

  // ✅ HELPER FUNCTIONS - CHỈ DỰA VÀO staruser ARRAY
  const isTermStarred = (termId) => {
    return staruser.some((star) => star?.termId === termId || star?.termId?._id === termId);
  };

  const handleToggleTermStar = async (termId) => {
    if (!termId) {
      message.error('Term ID not found');
      return;
    }

    try {
      const result = await dispatch(
        toggleStarTerm({
          termId,
          studySetId: id,
        }),
      ).unwrap();

      if (result.isStarred) {
        message.success('⭐ Term starred!');
      } else {
        message.info('Term unstarred');
      }
    } catch (error) {
      message.error('Failed to toggle star');
    }
  };
  const flashcardsWithStarStatus = useMemo(() => {
    if (!studySet?.flashcards) return [];

    return studySet.flashcards.map((card) => ({
      ...card,
      isStarred: isTermStarred(card.id), // ✅ SỬA: Dùng card.id
    }));
  }, [studySet?.flashcards, staruser]);

  // ✅ COMPUTED VALUES - KHÔNG SỬ DỤNG isStarred
  const flashcardsToDisplay = useMemo(() => {
    if (!studySet?.flashcards) return [];

    // Chỉ trả về flashcards gốc, không thêm isStarred
    return studySet.flashcards;
  }, [studySet?.flashcards]);

  const starredTermsToDisplay = useMemo(() => {
    if (!studySet?.flashcards) return [];
    // Filter dựa trên staruser array
    return studySet.flashcards.filter((card) => isTermStarred(card.id));
  }, [studySet?.flashcards, staruser]);

  // ✅ RENDER FUNCTION - CHO STARRED TERMS TAB
  const renderStarredTermsTab = () => {
    if (loadingStarUser) {
      return <div>Loading starred terms...</div>;
    }

    if (starredTermsToDisplay.length === 0) {
      return (
        <div className="starred-terms-empty">
          <Title level={4}>No starred terms yet</Title>
          <Paragraph>Star terms while studying to review them later</Paragraph>
        </div>
      );
    }

    // ✅ THÊM PHẦN NÀY - Render khi có starred terms
    return (
      <div>
        <div className="terms-header">
          <Title level={4}>{starredTermsToDisplay.length} Starred Terms</Title>
        </div>
        <Table
          dataSource={starredTermsToDisplay}
          columns={columns}
          pagination={false}
          rowKey={(record, index) => `starred-${record.id || record.term}-${index}`}
          className="terms-table"
        />
      </div>
    );
  };

  useEffect(() => {
    // Luôn fetch lại dữ liệu mỗi khi id thay đổi, không phụ thuộc vào studySet
    const fetchData = async () => {
      try {
        await dispatch(fetchStudySetDetail(id)).unwrap();
        await dispatch(addToRecentStudySets(id)).unwrap();
      } catch (err) {
        console.error('Error fetching study set or adding to recent:', err);
        message.error('Failed to load study set or add to recent. Please try again.');
      }
    };
    fetchData();
  }, [id, dispatch]);

  useEffect(() => {
    if (studySet?.isPublic && studySet?.password) {
      setIsPasswordProtected(true);
      setPasswordModalVisible(!hasAccess);
    }
  }, [studySet]);

  const handlePasswordSubmit = (password) => {
    // TODO: Call BE API to verify password
    if (password === studySet?.password) {
      setHasAccess(true);
      setPasswordModalVisible(false);
      message.success('Access granted');
    } else {
      message.error('Incorrect password');
    }
  };

  // DUPLICATE: Gọi API BE để tạo bản sao
  const handleDuplicate = () => {
    if (!studySet) return;
    setDuplicateModalVisible(true);
    duplicateForm.setFieldsValue({
      title: `${studySet.title} (Copy)`,
      description: studySet.description,
      isPublic: true,
      hasPassword: false,
    });
  };

  const handleDuplicateSubmit = async (values) => {
    if (!studySet) return;
    try {
      const result = await dispatch(
        duplicateStudySet({
          id,
          data: {
            title: values.title,
            description: values.description,
            isPublic: values.isPublic,
            password: values.hasPassword ? values.password : undefined,
          },
        }),
      ).unwrap();
      message.success('Study set duplicated successfully');
      setDuplicateModalVisible(false);
      navigate(`/sets/${result.id}`);
    } catch (err) {
      message.error('Failed to duplicate study set');
    }
  };

  // SHARE: Copy link
  const handleShareCopy = () => {
    navigator.clipboard.writeText(`${window.location.origin}/sets/${id}`);
    message.success('Link copied!');
  };

  // ADD TO FOLDER
  const handleAddToFolder = async () => {
    setAddToFolderModalVisible(true);
    try {
      await dispatch(getTopFolders()).unwrap();
    } catch (error) {
      message.error('Failed to load folders');
    }
  };
  const handleSearchFolders = (searchTerm) => {
    setFolderSearchTerm(searchTerm);

    if (searchTimeout) clearTimeout(searchTimeout);

    setSearchTimeout(
      setTimeout(async () => {
        if (searchTerm.trim() === '') {
          setFilteredFolders(folders);
          return;
        }
        try {
          const response = await axiosInstance.get('/folder/search', {
            params: { search: searchTerm },
          });
          setFilteredFolders(response.data.result);
        } catch (error) {
          message.error(error.response?.data?.message || 'Search failed');
        }
      }, 300),
    );
  };
  const handleSelectFolder = async (folderId) => {
    try {
      await dispatch(addStudySetToFolder({ folderId, setId: id })).unwrap();
      message.success('Added to folder');
      setAddToFolderModalVisible(false);
    } catch (err) {
      message.error('Failed to add to folder');
    }
  };

  useEffect(() => {
    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchTimeout]);

  const handleToggleStar = async () => {
    try {
      const result = await toggleStar();
      if (result?.success) {
        // Success message is already shown in the hook
        console.log('Star toggled successfully:', result);
      }
    } catch (error) {
      console.error('Error toggling star:', error);
      // Error message is already shown in the hook
    }
  };

  const handleExportClick = () => {
    setExportModalVisible(true);
  };

  const handleExportType = async (type) => {
    setExportModalVisible(false);
    await handleExport(type);
  };

  const handleExport = async (type = 'csv') => {
    if (!studySet) return;
    try {
      const result = await dispatch(exportStudySet({ id: studySet.id, type })).unwrap();
      const url = window.URL.createObjectURL(new Blob([result.blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `${studySet.title || 'studyset'}.${type === 'doc' ? 'docx' : type === 'excel' ? 'xlsx' : type === 'pdf' ? 'pdf' : 'csv'}`,
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      message.success('Exported successfully');
    } catch (err) {
      message.error('Export failed');
    }
  };
  // Enhanced fallback UI
  if (isLoading) {
    return <div className="loading-container">Loading study set details...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <p>Error: {error.message || 'An unexpected error occurred.'}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  if (!studySet) {
    return <div className="error-container">Study set not found. Please try again later.</div>;
  }

  // Lấy đúng dữ liệu studySet từ API trả về dạng {studySet, flashcards}
  const studySetData = studySet && studySet.studySet ? studySet.studySet : studySet;
  const flashcardsData = studySet && studySet.flashcards ? studySet.flashcards : studySet?.flashcards;

  const isOwner = userId === studySet.createdBy;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleStartStudy = (mode) => {
    navigate(`/sets/${id}/${mode}`);
  };

  const handleEdit = () => {
    navigate(`/sets/${id}/edit`);
  };

  const handleDelete = async () => {
    if (!isOwner) {
      message.error('You do not have permission to delete this study set.');
      return;
    }

    try {
      await dispatch(deleteStudySet(id)).unwrap();
      message.success('Study set deleted successfully.');
      navigate('/dashboard');
    } catch (error) {
      message.error('Failed to delete study set. Please try again later.');
    }
  };
  const handleShare = () => {
    setShareModalVisible(true);
  };

  const confirmDelete = () => {
    // In a real app, this would call an API
    message.success('Study set deleted successfully');
    navigate('/dashboard');
  };

  const studyModes = [
    {
      key: 'flashcard',
      icon: <BookOpen size={20} />,
      title: 'Flashcards',
      description: 'Review cards with the classic flashcard experience',
    },
    {
      key: 'learn',
      icon: <Brain size={20} />,
      title: 'Learn',
      description: 'Master material using an adaptive learning algorithm',
    },
    {
      key: 'test',
      icon: <Award size={20} />,
      title: 'Test',
      description: 'Assess your knowledge with a practice test',
    },
    {
      key: 'match',
      icon: <Users size={20} />,
      title: 'Match',
      description: 'Race against the clock matching terms and definitions',
    },
  ];

  const columns = [
    {
      title: 'Term',
      dataIndex: 'term',
      key: 'term',
      width: '40%',
    },
    {
      title: 'Definition',
      dataIndex: 'definition',
      key: 'definition',
      width: '50%',
    },
    {
      title: 'Star',
      key: 'star',
      width: 50,
      render: (_, record) => {
        // ✅ GỌI FUNCTION ĐỂ CHECK TRẠNG THÁI
        const starred = isTermStarred(record.id);

        return (
          <Button
            type="text"
            loading={loadingToggleStar}
            icon={
              starred ? (
                <StarFilled
                  style={{
                    color: '#fadb14',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                  }}
                />
              ) : (
                <StarOutlined
                  style={{
                    color: '#d9d9d9',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                  }}
                />
              )
            }
            onClick={() => handleToggleTermStar(record.id)}
            className="star-button"
          />
        );
      },
    },
  ];

  const menuItems = [
    {
      key: 'edit',
      label: 'Edit',
      icon: <Edit size={16} />,
      onClick: handleEdit,
      disabled: !isOwner,
    },
    {
      key: 'duplicate',
      label: 'Create a copy',
      icon: <Copy size={16} />,
      onClick: handleDuplicate,
    },
    {
      key: 'addToFolder',
      label: 'Add to folder',
      icon: <Folder size={16} />,
      onClick: handleAddToFolder,
    },
    {
      key: 'share',
      label: 'Share',
      icon: <Share2 size={16} />,
      onClick: handleShare,
    },
    {
      key: 'export',
      label: 'Export',
      icon: <Download size={16} />,
      onClick: handleExportClick,
    },
    {
      key: 'divider',
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <Trash2 size={16} />,
      danger: true,
      onClick: handleDelete,
      disabled: !isOwner,
    },
  ];

  return (
    <div className="study-set-page">
      {isPasswordProtected && !hasAccess && (
        <PasswordProtectionModal
          visible={passwordModalVisible}
          onCancel={() => navigate(-1)}
          onSubmit={handlePasswordSubmit}
          title={studySet?.title || ''}
        />
      )}

      {(!isPasswordProtected || hasAccess) && (
        <>
          <div className="set-header">
            <div className="set-header-content">
              <div className="set-title-section">
                <Title level={2}>{studySetData.title}</Title>

                <div className="set-meta">
                  <div className="creator-info">
                    <Text>
                      Created by <Text strong>{studySetData.userName}</Text>
                    </Text>
                  </div>

                  <div className="timestamp">
                    <Clock size={16} />
                    <Text>Last updated {formatDate(studySetData.updatedAt)}</Text>
                  </div>
                </div>

                <Paragraph className="set-description">{studySetData.description}</Paragraph>

                <div className="set-tags">
                  {(Array.isArray(studySetData.tags) ? studySetData.tags : []).map((tag) => (
                    <Tag key={tag} className="set-tag">
                      {tag}
                    </Tag>
                  ))}
                </div>
              </div>

              <div className="set-actions">
                <Button
                  icon={<Star />}
                  loading={starLoading}
                  type={isStarred ? 'primary' : 'default'}
                  onClick={handleToggleStar}
                >
                  {isStarred ? 'Starred' : 'Star'}
                </Button>

                <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
                  <Button icon={<MoreHorizontal size={16} />} className="more-actions-button">
                    More
                  </Button>
                </Dropdown>
              </div>
            </div>
          </div>

          <div className="study-modes-section">
            <Title level={4}>Study Modes</Title>
            <div className="study-modes-grid">
              {studyModes.map((mode) => (
                <Card key={mode.key} className="study-mode-card" onClick={() => handleStartStudy(mode.key)}>
                  <div className="mode-icon">{mode.icon}</div>
                  <Title level={5}>{mode.title}</Title>
                  <Text type="secondary">{mode.description}</Text>
                </Card>
              ))}
            </div>
          </div>

          <div className="flashcards-section">
            <Tabs defaultActiveKey="all">
              <TabPane tab="All Terms" key="all">
                {/* ✅ LIÊN QUAN ĐẾN TOGGLE STAR - Table với star column */}
                <Table
                  dataSource={flashcardsWithStarStatus.filter((card) => card && (card._id || card.term))}
                  columns={columns}
                  pagination={false}
                  rowKey={(record, index) => {
                    // Create a unique key using multiple fallbacks
                    return record.id
                      ? `${record.id}-${index}`
                      : record._id
                        ? `${record._id}-${index}`
                        : `${record.term}-${index}-${Date.now()}`;
                  }}
                  className="terms-table"
                  loading={loadingStarUser} // ✅ LIÊN QUAN ĐẾN TOGGLE STAR
                />
              </TabPane>

              <TabPane tab="Starred Terms" key="starred">
                {renderStarredTermsTab()}
              </TabPane>
            </Tabs>
          </div>

          <Modal
            title="Delete Study Set"
            open={deleteModalVisible}
            onCancel={() => setDeleteModalVisible(false)}
            onOk={confirmDelete}
            okText="Delete"
            okButtonProps={{ danger: true }}
          >
            <Paragraph>Are you sure you want to delete this study set? This action cannot be undone.</Paragraph>
          </Modal>

          <Modal title="Share Study Set" open={shareModalVisible} onCancel={() => setShareModalVisible(false)} footer={null}>
            <div className="share-options">
              <Title level={5}>Share Link</Title>
              <Input.Group compact>
                <Input style={{ width: 'calc(100% - 70px)' }} value={`${window.location.origin}/sets/${id}`} readOnly />
                <Button type="primary" onClick={handleShareCopy}>
                  Copy
                </Button>
              </Input.Group>

              <Divider />
            </div>
          </Modal>

          <Modal
            title="Create a Copy"
            open={duplicateModalVisible}
            onCancel={() => setDuplicateModalVisible(false)}
            footer={null}
          >
            <Form form={duplicateForm} layout="vertical" onFinish={handleDuplicateSubmit}>
              <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Please enter a title' }]}>
                <Input />
              </Form.Item>

              <Form.Item name="description" label="Description">
                <Input.TextArea rows={4} />
              </Form.Item>

              <Form.Item name="isPublic" valuePropName="checked" label="Visibility">
                <Switch checkedChildren="Public" unCheckedChildren="Private" />
              </Form.Item>

              <Form.Item noStyle shouldUpdate={(prev, curr) => prev.isPublic !== curr.isPublic}>
                {({ getFieldValue }) =>
                  getFieldValue('isPublic') && (
                    <Form.Item name="hasPassword" valuePropName="checked" label="Password Protection">
                      <Switch checkedChildren={<Lock size={12} />} />
                    </Form.Item>
                  )
                }
              </Form.Item>

              <Form.Item
                noStyle
                shouldUpdate={(prev, curr) => prev.isPublic !== curr.isPublic || prev.hasPassword !== curr.hasPassword}
              >
                {({ getFieldValue }) =>
                  getFieldValue('isPublic') &&
                  getFieldValue('hasPassword') && (
                    <Form.Item
                      name="password"
                      label="Password"
                      rules={[
                        { required: true, message: 'Please enter a password' },
                        { min: 6, message: 'Password must be at least 6 characters' },
                      ]}
                    >
                      <Password placeholder="Enter password" />
                    </Form.Item>
                  )
                }
              </Form.Item>

              <Form.Item className="form-actions">
                <Space>
                  <Button onClick={() => setDuplicateModalVisible(false)}>Cancel</Button>
                  <Button type="primary" htmlType="submit">
                    Create Copy
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Modal>

          <Modal
            title="Add to Folder"
            open={addToFolderModalVisible}
            onCancel={() => setAddToFolderModalVisible(false)}
            footer={[]}
          >
            <div className="folder-list">
              <Input
                placeholder="Search folders"
                prefix={<Search size={16} />}
                className="folder-search"
                allowClear
                onChange={(e) => {
                  const value = e.target.value;
                  setFolderSearchTerm(value);
                  handleSearchFolders(value);
                }}
              />

              <div className="folders">
                {(folderSearchTerm ? filteredFolders : folders).length > 0 ? (
                  (folderSearchTerm ? filteredFolders : folders).map((folder) => (
                    <Card key={folder._id} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text strong>{folder.name}</Text>
                        <Button type="primary" size="small" onClick={() => handleSelectFolder(folder._id)}>
                          Add
                        </Button>
                      </div>
                    </Card>
                  ))
                ) : (
                  <Empty
                    description={folderSearchTerm ? `No folders matching "${folderSearchTerm}"` : 'No folders available'}
                  />
                )}
              </div>
            </div>
          </Modal>

          {/* Export Modal */}
          <Modal
            title="Export Study Set"
            open={exportModalVisible}
            onCancel={() => setExportModalVisible(false)}
            footer={null}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button block onClick={() => handleExportType('csv')}>
                Export as CSV
              </Button>
              <Button block onClick={() => handleExportType('excel')}>
                Export as Excel
              </Button>
              <Button block onClick={() => handleExportType('doc')}>
                Export as Word (docx)
              </Button>
              <Button block onClick={() => handleExportType('pdf')}>
                Export as PDF
              </Button>
            </Space>
          </Modal>
        </>
      )}
    </div>
  );
};

export default StudySetPage;
