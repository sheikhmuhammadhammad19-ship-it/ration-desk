# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all stock rules in `lib/ration-desk.ts` and leave every contract name, input and output unchanged. Add a per-desk stock record for the five items with 0 defaults, validate the item name and whole quantity above 0 before changing state, and include stock in saved data without losing families. Write `tests/02-stock.test.ts` first with one test per automated acceptance criterion, then implement `addStock`, `getStock`, `getLowStockItems`, `getData` and saved-data loading. Show units, the running-low warning and the fixed Small/Large package reference on a stock screen backed by browser storage. The low-stock level for R14 must come from the client answer added to spec section 7 before those tests can be finalized.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Adds stock state, `addStock`, `getStock`, `getLowStockItems`, saved-stock loading and `getData` stock; keeps `distribute` and `getMonthlyReport` as placeholders |
| tests/02-stock.test.ts | new | One test per automated acceptance criterion for R11, R12, R14, R15, plus saved-stock and desk-isolation contract tests |
| app/stock/page.tsx | new | Stock values with units, add form, error message, running-low warning and Small/Large package reference; loads and saves browser data |
| app/page.tsx | changed | Adds a link to the Stock screen |
| specs/02-stock/spec.md | changed | Sets status to Done when the feature finishes |
| README.md | changed | Ticks Feature 2: Stock when the feature finishes |

## 3. Data
Stock is saved beside the existing families list. A new desk starts with 0 for every item; saved data without valid stock loads with 0 for missing items.

```
{
  families: [ ... existing saved families ... ],
  stock: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item, quantity) | Item name and quantity | `{ ok: true }` when the item is known and the quantity is a whole number above 0, or `{ ok: false, error }` with stock unchanged | R11, R12, R15 |
| getStock() | None | Current amounts for flour, rice, sugar, oil and daal as numbers | R11, R12, R15 |
| getLowStockItems() | None | Names of every item running low, in the fixed item order | R14 (low-stock level pending client answer in spec section 7) |
| createRationDesk(saved?) | Optional saved data from `getData()` | Independent desk continuing saved families and stock; stock defaults to 0 | R11, R12 |
| getData() | None | Saved object with families and stock | R11, R12 |
| No contract function (package data shown on the stock screen) | None | Fixed Small and Large package reference displayed on screen | R13 |

No new exported names are added. Private helpers handle item lookup, quantity checks and low-stock comparison.

## 5. Screens
The `/stock` screen shows the five items with their current amount and unit (kg for flour, rice, sugar and daal; litres for oil). It has an add form with an item selector and a quantity field, and an Add stock button. On refusal the entry stays visible and a clear message explains the problem, with all stock values unchanged. A running-low warning lists every item that is running low by name. A reference section shows the Small package (1 to 4 members) and Large package (5 or more members) contents. The screen loads families and stock from browser storage on mount and saves after a successful add. It offers no package assignment and no stock reduction. The home page links to Stock. Read the bundled Next docs before building the page.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: new desk starts with all five items at 0 | R11-a | tests/02-stock.test.ts |
| R11-b: units shown for kg items and oil in litres | R11-b | Manual browser check on /stock |
| R12-a: adding 10 kg flour is accepted | R12-a | tests/02-stock.test.ts |
| R12-b: adding stock accumulates | R12-b | tests/02-stock.test.ts |
| R12-c: adding 1 kg rice is accepted | R12-c | tests/02-stock.test.ts |
| R12-d: quantity 0 is refused and stock stays the same | R12-d | tests/02-stock.test.ts |
| R12-e: negative quantity is refused and stock stays the same | R12-e | tests/02-stock.test.ts |
| R12-f: decimal quantity 2.5 is refused and stock stays the same | R12-f | tests/02-stock.test.ts |
| R12-g: unknown item is refused and stock stays the same | R12-g | tests/02-stock.test.ts |
| R12-h: adding to one item leaves other items unchanged | R12-h | tests/02-stock.test.ts |
| R13-a: Small package shown for 4 members | R13-a | Manual browser check on /stock |
| R13-b: Large package shown for 5 members | R13-b | Manual browser check on /stock |
| R13-c: Small package applies for 1 member | R13-c | Manual browser check on /stock |
| R13-d: Large package applies for 20 members | R13-d | Manual browser check on /stock |
| R13-e: showing packages does not change stock | R13-e | Manual browser check on /stock |
| R14-a: stock exactly at low level is flagged as low (low level pending spec section 7) | R14-a | tests/02-stock.test.ts |
| R14-b: stock just below low level is flagged as low (low level pending spec section 7) | R14-b | tests/02-stock.test.ts |
| R14-c: stock just above low level is not flagged as low (low level pending spec section 7) | R14-c | tests/02-stock.test.ts |
| R14-d: warning names every low item and leaves other items out | R14-d | tests/02-stock.test.ts |
| R15-a: adding -5 kg at 0 is refused and stock is not below 0 | R15-a | tests/02-stock.test.ts |
| R15-b: adding -1 litre to oil is refused and oil stays 2 litres | R15-b | tests/02-stock.test.ts |
| R15-c: all items stay at 0 after refused adds | R15-c | tests/02-stock.test.ts |
| Contract: saved stock reloads into a new desk | Saved data from `getData()` | tests/02-stock.test.ts |
| Contract: two desks keep separate stock | `createRationDesk` isolation | tests/02-stock.test.ts |

### Manual browser checks on `/stock`

Run `npm run dev` and open http://localhost:3000/stock.

| Criterion | Steps | Pass when |
|---|---|---|
| R11-b | Look at the stock list for all five items. | Flour, rice, sugar and daal each show their amount in `kg`; oil shows its amount in `litres`. No other unit is shown. |
| R13-a | Look at the package reference section and read the Small package. | Small is labelled for 1 to 4 members and shows flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg (covers a family of 4). |
| R13-b | In the same reference section, read the Large package. | Large is labelled for 5 or more members and shows flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg (covers a family of 5). |
| R13-c | Check the member range shown with the Small package. | The Small range includes 1 member and its contents match R13-a. |
| R13-d | Check the member range shown with the Large package. | The Large range includes 20 members (5 or more) and its contents match R13-b. |
| R13-e | Add 15 kg of flour using the add form, note all five stock values, then read both package sections. Check the stock values again. | Both package references are visible and all five stock values are unchanged; flour is still 15 kg. |

## 7. Risks
- The R14 low-stock level and "at the level" rule are still open in spec section 7. Do not implement a guessed level; tasks 3 and 4 wait for the client answer.
- R13 package contents and R11-b units have no contract function. They are checked manually on `/stock`; automated tests would need an approved contract change first.
- Blank, non-numeric, non-finite and decimal quantities from the form must be refused before any state changes. Test each refusal leaves stock unchanged.
- Adding `stock` to saved data must not drop existing families. Reload tests must keep both families and stock.
- Low-stock reporting must name every low item in a consistent order. Test with more than one low item.
- This Next.js version may differ from memory. Read the bundled docs before building the stock page.
