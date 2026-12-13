# Acceptance tests
- Verify unique invoice numbering and exact decimal calculations including tax and credits.
- Verify quote-to-deal, invoice-to-quote and receipt-to-invoice references; reject orphan records.
- Reject duplicate provider payment references; check partial payments, refunds and payout reconciliation.
- Reject unaccepted or superseded quote; block issuance without approval and production without authorized funding.
- Verify synthetic/test records excluded from reporting; separate sandbox and live.
- Verify signed webhook processing, replay handling and recovery before deployment.
- Verify receipt totals against provider and bank evidence, preserve reporting formulas.
These are test requirements, not a claim of successful automated execution.
