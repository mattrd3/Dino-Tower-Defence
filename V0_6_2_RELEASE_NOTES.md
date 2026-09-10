# Jurassic Outpost v0.6.2 - Late-Wave Stability

- Added path-segment enemy buckets so towers inspect fewer enemies while waves are crowded.
- Replaced per-frame enemy array filtering with in-place cleanup to reduce garbage-collection spikes.
- Throttled repeated hit tints, damage labels and burst effects when the battlefield is under load.
- Reduced health-bar update churn while keeping enemy movement smooth.
- Added performance diagnostics for target-candidate counts, enemy peaks and skipped hit visuals.
- Added late-wave regression coverage for the targeting bucket and visual-throttle behaviour.

No artwork, balance, tower stats or campaign progression changes in this pass.
