import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { offlineService } from '../services/offlineService';
import { useAppContext } from '../App';
import type { HistoryItem, QueuedRequest } from '../types';
import './History.css';

const History = () => {
  const { t } = useTranslation();
  const { isOnline, queuedCount } = useAppContext();
  
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [queuedRequests, setQueuedRequests] = useState<QueuedRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'history' | 'queued'>('history');

  useEffect(() => {
    loadData();
  }, [queuedCount]); // Reload when queued count changes

  const loadData = async () => {
    try {
      setLoading(true);
      const [historyData, queuedData] = await Promise.all([
        offlineService.getVerificationHistory(),
        offlineService.getQueuedRequests()
      ]);
      
      setHistory(historyData as HistoryItem[]);
      setQueuedRequests(queuedData.filter(req => req.status === 'pending') as QueuedRequest[]);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (window.confirm(t('confirmClearHistory') || 'Are you sure you want to clear all history?')) {
      try {
        await offlineService.clearHistory();
        setHistory([]);
      } catch (error) {
        console.error('Error clearing history:', error);
      }
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'authentic': return '✅';
      case 'invalid': return '❌';
      case 'unverifiable': return '⚠️';
      default: return '❓';
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'authentic': return 'success';
      case 'invalid': return 'error';
      case 'unverifiable': return 'warning';
      default: return 'neutral';
    }
  };

  const renderHistoryTab = () => (
    <div className="history-content">
      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>{t('noHistory')}</h3>
          <p>{t('noHistoryDescription', 'No verification history found. Start by verifying a certificate.')}</p>
        </div>
      ) : (
        <>
          <div className="history-header">
            <h2>{t('verificationHistory')}</h2>
            <button
              onClick={clearHistory}
              className="clear-history-btn"
              type="button"
            >
              🗑️ {t('clearHistory', 'Clear History')}
            </button>
          </div>
          
          <div className="history-list">
            {history.map((item) => (
              <div key={item.id} className={`history-item ${getStatusClass(item.result)}`}>
                <div className="item-header">
                  <div className="status-indicator">
                    <span className="status-icon">{getStatusIcon(item.result)}</span>
                    <span className="status-text">{t(item.result)}</span>
                  </div>
                  <div className="item-date">{formatDate(item.timestamp)}</div>
                </div>
                
                <div className="item-details">
                  <div className="detail-row">
                    <span className="detail-label">{t('certificateId')}:</span>
                    <span className="detail-value">{item.certificateId}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">{t('studentName')}:</span>
                    <span className="detail-value">{item.studentName}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">{t('rollNumber')}:</span>
                    <span className="detail-value">{item.rollNumber}</span>
                  </div>
                </div>
                
                {item.processedOffline && (
                  <div className="offline-badge">
                    📱 {t('processedOffline') || 'Processed Offline'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  const renderQueuedTab = () => (
    <div className="queued-content">
      {queuedRequests.length === 0 ? (
        <div className="empty-state">
              <div className="empty-icon">✅</div>
          <h3>{t('noQueuedRequests', 'No Queued Requests')}</h3>
          <p>
            {isOnline 
              ? (t('noQueuedOnline') || 'All requests have been processed.')
              : (t('noQueuedOffline') || 'No requests are currently queued. New verifications will be queued when offline.')
            }
          </p>
        </div>
      ) : (
        <>
          <div className="queued-header">
            <h2>{t('queuedVerifications')}</h2>
            <div className="queue-status">
              <span className={`status-dot ${isOnline ? 'online' : 'offline'}`}></span>
              <span>
                {isOnline 
                  ? t('processingQueue', 'Processing queue...')
                  : t('waitingOnline', 'Waiting for connection...')
                }
              </span>
            </div>
          </div>
          
          <div className="queued-list">
            {queuedRequests.map((request) => (
              <div key={request.id} className="queued-item">
                <div className="item-header">
                  <div className="status-indicator">
                    <span className="status-icon">⏳</span>
                    <span className="status-text">{t('pending') || 'Pending'}</span>
                  </div>
                  <div className="item-date">{formatDate(request.timestamp)}</div>
                </div>
                
                <div className="item-details">
                  <div className="detail-row">
                    <span className="detail-label">{t('certificateId')}:</span>
                    <span className="detail-value">{request.certificateId}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">{t('studentName')}:</span>
                    <span className="detail-value">{request.studentName}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">{t('rollNumber')}:</span>
                    <span className="detail-value">{request.rollNumber}</span>
                  </div>
                </div>
                
                <div className="queue-info">
                  {t('willProcessWhenOnline', 'Will be processed when connection is restored')}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="history-page">
        <div className="loading-state">
          <div className="loading-spinner">⏳</div>
          <p>{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      <div className="page-header">
        <h1>{t('verificationHistory')}</h1>
        <p>{t('historyDescription', 'View your verification history and manage queued requests')}</p>
        
        {!isOnline && queuedRequests.length > 0 && (
          <div className="offline-notice">
            <span className="offline-icon">⚠️</span>
            <span>
              {t('queuedRequestsNotice') || `${queuedRequests.length} requests queued for processing when online`}
            </span>
          </div>
        )}
      </div>

      <div className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          📋 {t('history')} ({history.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'queued' ? 'active' : ''}`}
          onClick={() => setActiveTab('queued')}
        >
          ⏳ {t('queued', 'Queued')} ({queuedRequests.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'history' && renderHistoryTab()}
        {activeTab === 'queued' && renderQueuedTab()}
      </div>
    </div>
  );
};

export default History;