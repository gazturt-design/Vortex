# Content Data Model (observed fields)

VIDEO base:
- videoId (int)
- title
- __typename: Show | Movie | Episode
- unifiedEntityId: "Video:xxxx"
- isAvailable, isPlayable
- latestYear
- cast[], creators[], directors[]
- genreTags[], moodTags[]
- contentAdvisory (certificationValue, maturityLevel, reasons)
- similars[]
- supplementalVideosList[] (trailers)
- playbackBadges[] (VIDEO_HD, AUDIO_FIVE_DOT_ONE...)
- isInPlaylist, playlistActions[]

SHOW extends VIDEO:
- numSeasons
- seasons[] → SEASON → episodes[]
  - number, title, runtimeSec
  - watchStatus: NEVER_WATCHED | IN_PROGRESS | WATCHED
  - bookmark: {position, ts}

Capability negotiation present in search queries.
