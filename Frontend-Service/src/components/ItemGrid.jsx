import React, { useState } from 'react';
import { Star, MoreVertical } from 'lucide-react';
import { api } from '../services/api';
import FileIcon from './FileIcon';

export default function ItemGrid({
  items,
  onItemClick,
  onContextMenu,
  selectedItemId
}) {
  const [imgErrors, setImgErrors] = useState({});

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '--';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (items.length === 0) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        gap: '12px',
        color: 'var(--text-muted)'
      }}>
        <FileIcon item={{ kind: 'FOLDER' }} size={64} variant="hero" />
        <p>This folder is empty</p>
      </div>
    );
  }

  return (
    <div className="items-grid">
      {items.map((item) => {
        const isImage = item.kind === 'FILE' && item.mediaType?.toLowerCase().startsWith('image/');
        const imgFailed = imgErrors[item.id];

        return (
          <div
            key={item.id}
            className={`item-card ${selectedItemId === item.id ? 'selected' : ''}`}
            onDoubleClick={() => onItemClick(item)}
            onContextMenu={(e) => onContextMenu(e, item)}
          >
            <div className="card-header">
              <div className="card-icon">
                <FileIcon item={item} size={22} variant="compact" />
                <span className="card-title" title={item.name}>{item.name}</span>
              </div>
              {item.starred && <Star size={16} color="var(--accent-yellow)" fill="var(--accent-yellow)" />}
            </div>

            <div className="card-preview">
              {isImage && !imgFailed ? (
                <img
                  src={api.getPreviewUrl(item.id)}
                  alt={item.name}
                  loading="lazy"
                  onError={() => setImgErrors((prev) => ({ ...prev, [item.id]: true }))}
                />
              ) : (
                <FileIcon item={item} size={56} variant="hero" />
              )}
            </div>

            <div className="card-footer">
              <span>{item.kind === 'FOLDER' ? 'Folder' : formatBytes(item.size)}</span>
              <button
                style={{ padding: '2px' }}
                onClick={(e) => {
                  e.stopPropagation();
                  onContextMenu(e, item);
                }}
              >
                <MoreVertical size={16} color="var(--text-secondary)" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
