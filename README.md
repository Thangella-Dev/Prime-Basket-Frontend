# Prime Basket

Prime Basket is a modern grocery and essentials storefront built with React and Vite. It is designed as a real-world commerce-ready frontend with multilingual support, dark mode, responsive mobile behavior, product discovery flows, cart and wishlist handling, account and address management, chatbot support, SEO foundations, and deployment hardening.

## What This Application Does

Prime Basket currently supports:

- home page hero, curated merchandising rails, and category-led discovery
- product browsing, product details, and related product journeys
- cart, wishlist, and quantity management
- account, orders, and address management flows
- location-aware address capture with map and manual coordinates support
- multilingual UI support
- light mode and dark mode
- chatbot widget and AI integration hooks
- SEO, geo-SEO, social preview, and structured metadata support
- premium startup loading screen, route loaders, and skeleton loading states
- inline in-app feedback for account, address, cart, and support flows instead of intrusive browser alerts

## Current Tech Stack

- React 18
- Vite 7
- JavaScript (JSX)
- Firebase Realtime Database
- local browser storage for selected frontend persistence
- CSS-based responsive UI
- Vercel deployment configuration

## Project Status

This project is in a strong frontend production-candidate state.

It is not honest to call it "perfect production-ready" yet.

It is already good for:

- advanced UI demos
- frontend stakeholder review
- backend integration
- cloud deployment preparation
- SEO and discoverability groundwork
- real QA handoff and backend-team integration work

It is not yet a full live commerce platform by frontend code alone. Final production launch still requires backend and cloud completion for:

- authentication and OTP APIs
- AI proxy/backend
- payment processing backend and webhook verification
- strict Firebase security rules
- production monitoring and logging
- secrets management and cloud rollout
- final cross-device production QA after backend integration

## Major Improvements Completed So Far

- fixed homepage curated shelf runtime crashes
- improved hero slider structure across desktop and mobile
- stabilized curated product rails and manual controls
- fixed mobile drawer, overlay, and interaction locking behavior
- fixed dark mode inconsistencies across key pages and controls
- improved mobile address modal layout and map-based location input
- added coordinate-based address support
- improved route handling and deep-link readiness
- added structured SEO and geo-SEO support
- improved deployment hardening and browser security headers
- cleaned invalid font and passive event console issues
- added resilient fallback catalog behavior so non-Swahili product views do not go blank when live Firebase data is missing or delayed on deploy
- improved deployed route product recovery with fallback lookup support
- improved location detection feedback so users can see which location was detected after clicking the location button
- fixed mobile notification panel opening behavior in the header
- added a visible branded startup loading screen
- upgraded product, deals, and rail loading states with premium skeleton loaders
- refined the premium startup loader with a smaller, sharper, more polished composition and motion treatment
- refreshed key high-visibility icons across header, hero, chatbot, footer, and cart touchpoints
- made the Prime Basket logo return the home page view to the top
- replaced account, help, address, and cart browser-alert interruptions with inline product-style notices
- completed a fresh frontend audit pass and production build verification on April 27, 2026
- aligned mobile header actions, notifications, basket placement, and badge positioning
- tightened mobile category rail width so product cards have better usable space
- fixed checkout/payment currency display to follow active language
- reduced oversized home hero and promo sections for better first-screen balance
- upgraded the mobile header and lower browse/action bar with a more premium glass-style treatment
- reduced the mobile hero/slideshow footprint further and fixed one-slide-at-a-time behavior on phones
- compressed mobile checkout cards, product rows, and sticky proceed CTA for better usable product space
- moved chatbot auto-visibility to home only and added manual PrimeBot access through the mobile side menu
- removed stale currency helper runtime crashes that could break some cart/checkout routes

## Local Development

1. Copy `.env.example` to `.env`
2. Fill in your Firebase and deployment values
3. Install dependencies and start the app

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Environment Variables

### Firebase

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`

### Site and SEO

- `VITE_SITE_URL`

### Backend and API

- `VITE_API_BASE_URL`

### AI Integration

- `VITE_AI_PROXY_URL`

### Local-only fallback values

- `VITE_GROQ_API_KEY`
- `VITE_GROQ_API_URL`
- `VITE_GROQ_MODEL`
- `VITE_ALLOW_UNSAFE_CLIENT_AI`
- `VITE_ENABLE_DEMO_AUTH`

Important:

- `VITE_ALLOW_UNSAFE_CLIENT_AI` must stay `false` in production
- `VITE_ENABLE_DEMO_AUTH` must stay `false` in production

## Production Readiness Summary

The frontend already includes:

- route-aware SEO metadata
- canonical URLs
- Open Graph and Twitter metadata support
- structured data
- `robots.txt`
- `sitemap.xml`
- `site.webmanifest`
- `security.txt`
- build-time SEO generation
- hardened deployment headers
- broader browser build target support
- improved responsive UI behavior
- premium loading and lazy-state UX
- stronger perceived quality for mobile and desktop shoppers
- more production-friendly in-app feedback handling for common user actions
- cleaner mobile header/navigation behavior
- mobile category/product layouts that are much closer to app-style commerce UX
- stronger deployed catalog resilience across language modes
- clearer location and notification feedback behavior in the header
- tighter mobile-first checkout, hero, and category density
- more premium glassmorphism styling across key mobile navigation surfaces
- home-only chatbot launcher with manual drawer access on other sections

## Latest QA and Audit Pass

The latest audit pass focused on:

- user-facing interaction quality
- runtime stability
- production-friendly UX behavior
- build verification

Completed in this pass:

- removed intrusive `alert()`-based feedback from account, address, cart, reorder, and support flows
- replaced those interruptions with inline notices that fit the Prime Basket UI better
- re-verified the production build successfully on April 27, 2026
- completed another mobile UX tightening pass across header, category browsing, checkout presentation, promo sizing, and currency behavior

Important note:

- the production build is verified locally
- a full deployed browser/device matrix QA pass is still recommended before final launch

## Can Real Users Use It After Backend Connection?

After real backend services, cloud rules, and payment/auth integrations are connected, this app is close to a real-user-ready level from the frontend side.

However, before public launch, it should still go through:

- deployed Vercel smoke testing
- real mobile-device QA
- auth/payment/order end-to-end validation
- production monitoring and rollback readiness checks

## Still Required Before Full Launch

- production auth service
- OTP verification backend
- AI proxy backend
- payment gateway backend/webhook validation
- finalized Firebase rules
- production observability and alerting
- cloud environment secrets handling

## Documentation

Detailed improvement and handoff docs are available in:

- [docs/Thangella_Improvements/README.md](docs/Thangella_Improvements/README.md)

Flutter migration planning is available in:

- [REACT_TO_FLUTTER.md](REACT_TO_FLUTTER.md)

Team communication draft is available in:

- [docs/Thangella_Improvements/11_Team_Lead_Update_Email.md](docs/Thangella_Improvements/11_Team_Lead_Update_Email.md)

## Recommended Next Steps

1. Connect real backend APIs for auth, AI, and payments.
2. Finalize Firebase security rules and storage policies.
3. Run a full QA pass across supported mobile and desktop browsers.
4. Add automated tests for core commerce flows.
5. Prepare production analytics, monitoring, and logging.
