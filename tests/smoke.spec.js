const { test, expect, devices } = require('@playwright/test');

async function waitForReady(page) {
  await page.waitForFunction(() => window.__JO_READY === true);
}

test('game loads without crashing', async ({ page }) => {
  const errors = [];

  page.on('pageerror', err => {
    errors.push(err.message);
  });

  await page.goto('/');
  await waitForReady(page);

  await expect(page.locator('[data-testid="game"]')).toBeVisible();
  await expect(page.locator('[data-testid="start-wave"]')).toBeVisible();
  await expect(page.locator('#credits')).toHaveText('275');

  expect(errors).toEqual([]);
});

test('production engine and dinosaur art are bundled locally', async ({ page }) => {
  const externalRequests = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== 'http://127.0.0.1:4173') {
      externalRequests.push(request.url());
    }
  });

  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => ({
    engine: document.querySelector('script[src*="phaser"]')?.getAttribute('src'),
    textures: ['compy', 'raptor', 'trike', 'dilo', 'rex'].map(type => window.__JO_SCENE.textures.exists(`dino-${type}`)),
    manifest: document.querySelector('link[rel="manifest"]')?.getAttribute('href')
  }));

  expect(result.engine).toBe('vendor/phaser-3.90.0.min.js');
  expect(result.textures).toEqual([true, true, true, true, true]);
  expect(result.manifest).toBe('manifest.webmanifest');
  expect(externalRequests).toEqual([]);
});

test('first journey primer includes all Wayfinder tools', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#titleOverlay')).toContainText('Trailcaller');
  await expect(page.locator('#titleOverlay')).toContainText('Stonepulse');
  await expect(page.locator('#titleOverlay')).toContainText('Mist Lantern');
});

test('saved progress migrates to per-map records', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('jurassic-outpost-progress-v1', JSON.stringify({
      bestWave: 7,
      eliteKills: 3,
      currentMap: 'jungle',
      unlocked: ['jungle'],
      stars: { jungle: 2 }
    }));
  });

  await page.goto('/');
  await waitForReady(page);

  const progress = await page.evaluate(() => {
    window.__JO_DEBUG.STATE.wave = 8;
    window.__JO_DEBUG.STATE.elitesDefeated = 4;
    window.__JO_DEBUG.STATE.activeWaves = 0;
    window.__JO_SCENE.allWavesComplete();
    return JSON.parse(localStorage.getItem('wayfinder-wilds-progress-v1'));
  });

  expect(progress.schemaVersion).toBe(4);
  expect(progress.bestByMap.jungle.bestWave).toBeGreaterThanOrEqual(8);
  expect(progress.bestByMap.jungle.eliteKills).toBeGreaterThanOrEqual(4);
  expect(progress.storyVersionByMap).toEqual({});
  expect(progress.runs).toBeGreaterThanOrEqual(1);
  expect(progress.lastPlayedAt).toMatch(/T/);
});

test('settings exposes progress backup and performance diagnostics', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  await page.locator('[data-testid="settings"]').click();

  await expect(page.locator('#settingsPanel')).toBeVisible();
  await expect(page.locator('#copyProgress')).toBeVisible();
  await expect(page.locator('#importProgress')).toBeVisible();
  await expect(page.locator('#copyDiagnostics')).toBeVisible();
  await expect(page.locator('#performanceSummary')).toContainText('Build: 0.12.5');
  await expect(page.locator('#performanceSummary')).toContainText('Long frames:');
  await expect(page.locator('#installStatus')).toContainText('Offline play');
});

test('settings reveals the native install action when the browser offers it', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);
  await page.evaluate(() => {
    Object.defineProperty(window.__JO_PWA, 'canInstall', { configurable: true, value: true });
    window.dispatchEvent(new Event('jo:pwa-change'));
  });
  await page.getByTestId('settings').click();
  await expect(page.locator('#installApp')).toBeVisible();
  await expect(page.locator('#installStatus')).toContainText('Install for a focused');
});

test('settings provides volume, accessibility, and tutorial controls', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);
  await page.locator('[data-testid="settings"]').click();

  await expect(page.locator('#effectsVolume')).toBeVisible();
  await expect(page.locator('#resetTutorial')).toBeVisible();
  await page.locator('#effectsVolume').fill('35');
  await expect(page.locator('#effectsVolumeValue')).toHaveText('35%');
  await page.locator('#highContrast').check();
  await page.locator('#largeText').check();
  await page.locator('#reducedMotion').check();
  await expect(page.locator('#difficultyMode')).toHaveValue('standard');
  expect(await page.locator('html').evaluate(node => node.classList.contains('high-contrast') && node.classList.contains('large-text'))).toBe(true);
  expect(await page.locator('html').evaluate(node => node.classList.contains('reduce-motion'))).toBe(true);
});

test('combat effects are pooled, capped, and instrumented', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(async () => {
    const scene = window.__JO_SCENE;
    for (let i = 0; i < 30; i++) scene.floatText(300, 300, String(i), 0xffffff);
    scene.impactBurst(400, 300, 0xffbf73, 100);
    scene.update(0, 150);
    window.JOSettingsSound.play('ranger');
    await new Promise(resolve => setTimeout(resolve, 60));
    window.JOSettingsSound.play('ranger');
    await new Promise(resolve => setTimeout(resolve, 750));
    return {
      labelPool: scene.combatLabels.length,
      activeEffects: scene.activeEffects,
      skippedLabels: window.__JO_PERF.skippedLabels,
      skippedEffects: window.__JO_PERF.skippedEffects,
      maxFrameMs: window.__JO_PERF.maxFrameMs,
      noiseBuffers: window.JOSettingsSound.diagnostics().noiseBuffers
    };
  });

  expect(result.labelPool).toBe(20);
  expect(result.activeEffects).toBe(0);
  expect(result.skippedLabels).toBeGreaterThanOrEqual(10);
  expect(result.skippedEffects).toBeGreaterThanOrEqual(28);
  expect(result.maxFrameMs).toBeGreaterThanOrEqual(150);
  expect(result.noiseBuffers).toBe(1);
});

test('late-wave combat stays within pooled rendering limits', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(async () => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.credits = 10000;
    state.speed = 3;
    state.wave = 8;

    scene.pads.forEach((pad, index) => {
      state.type = ['ranger', 'cannon', 'cryo'][index % 3];
      scene.buildTower(pad);
    });
    scene.startWave();
    while (state.queue.length) scene.spawn(1000);
    const path = window.__JO_DEBUG.MAP_CONFIG[state.mapId].path;
    scene.enemies.forEach((enemy, index) => {
      const routeIndex = index % (path.length - 1);
      const point = path[routeIndex];
      enemy.path = routeIndex;
      enemy.x = point.x + (index % 3) * 12;
      enemy.y = point.y + (index % 2) * 10;
      enemy.position();
    });
    scene.rebuildEnemyBuckets();

    const startedAt = performance.now();
    for (let frame = 0; frame < 40; frame++) {
      scene.towers.forEach(tower => {
        tower.cool = 0;
        tower.update(16, scene.enemies);
      });
    }
    const combatWorkMs = performance.now() - startedAt;

    const rendersBeforeKills = window.__JO_PERF.uiRenders;
    scene.enemies.filter(enemy => enemy.alive).slice(0, 12).forEach(enemy => {
      enemy.hp = 1;
      enemy.damage(2, 'pierce', 0);
    });
    const rendersImmediatelyAfterKills = window.__JO_PERF.uiRenders;
    state.paused = true;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    return {
      towers: scene.towers.length,
      enemiesSpawned: scene.enemies.length,
      combatWorkMs,
      projectilePool: scene.projectilePool.length,
      activeProjectiles: scene.projectilePool.filter(item => item.active).length,
      activeEffects: scene.activeEffects,
      rendersImmediatelyAfterKills: rendersImmediatelyAfterKills - rendersBeforeKills,
      rendersAfterBatch: window.__JO_PERF.uiRenders - rendersBeforeKills,
      batchedUiRequests: window.__JO_PERF.batchedUiRequests,
      skippedProjectiles: window.__JO_PERF.skippedProjectiles,
      maxTargetCandidates: window.__JO_PERF.maxTargetCandidates,
      skippedHitVisuals: window.__JO_PERF.skippedHitVisuals
    };
  });

  expect(result.towers).toBe(7);
  expect(result.enemiesSpawned).toBe(49);
  expect(result.combatWorkMs).toBeLessThan(1000);
  expect(result.projectilePool).toBeLessThanOrEqual(32);
  expect(result.activeProjectiles).toBeLessThanOrEqual(32);
  expect(result.activeEffects).toBeLessThanOrEqual(72);
  expect(result.rendersImmediatelyAfterKills).toBe(0);
  expect(result.rendersAfterBatch).toBeLessThanOrEqual(1);
  expect(result.batchedUiRequests).toBeGreaterThanOrEqual(1);
  expect(result.skippedProjectiles).toBeGreaterThanOrEqual(1);
  expect(result.maxTargetCandidates).toBeLessThan(result.enemiesSpawned);
  expect(result.skippedHitVisuals).toBeGreaterThanOrEqual(1);
});

test('all tower types selectable', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  await page.locator('[data-testid="tower-ranger"]').click();
  await page.locator('[data-testid="tower-cannon"]').click();
  await page.locator('[data-testid="tower-cryo"]').click();

  await expect(page.locator('[data-testid="tower-cryo"]')).toHaveClass(/active/);
});

test('selected towers make their adaptive threat priority visible', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.credits = 10000;
    state.type = 'cryo';
    scene.buildTower(scene.pads[0]);
    return document.querySelector('#selectedInfo')?.textContent;
  });

  expect(result).toContain('Priority: Dilophosaurs → Rex');
});

test('tower roles prioritize their intended threat counters', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.credits = 10000;
    const enemies = ['compy', 'raptor', 'trike', 'dilo', 'rex'].map((type, index) => ({ type, alive: true, x: 0, y: 0, path: index }));
    scene.targetCandidatesFor = () => enemies;
    return ['ranger', 'cannon', 'cryo'].map((type, index) => {
      state.type = type;
      scene.buildTower(scene.pads[index]);
      const tower = scene.towers[index];
      enemies.forEach((enemy, enemyIndex) => { enemy.x = tower.x + 18 + enemyIndex; enemy.y = tower.y; });
      tower.targetScan = 0;
      tower.cool = 999;
      tower.update(16, enemies);
      return tower.target?.type;
    });
  });

  expect(result).toEqual(['raptor', 'rex', 'dilo']);
});

test('tower targeting switches when a higher-priority threat enters range', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.credits = 10000;
    state.type = 'ranger';
    scene.buildTower(scene.pads[0]);
    const tower = scene.towers[0];
    const compy = { type: 'compy', alive: true, x: tower.x + 20, y: tower.y, path: 2 };
    const raptor = { type: 'raptor', alive: true, x: tower.x + 25, y: tower.y, path: 0 };
    let candidates = [compy];
    scene.targetCandidatesFor = () => candidates;
    tower.cool = 999;
    tower.targetScan = 0;
    tower.update(16, candidates);
    const firstTarget = tower.target?.type;
    candidates = [compy, raptor];
    tower.targetScan = 0;
    tower.update(16, candidates);
    return { firstTarget, secondTarget: tower.target?.type };
  });

  expect(result).toEqual({ firstTarget: 'compy', secondTarget: 'raptor' });
});

test('mixed armour and healing waves preserve their linked threat packs', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => window.__JO_DEBUG.planWave({ compy: 3, trike: 2, dilo: 2 }));
  expect(result).toHaveLength(7);
  expect(result.slice(-4)).toEqual(['trike', 'dilo', 'trike', 'dilo']);
});

test('tower art stays compact on the battlefield', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.credits = 10000;

    return ['ranger', 'cannon', 'cryo'].map((type, index) => {
      state.type = type;
      scene.buildTower(scene.pads[index]);
      const tower = scene.towers[index];
      return {
        type,
        parts: tower.parts.length,
        width: tower.footprint,
        selected: tower.rangeCircle.visible
      };
    });
  });

  expect(result.map(item => item.type)).toEqual(['ranger', 'cannon', 'cryo']);
  expect(result.every(item => item.parts <= 6)).toBe(true);
  expect(result.every(item => item.width <= 68)).toBe(true);
  expect(result[2].selected).toBe(true);
});

test('meadow beacon route keeps tactical pads near the Waystone trail', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const cfg = window.__JO_DEBUG.MAP_CONFIG.jungle;
    const path = cfg.path;
    const pads = cfg.pads;
    const ys = path.map(point => point.y);
    const nearBends = pads.filter(([px, py]) => path.some((point, index) => {
      if (index === 0 || index === path.length - 1) return false;
      const dx = px - point.x;
      const dy = py - point.y;
      return dx * dx + dy * dy <= 130 * 130;
    })).length;

    return {
      bg: cfg.bg,
      terrain: cfg.terrain,
      path,
      pathPoints: path.length,
      padCount: pads.length,
      verticalSpread: Math.max(...ys) - Math.min(...ys),
      nearBends,
      gate: cfg.gate
    };
  });

  expect(result.bg).toBe(0x4f9e6b);
  expect(result.terrain).toContain(0x72c96c);
  expect(result.pathPoints).toBeGreaterThanOrEqual(12);
  expect(result.path.at(-1)).toEqual(result.gate);
  expect(result.padCount).toBe(7);
  expect(result.verticalSpread).toBeGreaterThanOrEqual(150);
  expect(result.nearBends).toBeGreaterThanOrEqual(6);
  expect(result.gate).toEqual({ x: 1150, y: 118 });
});

test('Great Bloom sectors have distinct routes, tactical landmarks, and multi-entrance challenges', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const ids = ['jungle', 'canyon', 'marsh', 'volcano', 'river', 'night', 'citadel'];
    return ids.map(id => {
      const cfg = window.__JO_DEBUG.MAP_CONFIG[id];
      const routes = cfg.routes || [{ points: cfg.path }];
      return { id, routeCount: routes.length, routeEndsAtGate: routes.every(route => { const end = route.points.at(-1); return end.x === cfg.gate.x && end.y === cfg.gate.y; }), pads: cfg.pads.length, label: cfg.label };
    });
  });

  expect(result).toHaveLength(7);
  expect(result.every(map => map.routeEndsAtGate && map.pads >= 6)).toBe(true);
  expect(result.filter(map => map.routeCount > 1).length).toBeGreaterThanOrEqual(5);
  expect(new Set(result.map(map => map.label)).size).toBe(7);
});

test('every authored migration route is continuous and reaches its painted destination', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const routes = await page.evaluate(() => {
    const ids = ['jungle', 'canyon', 'marsh', 'volcano', 'river', 'night', 'citadel'];
    return ids.map(id => {
      const cfg = window.__JO_DEBUG.MAP_CONFIG[id];
      const routeList = cfg.routes || [{ points: cfg.path }];
      return {
        id,
        gate: cfg.gate,
        routes: routeList.map(route => route.points)
      };
    });
  });

  routes.forEach(({ id, gate, routes: routeList }) => {
    routeList.forEach((points, routeIndex) => {
      expect(points.length, `${id} trail ${routeIndex + 1} needs a full centreline`).toBeGreaterThanOrEqual(7);
      expect(points.at(-1), `${id} trail ${routeIndex + 1} must end at the Waystone`).toEqual(gate);
      expect(points[0].x, `${id} trail ${routeIndex + 1} must enter from a map edge`).toBeLessThanOrEqual(45);
      points.slice(1).forEach((point, index) => {
        const previous = points[index];
        const distance = Math.hypot(point.x - previous.x, point.y - previous.y);
        expect(distance, `${id} trail ${routeIndex + 1} has a discontinuity at point ${index + 1}`).toBeGreaterThan(12);
        expect(distance, `${id} trail ${routeIndex + 1} has an unsupported jump at point ${index + 1}`).toBeLessThanOrEqual(260);
      });
    });
  });
});

test('campaign modifiers and tower upgrade identities remain distinct', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.credits = 10000;
    const towers = ['ranger', 'cannon', 'cryo'].map((type, index) => {
      state.type = type;
      scene.buildTower(scene.pads[index]);
      const tower = scene.towers[index];
      const before = { damage: tower.damage, range: tower.range, splash: tower.def.splash, slow: tower.def.slow };
      tower.upgrade();
      return { type, before, after: { damage: tower.damage, range: tower.range, splash: tower.def.splash, slow: tower.def.slow } };
    });
    return { towers, modifiers: Object.fromEntries(['jungle', 'canyon', 'volcano'].map(id => [id, window.__JO_DEBUG.MAP_CONFIG[id].modifier])) };
  });

  expect(result.towers[0].after.damage).toBeGreaterThan(result.towers[0].before.damage);
  expect(result.towers[1].after.splash).toBeGreaterThan(result.towers[1].before.splash);
  expect(result.towers[2].after.slow).toBeLessThan(result.towers[2].before.slow);
  expect(result.modifiers.jungle.speed).toBeLessThan(1);
  expect(result.modifiers.canyon.cannonSplash).toBeGreaterThan(1);
  expect(result.modifiers.volcano.cannonSplash).toBeGreaterThan(1);
});

test('next-wave intel identifies enemy behaviours', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const preview = await page.evaluate(() => {
    const state = window.__JO_DEBUG.STATE;
    state.wave = 3;
    window.__JO_DEBUG.UI.renderPreview();
    return document.querySelector('#previewList').textContent;
  });

  expect(preview).toContain('fast runner');
  expect(preview).toContain('heals nearby herd');
});

test('dilophosaur healing uses a reliable cooldown and only heals damaged nearby allies', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.activeWaves = 1;
    state.queue = ['dilo', 'compy'];
    scene.spawn(1000);
    scene.spawn(1000);
    const dilo = scene.enemies.find(enemy => enemy.type === 'dilo');
    const compy = scene.enemies.find(enemy => enemy.type === 'compy');
    compy.x = dilo.x + 20;
    compy.y = dilo.y + 20;
    compy.hp = compy.maxHp - 10;
    dilo.nextHealAt = 0;
    const before = compy.hp;
    dilo.update(16);
    return { before, after: compy.hp, nextHealAt: dilo.nextHealAt, now: scene.time.now };
  });

  expect(result.after).toBe(result.before + 7);
  expect(result.nextHealAt).toBeGreaterThan(result.now);
});

test('Triceratops shields recharge only after a damage-free window', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.activeWaves = 1;
    state.queue = ['trike'];
    scene.spawn(1000);
    const trike = scene.enemies[0];
    trike.update(16);
    const fullShield = trike.shield;
    trike.damage(100, 'pierce', 0);
    const afterHit = trike.shield;
    const lockedUntil = trike.shieldRegenAt;
    trike.update(400);
    const whileLocked = trike.shield;
    trike.shieldRegenAt = 0;
    trike.update(400);
    return { fullShield, afterHit, whileLocked, afterRecovery: trike.shield, shieldBarWidth: trike.shieldBar.width, lockedUntil, now: scene.time.now };
  });

  expect(result.afterHit).toBeLessThan(result.fullShield);
  expect(result.whileLocked).toBe(result.afterHit);
  expect(result.afterRecovery).toBeGreaterThan(result.whileLocked);
  expect(result.shieldBarWidth).toBeGreaterThan(0);
  expect(result.lockedUntil).toBeGreaterThan(result.now);
});

test('Rex Alpha roar applies a surge once per support cooldown', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.activeWaves = 1;
    state.queue = ['rex', 'compy'];
    scene.spawn(1000);
    scene.spawn(1000);
    const rex = scene.enemies.find(enemy => enemy.type === 'rex');
    const compy = scene.enemies.find(enemy => enemy.type === 'compy');
    rex.nextRoarAt = 0;
    rex.update(16);
    const firstCooldown = rex.nextRoarAt;
    rex.update(16);
    return { firstCooldown, secondCooldown: rex.nextRoarAt, surgeUntil: compy.surgeUntil, now: scene.time.now };
  });

  expect(result.surgeUntil).toBeGreaterThan(result.now);
  expect(result.firstCooldown).toBeGreaterThan(result.now);
  expect(result.secondCooldown).toBe(result.firstCooldown);
});

test('raptors begin with a visible speed advantage over Compies', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.activeWaves = 1;
    state.queue = ['raptor', 'compy'];
    scene.spawn(1000);
    scene.spawn(1000);
    const raptor = scene.enemies.find(enemy => enemy.type === 'raptor');
    const compy = scene.enemies.find(enemy => enemy.type === 'compy');
    const raptorStart = { x: raptor.x, y: raptor.y };
    const compyStart = { x: compy.x, y: compy.y };
    raptor.update(100);
    compy.update(100);
    return {
      raptorDistance: Math.hypot(raptor.x - raptorStart.x, raptor.y - raptorStart.y),
      compyDistance: Math.hypot(compy.x - compyStart.x, compy.y - compyStart.y),
      sprinting: raptor.sprintUntil > scene.time.now
    };
  });

  expect(result.sprinting).toBe(true);
  expect(result.raptorDistance).toBeGreaterThan(result.compyDistance);
});

test('pre-wave advice and placement range support tactical decisions', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    state.wave = 4;
    window.__JO_DEBUG.UI.renderPreview();
    scene.showPlacementPreview(scene.pads[0]);
    return { advice: document.querySelector('#previewHint').textContent, previewVisible: scene.placementPreview.visible, previewRadius: scene.placementPreview.radius };
  });

  expect(result.advice).toContain('Cannons');
  expect(result.previewVisible).toBe(true);
  expect(result.previewRadius).toBeGreaterThan(100);
});

test('mission briefing teaches threat counters', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);
  await page.getByTestId('mission-open').click();
  await expect(page.getByTestId('threat-guide')).toContainText('Shielded armour');
  await expect(page.getByTestId('threat-guide')).toContainText('Cryo then focus fire');
});

test('every campaign sector has illustrated pre- and post-deployment story cards', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => Object.entries(window.__JO_DEBUG.STORY_SEQUENCES).map(([id, story]) => ({
    id,
    introArt: story.intro.art,
    outroArt: story.outro.art,
    introLoaded: window.__JO_SCENE.textures.exists(story.intro.art),
    outroLoaded: window.__JO_SCENE.textures.exists(story.outro.art),
    objective: story.objective
  })));

  expect(result).toHaveLength(7);
  expect(result.every(story => story.introLoaded && story.outroLoaded && story.objective.length > 30)).toBe(true);
});

test('mission briefing makes expedition achievements and perks visible', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);
  await page.evaluate(() => {
    window.__JO_EXPEDITION.state.achievements.firstClear = true;
    window.__JO_EXPEDITION.state.achievements.eliteHunter = 3;
    window.__JO_DEBUG.PROGRESS.rewards.jungle = true;
    window.__JO_DEBUG.PROGRESS.medals.jungle = ['perfect', 'lean'];
    window.__JO_DEBUG.UI.renderProgress();
  });
  await page.getByTestId('mission-open').click();
  await expect(page.getByTestId('expedition-progress')).toContainText('First evacuation');
  await expect(page.getByTestId('expedition-progress')).toContainText('3 elite contacts contained');
  await expect(page.getByTestId('expedition-progress')).toContainText('2/21 medals earned');
  await expect(page.getByTestId('expedition-progress')).toContainText('jungle');
});

test('mission briefing shows a stable daily field assignment', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);
  const assignment = await page.evaluate(() => {
    window.__JO_DEBUG.UI.renderProgress();
    return document.querySelector('#dailyAssignmentContent').textContent;
  });
  await page.getByTestId('mission-open').click();
  await expect(page.getByTestId('daily-assignment')).toContainText('Optional daily challenge');
  expect(assignment).toMatch(/Gatekeeper|Efficient command|Containment drill/);
  expect(assignment).toContain('same daily seed for all players');
});

test('a completed daily assignment grants its one-time opening field cache', async ({ page }) => {
  await page.addInitScript(() => {
    const key = new Date().toISOString().slice(0, 10);
    localStorage.setItem('jurassic-outpost-expedition-v1', JSON.stringify({
      dailyRewards: { [key]: { credits: 25, claimed: false } }
    }));
  });
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const key = new Date().toISOString().slice(0, 10);
    return {
      credits: window.__JO_DEBUG.STATE.credits,
      claimed: window.__JO_EXPEDITION.state.dailyRewards[key].claimed,
      briefing: document.querySelector('#dailyAssignmentContent').textContent
    };
  });

  expect(result.credits).toBe(300);
  expect(result.claimed).toBe(true);
  expect(result.briefing).toContain('Field cache deployed');
});

test('daily briefing tracks active and best completion streaks', async ({ page }) => {
  await page.addInitScript(() => {
    const today = new Date();
    const key = today.toISOString().slice(0, 10);
    today.setUTCDate(today.getUTCDate() - 1);
    const yesterday = today.toISOString().slice(0, 10);
    localStorage.setItem('jurassic-outpost-expedition-v1', JSON.stringify({
      dailyRecords: {
        [yesterday]: { id: 'gatekeeper' },
        [key]: { id: 'efficient' }
      }
    }));
  });
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => ({
    active: window.__JO_EXPEDITION.activeDailyStreak(),
    best: window.__JO_EXPEDITION.bestDailyStreak(),
    briefing: document.querySelector('#dailyAssignmentContent').textContent
  }));

  expect(result.active).toBe(2);
  expect(result.best).toBe(2);
  expect(result.briefing).toContain('Active streak2 days');
  expect(result.briefing).toContain('Best streak2 days');
});

test('campaign rewards and after-action guidance are available', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.wave = 10;
    state.activeWaves = 1;
    scene.allWavesComplete();
    window.__JO_CAMPAIGN.showRunSummary('OUTPOST OVERRUN', 'Reached Wave 4/10', 'Build Cannons for grouped targets.', false);
    return {
      reward: JSON.parse(localStorage.getItem('wayfinder-wilds-progress-v1')).rewards.jungle,
      summaryVisible: !document.querySelector('#runSummaryPanel').classList.contains('hidden'),
      advice: document.querySelector('#runSummaryAdvice').textContent
    };
  });

  expect(result.reward).toBe(true);
  expect(result.summaryVisible).toBe(true);
  expect(result.advice).toContain('Cannons');
  await expect(page.getByTestId('run-summary-focus')).toContainText('Review route coverage');
});

test('campaign completion records and displays sector mastery medals', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.wave = 10;
    state.activeWaves = 1;
    state.lives = 20;
    state.runStats = { towersBuilt: 4, upgrades: 3, kills: 0, leaks: 0, score: 0 };
    scene.allWavesComplete();
    return {
      medals: JSON.parse(localStorage.getItem('wayfinder-wilds-progress-v1')).medals.jungle,
      panel: document.querySelector('#completionMedals').textContent
    };
  });

  expect(result.medals).toEqual(expect.arrayContaining(['perfect', 'lean', 'veteran']));
  expect(result.panel).toContain('Perfect perimeter');
  expect(result.panel).toContain('Veteran builder');
});

test('map selection shows saved sector mastery progress', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    window.__JO_DEBUG.PROGRESS.medals.jungle = ['perfect', 'lean'];
    window.__JO_DEBUG.UI.renderMaps();
    const meadow = [...document.querySelectorAll('#mapList button')].find(button => button.textContent.includes('Meadow Beacon'));
    return { text: meadow.textContent, label: meadow.getAttribute('aria-label'), title: meadow.title };
  });

  expect(result.text).toContain('★ 2/3');
  expect(result.label).toContain('2 of 3 mastery medals');
  expect(result.title).toContain('2/3 mastery medals');
});

test('mission briefing explains sector mastery directives before deployment', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  await page.evaluate(() => {
    window.__JO_DEBUG.PROGRESS.medals.jungle = ['perfect'];
    window.__JO_DEBUG.UI.renderProgress();
  });

  const directives = page.getByTestId('mastery-directives');
  await expect(directives).toContainText('Perfect perimeter');
  await expect(directives).toContainText('Earned');
  await expect(directives).toContainText('Lean command');
  await expect(directives).toContainText('five or fewer towers');
});

test('desktop command rail keeps core controls visible without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await waitForReady(page);

  for (const testId of ['tower-ranger', 'tower-cannon', 'tower-cryo', 'upgrade', 'sell', 'start-wave', 'pause', 'speed']) {
    await expect(page.locator(`[data-testid="${testId}"]`)).toBeVisible();
  }
  const layout = await page.evaluate(() => ({
    pageScroll: document.documentElement.scrollHeight - window.innerHeight,
    railScroll: document.querySelector('[data-testid="command-rail"]').scrollHeight - document.querySelector('[data-testid="command-rail"]').clientHeight
  }));
  expect(layout.pageScroll).toBeLessThanOrEqual(1);
  expect(layout.railScroll).toBeLessThanOrEqual(1);

  await page.locator('[data-testid="mission-open"]').click();
  await expect(page.locator('#missionPanel')).toBeVisible();
  await page.locator('#missionPanel [data-close-sheet]').click();
  await page.locator('[data-testid="map-open"]').click();
  await expect(page.locator('#mapPanel')).toBeVisible();
});

test('tablet command rail keeps build and tower actions in view', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/');
  await waitForReady(page);

  await expect(page.locator('[data-testid="tower-cannon"]')).toBeVisible();
  await expect(page.locator('[data-testid="upgrade"]')).toBeVisible();
  await expect(page.locator('[data-testid="sell"]')).toBeVisible();
  await expect(page.locator('[data-testid="start-wave"]')).toBeVisible();
  const railFits = await page.locator('[data-testid="command-rail"]').evaluate(rail => rail.scrollHeight <= rail.clientHeight + 1);
  expect(railFits).toBe(true);
  await context.close();
});

test('wave can start', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const status = await page.evaluate(() => {
    const button = document.querySelector('[data-testid="start-wave"]');
    if (!button || typeof button.onclick !== 'function') {
      throw new Error('Start wave handler is not attached');
    }
    button.onclick();
    return document.querySelector('#status')?.textContent || '';
  });

  expect(status).toMatch(/Breach/i);
});

test('campaign wave one keeps campaign labels and does not warn about the boss', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    window.__JO_DEBUG.resetRun();
    let bossWarnings = 0;
    scene.bossWarning = () => { bossWarnings += 1; };
    scene.startWave();
    return {
      bossWarnings,
      sidebarWave: document.querySelector('#wave')?.textContent,
      mapWave: scene.hudWave?.text,
      startLabel: document.querySelector('#startWave')?.textContent
    };
  });

  expect(result).toEqual({
    bossWarnings: 0,
    sidebarWave: '1/10',
    mapWave: 'WAVE 1/10',
    startLabel: 'LAUNCH NEXT WAVE EARLY'
  });
});

test('rex warning is reserved for campaign wave ten', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    window.__JO_DEBUG.resetRun();
    window.__JO_DEBUG.STATE.wave = 9;
    let bossWarnings = 0;
    scene.bossWarning = () => { bossWarnings += 1; };
    scene.startWave();
    return {
      bossWarnings,
      sidebarWave: document.querySelector('#wave')?.textContent,
      mapWave: scene.hudWave?.text,
      startLabel: document.querySelector('#startWave')?.textContent,
      disabled: document.querySelector('#startWave')?.disabled
    };
  });

  expect(result).toEqual({
    bossWarnings: 1,
    sidebarWave: '10/10',
    mapWave: 'WAVE 10/10',
    startLabel: 'FINAL WAVE IN PROGRESS',
    disabled: true
  });
});

test('survival labels begin only after campaign wave ten', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    window.__JO_DEBUG.resetRun();
    window.__JO_DEBUG.STATE.wave = 10;
    let bossWarnings = 0;
    scene.bossWarning = () => { bossWarnings += 1; };
    scene.startWave();
    return {
      bossWarnings,
      sidebarWave: document.querySelector('#wave')?.textContent,
      mapWave: scene.hudWave?.text,
      startLabel: document.querySelector('#startWave')?.textContent
    };
  });

  expect(result).toEqual({
    bossWarnings: 0,
    sidebarWave: 'S1',
    mapWave: 'SURVIVAL S1',
    startLabel: 'LAUNCH NEXT SURVIVAL WAVE'
  });
});

test('wave ten completion offers next level and survival without auto-advancing', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);

  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.wave = 10;
    state.activeWaves = 1;
    scene.allWavesComplete();
    return {
      panelVisible: !document.querySelector('#levelCompletePanel').classList.contains('hidden'),
      nextLabel: document.querySelector('#nextLevelBtn').textContent,
      survivalLabel: document.querySelector('#survivalModeBtn').textContent,
      paused: state.paused,
      mapId: state.mapId
    };
  });

  expect(result.panelVisible).toBe(true);
  expect(result.nextLabel).toContain('TWINWATER CROSSING');
  expect(result.survivalLabel).toBe('PLAY SURVIVAL HERE');
  expect(result.paused).toBe(true);
  expect(result.mapId).toBe('jungle');

  await expect(page.getByTestId('completion-record')).toContainText('NEW CAMPAIGN RECORD');

  await page.locator('[data-testid="survival-mode"]').click();
  await expect(page.locator('[data-testid="level-complete"]')).toBeHidden();
  expect(await page.evaluate(() => ({ paused: window.__JO_DEBUG.STATE.paused, wave: window.__JO_DEBUG.STATE.wave }))).toEqual({ paused: false, wave: 10 });
  await expect(page.locator('[data-testid="start-wave"]')).toHaveText('START SURVIVAL WAVE');
});

test('a new sector score is called out on campaign completion', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);
  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    window.__JO_DEBUG.resetRun();
    state.wave = 10; state.activeWaves = 1;
    state.recordStart = { campaign: 10, survival: 0, score: 100 };
    state.runStats = { startedAt: Date.now(), kills: 20, towersBuilt: 3, upgrades: 2, leaks: 0, score: 420 };
    scene.allWavesComplete();
    return document.querySelector('#completionRecord')?.textContent;
  });
  expect(result).toContain('NEW SECTOR SCORE · 420');
});

test('completed waves persist the sector high score', async ({ page }) => {
  await page.goto('/');
  await waitForReady(page);
  const result = await page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const state = window.__JO_DEBUG.STATE;
    const progress = window.__JO_DEBUG.PROGRESS;
    window.__JO_DEBUG.resetRun();
    state.wave = 1; state.activeWaves = 1;
    state.runStats = { startedAt: Date.now(), kills: 4, towersBuilt: 2, upgrades: 0, leaks: 0, score: 340 };
    scene.allWavesComplete();
    return progress.bestByMap[state.mapId]?.bestScore;
  });
  expect(result).toBeGreaterThanOrEqual(340);
});

test.describe('Pixel 7 landscape first visit', () => {
  const { defaultBrowserType, ...pixel7 } = devices['Pixel 7'];
  test.use({
    ...pixel7,
    viewport: { width: 863, height: 360 },
  });

  test('Begin Journey fits and a pointer click enters Meadow Beacon', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });

    await page.goto('/');
    await waitForReady(page);

    const overlay = page.getByRole('dialog', { name: 'Guide the Great Bloom home.' });
    const begin = overlay.getByRole('button', { name: 'Begin Journey' });
    await expect(overlay).toBeVisible();
    await expect(begin).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => [innerWidth, innerHeight])).toEqual([863, 360]);

    await begin.click();
    await expect(overlay).toBeHidden();
    await expect(page.locator('#currentSector')).toHaveText('Meadow Beacon');
    await expect(page.getByTestId('game')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('jurassic-outpost-title-v1'))).toBe('seen');
  });
});

test('mobile portrait layout keeps controls reachable', async ({ browser }) => {
  const context = await browser.newContext({
    ...devices['Pixel 7'],
    viewport: { width: 412, height: 915 }
  });

  const page = await context.newPage();
  await page.goto('/');
  await waitForReady(page);

  await expect(page.locator('[data-testid="game"]')).toBeVisible();
  await expect(page.locator('[data-testid="tower-ranger"]')).toBeVisible();
  await expect(page.locator('[data-testid="upgrade"]')).toBeVisible();
  await expect(page.locator('[data-testid="sell"]')).toBeVisible();
  await expect(page.locator('[data-testid="start-wave"]')).toBeVisible();
  const controlsFitViewport = await page.locator('[data-testid="sell"], [data-testid="start-wave"]').evaluateAll(nodes =>
    nodes.every(node => node.getBoundingClientRect().bottom <= window.innerHeight)
  );
  expect(controlsFitViewport).toBe(true);
  expect(await page.locator('[data-testid="start-wave"]').evaluate(node => getComputedStyle(node).touchAction)).toBe('manipulation');
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);

  await context.close();
});

test('mobile landscape layout keeps map visible', async ({ browser }) => {
  const context = await browser.newContext({
    ...devices['Pixel 7'],
    viewport: { width: 915, height: 412 }
  });

  const page = await context.newPage();
  await page.goto('/');
  await waitForReady(page);

  await expect(page.locator('[data-testid="game"]')).toBeVisible();
  await expect(page.locator('[data-testid="tower-ranger"]')).toBeVisible();
  await expect(page.locator('[data-testid="upgrade"]')).toBeVisible();
  await expect(page.locator('[data-testid="start-wave"]')).toBeVisible();

  const gameBox = await page.locator('[data-testid="game"]').boundingBox();
  expect(gameBox.width).toBeGreaterThan(300);
  expect(gameBox.height).toBeGreaterThan(180);

  await context.close();
});

test('orientation changes preserve game visibility', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('/');
  await waitForReady(page);

  await page.setViewportSize({ width: 915, height: 412 });
  await page.waitForTimeout(300);

  await expect(page.locator('[data-testid="game"]')).toBeVisible();

  await page.setViewportSize({ width: 412, height: 915 });
  await page.waitForTimeout(300);

  await expect(page.locator('[data-testid="game"]')).toBeVisible();
});
