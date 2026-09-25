# Wayfinder Wilds

A colourful Phaser dinosaur tower-defence adventure set during the Great Bloom. Players are Wayfinders who guide natural dinosaur migrations safely home by relighting a chain of ancient Waystones. The campaign has seven distinct sectors, illustrated story cards, multi-entrance routes, trails that open during a mission, Endless Survival, local production assets, offline/PWA support, accessibility options, and persistent campaign records.

## What is included

- `index.html` — the complete playable MVP
- Phaser bundled locally for reliable loading and offline support
- Seven Great Bloom sectors: Meadow Beacon, Twinwater Crossing, Sunken Orchard, Amber Quarry, Cloudstep Terraces, Fireflower Basin, and Skyneedle Beacon
- Multi-entrance and mid-mission trail-opening encounters
- 3 visually distinct Wayfinder tools: Trailcaller, Stonepulse, Mist Lantern
- 5 enemy types: Compy, Raptor, Triceratops, Dilophosaur, Rex Alpha
- 10 campaign waves per sector followed by Endless Survival
- Production dinosaur artwork for all five enemy classes
- Illustrated field-journal briefing and first-run interactive tutorial
- Distinct weapon, impact, frost, defeat and breach feedback
- Installable PWA manifest, offline fallback and app-icon direction
- A $275 opening budget that rewards choosing an early Ranger/Cannon/Ranger loadout before the full toolkit becomes affordable
- Credits, lives, upgrades, selling, pause and speed controls

## Run locally

Install dependencies, then run the local Vite server:

```powershell
npm install
npm start
```

The production runtime has no third-party CDN dependency.

## Verify

```powershell
npm test
npm audit --omit=dev
```

## Deploy to Cloudflare Workers

The production release is a static Cloudflare Worker deployment. Build the minimal runtime package, then publish it with Wrangler:

```powershell
npm run build
npx wrangler deploy
```

The deploy uploads only `dist/`—the game shell, local Phaser runtime, source modules, artwork, and PWA files. Tests, release notes, and development dependencies are excluded.
