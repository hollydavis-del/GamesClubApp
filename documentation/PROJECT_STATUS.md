# Project status and handoff

## Purpose and source of requirements

Project Boardwalk is intended to centralize DSU Games Club inventory and checkout tracking. The attached `PROPOSAL_AND_REQUIREMENTS.md` contains the project proposal and requirements. Those documents state the desired product; they do not establish what this repository currently implements. This status was prepared by comparing the repository's application entry point, Mongoose models, EJS views, package scripts, and the supplied requirements.

The requirements distinguish Must, Should, Could, and Won't. The summary below preserves those priorities and separates them from repository status.

## Implemented in the repository

- Express app setup, EJS rendering, and static serving from `public/`.
- MongoDB connection is attempted using `MONGO_URL`.
- `GET /` reads all `games` documents and renders `views/index.ejs`.
- `GET /cart.ejs`, `/changepassword.ejs`, and `/login.ejs` render their corresponding templates.
- `GET /managerview.ejs` reads account records and log records, then renders the manager template.
- `GET /officerview.ejs` reads pending and active checkout request records, then renders the officer template.
- Mongoose schemas declare account, checkout request, game, and log collections.
- Shared page styling is in `public/css/main.css`.

These are implementation facts, not a claim that the corresponding user workflows are complete. In particular, database read/render paths are not protected by authentication or authorization.

## Not implemented or incomplete against requirements

| Requirement priority | Intended capability from requirements | Current repository state |
|---|---|---|
| Must | Member checkout form with identity, one or more games, reason, dates/times, email, and damage disclaimer | No checkout submission route or form. Cart page says it is empty; inventory “Add to Cart” buttons have no action. |
| Must | Return/check-in form with return time and optional damage/comment | No check-in form or submission route. |
| Must | Officer/Advisor approval or denial, including a recorded denial reason | Dashboard displays placeholder buttons; no decision routes or state transitions. |
| Must | Three roles: Officer, Member, Advisor; restricted history and inventory access | No authentication/session middleware or route authorization. Account model comment says `Manager`/`Officer`, not the required role set. |
| Must | Staff inventory view/update, add, condition/damage changes, and removal of lost games | Public inventory is read-only; no inventory mutation routes. |
| Must | Inventory details: title, category, player count, condition, availability | Game schema only declares title, min/max players, checked-out boolean, expected return date, price, and game ID. Category and condition are absent. |
| Must | Multiple games per checkout and checkout history | Checkout schema has no games, name, reason, checkout date/time, check-in data, or history fields. No history page/route. |
| Must | Advisor manages Officer accounts; accounts linked to DSU email | Account schema has email and hashed-password fields but no account-management behavior, email validation, or role enforcement. |
| Must | Protect credentials and checkout history | `bcrypt` is a dependency and an account field is named `hashedpassword`, but no password hashing/login implementation or history protection is present. HTTPS/transport configuration is outside this app. |
| Should | Email decisions, new-request notices, and reminders | No email provider, sending code, scheduler, or reminder workflow. |
| Should | Purchase requests and approval/placement notices | Not present. |
| Should | Inventory change history and sortable checkout history | A generic log schema and manager log table exist, but no code writes audit events, and no checkout-history view or sorting exists. |
| Could | Sortable inventory and newly acquired games banner | Not present. |
| Won't | Require members to create accounts or sign in | The proposal explicitly excludes member accounts; no member authentication is implemented. |

The source requirements also describe an intuitive interface and reliable hosting. The current project has no deployment configuration, health/readiness handling, backup procedure, or documented production hosting target.

## Existing routes

| Method and path | Current behavior |
|---|---|
| `GET /` | Query all games and render the inventory. |
| `GET /cart.ejs` | Render static empty-cart view. |
| `GET /changepassword.ejs` | Render password-change form; form action has no matching route. |
| `GET /login.ejs` | Render login form; form action has no matching route. |
| `GET /managerview.ejs` | Query all accounts and logs with `accounttype: "Officer"`; render manager view. |
| `GET /officerview.ejs` | Query pending/active checkout requests; render officer view. |

No POST routes or request-body parsing middleware are defined in `index.js`.

## Data model currently declared

All four Mongoose schemas use explicit collection names:

| Collection | Declared fields |
|---|---|
| `games` | `gameid` (Number), `title` (String), `minplayers` (Number), `maxplayers` (Number), `ischeckedout` (Boolean), `expectedreturndate` (Date), `price` (Number) |
| `checkoutrequests` | `checkouttype` (String), `email` (String), `estimatedreturndate` (Date) |
| `accounts` | `accounttype` (String), `email` (String), `hashedpassword` (String) |
| `logs` | `typeoflog` (String), `origin` (String), `timestamp` (Date) |

These schemas do not enforce enumerated statuses, required fields, indexes, or the broader requirements. Comments mention intended values but are not validation rules. MongoDB may contain extra fields beyond the declared schemas; the table only describes fields declared here.

## Important caveats for maintainers

- In the inventory template, the `ischeckedout` Boolean is displayed under “Is it Available?” without inversion or status text. Verify the intended meaning before relying on the displayed value.
- Several forms and buttons are visual placeholders. Avoid treating a rendered control as a working feature.
- The manager route filters logs by `accounttype`, while the declared log schema does not define that field. Clarify the intended audit-query behavior.
- `index.js` starts listening without awaiting MongoDB connection success and has no route-level error handling, validation, or readiness endpoint.
- There is no test command or test runner configured. The Markdown files under `tests/` describe proposed unit, integration, and infrastructure checks; they are test plans, not executable automated tests.
- The proposal requires protected staff data. Do not expose dashboard routes publicly as if login were enforced.

## Suggested implementation sequence

1. Agree the core data contract and product policies: role names, checkout states, multi-game approval behavior, game availability/reservation timing, date/time zone, and whether retaining lost-game history requires soft deletion.
2. Design and validate the domain schemas for inventory, multi-game checkout, check-in/damage, account roles, and audit history. Add migrations or a deliberate data migration note if existing records matter.
3. Implement server-side authentication and authorization before exposing staff data or mutations. Define password reset/change behavior and secret handling.
4. Implement checkout request, staff decision, and check-in flows with validation, persistence, and clear error handling.
5. Implement inventory management and the required history/audit views.
6. Add notification delivery and scheduling for Should requirements after core state transitions are dependable.
7. Add executable tests using the supplied test-plan Markdown as a starting point; then document and verify an actual production deployment, backups, and recovery process.

The existing test plans also call out unresolved policy decisions. Resolve those with the project stakeholders rather than silently baking assumptions into implementation.
