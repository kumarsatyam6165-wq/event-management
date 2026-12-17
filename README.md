# CampusPulse — College Event & Registration Management System (Assignment 3)

A complete full-stack College Event & Registration Management System built with **React.js, Vite, Tailwind CSS, Axios, Context API** on the frontend and **Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs** on the backend.

## Project Structure

```text
Collage A/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   └── registrationController.js
│   ├── middleware/authMiddleware.js
│   ├── models/
│   │   ├── Event.js
│   │   ├── Registration.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   └── registrationRoutes.js
│   ├── seed.js
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        ├── components/
        │   ├── DashboardLayout.jsx
        │   ├── EventCard.jsx
        │   ├── EventForm.jsx
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── Sidebar.jsx
        ├── context/AuthContext.jsx
        ├── pages/
        │   ├── AdminDashboard.jsx
        │   ├── BrowseEvents.jsx
        │   ├── CreateEvent.jsx
        │   ├── EventDetails.jsx
        │   ├── Login.jsx
        │   ├── MyRegistrations.jsx
        │   ├── Notifications.jsx
        │   ├── OrganizerDashboard.jsx
        │   ├── Profile.jsx
        │   ├── Register.jsx
        │   └── StudentDashboard.jsx
        └── services/api.js
```

## Quick Start

### 1. Start MongoDB & Seed Sample Data
Make sure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or update `backend/.env` with your MongoDB Atlas URI).

```bash
cd backend
npm install
npm run seed
npm run dev
```
The backend API runs on `http://localhost:5000`.

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Demo Login Accounts (after running `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| Student | `student@college.edu` | `password123` |
| Organizer | `organizer@college.edu` | `password123` |
| Admin | `admin@college.edu` | `password123` |

## Deployment

### Backend on Render

If a Render service was created manually instead of from the Blueprint, set:

- **Root Directory:** `backend`
- **Build Command:** `npm ci`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`

Do not use `npm run install`; the correct npm install command is `npm install`
or `npm ci`. A root-level `package.json` is also included as a fallback for Render
services that are configured to run at the repository root.

This repository includes a Render Blueprint in `render.yaml`. In Render, create a
new Blueprint from the repository and provide these environment variables when
prompted:

- `MONGO_URI`: your MongoDB Atlas connection string. Allow network access from
  Render in the Atlas Network Access settings.
- `JWT_SECRET`: a unique, long, randomly generated secret. Do not reuse the
  example value or commit the secret.
- `FRONTEND_URL`: the full deployed Vercel origin, for example
  `https://your-project.vercel.app` (no trailing slash). Add additional origins
  as comma-separated values if needed.

The service uses `npm start` and `/api/health` as its health check. It waits for
MongoDB to connect before accepting requests.

### Frontend on Vercel

Import the repository into Vercel and set the project **Root Directory** to
`frontend`. Use `npm run build` as the build command and `dist` as the output
directory. Set this environment variable for the production environment:

- `VITE_API_URL`: the Render service origin, for example
  `https://campus-pulse-api.onrender.com` (no trailing slash and no `/api`).

The included `frontend/vercel.json` sends client-side routes to the Vite
application so direct navigation and page refreshes work.

### Production notes

- Never upload `.env` files; configure secrets in each hosting provider.
- Do not run `npm run seed` against a database containing data: the seed script
  clears the users, events, and registrations collections before inserting demo
  records.
- `backend/.env.example` and `frontend/.env.example` show the local environment
  variable names. Set `VITE_API_URL` before building the frontend because Vite
  embeds it into the generated client bundle.
