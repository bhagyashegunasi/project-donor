# Project Donor – Blood Donation Management System

## Run locally
Backend:  cd backend && npm install && cp .env.example .env && npm run seed:admin && npm run dev
Frontend: cd frontend && npm install && npm run dev   (http://localhost:5173)

## Deploy (free tiers)
1. Database: create a MongoDB Atlas cluster, add a DB user, allow network access (0.0.0.0/0 or your host's IPs), copy the connection string.
2. API (Render/Railway): root = backend, build `npm install`, start `npm start`.
   Env vars: MONGO_URI, JWT_SECRET (long random), CLIENT_URL (your frontend URL, comma-separate several), ADMIN_EMAIL, ADMIN_PASSWORD.
   After first deploy run `npm run seed:admin` once in the host's shell. Check https://YOUR-API/health.
3. Frontend (Vercel/Netlify): root = frontend, build `npm run build`, output `dist`.
   Env var: VITE_API_URL=https://YOUR-API/api  (set BEFORE building).
4. Change the seeded admin password in Settings after first login.

## Security notes
- Use HTTPS everywhere; never commit .env.
- Auth endpoints are rate-limited; helmet sets security headers.
- Donor contact details are never returned by the nearby-donor search.
