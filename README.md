# DSU Games Club Inventory App

An early-stage Express, EJS, and MongoDB application for the DSU Games Club inventory and checkout project (Project Boardwalk).

## Current state

The repository currently provides a public inventory page backed by MongoDB and page templates for a cart, login, password change, manager dashboard, and officer dashboard. Several dashboard pages read MongoDB records. The checkout, authentication, account-management, inventory-editing, and notification actions are not implemented yet; visible buttons and forms do not complete those actions.

Read [Local development setup](documentation/LOCAL_DEVELOPMENT.md) to run the current app and [Project status and handoff](documentation/PROJECT_STATUS.md) for implementation details, gaps, and suggested next steps. The supplied project proposal and requirements are treated as product intent, not proof that a feature exists.

## Stack

- Node.js with ES modules
- Express 5
- EJS templates and static CSS
- Mongoose / MongoDB
- `dotenv` for local environment configuration

## Quick start

1. Install a supported Node.js release and make a MongoDB database available locally or through MongoDB Atlas.
2. Run `npm install`.
3. Create a `.env` file in the repository root with `PORT=3000` and `MONGO_URL=<your MongoDB connection string>`.
4. Run `npm start` and open `http://localhost:3000/`.

See the setup guide for details and current limitations. Do not commit `.env` or credentials.

## Existing scripts

- `npm start` — runs `node index.js`.
- `npm run dev` — runs the app through nodemon for development.

There is currently no test or build script in `package.json`.
