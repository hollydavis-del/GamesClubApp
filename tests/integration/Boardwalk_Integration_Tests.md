# Boardwalk Web Application - Integration Tests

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

## Integration tests

Run through application services and supported interfaces with an isolated test database, test staff accounts, a controlled email sink, and a controllable clock. Include browser/API end-to-end scenarios here where they verify a complete feature across components.

| ID | Priority | Behavior | Expected result |
|---|---|---|---|
| I-01 | Must | Visitor views the inventory without signing in | Active games show title, category, player count, condition, and availability. No member account is required. |
| I-02 | Must | Member submits a valid single-game checkout request | Disclaimer is visible before submission; one pending request persists with all required fields and can be read by authorized staff. |
| I-03 | Must | Member submits a valid request for multiple games | One request persists with all selected games and submitted details. All-or-nothing versus partial approval must follow a confirmed product rule. |
| I-04 | Must | Officer or Advisor approves a pending request | Decision persists and the member receives one approval email in the test sink with request/game identification. |
| I-05 | Must | Officer or Advisor denies a pending request with a reason | Denial and reason persist; one denial email is sent to the test sink and communicates the decision. |
| I-06 | Must | Member checks in an approved checkout with no optional notes, then with damage/comment in a separate case | Eligible checkout becomes complete; return time and any supplied damage/comment persist and appear in authorized history. |
| I-07 | Must | Officer and Advisor view checkout history and inventory | Both roles can read authorized staff data; records include member, games, occasion, dates, status, and return/damage details available under the requirements. |
| I-08 | Must | Officer and Advisor add/update inventory, including condition/damage | Changes persist after a fresh read and public inventory reflects them. New games are available initially. |
| I-09 | Must | Staff removes a lost game that has checkout history | Game is no longer available in active inventory; existing checkout history remains readable. Whether active or pending references block removal needs a defined policy. |
| I-10 | Must | Advisor creates, updates, or deletes an Officer account linked to DSU email | Account lifecycle change takes effect; an Officer or Member cannot perform the same action. |
| I-11 | Must | Member/anonymous user directly calls a staff route or API; Officer calls Advisor-only account administration | Server denies each prohibited action and returns no protected history or account data. Hiding controls in the interface alone is insufficient. |
| I-12 | Must | Submit invalid checkout, return, or inventory data; attempt an ineligible return | Clear validation/error result; no invalid or partial record is committed and no false completion is created. |
| I-13 | Must | Database write fails during decision, check-in, inventory change, or account change | Application does not report success; saved data remains consistent and the failure is visible to the caller/operator. |
| I-14 | Must | Inspect application responses and approved test views of stored credentials/history | No unauthorized history is exposed. Credential and checkout-history protection meets the security design approved for the encryption requirement. Do not expect passwords to be reversibly encrypted; the credential design should specify an appropriate one-way password hash or identity provider. |
| I-15 | Should | Officer receives notice of a newly submitted checkout request | One notification reaches the test sink with enough detail to identify/review the request. |
| I-16 | Should | Member submits a purchase request; authorized staff reviews it and records it as approved/placed | Request persists and is staff-visible; the specified purchase decision triggers one member email to the test sink. |
| I-17 | Should | Checkout reaches the three-hour return reminder point; an incomplete checkout reaches officer follow-up time | Correct recipient receives the configured reminder once. Completed or rescheduled checkouts do not receive stale messages. |
| I-18 | Should | Staff changes inventory | Inventory-change history records what changed and who changed it and is visible to authorized staff. Recording a timestamp is recommended for useful audit history. |
| I-19 | Should | Email provider fails during a saved decision or reminder dispatch | Persisted decision remains accurate; failure is observable and retryable without duplicate decisions or unintended duplicate notices. Confirm whether notification delivery is synchronous or queued. |
| I-20 | Should | Authorized staff views prior purchase requests | Stored requests are available in the manner described by the requirement; non-staff cannot read them. |
| I-21 | Should | Checkout-history sorting is used for each required field | Records appear in the selected order and remain complete; tie behavior follows the agreed rule. |
| I-22 | Could | Member sorts inventory by each optional field | Results follow the selected ordering and include the complete result set. |
| I-23 | Could | New game is highlighted in the new-games banner and semester expiry is reached | Marker/banner follows the agreed semester rule and is removed when due. |
| I-24 | Policy-dependent | Two overlapping requests compete for the same game, or availability changes between request and approval | Once conflict, reservation, and request-time availability rules are defined, verify the application prevents contradictory approvals and keeps request/inventory state consistent. Do not treat one assumed policy as a release failure before agreement. |
| I-25 | Policy-dependent | Staff approves a multi-game request where one game cannot be fulfilled | Verify the agreed all-or-nothing or partial-approval behavior and ensure the member receives an accurate decision. |

## Coverage notes

- **Must:** public inventory, member checkout and disclaimer, multiple games, staff decisions and member emails, check-in, staff history access, inventory maintenance in MongoDB, Officer/Advisor roles, Advisor-only account administration, and protected data.
- **Should:** new-request notification, purchase requests and purchase email, member/officer reminders, inventory-change history, and checkout-history sorting.
- **Could:** inventory sorting and newly acquired game banner.
- **Won't:** requiring members to create accounts or sign in.
