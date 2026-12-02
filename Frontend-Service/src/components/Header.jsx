import React, { useState, useRef, useEffect } from 'react';
import { Search, Moon, Sun, Settings, HardDrive, LogOut, User as UserIcon } from 'lucide-react';

export default function Header({
  onSearch,
  category,
  setCategory,
  theme,
  toggleTheme,
  onOpenStorage,
  user,
  onLogout
}) {
  const [query, setQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    onSearch(val, category);
  };

  const handleCategoryChange = (e) => {
    const cat = e.target.value;
    setCategory(cat);
    onSearch(query, cat);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="drive-header">
      <div className="header-left">
        <a href="#" className="logo-container">
          <img
            src="https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_48dp.png"
            alt="Google Drive Logo"
          />
          <span>Drive</span>
        </a>
      </div>

      <div className="header-search">
        <div className="search-bar">
          <Search size={20} color="var(--text-secondary)" />
          <input
            type="text"
            placeholder="Search in Drive"
            value={query}
            onChange={handleSearchChange}
          />
          <select
            value={category}
            onChange={handleCategoryChange}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Types</option>
            <option value="folders">Folders</option>
            <option value="images">Images</option>
            <option value="documents">Documents</option>
            <option value="videos">Videos</option>
            <option value="audio">Audio</option>
          </select>
        </div>
      </div>

      <div className="header-right" style={{ position: 'relative' }}>
        <button className="icon-button" onClick={onOpenStorage} title="Storage Analytics">
          <HardDrive size={20} />
        </button>
        <button className="icon-button" onClick={toggleTheme} title="Toggle Theme">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="icon-button" title="Settings">
          <Settings size={20} />
        </button>

        <div ref={menuRef} style={{ position: 'relative' }}>
          <img
            src={user?.avatarUrl || "https://lh3.googleusercontent.com/a/default-user=s96-c"}
            alt={user?.name || "User"}
            className="user-avatar"
            title={user ? `${user.name} (${user.email})` : 'User Account'}
            onClick={() => setShowUserMenu(!showUserMenu)}
          />

          {showUserMenu && (
            <div
              className="context-menu"
              style={{
                top: '48px',
                right: '0',
                left: 'auto',
                width: '260px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={user?.avatarUrl || "https://lh3.googleusercontent.com/a/default-user=s96-c"}
                  alt="Avatar"
                  style={{ width: '48px', height: '48px', borderRadius: '50%' }}
                />
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontWeight: 500, fontSize: '15px', color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {user?.name || 'Drive User'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {user?.email || 'user@example.com'}
                  </div>
                </div>
              </div>

              <div className="menu-divider" />

              <div
                className="menu-item"
                onClick={() => { setShowUserMenu(false); onOpenStorage(); }}
              >
                <HardDrive size={18} /> Storage Breakdown
              </div>

              <div
                className="menu-item danger"
                onClick={() => { setShowUserMenu(false); onLogout(); }}
              >
                <LogOut size={18} /> Sign Out
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
