import { useState, useCallback, useMemo, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getStorageItem } from '../../utils/storage';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import './AdminLayout.css';

function AdminLayout() {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [compactTables, setCompactTables] = useState(() => Boolean(getStorageItem('kisansetu_admin_preferences', {}).compactTables));

  // Check if user is admin - redirect if not
  const isAdmin = user?.role === 'admin';

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  useEffect(() => {
    const syncPreferences = () => {
      setCompactTables(Boolean(getStorageItem('kisansetu_admin_preferences', {}).compactTables));
    };
    window.addEventListener('kisansetu:admin-preferences-updated', syncPreferences);
    return () => window.removeEventListener('kisansetu:admin-preferences-updated', syncPreferences);
  }, []);

  useEffect(() => {
    if (compactTables) document.documentElement.dataset.adminCompact = 'true';
    else delete document.documentElement.dataset.adminCompact;
    return () => delete document.documentElement.dataset.adminCompact;
  }, [compactTables]);

  // Memoize the layout to prevent unnecessary re-renders
  const layout = useMemo(() => (
    <>
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
        onToggleCollapse={handleToggleCollapse}
        isCollapsed={isCollapsed}
      />
      <div className={`admin-layout__main ${isCollapsed ? 'collapsed' : ''}`}>
        <AdminHeader
          onToggleSidebar={handleToggleSidebar}
          onToggleCollapse={handleToggleCollapse}
          isCollapsed={isCollapsed}
          sidebarOpen={sidebarOpen}
        />
        <main className="admin-layout__content" role="main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </>
  ), [sidebarOpen, isCollapsed, handleCloseSidebar, handleToggleCollapse, handleToggleSidebar]);

  if (loading) {
    return (
      <div className="admin-layout__loading" role="status" aria-label="Loading admin panel">
        <div className="admin-layout__spinner" aria-hidden="true" />
        <span className="admin-layout__loading-text">Loading admin panel...</span>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return layout;
}

export default AdminLayout;