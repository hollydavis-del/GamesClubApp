# Project status and handoff

## Purpose and source of requirements

Project Boardwalk is intended to centralize DSU Games Club inventory and checkout tracking. The source proposal and requirements are preserved in `PROPOSAL_AND_REQUIREMENTS.md`. They describe desired behavior; the status below describes code present in main.

Status labels mean:

- **Implemented (partial):** a code path exists, but it does not yet satisfy the full requirement or has known gaps.
- **Not implemented:** no corresponding working application path was found.
- **Implemented:** use only where the repository clearly supports the stated behavior. This review found no major Must requirement fully implemented end to end.

## Current application behavior

- Public inventory is read from MongoDB and displayed with title, player counts, availability, and estimated return date.
- A visitor can add a game to a cart cookie, view the cart, remove a game, and submit a checkout request with an email and estimated return date. A pending request is intended to be stored in MongoDB and the cart cookie cleared.
- A staff login form posts email and password. The server looks up an account, compares the password against `hashedpassword` with bcrypt, and creates a JWT on success.
- The Manager and Officer dashboards require a valid JWT cookie to render. The Manager dashboard reads Officer accounts and logs. The Officer dashboard lists pending and active requests and attempts to display their game names.
- Officer dashboard forms post approve, deny, and check-in actions. Their handlers attempt to change request status, update game availability, and create log records.
- A password-change form and handler exist. Email sending helpers for a few checkout notifications exist under `utils/`, but are not wired into checkout or decision routes.

These paths have meaningful gaps described below. A route or form being present does not mean it is safe or reliable enough for real club use.

## Requirements status

| Requirement priority | Capability | Current status |
|---|---|---|
| Must | Public inventory with title, category, player count, condition, and availability | **Implemented (partial):** listing exists, and the model has category/condition/availability fields. The view currently displays title, min/max players, availability, and return date, but not category or condition. |
| Must | Member checkout for one or more games | **Implemented (partial):** cart-cookie flow and pending request creation exist for multiple game IDs. Form currently collects email and estimated return date only; name, reason, checkout date/time, return time, and damage disclaimer are absent. The handler has missing validation and async/error-handling gaps. |
| Must | Member check-in form with return time and optional damage/comment | **Not implemented:** current check-in is a staff dashboard button that marks the request completed; members cannot submit the required return details. |
| Must | Officer/Advisor approve or deny pending request; denial reason retained | **Implemented (partial):** Officer dashboard forms and POST handlers exist. The denial note is not persisted; the deny handler references an undefined `checkout` variable. The handlers do not verify that the request is pending. |
| Must | Officer, Member, Advisor roles and server-side access rules | **Implemented (partial):** login checks stored bcrypt hashes and issues a JWT; Manager and Officer dashboard GET routes require a valid token. There is no Advisor or Member role implementation, no role claim/authorization check on dashboard routes, and checkout decision/check-in POST routes are not protected by the JWT middleware. |
| Must | Officers and Advisors view checkout history | **Not implemented:** dashboard shows pending/active records only; there is no dedicated history view for completed/denied requests. |
| Must | Staff add/update inventory, record condition/damage, remove lost games | **Not implemented:** no inventory management routes or forms were found. |
| Must | Advisor manages Officer accounts | **Not implemented:** Manager view lists Officer accounts, but the Remove Account button has no action; no create/update/delete routes exist. |
| Must | Protect logins and checkout history | **Implemented (partial):** bcrypt comparison and signed JWTs are present. There is no role-based authorization for the dashboard token, no JWT/session revocation or logout, cookies lack `secure`/`sameSite` settings, and password-change code has an un-awaited hash/update flow. No production HTTPS or at-rest data protection is configured here. |
| Should | Email checkout decisions, new-request notices, and reminders | **Implemented (partial):** `utils/email.js` and `utils/notifications.js` define SMTP-based helpers for new requests and member approval/denial. `index.js` does not call these helpers; reminders/scheduling are absent. `nodemailer`, which `utils/email.js` imports, is not listed in `package.json`, so install it before integrating or using that module. |
| Should | Purchase requests and purchase notices | **Not implemented.** |
| Should | Inventory change history and sortable checkout history | **Implemented (partial):** a log schema and some attempted checkout/decision/check-in log writes exist. There is no inventory-change logging or checkout-history sorting. Verify writes and field names before relying on logs. |
| Could | Sort inventory or show new-games/favorite-games banners | **Not implemented.** |
| Won't | Require members to register/sign in | Correctly, no member account flow is required; member checkout is anonymous apart from the entered email. |

The project has no production hosting configuration, readiness/health endpoint, documented backup/restore procedure, or operational monitoring.

## Routes currently defined

| Method and path | Current behavior | Access protection in code |
|---|---|---|
| `GET /` | Query and render all games. | Public |
| `POST /addtocart` | Add a game ID to the cart cookie. | Public |
| `GET /cart.ejs` | Resolve cart IDs and render the cart. | Public |
| `POST /removefromcart` | Remove a game ID from cart cookie. | Public |
| `POST /completecheckout` | Attempt to create a pending checkout, log it, clear cart, then redirect. | Public |
| `GET /checkout-success` | Render checkout success message. | Public |
| `GET /login.ejs`, `POST /login` | Render login form; validate credentials and issue JWT/cookies. | Public by design |
| `GET /changepassword.ejs`, `POST /changepassword` | Render and process password change. | No JWT middleware |
| `GET /managerview.ejs` | Read Officer accounts and logs and render manager page. | Valid JWT only; role is not checked |
| `GET /officerview.ejs` | Read pending/active requests and game names and render officer page. | Valid JWT only; role is not checked |
| `POST /approveCheckoutRequest` | Attempt to activate checkout and mark games unavailable. | **Public; no auth middleware** |
| `POST /denyCheckoutRequest` | Attempt to deny checkout. | **Public; no auth middleware** |
| `POST /checkinGame` | Attempt to complete checkout and mark games available. | **Public; no auth middleware** |

`express.urlencoded`, `express.json`, and `cookie-parser` middleware are configured. No inventory administration or member check-in submission routes exist.

## Data model currently declared

| Collection | Declared fields |
|---|---|
| `games` | `gameId`, `gameTitle`, `gameDescription`, `minPlayers`, `maxPlayers`, `numCopies`, `replacementCost`, `category`, `condition`, `available`, `returnDate`, `comment`, `copyNumber` |
| `checkoutrequests` | `checkoutid`, `checkouttype`, `email`, `estimatedreturndate`, `games` (array of game IDs) |
| `accounts` | `accounttype`, `email`, `hashedpassword` |
| `logs` | `typeoflog`, `originator`, `timestamp` (number, milliseconds since epoch) |

These schemas do not declare required fields, unique constraints, or status enums. Comments describing statuses are not validation rules. Checkout documents do not retain member name, reason/occasion, checkout time, return/check-in details, or denial reason. Dates are currently submitted as dates, without time-of-day.

## Known implementation issues to address

- Cart and checkout handlers query game records using `gameId` but do not consistently validate availability or stale/missing cart IDs. The cart view dereferences a missing game record without checking for `null`; filtering unavailable items updates only `req.cookies`, not the response cookie.
- Checkout creation and log creation are not awaited before redirecting. Failures may be missed, and the success page states that a confirmation email was sent even though the route sends none.
- The login route creates JWT claims containing only email. Its dashboard middleware verifies a token but does not look up account type or enforce Manager/Officer-specific access. Mutation endpoints are unprotected.
- Password-change flow does not require a valid session. The template submits `oldPassword`, `newPassword`, and `confirmPassword`, but the handler reads lowercase names, so those values do not match. It also does not await `bcrypt.hash` or the database update.
- Approval handler does not check for a missing checkout before using it. Denial handler uses an undefined `checkout` variable and does not save the denial note. Check-in updates status before checking whether the checkout exists.
- Approve, deny, and check-in handlers change database state without checking update results or preventing invalid/repeated state transitions. Related game updates and logs are not transactional.
- Manager account list has a presentational Remove button only. Dashboard headers, model comments, and account role names use “Manager” where the original requirements use “Advisor”. Confirm whether those roles should be renamed or mapped.
- The email module imports `nodemailer`, which is not in the declared dependencies, and is not imported by `index.js`. Its SMTP configuration therefore needs both a dependency and configuration before the helpers are usable.
- MongoDB connection is attempted but the server listens immediately without readiness handling. Route handlers generally lack structured error handling and user-facing validation.
- There is no test command/test runner in `package.json`. The Markdown files under `tests/` are proposed test plans, not executable automated tests.

## Suggested implementation sequence

1. Fix authorization first: verify JWT account identity and role, protect every staff-only GET and POST, secure cookie options for the deployment environment, and protect password changes with a session.
2. Repair and validate cart/checkout/approval/denial/check-in persistence, awaiting writes and defining status transitions and availability rules. Decide the multi-game conflict policy and whether inventory updates need transactions.
3. Complete the required checkout fields, damage disclaimer, member check-in form, and checkout history with denial reason and damage data.
4. Implement inventory management, Advisor/Manager account lifecycle, and audit events for inventory changes.
5. Decide whether to finish email integration. Add/configure its dependency and SMTP variables, then wire notifications into committed state transitions and define retry behavior. Implement reminders separately if needed.
6. Add executable tests based on the existing test-plan Markdown. Then document the chosen production host, secrets, HTTPS, readiness, and MongoDB backup/restore process.

Resolve product-policy questions noted in the test plans with project stakeholders rather than silently assuming behavior.
