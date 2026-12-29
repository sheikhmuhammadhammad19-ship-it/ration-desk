# Spec: Register families

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Volunteers at the Karachi welfare desk need one accurate record for every family before ration is given. The feature registers a family's details, rejects invalid or duplicate entries, classifies the family from income per person, and keeps the CNIC masked on saved views.

## 2. User stories
- As a volunteer, I want to register a family's head name, CNIC, phone, area, size and monthly income, so that the desk has a complete record.
- As a volunteer, I want wrong or duplicate entries refused with a clear message and nothing saved, so that the register stays accurate.
- As a supervisor, I want each family marked eligible, review or not eligible from income per person, so that only eligible families get ration and borderline cases are checked.
- As a volunteer, I want a saved family's CNIC shown masked, so that the full identity number is not exposed on screen.

## 3. Rules
- R1: Every family needs the name of its head. Leading and trailing spaces are ignored before checking; the remaining name must contain at least one character. Any non-blank name is accepted, with no language, character or length restriction.
- R2: After ignoring leading and trailing spaces, the CNIC must be exactly 5 digits, a dash, 7 digits, a dash and 1 digit, like 42101-1234567-1. Letters, missing or extra digits, and misplaced dashes are refused.
- R3: After ignoring leading and trailing spaces, the phone must be exactly 11 digits and start with 03, like 03001234567. Letters, dashes, wrong lengths and other prefixes are refused.
- R4: After ignoring leading and trailing spaces, the area must exactly match one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. Other names, spellings or capitalisations are refused.
- R5: Family members must be a whole number from 1 to 20 inclusive. Zero, values above 20, negative numbers and fractions are refused.
- R6: Monthly income of the whole family must be a whole number of rupees from Rs 0 upward. Negative numbers and fractions are refused. There is no upper limit.
- R7: A CNIC can belong to only one registered family. A second registration with the same CNIC, after ignoring surrounding spaces, is refused and changes nothing.
- R8: Decide by monthly income divided by number of members, without rounding:
  - Rs 8,000 or less per person: eligible.
  - More than Rs 8,000 and up to Rs 12,000 per person: review (a supervisor must check; no ration yet).
  - More than Rs 12,000 per person: not eligible.
- R9: After saving, the full CNIC is never shown on screen. Any displayed CNIC is masked as 42101-*******-1: first 5 digits, dash, exactly 7 asterisks, dash, last digit. This applies to lists, confirmations, details and messages, including duplicate errors. The registration entry box may show what is typed before saving.
- R10: If any detail is missing, malformed, out of range or already registered, registration is refused. Nothing from the failed attempt is saved, previously saved families stay unchanged, and a clear message explains what is wrong.

## 4. Acceptance criteria
Unless a criterion says otherwise, the other details are valid: head name Ali Khan, CNIC 42101-1234567-1, phone 03001234567, area Orangi, 4 members and monthly income Rs 30,000 (Rs 7,500 per person, eligible). Each criterion starts with no saved families.

- R1-a: Given the head name is "Sara Ahmed" and all other details are valid, when the family is registered, then it is accepted and saved with that name.
- R1-b: Given the head name is empty, when the family is registered, then it is refused with a clear message that the head's name is required, and no family is saved.
- R1-c: Given the head name is "   " (spaces only), when the family is registered, then it is refused with a clear message that the head's name is required, and no family is saved.
- R1-d: Given the head name is "  Ali Khan  ", when the family is registered, then it is accepted and saved as "Ali Khan".
- R2-a: Given the CNIC is "42101-1234567-1" (5 digits, dash, 7 digits, dash, 1 digit), when the family is registered, then it is accepted and saved.
- R2-b: Given the CNIC is "4210-1234567-1" (4 digits before the first dash, one below 5), when the family is registered, then it is refused with a clear message that CNIC must be 5 digits, dash, 7 digits, dash, 1 digit.
- R2-c: Given the CNIC is "421011-1234567-1" (6 digits before the first dash, one above 5), when the family is registered, then it is refused with a clear message about the CNIC format.
- R2-d: Given the CNIC is "42101-123456-1" (6 digits in the middle, one below 7), when the family is registered, then it is refused with a clear message about the CNIC format.
- R2-e: Given the CNIC is "42101-12345678-1" (8 digits in the middle, one above 7), when the family is registered, then it is refused with a clear message about the CNIC format.
- R2-f: Given the CNIC is "42101-1234567" (last digit missing, below 1), when the family is registered, then it is refused with a clear message about the CNIC format.
- R2-g: Given the CNIC is "42101-1234567-12" (2 digits at the end, one above 1), when the family is registered, then it is refused with a clear message about the CNIC format.
- R2-h: Given the CNIC is "4210112345671" (dashes missing), when the family is registered, then it is refused with a clear message about the CNIC format.
- R2-i: Given the CNIC is "42101-12345A7-1" (contains a letter), when the family is registered, then it is refused with a clear message about the CNIC format.
- R3-a: Given the phone is "03001234567" (11 digits, starts with 03), when the family is registered, then it is accepted and saved.
- R3-b: Given the phone is "0300123456" (10 digits, one below 11), when the family is registered, then it is refused with a clear message that the phone must be 11 digits and start with 03.
- R3-c: Given the phone is "030012345678" (12 digits, one above 11), when the family is registered, then it is refused with a clear message about the phone format.
- R3-d: Given the phone is "02001234567" (11 digits, starts with 02), when the family is registered, then it is refused with a clear message that the phone must start with 03.
- R3-e: Given the phone is "0300123456A" (contains a letter), when the family is registered, then it is refused with a clear message about the phone format.
- R3-f: Given the phone is " 03001234567 ", when the family is registered, then it is accepted and saved as "03001234567".
- R4-a: Given the area is Naya Nazimabad, Orangi, Korangi, Lyari or Malir, when the family is registered, then it is accepted and saved with that area, with one case for each of the five areas.
- R4-b: Given the area is "Gulshan-e-Iqbal", when the family is registered, then it is refused with a clear message that the area is not one of the five allowed areas.
- R4-c: Given the area is "orangi" (wrong capitalisation), when the family is registered, then it is refused with a clear message about the allowed areas.
- R4-d: Given the area is "  Orangi  ", when the family is registered, then it is accepted and saved as "Orangi".
- R5-a: Given the family has 1 member (minimum), when the family is registered, then it is accepted and saved.
- R5-b: Given the family has 0 members (one below minimum), when the family is registered, then it is refused with a clear message that members must be a whole number from 1 to 20.
- R5-c: Given the family has 20 members (maximum), when the family is registered, then it is accepted and saved.
- R5-d: Given the family has 21 members (one above maximum), when the family is registered, then it is refused with a clear message that members must be a whole number from 1 to 20.
- R5-e: Given the family has 4 members, when the family is registered, then it is accepted and saved.
- R5-f: Given the family has 5 members, when the family is registered, then it is accepted and saved.
- R5-g: Given the family has 2.5 members, when the family is registered, then it is refused with a clear message that members must be a whole number.
- R6-a: Given monthly income is Rs 0 (minimum) and the family has 4 members, when the family is registered, then it is accepted with status eligible.
- R6-b: Given monthly income is Rs -1 (one below minimum), when the family is registered, then it is refused with a clear message that income cannot be negative.
- R6-c: Given monthly income is Rs 1 (just above minimum) and the family has 4 members, when the family is registered, then it is accepted with status eligible.
- R6-d: Given monthly income is Rs 30,000.50, when the family is registered, then it is refused with a clear message that income must be a whole number of rupees.
- R6-e: Given monthly income is Rs 50,000 and the family has 4 members, when the family is registered, then it is accepted with status not eligible (Rs 12,500 per person).
- R7-a: Given a family with CNIC "42101-1234567-1" is already saved, when a second family with the same CNIC and otherwise valid details is registered, then it is refused with a clear message that the CNIC is already registered, and only the first family remains saved and unchanged.
- R7-b: Given a family with CNIC "42101-1234567-1" is already saved, when a second family with CNIC " 42101-1234567-1 " is registered, then it is refused as a duplicate and only one family remains saved.
- R7-c: Given a family with CNIC "42101-1234567-1" is already saved, when a family with CNIC "42201-7654321-2" is registered, then it is accepted and both families are saved.
- R8-a: Given 4 members and monthly income Rs 32,000 (Rs 8,000 per person, at the lower limit), when the family is registered, then its status is eligible.
- R8-b: Given 4 members and monthly income Rs 31,999 (Rs 7,999.75 per person, just below the lower limit), when the family is registered, then its status is eligible.
- R8-c: Given 4 members and monthly income Rs 32,001 (Rs 8,000.25 per person, just above the lower limit), when the family is registered, then its status is review.
- R8-d: Given 4 members and monthly income Rs 48,000 (Rs 12,000 per person, at the upper limit), when the family is registered, then its status is review.
- R8-e: Given 4 members and monthly income Rs 47,999 (Rs 11,999.75 per person, just below the upper limit), when the family is registered, then its status is review.
- R8-f: Given 4 members and monthly income Rs 48,001 (Rs 12,000.25 per person, just above the upper limit), when the family is registered, then its status is not eligible.
- R8-g: Given 5 members and monthly income Rs 60,000 (Rs 12,000 per person, at the upper limit), when the family is registered, then its status is review.
- R9-a: Given a saved family has CNIC "42101-1234567-1", when the family is shown in the list or a confirmation, then the CNIC is displayed as "42101-*******-1" and the full CNIC is not visible.
- R9-b: Given a saved family has CNIC "42201-7654321-2", when the family is shown, then the CNIC is displayed as "42201-*******-2".
- R9-c: Given a saved family has CNIC "42101-1234567-1", when a duplicate registration is refused, then the message shows no full CNIC; if it shows a CNIC at all, it is "42101-*******-1".
- R10-a: Given no family is saved, when registration with phone "0300123456" is attempted, then it is refused with a clear message about the phone and no family is saved.
- R10-b: Given Ali Khan's family is saved, when a new registration with an empty head name is attempted, then it is refused with a clear message, Ali Khan's family remains unchanged and no second family is saved.
- R10-c: Given registration has both an empty head name and CNIC "4210-1234567-1", when it is attempted, then it is refused with a clear message and nothing is saved.
- R10-d: Given registration with CNIC "42201-7654321-2" and phone "0300123456" is refused, when the same CNIC is later registered with valid details, then it is accepted and saved.

## 5. Edge cases
- Surrounding spaces are ignored for name, CNIC, phone and area, but spaces inside them, dashes in the wrong places and letters are still refused.
- Area names must match exactly after trimming; spelling or capitalisation variants are refused.
- Any non-blank head name is accepted, including one-character names and names in non-English letters. A name of only spaces is refused.
- Rs 0 income is valid and gives Rs 0 per person, so the family is eligible. Negative income and fractional rupees are refused. There is no maximum income; very large incomes are accepted and classed not eligible.
- Income per person is never rounded: 4 members and Rs 32,001 gives Rs 8,000.25 (review), and 4 members and Rs 48,001 gives Rs 12,000.25 (not eligible).
- A failed registration saves nothing and does not reserve the CNIC; a later valid attempt with the same CNIC can succeed.
- If several details are wrong at once, registration is refused, nothing is saved and a clear message is shown.
- Two families may share the same phone number; only the CNIC must be unique.
- The CNIC entry box may show what is typed before saving. Every saved view and message, including duplicate errors, shows only the masked CNIC or no CNIC at all.
- A masked CNIC always uses exactly seven asterisks, for example "42201-*******-2".

## 6. Not included
- Editing or deleting a registered family
- Recording or changing a supervisor's review decision
- Issuing ration, checking stock or making slips
- SMS or WhatsApp messages
- Printing
- Collecting names, ages or other details of individual family members

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can a family have Rs 0 monthly income? | Yes. Rs 0 is valid; negative numbers and fractions are refused. |
| Is there an upper limit on monthly income? | No. Any non-negative whole number of rupees is accepted; there is no maximum. |
| Should leading and trailing spaces be ignored before checking the name, CNIC, phone and area? | Yes. Trim all four before checking. A name that is blank after trimming is still refused. |
| Does "never show the full CNIC" apply to the registration box while the volunteer is typing? | No. The entry box may show what is typed before saving; saved views and messages must show only the masked CNIC. |
| Does a head's name need any rule beyond being present and not blank? | No. Any non-blank name is accepted, with no language, character or length restriction. |

## 8. Change log
- v1 (2026-12-29): first version
