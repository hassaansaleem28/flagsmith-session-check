# Flagsmith Session Check

> “I switched the flag off. Why is the old tab still showing Express?”

A refresh can make the problem disappear before anyone finds out why. Session Check teaches a coding agent to keep that tab open long enough to see where the update stopped.

**Flagsmith → browser SDK → visible screen**

The agent checks what Flagsmith serves for the affected session, what the running SDK knows, and what the person actually sees. In our staging example, the CLI returned off, the browser logged off after Sync, and the desk still showed **Express**. That gave the UI owner a precise place to investigate.

**[Watch the 47 second demo](demo/session-check.mp4)** · [Read the agent’s observations](demo/run.json)

## Use the skill

Copy the [skill folder](.agents/skills/flagsmith-stale-screen) into the target project's `.agents/skills/` directory for Codex. The skill is a single Markdown file. Have the Flagsmith v2 CLI available and use a staging session you can inspect. The Docker lab below is optional.

Try asking your agent:

> I disabled checkout_v2 in staging. My open dispatch desk still shows Express. Can you find where the update stopped?

The agent evaluates the named flag for the same environment and identity. It asks the CLI for the enabled field, compares it with the existing browser's decision and checks the screen again after the app's normal sync. If a browser observation is missing, the report tells you exactly what to capture. The diagnostic leaves production flags and targeting rules alone.

## Why a maintainer might want this

Flagsmith contributors have described stale flag values as a recurring support question. In one live comparison, ordinary Codex reloaded the tab and recovered the screen. With the skill, Codex first proved that the running SDK had received the change while the label still showed Express. That difference matters to the person who has to fix the application. [Support report](https://github.com/Flagsmith/flagsmith/issues/7205) · [Recorded actions and answers](lab/evaluation/live-result.json)

The guided run used 128,520 total tokens across the session. The unaided run used 147,142. One pair of runs tells us what happened in this fixture. It gives us no reliable estimate of typical cost savings. [Evaluation details](lab/evaluation/LIVE.md)

## Reproduce it locally

You need Node 22.12 or newer, Docker Compose and Chromium. Run these commands in this repository.

```sh
npm ci
docker compose -f lab/compose.yaml up -d
docker compose -f lab/compose.yaml logs api
```

On first startup, wait for Gunicorn to start listening after the database migrations. Then run:

```sh
npx playwright-core install chromium
npm run trial
```

If Chromium is already installed, set `BROWSER_PATH` to its executable. The exercise runs a local Flagsmith server on port 38121 and a test app on port 4183. It changes one synthetic staging flag in its own Docker project. It checks both a screen that updates after Sync and one that keeps the old label. Stop the lab afterwards with `docker compose -f lab/compose.yaml stop`.

## Track 4

The deliverable is the portable skill. The lab gives reviewers a repeatable way to test it. The workflow uses Flagsmith CLI 2.0.0, JavaScript SDK 12.6.0 and a local Flagsmith 2.295.2 server. See the [skill instructions](.agents/skills/flagsmith-stale-screen/SKILL.md) for the exact evaluation command and production safeguards.

The captioned video follows a separate run with Codex CLI 0.164.0 and gpt-6.1-sol at high reasoning. That run used **193,675 tokens** (192,976 input, including 159,744 cached, and 699 output). The healthy control switched to Standard after Sync. [Demo run record](demo/run.json)
