# Prospect bridge — preview configuration

Cloudflare Pages Functions /api/prospect uses the dedicated Supabase Edge Function at https://fcvfsftpeywgcysyjnit.supabase.co/functions/v1/roe-prospect-intake. The handler sends only register and continue operations with an application-specific secret. Keep the database service-role credential in Supabase, not Cloudflare.

Preview variables: PROSPECT_API_URL (exact URL above), PROSPECT_ENABLED=false until tested, ROE_PROSPECT_BRIDGE_SECRET (encrypted secret, identical in Supabase Edge Function secrets), PROSPECT_INVITE_HASH (SHA-256 hex of a high-entropy pilot invitation). Never commit secrets. Do not send them to the browser. The existing intake API is separate.

Before enabling: verify RPC parameter names and Edge Function contract, authenticate health and test synthetic register/continue and denial cases, verify deduplication and token expiry, configure abuse controls and per-prospect invitations/identity verification, restrict static build output, run runtime tests, confirm consent and retention, reconcile with Atomic CRM. No automatic qualification, customer outreach or CRM sync implied by deployment. Keep preview only until approval.
