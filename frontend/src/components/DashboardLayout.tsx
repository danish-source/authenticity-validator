import React, { useState } from 'react';
import Sidebar from './Sidebar';
import './DashboardLayout.css';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleMobileSidebarToggle = () => {
    setSidebarVisible(!sidebarVisible);
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={handleSidebarToggle}
      />
      
      {/* Mobile Sidebar Overlay */}
      {sidebarVisible && (
        <div 
          className="sidebar-overlay d-lg-none"
          onClick={handleMobileSidebarToggle}
        ></div>
      )}

      {/* Main Content Area */}
      <div className={`main-wrapper ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Top Bar for Mobile */}
        <header className="topbar d-lg-none">
          <div className="container-fluid">
            <div className="d-flex align-items-center justify-content-between py-2">
              <button
                className="btn btn-link text-dark p-0"
                onClick={handleMobileSidebarToggle}
              >
                <i className="bi bi-list fs-4"></i>
              </button>
              <h5 className="mb-0 fw-bold text-primary">AVA</h5>
              <div style={{ width: '24px' }}></div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          <div className="container-fluid">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar (shown when visible) */}
      <div className={`mobile-sidebar d-lg-none ${sidebarVisible ? 'show' : ''}`}>
        <Sidebar 
          collapsed={false} 
          onToggle={handleMobileSidebarToggle}
        />
      </div>
    </div>
  );
};

export default DashboardLayout;