# TripMate Analytics API

A separate Express service that reads the existing TripMate MongoDB collections and serves protected dashboard metrics.

## Local setup

1. Copy `.env.example` to `.env`.
2. Set the same MongoDB connection string used by the main TripMate API.
3. Set a unique admin email and strong password.
4. Generate a random JWT secret of at least 32 characters.
5. Set `CLIENT_URL` to the analytics dashboard origin.

```bash
npm install
npm run dev
```

Health: `GET /api/health`

Admin:
- `POST /api/auth/login` with JSON `{ "email": "...", "password": "..." }`
- Send the returned token as `Authorization: Bearer <token>`

Protected endpoints:
- `GET /api/analytics/overview`
- `GET /api/analytics/activity`
- `GET /api/analytics/features`

## Render deployment

Create a separate Render Web Service from this same GitHub repository:
- Root Directory: `analytics-server`
- Build Command: `npm install`
- Start Command: `npm start`
- Region: Singapore (close to the existing TripMate deployment)

Add environment variables in Render. Use the existing database connection string in the Render dashboard; do not commit secrets:
- `MONGO_URI`
- `ANALYTICS_ADMIN_EMAIL`
- `ANALYTICS_ADMIN_PASSWORD`
- `ANALYTICS_JWT_SECRET` (32+ random characters)
- `CLIENT_URL` (analytics dashboard URL)

The API uses the existing `users`, `trips`, `travelmemories`, and `chatmessages` collections. It is read-only; it does not change TripMate records.

## Metric definitions

- Total users and trips: current collection counts.
- Active users (30 days): users whose profile `updatedAt` is within 30 days. This is an approximation, not a true session/DAU metric.
- New users/trips: records created in the last 30 days.
- Feature adoption: percentage of trips with at least one itinerary item, expense, checklist item, or poll.
- Memories and chat: total saved memory records and messages.

True daily active users, session duration, click-throughs and feature events require event instrumentation in the main TripMate app. These are deliberately not fabricated here.
