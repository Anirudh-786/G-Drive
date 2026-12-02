import React, { useState, useRef, useEffect } from 'react';
import { Plus, HardDrive, Star, Trash2, FolderPlus, Upload } from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  onNewFolder,
  onUploadFile,
  storageStats,
  onOpenStorage
}) {
  const [showNewMenu, setShowNewMenu] = useState(false);
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const usedBytes = storageStats?.totalSizeBytes || 0;
  const maxBytes = storageStats?.maxSizeBytes || 16106127360; // 15 GB
  const percentUsed = Math.min(100, Math.round((usedBytes / maxBytes) * 100));

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadFile(e.target.files[0]);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowNewMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <aside className="drive-sidebar">
      <div style={{ position: 'relative' }} ref={menuRef}>
        <button
          className="btn-new"
          onClick={() => setShowNewMenu(!showNewMenu)}
        >
          <Plus size={24} color="#1a73e8" />
          <span>+ New</span>
        </button>

        {showNewMenu && (
          <div
            className="context-menu"
            style={{
              top: '56px',
              left: '0',
              zIndex: 1100,
              minWidth: '200px'
            }}
          >
            <div
              className="menu-item"
              onClick={() => {
                setShowNewMenu(false);
                onNewFolder();
              }}
            >
              <FolderPlus size={18} color="var(--accent-blue)" />
              <span>New folder</span>
            </div>
            <div className="menu-divider" />
            <div
              className="menu-item"
              onClick={() => {
                setShowNewMenu(false);
                fileInputRef.current.click();
              }}
            >
              <Upload size={18} color="var(--text-secondary)" />
              <span>File upload</span>
            </div>
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>

      <nav className="sidebar-nav" style={{ marginTop: '8px' }}>
        <div
          className={`nav-item ${activeTab === 'mydrive' ? 'active' : ''}`}
          onClick={() => setActiveTab('mydrive')}
        >
          <HardDrive size={20} />
          <span>My Drive</span>
        </div>
        <div
          className={`nav-item ${activeTab === 'starred' ? 'active' : ''}`}
          onClick={() => setActiveTab('starred')}
        >
          <Star size={20} />
          <span>Starred</span>
        </div>
        <div
          className={`nav-item ${activeTab === 'trash' ? 'active' : ''}`}
          onClick={() => setActiveTab('trash')}
        >
          <Trash2 size={20} />
          <span>Trash</span>
        </div>
      </nav>

      <div className="sidebar-storage" onClick={onOpenStorage} style={{ cursor: 'pointer' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HardDrive size={18} color="var(--text-secondary)" />
          <span style={{ fontSize: '14px', fontWeight: 500 }}>Storage</span>
        </div>
        <div className="storage-bar-bg">
          <div className="storage-bar-fill" style={{ width: `${percentUsed}%` }}></div>
        </div>
        <div className="storage-text">
          {formatBytes(usedBytes)} of {formatBytes(maxBytes)} used
        </div>
      </div>
    </aside>
  );
}
