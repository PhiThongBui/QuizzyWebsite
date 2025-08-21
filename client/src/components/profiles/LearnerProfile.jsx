/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Tabs,
  Row,
  Col,
  Card,
  Avatar,
  Button,
  Statistic,
  Space,
  Empty,
  Divider,
  Form,
  Input,
  Upload,
  Modal,
  Spin,
  Pagination,
  Tooltip,
} from 'antd';
import { User, BookOpen, Star, Folder, Edit, Camera, LogOut, Key, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserCreatedStudySets, fetchStarredStudySets, unstarStudySet } from '@/redux/slices/studySetSlice';
import { getUserFolders } from '@/redux/slices/folderSlice';
import { useUserStatistics } from '@/hooks/useUserStatistics';
import moment from 'moment';
import '@/styles/components/Profiles.css';
import BaseResponse from '@/libs/services/baseResponse';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const LearnerProfile = () => {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    created: studySetsRaw,
    loadingCreated,
    errorCreated,
    starred: starredSetsRaw,
    totalCreated,
    totalStarred,
    loadingStarred,
    errorStarred,
  } = useSelector((state) => state.studySet);
  const {
    folders,
    loading: loadingFolders,
    error: errorFolders,
    total: totalFolders,
  } = useSelector((state) => state.folder);

  const studySets = Array.isArray(studySetsRaw) ? studySetsRaw : [];
  const starredSets = Array.isArray(starredSetsRaw) ? starredSetsRaw : [];
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm] = Form.useForm();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('studySets');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [pagination, setPagination] = useState({
    studySets: { current: 1, pageSize: 9, total: totalCreated },
    starredSets: { current: 1, pageSize: 9, total: totalStarred },
    folders: { current: 1, pageSize: 9, total: totalFolders },
  });

  const getData = (type) => {
    const { current, pageSize } = pagination[type];

    switch (type) {
      case 'studySets':
        dispatch(fetchUserCreatedStudySets({ search: '', page: current, limit: pageSize }));
        break;
      case 'starredSets':
        dispatch(fetchStarredStudySets({ search: '', page: current, limit: pageSize }));
        break;
      case 'folders':
        dispatch(getUserFolders({ search: '', page: current, limit: pageSize }));
        break;
    }
  };

  useEffect(() => {
    if (user) {
      const type = activeTab === 'studySets' ? 'studySets' : activeTab === 'starred' ? 'starredSets' : 'folders';
      getData(type);
    }
  }, [user, activeTab, pagination.studySets.current, pagination.starredSets.current, pagination.folders.current]);

  const { data: statistics, loading: loadingStats, error: statsError } = useUserStatistics();

  const stats = {
    studySets: statistics?.studySets || 0,
    folders: statistics?.folders || 0,
    daysStudied: statistics?.daysStudied || 0,
    cardsStudied: statistics?.cardsStudied || 0,
  };

  useEffect(() => {
    if (user && isEditing) {
      form.setFieldsValue({
        username: user.username,
        email: user.email,
        bio: user.bio || '',
        dob: user.dob ? moment(user.dob).format('YYYY-MM-DD') : undefined,
      });
    }
  }, [user, isEditing, form]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEdit = () => {
    setIsEditing(true);
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const handleSaveProfile = async (values) => {
    try {
      setLoading(true);

      const formData = new FormData();
      if (values.username) {
        formData.append('username', values.username);
      } else {
        BaseResponse.warning('Username is required!');
        return;
      }

      formData.append('bio', values.bio);

      if (values.dob) {
        const dobString = moment(values.dob).isValid() ? moment(values.dob).format('YYYY-MM-DD') : values.dob;
        formData.append('dob', dobString);
      } else {
        BaseResponse.warning('Date of birth is required!');
        return;
      }

      if (avatarFile) {
        formData.append('avatar', avatarFile, avatarFile.name);
      }

      await updateProfile(formData);
      BaseResponse.success('Profile updated successfully!');
      setIsEditing(false);
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      BaseResponse.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setAvatarFile(null);
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(null);
    }
    form.resetFields();
  };

  const showChangePasswordModal = () => {
    passwordForm.resetFields();
    setIsChangingPassword(true);
  };

  const handleChangePassword = async (values) => {
    try {
      setLoading(true);
      await changePassword(values.currentPassword, values.newPassword);
      BaseResponse.success('Password changed successfully!');
      setIsChangingPassword(false);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to change password';
      BaseResponse.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (info) => {
    const file = info.file;
    if (!file) return;

    if (file.status === 'removed') {
      setAvatarFile(null);
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
        setAvatarPreview(null);
      }
      return;
    }

    const isImage = file.type?.startsWith('image/');
    const isLt5M = file.size / 1024 / 1024 < 5;

    if (!isImage || !isLt5M) {
      BaseResponse.error('You can only upload image files smaller than 5MB!');
      return;
    }

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target.result);
      };
      reader.readAsDataURL(file);

      setAvatarFile(file);
    }
  };

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const refreshStudySetData = () => {
    dispatch(fetchStarredStudySets({ search: '', page: 1, limit: 9 }));
    dispatch(fetchUserCreatedStudySets({ search: '', page: 1, limit: 9 }));
  };

  return (
    <div className="profile-container learner-profile">
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card className="profile-card learner-card">
            {isEditing ? (
              <Form form={form} layout="vertical" onFinish={handleSaveProfile} className="profile-edit-form">
                <div className="avatar-upload">
                  <Avatar
                    size={100}
                    src={avatarPreview || user?.avatar?.url || user?.avatar}
                    icon={!avatarPreview && !user?.avatar?.url && !user?.avatar ? <User /> : null}
                    className="profile-avatar learner-avatar"
                  />
                  <Upload
                    name="avatar"
                    showUploadList={false}
                    beforeUpload={() => false}
                    onChange={handleAvatarChange}
                    accept="image/*"
                  >
                    <Button icon={<Camera size={16} />} shape="circle" className="avatar-edit-button" />
                  </Upload>
                </div>

                <Form.Item name="username" label="Username">
                  <Input />
                </Form.Item>

                <Form.Item name="email" label="Email" tooltip="You cannot change your email address.">
                  <Input disabled />
                </Form.Item>

                <Form.Item name="bio" label="Bio">
                  <Input.TextArea rows={4} maxLength={300} placeholder="Tell us about yourself" />
                </Form.Item>

                <Form.Item name="dob" label="Date of Birth">
                  <Input
                    prefix={<Calendar size={16} className="site-form-item-icon" />}
                    type="date"
                    size="large"
                    max={new Date().toISOString().split('T')[0]}
                  />
                </Form.Item>

                <Form.Item>
                  <Space>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      Save
                    </Button>
                    <Button onClick={handleCancelEdit}>Cancel</Button>
                  </Space>
                </Form.Item>
              </Form>
            ) : (
              <div className="profile-info">
                <div className="avatar-section">
                  <Avatar
                    size={100}
                    src={user?.avatar?.url || user?.avatar}
                    icon={<User />}
                    className="profile-avatar learner-avatar"
                  />
                  <div className="user-badge">
                    <BookOpen size={16} />
                    <span>Learner</span>
                  </div>
                </div>

                <div className="user-details">
                  <Tooltip title={user?.username}>
                    <Title level={3} className="username ellipsis-text">
                      {user?.username}
                    </Title>
                  </Tooltip>
                  <Text type="secondary" className="email">
                    {user?.email}
                  </Text>
                  <Paragraph className="bio">{user?.bio || 'No bio yet'}</Paragraph>
                  {user?.dob && (
                    <Text type="secondary" className="dob">
                      Born on {moment(user.dob).format('MMMM Do, YYYY')}
                    </Text>
                  )}
                </div>

                <div className="profile-stats">
                  {loadingStats ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                      <Spin />
                      <p>Loading statistics...</p>
                    </div>
                  ) : statsError ? (
                    <div style={{ textAlign: 'center', padding: '20px 0', color: 'red' }}>
                      <p>Error loading statistics: {statsError}</p>
                      <Button onClick={() => window.location.reload()} type="primary" size="small">
                        Refresh Page
                      </Button>
                    </div>
                  ) : (
                    <Row gutter={[16, 16]}>
                      <Col span={12}>
                        <Statistic title="Study Sets" value={stats.studySets} />
                      </Col>
                      <Col span={12}>
                        <Statistic title="Folders" value={stats.folders} />
                      </Col>
                      <Col span={12}>
                        <Statistic title="Days Studied" value={stats.daysStudied} />
                      </Col>
                      <Col span={12}>
                        <Statistic title="Cards Studied" value={stats.cardsStudied} />
                      </Col>
                    </Row>
                  )}
                </div>

                <Divider />

                <div className="profile-actions">
                  <Button icon={<Edit size={16} />} onClick={handleEdit} block>
                    Edit Profile
                  </Button>
                  {user?.loginType !== 'google' ? (
                    <Button icon={<Key size={16} />} onClick={showChangePasswordModal} block>
                      Change Password
                    </Button>
                  ) : null}
                  <Button icon={<LogOut size={16} />} onClick={handleLogout} danger block>
                    Log Out
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Tabs
            defaultActiveKey="studySets"
            className="profile-tabs"
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setPagination((prev) => ({
                ...prev,
                [key === 'studySets' ? 'studySets' : key === 'starred' ? 'starredSets' : 'folders']: {
                  ...prev[key === 'studySets' ? 'studySets' : key === 'starred' ? 'starredSets' : 'folders'],
                  current: 1,
                },
              }));
            }}
          >
            <TabPane
              tab={
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <BookOpen size={16} />
                  Study Sets
                </span>
              }
              key="studySets"
            >
              {loadingCreated ? (
                <div style={{ textAlign: 'center', margin: '40px 0' }}>Loading...</div>
              ) : errorCreated ? (
                <Empty
                  description={errorCreated.message || 'Failed to load study sets'}
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ) : studySets.length > 0 ? (
                <Row gutter={[16, 16]} className="study-sets-grid">
                  {studySets.map((set) => (
                    <Col xs={24} sm={12} md={8} key={set.id}>
                      <Card className="study-set-card" onClick={() => navigate(`/sets/${set.id}`)} hoverable>
                        <Title level={5} ellipsis={{ rows: 1 }}>
                          {set.title}
                        </Title>
                        <Text type="secondary" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <BookOpen size={16} /> {set.flashcards?.length || 0} cards
                        </Text>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <Empty description="No study sets yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
              {!loadingCreated && studySets.length > 0 && (
                <Pagination
                  current={pagination.studySets.current}
                  pageSize={pagination.studySets.pageSize}
                  total={totalCreated || 0}
                  onChange={(page) => {
                    setPagination((prev) => ({
                      ...prev,
                      studySets: { ...prev.studySets, current: page },
                    }));
                  }}
                  style={{ marginTop: 16, textAlign: 'center' }}
                  showSizeChanger={false}
                  className="profile-pagination"
                />
              )}
            </TabPane>

            <TabPane
              tab={
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={16} />
                  Starred
                </span>
              }
              key="starred"
            >
              {loadingStarred ? (
                <div style={{ textAlign: 'center', margin: '40px 0' }}>Loading...</div>
              ) : errorStarred ? (
                <Empty
                  description={errorStarred.message || 'Failed to load starred sets'}
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ) : starredSets.length === 0 ? (
                <Empty description="No starred study sets yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <Row gutter={[16, 16]} className="study-sets-grid">
                  {starredSets.map((set) => (
                    <Col xs={24} sm={12} md={8} key={set._id || set.id}>
                      <Card className="study-set-card" onClick={() => navigate(`/sets/${set._id || set.id}`)} hoverable>
                        <Title level={5} ellipsis={{ rows: 1 }}>
                          {set.title}
                        </Title>
                        <Space direction="vertical" size={0}>
                          <Text type="secondary" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <BookOpen size={16} /> {set.terms?.length || set.flashcards?.length || 0} cards
                          </Text>
                        </Space>
                        <Button
                          type="text"
                          icon={<Star size={18} fill="#faad14" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            dispatch(unstarStudySet(set._id || set.id)).then(() => refreshStudySetData());
                          }}
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              )}
              {!loadingStarred && starredSets.length > 0 && (
                <Pagination
                  current={pagination.starredSets.current}
                  pageSize={pagination.starredSets.pageSize}
                  total={totalStarred || 0}
                  onChange={(page) => {
                    setPagination((prev) => ({
                      ...prev,
                      starredSets: { ...prev.starredSets, current: page },
                    }));
                  }}
                  style={{ marginTop: 16, textAlign: 'center' }}
                  showSizeChanger={false}
                  className="profile-pagination"
                />
              )}
            </TabPane>

            <TabPane
              tab={
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Folder size={16} />
                  Folders
                </span>
              }
              key="folders"
            >
              {loadingFolders ? (
                <div style={{ textAlign: 'center', margin: '40px 0' }}>Loading...</div>
              ) : errorFolders ? (
                <Empty description={errorFolders.message || 'Failed to load folders'} image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : folders.length > 0 ? (
                <Row gutter={[16, 16]} className="folders-grid">
                  {folders.map((folder) => (
                    <Col xs={24} sm={12} md={8} key={folder.id}>
                      <Card className="folder-card" onClick={() => navigate(`/folders/${folder.id}`)} hoverable>
                        <Title level={5} ellipsis={{ rows: 1 }}>
                          {folder.name}
                        </Title>
                        <Text type="secondary" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <BookOpen size={16} /> {folder.studySets?.length || 0} sets
                        </Text>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <Empty description="No folders yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
              {!loadingFolders && folders.length > 0 && (
                <Pagination
                  current={pagination.folders.current}
                  pageSize={pagination.folders.pageSize}
                  total={totalFolders || 0}
                  onChange={(page) => {
                    setPagination((prev) => ({
                      ...prev,
                      folders: { ...prev.folders, current: page },
                    }));
                  }}
                  style={{ marginTop: 16, textAlign: 'center' }}
                  showSizeChanger={false}
                  className="profile-pagination"
                />
              )}
            </TabPane>
          </Tabs>
        </Col>
      </Row>

      {/* Change Password Modal */}
      <Modal title="Change Password" open={isChangingPassword} onCancel={() => setIsChangingPassword(false)} footer={null}>
        <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            name="currentPassword"
            label="Current Password"
            rules={[{ required: true, message: 'Please enter your current password' }]}
          >
            <Input.Password placeholder="Enter your current password" />
          </Form.Item>

          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[
              { required: true, message: 'Please enter your new password' },
              { min: 8, message: 'Minimum 8 characters' },
              {
                max: 64,
                message: 'Maximum 64 characters',
              },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/,
                message: 'Requires: 1 uppercase, 1 lowercase, 1 number, 1 special character',
              },
            ]}
          >
            <Input.Password placeholder="Enter your new password" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm New Password"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Please confirm your new password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('confirm password do not match'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm your new password" />
          </Form.Item>

          <Form.Item>
            <div style={{ textAlign: 'right' }}>
              <Space>
                <Button onClick={() => setIsChangingPassword(false)}>Cancel</Button>
                <Button type="primary" htmlType="submit" loading={loading}>
                  Change Password
                </Button>
              </Space>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LearnerProfile;
