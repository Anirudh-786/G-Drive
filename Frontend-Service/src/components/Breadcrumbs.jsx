import React from 'react';
import { ChevronRight, HardDrive } from 'lucide-react';

export default function Breadcrumbs({ breadcrumbs, onNavigate, activeTab }) {
  if (activeTab === 'starred') {
    return (
      <div className="breadcrumbs-container">
        <span>Starred Items</span>
      </div>
    );
  }

  if (activeTab === 'trash') {
    return (
      <div className="breadcrumbs-container">
        <span>Trash Bin</span>
      </div>
    );
  }

  return (
    <div className="breadcrumbs-container">
      <span className="crumb-item" onClick={() => onNavigate(null)}>
        My Drive
      </span>
      {breadcrumbs.map((crumb, idx) => (
        <React.Fragment key={crumb.id || idx}>
          <ChevronRight size={16} className="crumb-separator" />
          <span className="crumb-item" onClick={() => onNavigate(crumb.id)}>
            {crumb.name}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
