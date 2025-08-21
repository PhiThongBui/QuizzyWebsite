/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { Typography, Tabs, Input, Card, Space, Avatar } from 'antd';
import { SearchOutlined, MoreOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFlashCardSet, fetchFolderCard } from '@/redux/slices/topCreator';
import { apiIncrementStudySetView } from '@/apis/topcreator/topcreator';

const { Title, Text } = Typography;
const { Search } = Input;

const UserLibrary = () => {
  const [activeTab, setActiveTab] = useState('flashcards');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);
  console.log(filteredItems);

  const tabItems = [
    {
      key: 'flashcards',
      label: 'Flashcard sets',
    },
    {
      key: 'folders',
      label: 'Folders',
    },
  ];

  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => {
    dispatch(fetchFlashCardSet(id));
    dispatch(fetchFolderCard(id));
  }, [dispatch, id]);

  const { cardSet, folderCard, loading, error } = useSelector((state) => state.topcreator);

  console.log(cardSet);

  // Lấy data từ cardSet và folderCard
  const user = cardSet?.user || folderCard?.user || {};
  const studySets = cardSet?.studySets || [];
  const folders = folderCard?.folders || [];

  // Filter data based on active tab and search term
  useEffect(() => {
    let itemsToFilter = [];

    if (activeTab === 'flashcards') {
      itemsToFilter = studySets;
    } else if (activeTab === 'folders') {
      itemsToFilter = folders;
    }

    if (searchTerm.trim() === '') {
      setFilteredItems(itemsToFilter);
    } else {
      const filtered = itemsToFilter.filter(
        (item) =>
          item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.name?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredItems(filtered);
    }
  }, [activeTab, searchTerm, studySets, folders]);

  const handleTabChange = (key) => {
    setActiveTab(key);
    setSearchTerm(''); // Reset search when changing tabs
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
  };

  const hanldeIncreaseView = async (id) => {
    await apiIncrementStudySetView(id);
    navigate(`/sets/${id}/view`);
    // alert(id)
  };
  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ padding: '24px', textAlign: 'center', color: 'red' }}>Error: {JSON.stringify(error)}</div>;
  }

  const renderItems = () => {
    if (filteredItems.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '40px', color: '#8c8c8c' }}>
          <Text>{searchTerm ? `No ${activeTab} found for "${searchTerm}"` : `No ${activeTab} found`}</Text>
        </div>
      );
    }

    return (
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        {filteredItems.map((item) => (
          <Card
            key={item.id || item._id}
            hoverable
            style={{
              borderRadius: '8px',
              border: '1px solid #e8e8e8',
              cursor: 'pointer',
              backgroundColor: 'white',
            }}
            bodyStyle={{ padding: '16px 20px' }}
            onClick={() => {
              // Phân biệt logic navigation theo activeTab
              if (activeTab === 'flashcards') {
                hanldeIncreaseView(item?.id);
              } else if (activeTab === 'folders') {
                navigate(`/folders/${item?._id}`);
              }
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text style={{ fontSize: '14px', color: '#666', display: 'block' }}>
                  {activeTab === 'flashcards'
                    ? `${item.terms || 0} Terms`
                    : `${item.studySetCount || item.studySets?.length || 0} Study Sets`}
                </Text>
                <Title level={4} style={{ margin: '4px 0 0 0', color: '#333' }}>
                  {item.title || item.name}
                </Title>
                {activeTab === 'folders' && item.description && (
                  <Text style={{ fontSize: '12px', color: '#999', marginTop: '4px', display: 'block' }}>
                    {item.description}
                  </Text>
                )}
              </div>
            </div>
          </Card>
        ))}
      </Space>
    );
  };

  return (
    <div
      style={{
        backgroundColor: '#f5f5f5',
        minHeight: '100vh',
      }}
    >
      {/* Header Section */}
      <div
        style={{
          backgroundColor: 'white',
          padding: '20px 24px',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Avatar
            size={64}
            src={user.avatar?.url}
            style={{
              backgroundColor: '#c41e3a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              fontWeight: 'bold',
            }}
          >
            {!user.avatar?.url && (user.username ? user.username.charAt(0).toUpperCase() : 'U')}
          </Avatar>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <Title level={3} style={{ margin: 0, color: '#333', fontWeight: '600' }}>
                {user.username || 'Unknown User'}
              </Title>
            </div>
            <Text style={{ color: '#8c8c8c', fontSize: '14px' }}>{user.email || 'No email'}</Text>
          </div>
        </div>
        <MoreOutlined style={{ fontSize: '20px', cursor: 'pointer', color: '#8c8c8c' }} />
      </div>

      {/* Content Section */}
      <div style={{ padding: '24px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={tabItems}
          style={{ marginBottom: '32px' }}
          size="large"
        />

        <Search
          placeholder={`Search ${activeTab === 'flashcards' ? 'flashcards' : 'folders'}`}
          size="large"
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          onSearch={handleSearch}
          style={{
            marginBottom: '32px',
            maxWidth: '600px',
          }}
          prefix={<SearchOutlined />}
          allowClear
        />

        <div>
          <Title
            level={5}
            style={{
              color: '#666',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '16px',
              fontSize: '12px',
              fontWeight: '600',
            }}
          >
            {searchTerm
              ? `SEARCH RESULTS (${filteredItems.length})`
              : `${activeTab === 'flashcards' ? 'STUDY SETS' : 'FOLDERS'} (${filteredItems.length})`}
          </Title>

          {renderItems()}
        </div>
      </div>
    </div>
  );
};

export default UserLibrary;
