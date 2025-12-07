# Authenticity Validator for Academia

A full-stack application for validating academic documents.

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express
- **Database**: Firebase Firestore

## Project Structure

```
.
├── frontend/          # React frontend application
├── backend/           # Express backend API
└── render.yaml        # Render deployment configuration
```

## Local Development

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Firebase project with Firestore enabled

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Add your Firebase service account JSON file as `firebase-adminsdk.json`

4. Start the server:
```bash
npm start
```

Backend will run on `http://localhost:3000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:3000
```

4. Start the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Deployment on Render

### Backend Deployment

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set the following:
   - **Name**: authenticity-validator-backend
   - **Root Directory**: backend
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add Environment Variables:
   - `FIREBASE_SERVICE_ACCOUNT`: Paste your entire Firebase service account JSON as a string
   - `ALLOWED_ORIGINS`: Your frontend URL (set after frontend deployment)
   - `NODE_ENV`: production
   - `PORT`: 10000 (Render sets this automatically, but good to have)

### Frontend Deployment

1. Create a new Static Site on Render
2. Connect your GitHub repository
3. Set the following:
   - **Name**: authenticity-validator-frontend
   - **Root Directory**: frontend
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: dist
4. Add Environment Variable:
   - `VITE_API_BASE_URL`: Your backend URL (e.g., `https://authenticity-validator-backend.onrender.com`)

### After Deployment

1. Update `ALLOWED_ORIGINS` in backend with your frontend URL
2. Update `VITE_API_BASE_URL` in frontend with your backend URL
3. Redeploy both services

## Environment Variables

### Backend
- `FIREBASE_SERVICE_ACCOUNT`: Firebase service account JSON (stringified)
- `ALLOWED_ORIGINS`: Comma-separated list of allowed CORS origins
- `PORT`: Server port (default: 3000)

### Frontend
- `VITE_API_BASE_URL`: Backend API URL

## License

ISC
```

## Step 8: GitHub Setup Instructions

1. Initialize Git (if not already):
```bash
git init
```

2. Add all files:
```bash
git add .
```

3. Commit:
```bash
git commit -m "Initial commit: Add project files"
```

4. Create a new repository on GitHub (don't initialize with README)

5. Add remote and push:
```bash
git remote add origin https://github.com/yourusername/your-repo-name.git
git branch -M main
git push -u origin main
```

## Step 9: Render Deployment Instructions

### Deploy Backend:

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: `authenticity-validator-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `FIREBASE_SERVICE_ACCOUNT`: Copy the entire contents of your `firebase-adminsdk.json` file and paste it as a string
   - `NODE_ENV`: `production`
6. Click "Create Web Service"

### Deploy Frontend:

1. In Render Dashboard, click "New +" → "Static Site"
2. Connect your GitHub repository
3. Configure:
   - **Name**: `authenticity-validator-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Add Environment Variable:
   - `VITE_API_BASE_URL`: `https://your-backend-name.onrender.com` (use your actual backend URL)
5. Click "Create Static Site"

### After Both Are Deployed:

1. Go to Backend service → Environment → Add:
   - `ALLOWED_ORIGINS`: `https://your-frontend-name.onrender.com`
2. Redeploy the backend service
3. Update frontend environment variable if needed and redeploy

## Important Notes:

1. Never commit `firebase-adminsdk.json` to GitHub. Use the environment variable instead.
2. The `.gitignore` file will prevent sensitive files from being committed.
3. Render free tier services spin down after 15 minutes of inactivity, so the first request may be slow.
4. Make sure to update CORS settings after deployment with your actual frontend URL.

Since you're in ask mode, copy these files and instructions. If you want me to apply these changes, switch to agent mode.
