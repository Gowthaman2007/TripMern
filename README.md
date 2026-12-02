# TripMate — collaborative travel planner

TripMate is a MERN application for planning trips, sharing plans with a group, tracking expenses, voting on decisions and keeping travel documents/checklists together.

## Stack
- React 18 + Vite + React Router
- Poppins typography, lavender/purple/lime dashboard theme
- Node.js + Express + Mongoose
- MongoDB Atlas or local MongoDB
- JWT authentication

## Setup (Windows PowerShell)
Open PowerShell in the `TripMate_MERN` root folder and run:

```powershell
npm run setup
```

If that command is not available or fails, install each package set separately:

```powershell
npm install
cd client; npm install; cd ..
cd server; npm install; cd ..
npm run dev
```

The frontend is served at `http://localhost:5173` and the API at `http://localhost:5000`. The Vite server binds to `0.0.0.0` for trusted local-network testing.

## Environment
Copy `server/.env.example` to `server/.env` and fill in your own values:

```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_URL_ENCODED_PASSWORD@YOUR_CLUSTER/tripmate?retryWrites=true&w=majority
JWT_SECRET=use-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

Never commit `.env`, share database passwords, or expose MongoDB directly to the public internet. For phone testing on the same trusted Wi-Fi/hotspot, open `http://YOUR_LAPTOP_LAN_IP:5173`; the API client derives the API hostname from the page hostname and uses port 5000. Windows Firewall may need an inbound rule for Node.js on private networks.

## Implemented application areas
- Email/password registration and login with JWT; authenticated profile name update
- Dashboard, trip list, trip creation, trip details and join-code membership
- Trip destinations, itinerary, group roles, polls and voting
- Expense recording and suggested equal-share balances (no payment transfer)
- Travel document URL vault and shared checklist
- Discover destination catalogue and browser-local wishlist
- Trip calendar/timeline, profile page and trip-update activity view
- Responsive navigation and reference-inspired lavender/purple/lime UI

## Integrations and limitations
- Google sign-in requires OAuth client credentials and callback configuration.
- SMS OTP requires an SMS provider; it is not represented as working until configured.
- AI itinerary generation requires an AI provider/API key. The destination discovery catalogue is curated static content in this build.
- Map view is a designed location panel; a live interactive map requires a configured map provider and coordinates.
- Wishlist is currently stored in the browser, not synchronized across devices.
- Notifications currently summarize trip updates; they are not push/realtime notifications.
- Document vault stores secure-link references, not uploaded private files.
- Settlement results are suggested balances only; no money is transferred.

## Verification
Run `npm --prefix client run build` after installing dependencies to check the frontend production build. Start the backend with `npm run server` and check `http://localhost:5000/api/health`. Test registration/login, create a trip, open it, join with a second account and exercise each trip tab. This source package has not been independently production-certified; configure credentials, test permissions and deploy behind HTTPS before public use.
