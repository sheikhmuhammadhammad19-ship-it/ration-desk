# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11, R12, R15): Write failing tests for zero starting stock, valid adds, refusals (0, -3, 2.5, unknown item) and stock staying unchanged | Files: tests/02-stock.test.ts | Done when: the new tests run with `npm test` and fail
- [x] 2 (R11, R12, R15): Build stock state, `getStock`, `addStock`, saving and loading stock while keeping families | Files: lib/ration-desk.ts | Done when: task 1 tests pass and Feature 1 tests still pass
- [x] 3 (R14): Write failing low-stock tests R14-a to R14-d using the client-confirmed low level from spec section 7 | Files: tests/02-stock.test.ts | Done when: the new tests run with `npm test` and fail (blocked until the spec question is answered)
- [x] 4 (R14): Build `getLowStockItems` using the confirmed low level | Files: lib/ration-desk.ts | Done when: task 3 tests pass and older tests still pass (blocked until the spec question is answered)
- [x] 5 (R11, R13): Write manual browser check steps for R11-b units and R13-a–e package contents (no contract function exists; see plan) | Files: specs/02-stock/plan.md | Done when: checks for all six criteria are ready for the stock screen
- [x] 6 (R11, R12, R13, R14, R15): Build the stock screen with stock values and units, add form, error message, running-low warning and Small/Large package reference | Files: app/stock/page.tsx | Done when: R11-b and R13-a–e manual checks pass, automated stock tests pass, and a refused add leaves stock unchanged
- [x] 7 (R11–R15): Load and save stock and families in browser storage and add the home link | Files: app/stock/page.tsx, app/page.tsx | Done when: stock survives refresh, a refused add still changes nothing after refresh, and the home link opens Stock
- [x] 8 (R11–R15): Set the spec status to Done and tick Feature 2 in README | Files: specs/02-stock/spec.md, README.md | Done when: both docs are updated
- [x] Last (R11–R15): Run `npm test` and `npm run build`. Done when: both pass. | Files: none | Done when: both pass
