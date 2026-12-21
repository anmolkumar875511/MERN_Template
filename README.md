# MERN Template

Production-minded MERN starter. The API is ready (auth, validation, security, logging, tests); `client/` is empty and waiting for your frontend.

## Stack

Express 5 · MongoDB (Mongoose 9) · JWT access + rotating refresh tokens · Joi validation · pino logging · Vitest + Supertest · ESLint + Prettier + Husky.

## Getting started

```bash
nvm use                       # Node 22
npm install                   # root tooling (eslint, prettier, husky)
npm install --prefix server   # API dependencies
cp server/.env.example server/.env   # then fill in the values
npm run dev
```

API base URL: `http://localhost:5000/api/v1`

| Script                            | What it does                           |
| --------------------------------- | -------------------------------------- |
| `npm run dev`                     | API with auto-restart (`node --watch`) |
| `npm start`                       | API in production mode                 |
| `npm test`                        | Vitest suite                           |
| `npm run lint` / `lint:fix`       | ESLint                                 |
| `npm run format` / `format:check` | Prettier                               |

## Auth endpoints

| Method | Path                          | Notes                                     |
| ------ | ----------------------------- | ----------------------------------------- |
| POST   | `/auth/register`              | Sends a verification link                 |
| POST   | `/auth/verify-email/:token`   |                                           |
| POST   | `/auth/resend-verification`   | Generic response (no account discovery)   |
| POST   | `/auth/login`                 | Returns access token, sets refresh cookie |
| POST   | `/auth/refresh`               | Rotates the refresh cookie                |
| POST   | `/auth/logout`                | Revokes the refresh token                 |
| POST   | `/auth/forgot-password`       | Generic response                          |
| POST   | `/auth/reset-password/:token` | Signs out all sessions                    |
| GET    | `/auth/me`                    | `Authorization: Bearer <accessToken>`     |
| GET    | `/health`, `/health/ready`    | Liveness / readiness                      |

## Adding a module

Create `src/module/<name>/` with `<name>.model.js`, `.dto.js`, `.service.js`, `.controller.js`, `.routes.js`, then register the router in `src/routes.js`. Throw `ApiError.*` anywhere; Express 5 forwards async errors to the central error handler.

## Deploying behind a proxy

Set `TRUST_PROXY=1` (so rate limiting sees real client IPs). If the client and API live on different sites, set `COOKIE_SAME_SITE=none` and serve both over HTTPS.

## Docker

```bash
docker compose up --build
```

## Security notes

- Never commit `.env`. If a secret was ever shared or committed, rotate it.
- Create admin users manually (or with a seed script). Clients can never choose their own `role`.
