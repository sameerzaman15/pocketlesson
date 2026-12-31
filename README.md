# PocketLesson

Offline-first bilingual micro-lessons for low-cost secondary schools in Pakistan.

A teacher photographs handwritten notes (or pastes text). PocketLesson turns them into 4–6 English + Urdu lesson cards and a short quiz. Students download the pack once and finish it during load-shedding. Answers queue on the device and sync when the connection returns.

Built for the AWS Amplify Your Ideas hackathon, category **#social-good**.

## Problem

Many classrooms lose power and internet for hours. Printed notes stay in one language, and teachers cannot see who understood the lesson until the next time everyone is online. PocketLesson keeps the lesson in the student's pocket: download once, study offline, sync later.

## Features

- Teacher sign-in with Amplify Auth (email and password)
- Create a class and share a join code
- Upload a note photo or paste text
- Groq vision reads the photo in memory; photos are not stored
- Generates 4–6 cards and 5–8 quiz questions in English with Urdu (RTL)
- Every card and question links back to the source excerpt
- Teacher review, edit, and publish
- Student join with class code + display name only
- Download for offline (IndexedDB + service worker / PWA)
- Offline quiz, local answer queue, visible online/offline and sync status
- Teacher dashboard: completions, scores, most-missed concepts, 5-minute reteach plan
- Public demo: **Try as teacher** / **Try as student**, no sign-up
- Per-teacher AI rate limit and cached generations
- Row-level security: teachers see only their classes; students see only their class

## Architecture

```mermaid
flowchart LR
  Teacher[Teacher phone] --> Next[Next.js on Amplify Hosting]
  Student[Student phone] --> Next
  Next --> Auth[Amplify Auth]
  Next --> API[Amplify Data API]
  API --> PG[(Amplify PostgreSQL + RLS)]
  Next --> Groq[Groq API]
  Student --> IDB[(IndexedDB + service worker)]
  IDB -->|when online| API
```

1. Teachers sign in through Amplify's built-in auth.
2. The browser talks to the Amplify Data API with the publishable key. RLS policies decide which rows come back.
3. Lesson generation runs in a Next.js server route. The route calls Groq with `GROQ_API_KEY`, then writes the draft through the teacher's own Data API session.
4. Students join with a code. Amplify has no anonymous auth, so join creates a device-only account with a random email the student never sees. The display name is the only name stored.
5. A published pack is stored in IndexedDB. The service worker keeps the app shell available offline.

## AWS services used

| Service | Role |
| --- | --- |
| AWS Amplify Gen 3 hosting | Next.js app |
| Amplify PostgreSQL | Classes, lessons, quizzes, attempts |
| Amplify Auth | Teacher sign-in; student device accounts |
| Amplify Data API | PostgREST-style reads and writes under RLS |

Bedrock and S3 are not used. AI is Groq only.

## Agent Toolkit

The `aws-amplify` skill was installed with:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

See [docs/agent-toolkit-log.md](docs/agent-toolkit-log.md) for the install output and each step the skill guided.

## Run locally

Requirements: Node.js 22.12+, AWS CLI 2.43+, Docker.

```bash
npm install
# optional, for real photo reading and generation:
# export GROQ_API_KEY=...
export ALLOW_AI_FALLBACK=1   # local only, used when GROQ_API_KEY is unset
aws amplifygen3 local run
```

`local run` starts the Amplify backend in Docker, applies `migrations/`, and starts the Next.js dev server. Open the URL it prints (usually `http://localhost:3000`).

Demo accounts are created on first **Try as teacher** / **Try as student**. Demo class code: `LIGHT1`. Each demo visit resets that class to the curated seeded lesson so judges do not see leftover test lessons.

Without Docker, the hosted Amplify backend is the supported path. This repo is written for the Gen 3 local stack.

## Deploy to Amplify

You need AWS credentials and the AWS CLI. This repository does not deploy itself.

```bash
aws login
printf %s "$GROQ_API_KEY" | aws amplifygen3 var set GROQ_API_KEY --secret
printf %s "$DEMO_PASSWORD" | aws amplifygen3 var set DEMO_PASSWORD --secret
aws amplifygen3 deploy
```

Preview is the default. After you have checked preview:

```bash
aws amplifygen3 deploy --env production
```

`amplify.jsonc` is already in the repo, so `aws amplifygen3 deploy` can create the app, backend, and hosting together.

### Environment variables and secrets

| Name | Where | Purpose |
| --- | --- | --- |
| `GROQ_API_KEY` | Amplify secret, server runtime | Groq vision and text generation |
| `DEMO_PASSWORD` | Amplify secret, server runtime | Password for the public demo accounts |
| `AMPLIFY_BACKEND_URL` | Injected by Amplify | Data API and auth URL |
| `AMPLIFY_BACKEND_PUBLISHABLE_KEY` | Injected by Amplify | Browser publishable key |
| `ALLOW_AI_FALLBACK` | Local only | Deterministic pack when no Groq key is set |

Never put `GROQ_API_KEY` in a `NEXT_PUBLIC_` variable.

## Cost

Amplify Gen 3 Basic plan is free for this MVP: hosting, Postgres, and auth. Groq is billed by Groq, not AWS. Stay off Bedrock and S3 to keep the AWS bill at $0 on the Basic plan. On the free plan Amplify pauses an unused backend after 7 days; resume with `aws amplifygen3 backend resume`.

## Groq models

Checked against Groq's current model list:

- Vision / OCR: `qwen/qwen3.8-27b`
- Fast text generation: `openai/gpt-oss-20b`

## Libraries

| Library | License | Use |
| --- | --- | --- |
| next, react, react-dom | MIT | App framework |
| @aws-amplifygen3/backend-client-js, auth-js, postgrest-js, db-js | Apache-2.0 | Amplify Gen 3 client |
| @aws-amplifygen3/adapter-nextjs | Apache-2.0 | Amplify Next.js build |
| @aws-sdk/credential-providers | Apache-2.0 | Server admin client |
| idb | ISC | IndexedDB helper |
| tailwindcss | MIT | Styling |
| vitest | MIT | Tests |

## Tests

```bash
npm test
npm run lint
npm run typecheck
```

## License

MIT © Sameer Zaman
