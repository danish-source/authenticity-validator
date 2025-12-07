# Authenticity Validator Academia — Frontend

A React + Vite frontend that demonstrates a certificate authenticity verification workflow for academia. It includes simulated verification, offline support with queueing, multi-language UI, and separate admin/user experiences suitable for classroom demos.

## Quick Start

- Requirements
  - Node.js 18+ and npm
  - Modern browser (Chrome/Edge/Firefox)

- Install dependencies
  ```bash
  npm install
  ```

- Start the dev server
  ```bash
  npm run dev
  ```
  Then open the URL shown in the terminal (typically http://localhost:5173).

- Build for production
  ```bash
  npm run build
  npm run preview
  ```

## What this app demonstrates

- Certificate verification UI with three input modes:
  - Upload a PDF/image (metadata only, no server parsing in demo)
  - Manual entry (ID, name, roll number)
  - QR (demo placeholder)
- Simulated verification results (Authentic/Invalid/Unverifiable)
- History tracking and queueing when offline (IndexedDB)
- Multi-language UI: English, Hindi, Tamil
- Role-based flow with demo credentials for Admin/User

## Demo credentials (for your teacher)

On the login screen, choose the correct role first and use the matching user.

- Admin: admin@example.com / admin123
- User: user@example.com / user123

Make sure the role toggle matches the selected email/password.

## App structure (teacher-friendly map)

- Login (src/pages/Login.tsx)
  - Choose role (User/Admin), enter credentials, sign in.
- Layout (src/components/DashboardLayout.tsx + src/components/Sidebar.tsx)
  - After login, navigation is shown based on role.
- User journey
  - User Dashboard (src/pages/UserDashboard.tsx)
    - Upload file or enter details manually
    - Submit to get a simulated result
  - Upload page (src/pages/Upload.tsx)
    - Same flows with an alternative UI; includes a QR demo placeholder
  - History (src/pages/History.tsx)
    - Shows verification history (from IndexedDB)
    - Shows queued requests if any (when offline)
- Admin journey
  - Admin Dashboard (src/pages/AdminDashboard.tsx)
    - Admin view of activities and verification data stored locally
    - Demo admin actions: warn, suspend, reactivate users (state persisted in localStorage)
- Internationalization (src/i18n/index.ts)
  - Language selector in the UI (English/Hindi/Tamil)
- Offline & storage
  - IndexedDB-backed queues and history (src/services/offlineService.ts)
  - Service worker (public/sw/service-worker.js) registers at runtime

## How the workflow works (step-by-step)

1) Login
- Open the app, select Role (User or Admin), and sign in using the demo credentials.
- You’ll be routed to the appropriate dashboard.

2) User verification flow
- Go to User Dashboard or Upload page.
- Choose one method:
  - Upload: Pick a PDF/image file. For demo, the file name can prefill the certificate ID.
  - Manual: Type Certificate ID, Student Name, Roll Number.
  - QR: Placeholder that prompts manual input for demo purposes.
- Click Verify/Submit:
  - Online: A simulated result is shown instantly (randomized Authentic/Invalid/Unverifiable) and saved to history.
  - Offline: The request is added to a queue. You’ll see a notice about offline mode.

3) History and queued items
- Open History to show:
  - Verification History (successful or simulated entries)
  - Queued (pending) requests when offline
- You can clear history via the button on the History tab.

4) Admin view
- Sign in as Admin.
- Admin Dashboard shows:
  - Recent user activities (uploads, verify attempts, logins)
  - Verification history (from IndexedDB)
  - Queued requests summary and simple analytics
  - Demo controls to warn/suspend/reactivate a user (state persisted in localStorage)

5) Language switching
- Use the language selector (English/Hindi/Tamil).
- The app updates labels and messages immediately.

## Offline behavior details

- Where data is stored
  - IndexedDB stores two object stores:
    - queued_requests: requests created while offline
    - verification_history: results shown to the user
  - Some admin and auth states are stored in localStorage.

- What happens offline
  - If you submit verification while offline, the request is saved to queued_requests and visible in the History → Queued tab.
  - When the browser regains connectivity, the app attempts to process queued requests.

- Important demo note
  - For classroom demo, verification responses on the User/Upload pages are simulated in the frontend (no backend call).
  - Automatic processing of queued items uses a POST /api/verify endpoint in the offline service. If you don’t have a backend running at that path, queued requests will remain pending (or may be marked failed on retry). This is expected in a frontend-only demo.

## Tech stack

- React 19 (with TypeScript)
- Vite 7 (dev server and build)
- Bootstrap 5 and Bootstrap Icons
- i18next (with browser language detection)
- IndexedDB (idb library) for offline storage
- Service Worker (basic registration under public/sw/service-worker.js)

## Project structure (key files)

- src/App.tsx — routing, app context (online/offline state and language)
- src/contexts/AuthContext.tsx — demo auth, activities, admin controls
- src/services/offlineService.ts — IndexedDB and queue/history APIs
- src/pages/
  - Login.tsx — sign in with role
  - UserDashboard.tsx — main user verification UI
  - Upload.tsx — alternative verification UI with tabs (Upload/Manual/QR demo)
  - History.tsx — verification history + queued list
  - AdminDashboard.tsx — admin-only view and actions
- src/i18n/index.ts — translations and language setup
- public/sw/service-worker.js — service worker file

## How to present this to your teacher (suggested flow)

1) Start the app and log in as a User.
2) Demonstrate three input paths on the User Dashboard or Upload page:
   - Upload a file (show file name prefill behavior)
   - Manual entry
   - QR demo placeholder
3) Show the result card with a status (Authentic/Invalid/Unverifiable) and the timestamp.
4) Go to History → show the just-completed verification.
5) Turn off your internet connection (or toggle dev tools to offline), submit another verification, then go to History → Queued to show pending items.
6) Go back online and explain that a real backend would auto-process the queue; in this demo, it remains pending unless a backend is present.
7) Log out and log in as Admin.
8) Show Admin Dashboard — activities, verifications list, and demo admin actions (warn/suspend/reactivate), then explain the data is stored locally for demo.
9) Switch languages to show i18n support.

## Troubleshooting

- I can’t login
  - Ensure the role matches the credentials (Admin vs. User).
  - Use the demo credentials shown above.

- Offline queue doesn’t auto-process when I reconnect
  - That’s expected in a frontend-only demo. The queue attempts to call /api/verify, which requires a backend.

- Service worker doesn’t seem to register in dev
  - Ensure the app is served from the project root so the path /sw/service-worker.js resolves correctly.

- Ports and dev server
  - Vite defaults to 5173. If it’s taken, Vite will choose another port; check the terminal output.

## Notes and limitations (for demo clarity)

- No real certificate parsing is done in the frontend demo.
- Verification results are simulated on the client.
- Admin actions (warn/suspend/reactivate) and activities are stored in localStorage.
- Queued requests and history are stored in IndexedDB.
- A real deployment would include a backend with an /api/verify endpoint that processes queued requests when back online.
