# NAPRAWNIK MARKET — WebePartners (production & staging)

## Deployment status — 2026-11-13
- Worker (produkcja): `naprawnik-market-live` (`https://naprawnik-market-live.turbodiesel966.workers.dev`)
- Worker (staging): `naprawnik-market-staging` (`https://naprawnik-market-staging.turbodiesel966.workers.dev`)
- D1: `naprawnik-market-live` (8219e883-97d7-42e5-a406-c1f5e50a4767) oraz `naprawnik-market-staging` (9a7df893-d350-45dc-81c6-aa71c4fe373b), oddzielone od bazy płatności i subskrypcji.
- WebePartners API key stored as Cloudflare secret `WEBEPARTNERS_API_KEY`; publisher login stored as `WEBEPARTNERS_LOGIN`.
- Cron: `0 */6 * * *` (every six hours).
- Sync rotates one approved feed per run using D1 table `market_sync_state`.
- Imported rows: Motolak 14,054; TOOLES.PL 4,553; gadzetyrajdowe.pl 3,242 (21,849 total).
- TopBuy.eu is excluded from feed discovery/rotation after repeated Worker 1102 resource-limit failure.
- eTOMNAR has no confirmed accepted XML feed in the current API discovery response.

## Public API
- `GET /health`
- `GET /products?q=&category=&limit=&cursor=`
- `GET /categories`
Public product and category endpoints apply a workshop/motorcycle relevance filter. Affiliate destinations are copied from WebePartners feed records and use tracking URLs.

## AFF HUB ingestion (staging only)
- Authenticated endpoint: `POST /admin/affhub-import`; it uses the existing `MARKET_ADMIN_TOKEN` authorization gate.
- Request accepts 1–100 offers per batch; body limit 512 KiB. URLs must be HTTPS without credentials, fragments or custom ports.
- The Worker re-runs `isWorkshopProduct` and rejects irrelevant products (e.g. garden machinery and car-only accessories). Duplicate `program + external_id` rows are upserted into the dedicated Market D1 catalog.
- AFF HUB stores the staging token in Windows-protected Electron safeStorage and sends it only from the main process. It is never embedded in APK, renderer storage, or repository files.
- AFF HUB targets only `https://naprawnik-market-staging.turbodiesel966.workers.dev`. Do not change the live API URL or deploy this integration to production as part of this task.
- APK Market UI in the isolated branch targets the staging API. The PWA production branch remains untouched.
- The staging Worker must be deployed with `wrangler deploy --env staging` and its existing `MARKET_ADMIN_TOKEN` secret must be present before AFF HUB can authenticate. No production deployment is part of this integration.

## APK-only wiring
`affiliate/market-ui.js` is included by `scripts/prepare-mobile.mjs` in the generated Android web assets. The production PWA source and production subscription/payment Worker are not changed. This PR remains unmerged; do not merge or deploy the GitHub production branch as part of this staging operation.

## Operational constraints
- Do not run all feeds in one invocation; CPU limits can be exceeded.
- One feed is synchronized per scheduled execution.
- TopBuy needs a separate investigation/streaming parser before it can re-enter rotation.
- No fabricated links, prices, stock or product details.
