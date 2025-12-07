import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
// import QrScanner from 'qr-scanner'; // Commented out until QR functionality is implemented
import './Upload.css';
import { useAppContext } from '../App';
import { offlineService } from '../services/offlineService';
import type { CertificateData, VerificationResponse } from '../types';

const Upload = () => {
  const { t } = useTranslation();
  const { isOnline } = useAppContext();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'upload' | 'manual' | 'qr'>('upload');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState<string>('');
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Manual entry state
  const [formData, setFormData] = useState<CertificateData>({
    certificateId: '',
    studentName: '',
    rollNumber: '',
  });
  
  // QR scanner state
  // QR scanning functionality - to be implemented later
  // const [isScanning, setIsScanning] = useState(false);
  // const videoRef = useRef<HTMLVideoElement>(null);
  // const qrScannerRef = useRef<QrScanner | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        setSelectedFile(file);
        setError('');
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
        // For demo purposes, we'll just include file info
        submissionData.fileData = `data:${selectedFile.type};name=${selectedFile.name}`;
        
        // If manual fields are empty, try to extract from filename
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

      if (isOnline) {
        // For demo purposes, simulate API response
        const mockResponse = {
          result: Math.random() > 0.5 ? 'authentic' : (Math.random() > 0.5 ? 'invalid' : 'unverifiable'),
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

  const renderResult = () => {
    if (!result) return null;
    
    const statusClass = result.status === 'authentic' ? 'success' : 
                       result.status === 'invalid' ? 'error' : 'warning';
    const statusIcon = result.status === 'authentic' ? '✅' : 
                      result.status === 'invalid' ? '❌' : '⚠️';

    return (
      <div className={`result-section ${statusClass}`}>
        <div className="result-header">
          <span className="result-icon">{statusIcon}</span>
          <h3>{t('verificationResult')}</h3>
        </div>
        <div className="result-content">
          <p className="result-status">
            <strong>{t(result.status)}</strong>
          </p>
          <p className="result-message">{result.message}</p>
          <p className="result-timestamp">
            {t('verifiedOn', 'Verified on')}: {new Date(result.timestamp).toLocaleString()}
          </p>
          
          {result.details && (
            <div className="result-details">
              <h4>{t('additionalDetails', 'Additional Details')}</h4>
              {result.details.institution && (
                <p><strong>{t('institution', 'Institution')}:</strong> {result.details.institution}</p>
              )}
              {result.details.course && (
                <p><strong>{t('course', 'Course')}:</strong> {result.details.course}</p>
              )}
              {result.details.graduationDate && (
                <p><strong>{t('graduationDate', 'Graduation Date')}:</strong> {result.details.graduationDate}</p>
              )}
              {result.details.grade && (
                <p><strong>{t('grade', 'Grade')}:</strong> {result.details.grade}</p>
              )}
            </div>
          )}
        </div>
        
        <div className="result-actions">
          <button
            type="button"
            onClick={resetForm}
            className="secondary-button"
          >
            {t('verifyAnother', 'Verify Another')}
          </button>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="primary-button"
          >
            {t('viewHistory', 'View History')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="upload-page">
      <div className="page-header">
        <h1>{t('uploadCertificate')}</h1>
        <p>{t('uploadPageDescription', 'Choose a method to verify your certificate')}</p>
        
        {!isOnline && (
          <div className="offline-notice">
            <span className="offline-icon">⚠️</span>
            <span>{t('offlineMessage')}</span>
          </div>
        )}
      </div>

      {!result && (
        <>
          <div className="tab-navigation">
            <button
              className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => setActiveTab('upload')}
            >
              📄 {t('uploadCertificate')}
            </button>
            <button
              className={`tab-button ${activeTab === 'manual' ? 'active' : ''}`}
              onClick={() => setActiveTab('manual')}
            >
              ✏️ {t('manualEntry')}
            </button>
            <button
              className={`tab-button ${activeTab === 'qr' ? 'active' : ''}`}
              onClick={() => setActiveTab('qr')}
            >
              📱 {t('scanQR')}
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'upload' && (
              <div className="upload-section">
                <div className="file-drop-zone">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="file-input"
                  />
                  {selectedFile ? (
                    <div className="file-info">
                      <div className="file-icon">📄</div>
                      <div className="file-details">
                        <p className="file-name">{selectedFile.name}</p>
                        <p className="file-size">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                  ) : (
                    <div className="drop-zone-content">
                      <div className="upload-icon">📁</div>
                      <p className="upload-text">{t('uploadDescription')}</p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="upload-button"
                      >
                        Select File
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="manual-fields">
                  <h3>{t('additionalInfo') || 'Additional Information'}</h3>
                  <div className="form-group">
                    <label htmlFor="upload-cert-id">{t('certificateId')}</label>
                    <input
                      id="upload-cert-id"
                      name="certificateId"
                      type="text"
                      value={formData.certificateId}
                      onChange={handleInputChange}
                      placeholder={t('certificateIdPlaceholder', 'Enter certificate ID')}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="upload-student-name">{t('studentName')}</label>
                    <input
                      id="upload-student-name"
                      name="studentName"
                      type="text"
                      value={formData.studentName}
                      onChange={handleInputChange}
                      placeholder={t('studentNamePlaceholder', 'Enter student name')}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="upload-roll-number">{t('rollNumber')}</label>
                    <input
                      id="upload-roll-number"
                      name="rollNumber"
                      type="text"
                      value={formData.rollNumber}
                      onChange={handleInputChange}
                      placeholder={t('rollNumberPlaceholder', 'Enter roll number')}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'manual' && (
              <div className="manual-section">
                <div className="form-group">
                  <label htmlFor="manual-cert-id">{t('certificateId')} *</label>
                  <input
                    id="manual-cert-id"
                    name="certificateId"
                    type="text"
                    value={formData.certificateId}
                    onChange={handleInputChange}
                    placeholder={t('certificateIdPlaceholder', 'Enter certificate ID')}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="manual-student-name">{t('studentName')} *</label>
                  <input
                    id="manual-student-name"
                    name="studentName"
                    type="text"
                    value={formData.studentName}
                    onChange={handleInputChange}
                    placeholder={t('studentNamePlaceholder', 'Enter student name')}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="manual-roll-number">{t('rollNumber')} *</label>
                  <input
                    id="manual-roll-number"
                    name="rollNumber"
                    type="text"
                    value={formData.rollNumber}
                    onChange={handleInputChange}
                    placeholder={t('rollNumberPlaceholder', 'Enter roll number')}
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === 'qr' && (
              <div className="qr-section">
                <div className="qr-scanner-container">
                  <div className="qr-placeholder">
                    <div className="qr-icon">📱</div>
                    <p>{t('qrScannerDemo', 'QR Scanner (Demo - manually enter data below)')}</p>
                  </div>
                </div>
                <div className="manual-section">
                  <p className="demo-note">{t('qrDemoNote', 'For demo purposes, please enter certificate details manually:')}</p>
                  <div className="form-group">
                    <label htmlFor="qr-cert-id">{t('certificateId')} *</label>
                    <input
                      id="qr-cert-id"
                      name="certificateId"
                      type="text"
                      value={formData.certificateId}
                      onChange={handleInputChange}
                      placeholder={t('certificateIdPlaceholder') || 'Enter certificate ID'}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="qr-student-name">{t('studentName')} *</label>
                    <input
                      id="qr-student-name"
                      name="studentName"
                      type="text"
                      value={formData.studentName}
                      onChange={handleInputChange}
                      placeholder={t('studentNamePlaceholder') || 'Enter student name'}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="qr-roll-number">{t('rollNumber')} *</label>
                    <input
                      id="qr-roll-number"
                      name="rollNumber"
                      type="text"
                      value={formData.rollNumber}
                      onChange={handleInputChange}
                      placeholder={t('rollNumberPlaceholder') || 'Enter roll number'}
                      required
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">❌</span>
              <span>{error}</span>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              onClick={resetForm}
              className="secondary-button"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="primary-button"
            >
              {loading ? t('loading') : t('submit')}
            </button>
          </div>
        </>
      )}

      {renderResult()}
    </div>
  );
};

export default Upload;