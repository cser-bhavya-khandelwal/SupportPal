import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import RoleBasedRoute from './components/RoleBasedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import RegisterOrganization from './pages/RegisterOrganization';
import ManagerDashboard from './pages/ManagerDashboard';
import StaffDashboard from './pages/StaffDashboard';
import UserDashboard from './pages/UserDashboard';
import RequestsList from './pages/RequestsList';
import RequestDetails from './pages/RequestDetails';
import ReportProblem from './pages/ReportProblem';
import People from './pages/People';
import ResolutionPolicies from './pages/ResolutionPolicies';
import ChangePassword from './pages/ChangePassword';

// CSS
import './App.css';

const DashboardRedirect = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to dashboard based on role
  if (user.role === 'MANAGER') {
    return <Navigate to="/manager-dashboard" replace />;
  } else if (user.role === 'STAFF') {
    return <Navigate to="/staff-dashboard" replace />;
  } else {
    return <Navigate to="/user-dashboard" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register-organization" element={<RegisterOrganization />} />

          {/* Protected Route with Role Routing */}
          <Route
            path="/manager-dashboard"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles="MANAGER">
                  <Layout>
                    <ManagerDashboard />
                  </Layout>
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/staff-dashboard"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles="STAFF">
                  <Layout>
                    <StaffDashboard />
                  </Layout>
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/user-dashboard"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles="USER">
                  <Layout>
                    <UserDashboard />
                  </Layout>
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/requests"
            element={
              <ProtectedRoute>
                <Layout>
                  <RequestsList />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/requests/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <RequestDetails />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/report-problem"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles="USER">
                  <Layout>
                    <ReportProblem />
                  </Layout>
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/people"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles="MANAGER">
                  <Layout>
                    <People />
                  </Layout>
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/policies"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles="MANAGER">
                  <Layout>
                    <ResolutionPolicies />
                  </Layout>
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />

          {/* Fallbacks */}
          <Route path="/" element={<DashboardRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
