# Phase 4 — Production resource monitoring and operational reliability

**Status: Observation in progress**  
Monitoring window (UTC): 2026-12-20T09:46:00Z to 2026-12-27T09:46:00Z (168 hours). Philippine time: 20 December 17:46 to 27 December 17:46, 2026. Report generated 2026-12-20T09:59:54.175Z.

The currently approved 2 GiB allocation is retained. The collector uses only read-only Atlas, signed TikTok product detail, public readiness, and Vercel CLI reads. Cloud job telemetry persists in Atlas even between workstation samples. The local scheduled collector is best effort while the workstation is online and the user's session is available. Missing samples are explicitly recorded below; availability samples cannot establish exact continuous uptime or every restart.

The Windows scheduled task **RJE-Phase4-Weekly-Monitor-20261220** runs every two hours from 20 December 19:46 Philippine time, with a final report trigger on 27 December at 17:56 Philippine time. It starts missed work when the workstation is available, uses the current user's limited interactive session, and performs no further network collection once the final completion marker has been written. It was smoke-tested under Task Scheduler. Daily checks add at most three signed product details, one database statistics query, one indexed explain, one duplicate check and one Vercel usage/instance metrics request to the routine projected reads. Cloud job logs support retrospective reconciliation of missed local intervals.

Phase 3 acceptance provides the comparison baseline: three consecutive scheduled jobs completed in 6.270–7.844 seconds, with 27–34 API requests, four tracked database batches each, and sampled RSS peaks of 125.2–130.5 MiB. The manual date-range job took 741.423 seconds and peaked at 136.6 MiB. These measurements are outside the seven-day window and are excluded from its success-rate calculations.

## Measurable acceptance criteria

| Criterion | Evidence | Status |
| --- | --- | --- |
| Seven-day elapsed window | 0.23 / 168 hours | REVIEW |
| Monitoring coverage ≥ 80% of 84 planned two-hour intervals, longest gap ≤ 6 h | 1/84 intervals with a successful Vercel sample; longest gap 0.05 h | REVIEW |
| Scheduled finance job completion ≥ 99% of terminal jobs | 0/0 completed; 0 unfinished | REVIEW |
| At least 160 scheduled finance jobs and no scheduling gap > 2 h | 0 jobs; longest gap — h | REVIEW |
| Scheduled finance P95 duration ≤ 60 s for ordinary incrementals; review any periodic full job separately | No data (all scheduled jobs) | REVIEW |
| No reactivation of 149 retired statements or 1,504 inactive finance transactions; 98 earnings links verified outside active reconciliation | 11 stable observations; 0 regressions | REVIEW |
| Zero duplicate finance identities in daily checks | 2/2 checked | REVIEW |
| Daily original financial amounts preserved | 1/1 complete checks | REVIEW |
| Daily stock samples ≥ 95% match, with discrepancies investigated | 6/6 known quantities | REVIEW |
| Natural token renewal observed, with successful signed reads after renewal | 2026-12-19T15:34:25.358Z | REVIEW |
| Daemon availability ≥ 99% of successful observations and no unexplained restart | 8/8 healthy; 1 distinct instances | REVIEW |
| Public readiness ≥ 99% HTTP 200; protected endpoint remains HTTP 401 | 11/11 readiness; 0/0 protected checks | REVIEW |
| Periodic finance full refresh observed before considering memory reduction | Pending or unverified | REVIEW |
| Peak sampled process RSS below 512 MiB across all jobs | 139.22 MiB | REVIEW |

## Scheduled synchronization results

| Job | Scheduled | Completed | Failed | Unfinished | Terminal success | Retried | Mean API calls | Mean duration (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| orders | 3 | 3 | 0 | 0 | 100% | 0 | 6 | 5 |
| products | 1 | 1 | 0 | 0 | 100% | 0 | 27 | 3.9 |
| settlements | 0 | 0 | 0 | 0 | —% | 0 | — | — |

Cloud job data covers 4 jobs in the collected interval, with 45 measured API requests across scheduled and other jobs. Finance attempt logs show 0 failures (0 busy/rate-limited); 0 job records preserve an explicit HTTP 429 or code 104029 diagnostic. Exhausted/retried attempt resource use may be incomplete because job records retain the latest attempt. See raw private job and attempt summary evidence.

## CPU, memory and operational health

| Job | Mean tracked database batches | Mean tracked record operations | Mean CPU ms | P95 CPU ms | Mean job peak RSS MiB | Max job peak RSS MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| orders | 4.67 | 124.67 | 301 | 323 | 138.77 | 139.22 |
| products | 0 | 0 | 220 | 220 | 138.55 | 138.55 |
| settlements | — | — | — | — | — | — |

- Measured latest-attempt process CPU across jobs: 1.12 seconds. This is process CPU telemetry, not billed platform CPU. Peak sampled RSS: 139.22 MiB; average of scheduled finance jobs' per-job RSS peaks: unavailable (not a time-weighted average container RSS).
- Daemon checks: 8/8 healthy available Vercel samples, 1 distinct instance identities, 11 local collection attempts. Longest gap between snapshots: 0.05 h. Current allocation: 2048 MiB.
- Latest token expiry: 2026-12-26T15:34:25.000Z. Latest periodic full-finance checkpoint: 2026-12-19T00:29:34.588Z.
- Atlas application ping P95: 110.37 ms; daily database size samples (MiB): 78, 78. Database size/ping and indexed operational query samples are proxies, not cluster CPU or disk IOPS. Atlas hardware monitoring requires appropriate project access. Server connection and operation counters were available on at least one sample; actual server memory samples: 0.
- Atlas database first/latest storage: 20/20 MiB; index size: 8/8 MiB; peak observed connections: 30. Latest indexed job query examined 20 documents and 20 keys for 20 returned rows in 0 ms. Server operation counters are cumulative shared-process indicators, not application-only or billed operation counts.

| Observed Daemon instance start | First observed | Last observed |
| --- | --- | --- |
| 2026-12-20T02:29:13.991Z | 2026-12-20T09:48:45.474Z | 2026-12-20T09:59:50.341Z |

| Daily sample time (UTC) | Daemon | Atlas ping ms | Storage MiB | Connections | Original money rows verified | Stock matches |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2026-12-20T09:48:45.474Z | ready | 29.31 | 20 | 30 | — | 3/3 |
| 2026-12-20T09:51:39.739Z | ready | 110.37 | 20 | 19 | 1504 | 3/3 |

## Financial and inventory continuity

Latest observed active net ₱1,605,551.95, confirmed profit ₱142,555.46, confirmed margin 20.31%, pending net ₱903,663.97. The approved historical correction remains independently checked; ordinary new settlements can move absolute totals.

Known stock comparison matches: 6/6. Daily samples are intentionally sparse and do not guarantee every SKU is current at every instant. No production stock or financial records are modified by this collector.

## Hosting resource estimates and decision gate

At the retained 2 GiB allocation, uninterrupted operation for the observed 0.23 hours consumes about 0.46 GB-hours of provisioned memory; the full seven-day estimate is 336 GB-hours, approximately 80% of the documented 420 GB-hour Hobby Daemon monthly quota, before earlier usage or other team daemons. At Singapore Pro memory pricing of US$0.0133/GB-hour, seven days at 2 GiB represents about US$4.47 provisioned memory and a 30-day month about US$19.15, plus active CPU at US$0.160/hour, plan credits and other charges. A 1 GiB allocation halves the memory component but still requires 720 GB-hours for 30 days. Hobby quotas may stop the Daemon; plan decisions require approval. [Vercel Daemon limits](https://vercel.com/docs/daemons/limits), [regional compute rates](https://vercel.com/docs/functions/usage-and-pricing).

If the current Daemon has been continuously allocated at 2 GiB since its creation, the estimated consumption by the observation end is 396.72 GB-hours (94.46% of the quota); this is a hypothetical continuous-allocation estimate, and not a Vercel billing measurement. Earlier usage, other projects and downtime affect actual allowance. The observed job process CPU totals 0.0003 hours versus the five-hour Hobby Daemon CPU quota, and would cost approximately US$0 at the stated regional rate, excluding unmeasured idle/platform CPU and all other charges.

Latest Vercel account billing sample:

```text
> Hobby usage by Project for team gjse [940ms]
> 
> Period: Dec 13–Dec 20, 2026
> 
> Active CPU (0.04 hours / 4 hours, 1%)
  Project                              Used    % of limit    
  rje-sales-management-system    0.04 hours            1%    
> 
> Provisioned Memory (2.47 GB Hrs / 360 GB Hrs, 1%)
  Project                               Used    % of limit    
  rje-sales-management-system    2.47 GB Hrs            1%    
> 
> CDN Requests (3,320 requests / 1,000,000 requests, <1%)
  Project                                  Used    % of limit    
  rje-sales-management-system    3,320 requests           <1%    
> 
> Function Invocations (2,951 invocations / 1,000,000 invocations, <1%)
  Project                                     Used    % of limit    
  rje-sales-management-system    2,951 invocations           <1%    
> 
> Fast Origin Transfer (0.01 GB / 10 GB, <1%)
  Project                           Used    % of limit    
  rje-sales-management-system    0.01 GB           <1%    
> 
> Fast Data Transfer (0.04 GB / 100 GB, <1%)
  Project                           Used    % of limit    
  rje-sales-management-system    0.04 GB           <1%
```

**Recommendation:** Retain the currently approved 2 GiB allocation while collecting complete full-refresh, resource and reliability evidence. Do not change hosting allocation or billing plan during this observation. The manual date-range finance path remains a potential cost optimization opportunity.

## Evidence and limitations

The ignored private evidence lives in .vercel/reconciliation/phase4/, with snapshots, final job data and attempts. The report is generated automatically when the local collector next runs after the end time. Atlas hardware metrics, exact Vercel billed Daemon CPU/RSS, and restart events between offline samples may be unavailable; connection and usage data must not be interpreted as those measurements. No secrets, shop IDs, customer data, or raw API tokens are included.
