# Jurassic Outpost Asset Pipeline

This document defines the handoff format for future visual production. It deliberately does not require final art before gameplay work continues.

## Folder conventions

```
assets/
  maps/<map-id>/background-2048x1152.png
  towers/<tower-id>/<tower-id>-idle-256.png
  dinosaurs/<dino-id>/<dino-id>-walk-512.png
  story/<chapter-id>/panel-01-1600x900.png
  ui/<name>-<size>.png
```

Use lowercase kebab-case IDs: `jungle`, `canyon`, `marsh`, `ranger`, `cannon`, `cryo`, `compy`, `raptor`, `trike`, `dilo`, and `rex`.

## Delivery targets

| Asset | Master | Runtime target | Notes |
|---|---:|---:|---|
| Map background | 2048×1152 PNG | 1280×720 crop-safe | Keep the route/pad area visually clear. |
| Tower | 512×512 transparent PNG | 128×128 or atlas frame | Centre the tower base; leave 12% transparent padding. |
| Dinosaur | 1024×768 transparent PNG | 256–512 px | Face right; include transparent padding for movement. |
| Story panel | 1600×900 PNG | 16:9 safe | Keep subtitles out of art; UI owns text. |
| UI icon | 256×256 transparent PNG | 24–96 px | Single-color silhouette plus optional accent layer. |

## Sprite and atlas rules

- Use PNG with alpha; no embedded text, drop shadows, or baked HUD labels.
- Name animation frames `walk-00.png`, `walk-01.png` and so on; use a consistent origin point.
- Supply a JSON atlas only after individual PNGs are approved. Atlas pages should be 2048×2048 maximum.
- The current game uses local assets only. Do not deliver external URLs or remotely hosted dependencies.

## Art-direction boundaries

- Maps should read as grounded, tactical field locations—not toy-like board-game scenery.
- Preserve contrast between route, build pads, enemies, towers, and the evacuation gate.
- Story art should leave the lower 20% clean for captions; current story panels are placeholders awaiting this work.

## First controlled batch

`assets/maps/jungle/background-v05.png` is the first integrated visual test. Its terrain now carries a version of the gameplay route; the code route remains the source of truth for movement, targeting, and build-pad placement. The next batch should be three transparent tower sprites and three 16:9 story panels; integrate each only after desktop and mobile readability checks.
