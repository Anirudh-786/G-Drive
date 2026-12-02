import React from 'react';
import { UploadCloud, CheckCircle, AlertCircle } from 'lucide-react';

export default function UploadProgress({ uploads }) {
  if (!uploads || uploads.length === 0) return null;

  return (
    <div className="upload-progress-card">
      <div className="progress-header">
        <span>Uploading {uploads.length} item{uploads.length > 1 ? 's' : ''}</span>
      </div>
      <div className="progress-body">
        {uploads.map((up, idx) => (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>
                {up.fileName}
              </span>
              {up.status === 'completed' ? (
                <CheckCircle size={16} color="var(--accent-green)" />
              ) : up.status === 'error' ? (
                <AlertCircle size={16} color="var(--accent-red)" />
              ) : (
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{up.progress}%</span>
              )}
            </div>
            {up.status === 'uploading' && (
              <div className="storage-bar-bg" style={{ height: '4px' }}>
                <div className="storage-bar-fill" style={{ width: `${up.progress}%` }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
