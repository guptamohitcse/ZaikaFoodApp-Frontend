import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const RoleRoute = ({ requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5E3CD]">
        <div className="w-12 h-12 border-4 border-[#F91914] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== requiredRole) {
    const dest =
      user.role === 'ADMIN'
        ? '/admin/dashboard'
        : user.role === 'COOK'
          ? '/cook/dashboard'
          : '/customerhome';
    return <Navigate to={dest} replace />;
  }

  return <Outlet />;
};
