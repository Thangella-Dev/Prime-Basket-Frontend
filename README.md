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

It is already good for:

- advanced UI demos
- frontend stakeholder review
- backend integration
- cloud deployment preparation
- SEO and discoverability groundwork

It is not yet a full live commerce platform by frontend code alone. Final production launch still requires backend and cloud completion for:

- authentication and OTP APIs
- AI proxy/backend
- payment processing backend and webhook verification
- strict Firebase security rules
- production monitoring and logging
- secrets management and cloud rollout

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
- added a visible branded startup loading screen
- upgraded product, deals, and rail loading states with premium skeleton loaders
- refreshed key high-visibility icons across header, hero, chatbot, footer, and cart touchpoints
- made the Prime Basket logo return the home page view to the top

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
