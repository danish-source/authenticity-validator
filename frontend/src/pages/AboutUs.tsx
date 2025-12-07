import React from 'react';
import { useTranslation } from 'react-i18next';

const AboutUs: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="py-4">
      {/* Hero Section */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="dashboard-card text-center">
            <div className="card-body py-5">
              <div className="mb-4">
                <i className="bi bi-people-fill text-primary" style={{ fontSize: '4rem' }}></i>
              </div>
              <h1 className="display-4 fw-bold text-primary mb-3">About Us</h1>
              <p className="lead text-muted mb-0">
                Dedicated to ensuring the authenticity and integrity of academic credentials across the nation
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="row mb-5">
        <div className="col-md-6 mb-4">
          <div className="dashboard-card h-100">
            <div className="card-body">
              <div className="d-flex align-items-center mb-3">
                <i className="bi bi-bullseye text-primary me-3" style={{ fontSize: '2rem' }}></i>
                <h3 className="fw-bold mb-0">Our Mission</h3>
              </div>
              <p className="text-muted mb-0">
                To provide a secure, reliable, and efficient certificate verification system that helps 
                academic institutions, employers, and individuals verify the authenticity of educational 
                credentials, thereby reducing fraud and maintaining trust in academic achievements.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="dashboard-card h-100">
            <div className="card-body">
              <div className="d-flex align-items-center mb-3">
                <i className="bi bi-eye text-success me-3" style={{ fontSize: '2rem' }}></i>
                <h3 className="fw-bold mb-0">Our Vision</h3>
              </div>
              <p className="text-muted mb-0">
                To become the national standard for academic certificate verification, creating a nation 
                where educational credentials are widely trusted, easily verifiable, and secure 
                from tampering or forgery.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What We Do */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="mb-0">
                <i className="bi bi-gear-fill me-2"></i>
                What We Do
              </h3>
            </div>
            <div className="card-body">
              <div className="row g-4">
                <div className="col-lg-4 col-md-6">
                  <div className="text-center">
                    <i className="bi bi-shield-check text-primary mb-3" style={{ fontSize: '2.5rem' }}></i>
                    <h5 className="fw-bold mb-2">Certificate Verification</h5>
                    <p className="text-muted mb-0">
                      Advanced verification algorithms to authenticate academic certificates and detect forgeries.
                    </p>
                  </div>
                </div>
                <div className="col-lg-4 col-md-6">
                  <div className="text-center">
                    <i className="bi bi-database text-success mb-3" style={{ fontSize: '2.5rem' }}></i>
                    <h5 className="fw-bold mb-2">Secure Database</h5>
                    <p className="text-muted mb-0">
                      Maintain a secure database of verified certificates with encrypted storage and access controls.
                    </p>
                  </div>
                </div>
                <div className="col-lg-4 col-md-6">
                  <div className="text-center">
                    <i className="bi bi-geo text-info mb-3" style={{ fontSize: '2.5rem' }}></i>
                    <h5 className="fw-bold mb-2">Nationwide Access</h5>
                    <p className="text-muted mb-0">
                      24/7 access to verification services across the nation with multi-language support.
                    </p>
                  </div>
                </div>
                <div className="col-lg-4 col-md-6">
                  <div className="text-center">
                    <i className="bi bi-lightning text-warning mb-3" style={{ fontSize: '2.5rem' }}></i>
                    <h5 className="fw-bold mb-2">Fast Processing</h5>
                    <p className="text-muted mb-0">
                      Lightning-fast verification results in under 2 seconds with comprehensive reports.
                    </p>
                  </div>
                </div>
                <div className="col-lg-4 col-md-6">
                  <div className="text-center">
                    <i className="bi bi-lock text-danger mb-3" style={{ fontSize: '2.5rem' }}></i>
                    <h5 className="fw-bold mb-2">Security First</h5>
                    <p className="text-muted mb-0">
                      Bank-level security with encryption, secure APIs, and compliance with data protection laws.
                    </p>
                  </div>
                </div>
                <div className="col-lg-4 col-md-6">
                  <div className="text-center">
                    <i className="bi bi-headset text-secondary mb-3" style={{ fontSize: '2.5rem' }}></i>
                    <h5 className="fw-bold mb-2">24/7 Support</h5>
                    <p className="text-muted mb-0">
                      Round-the-clock technical support and customer service for all verification needs.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
};

export default AboutUs;