# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all distribution rules in `lib/ration-desk.ts` and leave every contract name, input and output unchanged. Add successful rations and a next-slip counter (starting at 1) to each desk's saved data and load them with `createRationDesk(saved)`. Every call to `distribute(cnic, date)` consumes the next slip number, then checks in a fixed implementation order: registered (R17), eligible (R16), has not already received this month (R18), enough stock for the package (R19); the first failing check returns its clear reason. Only when all checks pass does it reduce all five stock items together (R20), save the ration with the consumed slip number and return `{ ok: true, slip, package }` (R21). The spec says check order does not matter, so this fixed order is only an implementation choice. Write `tests/03-distribution.test.ts` first with one test for each acceptance criterion R16-a to R21-g, then build the code slices. Build `/distribution` as a client screen that calls `distribute` with today's date, shows the slip and package or the refusal message, shows current stock, masks CNICs and saves `getData()` after every attempt (including refusals, because a refusal consumes a slip number).

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Adds saved rations and next-slip state, private package/stock/month/slip helpers and `distribute`; extends saved-data loading and `getData`; keeps `getMonthlyReport` as a placeholder |
| tests/03-distribution.test.ts | new | One test per acceptance criterion R16-a to R21-g, plus saved-data reload checks |
| app/distribution/page.tsx | new | Distribution form with CNIC entry, today's date, Give ration button, result/refusal message and current stock; loads and saves browser data after every attempt |
| app/page.tsx | changed | Adds a link to the Distribution screen |
| specs/03-distribution/spec.md | changed | Sets status to Done when the feature finishes |
| README.md | changed | Ticks Feature 3: Distribution day when the feature finishes |

## 3. Data
Saved data keeps families and stock, and adds the successful rations list and the next slip number. `nextSlip` is a number starting at 1; it is the number the next attempt (success or refusal) will consume. Only successful hand-outs are added to `rations`; a refusal advances `nextSlip` but adds no ration. A ration example:

```
{
  families: [
    {
      name: "Ali Khan",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 30000,
      status: "eligible"
    }
  ],
  stock: { flour: 90, rice: 95, sugar: 98, oil: 98, daal: 98 },
  rations: [
    {
      cnic: "42101-1234567-1",
      date: "2026-12-05",
      slip: "1",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ],
  nextSlip: 2
}
```

Saved data without valid rations loads with no rations. Saved data without a valid `nextSlip` starts after the highest valid saved slip number, or at 1 when there are none, so numbering never repeats.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | CNIC string and hand-out date like "2026-12-14" | `{ ok: true, slip, package }` with the consumed slip number as text and the package amounts, or `{ ok: false, error }` with one clear reason ("not registered", "not eligible", "already received", "not enough stock"); every call consumes one slip number and a refusal changes nothing else | R16, R17, R18, R19, R20, R21 |
| packageFor(members) (private helper) | Family member count | Small package for 1 to 4 members, or Large package for 5 or more members, with amounts for all five items | R19 |
| hasReceivedInMonth(cnic, date) (private helper) | CNIC and hand-out date | True only when a saved ration exists for the same CNIC in the same year and calendar month | R18 |
| hasEnoughStock(package) (private helper) | Package amounts | True only when every one of the five items has at least the package quantity; stock equal to the package amount counts as enough | R19 |
| consumeSlipNumber() (private helper) | None | Next slip number as text, and advances the saved next slip number by 1 for this attempt | R21 |
| reduceStock(package) (private helper) | Package amounts | Subtracts each item's package amount from stock after all checks pass, never below 0 | R20 |
| createRationDesk(saved?) | Optional saved data from `getData()` | Independent desk continuing with saved families, stock, successful rations and next slip number | R18, R21 |
| getData() | None | Saved object with families, stock, successful rations and next slip number | R18, R21 |

`distribute` uses the existing `getFamily(cnic)` lookup for the registered check. No new exported names are added.

### Order of checks in `distribute`
Spec section 7 says check order does not matter and any applicable refusal reason may be shown. The implementation uses this fixed order:

1. Consume the next slip number (R21).
2. Registered: if no family matches the CNIC, refuse with "not registered" (R17).
3. Eligible: if the family status is review or not_eligible, refuse with "not eligible" (R16).
4. Not already received: if a successful ration exists for the same CNIC in the same calendar month as the hand-out date, refuse with "already received" (R18).
5. Enough stock: choose the package by family size, and if any of the five items is below the package amount, refuse with "not enough stock" (R19).
6. All checks pass: save the ration (CNIC, date, consumed slip number, package), reduce all five stock items (R20) and return `{ ok: true, slip, package }` (R21).

Every refusal returns the first failing reason, changes no stock and saves no ration, but keeps the slip number consumed in step 1. Refusal messages never contain a full CNIC.

## 5. Screens
The `/distribution` screen has a CNIC entry box, shows today's date as the hand-out date and has a Give ration button. It calls `distribute` with the typed CNIC and today's date. On success it shows the slip number and all five package items with units (kg or litres), plus the family's masked CNIC and head name. On refusal it shows the clear reason (not registered, not eligible, already received or not enough stock) and leaves stock unchanged. The entry box may show what is typed before an attempt; after an attempt the box clears and any displayed CNIC is masked. A read-only stock section shows current amounts for flour, rice, sugar, oil and daal so the volunteer can see stock go down. The screen loads saved data from browser storage on mount and saves `getData()` after every attempt, including refusals, so consumed slip numbers and stock survive refresh. The home page links to Distribution. Read the bundled Next docs before building the page or link.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: eligible family gets ration | R16-a | tests/03-distribution.test.ts |
| R16-b: review family refused with not eligible and nothing changes | R16-b | tests/03-distribution.test.ts |
| R16-c: not-eligible family refused with not eligible and nothing changes | R16-c | tests/03-distribution.test.ts |
| R17-a: unknown CNIC refused with not registered, no full CNIC, nothing changes | R17-a | tests/03-distribution.test.ts |
| R17-b: malformed CNIC refused with not registered and nothing changes | R17-b | tests/03-distribution.test.ts |
| R18-a: second ration in same calendar month refused with already received | R18-a | tests/03-distribution.test.ts |
| R18-b: ration on 31 Dec and again on 1 Jan accepted with stock reduced and slip 2 | R18-b | tests/03-distribution.test.ts |
| R18-c: refusal does not count as received; later ration in same month accepted | R18-c | tests/03-distribution.test.ts |
| R19-a: 4-member family gets Small package with exact stock, stock becomes 0 | R19-a | tests/03-distribution.test.ts |
| R19-b: 5-member family gets Large package with exact stock, stock becomes 0 | R19-b | tests/03-distribution.test.ts |
| R19-c: Small package 1 kg short refused with not enough stock, nothing changes | R19-c | tests/03-distribution.test.ts |
| R19-d: Large package 1 kg short refused with not enough stock, nothing changes | R19-d | tests/03-distribution.test.ts |
| R19-e: one short item refused and other enough items stay unchanged | R19-e | tests/03-distribution.test.ts |
| R19-f: multiple failures refused with either applicable reason, nothing changes | R19-f | tests/03-distribution.test.ts |
| R20-a: 4-member ration reduces stock by Small amounts | R20-a | tests/03-distribution.test.ts |
| R20-b: 5-member ration reduces stock by Large amounts | R20-b | tests/03-distribution.test.ts |
| R20-c: ration can reduce stock to 0 and never below 0 | R20-c | tests/03-distribution.test.ts |
| R21-a: first successful ration gets slip 1 | R21-a | tests/03-distribution.test.ts |
| R21-b: second successful ration gets slip 2 | R21-b | tests/03-distribution.test.ts |
| R21-c: refusal consumes slip 1 and next success gets slip 2 | R21-c | tests/03-distribution.test.ts |
| R21-d: slip numbering continues from 31 Dec to 1 Jan without reset | R21-d | tests/03-distribution.test.ts |
| R21-e: two refusals consume 1 and 2 and next success gets slip 3 | R21-e | tests/03-distribution.test.ts |
| R21-f: slip numbering continues after saved data is reloaded | R21-f | tests/03-distribution.test.ts |
| R21-g: refusal when next slip is 7 consumes 7 and next success gets slip 8 | R21-g | tests/03-distribution.test.ts |

All tests call only the public functions of `lib/ration-desk.ts`. Saved-ration behaviour is checked through repeat-attempt refusal ("already received"), stock values, slip numbers and a `getData()`/`createRationDesk(saved)` round-trip.

## 7. Risks
- The spec says check order does not matter, and R19-f allows either "already received" or "not enough stock". The plan fixes the order registered, eligible, not already received, enough stock; keep that order consistent with R19-f.
- A refused attempt consumes a slip number, so the screen must save browser data after refusals too. Check refresh after a refusal, not only after a success.
- Adding rations and next slip number must not drop saved families or stock. Reload tests must check families, stock, saved rations and slip numbering.
- Calendar month checks must compare year and month, not 30 days or the day of the month; cover 31 Dec and 1 Jan.
- Package size boundary is 1 to 4 members for Small and 5 or more for Large; all five items must be checked before any stock changes and no partial package is given.
- The spec does not define behaviour for a malformed or missing hand-out date. Tests use valid `YYYY-MM-DD` dates. If handling is needed, add a question to spec section 7 first instead of inventing a rule.
- A full CNIC could leak through result text, refusal messages or console logs. Use `maskCnic` for any displayed CNIC and never log a CNIC.
- `getMonthlyReport` stays a placeholder in this feature. Do not change contract names, inputs or outputs.
- This Next.js version may differ from memory. Read the bundled docs before using page or link APIs.
