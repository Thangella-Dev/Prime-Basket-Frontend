# 09 Production Audit - April 26, 2026

## Purpose

This document records the final frontend production audit pass completed on April 26, 2026.

It explains:

- what was checked
- what issues were found
- what was fixed in this audit
- what still depends on backend or cloud infrastructure

## Audit Areas Checked

- application startup and runtime safety
- routing and deep-link support
- mobile and desktop compatibility
- browser storage safety
- API and network resilience
- location and microphone browser permissions
- deployment headers and security policy
- SEO output and build integrity
- bundle behavior and lazy-loading structure

## Issues Found During This Audit

### 1. Browser storage access was still inconsistent

Some account and address flows still used raw `localStorage` access instead of the existing safe storage wrappers.

Risk:

- failures in privacy-restricted browsers
- storage exceptions causing broken account/address behavior

### 2. API and geocoding requests had no shared timeout protection

Auth OTP requests, catalog fetches, AI calls, and reverse geocoding could wait too long or fail without clean timeout behavior.

Risk:

- hanging UI states
- poor supportability during slow-network conditions
- harder production diagnostics

### 3. Production headers were too strict in one important place

The deployment `Permissions-Policy` disabled microphone access completely.

Risk:

- chat voice input could fail in production even though the feature exists in the UI

### 4. External map fallback link needed safer target handling

The map fallback link already opened in a new tab, but it was improved further for safer external navigation handling.

## Fixes Implemented In This Audit

## Shared Network Safety

Added:

- `src/utils/network.js`

What it does:

- provides `fetchWithTimeout`
- provides safer JSON response parsing for non-ideal backend responses
- reduces hanging requests in production

## Location and Geocoding Hardening

Updated:

- `src/utils/locationService.js`

What changed:

- reverse geocoding now uses request timeout protection
- coordinates are encoded more safely
- geolocation detection checks browser support more defensively
- reverse geocode requests use `no-store` behavior for fresher responses

## Auth Flow Hardening

Updated:

- `src/components/PhoneAuthModal.jsx`

What changed:

- OTP send and verify requests now use timeout-protected fetch logic
- response parsing is safer when backend responses are not perfectly JSON-shaped
- API failure handling is cleaner and more production-friendly

## Safer Account and Address Persistence

Updated:

- `src/pages/AccountPage.jsx`

What changed:

- moved remaining raw storage access to `safeLocalGet` and `safeLocalSet`
- reduces browser/storage compatibility issues

## Catalog and AI Fetch Resilience

Updated:

- `src/services/groqService.js`

What changed:

- Firebase catalog calls now use timeout-protected fetches
- AI proxy and direct AI calls now use timeout-protected fetches
- catalog config is validated before network access
- fallback category fetching now handles bad HTTP responses more safely

## Safer Map Fallback Navigation

Updated:

- `src/components/AddressModal.jsx`

What changed:

- added `noopener noreferrer` to the external fallback map link

## Deployment Security and Compatibility

Updated:

- `vercel.json`

What changed:

- fixed `Permissions-Policy` so microphone and geolocation remain available for same-origin app features
- added `Strict-Transport-Security`
- added a stricter `Content-Security-Policy`
- added cache-control guidance for `index.html`

## Verification Result

Build verification completed successfully:

- `npm run build`

Result:

- passed

## Current Frontend Audit Status

After this audit, the frontend is in a stronger production-ready state for:

- routing
- SEO
- browser compatibility
- storage safety
- deployment security headers
- network timeout handling
- mobile UI behavior
- lazy-loaded page structure

## Important Remaining Dependencies

These items are still required outside the frontend repo before a true live production launch:

- real backend auth endpoints
- real AI proxy endpoint
- secure Firebase rules
- payment backend and webhook verification
- production monitoring and alerting
- cloud secrets management
- real domain rollout and TLS validation

## Recommended Next Step

Before live go-live, pair this frontend with:

- a backend deployment checklist
- Firebase rules review
- payment integration review
- manual QA across Chrome, Edge, Safari, and Android WebView
- Lighthouse and real-device performance pass on the final hosted domain
