import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import type { LoginCredentials } from '../types';
import './Login.css';

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: '',
    role: 'user'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!credentials.email || !credentials.password) {
      setError(t('requiredFields', 'Please fill in all fields'));
      setLoading(false);
      return;
    }

    if (!credentials.email.includes('@')) {
      setError(t('invalidEmail', 'Please enter a valid email address'));
      setLoading(false);
      return;
    }

    try {
      const success = await login(credentials);
      if (success) {
        // Redirect based on role
        if (credentials.role === 'admin') {
          navigate('/admin-dashboard');
        } else {
          navigate('/user-dashboard');
        }
      } else {
        setError(t('invalidCredentials', 'Invalid email, password, or role. Please try again.'));
      }
    } catch (err) {
      setError(t('loginError', 'Login failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Clear error when user starts typing
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-shape shape-1"></div>
        <div className="login-shape shape-2"></div>
        <div className="login-shape shape-3"></div>
      </div>
      
      <div className="login-content">
        <div className="login-card">
          {/* Header */}
          <div className="login-header">
            <div className="login-logo">
              <div className="logo-icon">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <path d="M20 2L37 10V30L20 38L3 30V10L20 2Z" stroke="url(#gradient)" strokeWidth="2" fill="url(#gradient)" fillOpacity="0.1"/>
                  <path d="M15 20L18 23L25 16" stroke="url(#gradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#667eea" />
                      <stop offset="100%" stopColor="#764ba2" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
            <h1 className="login-title">
              {t('appTitle', 'Authenticity Validator')}
            </h1>
            <p className="login-subtitle">
              {t('loginToAccount', 'Sign in to your account')}
            </p>
          </div>

          {/* Demo Credentials Info */}
          <div className="demo-credentials">
            <button
              type="button"
              onClick={() => setShowDemoCredentials(!showDemoCredentials)}
              className="demo-toggle"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>
                <path fillRule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 4.42 3.58 8 8 8s8-3.58 8-8c0-4.42-3.58-8-8-8zM8 14A6 6 0 1 1 8 2a6 6 0 0 1 0 12z"/>
              </svg>
              {showDemoCredentials ? 'Hide' : 'Show'} Demo Credentials
            </button>
            {showDemoCredentials && (
              <div className="demo-info">
                <div className="demo-item">
                  <span className="demo-role">Admin:</span> admin@example.com / admin123
                </div>
                <div className="demo-item">
                  <span className="demo-role">User:</span> user@example.com / user123
                </div>
              </div>
            )}
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {/* Choose Role */}
            <div className="input-group role-group">
              <label className="input-label">
                {t('chooseRole', 'Choose Role')}
              </label>
              <div className="role-buttons">
                <button
                  type="button"
                  className={`role-button ${credentials.role === 'user' ? 'active' : ''}`}
                  onClick={() => setCredentials(prev => ({ ...prev, role: 'user' }))}
                  aria-pressed={credentials.role === 'user'}
                >
                  {t('user', 'User')}
                </button>
                <button
                  type="button"
                  className={`role-button ${credentials.role === 'admin' ? 'active' : ''}`}
                  onClick={() => setCredentials(prev => ({ ...prev, role: 'admin' }))}
                  aria-pressed={credentials.role === 'admin'}
                >
                  {t('admin', 'Admin')}
                </button>
              </div>
            </div>

            {/* Email Input */}
            <div className="input-group">
              <label htmlFor="email" className="input-label">
                {t('email', 'Email Address')}
              </label>
              <div className="input-wrapper">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={credentials.email}
                  onChange={handleInputChange}
                  placeholder={t('enterEmail', 'Enter your email')}
                  className="form-input"
                  required
                />
                <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                </svg>
              </div>
            </div>

            {/* Password Input */}
            <div className="input-group">
              <label htmlFor="password" className="input-label">
                {t('password', 'Password')}
              </label>
              <div className="input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={credentials.password}
                  onChange={handleInputChange}
                  placeholder={t('enterPassword', 'Enter your password')}
                  className="form-input password-input"
                  required
                />
                <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"/>
                </svg>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z"/>
                      <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="error-alert">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"/>
                </svg>
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="submit-button"
            >
              {loading ? (
                <>
                  <svg className="loading-spinner" width="20" height="20" viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="50.26548" strokeDashoffset="50.26548">
                      <animate attributeName="stroke-dashoffset" dur="1s" values="50.26548;0;50.26548" repeatCount="indefinite"/>
                      <animate attributeName="stroke-dasharray" dur="1s" values="0 50.26548;25.13274 25.13274;0 50.26548" repeatCount="indefinite"/>
                    </circle>
                  </svg>
                  {t('loggingIn', 'Signing in...')}
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z"/>
                  </svg>
                  {t('login', 'Sign In')}
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="login-footer">
            <p>{t('secureLogin', 'Secure authentication for certificate verification')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;