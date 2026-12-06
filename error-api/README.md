# TripMate Error API

Separate Express/Mongoose service for storing frontend and backend exceptions in MongoDB collection `tripmate_error_events`.

## Endpoints
- `GET /api/health` public health check
- `POST /api/events` ingestion protected by `x-ingest-key`
- `GET /api/errors` admin issue list protected by `x-admin-key`
- `PATCH /api/errors/:id` update status to `unresolved`, `resolved`, or `ignored`, protected by `x-admin-key`

## Deploy on Render
- Repository: `Gowthaman2007/TripMern`, branch `main`
- Root Directory: `error-api`
- Build Command: `npm install`
- Start Command: `npm start`
- Region: Singapore (near the existing TripMate services)
- Add `MONGO_URI`, `ERROR_INGEST_KEY`, `ERROR_ADMIN_KEY`, and `CLIENT_URL` as Render environment variables. Use a dedicated MongoDB database user with read/write access only to the TripMate database. Keep the two keys different and never commit them.

## Security notes
The ingestion endpoint requires a shared key. Do not put this key in browser source because browser keys can be extracted. Send browser events through a same-origin backend proxy or authenticated server endpoint. The dashboard admin key is entered into the dashboard at runtime and stored in that browser's local storage. Do not expose it in public Vite variables.

## Data caveat
Issue grouping is by a hash of title, type, route and release. The current user count is an estimate (one on first capture), not a verified unique-user count. Never send passwords, tokens, cookies, full request bodies, or other secrets in error payloads.