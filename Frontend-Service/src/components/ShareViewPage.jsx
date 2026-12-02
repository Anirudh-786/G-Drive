import React, { useState, useEffect } from 'react';
import { Download, ShieldCheck, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import FileIcon from './FileIcon';

export default function ShareViewPage({ shareToken }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (shareToken) {
      setLoading(true);
      api.getPublicItem(shareToken)
        .then((res) => setItem(res))
        .catch((err) => setError(err.message || 'Shared link not found or access revoked.'))
        .finally(() => setLoading(false));
    }
  }, [shareToken]);

  const handleDownload = () => {
    if (!shareToken || !item) return;
    const link = document.createElement('a');
    link.href = api.getPublicDownloadUrl(shareToken);
    link.download = item.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '--';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#171717', color: '#fff' }}>
        <p>Loading shared file preview...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#171717', color: '#fff', gap: '16px', textAlign: 'center', padding: '24px' }}>
        <AlertCircle size={64} color="#ea4335" />
        <h2 style={{ fontSize: '22px' }}>Access Denied or Link Expired</h2>
        <p style={{ color: '#9aa0a6', maxWidth: '480px' }}>{error || 'This link is no longer available or public sharing has been disabled by the owner.'}</p>
        <a href="/" style={{ color: '#8ab4f8', marginTop: '12px', fontSize: '14px' }}>Go to Google Drive Home</a>
      </div>
    );
  }

  const previewUrl = api.getPublicPreviewUrl(shareToken);
  const mt = item.mediaType ? item.mediaType.toLowerCase() : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#0f0f0f', color: '#ffffff' }}>
      {/* Protected Header */}
      <header style={{ height: '64px', borderBottom: '1px solid #2d2d2d', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', backgroundColor: '#171717' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img
            src="https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_48dp.png"
            alt="Google Drive Logo"
            style={{ width: '32px', height: '32px' }}
          />
          <span style={{ fontSize: '18px', fontWeight: 500, color: '#e3e3e3' }}>{item.name}</span>
          <span style={{ fontSize: '12px', color: '#9aa0a6', backgroundColor: '#2d2d2d', padding: '3px 8px', borderRadius: '12px' }}>
            {formatBytes(item.size)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#34a853', backgroundColor: 'rgba(52, 168, 83, 0.12)', padding: '6px 12px', borderRadius: '16px' }}>
            <ShieldCheck size={16} />
            <span>Protected View</span>
          </div>

          <button
            onClick={handleDownload}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#1a73e8',
              color: '#ffffff',
              padding: '8px 20px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            <Download size={18} />
            <span>Download</span>
          </button>
        </div>
      </header>

      {/* Main Preview Container */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', overflow: 'hidden' }}>
        {mt.startsWith('image/') ? (
          <img src={previewUrl} alt={item.name} style={{ maxWidth: '90vw', maxHeight: '80vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }} />
        ) : mt.startsWith('video/') ? (
          <video controls autoPlay style={{ maxWidth: '85vw', maxHeight: '80vh', borderRadius: '8px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
            <source src={previewUrl} type={item.mediaType} />
            Your browser does not support video playback.
          </video>
        ) : mt.startsWith('audio/') ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', padding: '40px', backgroundColor: '#1e1e1e', borderRadius: '16px' }}>
            <Music size={72} color="#a142f4" />
            <h3 style={{ fontSize: '18px' }}>{item.name}</h3>
            <audio controls autoPlay style={{ width: '360px' }}>
              <source src={previewUrl} type={item.mediaType} />
            </audio>
          </div>
        ) : mt.includes('pdf') || mt.includes('text') || mt.includes('json') || mt.includes('doc') ? (
          <iframe
            src={previewUrl}
            title={item.name}
            style={{ width: '85vw', height: '80vh', border: 'none', borderRadius: '8px', backgroundColor: '#ffffff' }}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', textAlign: 'center', backgroundColor: '#1e1e1e', padding: '48px', borderRadius: '16px' }}>
            <FileIcon item={item} size={88} variant="hero" />
            <h3 style={{ fontSize: '20px' }}>{item.name}</h3>
            <p style={{ color: '#9aa0a6', fontSize: '14px' }}>No inline preview available for this file type.</p>
            <button
              onClick={handleDownload}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#1a73e8',
                color: '#ffffff',
                padding: '10px 24px',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 500,
                marginTop: '8px',
                cursor: 'pointer'
              }}
            >
              <Download size={18} /> Download File
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
