import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '../App';
import { useAuth } from '../contexts/AuthContext';

const Home: React.FC = () => {
  const { t } = useTranslation();
  const { isOnline, queuedCount } = useAppContext();
  const { user } = useAuth();

  return (
    <div className="py-4">
      {/* Hero Section */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="dashboard-card text-center">
            <div className="card-body py-5">
              <div className="mb-4">
                <i className="bi bi-shield-check text-primary" style={{ fontSize: '4rem' }}></i>
              </div>
              <h1 className="display-4 fw-bold text-primary mb-3">
                Authenticity Validator Academia
              </h1>
              <p className="lead text-muted mb-4">
                Secure, Fast, and Reliable Certificate Verification System for Academic Institutions
              </p>
              
              {!isOnline && (
                <div className="alert alert-warning d-inline-flex align-items-center mb-4">
                  <i className="bi bi-wifi-off me-2"></i>
                  <div className="text-start">
                    <strong>Offline Mode</strong><br />
                    <small>Some features may be limited. Verifications will be queued for processing.</small>
                    {queuedCount > 0 && (
                      <div className="mt-1">
                        <span className="badge bg-warning text-dark">{queuedCount} queued</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="d-flex gap-3 justify-content-center flex-wrap">
                <Link to={user?.role === 'admin' ? '/admin-dashboard' : '/user-dashboard'} className="btn btn-primary btn-lg">
                  <i className="bi bi-search me-2"></i>
                  Start Verification
                </Link>
                <Link to="/history" className="btn btn-outline-primary btn-lg">
                  <i className="bi bi-clock-history me-2"></i>
                  View History
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Features Section */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-2">🚀 Key Features</h2>
            <p className="text-muted">Everything you need for comprehensive certificate verification</p>
          </div>
          <div className="row g-4">
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card h-100 text-center">
                <div className="card-body">
                  <div className="mb-3">
                    <i className="bi bi-cloud-upload text-primary" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h5 className="fw-bold mb-2">File Upload Verification</h5>
                  <p className="text-muted mb-0">Upload PDF or image files of certificates for instant verification with advanced document analysis.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card h-100 text-center">
                <div className="card-body">
                  <div className="mb-3">
                    <i className="bi bi-pencil-square text-success" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h5 className="fw-bold mb-2">Manual Entry</h5>
                  <p className="text-muted mb-0">Enter certificate details manually for quick verification when you have the certificate information.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card h-100 text-center">
                <div className="card-body">
                  <div className="mb-3">
                    <i className="bi bi-qr-code-scan text-info" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h5 className="fw-bold mb-2">QR Code Scanning</h5>
                  <p className="text-muted mb-0">Scan QR codes on modern certificates for instant and accurate verification results.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card h-100 text-center">
                <div className="card-body">
                  <div className="mb-3">
                    <i className="bi bi-lightning-charge text-warning" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h5 className="fw-bold mb-2">Instant Results</h5>
                  <p className="text-muted mb-0">Get verification results in seconds with detailed status information and authenticity reports.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card h-100 text-center">
                <div className="card-body">
                  <div className="mb-3">
                    <i className="bi bi-wifi-off text-secondary" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h5 className="fw-bold mb-2">Offline Support</h5>
                  <p className="text-muted mb-0">Work seamlessly offline with automatic queuing and synchronization when connection is restored.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card h-100 text-center">
                <div className="card-body">
                  <div className="mb-3">
                    <i className="bi bi-translate text-danger" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h5 className="fw-bold mb-2">Multi-language Support</h5>
                  <p className="text-muted mb-0">Available in English, Hindi, and Tamil with easy language switching for global accessibility.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Status Guide */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="dashboard-card">
            <div className="card-header">
              <h4 className="mb-0">
                <i className="bi bi-info-circle me-2"></i>
                Understanding Verification Results
              </h4>
            </div>
            <div className="card-body">
              <div className="row g-4">
                <div className="col-md-4">
                  <div className="d-flex align-items-start">
                    <div className="me-3">
                      <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '2rem' }}></i>
                    </div>
                    <div>
                      <h5 className="text-success fw-bold mb-2">Authentic</h5>
                      <p className="mb-0">Certificate is valid and verified by the issuing institution. All details match official records.</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-start">
                    <div className="me-3">
                      <i className="bi bi-x-circle-fill text-danger" style={{ fontSize: '2rem' }}></i>
                    </div>
                    <div>
                      <h5 className="text-danger fw-bold mb-2">Invalid</h5>
                      <p className="mb-0">Certificate is not valid, may be forged, or has been tampered with. Do not accept this certificate.</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-start">
                    <div className="me-3">
                      <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '2rem' }}></i>
                    </div>
                    <div>
                      <h5 className="text-warning fw-bold mb-2">Unverifiable</h5>
                      <p className="mb-0">Certificate cannot be verified due to insufficient information, system issues, or missing data.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="row">
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="stats-card">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="stats-icon bg-primary bg-opacity-10">
                  <i className="bi bi-shield-check text-primary"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">10K+</div>
                  <div className="stats-label">Verified Certificates</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="stats-card">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="stats-icon bg-success bg-opacity-10">
                  <i className="bi bi-building text-success"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">500+</div>
                  <div className="stats-label">Partner Institutions</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="stats-card">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="stats-icon bg-info bg-opacity-10">
                  <i className="bi bi-clock text-info"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">24/7</div>
                  <div className="stats-label">System Availability</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="stats-card">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="stats-icon bg-warning bg-opacity-10">
                  <i className="bi bi-lightning text-warning"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">&lt;2s</div>
                  <div className="stats-label">Average Response</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;