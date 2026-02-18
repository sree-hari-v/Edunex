# Edunex: Supabase + AI (Grok, Gemini) Setup

## 1) Environment Variables
Add your keys in `.env.local`. Do NOT commit `.env.local`. Only commit `.env.example`.

## 2) Dependencies
Install:
```bash
npm i @supabase/supabase-js @google/generative-ai
```

## 3) Paths
We include `jsconfig.json` so you can import with `@/*` (e.g., `@/lib/...`).

## 4) Supabase Clients
- `@/lib/supabase-browser.ts` for client-side
- `@/lib/supabase-server.ts` for server-side (service role)

## 5) AI Providers
- `@/lib/ai/grok.ts` (xAI Grok via OpenAI-compatible chat completion endpoint)
- `@/lib/ai/gemini.ts` (Google Gemini via `@google/generative-ai`)
- `@/lib/ai/index.ts` provides a unified interface and provider selection.

## 6) Routes
- `app/api/ai/route.ts` POST: `{ prompt, provider? }` -> `{ text }`
- `app/api/health/route.ts` GET: returns config status

## 7) Restart Dev Server
After adding `.env.local`, restart the Next.js dev server so Turbopack picks up the vars.