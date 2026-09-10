# Jurassic Outpost

A Phaser-based dinosaur tower-defence game. v0.12.3 delivers a ten-sector campaign, Endless Survival, illustrated mission story cards, local production assets, offline/PWA support, accessibility options, performance diagnostics, persistent sector-mastery medals with pre-deployment planning, rewarding daily field assignments, completion streak tracking, campaign-wide mastery records, per-sector high scores, reliable enemy support abilities, true Raptor opening sprints, recoverable Triceratops shields with a live shield bar, adaptive role-aware tower targeting, deliberate armoured-healer threat packs, and a compact mobile-safe tower priority readout. Jungle Perimeter is the publication-quality vertical slice and production template for future sectors.

## What is included

- `index.html` — the complete playable MVP
- Phaser bundled locally for reliable loading and offline support
- Jungle Perimeter map
- 3 visually distinct tower types: Ranger, Cannon, Cryo
- 5 enemy types: Compy, Raptor, Triceratops, Dilophosaur, Rex Alpha
- 10 campaign waves followed by Endless Survival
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
