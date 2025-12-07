import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useAppContext } from '../App';
import { offlineService } from '../services/offlineService';
import type { CertificateData, VerificationResponse } from '../types';

const UserDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, logout, addActivity, getMyNotifications, markNotificationRead, markAllNotificationsRead } = useAuth();
  const { isOnline } = useAppContext();
  
  const [activeTab, setActiveTab] = useState<'upload' | 'manual'>('upload');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState<string>('');
  
  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const myNotifications = getMyNotifications();
  const unreadCount = myNotifications.filter(n => !n.read).length;
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Manual entry state
  const [formData, setFormData] = useState<CertificateData>({
    certificateId: '',
    studentName: '',
    rollNumber: '',
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        setSelectedFile(file);
        setError('');
        
        // Log file upload activity
        addActivity({
          userId: user?.id || '',
          userName: user?.name || user?.email || 'Unknown User',
          action: 'upload',
          details: `Uploaded file: ${file.name} (${file.type}, ${(file.size / 1024).toFixed(1)}KB)`,
          data: { fileName: file.name, fileType: file.type, fileSize: file.size }
        });
      } else {
        setError(t('invalidFileType', 'Please select a PDF or image file'));
      }
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      let submissionData: CertificateData = { ...formData };
      
      // Handle file upload
      if (activeTab === 'upload' && selectedFile) {
        submissionData.fileData = `data:${selectedFile.type};name=${selectedFile.name}`;
        
        if (!submissionData.certificateId && !submissionData.studentName) {
          const filename = selectedFile.name.replace(/\.[^/.]+$/, '');
          submissionData.certificateId = filename;
        }
      }

      // Validate required fields
      if (!submissionData.certificateId || !submissionData.studentName || !submissionData.rollNumber) {
        setError(t('requiredFields', 'Please fill in all required fields'));
        return;
      }

      // Log verification attempt
      addActivity({
        userId: user?.id || '',
        userName: user?.name || user?.email || 'Unknown User',
        action: 'verify',
        details: `Verification attempt for certificate ID: ${submissionData.certificateId}`,
        data: { certificateId: submissionData.certificateId, method: activeTab }
      });

      if (isOnline) {
        // Simulate verification with mock response
        const mockResponse = {
          result: Math.random() > 0.7 ? 'authentic' : (Math.random() > 0.5 ? 'invalid' : 'unverifiable'),
          message: 'Certificate verification completed',
          details: {
            institution: 'Example University',
            course: 'Computer Science',
            graduationDate: '2023-06-15',
            grade: 'First Class'
          }
        };
        
        const verificationResult: VerificationResponse = {
          status: mockResponse.result as any,
          message: mockResponse.message,
          timestamp: Date.now(),
          details: mockResponse.details
        };
        
        setResult(verificationResult);
        
        // Save to history
        await offlineService.saveVerificationResult({
          certificateId: submissionData.certificateId,
          studentName: submissionData.studentName,
          rollNumber: submissionData.rollNumber,
          result: mockResponse.result as any,
          timestamp: Date.now(),
        });
      } else {
        // Queue for later processing
        await offlineService.queueVerificationRequest(submissionData);
        
        const queuedResult: VerificationResponse = {
          status: 'unverifiable',
          message: t('requestQueued', 'Request queued for processing when online'),
          timestamp: Date.now(),
        };
        
        setResult(queuedResult);
      }
    } catch (err) {
      console.error('Verification error:', err);
      setError(t('verificationError', 'Verification failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setSelectedFile(null);
    setFormData({ certificateId: '', studentName: '', rollNumber: '' });
    setResult(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderResult = () => {
    if (!result) return null;
    
    const getStatusConfig = () => {
      switch (result.status) {
        case 'authentic':
          return {
            alertClass: 'alert-success',
            icon: 'bi-check-circle-fill',
            iconClass: 'text-success',
            badgeClass: 'bg-success'
          };
        case 'invalid':
          return {
            alertClass: 'alert-danger',
            icon: 'bi-x-circle-fill',
            iconClass: 'text-danger',
            badgeClass: 'bg-danger'
          };
        default:
          return {
            alertClass: 'alert-warning',
            icon: 'bi-exclamation-triangle-fill',
            iconClass: 'text-warning',
            badgeClass: 'bg-warning'
          };
      }
    };

    const config = getStatusConfig();

    return (
      <div className="dashboard-card">
        <div className="card-header">
          <div className="d-flex align-items-center">
            <i className={`${config.icon} ${config.iconClass} me-2 fs-4`}></i>
            <h5 className="mb-0">Verification Result</h5>
            <span className={`badge ${config.badgeClass} ms-auto text-uppercase`}>
              {result.status}
            </span>
          </div>
        </div>
        <div className="card-body">
          <div className={`alert ${config.alertClass} mb-4`}>
            <div className="d-flex align-items-start">
              <i className={`${config.icon} me-3 mt-1`}></i>
              <div className="flex-grow-1">
                <h6 className="alert-heading mb-2">{result.message}</h6>
                <p className="mb-1">
                  <small>
                    <i className="bi bi-calendar-event me-1"></i>
                    Verified on: {new Date(result.timestamp).toLocaleString()}
                  </small>
                </p>
              </div>
            </div>
          </div>
          
          {result.details && (
            <div className="row mb-4">
              <div className="col-12">
                <h6 className="mb-3">
                  <i className="bi bi-info-circle me-2"></i>
                  Additional Details
                </h6>
                <div className="row g-3">
                  {result.details.institution && (
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded">
                        <small className="text-muted d-block">Institution</small>
                        <strong>{result.details.institution}</strong>
                      </div>
                    </div>
                  )}
                  {result.details.course && (
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded">
                        <small className="text-muted d-block">Course</small>
                        <strong>{result.details.course}</strong>
                      </div>
                    </div>
                  )}
                  {result.details.graduationDate && (
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded">
                        <small className="text-muted d-block">Graduation Date</small>
                        <strong>{result.details.graduationDate}</strong>
                      </div>
                    </div>
                  )}
                  {result.details.grade && (
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded">
                        <small className="text-muted d-block">Grade</small>
                        <strong>{result.details.grade}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <div className="d-flex gap-2 flex-wrap">
            <button
              onClick={resetForm}
              className="btn btn-outline-primary"
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Verify Another
            </button>
            <button
              onClick={() => navigate('/history')}
              className="btn btn-primary"
            >
              <i className="bi bi-clock-history me-2"></i>
              View History
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="py-4">
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div></div>
        <div className="d-flex gap-2 align-items-center position-relative">
          {!isOnline && (
            <span className="badge bg-warning">Offline Mode</span>
          )}
          <div className="position-relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="btn btn-outline-secondary btn-sm position-relative"
              type="button"
            >
              <i className="bi bi-bell me-1"></i>
              Notifications
              {unreadCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {unreadCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className="card shadow-sm" style={{ position: 'absolute', right: 0, top: '110%', width: '320px', zIndex: 1000 }}>
                <div className="card-header d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">Notifications</span>
                  {unreadCount > 0 && (
                    <button className="btn btn-link btn-sm" onClick={() => markAllNotificationsRead()}>
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="card-body" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {myNotifications.length === 0 ? (
                    <div className="text-muted small">No notifications</div>
                  ) : (
                    myNotifications.slice(0, 20).map((n) => (
                      <div key={n.id} className="d-flex align-items-start mb-3">
                        <span className={`badge me-2 ${n.type === 'warn' ? 'bg-warning' : n.type === 'suspend' ? 'bg-danger' : 'bg-success'}`}
                        style={{ textTransform: 'capitalize' }}>
                          {n.type}
                        </span>
                        <div className="flex-grow-1">
                          <div className="small fw-semibold">{n.title}</div>
                          <div className="small text-muted">{n.message}</div>
                          <div className="small text-muted">{new Date(n.timestamp).toLocaleString()}</div>
                        </div>
                        {!n.read && (
                          <button className="btn btn-sm btn-light ms-2" onClick={() => markNotificationRead(n.id)}>Read</button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => navigate('/history')}
            className="btn btn-outline-primary btn-sm"
          >
            <i className="bi bi-clock-history me-1"></i>
            History
          </button>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="row mb-4">
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="stats-card">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="stats-icon bg-primary bg-opacity-10">
                  <i className="bi bi-shield-check text-primary"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">42</div>
                  <div className="stats-label">Verified Today</div>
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
                  <i className="bi bi-check-circle text-success"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">89%</div>
                  <div className="stats-label">Success Rate</div>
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
                  <i className="bi bi-hourglass-split text-info"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">2.4s</div>
                  <div className="stats-label">Avg Time</div>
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
                  <i className="bi bi-files text-warning"></i>
                </div>
                <div className="ms-3">
                  <div className="stats-value">158</div>
                  <div className="stats-label">Total Processed</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Verification Card */}
      <div className="row">
        <div className="col-12">
          <div className="dashboard-card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0">Certificate Verification</h5>
                <small className="text-muted">Upload or manually enter certificate details for verification</small>
              </div>
              <div className="d-flex align-items-center">
                <i className="bi bi-shield-fill-check text-primary fs-4"></i>
              </div>
            </div>
            <div className="card-body">
              {/* Tabs */}
              <ul className="nav nav-tabs mb-4" role="tablist">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'upload' ? 'active' : ''}`}
                    onClick={() => setActiveTab('upload')}
                    type="button"
                  >
                    <i className="bi bi-cloud-upload me-2"></i>
                    Upload File
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'manual' ? 'active' : ''}`}
                    onClick={() => setActiveTab('manual')}
                    type="button"
                  >
                    <i className="bi bi-pencil-square me-2"></i>
                    Manual Entry
                  </button>
                </li>
              </ul>

              {/* Upload Tab */}
              {activeTab === 'upload' && (
                <div className="tab-pane fade show active">
                  <div className="mb-4">
                    <label className="form-label">Select Certificate File</label>
                    <div className="border-2 border-dashed rounded-3 p-4 text-center position-relative" style={{ borderColor: '#d9dee3' }}>
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileSelect}
                        accept=".pdf,image/*"
                        className="position-absolute w-100 h-100 opacity-0"
                        style={{ cursor: 'pointer' }}
                      />
                      <div className="d-flex flex-column align-items-center">
                        <i className="bi bi-cloud-upload text-primary mb-2" style={{ fontSize: '2rem' }}></i>
                        <h6 className="mb-1">Click to upload or drag and drop</h6>
                        <small className="text-muted">PDF or image files only</small>
                        {selectedFile && (
                          <div className="mt-2 p-2 bg-success bg-opacity-10 rounded-2">
                            <i className="bi bi-check-circle text-success me-1"></i>
                            <small className="text-success">
                              {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)}KB)
                            </small>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {selectedFile && (
                    <div className="row g-3">
                      <div className="col-md-4">
                        <label className="form-label">Certificate ID <small className="text-muted">(optional)</small></label>
                        <input
                          type="text"
                          name="certificateId"
                          value={formData.certificateId}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter certificate ID"
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label">Student Name <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          name="studentName"
                          value={formData.studentName}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter student name"
                          required
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label">Roll Number <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          name="rollNumber"
                          value={formData.rollNumber}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter roll number"
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Manual Entry Tab */}
              {activeTab === 'manual' && (
                <div className="tab-pane fade show active">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <label className="form-label">Certificate ID <span className="text-danger">*</span></label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-card-text"></i>
                        </span>
                        <input
                          type="text"
                          name="certificateId"
                          value={formData.certificateId}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter certificate ID"
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Student Name <span className="text-danger">*</span></label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-person"></i>
                        </span>
                        <input
                          type="text"
                          name="studentName"
                          value={formData.studentName}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter student name"
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Roll Number <span className="text-danger">*</span></label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-hash"></i>
                        </span>
                        <input
                          type="text"
                          name="rollNumber"
                          value={formData.rollNumber}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter roll number"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="alert alert-danger mt-4">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <div className="mt-4 d-grid">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn btn-primary btn-lg"
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Verifying Certificate...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-search me-2"></i>
                      Verify Certificate
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="row mt-4">
          <div className="col-12">
            {renderResult()}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;