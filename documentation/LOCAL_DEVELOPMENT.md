# Local development setup

This guide starts the application in its current state. It does not configure production hosting.

## Prerequisites

- Node.js and npm installed.
- A MongoDB instance and a database user with access to the database in the connection string. MongoDB may run locally or be hosted by a provider.
- A terminal opened in the repository root.

The app uses the `MONGO_URL` environment variable. For a local MongoDB server, a typical URI is `mongodb://127.0.0.1:27017/gamesclub`. For a hosted database, use the provider's URI and ensure the database's network access rules allow your machine to connect.

## Install and configure

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create `.env` in the repository root:

   ```dotenv
   PORT=3000
   MONGO_URL=mongodb://127.0.0.1:27017/gamesclub
   ACCESSTOKEN=replace-with-a-long-random-secret
   ```

   Replace the example URI with your own MongoDB connection string. `ACCESSTOKEN` is used to sign and verify staff JWTs; choose a long random value. `.env` is excluded by `.gitignore`; keep credentials and secrets there and never commit them.

3. Start the app:

   ```sh
   npm start
   ```

   For automatic restarts while editing:

   ```sh
   npm run dev
   ```

4. Visit [http://localhost:3000/](http://localhost:3000/) (or the port set in `.env`).

## What to expect

The home page queries the `games` collection and renders the inventory template. Visitors can add games to a cookie-based cart and submit a request with an email and estimated return date. Staff login and dashboard actions are partly implemented; see [Project status and handoff](PROJECT_STATUS.md) for known defects and access-control gaps. A blank inventory table is expected if the database has no game documents. There is no seed or account-creation script, so game and staff account documents must be added to MongoDB manually for local exploration.

The server currently starts listening without waiting for MongoDB to connect. Check the terminal for `connected to Mongodb` or a connection error. Database-backed pages may fail or return errors if the database is unavailable; there is no readiness check or user-facing error page yet.

## Configuration

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | Yes for predictable local access | Port passed to Express's HTTP listener. |
| `MONGO_URL` | Yes for database access | Mongoose MongoDB connection URI. |
| `ACCESSTOKEN` | Yes for staff login/dashboard JWTs | Secret used to sign and verify JWTs. |

Email helper code expects `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, and `EMAIL_PASSWORD`, but it is not connected to application flows and `nodemailer` is missing from `package.json`. SMTP configuration is not needed to start the current app. There is no `.env.example` yet; do not put real secrets in a checked-in example file.

## Troubleshooting

- **MongoDB connection error:** confirm MongoDB is running, the URI/database credentials are correct, and hosted database network rules allow the connection.
- **No games displayed:** confirm the connection succeeded and the database's `games` collection contains documents with fields such as `gameId`, `gameTitle`, `minPlayers`, `maxPlayers`, and `available`.
- **Page does not load at the expected port:** confirm `PORT` is set in `.env` and is not already occupied.
- **A button or form appears to do nothing / returns an error:** some controls remain placeholders, and implemented handlers have known gaps. Consult [Project status and handoff](PROJECT_STATUS.md).

## Stop and reset

Stop the foreground server with Ctrl+C. The app does not include a database reset command. To clear development data, use MongoDB tooling and verify the target database before deleting anything.
