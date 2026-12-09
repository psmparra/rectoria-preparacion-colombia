const assert = require('node:assert/strict');
const { chromium, webkit, devices } = require('playwright');
const bank = require('../bank.json');

const url = 'http://127.0.0.1:8017/';
const profile = 'Don Fernando';

const palettes = {
  Mao: ['mao', '#6544a2'],
  Nata: ['nata', '#98345f'],
  [profile]: ['fernando', '#225e47'],
};

async function check(browserType, launchOptions, device) {
  const browser = await browserType.launch(launchOptions);
  try {
    const page = await browser.newPage({ ...device, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('rectoria.v1')));
    const checkAppearance = async name => {
      const observed = await page.evaluate(() => {
        const home = document.querySelector('.home-layout');
        return {
          profile: document.body.dataset.profileTheme,
          accent: getComputedStyle(document.body).getPropertyValue('--accent').trim(),
          primary: getComputedStyle(document.body).getPropertyValue('--purple').trim(),
          columns: getComputedStyle(home).gridTemplateColumns.split(' ').length,
          font: getComputedStyle(home).fontFamily,
          background: getComputedStyle(home.querySelector('.opening')).backgroundImage,
        };
      });
      assert.deepEqual([observed.profile, observed.accent], palettes[name]);
      assert.equal(observed.primary, observed.accent);
      assert.equal(observed.columns, device.isMobile ? 1 : 2);
      assert.match(observed.font, /Century Gothic/);
      assert.match(observed.background, /linear-gradient/);
    };
    const choose = async name => {
      await page.locator('.profile-trigger').click();
      assert.deepEqual(await page.locator('.profile-options strong').allTextContents(), ['Mao', 'Nata', profile]);
      await page.locator('.profile-options').getByRole('button', { name: new RegExp('^' + name) }).click();
      await page.locator('.opening h1').filter({ hasText: name }).waitFor();
      await checkAppearance(name);
    };
    const fit = async () => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    const restore = async data => {
      await page.locator('#restore').setInputFiles({
        name: 'respaldo.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(data)),
      });
      await page.getByRole('status').filter({ hasText: 'Respaldo recuperado' }).waitFor();
      await page.locator('#toast').evaluate(el => { el.style.display = 'none'; });
    };

    await page.goto(url);
    await checkAppearance('Mao');
    const homeProfiles = page.getByRole('group', { name: 'Perfiles de estudio' });
    assert.deepEqual(await homeProfiles.getByRole('button').allTextContents(),
      ['Mao', 'Nata', profile]);
    for (const name of [profile, 'Mao']) {
      await homeProfiles.getByRole('button', { name, exact: true }).click();
      await checkAppearance(name);
      assert.equal(await homeProfiles.getByRole('button', { pressed: true }).innerText(), name);
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), name);
    }
    await page.locator('.daily-start').click();
    await page.locator('.question-text').waitFor();
    await page.locator('[data-answer="0"]').click();
    const mao = (await state()).profiles.Mao;
    await choose('Nata');
    await page.locator('.daily-start').click();
    await page.locator('.question-text').waitFor();
    const nata = (await state()).profiles.Nata;
    await choose(profile);
    await fit();
    assert.equal((await state()).profiles[profile].session, null);
    await page.getByRole('link', { name: 'Configurar una sesión' }).click();
    await page.selectOption('#count', '140');
    await page.locator('#start-form button').click();
    await page.locator('.question-text').waitFor();
    await fit();
    const before = (await state()).profiles[profile].session;
    assert.equal(before.ids.length, 140);
    assert.equal(new Set(before.ids).size, 140);
    assert.equal(before.deadline - before.started, 4 * 60 * 60 * 1000);
    assert.deepEqual(await page.locator('main').evaluate(el => el.getAnimations().map(a => a.playState)), []);
    assert.equal(await page.locator('.option').first().evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await page.locator('[data-answer="1"]').click();
    await page.reload();
    assert.equal(await page.locator('[data-answer="1"]').getAttribute('aria-pressed'), 'true');
    assert.equal((await state()).activeProfile, profile);
    await page.locator('.journey-toggle').click();
    await page.locator('[data-action="finish"]').click();
    await page.locator('.result-summary').filter({ hasText: profile }).waitFor();
    await page.goto(url + '#historial');
    await page.locator('.history-row').waitFor();
    await fit();
    const current = await state();
    assert.deepEqual(current.profiles.Mao, mao);
    assert.deepEqual(current.profiles.Nata, nata);
    assert.equal(current.profiles[profile].attempts.length, 1);

    await restore({ version: 1, state: mao, bank });
    assert.deepEqual((await state()).profiles.Mao, mao);
    assert.deepEqual((await state()).profiles.Nata, nata);
    assert.deepEqual((await state()).profiles[profile], current.profiles[profile]);
    await restore({ version: 2, activeProfile: 'Nata', profiles: { Mao: mao, Nata: nata }, bank });
    assert.equal((await state()).activeProfile, 'Nata');
    assert.deepEqual((await state()).profiles.Nata, nata);
    assert.deepEqual((await state()).profiles[profile], current.profiles[profile]);
    await restore({ ...current, bank });
    assert.deepEqual(await state(), current);

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => {
      const app = document.querySelector('main');
      const animate = app.animate.bind(app);
      app.animate = (...args) => {
        app.dataset.animated = 'true';
        return animate(...args);
      };
    });
    await page.getByRole('link', { name: 'Configurar una sesión' }).click();
    await page.locator('main[data-animated=true]').waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

(async () => {
  await check(chromium, { executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' }, { viewport: { width: 1440, height: 1000 } });
  const useWebKit = process.env.RECTORIA_WEBKIT === '1';
  await check(useWebKit ? webkit : chromium,
    useWebKit ? {} : { executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' },
    devices['iPhone 13']);
  console.log(`PASS: escritorio e iPhone 13 emulado (${useWebKit ? 'WebKit' : 'Chromium'}), tres perfiles, respaldos v1/v2 y movimiento reducido.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
