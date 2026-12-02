import React, { useState, useEffect } from 'react';
import { Link, Copy, Check, Lock, Globe, X, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function ShareModal({ item, onClose }) {
  const [isShared, setIsShared] = useState(false);
  const [shareToken, setShareToken] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      setIsShared(!!item.shared);
      setShareToken(item.shareToken || (item.shared ? item.id.replace(/-/g, '') : ''));
    }
  }, [item]);

  if (!item) return null;

  const currentToken = shareToken || (item ? item.id.replace(/-/g, '') : '');
  const shareUrl = `${window.location.origin}/?shareToken=${currentToken}`;

  const handleToggleShare = async (enable) => {
    setError('');
    setLoading(true);
    setIsShared(enable);

    try {
      if (enable) {
        const updated = await api.enableSharing(item.id);
        if (updated && updated.shareToken) {
          setShareToken(updated.shareToken);
        } else {
          setShareToken(item.id.replace(/-/g, ''));
        }
      } else {
        await api.disableSharing(item.id);
        setShareToken('');
      }
    } catch (err) {
      console.error('Error toggling share state:', err);
      setError(err.message || 'Failed to update sharing settings');
      setIsShared(!enable);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Link size={22} color="var(--accent-blue)" />
            <span style={{ fontSize: '18px', fontWeight: 500 }}>Share "{item.name}"</span>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(217, 48, 37, 0.1)',
              color: 'var(--accent-red)',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '13px'
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            General access
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: isShared ? 'rgba(30, 142, 62, 0.12)' : 'var(--bg-hover)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isShared ? <Globe size={20} color="var(--accent-green)" /> : <Lock size={20} color="var(--text-muted)" />}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>
                  {isShared ? 'Anyone with the link' : 'Restricted'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {isShared ? 'Anyone on the Internet with this link can view' : 'Only people with access can open'}
                </div>
              </div>
            </div>

            <select
              value={isShared ? 'public' : 'restricted'}
              onChange={(e) => handleToggleShare(e.target.value === 'public')}
              disabled={loading}
              style={{
                padding: '8px 12px',
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="restricted">Restricted</option>
              <option value="public">Anyone with the link</option>
            </select>
          </div>

          {isShared && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Shareable Link</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  readOnly
                  className="modal-input"
                  value={shareUrl}
                  style={{ fontSize: '13px', color: 'var(--accent-blue)', cursor: 'text' }}
                />
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleCopyLink}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', borderRadius: '4px' }}
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? 'Copied!' : 'Copy link'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="modal-actions" style={{ marginTop: '8px' }}>
          <button type="button" className="btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
