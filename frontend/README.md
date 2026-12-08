# JunubScholar frontend

Responsive React single-page app for JunubScholar 2.0. The UI uses shared CSS custom properties and a small API service boundary so the frontend can be developed independently of the backend.

## Run locally

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL` to the versioned API base URL. The default is `/api/v1`. During development, Vite proxies `/api` to the backend on port 3000, keeping sign-in cookies same-origin.

## API boundary

Feature components call `src/services/api.js`; keep backend route or response-shape changes in that file. Current endpoint expectations:

| Method | Path | Purpose |
|---|---|---|
| GET | `/scholarships?featured=&limit=&q=&destination=&studyLevel=` | Published opportunity directory and featured listings |
| GET | `/scholarships/:slug` | Public opportunity detail |
| POST | `/auth/login` | Student login; expects email and password |
| POST | `/auth/register` | Student registration; expects name, email, password, termsAccepted |
| POST | `/auth/forgot-password` | Request a reset message; response should not reveal whether an email exists |
| POST | `/auth/reset-password` | Reset a password with a valid token |
| GET | `/auth/me` | Return the current authenticated account and role |
| GET | `/students/dashboard` | Return a student's actual counts, deadlines, recommendations, and activity |
| POST | `/students/saved` | Save a scholarship; expects scholarshipId |
| POST | `/students/applications` | Start application tracking; expects scholarshipId and status |
| POST | `/admin/login` | Administrator sign-in; server must enforce admin role |
| GET | `/admin/dashboard` | Return actual platform overview counts and recent activity |
| GET | `/admin/scholarships` | Search and filter scholarship records |
| POST/PATCH | `/admin/scholarships` and `/admin/scholarships/:id` | Create a draft or update a scholarship record |
| POST | `/admin/scholarships/:id/publish`, `/unpublish`, `/archive` | Manage publication state; server validates permissions and status transitions |
| GET | `/admin/verification` | Return submissions awaiting review |
| POST | `/admin/verification/:id/review` | Record a review decision, notes, and evidence URL |

List responses may be an array, `{ items: [] }`, or `{ data: [] }`. Details may be returned directly or wrapped in `{ data: ... }` or `{ scholarship: ... }`. Authentication uses HttpOnly cookies (`credentials: include`); the frontend does not keep credentials or session tokens in browser storage. Registration uses a generic response so the page does not confirm whether an email is already registered; users sign in after creating an account.

Administrator scholarship content supports bold, underline, italic, lists, and image/video upload. Uploads are type-checked by file signature and stored in MongoDB GridFS. Rich text is sanitized on the server and before display.

The Terms & Conditions and Privacy Policy are published as the approved policy text for this release.

## Included now

- Responsive public homepage using the supplied JunubScholar hero photograph and both supplied logos.
- Scholarship search, directory, published opportunity cards, and detail view.
- Student registration and login forms wired to the API boundary with server-confirmed session state and sign-out.
- Save and track actions wired to the API boundary.
- About, Contact, Terms & Conditions, and Privacy pages.
- Footer contact email, copyright notice, and Code for South Sudan social links.
- Loading, empty, missing-record, and API-error states.

The admin routes check `/auth/me` for an administrator role before rendering the admin shell, and every admin endpoint also enforces authorization server-side. See the repository-level `README.md` and `../backend/README.md` for setup and deployment details.

