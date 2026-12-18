# Doma Payam / District Community Digital Platform
## Technical Design

---

## 1. Architecture Overview

The platform is composed of four main layers that work together:

```
┌─────────────────────────────────────────────────────────┐
│                    PUBLIC USERS                         │
│         Browser (PWA)  ·  WhatsApp  ·  Telegram        │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTPS
┌───────────────────────▼─────────────────────────────────┐
│                  NEXT.JS FRONT END                      │
│   Pages · Components · PWA Service Worker · SEO Meta   │
└───────────────────────┬─────────────────────────────────┘
                        │ REST / GraphQL
┌───────────────────────▼─────────────────────────────────┐
│               STRAPI CMS (API Layer)                    │
│  Content Types · RBAC · Audit Log · Media Library      │
│  Scheduled Publishing · Submission Workflow            │
└──────┬──────────────┬───────────────┬───────────────────┘
       │              │               │
┌──────▼──────┐ ┌─────▼──────┐ ┌─────▼──────────────────┐
│  PostgreSQL │ │  Cloudinary │ │   Background Workers   │
│  Database  │ │  / S3 Object│ │   (Bull + Redis)       │
│            │ │  Storage    │ │   Media · Scheduler    │
└─────────────┘ └────────────┘ └───────────┬────────────┘
                                            │
                              ┌─────────────▼────────────┐
                              │  External Integrations   │
                              │  Telegram Bot API        │
                              │  WhatsApp Business API   │
                              │  Facebook Graph API      │
                              │  Email (SendGrid/Mailgun)│
                              └──────────────────────────┘
```

### Technology choices

| Layer | Technology | Reason |
|---|---|---|
| Front end | Next.js 14 (React) | SSR/SSG for SEO, PWA support, responsive layouts |
| CMS / API | Strapi v4 | Structured content types, RBAC, media library, REST + GraphQL |
| Database | PostgreSQL | Relational integrity for metadata, leader records, audit log |
| Object storage | Cloudinary (images/audio) + AWS S3 (video originals) | Scalable, CDN-backed, no disk pressure on app server |
| Media processing | FFmpeg via Bull queue workers | Video transcoding, audio optimisation, thumbnail generation |
| Background jobs | Bull + Redis | Scheduled messages, media processing, cross-posting queue |
| Bot runtime | Node.js service (separate process) | Telegraf (Telegram), @whiskeysockets/baileys or WA Cloud API (WhatsApp) |
| Search | PostgreSQL full-text search initially; Meilisearch if volume grows | Avoids extra infrastructure at launch |
| Email | SendGrid or Mailgun | Reliable delivery, templates, subscription management |
| Hosting | Railway / Render (app) + Cloudflare (CDN + DNS) | Low ops overhead, affordable, good uptime |

---

## 2. Database Schema

### 2.1 Users and roles

```
users
  id               uuid PK
  email            varchar unique
  password_hash    varchar
  display_name     varchar
  role             enum(visitor, contributor, editor, archivist,
                        media_manager, admin, super_admin)
  mfa_enabled      boolean default false
  mfa_secret       varchar nullable
  created_at       timestamp
  last_login       timestamp

audit_log
  id               uuid PK
  user_id          uuid FK → users
  action           varchar        -- create, edit, publish, delete, restore
  content_type     varchar        -- story, song, video, leader, news …
  content_id       uuid
  detail           jsonb          -- before/after snapshot
  created_at       timestamp
```

### 2.2 Content — Stories / History

```
stories
  id               uuid PK
  title            varchar
  summary          text
  body             text           -- rich text / markdown
  author_narrator  varchar
  contributor_id   uuid FK → users
  date_period      varchar        -- free text e.g. "1920s" or exact date
  place            varchar
  language         varchar
  source           text
  verification_status  enum(verified, under_review, disputed, awaiting_info)
  status           enum(draft, submitted, published, archived)
  slug             varchar unique
  created_at       timestamp
  updated_at       timestamp

story_tags         (story_id, tag_id)
story_media        (story_id, media_id, media_type)   -- linked audio/images/docs
```

### 2.3 Content — Audio

```
audio_tracks
  id               uuid PK
  title            varchar
  singer           varchar
  songwriter       varchar nullable
  category         enum(traditional_song, modern_song, praise_song,
                        historical_recording, poetry, speech,
                        interview, other)
  language         varchar
  genre            varchar nullable
  year             smallint nullable
  description      text
  original_file_url    varchar    -- S3 / Cloudinary original
  web_copy_url         varchar    -- optimised MP3 for streaming
  artwork_url          varchar nullable
  source           varchar
  rights           varchar
  download_allowed boolean default false
  status           enum(draft, published, archived)
  slug             varchar unique
  created_at       timestamp
  updated_at       timestamp

playlists
  id               uuid PK
  title            varchar
  description      text
  created_by       uuid FK → users
  created_at       timestamp

playlist_tracks    (playlist_id, track_id, position)
```

### 2.4 Content — Video

```
videos
  id               uuid PK
  title            varchar
  category         enum(cultural_performance, interview, documentary,
                        ceremony, community_event, education,
                        announcement, other)
  description      text
  people_shown     varchar
  location         varchar
  recording_date   date nullable
  event_name       varchar nullable
  language         varchar
  contributor_id   uuid FK → users
  rights           varchar
  privacy_status   enum(public, members_only, private)
  original_file_url    varchar
  low_res_url          varchar nullable
  standard_res_url     varchar nullable
  thumbnail_url        varchar nullable
  processing_status    enum(pending, processing, ready, failed)
  download_allowed     boolean default false
  status           enum(draft, published, archived)
  slug             varchar unique
  created_at       timestamp
  updated_at       timestamp
```

### 2.5 Content — Photos

```
photos
  id               uuid PK
  caption          text
  photographer     varchar nullable
  date_period      varchar nullable
  location         varchar nullable
  people_shown     varchar nullable
  rights           varchar
  privacy_status   enum(public, members_only, private)
  original_url     varchar
  web_url          varchar
  thumbnail_url    varchar
  download_allowed boolean default false
  status           enum(draft, published, archived)
  created_at       timestamp

albums
  id               uuid PK
  title            varchar
  description      text
  category         enum(year, event, place, subject, people,
                        cultural_activity, collection)
  cover_photo_id   uuid FK → photos nullable
  created_at       timestamp

album_photos       (album_id, photo_id, position)
photo_tags         (photo_id, tag_id)
```

### 2.6 Content — Leaders

```
leaders
  id               uuid PK
  full_name        varchar
  public_title     varchar nullable
  portrait_url     varchar nullable
  leadership_category  enum(political, government_admin,
                              community_org, religious,
                              traditional, other)
  institution      varchar
  position         varchar
  locality         varchar
  start_year       varchar        -- varchar to allow "Unknown"
  end_year         varchar        -- varchar to allow "Present" or "Unknown"
  is_current       boolean
  biography        text
  achievements     text
  sources          text
  verification_status  enum(verified, under_review, not_confirmed)
  predecessor_id   uuid FK → leaders nullable
  successor_id     uuid FK → leaders nullable
  editor_notes     text
  status           enum(draft, published, archived)
  slug             varchar unique
  created_at       timestamp
  updated_at       timestamp

leader_media       (leader_id, media_id, media_type)
```

### 2.7 Content — News and Events

```
news_articles
  id               uuid PK
  title            varchar
  author_id        uuid FK → users
  category_id      uuid FK → categories
  featured_image_url   varchar nullable
  summary          text
  body             text
  publication_date timestamp nullable
  status           enum(draft, scheduled, published)
  correction_note  text nullable
  correction_date  timestamp nullable
  slug             varchar unique
  created_at       timestamp
  updated_at       timestamp

events
  id               uuid PK
  name             varchar
  event_date       timestamp
  location         varchar
  organiser        varchar
  description      text
  contact_details  varchar        -- admin-approved only
  status           enum(draft, published, archived)
  slug             varchar unique
  created_at       timestamp
```

### 2.8 Taxonomy

```
categories
  id               uuid PK
  name             varchar unique
  slug             varchar unique
  content_type     varchar        -- story, news, audio, video, photo, leader
  parent_id        uuid nullable FK → categories

tags
  id               uuid PK
  name             varchar unique
  slug             varchar unique
```

### 2.9 Submissions

```
submissions
  id               uuid PK
  contributor_id   uuid FK → users
  content_type     varchar
  content_id       uuid nullable    -- set once accepted and created
  status           enum(pending, under_review, approved, rejected,
                        changes_requested)
  reviewer_id      uuid nullable FK → users
  reviewer_note    text nullable
  submitted_at     timestamp
  reviewed_at      timestamp nullable
```

### 2.10 Bot — Gatwech Kueth

```
bot_quiz_questions
  id               uuid PK
  question_text    text
  question_type    enum(multiple_choice, true_false)
  option_a         varchar nullable
  option_b         varchar nullable
  option_c         varchar nullable
  option_d         varchar nullable
  correct_answer   varchar        -- "A", "B", "C", "D", "True", "False"
  explanation      text           -- historical fact shown after reveal
  source_content_type  varchar nullable
  source_content_id    uuid nullable
  used_on          date nullable
  created_by       uuid FK → users
  created_at       timestamp

bot_quiz_results
  id               uuid PK
  question_id      uuid FK → bot_quiz_questions
  delivered_date   date
  channel          varchar        -- telegram, whatsapp
  votes_a          int default 0
  votes_b          int default 0
  votes_c          int default 0
  votes_d          int default 0
  votes_true       int default 0
  votes_false      int default 0
  total_votes      int default 0
  revealed         boolean default false
  created_at       timestamp

bot_settings
  id               uuid PK
  key              varchar unique
  value            text
  -- keys: morning_time, evening_time, quiz_enabled,
  --        telegram_group_id, whatsapp_group_id,
  --        welcome_message_template, morning_template, evening_template
```

---

## 3. Component Architecture

### 3.1 Front-end pages (Next.js routes)

```
/                          Home
/history                   Stories index (timeline + topic)
/history/[slug]            Single story
/music                     Audio archive index
/music/[slug]              Single track
/music/playlists/[slug]    Playlist page
/videos                    Video index
/videos/[slug]             Single video
/gallery                   Photo gallery index
/gallery/[slug]            Single album
/leaders                   Leaders directory
/leaders/[slug]            Single leader profile
/news                      News index
/news/[slug]               Single article
/events                    Events list
/events/[slug]             Single event
/search                    Global search results
/about                     About Doma
/contribute                Contribution guidelines
/privacy                   Privacy notice
/contact                   Contact form
/submit                    Contributor submission form
```

### 3.2 Shared components

- `<NavBar />` — responsive; collapses to hamburger on mobile
- `<SearchBar />` — global search input, present on all pages
- `<MediaPlayer />` — HTML5 audio player with streaming support
- `<VideoPlayer />` — quality-selector video player
- `<ShareButtons />` — Facebook, WhatsApp, Telegram, X share links
- `<VerificationBadge />` — Verified / Under Review / Disputed status chip
- `<LazyImage />` — blur-up placeholder, lazy load, alt text required
- `<BotChatWidget />` — floating chat button → Gatwech Kueth chat panel
- `<PWAInstallPrompt />` — deferred install prompt

### 3.3 Admin dashboard (Strapi + custom panels)

Strapi's built-in content manager handles most CRUD. Custom panels are added for:

- **Homepage editor** — drag-and-drop featured items per section
- **Bot management** — question queue, settings, preview scheduled messages
- **Social channel status** — connection health, retry failed posts
- **Media processing monitor** — upload status, failed jobs
- **Audit log viewer** — filterable table of all privileged actions
- **Storage usage** — chart of storage consumed by type

---

## 4. Media Processing Pipeline

```
Upload request
     │
     ▼
Chunked upload endpoint (tus protocol or S3 multipart)
     │
     ▼
File type + content validation (server-side)
     │
     ▼
Store original → S3 / Cloudinary
     │
     ▼
Enqueue processing job (Bull queue)
     │
     ├─ Image job  → Sharp: resize thumbnail + web copy → Cloudinary
     ├─ Audio job  → FFmpeg: transcode to 128kbps MP3 → Cloudinary
     └─ Video job  → FFmpeg: generate thumbnail + 360p + 720p HLS → S3
                          └─ Update DB record: processing_status = ready
```

Upload progress is streamed to the browser via Server-Sent Events (SSE) so the uploader sees real-time percentage.

---

## 5. Gatwech Kueth Bot Architecture

```
                  ┌────────────────────┐
                  │   Bot Service      │
                  │  (Node.js process) │
                  └──────┬─────────────┘
                         │
          ┌──────────────┼──────────────┐
          │              │              │
   ┌──────▼──────┐ ┌─────▼─────┐ ┌────▼──────────┐
   │  Telegram   │ │  WhatsApp  │ │  Website      │
   │  Bot API    │ │  Cloud API │ │  Chat Widget  │
   │  (Telegraf) │ │            │ │  (WebSocket)  │
   └─────────────┘ └────────────┘ └───────────────┘
          │
   ┌──────▼──────────────────────────┐
   │  Bull Scheduler (Redis-backed)  │
   │  - 07:00 morning greeting job   │
   │  - 07:00 quiz question job      │
   │  - 18:00 evening greeting job   │
   │  - 18:00 answer reveal job      │
   │  - New member join listener     │
   └──────┬──────────────────────────┘
          │
   ┌──────▼──────────────────────────┐
   │  Strapi API (content access)    │
   │  - Fetch verified history/      │
   │    leaders/music records for    │
   │    Q&A and quiz content         │
   └─────────────────────────────────┘
```

### Bot daily flow

```
07:00  ──► Morning greeting message (Telegram + WhatsApp)
       ──► Fetch next unused quiz question from DB
       ──► Send as Telegram Poll (native) / formatted message (WhatsApp)
       ──► Record delivery in bot_quiz_results

18:00  ──► Evening greeting message (Telegram + WhatsApp)
       ──► Fetch today's quiz result row
       ──► Calculate vote percentages
       ──► Send answer reveal with percentages + explanation
       ──► Mark revealed = true in bot_quiz_results

On member join ──► Detect join event ──► Send welcome message with member's name
```

### Q&A matching

User question text → tokenise → search Strapi content API (title, summary, body full-text) → return top match → format as bot reply. If no match above confidence threshold → polite fallback + contribution link.

---

## 6. Social Channel Integration

```
On article publish event (Strapi lifecycle hook)
     │
     ▼
Check per-article cross-post settings
     │
     ├─ Telegram channel?  → Send message via Bot API
     ├─ Facebook Page?     → Post via Graph API
     └─ Email newsletter?  → Trigger SendGrid campaign to subscriber list
     │
     ▼
Log result (success / failure) in social_post_log table
     │
If failure → alert admin dashboard → allow manual retry button
```

---

## 7. Search Design

### Phase 1 — PostgreSQL full-text search

Each major content table has a `search_vector tsvector` column, updated by trigger on insert/update. The global search endpoint queries all tables and merges ranked results.

```sql
-- example for stories
SELECT id, title, 'story' AS type, ts_rank(search_vector, query) AS rank
FROM stories, to_tsquery('english', $1) query
WHERE search_vector @@ query AND status = 'published'
ORDER BY rank DESC
LIMIT 20;
```

Results from all types are UNION'd and re-ranked by score.

### Phase 2 — Meilisearch (when needed)

If search quality or volume demands it, a Meilisearch instance is added. Strapi lifecycle hooks sync content on publish/update/delete.

---

## 8. PWA Configuration

```
manifest.json
  name: "Doma Community Platform"
  short_name: "Doma"
  start_url: "/"
  display: "standalone"
  background_color: "#1a1a2e"
  theme_color: "#c8a04a"   -- to be confirmed with community colour palette
  icons: [192px, 512px maskable]

Service Worker (next-pwa)
  - Cache shell pages and static assets on install
  - Network-first for content pages (falls back to cache)
  - Cache-first for images
  - Background sync for failed form submissions
```

---

## 9. Security Controls

| Control | Implementation |
|---|---|
| HTTPS | Enforced at Cloudflare/load balancer; HSTS header |
| Authentication | JWT (short-lived access token + refresh token) |
| MFA | TOTP (Google Authenticator compatible) for admin+ roles |
| Password hashing | bcrypt, cost factor ≥ 12 |
| File upload validation | MIME type check + magic byte check; allowlist only |
| Rate limiting | nginx / Cloudflare rules on API and upload endpoints |
| RBAC | Strapi role permissions per content type per action |
| Audit log | Strapi lifecycle hooks write to audit_log on every mutation |
| Soft delete | Records move to `archived` status; hard delete requires Super Admin + delay |
| Backup | Daily pg_dump → encrypted S3 bucket; weekly media snapshot |
| CSP header | Restrict script/style/media sources |

---

## 10. Hosting and Infrastructure

```
Domain          → Cloudflare DNS + proxy (DDoS, CDN, SSL)
App server      → Railway or Render (Next.js + Strapi as separate services)
Database        → Managed PostgreSQL (Railway / Supabase)
Redis           → Managed Redis (Railway / Upstash) for Bull queues
Object storage  → Cloudinary (images, audio) + AWS S3 (video originals)
Video CDN       → AWS CloudFront in front of S3 HLS output
Email           → SendGrid (transactional + newsletter)
Bot service     → Separate Railway service (always-on Node.js process)
Monitoring      → UptimeRobot (uptime) + Sentry (errors)
Backups         → Automated pg_dump to separate S3 bucket (daily)
```

---

## 11. API Endpoints (key routes)

### Public content API (Strapi REST)

```
GET  /api/stories?filters&sort&pagination
GET  /api/stories/:slug
GET  /api/audio-tracks?filters&sort&pagination
GET  /api/videos?filters&sort&pagination
GET  /api/photos?filters&sort&pagination
GET  /api/leaders?filters&sort&pagination
GET  /api/news-articles?filters&sort&pagination
GET  /api/events?filters&sort&pagination
GET  /api/search?q=&type=&year=&language=&locality=
```

### Authenticated API

```
POST /api/submissions               -- contributor submits content
GET  /api/submissions/mine          -- contributor views own submissions
POST /api/upload                    -- chunked upload endpoint
GET  /api/upload/:id/status         -- SSE upload progress
```

### Admin API (Strapi dashboard + custom endpoints)

```
GET  /api/admin/bot/questions       -- question queue
POST /api/admin/bot/questions       -- add question
PUT  /api/admin/bot/settings        -- update bot settings
GET  /api/admin/bot/results         -- quiz poll results
GET  /api/admin/social/status       -- channel connection health
POST /api/admin/social/retry/:id    -- retry failed cross-post
GET  /api/admin/audit-log           -- filterable audit log
GET  /api/admin/storage             -- storage usage stats
```

---

## 12. Open Graph / Social Preview

Every public page renders in `<head>`:

```html
<meta property="og:title"       content="[item title]" />
<meta property="og:description" content="[item summary]" />
<meta property="og:image"       content="[featured image URL]" />
<meta property="og:url"         content="[canonical URL]" />
<meta name="twitter:card"       content="summary_large_image" />
```

Canonical URLs are stable slugs; redirects are set if a slug ever changes.

---

## 13. Localisation

- Default language: English.
- All UI strings are stored in i18n JSON files (`/locales/en.json`).
- Strapi supports multi-locale content types; additional languages (e.g. Nuer) can be added per content item by editors when translations are available.
- Language selection is confirmed with community representatives before launch.
