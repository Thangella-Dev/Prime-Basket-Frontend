# 07 Next Recommended Improvements

## Immediate Next Phase

### Backend and Cloud

- connect real auth backend
- connect AI proxy backend
- apply strict Firebase rules
- implement real order persistence
- implement payment validation/webhooks if payments are live

### QA

Run final QA across:

- desktop Chrome
- desktop Edge
- Android Chrome
- iPhone Safari
- dark mode
- product deep links
- category deep links
- address flow
- cart, wishlist, account, checkout
- notification behavior and mobile header actions
- language-linked currency behavior in cart and payment flows
- mobile category rail width and product-card balance

## Recommended Product Maturity Improvements

### Performance

- optimize hero and banner image weights
- serve modern image sizes and formats
- reduce large asset usage where possible
- add real image CDN strategy
- audit chatbot bundle and optional-load behavior further

### SEO

- add richer category landing copy
- generate product sitemap dynamically from live data
- add FAQ schema where relevant
- add local city/service-area pages if business expands
- consider SSR or static pre-rendering for stronger crawl quality

### Security

- add rate limiting on auth and AI endpoints
- add backend input validation
- add payment fraud checks if relevant
- add CSP planning for final deployment
- add monitoring and error alerting

### Commerce Features

- real inventory sync
- live stock states
- real offer engine
- coupon validation from backend
- order tracking from backend
- user profile sync from backend

### Admin and Operations

- admin dashboard for orders
- vendor/supplier management
- delivery slot management
- support ticket backend

## Suggested Technical Next Sprint

1. Backend auth integration
2. Firebase rules lockdown
3. AI proxy integration
4. real order storage
5. payment validation design
6. final QA and launch checklist

## Honest Priority Guidance

If the goal is real production launch soon, the most important next improvements are not more UI polish.

The highest-value next work is:

- backend auth
- secure AI proxy
- cloud/database rules
- payment and order integrity
- monitoring and operational readiness

## Plain-English Launch Position

The app is now much closer to launch than to prototype status.

But the safe launch order should still be:

1. connect backend and cloud services
2. validate auth, payment, order, and AI flows in deployed environments
3. run real device QA
4. launch with monitoring and rollback readiness
