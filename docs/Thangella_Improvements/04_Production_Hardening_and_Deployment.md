# 04 Production Hardening and Deployment

## Frontend Production Hardening Completed

### AI Safety

- Frontend now expects `VITE_AI_PROXY_URL` for production AI usage.
- Unsafe direct browser-side AI provider calls are no longer assumed as normal production behavior.
- `VITE_ALLOW_UNSAFE_CLIENT_AI` is treated as an explicit opt-in only.

### Auth Safety

- Demo OTP fallback behavior was tightened.
- Demo auth now remains development-oriented and should stay disabled in real production.

### Browser and Build Compatibility

- Build target was improved for broader compatibility.
- Vendor code splitting was preserved/improved.
- Route-level lazy loading remains active.

### Deployment Headers

- Security-related headers were added/improved in deployment config.
- Cache behavior was improved for public assets and SEO metadata files.

### Public Surface Cleanup

- Internal helper scripts and processing files were moved out of `public`.
- This prevents accidental public exposure of non-runtime artifacts.

## Files Supporting Production Readiness

- `index.html`
- `vite.config.js`
- `vercel.json`
- `.env.example`
- `README.md`
- `package.json`
- `scripts/generate-seo-files.mjs`

## What Is Production-Ready on the Frontend

- Route-aware page rendering
- SEO/public metadata layer
- deploy-oriented static files
- frontend persistence behavior
- dark mode and responsive behavior
- cleaner public build output
- premium loading behavior and cleaner in-app feedback flows
- stronger mobile commerce navigation and category browsing structure

## What Is Still Not Fully Finished for Live Commerce

- real backend auth service
- AI proxy backend
- payment webhook/backend validation
- Firebase rules and cloud enforcement
- monitoring, logging, alerts, analytics review
- deployed browser/device QA after backend connection

## Honest Deployment Position

The frontend is now strong enough to connect real backend/cloud services and move into launch-preparation work.

That means:

- frontend polish is no longer the main blocker
- backend security and commerce integrity are now the main blockers
- a real release should still wait for deployed QA after the backend is connected

## Deployment Recommendation

Before launch:

1. Set `VITE_SITE_URL` to the final production domain
2. Set `VITE_API_BASE_URL` to the real backend API
3. Set `VITE_AI_PROXY_URL` to the backend AI proxy
4. Keep `VITE_ALLOW_UNSAFE_CLIENT_AI=false`
5. Keep `VITE_ENABLE_DEMO_AUTH=false`
6. Review Firebase rules before exposing live catalog/order data
