# JunubScholar API

Node.js and Express REST API for JunubScholar. It supports student accounts and profiles, scholarship discovery, saved opportunities, application tracking, recommendations, administrator content management, and scholarship verification.

## Stack

- Node.js 22.12 or newer
- Express 5
- MongoDB
- Mongoose 9
- JWT sessions in HttpOnly cookies
- Zod request validation

Student profile preferences are embedded in each user document. Scholarships, saved items, applications, verification reviews, audit events, and password reset tokens use separate MongoDB collections. Passwords are bcrypt-hashed and must be at least 12 characters; reset tokens are stored as hashes and expire. Registration responses do not reveal whether an email already has an account; users sign in after registering.

Administrator media uploads are signature-checked and stored in MongoDB GridFS. Images up to 10 MB and MP4/WebM videos up to 25 MB are supported.

## Local setup

1. Install MongoDB locally or create a MongoDB Atlas cluster. Start the local MongoDB service if using a local installation.
2. From this directory, install packages and create a local environment file:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

3. Set `MONGODB_URI` and a random `SESSION_SECRET` (at least 32 characters) in `.env`. For local MongoDB, use `mongodb://127.0.0.1:27017/junubscholar`. For Atlas, use the connection URI supplied by Atlas.
4. Create the collections' indexes:

   ```powershell
   npm run db:setup
   ```

   MongoDB creates collections automatically when the first documents are written. This command creates the indexes used for unique emails/slugs, per-student saved items/applications, search, and token expiry. It does not create sample scholarship data.

5. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. The password must be at least 12 characters. Create the first admin account:

   ```powershell
   npm run admin:create
   ```

   The command will not promote an existing student account or change an existing admin password.

6. Start the API:

   ```powershell
   npm run dev
   ```

The API listens on port 3000 by default. `GET /health` checks the MongoDB connection.

## Frontend connection

The API prefix defaults to `/api/v1`. The frontend uses `VITE_API_URL=/api/v1`; Vite proxies `/api` to `http://localhost:3000` during development, keeping browser sessions same-origin. Production hosting should route `/api` to the API service on the same site. If frontend and API use different sites, set `COOKIE_SAME_SITE=none`, use HTTPS, and configure exact allowed origins. Keep `SESSION_SECRET`, MongoDB credentials, and mail credentials server-side.

The browser sends session cookies with `credentials: include`. Password reset requests return a generic confirmation. Delivery requires `RESEND_API_KEY`, `EMAIL_FROM`, and `PASSWORD_RESET_URL`.

## API routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Create an account with a generic enumeration-safe response |
| POST | `/api/v1/auth/login` | Public | Student sign in |
| POST | `/api/v1/admin/login` | Public | Admin sign in; only admin accounts succeed |
| POST | `/api/v1/admin/media` | Admin | Upload a validated image or video to GridFS |
| GET | `/api/v1/media/:id` | Public | Serve media embedded in public scholarship content |
| GET | `/api/v1/auth/me` | Signed in | Return safe account details and student profile |
| POST | `/api/v1/auth/logout` | Signed in | Clear the session cookie |
| POST | `/api/v1/auth/forgot-password` | Public | Request a reset email without account enumeration |
| POST | `/api/v1/auth/reset-password` | Public | Use a single-use, expiring reset token |
| GET | `/api/v1/scholarships` | Public | Search/filter published opportunities; excludes expired records by default |
| GET | `/api/v1/scholarships/:slug` | Public | Published scholarship details, including past-deadline records for saved history |
| GET | `/api/v1/students/dashboard` | Student | Saved/application counts, upcoming deadlines, recommendations, and activity |
| GET/PATCH | `/api/v1/students/profile` | Student | Read and update recommendation preferences |
| GET | `/api/v1/students/recommendations` | Student | Rule-based recommendations with reasons and no numeric match score |
| GET/POST/DELETE | `/api/v1/students/saved` | Student | Manage saved scholarships |
| GET/POST/PATCH/DELETE | `/api/v1/students/applications` | Student | Manage application tracking and notes |
| GET | `/api/v1/admin/dashboard` | Admin | Counts from database records and recent audit events |
| GET/POST | `/api/v1/admin/scholarships` | Admin | Search and create scholarship records |
| GET/PATCH | `/api/v1/admin/scholarships/:id` | Admin | Read and update a scholarship |
| POST | `/api/v1/admin/scholarships/:id/{publish,unpublish,archive}` | Admin | Manage publication state; publishing requires verification approval |
| GET | `/api/v1/admin/verification` | Admin | Review queue |
| POST | `/api/v1/admin/verification/:id/review` | Admin | Record decision, notes, and verification evidence |

MongoDB document IDs are returned as 24-character hex strings. Student-owned records are always scoped to the authenticated user. Admin role checks happen on the server. Important scholarship changes return the record to verification.

## Notes before production

- No sample scholarships or admin credentials are seeded automatically.
- Terms and Privacy frontend pages remain drafts; confirm final retention and contact practices before launch.
- MongoDB multi-document writes are intentionally sequenced without transactions so local standalone MongoDB can run the project. For production workflows requiring strict all-or-nothing audit/review updates, use a replica set and add transaction handling.
