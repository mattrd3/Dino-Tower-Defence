const path = require('node:path');
const { test, expect, devices } = require('@playwright/test');

async function openMap(page, map = 'jungle') {
  await page.addInitScript(mapId => {
    localStorage.setItem('jurassic-outpost-title-v1', 'seen');
    localStorage.setItem('jurassic-outpost-tutorial-v1', 'complete');
    localStorage.setItem('wayfinder-wilds-progress-v1', JSON.stringify({
      currentMap: mapId,
      unlocked: ['jungle', mapId],
      storyVersionByMap: { [mapId]: 5 },
      rewards: { jungle: true, marsh: true },
    }));
  }, map);
  await page.goto('/');
  await page.waitForFunction(() => window.__JO_READY === true);
  await expect(page.locator('#titleOverlay')).toBeHidden();
}

async function padPoint(page, index) {
  return page.evaluate(padIndex => {
    const scene = window.__JO_SCENE;
    const pad = scene.pads[padIndex];
    const canvas = scene.game.canvas.getBoundingClientRect();
    return {
      x: canvas.left + pad.xp * canvas.width / scene.scale.gameSize.width,
      y: canvas.top + pad.yp * canvas.height / scene.scale.gameSize.height,
    };
  }, index);
}

function placementState(page) {
  return page.evaluate(() => {
    const scene = window.__JO_SCENE;
    const preview = scene.placementPreview;
    return {
      visible: preview.visible,
      anchor: scene.pads.findIndex(pad => pad.xp === preview.x && pad.yp === preview.y),
      radius: preview.radius,
      credits: window.__JO_DEBUG.STATE.credits,
      towers: scene.towers.map(tower => ({ type: tower.type, range: tower.range })),
    };
  });
}

async function capture(page, name) {
  if (process.env.WAYFINDER_PLACEMENT_EVIDENCE) {
    await page.screenshot({ path: path.join(process.env.WAYFINDER_PLACEMENT_EVIDENCE, name + '.png') });
  }
}

test('desktop previews on hover, cancels, and charges once on click', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page);
  const pad = await padPoint(page, 0);
  await page.mouse.move(pad.x, pad.y);
  await expect.poll(() => placementState(page)).toMatchObject({ visible: true, anchor: 0, credits: 275, towers: [] });
  await capture(page, 'desktop-hover');

  const otherPad = await padPoint(page, 1);
  await page.mouse.move(otherPad.x, otherPad.y);
  await expect.poll(() => placementState(page)).toMatchObject({ visible: true, anchor: 1 });
  await page.keyboard.press('Escape');
  await expect.poll(() => placementState(page)).toMatchObject({ visible: false, credits: 275, towers: [] });

  await page.mouse.move(pad.x, pad.y);
  const preview = await placementState(page);
  expect(preview.radius).toBe(await page.evaluate(() => window.__JO_DEBUG.TOWERS.ranger.range + 12));
  await page.mouse.click(pad.x, pad.y);
  await expect.poll(() => placementState(page)).toMatchObject({
    visible: false, credits: 200, towers: [{ type: 'ranger', range: preview.radius }],
  });
  await page.mouse.click(pad.x, pad.y);
  await expect.poll(() => placementState(page)).toMatchObject({ visible: false, credits: 200 });
});

test('desktop clears the preview on direct canvas exit and restores it on re-entry', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page, 'jungle');
  const pad = await padPoint(page, 0);
  const price = await page.getByTestId('tower-ranger').locator('.cost').boundingBox();
  const canvas = await page.locator('#game canvas').boundingBox();
  const rail = { x: price.x + price.width / 2, y: price.y + price.height / 2 };
  expect(rail.x).toBeGreaterThan(canvas.x + canvas.width);

  await page.mouse.move(pad.x, pad.y);
  await expect.poll(() => placementState(page)).toMatchObject({ visible: true, anchor: 0, credits: 275, towers: [] });
  await page.mouse.move(rail.x, rail.y, { steps: 1 });
  await expect.poll(() => placementState(page)).toMatchObject({ visible: false, credits: 275, towers: [] });
  await capture(page, 'desktop-canvas-exit');

  await page.mouse.move(pad.x, pad.y, { steps: 1 });
  await expect.poll(() => placementState(page)).toMatchObject({ visible: true, anchor: 0, credits: 275, towers: [] });
  await capture(page, 'desktop-canvas-reentry');
});

for (const [orientation, viewport, map] of [
  ['portrait', { width: 412, height: 915 }, 'jungle'],
  ['landscape', { width: 915, height: 412 }, 'citadel'],
]) {
  test(`Pixel 7 ${orientation} previews, updates, cancels, and confirms on touch`, async ({ browser }) => {
    const context = await browser.newContext({ ...devices['Pixel 7'], viewport });
    try {
      const page = await context.newPage();
      await openMap(page, map);
      const confirm = page.getByRole('button', { name: /^Build / });
      const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
      const startingCredits = (await placementState(page)).credits;
      const pad = await padPoint(page, 0);
      await page.touchscreen.tap(pad.x, pad.y);
      await expect(confirm).toHaveText('Build Trailcaller · $75');
      await expect.poll(() => placementState(page)).toMatchObject({
        visible: true, anchor: 0, credits: startingCredits, towers: [],
      });
      const canvas = await page.locator('#game canvas').boundingBox();
      await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2);
      await page.mouse.move(0, 0, { steps: 1 });
      await expect(confirm).toHaveText('Build Trailcaller · $75');
      await expect.poll(() => placementState(page)).toMatchObject({
        visible: true, anchor: 0, credits: startingCredits, towers: [],
      });
      await page.getByTestId('tower-cryo').tap();
      await expect(confirm).toHaveText('Build Mist Lantern · $100');
      const cryoRange = await page.evaluate(() => window.__JO_DEBUG.TOWERS.cryo.range + 10);
      const expectedRange = cryoRange + (map === 'citadel' ? 10 : 0);
      await expect.poll(() => placementState(page)).toMatchObject({ visible: true, anchor: 0, radius: expectedRange });
      const otherPad = await padPoint(page, 1);
      await page.touchscreen.tap(otherPad.x, otherPad.y);
      await expect.poll(() => placementState(page)).toMatchObject({ visible: true, anchor: 1 });
      await capture(page, `pixel7-${orientation}-preview`);
      await cancel.tap();
      await expect(confirm).toBeHidden();
      await expect.poll(() => placementState(page)).toMatchObject({
        visible: false, credits: startingCredits, towers: [],
      });

      await page.touchscreen.tap(otherPad.x, otherPad.y);
      await page.evaluate(() => {
        const { STATE, UI } = window.__JO_DEBUG;
        STATE.credits = 99;
        UI.render();
      });
      await expect(confirm).toBeHidden();
      await page.touchscreen.tap(otherPad.x, otherPad.y);
      await expect.poll(() => placementState(page)).toMatchObject({ visible: false, credits: 99, towers: [] });
      await page.evaluate(credits => {
        const { STATE, UI } = window.__JO_DEBUG;
        STATE.credits = credits;
        UI.render();
      }, startingCredits);

      await page.touchscreen.tap(pad.x, pad.y);
      await confirm.tap();
      await expect(confirm).toBeHidden();
      await expect.poll(() => placementState(page)).toMatchObject({
        visible: false, credits: startingCredits - 100, towers: [{ type: 'cryo', range: expectedRange }],
      });
    } finally {
      await context.close();
    }
  });
}
