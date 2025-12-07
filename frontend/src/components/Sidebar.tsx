import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useAppContext } from '../App';
import './Sidebar.css';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { isOnline, queuedCount } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const getMenuItems = () => {
    const items = [];
    
    if (user?.role === 'admin') {
      items.push(
        {
          path: '/admin-dashboard',
          label: t('adminDashboard', 'Admin Dashboard'),
          icon: 'bi-speedometer2',
          color: 'text-primary'
        },
        {
          path: '/history',
          label: t('history') || 'History',
          icon: 'bi-clock-history',
          color: 'text-info'
        },
        {
          path: '/about',
          label: 'About Us',
          icon: 'bi-info-circle',
          color: 'text-secondary'
        }
      );
    } else {
      items.push(
        {
          path: '/user-dashboard',
          label: t('userDashboard', 'User Dashboard'),
          icon: 'bi-house',
          color: 'text-primary'
        },
        {
          path: '/upload',
          label: t('upload', 'Upload'),
          icon: 'bi-cloud-upload',
          color: 'text-success'
        },
        {
          path: '/history',
          label: t('history') || 'History',
          icon: 'bi-clock-history',
          color: 'text-info'
        },
        {
          path: '/about',
          label: 'About Us',
          icon: 'bi-info-circle',
          color: 'text-secondary'
        }
      );
    }
    
    return items;
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-header">
        <div className="d-flex align-items-center">
          <div className="logo-icon">
            <i className="bi bi-shield-check text-primary"></i>
          </div>
          {!collapsed && (
            <div className="logo-text">
              <h5 className="mb-0 text-dark fw-bold">AVA</h5>
              <small className="text-muted">Authenticity</small>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <ul className="nav flex-column">
          {getMenuItems().map((item) => (
            <li key={item.path} className="nav-item">
              <Link
                to={item.path}
                className={`nav-link d-flex align-items-center ${
                  isActive(item.path) ? 'active' : ''
                }`}
              >
                <i className={`${item.icon} ${item.color} sidebar-icon`}></i>
                {!collapsed && <span className="nav-text">{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>

        {/* Divider */}
        <hr className="sidebar-divider" />


        {/* User Section */}
        <div className="sidebar-user mt-auto">
          <div className="user-card">
            <div className="d-flex align-items-center">
              <div className="user-avatar">
                <i className={`bi ${user?.role === 'admin' ? 'bi-person-gear' : 'bi-person'} text-light`}></i>
              </div>
              {!collapsed && (
                <div className="user-info">
                  <div className="user-name">{user?.name || user?.email}</div>
                  <div className="user-role">{user?.role}</div>
                </div>
              )}
              {!collapsed && (
                <button
                  onClick={handleLogout}
                  className="btn btn-sm btn-outline-light ms-auto logout-btn"
                  title={t('logout', 'Logout')}
                >
                  <i className="bi bi-box-arrow-right"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={onToggle}
        className="sidebar-toggle btn btn-light"
        title={collapsed ? 'Expand' : 'Collapse'}
      >
        <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
      </button>
    </div>
  );
};

export default Sidebar;