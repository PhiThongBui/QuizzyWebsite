/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Typography, Menu, Layout, message } from 'antd';
import { BookOpen, Brain, Award, Users, ArrowLeft } from 'lucide-react';
import FlashcardView from '@/components/study/FlashcardView';
import LearnView from '@/components/study/LearnView';
import TestView from '@/components/study/TestView';
import MatchView from '@/components/study/MatchView';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudySetDetail } from '@/redux/slices/studySetSlice';
import '@/styles/pages/learner/StudyPage.css';
import { resetTestState } from '@/redux/slices/testSlice';

const { Title, Text } = Typography;
const { Sider, Content } = Layout;

const StudyPage = () => {
  const { id, mode } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: studySet, loading: isLoading, error } = useSelector((state) => state.studySet);
  const [currentMode, setCurrentMode] = useState('flashcards');

  useEffect(() => {
    dispatch(fetchStudySetDetail(id));
    dispatch(resetTestState());
  }, [id, dispatch]);

  useEffect(() => {
    if (mode) {
      setCurrentMode(mode);
    }
  }, [mode]);

  const handleModeChange = (modeKey) => {
    setCurrentMode(modeKey);
    navigate(`/sets/${id}/${modeKey}`);
  };

  const handleBack = () => {
    navigate(`/sets/${id}`);
  };

  const handleComplete = (result) => {
    message.success('Study session completed!');
    if (result) {
      console.log('Study result:', result);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!studySet) {
    return <div className="error-container">Study set not found</div>;
  }

  const studyModes = [
    {
      key: 'flashcards',
      icon: <BookOpen size={18} />,
      label: 'Flashcards',
    },
    {
      key: 'learn',
      icon: <Brain size={18} />,
      label: 'Learn',
    },
    {
      key: 'test',
      icon: <Award size={18} />,
      label: 'Test',
    },
    {
      key: 'match',
      icon: <Users size={18} />,
      label: 'Match',
    },
  ];

  const renderStudyMode = () => {
    switch (currentMode) {
      case 'flashcards':
        return <FlashcardView flashcards={studySet.flashcards} onComplete={handleComplete} setId={id} studySetId={id} />;
      case 'learn':
        return <LearnView flashcards={studySet.flashcards} onComplete={handleComplete} />;
      case 'test':
        return (
          <TestView
            flashcards={studySet.flashcards}
            onComplete={handleComplete}
            maxQuestions={studySet.flashcards.length}
            studySetId={id}
          />
        );
      case 'match':
        return <MatchView flashcards={studySet.flashcards} onComplete={handleComplete} />;
      default:
        return <FlashcardView flashcards={studySet.flashcards} onComplete={handleComplete} setId={id} studySetId={id} />;
    }
  };

  return (
    <Layout className="study-page-layout">
      <Sider className="study-sidebar" width={250} theme="light">
        <div className="study-sidebar-header">
          <Button icon={<ArrowLeft size={16} />} onClick={handleBack} className="back-button">
            Back to Set
          </Button>
          <Title level={4} ellipsis={{ rows: 2 }} className="set-title">
            {studySet.title}
          </Title>
          <Text type="secondary" className="card-count">
            {studySet.flashcards.length} terms
          </Text>
        </div>

        <Menu
          mode="vertical"
          selectedKeys={[currentMode]}
          items={studyModes.map((mode) => ({
            key: mode.key,
            icon: mode.icon,
            label: mode.label,
            onClick: () => handleModeChange(mode.key),
          }))}
          className="study-modes-menu"
        />
      </Sider>

      <Content className="study-content">
        <div className="study-view-container">{renderStudyMode()}</div>
      </Content>
    </Layout>
  );
};

export default StudyPage;
