import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Breadcrumbs from './components/Breadcrumbs';
import ItemGrid from './components/ItemGrid';
import ItemList from './components/ItemList';
import ContextMenu from './components/ContextMenu';
import FilePreviewModal from './components/FilePreviewModal';
import NewFolderModal from './components/NewFolderModal';
import RenameModal from './components/RenameModal';
import MoveModal from './components/MoveModal';
import StorageModal from './components/StorageModal';
import ShareModal from './components/ShareModal';
import ShareViewPage from './components/ShareViewPage';
import UploadProgress from './components/UploadProgress';
import AuthModal from './components/AuthModal';
import { api } from './services/api';
import { Grid, List } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('mydrive'); // 'mydrive', 'starred', 'trash'
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  
  const [items, setItems] = useState([]);
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [storageStats, setStorageStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');

  // Drag & Drop
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Modals & Selection State
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null); // { x, y, item }
  const [previewItem, setPreviewItem] = useState(null);
  const [shareItem, setShareItem] = useState(null);
  const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
  const [renameItem, setRenameItem] = useState(null);
  const [moveItem, setMoveItem] = useState(null);
  const [isStorageOpen, setIsStorageOpen] = useState(false);
  const [uploads, setUploads] = useState([]);

  // URL query params check for public shareable link
  const urlParams = new URLSearchParams(window.location.search);
  const shareToken = urlParams.get('shareToken');

  // If shareToken exists in URL, render protected public viewer page
  if (shareToken) {
    return <ShareViewPage shareToken={shareToken} />;
  }

  // Load user from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('gdrive_user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (_) {}
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (searchQuery.trim() !== '' || searchCategory !== 'all') {
        const searchResults = await api.search(searchQuery, searchCategory);
        setItems(Array.isArray(searchResults) ? searchResults : []);
      } else if (activeTab === 'starred') {
        const starred = await api.getStarred();
        setItems(Array.isArray(starred) ? starred : []);
      } else if (activeTab === 'trash') {
        const trashed = await api.getTrash();
        setItems(Array.isArray(trashed) ? trashed : []);
      } else {
        const currentItems = await api.getItems(currentFolderId);
        setItems(Array.isArray(currentItems) ? currentItems : []);
      }

      if (activeTab === 'mydrive' && !searchQuery.trim()) {
        const crumbs = await api.getBreadcrumbs(currentFolderId);
        setBreadcrumbs(Array.isArray(crumbs) ? crumbs : []);
      }

      const stats = await api.getStorageStats();
      setStorageStats(stats);
    } catch (err) {
      console.error('Error loading drive items:', err);
    } finally {
      setLoading(false);
    }
  }, [user, activeTab, currentFolderId, searchQuery, searchCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handlers
  const handleItemClick = (item) => {
    setSelectedItemId(item.id);
    if (item.kind === 'FOLDER') {
      if (activeTab === 'mydrive') {
        setCurrentFolderId(item.id);
      }
    } else {
      setPreviewItem(item);
    }
  };

  const handleNavigateFolder = (folderId) => {
    setActiveTab('mydrive');
    setSearchQuery('');
    setCurrentFolderId(folderId);
  };

  const handleContextMenu = (e, item) => {
    e.preventDefault();
    setSelectedItemId(item.id);
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item
    });
  };

  const handleUploadFile = async (file) => {
    const uploadId = Date.now();
    const newUpload = { id: uploadId, fileName: file.name, progress: 0, status: 'uploading' };
    setUploads((prev) => [newUpload, ...prev]);

    try {
      await api.uploadFile(file, currentFolderId, (percent) => {
        setUploads((prev) =>
          prev.map((up) => (up.id === uploadId ? { ...up, progress: percent } : up))
        );
      });
      setUploads((prev) =>
        prev.map((up) => (up.id === uploadId ? { ...up, status: 'completed', progress: 100 } : up))
      );
      setTimeout(() => {
        setUploads((prev) => prev.filter((up) => up.id !== uploadId));
      }, 4000);
      loadData();
    } catch (err) {
      console.error('Upload failed:', err);
      setUploads((prev) =>
        prev.map((up) => (up.id === uploadId ? { ...up, status: 'error' } : up))
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('gdrive_user');
    setUser(null);
    setItems([]);
    setBreadcrumbs([]);
  };

  // Drag and Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach((file) => handleUploadFile(file));
    }
  };

  const handleDownload = (item) => {
    const link = document.createElement('a');
    link.href = api.getDownloadUrl(item.id);
    link.download = item.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container">
      {!user && (
        <AuthModal
          onLoginSuccess={(loggedInUser) => {
            setUser(loggedInUser);
          }}
        />
      )}

      <Header
        onSearch={(q, cat) => {
          setSearchQuery(q);
          setSearchCategory(cat);
        }}
        category={searchCategory}
        setCategory={setSearchCategory}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenStorage={() => setIsStorageOpen(true)}
        user={user}
        onLogout={handleLogout}
      />

      <div className="app-main">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSearchQuery('');
            if (tab !== 'mydrive') setCurrentFolderId(null);
          }}
          onNewFolder={() => setIsNewFolderOpen(true)}
          onUploadFile={handleUploadFile}
          storageStats={storageStats}
          onOpenStorage={() => setIsStorageOpen(true)}
        />

        <main
          className="content-area"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isDraggingOver && (
            <div className="dropzone-overlay">
              <p>Drop files here to upload to Drive</p>
            </div>
          )}

          <div className="toolbar-bar">
            <Breadcrumbs
              breadcrumbs={breadcrumbs}
              onNavigate={handleNavigateFolder}
              activeTab={activeTab}
            />

            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <Grid size={18} />
              </button>
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List view"
              >
                <List size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
              <p style={{ color: 'var(--text-secondary)' }}>Loading Drive files...</p>
            </div>
          ) : viewMode === 'grid' ? (
            <ItemGrid
              items={items}
              onItemClick={handleItemClick}
              onContextMenu={handleContextMenu}
              selectedItemId={selectedItemId}
            />
          ) : (
            <ItemList
              items={items}
              onItemClick={handleItemClick}
              onContextMenu={handleContextMenu}
              selectedItemId={selectedItemId}
            />
          )}
        </main>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          item={contextMenu.item}
          activeTab={activeTab}
          onClose={() => setContextMenu(null)}
          onPreview={(item) => setPreviewItem(item)}
          onDownload={handleDownload}
          onShare={(item) => setShareItem(item)}
          onRename={(item) => setRenameItem(item)}
          onMove={(item) => setMoveItem(item)}
          onStar={async (item) => {
            await api.toggleStar(item.id);
            loadData();
          }}
          onTrash={async (item) => {
            await api.moveToTrash(item.id);
            loadData();
          }}
          onRestore={async (item) => {
            await api.restoreFromTrash(item.id);
            loadData();
          }}
          onPermanentDelete={async (item) => {
            await api.permanentDelete(item.id);
            loadData();
          }}
        />
      )}

      {/* Modals */}
      <FilePreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onDownload={handleDownload}
      />

      <ShareModal
        item={shareItem}
        onClose={() => {
          setShareItem(null);
          loadData();
        }}
      />

      <NewFolderModal
        isOpen={isNewFolderOpen}
        onClose={() => setIsNewFolderOpen(false)}
        onCreate={async (name) => {
          await api.createFolder(name, currentFolderId);
          loadData();
        }}
      />

      <RenameModal
        item={renameItem}
        onClose={() => setRenameItem(null)}
        onRename={async (id, newName) => {
          await api.rename(id, newName);
          loadData();
        }}
      />

      <MoveModal
        item={moveItem}
        onClose={() => setMoveItem(null)}
        onMove={async (id, newParentId) => {
          await api.move(id, newParentId);
          loadData();
        }}
      />

      <StorageModal
        isOpen={isStorageOpen}
        onClose={() => setIsStorageOpen(false)}
        storageStats={storageStats}
      />

      <UploadProgress uploads={uploads} />
    </div>
  );
}
