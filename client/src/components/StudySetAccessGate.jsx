import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccessInfo, verifyPassword, setStudySetAccess } from '@/redux/slices/studySetSlice';
import PasswordProtectionModal from '@/components/PasswordProtectionModal';
import { useAuth } from '@/contexts/AuthContext';
import { message } from 'antd';
import { encryptData, decryptData } from '@/libs/helpers/crypto';

const StudySetAccessGate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { loading } = useSelector((state) => state.studySet);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);

  const hasPasswordBeenEntered = () => {
    if (!user) return false;

    const encryptedData = localStorage.getItem('accessedPasswordSets');
    if (!encryptedData) return false;

    const accessedSets = decryptData(encryptedData);
    if (!accessedSets) return false;

    const storageKey = `${user._id}_${id}`;
    return accessedSets[storageKey] === true;
  };

  const markSetAsAccessed = () => {
    if (!user) return;

    const accessedSetsRaw = localStorage.getItem('accessedPasswordSets');
    const accessedSets = accessedSetsRaw ? decryptData(accessedSetsRaw) || {} : {};

    const storageKey = `${user._id}_${id}`;
    accessedSets[storageKey] = true;

    const encryptedData = encryptData(accessedSets);
    localStorage.setItem('accessedPasswordSets', encryptedData);
  };

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const result = await dispatch(fetchAccessInfo(id)).unwrap();

        // Nếu đã nhập mật khẩu trước đó thì cho phép truy cập
        if (result.needPassword && hasPasswordBeenEntered()) {
          dispatch(setStudySetAccess({ id, hasAccess: true }));
          navigate(`/sets/${id}/view`);
          return;
        }

        // If study set is private and user is not logged in
        if (result.isPrivate && !user) {
          message.error('Please log in to access this study set');
          navigate('/login', { state: { from: `/sets/${id}` } });
          return;
        }

        // If user is the owner, grant direct access
        if (result.isOwner) {
          dispatch(setStudySetAccess({ id, hasAccess: true }));
          navigate(`/sets/${id}/view`);
          return;
        }

        // If study set is private and user is not the owner
        if (result.isPrivate && !result.isOwner) {
          message.error('You do not have access to this study set');
          navigate('/');
          return;
        }

        // If no password required, grant access and redirect
        if (!result.needPassword) {
          dispatch(setStudySetAccess({ id, hasAccess: true }));
          navigate(`/sets/${id}/view`);
          return;
        }

        // Show password modal if password is required
        setPasswordModalVisible(true);
      } catch (err) {
        message.error('You need to log in to access this study set');
        navigate('/login');
      }
    };

    checkAccess();
  }, [id, dispatch, navigate, user]);

  const handlePasswordSubmit = async (password) => {
    try {
      const result = await dispatch(verifyPassword({ id, password })).unwrap();
      if (result.result.success) {
        // Lưu vào localStorage khi nhập mật khẩu thành công
        markSetAsAccessed();
        dispatch(setStudySetAccess({ id, hasAccess: true }));
        message.success('Access granted');
        navigate(`/sets/${id}/view`);
      } else {
        message.error('Incorrect password');
      }
    } catch (err) {
      message.error(err.message || 'Failed to verify password');
    }
  };

  return (
    <PasswordProtectionModal
      visible={passwordModalVisible}
      onCancel={() => navigate('/dashboard')}
      onSubmit={handlePasswordSubmit}
      title="Protected Study Set"
      loading={loading}
    />
  );
};

export default StudySetAccessGate;
