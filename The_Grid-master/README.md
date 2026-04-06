# The Grid

## Project Description

**The Grid** is a full-stack CTF platform that provides players with a challenge-driven scoring experience and a GM dashboard for managing game content. Users can sign up, log in, solve challenges, track team leaderboard standings, and browse team profiles while the backend handles session-based authentication, challenge validation, and scoreboard aggregation.

---

## 🚀 Tech Stack

**Frontend:**
- HTML5, CSS3, Bootstrap
- React.js
- JavaScript
- DOM manipulation via React components
- AJAX / Fetch API
- JSON request/response handling

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB
- Mongoose

**Authentication:**
- Cookies and Sessions (Express Session + connect-mongo)

---

## ⚙️ Features

- User signup and login
- Session-based authentication with cookies
- Challenge listing and flag submission
- Scoreboard with aggregated team rankings
- Team profile browsing
- Role-based GM routes for challenge management and stats
- Activity logging for key user actions
- Responsive UI with Bootstrap grid layout

---

## 🛠️ Installation & Setup

### Prerequisites

- Node.js 18+ installed
- MongoDB running locally or accessible remotely

### Frontend Setup

1. Install root dependencies:
   ```bash
   npm install
   ```
2. Create a root `.env` file if needed:
   - copy `.env.example` to `.env`
3. Start the frontend:
   ```bash
   npm run dev
   ```

### Backend Setup

1. Change into the backend folder:
   ```bash
   cd backend
   ```
2. Install backend dependencies:
   ```bash
   npm install
   ```
3. Copy backend environment variables:
   - `cp .env.example .env`
4. Seed the database with initial test data:
   ```bash
   npm run seed
   ```
5. Start the backend server:
   ```bash
   npm run dev
   ```

### Environment Variables

Use `backend/.env` to configure the backend:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/the-grid
SESSION_SECRET=replace_me_with_a_very_long_session_secret_key
JWT_SECRET=replace_me_with_a_long_secret
FLAG_SECRET=replace_me_with_another_long_secret
FRONTEND_URL=http://localhost:5173
SEED_ADMIN_PASSWORD=admin123
SEED_PLAYER_PASSWORD=pass123
```

And set frontend API base URL in `VITE_API_BASE_URL` if needed:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 📂 Project Structure

- `src/` — Frontend React application
  - `app.jsx` — Main router and protected route handling
  - `main.jsx` — App entry point with Bootstrap import
  - `pages/` — Page components for login, signup, scoreboard, teams, challenges, GM panel
  - `components/` — Shared UI components such as `Navbar`
  - `context/` — Auth state management
  - `lib/` — API helper functions
- `backend/` — Backend API server
  - `src/server.js` — Express app setup, session middleware, CORS, route mounting
  - `src/config/db.js` — MongoDB connection helper
  - `src/middleware/auth.js` — Session authentication middleware
  - `src/models/` — Mongoose schemas for Users, Teams, Challenges, Submissions, ActivityLog
  - `src/routes/` — API routes for auth, challenges, scoreboard, teams, admin, activity logs
  - `src/scripts/seed.js` — Seed script for initial demo data

---

## ✅ Academic Requirements Checklist

| Requirement | Status | Implementation Details |
| --- | --- | --- |
| Frontend implemented (HTML, CSS, Bootstrap) | ✅ Implemented | React app uses Bootstrap classes in `Navbar`, login/signup forms, and responsive grid layouts. Custom CSS supports the visual theme. |
| User-specific operations present | ✅ Implemented | Auth context and backend sessions identify users; challenge submission and team/profile views use logged-in user data. |
| Forms and form validation using JavaScript/React | ✅ Implemented | `Login.jsx` and `Signup.jsx` validate fields before submit; signup includes password rules and matching confirmation. |
| Responsive web design implemented | ✅ Implemented | Bootstrap grid and responsive navbar are used throughout the frontend for mobile-friendly layout. |
| JSON, AJAX, and DOM usage | ✅ Implemented | Frontend uses `fetch()` in `src/lib/api.js` to request JSON APIs; React renders DOM updates from JSON responses. |
| Server-side processing with at least 5 functionalities | ✅ Implemented | Backend supports: auth/signup, auth/login, challenge list, challenge submission, scoreboard aggregation, team routes, admin challenge CRUD, activity logging. |
| MongoDB with at least 5 collections | ✅ Implemented | Collections: `users`, `teams`, `challenges`, `submissions`, `activitylogs` (plus session store in MongoDB). |
| Cookies and Sessions implemented | ✅ Implemented | `express-session` with `connect-mongo` stores session IDs in MongoDB; frontend requests include cookies via `credentials: 'include'`. |
| Navigation buttons (Login, Signup, etc.) | ✅ Implemented | `Navbar.jsx` shows login/signup for guests and dashboard/logout for authenticated users. |

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/signup` — Register a new user
- `POST /api/auth/login` — Log in and create a session
- `POST /api/auth/logout` — Destroy session and logout
- `GET /api/auth/me` — Get current authenticated user

### Challenges
- `GET /api/challenges` — List available challenges
- `POST /api/challenges/:id/submit` — Submit a flag for a challenge

### Scoreboard
- `GET /api/scoreboard` — Get aggregated team standings

### Teams
- `GET /api/teams` — List teams and scores
- `GET /api/teams/:slug` — Get a single team profile

### Admin / GM
- `GET /api/admin/stats` — Admin dashboard stats
- `GET /api/admin/challenges` — List all challenges
- `POST /api/admin/challenges` — Create a challenge
- `PUT /api/admin/challenges/:id` — Update a challenge
- `DELETE /api/admin/challenges/:id` — Delete a challenge

### Activity Logs
- `GET /api/activity-logs` — Admin-only activity log listing

---

## 👨‍💻 Contributors

- Hemanya Dargar

---

## Notes

This README is built from the existing project implementation and reflects the actual architecture, authentication mechanism, and route behavior present in the current codebase.
