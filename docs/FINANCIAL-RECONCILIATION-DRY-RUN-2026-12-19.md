# RJE SHOP SYSTEM — Targeted reconciliation dry run

**Snapshot:** 19 December 2026, 07:48:27 UTC (15:48:27 Philippine time).
**Status:** Owner approved targeted repair and recurrence-fix deployment. The exact repair committed successfully on 19 December 2026 at 12:09 UTC. The original dry-run projections below are retained as the approval baseline.

## Verified scope

The signed TikTok Shop statement listing covered 12–18 December Philippine time and completed without a continuation token. Each obsolete statement was then retrieved through `/finance/202501/statements/{statement_id}/statement_transactions`. Both responses returned explicit `total_count=0`, zero settlement amount, no transactions and no next page. The replacement statements returned matching authoritative totals and 18 and 14 current source transactions respectively.

| Date | Obsolete TikTok ID suffix | Replacement ID suffix | Obsolete net settlement | Capital | Confirmed profit |
| --- | --- | --- | ---: | ---: | ---: |
| 12 Dec | `080390` | `599371` | ₱9,848.89 | ₱7,974.00 | ₱1,874.89 |
| 13 Dec | `463686` | `698571` | ₱5,003.06 | ₱4,014.00 | ₱989.06 |
| **Total** | | | **₱14,851.95** | **₱11,988.00** | **₱2,863.95** |

The private [exact record manifest](../.vercel/reconciliation/dry-run-2026-12-19T07-48-27-894Z.json) enumerates the full provider statement/transaction IDs, MongoDB object IDs, last-updated timestamps, affected earnings and every changed product metric. The manifest is deliberately Git-ignored so business record identifiers are confined to the local workspace. It contains no access token or database credentials.

The [encrypted affected-record backup](../.vercel/reconciliation/backup-2026-12-19T07-48-27-894Z.json) contains full original documents for two statements, 30 transactions and two earnings. AES-256-GCM encryption uses a purpose-separated HKDF-SHA256 key derived from the existing local encryption key, a random salt and IV. The backup was read back, decrypted and verified against SHA-256 `cd1b67e553c616dc16d0e7ee713c55a576e8431708833cad7705dcfd52a4a813`. Keep the encryption key available for authorized recovery; never commit the backup or the key. A fresh encrypted backup and version check must precede an actual repair if the production rows have changed since this snapshot.

## Projected financial result

| Seven-day indicator | Current stored | After targeted repair | Change |
| --- | ---: | ---: | ---: |
| Gross revenue | ₱100,862.85 | ₱81,978.88 | −₱18,883.97 |
| Net settlement | ₱78,782.91 | **₱63,930.96** | −₱14,851.95 |
| Recorded capital cost | ₱63,790.50 | ₱51,802.50 | −₱11,988.00 |
| Confirmed profit | ₱12,672.41 | **₱9,808.46** | −₱2,863.95 |
| Confirmed settlement margin | 18.47% | 18.25% | −0.22 percentage points |
| Active statements | 12 | 10 | −2 |
| Confirmed statements | 11 | 9 | −2 |

The projected net matches all seven authoritative TikTok statements and the seven successful SETTLE earnings exactly. Three other stored zero-value statements are outside this repair scope. Unreconciled amount remains ₱38.17 in this window; the correction does not classify incomplete capital as confirmed. Confirmed profit in the previous acceptance report was taken at an earlier point during normal finance reconciliation. The correction delta remains exactly ₱2,863.95 and the later completed cloud run increased the baseline confirmed profit.

### Why net settlement minus capital differs from confirmed profit

The proposed seven-day net of ₱63,930.96 minus all recorded capital of ₱51,802.50 equals ₱12,128.46. The ₱2,320.00 difference from confirmed profit of ₱9,808.46 is the net less recorded capital of the still-unconfirmed statement(s): ₱10,206.00 net minus ₱7,886.00 known capital. Revenue, net and known capital include all active statements, while confirmed profit includes only those with `reconciliationStatus=reconciled`. The ₱38.17 unreconciled-amount field represents the net value of missing-cost transaction rows; it is not the unconfirmed statement profit. Neither missing cost nor the residual ₱2,320 is claimed as confirmed.

Confirmed settlement profit margin uses **confirmed profit ÷ reconciled net settlement × 100**. Here the denominator is ₱53,724.96 (reconciled net settlement), with ₱43,916.50 confirmed capital, yielding ₱9,808.46 confirmed profit and 18.2568% exact margin. The implementation uses integer basis-point truncation (`profitMinor * 10000 / confirmedNetMinor`) and displays **18.25%**. The denominator excludes ₱10,206.00 from unconfirmed statements and excludes superseded statements altogether. Product settlement margin similarly uses attributed confirmed transaction profit divided by attributed positive settlement amounts, not catalog price or gross sales.

| All stored history indicator | Current stored | After targeted repair |
| --- | ---: | ---: |
| Net settlement | ₱2,240,133.42 | ₱2,225,281.47 |
| Recorded capital | ₱1,170,420.54 | ₱1,158,432.54 |
| Confirmed profit | ₱269,790.53 | ₱266,926.58 |
| Confirmed margin | 20.41% | 20.43% |

All-history totals are stored-data projections; the authoritative source comparison here covers only the seven-day window.

### Earnings and product-level effect

- Two SETTLE earnings totaling ₱14,851.95 currently have two equal-amount candidate statements each. Excluding the verified obsolete identities leaves exactly one legitimate candidate each, allowing these earnings to transition from `ambiguous` to `reconciled`. Projected earnings capital/profit are ₱7,974.00 / ₱1,874.89 and ₱4,014.00 / ₱989.06 respectively. Withdrawal amounts and existing payout records are unchanged.
- 29 related order documents and 24 product variants were referenced for calculation only. 22 variants have changing settled metrics, of which 20 have a changing margin percentage. The dry run ran the existing product-metrics aggregation twice, using the actual records and a hypothetical exclusion of the obsolete statement IDs. No order, product, stock value, or historical capital snapshot needs to be rewritten. Product metrics are computed from active, reconciled transactions.

Examples (all historical confirmed product transactions):

| SKU suffix | Margin before | Margin after | Settled units before → after |
| --- | ---: | ---: | ---: |
| `473867` | 11.31% | 11.55% | 12 → 11 |
| `099147` | 37.62% | 37.55% | 28 → 27 |
| `234315` | 18.20% | 18.65% | 24 → 20 |
| `624843` | 26.24% | 26.30% | 144 → 141 |
| `283083` | 29.68% | 29.41% | 17 → 11 |
| `959179` | 17.48% | 18.51% | 6 → 5 |

The exact manifest includes the complete before/after metrics for all 22 affected variants.

## Proposed production transaction

1. Wait for the existing finance job to finish. Acquire the existing shop finance lease using its ownership/expiry condition to avoid competing with the Daemon. Reverify complete TikTok list and both old/new detail responses, validate the exact approved IDs and current document versions, recompute candidate earnings and create/reverify an encrypted affected-record backup.
2. In a single Atlas replica-set transaction, transition the two exact obsolete statement rows to `isCurrent=false` / `superseded`. Preserve prior statement totals, confirmed profit, source information, row counts and verification timestamp in supersession history. Zero active financial fields and unset confirmed profit and margin, so even legacy summation paths cannot include the removed value. Mark only their 30 current finance transactions inactive while retaining all original monetary fields and identifiers. No other transactions are modified.
3. Reconcile the two exact affected SETTLE earnings with the unique legitimate replacements using the existing date/currency/amount matching rule. Preserve the previous records in the encrypted backup; no withdrawals, order documents, historical order capital snapshots or stock records are changed. Clear or refresh affected links and profit only if the live candidates and approved record set still agree, otherwise abort and regenerate the dry run.
4. Release the lease. Verify both statement records and all transaction histories remain present, all old transaction flags are inactive, replacement identities remain current, the two earnings are reconciled and the active window total matches the source. Re-evaluate product metrics and repeat the read-only duplicate and arithmetic checks. The corrected amount must match this report's approved delta; unrelated scheduled activity may change absolute balances.
5. Deploy the tested recurrence fix only with explicit approval. It adds transactional supersession after a completely covered list and authoritative empty-zero detail, preserves audit history, excludes inactive statements from active financial/dashboard/product/pricing views and prevents historical cost edits from altering retired transaction history. It continues checking normal source corrections and allows an identity to be restored if TikTok republishes it with complete authoritative data. Future routine syncs may discover additional verified obsolete statements; production rollout must be authorized with that behavior understood.

No production transaction, deployment, forced token refresh, manual sync, full-history sync or inventory write was performed during this dry run.

## Approved production repair result (19 December 2026)

Read-only preflight verified all 34 approved BSON documents matched the original encrypted backup exactly and independently reconfirmed both zero-value old statements and their complete replacement transaction sets. The already-active finance job was allowed to finish at approximately 12:09:11 UTC, and no synchronization job was running at 12:09:32 UTC. The guarded operator acquired the shop finance lease, re-read source and document versions, and wrote [a fresh encrypted prewrite backup](../.vercel/reconciliation/prewrite-backup-2026-12-19T12-09-52-613Z.json), SHA-256 `d51d8140f863ac692db5980148ba74856a385109c44c6297c6144c6ca4c2548f`. Both backups were authenticated/decrypted and verified against their document contents.

The majority-write Atlas transaction committed successfully. Two exact obsolete statements were zeroed and marked inactive/superseded with previous financial fields preserved in supersession history. Thirty exact transaction records were marked inactive with their original amounts retained. The two exact ambiguous earnings were reconciled to their legitimate replacement statements, using the approved capital/profit values. All other records remained outside the repair scope, apart from the temporary owned finance lease which was released. Product metrics were recalculated from active confirmed transactions before and after the transaction, with all 22 approved variant deltas verified and 20 displayed margins changing. No product inventory, historical cost snapshot, withdrawal, or unrelated order record was written.

| Seven-day actual, verified inside the transaction | Before | After |
| --- | ---: | ---: |
| Active net settlement | ₱78,782.91 | **₱63,930.96** |
| Recorded capital | ₱63,790.50 | **₱51,802.50** |
| Confirmed profit | ₱12,672.41 | **₱9,808.46** |
| Confirmed net denominator | ₱68,576.91 | ₱53,724.96 |
| Confirmed capital | ₱55,904.50 | ₱43,916.50 |
| Confirmed margin | 18.47% | **18.25%** |
| Active / confirmed statements | 12 / 11 | 10 / 9 |

The full stored-history baseline had advanced through routine scheduled sync since the dry run. Actual net settlement went from ₱2,244,172.27 to ₱2,229,320.32, recorded capital from ₱1,173,858.54 to ₱1,161,870.54, and confirmed profit from ₱271,382.76 to ₱268,518.81. The three deltas were exactly the approved −₱14,851.95, −₱11,988.00 and −₱2,863.95. The post-transaction active window matched the authoritative ₱63,930.96. The [private transaction verification output](../.vercel/reconciliation/verified-repair-2026-12-19T12-09-55-561Z.json) records the actual aggregate and variant before/after values. Precommit verification threw on any scope, source, version, totals or product-delta mismatch to roll the transaction back.

### Rollback procedure

The correction represents the current TikTok source data. A rollback of the Vercel application alone should retain the corrected database records; the zeroed active fields and inactive transaction flags keep legacy aggregations from counting the old amounts. To undo the data repair only if a subsequent source investigation demonstrates that it was incorrect, obtain separate owner approval, wait for all conflicting jobs to finish, and acquire the same shop finance lease. Reverify the exact statement and replacement source details. Authenticate and decrypt the verified prewrite backup using the existing local token-encryption key and stated HKDF context, preserving BSON types via extended JSON. Capture a new encrypted backup of the repaired documents (including the supersession history) and verify exact current record versions; abort if an affected record has changed. In a majority-write replica-set transaction, restore only the two statement, 30 transaction and two earnings documents by their exact MongoDB IDs from the authenticated prewrite backup, retaining the current repaired snapshot and the reason in an encrypted rollback audit record. Verify matching counts and the expected rollback deltas before commit; on any failure abort the transaction and release the owned lease. Recheck all active financial views and earnings/product margins against TikTok before returning the application to acceptance. Do not delete historical records or restore an old full database snapshot over current synchronized data.

## Local recurrence regression and stabilization review

- All 229 backend tests passed using disposable databases, including the new replica-set transaction tests for replaced statements, repeated sync, incomplete listing, incomplete/nonzero source detail, failed supersession rollback, and invalid then valid re-publication of an inactive statement. The existing corrected-away transaction and financial metric tests remain passing.
- A subsequent deployment preflight on 19 December identified 149 additional omitted historical candidates in the widened earnings discovery range; all 12 sampled additional candidates returned explicit empty-zero details. None were in the current incremental correction window. To respect the approved targeted scope, the recurrence fix now retires omitted statements only within an explicitly requested non-full range or the ordinary checkpoint-overlap window, intersected with complete source discovery. Widened earnings lookback and automatic periodic full refresh cannot silently trigger historical retirements. The additional historical candidates are a separate review item. All 230 isolated backend tests pass, including the new historical-scope regression.
- The sampled SKU ending `349579` still has source quantity 9 versus local quantity 10. Both TikTok product list and detail report an update timestamp of 6 December 07:00:35 UTC, while the local variant was last updated 19 December 00:47 UTC and the product checkpoint advanced to 07:41 UTC. One order containing one unit of this SKU arrived after that variant sync. This indicates inventory changed without a product-update timestamp advancing, so an incremental catalog search cannot reliably detect this inventory change. A bounded product-detail refresh driven by recent ordered SKU/product IDs or a dedicated inventory refresh is recommended; no stock write-back is necessary.
- The Daemon remained ready with one live Singapore instance at 07:53 UTC and the same 06:55:58 start time. Requested memory was 2 GiB; live usage metrics remained unavailable. Atlas recorded a prior refresh on 12 December 15:39:25 UTC. The current token worked and expires 19 December 15:39:22 UTC; a cloud-based natural refresh is pending until that expiry window. A local forced refresh would not prove cloud execution and was not initiated.
- The observed 789.848-second finance run made 3,665 API calls and 442 database batches. The principal opportunity is to avoid revisiting every missing-cost statement and repeatedly requesting the same order finance detail when source revisions and cost inputs are unchanged, while maintaining source-correction checks. Use bounded retry/backoff for unresolved records, targeted invalidation on historical capital changes and provider-specific freshness evidence. Preserve source corrections, transaction idempotence, checkpoint semantics and shop leases. Separating finance from order/product execution is a more substantial design decision because each worker shares TikTok request limits. No production schedule or resource change was made.
