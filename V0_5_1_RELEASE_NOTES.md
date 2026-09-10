# Jurassic Outpost v0.5.1 — Performance Hotfix

- Pools up to 20 combat labels instead of creating and destroying a Phaser text object for every hit.
- Reuses generated Web Audio noise buffers across weapon shots.
- Caps transient combat particles at 72 active effects while preserving normal-load visuals.
- Records visible and background long frames through `window.__JO_PERF` for field diagnosis.
- Preserves v0.5 gameplay balance, wave pacing, art, and combat rules.
