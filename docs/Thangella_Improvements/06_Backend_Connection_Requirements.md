# 06 Backend Connection Requirements

## Purpose

This document explains what still needs to be connected outside the frontend for a complete real-world commerce deployment.

## Required Backend Services

### 1. Auth API

Frontend variable:

- `VITE_API_BASE_URL`

Expected responsibilities:

- send phone OTP
- verify phone OTP
- return secure auth session/token
- own user identity and session lifecycle

Suggested endpoints:

- `POST /api/auth/send-phone-otp`
- `POST /api/auth/verify-phone-otp`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

## 2. AI Proxy

Frontend variable:

- `VITE_AI_PROXY_URL`

Expected responsibilities:

- receive chat prompt payload from frontend
- securely call AI provider
- keep provider secrets on server side
- apply abuse control and rate limiting
- optionally log or audit usage

## 3. Firebase / Cloud Data Rules

Required work:

- lock down Realtime Database rules
- lock down Storage rules
- review any write paths
- protect internal/admin-only data

## 4. Payment Backend

If payments go live, frontend alone is not enough.

Required backend responsibilities:

- create payment intents/orders
- validate payment completion
- verify webhook signatures
- store transaction records
- reconcile delivery/order states

## 5. Order Management Backend

Needed for real commerce maturity:

- persistent order storage
- user-linked order history
- admin fulfillment status changes
- cancellation/return handling
- invoice generation

## 6. Chat Persistence Backend

Current state:

- chat sessions are now browser-persistent only

Needed next for real use:

- user-linked cloud session store
- multi-device sync
- support/admin transcript visibility if required

## Environment Variables Required

### Already supported in frontend

- `VITE_SITE_URL`
- `VITE_API_BASE_URL`
- `VITE_AI_PROXY_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`

### Must stay disabled in production

- `VITE_ALLOW_UNSAFE_CLIENT_AI=false`
- `VITE_ENABLE_DEMO_AUTH=false`

## Suggested Backend Rollout Order

1. Auth API
2. Firebase rules
3. AI proxy
4. Order persistence
5. Payment backend/webhooks
6. Monitoring/logging

## Final Backend Handoff Note

The frontend now clearly separates production-safe expectations from development/demo behavior, so backend teams can connect into a cleaner application surface than before.

## After Backend Connection, Is the App Ready for People to Use?

After the following are completed correctly:

- real auth API
- secure AI proxy
- strict Firebase rules
- order persistence
- payment validation and webhooks
- cloud monitoring/logging

the application can move to a real-user launch readiness stage.

Important honest note:

- backend connection alone is not the very last step
- the team should still complete deployed QA, payment/auth verification, and rollback/monitoring checks before public release
