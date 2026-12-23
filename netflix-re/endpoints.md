# Observed Endpoints (public traffic analysis)

GraphQL (new):
POST https://web.prod.cloud.netflix.com/graphql
- persisted queries (UUID + version)
- operations: DetailModal, SearchPageQueryResults, MiniModalQuery, membership status

Falcor/Shakti (legacy):
POST https://www.netflix.com/nq/website/memberapi/release/pathEvaluator
- form-urlencoded paths
- query params: webp=true, drmSystem=widevine, falcor_server=0.1.0
- example path: ["usp","cloudGames","hasMerchedBetaMessage"]

MSL / DRM:
POST /nq/msl_v1/nrdjs/pbo_tokens/^1.0.0/router?reqName=aleProvision
POST /msl/playapi/cadmium/licensedmanifest/1
- Content-Encoding: msl_v1
- prefetch/licensedManifest on browse

CDN / streaming:
GET https://[oca].nflxvideo.net/range/[start]-[end]?o=1&v=31&e=[expiry]&t=[token]
- byte-range, signed, ~300-600KB video / 25-50KB audio chunks
- no standard DASH

FTL probe:
GET /api/ftl/probe?monotonic=false&device=web&iter=0

Logging:
logs.netflix.com/log/www/cl/2
www.netflix.com/ichnaea/log
ichnaea-web.netflix.com/log

Images:
https://occ.nflxso.net/dnm/api/v6/...
