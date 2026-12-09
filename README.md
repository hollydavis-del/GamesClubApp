# DSU Games Club App

An early-stage Express, EJS, and MongoDB application for the DSU Games Club inventory and checkout project (Project Boardwalk).

## Current state

The repository now has a public inventory and cart flow, pending checkout submission, a basic bcrypt/JWT staff login flow, and officer dashboard actions for approval, denial, and check-in. These are partial implementations with important validation and authorization gaps. Email helpers exist but are not integrated. See the status guide before treating any staff action as ready for real use.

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
3. Create a `.env` file in the repository root with `PORT=3000`, `MONGO_URL=<your MongoDB connection string>`, `ACCESSTOKEN=<a long random secret>` `EMAIL_HOST=smtp.gmail.com`, `EMAIL_PORT=587`, `EMAIL_SECURE=false`, `EMAIL_USER=dsugamesclub@gmail.com`, `EMAIL_PASSWORD=SoManyGames1881`
4. Run `npm start` and open `http://localhost:3000/`.

See the setup guide for details and current limitations. Do not commit `.env` or credentials.

## Existing scripts

- `npm start` — runs `node index.js`.
- `npm run dev` — runs the app through nodemon for development.

There is currently no test or build script in `package.json`.
