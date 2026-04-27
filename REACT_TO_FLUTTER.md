# React to Flutter

## Purpose

This document explains how the current Prime Basket React application should be converted into a Flutter application inside Android Studio, with enough detail for planning, architecture, implementation, and phased delivery.

## Current React Application Scope

The existing app already contains these functional areas:

- home page and hero merchandising
- curated product rails
- category browsing
- product detail pages
- cart and wishlist
- account and order sections
- address management and map-based location input
- multilingual support
- dark mode and responsive UI
- chatbot widget integration hooks
- SEO and deployment-oriented web readiness

## Migration Goal

The target Flutter application should preserve:

- the Prime Basket brand and visual feel
- shopping flows and business logic
- address and location flows
- backend integration design
- theme and language support

The Flutter app should improve:

- native mobile performance
- stronger state management
- platform APIs for maps and permissions
- Android-first release readiness

## Recommended Flutter Stack

### Core

- Flutter stable
- Dart
- Android Studio

### State Management

Recommended:

- Riverpod

Alternatives:

- Bloc
- Provider

Riverpod is recommended because the React app already has many shared UI states, async flows, and cross-screen dependencies that map well to provider-driven architecture.

### Routing

Recommended:

- `go_router`

### Networking

- `dio`

### Local Persistence

- `shared_preferences` for simple settings
- `hive` or `isar` for richer offline/local data

### Backend

- Firebase for current data continuity
- REST APIs for auth, AI proxy, and payments

### Maps and Location

- `google_maps_flutter` or `flutter_map`
- `geolocator`
- `geocoding`

### UI Utilities

- `cached_network_image`
- `flutter_svg`
- `intl`

## Suggested Flutter Folder Structure

```text
lib/
  core/
    config/
    constants/
    theme/
    utils/
    services/
  data/
    models/
    repositories/
    datasources/
  features/
    home/
    categories/
    product/
    cart/
    wishlist/
    account/
    address/
    auth/
    chatbot/
  shared/
    widgets/
    layout/
    localization/
  app/
    router/
    app.dart
main.dart
```

## Feature-by-Feature Conversion Plan

### 1. App Shell

Convert:

- header/navigation concepts into a Flutter app bar + drawer + bottom actions where needed
- page shell into `Scaffold`
- modal drawer behavior into Flutter `Drawer` or custom full-screen overlay drawer

Important:

- keep drawer behavior modal
- prevent background interaction while drawer is open

### 2. Home Page

Convert:

- hero slider into `PageView`
- curated shelves into horizontal `ListView.builder`
- CTA sections into reusable cards

Important:

- preserve responsive spacing
- keep image sizing balanced on small screens

### 3. Product and Category Browsing

Convert:

- category pages into filterable Flutter screens
- product cards into reusable widgets
- product details into separate route with related products

Important:

- preserve add-to-cart and wishlist state sync

### 4. Cart and Wishlist

Convert:

- cart state into a global state provider
- wishlist state into separate provider/module
- quantity updates into controlled service methods

### 5. Account and Address

Convert:

- address modal into full-screen bottom sheet or modal page
- coordinate input and map picking into native Flutter forms
- saved addresses into a repository-backed store

### 6. Chatbot

Convert:

- chat widget into floating action button + modal screen
- AI calls into backend-proxied API methods

Important:

- do not expose provider secrets in Flutter app binaries

## React to Flutter Mapping

### UI Mapping

- React component -> Flutter widget
- page component -> screen widget
- props -> constructor parameters
- local state -> `StatefulWidget` or provider state
- CSS -> `ThemeData`, `BoxDecoration`, layout widgets

### State Mapping

- React `useState` -> local widget state or provider state
- React `useEffect` -> `initState`, `ref.listen`, controller lifecycle
- local storage -> `shared_preferences` or local database

### Routing Mapping

- route/page string logic -> typed `go_router` routes
- product/category deep links -> named route params

## Backend Integration Strategy

The safest path is not to rebuild backend logic first. Reuse or define backend contracts, then connect Flutter to the same APIs.

Needed backend layers:

- auth and OTP endpoints
- product/catalog endpoints or Firebase-access layer
- address/location services
- AI proxy endpoint
- payment initiation and verification endpoints

## How the Flutter App Should Connect to Backend

This section is meant for the Android Studio and Flutter team so they can clearly understand how backend integration should be handled after the React app is converted.

### Recommended Architecture

Use a layered flow like this:

```text
Flutter UI
  -> Riverpod/Bloc state layer
  -> Repository layer
  -> Remote data source / Firebase data source
  -> Backend APIs / Firebase
```

This keeps:

- UI simple
- business logic reusable
- API handling testable
- backend migration easier later

### Environment Configuration in Flutter

Do not hardcode production URLs or secrets directly into widget code.

Recommended approach:

- use `--dart-define` values for environment configuration
- store non-secret app config in a central `AppConfig`
- keep provider secrets only on backend, never in the Flutter app

Suggested values:

- `API_BASE_URL`
- `AI_PROXY_URL`
- `FIREBASE_PROJECT_ID`
- `MAP_PROVIDER_KEY` if using a provider that requires one
- `APP_ENV`

Example command:

```bash
flutter run \
  --dart-define=API_BASE_URL=https://api.primebasket.com \
  --dart-define=AI_PROXY_URL=https://api.primebasket.com/ai \
  --dart-define=APP_ENV=production
```

### Suggested Flutter Config File

Create something like:

```dart
class AppConfig {
  static const apiBaseUrl = String.fromEnvironment('API_BASE_URL');
  static const aiProxyUrl = String.fromEnvironment('AI_PROXY_URL');
  static const appEnv = String.fromEnvironment('APP_ENV', defaultValue: 'development');
}
```

### Firebase Connection in Flutter

If the team wants to keep Firebase:

1. create the Flutter app in Firebase Console
2. add Android package details
3. download `google-services.json`
4. place it in `android/app/`
5. initialize Firebase in `main.dart`

Typical packages:

- `firebase_core`
- `firebase_auth` if needed
- `firebase_database` or `cloud_firestore`
- `firebase_messaging` if push notifications are added later

Important:

- Firebase config in the app is normal
- security must be enforced by Firebase rules, not by hiding config

### API Client Setup in Flutter

Use `dio` for all backend HTTP calls.

Create a single reusable client:

```dart
final dio = Dio(
  BaseOptions(
    baseUrl: AppConfig.apiBaseUrl,
    connectTimeout: const Duration(seconds: 15),
    receiveTimeout: const Duration(seconds: 20),
    headers: {
      'Content-Type': 'application/json',
    },
  ),
);
```

Then create services like:

- `AuthApiService`
- `CatalogApiService`
- `CartApiService`
- `AddressApiService`
- `PaymentApiService`
- `ChatApiService`

### Authentication and OTP Flow

The Flutter app should not generate or validate OTP locally.

Recommended flow:

1. user enters phone number
2. Flutter calls backend `send-otp`
3. backend sends OTP through provider
4. user enters OTP
5. Flutter calls backend `verify-otp`
6. backend returns auth token and user profile
7. Flutter stores token securely

Store auth tokens with:

- `flutter_secure_storage`

Do not store auth tokens only in shared preferences.

### Product and Category Data

Two acceptable approaches:

#### Option A: Continue with Firebase-backed catalog

Use Firebase as the read source for:

- categories
- products
- merchandising data

This is faster if the current app already depends heavily on Firebase data shape.

#### Option B: Move to backend REST APIs

Expose endpoints like:

- `GET /categories`
- `GET /categories/:slug/products`
- `GET /products/:id`
- `GET /home`

This is more scalable for enterprise commerce architecture.

Recommended long-term direction:

- backend-owned APIs
- optional Firebase only for selected realtime features if needed

### Address and Location Connection

The Flutter app should support both:

- device geolocation
- manual coordinate entry

Recommended flow:

1. get device location with `geolocator`
2. send latitude and longitude to backend or geocoding provider
3. receive normalized address response
4. allow user to adjust landmark, pincode, receiver details
5. save final address through backend

Suggested backend endpoints:

- `POST /addresses/reverse-geocode`
- `POST /addresses`
- `PUT /addresses/:id`
- `GET /addresses`

### Chatbot and AI Connection

Do not call LLM providers directly from Flutter.

Correct flow:

1. Flutter sends chat input to `AI_PROXY_URL`
2. backend enriches request if needed
3. backend calls provider securely
4. backend returns safe response payload

Suggested endpoint:

- `POST /ai/chat`

Optional future endpoints:

- `POST /ai/recommend`
- `POST /ai/order-help`

### Payment Integration

Flutter should only start the payment flow, not own payment verification logic.

Recommended flow:

1. Flutter sends order summary to backend
2. backend creates payment intent or order with provider
3. backend returns payment session/order info
4. Flutter opens SDK or payment screen
5. backend verifies webhook/payment result
6. Flutter fetches final order state from backend

Suggested endpoints:

- `POST /payments/create-order`
- `POST /payments/verify`
- `GET /orders/:id`

### Notifications and Support Features

If notifications are added later:

- use Firebase Cloud Messaging
- store notification metadata in backend or user profile service

If support chat/order help is added:

- keep session ownership on backend
- sync user identity through auth token

### Suggested Repository Layer in Flutter

Repositories should hide where data comes from.

Example:

- `AuthRepository`
- `CatalogRepository`
- `ProductRepository`
- `CartRepository`
- `AddressRepository`
- `OrderRepository`
- `ChatRepository`

This helps if the team later changes from Firebase reads to API reads.

### Suggested Error Handling Strategy

Handle these cases centrally:

- no internet
- timeout
- unauthorized session
- server validation errors
- empty catalog results
- map/geolocation permission denial

Create a shared failure model so UI does not parse raw backend messages everywhere.

### Suggested Android Studio Project Checklist

When the team creates the Flutter project in Android Studio, they should complete:

1. add Firebase Android app and `google-services.json`
2. configure `minSdkVersion` based on plugin requirements
3. add environment config using `--dart-define`
4. create `dio` base client
5. add `flutter_secure_storage`
6. create repository and service layers
7. wire auth token interceptor
8. add logging only for debug builds
9. set up release signing
10. test API, map, and payment flows on real devices

### Main Rule for the Team

The Flutter app should be a client only.

That means:

- no provider secrets in app code
- no payment verification in app code
- no OTP generation logic in app code
- no business-critical trust decisions in app code

All secure logic should live in backend services.

## Suggested Migration Phases

### Phase 1

- initialize Flutter app shell
- set up theme, routing, localization, state management
- recreate home page

### Phase 2

- category page
- product detail
- cart and wishlist

### Phase 3

- login/auth
- account
- address and map picker

### Phase 4

- chatbot
- notifications
- payment integration

### Phase 5

- QA
- optimization
- Play Store release preparation

## Important Things to Rebuild Carefully

- mobile drawer and overlay behavior
- dark mode parity
- hero slider sizing and responsiveness
- curated rails interactions
- address map and coordinate flows
- cart persistence
- multilingual support

## Flutter-Specific Improvements Recommended

- stronger domain model typing
- offline-aware repository layer
- cleaner async error handling
- platform permission handling
- image caching and skeleton loading
- testable service boundaries

## Suggested Data Model Areas

Create Dart models for:

- product
- category
- cart item
- wishlist item
- user profile
- address
- order
- notification
- chat message

## Testing Plan for Flutter

- widget tests for product cards, cart rows, and address forms
- integration tests for add-to-cart, checkout, and drawer behavior
- device testing for Android phone/tablet breakpoints

## Readiness Assessment

This React app is mature enough to act as the product and UX blueprint for a Flutter rewrite.

That means:

- design intent is already clear
- primary user flows are already defined
- backend requirements are already mostly identified

What still needs planning before Flutter development begins:

- exact backend API contract decisions
- Firebase vs API ownership boundaries
- payment provider strategy
- offline behavior expectations
- push notification plan

## Recommended Next Step for Flutter Migration

Create a separate Flutter project and begin with:

1. theme system
2. routing
3. shared product model
4. home screen
5. cart state

Once those are stable, the rest of the migration becomes much easier and more consistent.
