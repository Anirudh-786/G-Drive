import React, { useState, useEffect } from 'react';
import { Folder } from 'lucide-react';
import { api } from '../services/api';

export default function MoveModal({ item, onClose, onMove }) {
  const [folders, setFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState(null);

  useEffect(() => {
    if (item) {
      // Fetch available folders in drive
      api.search('', 'folders').then((res) => {
        if (Array.isArray(res)) {
          // Filter out current item if it's a folder
          setFolders(res.filter(f => f.id !== item.id && f.kind === 'FOLDER'));
        }
      }).catch(console.error);
    }
  }, [item]);

  if (!item) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onMove(item.id, selectedFolderId);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">Move "{item.name}"</div>
        <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div
            className={`nav-item ${selectedFolderId === null ? 'active' : ''}`}
            onClick={() => setSelectedFolderId(null)}
          >
            <Folder size={18} />
            <span>My Drive (Root)</span>
          </div>
          {folders.map((folder) => (
            <div
              key={folder.id}
              className={`nav-item ${selectedFolderId === folder.id ? 'active' : ''}`}
              onClick={() => setSelectedFolderId(folder.id)}
            >
              <Folder size={18} />
              <span>{folder.name}</span>
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleSubmit}>
            Move Here
          </button>
        </div>
      </div>
    </div>
  );
}
