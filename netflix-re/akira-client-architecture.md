# Akira Client Architecture (public reverse engineering)

Akira is the internal name for Netflix's web SPA. Evidence from headers: x-netflix.context.ui-flavor: akira, x-netflix.clienttype: akira.

## Composition
- React UI layer using Hawkins design system (observed version 5.13.0)
- Integrates Cadmium player for video
- Ichnaea for event logging
- FTL Probe for CDN selection
- Server-rendered shell + client hydration

## Key behaviors observed
- Prefetch of DRM manifests and segments on browse
- Capability negotiation (client declares supported entity types)
- Row prefetch on hover (MiniModalQuery)
- No service worker on web

## Integration points
- GraphQL (persisted queries by UUID) at web.prod.cloud.netflix.com/graphql
- Legacy Falcor/Shakti at /nq/website/memberapi/release/pathEvaluator
- MSL for secure token and manifest exchange
