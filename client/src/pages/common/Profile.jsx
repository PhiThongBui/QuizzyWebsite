/* eslint-disable */
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AdminProfile from '@/components/profiles/AdminProfile';
import ContentCreatorProfile from '@/components/profiles/ContentCreatorProfile';
import SupportProfile from '@/components/profiles/SupportProfile';
import LearnerProfile from '@/components/profiles/LearnerProfile';
import '@/styles/pages/common/Profile.css';
import { Spin } from 'antd';
import { ROLE } from '@/constant/ROLES';

const Profile = () => {
  const { user } = useAuth();

  if (!user) {
    return <Spin />;
  }

  switch (user.role) {
    case ROLE.ADMIN:
      return <AdminProfile />;
    case ROLE.CONTENT:
      return <ContentCreatorProfile />;
    case ROLE.SUPPORT:
      return <SupportProfile />;
    case ROLE.LEARNER:
    default:
      return <LearnerProfile />;
  }
};

export default Profile;
