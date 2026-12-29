# AGENTS.md: rules for AI in this project

## 1. About the project
<<<<<<< HEAD
A simple web app for a welfare ration desk in Karachi.
Volunteers register families, add stock and give out monthly ration.
A supervisor checks "review" cases. Used at the desk, not at home.
=======
<!-- 2 or 3 lines: what is this app, and who uses it? -->
- Ration Desk is a simple web app for a welfare desk in Karachi.
- Volunteers use it at the desk to register families, track stock, give out ration, and view monthly reports; supervisors use it to check cases and reports.
>>>>>>> f516dbf (AGENTS.md: rules for AI)

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
<<<<<<< HEAD
- `app/`: screens only (React, App Router). One folder per feature, e.g. `app/families/`.
- `lib/`: all business rules. `lib/ration-desk.ts` is the contract. No React, no storage here.
- `tests/`: Vitest files named `NN-feature.test.ts`, e.g. `tests/01-families.test.ts`. Keep `setup.test.ts`.
- `specs/`: one folder per feature (`01-families/`) with `spec.md`, `plan.md`, `tasks.md`. Copy `_templates/`, never `_example-*`.
=======
- `app/` — pages, layouts, and UI components only.
- `lib/` — business rules and data helpers; no React, browser storage, or database code.
- `tests/` — Vitest tests, grouped to match the rules in `lib/` and the specs.
- `specs/` — feature specs and change cards; read the relevant spec before coding.
>>>>>>> f516dbf (AGENTS.md: rules for AI)

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<<<<<<< HEAD
- Read the brief rule and the feature's spec before writing any code.
- Build in the brief's order: 1 Families, 2 Stock, 3 Distribution, 4 Report. One task at a time; stop and show the result after each.
- Spec → plan → tasks → test → code. Tick a task only when its "Done when" check passes.
- Missing or unclear detail: add a question to the spec's Questions table and ask. Never invent a rule.
- A change card starts with the spec: update the spec, then the plan, then the code.

## 5. Code rules
- Business rules live only in `lib/`. `app/` calls them and never repeats a rule.
- Keep every name, input and output in `lib/ration-desk.ts` exactly as written. Build the insides only.
- Every action returns `Result`: `{ ok: true, ... }` or `{ ok: false, error: "clear message" }`. Do not throw on user mistakes.
- One job per function, plain names, no comment that just repeats the code.
- This Next.js is not the version you remember: read `node_modules/next/dist/docs/` before using a Next API.

## 6. Testing rules
- Every rule in the spec has at least one test, named after the rule, e.g. `R7: same CNIC twice`.
- Test first: run the test, see it fail, then write the code.
- Test through the public functions of `lib/ration-desk.ts` only, not internals.
- Cover the edges: 8,000 / 12,000 per person, 4 vs 5 members, stock exactly enough vs one short.
- Never delete, skip or loosen a test to make it pass. Never remove `tests/setup.test.ts`.

## 7. Git rules
- One branch per feature, e.g. `feature/01-families`. Never commit straight to `main`.
- Small commits, imperative message: `add CNIC check and test`.
- Commit the spec, plan and tasks together with the code.
- Never commit `.next/` or `node_modules/`. Ask before force-push, rebase or branch delete.

## 8. Safety and data
- Made-up names, CNICs and phone numbers only. Never a real person's details.
- Never show or log a full CNIC. Show it through `maskCnic`.
- Data stays in the browser (`DeskData` from `getData()`). No real data sent anywhere.
- Ask before installing a package, deleting a file, or changing the contract in `lib/ration-desk.ts`.

## 9. A task is done when
- Its tests failed first, then pass, and `npm test` is green.
- `npm run build` passes and the screen works by hand in the browser.
- Only the files listed in the task changed, and the task is ticked in `tasks.md`.
- When a feature finishes: set its spec status to Done and tick its box in `README.md`.
=======
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read `CLIENT-BRIEF.md`, `AGENTS.md`, and the relevant spec before starting any task.
- Do one task at a time; stop and report after each task.
- If a requirement is missing or unclear, ask instead of guessing.
- Read existing code and tests before editing; keep changes small and focused on the task.

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Keep all business rules in `lib/`; `app/` should only call them and show results.
- Keep functions small, pure where possible, and give them plain names.
- Keep every exported name, input, and return type in `lib/ration-desk.ts` unchanged.
- Return results from `lib/ration-desk.ts`; never show messages or touch the screen from it.
- Ask before adding a package or changing shared config.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Write a test for every rule in the brief or spec, including error and edge cases.
- Run `npm test` after every change.
- Never delete, skip, or weaken a test to make it pass; fix the code instead.
- Use only made-up test data.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- Use one branch per feature or task; never commit or push directly to `main`.
- Make small commits with clear messages, such as `Add family registration validation`.
- Commit only files related to the task; never commit `node_modules`, secrets, or local data files.
- Ask before pushing, rewriting history, or force-pushing.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Use only made-up names, CNICs, and phone numbers; never use real people's details.
- Never show or log a full CNIC; always mask it with `maskCnic`.
- Keep secrets and personal data out of the repo and out of error messages.
- Ask before installing a package, deleting a file, or changing shared config.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- The change matches the brief and the relevant spec.
- `npm test` passes.
- `npm run build` passes.
- The matching `tasks.md` item is ticked, if one exists.
- Only related files were changed, and I report what changed and any open questions.
>>>>>>> f516dbf (AGENTS.md: rules for AI)

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
