/* eslint-disable */
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '@/redux/slices/userSlice';
import { ROUTER_FE } from '@/constant/ROUTER_FE';

const RequireAuth = ({ allowedRoles }) => {
  // Get user from Redux
  const user = useSelector(selectUser);
  const userRole = user?.role;

  if (!user || !userRole) {
    return <Navigate to={ROUTER_FE.HOME} replace />;
  }

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/not-found" replace />;
  }

  return <Outlet />;
};

export default RequireAuth;
