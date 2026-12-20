# Historical settlement reconciliation dry run — 19 December 2026

**Read-only verification. Production historical changes require separate owner approval.** The approved Phase 2 application deployment is independent of this proposed financial repair.

## Source verification and proposed scope

The audited period spans settlement dates 15 May 2025 through 11 December 2026 (UTC). An independent signed TikTok statement inventory through five pages returned 435 unique identities and finished without a continuation token. All 149 old candidate identities remained absent. Every old statement detail was independently reconfirmed as explicitly empty, total count zero, zero settlement amount and no continuation token.

Read-only overlap analysis found 1,374 distinct order identities in the 1,504 active obsolete transaction documents. All 110 active statement candidates associated with these orders were confirmed in complete official provider detail responses. For each, provider and Atlas transaction identity sets, individual settlement amounts, summed amounts and statement net amounts matched. The verified replacement statements cover 1,371 orders. The three remaining orders each contribute zero local settlement, capital and profit, and their official order-finance responses each contain a SKU transaction without a statement ID.

Of the 149 obsolete statements, 98 are matched by amount, currency and permitted settlement date window to 98 distinct currently ambiguous SETTLE earnings records. Each has exactly one surviving replacement statement, and all 98 replacement statements are among the 110 independently verified statements. The signed TikTok withdrawals/earnings list independently confirms identity, type, status, currency, amount and transaction date for every affected earning.

| Proposed write or computed effect | Count |
| --- | ---: |
| Obsolete statement documents to mark inactive/superseded | 149 |
| Existing finance transaction documents to mark inactive | 1,504 |
| Existing ambiguous earnings records to reconcile to verified replacements | 98 |
| **Exact affected MongoDB documents** | **1,751** |
| Product variant derived metrics that change | 138 |
| Variants whose displayed confirmed margin changes | 54 |

The product metrics are calculated from active confirmed transaction and statement records. They will reflect the proposed retirement without modifying product mappings, inventory quantities, capital-cost snapshots or orders. All obsolete original amounts, identities and settlement histories remain recoverable. The active application has no separate persisted product-margin records that require editing.

## Projected all-stored-history amounts

The baseline is the read-only snapshot during the verified source audit. Routine scheduled jobs can change unrelated absolute values before execution; the proposed deltas must agree exactly after revalidation.

| Financial measure | Before | Proposed after | Change |
| --- | ---: | ---: | ---: |
| Net settlement | ₱2,229,320.32 | ₱1,603,093.16 | −₱626,227.16 |
| Recorded capital | ₱1,161,870.54 | ₱664,093.52 | −₱497,777.02 |
| Confirmed profit | ₱268,518.81 | ₱140,068.67 | −₱128,450.14 |
| Reconciled net denominator | ₱1,315,450.35 | ₱689,223.19 | −₱626,227.16 |
| Reconciled capital | ₱1,046,931.54 | ₱549,154.52 | −₱497,777.02 |
| Pending net settlement | ₱913,869.97 | ₱913,869.97 | ₱0.00 |
| Pending known capital | ₱114,939.00 | ₱114,939.00 | ₱0.00 |
| Unconfirmed net less recorded capital | ₱798,930.97 | ₱798,930.97 | ₱0.00 |
| Transaction-level unreconciled amount | ₱775,346.14 | ₱775,346.14 | ₱0.00 |
| Confirmed margin | 20.41% | 20.32% | −0.09 percentage points |
| Active statements | 915 | 766 | −149 |
| Reconciled statements | 586 | 437 | −149 |

Confirmed profit is the sum of reconciled statement profit. The margin uses confirmed profit divided by reconciled net settlement, truncated at two decimal places via integer basis points. Pending residual excludes the pending recorded capital from pending net, and remains unconfirmed. Transaction-level unreconciled amount is a separate measure.

The 98 earnings would move from ambiguous to reconciled, with unchanged source earnings amounts totaling ₱626,445.00, linked capital ₱497,777.02 and newly confirmed linked earnings profit ₱128,667.98. Those figures are an earnings-view classification change, separate from the decrease in active statement profit above. The 98 paired obsolete statements have these exact same net, capital and profit amounts. The other 51 obsolete statements have a combined net and profit of −₱217.84 and zero capital, explaining the difference between the two profit deltas. No earnings amounts or withdrawals would be changed.

The 138 variant metrics exclude 1,022 duplicate/obsolete qualifying order-level transactions, 1,317 settled units, ₱594,845.80 attributed net settlement and ₱124,446.78 attributed settled profit. The per-variant before/after amounts, units, counts and margin denominator are stored in the private manifest. These metrics include only the existing eligible single-variant confirmed ORDER records. They do not allocate order-level values to unrelated products.

## Adjustment coverage and residual uncertainty

Order identity confirms the current authoritative source for all nonzero order-linked old transactions. There are also 127 old orderless adjustment rows whose net and profit total ₱219.14 with zero capital. All of their obsolete parent statements are explicitly empty and absent from the complete official statement list. The audit compared stored adjustment type, currency and monetary fields and independently checked complete provider details for 90 potential current adjustment statements. It found 111 unique one-to-one same-field candidates (110 withholding-tax rows and one logistics reimbursement, together −₱928.28). The other 16 were investigated using a 30-day amount/type search and additional signed source reads of 58 statements.

| Residual adjustment evidence | Count | Old net |
| --- | ---: | ---: |
| Withholding-tax rows with one amount/type source candidate, with date or other stored field differences | 11 | −₱48.94 |
| Withholding-tax rows with multiple verified amount/type source candidates | 4 | −₱10.64 |
| Platform reimbursement without an exact current source candidate | 1 | ₱1,207.00 |

All fifteen remaining withholding-tax rows have at least one officially verified current amount/type candidate. The ₱1,207.00 platform reimbursement from 8 January 2026 has no same-type/same-amount active Atlas transaction, and 49 complete official statement detail sets within 30 days of that date contained no platform reimbursement. Its original statement now explicitly reports zero and is omitted from the current listing. This is a material source correction with no identified replacement; before approving all 149 retirements, review this specific reimbursement in the Seller Center payment or adjustment ledger and confirm whether TikTok reversed or removed it. Do not invent a replacement or allocate it to an unrelated transaction. The proposed gross delta includes removal of this obsolete ₱1,207.00. The private manifest preserves exact source evidence and all candidate links, including ambiguous tax candidates.

## Exact private evidence and backup

The following workspace files are ignored by Git and must remain private.

- `.vercel/reconciliation/phase2-historical-dry-run.json` contains the 149 old statement IDs, their exact MongoDB IDs, 1,504 transaction IDs, candidate replacement statement IDs and source verification, 98 changed earnings, and derived product metrics. It records projected totals, uncertainty and backup hashes.
- `.vercel/reconciliation/phase2-historical-planned-changes.json` enumerates the exact 1,751 proposed document changes and per-document SHA-256 preconditions derived from the authenticated backup, including historical statement fields, inactive transaction flags and new earnings links. Its SHA-256 is `137fb041e5dfcefbfe0409d910650b70286214ec403293b2d2c48afd7c748838`. The execution timestamp and final authoritative source metadata must come from the revalidated provider detail when preparing an approved transaction. This file is an inert dry-run manifest.
- `.vercel/reconciliation/phase2-historical-complete-encrypted-backup.json` contains the complete 149 statement, 1,504 transaction and 98 earnings documents from the dry-run snapshot. BSON Extended JSON preserves object IDs, dates and monetary strings. The envelope is AES-256-GCM authenticated encryption, with a fresh random salt, fresh nonce and HKDF-SHA256 key derived with the exact context `rje-phase2-historical-reconciliation-v2` from the existing configured token-encryption key. The key is excluded from the backup.
- Encrypted file SHA-256 `c79441d466c278341a3269e22fb80eb26502ba4da48e54064155e323d8ee8f2d`. Authenticated plaintext SHA-256 `f9717056913187197048fa3e56e61a2431fb46ec78d6ab7ded5b872fe6886484`. Decryption and exact plaintext comparison succeeded. The previously encrypted 149 statement and 1,504 transaction snapshot was also independently recovered.

## Proposed transactional procedure after separate approval

1. Re-run the five-page source discovery and exact 149 old details, verify all authoritative replacement statement details and 98 earnings, and confirm the same affected-record identities, status, version and amount hashes. Revalidate product metrics and current account totals. If any approved record or source evidence has changed, abort before writes and produce a new dry run. Recheck adjustment coverage and disclose any unresolved mapping.
2. Verify the above encrypted backup is still recoverable. Wait for the current cloud finance job to finish and acquire the existing shop finance synchronization lease with an owned expiry. Ensure no conflicting finance or historical cost job can alter the approved records. Capture a fresh encrypted prewrite backup and compare it to the approved manifest; never restore or overwrite unrelated database collections.
3. In a single Atlas replica-set session transaction using majority write concern, re-read exact IDs and compare approved versions. Mark only the 149 statements superseded with zero active aggregates and append prior values and explicit source-zero evidence to each supersession history. Mark precisely 1,504 old transactions inactive while leaving original financial fields intact. Set only the 98 approved earnings links and reconciliation fields to the one verified surviving statement per earning. Leave replacement statements, withdrawals, order data and product mappings intact.
4. Before commit, validate exact write-match counts, unchanged unapproved records, the approved delta in cents for net, capital and confirmed profit, earnings reconciliation and all 138 affected product metric results. Verify unique identity and transaction arithmetic, current statement/transaction consistency and historical preservation. Abort and roll back the transaction if any assertion fails.
5. Commit, release only the owned lease, verify the final values through read-only Atlas/TikTok checks, and observe a subsequent ordinary Daemon synchronization to ensure obsolete identities stay inactive and earnings remain valid. Full historical synchronization is outside the approved scope.

## Data rollback

An application rollback should retain correctly reconciled historical data. If a separate owner-approved data rollback is necessary, wait for conflicting jobs to finish and acquire the same guarded finance lease. Revalidate the exact repaired records and authoritative source, then create a new encrypted snapshot of the repaired documents and authenticate the original prewrite backup. In one majority-write replica-set transaction restore only the 1,751 exact documents from the authenticated prewrite backup, retaining the repaired state and reason in the encrypted rollback audit. Recheck expected rollback deltas, earnings references, identity uniqueness and derived product metrics before commit. Abort on any state/version mismatch. Release the owned lease and verify normal worker health. A full database restore is outside this rollback scope.

No historical production records have been modified. No full historical synchronization, token refresh, or manual financial job was initiated for this dry run.

## Subsequent read-only revalidation (20 December 2026)

The 01:49:12 UTC Atlas read recovered the encrypted backup and found exactly 149 of 149 statement, 1,504 of 1,504 finance transaction, and 98 of 98 earnings documents unchanged. Scheduled synchronization continued, with no full historical finance job or checkpoint advance. Unrelated cost and reconciliation activity advanced the all-history baseline. The approved-candidate financial deltas are still the same; the updated provisional all-history projection is as follows.

| Measure | Current snapshot | Projected after retirement |
| --- | ---: | ---: |
| Net settlement | ₱2,229,320.32 | ₱1,603,093.16 |
| Recorded capital | ₱1,161,896.54 | ₱664,119.52 |
| Confirmed profit | ₱270,812.81 | ₱142,362.67 |
| Reconciled net denominator | ₱1,325,656.35 | ₱699,429.19 |
| Reconciled capital | ₱1,054,843.54 | ₱557,066.52 |
| Confirmed margin | 20.42% | 20.35% |
| Active statements | 915 | 766 |
| Reconciled statements | 587 | 438 |

Pending net settlement remains ₱903,663.97 and pending recorded capital ₱107,053.00 in both projections. The original dry-run variant-level projections require revalidation against the latest confirmed data at execution time. The isolated ₱1,207.00 reimbursement remains an outstanding review item. No production repair was performed.

## Phase 3 final dry run — 20 December 2026

The additional source investigation resolved the treatment of the obsolete 8 January 2026 platform reimbursement for settlement-based reporting. TikTok classifies a platform reimbursement as compensation under its refund-without-return arrangement. A fresh signed statement detail response returned status `SETTLED`, zero transactions, explicit count zero, zero settlement and zero payable amount. The five-page statement discovery returned 435 distinct current statement IDs and omitted the original ID. Independent read-only detail checks of 49 statements spanning 30 days on either side found no platform reimbursements. The official financial transactions endpoint returned 60 ledger entries from 9 December 2025 through 8 February 2026 covering SETTLE, WITHDRAW, TRANSFER and REVERSE; none matched positive or negative ₱1,207.00. No other active Atlas transaction had the same reimbursement type and amount.

The proposed accounting treatment is to retire the obsolete ₱1,207.00 from current TikTok statement settlement and confirmed profit, with zero capital change, and preserve the original reimbursement and authoritative zero-value response in the audit history. No replacement transaction, reversal, bank receipt, or withdrawal adjustment is inferred. The API evidence establishes the current marketplace statement value. Whether a past reimbursement was received or separately reversed in the bank ledger requires Seller Center payment records or a bank reconciliation and remains unverified. The exact proposed retirement includes this amount within the existing −₱626,227.16 net settlement and −₱128,450.14 confirmed-profit delta. [TikTok source statement API](https://partner.tiktokshop.com/docv2/page/650a676f0fcef602bf2b91f0), [financial transaction API](https://partner.tiktokshop.com/docv2/page/get-seller-financial-transactions-202309), [202501 statement transaction version](https://partner.tiktokshop.com/docv2/page/new-version-v202501-for-statement-transactions-and-order-statement-transactions).

Fresh independent source reads verified every one of the 149 obsolete statement details, 110 complete order-linked replacement statements, 98 earnings identities/amounts and surviving replacement links, 90 adjustment candidate statements and the additional 58 statement detail sets. All 1,371 nonzero order-linked identities have current source-backed coverage. Three remaining order identities contribute zero. The adjustment coverage remains 111 unique matches with identical monetary fields, 11 withholding-tax rows with one source amount/type candidate, four tax rows with ambiguous source amount/type candidates, and the single obsolete reimbursement without an identifiable replacement. The existing 98 ambiguous earnings will become reconciled. No uncertain adjustment is assigned a fabricated replacement.

All 1,751 exact historical documents remain unchanged in production and the renewed encrypted backup authenticated successfully. The 02:04 UTC financial snapshot matches the refreshed all-history projection above, with confirmed profit ₱270,812.81 before and ₱142,362.67 after, and confirmed margin 20.42% before and 20.35% after. Recalculation now identifies 138 affected variant metrics and 57 displayed margin changes. No seven-day December 12–18 settlement amount is affected by the obsolete date range.

The final private acceptance artifacts, ignored by Git, are:

- `.vercel/reconciliation/phase3-historical-dry-run.json` contains the refreshed source evidence, exact affected record IDs, settlement/earnings and adjustment mappings, and per-variant metric projections.
- `.vercel/reconciliation/phase3-historical-planned-changes.json` contains the exact inert write plan and document hash preconditions. SHA-256 `221522aca2cc4d7923c8f169909da6eb43e2951834069f4d664a0ca4765bd1a9`.
- `.vercel/reconciliation/phase3-historical-complete-encrypted-backup.json` contains 149 statements, 1,504 transactions and 98 earnings. It uses the preceding AES-256-GCM/HKDF procedure with new random salt and nonce and exact HKDF context `rje-phase3-historical-reconciliation-v2`. Encrypted SHA-256 `5c11cc6ee3eeea5d781e4d1d31ec563fcd05f4e894b138967d67dd341ffc5482`, authenticated plaintext SHA-256 `f9717056913187197048fa3e56e61a2431fb46ec78d6ab7ded5b872fe6886484`. The plaintext hash agrees with the preceding complete backup, and 02:07 UTC revalidation matched all 1,751 current documents exactly.
- `.vercel/reconciliation/phase3-platform-reimbursement.json` preserves the signed old statement zero evidence and ledger-search scope and results.

**Separate approval required.** The proposed production repair remains restricted to these 1,751 documents and the exact deltas above, with the prior guarded transaction, backup and rollback procedure. Immediately before execution, refresh all source checks and compare exact document versions, verify the recoverable prewrite backup, acquire the owned lease after conflicting jobs finish, and abort on any mismatch. After commit, verify the final totals, archive fields, current transaction uniqueness, earnings links and revised product metrics. No historical record was modified to produce this report.

## Approved Phase 3A execution — 20 December 2026

Owner explicitly approved the exact targeted historical repair. Renewed preflight matched all 1,751 approved documents and authenticated the complete backup. Official source reads repeated the 149 obsolete detail, 110 order-linked replacement, 98 earnings and adjustment checks. All source and financial projections matched the approved manifest. With all finance, order and product synchronization leases held by the repair, an additional complete five-page discovery returned 436 current source IDs (one new unrelated listing identity), and all 149 obsolete source details and 110 replacement statement transaction sets were revalidated. The new listing identity was outside the approved write scope.

The encrypted prewrite backup `.vercel/reconciliation/phase3-prewrite-2026-12-20T02-27-35-401Z.json` was independently recovered before any transaction writes. Its authenticated plaintext SHA-256 is `f9717056913187197048fa3e56e61a2431fb46ec78d6ab7ded5b872fe6886484`, identical to the approved earlier backup, and the encrypted file SHA-256 is `51c14185d752910ea99b2932ff42330cae63f7ff5071f56a263a5ba7fe5b7ea9`. Encryption uses AES-256-GCM and HKDF-SHA256 context `rje-phase3-repair-prewrite`, with the configured encryption key and the stored salt, nonce and tag. All exact BSON fields were recoverable.

At 02:27:38 UTC (10:27 Philippine time) the guarded majority-write Atlas transaction updated exactly 149 obsolete settlement documents, 1,504 historical finance transaction documents and 98 earnings documents. Its precommit verification passed the approved financial deltas, earnings links and audit preservation, absence of duplicate finance transaction identities and the actual MongoDB product metric pipeline for 138 variants (57 displayed margin changes). The ₱1,207.00 obsolete platform reimbursement was retired with original amounts in its supersession history; no cash reversal, replacement, withdrawal or unrelated record was added.

| Verified all-history actual | Before | After |
| --- | ---: | ---: |
| Active net settlement | ₱2,229,320.32 | ₱1,603,093.16 |
| Recorded capital | ₱1,161,896.54 | ₱664,119.52 |
| Confirmed profit | ₱270,812.81 | ₱142,362.67 |
| Reconciled net denominator | ₱1,325,656.35 | ₱699,429.19 |
| Reconciled capital | ₱1,054,843.54 | ₱557,066.52 |
| Confirmed margin | 20.42% | 20.35% |
| Current / reconciled statements | 915 / 587 | 766 / 438 |

Pending net ₱903,663.97, pending recorded capital ₱107,053.00 and transaction-level unreconciled amount ₱775,307.97 remained unchanged. Exact postcommit verification at 02:27:47 UTC confirmed every repaired document and all financial totals. The owned leases were released. The private `.vercel/reconciliation/phase3-verified-repair.json` contains the actual per-variant before/after financial values and backup evidence. No rollback was necessary. The earlier guarded rollback procedure applies to these exact 1,751 documents using the authenticated prewrite backup; any future rollback requires current source and document revalidation, fresh rollback audit backup and the same transaction protections.

Following the approved Phase 3B application deployment, three consecutive scheduled finance jobs and one separately queued explicit-date job completed successfully. At 04:33:14 UTC on 20 December, the final live verification again matched all 138 committed product metric results, all 149 statement histories, all 1,504 inactive transaction documents and all 98 reconciled earnings links. Zero duplicate identity groups were found in the finance, earning, statement, order and product mapping collections. The official reimbursement detail still reports zero settlement, zero payable and settled status. Confirmed profit and its 20.35% margin remain at the approved post-repair values despite a newly evolving pending settlement. No full-history synchronization or unrelated correction was initiated.
