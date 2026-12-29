# Spec: Distribution day

- Feature: 03 Distribution
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Volunteers at the welfare desk give monthly ration to eligible families at the desk. The feature checks that the family is registered and eligible, gives the right package for its size once in a calendar month, reduces stock only when the whole package can be given, and puts a slip number on every ration. Every refusal explains why in simple words and changes nothing except consuming the next slip number.

## 2. User stories
- As a volunteer, I want to give ration to an eligible family using its CNIC, so that the right family gets the package for its size.
- As a volunteer, I want a family to receive ration only once in a calendar month, so that nobody collects twice.
- As a volunteer, I want a clear refusal reason in simple words, so that I know if the family is not registered, not eligible, already received or there is not enough stock.
- As a volunteer, I want stock to go down only when ration is actually given, so that stock stays correct and never goes below 0.
- As a volunteer, I want every successful ration to get a slip number that never repeats, so that hand-outs can be traced.

## 3. Rules
- R16: Only a family whose status is eligible gets ration. A family with status review and a family with status not eligible are both refused with a clear message saying the family is not eligible. The refusal does not change the family's status. Nothing else changes: stock stays the same, no ration is saved and no slip is issued; the refused attempt consumes the next slip number (see R21).
- R17: A CNIC that is not registered at the desk is refused with a clear message saying the CNIC is not registered. Any CNIC that does not belong to a registered family is treated as not registered, including an unknown or malformed one. Nothing else changes: stock stays the same, no ration is saved and no slip is issued; the refused attempt consumes the next slip number (see R21). A refusal message never shows a full CNIC; if a CNIC appears at all, it is masked like 42101-*******-1.
- R18: A family can receive ration only once in a calendar month, counted from the 1st day to the last day of that month. If the family has already received ration in the same calendar month, it is refused with a clear message saying it has already received this month's ration. Nothing else changes: stock stays the same, no second ration is saved and no slip is issued; the refused attempt consumes the next slip number (see R21). Only a successful ration counts as received; a refused attempt does not. A new calendar month starts on the 1st, so ration on 31 December and again on 1 January is allowed if the family is eligible and there is enough stock.
- R19: A family gets the package that matches its size:
  - Small (family size 1 to 4 members): flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
  - Large (family size 5 or more members): flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.

  All five items must have at least the package quantity before anything is given. Stock exactly equal to the package quantity is enough. If any one item is short, the ration is refused with a clear message saying there is not enough stock. Nothing changes: no item's stock is reduced, no ration is saved and no slip is issued; the refused attempt consumes the next slip number (see R21). No partial package is given.
- R20: When ration is given, stock goes down by the package amounts for all five items: Small reduces flour by 10 kg, rice by 5 kg, sugar by 2 kg, oil by 2 litres and daal by 2 kg; Large reduces flour by 20 kg, rice by 10 kg, sugar by 4 kg, oil by 4 litres and daal by 4 kg. Saving the ration and reducing the stock happen together. A refused ration changes no stock. Stock never goes below 0.
- R21: Every ration that is given gets one slip number. Slip numbers are whole numbers starting at 1 and going up by 1 each time: 1, 2, 3, and so on. Numbering never resets, not when the calendar month or year changes and not when the desk is closed and opened again. Every attempt consumes the next slip number, whether it succeeds or is refused. A successful ration gets the consumed number on its slip. A refused attempt issues no slip, but the number it consumed is skipped, so the next successful ration gets the following number. Slip numbers are never reused.

## 4. Acceptance criteria
Unless a criterion says otherwise, the desk has one registered eligible family: head name Ali Khan, CNIC 42101-1234567-1, phone 03001234567, area Orangi, 4 members and monthly income Rs 30,000 (Rs 7,500 per person, eligible). Today's date is 2026-12-14. Stock is flour 100 kg, rice 100 kg, sugar 100 kg, oil 100 litres and daal 100 kg. No ration or slip number has been used yet.

- R16-a: Given Ali Khan (42101-1234567-1) is eligible, has not received ration in December 2026 and stock is enough, when ration is given to his CNIC on 2026-12-14, then it is accepted and his ration is saved.
- R16-b: Given Sara Ahmed (42201-7654321-2) is registered with status review, 4 members and monthly income Rs 40,000 (Rs 10,000 per person), when ration is requested for her CNIC on 2026-12-14, then it is refused with a clear message that the family is not eligible ("not eligible"), and nothing changes: stock stays flour 100 kg, rice 100 kg, sugar 100 kg, oil 100 litres and daal 100 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 1.
- R16-c: Given Bilal Noor (42301-1111111-3) is registered with status not eligible, 4 members and monthly income Rs 50,000 (Rs 12,500 per person), when ration is requested for his CNIC on 2026-12-14, then it is refused with a clear message that the family is not eligible ("not eligible"), and nothing changes: stock stays flour 100 kg, rice 100 kg, sugar 100 kg, oil 100 litres and daal 100 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 1.
- R17-a: Given only Ali Khan (42101-1234567-1) is registered, when ration is requested with CNIC 42999-9999999-9 (not registered) on 2026-12-14, then it is refused with a clear message that the CNIC is not registered ("not registered") and the message shows no full CNIC (any CNIC shown is masked as 42999-*******-9), and nothing changes: stock stays flour 100 kg, rice 100 kg, sugar 100 kg, oil 100 litres and daal 100 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 1.
- R17-b: Given CNIC "12345" is malformed and not registered at the desk, when ration is requested with it on 2026-12-14, then it is refused with a clear message that the CNIC is not registered ("not registered"), and nothing changes: stock stays flour 100 kg, rice 100 kg, sugar 100 kg, oil 100 litres and daal 100 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 1.
- R18-a: Given Ali Khan (eligible) received ration on 2026-12-05, when ration is requested for his CNIC again on 2026-12-20, then it is refused with a clear message that he has already received this month's ration ("already received"), and nothing changes: stock stays flour 90 kg, rice 95 kg, sugar 98 kg, oil 98 litres and daal 98 kg, no second ration is saved and no slip is issued; the refused attempt consumes slip number 2.
- R18-b: Given Ali Khan received ration on 2026-12-31, when ration is requested on 2027-01-01, then it is accepted because it is a new calendar month, stock goes from flour 90 kg, rice 95 kg, sugar 98 kg, oil 98 litres and daal 98 kg to flour 80 kg, rice 90 kg, sugar 96 kg, oil 96 litres and daal 96 kg, and the ration gets slip number 2.
- R18-c: Given Ali Khan's request on 2026-12-10 was refused for "not enough stock" (stock was flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg) and stock is now flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when ration is requested again on 2026-12-14, then it is accepted because a refused attempt does not count as received, stock becomes 0 kg or 0 litres for all five items, and the ration gets slip number 2 (slip number 1 was consumed by the refusal).
- R19-a: Given eligible Ali Khan has 4 members and stock is exactly enough for Small: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when ration is given on 2026-12-14, then it is accepted with the Small package (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg) and stock becomes 0 for all five items.
- R19-b: Given eligible Sara Ahmed (42201-7654321-2, phone 03111234567, area Korangi, 5 members, monthly income Rs 40,000, so Rs 8,000 per person) and stock is exactly enough for Large: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg, when ration is given on 2026-12-14, then it is accepted with the Large package (flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg) and stock becomes 0 for all five items.
- R19-c: Given eligible Ali Khan has 4 members and stock is flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg (flour is 1 kg short for Small), when ration is requested on 2026-12-14, then it is refused with a clear message that there is not enough stock ("not enough stock"), and nothing changes: stock stays flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 1.
- R19-d: Given eligible Sara Ahmed has 5 members and stock is flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 3 kg (daal is 1 kg short for Large), when ration is requested on 2026-12-14, then it is refused with a clear message that there is not enough stock ("not enough stock"), and nothing changes: stock stays flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 3 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 1.
- R19-e: Given eligible Ali Khan has 4 members and stock is flour 10 kg, rice 5 kg, sugar 1 kg, oil 2 litres and daal 2 kg (sugar is 1 kg short while the other items are enough), when ration is requested on 2026-12-14, then it is refused with a clear message that there is not enough stock ("not enough stock"), and nothing changes: stock stays flour 10 kg, rice 5 kg, sugar 1 kg, oil 2 litres and daal 2 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 1.
- R19-f: Given Ali Khan already received ration in December 2026 and stock is flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg (so both "already received" and "not enough stock" apply), when ration is requested on 2026-12-20, then it is refused with a clear message giving any one of the reasons that apply ("already received" or "not enough stock"), and nothing changes: stock stays flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, no ration is saved and no slip is issued; the refused attempt consumes slip number 2.
- R20-a: Given eligible Ali Khan has 4 members and stock is flour 50 kg, rice 30 kg, sugar 10 kg, oil 10 litres and daal 10 kg, when ration is given on 2026-12-14, then stock becomes flour 40 kg, rice 25 kg, sugar 8 kg, oil 8 litres and daal 8 kg.
- R20-b: Given eligible Sara Ahmed has 5 members and stock is flour 50 kg, rice 30 kg, sugar 10 kg, oil 10 litres and daal 10 kg, when ration is given on 2026-12-14, then stock becomes flour 30 kg, rice 20 kg, sugar 6 kg, oil 6 litres and daal 6 kg.
- R20-c: Given eligible Ali Khan has 4 members and stock is flour 10 kg, rice 6 kg, sugar 3 kg, oil 2 litres and daal 4 kg, when ration is given on 2026-12-14, then stock becomes flour 0 kg, rice 1 kg, sugar 1 kg, oil 0 litres and daal 2 kg, and none is below 0.
- R21-a: Given no ration attempt has been made, when the first successful ration is given on 2026-12-14, then its slip number is 1.
- R21-b: Given Ali Khan received ration with slip number 1, and Sara Ahmed is eligible and has not received ration in December 2026, when Sara Ahmed receives ration on 2026-12-14, then her slip number is 2.
- R21-c: Given Ali Khan's request on 2026-12-14 was refused for "not enough stock" (stock was flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg), so the refused attempt consumed slip number 1 and issued no slip, and stock is now flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when Ali Khan receives ration on 2026-12-15, then his slip number is 2.
- R21-d: Given the desk's first successful ration was given on 2026-12-31 with slip number 1, and Sara Ahmed is eligible and has not received ration, when Sara Ahmed receives ration on 2027-01-01, then her slip number is 2 (numbering does not reset in a new month or year).
- R21-e: Given two refused attempts happened one after the other (first with unregistered CNIC 42999-9999999-9, then for review family Sara Ahmed), when the next successful ration is given on 2026-12-14, then its slip number is 3 (the two refusals consumed 1 and 2 and issued no slips).
- R21-f: Given successful rations were given slip numbers 1 and 2, and the desk was then closed and opened again with its saved data, when the next successful ration is given, then its slip number is 3.
- R21-g: Given the next slip number is 7, when an unknown CNIC is refused and an eligible family then receives ration, then the refusal consumes slip number 7 with no slip issued, and the successful ration gets slip number 8.

## 5. Edge cases
- Family not registered (unknown or malformed CNIC): refused with "not registered"; stock stays the same, no ration is saved and no slip is issued; the attempt consumes the next slip number.
- Family registered as review or not eligible: refused with "not eligible"; stock stays the same, no ration is saved and no slip is issued; the attempt consumes the next slip number.
- Family already received ration in the same calendar month: refused with "already received"; stock stays the same, no second ration is saved and no slip is issued; the attempt consumes the next slip number.
- A family refused earlier in the month can still get ration later in the same month if a later attempt passes all checks, because a refusal does not count as received.
- More than one check fails at once (for example already received and not enough stock): any one clear applicable reason may be shown; order does not matter; nothing changes apart from the consumed slip number.
- Stock exactly equal to the package requirement is enough and leaves that item at 0; stock one short in any one item is refused and no other item's stock is reduced (no partial package).
- A family of 4 members gets the Small package; a family of 5 members gets the Large package. A family of 1 member gets Small; a family of 20 members gets Large.
- Family received ration on 31 December: can receive again on 1 January if eligible and stock is enough, because it is a new calendar month.
- A refused attempt consumes a number even when it is the very first attempt: the next successful ration gets slip number 2 (or the number after however many refusals happened).
- Slip numbers continue across months and years and after closing and opening the desk; they never reset and are never reused.
- Refusal messages use simple words and never show a full CNIC; if a CNIC is shown, it is masked (for example 42101-*******-1).
- Ration is never given when any item is at 0 or below the package amount, so stock never goes below 0.

## 6. Not included
- Giving ration to review or not-eligible families, or overriding a refusal at the desk
- Giving a partial package, substituting items, or giving more than one package
- Editing, cancelling, returning or taking back a ration after it is given, including adding stock back
- Deleting, editing or resetting slip numbers, or restarting numbering in a new month
- Choosing a hand-out date other than today (no back-dating or future-dating)
- Printing slips or reports
- SMS, WhatsApp or email messages to families
- Monthly reports, counts, CSV downloads or usage summaries (Feature 4)
- Adding or adjusting stock by hand on this screen, or low-stock warnings (Feature 2)
- Managing supervisor review decisions or changing a family's status
- Deleting or editing registered families
- User accounts, login or more than one desk location

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean? | One calendar month: from the 1st day to the last day of the month. |
| Which check comes first if several checks fail? | Order does not matter. Refuse with any one clear reason that applies. Nothing changes apart from the consumed slip number. |
| What does a slip number look like, and does a refused try use a number? | Slip numbers are whole numbers starting at 1 and going up by 1 each attempt (1, 2, 3, ...). They never reset. A refused attempt consumes the next number and issues no slip, so the next successful ration gets the following number. |
| Can a family get ration on 31 December and again on 1 January? | Yes. They are in two different calendar months. |
| Which date is used as the hand-out date? | Today's date. |

## 8. Change log
- v1 (2026-12-29): first version
