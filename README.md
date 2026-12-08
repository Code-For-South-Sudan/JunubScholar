# JunubScholar

JunubScholar is a scholarship discovery and student opportunity management platform built by Code for South Sudan. This repository contains the React frontend and Node.js API. MongoDB Atlas stores accounts, opportunity records, application tracking, audit events, and uploaded media.

## Project structure

- `frontend/` — React 19, React Router 7, Vite 6, and DOMPurify.
- `backend/` — Node.js 22.12+, Express 5, Mongoose 9, MongoDB, Zod validation, bcryptjs, JWT sessions in HttpOnly cookies, Helmet, and rate limiting.

The browser talks to the API through `frontend/src/services/api.js`. Locally, Vite proxies `/api` to the API on port 3000. In production, configure the web host or reverse proxy to send `/api/*` to the API service on the same site origin. This keeps the session cookie same-site.

## Run locally

Use two terminals. First prepare the API using `backend/README.md`: install packages, configure `backend/.env`, set MongoDB Atlas connection details and a long random session secret, create indexes, and provision an administrator. Start the API with `npm run dev` from `backend/`.

In the second terminal, from `frontend/`:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open the local Vite address shown in the terminal (normally `http://localhost:5173`). The frontend `.env` uses `VITE_API_URL=/api/v1`.

## Implemented features

- Public landing page, scholarship search and filtering, scholarship detail pages, About and Contact pages, and footer links with social icons.
- Student signup, login, password recovery, profile preferences, saved opportunities, application tracking, recommendations, and dashboard.
- Administrator login and dashboard, scholarship creation/editing, rich text formatting, image/video upload, publication controls, and evidence-based verification review.
- API-backed account and content flows, visitor-friendly loading and error states, and session-aware navigation.

## Security and content handling

Passwords are bcrypt-hashed, require at least 12 characters, and are rate-limited at sign-in and recovery endpoints. Registration and password recovery use generic responses to reduce account enumeration. Sessions use HttpOnly cookies; logout and password reset invalidate existing tokens. Student records are scoped to their owner, and administrator access is checked by the API on every protected route.

Rich text is sanitized by the API and again before rendering. Uploads are restricted to JPEG, PNG, WebP, GIF, MP4, and WebM, validated by file signature, and stored in MongoDB GridFS. Image uploads are limited to 10 MB; video uploads to 25 MB.

Never commit `.env` files, production credentials, database URIs, session secrets, or administrator passwords. Configure these as secret environment variables in the deployment provider. Check the staged files before committing.

## Deployment checklist

1. Deploy the API with a production MongoDB Atlas URI, strong unique `SESSION_SECRET`, `NODE_ENV=production`, and `ALLOWED_ORIGINS` set to the exact public website origin.
2. Provision the admin account using `npm run admin:create` with the administrator email and password supplied through the server environment. Do not put credentials in source files.
3. Configure password reset email delivery (`RESEND_API_KEY`, `EMAIL_FROM`, and the public `PASSWORD_RESET_URL`) if password recovery will be available.
4. Build the frontend with `npm run build` from `frontend/`, and publish `frontend/dist` using a static host that supports SPA route fallback so direct links such as `/admin/login` and `/scholarships/example` load correctly.
5. Route `/api/*` from the public site to the API service. Use HTTPS and verify cookie behavior, CORS, Atlas network access, uploads, reset emails, and direct page refreshes on the deployed domain.

Terms & Conditions and Privacy Policy are published as the approved policy text for this release. Configure production hosting before announcing a public URL.

## Verification completed

The frontend production build completed successfully. Backend JavaScript syntax checks passed. API integration checks covered admin/student authentication, registration responses, session invalidation, dashboard and student flows, scholarship content sanitization, and GridFS upload validation. Run the checks again against the final staged commit and deployment configuration before release.


