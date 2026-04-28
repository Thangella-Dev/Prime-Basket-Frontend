# 08 File Change Reference

## Purpose

This file groups the major updated files category-wise so developers can quickly locate where each improvement lives.

## Core App and Routing

- `src/App.jsx`
- `src/utils/appSeo.js`

What changed:

- real path generation
- route hydration
- history sync
- dynamic SEO application
- route-ready rendering behavior

## Header Footer and Global Layout

- `src/components/Header.jsx`
- `src/components/Footer.jsx`
- `src/components/Layout.jsx`
- `public/style.css`

What changed:

- header visual fixes
- dark-mode fixes
- footer visibility changes
- logo accessibility improvement
- responsive styling cleanup
- first-scroll search/header stability improvements
- mobile drawer portal overlay behavior
- background interaction locking while drawer is open
- console-related font cleanup
- logo-to-top scroll return behavior
- clearer detected-location feedback after manual location detection
- fixed mobile notifications panel opening and layering behavior
- premium glass-style mobile header and lower browse/action bar refinements
- manual PrimeBot access from the side menu while keeping the floating launcher home-only
- automatic keyboard dismissal after search selection/chat send actions
- premium persistent detected-location banner below the header

## Homepage Hero and Curated Shelves

- `src/components/HeroSlider.jsx`
- `src/pages/HomePage.jsx`
- `public/style.css`

What changed:

- hero alignment
- hero sizing and cropping fixes
- curated rail behavior
- shelf control placement
- mobile and desktop balance improvements
- wheel-event warning cleanup for curated rails
- premium skeleton loaders for homepage products, deals, and rails
- premium icon refresh for key product interaction actions
- smaller mobile slideshow footprint with cleaner rounded framing
- fixed mobile one-slide-at-a-time hero movement behavior

## Loading Experience and Premium Perceived Quality

- `src/components/PremiumPageLoader.jsx`
- `src/App.jsx`
- `public/style.css`
- `src/components/Products.jsx`
- `src/pages/CategoryPage.jsx`
- `src/pages/ProductDetailPage.jsx`

What changed:

- full-screen startup loader
- suspense fallback loader
- premium skeleton loading system
- responsive loader styling
- dark-mode loader support
- smaller and more premium loader composition with progress-style motion

## Category and Product Browsing

- `src/pages/CategoryPage.jsx`
- `src/pages/ProductDetailPage.jsx`
- `src/data/catalogFallback.js`
- `src/components/Products.jsx`
- `src/pages/HomePage.jsx`
- `src/App.jsx`

What changed:

- dark-mode category fixes
- better share support
- route-aware SEO compatibility
- fallback catalog protection for deployed non-Swahili browsing flows
- safer category/home/product route recovery when live Firebase data is empty or unavailable

## Address and Account Flows

- `src/components/AddressModal.jsx`
- `src/pages/AccountPage.jsx`
- `src/pages/CartPage.jsx`

What changed:

- mobile modal safety
- map picker support
- coordinate input support
- action button visibility improvements
- inline account/cart/address/support notices replacing browser alert popups
- compressed mobile checkout cards and sticky checkout CTA for better screen usage

## AI Chat and Persistence

- `src/services/groqService.js`
- `src/services/firebaseApi.js`
- `src/utils/network.js`

What changed:

- safer AI production usage model
- local chat persistence instead of memory-only behavior
- timeout-protected network requests

## Build Deployment and Environment

- `index.html`
- `vite.config.js`
- `vercel.json`
- `.env.example`
- `README.md`
- `package.json`

What changed:

- metadata
- build behavior
- security/cache headers
- env documentation
- SEO file generation at build time
- CSP and browser-permissions hardening
- latest QA and audit status documentation updates

## Public SEO Files

- `public/robots.txt`
- `public/sitemap.xml`
- `public/site.webmanifest`
- `public/security.txt`

## Internal Script Organization

- `scripts/generate-seo-files.mjs`
- `scripts/catalog-tools/*`

What changed:

- SEO public file generation
- removal of helper tooling from public deployment surface

## Audit and Handoff Documentation

- `docs/Thangella_Improvements/README.md`
- `docs/Thangella_Improvements/03_Functional_and_Stability_Fixes.md`
- `docs/Thangella_Improvements/12_Audit_and_QA_Update_2026_04_27.md`
- `docs/Thangella_Improvements/13_English_Product_Fetch_Issue_and_Fix.md`

What changed:

- latest audit summary
- latest verification notes
- latest UX/stability cleanup references
- latest mobile header, chatbot access, hero sizing, checkout density, and runtime currency-fix references
- dedicated explanation of the English-vs-Swahili deployed catalog behavior and the implemented fallback hardening
