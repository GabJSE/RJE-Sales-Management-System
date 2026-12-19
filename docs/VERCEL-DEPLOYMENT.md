# RJE SHOP SYSTEM — Vercel deployment and readiness audit

Status: **Production deployment on hold pending owner approval and preview verification.** Prepared 2026-12-19 (Asia/Taipei). No deployment, production database migration, TikTok reauthorization, webhook registration or production job execution is part of this preparation.

## Architecture and deployment model

| Component | Runtime | Deployment |
| --- | --- | --- |
| React 18 / Vite frontend | Static JavaScript, HTML and CSS | Vercel, `sales-system/frontend/dist` |
| Express API | Node.js 22, Mongoose, MongoDB Atlas | Vercel Functions, `sales-system/api/index.js` imports `backend/app.js` |
| TikTok synchronization and customer-service automation | Continuous Node.js worker | Separate continuously running host, `npm run worker` from `sales-system/backend` |
| Orders, variants, statements, earnings, jobs, accounts, settings, encrypted credentials | MongoDB Atlas | Existing production database after approval, isolated replica-set database for preview |

The API entrypoint runs the same Express routes as local development. It has no HTTP listener or interval workers. A single Vercel project routes `/api/*` to the function and the existing React paths to the built HTML. The frontend uses relative API URLs by default, so the application and API share an origin. The backend reads environment variables at runtime. The function reuses the connection and a bounded pool within each warm instance. Database readiness performs index initialization and reports failure as HTTP 503. It never calls `syncIndexes()` or drops collections.

Local development remains `npm run dev` in both original directories. The local backend process starts the worker along with its listener. For deployment, the dedicated worker is the **only** process that runs recurring timers. Keep a single worker replica initially and increase only after testing upstream throughput. [Express deployment](https://vercel.com/docs/frameworks/backend/express) · [Vercel Functions limits](https://vercel.com/docs/functions/limitations) · [Atlas connection security](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

## Configuration

Set the Vercel project **Root Directory** to `sales-system`. Use Other framework, Node.js 22.x, Fluid Compute, and a function region near Atlas. `vercel.json` sets the install/build/output commands, API routing, SPA deep links, security headers and 300-second function duration. The install command uses the two existing lockfiles, installing production backend dependencies and frontend build dependencies. `sales-system/.vercelignore` excludes local dependencies, secrets, tests and prebuilt output from upload. The root configuration is not based on a public external API proxy.

Use the same HTTPS domain for frontend and API (for example `https://sales.example.com`). The example domain is a placeholder, replace it with the approved actual Vercel domain. Set the following values in Vercel Project Settings → Environment Variables. Scope production and preview values separately. Never put server values in `VITE_*` variables or commit runtime `.env` files.

| Variable | Production configuration |
| --- | --- |
| `NODE_ENV` | `production` (Vercel provides this for runtime) |
| `MONGODB_URI` | Existing Atlas SRV connection string with a dedicated database-scoped user. Preview uses a separate test database/user. |
| `JWT_SECRET` | Strong random secret, at least 32 characters. Rotate formerly committed credentials before release. |
| `JWT_EXPIRES_IN` | `1h` recommended; use an explicit duration with units. |
| `APP_ORIGIN` | `https://sales.example.com` (exact origin without trailing slash; use preview origin in Preview). |
| `CORS_ORIGINS` | Comma-separated exact HTTPS origins, normally the same origin as `APP_ORIGIN`. Vercel-generated preview origins are recognized individually. |
| `TIKTOK_APP_KEY` | Partner Center app key, server only. |
| `TIKTOK_SERVICE_ID` | Existing authorized service ID. |
| `TIKTOK_APP_SECRET` | Matching app secret, server only. |
| `TIKTOK_TOKEN_ENCRYPTION_KEY` | Existing 32-byte AES key, hex or base64; preserve it for the existing encrypted token records. |
| `TIKTOK_REDIRECT_URI` | `https://sales.example.com/api/tiktok/callback` |
| `TIKTOK_FRONTEND_REDIRECT_URI` | `https://sales.example.com/settings/tiktok` |
| `TIKTOK_AUTHORIZATION_URL` | `https://services.tiktokshop.com/open/authorize` |
| `TIKTOK_TOKEN_BASE_URL` | `https://auth.tiktok-shops.com` |
| `TIKTOK_API_BASE_URL` | `https://open-api.tiktokglobalshop.com` |
| `TIKTOK_WEBHOOK_URL` | `https://sales.example.com/api/tiktok/webhooks` |
| `TIKTOK_CS_WEBHOOK_BASE_URL` | `https://sales.example.com/api/tiktok/customer-service/webhooks` |
| `TIKTOK_AUTO_REGISTER_WEBHOOKS` | `false` during preview/cutover; register explicitly after approval. |
| `VITE_API_BASE_URL` | Leave empty for same-origin API routing. Local development supports an override. |

`VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_ENV` are supplied by Vercel when system variables are enabled. For local Vite only `VITE_DEV_API_PROXY=http://localhost:5000`, `VITE_PORT=5173`. Backend local values are `PORT=5000`, `HOST=0.0.0.0`, local allowed origins and the valid development OAuth callback. Set `HOST=127.0.0.1` if local access is sufficient. Keep the example files as placeholders.

### Worker environment

Use the same deployment revision with the same production `MONGODB_URI`, app origin, JWT secret, TikTok app configuration and token encryption key on the separate continuously running Node.js host. Set `NODE_ENV=production`. Use `npm ci --omit=dev` then `npm run worker` in `sales-system/backend`. Configure process supervision, restart on failure, logs, and a health/heartbeat monitor appropriate to the host. No inbound HTTP port is required. Provision access from the worker and Vercel egress to Atlas. Do not set Vercel API project startup to `npm start` because that is the combined local HTTP/worker command.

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

Manual order, product and finance sync endpoints enqueue durable MongoDB jobs rather than waiting for an import. The existing deduplication index, job and shop leases, heartbeat, retry backoff, checkpointed incremental sync, full-refresh schedules, transaction IDs and idempotent upserts remain in use. Earnings/withdrawals import is part of finance synchronization. The worker also handles conversation polling, signed webhook jobs, automation and delivery follow-ups. Automation remains controlled by existing database settings. Token refresh uses a database-backed lease as well as intra-process coordination, and a concurrent consumer reuses a replaced token. Reauthorization and disconnect invalidate the refresh lease. Long full imports can exceed Vercel Function limits; they run in the dedicated worker. Large historical-cost backfills remain an administrator operation; run the existing standalone backfill script on the worker host **only** after reviewing its flags and obtaining approval for the historical cost edits. Manual customer-service operations and OAuth exchange remain request/response operations and are subject to the function duration and upstream request timeout. [Function duration](https://vercel.com/docs/functions/configuring-functions/duration)

## Preview deployment plan

1. Review the code changes and the readiness checklist. Create an isolated Atlas replica-set database, dedicated least-privilege credentials, synthetic users and a test shop if available. Do not import production access tokens or customer information into preview. Confirm Atlas IP access controls; prefer private or fixed egress connectivity where available and explicitly review dynamic egress exposure with the owner before opening the access list. [Atlas network security](https://www.mongodb.com/docs/atlas/architecture/current/network-security/)
2. Install Node 22 and Vercel CLI. From the repository root run `vercel link` to link a **preview/staging project** using the settings above. Avoid connecting a Git production branch or enabling automatic production releases before approval. Keep preview deployment protection enabled and use test credentials only.
3. In the Vercel project, configure Preview variables with the isolated database and exact preview origin. Leave TikTok integration credentials absent if a test shop is unavailable. Use a test shop's own credentials and callback when available. Set `TIKTOK_AUTO_REGISTER_WEBHOOKS=false` and do not launch the production worker for a preview.
4. From `sales-system`, run `npm ci --prefix backend`, `npm ci --prefix frontend --include=dev`, `npm test`, `npm run build`, and from `frontend` run `npm run test:ui`. Return to the repository root before using the Vercel CLI. For the Vercel build locally, run `vercel pull --environment=preview` then `vercel build`; the downloaded `.vercel` files are ignored. The preview plan uses `vercel deploy` (no `--prod`), or `vercel deploy --prebuilt` after the successful preview build.
5. Check `GET /api/health` returns 200, `GET /api/ready` returns 200 when Atlas is connected, unauthenticated financial endpoints return 401 and staff writes return 403. Confirm JSON API errors, direct reloads of `/dashboard`, `/tiktok/orders`, `/tiktok/products`, `/tiktok/settlements`, `/settings/tiktok`, `/reports`, `/users` and `/backup`. Inspect the HTTPS session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, host-only), login/logout/password change and session revocation. Verify CSP loads the initial theme script, assets, images, and charts without console policy errors. Verify CORS denies foreign origins, protected writes reject foreign cookie origins, sensitive endpoints throttle across instances and financial responses return `Cache-Control: no-store`. Check mobile widths and both themes.
6. With a permitted test shop, confirm OAuth state validation, one-time state use, token storage/refresh, and webhook HMAC verification on the raw request body under the **actual deployed function runtime**. Register a preview callback only with a separate test app/shop because callback registration may replace existing production addresses. Start the separate preview worker with its isolated database. Queue Orders, Products, Finance; check job status/progress, retries, and source statement/withdrawal totals. Validate an interrupted worker recovers after leases expire, and manually check a representative order, known capital and net profit. If no test shop exists, record this verification as pending.
7. Review Vercel function duration, bundle size, database connections, worker status, audit logs, security headers, and the preview's route coverage. Record the preview URL, commit SHA, test output, dependency audit and owner sign-off. No production deploy until the owner approves.

## Production cutover (requires explicit approval)

1. Confirm `DEPLOYMENT_CHECKLIST.md` and the outstanding historical security audit items, including previously exposed credentials, access list, disaster recovery, full dependency scan, customer data permissions and backup/restore drill. Rotate MongoDB/JWT/seed credentials as applicable. Preserve or migrate the existing encryption key via a separately approved plan. Take an Atlas backup and verify its restore procedure using isolated data. Record existing collection counts and representative financial totals. Existing schemas and stored data are retained; the new rate-limit collection and refresh lease fields are additive.
2. Set Production variables including the approved stable domain and existing production database, and prepare the same revision on the worker host. Stop the previous scheduler/worker before starting the new one; allow active jobs to complete or let their leases expire. Preserve checkpoints and job records. Confirm Atlas connectivity and production environment scope.
3. Deploy the approved revision with `vercel deploy --prod` only after approval, or promote the approved preview through the Vercel Dashboard. Attach/verify the stable domain and TLS. Confirm `/api/health` and `/api/ready`, login and protected API access. Start the new supervised worker and check its queue consumption.
4. In TikTok Partner Center, set the approved production OAuth callback to `/api/tiktok/callback` on the stable domain. Retain the current tokens if still valid. Reauthorize only if needed and approved. Register order/product webhook `/api/tiktok/webhooks`, plus customer-service `/api/tiktok/customer-service/webhooks/message` and `/conversation` if applicable. Configure deployment protection so provider callbacks can reach these endpoints while signature/state verification stays enforced. Verify actual signed notifications. Do not register a preview URL on the live shop.
5. Confirm live orders, variants, finance, withdrawals, and profit values against TikTok Seller Center; confirm queue statuses and worker logs. Monitor request errors, webhook retry rate, stale checkpoints, lease recovery, Atlas connections and job failures. Confirm responsive layout and login on the real domain. No destructive database commands are required.

## Rollback

- Record the last known-good deployment ID/domain and worker release before cutover. On regression, use Vercel Deployments → Instant Rollback/previous production deployment. Restore the matching worker revision, stopping the current worker first. See [Vercel rollback](https://vercel.com/docs/deployments/instant-rollback).
- If the callback/domain changed, restore the previous registered TikTok callback and webhook address with owner approval. Retain the existing token encryption key and current refreshed tokens; rolling back code does not roll back external credentials or MongoDB.
- Leave orders, statements, costs, earnings, audit records, checkpoints and job records in place. Interrupted jobs can be recovered by the next worker once leases expire. Do not delete queue rows or drop collections as part of rollback. If data corruption is confirmed, stop writes and follow the independently rehearsed Atlas restore procedure with owner approval.
- Recheck health, login, authorization, latest successful sync and settlement totals after rollback. Document incident and recovery.

## Readiness and remaining release gates

- The repository previously tracked secrets in history. Current tracked `.env` files consist of example files only; real runtime files are ignored. Historical credential rotation and containment must be verified by the owner. The existing audit remains an open record.
- Both dependency directories were historically tracked. Their Git index entries have been removed while the installed files were preserved. Deployment ignores generated dependencies and installs audited versions from the lockfiles. Include the index cleanup with the deployment preparation commit. Review the newly built bundle with placeholder-only preview variables.
- Production cookies use HTTPS, same-origin credentials, explicit Origin validation for login and cookie-authenticated mutations, and server-side revocation. Existing explicit bearer clients remain supported. Login, sensitive routes and general API rate limits use atomic MongoDB counters with TTL expiration. Vercel Firewall rate limits and bot protections should additionally be configured for public ingress and reviewed against TikTok provider retry behavior.
- The production Atlas environment, exact production domain, Vercel deployment and worker host have not been provisioned or tested in this task. No production records were modified. Live provider, function raw-body handling, CSP, performance and operational release gates require the actual preview and approved cutover checks above.

## Local validation results

- Backend: 224 tests passed (serial with cached MongoDB 8.2.11, isolated databases). Includes four deployment integration tests for rewritten function routes, database readiness, authentication cookie attributes, protected financial routes, CSRF, logout, query validation, staff authorization, inter-instance refresh reuse and raw webhook HMAC. An initial parallel run hit a local disposable MongoDB port collision; serial retry passed.
- Frontend: 6 unit tests and 35 browser tests passed from a clean `npm ci` of the updated lockfile in an isolated copy. All existing routes passed the light/dark and 375?1440px responsive checks. Production Vite build passed in the clean copy and the repaired local installation, with theme bootstrap script hash verified against the configured CSP. The built JS/CSS contained none of the checked configured backend secret values (database URI, JWT secret, TikTok app secret, encryption key). Browser tests used mocked APIs. The active local Vite development server was restarted after a locked binary interrupted npm ci; a local dashboard route returned HTTP 200 afterward.
- Updated Express, Mongoose, MongoDB driver, Vite, React plugin and PostCSS to patched versions. Both full npm audits and production-only backend audit reported zero vulnerabilities after changes. The frontend audit reported zero vulnerabilities after compatible lockfile fixes. Node watch replaces the backend development-only nodemon dependency. Mongoose 9 reports deprecation warnings for existing `new: true` options; the options continue working and tests passed.
- Backend JavaScript syntax checks passed. No lint scripts are configured in either original project. The runtime bundle and source file routing have local coverage, but the linked Vercel build and preview deployment have not been executed. Neither real TikTok synchronization nor production Atlas writes were performed.
