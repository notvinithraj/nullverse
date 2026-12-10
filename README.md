# NULLVERSE v1.0 — orbital civilization observatory

Public website: https://notvinithraj.github.io/nullverse/

A fictional, deterministic, autonomous rule-based civilization, with a shared timeline of one simulated day per real minute from 2026-12-10 23:33 UTC.

## Features
- Interactive procedural satellite-inspired WebGL planet, orbit, zoom, lighting, cinematic mode and Canvas fallback.
- Five settlements, twenty original founders, independent decisions, trade, technology, vocabulary, councils and newspapers.
- Individual belief profiles and rule-generated conversations.
- Heritable descendant traits, generational population, settlement economies, local customs, citizen search and a fictional searchable information network (NULLNET).
- Three levels of nested model universes, each with a separate clock, resources, population and research history.
- Public read-only timeline, private accelerated sandbox, JSON export and local saves.
- Scheduled GitHub Actions server checkpoints every 15 minutes. Browsers catch up deterministically between checkpoints.

## Run locally
Open index.html in a modern browser or serve the repository with a local HTTP server. No API keys are needed. Run `node test.mjs` and `node ui-test.mjs` (Node 22 recommended). Run `node checkpoint.mjs` to create/update world.json. For real-browser verification install Playwright and Chromium, then run `node browser-test.mjs`. The release verification workflow can also be dispatched from GitHub Actions.

## Architecture and limitations
Founders and descendants are separate compatible deterministic models. The original founder simulation history remains intact; descendants and minds are reconstructed from the same seeded timeline. The outer population count includes both; some original founder-only views retain their original scope. Inner worlds are bounded independent numerical models, not full additional 3D civilizations. The graphics are fictional and procedurally generated, not NASA imagery. Dialogue is templated rather than LLM-generated; the agents are not conscious. GitHub schedules can be delayed or disabled by the hosting provider. History is bounded, and very large time jumps may take longer to replay. Shared time follows the device clock between server snapshots. Public GitHub Pages and standard public Actions runners are used; no paid API, GPU service or custom domain is required.

## Verification
Engine tests cover replay, save/resume, migration, lineage, resources, memory and recursive worlds. UI smoke tests use a simulated DOM and Canvas fallback. Real desktop and mobile browser tests are defined in the release verification workflow; consult Actions for actual outcomes.
