# RJE SHOP SYSTEM — Vercel deployment and readiness audit

Status: **Production deployed; authentication configuration and runtime verification in progress.** Prepared 2026-12-19 (Asia/Taipei). Production domain verified in Vercel project settings. Database readiness and live synchronization remain release checks.

## Architecture and deployment model

| Component | Runtime | Deployment |
| --- | --- | --- |
| React 18 / Vite frontend | Static JavaScript, HTML and CSS | Vercel service `frontend`, `sales-system/frontend` |
| Express API | Node.js 22, Mongoose, MongoDB Atlas | Vercel service `backend`, `sales-system/backend/app.js` |
| TikTok synchronization and customer-service automation | Continuous Node.js worker | Vercel Daemon `sync-worker`, one instance in Singapore (`sin1`) |
| Orders, variants, statements, earnings, jobs, accounts, settings, encrypted credentials | MongoDB Atlas | Existing production database after approval, isolated replica-set database for preview |

The API entrypoint runs the same Express routes as local development. It has no HTTP listener or interval workers. The repository-root `vercel.json` routes `/api` and `/api/*` to Express, preserving the original path. All other paths select Vite, whose service rewrites serve existing React deep links. Both services are publicly routed on one domain. Browser requests already use relative `/api` paths. There are no runtime service bindings because neither service calls another service from server-side code. The daemon uses Atlas as its durable queue and calls TikTok directly; it has no public ingress. The frontend uses relative API URLs by default, so the application and API share an origin. The backend reads environment variables at runtime. The function reuses the connection and a bounded pool within each warm instance. Database readiness performs index initialization and reports failure as HTTP 503. It never calls `syncIndexes()` or drops collections.

Local development remains `npm run dev` in both original directories. The local backend process starts the worker along with its listener. For deployment, the daemon is the process that runs recurring timers. The owner confirmed one Singapore instance. Check the Atlas region and Vercel daemon usage/cost before activation. [Vercel Services](https://vercel.com/docs/services) ? [Vercel Daemons](https://vercel.com/docs/daemons) ? [Express deployment](https://vercel.com/docs/frameworks/backend/express) · [Vercel Functions limits](https://vercel.com/docs/functions/limitations) · [Atlas connection security](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

## Configuration

Set the Vercel project **Root Directory** to the repository root (`.`). Select Node.js 22.x, enable Fluid Compute, and choose a function region near Atlas. The root `vercel.json` defines independently built Express and Vite services and a Node 22 daemon using `sales-system/backend/Dockerfile.worker`. The service roots contain their own lockfiles. The Express entrypoint is `app.js` and the function duration is 300 seconds. Security headers and SPA deep links are preserved. The root `.vercelignore` and worker `.dockerignore` exclude local dependencies, real environment files, logs, tests and generated output. Vercel Services and Daemons are beta features.

Use the verified production domain `https://rje-sales-management-system.vercel.app` for frontend and API. Set the following values in Vercel Project Settings → Environment Variables. Scope production and preview values separately. Never put server values in `VITE_*` variables or commit runtime `.env` files.

| Variable | Production configuration |
| --- | --- |
| `NODE_ENV` | `production` (Vercel provides this for runtime) |
| `MONGODB_URI` | Existing Atlas SRV connection string with a dedicated database-scoped user. Preview uses a separate test database/user. |
| `JWT_SECRET` | Strong random secret, at least 32 characters. Rotate formerly committed credentials before release. |
| `JWT_EXPIRES_IN` | `1h` recommended; use an explicit duration with units. |
| `APP_ORIGIN` | `https://rje-sales-management-system.vercel.app` (exact origin without trailing slash; use preview origin in Preview). |
| `CORS_ORIGINS` | `https://rje-sales-management-system.vercel.app` (comma-separated exact HTTPS origins if more aliases are approved). |
| `TIKTOK_APP_KEY` | Partner Center app key, server only. |
| `TIKTOK_SERVICE_ID` | Existing authorized service ID. |
| `TIKTOK_APP_SECRET` | Matching app secret, server only. |
| `TIKTOK_TOKEN_ENCRYPTION_KEY` | Existing 32-byte AES key, hex or base64; preserve it for the existing encrypted token records. |
| `TIKTOK_REDIRECT_URI` | `https://rje-sales-management-system.vercel.app/api/tiktok/callback` |
| `TIKTOK_FRONTEND_REDIRECT_URI` | `https://rje-sales-management-system.vercel.app/settings/tiktok` |
| `TIKTOK_AUTHORIZATION_URL` | `https://services.tiktokshop.com/open/authorize` |
| `TIKTOK_TOKEN_BASE_URL` | `https://auth.tiktok-shops.com` |
| `TIKTOK_API_BASE_URL` | `https://open-api.tiktokglobalshop.com` |
| `TIKTOK_WEBHOOK_URL` | `https://rje-sales-management-system.vercel.app/api/tiktok/webhooks` |
| `TIKTOK_CS_WEBHOOK_BASE_URL` | `https://rje-sales-management-system.vercel.app/api/tiktok/customer-service/webhooks` |
| `TIKTOK_AUTO_REGISTER_WEBHOOKS` | `false` during preview/cutover; register explicitly after approval. |
| `VITE_API_BASE_URL` | Leave empty for same-origin API routing. Local development supports an override. |

`VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL` and `VERCEL_ENV` are supplied by Vercel when system variables are enabled. For local Vite only `VITE_DEV_API_PROXY=http://localhost:5000`, `VITE_PORT=5173`. Backend local values are `PORT=5000`, `HOST=0.0.0.0`, local allowed origins and the valid development OAuth callback. Set `HOST=127.0.0.1` if local access is sufficient. Keep the example files as placeholders.

### Production login and origin verification

The Express CORS callback in `backend/app.js` returns HTTP 403 with the message `Origin is not allowed by the server.` when the incoming `Origin` is absent from `allowedOrigins()` in `backend/config/runtime.js`. The later CSRF guard in `backend/middleware/session.js` requires an exact trusted origin on login and cookie-authenticated mutations, and returns `Request origin is not allowed.` on rejection. Configure the plural variable `CORS_ORIGINS`; `CORS_ORIGIN` is unused. Production `APP_ORIGIN` and `CORS_ORIGINS` were set to the verified domain in Vercel project settings. Existing or in-progress deployments retain their original environment snapshots; create an approved production redeployment after saving environment changes. Ensure `MONGODB_URI` and `JWT_SECRET` are configured securely for Production as well.

Enable Vercel's system environment variables. The generated deployment hostname in `VERCEL_URL` and the stable production alias in `VERCEL_PROJECT_PRODUCTION_URL` can differ. The application trusts the stable alias automatically only when `VERCEL_ENV=production`; Preview trusts its own generated deployment and branch origins. Additional approved domains require explicit configuration. [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables)

Verify after redeployment with the stable HTTPS URL. `/api/health` and `/api/ready` should return 200; `/api/auth/me` should return 401 before login. In browser DevTools, the login request should target `https://rje-sales-management-system.vercel.app/api/auth/login` and carry the same `Origin`. A successful login responds with the host-only `__Host-rje_session` cookie (`Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`) and a user object. `/api/auth/me` should return 200 with that cookie; logging out should clear and revoke it. A foreign origin and a missing origin on login or cookie-authenticated writes must receive 403. Keep `VITE_API_BASE_URL` unset or empty on Vercel so browser requests address `/api` on the page's domain. Local Vite requests continue to use the development proxy and bearer sessions.

Authentication incident verification (2026-12-19): the public HTML and JavaScript were reachable and the deployed bundle used an empty API base, relative authentication paths and `credentials: "include"`. Requests with the production origin returned 403 at the Express CORS layer, including login preflight. Without an `Origin` header, `/api/health` returned 200 and `/api/ready` returned 503. The Production environment listing initially lacked both origin variables and the database/JWT variables. With owner authorization, both exact origins, the existing Atlas URI, a newly generated production JWT secret, the existing TikTok credentials and encryption key, and the callback/webhook configuration were saved and verified in Vercel project settings. The six sensitive values are stored as Production Secrets, and automatic webhook registration is disabled. A new authorized deployment, database readiness, and a live authenticated browser session are still required. Historical credential rotation remains an open audit item. The full isolated backend regression suite passed all 225 tests, including production alias acceptance, Preview exclusion of the production alias, rejection of unrelated/lookalike origins, case/trailing-slash login CSRF checks, secure host-only cookie issuance, session revocation, and localhost bearer login.

For the combined local Vercel server, install both service dependencies and provide isolated development variables in the invoking shell or the ignored root `.env.local` file. Use `NODE_ENV=development`, `APP_ORIGIN=http://localhost:3000`, `CORS_ORIGINS=http://localhost:3000`, a disposable `MONGODB_URI`, a test `JWT_SECRET`, and `TIKTOK_AUTO_REGISTER_WEBHOOKS=false`. Leave `VITE_API_BASE_URL` empty. Run `vercel dev --local` from the repository root, then check `/api/health`, `/api/ready`, and `/dashboard` on port 3000. The normal two-process local development commands continue to support the Vite development proxy on port 5173.

### Worker environment

The daemon receives project runtime environment variables in its deployment environment. Its image installs production dependencies from the backend lockfile, copies only the worker and its source dependencies, and runs as the unprivileged Node user. It runs `node worker.js` without an HTTP listener; production values are injected at runtime. Provide the same Atlas, JWT, origin, and TikTok variables listed above to the worker. Provision daemon and function egress to Atlas. Monitor daemon process restarts, logs, job status and sync freshness. The existing worker uses durable leases/checkpoints to recover interrupted work after lease expiry; graceful draining on SIGTERM is a remaining operational improvement. Standard Preview and Development deployments do not start daemons. For preview tests, run the same worker locally against an isolated database or use an approved Vercel custom environment on an eligible plan.

| Variable | Default / suggested |
| --- | --- |
| `TIKTOK_ORDER_SYNC_ENABLED` | `true` |
| `TIKTOK_ORDER_SYNC_INTERVAL_MINUTES` | `5` |
| `TIKTOK_PRODUCT_SYNC_ENABLED` | `true` |
| `TIKTOK_PRODUCT_SYNC_INTERVAL_MINUTES` | `15` |
| `TIKTOK_SETTLEMENT_SYNC_ENABLED` | `true` |
| `TIKTOK_SETTLEMENT_SYNC_INTERVAL_HOURS` | `1` |
| `TIKTOK_SYNC_OVERLAP_SECONDS` | `300` |
| `TIKTOK_FINANCE_OVERLAP_DAYS` | `2` |
| `TIKTOK_FINANCE_CACHE_SECONDS` | `180` |
| `TIKTOK_PRODUCT_FULL_REFRESH_HOURS` | `24` |
| `TIKTOK_FINANCE_FULL_REFRESH_DAYS` | `7` |
| `TIKTOK_FINANCE_MAX_RETRIES` | `10` |

Manual order, product and finance sync endpoints enqueue durable MongoDB jobs rather than waiting for an import. The existing deduplication index, job and shop leases, heartbeat, retry backoff, checkpointed incremental sync, full-refresh schedules, transaction IDs and idempotent upserts remain in use. Earnings/withdrawals import is part of finance synchronization. The worker also handles conversation polling, signed webhook jobs, automation and delivery follow-ups. Automation remains controlled by existing database settings. Token refresh uses a database-backed lease as well as intra-process coordination, and a concurrent consumer reuses a replaced token. Reauthorization and disconnect invalidate the refresh lease. Long full imports can exceed Vercel Function limits; they run in the daemon. Large historical-cost backfills remain an administrator operation; run the existing standalone backfill script from a supervised operator environment **only** after reviewing its flags and obtaining approval for the historical cost edits. Manual customer-service operations and OAuth exchange remain request/response operations and are subject to the function duration and upstream request timeout. [Function duration](https://vercel.com/docs/functions/configuring-functions/duration)

## Preview deployment plan

1. Review the code changes and the readiness checklist. Create an isolated Atlas replica-set database, dedicated least-privilege credentials, synthetic users and a test shop if available. Do not import production access tokens or customer information into preview. Confirm Atlas IP access controls; prefer private or fixed egress connectivity where available and explicitly review dynamic egress exposure with the owner before opening the access list. [Atlas network security](https://www.mongodb.com/docs/atlas/architecture/current/network-security/)
2. Install Node 22 and Vercel CLI. From the repository root run `vercel link` to link a **preview/staging project** using the settings above. Avoid connecting a Git production branch or enabling automatic production releases before approval. Keep preview deployment protection enabled and use test credentials only.
3. In the Vercel project, configure Preview variables with the isolated database and exact preview origin. Leave TikTok integration credentials absent if a test shop is unavailable. Use a test shop's own credentials and callback when available. Set `TIKTOK_AUTO_REGISTER_WEBHOOKS=false` and do not launch the production worker for a preview.
4. From `sales-system`, run `npm ci --prefix backend`, `npm ci --prefix frontend --include=dev`, `npm test`, `npm run build`, and from `frontend` run `npm run test:ui`. Return to the repository root and run `vercel dev --local` with isolated development variables. Build the worker locally with `docker build -f Dockerfile.worker -t rje-sync-worker .` from `sales-system/backend`; run it only with isolated test environment values. A linked Vercel build and preview require explicit owner approval. Vercel may treat the first deployment of a new project as Production, so verify environment targeting before issuing any deployment command.
5. Check `GET /api/health` returns 200, `GET /api/ready` returns 200 when Atlas is connected, unauthenticated financial endpoints return 401 and staff writes return 403. Confirm JSON API errors, direct reloads of `/dashboard`, `/tiktok/orders`, `/tiktok/products`, `/tiktok/settlements`, `/settings/tiktok`, `/reports`, `/users` and `/backup`. Inspect the HTTPS session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, host-only), login/logout/password change and session revocation. Verify CSP loads the initial theme script, assets, images, and charts without console policy errors. Verify CORS denies foreign origins, protected writes reject foreign cookie origins, sensitive endpoints throttle across instances and financial responses return `Cache-Control: no-store`. Check mobile widths and both themes.
6. With a permitted test shop, confirm OAuth state validation, one-time state use, token storage/refresh, and webhook HMAC verification on the raw request body under the **actual deployed function runtime**. Register a preview callback only with a separate test app/shop because callback registration may replace existing production addresses. Start a local preview worker with its isolated database. Queue Orders, Products, Finance; check job status/progress, retries, and source statement/withdrawal totals. Validate an interrupted worker recovers after leases expire, and manually check a representative order, known capital and net profit. If no test shop exists, record this verification as pending.
7. Review Vercel function duration, bundle size, database connections, worker status, audit logs, security headers, and the preview's route coverage. Record the preview URL, commit SHA, test output, dependency audit and owner sign-off. No production deploy until the owner approves.

## Production cutover (requires explicit approval)

1. Confirm `DEPLOYMENT_CHECKLIST.md` and the outstanding historical security audit items, including previously exposed credentials, access list, disaster recovery, full dependency scan, customer data permissions and backup/restore drill. Rotate MongoDB/JWT/seed credentials as applicable. Preserve or migrate the existing encryption key via a separately approved plan. Take an Atlas backup and verify its restore procedure using isolated data. Record existing collection counts and representative financial totals. Existing schemas and stored data are retained; the new rate-limit collection and refresh lease fields are additive.
2. Set Production variables including the approved stable domain and existing production database, and review the daemon image and configured region. Stop the previous scheduler/worker before starting the new one; allow active jobs to complete or let their leases expire. Preserve checkpoints and job records. Confirm Atlas connectivity and production environment scope.
3. Deploy the approved revision with `vercel deploy --prod` only after approval, or promote the approved preview through the Vercel Dashboard. Attach/verify the stable domain and TLS. Confirm `/api/health` and `/api/ready`, login and protected API access. Confirm the daemon starts with one instance and check its queue consumption.
4. In TikTok Partner Center, set the approved production OAuth callback to `/api/tiktok/callback` on the stable domain. Retain the current tokens if still valid. Reauthorize only if needed and approved. Register order/product webhook `/api/tiktok/webhooks`, plus customer-service `/api/tiktok/customer-service/webhooks/message` and `/conversation` if applicable. Configure deployment protection so provider callbacks can reach these endpoints while signature/state verification stays enforced. Verify actual signed notifications. Do not register a preview URL on the live shop.
5. Confirm live orders, variants, finance, withdrawals, and profit values against TikTok Seller Center; confirm queue statuses and worker logs. Monitor request errors, webhook retry rate, stale checkpoints, lease recovery, Atlas connections and job failures. Confirm responsive layout and login on the real domain. No destructive database commands are required.

## Rollback

- Record the last known-good deployment ID/domain and worker release before cutover. On regression, use Vercel Deployments → Instant Rollback/previous production deployment. Confirm rollback restores the matching daemon image and stops the superseded instances. See [Vercel rollback](https://vercel.com/docs/deployments/instant-rollback).
- If the callback/domain changed, restore the previous registered TikTok callback and webhook address with owner approval. Retain the existing token encryption key and current refreshed tokens; rolling back code does not roll back external credentials or MongoDB.
- Leave orders, statements, costs, earnings, audit records, checkpoints and job records in place. Interrupted jobs can be recovered by the next worker once leases expire. Do not delete queue rows or drop collections as part of rollback. If data corruption is confirmed, stop writes and follow the independently rehearsed Atlas restore procedure with owner approval.
- Recheck health, login, authorization, latest successful sync and settlement totals after rollback. Document incident and recovery.

## Readiness and remaining release gates

- The repository previously tracked secrets in history. Current tracked `.env` files consist of example files only; real runtime files are ignored. Historical credential rotation and containment must be verified by the owner. The existing audit remains an open record.
- Both dependency directories were historically tracked. Their Git index entries have been removed while the installed files were preserved. Deployment ignores generated dependencies and installs audited versions from the lockfiles. Include the index cleanup with the deployment preparation commit. Review the newly built bundle with placeholder-only preview variables.
- Production cookies use HTTPS, same-origin credentials, explicit Origin validation for login and cookie-authenticated mutations, and server-side revocation. Existing explicit bearer clients remain supported. Login, sensitive routes and general API rate limits use atomic MongoDB counters with TTL expiration. Vercel Firewall rate limits and bot protections should additionally be configured for public ingress and reviewed against TikTok provider retry behavior.
- The production Atlas environment, exact production domain, Vercel deployment and daemon runtime have not been provisioned or tested in this task. No production records were modified. Live provider, function raw-body handling, CSP, performance and operational release gates require the actual preview and approved cutover checks above.

## Vercel Services and Daemon validation (2026-12-19)

- Owner confirmed the names `frontend`, `backend` and `sync-worker`, the public paths, absence of service bindings, and one private daemon instance in Singapore (`sin1`).
- Backend suite passed all 224 tests with serial execution on disposable MongoDB 8.3.16 databases. This includes direct Express service entrypoint tests for API routing, ready status, secure session cookies, login/logout, staff permissions, token refresh and raw webhook signatures, plus mocked TikTok synchronization, settlement and earnings integration tests. The first sandboxed run failed to download the fixture binary; the retry succeeded outside the sandbox.
- Frontend unit tests passed (6), mocked browser tests passed (35), and the production Vite build succeeded. The production-mode API base resolved to the same origin, and the built inline script hash matched the preserved CSP.
- No configured MongoDB URI, JWT secret, TikTok app secret, or encryption key values matched the built JS/CSS in a redacted scan.
- Vercel CLI 69.5.1 recognized both services and the daemon. `vercel dev --local` could not start the builders because Windows denied symlink creation (`EPERM`), including after retrying outside the sandbox. The configured routes still require an end-to-end Vercel local or preview check. Development and Preview do not start the daemon automatically.
- The existing local Atlas SRV configuration returned `ECONNREFUSED` during the read-only ping attempt. A separate SRV lookup reproduced the error (`querySrv`), so the connection could not reach authentication. No database changes were made. Connectivity from the target Vercel environment, exact database privileges, and index readiness remain unverified.
- Docker is unavailable on the current workstation. The daemon image build and runtime verification remain pending. Live TikTok OAuth, signed webhook delivery, customer-service behavior, settlement/earnings synchronization and reconciliation also require an isolated authorized shop and database.

## Prior deployment preparation validation results

- Backend: 224 tests passed (serial with cached MongoDB 8.2.11, isolated databases). Includes four deployment integration tests for rewritten function routes, database readiness, authentication cookie attributes, protected financial routes, CSRF, logout, query validation, staff authorization, inter-instance refresh reuse and raw webhook HMAC. An initial parallel run hit a local disposable MongoDB port collision; serial retry passed.
- Frontend: 6 unit tests and 35 browser tests passed from a clean `npm ci` of the updated lockfile in an isolated copy. All existing routes passed the light/dark and 375?1440px responsive checks. Production Vite build passed in the clean copy and the repaired local installation, with theme bootstrap script hash verified against the configured CSP. The built JS/CSS contained none of the checked configured backend secret values (database URI, JWT secret, TikTok app secret, encryption key). Browser tests used mocked APIs. The active local Vite development server was restarted after a locked binary interrupted npm ci; a local dashboard route returned HTTP 200 afterward.
- Updated Express, Mongoose, MongoDB driver, Vite, React plugin and PostCSS to patched versions. Both full npm audits and production-only backend audit reported zero vulnerabilities after changes. The frontend audit reported zero vulnerabilities after compatible lockfile fixes. Node watch replaces the backend development-only nodemon dependency. Mongoose 9 reports deprecation warnings for existing `new: true` options; the options continue working and tests passed.
- Backend JavaScript syntax checks passed. No lint scripts are configured in either original project. The runtime bundle and source file routing have local coverage, but the linked Vercel build and preview deployment have not been executed. Neither real TikTok synchronization nor production Atlas writes were performed.
