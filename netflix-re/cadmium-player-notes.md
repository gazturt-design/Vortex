# Cadmium Player Notes

Cadmium is Netflix's proprietary web video player (cadmium-playercore series, e.g. 6.0055.xxx).

## Core stack
- MSE for buffering
- EME for DRM (Widevine on Chrome)
- MSL for authenticated/encrypted control plane
- Custom adaptive streaming (byte-range HTTP, not standard DASH)
- Playgraph directed graph for timelines, ads, branching, live

## Key components (from public deobfuscation analyses)
- PlaybackInstance: main orchestrator
- ASE Engine: adaptive streaming singleton
- MSL stack for license/manifest
- ABR with multiple throughput estimators + buffer simulation

## Public deobfuscated source
Full deobfuscated cadmium-playercore v6.0055.939.911 is available on GitHub (hoonseokkim/netflix-cadmium-player). ~2140 files, complete identifier resolution and control-flow recovery.

## Runtime patches
Projects like Turbo-Recadmiumator demonstrate runtime patching of the playercore for bitrate selection and profile enabling.
