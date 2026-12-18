# Doma Payam / District Community Digital Platform
## Implementation Tasks

---

## Phase 1 — Project Foundation and Infrastructure

### Task 1.1 — Initialise the monorepo and tooling
- [ ] Create a monorepo with three workspaces: `frontend`, `cms`, `bot`
- [ ] Add `.gitignore`, `README.md`, `LICENSE` and root `package.json`
- [ ] Configure ESLint, Prettier and EditorConfig across all workspaces
- [ ] Set up environment variable templates (`.env.example`) for each workspace
- [ ] Configure Git hooks with Husky to run lint on commit

### Task 1.2 — Provision cloud infrastructure
- [ ] Register domain and configure Cloudflare DNS with proxy enabled
- [ ] Create Railway (or Render) projects for `frontend`, `cms` and `bot` services
- [ ] Provision managed PostgreSQL instance; record connection string in secrets
- [ ] Provision managed Redis instance for Bull queues
- [ ] Create Cloudinary account; configure upload presets for images and audio
- [ ] Create AWS S3 bucket for video originals; configure bucket policy (private)
- [ ] Create separate S3 bucket for encrypted database backups
- [ ] Set up SendGrid account; verify sender domain; create API key
- [ ] Configure HTTPS certificates (automatic via Cloudflare/Railway)

### Task 1.3 — Set up CI/CD pipelines
- [ ] Create GitHub Actions workflow: lint → test → build on pull request
- [ ] Create deploy workflow: push to `main` → deploy `cms` → deploy `frontend` → deploy `bot`
- [ ] Add environment secrets to GitHub repository settings
- [ ] Configure automatic database migration step in deploy workflow

---

## Phase 2 — CMS and Database

### Task 2.1 — Bootstrap Strapi CMS
- [ ] Initialise Strapi v4 project in `cms/` with PostgreSQL connector
- [ ] Configure `config/database.js` to use environment variables
- [ ] Enable the Strapi Users & Permissions plugin
- [ ] Set up custom roles: Contributor, Editor, Archivist, Media Manager, Administrator, Super Administrator
- [ ] Define permission matrix for each role across all content types

### Task 2.2 — Create content types in Strapi

For each content type below, create the Strapi collection type with all fields matching the schema in `design.md`:

- [ ] **Story** — all fields including verification_status enum, slug, status
- [ ] **AudioTrack** — all fields including category enum, download_allowed, slug
- [ ] **Playlist** and **PlaylistTrack** join table
- [ ] **Video** — all fields including processing_status enum, privacy_status, slug
- [ ] **Photo** — all fields including privacy_status, download_allowed
- [ ] **Album** and **AlbumPhoto** join table
- [ ] **Leader** — all fields including leadership_category enum, predecessor/successor self-relations, slug
- [ ] **NewsArticle** — all fields including correction_note, scheduled publish
- [ ] **Event** — all fields
- [ ] **Category** and **Tag** with slug fields
- [ ] **Submission** — workflow status enum, reviewer relation
- [ ] **AuditLog** — append-only, write via lifecycle hooks
- [ ] **BotQuizQuestion** — question_type enum, options, correct_answer, explanation
- [ ] **BotQuizResult** — per-channel vote tallies, revealed flag
- [ ] **BotSetting** — key-value store for bot configuration

### Task 2.3 — Lifecycle hooks and automation
- [ ] Write Strapi lifecycle hook on all content types: after `create`, `update`, `delete` → insert row into `audit_log`
- [ ] Write lifecycle hook on `NewsArticle` publish: enqueue social cross-post job
- [ ] Write lifecycle hook on `Video` create: enqueue video processing job
- [ ] Write lifecycle hook on `AudioTrack` create: enqueue audio processing job
- [ ] Write lifecycle hook on `Photo` create: enqueue image processing job
- [ ] Implement soft-delete: set status to `archived` instead of hard delete; add Super Admin endpoint for permanent deletion after 30-day hold

### Task 2.4 — Search vectors
- [ ] Add `search_vector` tsvector column to `stories`, `audio_tracks`, `videos`, `photos`, `leaders`, `news_articles`, `events`
- [ ] Create PostgreSQL trigger on each table to update `search_vector` on insert/update
- [ ] Create GIN index on each `search_vector` column
- [ ] Write `/api/search` custom Strapi endpoint that queries all tables and returns merged ranked results

### Task 2.5 — Automated backups
- [ ] Write daily cron job (Railway cron or pg_cron): `pg_dump` → gzip → encrypt with GPG → upload to backup S3 bucket
- [ ] Write weekly cron job: snapshot Cloudinary folder manifest and S3 video bucket inventory → upload to backup S3 bucket
- [ ] Document restore procedure in `docs/restore.md`
- [ ] Test restore procedure in a staging environment; record results

---

## Phase 3 — Media Upload Pipeline

### Task 3.1 — Chunked upload endpoint
- [ ] Install and configure `tus-node-server` in Strapi or as a standalone Express middleware
- [ ] Set upload directory/storage target to S3 (not local disk)
- [ ] Implement server-side file type validation: check MIME type and magic bytes; reject executables
- [ ] Return upload ID on initiation; support HEAD requests for resumption offset
- [ ] Implement configurable per-role, per-media-type file size limits stored in `BotSetting` / environment config

### Task 3.2 — Upload progress SSE
- [ ] Create SSE endpoint `GET /api/upload/:id/status`
- [ ] Emit progress events (bytes received, percentage, status) during chunked upload
- [ ] Close SSE connection on completion or failure

### Task 3.3 — Image processing worker
- [ ] Set up Bull queue `image-processing` backed by Redis
- [ ] Write worker: download original from S3/Cloudinary → Sharp: generate 100×100 thumbnail and 800px-wide web copy → upload both to Cloudinary → update `photos` record with URLs and `processing_status = ready`

### Task 3.4 — Audio processing worker
- [ ] Set up Bull queue `audio-processing`
- [ ] Write worker: download original → FFmpeg: transcode to 128kbps MP3 → upload to Cloudinary → update `audio_tracks.web_copy_url` and `processing_status = ready`

### Task 3.5 — Video processing worker
- [ ] Set up Bull queue `video-processing`
- [ ] Write worker: download original from S3 → FFmpeg: extract thumbnail at 5s mark → transcode to 360p MP4 and 720p HLS → upload outputs to S3 video bucket → update `videos` record with URLs and `processing_status = ready`
- [ ] On processing failure: set `processing_status = failed`; log error; send alert to admin dashboard

### Task 3.6 — Download access control
- [ ] Add middleware to media file endpoints: check `download_allowed` and user role before serving download link
- [ ] Return 403 with explanation if download is not permitted
- [ ] Generate time-limited signed URLs for S3/Cloudinary downloads (expire after 1 hour)

---

## Phase 4 — Front End

### Task 4.1 — Next.js project setup
- [ ] Initialise Next.js 14 app in `frontend/` with TypeScript and App Router
- [ ] Install and configure Tailwind CSS with a base colour palette (to be updated with official Doma colours)
- [ ] Install `next-pwa` and configure service worker with caching strategies from `design.md` section 8
- [ ] Create `public/manifest.json` with PWA metadata
- [ ] Add Open Graph and Twitter card meta tags to `layout.tsx`
- [ ] Configure `next.config.js` with image domains (Cloudinary, S3)

### Task 4.2 — Shared layout and navigation
- [ ] Build `<NavBar />`: logo, site name, main menu links, hamburger collapse on mobile
- [ ] Build `<Footer />`: social media links, quick links, copyright
- [ ] Build `<SearchBar />` component with debounced API call to `/api/search`
- [ ] Build `<ShareButtons />` for Facebook, WhatsApp, Telegram, X
- [ ] Build `<VerificationBadge />` status chip
- [ ] Build `<LazyImage />` with blur placeholder and required alt prop
- [ ] Build `<PWAInstallPrompt />` deferred banner

### Task 4.3 — Home page
- [ ] Fetch and render: community identity block (name, logo, intro, location)
- [ ] Render featured sections: History, News, Songs, Videos, Photos — each showing 3–4 items
- [ ] Render social media links row
- [ ] Implement admin-controlled featured content: read featured item IDs from CMS homepage singleton type
- [ ] Ensure full responsiveness on 320px–1440px viewport widths

### Task 4.4 — History and Stories section
- [ ] Stories index page: timeline view (sorted by date_period) and topic collection view
- [ ] Single story page: full text, verification badge, attached audio player, image viewer, document links
- [ ] Filter bar: topic, language, year, verification status
- [ ] Breadcrumb navigation

### Task 4.5 — Music and Audio section
- [ ] Audio index page: category tabs, search and filter (title, singer, year, category)
- [ ] Build `<MediaPlayer />`: HTML5 audio, play/pause, seek bar, volume, download button (conditional)
- [ ] Single track page: track details, artwork, player, related tracks, playlist membership
- [ ] Playlist page: ordered track list with continuous playback
- [ ] Featured tracks section on index

### Task 4.6 — Video section
- [ ] Video index page: category filter, thumbnail grid
- [ ] Build `<VideoPlayer />`: HTML5 video, quality selector (360p / 720p), poster thumbnail, fullscreen
- [ ] Single video page: player, metadata, download button (conditional), share buttons
- [ ] Responsive thumbnail grid with lazy loading

### Task 4.7 — Photo Gallery section
- [ ] Gallery index: album grid with cover photo and album title
- [ ] Album page: responsive photo grid, slideshow mode, filter by year/event/place
- [ ] Single photo lightbox: caption, metadata, download button (conditional)
- [ ] Correction request link on each photo

### Task 4.8 — Leaders Directory section
- [ ] Leaders index: filter panel (category, locality, year, institution, current/former), results list
- [ ] Single leader profile page: portrait, biography, all metadata fields, verification badge, predecessor/successor links, attached media
- [ ] "Unknown / Not confirmed" displayed gracefully for empty date fields

### Task 4.9 — News and Events section
- [ ] News index: article cards, category filter, year filter, keyword search
- [ ] Single article page: featured image, body, correction note (if present), share buttons
- [ ] Events list: upcoming and past, date/location/organiser
- [ ] Single event page: full details

### Task 4.10 — Global Search results page
- [ ] Search results page at `/search?q=`
- [ ] Display results grouped by type (Stories, Songs, Videos, Photos, Leaders, News, Events)
- [ ] Filter sidebar: type, year, language, locality
- [ ] Highlight matching terms in result snippets
- [ ] Stable URL with query params so search URLs are shareable

### Task 4.11 — About, Contribute, Privacy and Contact pages
- [ ] About Doma page: platform purpose, governance, editorial principles
- [ ] Contribution guidelines page
- [ ] Privacy notice page
- [ ] Contact page: form with spam protection (hCaptcha or Cloudflare Turnstile)
- [ ] Correction/takedown request form
- [ ] Submit content form for registered contributors

### Task 4.12 — Gatwech Kueth chat widget
- [ ] Build `<BotChatWidget />`: floating button bottom-right, opens chat panel
- [ ] Connect to bot service via WebSocket
- [ ] Display bot name "Gatwech Kueth" and avatar in chat header
- [ ] Send user message → receive bot reply → render in chat thread
- [ ] Fallback message with link to contact form when bot has no answer

---

## Phase 5 — Authentication and User Accounts

### Task 5.1 — Authentication system
- [ ] Configure Strapi JWT authentication with short-lived access tokens (15 min) and refresh tokens (7 days)
- [ ] Implement login page in Next.js frontend
- [ ] Implement token refresh logic in frontend API client
- [ ] Implement logout (clear tokens, invalidate refresh token server-side)

### Task 5.2 — MFA for privileged accounts
- [ ] Add TOTP MFA fields to users table (`mfa_enabled`, `mfa_secret`)
- [ ] Build MFA setup flow: generate secret → display QR code → verify 6-digit code → save
- [ ] Enforce MFA on login for roles: Editor, Archivist, Media Manager, Administrator, Super Administrator
- [ ] Add MFA recovery codes (10 single-use codes stored hashed)

### Task 5.3 — Contributor registration and submission
- [ ] Public registration form (email + password + display name)
- [ ] Email verification on registration (SendGrid transactional email)
- [ ] Submission form: select content type, fill metadata, attach files, declare rights/consent
- [ ] Contributor dashboard: view own submission status, view rejection reason

---

## Phase 6 — Admin Dashboard Extensions

### Task 6.1 — Homepage editor panel
- [ ] Custom Strapi plugin: homepage singleton content type with featured item slots per section
- [ ] Drag-and-drop interface to select and reorder featured items
- [ ] Preview mode: show how home page will look before saving

### Task 6.2 — Media processing monitor
- [ ] Dashboard panel: list all media items with `processing_status = pending | processing | failed`
- [ ] Show file name, type, uploaded by, timestamp, error message for failed items
- [ ] "Retry" button to re-enqueue failed jobs

### Task 6.3 — Storage usage panel
- [ ] Query Cloudinary and S3 APIs for storage totals
- [ ] Display bar chart: images / audio / video / other, with total and per-type sizes
- [ ] Show monthly bandwidth usage where available from CDN stats

### Task 6.4 — Audit log viewer
- [ ] Searchable, filterable table of `audit_log` rows
- [ ] Filter by: user, action type, content type, date range
- [ ] Expandable row to show before/after JSON snapshot

### Task 6.5 — Submission review queue
- [ ] List pending submissions with contributor name, content type, submitted date
- [ ] Open submission: view submitted fields and attached files
- [ ] Actions: Approve (creates/publishes content record), Request Changes (with note), Reject (with reason)
- [ ] Contributor notified by email on status change

---

## Phase 7 — Social Media Integration

### Task 7.1 — Telegram channel integration
- [ ] Create Telegram bot token via BotFather; store in environment secrets
- [ ] Add bot as admin to official Doma Telegram channel
- [ ] Implement cross-post job: on `NewsArticle` publish → send formatted message with title, summary, link to Telegram channel via Bot API
- [ ] Store result in `social_post_log`; surface failures in dashboard

### Task 7.2 — Facebook Page integration
- [ ] Configure Facebook App and Page Access Token; store in environment secrets
- [ ] Implement cross-post job: on `NewsArticle` publish → post via Graph API `/me/feed` with message, link and thumbnail
- [ ] Store result in `social_post_log`; surface failures in dashboard

### Task 7.3 — Email newsletter integration
- [ ] Create SendGrid subscriber list; embed subscription form on website footer
- [ ] On subscription: double opt-in confirmation email
- [ ] On `NewsArticle` publish (if newsletter cross-post enabled): trigger SendGrid Single Send with article title, summary, featured image and "Read more" link
- [ ] Unsubscribe link in every email (CAN-SPAM / GDPR compliance)

### Task 7.4 — Social channel status dashboard
- [ ] Poll Telegram, Facebook and SendGrid API health every 5 minutes via scheduled job
- [ ] Display connection status (green / red) per channel in admin dashboard
- [ ] "Retry failed post" button per `social_post_log` failure row

---

## Phase 8 — Gatwech Kueth Bot

### Task 8.1 — Bot service foundation
- [ ] Initialise Node.js service in `bot/`
- [ ] Install Telegraf for Telegram Bot API integration
- [ ] Install WhatsApp Cloud API SDK (Meta's official Cloud API) or `@whiskeysockets/baileys` for WhatsApp Business
- [ ] Connect to Strapi API using a service-role API token
- [ ] Connect to Redis (Bull) for scheduled jobs
- [ ] Load `BotSetting` values from database on startup; support hot-reload when settings change

### Task 8.2 — Welcome message on new member join
- [ ] Listen for Telegram `chat_member` update events (new member joined)
- [ ] Listen for WhatsApp group participant-added webhook
- [ ] On new member join: fetch welcome message template from `BotSetting`
- [ ] Personalise with new member's display name
- [ ] Send welcome message to the group; include brief description of community and link to website

### Task 8.3 — Morning greeting and quiz question (07:00)
- [ ] Create Bull cron job: fires daily at 07:00 (configurable via `BotSetting.morning_time`)
- [ ] Fetch morning greeting template from `BotSetting`
- [ ] Send morning greeting to Telegram group and WhatsApp group
- [ ] Immediately after greeting: select next unused `BotQuizQuestion` (round-robin, ordered by `created_at`; skip used)
- [ ] For Telegram: send question as native Telegram Poll (quiz mode, anonymous disabled so votes are counted)
- [ ] For WhatsApp: send formatted text message with question and lettered/labelled options
- [ ] Record delivery in `BotQuizResult` row (channel, question_id, delivered_date)

### Task 8.4 — Evening greeting and answer reveal (18:00)
- [ ] Create Bull cron job: fires daily at 18:00 (configurable via `BotSetting.evening_time`)
- [ ] Fetch evening greeting template from `BotSetting`
- [ ] Send evening greeting to Telegram group and WhatsApp group
- [ ] Fetch today's `BotQuizResult` rows; calculate vote percentages per option
- [ ] Send answer reveal message to both groups: restate question, correct answer (marked), percentage per option, historical explanation
- [ ] Mark `BotQuizResult.revealed = true`; set `BotQuizQuestion.used_on = today`

### Task 8.5 — Telegram Poll vote sync
- [ ] Listen for Telegram `poll_answer` updates
- [ ] Match poll to `BotQuizResult` by Telegram poll ID stored at delivery time
- [ ] Increment vote count for chosen option in `BotQuizResult`

### Task 8.6 — WhatsApp answer collection
- [ ] Listen for incoming WhatsApp messages in the group during the answer window (07:00–18:00)
- [ ] Parse replies: accept "A", "B", "C", "D", "True", "False" (case-insensitive)
- [ ] Deduplicate: each member counted once; store member ID + choice in temporary table
- [ ] On evening job: aggregate votes from temporary table into `BotQuizResult`

### Task 8.7 — Q&A assistant
- [ ] Listen for direct messages to the bot (Telegram private message / WhatsApp private message) and @-mentions in groups
- [ ] Tokenise question text; call Strapi search API with query
- [ ] If match found above confidence threshold: format answer (title + summary + link) → send reply
- [ ] If no match: send polite fallback message with contribution form link
- [ ] Website chat widget: WebSocket endpoint in bot service; same Q&A logic, served to `<BotChatWidget />`

### Task 8.8 — Bot administration panel
- [ ] Custom Strapi dashboard panel: "Gatwech Kueth Bot"
- [ ] Question queue table: list all questions, used/unused status, used_on date
- [ ] Add question form: question text, type, options, correct answer, explanation, source content link
- [ ] Edit and delete questions (soft delete)
- [ ] Bot settings form: morning time, evening time, quiz enabled toggle, greeting message templates, preview button
- [ ] Quiz results table: date, question, channel, vote breakdown, percentages

---

## Phase 9 — Testing

### Task 9.1 — Unit tests
- [ ] Test media processing workers (mock FFmpeg, assert output paths and DB updates)
- [ ] Test chunked upload validation (file type rejection, size limits)
- [ ] Test audit log lifecycle hooks (assert row inserted on content mutation)
- [ ] Test bot quiz logic (question selection, vote tallying, percentage calculation)
- [ ] Test search vector queries (assert ranked results for known content)

### Task 9.2 — Integration tests
- [ ] Test full upload → process → record update flow for image, audio and video
- [ ] Test submission workflow: contributor submits → editor approves → content published
- [ ] Test cross-post: article published → Telegram and Facebook jobs enqueued and executed
- [ ] Test bot daily schedule: mock clock to 07:00 → assert greeting + question sent; mock to 18:00 → assert reveal sent

### Task 9.3 — End-to-end tests (Playwright)
- [ ] Visitor can browse home page, history, music, videos, gallery, leaders, news on mobile viewport (375px)
- [ ] Visitor can run a global search and filter results
- [ ] Visitor can share a page (share button opens correct URL)
- [ ] Contributor can register, log in and submit a story
- [ ] Administrator can log in with MFA, create a news article, publish it, then archive it
- [ ] Editor can add a leader profile and filter leaders by category and locality
- [ ] Large file upload resumes after simulated network interruption
- [ ] Unauthorised user cannot access `/admin` or restricted API endpoints

### Task 9.4 — Device and browser testing
- [ ] Test on Android Chrome (latest) — 375px viewport
- [ ] Test on iOS Safari (latest) — 375px viewport
- [ ] Test on desktop Chrome, Firefox, Edge (1280px viewport)
- [ ] Test PWA install prompt on Android Chrome
- [ ] Test audio and video playback on all platforms
- [ ] Test on a throttled 3G network profile in Chrome DevTools

### Task 9.5 — Security testing
- [ ] Run OWASP ZAP baseline scan against staging environment
- [ ] Verify file upload rejects `.exe`, `.php`, `.js` and other executable types
- [ ] Verify RBAC: attempt actions above each role's permission level; assert 403 responses
- [ ] Verify MFA cannot be bypassed by replaying access tokens
- [ ] Verify soft-delete: deleted content is not returned in public API responses
- [ ] Verify HTTPS redirect and HSTS header on all responses

---

## Phase 10 — Content Migration and Launch

### Task 10.1 — Initial content entry
- [ ] Enter first batch of community stories and history articles (provided by community)
- [ ] Upload initial audio tracks with full metadata
- [ ] Upload initial photos and organise into albums
- [ ] Create leader profiles for confirmed historical and current leaders
- [ ] Publish initial news/announcement articles
- [ ] Create initial bot quiz question bank (minimum 60 questions for 2 months of daily quizzes)

### Task 10.2 — Launch checklist
- [ ] Verify all environment variables are set in production
- [ ] Run database migrations in production
- [ ] Verify Cloudflare DNS, SSL and caching rules
- [ ] Verify backup cron job runs and backup file appears in S3
- [ ] Verify bot connects to Telegram and WhatsApp groups
- [ ] Verify social channel integrations post to Telegram channel and Facebook Page
- [ ] Confirm MFA is enabled on all administrator accounts
- [ ] Confirm all content has rights/consent declarations
- [ ] Perform final Lighthouse audit (Performance, Accessibility, SEO, PWA)
- [ ] Community committee reviews and approves all public content

### Task 10.3 — Administrator training
- [ ] Write administrator user guide: publishing articles, managing media, managing leaders
- [ ] Write editor user guide: reviewing submissions, approving corrections
- [ ] Write bot management guide: adding quiz questions, adjusting schedule
- [ ] Conduct live training session with community administrators
- [ ] Record screen-capture walkthroughs for future reference

### Task 10.4 — Handover
- [ ] Transfer domain registrar account ownership to community organisation
- [ ] Transfer Railway / Render project ownership
- [ ] Transfer Cloudinary, S3, SendGrid, Telegram bot token and Facebook Page token to community accounts
- [ ] Provide all credentials in a secure password manager shared with community Super Administrators
- [ ] Provide full source code repository access
- [ ] Deliver `docs/` folder containing: architecture overview, database schema, deploy instructions, restore procedure, dependency list, third-party service renewal dates

---

## Phase 11 — Post-Launch and Maintenance

### Task 11.1 — Monitoring setup
- [ ] Configure UptimeRobot to monitor frontend, CMS and bot service URLs; alert by email and Telegram on downtime
- [ ] Configure Sentry in all three services for error tracking; set alert thresholds
- [ ] Set up monthly storage usage review notification

### Task 11.2 — Ongoing maintenance schedule
- [ ] Monthly: apply security updates to Next.js, Strapi, Node.js and system packages
- [ ] Monthly: review and rotate API keys and access tokens nearing expiry
- [ ] Quarterly: test backup restore in staging environment
- [ ] Quarterly: review audit log for anomalous activity
- [ ] Annually: renew domain and review hosting/storage provider contracts
