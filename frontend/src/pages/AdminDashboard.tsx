import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useAppContext } from '../App';
import { offlineService } from '../services/offlineService';
// import type { UserActivity } from '../types'; // Unused for now

const AdminDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, logout, activities, warnUser, suspendUser, reactivateUser, isUserSuspended, getWarnings } = useAuth();
  const { isOnline, queuedCount } = useAppContext();
  
  const [verificationHistory, setVerificationHistory] = useState<any[]>([]);
  const [queuedRequests, setQueuedRequests] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'activities' | 'verifications' | 'queued' | 'analytics'>('activities');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [historyData, queuedData] = await Promise.all([
        offlineService.getVerificationHistory(),
        offlineService.getQueuedRequests()
      ]);
      
      setVerificationHistory(historyData);
      setQueuedRequests(queuedData);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'login': return '🔑';
      case 'logout': return '🚪';
      case 'upload': return '📁';
      case 'verify': return '🔍';
      default: return '📋';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'login': return 'text-green-600 bg-green-50';
      case 'logout': return 'text-red-600 bg-red-50';
      case 'upload': return 'text-blue-600 bg-blue-50';
      case 'verify': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getAnalytics = () => {
    const totalActivities = activities.length;
    const uniqueUsers = new Set(activities.map(a => a.userId)).size;
    const verificationAttempts = activities.filter(a => a.action === 'verify').length;
    const uploads = activities.filter(a => a.action === 'upload').length;
    const logins = activities.filter(a => a.action === 'login').length;
    
    return {
      totalActivities,
      uniqueUsers,
      verificationAttempts,
      uploads,
      logins,
      queuedCount
    };
  };

  const analytics = getAnalytics();

  const renderActivities = () => {
    // Show only user logins/logouts (exclude admin login/logout), keep all other activities as-is
    const filtered = activities.filter(a => {
      const isAuthEvent = a.action === 'login' || a.action === 'logout';
      const isAdminAuth = isAuthEvent && typeof a.details === 'string' && a.details.toLowerCase().includes('as admin');
      return !isAdminAuth; // drop admin login/logout entries
    });

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-800">Recent User Activities</h3>
          <span className="text-sm text-gray-500">{filtered.length} total activities</span>
        </div>
        
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-4">📊</div>
            <p>No user activities yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.slice(0, 50).map((activity) => (
              <div key={activity.id} className="bg-white rounded-lg border p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm ${getActionColor(activity.action)}`}>
                      {getActionIcon(activity.action)}
                    </span>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-800">{activity.userName}</span>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm capitalize font-medium text-gray-600">{activity.action}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{activity.details}</p>
                      {activity.data && (
                        <div className="text-xs text-gray-500 mt-2 bg-gray-50 rounded p-2">
                          <pre className="whitespace-pre-wrap">{JSON.stringify(activity.data, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className="text-xs text-gray-500 whitespace-nowrap">{formatTimestamp(activity.timestamp)}</span>
                    <div className="flex items-center space-x-2">
                      <button onClick={() => warnUser(activity.userId, activity.userName)} className="px-2 py-1 text-xs rounded bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Warn</button>
                      {isUserSuspended(activity.userId) ? (
                        <button onClick={() => reactivateUser(activity.userId, activity.userName)} className="px-2 py-1 text-xs rounded bg-green-100 text-green-800 hover:bg-green-200">Reactivate</button>
                      ) : (
                        <button onClick={() => suspendUser(activity.userId, activity.userName)} className="px-2 py-1 text-xs rounded bg-red-100 text-red-800 hover:bg-red-200">Suspend</button>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500">Warnings: {getWarnings(activity.userId)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderVerifications = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Verification History</h3>
        <span className="text-sm text-gray-500">{verificationHistory.length} verifications</span>
      </div>
      
      {verificationHistory.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">🏛️</div>
          <p>No verifications completed yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {verificationHistory.map((item: any) => (
            <div key={item.id} className="bg-white rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      item.result === 'authentic' ? 'bg-green-100 text-green-800' :
                      item.result === 'invalid' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {item.result === 'authentic' ? '✅' : item.result === 'invalid' ? '❌' : '⚠️'} {item.result}
                    </span>
                    {item.processedOffline && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        📱 Offline
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm"><strong>Certificate ID:</strong> {item.certificateId}</p>
                    <p className="text-sm"><strong>Student:</strong> {item.studentName}</p>
                    <p className="text-sm"><strong>Roll Number:</strong> {item.rollNumber}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {formatTimestamp(item.timestamp)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderQueued = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Queued Requests</h3>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center w-2 h-2 rounded-full ${isOnline ? 'bg-green-400' : 'bg-red-400'}`}></span>
          <span className="text-sm text-gray-500">{isOnline ? 'Online' : 'Offline'} • {queuedRequests.length} queued</span>
        </div>
      </div>
      
      {queuedRequests.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">✅</div>
          <p>No requests in queue</p>
          <p className="text-sm mt-2">All requests have been processed</p>
        </div>
      ) : (
        <div className="space-y-2">
          {queuedRequests.map((request: any) => (
            <div key={request.id} className="bg-white rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      ⏳ Pending
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm"><strong>Certificate ID:</strong> {request.certificateId}</p>
                    <p className="text-sm"><strong>Student:</strong> {request.studentName}</p>
                    <p className="text-sm"><strong>Roll Number:</strong> {request.rollNumber}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  Queued: {formatTimestamp(request.timestamp)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">System Analytics</h3>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                <span className="text-blue-600 font-semibold">📊</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Activities</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.totalActivities}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                <span className="text-green-600 font-semibold">👥</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Users</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.uniqueUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-md flex items-center justify-center">
                <span className="text-purple-600 font-semibold">🔍</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Verifications</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.verificationAttempts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-indigo-100 rounded-md flex items-center justify-center">
                <span className="text-indigo-600 font-semibold">📁</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">File Uploads</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.uploads}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-100 rounded-md flex items-center justify-center">
                <span className="text-yellow-600 font-semibold">🔑</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">User Logins</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.logins}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-red-100 rounded-md flex items-center justify-center">
                <span className="text-red-600 font-semibold">⏳</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Queued Requests</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.queuedCount}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-gray-600">Loading admin dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-800">
                👑 {t('adminDashboard', 'Admin Dashboard')}
              </h1>
              <p className="text-sm text-gray-600">
                Welcome, {user?.name || user?.email}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
              >
                {t('logout', 'Logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex space-x-1 bg-white rounded-lg shadow-sm p-1 mb-8">
          {[
            { id: 'activities', label: 'User Activities', icon: '👥' },
            { id: 'verifications', label: 'Verifications', icon: '🏛️' },
            { id: 'queued', label: 'Queued', icon: '⏳' },
            { id: 'analytics', label: 'Analytics', icon: '📊' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-gray-50 rounded-lg p-6">
          {activeTab === 'activities' && renderActivities()}
          {activeTab === 'verifications' && renderVerifications()}
          {activeTab === 'queued' && renderQueued()}
          {activeTab === 'analytics' && renderAnalytics()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;