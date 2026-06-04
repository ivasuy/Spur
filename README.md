# Spur — AI Live Chat Support Agent

A small but production-shaped web app that simulates a customer-support chat for a
fictional e-commerce store (**Marlowe Supply Co.**). A live-chat widget talks to a
real LLM (via OpenRouter), the agent answers FAQs using a seeded knowledge base,
and every message is persisted to SQLite.

Built for the Spur Founding Full-Stack Engineer take-home.

- **Backend:** Node.js + TypeScript + Express + SQLite (`node:sqlite`)
- **Frontend:** React + Vite + TypeScript + Tailwind CSS v4 + Framer Motion
- **LLM:** OpenRouter (OpenAI-compatible) — one key, any model. A no-key `mock`
  provider is included so the app runs end-to-end without credentials.

## Submission links

- **GitHub repository:** <https://github.com/ivasuy/Spur>
- **Deployed app:** <https://spur-lilac.vercel.app/>
- **Backend health:** <https://spur-chat-backend-vkw8.onrender.com/health>

---

## Quick start

**Prerequisites:** Node.js **>= 22.5** (the backend uses the built-in
`node:sqlite` module; tested on Node 22 and 26). Depending on your exact Node
version, Node may print an experimental warning for `node:sqlite`. No native
build tools or external database required.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env          # works out of the box in `mock` mode
npm run db:reset              # create tables + seed the knowledge base
npm run dev                   # -> http://localhost:4000
```

By default `.env` uses `LLM_PROVIDER=mock`, so the app works immediately with
canned, FAQ-aware answers. To use a real LLM, see Configuration below.

### 2. Frontend (in a second terminal)

```bash
cd frontend
npm install
npm run dev                   # -> http://localhost:5173
```

Open **http://localhost:5173**, click **"Ask Marlowe"** (bottom-right) and chat.
The Vite dev server proxies `/chat` and `/health` to the backend.

---

## Configuration (env vars)

All backend config lives in `backend/.env` (see `backend/.env.example`).

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `4000` | API port |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allow-list, or `*` |
| `DATABASE_PATH` | `./data/chat.sqlite` | SQLite file (relative to `backend/`) |
| `LLM_PROVIDER` | `mock` | `openrouter` or `mock` |
| `OPENROUTER_API_KEY` | — | Required when provider is `openrouter` |
| `OPENROUTER_MODEL` | `openai/gpt-4o-mini` | Any OpenRouter model slug |
| `LLM_MAX_OUTPUT_TOKENS` | `400` | Output cap (cost control) |
| `MAX_MESSAGE_LENGTH` | `4000` | Per-message char cap (truncated above this) |
| `MAX_HISTORY_MESSAGES` | `12` | Recent turns sent as context |
| `LLM_TIMEOUT_MS` | `30000` | Per-call timeout |

**To use a real LLM:** get a key at <https://openrouter.ai/keys>, then in
`backend/.env` set `LLM_PROVIDER=openrouter` and paste your key into
`OPENROUTER_API_KEY`, and restart. Secrets are read only from env — nothing is
committed. When `LLM_PROVIDER=openrouter` is set, the app will not silently fall
back to mock mode; missing or invalid credentials are surfaced as a friendly chat
error so configuration problems are obvious.

The **frontend** has one optional var (`frontend/.env`): `VITE_API_URL`. Leave it
empty for local dev; set it to the deployed backend origin for production builds.

---

## Database setup

SQLite via Node's built-in `node:sqlite` — zero native dependencies.

```bash
cd backend
npm run db:migrate     # apply schema.sql (idempotent)
npm run db:seed        # (re)load the store knowledge base
npm run db:reset       # drop + recreate + reseed (handy in dev)
```

**Schema** (`backend/src/db/schema.sql`):

- `conversations` — `id`, `channel`, `title`, `created_at`, `updated_at`.
  The `channel` column is forward-looking (today always `web`) so WhatsApp /
  Instagram / Messenger can be added without a migration.
- `messages` — `id`, `conversation_id` (FK, cascade), `sender` (`user|ai`),
  `text`, `created_at`. Indexed on `(conversation_id, created_at)`.
- `knowledge_entries` — `id`, `topic`, `content`, `sort_order`. The FAQ/domain
  knowledge, stored in the DB (not hardcoded) and injected into the system prompt.

---

## Architecture overview

Monorepo with two independent apps:

```
spur/
├── backend/                 # Express + TypeScript API
│   └── src/
│       ├── index.ts             # bootstrap: server + graceful shutdown
│       ├── app.ts               # express app (cors, json, routes, errors)
│       ├── config/env.ts        # zod-validated env (fail fast at boot)
│       ├── db/                  # client, schema.sql, migrate, seed
│       ├── repositories/        # data access (conversations, messages, knowledge)
│       ├── services/
│       │   ├── chat.service.ts      # orchestration (persist -> LLM -> persist)
│       │   ├── knowledge.service.ts # assembles the system prompt
│       │   └── llm/                 # provider abstraction (interface + impls)
│       ├── routes/              # chat.routes.ts, health.routes.ts
│       ├── middleware/          # error handler + async wrapper
│       └── utils/logger.ts
└── frontend/                # React + Vite chat widget
    └── src/
        ├── components/          # ChatDock, ChatWidget, MessageList, ...
        ├── hooks/useChat.ts     # all chat state/lifecycle
        └── lib/                 # api client, session storage, types
```

**Layering (backend):** `routes` (HTTP + validation) -> `services` (business
logic) -> `repositories` (SQL) -> `db`. Routes never touch SQL; services never
touch `req`/`res`. The LLM is reached only through `services/llm`.

**Request flow** for `POST /chat/message`:

1. `chat.routes` validates the body with zod.
2. `chat.service` finds/creates the conversation, persists the user message.
3. It builds a bounded history window + the system prompt (persona + DB
   knowledge) and calls `generateReply()`.
4. The AI reply is persisted and returned. (Even friendly error fallbacks are
   persisted, so the transcript is always complete.)

### API

| Method | Path | Body / Params | Response |
|---|---|---|---|
| `POST` | `/chat/message` | `{ message, sessionId? }` | `{ reply, sessionId, truncated }` |
| `GET`  | `/chat/:sessionId/history` | `sessionId (uuid)` | `{ sessionId, messages[] }` |
| `GET`  | `/health` | — | `{ status, provider, time }` |

The server owns session creation: the first message returns a `sessionId`
(conversation UUID) that the frontend stores in `localStorage` and replays on
reload to rehydrate the transcript.

---

## Real LLM setup (OpenRouter)

Local development starts in `mock` mode so the app can be tested without
credentials. To exercise the required real LLM path:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```bash
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openai/gpt-4o-mini
```

Paste the OpenRouter key after `OPENROUTER_API_KEY=` in your local
`backend/.env`. Do not commit `.env`.

Then run:

```bash
npm run db:reset
npm run dev
```

In a second terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` and ask a question such as "What is your return
policy?" or "Do you ship to the USA?".

You can also smoke-test the API directly:

```bash
curl -X POST http://localhost:4000/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message":"What is your return policy?"}'
```

## LLM notes

- Provider: OpenRouter through the official OpenAI SDK, using OpenRouter's
  OpenAI-compatible API.
- Prompting: a fixed support-agent persona plus DB-seeded store knowledge is
  sent as the system prompt. The last `MAX_HISTORY_MESSAGES` turns are included
  so follow-ups stay contextual.
- Guardrails: responses are capped with `LLM_MAX_OUTPUT_TOKENS`, user messages
  are truncated at `MAX_MESSAGE_LENGTH`, and OpenRouter auth/rate-limit/timeout
  failures are caught and returned as friendly support copy.
- Mock mode: included only for local no-key demos. Use `LLM_PROVIDER=openrouter`
  with a real `OPENROUTER_API_KEY` for assignment evaluation.

## Deployment

Backend: the repo includes `render.yaml` for Render. Create a Render Blueprint
from the repository and set these environment variables in the Render dashboard:

```bash
NODE_VERSION=22.13.0
PORT=4000
CORS_ORIGIN=https://spur-lilac.vercel.app
DATABASE_PATH=./data/chat.sqlite
LLM_PROVIDER=openrouter
OPENROUTER_MODEL=openai/gpt-4o-mini
OPENROUTER_API_KEY=<set in Render dashboard>
```

Frontend: deploy the `frontend/` directory to Vercel and set:

```bash
VITE_API_URL=https://spur-chat-backend-vkw8.onrender.com
```

Live URLs for this submission:

- GitHub repository: <https://github.com/ivasuy/Spur>
- Deployed frontend: <https://spur-lilac.vercel.app/>
- Backend health check: <https://spur-chat-backend-vkw8.onrender.com/health>

## Trade-offs and future work

- SQLite keeps setup simple for a take-home; a production multi-instance backend
  would use Postgres and a migration tool.
- The knowledge base is injected wholesale because it is small. For a larger
  catalog, this should become retrieval over indexed FAQ/product content.
- There is no auth, rate limiter, or admin UI. Those would be the next practical
  additions before exposing the widget publicly.
- The frontend stores a single anonymous conversation id in `localStorage`; a
  real customer support product would attach conversations to contacts and
  channels such as WhatsApp, Instagram, Messenger, and web chat.
