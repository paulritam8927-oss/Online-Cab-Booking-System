import { Route, Routes } from 'react-router-dom';
import { GuestOnlyRoute, ProtectedRoute } from '../components/ProtectedRoute';
import HomePage from '../pages/HomePage';
import UserLoginPage from '../pages/UserLoginPage';
import UserRegisterPage from '../pages/UserRegisterPage';
import DriverLoginPage from '../pages/DriverLoginPage';
import DriverRegisterPage from '../pages/DriverRegisterPage';
import UserDashboardPage from '../pages/UserDashboardPage';
import DriverDashboardPage from '../pages/DriverDashboardPage';
import NotFoundPage from '../pages/NotFoundPage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      {/* User Auth Routes */}
      <Route
        path="/user/login"
        element={
          <GuestOnlyRoute>
            <UserLoginPage />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/user/register"
        element={
          <GuestOnlyRoute>
            <UserRegisterPage />
          </GuestOnlyRoute>
        }
      />

      {/* Driver Auth Routes */}
      <Route
        path="/driver/login"
        element={
          <GuestOnlyRoute>
            <DriverLoginPage />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/driver/register"
        element={
          <GuestOnlyRoute>
            <DriverRegisterPage />
          </GuestOnlyRoute>
        }
      />

      {/* Role-Protected Dashboards */}
      <Route
        path="/user/dashboard"
        element={
          <ProtectedRoute allowedRole="user">
            <UserDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver/dashboard"
        element={
          <ProtectedRoute allowedRole="driver">
            <DriverDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
