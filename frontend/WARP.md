# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

### Starting Development
```bash
npm run dev          # Start Vite dev server at http://localhost:5173
npm run build        # Type-check with tsc and build for production
npm run preview      # Preview production build locally
npm run lint         # Run ESLint for code quality checks
```

### Installation
```bash
npm install         # Install all dependencies
```

## Architecture Overview

### Tech Stack
- **Frontend Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Routing**: React Router DOM 7
- **Styling**: Tailwind CSS 4
- **Internationalization**: react-i18next with support for English, Hindi, Tamil
- **State Management**: React Context API for app state and authentication
- **Offline Support**: IndexedDB via `idb` library with service worker implementation
- **QR Code**: qr-scanner library for certificate QR code verification

### Application Structure

#### Authentication System
- **Role-based Access**: Two user roles - `admin` and `user` with different dashboards
- **Mock Authentication**: Uses hardcoded users in `AuthContext.tsx` for demo purposes
  - Admin: `admin@example.com` / `admin123`
  - User: `user@example.com` / `user123`
- **Protected Routes**: All main routes require authentication via `ProtectedRoute` component
- **Activity Tracking**: Logs user actions (login, logout, verification attempts) in localStorage

#### State Management Architecture
- **AuthContext**: Manages user authentication, login/logout, and activity tracking
- **AppContext**: Global app state for language, online status, and queued verification count
- **Offline Service**: Handles verification request queueing and background processing

#### Core Features Implementation

**Offline-First Architecture**:
- Uses IndexedDB (`idb` library) to store queued verification requests and history
- Service worker (`/sw/service-worker.js`) provides offline capabilities and background sync
- Auto-processes queued requests when connection is restored
- Visual indicator shows online/offline status and queued request count

**Verification Methods**:
- File upload (PDF/images) with drag-and-drop support
- Manual form entry (certificate ID, student name, roll number)
- QR code scanning using device camera
- All methods can work offline by queueing requests

**Multi-language Support**:
- Full i18n implementation with language detection
- Supports English (en), Hindi (hi), Tamil (ta)
- Language switcher in navigation persists selection

#### Page Components
- **Login**: Authentication with role selection
- **UserDashboard**: Main dashboard for regular users
- **AdminDashboard**: Enhanced dashboard with user activity monitoring
- **Upload**: Multi-method verification interface with tabs
- **History**: Displays verification history and manages queued requests
- **Home**: Legacy landing page with feature overview

#### Data Flow
1. User authentication flows through `AuthContext`
2. Verification requests go through `offlineService` which handles online/offline scenarios
3. Online requests immediately call `/api/verify` endpoint
4. Offline requests are stored in IndexedDB and processed when online
5. Results are saved to local history regardless of online status

### API Integration
The app expects a backend at `/api/verify` endpoint that accepts:
```json
{
  "certificateId": "string",
  "studentName": "string", 
  "rollNumber": "string",
  "fileData": "base64-encoded-file (optional)"
}
```

Returns verification result with status: `authentic`, `invalid`, or `unverifiable`.

### Key Services
- **offlineService**: Core service managing offline functionality, IndexedDB operations, and API communication
- **i18n**: Internationalization configuration with language detection and switching

### Navigation Behavior
- Unauthenticated users are redirected to `/login`
- Post-authentication routing is role-based:
  - Admin users → `/admin-dashboard`
  - Regular users → `/user-dashboard`
- Navigation menu adapts based on user role

### Local Storage Usage
- `auth_user`: Stores authenticated user data
- `user_activities`: Tracks user activity log
- IndexedDB stores verification history and queued requests