// Install playwright-core outside the game or expose it through NODE_PATH.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const url = process.env.MARSHES_URL || pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || undefined,
    channel: process.env.BROWSER_PATH ? undefined : 'msedge',
  });
  try {
    for (const [width, height] of [
      [360, 900],
      [390, 844],
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
      [844, 390],
    ]) {
      const touch = width < 768 || height < 500;
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: touch,
        reducedMotion: width === 390 ? 'reduce' : 'no-preference',
      });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('response', (response) => {
        if (response.status() >= 400) errors.push(response.url());
      });
      try {
        await page.goto(url);
        const action = (id) => page.locator('[data-action="' + id + '"]:visible').first();
        const click = (id) => (touch ? action(id).tap() : action(id).click());
        const heading = (name) => page.getByRole('heading', { name, exact: true }).waitFor();
        const close = () => page.keyboard.press('Escape');
        const noOverflow = async () =>
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        const capture = async (name) => {
          if (process.env.MARSHES_SCREENSHOTS)
            await page.screenshot({
              path: path.join(process.env.MARSHES_SCREENSHOTS, name + '-' + width + '.png'),
              fullPage: true,
              animations: 'disabled',
            });
        };
        await click('settings');
        await capture('settings');
        await page.getByLabel('Reduce motion').check();
        await close();
        await capture('menu');
        await click('new');
        await click('new0');
        await capture('awakening');
        if (width === 390) {
          await click('skip-intro');
        } else {
          await click('wake');
          await click('wake');
        }
        await click('chair');
        await heading('The chair');
        await close();
        await capture('office');
        await click('open-letter');
        await heading('On your desk');
        await capture('letter');
        await page.evaluate(() => {
          window.__speakerPlayDeltas = [];
          window.__speechRequestAt = 0;
          document.addEventListener(
            'click',
            (event) => {
              if (event.target.closest('[data-action="report"]'))
                window.__speechRequestAt = performance.now();
            },
            true,
          );
          const start = AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start = function (...args) {
            if (this.buffer?.duration > 1 && !this.loop)
              window.__speakerPlayDeltas.push(performance.now() - window.__speechRequestAt);
            return start.apply(this, args);
          };
          const play = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = function (...args) {
            if (this.src.includes('/assets/voices/'))
              window.__speakerPlayDeltas.push(performance.now() - window.__speechRequestAt);
            return play.apply(this, args);
          };
        });
        await click('report');
        await heading('The first report');
        await page.waitForFunction(() => window.__speakerPlayDeltas.length > 0);
        const delay = await page.evaluate(() => window.__speakerPlayDeltas[0]);
        assert(
          delay >= 990 && delay < 1500,
          'Character voice starts after a one-second pause',
        );
        await page.locator('.speaker-card').waitFor({ state: 'detached', timeout: 15000 });
        await page.evaluate(() => (window.baselinePlane = document.querySelector('#world-plane')));
        const worldBounds = await page.locator('#world-viewport').boundingBox();
        assert.deepEqual(worldBounds, { x: 0, y: 0, width, height });
        await capture('campaign');
        const previous = await page.evaluate(() =>
          JSON.stringify({ camera, history: run.history, resources: run.resources }),
        );
        await page.keyboard.press('/');
        assert(await page.locator('#hud').isHidden());
        assert.equal(
          await page.evaluate(() =>
            JSON.stringify({ camera, history: run.history, resources: run.resources }),
          ),
          previous,
        );
        assert(await page.locator('#world-credit').isVisible());
        await capture('clean');
        await page.mouse.move(width / 2, height / 2);
        await page.mouse.wheel(0, -320);
        await page.waitForFunction(() => camera.zoom > 1.1);
        const oldX = await page.evaluate(() => camera.x);
        if (touch) {
          const cdp = await page.context().newCDPSession(page);
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [
              { x: 100, y: height / 2, id: 0 },
              { x: 180, y: height / 2, id: 1 },
            ],
          });
          const priorZoom = await page.evaluate(() => camera.zoom);
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [
              { x: 65, y: height / 2, id: 0 },
              { x: 215, y: height / 2, id: 1 },
            ],
          });
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          assert((await page.evaluate(() => camera.zoom)) > priorZoom);
        } else {
          await page.mouse.down();
          await page.mouse.move(width / 2 + 65, height / 2 + 25, { steps: 5 });
          await page.mouse.up();
          assert.notEqual(await page.evaluate(() => camera.x), oldX);
        }
        await click('restore-hud');
        assert(await page.locator('#hud').isVisible());
        await click('zoom-in');
        assert((await page.evaluate(() => camera.zoom)) > 1);

        await capture('zoom');
        await click('reset-camera');
        await page.waitForFunction(() => Math.abs(painted.zoom - 1) < 0.01);
        const errorsInAlignment = await page.evaluate(() =>
          worldRegions.map((region, i) => {
            const raster = plane.getBoundingClientRect(),
              marker = world.querySelectorAll('.pin-point')[i].getBoundingClientRect();
            return Math.hypot(
              marker.x + marker.width / 2 - (raster.x + (raster.width * region.x) / 1000),
              marker.y + marker.height / 2 - (raster.y + (raster.height * region.y) / 966),
            );
          }),
        );
        assert(errorsInAlignment.every((distance) => distance < 8));
        if (await page.locator('.region-select').isHidden())
          await page.locator('.region-panel summary').click();
        await page.locator('.region-select [data-action="inspect2"]').click();
        assert.equal(await page.evaluate(() => activeRegion), 2);
        const beforeWheel = await page.evaluate(() => camera.zoom);
        await page.locator('.field-report').hover();
        await page.mouse.wheel(0, 140);
        assert.equal(await page.evaluate(() => camera.zoom), beforeWheel);
        await click('atlas');
        await page.waitForFunction(() =>
          [...terrain.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth),
        );
        assert(await page.evaluate(() => Math.abs(camera.zoom - countryScale()) < 0.001));
        await page.waitForFunction(() => Math.abs(painted.zoom - countryScale()) < 0.01);
        await capture('overview');
        const overviewStatus = await page.evaluate(() => {
          const water = document.querySelector('.wet-overlay .patch.water');
          const markers = [...document.querySelectorAll('.world-pin')];
          return {
            distant: plane.classList.contains('distant'),
            water: getComputedStyle(water).visibility,
            markers: markers.map((marker) => ({
              visibility: getComputedStyle(marker).visibility,
              width: Math.max(
                marker.getBoundingClientRect().width,
                marker.lastElementChild.getBoundingClientRect().width,
              ),
            })),
          };
        });
        assert(
          overviewStatus.distant &&
            overviewStatus.water !== 'hidden' &&
            overviewStatus.markers.length === 3 &&
            overviewStatus.markers.every(
              (marker) => marker.visibility !== 'hidden' && marker.width >= 50,
            ),
          'Water and named marsh markers remain legible at country zoom ' +
            JSON.stringify(overviewStatus),
        );
        await page.keyboard.press('/');
        await page.mouse.move(width * 0.5, height * 0.5);
        for (const direction of [-1, 1]) {
          for (let step = 0; step < 21; step++) {
            const prev = await page.evaluate(() => camera.zoom);
            await page.mouse.wheel(0, direction * 48);
            await page.waitForTimeout(40);
            const now = await page.evaluate(() => camera.zoom);
            assert(Math.abs(Math.log(now / prev)) < 0.1);
          }
        }
        await page.keyboard.press('/');
        await click('reset-camera');
        await click('layers');
        assert(await page.locator('.wet-overlay').isHidden());
        await click('layers');
        for (const index of [0, 1, 2]) {
          if (await page.locator('.region-select').isHidden())
            await page.locator('.region-panel summary').click();
          await page.locator('.region-select [data-action=inspect' + index + ']').click();
          assert(await page.evaluate(() => camera.zoom === 1));
        }
        await click('reset-camera');
        let previousWidth = 0;
        for (const v of [10, 90]) {
          await page.evaluate((v) => drawHabitat([v, 60, v, 60]), v);
          const patch = await page.locator('.water.patch').first().boundingBox();
          assert(patch.width > previousWidth);
          previousWidth = patch.width;
          await capture('coverage-' + v);
        }
        await page.evaluate(() => drawHabitat([10, 60, 10, 60]));
        const marshesAtLowWater = await page.locator('.reeds.patch').evaluateAll((paths) =>
          paths.map((p) => {
            const r = p.getBoundingClientRect();
            return { x: r.x, y: r.y, width: r.width, height: r.height };
          }),
        );
        await page.evaluate(() => drawHabitat([90, 60, 90, 60]));
        const marshesAtHighWater = await page.locator('.reeds.patch').evaluateAll((paths) =>
          paths.map((p) => {
            const r = p.getBoundingClientRect();
            return { x: r.x, y: r.y, width: r.width, height: r.height };
          }),
        );
        assert.equal(marshesAtLowWater.length, 2, 'Both reed marshes have a habitat overlay');
        assert(
          marshesAtHighWater.every(
            (r, i) =>
              r.width > marshesAtLowWater[i].width && r.height > marshesAtLowWater[i].height,
          ),
          'Both reed marshes grow with habitat decisions',
        );
        assert(
          marshesAtHighWater.every(
            (r, i) =>
              Math.abs(
                r.x + r.width / 2 - (marshesAtLowWater[i].x + marshesAtLowWater[i].width / 2),
              ) < 1 &&
              Math.abs(
                r.y + r.height / 2 - (marshesAtLowWater[i].y + marshesAtLowWater[i].height / 2),
              ) < 1,
          ),
          'Both reed marsh overlays grow around their own centres',
        );
        await page.evaluate(() => drawHabitat(run.resources));
        if (width === 1280) {
          const drift = await page.evaluate(async () => {
            document.body.classList.remove('still');
            camera.x = 0;
            camera.y = 0;
            camera.zoom = 1.2;
            cameraUpdate();
            await new Promise((resolve) => setTimeout(resolve, 450));
            const x = innerWidth * 0.57,
              y = innerHeight * 0.39;
            let worst = 0,
              frames = 0;
            for (const direction of [0.937, 1 / 0.937]) {
              for (let step = 0; step < 24; step++) {
                const u = (x - innerWidth / 2 - camera.x) / camera.zoom;
                const v = (y - innerHeight / 2 - camera.y) / camera.zoom;
                const clampedAnchor = () =>
                  Math.hypot(
                    innerWidth / 2 + camera.x + u * camera.zoom - x,
                    innerHeight / 2 + camera.y + v * camera.zoom - y,
                  );
                zoomAt(direction, x, y);
                for (let i = 0; i < 6; i++) {
                  await new Promise(requestAnimationFrame);
                  if (clampedAnchor() < 0.01) {
                    worst = Math.max(
                      worst,
                      Math.hypot(
                        innerWidth / 2 + painted.x + u * painted.zoom - x,
                        innerHeight / 2 + painted.y + v * painted.zoom - y,
                      ),
                    );
                    frames++;
                  }
                }
              }
              if (direction < 1) {
                camera.x += 40;
                cameraUpdate();
                await new Promise((resolve) => setTimeout(resolve, 500));
              }
            }
            if (frames < 200) throw Error('Insufficient unclamped frames: ' + frames);
            document.body.classList.add('still');
            return worst;
          });
          assert(drift < 8, 'Animated cursor anchor drift: ' + drift);
          console.log('Animated cursor anchor max drift: ' + drift.toFixed(2) + ' CSS px');
        }
        const geometry = await page.evaluate(() => {
          camera.zoom = 2;
          camera.x = 0;
          camera.y = 0;
          cameraUpdate();
          const sample = () => plane.getBoundingClientRect();
          const ax = innerWidth * 0.55,
            ay = innerHeight * 0.48,
            r = sample();
          const fx = (ax - r.x) / r.width,
            fy = (ay - r.y) / r.height;
          zoomAt(1.15, ax, ay);
          const next = sample();
          return Math.hypot(next.x + fx * next.width - ax, next.y + fy * next.height - ay);
        });
        assert(geometry < 1);
        const extents = () =>
          page.evaluate(
            () =>
              svg.querySelector('.patch').getBoundingClientRect().width /
              plane.getBoundingClientRect().width,
          );
        const fraction = await extents();
        await page.setViewportSize({ width: width + 12, height: height + 8 });
        await page.waitForTimeout(80);
        assert(Math.abs(fraction - (await extents())) < 0.001);
        await page.setViewportSize({ width, height });
        await click('reset-camera');
        if (width === 1366) {
          const fps = await page.evaluate(async () => {
            document.body.classList.remove('still');
            const stamps = [];
            zoomAt(1.65);
            await new Promise((resolve) => {
              const tick = (t) => {
                stamps.push(t);
                if (stamps.length === 91) resolve();
                else requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            });
            document.body.classList.add('still');
            return 90000 / (stamps.at(-1) - stamps[0]);
          });
          console.log('Desktop animation frame sample: ' + fps.toFixed(1) + ' fps');
        }
        await click('visit-office');
        await click('return-world');
        await click('journal');
        await click('clue0');
        await capture('board');
        assert.equal(
          await page.locator('.casefile-board [data-action=clue0]').getAttribute('aria-pressed'),
          'true',
        );
        assert(await page.evaluate(() => load(0).clues.includes(0)));
        await close();
        await click('archive');
        await close();
        for (let i = 0; i < 8; i++) {
          const pathChoice =
            width === 1440
              ? [0, 0, 1, 0, 0, 1, 2, 2][i]
              : width === 1920
                ? [1, 1, 0, 1, 1, 0, 2, 2][i]
                : 2;
          await click(
            (await action('choice' + pathChoice).isEnabled()) ? 'choice' + pathChoice : 'choice2',
          );
          if (i === 0) {
            assert((await page.locator('.habitat-forecast path').count()) > 0);
            const previewResources = await page.evaluate(() => run.resources.slice());
            assert.deepEqual(previewResources, [62, 70, 65, 66]);
            await capture('forecast');
            await action('confirm').evaluate((el) => {
              el.click();
              el.click();
            });
          } else await click('confirm');
          assert.equal(await page.evaluate(() => load(0).history.length), i + 1);
          assert.equal(await page.locator('.habitat-forecast path').count(), 0);
          if (i === 0) await capture('effect');
          if (i < 4)
            assert(
              await page.evaluate(
                () => window.baselinePlane === document.querySelector('#world-plane'),
              ),
            );
          await click('next');
          if (i === 3) {
            await page.reload();
            await click('continue');
            await click('continue0');
          }
        }
        await page.locator('[data-film="5"]').click();
        await page.locator('.command').waitFor();
        await page.waitForTimeout(650);
        if (width !== 1440 && width !== 1920)
          assert.deepEqual((await page.locator('[data-score]').allTextContents()).slice(0, 2), [
            '23',
            '92',
          ]);
        await capture('outcome');
        await page.locator('[data-chapter="2"]').click();
        await page.waitForFunction(() =>
          [...document.querySelectorAll('.archive-view img')].every(
            (img) => img.complete && img.naturalWidth > 0,
          ),
        );
        await capture('reveal');
        await page.getByText('Illustrated field map', { exact: true }).click();
        const field = page.locator('.field-map');
        await field.getByRole('button', { name: 'Hawizeh' }).click();
        assert.equal(
          await field.getByRole('button', { name: 'Hawizeh' }).getAttribute('aria-pressed'),
          'true',
        );
        assert.match(await field.locator('.field-note').textContent(), /Iraq/);
        await field.getByRole('button', { name: 'Hammar' }).focus();
        await page.keyboard.press('Enter');
        assert.equal(
          await field.getByRole('button', { name: 'Hammar' }).getAttribute('aria-pressed'),
          'true',
        );
        await capture('field-map');
        await page.locator('[data-chapter="3"]').click();
        await click('share-lesson');
        await page.waitForFunction(() =>
          /copied|github|classroom/.test(document.querySelector('.share-status').textContent),
        );
        await click('lab');
        const season = page.getByRole('slider', { name: 'Inspect season' });
        await season.focus();
        await page.keyboard.press('End');
        assert.match(await page.locator('.chart-console output').textContent(), /^Season 8/);
        await capture('lab');
        await click('lab-campaign');
        if (width !== 1440 && width !== 1920)
          assert.deepEqual(await page.locator('tbody tr').first().locator('td').allTextContents(), [
            '23.0',
            '23.0',
            '53.0',
          ]);
        await click('reset');
        await click('preset1');
        await click('compare');
        const slider = page.getByRole('slider', { name: 'Inflow' });
        const old = await page.locator('.chart').innerHTML();
        await slider.focus();
        await page.keyboard.press('End');
        assert.notEqual(await page.locator('.chart').innerHTML(), old);
        const download = page.waitForEvent('download');
        await click('csv');
        const file = await download;
        assert.equal(file.suggestedFilename(), 'restoration-scenarios.csv');
        const csv = (await fs.readFile(await file.path(), 'utf8')).trim().split('\n');
        assert.equal(csv.length, 19);
        assert.match(csv[0], /wellbeing_restoration_coefficient/);
        assert.match(csv[1], /^current,0,60,60,60,/);
        await click('reset');
        await noOverflow();
        await click('lab-back');
        await click('menu');
        await click('runs');
        await heading('Past campaigns');
        await close();
        await click('new');
        await click('new1');
        await click('skip-intro');
        await click('open-letter');
        await click('report');
        await click('menu');
        await click('new');
        await click('new0');
        await click('overwrite0');
        await heading('Field office');
        assert.equal(await page.evaluate(() => load(1).phase), 'report');
        await noOverflow();
        await page.evaluate(() => {
          const oldChoice = project(initial, campaign[0], campaign[0].choices[0], [], 1);
          localStorage.setItem(
            key + 'slot2',
            JSON.stringify({
              version: 1,
              phase: 'effect',
              history: [{ choice: 0, before: initial, after: oldChoice }],
              clues: [],
            }),
          );
        });
        assert.equal(await page.evaluate(() => load(2).resources[0]), 74);
        await page.evaluate(() => {
          const after = project(initial, campaign[0], campaign[0].choices[0], [], 2);
          localStorage.setItem(
            key + 'slot2',
            JSON.stringify({
              version: 1,
              rules: 2,
              phase: 'effect',
              history: [{ choice: 0, before: initial, after }],
              clues: [],
            }),
          );
        });
        assert.equal(await page.evaluate(() => load(2).rules), 2);
        await page.evaluate(() => localStorage.setItem(key + 'slot2', '{broken'));
        assert.equal(await page.evaluate(() => load(2)), null);
        assert.deepEqual(errors, []);
        console.log(width + '×' + height + ' passed');
      } finally {
        await page.close();
      }
    }
    const opening = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    try {
      await opening.goto(url);
      await opening.locator('[data-action=new]').click();
      await opening.locator('[data-action=new0]').click();
      await opening.locator('.office-caption:not(.wake)').waitFor({ timeout: 6500 });
      await opening.locator('.object-open-letter').click();
      await opening.locator('.desk-letter').waitFor();
      const anchorError = await opening.evaluate(() => {
        const sheet = document.querySelector('.desk-letter'),
          desk = document.querySelector('.object-open-letter').getBoundingClientRect();
        return Math.hypot(
          parseFloat(sheet.style.getPropertyValue('--desk-x')) - desk.x - desk.width / 2,
          parseFloat(sheet.style.getPropertyValue('--desk-y')) - desk.y - desk.height / 2,
        );
      });
      assert(anchorError < 2, 'Envelope missed its desk hotspot');
      assert.match(
        await opening.locator('.office-picture').evaluate((el) => el.style.transform),
        /scale\(1\.19\)/,
      );
      await opening.keyboard.press('Escape');
      assert.equal(
        await opening.locator('.office-picture').evaluate((el) => el.style.transform),
        '',
      );
      console.log('Timed intro, desk camera and keyboard return passed');
    } finally {
      await opening.close();
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
