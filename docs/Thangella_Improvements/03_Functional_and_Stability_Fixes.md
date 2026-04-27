# 03 Functional and Stability Fixes

## Startup Crash Fix

- Fixed the startup/runtime failure caused by undefined curated section items trying to render product properties like `name`.
- Added safer rendering and filtering around homepage curated data.

## Render Safety

- Reduced blank-screen risk caused by malformed or missing shelf items.
- Added more defensive handling around product arrays used in homepage sections.

## Address Modal Improvements

- Improved the enter-address-details modal layout on mobile.
- Added map selection support.
- Added manual latitude and longitude entry support.
- Added reverse location filling support from coordinate input where possible.
- Added map fallback behavior if static preview/map provider content fails.
- Replaced blocking validation alerts with inline modal error messaging for a smoother checkout/address experience.

## Map Selection Behavior

Users can now:

- detect current location
- open a map picker
- pin/select location
- manually enter latitude/longitude
- save the result back into address flow

## Chat Persistence Improvement

- Replaced temporary in-memory chat session handling with local browser persistence.
- Chat sessions now survive page reloads in the frontend.

## Important Limitation

Chat persistence is now stable for one browser/device, but it is still not shared-cloud persistence.

That means:

- no cross-device sync yet
- no backend session ownership yet
- no centralized conversation storage yet

## Product Page Sharing

- Improved share behavior so product sharing can use the real current page URL.

## Routing and State Stability

- Added real path generation for major app pages.
- Improved browser history behavior for category and product pages.
- Improved state restoration behavior through meaningful URLs.

## Header and Drawer Stability

- Fixed the mobile first-scroll header/search flicker behavior on the home page.
- Improved side drawer behavior so it opens as a proper overlay instead of getting trapped inside header/page stacking issues.
- Locked background app interaction while the drawer is open.

## Interaction Feedback Quality

- Replaced browser `alert()` popups in profile save, address management, cart address handling, reorder actions, and help/reporting flows.
- Added inline product-style notices so user actions now feel consistent with the rest of the UI.
- Reduced disruptive browser-native interruptions that can feel unstable or unfinished in production.

## Console Cleanup

- Removed invalid custom font loading that was causing browser font decode warnings.
- Fixed passive wheel-event warnings coming from curated homepage shelf interactions.

## Loading and Lazy-State Improvements

- Added a visible branded startup loading screen for initial app open.
- Added premium lazy-route loader support for suspense-based page transitions.
- Replaced plain placeholder blocks with richer skeleton loading states in key product surfaces.
- Improved perceived app quality during data and route loading.

## Latest Verification Note

- The production build was re-verified successfully after the latest interaction-feedback cleanup on April 27, 2026.
