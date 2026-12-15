# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
Ration Desk is a web app for a welfare desk in Karachi. Volunteers register families, add stock and hand out ration; a supervisor checks "review" cases.
It replaces a paper register and WhatsApp: no double collection, a low-stock warning, and a monthly report.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- app/: pages and React components only. No business rules here.
- lib/: all business rules, in lib/ration-desk.ts (the contract file). No React, no localStorage here.
- tests/: Vitest files, one per feature, e.g. tests/01-families.test.ts. Keep tests/setup.test.ts.
- specs/: one folder per feature (01-families, 02-stock, 03-distribution, 04-report), each with spec.md, plan.md, tasks.md copied from specs/_templates/. Never edit _templates/ or _example-library-loans/.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read CLIENT-BRIEF.md and the feature's spec.md, plan.md and tasks.md before writing code.
- One feature at a time, in brief order: families, stock, distribution, report.
- One task at a time from tasks.md. Stop after each task and wait for review.
- Write the test first, then the code. Tick [x] only when that task's check passes.
- If a brief rule is unclear, ask. Do not guess.

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- All rules live in lib/ration-desk.ts. Functions return Result objects; never throw on bad input and never touch the screen.
- Small functions, plain names, the types already in the contract. No `any`.
- Check everything before saving: on failure return `{ ok: false, error }` and change nothing.
- Pages and components only call the desk functions and render what comes back. Keep state and saving out of lib/.
- Do not rename or change the inputs/outputs in lib/ration-desk.ts.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Every R-number in the brief has at least one test, and the test name mentions the R-number.
- Test the failure paths too, and prove that a failed action saved nothing.
- Made-up names, CNICs and phone numbers only.
- Never delete, skip or loosen a test to make it pass. Fix the code instead.


## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- One branch per feature, e.g. feat/01-families. Never commit straight to main.
- Small commits, one task each. Message style: `01-families: reject a bad CNIC (R2)`.
- Run `npm test` before every commit. Never commit node_modules, .next, or secrets.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Made-up data only, everywhere: tests, demos, docs, screenshots.
- Never show or log a full CNIC. Show it through `maskCnic`, like 42101-*******-1.
- Ask before installing a package, deleting a file, or changing a name in lib/ration-desk.ts.
- Send no family data anywhere: no external APIs, no analytics.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- The task's "Done when" check passes and its tests are green.
- `npm test` and `npm run build` both pass.
- tasks.md is ticked [x] and the spec status is updated.
- No rule logic sits outside lib/, and no full CNIC is on screen.
- The work is committed on the feature branch.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
