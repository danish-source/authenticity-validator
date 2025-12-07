import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, LoginCredentials, UserActivity, AuthContextType, UserNotification } from '../types';

// Mock users for demo purposes
const MOCK_USERS = [
  { id: '1', email: 'admin@example.com', password: 'admin123', role: 'admin' as const, name: 'Admin User' },
  { id: '2', email: 'user@example.com', password: 'user123', role: 'user' as const, name: 'Regular User' },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [suspendedUserIds, setSuspendedUserIds] = useState<string[]>([]);
  const [warningsMap, setWarningsMap] = useState<Record<string, number>>({});
  const [notifications, setNotifications] = useState<UserNotification[]>([]);

  // Load user, activities and admin state from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('auth_user');
    const savedActivities = localStorage.getItem('user_activities');
    const savedSuspended = localStorage.getItem('suspended_users');
    const savedWarnings = localStorage.getItem('user_warnings');
    const savedNotifications = localStorage.getItem('user_notifications');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    if (savedActivities) {
      setActivities(JSON.parse(savedActivities));
    }

    if (savedSuspended) {
      setSuspendedUserIds(JSON.parse(savedSuspended));
    }

    if (savedWarnings) {
      setWarningsMap(JSON.parse(savedWarnings));
    }

    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
  }, []);

  // Persist to localStorage when values change
  useEffect(() => {
    localStorage.setItem('user_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('suspended_users', JSON.stringify(suspendedUserIds));
  }, [suspendedUserIds]);

  useEffect(() => {
    localStorage.setItem('user_warnings', JSON.stringify(warningsMap));
  }, [warningsMap]);

  useEffect(() => {
    localStorage.setItem('user_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const foundUser = MOCK_USERS.find(
      u => u.email === credentials.email && 
           u.password === credentials.password && 
           u.role === credentials.role
    );

    if (foundUser) {
      // Block login if user is suspended
      if (suspendedUserIds.includes(foundUser.id)) {
        return false;
      }

      const authenticatedUser: User = {
        id: foundUser.id,
        email: foundUser.email,
        role: foundUser.role,
        name: foundUser.name,
      };

      setUser(authenticatedUser);
      localStorage.setItem('auth_user', JSON.stringify(authenticatedUser));

      // Log the login activity
      addActivity({
        userId: authenticatedUser.id,
        userName: authenticatedUser.name || authenticatedUser.email,
        action: 'login',
        details: `User logged in as ${authenticatedUser.role}`,
      });

      return true;
    }

    return false;
  };

  const logout = () => {
    if (user) {
      // Log the logout activity before clearing user
      addActivity({
        userId: user.id,
        userName: user.name || user.email,
        action: 'logout',
        details: `User logged out`,
      });
    }

    setUser(null);
    localStorage.removeItem('auth_user');
  };

  const addActivity = (activity: Omit<UserActivity, 'id' | 'timestamp'>) => {
    const newActivity: UserActivity = {
      ...activity,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };

    setActivities(prev => [newActivity, ...prev]);
  };

  // Admin controls
  const isUserSuspended = (userId: string) => suspendedUserIds.includes(userId);

  const getWarnings = (userId: string) => warningsMap[userId] || 0;

  const addUserNotification = (payload: Omit<UserNotification, 'id' | 'timestamp' | 'read'>) => {
    const n: UserNotification = {
      ...payload,
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      timestamp: Date.now(),
      read: false,
    };
    setNotifications(prev => [n, ...prev]);
  };

  const warnUser = (userId: string, userName?: string) => {
    setWarningsMap(prev => ({ ...prev, [userId]: (prev[userId] || 0) + 1 }));
    addActivity({
      userId,
      userName: userName || user?.name || 'Unknown User',
      action: 'warn',
      details: 'Admin issued a warning to this user',
    });
    addUserNotification({
      userId,
      type: 'warn',
      title: 'Warning from Admin',
      message: 'Your account has received a warning. Please follow the guidelines.',
    });
  };

  const suspendUser = (userId: string, userName?: string) => {
    if (!suspendedUserIds.includes(userId)) {
      setSuspendedUserIds(prev => [...prev, userId]);
      addActivity({
        userId,
        userName: userName || user?.name || 'Unknown User',
        action: 'suspend',
        details: 'Admin suspended this user',
      });
      addUserNotification({
        userId,
        type: 'suspend',
        title: 'Account Suspended',
        message: 'Your account has been suspended by an administrator. You will not be able to sign in.',
      });
    }
  };

  const reactivateUser = (userId: string, userName?: string) => {
    if (suspendedUserIds.includes(userId)) {
      setSuspendedUserIds(prev => prev.filter(id => id !== userId));
      addActivity({
        userId,
        userName: userName || user?.name || 'Unknown User',
        action: 'reactivate',
        details: 'Admin reactivated this user',
      });
      addUserNotification({
        userId,
        type: 'reactivate',
        title: 'Account Reactivated',
        message: 'Your account has been reactivated by an administrator. You may sign in again.',
      });
    }
  };

  const getMyNotifications = () => {
    if (!user) return [];
    return notifications.filter(n => n.userId === user.id).sort((a, b) => b.timestamp - a.timestamp);
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    if (!user) return;
    setNotifications(prev => prev.map(n => n.userId === user.id ? { ...n, read: true } : n));
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    activities,
    addActivity,
    suspendUser,
    reactivateUser,
    warnUser,
    isUserSuspended,
    getWarnings,
    getMyNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};