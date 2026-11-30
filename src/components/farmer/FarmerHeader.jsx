import { useState } from 'react';
import { Bell, ChevronDown, Menu, Settings, UserRound, LogOut } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';

function getInitials(name) {
  return String(name || 'Farmer')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function FarmerHeader({
  farmerName,
  farmName,
  avatar,
  breadcrumb = 'Overview',
  unreadCount = 0,
  onOpenMobileMenu,
  onOpenNotifications,
  onOpenProfile,
  onOpenSettings,
  onLogout,
}) {
  const [profileOpen, setProfileOpen] = useState(false);

  const selectProfileAction = (action) => {
    setProfileOpen(false);
    action?.();
  };

  return (
    <header className="ks-fd-header">
      <div className="ks-fd-header__left">
        <button
          type="button"
          className="ks-fd-header__menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open dashboard navigation"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="ks-fd-header__breadcrumb">
          <span>Farmer dashboard</span>
          <span aria-hidden="true">/</span>
          <strong>{breadcrumb}</strong>
        </div>
      </div>

      <div className="ks-fd-header__actions">
        <ThemeToggle />
        <button
          type="button"
          className="ks-fd-header__bell"
          onClick={onOpenNotifications}
          aria-label={`View notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        >
          <Bell size={18} aria-hidden="true" />
          {unreadCount > 0 && <span className="ks-fd-header__bell-dot">{unreadCount}</span>}
        </button>

        <div className="ks-fd-profile-menu">
          <button
            type="button"
            className="ks-fd-profile-menu__trigger"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            onClick={() => setProfileOpen((open) => !open)}
          >
            {avatar ? (
              <img src={avatar} alt="" className="ks-fd-avatar" />
            ) : (
              <span className="ks-fd-avatar ks-fd-avatar--initials" aria-hidden="true">{getInitials(farmerName)}</span>
            )}
            <span className="ks-fd-profile-menu__identity">
              <strong>{farmerName || 'Farmer'}</strong>
              <small>{farmName || 'Farm account'}</small>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          {profileOpen && (
            <div className="ks-fd-profile-menu__dropdown" role="menu">
              <button type="button" role="menuitem" onClick={() => selectProfileAction(onOpenProfile)}>
                <UserRound size={16} aria-hidden="true" /> My profile
              </button>
              <button type="button" role="menuitem" onClick={() => selectProfileAction(onOpenSettings)}>
                <Settings size={16} aria-hidden="true" /> Settings
              </button>
              <button type="button" role="menuitem" onClick={() => selectProfileAction(onLogout)}>
                <LogOut size={16} aria-hidden="true" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default FarmerHeader;
