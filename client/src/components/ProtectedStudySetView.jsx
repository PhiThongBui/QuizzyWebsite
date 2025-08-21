/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '@/contexts/AuthContext';
import { fetchAccessInfo } from '@/redux/slices/studySetSlice';
import { message } from 'antd';

const ProtectedStudySetView = ({ children }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { accessStates, needPassword, isOwner } = useSelector((state) => state.studySet);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAccess = async () => {
      setChecking(true);
      try {
        const result = await dispatch(fetchAccessInfo(id)).unwrap();

        if (!user) {
          message.error('Please log in to access this study set');
          navigate('/login', { state: { from: `/sets/${id}` } });
          return;
        }

        // Nếu là owner thì luôn cho truy cập
        if (result.isOwner) {
          setChecking(false);
          return;
        }

        if (result.isPrivate && !result.isOwner) {
          message.error('You do not have access to this study set');
          navigate('/');
          return;
        }

        // Nếu cần password và chưa có access, chuyển về trang nhập password
        if (result.needPassword && !result.isOwner && !accessStates[id]) {
          navigate(`/sets/${id}`);
          return;
        }
        setChecking(false);
      } catch (err) {
        message.error('You need to log in to access this study set');
        navigate('/login');
      }
    };

    checkAccess();
    // eslint-disable-next-line
  }, [id, user, navigate, dispatch, accessStates]);

  // Nếu đang kiểm tra quyền truy cập, render loading
  if (checking) {
    return <div className="loading-container">Checking access...</div>;
  }
  // Nếu là owner hoặc đã có access hoặc không cần password thì render children
  if (isOwner || accessStates[id] || !needPassword) {
    return children;
  }
  // Nếu không có quyền, không render gì (đã redirect ở trên)
  return <div className="error-container">You do not have access or the data is not ready.</div>;
};

export default ProtectedStudySetView;
