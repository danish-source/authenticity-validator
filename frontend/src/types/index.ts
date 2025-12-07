export type VerificationStatus = 'authentic' | 'invalid' | 'unverifiable';

export interface CertificateData {
  certificateId: string;
  studentName: string;
  rollNumber: string;
  fileData?: string;
}

export interface VerificationResponse {
  status: VerificationStatus;
  message: string;
  timestamp: number;
  details?: {
    institution?: string;
    course?: string;
    graduationDate?: string;
    grade?: string;
  };
}

export interface HistoryItem {
  id: number;
  certificateId: string;
  studentName: string;
  rollNumber: string;
  result: VerificationStatus;
  timestamp: number;
  processedOffline?: boolean;
}

export interface QueuedRequest {
  id: number;
  certificateId: string;
  studentName: string;
  rollNumber: string;
  timestamp: number;
  status: 'pending' | 'failed';
}

export type Language = 'en' | 'hi' | 'ta';

export interface AppContextType {
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
  isOnline: boolean;
  queuedCount: number;
}

// Authentication types
export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  role: UserRole;
}

export interface UserActivity {
  id: string;
  userId: string;
  userName: string;
  action: 'upload' | 'verify' | 'login' | 'logout' | 'warn' | 'suspend' | 'reactivate';
  details: string;
  timestamp: number;
  data?: any;
}

export interface UserNotification {
  id: string;
  userId: string;
  type: 'warn' | 'suspend' | 'reactivate';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

export interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  activities: UserActivity[];
  addActivity: (activity: Omit<UserActivity, 'id' | 'timestamp'>) => void;
  // Admin actions
  suspendUser: (userId: string, userName?: string) => void;
  reactivateUser: (userId: string, userName?: string) => void;
  warnUser: (userId: string, userName?: string) => void;
  isUserSuspended: (userId: string) => boolean;
  getWarnings: (userId: string) => number;
  // Notifications for current user
  getMyNotifications: () => UserNotification[];
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
}
