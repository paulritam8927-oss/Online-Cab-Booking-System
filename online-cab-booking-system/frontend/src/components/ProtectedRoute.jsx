import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ allowedRole, children }) => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={allowedRole === 'driver' ? '/driver/login' : '/user/login'} replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return (
      <Navigate to={role === 'driver' ? '/driver/dashboard' : '/user/dashboard'} replace />
    );
  }

  return children;
};

export const GuestOnlyRoute = ({ children }) => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <Navigate to={role === 'driver' ? '/driver/dashboard' : '/user/dashboard'} replace />
    );
  }

  return children;
};
