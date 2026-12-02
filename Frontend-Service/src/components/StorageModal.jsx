import React from 'react';
import { HardDrive, Image as ImageIcon, FileText, Video, Music, Layers, X } from 'lucide-react';

export default function StorageModal({ isOpen, onClose, storageStats }) {
  if (!isOpen) return null;

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const categories = storageStats?.sizeByCategory || {};
  const totalUsed = storageStats?.totalSizeBytes || 0;
  const maxLimit = storageStats?.maxSizeBytes || 16106127360;

  const items = [
    { label: 'Images', icon: <ImageIcon size={20} color="#ea4335" />, bytes: categories.images || 0 },
    { label: 'Documents', icon: <FileText size={20} color="#1a73e8" />, bytes: categories.documents || 0 },
    { label: 'Videos', icon: <Video size={20} color="#fa7b17" />, bytes: categories.videos || 0 },
    { label: 'Audio', icon: <Music size={20} color="#a142f4" />, bytes: categories.audio || 0 },
    { label: 'Other', icon: <Layers size={20} color="#5f6368" />, bytes: categories.other || 0 },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="modal-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <HardDrive size={24} color="var(--accent-blue)" />
            <span>Storage Breakdown</span>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <span>{formatBytes(totalUsed)} used</span>
            <span>{formatBytes(maxLimit)} limit</span>
          </div>
          <div className="storage-bar-bg" style={{ height: '10px' }}>
            <div className="storage-bar-fill" style={{ width: `${Math.min(100, Math.round((totalUsed / maxLimit) * 100))}%` }} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
          {items.map((cat) => (
            <div key={cat.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px' }}>
                {cat.icon}
                <span>{cat.label}</span>
              </div>
              <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {formatBytes(cat.bytes)}
              </span>
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
          <span>Total Files: {storageStats?.fileCount || 0}</span>
          <span>Total Folders: {storageStats?.folderCount || 0}</span>
        </div>
      </div>
    </div>
  );
}
