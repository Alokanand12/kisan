import { useState, useCallback, useMemo } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogisticsSidebar from './LogisticsSidebar';
import LogisticsHeader from './LogisticsHeader';
import './LogisticsLayout.css';

function LogisticsLayout() {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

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

  // Memoize the layout to prevent unnecessary re-renders
  const layout = useMemo(() => (
    <div className="logistics-layout">
      <LogisticsSidebar
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
        onToggleCollapse={handleToggleCollapse}
        isCollapsed={isCollapsed}
      />
      <div className={`logistics-layout__main ${isCollapsed ? 'collapsed' : ''}`}>
        <LogisticsHeader
          onToggleSidebar={handleToggleSidebar}
          onToggleCollapse={handleToggleCollapse}
          isCollapsed={isCollapsed}
          sidebarOpen={sidebarOpen}
        />
        <main className="logistics-layout__content" role="main" tabIndex={-1}>
          <div className="logistics-layout__demo-notice">
            Demo logistics records and estimates · No live GPS or external carrier data
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  ), [sidebarOpen, isCollapsed, handleCloseSidebar, handleToggleCollapse, handleToggleSidebar]);

  if (loading) {
    return (
      <div className="logistics-layout__loading" role="status" aria-label="Loading logistics panel">
        <div className="logistics-layout__spinner" aria-hidden="true" />
        <span className="logistics-layout__loading-text">Loading logistics dashboard...</span>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return layout;
}

export default LogisticsLayout;