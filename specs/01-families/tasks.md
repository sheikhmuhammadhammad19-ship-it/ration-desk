# Tasks: Register families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1, R2, R10): Write initial tests for name, CNIC, failed-save basics, saved-data reload and desk isolation | Files: tests/01-families.test.ts | Done when: the new tests run with `npm test` and fail
- [ ] 2 (R1, R2, R10): Build desk state, saved-data loading and name/CNIC validation | Files: lib/ration-desk.ts | Done when: task 1 tests pass and older tests still pass
- [ ] 3 (R3, R4, R10): Write tests for phone, area, failed-save and no-reserved-CNIC cases | Files: tests/01-families.test.ts | Done when: the new tests run with `npm test` and fail
- [ ] 4 (R3, R4, R10): Add phone and area checks | Files: lib/ration-desk.ts | Done when: task 3 tests pass and older tests still pass
- [ ] 5 (R5): Write tests for member count limits | Files: tests/01-families.test.ts | Done when: the new tests run with `npm test` and fail
- [ ] 6 (R5, R10): Add member count validation and keep failures unsaved | Files: lib/ration-desk.ts | Done when: task 5 tests pass and older tests still pass
- [ ] 7 (R6, R8): Write tests for income limits and status boundaries | Files: tests/01-families.test.ts | Done when: the new tests run with `npm test` and fail
- [ ] 8 (R6, R8, R10): Add income validation and exact status calculation | Files: lib/ration-desk.ts | Done when: task 7 tests pass and older tests still pass
- [ ] 9 (R7): Write tests for duplicate CNIC handling | Files: tests/01-families.test.ts | Done when: the new tests run with `npm test` and fail
- [ ] 10 (R7, R10): Add trimmed duplicate checking and leave the existing family unchanged | Files: lib/ration-desk.ts | Done when: task 9 tests pass and older tests still pass
- [ ] 11 (R9): Write tests for masked CNIC output and duplicate error text | Files: tests/01-families.test.ts | Done when: the new tests run with `npm test` and fail
- [ ] 12 (R9): Build `maskCnic` and ensure errors never include a full CNIC | Files: lib/ration-desk.ts | Done when: task 11 tests pass and older tests still pass
- [ ] 13 (R1–R10, R9): Build the Families form, error message, status and masked confirmation | Files: app/families/page.tsx | Done when: valid registration works for all three statuses, invalid input is refused, and only the masked CNIC shows after success by hand in the browser
- [ ] 14 (R7, R9, R10): Save and load desk data in browser storage and add the home link | Files: app/families/page.tsx, app/page.tsx | Done when: saved families survive refresh, duplicate CNIC is still refused after refresh, and no full CNIC appears after save
- [ ] Last (R1–R10): Run tests and build, check the screen by hand, set spec status to Done and tick Feature 1 in README | Files: specs/01-families/spec.md, README.md | Done when: `npm test` and `npm run build` are green, the browser check passes, and both docs are updated
