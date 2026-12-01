# Boardwalk Web Application - Infrastructure Tests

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

## Infrastructure tests

Run against a representative deployed environment, separate from developer-machine checks. Confirm the target hosting and operations design before treating recommendations as release gates.

| ID | Priority | Check | Expected result |
|---|---|---|---|
| INF-01 | Must | Start the deployed application with its configured MongoDB connection | Application becomes ready when the required database is reachable; it reports not-ready or a clear operational failure when the database is unavailable. It must not silently run with disposable or incorrect data storage. |
| INF-02 | Must | Confirm the deployed database target and inventory writes | Inventory records are written to the configured MongoDB deployment and remain available across application restart/redeployment. |
| INF-03 | Must | Verify transport and data protection configuration against the approved security design | Staff authentication and protected checkout history use the required encryption/protection in transit and at rest as applicable; secrets are not embedded in source or returned to clients. The exact at-rest and field-level expectations need clarification. |
| INF-04 | Must | Deploy with missing/invalid required configuration or secrets | Deployment/startup fails safely with an actionable operator error; secrets and connection strings are not printed in public responses or logs. |
| INF-05 | Should | Exercise configured email connectivity with the controlled test sink | The deployed app can deliver approval/denial and enabled reminder messages; provider failures are observable and recoverable under the notification design. |
| INF-06 | Recommendation | Restart or redeploy the application after representative checkout/inventory changes | Persisted data remains intact and the application resumes service without manual data repair. |
| INF-07 | Recommendation | Simulate temporary MongoDB or email-provider outage and recovery | Health/readiness status and alerts reflect the outage; service recovers cleanly and queued work follows the retry policy without duplicates. |
| INF-08 | Recommendation | Validate backup and restore procedure for MongoDB | A backup can be restored into a test environment and representative inventory/checkout data is readable. Define retention and recovery objectives before making this a release gate. |
| INF-09 | Recommendation | Check representative application availability and basic response time from the intended hosting environment | Public inventory and staff entry points respond within a target agreed by the team. The proposal identifies hosting reliability as a concern but does not define an uptime or latency target. |
| INF-10 | Recommendation | Review operator documentation for deployment, database connection, email configuration, backup/restore, and recovery | A future Games Club officer/advisor can follow the documentation to maintain the service, matching the proposal's upkeep-documentation goal. |

## Coverage notes

- **Must:** public inventory, member checkout and disclaimer, multiple games, staff decisions and member emails, check-in, staff history access, inventory maintenance in MongoDB, Officer/Advisor roles, Advisor-only account administration, and protected data.
- **Should:** new-request notification, purchase requests and purchase email, member/officer reminders, inventory-change history, and checkout-history sorting.
- **Could:** inventory sorting and newly acquired game banner.
- **Won't:** requiring members to create accounts or sign in.
