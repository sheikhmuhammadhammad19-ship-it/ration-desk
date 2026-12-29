# Plan: Register families

- Spec: specs/01-families/spec.md

## 1. Approach
Put every rule in `lib/ration-desk.ts` using small private helpers, and keep all exported names, inputs and outputs unchanged. Store an independent families list per desk, trim and validate before changing state, and compare income bands using exact whole-rupee multiplication. Write `tests/01-families.test.ts` first, with one test for each acceptance criterion, then build each rule slice. Build `/families` as a client screen that calls the desk, shows clear errors and status, displays only the masked CNIC after saving, and persists `getData()` in browser storage.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `maskCnic`, `createRationDesk`, family validation, duplicate checking, status calculation, `getFamily` and `getData`; keeps later-feature methods as placeholders |
| tests/01-families.test.ts | new | One test per R1–R10 acceptance criterion, plus saved-data and desk-isolation contract tests |
| app/families/page.tsx | new | Registration form, error message, status and masked confirmation; loads and saves browser data |
| app/page.tsx | changed | Adds a link to the Families screen |
| specs/01-families/spec.md | changed | Sets status from Checked to Done when the feature finishes |
| README.md | changed | Ticks Feature 1: Families when the feature finishes |

## 3. Data
Feature 1 stores the saved families list. Later features can add their own keys to this saved object.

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
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic(cnic) | CNIC like "42101-1234567-1" | "42101-*******-1": first 5 digits, dash, 7 asterisks, dash, last digit | R9 |
| createRationDesk(saved?) | Optional data from `getData()` | An independent desk that continues with saved families | R1–R10; contract persistence |
| registerFamily(input) | Head name, CNIC, phone, area, members and monthly income | `{ ok: true, status }` or `{ ok: false, error }`; saves only on success | R1–R10 |
| getFamily(cnic) | CNIC | Saved family, or nothing if not found | R7, R10 |
| getData() | None | Saved families in a form that can be passed back to `createRationDesk` | R7, R10 |
| addStock, getStock, getLowStockItems, distribute, getMonthlyReport | Unchanged contract inputs | Placeholder behaviour only until later features | Not part of Feature 1 |

Small private helpers handle trimming, each field check and the three status bands. No extra names are exported.

## 5. Screens
The `/families` screen shows inputs for head name, CNIC, phone, area (dropdown with the five allowed areas), family members, monthly income and a Register family button. On refusal, the form stays filled and the clear error message is shown. On success, the form clears and a confirmation shows the head name, masked CNIC and status (eligible, review or not eligible). The entry box may show the full CNIC while typing; after saving, the page shows only the masked form. Saved data loads from browser storage on mount and is saved after each successful registration. The home page links to Families.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: head name is saved | R1-a | tests/01-families.test.ts |
| R1-b: empty head name refused | R1-b | tests/01-families.test.ts |
| R1-c: spaces-only head name refused | R1-c | tests/01-families.test.ts |
| R1-d: surrounding spaces trimmed from head name | R1-d | tests/01-families.test.ts |
| R2-a: valid CNIC accepted | R2-a | tests/01-families.test.ts |
| R2-b: CNIC first group with 4 digits refused | R2-b | tests/01-families.test.ts |
| R2-c: CNIC first group with 6 digits refused | R2-c | tests/01-families.test.ts |
| R2-d: CNIC middle group with 6 digits refused | R2-d | tests/01-families.test.ts |
| R2-e: CNIC middle group with 8 digits refused | R2-e | tests/01-families.test.ts |
| R2-f: CNIC last digit missing refused | R2-f | tests/01-families.test.ts |
| R2-g: CNIC last group with 2 digits refused | R2-g | tests/01-families.test.ts |
| R2-h: CNIC without dashes refused | R2-h | tests/01-families.test.ts |
| R2-i: CNIC with a letter refused | R2-i | tests/01-families.test.ts |
| R3-a: valid phone accepted | R3-a | tests/01-families.test.ts |
| R3-b: phone with 10 digits refused | R3-b | tests/01-families.test.ts |
| R3-c: phone with 12 digits refused | R3-c | tests/01-families.test.ts |
| R3-d: phone not starting with 03 refused | R3-d | tests/01-families.test.ts |
| R3-e: phone with a letter refused | R3-e | tests/01-families.test.ts |
| R3-f: surrounding spaces trimmed from phone | R3-f | tests/01-families.test.ts |
| R4-a: all five allowed areas accepted | R4-a | tests/01-families.test.ts |
| R4-b: unknown area refused | R4-b | tests/01-families.test.ts |
| R4-c: lowercase area refused | R4-c | tests/01-families.test.ts |
| R4-d: surrounding spaces trimmed from area | R4-d | tests/01-families.test.ts |
| R5-a: 1 member accepted | R5-a | tests/01-families.test.ts |
| R5-b: 0 members refused | R5-b | tests/01-families.test.ts |
| R5-c: 20 members accepted | R5-c | tests/01-families.test.ts |
| R5-d: 21 members refused | R5-d | tests/01-families.test.ts |
| R5-e: 4 members accepted | R5-e | tests/01-families.test.ts |
| R5-f: 5 members accepted | R5-f | tests/01-families.test.ts |
| R5-g: fractional members refused | R5-g | tests/01-families.test.ts |
| R6-a: Rs 0 income accepted as eligible | R6-a | tests/01-families.test.ts |
| R6-b: negative income refused | R6-b | tests/01-families.test.ts |
| R6-c: Rs 1 income accepted as eligible | R6-c | tests/01-families.test.ts |
| R6-d: fractional rupees refused | R6-d | tests/01-families.test.ts |
| R6-e: Rs 50,000 income accepted as not eligible | R6-e | tests/01-families.test.ts |
| R7-a: same CNIC twice refused | R7-a | tests/01-families.test.ts |
| R7-b: same CNIC with spaces refused | R7-b | tests/01-families.test.ts |
| R7-c: different CNIC accepted | R7-c | tests/01-families.test.ts |
| R8-a: Rs 8,000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b: Rs 7,999.75 per person is eligible | R8-b | tests/01-families.test.ts |
| R8-c: Rs 8,000.25 per person is review | R8-c | tests/01-families.test.ts |
| R8-d: Rs 12,000 per person is review | R8-d | tests/01-families.test.ts |
| R8-e: Rs 11,999.75 per person is review | R8-e | tests/01-families.test.ts |
| R8-f: Rs 12,000.25 per person is not eligible | R8-f | tests/01-families.test.ts |
| R8-g: 5 members at Rs 12,000 per person is review | R8-g | tests/01-families.test.ts |
| R9-a: saved CNIC shown masked | R9-a | tests/01-families.test.ts |
| R9-b: second CNIC masked with seven asterisks | R9-b | tests/01-families.test.ts |
| R9-c: duplicate error shows no full CNIC | R9-c | tests/01-families.test.ts |
| R10-a: failed phone check saves nothing | R10-a | tests/01-families.test.ts |
| R10-b: failed name check leaves existing family unchanged | R10-b | tests/01-families.test.ts |
| R10-c: multiple errors save nothing | R10-c | tests/01-families.test.ts |
| R10-d: failed attempt does not reserve CNIC | R10-d | tests/01-families.test.ts |
| Contract: saved families reload into a new desk | `createRationDesk(saved)` contract | tests/01-families.test.ts |
| Contract: two desks keep separate families | `createRationDesk` contract | tests/01-families.test.ts |

## 7. Risks
- Blank number inputs could become 0 if converted carelessly. Treat non-finite and non-whole numbers as invalid and check empty form fields by hand.
- Income-per-person boundaries could drift through rounding. Compare against 8,000 × members and 12,000 × members exactly, and cover them with R8 tests.
- A full CNIC could leak through confirmation text, error text or console logging. Use `maskCnic` for every saved display and never log a CNIC.
- Corrupt or missing browser data could break loading. Start with an empty desk when no valid saved data exists and verify saving across refresh.
- This Next.js version may differ from memory. Read the bundled guides in `node_modules/next/dist/docs/` before using page or link APIs in task 13.
- Later-feature method signatures could drift while building Feature 1. Keep every contract name and type unchanged and leave those methods as placeholders.
