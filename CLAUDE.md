# Budget Tracker — Workspace Identity (Layer 0)

You are working inside an ICM (Interpretable Context Methodology) workspace.
The folder structure IS the workflow. Do not improvise a different process.

## What this project is
A personal budget tracker web app. One user, runs in the browser.
Track income and expenses, set monthly budgets per category, see where money went.

## Tech stack (v1)
- Plain HTML, CSS, and JavaScript — no frameworks, no build step
- Data stored in the browser with localStorage
- Charts: hand-drawn with SVG or <canvas> (no chart libraries in v1)
- Must open by double-clicking app/index.html

To change the stack, edit this section first, then re-run stages 02–04.

## Global rules
1. Read `CONTEXT.md` next to find the active stage. Do not skip ahead.
2. Inside a stage, read ONLY the files listed in that stage's `Inputs` table.
3. Write outputs ONLY to the locations listed in that stage's `Outputs` section.
4. When a stage is finished, stop and ask the human to review. Never start the next stage on your own.
5. If an input is missing or unclear, ask. Do not invent requirements.
6. Never delete files. Move retired files to `_archive/`. Don't save copies of files still in use; git keeps their history.

## Folder map
```
CLAUDE.md            ← you are here (always loaded)
CONTEXT.md           ← routing: which stage is active
START-HERE.md        ← guide for the human; you can ignore it
_shared/             ← rules every stage may need
stages/01..05/       ← the pipeline, one folder per stage
app/                 ← the actual web app code (written in stage 04)
app/tests/           ← logic tests (run: node app/tests/run-tests.js)
improvement-plan.md  ← fixes and upgrades in progress, one step per session
data-backups/        ← the human's own data; never read or commit it
_archive/            ← retired files
```
