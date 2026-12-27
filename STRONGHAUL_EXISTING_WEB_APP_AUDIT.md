# StrongHaul Existing Web App Audit

**Audit date:** 2026-12-19

**Scope:** Existing StrongHaul Next.js frontend and its separate FastAPI authentication backend. This document is an investigation/reference document only; no application files or database/backend state were modified.

## 1. Executive summary

StrongHaul is a hybrid demonstration/prototype:

- The public web UI presents a heavy-equipment and truck rental marketplace.
- Equipment catalog/search/detail data is static TypeScript data in the frontend. It is not backed by a database or marketplace API.
- Registration, login, refresh-token rotation, logout, and authenticated profile retrieval are connected to a FastAPI backend.
- Owner and renter dashboards exist, but most operational features are static UI or placeholders.
- Enquiries, messaging, listing creation/editing/deactivation, booking, payments, subscriptions, password reset, email verification, notifications, support-ticket delivery, and account settings are not implemented as end-to-end services.
- An admin UI exists, but it is static and is not protected by the frontend `AuthGate`; no admin role exists in the backend.
- The frontend has a TypeScript error in its Ghana geolocation helper, and the backend authentication test suite currently has two failing tests.

## 2. Project structure and technologies

### 2.1 Frontend

**Location:** `C:\Users\Lukma\copilot-worktrees\frontend\medguard566-create-silver-enigma`

| Area | Evidence |
|---|---|
| Framework | Next.js 13.5.1 App Router, React 18.2, TypeScript 5.2 |
| Styling | Tailwind CSS 3.3.3, CSS variables, `tailwindcss-animate`, custom global CSS |
| UI primitives | Radix UI packages, class-variance-authority, clsx, tailwind-merge |
| Forms/validation | React Hook Form, Zod, Hookform resolvers; most current forms use native state/HTML validation |
| Icons | Lucide React |
| Animation | Framer Motion |
| Charts/UI | Recharts |
| Notifications | Sonner and custom Radix toast components |
| Hosting config | Netlify Next.js plugin in `package.json`, `netlify.toml`; Next.js image optimization is disabled |
| Font | Google Inter via `next/font/google` |
| Data source | Static in-memory modules; no deployed marketplace API |

Dependency manifest: [package.json](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/package.json)

Next.js configuration: [next.config.js](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/next.config.js)

Global layout and provider wiring: [app/layout.tsx](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/app/layout.tsx)

### 2.2 Major frontend directories

- `app/`: App Router pages and layouts.
- `components/`: Site shell, navigation, auth, dashboard, admin, help, safety, blog, legal, and marketing components.
- `components/ui/`: reusable Radix/shadcn-style primitives.
- `components/sections/`: homepage marketing sections.
- `lib/`: auth client, static listings, city/location data, help content, blog content, and animation utilities.
- `types/`: shared equipment/listing TypeScript types.

### 2.3 Backend

**Location:** `C:\Users\Lukma\OneDrive\Desktop\backend`

| Area | Evidence |
|---|---|
| Framework | FastAPI, Starlette |
| Python | `>=3.11` |
| ORM/database | SQLAlchemy 2.0 |
| Database | SQLite default for local/tests; PostgreSQL 17 in Docker Compose |
| Passwords | Argon2 via `argon2-cffi` |
| Tokens | PyJWT HS256 access tokens |
| Refresh sessions | Database-backed SHA-256 refresh-token hashes |
| Rate limiting | SlowAPI; memory storage locally, Redis in Compose |
| Server | Uvicorn |
| Validation | Pydantic 2 and EmailStr |
| Tests | pytest and FastAPI TestClient |

Backend dependencies: [pyproject.toml](/C:/Users/Lukma/OneDrive/Desktop/backend/pyproject.toml)

Backend README: [README.md](/C:/Users/Lukma/OneDrive/Desktop/backend/README.md)

Docker topology: [compose.yaml](/C:/Users/Lukma/OneDrive/Desktop/backend/compose.yaml)

## 3. Route and module inventory

### 3.1 Public pages

| Route | Purpose | Implementation |
|---|---|---|
| `/` | Marketplace homepage | Implemented marketing UI, static featured listings |
| `/browse` | Equipment search and filtering | Implemented against static in-memory listings |
| `/equipment/[id]` | Listing detail/gallery | Static listing data; CTAs are not connected |
| `/pricing` | Subscription and featured-promotion plans | Static UI; checkout unavailable |
| `/about` | Company information | Static |
| `/blog` | Blog listing | Static |
| `/blog/[slug]` | Blog article | Static |
| `/help` | Public help center/support form | Help search works locally; support form is UI only |
| `/safety` | Safety guidance/report form | Static; report form does not submit |
| `/terms` | Terms of service | Static |
| `/privacy` | Privacy notice | Static and explicitly documents demo status |
| `/cookies` | Cookie policy | Static |

### 3.2 Authentication pages

| Route | Purpose | Implementation |
|---|---|---|
| `/register` | Owner/renter registration | Calls `/auth/register` |
| `/signup` | Compatibility redirect | Redirects to `/register` |
| `/login` | Login and role-based redirect | Calls `/auth/login` and `/auth/me` |
| `/forgot-password` | Password recovery | UI-only unavailable page; no backend endpoint |

### 3.3 Owner workspace

All owner pages are wrapped by `AuthGate allowedAccountType="owner"` in [app/dashboard/layout.tsx](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/app/dashboard/layout.tsx).

| Route | Purpose | Status |
|---|---|---|
| `/dashboard` | Owner overview and sample metrics | Static/demo |
| `/dashboard/equipment` | Owner listing management | Static sample records and simulated deactivation |
| `/dashboard/list-equipment` | Listing creation entry point | UI placeholder |
| `/dashboard/enquiries` | Owner enquiries | UI-only placeholder |
| `/dashboard/messages` | Owner/renter messaging | UI-only placeholder |
| `/dashboard/notifications` | Notification center | In-memory demo notifications |
| `/dashboard/subscription` | Plans and billing interface | UI-only; no checkout |
| `/dashboard/settings` | Profile/password/preferences | UI-only; no persistence |
| `/dashboard/support` | Support tickets | Static sample tickets |
| `/dashboard/help` | Searchable dashboard help articles | Local static search |

### 3.4 Renter workspace

`/renter` redirects to `/renter/dashboard`; both routes are wrapped by the renter `AuthGate`.

| Route | Purpose | Status |
|---|---|---|
| `/renter/dashboard` | Renter overview and quick actions | Static/demo |

### 3.5 Admin workspace

| Route | Purpose | Status |
|---|---|---|
| `/admin` | Admin overview | Static UI |
| `/admin/listing-review` | Listing moderation | Static UI |
| `/admin/support-requests` | Support request handling | Static UI |
| `/admin/users` | User management | Static UI |
| `/admin/trust-safety` | Trust/safety actions | Static UI |
| `/admin/platform-alerts` | Platform alerts | Static UI |

Admin routes are not wrapped by `AuthGate` and no admin account type or backend authorization exists.

## 4. Feature inventory

### 4.1 Authentication and registration

- **Registration:** Fully implemented at backend level for account creation, with email, phone, full name, owner/renter account type, password, and renter marketing consent. Frontend registration calls the backend.
- **Login:** Fully implemented for valid credentials.
- **Session restore:** Implemented by using the HttpOnly refresh cookie and rotating refresh endpoint.
- **Access token storage:** Access token is kept in React memory, not local storage.
- **Refresh:** Implemented through `/auth/refresh`, 10-minute access-token expiry default, CSRF header/cookie validation, and rotating refresh sessions.
- **Logout:** Implemented; revokes the refresh session and clears cookies.
- **Role routing:** Implemented in frontend login and `AuthGate`.
- **Password reset:** Not implemented.
- **Email verification:** Not implemented.
- **Account deletion/privacy request:** Not implemented.
- **Two-factor authentication:** Not implemented.
- **Social login:** Not implemented.

Evidence:

- [components/auth/auth-provider.tsx](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/components/auth/auth-provider.tsx)
- [lib/auth-client.ts](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/lib/auth-client.ts)
- [app/register/page.tsx](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/app/register/page.tsx)
- [app/login/page.tsx](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/app/login/page.tsx)
- [app/forgot-password/page.tsx](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/app/forgot-password/page.tsx)
- [app/main.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/main.py)

### 4.2 User accounts and profiles

- Backend stores ID, email, Argon2 password hash, full name, phone, account type, marketing consent, and creation timestamp.
- `/auth/me` returns profile fields.
- Profile update, profile photos, business profile, verification, deletion, and password change are not implemented.
- Dashboard settings fields are demo values and do not save.

### 4.3 Equipment catalog

- Nine static listings cover excavators, dump trucks, logistics trucks, bulldozers, wheel loaders, cranes, forklifts, skid steers, and telehandlers.
- One listing has `rented` status.
- Listing fields include category, manufacturer, model, year, hourly/daily/weekly rates, location, distance, status, image gallery, ratings, owner, description, and specs.
- Category type also includes concrete mixers and other, but no concrete-mixer listing currently appears.

Evidence: [lib/listings.ts](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/lib/listings.ts), [types/index.ts](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/types/index.ts)

### 4.4 Search and filtering

The browse page performs client-side filtering and sorting:

- text search across title, manufacturer, and location;
- city filter;
- category filter;
- available/rented status filter;
- maximum daily rate;
- sorting by distance, price, or rating.
- URL query parameters `city` and `category` are read on the browse page.
- The homepage city/category form writes those parameters.

The browser geolocation API attempts to find the nearest Ghana city. Location matching is currently prevented from compiling due to a TypeScript reducer typing error in [lib/ghana-cities.ts](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/lib/ghana-cities.ts).

### 4.5 Equipment details

Implemented as static UI:

- image gallery and thumbnails;
- status/category/rating/location;
- hourly/daily/weekly prices;
- description;
- specifications;
- owner name and “verified owner” label;
- related listings;
- trust indicators.

Not implemented:

- real owner records or verification source;
- real availability calendar;
- real booking;
- real delivery request;
- real contact action;
- persisted favorites;
- reviews submission.

### 4.6 Enquiries and messaging

No backend or frontend submission flow exists. Listing detail “Contact”, “Book Now”, and “Request Delivery” controls do not have implemented submission behavior. Owner enquiry and message pages are placeholders.

### 4.7 Booking

No booking workflow, availability calendar, date selection, rental quote, owner approval, payment, cancellation, or booking model exists.

### 4.8 Pricing and subscriptions

Static plans and promotions are displayed, including Basic, Professional, and Business. No checkout, payment gateway, billing records, or subscription backend exists.

### 4.9 Owner dashboard

The owner shell and overview exist. Metrics and listings are demo values, not database-derived. Listing edit/view/deactivate actions are non-persistent UI behaviors.

### 4.10 Renter dashboard

The renter dashboard is static and reports saved listings, upcoming rentals, messages, trust score, and verification status without corresponding backend records.

### 4.11 Notifications

Demo notifications are stored in React context and reset on page reload. Mark-read operations are simulated with delays. There is no backend notification model or push notification service.

### 4.12 Settings

The settings page is a static form. Save and cancel buttons do not call account APIs. Password fields are demo values and do not change the password.

### 4.13 Help, support, safety, and legal

- Help center search is implemented locally.
- Public and dashboard support forms/ticket lists are static or validate locally.
- Safety report form is UI-only.
- Blog and legal pages are static content.
- The privacy, terms, and cookie pages explicitly state implementation gaps.

### 4.14 Admin

Static moderation, support, user, safety, and alert mockups exist. There is no admin role or backend action.

## 5. User roles and permissions

### 5.1 Backend roles

The backend has two string account types: `owner` and `renter`. The Pydantic registration schema limits values to these two.

Legacy users missing an account type are migrated to `renter` at startup.

Evidence: [app/models.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/models.py), [app/schemas.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/schemas.py), [app/database.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/database.py)

### 5.2 Owner experience

Owners can:

- register and authenticate;
- receive role-directed `/dashboard` routing;
- access owner-only routes protected by frontend `AuthGate`;
- see an owner dashboard shell and static owner data.

Owners cannot currently create/update/delete real listings or manage real enquiries/bookings because those APIs do not exist.

### 5.3 Renter experience

Renters can:

- register and authenticate;
- receive role-directed `/renter/dashboard` routing;
- access renter-only routes protected by frontend `AuthGate`;
- browse static equipment data and use client-side filters.

Renters cannot currently save listings, submit bookings, submit real enquiries, or read/send real messages.

### 5.4 Admin

No backend/admin role exists. `/admin` routes are publicly reachable as Next.js pages and have no authentication gate.

### 5.5 Authorization limitation

The backend has bearer authentication for `/auth/me`, but no owner/renter authorization dependency or owner-only endpoints. There are no marketplace resources to authorize.

## 6. User journeys

### 6.1 Registration

1. User selects account type owner or renter.
2. User enters full name, email, phone, password, confirmation, and optional renter marketing consent.
3. Frontend validates required fields and password length.
4. Frontend sends `POST /auth/register`.
5. Backend hashes the password with Argon2 and attempts to create the user.
6. Duplicate registration returns the same generic accepted response.
7. Frontend redirects to login.

### 6.2 Login

1. User enters email/password.
2. Frontend sends `POST /auth/login`.
3. Backend creates a refresh session and sets refresh/CSRF cookies.
4. Frontend receives an access token.
5. Frontend calls `/auth/me` with the bearer token.
6. Frontend redirects owners to `/dashboard` or renters to `/renter/dashboard`.
7. `AuthGate` prevents cross-role workspace access.

### 6.3 Session restore

1. `AuthProvider` initializes.
2. It calls `/auth/csrf`.
3. If a CSRF cookie exists, it calls `/auth/refresh`.
4. It receives a new access token and fetches `/auth/me`.
5. The access token is scheduled for refresh 30 seconds before expiry.

### 6.4 Logout

1. User chooses sign out.
2. Frontend reads the CSRF cookie and sends `/auth/logout` with `X-CSRF-Token`.
3. Backend revokes the refresh session and clears auth cookies.
4. Frontend clears in-memory auth state and redirects to login.

### 6.5 Listing discovery

1. Homepage optionally uses browser geolocation.
2. User selects city/category and searches.
3. Browse page reads query parameters.
4. Browse page filters static `allListings`.
5. User opens `/equipment/[id]`.
6. Static detail, gallery, specifications, and pricing are displayed.

### 6.6 Listing equipment

1. Public navigation routes to login with a redirect.
2. Authenticated owner may navigate to `/dashboard/list-equipment`.
3. The page explains intended behavior but does not show a submission form.
4. No listing is created or submitted.

### 6.7 Enquiry/booking

The UI presents controls and owner text, but no complete journey exists. Contact, booking, and delivery actions do not submit data or create database records.

### 6.8 Forgot password

The journey reaches an unavailable page. No reset email or endpoint exists.

## 7. Backend and database

### 7.1 Architecture

FastAPI application factory: [app/main.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/main.py)

The application creates SQLAlchemy engine/session state during startup and exposes a lifespan, health, authentication, and CORS middleware.

There is no service/repository/module separation for marketplace resources. The backend is a monolithic authentication starter.

### 7.2 Database

- SQLAlchemy declarative models.
- SQLite local default.
- PostgreSQL 17 for Docker.
- Redis 7 for shared rate limiting.
- Startup adds missing profile columns dynamically to an existing `users` table.
- No migration framework or migration history is present.

### 7.3 Models and relationships

#### `User`

- `id`
- `email`, unique and indexed
- `password_hash`
- `full_name`
- `phone`
- `account_type`
- `marketing_consent`
- `created_at`
- one-to-many refresh sessions

#### `RefreshSession`

- `id`
- `user_id`, foreign key to `users.id`, cascade delete
- `token_hash`, unique and indexed
- `expires_at`
- `revoked_at`
- `created_at`

Evidence: [app/models.py](/C:/Users/Lukma/OneDrive/Desktop/backend/app/models.py)

There are no listing, booking, enquiry, message, notification, subscription, category, review, or media models.

### 7.4 API endpoints

| Method | Route | Authentication |
|---|---|---|
| GET | `/health` | None |
| GET | `/auth/csrf` | Optional origin validation |
| POST | `/auth/register` | 5/minute IP limit |
| POST | `/auth/login` | 5/minute IP limit |
| POST | `/auth/refresh` | CSRF and refresh cookie |
| POST | `/auth/logout` | CSRF and refresh cookie |
| GET | `/auth/me` | Bearer access token |

FastAPI `/docs` and `/openapi.json` are available.

### 7.5 Authentication mechanism

- Argon2 password hashing.
- Dummy Argon2 hash for login timing mitigation.
- HS256 JWT access tokens with `sub`, `type`, `iat`, `exp`, and `jti`.
- 10-minute access-token default.
- 14-day refresh-session default.
- Refresh tokens are opaque secrets hashed with SHA-256 before storage.
- Refresh-token and CSRF cookies use `SameSite=Strict`.
- Refresh cookie is HttpOnly; CSRF cookie is readable.
- Logout revokes refresh sessions.
- Access tokens remain usable until expiry after logout.

### 7.6 File and image storage

- No backend upload endpoint or file model exists.
- Listing images are external Pexels URLs embedded in frontend static data.
- Next.js image optimization is disabled.
- No object storage, S3, Azure Blob, Cloudinary, or Supabase storage integration is configured.

### 7.7 External integrations

Verified:

- Pexels external image URLs;
- Google Inter font;
- browser geolocation;
- Netlify deployment plugin.

Not verified or not implemented:

- Supabase package is installed, but no Supabase client/data connection is used.
- No email provider.
- No SMS provider.
- No maps/geocoding API.
- No payment provider.
- No push notification provider.
- No analytics or tracking package identified.

## 8. Frontend/backend communication

The frontend auth client reads `NEXT_PUBLIC_API_URL`, defaulting to `http://localhost:8000`, and sends `credentials: include` on requests.

Evidence: [lib/auth-client.ts](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/lib/auth-client.ts)

- Registration uses JSON POST.
- Login uses JSON POST and returns an access token.
- `/auth/me` uses `Authorization: Bearer`.
- CSRF is acquired before refresh/logout.
- Refresh/logout require `X-CSRF-Token`.
- CORS must allow the exact browser-visible frontend origin.
- Cookies require same-site frontend/API deployment or an intentionally revised cross-site policy.

No marketplace frontend function calls the backend besides auth.

## 9. Interface and design system

### 9.1 Brand colors

Defined in [app/globals.css](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/app/globals.css):

- Navy `#0F172A`
- Background `#F8FAFC`
- Orange accent `#F97316`
- Emerald success `#10B981`
- warning yellow
- destructive red

Dark mode variables also exist.

### 9.2 Typography

- Inter
- Bold, large tracking-tight headlines
- Muted slate supporting text
- Uppercase letter-spaced section labels

### 9.3 Components

The UI uses a broad Radix/shadcn component set:

- accordion, alert/dialog, avatar, badge, breadcrumb, button, calendar, card, checkbox, command, drawer, dropdown, form, input, label, navigation menu, pagination, popover, progress, radio, scroll area, select, separator, sheet, skeleton, slider, switch, tabs, textarea, toast, toggle, tooltip.

### 9.4 Navigation

- Sticky public navbar with Browse, How It Works, List Equipment, and Pricing.
- Collapsible mobile menu.
- Site shell hides public navbar/footer in dashboard, renter, and admin workspaces.
- Owner dashboard: collapsible desktop sidebar and off-canvas mobile sidebar.
- Renter dashboard: no dedicated renter navigation shell.
- Admin: fixed desktop sidebar and static mobile layout.

### 9.5 Layout conventions

- `max-w-7xl` centered public containers.
- Dashboard content up to `max-w-[1440px]`.
- `rounded-xl`/`rounded-2xl` cards.
- thin `border-border` sections.
- navy primary and orange action accents.
- responsive grids with `sm`, `md`, `lg`, and `xl` breakpoints.

### 9.6 Responsive behavior

- Mobile-first Tailwind breakpoints.
- Desktop/mobile navbar variants.
- Owner sidebar becomes an off-canvas drawer.
- Tables are not used heavily; cards and grids reflow.
- Filter panel and search controls stack on small screens.
- Detail and dashboard layouts reduce to single columns.

### 9.7 Reusable elements

- `SiteShell`
- `AuthShell`
- `AuthProvider`/`AuthGate`
- `DashboardShell`/`DashboardProvider`
- cards and badges
- Radix UI primitives
- static marketing sections
- footer and navigation components

## 10. Implementation status

| Feature | Classification | Evidence/limitation |
|---|---|---|
| Registration | Fully implemented (backend + frontend) | `/auth/register` |
| Login | Fully implemented (backend + frontend) | `/auth/login`, `/auth/me` |
| Session refresh/logout | Fully implemented | Rotating refresh sessions |
| Password reset | UI only / not implemented | Forgot-password page |
| Email verification | Not implemented | No endpoint/provider |
| Owner/renter role routing | Fully implemented | Account type and frontend gates |
| Owner/renter authorization on backend | Partially implemented | Auth token exists, no marketplace authorization |
| Public search/filter | Fully implemented for static data | Browse page |
| Location search/geolocation | Broken/requires verification | TypeScript reducer error |
| Equipment detail | Fully implemented for static data | Equipment detail page |
| Real listings API/database | Not implemented | Static `allListings` |
| Listing creation/edit/delete | UI only | Placeholder/sample pages |
| Listing moderation | UI only | Admin static data |
| Enquiries | UI only/not implemented | Placeholder page |
| Messaging | UI only/not implemented | Placeholder page |
| Booking | Not implemented | No booking UI or API |
| Pricing display | Fully implemented as static UI | Pricing page |
| Billing checkout | Not implemented | Explicit demo message |
| Owner dashboard | Partially implemented | Shell works; metrics/listings demo |
| Renter dashboard | UI only | No real records |
| Notifications | UI only/demo | React-context data |
| Account settings | UI only | Inputs not persisted |
| Public help | Partially implemented | Local search works; support form UI-only |
| Safety reporting | UI only | Form does not submit |
| Legal pages | Fully implemented as static content | Requires legal/business confirmation |
| Blog | Fully implemented as static content | Static module |
| Admin workspace | UI only | Static and no authorization |

## 11. Mobile application considerations

### 11.1 Preserve

- Owner/renter role selection and role-specific navigation.
- Registration and login concepts.
- Equipment discovery by category, city, status, and price.
- Equipment detail, specifications, photos, owner summary, and pricing.
- Hourly/daily/weekly pricing presentation.
- Owner dashboard for listings and account health.
- Renter dashboard for favorites, rentals, and notifications.
- Help, safety, legal, and support access.
- Deep links from notifications or links to equipment detail.

### 11.2 Redesign for mobile

- Replace desktop filter panels with bottom sheets or compact filter screens.
- Replace static browse cards with native list/map split views.
- Replace dashboard sidebars with bottom tabs for primary owner/renter actions.
- Use platform-native date/availability pickers and confirmation sheets.
- Use native message threads with unread counts and offline handling.
- Present subscription/billing with native app-store constraints and backend payment policy.
- Replace marketing-heavy pages with concise mobile onboarding and discovery.
- Use platform-native alerts and permissions prompts rather than browser geolocation prompts.

### 11.3 Mobile-specific opportunities

- Camera and photo library access for listing images and damage documentation.
- Multiple-image upload with compression, preview, reordering, and offline retry.
- Push notifications for enquiries, booking updates, approvals, messages, payments, and expirations.
- Location permission for nearest equipment and coordinates.
- Map view with user location, listing pins, distance, and routing.
- QR or deep link support for listing sharing.
- Biometric authentication for app unlock and sensitive actions.
- Offline caching for browse results, last-viewed listings, and support drafts.
- Background synchronization and network-state recovery.
- Secure platform keychain/keystore storage for sensitive auth state.

### 11.4 Mobile auth decisions

- Do not store refresh tokens in ordinary app preferences.
- Choose whether secure native secure storage plus refresh-cookie restrictions are compatible with the backend.
- Mobile apps will need a documented refresh strategy; browser `SameSite` cookies may not be the best native transport.
- Decide whether access tokens remain in memory and how refresh is handled after process restart.
- Add token revocation, logout, account recovery, and device/session management.

## 12. Security and technical risks

### 12.1 Security strengths

- Argon2 password hashing.
- Generic duplicate-registration response.
- HttpOnly refresh cookies.
- CSRF validation for refresh/logout.
- Short-lived bearer access token.
- Refresh-session rotation and revocation.
- Origin/CORS validation.
- Security headers.
- Rate limiting and IP keying.
- Production settings reject SQLite, memory rate limiting, and insecure cookies.
- Access token is not placed in local storage.

### 12.2 Security risks and gaps

1. **No email verification or account ownership proof.** Public registration accepts claimed owner/renter roles and email addresses.
2. **No verified owner upgrade process.** Legacy users default to renter; the README requires an external administrative process, but no backend process exists.
3. **Admin routes are unauthenticated and the admin role is absent.** Static admin pages are accessible wherever the frontend is deployed.
4. **No authorization for owner/renter resources.** Current backend authentication only identifies a user, not their permission over a resource.
5. **Password reset is not implemented.** No reset tokens or email delivery provider exist.
6. **No account/profile update or deletion endpoints.** Data correction and deletion workflows cannot meet privacy requirements.
7. **Refresh cookie policy assumes same-site deployment.** Cross-platform/mobile and cross-domain deployments need deliberate redesign.
8. **Dynamic startup schema modification** can be unsafe for controlled production migrations.
9. **No migration framework** means schema drift and production rollback risk.
10. **No account session listing/revocation-all or cleanup job** for refresh sessions.
11. **No security logging/audit trail.** There is no login audit, moderation audit, support audit, or administrative audit.
12. **No backend monitoring, backup, or recovery setup** is documented as implemented.
13. **Frontend secret exposure risk.** `NEXT_PUBLIC_*` variables are intentionally public; only backend configuration must retain secrets.
14. **Static owner verification and trust claims are not evidence-backed.**
15. **External Pexels URLs create third-party/network dependencies.** No asset ownership or storage policy is established.
16. **Footer contact details and support form delivery are not verified.** They are not suitable launch channels.
17. **No privacy/security terms for support or safety submissions** because those submissions are not connected.
18. **No API endpoint for marketplace data.** A mobile app cannot reuse listing, booking, message, or notification capabilities.
19. **No real file upload validation or malware scanning architecture.**
20. **No payment or financial controls** exist, despite billing UI.

### 12.3 Technical risks

- Frontend TypeScript check fails in `lib/ghana-cities.ts`.
- Backend test suite fails currently: refresh-cookie clearing assertion and rate-limit state isolation across test cases.
- `npm run lint` may be obsolete/incompatible in Next.js 13.5; lint script was not treated as a successful validation.
- Netlify and local deployment configuration has not been verified.
- Docker Compose requires the `.env` file and real secrets.
- The backend app may have no writable/connected PostgreSQL instance in the current environment.
- No automated end-to-end browser test suite was identified.
- Static demo values can be mistaken for live marketplace activity.
- Broken footer routes: `/list`, `/categories`, and `/contact` have no matching app route in the current route inventory.
- The footer includes `/list` while the actual owner route is `/dashboard/list-equipment`.
- `HelpPage` and public help content contain claims that may no longer match implementation; it describes reset and editing as if available while no services exist.
- Admin layout sign-out only navigates to login and does not call `signOutRequest`.
- No centralized API client for non-auth operations.

## 13. Verification status

### 13.1 Frontend validation

`tsc --noEmit` was run and failed on [lib/ghana-cities.ts](/C:/Users/Lukma/copilot-worktrees/frontend/medguard566-create-silver-enigma/lib/ghana-cities.ts):

- reduce initializer typed as the city union instead of `{ city, distance }`;
- likely prevents the geolocation helper from compiling.

No browser interaction or full Next.js build was treated as a successful validation during this audit.

### 13.2 Backend validation

The backend pytest suite was run and failed 2 tests:

- logout cookie-clearing assertion did not observe the refresh cookie disappear in the TestClient;
- the second test received `429 Too Many Requests`, attributed to rate limiter state/counter isolation behavior observed across tests.

The test suite needs investigation before backend reuse is considered production-ready.

## 14. Complete feature inventory

| Feature | Current status |
|---|---|
| Homepage/marketing | Implemented UI |
| Registration owner/renter | Implemented backend and frontend |
| Login/logout | Implemented backend and frontend |
| Access/refresh auth | Implemented |
| Password reset | Not implemented |
| Email verification | Not implemented |
| Profile read | Implemented |
| Profile edit/delete | Not implemented |
| Role routing | Implemented |
| Equipment browse/search/filter | Implemented for static data |
| URL search parameters | Implemented |
| Geolocation nearest city | Broken/requires verification |
| Equipment detail/gallery/specs | Implemented for static data |
| Equipment category data | Static UI/type data |
| Real listing CRUD | Not implemented |
| Listing moderation | UI only |
| Daily/hourly/weekly pricing display | Implemented for static data |
| Real availability | Not implemented |
| Enquiries | UI only |
| Messaging | UI only |
| Booking | Not implemented |
| Delivery request | UI only/no action |
| Owner dashboard | Demo UI |
| Renter dashboard | Demo UI |
| Favorites/saved listings | Not implemented |
| In-app notifications | Demo React state |
| Push notifications | Not implemented |
| Subscription plans | Static UI |
| Billing/checkout | Not implemented |
| Account settings | UI only |
| Help center | Local static search plus UI-only support |
| Safety reports | UI only |
| Blog | Static content |
| Legal pages | Static content |
| Admin overview/moderation/users/safety | Static UI only |

## 15. Backend capabilities available for mobile reuse

Immediately reusable conceptually, subject to deployment and test repair:

- `/auth/register`
- `/auth/login`
- `/auth/csrf`
- `/auth/refresh`
- `/auth/logout`
- `/auth/me`
- `/health`
- Argon2 password hashing
- JWT access-token creation/validation
- database-backed rotating refresh sessions
- SlowAPI rate limiting
- CORS and security-header middleware
- SQLAlchemy session/provider pattern
- SQLite local and PostgreSQL Docker database setup
- Redis-backed local Compose rate limiting

Not available for mobile reuse:

- listing CRUD/search
- categories
- reviews
- owner verification
- availability
- booking
- cancellation
- enquiries
- messaging
- notifications
- push device registration
- payment/subscription
- file/upload
- profile update/delete
- password reset
- email verification
- support/tickets
- admin/moderation APIs
- geospatial API

## 16. Incomplete or broken functionality

1. Frontend geolocation helper TypeScript error.
2. Backend test suite: refresh logout cookie assertion failure.
3. Backend test suite: rate-limit isolation failure/429.
4. Forgot password/reset.
5. Email verification.
6. Profile editing/deletion.
7. Password change.
8. Account role verification/owner approval.
9. Real listing create/edit/deactivate.
10. Real listing moderation.
11. Real marketplace search/listing API.
12. Real enquiry submission and management.
13. Real messaging.
14. Real booking and availability.
15. Real delivery requests.
16. Real reviews/rating submission.
17. Saved/favorite listings.
18. Real notification backend/push.
19. Billing/checkout.
20. Subscription entitlement enforcement.
21. Support ticket creation/status.
22. Safety reporting delivery.
23. Admin authentication and actions.
24. File/image upload.
25. Broken footer routes `/list`, `/categories`, `/contact`.
26. Listing detail CTAs do not perform real actions.
27. Renter dashboard values are static.
28. Owner dashboard values are static.
29. Account settings values are static.
30. Database migration framework absent.

## 17. Recommended mobile application requirements

### 17.1 MVP

- Native iOS and Android authentication and secure session restoration.
- Owner and renter account types with backend-verified permissions.
- Equipment search, category/price/location filters, and map/list views.
- Equipment detail, photo galleries, specifications, availability, and pricing.
- Listing creation/editing with camera, photo library, and multi-image upload.
- Owner listing management and status.
- Enquiry submission and owner inbox.
- Messaging threads with notifications.
- Booking request, owner acceptance/rejection, renter cancellation, and status history.
- Profile, password, notification, privacy, and account settings.
- Help, safety, support, terms, privacy, and cookie pages.
- Push notifications and deep links.
- Location permissions and nearest-equipment discovery.
- API pagination, filtering, caching, and offline error states.
- Audit logging and moderation workflows.

### 17.2 Later versions

- Payments and payouts.
- Insurance and damage claims.
- Reviews and verified rental history.
- Delivery/transport booking.
- Operator verification.
- Document/ID verification.
- In-app signature/contracts.
- Real-time map tracking.
- Advanced analytics for owners.
- Saved searches and recommendation alerts.
- Multi-language support.
- Promotions and subscription management.

## 18. Important technical decisions before development

1. Choose native React Native/Expo, Flutter, or separate native iOS/Android stacks.
2. Decide whether to extend FastAPI or replace the backend foundation.
3. Define canonical marketplace entities and relationships.
4. Choose PostgreSQL as the production database and add versioned migrations.
5. Replace direct startup table alteration with migration tooling.
6. Select object storage and define upload, validation, and moderation policies.
7. Decide mobile token transport and secure storage.
8. Redesign CORS, CSRF, and cookie/session policy for native apps.
9. Define owner/renter/admin authorization and verification rules.
10. Define account verification and owner vetting.
11. Add email verification and password recovery provider.
12. Choose push notification provider and device-token architecture.
13. Choose maps, geocoding, and reverse-geocoding providers.
14. Define availability and booking domain rules.
15. Decide payment provider and escrow/payment responsibility.
16. Define subscription/business rules and app-store policy implications.
17. Decide whether static plans are retained or redesigned.
18. Define notification channels and preference model.
19. Define support-ticket and safety-report workflows.
20. Establish deletion, retention, export, and consent policies.
21. Establish production logging, metrics, tracing, backup, and incident response.
22. Establish test strategy covering auth, authorization, uploads, bookings, and race conditions.
23. Verify deployed frontend/API domains, HTTPS, cookies, CORS, and secret management.
24. Decide content moderation and listing review policy.
25. Set source of truth for categories and listing fields.
26. Reconcile Ghana/US location and currency inconsistencies before mobile launch.
27. Decide market scope, locale, taxation, distance units, and currency display.
28. Define API versioning and backward compatibility.
29. Repair or replace the frontend static catalog before mobile development should depend on it.
30. Define minimum offline and network-recovery behavior.

## 19. Notable product inconsistencies

- The homepage and listings use US locations and prices, while location/city search is Ghana-specific.
- The homepage claims 12,000+ listings and 3,500+ owners, but only nine static listings exist.
- The dashboard presents professional plans and sample subscription renewals with no checkout.
- Renter verification and saved-rental statistics are presented as fact but have no data source.
- Footer contact details and legal details are not verified.
- Public help text claims password reset and listing editing work, while those features do not exist.
- Static “verified owner” and “insured booking” labels imply services not represented by backend models or verification flows.
