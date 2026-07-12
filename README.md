# Hermes for Teams / TeamOS

A voice-first teammate readiness demo for lean teams. Teammates complete learning and voice checks; Hermes grades confidence-to-apply, surfaces coaching signals, and gives the founder an actionable Player Card.

## Deployment architecture

Use **Vercel for the public Next.js application** and **Convex for persistent application data**.

- **Vercel** hosts the pages, Next.js API routes, ElevenLabs post-call webhook, and server-side OpenAI/Telegram integrations.
- **Convex** is the database/backend for teammates, assignments, voice check-ins, rewrites, and live Player Cards. The schema and first query exist, but the current public demo still renders seeded data.
- **ElevenLabs** hosts the conversational voice agent embedded in the teammate portal.
- **OpenAI** grades transcripts and rewrites posts when configured. The app uses deterministic demo fallbacks without an API key.
- **Telegram** optionally receives founder alerts for readiness scores below 70.

Convex does not replace Vercel here: it provides data and server functions, while Vercel serves the web app.

## Run locally

Requirements: Node.js 22 and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Verify a release

```bash
npm run check
```

This runs ESLint, TypeScript, Vitest, and a production Next.js build.

## Deploy the public demo to Vercel

1. Import `AkhilKumar-Git/hermes-teamos` in Vercel.
2. Keep the framework preset as **Next.js**, root directory as the repository root, and build command as `npm run build`.
3. Add `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` to enable the real voice widget.
4. Optionally add `OPENAI_API_KEY` and `OPENAI_MODEL`; without them, grading and rewriting use safe demo output.
5. If enabling post-call grading, add `ELEVENLABS_WEBHOOK_SECRET`, then configure the ElevenLabs post-call webhook as:
   `https://<your-domain>/api/elevenlabs/post-call`
6. Optionally add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_FOUNDER_CHAT_ID` for low-score alerts.

All variables and their intended visibility are listed in `.env.example`. Never expose server-only secrets with a `NEXT_PUBLIC_` prefix.

## Enable live Convex persistence

The current showcase works without Convex because pages use `src/data/teammates.ts`. To activate the prepared Convex backend:

```bash
npx convex dev
```

Then add the generated `NEXT_PUBLIC_CONVEX_URL` to local and Vercel environments. Before treating data as live, the UI and ElevenLabs webhook still need to be connected to Convex queries/mutations; the webhook currently contains an explicit persistence TODO.

## Public routes

- `/` — product landing page
- `/founder` — founder command view
- `/founder/ananya` — example founder Player Card
- `/teammate/ananya` — example teammate portal
- `/api/demo/grade` — transcript grading endpoint
- `/api/demo/rewrite` — content rewrite endpoint
- `/api/elevenlabs/post-call` — ElevenLabs post-call webhook

## Current demo boundary

The product UI is deployment-ready as a seeded showcase. Authentication, invitation links, live Convex persistence, and functional founder action buttons are not yet implemented and should not be represented as production team-management capabilities.