# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16, R17): Write failing tests R16-a to R16-c and R17-a to R17-b for eligible ration, review and not-eligible refusals, and unknown and malformed CNIC refusals | Files: tests/03-distribution.test.ts | Done when: the new tests run with `npm test` and fail because `distribute` is not built
- [x] 2 (R18): Write failing tests R18-a to R18-c for once per calendar month, 31 December to 1 January, and a refusal not counting as received | Files: tests/03-distribution.test.ts | Done when: the new tests run with `npm test` and fail
- [x] 3 (R19): Write failing tests R19-a to R19-f for 4 and 5 member packages, exact stock, one item short, no partial package, and multiple failures | Files: tests/03-distribution.test.ts | Done when: the new tests run with `npm test` and fail
- [x] 4 (R20): Write failing tests R20-a to R20-c for Small and Large stock reduction and stock reaching 0 without going below 0 | Files: tests/03-distribution.test.ts | Done when: the new tests run with `npm test` and fail
- [x] 5 (R21): Write failing tests R21-a to R21-g for slip numbering from 1, refused attempts consuming numbers, no reset across days or reload, and slip 7 to 8 | Files: tests/03-distribution.test.ts | Done when: the new tests run with `npm test` and fail
- [x] 6 (R16, R17, R21): Add saved rations and next-slip state, saved-data loading, `getData` fields, slip consumption on every attempt, and the registered and eligible checks with clear refusal messages | Files: lib/ration-desk.ts | Done when: R16-b, R16-c, R17-a and R17-b pass and all Feature 1 and 2 tests still pass
- [ ] 7 (R16, R19, R20, R21): Build package selection, enough-stock check, stock reduction, saving the successful ration and returning the consumed slip number and package | Files: lib/ration-desk.ts | Done when: R16-a, R19-a to R19-f, R20-a to R20-c and R21-a to R21-g pass, and all Feature 1 and 2 tests still pass (R18-a waits for task 8)
- [ ] 8 (R18): Add the same-calendar-month check between eligible and enough-stock, refusing with "already received" | Files: lib/ration-desk.ts | Done when: R18-a to R18-c pass and all tests pass including older tests
- [ ] 9 (R16–R21): Build the Distribution screen with CNIC form, today's date, Give ration button, slip and package confirmation, refusal message, current stock and masked CNIC only | Files: app/distribution/page.tsx | Done when: by hand in the browser an eligible family gets slip 1 and the package, a review family is refused with "not eligible" and stock stays the same, and no full CNIC shows after an attempt
- [ ] 10 (R18, R20, R21): Load and save desk data in browser storage after every attempt (success and refusal) and add the home link | Files: app/distribution/page.tsx, app/page.tsx | Done when: stock, saved rations and next slip number survive refresh after success and after a refusal, a repeat ration in the same month is refused after refresh, and the home link opens Distribution
- [ ] 11 (R16–R21): Set the spec status to Done and tick Feature 3 in README | Files: specs/03-distribution/spec.md, README.md | Done when: spec status is Done and Feature 3: Distribution day is ticked
- [ ] Last (R16–R21): Run `npm test` and `npm run build`. Done when: both pass. | Files: none
