import React from 'react';

/**
 * High-quality Google Drive style vector icons for files & folders.
 * Supports compact (header/list) and hero (card-preview) modes.
 */
export default function FileIcon({ item, size = 24, variant = 'compact' }) {
  if (!item) return null;

  const isFolder = item.kind === 'FOLDER';
  const name = (item.name || '').toLowerCase();
  const mediaType = (item.mediaType || '').toLowerCase();

  // Determine type classification
  const getFileType = () => {
    if (isFolder) return 'folder';

    if (mediaType.includes('pdf') || name.endsWith('.pdf')) return 'pdf';
    if (mediaType.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|ico|bmp)$/.test(name)) return 'image';
    if (mediaType.startsWith('video/') || /\.(mp4|mkv|mov|avi|webm|flv)$/.test(name)) return 'video';
    if (mediaType.startsWith('audio/') || /\.(mp3|wav|ogg|aac|flac|m4a)$/.test(name)) return 'audio';
    if (mediaType.includes('spreadsheet') || mediaType.includes('excel') || /\.(xls|xlsx|csv|tsv)$/.test(name)) return 'spreadsheet';
    if (mediaType.includes('presentation') || mediaType.includes('powerpoint') || /\.(ppt|pptx)$/.test(name)) return 'presentation';
    if (mediaType.includes('document') || mediaType.includes('word') || /\.(doc|docx|rtf|odt)$/.test(name)) return 'document';
    if (mediaType.includes('zip') || mediaType.includes('archive') || /\.(zip|rar|7z|tar|gz|bz2)$/.test(name)) return 'archive';
    if (mediaType.includes('json') || mediaType.includes('javascript') || mediaType.includes('xml') || /\.(js|jsx|ts|tsx|json|html|css|py|java|c|cpp|go|rs|sql|sh)$/.test(name)) return 'code';
    if (mediaType.includes('text') || /\.(txt|md|log|ini|env)$/.test(name)) return 'text';

    return 'file';
  };

  const type = getFileType();

  // HERO PREVIEWS (Large preview for ItemGrid card-preview area)
  if (variant === 'hero') {
    switch (type) {
      case 'folder':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="folderBackGrad" x1="10" y1="14" x2="62" y2="60" gradientUnits="userSpaceOnUse">
                <stop stopColor="#5F6368" />
                <stop offset="1" stopColor="#3C4043" />
              </linearGradient>
              <linearGradient id="folderFrontGrad" x1="8" y1="26" x2="64" y2="58" gradientUnits="userSpaceOnUse">
                <stop stopColor="#80868B" />
                <stop offset="1" stopColor="#5F6368" />
              </linearGradient>
            </defs>
            {/* Back folder plate with tab */}
            <path
              d="M10 20C10 17.7909 11.7909 16 14 16H29.1716C30.2324 16 31.2497 16.4214 31.9999 17.1716L36.8284 22H58C60.2091 22 62 23.7909 62 26V54C62 56.2091 60.2091 58 58 58H14C11.7909 58 10 56.2091 10 54V20Z"
              fill="url(#folderBackGrad)"
            />
            {/* Front folder flap */}
            <rect x="10" y="27" width="52" height="31" rx="4" fill="url(#folderFrontGrad)" />
            {/* Folder crease highlight */}
            <line x1="12" y1="28" x2="60" y2="28" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'pdf':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#EA4335" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#FAD2CF" />
            <rect x="23" y="32" width="26" height="15" rx="3" fill="#FFFFFF" />
            <text x="36" y="43" fill="#D93025" fontSize="10" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">PDF</text>
          </svg>
        );

      case 'document':
      case 'text':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#4285F4" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#D2E3FC" />
            <line x1="24" y1="34" x2="48" y2="34" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="24" y1="41" x2="48" y2="41" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="24" y1="48" x2="38" y2="48" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        );

      case 'spreadsheet':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#0F9D58" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#CEEAD6" />
            {/* Grid illustration */}
            <rect x="23" y="31" width="26" height="21" rx="2" fill="#FFFFFF" fillOpacity="0.2" />
            <line x1="23" y1="38" x2="49" y2="38" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="23" y1="45" x2="49" y2="45" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="36" y1="31" x2="36" y2="52" stroke="#FFFFFF" strokeWidth="1.5" />
          </svg>
        );

      case 'presentation':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#F4B400" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#FEF7E0" />
            <rect x="23" y="32" width="26" height="18" rx="2" fill="#FFFFFF" fillOpacity="0.9" />
            <circle cx="31" cy="41" r="3.5" fill="#F4B400" />
            <rect x="37" y="37" width="9" height="2" rx="1" fill="#F4B400" />
            <rect x="37" y="42" width="7" height="2" rx="1" fill="#F4B400" />
          </svg>
        );

      case 'video':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#E37400" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#FFEFE0" />
            <circle cx="36" cy="40" r="10" fill="#FFFFFF" />
            <polygon points="33,35 42,40 33,45" fill="#E37400" />
          </svg>
        );

      case 'audio':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#A142F4" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#F3E8FD" />
            <circle cx="36" cy="40" r="9" fill="#FFFFFF" />
            <circle cx="34" cy="43" r="2.5" fill="#A142F4" />
            <rect x="35" y="34" width="2" height="9" fill="#A142F4" />
            <circle cx="36" cy="34" r="2" fill="#A142F4" />
          </svg>
        );

      case 'image':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#E8710A" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#FFEFE0" />
            <rect x="23" y="30" width="26" height="20" rx="3" fill="#FFFFFF" />
            <circle cx="28" cy="35" r="2.5" fill="#E8710A" />
            <polygon points="24,47 31,39 36,44 41,37 47,47" fill="#E8710A" />
          </svg>
        );

      case 'code':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#00897B" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#E0F2F1" />
            <text x="36" y="44" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="monospace" textAnchor="middle">&lt;/&gt;</text>
          </svg>
        );

      case 'archive':
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#6D4C41" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#D7CCC8" />
            <rect x="33" y="30" width="6" height="2" fill="#FFD54F" />
            <rect x="33" y="34" width="6" height="2" fill="#FFD54F" />
            <rect x="33" y="38" width="6" height="2" fill="#FFD54F" />
            <rect x="31" y="42" width="10" height="8" rx="2" fill="#FFD54F" />
            <circle cx="36" cy="46" r="1.5" fill="#6D4C41" />
          </svg>
        );

      default:
        return (
          <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="10" width="40" height="52" rx="4" fill="#757575" />
            <path d="M42 10L56 24H44C42.8954 24 42 23.1046 42 22V10Z" fill="#E0E0E0" />
            <line x1="24" y1="36" x2="48" y2="36" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="24" y1="43" x2="44" y2="43" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        );
    }
  }

  // COMPACT ICONS (For headers, table list view, breadcrumbs, search dropdown)
  switch (type) {
    case 'folder':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M3 6.5C3 5.67157 3.67157 5 4.5 5H9.58579C9.98362 5 10.3652 5.15804 10.6464 5.43934L12.0607 6.85355C12.342 7.13486 12.7236 7.29289 13.1213 7.29289H19.5C20.3284 7.29289 21 7.96447 21 8.79289V17.5C21 18.3284 20.3284 19 19.5 19H4.5C3.67157 19 3 18.3284 3 17.5V6.5Z"
            fill="#5F6368"
          />
        </svg>
      );

    case 'pdf':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#EA4335" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#FAD2CF" />
          <text x="12" y="17" fill="#FFFFFF" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">PDF</text>
        </svg>
      );

    case 'document':
    case 'text':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#4285F4" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#D2E3FC" />
          <line x1="7" y1="12" x2="15" y2="12" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="7" y1="14.5" x2="15" y2="14.5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="7" y1="17" x2="12" y2="17" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'spreadsheet':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#0F9D58" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#CEEAD6" />
          <line x1="7" y1="13" x2="17" y2="13" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="7" y1="16" x2="17" y2="16" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="12" y1="11" x2="12" y2="18" stroke="#FFFFFF" strokeWidth="1" />
        </svg>
      );

    case 'presentation':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#F4B400" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#FEF7E0" />
          <rect x="7" y="12" width="8" height="5" rx="1" fill="#FFFFFF" fillOpacity="0.8" />
        </svg>
      );

    case 'image':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#E8710A" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#FFEFE0" />
          <circle cx="8.5" cy="13" r="1.5" fill="#FFFFFF" />
          <polygon points="7,18 10.5,14 13,16.5 15,14 17,18" fill="#FFFFFF" />
        </svg>
      );

    case 'video':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#E37400" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#FFEFE0" />
          <polygon points="10,12 15,14.5 10,17" fill="#FFFFFF" />
        </svg>
      );

    case 'audio':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#A142F4" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#F3E8FD" />
          <circle cx="10" cy="16" r="1.8" fill="#FFFFFF" />
          <rect x="11.5" y="11" width="1.2" height="5" fill="#FFFFFF" />
          <circle cx="13" cy="11" r="1.5" fill="#FFFFFF" />
        </svg>
      );

    case 'code':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#00897B" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#E0F2F1" />
          <text x="12" y="16" fill="#FFFFFF" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="middle">&lt;&gt;</text>
        </svg>
      );

    case 'archive':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#6D4C41" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#D7CCC8" />
          <rect x="11" y="12" width="2" height="4" fill="#FFD54F" />
        </svg>
      );

    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#757575" />
          <path d="M14 3L20 9H15C14.4477 9 14 8.55228 14 8V3Z" fill="#E0E0E0" />
          <line x1="7" y1="13" x2="15" y2="13" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="7" y1="16" x2="13" y2="16" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
  }
}
