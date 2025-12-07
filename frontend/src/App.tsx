import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './i18n';
import './App.css';
import { offlineService } from './services/offlineService';
import type { AppContextType, Language } from './types';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import Upload from './pages/Upload';
import History from './pages/History';
import AboutUs from './pages/AboutUs';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

function App() {
  const { i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState<Language>(
    (i18n.language as Language) || 'en'
  );
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queuedCount, setQueuedCount] = useState(0);

  useEffect(() => {
    const updateQueuedCount = async () => {
      const count = await offlineService.getQueuedCount();
      setQueuedCount(count);
    };

    const unsubscribe = offlineService.onOnlineStatusChange((online) => {
      setIsOnline(online);
      if (online) {
        // Refresh queued count when back online
        setTimeout(updateQueuedCount, 1000);
      }
    });

    updateQueuedCount();
    
    return unsubscribe;
  }, []);

  const setLanguage = (lang: Language) => {
    setCurrentLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const contextValue: AppContextType = {
    currentLanguage,
    setLanguage,
    isOnline,
    queuedCount,
  };

  return (
    <AuthProvider>
      <AppContext.Provider value={contextValue}>
        <Router>
          <AppContent />
        </Router>
      </AppContext.Provider>
    </AuthProvider>
  );
};

// Separate component to access auth context
const AppContent = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="app">
        <main className="main-content full-height">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <Routes>
        {/* Protected routes */}
        <Route path="/user-dashboard" element={
          <ProtectedRoute requiredRole="user">
            <UserDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin-dashboard" element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />
        
        {/* Legacy routes - accessible to authenticated users */}
        <Route path="/" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        
        <Route path="/upload" element={
          <ProtectedRoute>
            <Upload />
          </ProtectedRoute>
        } />
        
        <Route path="/history" element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        } />
        
        <Route path="/about" element={
          <ProtectedRoute>
            <AboutUs />
          </ProtectedRoute>
        } />
        
        {/* Redirect root to appropriate dashboard if authenticated */}
        <Route path="*" element={
          <Navigate to={user?.role === 'admin' ? '/admin-dashboard' : '/user-dashboard'} replace />
        } />
      </Routes>
    </DashboardLayout>
  );
}

export default App;
