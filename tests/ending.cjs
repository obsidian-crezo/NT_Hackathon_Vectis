const { chromium } = require('playwright-core');
const assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const endings = new Set();
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [1280, 720],
      [1920, 1080],
      [844, 390],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        reducedMotion: width === 390 ? 'reduce' : 'no-preference',
        offline: true,
        hasTouch: width < 900,
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.setDefaultTimeout(4500);
      const shot = async (name) => {
        if (process.env.MARSHES_SCREENSHOTS)
          await page.screenshot({
            fullPage: !name.includes('film'),
            path: path.join(process.env.MARSHES_SCREENSHOTS, name + '-' + width + '.png'),
          });
      };
      const click = (a) =>
        page
          .locator('[data-action="' + a + '"]:visible')
          .first()
          .click();
      const film = (i) => page.locator('[data-film="' + i + '"]').click();
      const fits = async () =>
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
      await page.evaluate(() => document.fonts.ready);
      await click('new');
      await click('new0');
      await click('skip-intro');
      await click('open-letter');
      await click('report');
      if (width === 1440) {
        await page.waitForFunction(() => speakerScene?.audio?.currentTime > 0.5);
        assert(
          await page.evaluate(() => {
            const n = document.querySelector('.speaking-now').textContent.length;
            return n > 0 && n < campaign[0].report.length;
          }),
        );
        await shot('dialogue');
      }
      const choices = await page.evaluate((width) => {
        const desired =
          width === 390
            ? 'Unfinished work'
            : width === 1440
              ? 'A foundation for recovery'
              : 'A fragile recovery';
        function search(h, values) {
          if (h.length === 8) return ending(values, 3) === desired ? h.map((x) => x.choice) : null;
          const t = campaign[h.length];
          for (let choice = 0; choice < 3; choice++) {
            const after = project(values, t, t.choices[choice], h, 3);
            if (after) {
              const match = search([...h, { choice }], after);
              if (match) return match;
            }
          }
        }
        return search([], initial);
      }, width);
      for (const [i, choice] of choices.entries()) {
        await click('choice' + choice);
        await click('confirm');
        if (i === 7 && width === 1280)
          await page.evaluate(() => (filmAssets.images[1].src = 'assets/unavailable-test.jpg'));
        await click('next');
      }
      if (width === 1440) {
        await film(0);
        await film(2);
        await shot('transcript');
        await film(2);
        await film(3);
        assert(await page.evaluate(() => filmAssets.tracks.every((a) => a.paused)));
        await film(3);
        await film(1);
        for (const s of [5, 10, 15, 24]) {
          await page.waitForFunction(
            (s) => parseFloat(document.querySelector('.film-track i').style.width) >= s * 4,
            s,
            { timeout: 13000 },
          );
          await shot('film' + s);
        }
        await page.waitForTimeout(1350);
        assert(await page.locator('[data-film="6"]').isVisible());
        assert(await page.evaluate(() => filmAssets.tracks.every((a) => a.currentTime > 24)));
      } else {
        if (width === 390) {
          await page.reload();
          await click('continue');
          await click('continue0');
          assert.equal(await page.locator('[data-film="4"]').textContent(), 'Enable motion');
          await shot('mobile-film');
        } else if (width === 1280) {
          await page.waitForFunction(
            () => document.querySelector('.plate-note').textContent.includes('unavailable'),
            null,
            { timeout: 14000 },
          );
        }
        await film(5);
      }
      await page.keyboard.press('Enter');
      const capture = async (name) => {
        await page.waitForTimeout(650);
        await fits();
        await shot(name);
      };
      await page.locator('.command').waitFor();
      await capture('legacy');
      if (width >= 1280)
        assert(
          await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight),
          'legacy height ' + width,
        );
      const title = await page.locator('.workspace h2').textContent();
      endings.add(title);
      assert(
        await page.evaluate(() =>
          [...document.querySelectorAll('[data-score]')].every(
            (el, i) => el.textContent == run.resources[i],
          ),
        ),
      );
      const select = async (key, n) => {
        const el = page.locator('[data-' + key + '="' + n + '"]');
        if (width < 900) await el.tap();
        else await el.click();
      };
      await page.locator('.scrub input').press('Home');
      assert.equal(await page.locator('.scrub input').inputValue(), '1');
      await select('line', 1);
      await select('line', 1);
      await page.locator('[data-chapter="0"]').press('ArrowRight');
      for (let i = 0; i < 8; i++) {
        await select('turn', i);
        assert(
          await page.evaluate((i) => {
            const h = run.history[i],
              node = document.querySelector('.selected');
            return (
              node.textContent.includes(campaign[i].choices[h.choice].label) &&
              node.querySelectorAll('tbody tr').length === 4 &&
              [...node.querySelectorAll('tbody tr')].every(
                (tr, j) =>
                  tr.cells[1].textContent == h.before[j] &&
                  tr.cells[2].textContent == h.after[j] &&
                  tr.cells[3].textContent === sign(h.after[j] - h.before[j]),
              )
            );
          }, i),
        );
      }
      await capture('decisions');
      await page.locator('.workspace summary').click();
      await fits();
      assert.equal(await page.locator('details tbody tr').count(), 8);
      await select('chapter', 2);
      for (let i = 0; i < 3; i++) await select('lens', i);
      for (let i = 0; i < 6; i++) await select('date', i);
      await select('date', 1);
      await select('turn', 3);
      assert.equal(await page.locator('[data-date="1"]').getAttribute('aria-pressed'), 'true');
      await capture('history');
      await page.locator('.compare-plates summary').click();
      const bounds = await page.locator('.plates').boundingBox();
      await page.locator('.plates').click({ position: { x: bounds.width * 0.35, y: 15 } });
      assert.equal(await page.locator('.compare-plates input').inputValue(), '35');
      await page.locator('.compare-plates input').press('End');
      assert.equal(await page.locator('.compare-plates input').inputValue(), '75');
      await page.locator('[data-even]').click();
      await capture('plates');
      await select('chapter', 3);
      await capture('closing');
      await page.reload();
      await click('continue');
      await click('continue0');
      await page.locator('.farewell').waitFor();
      await click('watch-film');
      await film(5);
      await page.locator('.farewell').waitFor();
      assert(await page.evaluate(() => filmAssets.tracks.every((a) => a.paused)));
      if (width === 390) {
        await page.evaluate(() => {
          const s = load(0);
          delete s.chapter;
          delete s.filmSeen;
          s.phase = 'outcome';
          write('slot0', s);
        });
        await page.reload();
        await click('continue');
        await click('continue0');
        await page.locator('.legacy').waitFor();
        assert.equal(await page.locator('.legacy h2').textContent(), title);
      }
      console.log(width, title, choices.join(''), errors);
      assert.deepEqual(errors, []);
      await page.close();
    }
    assert.equal(endings.size, 3);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
