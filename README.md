# SunGate API

Production-ready REST API built with **Express 5** and **MongoDB** (Mongoose), following clean architecture with manual dependency injection.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Maintenance Mode](#maintenance-mode)
- [Available Scripts](#available-scripts)
- [API Overview](#api-overview)
  - [Documentation (Swagger)](#documentation-swagger)
  - [Authentication](#authentication)
  - [Admin (`/api/admin`)](#admin-apiadmin)
  - [Companies & engineers](#companies--engineers)
  - [Marketplace & social](#marketplace--social)
- [Authentication Flow](#authentication-flow)
- [Engineer upgrade flow](#engineer-upgrade-flow)
- [Error Handling](#error-handling)
- [User Model](#user-model)
- [License](#license)

---

## Features

- JWT authentication (access + refresh tokens) for all roles: `user`, `engineer`, `company`, `admin`
- Google OAuth 2.0 login
- **PendingUser** email verification flow (6-digit code via Resend) before `User` creation
- Password reset with time-limited codes and short-lived reset JWT
- **Company portal** onboarding: OTP email → multipart registration → admin review → payment → active
- **Engineer upgrade requests**: companies request upgrading a regular user; admin approves and registers them under the company’s engineering department
- **Admin panel** APIs: account management, role upgrades, company registration review, engineer upgrade review
- Profile and company logo uploads to Cloudinary
- Marketplace: companies, engineers, products, reservations
- Social: product comments, article likes, follows; in-app notifications + optional Firebase Cloud Messaging
- `express-mongo-sanitize`, rate limiting on `/api/auth`
- Joi validation, centralized error handling, operational `AppError`
- **OpenAPI** (`swagger.yaml`) at **`/api-docs`** and **`/openapi.json`**
- Env-driven **maintenance mode** (no `app.js` edits required)

## Tech Stack

| Category       | Technology                           |
| -------------- | ------------------------------------ |
| Runtime        | Node.js                              |
| Framework      | Express 5                            |
| Database       | MongoDB + Mongoose 8                 |
| Authentication | JSON Web Tokens, Google Auth Library |
| Validation     | Joi                                  |
| Email          | Resend (HTML templates, shared layout) |
| File Upload    | Multer (memory) + Cloudinary         |
| Password       | bcrypt                               |
| Push           | firebase-admin (optional FCM)        |
| Pagination     | mongoose-paginate-v2                 |

## Project Structure

```
├── server.js                        # DB connect + HTTP listen
├── swagger.yaml                     # OpenAPI 3 spec
├── package.json
├── public/static/                   # Static assets (e.g. email logo fallback)
├── src/
│   ├── app.js                       # Express init only: middleware + routes + errors
│   ├── container.js                 # Composition root (DI)
│   ├── bootstrap/
│   │   ├── registerMiddlewares.js   # CORS, JSON, sanitize, maintenance, HTTPS guard
│   │   └── registerRoutes.js        # Swagger, health, weather, API mounts
│   ├── config/
│   │   ├── env.js
│   │   ├── db.js
│   │   ├── swagger.js               # Loads swagger.yaml + runtime servers
│   │   ├── cloudinary.js
│   │   └── firebase.js
│   ├── views/
│   │   └── maintenance.html         # Full-site maintenance page
│   ├── routes/
│   │   ├── auth/                    # /api/auth — user + company portal auth
│   │   │   ├── index.js
│   │   │   ├── user.routes.js
│   │   │   └── companyAuth.routes.js
│   │   ├── admin/                   # /api/admin — all routes require admin JWT
│   │   │   ├── index.js             # authMiddleware + restrictTo('admin')
│   │   │   ├── account.routes.js
│   │   │   ├── company.routes.js
│   │   │   └── engineerUpgrade.routes.js
│   │   ├── company.routes.js
│   │   ├── engineer.routes.js
│   │   └── …                        # user, product, post, comment, like, etc.
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── models/
│   ├── modules/
│   │   ├── auth/                    # Auth service, validation, controller
│   │   └── notification/            # Email channels + templates (emailLayout.js)
│   ├── shared/
│   │   ├── middlewares/
│   │   └── utils/
│   └── middleware/                  # Re-exports shared middleware (legacy paths)
└── docs/
    └── API_DOCUMENTATION.md
```

**Routing convention**

| Mount | Module | Notes |
| ----- | ------ | ----- |
| `/api/auth` | `routes/auth` | User auth + `/company` portal auth |
| `/api/admin` | `routes/admin` | Single router: JWT + `admin` role on all sub-routes |
| `/api/admin/accounts` | `admin/account.routes.js` | User accounts, suspend/activate, role upgrades |
| `/api/admin/companies` | `admin/company.routes.js` | Portal registration review |
| `/api/admin/engineer-upgrade` | `admin/engineerUpgrade.routes.js` | Company-initiated engineer upgrades |

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** (local or Atlas)
- **Cloudinary** account
- **Resend** account (required in production)
- **Google OAuth** credentials (optional)

### Installation

```bash
git clone <repository-url>
cd graduationProject
npm install
```

Create a `.env` file (see [Environment Variables](#environment-variables)), then:

```bash
npm start
# or development:
npm run nodemon
```

Default base URL: `http://localhost:5000` (or your `PORT`). Interactive API docs: **`http://localhost:5000/api-docs`**.

## Environment Variables

| Variable | Required | Default | Description |
| -------- | -------- | ------- | ----------- |
| `MONGO_URI` | **Yes** | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** | — | Access token signing secret |
| `CLOUDINARY_NAME` | **Yes** | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | **Yes** | — | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | **Yes** | — | Cloudinary API secret |
| `RESEND_API_KEY` | Production | — | Resend API key |
| `NODE_ENV` | No | `development` | `development` or `production` |
| `PORT` | No | `5000` | HTTP port |
| `PUBLIC_API_URL` | No | Railway deploy URL | OpenAPI server URL in Swagger UI |
| `CLIENT_URL` | No | `http://localhost:3000` | Frontend / CORS reference |
| `JWT_EXPIRES_IN` | No | `7d` | Access token TTL |
| `JWT_REFRESH_SECRET` | No | `JWT_SECRET` | Refresh token secret |
| `JWT_REFRESH_EXPIRES_IN` | No | `30d` | Refresh token TTL |
| `FROM_EMAIL` | No | Resend onboarding | Sender for transactional email |
| `EMAIL_VERIFY_TTL_MS` | No | 24h | Email verification code TTL |
| `PENDING_USER_TTL_MS` | No | 1h | PendingUser document TTL |
| `PASSWORD_RESET_TOKEN_TTL_MS` | No | 1h | Password reset code TTL |
| `COMPANY_OTP_TTL_MS` | No | 15m | Company registration OTP TTL |
| `COMPANY_PAYMENT_INSTRUCTIONS` | No | Built-in text | HTML/plain in payment email |
| `COMPANY_REGISTRATION_TOKEN_EXPIRES_IN` | No | `30m` | JWT after company OTP verify |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | No | — | Google login |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | No | — | FCM (optional) |
| `AUTH_RATE_LIMIT_WINDOW_MS` / `AUTH_RATE_LIMIT_MAX` | No | 15m / 100 | `/api/auth` rate limit |
| `LOGIN_RATE_LIMIT_MAX` | No | 5 | Per-minute login attempts |
| `WEATHER_API_KEY` | No | — | `GET /weather` proxy |
| `MAINTENANCE_MODE` | No | `false` | Set `true` for full-site maintenance |
| `MAINTENANCE_ALLOWED_PATHS` | No | — | Comma-separated bypass paths, e.g. `/health,/api-docs` |
| `SUNGATE_EMAIL_LOGO_URL` | No | Cloudinary default | Logo URL in HTML emails |

The server exits on startup if any always-required variable is missing.

## Maintenance Mode

Enable without editing code:

```env
MAINTENANCE_MODE=true
MAINTENANCE_ALLOWED_PATHS=/health,/api-docs
```

HTML is served from `src/views/maintenance.html` via `shared/middlewares/maintenance.middleware.js`.

## Available Scripts

| Script | Command | Description |
| ------ | ------- | ----------- |
| `npm start` | `node server.js` | Production server |
| `npm run nodemon` | `nodemon server.js` | Dev with reload |
| `npm run docs:export` | `node tools/export-openapi-json.js` | Export `openapi/openapi.snapshot.json` |

## API Overview

**Base URL:** `http://localhost:<PORT>`

Success envelope:

```json
{ "success": true, "data": { } }
```

Errors:

```json
{ "success": false, "status": "fail", "message": "…" }
```

Protected routes: `Authorization: Bearer <accessToken>`.

### Documentation (Swagger)

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| GET | `/api-docs` | No | Swagger UI |
| GET | `/openapi.json` | No | OpenAPI JSON (runtime servers) |
| GET | `/health` | No | Health check |
| GET | `/weather` | No | WeatherAPI proxy |

Use **`/api-docs`** for the canonical request/response schemas.

### Authentication

**User auth** — prefix `/api/auth` (rate-limited):

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/register` | Create `PendingUser`, send verification email |
| POST | `/verify-email` | Promote to `User` (email verified) |
| POST | `/assing-password` | Set password after verification |
| POST | `/login` | Email/password login (all roles) |
| POST | `/google-login` | Google ID token |
| POST | `/resend-verification` | Resend code (pending signup only) |
| POST | `/forgot-password` | Send reset code |
| POST | `/verify-password-reset-token` | Validate code → `passwordResetToken` JWT |
| POST | `/reset-password` | New password (Bearer reset JWT) |

**Company portal** — prefix `/api/auth/company`:

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/registration-info` | Flow copy and OTP TTL hint |
| POST | `/send-otp` | Email OTP for new company email |
| POST | `/verify-otp` | Returns `registrationToken` JWT |
| POST | `/register` | Multipart: company details, logo, document → `pending_review` |

After admin approval and payment confirmation, company users log in via **`POST /api/auth/login`** (same as users) when `Company.status` is **`active`**.

### Admin (`/api/admin`)

All routes require **`role: admin`**. Mounted sub-routers:

#### Accounts — `/api/admin/accounts`

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/` | List users (filters: `role`, `accountStatus`, `email`, pagination) |
| PATCH | `/:userId/suspend` | Set `accountStatus: suspended` |
| PATCH | `/:userId/activate` | Set `accountStatus: active` |
| PATCH | `/:userId/upgrade-to-engineer` | `user` → `engineer` + create `Engineer` profile (**body:** `companyId`, optional `yearsOfExperience`, `certificate`) |
| PATCH | `/:userId/upgrade-to-admin` | Promote `user` or `engineer` → `admin` |
| DELETE | `/:userId` | Delete user (blocked if product listings remain) |

#### Company registrations — `/api/admin/companies`

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/requests` | List portal registrations (`?status=`) |
| PATCH | `/requests/:id/approve` | `pending_review` → `payment_pending` + payment email |
| PATCH | `/requests/:id/reject` | Reject with optional `reason` |
| PATCH | `/requests/:id/confirm-payment` | `payment_pending` → `active` (`plan`: `free` \| `monthly`) |

#### Engineer upgrades — `/api/admin/engineer-upgrade`

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/requests` | List company upgrade requests |
| PATCH | `/requests/:id/approve` | Approve: `user` → `engineer` + `Engineer` row under request’s `companyId` |
| PATCH | `/requests/:id/reject` | Reject with optional `reason` |

### Companies & engineers

| Prefix | Purpose |
| ------ | ------- |
| `/api/companies` | Company CRUD, logo, public listings; **`POST /me/engineer-upgrade-requests`** (company requests user upgrade) |
| `/api/engineers` | Engineer self-service profile (`POST /` after role is `engineer`) |

### Marketplace & social

| Prefix | Purpose |
| ------ | ------- |
| `/api/products` | Products with images and comments |
| `/api/reservations` | Buyer/seller reservations |
| `/api/likes` | Likes on articles and product comments |
| `/api/articles` | Articles + cover upload |
| `/api/users` | Profile, password, FCM token |
| `/api/users/:userId/follow` | Follow / followers / following |
| `/api/notifications` | In-app notifications |

---

## Authentication Flow

### User registration (PendingUser)

```
1. POST /api/auth/register     → PendingUser + verification email
2. POST /api/auth/verify-email → User created (email verified)
3. POST /api/auth/assing-password → password set
4. POST /api/auth/login        → JWT + refresh cookie
```

### Company portal

```
1. POST /api/auth/company/send-otp
2. POST /api/auth/company/verify-otp  → registrationToken
3. POST /api/auth/company/register    → User(role=company) + Company(pending_review)
4. Admin approves → payment → active
5. POST /api/auth/login
```

### Protected routes

`authMiddleware` verifies Bearer JWT, loads `req.user = { id, role }`.  
`restrictTo('admin' | 'company' | …)` enforces role on specific routers.

---

## Engineer upgrade flow

**Company-initiated (with admin review)**

```
1. Company (active) POST /api/companies/me/engineer-upgrade-requests { email }
   → Emails + in-app notifications (user, company, admins)
2. Admin PATCH /api/admin/engineer-upgrade/requests/:id/approve
   → User.role = engineer + Engineer document (companyId from request)
3. User may PATCH /api/engineers/me to update experience/certificate
```

**Direct admin upgrade**

```
PATCH /api/admin/accounts/:userId/upgrade-to-engineer
Body: { "companyId": "<24-hex>", "yearsOfExperience": 0, "certificate": "" }
```

On profile creation failure, the user role is rolled back to `user`.

---

## Error Handling

| Layer | Mechanism |
| ----- | --------- |
| Operational | `AppError` — `statusCode`, `status` (`fail` / `error`) |
| Validation | Joi → `400` with first error message |
| Async routes | `asyncHandler` → `errorHandler` |
| 404 | `notFound` middleware |
| Duplicate key | MongoDB `11000` → `409` |

Common codes: `400`, `401`, `403`, `404`, `409`, `500`, `502` (e.g. Cloudinary).

---

## User Model

| Field | Type | Notes |
| ----- | ---- | ----- |
| `fullName` | String | Required |
| `email` | String | Unique, lowercase |
| `role` | String | `user`, `engineer`, `company`, `admin` |
| `accountStatus` | String | `active`, `suspended` |
| `password` | String | Local auth; not returned in API |
| `verification.email` | Subdoc | Email verification state |
| `passwordReset` | Subdoc | Reset code (hashed) |
| `profileImageUrl` | String | Cloudinary URL |
| `fcmToken` | String | Push; not returned |
| `phoneWhatsapp`, `birthDate`, `gender`, `location` | — | Profile fields |

API responses use **`sanitizeUser`**: secrets and tokens are stripped; flattened `isVerifiedEmail` / `isVerifiedWhatsApp` where applicable.

**Engineer** documents (`userId`, `companyId`, `yearsOfExperience`, `certificate`, `rating`) link engineers to companies.

---

## License

ISC
