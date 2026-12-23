# Netflix Web Architecture Notes (public reverse engineering)

Compiled from public design measurements, network analysis writeups, and open engineering sources. Authenticated browse experience requires login; these notes cover what is observable without credentials.

## Client
- SPA named Akira in internal references
- Video player component: Cadmium
- Dual API surface in production:
  - GraphQL endpoint: POST https://web.prod.cloud.netflix.com/graphql (persisted queries by UUID)
  - Legacy Falcor/Shakti: POST https://www.netflix.com/nq/website/memberapi/release/pathEvaluator (JSON graph paths)

## Named subsystems (from traffic analysis)
- Cadmium: web player, licensed manifest endpoint
- Shakti: legacy member API
- Falcor: data fetching library (JSON Graph)
- Pinot: search backend
- Open Connect: CDN for video

## Public landing page structure
- Marketing hero with email capture
- Trending Now row
- Feature cards
- FAQ accordion
- Footer

## Design constraints observed
- Flat UI, no box-shadows on primary surfaces
- Depth via color layering and gradients
- Red reserved for logo and primary CTAs only
- High contrast white text on black

## Limitations
Full authenticated rows, hover mini-modals, trailer previews, and personalized recommendations are behind the login wall and reCAPTCHA. Additional capture requires a valid session.
