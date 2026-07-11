import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleBasedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Verifying access...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  if (!roleArray.includes(user.role)) {
    // Redirect user to their own dashboard based on their role
    if (user.role === 'MANAGER') {
      return <Navigate to="/manager-dashboard" replace />;
    } else if (user.role === 'STAFF') {
      return <Navigate to="/staff-dashboard" replace />;
    } else {
      return <Navigate to="/user-dashboard" replace />;
    }
  }

  return children;
};

export default RoleBasedRoute;
