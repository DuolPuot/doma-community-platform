# Gatwech Kueth Bot

The Doma community Telegram bot. It answers questions about Doma's history and culture, runs daily quizzes in the group, welcomes new members, and links answers back to the community platform.

---

## What it does

| Feature | Detail |
|---|---|
| **Q&A** | Answers questions about Doma history (from the working manuscript), the Doma Global Youth bylaws, and community culture |
| **Deep answers** | Uses a larger response budget and more analytical guidance for requests to compare, analyze, or explore a topic in depth |
| **Conversational** | Handles greetings, emoji, flag identification, and general chat naturally |
| **Morning message** | Posts a greeting + quiz question to the group at 08:00 (your timezone) |
| **Evening reveal** | Posts the quiz answer + vote breakdown at 18:00 |
| **Community learning** | Posts a varied peace, education, leadership or development lesson at 06:00, 14:00 and 22:00 Africa/Juba time, with greetings for members across Africa and worldwide |
| **Welcome** | Greets new members who join the group by name |
| **CMS search** | Falls back to searching the Strapi CMS if the built-in knowledge base has no answer |
| **Progressive reply** | Types the reply out in stages so it feels live |

---

## Setup — step by step

### 1. Create the Telegram bot

1. Open Telegram and message **@BotFather**.
2. Send `/newbot` and follow the prompts (name + username).
3. BotFather gives you a **bot token** — copy it.
4. Send `/setprivacy` → select your bot → **Disable** (so it can read group messages).
5. Send `/setjoingroups` → select your bot → **Enable**.

### 2. Add the bot to your group

1. Open your Telegram group.
2. Add the bot as a member (search for its @username).
3. Promote it to **administrator** so it can send messages and read member joins.

### 3. Get the Group ID

1. While the bot is in the group, send `/chatid` in the group.
2. The bot will reply with a negative number like `-1001234567890` — that is your Group ID.

### 4. Create a Strapi API token

1. Open Strapi Admin → **Settings** → **API Tokens** → **Create new API Token**.
2. Set **Token type** to `Full access`.
3. Copy the token shown (it is only displayed once).

### 5. Fill in `.env`

Edit `bot/.env`:

```env
# Required
TELEGRAM_BOT_TOKEN=1234567890:ABCdef...     ← from BotFather
TELEGRAM_GROUP_ID=-1001234567890            ← from /chatid
CMS_URL=http://localhost:1337
CMS_API_TOKEN=your_strapi_full_access_token

# Optional
FRONTEND_URL=http://localhost:3000
LOG_LEVEL=info
TZ=Africa/Juba                              ← set to your community's timezone
```

### 6. Install dependencies

```powershell
cd bot
npm install
```

### 7. Start the bot

```powershell
npm run dev      # development (auto-restarts on file change)
# or
npm start        # production
```

You should see:
```
{"level":30,"msg":"Gatwech Kueth Bot is running"}
```

---

## How the bot decides what to answer

```
Message received
      │
      ▼
Is it a greeting / simple chat phrase?  ──yes──▶  conversationReply()
      │ no
      ▼
Does it match the history manuscript?   ──yes──▶  findHistoryAnswer()
      │ no
      ▼
Does it match the DGY bylaws?           ──yes──▶  findBylawAnswer()
      │ no
      ▼
Search Strapi CMS                       ──hit──▶  link to platform page
      │ miss
      ▼
notFound() — politely says not in archive yet
```

In a **group**, the bot responds when:
- Someone replies directly to one of its messages, **or**
- The message mentions `@BotUsername`, **or**
- The message addresses it by name ("Gatwech" or "Gatwech Kueth"), **or**
- Someone asks a question (including questions without a question mark)

In a **private chat**, it responds to everything.
To let it receive unaddressed group questions, disable Group Privacy for the bot in
@BotFather (`/setprivacy` → choose the bot → **Disable**). With privacy enabled,
Telegram withholds ordinary group questions, so the bot cannot answer them. Ordinary
non-question group chatter remains unanswered unless it mentions or replies to the bot.

---

## Daily schedule (cron)

| Time | Action |
|---|---|
| 08:00 | Morning greeting + quiz question (native Telegram poll) |
| 18:00 | Evening greeting + answer reveal with vote percentages |
| 06:00, 14:00, 22:00 | Community greeting and rotating education, peacebuilding or development lesson |

The timezone is controlled by the `TZ` variable in `.env`; the example defaults to `Africa/Juba`. Each greeting uses South Sudan time while welcoming members in Africa, the Western world and elsewhere.
Community lesson topics are recorded in `bot/data/community-awareness-state.json` so they are not repeated until the available set has been used. Keep this file on persistent storage in deployments if topic history should survive restarts or redeployments.

---

## Adding knowledge

**History** — edit `bot/src/history.js`. Add sections following the existing format:
```js
{
  part: 'Part VI',
  section: '20. New Section Title',
  paragraphs: ['First paragraph…', 'Second paragraph…'],
}
```

**Bylaws** — edit `bot/src/bylaw.js`. Add clauses following the existing format:
```js
{ article: 'Article 12', subarticle: '12.0.1 New Rule', verse: 1, text: `…` },
```

**Quiz questions** — add them through the Strapi CMS admin at `http://localhost:1337/admin` under **Bot Quiz Questions**.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Missing required environment variables` | Fill in `bot/.env` — the error message lists exactly which ones |
| Bot does not respond in group | Check it is an admin and that `/setprivacy` is **Disabled** |
| `/chatid` not working | Make sure the bot is in the group before sending the command |
| CMS search returns nothing | Check `CMS_URL` and `CMS_API_TOKEN` are correct; make sure Strapi is running |
| Cron jobs not firing at right time | Set `TZ=Africa/Juba` in `.env` |
