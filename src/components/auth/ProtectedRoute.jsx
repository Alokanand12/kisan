import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingState } from '../common/LoadingState';

/**
 * Protected route component that redirects unauthenticated users to login.
 * Can also be configured to redirect based on role.
 */
export function ProtectedRoute({ children, allowedRoles, requireAuth = true }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // Show loading state while auth is initializing
  if (user === undefined) {
    return <LoadingState message="Verifying session..." />;
  }

  // Redirect to login if authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If allowedRoles is specified, check if user has the required role
  if (allowedRoles && allowedRoles.length > 0) {
    if (!user || !allowedRoles.includes(user.role)) {
      // Redirect to appropriate dashboard based on user's role
      if (user) {
        const dashboardPaths = {
          admin: '/admin',
          farmer: '/farmer-dashboard',
          bulk: '/customer-dashboard',
          fpo: '/fpo-dashboard',
          customer: '/customer-dashboard',
        };
        return <Navigate to={dashboardPaths[user.role] || '/'} replace />;
      }
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
  }

  return children ?? <Outlet />;
}

/**
 * Public route component that redirects authenticated users away from login/register pages.
 */
export function PublicRoute({ children, redirectTo }) {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    const dashboardPaths = {
      admin: '/admin',
      farmer: '/farmer-dashboard',
      bulk: '/customer-dashboard',
      fpo: '/fpo-dashboard',
      customer: '/customer-dashboard',
    };
    return <Navigate to={redirectTo || dashboardPaths[user.role] || '/'} replace />;
  }

  return children ?? <Outlet />;
}

export default ProtectedRoute;