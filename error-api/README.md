# TripMate Error & Log API

Separate Express/Mongoose collector for TripMate exceptions and application request logs.

## Endpoints
- `GET /api/health` — public health check
- `POST /api/events` — grouped exception ingestion, protected by `x-ingest-key`
- `GET /api/errors` — admin issue list, protected by `x-admin-key`
- `PATCH /api/errors/:id` — update issue status, protected by `x-admin-key`
- `POST /api/logs` — application log ingestion, protected by `x-ingest-key`
- `GET /api/logs` — query recent logs and captured exceptions, protected by `x-admin-key`

### Log ingestion example
```http
POST /api/logs
Content-Type: application/json
x-ingest-key: YOUR_ERROR_INGEST_KEY
```
```json
{
  "level": "INFO",
  "message": "GET /api/trips completed with 200",
  "service": "tripmate-api",
  "route": "/api/trips",
  "method": "GET",
  "status": 200,
  "durationMs": 84,
  "source": "HTTP",
  "environment": "production"
}
```

The logs endpoint returns records stored in MongoDB collection `tripmate_logs` plus exception issues stored in `tripmate_error_events`. This is application-level observability; it does not represent Kubernetes, host, or container-runtime metrics.

## Deploy on Render
- Repository: `Gowthaman2007/TripMern`
- Root Directory: `error-api`
- Build Command: `npm install`
- Start Command: `npm start`
- Required environment variables: `MONGO_URI`, `ERROR_INGEST_KEY`, `ERROR_ADMIN_KEY`, `CLIENT_URL`
- Include the exact deployed dashboard origin (for example `https://tripmatelogs.vercel.app`) in `CLIENT_URL`. Multiple origins can be comma-separated.
- Keep ingestion and admin keys different. Never commit either key.

## Main TripMate backend
Set these Render environment variables on the main TripMate API service:
- `ERROR_API_URL=https://tripmate-error-api.onrender.com`
- `ERROR_INGEST_KEY` — the same ingestion key configured on the Error API

The backend request middleware sends method, path, status, duration, source, and environment to `POST /api/logs`. The existing exception forwarding continues to send exceptions to `POST /api/events`.

## Dashboard
The monitoring dashboard reads `GET /api/logs` with the admin key entered at runtime in Connection Settings. Set Vercel `VITE_ERROR_API_URL` to `https://tripmate-error-api.onrender.com/api`. The dashboard keeps the admin key in browser local storage; do not place it in a public Vite environment variable.

## Security and data caveats
- Never send passwords, tokens, cookies, authorization headers, request bodies, or query-string values to telemetry.
- The backend logger records request paths without query strings.
- The dashboard admin key is privileged; use a unique strong value and only enter it on trusted devices.
- Error issue grouping uses a fingerprint of title, type, route, and release. The user count is an estimate, not a verified unique-user count.
