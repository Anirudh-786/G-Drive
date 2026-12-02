import React from 'react';
import { X, Download } from 'lucide-react';
import { api } from '../services/api';
import FileIcon from './FileIcon';

export default function FilePreviewModal({ item, onClose, onDownload }) {
  if (!item) return null;

  const previewUrl = api.getPreviewUrl(item.id);
  const mt = item.mediaType ? item.mediaType.toLowerCase() : '';

  const renderContent = () => {
    if (mt.startsWith('image/')) {
      return <img src={previewUrl} alt={item.name} className="preview-media" />;
    }
    if (mt.startsWith('video/')) {
      return (
        <video controls autoPlay className="preview-media" style={{ maxWidth: '85vw', maxHeight: '80vh' }}>
          <source src={previewUrl} type={item.mediaType} />
          Your browser does not support video preview.
        </video>
      );
    }
    if (mt.startsWith('audio/')) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', color: '#fff' }}>
          <FileIcon item={item} size={88} variant="hero" />
          <h3>{item.name}</h3>
          <audio controls autoPlay style={{ width: '400px' }}>
            <source src={previewUrl} type={item.mediaType} />
          </audio>
        </div>
      );
    }
    if (mt.includes('pdf') || mt.includes('text') || mt.includes('json') || mt.includes('doc')) {
      return (
        <iframe
          src={previewUrl}
          title={item.name}
          style={{ width: '80vw', height: '80vh', border: 'none', borderRadius: '8px', background: '#fff' }}
        />
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', color: '#ffffff' }}>
        <FileIcon item={item} size={88} variant="hero" />
        <p style={{ fontSize: '18px' }}>No inline preview available for this file type.</p>
        <button className="btn-primary" onClick={() => onDownload(item)}>
          Download {item.name}
        </button>
      </div>
    );
  };

  return (
    <div className="preview-modal">
      <div className="preview-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '16px', fontWeight: 500 }}>
          <FileIcon item={item} size={22} variant="compact" />
          <span>{item.name}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="icon-button" style={{ color: '#fff' }} onClick={() => onDownload(item)} title="Download">
            <Download size={20} />
          </button>
          <button className="icon-button" style={{ color: '#fff' }} onClick={onClose} title="Close">
            <X size={24} />
          </button>
        </div>
      </div>
      <div className="preview-body">{renderContent()}</div>
    </div>
  );
}
