# Doma Payam / District Community Digital Platform

A community-managed digital archive and platform for Doma, Ulang County, Upper Nile State, South Sudan.

## Monorepo Structure

```
/
├── frontend/     Next.js 14 — public website and PWA
├── cms/          Strapi v4 — content management API
├── bot/          Gatwech Kueth — Telegram, WhatsApp bot and quiz engine
└── docs/         Architecture, database schema, deploy and restore guides
```

## Quick Start (Development)

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp cms/.env.example cms/.env
cp frontend/.env.example frontend/.env.local
cp bot/.env.example bot/.env
```
Fill in each `.env` file with your local credentials.

In development, Strapi stores Media Library uploads in `cms/public/uploads` when
Cloudinary credentials are not configured. For production, configure
`CLOUDINARY_NAME`, `CLOUDINARY_KEY` and `CLOUDINARY_SECRET` in the CMS environment.

### Optional: seed local login test accounts
The Strapi bootstrap can create three test users when explicitly enabled in `cms/.env`:
`demo-member`, `demo-editor`, and `demo-api-admin`. Set `DEMO_ACCOUNTS_ENABLED=true`
and provide a unique password of at least 12 characters for each account using the
`DEMO_*_PASSWORD` variables in `cms/.env`. The example emails use the reserved
`.test` domain and can be changed with the corresponding `DEMO_*_EMAIL` variables.
When enabled for local development, the sign-in page offers a demo Super Admin
button. Its password is read server-side from `cms/.env` and is never shown in the browser.

This seeding only runs with `NODE_ENV=development`. The demo editor and API-admin roles
can create, read, update and delete archive content through the API, and can read their
own profile for session checks. They cannot manage user accounts or access the Strapi
Admin Panel. Public visitors can read published archive content, but cannot create,
update or delete it through the API. Existing accounts are left unchanged, and
passwords are never logged.
Deleting a story through the API unpublishes it and records an archive audit event
instead of permanently removing it.
Keep real passwords in local environment files or a password manager; do not commit them.

### Member accounts, workspace and CMS access
The website's **Sign In** link opens the Doma account portal. Accounts are created by
a Doma Super Admin; public self-registration is disabled. Members can update their name
and job title in their workspace, but cannot change their role or CMS access.

Only a Doma Super Admin can manage users in **Doma Studio → Manage users**. They can
create a Doma account, assign its Doma workspace role, and grant or revoke CMS access.
Creating an account sends a password-setup email through the CMS email provider. If
email delivery is unavailable, the user-management page reports that so the account can
be followed up.

The CMS sends password-reset and account emails through Brevo SMTP. Set
`BREVO_SMTP_USERNAME` and `BREVO_SMTP_KEY` in `cms/.env` using the SMTP credentials
from [Brevo SMTP & API settings](https://app.brevo.com/settings/keys/smtp) (use the
SMTP key, not the API key), and verify `EMAIL_FROM_ADDRESS` as a sender in Brevo.
The default SMTP relay is `smtp-relay.brevo.com` on port `587`; see
[Brevo's SMTP integration guide](https://developers.brevo.com/docs/smtp-integration).
Restart the CMS after changing these settings.

Strapi Admin identities remain separate from Doma accounts. To authorize CMS use, first
provision the person in Strapi Admin with the same email address as their Doma account,
then grant CMS access in Doma Studio. Strapi checks that grant during CMS sign-in and on
authenticated CMS requests, so revoking it blocks the CMS session/API even if the CMS
account still exists. The CMS permission does not itself assign a Strapi Admin role;
Strapi Admin roles and content permissions remain managed by Strapi.

Important user-management actions are written to the existing audit log. Configure
`CMS_API_TOKEN` for the frontend server with the required Users & Permissions and audit
log access. A missing audit write is shown as a warning after the user change.

### 3. Start services
```bash
# CMS (Strapi) — http://localhost:1337
npm run dev:cms

# Frontend (Next.js) — http://localhost:3000
npm run dev:frontend

# Bot
npm run dev:bot
```

### Telegram group and bot
The website's Telegram links point to the community invite URL configured by
`NEXT_PUBLIC_TELEGRAM_URL` in `frontend/.env.local`.

To run Gatwech Kueth in the group, create a bot with [@BotFather](https://t.me/BotFather),
then put its token in `bot/.env` as `TELEGRAM_BOT_TOKEN`. Add the bot to your Telegram
group and set `TELEGRAM_GROUP_ID` to the group's numeric ID (not the invite URL). The
bot needs administrator access to receive member-join events and send group messages.
In private chats it responds directly; in groups it responds when someone mentions the
bot’s username, addresses Gatwech by name, replies to one of its messages, or asks a
question. To receive unaddressed group questions, disable Group Privacy in BotFather
(`/setprivacy` → select the bot → **Disable**); otherwise Telegram will withhold those
messages. Ordinary group chatter remains unanswered unless it addresses the bot. Replies
start with a writing message, then update progressively in place and address the sender
by name; group replies are threaded to the person’s message. It recognizes country-flag
emojis, common emoji reactions, and several common mathematical and informational
symbols. When asked about the Doma flag by text, it shares the community-provided meanings
of its colors and honey badger emblem, while noting that the four stars’ meaning is not
yet specified. Also configure `CMS_URL` and `CMS_API_TOKEN` in
`bot/.env` for its content lookup and quiz features. To find the numeric group ID, start
the bot with its token, add it to the group, send `/chatid` in the group, then put the
returned ID in `TELEGRAM_GROUP_ID` and restart the bot. Keep bot tokens and API tokens
private; do not commit `bot/.env`.

For a deployed bot, configure these values as environment variables or secrets in the
bot service's hosting settings; do not rely on a local `.env` file being deployed.
They are read when the bot starts, so updating or rotating a token requires changing
the hosting setting and restarting/redeploying the bot, not editing source code.
Deployments keep working with the configured settings until a token is revoked or
changed. The bot exits with the names of any missing required settings, and reports CMS
request failures in its logs.

The bot also answers questions from the Doma Global Youth bylaws using the quoted
clauses in `bot/src/bylaw.js`. It includes the article, subarticle, and verse citation
with each match. Questions about Koon and Doma community history use the current
working manuscript in `bot/src/history.js` and cite its part and section. Preserve
the manuscript's stated uncertainties when updating it; do not infer missing family
relationships. Update these source files when the documents are amended.

## Deployment

See `docs/deploy.md` for full deployment instructions on Railway / Render.

## Community

Built for the Chie-Kueth — the family of Kueth, people of Doma.
