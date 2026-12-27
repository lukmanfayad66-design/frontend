# StrongHaul Backend Audit for Kotlin Multiplatform Mobile App

**Audit date:** 2026-12-19

**Scope:** Python FastAPI backend in `C:\Users\Lukma\OneDrive\Desktop\backend`

**Restriction:** This was an inspection/documentation task. No application code, database state, configuration, dependencies, or repository files were modified.

## 1. Executive summary

The backend is an authentication foundation, not a complete StrongHaul marketplace backend.

Implemented:

- FastAPI application and health endpoint.
- Owner/renter registration.
- Login with an HS256 JWT access token.
- Database-backed refresh-token sessions with rotation.
- Browser CSRF protection for refresh/logout.
- Argon2 password hashing.
- SlowAPI rate limiting.
- CORS and basic security headers.
- SQLAlchemy models for `users` and `refresh_sessions`.
- SQLite locally/tests and PostgreSQL/Redis Docker support.
- Startup migration of missing user profile columns.
- Two pytest authentication/legacy-schema tests.

Not implemented:

- Listing, category, image/upload, search, or owner APIs.
- Enquiries or messaging.
- Booking request, acceptance/rejection, or cancellation.
- Pricing/availability APIs.
- Notifications or push-device registration.
- Reviews or ratings.
- Subscriptions or billing.
- Profile update/delete APIs.
- Password reset or email verification.
- Admin APIs or role authorization.
- Marketplace-level authorization.
- Pagination, API versioning, mobile error contracts, or offline synchronization.

Recommendation: keep FastAPI. It is small, viable, and Python REST APIs fit Android/iOS clients. Repair authentication tests and session/migration behavior, then extend domain modules. Replacing it is not supported by the evidence.

## 2. Existing backend architecture

### Project structure

Backend root: `C:\Users\Lukma\OneDrive\Desktop\backend`

| Path | Responsibility |
|---|---|
| [app/main.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/main.py) | FastAPI factory, middleware, route handlers |
| [app/config.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/config.py) | Pydantic environment settings |
| [app/database.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/database.py) | SQLAlchemy engine, sessions, startup schema patch |
| [app/models.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/models.py) | `User` and `RefreshSession` models |
| [app/schemas.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/schemas.py) | Registration, credentials, token, profile schemas |
| [app/security.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/security.py) | Argon2, JWT, and refresh-token helpers |
| [tests/test_auth.py](/C:/Users/Lukma/OneDrive/Desktop/backend/tests/test_auth.py) | Authentication and legacy-schema tests |
| [pyproject.toml](/C:/Users/Lukma/OneDrive/Desktop/backend/pyproject.toml) | Python/build/dependency configuration |
| [requirements.txt](/C:/Users/Lukma/OneDrive/Desktop/backend/requirements.txt) | Runtime/test dependencies |
| [compose.yaml](/C:/Users/Lukma/OneDrive/Desktop/backend/compose.yaml) | API, PostgreSQL, Redis Docker services |
| [Dockerfile](/C:/Users/Lukma/OneDrive/Desktop/backend/Dockerfile) | Python 3.12/Uvicorn container |
| [README.md](/C:/Users/Lukma/OneDrive/Desktop/backend/README.md) | Setup and authentication documentation |
| [app.db](/C:/Users/Lukma/OneDrive/Desktop/backend/app.db) | Existing local SQLite database |

### Framework and runtime

- Python requirement: `>=3.11` in `pyproject.toml`.
- Docker runtime: Python 3.12 slim.
- FastAPI `>=0.115,<1.0`.
- Uvicorn with standard extras.
- Pydantic 2 and Pydantic Settings.
- SQLAlchemy 2.
- Starlette middleware through FastAPI.

### Application entry point

The module entry point is `app = create_app()` in [app/main.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/main.py).

At startup it:

1. creates tables with `Base.metadata.create_all()`;
2. adds missing profile columns with `ensure_user_profile_columns()`;
3. disposes the engine at shutdown.

Docker executes:

`uvicorn app.main:app --host 0.0.0.0 --port 8000`

### Configuration

Settings are defined in [app/config.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/config.py).

| Setting | Default |
|---|---|
| `APP_ENV` | `development` |
| `AUTH_SECRET_KEY` | Required; minimum 32 bytes |
| `DATABASE_URL` | `sqlite:///./app.db` |
| `ACCESS_TOKEN_MINUTES` | `10` |
| `REFRESH_TOKEN_DAYS` | `14` |
| `SECURE_COOKIES` | `false` |
| `CORS_ORIGINS` | `["http://localhost:3000"]` |
| `RATE_LIMIT_STORAGE_URI` | `memory://` |

Example environment values: [.env.example](/C:/Users/Lukma/OneDrive/Desktop/backend/.env.example)

Production validation rejects:

- non-secure cookies;
- memory-only rate limiting;
- SQLite databases.

### Architecture assessment

The code is compact and monolithic:

- routes in `app/main.py`;
- security helpers in `app/security.py`;
- database setup in `app/database.py`;
- models/schemas in separate files.

It lacks routers, domain services, repository layers, migrations, event handling, marketplace models, object storage, background jobs, and API versioning.

## 3. Database assessment

### Database configuration

| Environment | Database |
|---|---|
| Default local | SQLite `sqlite:///./app.db` |
| Tests | Temporary SQLite files |
| Docker | PostgreSQL 17 Alpine |
| Cache/rate limit | Redis 7 |

Docker PostgreSQL configuration: [compose.yaml](/C:/Users/Lukma/OneDrive/Desktop/backend/compose.yaml)

PostgreSQL readiness:

- `psycopg[binary]>=3.2` is declared.
- Compose supplies a PostgreSQL URL.
- PostgreSQL health checking is configured.
- Production settings reject SQLite.

There is no PostgreSQL migration history or schema workflow.

### Existing tables

Inspection of [app.db](/C:/Users/Lukma/OneDrive/Desktop/backend/app.db) found only:

- `users`
- `refresh_sessions`

No marketplace tables exist.

### `users`

Defined in [app/models.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/models.py).

| Field | Type | Notes |
|---|---|---|
| `id` | Integer | Primary key |
| `email` | `VARCHAR(320)` | Unique, indexed |
| `password_hash` | `VARCHAR(512)` | Argon2 hash |
| `full_name` | `VARCHAR(200)` | Default `''` for legacy migration |
| `phone` | `VARCHAR(32)` | Default `''` for legacy migration |
| `account_type` | `VARCHAR(16)` | `owner` or `renter`; default `renter` |
| `marketing_consent` | Boolean | Default false |
| `created_at` | Timezone-aware DateTime | Database timestamp |

Relationship: one-to-many `refresh_sessions`.

### `refresh_sessions`

| Field | Type | Notes |
|---|---|---|
| `id` | Integer | Primary key |
| `user_id` | Integer | Foreign key to `users.id`, cascade delete |
| `token_hash` | `VARCHAR(64)` | SHA-256 hex, unique and indexed |
| `expires_at` | Timezone-aware DateTime | Indexed |
| `revoked_at` | Timezone-aware DateTime or null | Session revocation |
| `created_at` | Timezone-aware DateTime | Database timestamp |

Relationship: many-to-one with `User`.

### Sessions and connection handling

[app/database.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/database.py):

- creates SQLAlchemy engine and `sessionmaker`;
- enables `pool_pre_ping=True`;
- adds SQLite cross-thread configuration;
- provides request-scoped database sessions;
- closes sessions after requests.

No transaction service or unit-of-work abstraction exists.

### Migration gaps

No Alembic or other migration framework is present.

The backend instead uses:

- `Base.metadata.create_all()`;
- raw `ALTER TABLE` statements for missing user fields.

Missing:

- migration history;
- rollback/downgrade;
- reviewed schema diffs;
- production migration execution;
- marketplace migrations;
- expired-session cleanup;
- safe PostgreSQL migration process.

Dynamic startup schema modification should be replaced by versioned migrations for production.

## 4. Authentication and security assessment

### Registration

`POST /auth/register`

Request fields:

```json
{
  "full_name": "string",
  "email": "user@example.com",
  "phone": "string",
  "password": "12-128 characters",
  "account_type": "owner | renter",
  "marketing_consent": false
}
```

Schema constraints are in [app/schemas.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/schemas.py).

Behavior:

- normalizes email;
- strips profile text;
- Argon2 hashes password;
- returns generic `202` for both success and duplicate email.

Missing:

- email verification;
- owner verification;
- account activation;
- CAPTCHA or abuse controls beyond rate limiting.

### Login

`POST /auth/login`

Response:

```json
{
  "access_token": "string",
  "token_type": "bearer",
  "expires_in": 600
}
```

Default access token lifetime is 10 minutes.

Login creates a refresh session and sets:

- HttpOnly refresh cookie;
- readable CSRF cookie.

### Access token

Implemented in [app/security.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/security.py).

JWT claims:

- `sub`: user ID;
- `type: "access"`;
- `iat`;
- `exp`;
- `jti`.

Algorithm: HS256.

`/auth/me` validates the bearer token and loads the user.

An access token remains usable until expiry after logout.

### Refresh token

`POST /auth/refresh`

Requirements:

- refresh cookie;
- matching CSRF cookie/header;
- allowed Origin when present.

Behavior:

- revokes the existing stored refresh session;
- creates a replacement session;
- rotates refresh and CSRF cookies;
- returns a new access token.

Only a SHA-256 refresh-token hash is stored. The default refresh lifetime is 14 days.

### Logout

`POST /auth/logout`

Behavior:

- validates CSRF;
- revokes the active refresh session;
- clears auth cookies;
- returns 204.

It does not revoke all other sessions or invalidate already-issued access tokens.

### Password hashing

Implementation uses Argon2 `PasswordHasher`.

A dummy hash is used for invalid users to reduce timing differences.

Argon2 parameters are not explicitly configured.

### Roles and authorization

The model stores `account_type` as `owner` or `renter`.

Missing:

- JWT role claims;
- admin role;
- role authorization dependencies;
- owner-only endpoint dependencies;
- renter-only endpoint dependencies;
- resource ownership checks;
- admin authorization.

The frontend may be role-aware, but the backend does not enforce marketplace roles or ownership.

### CSRF and CORS

CSRF:

- cookie/header must both exist;
- values must match using constant-time comparison;
- Origin must match configured origins when supplied.

CORS permits:

- GET and POST;
- Authorization, Content-Type, and X-CSRF-Token headers.

Cookies use `SameSite=Strict`; secure-cookie behavior is configurable.

### Mobile compatibility

The auth implementation is browser-oriented:

- refresh credentials are cookies;
- CSRF tokens are cookie/header values;
- no native mobile device/session identifier;
- no bearer refresh-token contract;
- no revoke-all or revoke-device endpoint;
- no mobile secure-storage contract.

Native apps should not depend solely on browser cookie semantics.

### Security risks

High priority:

- account type is user-selectable and owner status is unverified;
- no admin role or authorization;
- no password reset or email verification;
- no profile deletion;
- no role/resource authorization;
- no versioned migrations;
- no native-session/device model.

Medium priority:

- access tokens survive logout;
- no refresh-session cleanup;
- no revoke-all devices;
- IP-only rate limits;
- no account lockout or alerting;
- no security/audit logging;
- no monitoring or readiness checks;
- dynamic startup schema mutation;
- no HTTPS/proxy policy in application code.

## 5. Complete API endpoint inventory

All routes are declared in [app/main.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/main.py).

| Method | Route | Purpose | Authentication | Request | Response | Status |
|---|---|---|---|---|---|---|
| GET | `/health` | Liveness | None | None | `{"status":"ok"}` | Implemented |
| GET | `/auth/csrf` | Get current CSRF cookie value | None; Origin check | None | `{"csrf_token":"..."}` or null | Implemented |
| POST | `/auth/register` | Register account | None; 5/minute IP limit | `Registration` JSON | `202` detail | Implemented |
| POST | `/auth/login` | Authenticate | None; 5/minute IP limit | `Credentials` JSON | `TokenResponse`; cookies | Implemented |
| POST | `/auth/refresh` | Rotate refresh session | Refresh cookie + CSRF; 10/minute limit | No body | `TokenResponse`; rotated cookies | Implemented |
| POST | `/auth/logout` | Revoke session | Refresh cookie + CSRF; 10/minute limit | No body | 204 | Implemented |
| GET | `/auth/me` | Current profile | Bearer access token | None | `UserResponse` | Implemented |
| GET | `/docs` | Interactive docs | Framework-managed | None | HTML | Framework implementation |
| GET | `/openapi.json` | OpenAPI schema | Framework-managed | None | OpenAPI JSON | Framework implementation |

### Response structures

`Registration`:

```json
{"detail":"Registration request accepted."}
```

`Credentials`:

```json
{"email":"user@example.com","password":"12-128 characters"}
```

`TokenResponse`:

```json
{"access_token":"string","token_type":"bearer","expires_in":600}
```

`UserResponse`:

```json
{
  "id": 1,
  "email": "user@example.com",
  "full_name": "Example User",
  "phone": "+233...",
  "account_type": "owner",
  "marketing_consent": false
}
```

FastAPI validation errors use framework-shaped arrays. There is no stable mobile `code/message/field` error envelope.

## 6. Marketplace feature assessment

| Feature | Status | Evidence |
|---|---|---|
| Equipment listings | Missing | No model or route |
| Equipment categories | Missing | No model or route |
| Images/uploads | Missing | No upload route, media model, or storage |
| Search/filter | Missing | No listing route |
| Equipment owners | Partially implemented | Owner account type exists; no owner/listing relationship |
| Renters | Partially implemented | Renter account type exists; no rental relationship |
| Enquiries | Missing | No model or route |
| Messaging | Missing | No model or route |
| Booking requests | Missing | No model or route |
| Acceptance/rejection | Missing | No model or route |
| Cancellation | Missing | No model or route |
| Hourly/daily/weekly pricing | Missing | No listing or price model |
| Notifications | Missing | No model or push route |
| Reviews/ratings | Missing | No model or route |
| Subscriptions/billing | Missing | No model or payment integration |
| User profiles | Partially implemented | Read only; no update/delete |
| Admin management | Missing | No admin role or routes |

No endpoint supports marketplace functionality.

## 7. Mobile compatibility assessment

### REST API

FastAPI provides OpenAPI and standard JSON. Mobile integration gaps:

- no `/api/v1` namespace;
- no pagination conventions;
- no cursor/offset pagination;
- no stable validation/error contract;
- no request/correlation IDs;
- no device/session identity;
- no API version policy.

### Authentication

Recommended mobile direction:

- short-lived in-memory bearer access token;
- explicit mobile refresh mechanism;
- refresh credential in Android Keystore or iOS Keychain;
- device/session ID;
- revoke-session/revoke-all support;
- server-side role and ownership checks.

Cookie-only refresh is not sufficient as the sole native contract.

### Image upload

Missing. Required for listings:

- authenticated multipart or presigned upload;
- size/MIME validation;
- malware/image-format checks where warranted;
- EXIF/privacy handling;
- object storage/CDN;
- primary image and ordering fields.

### Pagination

Missing. Cursor pagination is preferred for listings, messages, notifications, and activity.

### Error handling

Current FastAPI responses use `detail`, Pydantic validation arrays, and HTTP status. Add:

- machine-readable code;
- user-safe message;
- field validation map;
- request/correlation ID;
- retry-after where relevant.

### Offline support

Missing:

- sync cursors;
- idempotency keys;
- ETags;
- optimistic concurrency;
- conflict resolution;
- mutation queues.

Mobile read caches can be added, but server mutations need idempotency and conflict rules.

### Push notifications

Missing:

- device registration;
- FCM/APNs tokens;
- notification preferences;
- notification inbox;
- deep-link events;
- invalid token cleanup.

### API versioning

No version prefix or compatibility policy exists. Introduce `/api/v1` or a formal media/header version before mobile release.

## 8. Testing and deployment assessment

### Existing tests

One test file, [tests/test_auth.py](/C:/Users/Lukma/OneDrive/Desktop/backend/tests/test_auth.py), contains two tests:

1. register/login/refresh rotation/replay/logout/profile.
2. legacy user-schema upgrade and renter default.

Both use temporary SQLite databases and `TestClient`.

### Test results

The suite was executed twice; both runs failed 2 tests.

1. **Logout cookie clearing:** `client.cookies.get("refresh_token")` remained populated after `/auth/logout`. This requires real HTTP and TestClient cookie-jar verification.
2. **Rate-limit state isolation:** the second test received `429 Too Many Requests` because module-level SlowAPI memory state and shared test remote address persisted from the first test.

Warnings included Starlette deprecation warnings and slowapi HTTPX deprecation warnings.

### Coverage gaps

No tests were found for:

- health/readiness behavior;
- CSRF Origin rejection;
- registration validation edge cases;
- email normalization;
- duplicate account behavior;
- refresh expiry/revocation;
- replay conditions;
- logout without cookies;
- token claims/algorithm failures;
- PostgreSQL;
- concurrent refresh;
- session cleanup;
- CORS/security headers;
- Redis rate limits;
- all missing marketplace APIs.

No coverage threshold or CI workflow was found.

### Database testing

Tests use SQLite only. PostgreSQL behavior and migrations are untested.

### Deployment readiness

Positive:

- Dockerfile;
- PostgreSQL and Redis Compose services;
- production configuration validation;
- health endpoint.

Not ready:

- failing tests;
- no migrations;
- no Redis readiness/health check in API startup;
- no backup/restore;
- no TLS/proxy configuration;
- no monitoring, tracing, or structured logging;
- no CI;
- no migration/seed workflow;
- no deployment smoke tests.

Compose is explicitly development-oriented: `APP_ENV=development` and `SECURE_COOKIES=false` in [compose.yaml](/C:/Users/Lukma/OneDrive/Desktop/backend/compose.yaml).

## 9. Security risks

High priority:

1. No role/resource authorization.
2. No verified owner state.
3. No admin role.
4. No password reset.
5. No email verification.
6. No account deletion.
7. No migration framework.
8. No native mobile session contract.

Medium priority:

1. Access token remains valid after logout until expiry.
2. No session/device management.
3. No refresh-session cleanup.
4. IP-only rate limiting.
5. Dynamic startup schema modification.
6. Browser-cookie assumptions.
7. No account audit/security logging.
8. No malware/upload controls because uploads do not exist.
9. No readiness, monitoring, or incident logging.

Deployment:

- keep secrets outside source control;
- set exact CORS origins;
- use Secure/appropriate SameSite cookies;
- configure HTTPS and trusted proxies;
- restrict PostgreSQL and Redis networks;
- define backup and restore procedures.

## 10. Reuse, repair, extend and rebuild recommendations

### Reuse

Reuse FastAPI, Pydantic, SQLAlchemy, PostgreSQL, Redis, Argon2, JWT/refresh foundations, Docker, CORS, and security headers.

Do not replace these without strong evidence.

### Repair

Before mobile development:

- repair auth tests;
- verify/logout cookie behavior against real HTTP clients;
- isolate SlowAPI test state;
- add PostgreSQL tests;
- add Alembic;
- replace startup schema patching;
- add refresh-session cleanup;
- add revoke-session/revoke-all;
- introduce structured mobile errors;
- add API versioning;
- add readiness checks and CI.

### Extend

Build from domain modules:

- auth/account;
- owner verification;
- listings;
- categories;
- media;
- search/pagination;
- enquiries;
- messaging;
- bookings;
- cancellation;
- notifications;
- reviews;
- subscriptions/billing;
- admin/moderation.

Use FastAPI routers and separate domain modules instead of expanding every route in `app/main.py`.

### Build from scratch

Build these because no backend implementation exists:

- marketplace listing schema;
- booking state machine;
- enquiry/messaging;
- notification inbox/device model;
- image storage;
- payment/entitlement model;
- moderation/admin model;
- support/safety workflows.

### Do not rebuild unnecessarily

Do not replace FastAPI, Pydantic, SQLAlchemy, PostgreSQL, Argon2, the JWT/refresh foundation, or Docker packaging.

## 11. Proposed backend development roadmap

### Phase 0: stabilization

1. Repair auth tests and limiter isolation.
2. Verify cookie/logout behavior.
3. Add PostgreSQL tests.
4. Introduce Alembic migrations.
5. Replace startup schema patching.
6. Add `/ready`.
7. Add CI, coverage, lint, and type checks.

### Phase 1: mobile authentication

1. Add `/api/v1`.
2. Choose cookie or bearer refresh contract.
3. Add session/device model.
4. Add revoke-session/revoke-all.
5. Add role/admin authorization.
6. Add password reset and email verification.
7. Add profile update/delete.
8. Add structured errors.

### Phase 2: marketplace core

1. Add category, listing, owner, and media models.
2. Implement listing create/update/archive/moderation.
3. Implement public search/filter with pagination.
4. Implement image upload/storage.
5. Implement geospatial fields/search.
6. Implement public owner profiles and verification.

### Phase 3: rental lifecycle

1. Add availability.
2. Add booking request and quote.
3. Add accept/reject.
4. Add renter/owner cancellation.
5. Add status history.
6. Add fee/pricing calculations.
7. Add pickup/delivery fields.

### Phase 4: communication

1. Add enquiries.
2. Add messaging.
3. Add notification inbox.
4. Register FCM/APNs devices.
5. Integrate push events and deep links.

### Phase 5: trust and monetization

1. Add reviews and completion rules.
2. Add identity/document verification.
3. Add subscription plans and entitlements.
4. Add payment provider/webhooks.
5. Add refunds, disputes, and fraud controls.

### Phase 6: operations

1. Add structured logging/tracing.
2. Add metrics/alerts.
3. Add backups/restore testing.
4. Add audit trails.
5. Add idempotency.
6. Add async media/notification jobs.
7. Add load testing and disaster recovery.

## 12. Unresolved questions

1. Should native refresh use bearer refresh tokens or a cookie-compatible contract?
2. Should access tokens remain JWT or become opaque/server-session tokens?
3. Can a user hold both owner and renter roles?
4. What rules make an owner verified or approved?
5. What listings/categories/fields are authoritative?
6. Is the initial market Ghana, US, or both?
7. Is the canonical currency GHS, USD, or configurable?
8. Is pricing hourly/daily/weekly/custom-duration?
9. Does the platform collect payments or only record off-platform rentals?
10. Which payment provider is required by market?
11. Is delivery mandatory or optional?
12. How are availability and double-booking handled?
13. Is messaging real-time or request/poll-based?
14. Which push provider is used?
15. Is upload direct-to-storage or through FastAPI?
16. Which object storage/CDN is approved?
17. What moderation/document retention rules apply?
18. What data retention and deletion rules apply?
19. What KYC, safety, and privacy requirements apply?
20. Is PostgreSQL the sole production database?
21. Is Redis required for cache/jobs and not only rate limits?
22. Which deployment, secret-manager, and CI providers are approved?
23. What API version compatibility window is required?
24. What support and incident response targets apply?
