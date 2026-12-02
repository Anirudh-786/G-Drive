import React, { useEffect, useRef } from 'react';
import { Eye, Download, Edit2, FolderInput, Star, Trash2, RotateCcw, XCircle, Share2 } from 'lucide-react';

export default function ContextMenu({
  x,
  y,
  item,
  onClose,
  onPreview,
  onDownload,
  onShare,
  onRename,
  onMove,
  onStar,
  onTrash,
  onRestore,
  onPermanentDelete,
  activeTab
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    window.addEventListener('click', handleClickOutside);
    window.addEventListener('scroll', handleClickOutside, true);
    return () => {
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('scroll', handleClickOutside, true);
    };
  }, [onClose]);

  if (!item) return null;

  const style = {
    left: Math.min(x, window.innerWidth - 220),
    top: Math.min(y, window.innerHeight - 300)
  };

  const isTrashTab = activeTab === 'trash' || item.trashed;

  return (
    <div className="context-menu" ref={menuRef} style={style}>
      {!isTrashTab ? (
        <>
          {item.kind === 'FILE' && (
            <>
              <div className="menu-item" onClick={() => { onPreview(item); onClose(); }}>
                <Eye size={18} /> Preview
              </div>
              <div className="menu-item" onClick={() => { onDownload(item); onClose(); }}>
                <Download size={18} /> Download
              </div>
              <div className="menu-divider" />
            </>
          )}

          <div className="menu-item" onClick={() => { onShare(item); onClose(); }}>
            <Share2 size={18} color="var(--accent-blue)" /> Share / Get link
          </div>

          <div className="menu-item" onClick={() => { onStar(item); onClose(); }}>
            <Star size={18} color={item.starred ? 'var(--accent-yellow)' : 'currentColor'} />
            {item.starred ? 'Remove Star' : 'Add Star'}
          </div>

          <div className="menu-item" onClick={() => { onRename(item); onClose(); }}>
            <Edit2 size={18} /> Rename
          </div>

          <div className="menu-item" onClick={() => { onMove(item); onClose(); }}>
            <FolderInput size={18} /> Move to
          </div>

          <div className="menu-divider" />

          <div className="menu-item danger" onClick={() => { onTrash(item); onClose(); }}>
            <Trash2 size={18} /> Move to Trash
          </div>
        </>
      ) : (
        <>
          <div className="menu-item" onClick={() => { onRestore(item); onClose(); }}>
            <RotateCcw size={18} /> Restore
          </div>
          <div className="menu-item danger" onClick={() => { onPermanentDelete(item); onClose(); }}>
            <XCircle size={18} /> Delete Forever
          </div>
        </>
      )}
    </div>
  );
}
