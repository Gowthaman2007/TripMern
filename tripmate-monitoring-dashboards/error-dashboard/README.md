# TripMate Error Intelligence Dashboard

A separate React/Vite dashboard for application errors. It shares the dark violet, teal and glass-panel visual language of the TripMate analytics concept.

## Run locally

```bash
npm install
npm run dev
```

Set `VITE_ERROR_API_URL` to the deployed error API's `/api` URL. Until the API is configured, the dashboard clearly labels its sample preview data and keeps the UI usable for layout review.

## Deploy on Vercel

Import `Gowthaman2007/TripMern`, set Root Directory to `tripmate-monitoring-dashboards/error-dashboard`, Framework Preset to Vite, Build Command to `npm run build`, Output Directory to `dist`. Add `VITE_ERROR_API_URL` after deploying the API.

## Important

This UI does not claim to capture production errors until the main TripMate frontend and backend are instrumented with the ingestion endpoint. Configure the API's `ERROR_INGEST_KEY` and `ERROR_ADMIN_KEY` as Render secrets; never put either key in Vercel variables or browser code.