# Jurassic Outpost v0.5 — Jungle Perimeter Vertical Slice

## Player-facing changes

- Replaced geometric enemy placeholders with five hand-painted, transparent
  dinosaur assets: Compy, Raptor, Triceratops, Dilophosaur and Rex Alpha.
- Added motion, hit tinting, critical-hit labels, frost rings, blast particles,
  defeat particles and animated health bars.
- Expanded Jungle Perimeter with layered foliage, animated palms, vines, water,
  edge framing and environmental movement.
- Replaced the plain story modal with a three-panel Outpost Field Journal
  briefing featuring Chief Mara and a consistent dinosaur portrait treatment.
- Added a first-run tutorial for tower placement, Wave 1 and armour feedback.
- Added distinctive Ranger, Cannon, Cryo, defeat and breach sound treatments.
- Added a Rex-based app icon, web manifest and offline fallback.

## Stability and progression

- Fixed the campaign HUD incorrectly displaying `/999`.
- Fixed the Rex Alpha warning firing during ordinary campaign waves.
- Fixed campaign waves using survival-mode call-to-action text.
- Prevented Survival Wave 1 from starting while campaign Wave 10 is active.
- Kept Endless Survival available after the campaign without corrupting the
  ten-wave campaign labels.
- Aligned the package version with v0.5.0.

## Production foundations

- Phaser 3.90 is now bundled locally instead of loaded from a public CDN.
- Vite was upgraded to 8.2.2 after auditing the development dependency chain.
- Runtime assets are cached by a network-first service worker for offline use.
- Browser regression coverage now includes campaign Wave 1, the Wave 10 boss
  boundary, Survival Wave 1, local asset loading and mobile orientations.

## Image-generation provenance

The five dinosaur source renders were generated with the built-in OpenAI image
generation workflow and converted non-destructively into 512 × 384 transparent
runtime PNGs. Each prompt requested a single scientifically recognisable,
family-friendly dinosaur in strict right-facing side view, with hand-painted
cel shading, a clean silhouette, no scenery, no text and no watermark.

High-resolution sources remain in the local Codex generated-images library.
Runtime derivatives live under `assets/sprites/dinosaurs/`.

## Deliberately deferred

- Multi-frame skeletal or sprite-sheet animation
- Professionally mastered music and recorded dinosaur vocals
- Native Capacitor iOS and Android projects
- Final store metadata, privacy disclosures and device screenshots

Those items should follow playtesting of this vertical slice rather than being
duplicated across all ten sectors prematurely.
