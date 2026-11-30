import { useAuth } from '../../context/AuthContext';

/**
 * Role-based conditional rendering component.
 * Shows children only if the user has one of the allowed roles.
 */
export function RoleGuard({ children, allowedRoles, fallback = null }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return fallback;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.role)) {
      return fallback;
    }
  }

  return children;
}

/**
 * Role-specific component that renders different content based on user role.
 */
export function RoleSwitch({ admin, farmer, bulk, customer, default: defaultContent, children }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return defaultContent || null;
  }

  const contentByRole = {
    admin,
    farmer,
    bulk,
    customer,
  };

  return contentByRole[user.role] || children || defaultContent || null;
}

/**
 * Hook for checking role permissions.
 */
export function useRoleGuard() {
  const { user, isAuthenticated } = useAuth();

  const hasRole = (roles) => {
    if (!isAuthenticated || !user) return false;
    if (!roles || roles.length === 0) return true;
    return roles.includes(user.role);
  };

  const isAdmin = () => hasRole(['admin']);
  const isFarmer = () => hasRole(['farmer']);
  const isBulk = () => hasRole(['bulk']);
  const isCustomer = () => hasRole(['customer']);

  return { hasRole, isAdmin, isFarmer, isBulk, isCustomer, user };
}

export default RoleGuard;