# G.A.M.E. Plan guarantee release — 10 December 2026

## Customer policy

For new purchases from **11 December 2026 at 00:00 Australia/Melbourne (AEDT)**: 14-day money-back guarantee from the first successful payment. A$699 upfront and four weekly A$175 unchanged. Later instalments never restart the period. Qualifying full refund returns all collected payments, cancels remaining instalments and ends G.A.M.E. Plan, Vault, community and associated paid-resource access. No workbook return is required. Australian Consumer Law is unaffected.

Earlier purchases retain their original terms, including the historical Founding Launch guarantee dates. Keep historical guarantees visible as historical, not as the current offer. If an older checkout or express promise gives a longer entitlement, honour it and seek owner review instead of shortening it.

## Changes

Only `game-plan/index.html` and `terms/index.html` customer copy changed. Sales guarantee heading, full text, FAQ and pricing note now describe 14 days. Terms distinguish new purchases from historical 30-day/Founding Launch terms. Existing CSS, layout, prices, checkout URLs, tracking, consent, scripts, payment ingestion and all unrelated service policies are unchanged. No customer records, refunds, subscriptions, access or communications were changed.

## Validation

Static build: 79 allowlisted public files. Website suite: 23/24 passing; unchanged pre-existing failure `each public camp and Summer Pass has one availability label per age group` expects removed Summer Pass badges. That camp source and test are outside this release and unchanged. Focused copy assertions passed for both pricing options, original checkout links, workbook retention, first-payment clock, effective time and historical terms.

The existing Circle paywall was separately updated in place, including the guarantee badge, benefit and full checkout description. Its product save synchronised the existing Stripe product description automatically. No duplicate products/prices/offers were created. Upfront and weekly checkout amounts were independently inspected without payment submission. Circle generic community terms, confirmation/welcome templates and inactive historical workflows contain no current 30-day program promise requiring edits.

## Release and rollback

Use the existing GitHub-to-Netlify workflow; verify the actual deployment and live pages separately from the commit. Revert only these copy changes if needed, preserving concurrent website work. Never reduce a guarantee already promised or alter historical customer evidence during rollback. An older offer advertised again gives that promise to its buyers. Application platform development and operational Hub deployment are separate systems and are not activated by this website release.

No migrations, dependencies, hosting configuration, camp/Film Room/Juniors policies, ad tracking or consent changes.


## Public-copy cleanup — 11 December 2026

Owner approved removing public rollout dates, cutoff times, earlier-buyer and historical-update notes. Current sales guarantee/FAQ and terms now use timeless 14-day wording. Circle checkout and the synchronised existing Stripe product description were updated in place and independently read back. All refund/workbook/first-payment/access/ACL conditions, prices and styles remain. Original customer promises are preserved privately; do not restore the earlier dated policy notes into public copy. Code checkpoint d1d1699eb8a787e143ff325b3b73bf37a8f7ec43; static build (79 files), exact source hash checks and focused policy checks passed. No runtime/payment/auth/booking/email changes or new tests needed for this copy-only cleanup. The earlier release section is historical evidence.
