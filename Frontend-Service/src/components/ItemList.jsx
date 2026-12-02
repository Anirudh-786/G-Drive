import React from 'react';
import { Star, MoreVertical } from 'lucide-react';
import FileIcon from './FileIcon';

export default function ItemList({
  items,
  onItemClick,
  onContextMenu,
  selectedItemId
}) {
  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '--';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return '--';
    const d = new Date(dateString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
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
    <div className="items-table-wrapper">
      <table className="items-table">
        <thead>
          <tr>
            <th style={{ width: '40%' }}>Name</th>
            <th style={{ width: '25%' }}>Date Modified</th>
            <th style={{ width: '20%' }}>File Size</th>
            <th style={{ width: '15%', textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className={selectedItemId === item.id ? 'selected' : ''}
              onDoubleClick={() => onItemClick(item)}
              onContextMenu={(e) => onContextMenu(e, item)}
            >
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <FileIcon item={item} size={22} variant="compact" />
                  <span style={{ fontWeight: 500 }}>{item.name}</span>
                  {item.starred && <Star size={14} color="var(--accent-yellow)" fill="var(--accent-yellow)" />}
                </div>
              </td>
              <td style={{ color: 'var(--text-secondary)' }}>
                {formatDate(item.updatedAt || item.createdAt)}
              </td>
              <td style={{ color: 'var(--text-secondary)' }}>
                {item.kind === 'FOLDER' ? '--' : formatBytes(item.size)}
              </td>
              <td style={{ textAlign: 'right' }}>
                <button
                  style={{ padding: '6px' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onContextMenu(e, item);
                  }}
                >
                  <MoreVertical size={16} color="var(--text-secondary)" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
