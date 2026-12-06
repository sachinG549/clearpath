# Clearpath

Clearpath is a guide for the part of an agent integration that happens before any user connects an account: creating an OAuth app with the provider, and getting it approved.

A developer can open a researched guide for GitHub, Notion, Slack, Zoom, LinkedIn, or Google / Gmail, or type any other app name or website and have a server-side agent read that provider's developer docs and write a guide in the same shape. Every guide has a stable URL, a copy-link button, and a Markdown export.

This is Sachin Gautam's submission for the Composio APM — Integrations take-home. The methodology page is a draft he can edit.

## Run it locally

Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local
# fill in AI_GATEWAY_API_KEY and DATABASE_URL
npm run dev -- --port 3847
```

Open [http://127.0.0.1:3847](http://127.0.0.1:3847).

```bash
npm run lint
npm run build
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `AI_GATEWAY_API_KEY` | Locally, yes. On Vercel, no if OIDC is enabled. | Authenticates Vercel AI Gateway. Create a key in the team's AI Gateway settings. |
| `DATABASE_URL` | Yes, for shareable generated guides. | Pooled Neon Postgres connection string. Generated guides are stored here and cached by normalized app name. |
| `RESEARCH_MODEL` | No | Defaults to `perplexity/sonar`, which searches the web. |
| `GUIDE_MODEL` | No | Defaults to `openai/gpt-5.4-mini`, which writes the structured guide. |
| `VERCEL_OIDC_TOKEN` | Injected on Vercel | Used automatically by the AI SDK when the project is deployed. Prefer this over a long-lived key in production. |

Do not commit `.env.local`. If `DATABASE_URL` is missing, the app falls back to `.data/generated-guides.json`, which only lasts for the life of that server. On Vercel, set `DATABASE_URL` or shared links to generated guides will not survive a new instance.

The Neon project used for this app is named `clearpath` (`autumn-art-20239827`) in `aws-us-east-2`, database `clearpath`. Copy the pooled connection string from the Neon console into `DATABASE_URL`.

### AI Gateway billing

A direct call from this environment returned:

> To use free AI Gateway credit, add a credit card in the Vercel dashboard.

Until a payment method is on the team, live generation reaches the gateway and then stops with that error. Library guides do not call the model. The dashboard link from the error is `https://vercel.com/imsachin549-8189/~/ai-gateway?modal=add-credit-card`. After a card is on file, the same request writes a guide. The key created for local development is named `clearpath-dev` and expires 90 days after 5 December 2026. Revoke it from the AI Gateway API keys page when it is no longer needed. On Vercel, prefer OIDC and do not copy that key into the project if the team is already verified.

## What a guide contains

Library and generated guides share one Zod schema (`src/lib/schema.ts`):

- App name, logo, website, and the console where the OAuth client is created
- Difficulty (Easy, Medium, Hard) and a one-line reason
- Hands-on effort and approval wait, as separate ranges
- Whether you can start before approval, and the limits (test users, dev mode, your own workspace)
- Prerequisites, and which of them are only required to publish
- Scope tiers, and which tiers trigger a review
- A checklist. Each step is tagged **Agent can do**, **You must do**, or **Provider review**, with a link to the console or the doc
- Blockers, why they happen, and what to do next
- Redirect URI rules and token lifetimes
- An evidence label on each claim: **Tested**, **Documented**, or **Uncertain**
- Sources, a last-verified date, and `handsOnTestNotes`

`handsOnTestNotes` is empty on every guide in this submission. For a library guide, edit it in `src/data/guides/<app>.ts`. For a generated guide, it is stored with the JSON record. Nothing is marked Tested, because no provider console was clicked through.

Library claims are Documented when a provider page states them, and Uncertain when the docs disagree, omit a number, or were not the source of a hands-on estimate. Hands-on times are estimates. Approval waits are quoted only when the provider publishes one (Google's "up to 10 days" for sensitive scopes, Slack's "generally up to 10 weeks" for a new Marketplace submission). Zoom's full publish review and LinkedIn's partner reviews do not publish an SLA; the guides say so.

## Architecture

```
Browser
  /                         library grid, search, comparison
  /guides/[slug]            library or generated guide
  /guides/[slug]/markdown   Markdown download
  /generate?q=              streams research progress
  /compare                  library plus anything generated in this workspace
  /about                    methodology draft

POST /api/generate          server-sent events
  1. Normalize the name. Known aliases (gmail, github.com, …) return the library guide.
  2. Look up Neon by normalized key. A hit returns immediately.
  3. perplexity/sonar searches official developer docs (Vercel AI Gateway).
  4. The server fetches the cited pages and keeps the text.
  5. openai/gpt-5.4-mini returns JSON validated by Zod (Output.object).
  6. Claims marked Documented are kept only if their URL was one of the pages opened.
     Tested is never accepted from the model. Hands-on estimates stay Uncertain.
  7. The guide is upserted into generated_guides and the client opens /guides/[slug].
```

Models are plain `provider/model` strings, so the AI SDK routes them through Vercel AI Gateway. No provider SDK is installed.

The six library guides live in `src/data/guides/` and are parsed with the same schema at startup. They were written from the providers' docs on 5 December 2026. The sources are linked on each guide.

## Deploy

Production is the Vercel project `clearpath` on team `imsachin549-8189`, deploying `main` from the Origin repo `sachin-gautam/clearpath`. Pushing `main` is the release.

`DATABASE_URL` is already set for every environment. The app creates `generated_guides` on the first request that reads or saves a generated guide. `next build` does not connect to Neon or call AI Gateway, and the six library pages do not either.

On Vercel, AI Gateway authenticates with the deployment’s OIDC token. Do not add `AI_GATEWAY_API_KEY` unless you want to override that. Live generation stays unavailable until a card is on the team; the generate page says so and leaves the library usable.

Nothing else has to be set for production. After the card is added, generating an app name writes a shareable guide into Neon. The generate route allows 120 seconds. Leave the runtime on Node.js.

## Screenshots

Captured from the local app:

![Home](docs/screenshots/home.png)

![Google / Gmail guide](docs/screenshots/gmail.png)

![Gmail checklist](docs/screenshots/gmail-checklist.png)

![Live generation stopped at the AI Gateway credit check](docs/screenshots/generate.png)

## Scaling this to 100 apps

Generate a guide per app from a directory such as Composio's managed OAuth catalog, skip names that are already stored, and leave every new claim Documented or Uncertain. A person then follows the checklist in the real console, writes `handsOnTestNotes`, and upgrades a claim to Tested only when the console matched the doc. Re-running research should not erase those notes. That loop is described on the methodology page. This take-home does the six-app slice and the generator, not the hundred.
