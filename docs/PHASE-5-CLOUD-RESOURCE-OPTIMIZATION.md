# Phase 5 — Cloud resource and hosting optimization

**Assessment date:** 20 December 2026 (UTC). **Decision status:** local implementation approved and completed; production deployment conditionally approved after Phase 4 ends and its final report is generated. Phase 4 continues through 27 December 2026 at 09:46 UTC. The original assessment and its measurements are retained below, with implementation results in section 10 and the deferred release gate in section 11.

## 1. Executive assessment

RJE's deployed Services architecture is healthy in the sampled period. The strongest near-term opportunities are reducing unnecessary worker polling, narrowing dashboard database reads and splitting the frontend by route. Keep the existing synchronization architecture and 2 GiB allocation for the remainder of Phase 4. A 1 GiB Daemon appears plausible from sampled process memory, but continuous container measurements and a naturally scheduled full refresh are still required. Lower memory also cannot make a continuous worker sustainable under the documented Hobby monthly quota.

All production checks in this assessment were read-only. Local benchmarks used synthetic data and mocked browser fixtures. No production data, indexes, secrets, allocation, subscriptions or deployment configuration were modified. Phase 4's scheduled task was ready, its previous result was 0, and its next run was 20 December at 19:46 Philippine time. Its observations and existing reporting schedule remain in effect. See [Phase 4 monitoring](PHASE-4-PRODUCTION-MONITORING-2026-12-20.md).

## 2. Infrastructure and production baseline

| Component | Observed configuration |
| --- | --- |
| Public site | `https://rje-sales-management-system.vercel.app` |
| Vercel Services | Vite frontend `/`, Express backend `/api`, Fluid compute, backend maximum duration 300 seconds |
| Worker | One private `sync-worker` Docker Daemon, Singapore `sin1`, 2,048 MiB, 1 vCPU, 30-second termination grace |
| Account | Hobby, team-wide quotas apply |
| Database | MongoDB Atlas, Mongoose, reused process-level connection, maximum pool 10, minimum 0, idle timeout 30 seconds, selection timeout 8 seconds |
| Sync | Orders every 5 minutes, products every 15 minutes, finance hourly; periodic full finance, durable MongoDB jobs/checkpoints, atomic publication, service and job leases |
| Security | Same-origin `/api`, exact trusted origins, CSRF, secure session cookies, protected routes, no-store APIs, encrypted TikTok tokens |

Daemon inspection at 10:13 UTC showed 1/1 ready and alive, instance start 02:29:13 UTC, about 7 h 44 min observed instance age. The configuration was unchanged and scaling was not overridden. Instance metrics returned `metrics_unavailable`. The creation time (19 December 03:24 UTC) and current instance start differ. The reason for that transition and complete restart history require Vercel platform telemetry. Grouped Daemon runtime logs for the latest 50 minutes returned no entries. This does not establish error-free runtime outside the retained window. The native metrics schema had no Daemon metric prefix, and the eight-hour Functions query was restricted to Observability Plus.

### Production HTTP probes

Three sequential requests per route, workstation to public site, time to first byte in milliseconds. No login attempt or authenticated write was performed.

| Route | Result | TTFB range | Median |
| --- | --- | ---: | ---: |
| `/` | 3/3 HTTP 200 | 127–382 | 221 |
| `/api/health` | 3/3 HTTP 200 | 323–345 | 329 |
| `/api/ready` | 3/3 HTTP 200 | 326–2,096 | 344 |
| `/api/auth/me` | 3/3 HTTP 401 | 530–568 | 562 |

One readiness request was much slower than the others, consistent with possible connection setup or a cold start. This sample cannot establish p95 latency or prove the cause. The native Vercel CLI additionally returned 1-minute bucket p95 response metrics for the production `/index` function between 09:54 and 10:20 UTC. Average of those bucket p95s was 2.08 s, minimum 1.22 s, maximum 11 s. Bucket maximum memory averaged 233 MB and reached 241 MB, separate from Daemon process RSS. All Express requests were grouped under the function route `/index`, so these figures cannot isolate the dashboard or establish a whole-window percentile. Phase 3 login and authenticated financial-page acceptance remains the last interactive production check. A representative authenticated endpoint profile should be collected through existing observability or a user-approved read-only session.

## 3. Daemon utilization and synchronization

MongoDB job telemetry queried for the current observed instance window, 02:29:13–10:11:41 UTC on 20 December (7.71 hours). CPU is process CPU during each recorded attempt, RSS is sampled at one-second intervals, and heap change is end-minus-start. Latest-attempt telemetry can miss prior retries and untracked worker activity.

| Job | Completed / total | Retried | Mean / p95 duration (s) | API requests mean / total | Mean DB batches | Mean CPU ms | Mean / max sampled peak RSS (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Scheduled orders | 90/90 | 1 | 4.95 / 6.05 | 5.86 / 527 | 4.27 | 347 | 136.8 / 142.7 |
| Scheduled products | 31/31 | 0 | 4.34 / 5.62 | 27.19 / 843 | 0.26 | 170 | 136.0 / 140.6 |
| Scheduled finance | 8/8 | 0 | 7.86 / 14.09 | 34.13 / 273 | 3.63 | 448 | 135.4 / 140.2 |
| Manual finance | 2/2 | 0 | 785.81 / 830.19 | 3,673 / 7,346 | 442 | 34,550 | 139.2 / 141.8 |

All 131 jobs (129 scheduled) completed, one scheduled order job retried. Scheduled jobs generated 1,643 provider requests and 421 tracked database batches. Manual finance generated 7,346 requests and 884 tracked batches, about 82% of the sampled provider requests. Mean scheduled finance is 7.86 seconds compared with Phase 3's 6.27–7.84 second initial acceptance range. Manual finance max was 13.84 minutes, with 3,689 calls, demonstrating why ordinary and historical synchronization need separate duration metrics. Recorded CPU was 109.15 seconds in total, 40.05 seconds scheduled and 69.10 seconds manual. Summed job wall time was 2,214.6 seconds (8.0% of the 7.71-hour window if non-overlapping). Scheduled work accounted for 643 seconds (2.3%). Remaining time includes idle polling, customer-service work, retries and other activity. No direct idle CPU or RSS, container peak, time-weighted RSS, or heap high-water mark was returned by Vercel. Largest observed end-to-start increase in heap was 10.14 MiB, which cannot establish leak behavior.

Latest observed token refresh 19 December 15:34 UTC; access expiry 26 December 15:34 UTC. The worker's next natural refresh and periodic full finance checkpoint remain Phase 4 acceptance gates. The last full finance checkpoint is 19 December 00:29 UTC, the most recent incremental 20 December 09:29 UTC. Phase 4's latest report recorded 6/6 stock samples matching and 1,504 original money rows checked, with retired statements remaining inactive. No new product or financial sync was initiated. Provider-specific QPS quotas were unavailable; current implementation honors retry-after, backoff, transient errors and bounded concurrency of three. The one retried order job is evidence of recovery, while complete 429 and individual attempt rates require retained provider diagnostics over the full week.

### 1 GiB decision gate

The observed maximum 142.7 MiB is only 13.9% of 1,024 MiB. Vercel documents an equal single vCPU for both Daemon sizes. This suggests ample process memory headroom for ordinary jobs, but there is no continuous container RSS measurement or representative week of scheduled full refresh and customer-service data. Require the complete Phase 4 results, successful natural token refresh, one periodic full job, no unexplained restarts, and sampled process peaks below 512 MiB. Obtain container-level evidence of peak below 768 MiB and no OOM or sustained growth, or perform an isolated 1 GiB container replay with synthetic representative peak workloads before seeking a separate resize approval. The first approved resize should retain the exact 2 GiB deployment configuration as rollback, observe three scheduled finance runs and verify full history, inventory, token refresh and financial invariants. Revert on OOM, restart, increased retries, or material duration regression. [Daemon limits](https://vercel.com/docs/daemons/limits).

## 4. Billing, quotas and monthly projection

The Vercel CLI reported the following project totals within the 13–20 December query interval at approximately 10:12 UTC. This is a sampled usage interval and the CLI's generic Functions/CDN meters do not expose the separate Daemon monthly meter.

| Meter | Reported | Hobby CLI limit | Linear 30-day scenario using 7 elapsed days | Approx. time from zero to limit at sampled rate |
| --- | ---: | ---: | ---: | ---: |
| Active CPU | 0.05 h | 4 h | 0.214 h | 560 days |
| Provisioned memory | 2.56 GB-h | 360 GB-h | 10.97 GB-h | 984 days |
| CDN requests | 3,426 | 1,000,000 | 14,683 | 2,043 days |
| Function invocations | 3,055 | 1,000,000 | 13,093 | 2,291 days |
| Fast origin transfer | 0.01 GB | 10 GB | 0.043 GB | 7,000 days |
| Fast data transfer | 0.04 GB | 100 GB | 0.171 GB | 17,500 days |

The general meters are low in this interval. The deployment and traffic pattern may not span all seven days, and values are rounded. These linear estimates are sensitivity indicators; reaching a monthly quota requires the relevant billing interval and total team usage. The December billing-charges endpoint returned `costs_not_found`; the actual invoice total remains unavailable. [Hobby allowances](https://vercel.com/docs/plans/hobby).

Separate Daemon beta quota is 420 provisioned GB-hours and 5 active CPU hours per team per month. At 2 GiB continuously, 48 GB-h/day means 8.75 days from a zero balance; at 1 GiB it is 24 GB-h/day and 17.5 days. Assuming continuous 2 GiB allocation from creation, with no other Daemon or earlier usage, the theoretical exhaustion point is **27 December 21:24 UTC (28 December 05:24 Philippine time)**. At the Phase 4 end it would have used approximately 396.7 GB-h, 94.5% of quota. Remaining December observation of token renewal is especially important. Actual quota consumption, downtime, allocation history and other team consumption could move that date. Vercel stops Hobby Daemons when either quota is reached, until the next UTC calendar month or an approved plan change. A fresh continuously running 2 GiB or 1 GiB allocation beginning 1 January would exhaust a zero-based memory allowance on 9 January 18:00 UTC or 18 January 12:00 UTC, respectively. At the sampled scheduled-job CPU usage only, extrapolation gives about 1.04 CPU-h/30 days and a 5-hour allowance lasting about 145 days. Including the unusually concentrated manual workload extrapolates to 2.83 CPU-h/30 days (roughly 53 days); idle and helper CPU are missing. Actual CPU exhaustion date is unknown. [Daemon pricing and quotas](https://vercel.com/docs/daemons/limits).

### Pricing basis (USD, 30 days / 720 hours, taxes excluded)

Singapore billable compute rates are $0.160 per active CPU-hour and $0.0133 per allocated GB-hour. Pro base subscription is $20/month for one paid seat, with $20 eligible usage credit. Actual net invoice depends on total account usage and credits. Hobby has zero subscription fee but insufficient continuous Daemon allowance. Vercel's Hobby terms specify personal or non-commercial usage; commercial shop operations should review eligibility with the provider. No plan or subscription changes are authorized by this assessment. [Regional compute prices](https://vercel.com/docs/functions/usage-and-pricing), [plans and credits](https://vercel.com/pricing), [terms](https://vercel.com/legal/terms).

| Scenario | Provisioned memory and compute | Estimated worker usage charges / month | Estimated whole Vercel + worker platform subtotal | Maintenance estimate |
| --- | --- | ---: | ---: | --- |
| Current 2 GiB Daemon on Pro | 1,440 GB-h; 1.04–2.83 measured-job CPU-h scenario | $19.15 memory + $0.17–0.45 CPU = $19.32–19.60 | $20 minimum after credit; other account usage/idle CPU may add overage | Low, existing worker |
| 1 GiB Daemon on Pro | 720 GB-h, same CPU assumption | $9.58 + $0.17–0.45 = $9.75–10.03 | $20 minimum after credit | Low, memory validation required |
| Scheduled/event-driven functions | Approx. 34 GB-h based on sampled scheduled wall time, 1.04 CPU-h, 12,240 runs at 2 GiB | ~$0.45 memory + $0.17 CPU + $0.007 invocations + $0.061 schedules = ~$0.69; excludes retries, cold starts, full jobs and queue/workflow overhead | $20 minimum after credit, plus other metered usage above credit | Medium to high |
| External Render worker, Singapore | 512 MB / 0.5 CPU or 2 GB / 1 CPU always on | $7 or $25 fixed compute | $27 or $45 if Vercel Pro, before egress; Hobby frontend only where eligible | Medium, two platforms |
| External Railway worker (illustrative) | 0.15 GB mean used RAM assumption, CPU scenario 1.04–2.83 h / 720; 1 GB egress assumption | ~$1.50 RAM + $0.03–0.08 CPU + $0.05 egress; $5 Hobby subscription minimum | $25 with Vercel Pro; eligible Hobby use could reduce Vercel fee | Medium, two platforms; jurisdiction, region and availability to confirm |

All scenarios add the same actual Atlas subscription (unknown), backup, any database network fee, and frontend/backend Vercel usage after credit. Atlas published M0 is $0 (512 MB), Flex $8–30 (5 GB), Dedicated starts at about $57–60 in advertised base region; a Singapore Dedicated quote depends on provider and configuration. The server connection limit is consistent with shared capacity, but the database plan, actual invoice, region, backup charges and cluster hardware counters could not be confirmed with current application privileges. Render Singapore is available; published Hobby workspace has 5 GB included outbound, then $0.15/GB, with tier-dependent limits and additional workspace fees if needed. Railway charges for actual CPU and memory, $10/GB-month, $20/vCPU-month and $0.05/GB egress; network estimates are illustrative. Vercel's CDN/origin measures above are small, but they do not establish database/provider egress. Request Atlas billing/project metrics and actual Daemon-specific consumption before finalizing invoices. [Atlas pricing](https://www.mongodb.com/pricing), [Atlas Flex billing](https://www.mongodb.com/docs/atlas/billing/atlas-flex-costs/), [Render compute](https://render.com/docs/compute-plans), [Render pricing](https://render.com/pricing), [Render Singapore](https://render.com/docs/regions), [Railway pricing](https://docs.railway.com/pricing).

The Daemon-specific documentation links to Fluid compute rates, and the Singapore regional page confirms the above CPU and memory numbers. However, the general pricing page separately lists Daemon memory starting at $0.0212/GB-h. At that advertised starting rate the equivalent memory component would be $30.53 for 2 GiB or $15.26 for 1 GiB. The higher rate may reflect a distinct Daemon meter. Obtain confirmation of the actual Singapore Daemon SKU before budgeting or changing plans. Container registry storage can also be metered at $0.10/GB-month, with 10 GB listed for Hobby. [Singapore pricing](https://vercel.com/docs/pricing/regional-pricing/sin1), [Vercel pricing](https://vercel.com/pricing).

The 1 GiB scenario saves $9.58/month in gross memory usage or 50% using the documented Fluid rate, or $15.26 at the separately advertised Daemon starting rate. While within subscription credit, the savings create credit headroom. Scheduled functions could save about $18.6/month gross worker usage relative to 2 GiB, but the workflow must include full-range jobs, retry compute, state storage and dispatch/queue costs. At this scale, the minimum paid plan and reliability dominate the cost decision.

## 5. Synchronization architecture comparison

| Option | Execution and reliability | Token refresh, retries and resumability | Complexity and decision |
| --- | --- | --- | --- |
| Current Daemon | Continuous worker; automatic restart; durable database leases, serialized finance and transactional statement publication; no HTTP time limit | Existing automatic token access/refresh and checkpoints; manual jobs over 800 seconds have completed | Lowest migration risk; retain now |
| Vercel Cron | Triggers HTTP functions; legacy as of 16 December 2026. Hobby restricts frequency to daily. Pro supports required cadence, but current 300s execution cap and even 800s default Pro maximum are shorter than longest manual job | Must enforce cron authorization, prevent overlap and missed-run gaps, split jobs durably and dispatch natural refresh; entire job cannot depend on one invocation | Medium/high; cannot preserve current behavior on Hobby |
| Vercel Schedules + Functions | Successor to Cron, public beta, 5,000 runs/month on Hobby; 12,240 monthly existing runs exceed that. Pro starts $5/million executions, creations $10/million | Persist enqueue and lease transitions, reconsider events/startup recovery, retain security and retry contract | Medium/high; source of potential savings with Pro |
| Vercel Queues | Durable redelivery, push consumers or polling, 7-day maximum retention, 60-minute maximum visibility timeout, at-least-once delivery requires idempotency | Add scheduler; checkpoint before acknowledgement, revalidate shop, avoid duplicate settlement commits and protect tokens. Existing unique identities and transactional publication must remain | Medium/high; dispatch plus compute and region-specific operation charges. Hobby includes 1M operations |
| Vercel Workflows | Durable state, retry and sleep across function invocations; step duration subject to Functions limits; run can span longer | Natural token refresh on signed calls, retryable resumable steps; preserve MongoDB as authoritative finance store and avoid storing OAuth credentials or raw sensitive data in workflow state | High; 3 step events per successful step is a minimum. At 12,240 runs and two steps/run, at least 73,440 step events (~$1.47 at $0.02/1k), plus run events, queue, function and storage fees. Hobby 50k events/month, 1 GB written. |
| Separately hosted worker | Same Docker command and MongoDB job queue; provider supervises process; no per-invocation duration cap | Existing refresh, leases and restart recovery retained; provision secrets and restricted networking separately; never operate two active schedulers accidentally | Medium; cost depends on provider and memory; cross-platform deployment and incident handling |

At 30 days, cadence implies 8,640 order runs, 2,880 product runs, 720 finance runs. Scheduled wall-time model uses 4.95, 4.34 and 7.86 seconds respectively. Singapore lists queue operations at $0.8544/million. Assuming five billed units per job, 61,200 units cost about $0.052/month, plus extra units for payload chunks, delivery options, visibility changes and retries. Singapore also lists origin transfer $0.27/GB, data transfer $0.16/GB, CDN $2.60/million, Service requests $0.65/million. The observed monthly linear traffic scenario would have gross data/origin/CDN charges of about $0.08 before allowances, credit or flat-rate inclusions; internal Daemon and Atlas traffic is not measured by those estimates. Workflow estimates exclude data written/retained ($0.50/GB and $0.50/GB-month), event overhead and platform credits. [Singapore pricing](https://vercel.com/docs/pricing/regional-pricing/sin1), [Cron migration](https://vercel.com/changelog/vercel-cron-jobs-will-migrate-to-schedules), [Cron limits](https://vercel.com/changelog/cron-jobs-now-support-100-per-project-on-every-plan), [Functions limits](https://vercel.com/docs/functions/limitations), [Queues](https://vercel.com/docs/queues/pricing), [Workflows](https://vercel.com/docs/workflows/pricing).

**Decision:** Keep the verified Daemon and MongoDB queue. Evaluate a dedicated staged event-driven prototype only if actual paid usage and full-workload tests demonstrate meaningful total cost reduction. Legacy Cron is a poor choice for a new migration. Any architecture switch must preflight checkpoint compatibility, disable previous scheduling with explicit approval, maintain a single active publisher, compare financial snapshots, and roll back to the previous worker on any drift. Avoid slowing inventory cadence to achieve cost savings.

## 6. Atlas index and query assessment

Read-only database snapshot at 10:11 UTC: 31 collections, 37,661 documents, 78.5 MiB logical BSON, 20.4 MiB compressed storage, 8.3 MiB indexes. Logical data plus indexes about 86.8 MiB; if M0 is confirmed this is about 17% of the 512 MB advertised capacity. No reliable long-term growth rate from one snapshot. Phase 4 daily snapshots should establish the trend; use weekly change and project remaining capacity. Retain historical financial and audit data.

| Collection | Documents | Logical MiB | Index MiB | Index count |
| --- | ---: | ---: | ---: | ---: |
| Orders | 3,501 | 24.33 | 0.99 | 10 |
| Product mappings | 264 | 0.20 | 0.23 | 6 |
| Settlements | 918 | 0.70 | 0.34 | 6 |
| Finance transactions | 7,240 | 43.43 | 2.26 | 9 |
| Earnings | 608 | 0.24 | 0.27 | 6 |
| Sync jobs | 3,237 | 2.25 | 0.37 | 5 |
| Finance sync logs | 411 | 0.13 | 0.12 | 3 |

Atlas returned 27/500 current connections, 473 available, and cumulative shared-process counters of 398,867 query, 752,853 update, 976 insert, 1,953 getMore and 423,565 command operations over 331,217 seconds uptime. Those are server-level counters; they cannot isolate RJE application activity or billed operations. `serverStatus` did not expose memory. Phase 4's prior ping P95 was 110 ms on very few samples. Dedicated slow-query history, CPU, cache eviction, disk IOPS, network and cluster tier are unavailable without Atlas project-monitoring access. Read-only bounded explain samples show the following actual production plans.

| Query | Returned | Documents / keys examined | Server time (ms) | Client elapsed (ms) |
| --- | ---: | ---: | ---: | ---: |
| Recent orders | 25 | 25 / 25 | 1 | 35 |
| Status + date orders | 25 | 196 / 196 | 5 | 52 |
| Deep order offset 1,000 | 25 | 25 / 1,025 | 32 | 68 |
| Current settlements range | 33 | 56 / 56 | 1 | 35 |
| Statement transaction detail | 8 | 8 / 8 | 1 | 36 |
| Finance job status | 20 | 20 / 20 | 0 | 33 |
| Pending claim/expired lease | 0 | 0 / 0 | 0 | 34 each |
| Earnings status/date | 30 | 46 / 46 | 1 | 35 |
| Product sort | 25 final | 264 / 264 | 2 | 40 |
| Product metrics for 25 variants | 11 final | 179 / 195 at initial stage, additional join scans | 58 | 96 |

Most point reads and date ranges are indexed well. Existing identity indexes protect orders, product mappings, statements, transaction identities and earning identities. Keep them. Most expensive sampled path is product settlement metrics; the order-to-transaction lookup examined 308 keys/documents, the confirmed-statement lookup another 114. Product table computed sort examines the shop's 264 mappings; current size is small. Deep order offset scans increasing keys. Current status + order ID index does not satisfy status + chronological sorting. Candidate compound index `{shopId:1,status:1,createdAtTikTok:-1,orderId:1}` tested below. Consider compound settlement scope/date index only if continuing explains justify it; the current date index runs in 1 ms. Some single-field indexes recorded zero accesses since 16 December. This is a short, node-local window and includes no full monthly workload. Do not remove indexes based on this sample. Capture actual query frequency and index use over a full cycle first.

Connection reuse is already configured, with cached connection setup and a conservative pool. Retain 10 pending concurrent endpoint data; raising pool size would multiply possible connections by serverless instances and worker replicas. Review repeated model initialization on cold functions and instrument pool wait before tuning. Database operations dominated by idle worker polling are a better first optimization than raising compute size. Do not run production index creation, profiling configuration changes or retention cleanup during the audit.

## 7. Backend optimization candidates and isolated benchmarks

Local benchmark used ephemeral MongoDB 8.2.11 with 10,000 synthetic orders, 20,000 transactions (active and superseded), 1,000 settlements (active, retired, reconciled and pending) and 25 representative variants. All writes were to the disposable local database. No production credentials or records used. Query results and integer financial arithmetic were asserted. Times are local wall clock and server explain samples, not predicted production milliseconds.

| Candidate | Baseline | Prototype | Result |
| --- | --- | --- | --- |
| Status/date compound index | 412 docs and keys for 25 results, 13 ms | 25 docs and keys, 9 ms | 93.9% fewer scanned keys/docs in fixture |
| Move eligible transaction/positive amount filters ahead of confirmed-statement lookup | Median 1,237.1 ms, 7 alternating runs | Median 1,213.5 ms, 7 alternating runs | 1.9% faster, exactly equal 15 grouped output rows; noise substantial |
| Dashboard projected settlement fields | 2,304,328 BSON bytes / 947 documents | 239,024 bytes / 947 docs | 89.6% smaller synthetic payload, exact settlement totals and dates |
| Worker idle poll model | 2-second × 3 commands = 129,600 potential commands per idle day | 10-second × 3 = 25,920 | 80% fewer idle commands; 10s maximum timer delay under no load |

The synthetic settlement fixture included four 500-byte history payloads per document. Real production rows average about 800 bytes overall, so its 89.6% payload reduction is an upper illustrative workload, not a production estimate. The product metric prototype showed too small a time benefit to justify a change by itself. The Mongo optimizer already pushed some match predicates earlier in production explain. Keep the exact profit calculations, BigInt/Decimal semantics, current/reconciliation filters, product identity matching and historical record handling intact.

Proposed work in priority order:

1. **Adaptive idle worker interval.** `tiktokSyncJobService.js` recovers expired leases twice and atomically claims a job on each 2-second tick even with an empty queue. The lease index reported 195,807 accesses since 16 December. Plan a 10-second idle timer, switch to 2 seconds when work is found, and immediately wake the local worker on scheduler enqueue. Keep the database as source of truth for remotely enqueued work, existing 120-second job leases and 30-second heartbeat. A 10-second remote pickup target should be explicitly verified with queued/manual jobs, retry-after and expired leases. Illustrative maximum idle saving 103,680 commands/day (3.11M/month); real workload and other polling reduce this figure. Existing customer service has a separate 5-second timer and should be reviewed with permission/security boundaries and measurement before changing.
2. **Dashboard projection.** In `controllers/dashboardController.js`, both settlement queries load complete documents. Select only settlement date, reconciliation status, net settlement, calculated profit, capital cost, fees, refunds and unreconciled amount. Keep current and prior period scopes and the exact confirmed-profit denominator (`confirmedProfit / reconciledNetSettlement`, null for zero/non-positive denominator). Add parity regression fixtures for obsolete, pending, refund, negative and zero values. The dashboard's order and inventory facets already aggregate in Mongo. No cache of stale financial totals.
3. **Order pagination.** Test the proposed compound index using representative status distributions and `explain` in disposable data. Adopt optional cursor/keyset by stable `(createdAtTikTok, orderId)` for deep browsing only after preserving existing page/count behavior. Current 1,025 keys for page 41 is a growth risk, not an immediate incident. Production index creation requires separate approval and monitored build.
4. **Provider request and database batching.** Phase 3's bounded incremental finance is efficient; scheduled products intentionally fetch inventory detail because stock can change without timestamps. Keep that correctness fix. Manual finance accounts for most provider calls and evidence supports focusing on statement-level checkpoint reuse, exact statement metadata invalidation and avoiding unnecessary provider calls for already completed unchanged data. Do not use product modification timestamps as a stock filter. Preserve financial sync checkpoints, transactional publication, deduplication, provider throttling and resume behavior. No increased concurrency until provider-specific QPS and retry evidence exists. Token retrieval currently reads the shop record for signed requests; consider a strictly job-scoped token cache only with proven expiry, refresh lease, revocation and multi-process isolation behavior. Never cache decrypted tokens across tenants or in public responses.
5. **Product metrics and pricing.** Existing indexed aggregation is faster than fetching full history into Node (Phase 3). Current sample shows a separate pricing history aggregation and computed metric sort can add work. Review lazy fetch when the pricing drawer is used, or scoped per-request memoization for identical data only. Candidate stage rearrangement is low priority given 1.9% synthetic improvement. Validate all 138 historical metrics affected by the approved reconciliation before production changes; compare exact amounts and margins. Do not precompute financial metrics with incomplete statement data.
6. **Memory and retry instrumentation.** Current sampled delta/peak counters do not expose idle memory or GC trends. Add lightweight sampled heap high-water mark and process metrics only when approved, and retain previous-attempt counters without leaking shop data. Check timeout, retry-after, lease ownership and all abort paths. Avoid per-request logging overhead and avoid increasing retry amplification. Existing job recovery and statement publication remain the baseline.

## 8. Frontend performance and isolated candidate

The initial Vite bundle eagerly includes ten authenticated page modules even at login. Existing React/Lucide, Inter Variable, theme tokens and UI/UX Pro Max guidance were reviewed. The isolated candidate uses `React.lazy` for authenticated pages with a route-local Suspense loading status; Login, authentication, navigation shell and all page code remain the same. The layout, data loading, financial formulas, themes and navigation remain under existing UI contracts. The production source tree was not edited.

Vite 6.4.6 production build with manifest, gzip sizes calculated across the entry and recursive imports. Decimal kB rounded. Dashboard includes its dynamically loaded route and dependency closure; fonts/images excluded from JS/CSS totals.

| Metric | Current | Candidate | Change |
| --- | ---: | ---: | ---: |
| Initial JS | 361.62 kB | 177.69 kB | −50.9% |
| Initial JS gzip | 105.82 kB | 57.38 kB | −45.8% |
| Dashboard JS total | 361.62 kB | 221.40 kB | −38.8% |
| Dashboard JS gzip | 105.82 kB | 73.10 kB | −30.9% |
| Initial CSS gzip | 31.92 kB | 25.10 kB | −21.4% |
| JS across all routes gzip | 105.82 kB | 122.49 kB | +15.7% |
| JS requests for first dashboard navigation | 1 | 9 | +8 |

The route split transfers less startup code, with additional requests and some compression overhead when navigating every route. Vite content hashes enable repeat browser caching. Startup benefit should be verified under throttled production-like conditions, with cold/warm script transfer, LCP, interaction timing, and mobile network. Chunk-load failure after redeployment and offline service-worker fallback need recovery testing before release. Existing service worker ignores `/api`, caches shell/assets using network-first behavior, and should retain secure no-store API semantics.

Charts use existing inline SVG rather than a large chart dependency. Product and order tables already paginate. At 25 visible records virtualization is unlikely to improve performance enough to justify accessibility complexity; profile render durations on larger pages first. Product thumbnails use lazy loading, order thumbnails are eager; candidate future change to defer below-fold order thumbnails with fixed aspect dimensions and async decoding. The real logo is 306 kB PNG, loaded in application/login and mobile workspace; preserve the actual artwork and consider a visually identical optimized static format only after visual diff. Inter is locally packaged and uses font-display behavior. The route split also defers page CSS, without modifying colors or layout.

Both finance and general sync status components poll 15 seconds idle and 2 seconds active, with immediate refresh on sync events. A mounted idle component can produce 240 calls/hour per open tab, active 1,800/hour. Check shared endpoint overlap, pause idle queries when hidden, refetch on visibility/focus and retain completion events and active-job visibility. Candidate reductions depend on actual tab use; cross-tab deduplication and short-lived client state scoped to authenticated user/shop may be tested. Financial data and authenticated responses must never be cached by shared CDN. Avoid speculative global caching, high-cost chart library changes or virtualizing accessible small tables.

## 9. Validation, approvals and rollback

Local benchmark scripts and aggregate results are retained in the ignored `.vercel/reconciliation/phase5/` evidence directory and backend `.vercel/phase5-local-benchmark.mjs`; no private production data, token, URI, credentials or raw customer data appear in this report. The isolated candidate build lives in that evidence directory. The benchmark uses existing installed dependencies and a local synthetic MongoDB only. The sandbox frontend development server initially denied the linked dependency font files, so the browser suite was rerun against isolated built assets to validate the real fonts. In the isolated browser harness, the pre-React theme test was adapted to intercept the generated production entry script rather than the development `/src/main.jsx` URL. After those harness corrections, the full suite passed in one run. The repository's test files and configuration were unchanged.

| Check | Result |
| --- | --- |
| Existing backend regression suite | 236/236 passed, includes authentication, CSRF, reconciliation, pricing, inventory, retries and customer-service behavior |
| Isolated frontend unit suite | 6/6 passed |
| Baseline and candidate Vite production builds | Both passed |
| Isolated production-build browser suite | 35/35 passed; both themes, 375/650/768/1024/1440 widths, keyboard/focus, contrast, reduced motion and route behavior |
| Synthetic MongoDB financial projection and product metrics | Exact output parity assertions passed |
| Public site/backend readiness and protected route sample | 12/12 expected HTTP statuses |

Implementation approval requested for adaptive polling, dashboard projection and route splitting as a small, separately reviewed local patch set, with production deployment subject to another approval after test results. Keep product metric stage rearrangement and index changes as optional follow-up only if recurring evidence warrants. No architecture migration, hosting upgrade, resizing, financial data modification, index modification or full historical synchronization is included in this recommendation.

| Priority | Work | Acceptance criteria | Rollback |
| --- | --- | --- | --- |
| P0 | Complete Phase 4, verify team Daemon meter and Atlas hardware/billing read access | Weekly criteria, full scheduled finance and natural token renewal; actual quota balance | No change required |
| P1 | Adaptive polling, projected dashboard reads | Idle worker commands −70% or better; manual pickup ≤10s under idle conditions; exact finance totals, no duplicate/reopened statements, same reconciliation flags | Restore old 2s timer and full read projection; no data migration |
| P1 | Route-level code splitting | Initial gzip JS ≤65 kB, dashboard JS ≤80 kB, all authenticated routes and two themes pass at 375/650/768/1024/1440, accessibility and chunk failure recovery | Redeploy prior bundle; preserve existing service worker cache behavior |
| P2 | Status/date compound index and cursor proposal | Representative explain improvement, exact pagination/order results; no deterioration in write throughput | Remove only newly created index with explicit approval, restore prior query |
| P2 | Manual finance efficiency and telemetry | Reduce calls and duration for retry/repeat while preserving all statement identity and checkpoints; full regression and three scheduled production jobs after approval | Restore prior worker version while retaining checkpoint compatibility |
| P3 | Evaluate 1 GiB / other architecture after week | Container peak <768 MiB, process peak <512 MiB, no OOM, no material retry/latency regression, sustainable plan and actual savings | Restore approved 2 GiB allocation or previous worker, confirm single scheduler and leases |

The relevant safety checks include backend test suite, frontend unit tests and production build, full mocked responsive UI suite, exact dashboard financial projections, active-key uniqueness, retired statement exclusion, capital/mapping preservation, secure session/CSRF/origin tests, and Phase 4 daily sampling. For any subsequent approved release, monitor three consecutive scheduled finance jobs, one inventory sample, readiness/protected routes and reconciliation invariants. Compare records by identity and integer minor units. Roll back immediately on unexplained discrepancies, duplicate transactions, obsolete statement reactivation, authentication/security regression or persistent resource failures. Ordinary business activity legitimately changes total balances over time; use aligned scopes and approved manifests instead of comparing unrelated live timestamps.

### Remaining evidence gaps

- Platform Daemon usage metrics were unavailable, so idle average/RSS/heap, true container peak, exact billed CPU and exact remaining Daemon quota are unverified. The complete Phase 4 observation is still in progress.
- Atlas application privileges provide aggregate statistics, indexes and execution plans, but cannot verify actual cluster tier, invoice, hardware metrics, historical slow-query distribution, or storage growth trend. Obtain minimum read-only Atlas project/billing access or owner-provided usage exports.
- Authenticated live endpoint-specific API p95, browser LCP/INP, and measured provider egress are unavailable in this assessment. Recent Vercel aggregate function metrics were retrieved, while longer-duration queries require a paid add-on. Local synthetic and build measurements are evidence of candidate potential, and require representative staging confirmation before production deployment.

This assessment recommends retaining 2 GiB and the current architecture now, with quota review as the urgent operational decision. Phase 4 will continue collecting evidence against the existing financial acceptance baseline.

## 10. Approved local implementation and release readiness — 20 December 2026

The owner approved local implementation of the three P1 changes. Production remains on the Phase 3 release. No production records, indexes, secrets, Vercel deployment, memory allocation, billing plan or synchronization cadence were changed. Phase 4 was checked after tests; `RJE-Phase4-Weekly-Monitor-20261220` was Ready with previous result 0 and next invocation at 19:46 Philippine time. All performance measurements in this section were performed on the workstation using disposable fixtures.

### Adaptive worker polling

`tiktokSyncJobService.js` retains the two-second worker poll timer and skips database recovery/claim operations until the next ten-second idle poll is due when no work was found. A successfully persisted local enqueue wakes the worker immediately, including scheduler-originated jobs. The wake flag survives a busy tick, so an enqueue during a current claim is handled on the next active tick. Jobs queued by another process continue to be discovered through MongoDB within the nominal ten-second idle interval, subject to database response, event-loop delay and any active job. After processing work the next tick returns to the two-second cadence. Repeated startup is guarded after index initialization, local wakes cannot overlap an active tick, disconnected workers skip database operations, and database error backoff remains authoritative even when a job is enqueued. Job and service leases, retries, checkpoint, atomic publication, token refresh and provider schedules are unchanged.

The extended worker regression drives a deterministic clock through disconnected, failed and recovered polls, an idle period, remote job discovery, immediate local enqueue and enqueue during an in-flight recovery. It checks that the error backoff cannot be bypassed and no recovery/claim overlaps. Existing isolated MongoDB regressions still cover queue uniqueness, expired lease recovery, retry delay, lease ownership, transactional finance publication, inventory and token refresh. Actual scheduled job completion rates in production require the post-deployment release gate.

Driver monitoring in a disposable MongoDB showed 33 database commands from 11 previous 2-second idle polls (equivalent to ticks at seconds 0–20) and 9 commands for the actual optimized worker during a 20.5-second observation (startup plus two idle polls). This short window represents 72.7% fewer commands; in steady-state the interval ratio predicts 80% or up to 103,680 fewer commands per idle day. Polling is still durable and independent of local wake signals. Pickup of an externally enqueued job may take up to approximately 10 seconds instead of approximately 2 when idle; a busy worker must finish or release its current job before processing the next one. There is no change to the 5/15/60-minute schedules. The benchmark did not measure billed Daemon idle CPU or platform memory.

### Dashboard query projection

Both the current and prior period settlement reads select only `settlementDate`, `reconciliationStatus`, `netSettlementMinor`, `calculatedProfitMinor`, `totalCapitalCostMinor`, `totalFeesMinor`, `totalRefundsMinor` and `unreconciledAmountMinor`; `_id` is excluded from these internal aggregate inputs. The shop, PHP currency, active statement filter (including legacy absent `isCurrent`) and Manila date boundaries remain exactly the same. Existing BigInt integer-minor-unit calculations and all current/prior comparisons are preserved. Confirmed margin is confirmed profit divided by reconciled net settlement, with the existing truncation to two decimal places and null when the denominator is non-positive.

The regression compares the entire dashboard response except its generated timestamp to the previous full-document read for current plus prior ranges, all-time and empty ranges. Fixtures include a negative refund, zero amount, pending stale profit, retired statement, foreign shop, foreign currency, and a legacy row without `isCurrent`; the exact pre/post results and statement count match. A separate loopback Express benchmark used MongoDB 8.2.11 with 3,501 synthetic orders, 918 statements including source/history fields, and 264 variants. It alternated 12 requests per version after warmup, with GC before each request and 1 ms process memory sampling. Both versions produced the same full JSON except `generatedAt` in all pairs. An initial fixture had identical product ranking and timestamp values, yielding nondeterministic order among pre-existing sort ties; distinct synthetic ranks/dates were used for the final comparison. The application's sort rules are unchanged.

| Metric | Previous | Optimized | Change |
| --- | ---: | ---: | ---: |
| Median API elapsed time | 69.39 ms | 55.12 ms | −20.6% |
| Maximum (12 samples; approximate empirical P95) | 88.51 ms | 107.15 ms | +21.1% |
| MongoDB commands per dashboard response | 13 | 13 | unchanged |
| Settlement BSON bytes returned, current + prior | 716,349 | 188,590 | −73.7% |
| Median sampled request heap growth | 17.32 MiB | 9.33 MiB | −46.1% |
| Maximum sampled process RSS | 139.37 MiB | 138.60 MiB | −0.8 MiB |

This is local synthetic evidence. Command monitoring and BSON counting add measurement overhead; maximum latency worsened in the small sample and cannot be interpreted as a production p95 regression or guarantee. The improvement is reduced document payload and heap pressure. The same database operation count is expected because both period queries and other dashboard queries remain necessary. Container memory and paid compute savings remain unmeasured.

| Synthetic financial output | Previous | Optimized |
| --- | ---: | ---: |
| Net settlement | ₱42,347.50 | ₱42,347.50 |
| Reconciled net settlement | ₱33,858.00 | ₱33,858.00 |
| Confirmed profit | ₱9,175.00 | ₱9,175.00 |
| Reconciled capital cost | ₱27,525.00 | ₱27,525.00 |
| Pending net settlement | ₱8,489.50 | ₱8,489.50 |
| Pending known capital cost | ₱6,900.00 | ₱6,900.00 |
| Confirmed profit margin | 27.09% | 27.09% |
| Transaction-level unreconciled amount | ₱229.50 | ₱229.50 |
| Statement count | 459 | 459 |

### Frontend implementation

The ten authenticated routes now use dynamic module imports with React Suspense. Login and the authentication/navigation shell remain eager. The page-level loading status retains the sidebar and workspace controls. A route-scoped error boundary provides an accessible reload action on chunk/render failure and resets when changing pages. Sidebar hover and keyboard focus optionally preload the corresponding code without fetching page API data; data-saver and very slow connections skip this speculative request. The product pricing drawer code is separately downloaded when requested, while its existing shared styles remain loaded with the product table. During the download the existing action reports busy status, suppresses concurrent requests, and keeps focus available; the drawer's focus trap and restoration continue to work. Loading failures are exposed using the existing notice component. No financial or price-setting behavior was changed.

The full responsive suite includes mock API, Light/Dark, five viewport widths and keyboard/reduced-motion/contrast behavior. New tests explicitly delay and reject a route chunk, verify navigation is available and recover by reload; and delay the pricing drawer, check on-demand network loading and verify Escape/focus restoration. The original report's frontend candidate used route splitting only. The final implementation adds recovery, intent preloading, and the component-level split. See the final implementation measurements below for release evidence.

Final production build sizes (manifest-recursive import closure, decimal kB, gzip measured per asset):

| Metric | Previous | Final implementation | Change |
| --- | ---: | ---: | ---: |
| Initial JS uncompressed | 361.62 kB | 178.57 kB | −50.6% |
| Initial JS gzip | 105.82 kB | 57.74 kB | −45.4% |
| Dashboard JS gzip | 105.82 kB | 73.46 kB | −30.6% |
| Direct product page JS gzip | 105.82 kB | 69.98 kB | −33.9% |
| Direct product page including pricing drawer JS gzip | 105.82 kB | 73.10 kB | −30.9% |
| Initial CSS gzip | 31.92 kB | 25.15 kB | −21.2% |
| All JS chunks gzip | 105.82 kB | 124.34 kB | +17.5% |

The pricing drawer chunk accounts for 3.11 kB gzip and is absent from the initial product route. Initial and dashboard size targets of ≤65 kB and ≤80 kB gzip pass. Different chunks incur extra HTTP requests and compression overhead when a user visits all routes. No page requires a shared financial cache.

#### Throttled local browser benchmark

Five alternating runs per build, each with a fresh Chromium context; local static server gzip responses, 1.5 Mbps download, 0.75 Mbps upload, 50 ms simulated latency, 2× CPU throttling. All API responses were fixture data and the service worker was blocked for isolation. Measured median time from navigation/click until the expected visible content, not LCP or INP. The navigation-intent case hovers for 500 ms before timing the click. Login and dashboard are separate fresh contexts; product navigation begins from the displayed dashboard and repeat navigation follows a return to the dashboard.

| Metric | Previous | Final implementation | Change |
| --- | ---: | ---: | ---: |
| Cold login ready | 1,054 ms | 749 ms | −29.0% |
| Cold dashboard data ready | 1,279 ms | 1,119 ms | −12.5% |
| First uncached product visit, immediate click | 397 ms | 901 ms | +504 ms |
| Product visit after 500 ms navigation intent | 380 ms | 361 ms | −5.0% |
| Repeat product visit | 538 ms | 551 ms | +13 ms (2.4%) |
| JS requests to initial dashboard | 1 | 9 | +8 |
| Dashboard API requests before data ready | 5 | 5 | unchanged |
| Additional JS requests on first immediate product visit | 0 | 4 | +4 |

The route split improves startup transfer and cold page readiness. A first visit to a new uncached page still needs module requests, especially on constrained networks. Navigation-intent preloading mitigates that delay on desktop, with repeat visits near baseline in the measured sample. Touch, immediate-click and data-saver navigation retain the accessible loading feedback and may incur the cold route delay. Optional preloading may fetch code for a route the user subsequently decides to skip. It never runs page API calls until navigation. These measurements support readiness with a documented trade-off, and actual CDN/browser timing should be monitored after approval. No further aggressive speculative fetching is recommended without production usage evidence.

### Final automated verification

| Test | Result |
| --- | --- |
| Backend full regression suite | 237/237 passed (including expanded worker clock checks and new financial projection equivalence) |
| Frontend unit suite | 6/6 passed |
| Frontend full Playwright suite | 37/37 passed in final run |
| Two focused production-build Playwright regressions | 2/2 passed using final hashed module assets, mocked APIs |
| Final Vite production build | Passed |
| Production inline theme bootstrap CSP hash | Matches existing `vercel.json` |
| Local HTTP financial result parity | 12/12 paired JSON responses matched, except generated timestamp |
| Idle worker benchmark | 33 vs 9 actual local MongoDB commands, no queued jobs introduced |
| Phase 4 schedule check | Ready, previous result 0 |

Existing Mongoose deprecation warnings remain. The final production assets are available in the ignored `.vercel/reconciliation/phase5/implementation-final-dist/` and the frontend's local `dist/`; its existing tracked index was regenerated by the build. The local synthetic API and browser measurement scripts and aggregate result JSON remain in ignored evidence directories. No test used live TikTok, production financial records or deployed code. Production token refresh, Atlas performance, complete container memory telemetry and real-user browser performance require the continuing Phase 4 observations and approved post-release verification.

### Deployment readiness and rollback

The source changes are local, with no environment variable or schema migration. Deployment requires separate owner approval and coordination with the ongoing Phase 4 observation. Recommend waiting until the complete weekly baseline, unless an explicitly approved release is necessary. Deploy all services from one reviewed release, retain the 2 GiB Daemon and prior deployment reference, verify readiness and protected endpoint behavior, and confirm authenticated dashboard, settlement pages and both appearance modes. Watch job pickup, three consecutive scheduled finance runs, stock accuracy, natural token renewal and retained/retired record invariants. Compare aligned financial scopes and integer minor units. Confirm no new full-history sync is started by the application release. If queue latency, error rate, historical totals, authentication or UI behavior regresses, restore the previous application deployment and 2 GiB configuration. No data rollback is required for these three source-only optimizations. Any historical financial correction requires its own approved manifest and transaction.

## 11. Deferred production release approval — 20 December 2026

The owner approved deploying the tested application changes after the seven-day Phase 4 observation and final report. The release check starts no earlier than 27 December 2026 at 10:06 UTC (18:06 Philippine time, ten minutes after the planned final collector trigger), and waits for its completion marker and final report. The existing Phase 4 schedule remains independent. The exact tested revision will be preserved locally until the gate passes.

Latest read-only Vercel check at 14:33 UTC showed the accepted deployment `dpl_4vBex5iMkAJDYXvdhuTTcwH2g8pc`, one ready Singapore worker at 2,048 MiB with no scaling override. The instance started at 11:27 UTC, after the Phase 4 opening snapshot, indicating an instance transition requiring investigation during acceptance review. The generic account billing response showed 0.0486/4 CPU hours, 2.6924/360 GB-hours, 3,554/1,000,000 CDN requests, 3,183/1,000,000 function invocations, 0.0154/10 GB origin transfer and 0.0369/100 GB fast data transfer. It does not return the Daemon-specific monthly quota balances. Actual Daemon headroom must be obtained from Vercel or its account dashboard at release time. A theoretical allocation estimate is insufficient to confirm this prerequisite. No plan or allocation change is authorized.

Before deployment, review the completed Phase 4 acceptance criteria, investigate the instance transition and confirm sufficient measured quota headroom for deployment and at least three scheduled hourly financial jobs. If these conditions cannot be confirmed, hold the release and record the specific blocker. Capture read-only aligned-period financial snapshots and inactive statement/transaction identities, prior deployment/worker configuration, current API timing and usage, and exact source/revision identity. Confirm the git remote has not advanced unexpectedly. Rerun isolated tests and the production build if the tested revision or toolchain changed. The application rollback target is the last verified healthy production deployment immediately before release, expected to be `dpl_4vBex5iMkAJDYXvdhuTTcwH2g8pc`; verify it again at the gate. Use the existing project rollback mechanism and verify that the backend, frontend and Daemon resolve to the prior release at the same 2 GiB allocation. No database rollback is required for these optimizations.

After the single approved release, observe at least three consecutive scheduled finance jobs, verify authentication (interactive login requires the owner's session or safe authenticated test access), same-origin endpoints, readiness, Atlas connectivity, product stock/mapping and capital costs, token refresh and historical exclusions. Compare full versus projected dashboard arithmetic on aligned production data, collect measured API timing, MongoDB payload/operation evidence, job CPU/RSS and available platform usage, and browser loading measurements. Label unavailable measurements. If financial accuracy, synchronization reliability or authentication security regresses, roll back promptly and record the result. Update this report and [production acceptance](PRODUCTION-ACCEPTANCE-2026-12-19.md) with time-stamped evidence. No historical replay, record correction, index modification, paid service or scaling change is authorized.
