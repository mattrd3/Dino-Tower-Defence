# Jurassic Outpost Assets

This folder contains the production asset pipeline introduced for the v0.5
Jungle Perimeter vertical slice.

Planned structure:

- sprites/
  - dinosaurs/
  - towers/
  - effects/
- audio/
  - music/
  - sfx/
- ui/
- maps/

The five `*-v05.png` dinosaur masters are transparent, 512 × 384 runtime
assets derived from high-resolution source renders. Phaser preloads them under
the `dino-*` texture keys. Preserve the aspect ratio and transparent padding
when producing animation frames.

`ui/` contains the PWA and store-icon direction. Source art and prompt details
are recorded in `V0_5_RELEASE_NOTES.md`.
