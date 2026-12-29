# frontend

[![Open in Bolt](https://bolt.new/static/open-in-bolt.svg)](https://bolt.new/~/sb1-s7nrfeou)

## Authentication setup

The frontend calls `/api/v1` on its own origin. Next.js rewrites these requests to the FastAPI backend, defaulting to `http://localhost:8000`; set the server-only `STRONGHAUL_API_ORIGIN` variable to the backend origin in deployed environments.

Browser requests use `X-Client-Type: web`. The backend stores the rotating refresh token in a Secure, HttpOnly cookie and protects refresh and logout with a CSRF token. The access token stays in memory. Mobile clients should omit `X-Client-Type` and continue using the JSON refresh-token flow.

This app is deployed through Netlify. In production, configure `PROXY_IP_SIGNING_SECRET` with the same random value (at least 32 characters) in both the frontend and backend environments. Next.js signs Netlify's `x-nf-client-connection-ip` value for the backend rate limiter; production API requests fail closed when this forwarding is not configured. Never expose this variable through a `NEXT_PUBLIC_*` setting.
