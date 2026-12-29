# Spec: Stock

- Feature: 02 Stock
- Status: Done

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Volunteers at the welfare desk need to record ration stock as it arrives and see at a glance when items are running low. The feature keeps the five stock items in their units, accepts valid stock additions, shows the two ration package sizes for reference, and warns about every item that is running low.

## 2. User stories
- As a volunteer, I want to add stock when it arrives, so that the desk knows how much of each item is available.
- As a volunteer, I want to see the current amount and unit for all five items, so that I know what is in stock.
- As a volunteer, I want a warning that names every item that is running low, so that I can ask for more stock before it runs out.
- As a volunteer, I want to see the contents of the Small and Large ration packages, so that I know what each family size will receive.

## 3. Rules
- R11: The desk keeps stock for exactly five items, each with a fixed unit: flour (kg), rice (kg), sugar (kg), oil (litres), and daal (kg). Stock for every item starts at 0. No other items or units are kept.
- R12: A volunteer adds stock for one item at a time. The quantity must be a whole number above 0. Adding a valid quantity increases that item's stock by that amount and leaves the other items unchanged. A quantity of 0, a negative number, a decimal number, or an amount for an unknown item is refused with a clear message, and nothing changes.
- R13: The two ration packages are shown to the volunteer for reference:
  - Small (family size 1 to 4 members): flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
  - Large (family size 5 or more members): flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.

  Showing the packages does not change stock.
- R14: The system shows a warning when an item is running low, and the warning names every item that is running low. The low-stock level for each item, and whether an item exactly at that level counts as running low, are not given in the brief and must be confirmed by the client (see section 7).
- R15: Stock for any item can never go below 0. An add that is refused leaves all stock unchanged, and no action may reduce any item below 0.

## 4. Acceptance criteria
Unless a criterion says otherwise, all five items start at 0 kg or 0 litres.

- R11-a: Given no stock has been saved, when the volunteer views stock, then flour is 0 kg, rice is 0 kg, sugar is 0 kg, oil is 0 litres and daal is 0 kg, and no other item is shown.
- R11-b: Given no stock has been saved, when the volunteer views the item list, then flour, rice, sugar and daal are shown in kg and oil is shown in litres.
- R12-a: Given flour is 0 kg, when the volunteer adds 10 kg of flour, then it is accepted and flour becomes 10 kg, while rice, sugar, oil and daal stay at 0.
- R12-b: Given flour is 10 kg, when the volunteer adds 5 kg of flour, then it is accepted and flour becomes 15 kg.
- R12-c: Given rice is 4 kg, when the volunteer adds 1 kg of rice (the smallest allowed whole number), then it is accepted and rice becomes 5 kg.
- R12-d: Given sugar is 6 kg, when the volunteer adds 0 kg of sugar, then it is refused with a clear message and sugar stays 6 kg.
- R12-e: Given sugar is 6 kg, when the volunteer adds -3 kg of sugar, then it is refused with a clear message and sugar stays 6 kg.
- R12-f: Given oil is 2 litres, when the volunteer adds 2.5 litres of oil, then it is refused with a clear message that the quantity must be a whole number, and oil stays 2 litres.
- R12-g: Given daal is 3 kg, when the volunteer tries to add stock for "bread" (an item the desk does not keep), then it is refused with a clear message and all stock stays the same.
- R12-h: Given flour is 8 kg and rice is 3 kg, when the volunteer adds 2 kg of flour, then flour becomes 10 kg and rice stays 3 kg.
- R13-a: Given a family has 4 members, when the packages are shown, then Small is shown with flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R13-b: Given a family has 5 members, when the packages are shown, then Large is shown with flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R13-c: Given a family has 1 member, when the packages are shown, then the Small package applies.
- R13-d: Given a family has 20 members, when the packages are shown, then the Large package applies.
- R13-e: Given flour is 15 kg, when the packages are shown, then flour stays 15 kg and no stock changes.
- R14-a: Given the client-confirmed low level for flour is L kg and flour stock is exactly L kg, when the volunteer views stock, then flour is named in the warning if the client confirms that being exactly at the low level counts as running low.
- R14-b: Given flour stock is L - 1 kg (just below the low level), when the volunteer views stock, then flour is named in the running-low warning. (The numeric value of L is pending the client's answer in section 7.)
- R14-c: Given flour stock is L + 1 kg (just above the low level), when the volunteer views stock, then flour is not named in the running-low warning. (The numeric value of L is pending the client's answer in section 7.)
- R14-d: Given flour and oil are both running low while rice is not, when the volunteer views stock, then the warning names flour and oil and does not name rice.
- R15-a: Given flour is 0 kg, when the volunteer tries to add -5 kg of flour, then it is refused and flour stays 0 kg, not below 0.
- R15-b: Given oil is 2 litres, when the volunteer tries to add -1 litre of oil, then it is refused and oil stays 2 litres.
- R15-c: Given all five items are at 0, when stock is checked after any refused add, then every item is still 0 and none is below 0.

## 5. Edge cases
- Quantity 0: refused with a clear message; stock stays the same.
- Negative quantity (for example -5): refused with a clear message; stock stays the same.
- Decimal quantity (for example 2.5): refused with a clear message; stock stays the same, for both kg and litre items.
- Unknown item (for example "bread"): refused with a clear message; all stock stays the same.
- A blank or non-numeric quantity: refused with a clear message; stock stays the same.
- An item exactly at the low level: the client must confirm whether it counts as running low; the limit is handled the same way every time (see section 7).
- All items start at 0, and adding stock to an item at 0 works normally.
- A refused add for one item leaves every other item unchanged.
- When more than one item is running low, the warning names all of them.

## 6. Not included
- Giving out ration or reducing stock by hand in this feature
- Choosing or assigning a ration package to a family in this feature
- Editing or deleting a stock addition after it is saved
- Stock history or a log of stock changes
- Expiry dates, batch numbers or supplier details
- Automatic reordering, purchase orders or purchase lists
- Stock kept at more than one location
- Items other than the five listed, or units other than kg and litres
- Monthly stock usage reports
- SMS, WhatsApp or email alerts
- Printing
- User accounts or login

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What items and units does the desk keep? | Flour, rice, sugar and daal in kg; oil in litres. |
| What are the contents of the Small and Large packages? | Small (1 to 4 members): flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg. Large (5 or more members): flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg. |
| Must a stock quantity be a whole number above 0? | Yes. Zero, negative numbers and decimal numbers are refused, and a refused add changes nothing. |
| Does the low-stock warning name every item that is running low? | Yes. The warning names every item that is running low. |
| What is the low-stock level for each item (in kg or litres)? | 5 kg or 5 litres for every item (flour, rice, sugar, oil and daal). |
| Does stock exactly at the low level count as running low, or only stock below it? | Yes, stock at or below the low level counts as running low. |
| Should the running-low warning appear before any stock is added, when every item is at 0? | Yes, show the warning, naming all five items. |
| Is there a maximum stock quantity? | Open question: not answered by the client yet. |

## 8. Change log
- v1 (2026-12-29): first version
- v2 (2026-12-29): client confirmed low-stock level 5 for every item, at-level counts as low, and warning shows at 0
