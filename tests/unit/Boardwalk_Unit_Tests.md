# Boardwalk Web Application - Unit Tests

This file contains one category from the revised Boardwalk test suite. Shared review context, priority definitions, policy questions, and coverage notes are included so the category can be read on its own.

## Review summary and changes

- Corrected requirement priority tags. **Checkout-history sorting, new-request emails, purchase requests and their notification, return reminders, officer follow-up reminders, and inventory-change history are Should.** Inventory sorting and the new-games banner are Could. The first test file incorrectly labels checkout-history sorting and purchase requests Must.
- Kept core checkout, approval/denial, check-in, inventory, staff permissions, account administration, and protected-data behavior at Must.
- Added infrastructure checks for the proposal's concern about dependable hosting and database availability. Reliability practices that are not explicit requirements are marked **Recommendation**, not Must.
- Kept member registration/login out of scope: the requirements explicitly list it as Won't.
- Separated unit logic checks from persistence/provider boundary checks and deployed-application checks.
- Removed test expectations that silently decide unresolved product policies. Cases for overlap, partial multi-game approval, and date/time boundaries are conditional until those rules are agreed.

## Priority key

**Must / Should / Could** refer to the source requirements' priority. **Recommendation** identifies a useful operational check that the supplied requirements do not explicitly require. A lower-priority feature may still have unit and integration coverage when it is implemented.

## Unit tests

Test one validator, policy, or domain operation at a time. Replace external dependencies with controlled fakes. These tests should be fast and deterministic.

| ID | Priority | Behavior | Expected result |
|---|---|---|---|
| U-01 | Must | Validate a checkout with name, one or more game selections, reason/occasion, checkout and return date/time, and DSU email | Valid data passes and values are preserved. Required-field and format rules match the agreed form contract. |
| U-02 | Must | Validate checkout dates and selected games | Invalid dates, return-before-checkout, empty selection, and unknown game identifiers fail validation. Specific time-zone, past-date, maximum-duration, and duplicate-selection rules remain policy decisions. |
| U-03 | Must | Validate the return form with a return time and blank optional fields | Valid return passes; damage report and additional comment remain optional and empty. |
| U-04 | Must | Validate the return form with damage and comment | Both supplied optional values are retained. |
| U-05 | Must | Apply an approval or denial to a pending checkout | Exactly one valid state transition is produced; denial reason is retained as required by the approved policy. Non-pending states cannot be decided again. |
| U-06 | Must | Evaluate Officer, Member, and Advisor permissions | Officers and Advisors can access checkout history and manage inventory; only Advisors can administer Officer accounts; Members have no staff privileges. |
| U-07 | Must | Validate a new inventory item and initialize its availability | Title, category, player count, and condition are handled according to the agreed field rules; a newly added game starts available. |
| U-08 | Must | Build the public inventory representation | Active items include title, category, player count, condition, and availability; removed/lost items are not represented as available. |
| U-09 | Should | Select member reminders for approved, incomplete checkouts | Only records due at the configured three-hour reminder point are selected, according to a fixed clock and agreed time zone. |
| U-10 | Should | Select officer due-date and overdue follow-ups | Only eligible, incomplete checkouts are selected according to the configured schedule. |
| U-11 | Should | Validate a purchase request | Name, proposed game, Amazon link, and member email are preserved when valid; missing or invalid fields fail according to the agreed URL/email rules. |
| U-12 | Should | Format checkout-history sorting by member email, new damage, occasion, or game name | Each supported sort produces deterministic results using agreed null and tie-break rules. |
| U-13 | Could | Sort inventory by type, name, player count, availability, or newest | Each implemented sort is deterministic and retains every matching game. |
| U-14 | Could | Evaluate a new-game banner marker and its expiry | Marker behavior follows the agreed semester boundary and expiry rule. |

## Coverage notes

- **Must:** public inventory, member checkout and disclaimer, multiple games, staff decisions and member emails, check-in, staff history access, inventory maintenance in MongoDB, Officer/Advisor roles, Advisor-only account administration, and protected data.
- **Should:** new-request notification, purchase requests and purchase email, member/officer reminders, inventory-change history, and checkout-history sorting.
- **Could:** inventory sorting and newly acquired game banner.
- **Won't:** requiring members to create accounts or sign in.
