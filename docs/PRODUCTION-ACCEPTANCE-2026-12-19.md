# RJE SHOP SYSTEM — Production acceptance report

**Date:** 19 December 2026 (Asia/Manila, UTC+08:00)
**Production:** https://rje-sales-management-system.vercel.app
**Deployment:** `dpl_EbWjJcNvpMQugf7AkNEJ1itVdVAk`, commit `092e3f3`
**Acceptance:** The approved targeted correction and deployed recurrence fix passed a subsequent scheduled cloud finance sync and independent seven-day TikTok/Atlas verification. Broader all-history financial acceptance remains conditional on separate review of additional historical candidates and unresolved capital reconciliation.

## 1. Scope and method

The audit used the deployed Vercel project, read-only Atlas queries using the existing authorized database connection, and signed TikTok list/detail requests using the current access token. The workstation's default DNS SRV lookup was refused; public DNS resolution of the Atlas SRV/TXT records allowed authenticated TLS connectivity. Credentials, access tokens, shop IDs, customer details, and transaction identifiers were excluded from this report. No manual jobs, token refresh, webhook registration, historical synchronization, database edits, deployment changes, or hosting-plan changes were initiated during the initial acceptance checks. Existing scheduled cloud jobs continued independently.

The independent TikTok comparison covers the seven completed Philippine business days from 12 December through 18 December inclusive (11 December 16:00 UTC to 18 December 16:00 UTC, exclusive end). Catalog listing was complete, with variant detail sampled on three products. Statement transaction detail was sampled and investigated where differences were found. The stored-data audit covered the entire existing collection for the connected shop, including historical records. Each monetary comparison used integer centavos. The audit observed a live system while its scheduled finance job was processing; timestamps and counts may advance.

## 2. Initial acceptance summary (before targeted correction)

| Area | Result | Evidence / remaining condition |
| --- | --- | --- |
| Production deployment and authentication | Pass | Production login previously confirmed by owner; `/api/ready` previously returned HTTP 200 and direct authenticated Atlas ping succeeded in this audit. |
| Daemon deployment | Pass | One ready, alive production instance in Singapore, running `node worker.js`. |
| Background execution independent of local PC | Pass for observed execution | No local matching Node server/worker process was running. Cloud finance, order and product jobs completed after the Daemon instance started. Continued month-long operation is conditional on hosting quota. |
| TikTok authorization and current token | Pass | Signed authorized-shop request returned the expected PH shop and matching shop cipher. Product, order and finance calls succeeded. |
| Token refresh | Historical evidence; cloud refresh pending | The stored last successful refresh is 12 December 15:39:25 UTC; current access token expiry is 19 December 15:39:22 UTC. No forced refresh during read-only verification. |
| Product catalog | Partial pass | All 176 active source products matched stored active product identities. One sampled variant stock mismatch requires follow-up. |
| Order synchronization | Pass for seven-day source comparison | All 318 upstream order identities present and no stale timestamps or status differences at the same update timestamp. |
| Settlement synchronization | Fail financial acceptance | All seven source statements and amounts matched. Five additional local statement records include two nonzero statements that TikTok now reports as empty. |
| Withdrawals and settlement earnings | Pass for seven-day source comparison | All ten source entries matched amount, type and status. External bank payout confirmation is outside the available evidence. |
| Profit reconciliation | Fail financial acceptance | Integer arithmetic and unique transaction identities passed, but obsolete statement records overstate confirmed totals and hundreds of statements remain unconfirmed. |
| Daemon resource measurements | Partial | Requested memory 2 GiB. Vercel's instance usage metrics returned unavailable; job runtime and heap telemetry were available in MongoDB. |
| Continuous hosting and cost | Conditional | The team is on Hobby, with a finite Daemon memory/CPU quota; commercial use requires a suitable paid plan. |

## 3. Daemon, scheduled jobs and runtime performance

- Daemon `sync-worker`: desired 1, ready 1, alive 1, `sin1` Singapore. Current instance started at 06:55:58 UTC, image matches production deployment, command is `docker-entrypoint.sh node worker.js`, memory request 2,048 MiB, termination grace 30 seconds. No scaling override was reported.
- Local process inspection found zero Node processes matching `worker.js` or `server.js`. The cloud instance resumed a previously interrupted finance job at 06:56:05 UTC, queued orders at 06:56:20 and products at 06:56:35, and renewed the finance job lease. Between read-only snapshots the finance job advanced from 277 statements / 1,353 records to 397 statements / 2,953 records and completed at 07:09:15 UTC. The order and product jobs completed at 07:09:23 and 07:09:24 UTC. This proves execution outside the local workstation.
- Existing logs show 2,822 lifetime synchronization jobs at the first snapshot, with 2,768 completed, 51 failed and three active/queued. This includes jobs from before the Vercel deployment and cannot all be attributed to the Daemon.

| Job | Completed | Failed | Active/queued at first snapshot | Recent completed durations |
| --- | ---: | ---: | ---: | --- |
| Products | 785 | 7 | 1 | 0.7–1.5 seconds for incremental runs with no changed variants |
| Orders | 1,773 | 26 | 1 | 5.7–7.7 seconds, 6 API calls per run and about 160 orders processed |
| Finance | 210 | 18 | 1 | 13.8, 15.8, 17.5 and 35.9 minutes in selected historical runs |

The three observed cloud jobs completed successfully:

| Job | Completion (UTC) | Runtime | API requests | Database records | Processed |
| --- | --- | ---: | ---: | ---: | --- |
| Finance | 07:09:15 | 789.848 s | 3,665 | 3,240 | 436 statements; 3,634 records |
| Orders | 07:09:23 | 5.571 s | 6 | 92 | 163 orders |
| Products | 07:09:24 | 0.888 s | 2 | 0 | 0 changed variants |

The resulting order and product checkpoints continued updating after this initial queue drained. No local server was required. The finance job queued at 06:56 delayed the other jobs for approximately 13 minutes, longer than the five-minute order schedule. At the follow-up inspection the same instance was still ready/alive, with an unchanged start time and last health check at 07:11:53 UTC; local server/worker process count remained zero.

Finance is the throughput bottleneck. Selected completed runs recorded 3,657–4,005 API requests, 443–877 database batches and approximately 25–48 MiB heap increase. Heap delta is application telemetry, not peak container RSS or billed memory. A finance job is processed serially in the shared synchronization queue, delaying order/product jobs. The latest finance log also contained old `running` records from interrupted runs; they should be labeled interrupted or abandoned via a separate approved maintenance operation.

Production function invocations, sampled from the latest 30-minute window: 212 records, 203 HTTP 200, one 204, one 400, three 401, three 403 and one 503. Average elapsed time 1,596 ms, p95 6,372 ms, max 9,582 ms. Average active CPU 33.8 ms, p95 70 ms, max 540 ms. Average peak memory 236.3 MB, p95 245 MB, max 255 MB. These metrics describe HTTP functions, whereas Daemon instance CPU and memory telemetry was unavailable in the CLI. Vercel runtime error groups in the last hour reported 188 Mongoose deprecated `new` option warnings and one redacted `Database unavailable` event; the Daemon-filtered 30-minute log query returned no entries. Database job progress provides independent execution evidence; absence of log entries cannot establish absence of errors.

Token scope includes product, order, finance, authorization and customer service permissions. Current access token was decrypted in process memory and successfully used for read-only calls; no token values were exposed. A historical refresh timestamp establishes prior refresh behavior, while a refresh performed by this specific production Daemon must be observed at the next natural expiry or explicitly authorized.

## 4. Stored financial and identity audit

Snapshot: 262 product variants (243 active, 19 archived), 3,480 orders, 916 settlement statements, 7,206 finance transactions, 607 earnings records, 0 recorded webhook events. All five identity collections had their intended compound unique index and zero duplicate identity groups or excess rows.

| Stored market data | Count |
| --- | ---: |
| Reconciled / awaiting reconciliation statements | 584 / 332 |
| Current / superseded finance transactions | 5,153 / 2,053 |
| Current reconciled / awaiting-cost transactions | 3,904 / 1,249 |
| Successful SETTLE / successful WITHDRAW / failed WITHDRAW | 434 / 171 / 2 |
| SETTLE reconciliation: reconciled / awaiting cost / ambiguous / awaiting transactions | 3 / 330 / 100 / 1 |

Stored all-history PHP totals at the first snapshot:

| Metric | Amount |
| --- | ---: |
| Net settlement (all statement rows) | ₱2,235,119.04 |
| Known capital recorded | ₱1,164,522.54 |
| Stored confirmed profit | ₱265,082.07 |
| Unreconciled amount | ₱777,643.69 |
| Successful SETTLE earnings | ₱1,603,093.16 |
| Successful WITHDRAW earnings | ₱1,603,093.16 |
| Failed withdrawals (reported amount) | ₱4,000.00 |

These are database-reported amounts. In particular the stored all-history net and profit are subject to the stale-record issue below. Matching all-history SETTLE and WITHDRAW amounts do not independently establish receipt of funds in a bank account.

The internal audit found zero inconsistencies in transaction counts against statement rows, transaction sums versus statement net, known capital sums, confirmed profit arithmetic (`net − capital`), confirmed margin basis points, original stored source amounts, missing-cost profit suppression, orphan current transactions, linked reconciled earnings, or repeat successful SETTLE links. This confirms internal consistency of stored data at the snapshot; source reconciliation is a separate check, revealing stale business records despite sound arithmetic and unique indexes.

## 5. Independent comparison against TikTok Shop

The primary signed API comparison used 16 read requests, with complete pagination for the selected catalog and seven-day lists. Additional statement detail reads were used to explain discrepancies.

| Data | TikTok | Atlas | Difference |
| --- | ---: | ---: | --- |
| Active product identities | 176 | 176 | 0 missing, 0 extra; active variants 243 stored; three sample variants matched identity/price/status, one stock difference |
| Orders updated within seven-day window | 318 | 318 matched | 0 missing, 0 stale, 0 same-timestamp status mismatch |
| Statements in source window | 7 | 7 matched; 12 total stored in window | 0 source statements missing, 5 extra stored |
| Net total across seven matching source statements | ₱63,930.96 | ₱63,930.96 | ₱0.00 across matched IDs |
| Successful SETTLE earnings | 7 / ₱63,930.96 | 7 / ₱63,930.96 | ₱0.00 |
| Successful WITHDRAW earnings | 3 / ₱50,659.67 | 3 / ₱50,659.67 | ₱0.00 |
| Source detail transactions sampled (three statements) | 52 | 49 current | 3 missing source transaction identities (zero settlement amount); all matched amounts agree |

### High-priority financial finding: stale statement identities

Two of the five local-only statement records are still reconciled with nonzero amounts. Direct TikTok detail reads for these old statement IDs returned an empty transaction list and a zero total. The current source statements for those same dates contain the same settlement amounts, and overlapping order/type/revenue/settlement rows support the conclusion that the old provider statements were superseded. The other three local-only statements have zero net amount and zero current transactions; their source details also returned zero. Retain historical audit records even when they become economically obsolete.

| Statement date | Obsolete local net | Obsolete local capital | Obsolete local confirmed profit | Old/current source transaction overlap |
| --- | ---: | ---: | ---: | --- |
| 12 December | ₱9,848.89 | ₱7,974.00 | ₱1,874.89 | 16 of 17 rows match current source order/type/revenue/amount; matched net equals full old statement |
| 13 December | ₱5,003.06 | ₱4,014.00 | ₱989.06 | 10 of 13 rows match current source order/type/revenue/amount; matching amounts include offsetting adjustments |
| **Total** | **₱14,851.95** | **₱11,988.00** | **₱2,863.95** | 30 old current transaction rows in scope |

The seven-day Atlas statement net is ₱78,782.91 compared with TikTok's ₱63,930.96. The identified obsolete pair explains the full ₱14,851.95 difference. Stored confirmed profit across the window was ₱9,340.87; removing the obsolete pair's ₱2,863.95 would leave ₱6,476.92 before any remaining missing-cost or zero-amount transaction reconciliation. The three missing zero-settlement transaction identities were absent from Atlas even when looking for superseded rows or another statement. Although their settlement amounts are zero, their order/revenue and capital treatment must still be assessed before confirming final profit.

**Post-job verification at approximately 07:11 UTC:** the existing Daemon's completed finance run naturally imported all three missing source rows. The latest sampled statement now had 12 of 12 current transactions, with zero missing identities; no manual operation was needed. The two reconciled stale records remain, with the same ₱14,851.95 net and ₱2,863.95 confirmed profit impact. The latest seven-day stored confirmed profit increased to ₱12,672.41 after regular reconciliation, so excluding the obsolete pair would yield ₱9,808.46 before any further source/cost corrections. The seven-day statement net remained ₱78,782.91. The completed incremental product job still left one sampled stock discrepancy (TikTok 9, stored 10, last local variant sync at 00:47:07 UTC). This requires catalog freshness investigation; no inventory adjustment was made.

**Financial acceptance remains blocked.** Existing unique indexes prevent duplicate identity keys but cannot prevent two distinct provider statement IDs from representing the same economic payout. The current code refreshes discovered statements and older unresolved records; reconciled statements that disappear from the source list may not be revisited, explaining the observed stale rows. The audit introduced no data changes.

## 6. Hosting cost and operational continuity

The project is currently on Vercel Hobby. The last seven-day CLI usage report (12–19 December) showed 140 CDN requests, 63 function invocations, 0.05 GB-hours of function-provisioned memory, and less than 0.01 CPU-hours and GB of transfer. These counters are the function/CDN billing category; the Daemon instance metric response was unavailable, so actual Daemon consumption or current quota remaining cannot be inferred from them.

Vercel's Daemon beta Hobby quota is 420 GB-hours of provisioned memory and five active CPU-hours per team/month. At the configured 2 GiB, continuous uptime consumes 48 GB-hours per day, reaching the memory quota after 8.75 days from zero usage. The 30-day projected memory consumption is 1,440 GB-hours. A 1 GiB instance would consume 720 GB-hours over 30 days, still above the Hobby quota. Reaching either quota stops Daemons until the next UTC month or an upgrade. Hobby is limited to personal/non-commercial usage; this operational commerce use warrants an appropriate commercial plan. [Daemon pricing and quotas](https://vercel.com/docs/daemons/limits) · [Vercel plan pricing](https://vercel.com/pricing)

Illustrative Pro monthly budget for Singapore, using documented rates of $0.0133/GB-hour memory and $0.160/CPU-hour. At 2 GiB for 30 days, memory is about **$19.15** in metered usage. At 1 GiB, memory would be **$9.58**. CPU costs an additional $0.16 per measured active CPU-hour. Pro's standard $20/month platform fee includes a $20 usage credit; at 2 GiB and 20 active CPU-hours, modeled metered compute is $22.35, so an estimated total before other usage, additional seats, taxes or separate charges is approximately $22.35 if credit applies. Actual Daemon measurements are required for a reliable forecast. Reducing memory requires measuring representative finance imports first. [Singapore Fluid Compute pricing](https://vercel.com/docs/functions/usage-and-pricing) · [Pro pricing and usage credit](https://vercel.com/pricing)

## 7. Recommendations and follow-up acceptance gates

| Priority | Recommendation | Acceptance evidence |
| --- | --- | --- |
| P0 | Correct the two verified obsolete statement identities with a targeted, owner-approved operation. Capture an affected-record backup, obtain existing finance lease, re-read source details immediately before applying correction, preserve corrected-away rows as inactive, recalculate affected statements and linked earnings, and verify resulting net/profit against the source. | Exact statement-level comparison and post-repair zero discrepancy; no deletion or full historical import required for this targeted correction. |
| P0 | Add a statement discovery reconciliation path for missing previously reconciled IDs, using complete provider coverage and confirmed detail responses before marking source corrections. Keep unresolved/ambiguous states until verified. | Regression tests for replaced provider IDs, zero-transaction statements, reassigned transactions and partial page failures; bounded incremental deployment review. |
| P0 | Choose a commercial hosting plan and monitor Daemon quota, spend and liveness. | Proven operation across billing cycle, usage alarms, explicit budget and owner choice. |
| P1 | Investigate the persistent sampled stock discrepancy after completed incremental sync, including whether upstream inventory changes advance product update timestamps. The existing finance run resolved the sampled missing transaction IDs. | All authoritative current records represented, inventory within sync SLA, no inaccurate profit. |
| P1 | Observe one complete natural token refresh in the production Daemon, or approve a controlled refresh after active jobs end. | New `lastRefreshedAt` and expiry, successful signed read using new token, no reauthorization or concurrent refresh failure. |
| P1 | Reduce repeated historical reconciliation and head-of-line blocking between settlement, product and order jobs. Queue priorities or independent workers should be evaluated with rate limits and shop leases; keep checkpoint, idempotency and historical cost semantics. | Freshness and p95 runtime targets for each job type, predictable API budget, interruption recovery. |
| P1 | Add Daemon heartbeat/status telemetry (safe process health, rolling job duration, queue age, upstream errors, lease lag), liveness probe and graceful SIGTERM draining. Review older orphaned running sync logs and deprecated Mongoose options. | Reliable health and measured CPU/RSS, clean restart recovery with valid leases, categorized logs. |
| P1 | Keep incomplete capital costs and ambiguous earnings visible; reconcile with source and approved historical cost data. | Every reported confirmed profit has complete source/COGS evidence; 332 unresolved statements and 100 ambiguous SETTLE entries reviewed. |
| P2 | Validate actual signed TikTok webhook deliveries with provider configuration approved separately; no events are currently stored and automatic registration is disabled. | Signed event arrival and idempotent handling, plus routine polling fallback. |
| P2 | Complete historical credential rotation and Atlas backup/restore rehearsal from security audit. | Least-privilege production roles, verified backup restoration, preservation/migration of encryption key. |

Production acceptance of financial totals requires the outstanding source discrepancies to be resolved. Token refresh testing, targeted production repair, full historical synchronization, hosting upgrades, and worker changes require separate authorization before execution.

## 8. Reconciliation dry run and stabilization update

At 07:48 UTC the exact two obsolete identities were independently reverified against complete, explicit empty-zero TikTok details. An encrypted local backup of the two statements, 30 transactions and two earnings was created and its integrity and decryptability verified. The scope and exact record manifest, seven-day/all-history financial projections, and product margin changes are included in the [targeted reconciliation dry run](FINANCIAL-RECONCILIATION-DRY-RUN-2026-12-19.md). The expected seven-day net settlement is ₱63,930.96; the approved-scope delta would be −₱14,851.95 net, −₱11,988.00 recorded capital and −₱2,863.95 confirmed profit. Two ambiguous earnings would be reconciled to their unique replacement statement, and 20 product margins change across 22 recomputed variant metrics. These remain read-only projections pending final approval.

The local prevention implementation uses atomic supersession and a preserved historical snapshot only after a covered statement list omits the prior identity and the source detail confirms zero and no transactions. It excludes inactive statements in dashboard, finance, pricing and product aggregates, guards against partial lists and invalid detail, and supports reinstatement on an authoritative complete republished statement. All 229 isolated backend tests passed, including replica-set rollback, idempotence, replacement and re-publication tests. Nothing has been deployed as part of this dry-run phase.

The latest targeted stock read confirmed SKU suffix `349579` is 9 at TikTok and 10 in Atlas. The product's last upstream change timestamp still reads 6 December, and one unit was ordered after the last local variant sync. The Daemon was still ready at 07:53 UTC, with the same instance start time; actual instance usage metrics remained unavailable. The active token continued to work, but the production Daemon's next natural refresh has yet to occur (access expiry 15:39 UTC). No forced refresh was executed.

## 9. Approved production targeted correction

At 12:09 UTC, after the routine finance synchronization finished and no conflicting job remained active, all 34 exact approved record documents were revalidated against the authenticated encrypted dry-run backup and live signed TikTok responses. A new encrypted prewrite backup was verified, then a single majority-write Atlas transaction retired two approved statements, marked 30 approved historical finance rows inactive, and reconciled two affected earnings. The transaction verified the exact ₱14,851.95 net, ₱11,988.00 capital and ₱2,863.95 confirmed-profit correction, along with all 22 approved product metric deltas, before commit. No unrelated financial records or product/inventory data were modified by the repair. Actual seven-day totals now match TikTok net settlement: ₱63,930.96, recorded capital ₱51,802.50, confirmed profit ₱9,808.46, and confirmed margin 18.25%. The ₱2,320.00 difference from net less all recorded capital belongs to unconfirmed net ₱10,206.00 minus known capital ₱7,886.00; it is excluded from confirmed profit. The margin denominator is reconciled net settlement ₱53,724.96. Full before/after totals, backup and rollback procedure are in the [reconciliation report](FINANCIAL-RECONCILIATION-DRY-RUN-2026-12-19.md).

The pre-deployment audit also found 149 additional omitted historical candidates due to the widened earnings lookback; 12 sampled candidates were explicitly empty and zero-value. These were outside the current incremental correction window, and none were modified. The tested recurrence fix now confines automatic retirement to the normal checkpoint-overlap window or an explicit non-full date range. Source listing may still be widened for earnings reconciliation, but historical corrections outside the requested range require separate review. The full backend suite passed all 230 tests, including the added historical-scope safeguard; six frontend unit tests and the production Vite build passed. No full historical synchronization was initiated.

## 10. Production recurrence deployment and post-sync acceptance

The owner-approved recurrence fix was pushed as commit `4240bd0` and deployed successfully as `dpl_DPGvFEgoftDMmRVfndTFqx3jqw4r`. The replacement Singapore Daemon instance started at 12:11:42 UTC, reported one desired/ready/alive instance and 2,048 MiB requested memory, and remained on the same deployment after processing the next scheduled queue. No local Node server/worker was running. Live `/api/health` and `/api/ready` returned 200; unauthenticated `/api/auth/me` returned 401 with the exact allowed production origin. Vercel instance CPU/RAM usage metrics continued to report unavailable; the runtime error query during the subsequent run reported only existing Mongoose `new` option deprecation warnings.

| Post-deployment scheduled job | Completed UTC | Duration | Evidence |
| --- | --- | ---: | --- |
| Orders | 12:12:10 | 5.137 s | 167 processed, `forceFull=false` |
| Products | 12:12:19 | 0.613 s | 0 changed variants, `forceFull=false` |
| Finance | 12:25:20 | 765.587 s | 435 statements, 3,641 transactions, 3,655 API requests, 436 database batches, 3,220 database records, 106 reconciled statements, 0 additional supersessions and 0 unverified missing statements |
| Subsequent orders | 12:25:26 | 4.984 s | Completed after the finance job |

The finance run operated in incremental mode with range 17 December 11:56:07 UTC to 19 December 12:12:35 UTC. The previous full finance checkpoint remained unchanged at 19 December 00:29:34 UTC. No manual or full historical job was initiated. The two retired statements and their 30 inactive transaction flags remained stable at every monitored interval. Valid replacement earnings temporarily entered the existing awaiting-cost state during normal source import and returned to reconciled with the same replacement links after the final reconciliation step.

Independent post-sync verification passed:

- Both prewrite backup recoverability and exact historical statement amounts were verified. Both superseded statements remained inactive with one preserved supersession-history entry each, and the 30 original transactions were still stored and inactive with unchanged original financial fields. Across the database, only the two approved statements were inactive. Both earnings remained correctly reconciled to the legitimate replacement IDs.
- Duplicate identity groups were zero across product mappings, orders, statements, finance transactions, and earnings. Internal arithmetic errors were zero for active statement counts/net/capital, confirmed profit and margin, missing-cost profit suppression, transaction profit and orphan current transactions.
- All 22 affected product aggregate results were identical when explicitly excluding the obsolete statement IDs again, confirming that the revised active-record calculations already excluded them.
- Complete signed source discovery again returned seven relevant TikTok statements totaling ₱63,930.96. Each matched the stored current settlement amount. Both obsolete detail responses remained explicitly empty/zero.
- The active seven-day window was unchanged after the subsequent finance sync: 10 active statements (including three out-of-scope zero-value rows), net ₱63,930.96, recorded capital ₱51,802.50, confirmed profit ₱9,808.46 and confirmed margin 18.25%. The denominator is reconciled net ₱53,724.96, and reconciled capital is ₱43,916.50. The remaining ₱2,320 difference is unconfirmed statement net ₱10,206.00 less known capital ₱7,886.00. That residual remains excluded from confirmed profit.

**Targeted correction and recurrence prevention: PASS.** No additional statement was automatically retired during the deployment verification. The 149 other historical candidates warrant separate owner review and a new dry-run approval, rather than an unrequested history-wide repair. The sampled stock discrepancy, natural cloud token refresh (access expiry 15:39 UTC), missing capital and hosting-plan continuity remain follow-up items. No forced refresh or unrelated write was performed.

Application rollback, if separately authorized, can use Vercel's previous deployment `dpl_EbWjJcNvpMQugf7AkNEJ1itVdVAk` (commit `092e3f3`). Retain corrected data during that application rollback; the old application sums zeroed statement values and inactive transaction rows remain excluded, although recurrence prevention would be unavailable. The exact transactional data rollback procedure and verified prewrite backup are in the [reconciliation report](FINANCIAL-RECONCILIATION-DRY-RUN-2026-12-19.md). No rollback was needed.

## Phase 2 production stabilization (19 December 2026)

### Historical financial audit

Read-only signed TikTok API discovery returned 435 distinct statement identities. All 149 additional current Atlas candidates were absent from discovery and individually returned zero transactions, explicit count zero, zero total settlement and no continuation token. Their statement dates span 15 May 2025 through 11 December 2026. All are locally marked reconciled. The private record manifest is retained at `.vercel/reconciliation/phase2-historical-audit.json` (ignored by Git). No historical production writes, manual job, or historical synchronization were initiated.

A second independent discovery traversed five pages to the final empty continuation token, found the same 435 identities, and rediscovered none of the 149 candidates. The list response did not advertise a total count. Each candidate detail provided its own explicit zero count.

| Measure | Stored active amount | Potential reduction if approved |
| --- | ---: | ---: |
| Statements | 149 | 149 |
| Finance transactions | 1,504 | 1,504 |
| Net settlement | ₱626,227.16 | ₱626,227.16 |
| Recorded capital | ₱497,777.02 | ₱497,777.02 |
| Confirmed profit | ₱128,450.14 | ₱128,450.14 |
| Unconfirmed net less known capital | ₱0.00 | ₱0.00 |

Independent sums of the 1,504 active transaction rows agree exactly with the statement totals. There are 1,374 distinct affected order identities and 1,371 also appear in other active statements. No existing earning record directly references the 149 statement document IDs. The three orders without other active statement transactions each have zero local net, capital and profit. Signed order-finance reads for all three succeeded, each returned one SKU transaction without a statement identity. They contribute ₱0.00 to the proposed removal. Shared order identity alone cannot establish that all replacements are financially complete. Match authoritative replacement statements, adjustments and earnings without inferring a replacement from order overlap alone. The amounts above describe the gross removal of the obsolete active rows; final account and product metrics require a separately approved, revalidated transaction and source-to-replacement reconciliation. The previous seven-day repair is outside this historical candidate period.

Before any historical write, verify the current candidate manifest and TikTok detail responses again, identify affected product variants and earning links, reconcile replacement amounts, prepare an encrypted recoverable backup, prevent conflicting worker jobs, and obtain approval for the exact new proposed change. Retain statement history and transaction identities, then verify all active totals and margin denominators after any approved repair.

### Inventory freshness and dashboard transparency

The existing catalog search filters by product modification timestamp. TikTok stock can change without modifying that timestamp. A new signed product detail read confirmed the sampled variant (SKU suffix 349579) still shows 9 units in TikTok and 10 in Atlas, with the upstream update timestamp unchanged at 6 December 07:00:35 UTC. The local fix rotates through up to 25 known active product identities per incremental catalog job and reads their authoritative product detail independently of search results. A persistent shop cursor wraps around the catalog. At the observed 176 active products and 15-minute interval, a complete sweep requires eight successful incremental runs (nominally two hours, subject to queue delays and API availability). Full catalog sync continues refreshing the entire catalog. Supplemental reads update only changed, known quantities on existing active variants, preserve product cost and other mapping fields, skip unknown inventory, and advance the cursor only on success. No production deployment has occurred for this change.

The local dashboard exposes reconciled net settlement, reconciled capital, pending statement count and net amount, pending recorded capital, and transaction-level unreconciled amount. Unconfirmed net less recorded capital is explicitly separate from confirmed profit. The confirmed margin denominator remains reconciled net settlement; the previous correction example yields ₱9,808.46 / ₱53,724.96 = 18.25% after existing basis-point truncation. The pending statement residual is ₱10,206.00 − ₱7,886.00 = ₱2,320.00; the transaction-level amount of ₱38.17 is a distinct missing-cost measure. These fields leave the existing calculation and authentication contracts intact.

### Daemon and performance

At 12:53 UTC, production deployment `dpl_DPGvFEgoftDMmRVfndTFqx3jqw4r` had one ready and alive Singapore worker, same instance start at 12:11:42 UTC, requesting 2048 MiB. All 14 inspected jobs since 12:10 UTC were completed. Nine order jobs took approximately 3.96–5.96 seconds; four product jobs took 0.54–0.61 seconds, with two API requests each; the finance job took 765.587 seconds (12 min 45.6 sec), 3,655 API requests, 436 database batches and 3,220 database-record operations. Its reported heap delta was about 8.6 MB, which is process heap growth over a job. Instance inspection returned `metrics_unavailable`; peak RSS and billed CPU usage could not be measured.

The old unmatched settlement earning causes discovery to widen to April 2025 despite an incremental checkpoint. The finance loop imports the widened statement set and requests order-level finance detail, repeatedly covering historical work. Prioritize separate discovery and detail-refresh windows with explicit retry eligibility on changed order/cost/earning/source evidence, bounded retries and metrics for provider latency, queue delay and peak RSS. Preserve statement supersession and reconciliation safeguards. Benchmark on sanitized fixtures before any production rollout; no finance algorithm changes were included in this phase.

Vercel's account usage output for 12–19 December reported 0.01 active CPU hours, 0.8 GB-hours provisioned memory, 1,094 CDN requests and 1,000 function invocations. These project totals may lag and do not establish Daemon-specific peak memory or CPU. The current Hobby Daemon beta quota is 420 GB-hours and 5 active CPU hours per month per team according to [Daemon limits](https://vercel.com/docs/daemons/limits). Continuous 2 GiB allocation consumes 1,440 GB-hours per 30 days and exhausts the memory quota after about 8.75 days from zero. A 1 GiB instance would still use 720 GB-hours. On Pro, assuming 30 days and 20 active CPU hours, Singapore rate estimates are US$19.15 memory plus US$3.20 CPU at 2 GiB, or US$9.58 memory plus US$3.20 CPU at 1 GiB, before plan credits, other usage and taxes. See [regional rates](https://vercel.com/docs/functions/usage-and-pricing) and [plan pricing](https://vercel.com/pricing). Pro starts at US$20/month; validate the actual account quote, workload peak RSS and commercial plan requirements before changing size or plan. No resource or plan changes were made.

### Natural token refresh and release gates

The production token was valid during this audit. Its existing last successful refresh was 12 December 15:39:25 UTC and access expiry is 19 December 15:39:22 UTC (23:39 Philippine time). The running API client checks a five-minute expiry buffer, so the next scheduled provider job around that boundary should naturally refresh it. Natural refresh by this deployment remains pending. After the boundary, inspect `lastRefreshedAt` and the new expiration using a read-only query, confirm the same Daemon remains healthy and a subsequent scheduled job completed, and make a signed read using the newly stored token. No forced refresh was initiated.

Phase 2 release requires separate owner approval for the local stock and dashboard deployment. Historical production changes require a separate record-level approval after revalidation and backup preparation. Deploying the local changes does not extend the historical reconciliation scope. Verify the live dashboard and the sampled stock during the first complete sweep after an approved release.

Local validation passed all 232 backend regression tests (isolated MongoDB replica set, including stock-only changes, cursor rotation and pending profit breakdown), six frontend unit tests, Vite production build, and 35 mocked browser tests. The browser suite covered both themes at 375, 650, 768, 1024 and 1440px, dashboard reconciliation labels, accessibility, authentication layout and responsive overflow. No production writes were used for the tests.

## Approved Phase 2 production release

Owner approved deployment of the stock synchronization and dashboard transparency fixes only. Git commit `3e66b41` was pushed to main and Vercel deployment `dpl_4HXyygkQmPECSuRRzXS2vt8k4YgP` became ready on 19 December 2026 at approximately 13:04 UTC. The previous production deployment was `dpl_DPGvFEgoftDMmRVfndTFqx3jqw4r` (commit `4240bd0`).

| Live check | Result |
| --- | --- |
| Frontend root and dashboard SPA route | HTTP 200, CSP present |
| Production frontend bundle | All four new financial labels present, same-origin API |
| Backend health and Atlas readiness | HTTP 200 for both |
| Protected authentication and dashboard routes | Anonymous requests correctly HTTP 401 |
| Login origin validation | Exact production origin accepted, missing credentials HTTP 400; unrelated origin HTTP 403 |
| Authenticated dashboard | Owner confirmed login works and financial breakdown displays correctly in Light and Dark modes |
| Daemon | One ready/alive Singapore instance, started 13:04:18 UTC, 2048 MiB |

The first scheduled product job completed at 13:04:58 UTC (3.919 seconds, 27 API calls, one database batch and two stock record updates). All 262 stored product mapping identity/capital-field hashes and the specific sampled variant's mapping/capital hash were unchanged. At 13:05 UTC the sample remained 10 locally versus 9 at TikTok and was 150 positions ahead of the current stock cursor. Subsequent scheduled cycles will reach it without a manual sync.

At 13:13 UTC the aggregate mapping hash differed from the pre-release hash but the sampled variant hash remained identical. Read-only investigation identified a separate manual capital-cost history record at 13:09:06 UTC and historical override at 13:09:44 UTC on SKU suffix 334859, with PHP 26.00 cost. Both first stock-only updates had unchanged historic capital effective dates. Product mapping count remained 262. This separate user-level cost activity must be distinguished from the stock-refresh operations and any historical dry-run revalidation.

The startup finance job first failed at 13:11:54 UTC on TikTok order-finance API code `2000012499` (HTTP 200 with provider error code), after 1,450 API calls and 403.804 seconds. The existing job retry logic resumed it at 13:12:00 UTC after the queued order job completed. Both attempts remained incremental and the requested full-history flag was false. The error code alone does not establish a rate-limit cause. Additional historical source audit reads were completed; no manual synchronization was requested.

The retry completed successfully at 13:25:12 UTC in 792.198 seconds, with 3,654 API calls, 437 database batches and 3,222 record operations. Queued order and product jobs then completed at 13:25:19 and 13:25:25 UTC respectively; the second stock rotation performed 27 API requests and three stock updates in 4.824 seconds. At 13:25:46 UTC the complete encrypted historical backup was authenticated and compared with the live database: all 149 statement, 1,504 transaction and 98 earnings documents matched byte-equivalent BSON Extended JSON exactly (1,751 of 1,751), after the ordinary finance job completed.

Independent Atlas computation for the 12–18 December Philippine date range at 13:23 UTC confirmed net ₱63,930.96, confirmed profit ₱9,808.46, reconciled net ₱53,724.96, reconciled capital ₱43,916.50, confirmed margin 18.25%, pending net ₱10,206.00, pending known capital ₱7,886.00, unconfirmed residual ₱2,320.00 and transaction-level unreconciled amount ₱38.17. The production frontend serves the corresponding new labels; owner verified both themes in the authenticated dashboard.

The independent pre-release Atlas snapshot recorded 149 current historical statements and 1,504 associated active finance transactions. At the first post-release read, exact document hashes were unchanged for both sets, and the last full finance checkpoint remained 19 December 00:29:34 UTC.

## Historical dry-run results after Phase 2 deployment

The additional read-only [historical dry-run report](FINANCIAL-RECONCILIATION-HISTORICAL-DRY-RUN-2026-12-19.md) describes the exact proposed 149 statement, 1,504 transaction and 98 earnings document changes. All 149 obsolete details remain explicitly empty and all 110 order-linked replacement statement candidates matched official detail identities and amounts. All 98 affected ambiguous earnings match the source and have one verified surviving statement; reclassification would confirm ₱128,667.98 of earnings profit. The proposed reduction in active statement profit is ₱128,450.14. The two measures represent separate statement and earnings views. 138 product variant metrics would change, including 54 confirmed margins. An authenticated local encrypted backup of 1,751 exact documents was generated and recovered successfully. No affected historical record has been edited, and no full historical synchronization was initiated. The proposal requires its own approval, source/version revalidation and guarded transaction.

## Final cloud verification (20 December 2026)

**Stock-only synchronization and natural cloud token refresh passed.** At 14:49:25 UTC on 19 December (22:49 Philippine time), a scheduled product job updated the sampled SKU from 10 to 9 units while its TikTok product modification timestamp remained 6 December 07:00:35 UTC. The job completed in 4.047 seconds, with 27 provider requests and one database record operation. An independent signed product read at 01:49 UTC on 20 December confirmed TikTok and Atlas both still showed 9. The sample's capital/mapping identity hash matched its pre-release hash. All 262 mapping identities/capital fields matched the post-manual-cost-edit baseline.

The access token was naturally renewed at 15:34:25.358 UTC on 19 December, 4 minutes 57 seconds before its previous expiration, during a scheduled order job that began at 15:34:25.235 UTC and completed at 15:34:30.265 UTC. A subsequent scheduled product job and order jobs completed successfully. New expiry is 26 December 15:34:25 UTC. An independent signed TikTok read using the stored renewed token succeeded on 20 December. No local token refresh or reauthorization was initiated.

At 01:49 UTC the production Daemon remained ready with one live instance in Singapore on the approved deployment. Its instance had restarted at 19:59:14 UTC on 19 December; the cause is unverified. Subsequent jobs continued normally. Scheduled-job history since deployment contains 119 completed order jobs and 52 completed product jobs, with no failures in either group. Of 13 finance jobs, 12 completed and one failed after four attempts with a TikTok busy/rate-limit error. Six finance jobs required retries. The three most recent successful finance jobs completed in 675–727 seconds, with 3,655–3,672 provider calls each. This confirms automatic recovery while identifying finance request volume and retries as continuing optimization priorities.

The 12–18 December Philippine date-range figures advanced after a separately recorded ₱26.00 historical cost override and subsequent reconciliation. The latest active net remains ₱63,930.96, recorded and reconciled capital is ₱51,828.50, confirmed profit is ₱12,102.46, confirmed margin is 18.93%, and all ten active statements are reconciled. Pending net, known capital, residual and transaction-level unreconciled amount are now zero. The ₱2,294.00 confirmed-profit increase equals the previously unconfirmed ₱2,320.00 residual less the newly recorded ₱26.00 cost.

All 149 historical statements, 1,504 associated transactions and 98 proposed earnings changes were re-read at 01:49:12 UTC and matched all 1,751 authenticated backup documents exactly. No full historical finance job was requested and the last full-finance checkpoint remained 19 December 00:29:34 UTC. The [historical dry-run report](FINANCIAL-RECONCILIATION-HISTORICAL-DRY-RUN-2026-12-19.md) remains subject to separate approval, including the unmatched ₱1,207.00 platform reimbursement and version revalidation immediately before any write.

## Phase 3 — Final historical dry run and local synchronization optimization

The 20 December read-only source audit independently reverified all 149 obsolete statements, 110 order-linked replacement statements, 98 affected earnings and adjustment evidence. The obsolete ₱1,207.00 platform reimbursement is explicitly zero payable and settled at source, with no matching credit or reversal among 60 nearby official ledger entries and no replacement in 49 nearby complete statement detail sets. Its original historical row remains recoverable. The proposed correction removes it from active settlement profit without inventing a payment, reversal or replacement. Cash receipt/reversal remains unverified. The [final historical dry run](FINANCIAL-RECONCILIATION-HISTORICAL-DRY-RUN-2026-12-19.md#phase-3-final-dry-run--20-december-2026) records the source evidence, 1,751 exact proposed changes, updated 138 variant metrics (57 margin changes), encrypted backup and rollback plan. At 02:07 UTC every one of the 1,751 documents matched its recovered encrypted snapshot.

### Finance failure investigation

The failed 19 December scheduled job was created at 18:04:24 UTC and exhausted four attempts at 18:39:53 UTC. All four attempts reported the generic TikTok busy/rate-limit error; the final attempt ran 887.055 seconds, issued 4,287 provider requests and performed 403 database batches/2,672 record operations. Attempt logs since deployment showed 12 completed finance attempts and 14 failed attempts (12 busy/rate-limit outcomes and two provider code 2000012499 outcomes). The previous job error handler did not retain HTTP/provider codes for the final exhausted retry, so a numeric API throttle quota or exact distinction between HTTP 429 and transient 5xx cannot be established from those records. No specific database timeout or write error was identified. The repeated broad historical lookup and associated order-level requests are a demonstrated source of excessive work. [TikTok order finance API reference](https://partner.tiktokshop.com/docv2/page/get-transactions-by-order), [TikTok common API errors](https://partner.tiktokshop.com/docv2/page/678e3a45786253031531b942).

Code review identified repeated statement record lookups, unconditional retry-marker updates and an authenticated shop-token read per provider request. The optimized path batches statement metadata, avoids unchanged retry-marker writes and reduces provider calls and corresponding token reads. The existing short, statement-aware order-finance cache and 20-second request timeout remain in effect. Production Atlas query profiling and exact CPU/memory metrics were unavailable, so the local measured operation counts are evidence of reduced work rather than a quantified Atlas latency diagnosis.

The tested local changes retain full list discovery and pagination, the two-day incremental overlap, and explicit/manual and periodic full refresh behavior. Ordinary scheduled incremental runs revisit older unchanged reconciled statements within 24 hours, and older unresolved statements within six hours. New/republished statements, changes to listed amount/date/payment status, recently changed cost snapshots, arrived orders, failed/mismatched details and the current overlap remain eligible immediately. Completed statements are skipped on a retry of the same scheduled job if the source summary is unchanged. Old omitted statements outside the authorized incremental retirement window remain untouched during scheduled increments.

Statement detail collection validates complete pagination, currency, total counts, duplicate identities and authoritative monetary totals before committing statement and transaction changes in a single Atlas replica-set transaction. Interrupted corrections mark previously confirmed profit pending while keeping the preceding monetary snapshot intact; no first-page or partial-batch transaction rows are published. The transaction checks the owned finance lease and order cost input snapshots. Existing earnings refresh and product calculations continue using confirmed current data. Historical cost edits invalidate the completion timestamp to prompt re-reconciliation. Rate-limited and server-busy responses now retain sanitized provider/HTTP codes and a retry interval, and retryable transport failures use bounded request retries. Existing non-retryable message delivery and token-refresh behavior are preserved. Concurrency remains capped at three requests; increasing it would risk additional throttling without an observed provider quota.

### Local performance and measured resources

The local benchmark uses 500 synthetic orders, 50 statements and a two-millisecond mocked provider latency with disposable MongoDB. The matched broad-versus-bounded comparison uses the new transactional publication logic in both paths, isolating the effect of incremental selection. The existing pre-change 10-order cold-cache benchmark also ran independently. See [machine-readable benchmark output](../sales-system/docs/tiktok-sync-benchmark.json).

| Historical repeat (50 statements) | Broad | Bounded scheduled |
| --- | ---: | ---: |
| Statement details processed | 50 | 1 |
| API requests | 552 | 13 |
| MongoDB operations | 1,272 | 47 |
| Wall time | 4,788 ms | 143 ms |
| Process CPU time | 1,640 ms | 63 ms |
| Sampled process peak RSS | 121,966,592 bytes | 122,941,440 bytes |

The benchmark retained all 500 active finance transaction identities. API requests fell 97.6%, database operations 96.3% and elapsed time 97.0% under the synthetic workload. The cold 10-order fixture took 140 ms before and 145 ms after; transactional publication adds a small cost when all statements require detail refresh. These local results establish correctness and relative performance only. The prior production job-level success rate was 12/13 (92.3%), while 12/26 logged finance attempts completed (46.2%) at the Phase 3 observation time. After an authorized release, compare live job completion rate, failures, provider calls, duration and sampled RSS/CPU over a full refresh cycle. The production after-change success rate is unverified until deployment.

At 02:07 UTC the existing production Daemon remained alive with a 2 GiB request in Singapore; instance-level usage returned `metrics_unavailable`. Account output for 13–20 December shows 0.02 active CPU hours, 1.4 GB-hours of provisioned memory, 1,854 CDN requests and 1,723 function invocations; these totals do not isolate the Daemon. Local per-job telemetry now includes process CPU time and sampled peak RSS for successful and failed jobs. A 1 GiB instance could halve continuous memory allocation from 1,440 to 720 GB-hours per 30 days, but actual production RSS must be observed over full finance/catalog jobs before reducing resources. The Hobby Daemon beta allowances of 420 GB-hours and five CPU hours still cannot support continuous 1 GiB operation for the full month. Singapore Pro rates imply about US$9.58/month for 1 GiB or US$19.15/month for 2 GiB provisioned memory, plus US$0.160/active CPU hour, plan credits and other charges. No plan or size change has been made. [Daemon limits](https://vercel.com/docs/daemons/limits), [regional usage pricing](https://vercel.com/docs/functions/usage-and-pricing).

Phase 3 deployment and historical database repair require separate owner approvals. No production write, additional deployment, or full historical synchronization was initiated.

Final local validation passed 236 backend tests, six frontend unit tests, 35 mocked browser tests and the Vite production build. The backend tests cover transaction rollback, partial page rejection, conflicting duplicates, authoritative amount mismatch, resumed scheduled jobs, old-source change detection, historical cost invalidation, rate-limit metadata, authentication, CSRF, authorization, automatic token refresh and inventory rotation.

## Approved Phase 3A correction

The owner authorized the targeted historical reconciliation and the separately tested deployment. At 02:27 UTC on 20 December 2026, the guarded Atlas transaction completed with all 1,751 exact approved documents, a recoverable encrypted prewrite backup, complete locked source revalidation and transactional verification of 138 product variant metrics including 57 confirmed margin changes. The actual totals exactly matched the approved projection: net ₱1,603,093.16, recorded capital ₱664,119.52, confirmed profit ₱142,362.67, reconciled net denominator ₱699,429.19 and confirmed margin 20.35%. The obsolete ₱1,207.00 reimbursement was excluded from current profit while retaining its historical source and monetary values. No replacement or cash reversal was invented. All three synchronization leases were released after successful postcommit verification. See [executed historical repair and rollback procedure](FINANCIAL-RECONCILIATION-HISTORICAL-DRY-RUN-2026-12-19.md#approved-phase-3a-execution--20-december-2026).

## Approved Phase 3B release

Git commit `72c4448` was pushed only after the historical transaction passed. Production deployment `dpl_4vBex5iMkAJDYXvdhuTTcwH2g8pc` became ready at 02:29 UTC on 20 December; the Vercel build took 21 seconds. The current production alias is unchanged. One Singapore Daemon started at 02:29:13.991 UTC with the existing 2048 MiB allocation. No hosting plan or scale override was changed.

Live verification at 02:30 UTC returned HTTP 200 on frontend root/dashboard, backend health and Atlas readiness. Anonymous protected routes returned 401; same-origin malformed login returned 400 and unrelated-origin login returned 403, with the expected explicit production origin and CSP. Independent read-only Atlas/provider checks confirmed all 149 retired statements and 1,504 inactive transactions retained their historical values, all 98 earnings links were reconciled, zero duplicate finance transaction identities, sampled inventory 9 in both systems and the exact approved post-repair financial totals. The full finance checkpoint remained 19 December 00:29:34 UTC. The first scheduled product and order jobs completed and the first finance job began at 02:30:06 UTC. Three consecutive scheduled finance completions with the new resource telemetry are the remaining live acceptance gate.

The first finance job completed at 02:30:13 UTC, with no retry or explicit full flag. It discovered 436 statements, processed two, skipped 434 and recorded zero supersessions. The job consumed 27 provider requests, four tracked bulk database batches, 21 record operations, 6.270 seconds elapsed, 491 ms process CPU and 131,272,704 bytes sampled peak RSS (about 125.2 MiB). The source's new ordinary statement increased active net settlement by ₱128.47, recorded capital by ₱105.00 and confirmed profit by ₱23.47 to ₱1,603,221.63 net and ₱142,386.14 confirmed profit at 20.35% confirmed margin. This is independent routine source activity after the approved repair. All retired records and 98 earnings links remained verified; no obsolete identity was reactivated. The incremental checkpoint advanced to 02:30:07 UTC while the full checkpoint stayed unchanged.

The owner confirmed successful authenticated login and normal dashboard and financial-page rendering after the Phase 3B release.

A separately queued explicit-date finance job from 19 December 16:00 UTC to the current time started at 02:34:26 UTC and completed at 02:46:48 UTC on its first attempt; this was outside the assistant's scheduled-job monitoring actions and its full-history flag was false. The explicit/manual path continued to refresh the broad historical earnings lookback, with 3,657 API calls, 442 tracked database batches, 3,322 record operations, 741.423 seconds elapsed, 34.580 seconds process CPU and 143,183,872 bytes sampled peak RSS. Some affected earnings temporarily became awaiting-cost during their replacement statement refresh. All 98 returned to the verified reconciled links at completion, with 149 retired statements and 1,504 inactive transactions unchanged. The latest source statement moved to pending reconciliation as fresh source transactions arrived, bringing net settlement to ₱1,603,259.16 and confirmed profit back to ₱142,362.67. This ordinary source revision did not change the historical correction. The separate explicit-date job is excluded from the scheduled incremental acceptance count. Its broader request cost remains a follow-up optimization opportunity.

The second consecutive scheduled finance job completed at 03:29:29 UTC on its first attempt. It discovered 436 statements, processed two and skipped 434, with zero supersessions and zero unverified missing statements. It used 32 API requests, four tracked bulk database batches, 29 record operations, 7.844 seconds elapsed, 365 ms process CPU and 136,712,192 bytes sampled peak RSS (about 130.4 MiB). All 149 statement histories, 1,504 inactive transaction histories and 98 reconciled earning links remained intact, and the full-history checkpoint was unchanged.

### Final Phase 3 production acceptance — PASS

All three consecutive naturally scheduled finance jobs completed on their first attempts. The third finished at 04:29:34 UTC (12:29 Philippine time). Each job discovered 436 statements, processed two, skipped 434, and reported zero supersessions and zero unverified missing statements. The full history flag remained false.

| Scheduled completion (UTC) | API requests | Tracked bulk batches | Tracked record operations | Duration | Process CPU | Sampled peak RSS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 02:30:13 | 27 | 4 | 21 | 6.270 s | 491 ms | 125.2 MiB |
| 03:29:29 | 32 | 4 | 29 | 7.844 s | 365 ms | 130.4 MiB |
| 04:29:34 | 34 | 4 | 30 | 6.476 s | 476 ms | 130.5 MiB |
| Average | 31 | 4 | 26.7 | 6.863 s | 444 ms | 128.7 MiB |

The final successful finance job immediately before deployment completed at 02:15:09 UTC and required 3,660 API requests, 436 tracked bulk batches, 3,221 record operations and 682.806 seconds on its second attempt. The new three-job average reduces API requests by 99.15%, recorded database batches by 99.08% and elapsed time by approximately 99.0% against that baseline. All three scheduled jobs succeeded (100% in the observed sample, compared with the prior 12/13 accepted scheduled jobs). This observation covers ordinary incrementals. Older statements become eligible on their six-hour or 24-hour cadence, and the periodic full-refresh workload can be heavier. The existing explicit-date manual run also remains substantially heavier.

Process CPU time across the three jobs was 1.332 seconds over 20.590 seconds of elapsed job time, approximately 6.5% of one CPU during the measured jobs. Peak sampled process RSS was 130.5 MiB, about 6.4% of the 2 GiB allocation; the separately queued explicit-date job peaked at 136.6 MiB. These are process-level telemetry and exclude unobserved peaks, platform overhead and billing-specific measurement. Vercel instance usage returned `metrics_unavailable`. The same Daemon instance remained ready and alive at 04:33 UTC from its 02:29:13 UTC start, in Singapore with 2048 MiB and no scaling override. The owner instructed retention of the current allocation. No change to memory, region or plan was made.

At 04:33:14 UTC the final signed API and read-only Atlas checks verified all 138 product variant metric results against the committed repair, all 149 retired statements and 1,504 inactive original transactions, all 98 verified earnings links, and zero duplicate identity groups across statements, finance transactions, earnings, orders and product mappings. The original ₱1,207.00 reimbursement remained explicitly zero, settled and zero payable in the official source. The stock sample remained 9 on both systems with its original PHP 45.00 capital cost and unchanged mapping state. The token's natural refresh and new expiry remained valid, and a signed product read succeeded. Twenty-four scheduled order jobs and nine scheduled product jobs had completed in the acceptance period. The incremental finance checkpoint reached 04:29:27 UTC, and the last full finance checkpoint remained 19 December 00:29:34 UTC.

The latest financial snapshot differs from the exact 02:27 repair by new ordinary marketplace activity. Total net settlement was ₱1,605,551.95, including the new pending statement net increase of ₱2,458.79. Recorded capital was ₱666,359.52, with a ₱2,240.00 increase in pending recorded capital. Confirmed profit remained ₱142,362.67, reconciled net denominator ₱699,429.19 and confirmed margin 20.35%. No obsolete record reappeared. The historical correction deltas and transaction results remain exactly as approved.

Atomic publication, duplicate prevention, checkpoint recovery, rate-limit retry behavior and interrupted-page handling passed the 236-test local regression suite, and the live three-job sequence demonstrated successful atomic publication, unchanged duplicate counts and incremental checkpoint advancement. No scheduled failure or retry occurred during the three production jobs, so a real production interruption/resume event was not observed. No failure injection was initiated. The first-attempt success of the scheduled jobs and the separate manual date-range job provide live evidence of normal operation.

The verified repair, source data and continuously sampled production observations are preserved in ignored local artifacts `.vercel/reconciliation/phase3-verified-repair.json`, `.vercel/reconciliation/phase3-postdeployment-monitor.jsonl` and `.vercel/reconciliation/phase3-final-verification.json`. The approved application release remains live, all three scheduled jobs passed and no additional deployment, unrelated correction or full historical synchronization was initiated.

## Phase 4 weekly monitoring — in progress

The seven-day monitoring window began on 20 December 2026 at 09:46 UTC and ends on 27 December at 09:46 UTC (17:46 Philippine time). See the [Phase 4 monitoring report and acceptance criteria](PHASE-4-PRODUCTION-MONITORING-2026-12-20.md), which is refreshed by the local read-only collector and finalized after the window. No production deployment, memory change, hosting-plan change or finance write is required for the monitoring setup.

The starting sample confirmed the same 2 GiB Singapore Daemon, HTTP 200 readiness, 149 superseded statement histories, 1,504 inactive original transaction histories, 98 reconciled earnings links and zero duplicate finance identities. The signed product sample matched TikTok for three variants (9, 25 and 50 units). Atlas exposed approximately 78 MiB of logical data, 20 MiB storage, 8 MiB indexes, a 20-document indexed job query examining 20 keys and 20 documents, and connection/operation counters. Hardware CPU and memory metrics remain unavailable through the configured database connection; Vercel's instance-specific usage endpoint remains subject to availability. The token's recorded prior natural refresh succeeded and its current expiry is 26 December 15:34:25 UTC, inside the observation window.

The bounded current-user Windows task `RJE-Phase4-Weekly-Monitor-20261220` was registered and smoke-tested successfully, with an every-two-hour trigger and an end-of-window report trigger. The cloud worker's job history remains independently available even while the workstation is offline; direct Vercel/Atlas/stock samples depend on the workstation being online and the user session available. Every evidence gap and resource measurement limitation is recorded. The retained 2 GiB allocation consumes 336 GB-hours during seven continuous days, so the Hobby team's monthly 420 GB-hour Daemon quota requires attention given prior use. No allocation adjustment is authorized during the observation.

## Phase 5 conditional release approval — pending Phase 4 completion

The owner approved deployment of the locally tested adaptive worker polling, dashboard projection, and frontend splitting/preloading after the final Phase 4 report. The local backend (237 tests), frontend (6 unit and 37 browser tests), production-build loading regressions (2 tests), and synthetic dashboard parity (12 paired requests) passed. The release is conditional on the Phase 4 acceptance review, actual remaining Daemon and Functions quotas, healthy production readiness and worker, tested source identity and a verified rollback target. The 2 GiB allocation stays in place. See [Phase 5 assessment and release gate](PHASE-5-CLOUD-RESOURCE-OPTIMIZATION.md#11-deferred-production-release-approval--20-december-2026).

No Phase 5 deployment has occurred. Production measurements and the required three scheduled finance jobs will be recorded here after the approved gated deployment. The 20 December 14:33 UTC snapshot confirmed one ready worker but showed an instance start at 11:27 UTC during Phase 4. Generic Vercel billing balances were available while Daemon-specific usage was not. The final review must resolve the restart evidence and remaining quota before releasing.
