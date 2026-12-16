# Travancore Post: Project Documentation

*Version 1.0 (draft) · December 8, 2026*

## 1. Overview

Travancore Post is a Malayalam news website (single-language; external translation support will be added in a future phase). Admins and editors publish articles through a secured admin panel, and readers browse publicly without creating accounts. Revenue comes mainly from direct sponsor ads that admins manage themselves.

### Key decisions

| Area | Decision |
| --- | --- |
| Content source | Own articles, written by admins and editors |
| Reader access | Public, no accounts |
| Staff roles | Admin, Editor |
| Language | Malayalam (`ml`) — external translation to be added later |
| Article editor | Tiptap (rich text / WYSIWYG) |
| Publishing workflow | Draft → Review → Scheduled → Published → Archived |
| Media storage | Cloudinary |
| Staff authentication | Email and password with JWT (access and refresh tokens) |
| Newsletter | Resend |
| Database | MongoDB Atlas |
| Hosting | Hostinger VPS |
| Monetization | Direct sponsor ads, managed by admins |

### Core features

- Categories and tags
- Search
- Trending / most-viewed articles
- Newsletter subscription
- Breaking news ticker / banner
- Sponsor ad placements with scheduling and tracking
- Admin analytics dashboard
- Social sharing, SEO and OpenGraph tags

## 2. Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas with Mongoose |
| Validation | Zod (schemas shared between frontend and backend) |
| Auth | jsonwebtoken, bcrypt |
| Rich text editor | Tiptap |
| Media | Cloudinary (signed uploads, image transformations) |
| Email | Resend (newsletter and confirmation emails) |
| Scheduler | node-cron polling job (BullMQ + Redis only if you outgrow it) |
| i18n | next-intl |
| Reverse proxy | Nginx |
| SSL | Let's Encrypt via Certbot |
| Process management | Docker Compose (or PM2) |

## 3. Users and Roles

Readers are anonymous visitors with no accounts. Only staff log in.

| Capability | Reader | Editor | Admin |
| --- | --- | --- | --- |
| Read published articles, search, subscribe | Yes | Yes | Yes |
| Create and edit own articles | No | Yes | Yes |
| Submit own article for review | No | Yes | Yes |
| Upload media | No | Yes | Yes |
| Approve, reject, schedule, publish articles | No | No | Yes |
| Archive articles | No | No | Yes |
| Edit any article | No | No | Yes |
| Manage categories, tags, static pages | No | No | Yes |
| Manage breaking news | No | No | Yes |
| Manage ads and campaigns | No | No | Yes |
| Manage users and subscribers | No | No | Yes |
| View analytics dashboard | No | Own articles only | Full |

## 4. System Architecture

```
Browser
   |
 Nginx (SSL termination, reverse proxy)
   |-- <your-domain>        -> Next.js web app (port 3000)
   |-- api.<your-domain>    -> Express API (port 4000)
                                  |-- MongoDB Atlas
                                  |-- Cloudinary
                                  |-- Resend
                                  |-- Scheduler (publishes scheduled articles)
```

**Rendering strategy**

- Public pages (home, category, article, tag) use server rendering with incremental revalidation, so they are fast and fully crawlable by search engines.
- The admin panel lives under `/admin` and renders on the client, calling the API with the access token.
- Search results and ad slots load on the client after the page renders.

## 5. Article Workflow

```
Draft → Review → Scheduled → Published → Archived
```

| Transition | Who | Notes |
| --- | --- | --- |
| Draft → Review | Editor or Admin | Editor submits finished work |
| Review → Draft | Admin | Rejected with a note; editor revises |
| Review → Scheduled | Admin | Requires a future `scheduledAt` |
| Review → Published | Admin | Publishes immediately, sets `publishedAt` |
| Scheduled → Published | System | Scheduler job, runs every minute |
| Scheduled → Draft | Admin | Cancel schedule |
| Published → Archived | Admin | Removed from public listings; URL shows a notice or redirects |
| Archived → Draft | Admin | Restore for editing |

**Scheduler:** a job runs every minute and publishes any article with `status = scheduled` and `scheduledAt <= now`. It must be idempotent (use an atomic `findOneAndUpdate`) so a restart or a second instance never publishes twice. After publishing, it triggers cache revalidation for the affected pages.

## 6. Database Schema (MongoDB)

### users

```ts
interface User {
  _id: ObjectId;
  name: string;
  email: string;            // unique, lowercase
  passwordHash: string;     // bcrypt
  role: 'admin' | 'editor';
  isActive: boolean;
  refreshTokens: { tokenHash: string; expiresAt: Date; userAgent?: string }[];
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### articles

Each story is stored as a single Malayalam document with a globally unique `slug`. (Multi-language translation will be added later using an external translation service.)

```ts
interface Article {
  _id: ObjectId;
  slug: string;                    // globally unique
  title: string;
  summary: string;
  body: object;                    // Tiptap JSON (source of truth)
  bodyHtml: string;                // sanitized HTML for rendering
  coverImage?: { url: string; publicId: string; alt: string };
  category: ObjectId;              // ref categories
  tags: ObjectId[];                // ref tags
  keywords: string[];              // hidden search keywords (max 15, 2-40 chars each)
  keywordsNormalized: string[];    // server-computed canonical keywords (never returned)
  author: ObjectId;                // ref users
  status: 'draft' | 'review' | 'scheduled' | 'published' | 'archived';
  reviewNote?: string;             // rejection feedback
  scheduledAt?: Date;
  publishedAt?: Date;
  archivedAt?: Date;
  isBreaking: boolean;
  seo?: { metaTitle?: string; metaDescription?: string; ogImage?: string };
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes:** `{ slug }` unique; `{ status, publishedAt: -1 }`; `{ category, status, publishedAt: -1 }`; `{ tags }`; `{ keywordsNormalized }`; `{ status, scheduledAt }` for the scheduler; weighted text index (`article_search_text`) on `title` (weight 10), `keywords` (weight 8), and `summary` (weight 3) with `default_language: 'none'`.

### categories and tags

```ts
interface Category {
  _id: ObjectId;
  name: string;
  slug: string;             // unique
  order: number;
  isActive: boolean;
}
// Tag has the same shape without order.
```

### articleDailyViews

Stores one document per article per day, updated with `$inc`. Trending is calculated from the last 24 to 72 hours of this data, so one viral spike from last month does not dominate.

```ts
interface ArticleDailyView { articleId: ObjectId; date: string; views: number } // unique on articleId + date
```

### ads

```ts
interface Ad {
  _id: ObjectId;
  advertiserName: string;
  title: string;                       // internal name
  creative: { url: string; publicId: string; alt: string };
  targetUrl: string;
  slots: string[];
  targeting: { layouts: string[]; categories: ObjectId[] };
  startDate: Date;
  endDate: Date;
  status: 'draft' | 'active' | 'paused' | 'ended';
  weight: number;                      // for rotating multiple ads in one slot
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

### adDailyStats

```ts
interface AdDailyStat { adId: ObjectId; date: string; impressions: number; clicks: number } // unique on adId + date
```

### subscribers

```ts
interface Subscriber {
  _id: ObjectId;
  email: string;                       // unique
  status: 'pending' | 'confirmed' | 'unsubscribed';
  confirmToken: string;
  unsubscribeToken: string;
  subscribedAt: Date;
  confirmedAt?: Date;
}
```

### breakingNews

```ts
interface BreakingNews {
  _id: ObjectId;
  text: string;
  article?: ObjectId;                  // optional link to a story
  startsAt: Date;
  expiresAt: Date;
  isActive: boolean;
}
```

### pages

Static pages such as About, Contact, Privacy Policy and Terms.

## 7. API Design

Base path: `/api/v1`. All responses are JSON. Lists are paginated with `page` and `limit`.

### Public

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/articles` | List published articles (filter by `category`, `subcategory`, `tag`) |
| GET | `/articles/:slug` | Single article |
| POST | `/articles/:id/view` | Record a view |
| GET | `/articles/trending` | Most-viewed recent articles |
| GET | `/search?q=` | Search published articles |
| GET | `/categories`, `/tags` | Taxonomy |
| GET | `/breaking` | Active breaking news |
| GET | `/pages/:slug` | Static pages |
| GET | `/ads/page?layout=&category=` | Pick active ads for a page layout |
| POST | `/ads/:id/impression` | Record an impression |
| GET | `/ads/:id/click` | Record a click, then redirect to the advertiser URL |
| POST | `/newsletter/subscribe` | Start double opt-in |
| GET | `/newsletter/confirm?token=` | Confirm subscription |
| GET | `/newsletter/unsubscribe?token=` | One-click unsubscribe |

### Auth

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/login` | Returns access token, sets refresh cookie |
| POST | `/auth/refresh` | Rotates refresh token, returns new access token |
| POST | `/auth/logout` | Revokes refresh token |
| GET | `/auth/me` | Current user |

### Admin and editor (requires a valid access token)

| Method | Endpoint | Role |
| --- | --- | --- |
| GET, POST | `/admin/articles` | Editor, Admin |
| GET | `/admin/articles/keywords/suggest?q=` | Editor, Admin (type-ahead keyword suggestions) |
| GET, PATCH, DELETE | `/admin/articles/:id` | Owner or Admin |
| POST | `/admin/articles/:id/submit` | Editor, Admin |
| POST | `/admin/articles/:id/reject` | Admin |
| POST | `/admin/articles/:id/schedule` | Admin |
| POST | `/admin/articles/:id/publish` | Admin |
| POST | `/admin/articles/:id/archive` | Admin |
| POST | `/admin/media/sign` | Editor, Admin (Cloudinary upload signature) |
| CRUD | `/admin/categories`, `/admin/tags`, `/admin/pages` | Admin |
| CRUD | `/admin/breaking` | Admin |
| CRUD | `/admin/ads` | Admin |
| CRUD | `/admin/users` | Admin |
| GET | `/admin/subscribers` | Admin |
| POST | `/admin/newsletter/send` | Admin |
| GET | `/admin/analytics/*` | Editor (own), Admin (all) |

## 8. Authentication and Security

**Authentication**

- Passwords are hashed with bcrypt (cost 12 or higher).
- Access token: short-lived (about 15 minutes), kept in memory on the client and sent as a Bearer header.
- Refresh token: about 7 days, stored in an `httpOnly`, `secure`, `sameSite` cookie. Only a hash is stored in the database.
- Refresh tokens rotate on every use. Reusing an old token revokes that session.
- Role middleware (`requireRole('admin')`) guards every admin route.

**Hardening checklist**

- `helmet` for security headers and a strict CORS allowlist.
- Rate limiting on login, subscribe and view/impression endpoints.
- Zod validation on every request body and query.
- Sanitize article HTML on save (for example with `sanitize-html`) and never render unsanitized HTML.
- Protect against NoSQL injection (reject operator keys such as `$` in user input).
- Signed Cloudinary uploads only, with file type and size limits.
- Secrets only in environment variables, never in the repository.
- Impression and click tracking stores counts only, with no personal data.

## 9. Malayalam Typography & Search

- The site runs in Malayalam (`ml`). Translation into other languages will be added later using an external translation service.
- Use a Malayalam-capable font (for example Noto Sans Malayalam through `next/font`) and test line height, since Malayalam script needs more vertical space.
- Slugs: allow English (transliterated) slugs for Malayalam articles, which keeps URLs shareable and avoids encoding problems.
- **Search:** MongoDB's built-in text index has no Malayalam language support. Articles use a weighted text index (`article_search_text`: `title` weight 10, `keywords` weight 8, `summary` weight 3) with `default_language: 'none'`, plus hidden normalized `keywordsNormalized` (NFC, lowercase, ZWJ/ZWNJ stripped; max 15 keywords, 2–40 chars each). `GET /api/v1/search` ranks results in order: (1) exact `keywordsNormalized` match, newest first; (2) weighted `$text` match by `textScore`, then newest first; (3) case-insensitive regex fallback across `title`, `summary`, and `keywords` when steps 1–2 match nothing. Atlas Search with custom analyzers can replace this later.

## 10. Ads Module (Direct Sponsors)

Because ads are the main revenue source, this is a first-class module rather than an add-on.

### Placement slots & naming scheme

Slots follow `<layout>-<nn>` (`^[a-z]+(-[a-z]+)*-\d{2}$`), numbered sequentially from `01` in reading order within each layout. Numbers are permanent (never renumbered or reused); retired slots are marked `isActive: false`.

Supported layouts: `site`, `home`, `category` (formerly `category-default`), `subcategory`, `tag`, `article`, `search`, `podcasts`, `podcast`, `events`.

Every slot carries a developer-managed `description` (read-only for admins), `format` (from `AD_FORMATS`), `order`, and `isActive` flag. See `README.md` for the full slot-by-layout and format tables.

### Behavior

- An ad is eligible when `status = active`, today falls between `startDate` and `endDate`, and layout/category targeting match the page.
- If several ads are eligible for one slot, pick one using `weight`.
- A scheduled job (or the same minute-level job) marks ads as `ended` after `endDate`.
- **Impressions** are counted when the ad is at least half visible (IntersectionObserver), once per page view.
- **Clicks** go through `/ads/:id/click`, which counts the click and redirects, so tracking cannot be bypassed.
- Daily counters use `$inc` on `adDailyStats` instead of one document per event.
- Reserve each slot's height in CSS so ads loading late do not shift the layout (this protects Core Web Vitals).
- Label every ad as Sponsored and use `rel="sponsored noopener"` on links.

### Admin screens

- Ad list with filters (status, slot, advertiser) and quick pause/resume.
- Create/edit form: advertiser, creative upload (Cloudinary), target URL, slots, targeting, dates, weight.
- Per-ad performance view: impressions, clicks, CTR by day.
- Advertiser-facing exportable reports are planned for a later phase.

## 11. Newsletter (Resend)

- Readers subscribe with an email address.
- **Double opt-in:** a confirmation email is sent; the subscriber is only active after clicking the link.
- Every email includes a one-click unsubscribe link using `unsubscribeToken`.
- Admins send a newsletter manually from the panel in version 1 (pick articles, preview, send). An automated daily or weekly digest can come later.
- Send in batches and handle Resend webhooks for bounces and complaints, marking those addresses as unsubscribed.
- Verify your sending domain (SPF, DKIM and DMARC) before launch.

## 12. Media (Cloudinary)

- The admin panel requests a signature from `/admin/media/sign` and uploads directly to Cloudinary, so large files never pass through your VPS.
- Store `url` and `publicId` for every image. The `publicId` is needed for deletion and transformations.
- Use Cloudinary transformations (automatic format and quality, responsive widths) together with `next/image`.
- Require alt text for every cover image.

## 13. SEO and Performance

- Server-rendered public pages with revalidation when articles are published or edited.
- `sitemap.xml` plus a Google News-style sitemap for recent articles, and `robots.txt`.
- JSON-LD `NewsArticle` structured data, canonical URLs, OpenGraph and Twitter card tags.
- Social sharing buttons (WhatsApp, Facebook, X, copy link). WhatsApp matters most for local news audiences.
- Image optimization, lazy loading below the fold, and a target of good Core Web Vitals.

## 14. Admin Analytics Dashboard

- Page views over time and top articles (today, 7 days, 30 days).
- Views by category and top articles.
- Ad performance: impressions, clicks and CTR per campaign.
- Subscriber growth and unsubscribe counts.
- Editor activity: articles by status and by author.

## 15. Project Structure

```
travancore-post/
├── apps/
│   ├── web/                 # Next.js (public site + /admin)
│   │   ├── app/             # Public routes
│   │   ├── app/admin/       # Admin panel
│   │   └── components/
│   └── api/                 # Express (TypeScript)
│       └── src/
│           ├── config/
│           ├── models/
│           ├── routes/
│           ├── controllers/
│           ├── services/    # article, ad, newsletter, media
│           ├── middleware/  # auth, roles, validate, rateLimit
│           ├── jobs/        # scheduler
│           └── utils/
├── packages/
│   └── shared/              # Zod schemas and shared TypeScript types
├── nginx/
├── docker-compose.yml
└── README.md
```

## 16. Deployment (Hostinger VPS)

1. Provision Ubuntu LTS, create a non-root user, enable SSH keys, and turn on the `ufw` firewall (allow only SSH, HTTP and HTTPS).
2. Install Docker and Docker Compose (or Node and PM2).
3. In Atlas, create the cluster and allow your VPS IP address in Network Access.
4. Point DNS for `<your-domain>` and `api.<your-domain>` to the VPS.
5. Configure Nginx as a reverse proxy to the web (3000) and API (4000) containers.
6. Issue SSL certificates with Certbot and enable auto-renewal.
7. Run `docker compose up -d` with production environment variables.
8. Run only **one** API instance, or make sure the scheduler is safe to run twice.

**Operations**

- Backups: check which backup options your Atlas tier includes (the free tier is limited). Consider scheduled `mongodump` backups stored off the server before launch.
- Logging and monitoring: container logs plus an uptime monitor.
- Optional CI/CD: GitHub Actions that build images and deploy over SSH.

## 17. Environment Variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | API | Atlas connection string |
| `JWT_ACCESS_SECRET` | API | Signs access tokens |
| `JWT_REFRESH_SECRET` | API | Signs refresh tokens |
| `CLIENT_URL` | API | CORS allowlist |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | API | Media uploads |
| `RESEND_API_KEY` | API | Newsletter and confirmation emails |
| `NEWSLETTER_FROM` | API | Verified sender address |
| `NEXT_PUBLIC_API_URL` | Web | API base URL |
| `NEXT_PUBLIC_SITE_URL` | Web | Canonical URLs and sitemap |
| `REVALIDATE_SECRET` | Web, API | Authorizes cache revalidation requests |

## 18. Roadmap

| Phase | Scope |
| --- | --- |
| 1. Foundation | Monorepo setup, Express and Next.js skeletons, MongoDB connection, user model, login with JWT, role middleware |
| 2. Content | Article model, Tiptap editor, Cloudinary uploads, categories and tags, full workflow with scheduler |
| 3. Public site | Home, category, tag and article pages, English/Malayalam routing, search, SEO and sitemaps |
| 4. Revenue | Ad module (slots, scheduling, tracking), breaking news ticker |
| 5. Engagement | Newsletter, trending, analytics dashboard |
| 6. Launch | Deployment on VPS, backups, security review, performance tuning, static pages (About, Privacy, Contact) |

## 19. Open Questions

- Can editors review or approve each other's articles, or is approval strictly admin-only?
- Should the newsletter stay manual, or move to an automated daily/weekly digest?
- What are the production domain names?
- Do you want advertiser-facing reports (exportable PDF or CSV) soon, or after launch?
- Is a cookie or consent notice needed for your audience once analytics are added?
