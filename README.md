# Lead Inbox Autopilot

**Live demo: https://aws-jgamiao.github.io/lead-inbox-autopilot/**

A contact-form message comes in, and five automations handle it with nobody touching it: the lead is saved, labelled (urgent, sales, support or spam), given a draft reply, sent to the team, and included in a daily summary.

## What it shows

- **Automation pipeline:** each lead goes through `receive → save → label → draft → notify`, and you can watch every step run in the demo.
- **AI triage with a safe fallback:** one call to any OpenAI-compatible API returns both the label and a reply written for that message. If AI is off, slow, down or returns invalid data, keyword rules and reply templates take over, so the pipeline never breaks.
- **Scheduled job:** a GitHub Actions cron job runs every morning at 8:00 AM Manila time and writes the daily summary (it can also post it to Slack or Discord).
- **CI/CD:** every push runs the type checks, linter and tests, then deploys to GitHub Pages.

> In the live demo, AI is off and leads are labelled with the keyword rules. API keys must never be shipped to a browser, so the AI path runs only on a server, for example in the daily job.

## Run it

```bash
npm install
npm run dev        # the demo at http://localhost:5173/lead-inbox-autopilot/
npm test           # 16 tests, no network needed
npm run digest     # run the daily summary job locally
npm run build      # production build in dist/
```

### Switch AI on (for the daily job)

1. Copy `.env.example` to `.env` and set `AI_PROVIDER=openai`, `AI_API_KEY` and `AI_MODEL` (and `AI_BASE_URL` for a different provider).
2. Run `npm run digest:env`. Leads are now labelled `via ai`.
3. On GitHub, add `AI_API_KEY` (and optionally `DIGEST_WEBHOOK_URL`) under **Settings → Secrets and variables → Actions → Secrets**, and `AI_PROVIDER` / `AI_MODEL` under **Variables**.

## Project layout

```
src/
  ai/                  AI triage: works with or without an API
    index.ts           triageLead(): AI first, rules as backup
    prompt.ts          instructions sent to the model
    parse.ts           checks the model's JSON before trusting it
    providers/openai.ts  the HTTP call, with a timeout
    rules.ts           keyword labelling
    templates.ts       reply templates
    config.ts          settings from environment variables
  automation/
    pipeline.ts        the five steps, with validation and step events
    store.ts           LeadStore interface + in-memory store
    browserStore.ts    demo store saved in localStorage
    notify.ts          Slack/Discord message + webhook sender
    digest.ts          the daily summary
    seed.ts            sample inbox
  components/          React UI
scripts/daily-digest.ts  the scheduled job
.github/workflows/
  deploy.yml           test, build and deploy on every push
  daily-digest.yml     the 8:00 AM summary
```

## Next steps

- Store leads in Supabase: implement `LeadStore` with a `leads` table and point the daily job at it.
- Move the pipeline into a Supabase Edge Function so the live form can use AI safely.

Built with React, TypeScript, Vite, Tailwind CSS and Vitest.
