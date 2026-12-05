# TripMate dashboards

This folder contains two independent Vite/React dashboards.

## Analytics dashboard

Connected to the separately deployed Analytics API. Set `VITE_ANALYTICS_API_URL` to `https://tripmate-analytics.onrender.com/api` in the Vercel project environment variables. Admin credentials are configured only in the Analytics API's Render environment.

## Monitoring dashboard

UI preview only. It currently uses sample events; it is not connected to Render production logs. A separate monitoring/log ingestion API is still required.

## Local development

For either dashboard: `cd` into its folder, run `npm install`, then `npm run dev`.

Do not commit `.env` files or secrets.