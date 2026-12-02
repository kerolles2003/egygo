# EgyGo: Local Run & Render Deployment Report

_Updated 2026-12-02, branch `render-deploy` (based on `main` @ `80dcc97`) of https://github.com/kerolles2003/egygo_

## 1. Project summary & architecture

**EgyGo** (package name `localguide-backend`) is a tourism platform for Egypt. Tourists browse 27 governorates and ~300 places (archaeological sites, entertainment, hotels, events), then book a trip with a local tour guide. The flow: the tourist builds a trip and picks a guide, they talk over an in-app voice/video call and real-time chat, the guide accepts, and the tourist pays by card. Guides apply with documents and an admin approves them. There is also "Nefertiti", an Arabic AI chat assistant that answers questions from the places database.

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| FE["Frontend: React 19 + Vite<br/>(Render Static Site)"]
  FE -->|REST /api/*| BE["Backend: Express 4 + Socket.IO<br/>(Render Web Service)"]
  FE <-->|WebSocket| BE
  FE -->|RTC media| AG[(Agora RTC)]
  BE --> DB[(MongoDB Atlas)]
  BE --> CL[(Cloudinary: images)]
  BE --> ST[(Stripe: payments)]
  ST -->|webhook /webhook/stripe| BE
  BE --> SM[(SMTP: OTP emails)]
  BE --> GM[(Google Gemini: AI chat)]
  BE --> FB[(Firebase Cloud Messaging: push)]
  BE -->|token| AG
```

There is **no ML model in the repo**. The "AI" is a hosted API (Gemini) plus keyword retrieval over MongoDB, so there are no model files and no model RAM cost.

## 2. Tech stack & versions

| Part | Stack |
|---|---|
| Backend | Node.js (ES modules), Express 4.18, Socket.IO 4.8, Mongoose 8, Joi, JWT, bcrypt, helmet, express-rate-limit 7, Swagger UI |
| Frontend | React 19.2, Vite 7.2, TypeScript 5.9, Tailwind CSS 4, React Router 7, TanStack Query 5, socket.io-client, agora-rtc-sdk-ng |
| Database | MongoDB (no version pinned; tested locally with 9.0) |
| External services | Stripe 14, Cloudinary 1.41, Nodemailer (SMTP), Agora tokens, Gemini (`@google/generative-ai`), Firebase Admin 13 |
| Runtime | No `engines` field. Tested with Node 26 locally; Render is pinned to Node 22 LTS |
| Previous hosting | Vercel serverless (`vercel.json`) |

**Data shipped in repo:** `backend/data/` holds 27 provinces and 307 places as JSON (about 1 MB, no Git LFS). Images are external Wikimedia URLs.

## 3. How to run locally

Prerequisites: Node 20+ and MongoDB on `localhost:27017`, or an Atlas URI.

```bash
git clone -b render-deploy https://github.com/kerolles2003/egygo.git && cd egygo

# Backend
cd backend
npm ci
cp .env.example .env        # set at least MONGO_URI and JWT_SECRET
npm run seed                # load 27 provinces + 307 places (safe to re-run)
npm run dev                 # or: npm start  -> http://localhost:5001
#   health: /health   API docs: /api-docs

# Frontend (second terminal)
cd frontend
npm ci
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:5001/api
npm run dev                 # http://localhost:5173
npm run build               # type-check + production bundle (0 TS errors)
```

Without SMTP, registration still works for testing: when `NODE_ENV=development`, the OTP is returned in the API response and printed to the server log.

### Verified locally (final run, branch `render-deploy`)
- `GET /health` → 200. `/api/provinces` → 27. `/api/places` → 307 total. `/api-docs` → 200.
- A new user went through register → OTP → verify → login → `GET /api/auth/me`.
- Socket.IO connects with a valid JWT and rejects an invalid one.
- With no `FIREBASE_SERVICE_ACCOUNT`, or an invalid one, the app starts and logs a warning. Both raw-JSON and base64 values are parsed.
- `npm run build` (`tsc -b && vite build`) passes with **0 TypeScript errors**. `vite preview` serves `/` and deep links (200).
- **Not tested** (they need real keys): Stripe checkout/webhook, Cloudinary uploads, Agora calls, email sending, Gemini answers, push notifications.
- **Automated tests:** none runnable. The single frontend test has no runner installed, and the backend tests are gitignored.

## 4. Problems found & fixes

| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | **Backend never started a server**; real-time features dead | The "vercel deploy" commit turned `server.js` into a serverless export: no `listen()`, no Socket.IO | Restored the HTTP server + Socket.IO on `0.0.0.0:$PORT`, with graceful shutdown |
| 2 | Frontend sockets could never connect | They used the `…/api` URL, which Socket.IO treats as a namespace | `frontend/src/config.ts` derives the server origin from `VITE_API_BASE_URL` |
| 3 | AI chat and call page used an undocumented `VITE_API_URL` with conflicting meanings | Inconsistent env names | Everything uses `config.ts`; only one frontend env var |
| 4 | Call page crashed with a trip | Called non-existent `tripService.getTrip` | `getTripById` |
| 5 | `npm run build` failed: 34 TypeScript errors | See §4.1 | All fixed; `build` is `tsc -b && vite build` again |
| 6 | AI chat model not found | `gemini-1.5-flash` retired | `GEMINI_MODEL` env, default `gemini-2.5-flash` |
| 7 | **Firebase private key committed to git** | Key file in `backend/src/config/` | File removed from the repo. Credentials come **only** from `FIREBASE_SERVICE_ACCOUNT` (raw JSON or base64). The app warns and disables push if it's missing. `.gitignore` blocks `*firebase-adminsdk*.json`, `*service-account*.json`, `*serviceAccount*.json` and `*-credentials.json` |
| 8 | Push notifications threw on every send without Firebase | No guard | `notificationService` skips push when Firebase is disabled |
| 9 | Empty database on a fresh deploy | Seeders were gitignored | `npm run seed` (idempotent; handles both data-file formats) |
| 10 | Rate limiter saw every user as the proxy IP | No `trust proxy` | `app.set("trust proxy", 1)` |
| 11 | Only one frontend origin allowed in CORS | Single `FRONTEND_URL` | Comma-separated list (REST + Socket.IO) |
| 12 | Startup failed without optional services | Strict env check | Only `MONGO_URI` and `JWT_SECRET` are fatal; the rest are warnings |
| 13 | `backend/.env.example` and `REPORT.md` were gitignored | Over-broad ignore rules | Exceptions added |

### 4.1 The 34 TypeScript errors

| Errors | Where | Fix | Changes behavior? |
|---|---|---|---|
| 11 | `pages/__tests__/RegisterPage.test.tsx` | Test files excluded from the app type-check (`tsconfig.app.json`). No test runner (Jest/Vitest, Testing Library) is installed, so this file could never run | No. File kept as is |
| 4 | Unused `X` icon, `React` import, `getProvinceName`, write-only `isJoined` | Removed | No |
| 1 | `CallPage`: `NodeJS.Timeout` in browser code | `ReturnType<typeof setInterval>` | No |
| 1 | `useGuideQueries`: untyped `id` | Typed as `string` | No |
| 1 | `useCallQueries.useInitiateCall`: `callService.initiateCall` doesn't exist | Uses `tripService.initiateCall` (same endpoint). This hook is not used anywhere; the page uses the identical one in `useTouristQueries` | No |
| 4 | `GuideDetailPage`: `trip.guide` may be an id string or an object | `guideIdOf()` helper; same comparison result in both cases | No |
| 4 | `ProvinceDetailPage`, `ProvinceCategoryPage`: response-shape fallback typed as `never` | Explicit type assertion; same runtime fallbacks | No |
| 1 | `PlaceListPage`: `place.location` possibly undefined | `place.location?.address` | Only avoids a crash |
| 2 | `PlaceDetailPage`: image may be an object | `imageUrl()` helper. Same output for string images (the current data) | No (for current data) |
| **3** | **`Home` province cards, `Home` place cards, `PlaceListPage` cards** | `Home` provinces now use `coverImage`; place cards use `imageUrl()` | **Yes, visible.** Before, the code read `.url`/`.image` fields the API never sends, so these cards showed a placeholder or a broken image. Now they show the real photo |

The last row is the only visible change. To revert it, restore the three `src=` lines (commit `Fix TypeScript errors…`). Lint: `main` had 109 ESLint errors; this branch has 106. None are new, and lint is not part of the build.

### Changed files
- Backend:
  - `src/server.js`
  - `src/app.js`
  - `src/sockets/index.js`
  - `src/config/firebase.js`
  - `src/services/notificationService.js`
  - `src/services/aiChatService.js`
  - `package.json` (`seed` script)
  - `.gitignore`, `.env.example` (new)
  - `src/seed/seedPlaces.js` (new)
  - `src/config/egygo-295e1-firebase-adminsdk-*.json` (**deleted**)
- Frontend:
  - `package.json`, `tsconfig.app.json`, `.env.example`
  - `src/config.ts` (new), `src/utils/imageUtils.ts` (new)
  - `src/api/client.ts`
  - `src/components/chat/AIChatWidget.tsx`
  - `src/hooks/useTripSocket.ts`, `useGuideTripsSocket.ts`
  - `src/services/socketChatService.ts`
  - `src/hooks/queries/useCallQueries.ts`, `useGuideQueries.ts`
  - Pages: `CallPage`, `GuideDetailPage`, `GuideListPage`, `Home`, `LoginPage`, `PlaceDetailPage`, `PlaceListPage`, `ProvinceCategoryPage`, `ProvinceDetailPage`, `admin/AdminAttractionPage`
- Root: `.gitignore`, `render.yaml` (new), `REPORT.md` (new). `vercel.json` is untouched and unused on Render.

## 5. Security

### 5.1 Secret scan (working tree + all 17 commits, all branches)
| File | Type | Verdict |
|---|---|---|
| `backend/src/config/egygo-295e1-firebase-adminsdk-fbsvc-7193a7f9f5.json` (added in `50f920f`) | Google service-account JSON with private key | **REAL SECRET.** Removed from the branch, but it **stays in git history** and must be revoked |
| `backend/fixAdminUser.js` | "password" field | False positive: read from CLI args, then hashed |
| `backend/test-chat-socket.js` | token constants | False positive: placeholder strings, not JWTs |
| `backend/verify-webhook-flow.js` | webhook secret | False positive: read from `process.env` |
| `damietta.places.json` | key-like pattern | False positive: a Wikimedia image URL |
| Others (`authService`, `callService`, `client.ts`, …) | "token"/"password" assignments | False positives: function calls and variable names |

No Stripe, Gemini, Cloudinary, Agora, SMTP, or Mongo-with-password values were found, and no `.env` file was ever committed.

### 5.2 Revoke the leaked Firebase key and create a new one
1. Open https://console.cloud.google.com/ and select project **`egygo-295e1`** (top project picker).
2. Go to **IAM & Admin → Service Accounts**. Click the account named `firebase-adminsdk-fbsvc@egygo-295e1.iam.gserviceaccount.com`.
3. Open the **Keys** tab. Find the key whose ID starts with **`7193a7f9f5`** (the same ID as the leaked filename), click the trash icon, then **Delete**. The old key stops working immediately.
4. Make a new key. Either:
   - Same page: **Add key → Create new key → JSON → Create**. A `.json` file downloads.
   - Or in the Firebase console: **Project settings → Service accounts → Generate new private key**.
5. Keep that file **outside** the repo (e.g. a password manager). Never commit it.
6. You'll paste its contents into Render as `FIREBASE_SERVICE_ACCOUNT` (§6 step C). Raw JSON works. To use base64 instead, run in PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\key.json"))`.
7. Optional: **Logs Explorer** in the same project lets you check for unexpected use of the old key.
8. Optional: purging the file from git history needs a history rewrite and force-push, which is destructive. Revoking the key (step 3) is what actually neutralizes it.

A local copy of the old (soon to be revoked) file was moved to `D:\egygo-passau\secrets-backup\`, outside the repo. Delete it after step 3.

### 5.3 Other security notes
- 🟠 OTP codes are logged in every environment (`authService.register`). Anyone with Render log access can read them. Remove the log once SMTP works.
- 🟡 `JWT_SECRET` is generated by Render. Rotating it logs everyone out.

## 6. Render deployment guide

| Service | Render type | Root dir | Build | Start / publish |
|---|---|---|---|---|
| `egygo-api` | Web Service, Node 22, free | `backend` | `npm ci --omit=dev` | `npm start`, health check `/health` |
| `egygo-web` | Static Site | `frontend` | `npm ci && npm run build` | `dist`, rewrite `/*` → `/index.html` |
| Database | MongoDB Atlas M0 (free; Render has no MongoDB) | — | — | — |

### A. MongoDB Atlas
1. Sign up at https://cloud.mongodb.com → **Create** a cluster → **M0 Free**. Pick a region near Frankfurt (e.g. AWS Frankfurt `eu-central-1`).
2. **Database Access → Add New Database User**: password auth, role *Read and write to any database*. Save the password in your password manager.
3. **Network Access → Add IP Address → Allow access from anywhere** (`0.0.0.0/0`). Render free instances have no fixed IP.
4. **Database → Connect → Drivers**. Copy the URI and add the DB name before `?`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/egygo?retryWrites=true&w=majority`
5. Seed once from your machine (PowerShell), without saving the URI in any file:
   ```powershell
   cd backend
   $env:MONGO_URI = Read-Host "Atlas URI"; npm run seed; Remove-Item Env:MONGO_URI
   ```
   Expect `Provinces: 27` and `Places upserted: 307`.

### B. Render Blueprint
1. https://dashboard.render.com → **New → Blueprint** → connect GitHub and pick `kerolles2003/egygo`.
2. **Branch: `render-deploy`**. Render finds `render.yaml` and lists `egygo-api` and `egygo-web`.
3. Fill in the prompted variables (step C) → **Apply**.

### C. Environment variables
URLs below assume Render keeps the names `egygo-api` / `egygo-web`. If Render adds a suffix (e.g. `egygo-api-x1y2`), use the real URLs shown on each service page.

**`egygo-api`**

| Variable | Required? | Value / where to get it |
|---|---|---|
| `MONGO_URI` | **Required** | Atlas URI from A.4 |
| `JWT_SECRET` | **Required** | Auto-generated by the Blueprint. Leave as is |
| `FRONTEND_URL` | **Required** | `https://egygo-web.onrender.com` (no trailing slash) |
| `NODE_ENV`, `NODE_VERSION`, `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `GEMINI_MODEL` | preset | Set by the Blueprint |
| `STRIPE_SUCCESS_URL` | **Required for payments** (checkout crashes without it) | `https://egygo-web.onrender.com/trips/{tripId}/payment/success`. Type `{tripId}` literally |
| `STRIPE_CANCEL_URL` | optional | `https://egygo-web.onrender.com/trips/{tripId}` (back to the trip page). If empty, the code defaults to `…/trips/{tripId}/payment/cancel`, a route the frontend doesn't have |
| `STRIPE_SECRET_KEY` | payments | Stripe Dashboard (Test mode) → Developers → API keys → Secret key `sk_test_…` |
| `STRIPE_WEBHOOK_SECRET` | payments | From step D (`whsec_…`) |
| `EMAIL_USER` | email OTP | The Gmail address that sends mail |
| `EMAIL_PASS` | email OTP | Google Account → Security → 2-Step Verification on → **App passwords** → create one (16 chars) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | uploads | Cloudinary Console → Dashboard → *API Keys* |
| `AGORA_APP_ID`, `AGORA_APP_CERTIFICATE` | calls | console.agora.io → Projects → your project (security mode *App ID + Token*) → App ID and Primary Certificate |
| `GEMINI_API_KEY` | AI chat | https://aistudio.google.com → **Get API key** |
| `FIREBASE_SERVICE_ACCOUNT` | push | New key JSON from §5.2 (raw JSON or base64) |

**`egygo-web`**

| Variable | Required? | Value |
|---|---|---|
| `VITE_API_BASE_URL` | **Required** | `https://egygo-api.onrender.com/api`. Keep `/api`. Baked in at build time: after changing it, use **Manual Deploy → Clear build cache & deploy** |

### D. Stripe webhook
1. Stripe Dashboard (Test mode) → **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://egygo-api.onrender.com/webhook/stripe` (no `/api`).
3. Events: `checkout.session.completed`. Add `checkout.session.expired` and `payment_intent.payment_failed` if you want them logged.
4. Save. Click **Reveal** on the *Signing secret*, put it in Render `egygo-api` → Environment → `STRIPE_WEBHOOK_SECRET`, and save (the service redeploys).
5. Use **Send test event** to confirm Stripe shows a `200` response.

### E. Live end-to-end checklist
1. `https://egygo-api.onrender.com/health` → `{"success":true,…}` (wait ~60 s on a cold start).
2. `…/api/provinces` → 27 items. `…/api-docs` loads.
3. Open `https://egygo-web.onrender.com`. The home page shows province photos.
4. Reload a deep link such as `/provinces`. It must not 404 (SPA rewrite).
5. Browser DevTools → Console/Network: no CORS errors, and a `socket.io` request with status 101.
6. Register a tourist → the OTP arrives by email → verify → log in.
7. Ask the AI chat widget a question → you get an answer.
8. Register a second account as a guide, apply, and approve it as admin (`ADMIN_EMAILS`).
9. Tourist: create a trip → choose the guide → chat messages appear live for both.
10. Start a call (allow mic/camera) → both sides connect.
11. Guide accepts → tourist pays with test card `4242 4242 4242 4242` (any future date and CVC) → success page → trip shows paid/confirmed. Stripe webhook log shows 200.
12. Upload a profile/gallery image → it appears (Cloudinary).
13. Render logs: no `Warning: features disabled` line for features you configured.

## 7. Risks, limits & recommendations
- 🔴 **Revoke the leaked Firebase key** (§5.2) before or right after deploying.
- 🟠 **Free-tier sleep:** after ~15 minutes idle, the first request takes 30–60 s and live sockets drop. Before a demo, open `/health` a minute early, or upgrade to Starter ($7/mo).
- 🟢 **RAM:** ~130 MB measured, under the 512 MB limit. There is no ML model.
- 🟢 **No disk needed:** files go to Cloudinary and data to Atlas.
- 🟡 Use Stripe **test** keys for the demo.
- 🟡 Agora needs HTTPS for mic/camera; Render provides it.
- 🟡 The bundle is 1.9 MB (536 KB gzipped). Lazy-loading `CallPage`/Agora would help.
- 🟡 106 pre-existing ESLint errors (mostly `any`). No automated tests: add Vitest + Testing Library so the existing test can run.
- ⚪ `playwright` is an unused backend dependency. There's also a hard-coded devtunnels CORS origin and placeholder Swagger server URLs.

## 8. Status

| Component | Runs locally? | Render-ready? | Notes |
|---|---|---|---|
| Backend API | ✅ | ✅ | Health, data, auth verified |
| Socket.IO | ✅ | ✅ | Valid/invalid token verified |
| Frontend | ✅ | ✅ | Type-checked build, 0 TS errors |
| MongoDB | ✅ | ⚠️ you | Atlas + `npm run seed` |
| AI chat | ✅ (DB answers) | ⚠️ you | `GEMINI_API_KEY` |
| Email OTP | ⚠️ log fallback | ⚠️ you | Gmail App Password |
| Payments | ❓ untested | ⚠️ you | Stripe keys + webhook |
| Uploads | ❓ untested | ⚠️ you | Cloudinary keys |
| Calls | ❓ untested | ⚠️ you | Agora ID + certificate |
| Push | ✅ disabled cleanly | ⚠️ you | **Rotate key**, set `FIREBASE_SERVICE_ACCOUNT` |
| Secrets in repo | ✅ removed | ✅ | Old key still in history; revoke it |
