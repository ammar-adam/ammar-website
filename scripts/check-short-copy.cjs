const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { devices, output, runBrowserCheck, screenshot } = require('./verify-content-pass.cjs');

async function checkExperiences(page, mobile) {
  const rows = page.locator('li[data-short-role]');
  const marks = rows.locator('button.profile-job img.job-icon');
  assert.equal(await marks.count(), 6);
  await marks.evaluateAll(images => Promise.all(images.map(img => img.decode())));
  assert.ok(await marks.evaluateAll(images => images.every(img => img.src.endsWith('.png') && img.naturalWidth > 0)));
  assert.equal(await page.locator('[data-short-role] > a[href]').count(), 0);
  const brokerplus = page.locator('[data-short-role="brokerplus"] button.profile-job');
  assert.match(await brokerplus.innerText(), /First engineering hire/);

  const sagard = page.locator('[data-short-role="sagard"]');
  const trigger = sagard.getByRole('button', { name: /Sagard/ });
  if (mobile) {
    await trigger.tap();
  } else {
    const preview = '[data-short-role="sagard"] .experience-preview';
    // Playwright considers an element with opacity zero visible.
    const previewVisible = selector => !!document.querySelector(selector)?.checkVisibility({
      opacityProperty: true, visibilityProperty: true,
    });
    assert.equal(await page.evaluate(previewVisible, preview), false);
    await trigger.hover();
    await page.waitForFunction(previewVisible, preview);
    await page.locator(preview).evaluate(el => (el.querySelector('img') ?? el).decode());
    await trigger.press('Enter');
  }

  const dialog = page.getByRole('dialog', { name: /Sagard/ });
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /\bKYC\b/);
  const photo = dialog.locator('.experience-photo img');
  await photo.waitFor();
  await photo.evaluate(image => image.decode());
  assert.equal(page.context().pages().length, 1, 'Opening an experience should stay in the same tab');
  if (mobile) await dialog.getByRole('button', { name: 'Close experience' }).tap();
  else await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  if (!mobile) await sagard.locator('button.profile-job:focus').waitFor();
}

async function checkProfile(page, mobile) {
  const airport = page.getByRole('link', { name: 'Walk through my airport', exact: true });
  assert.equal(await airport.getAttribute('href'), '/airport?from=short#top');
  const writing = page.locator('.short-writing');
  assert.equal(await writing.getAttribute('href'), '/writing');

  await page.getByRole('tab', {name: 'Experience'}).press('ArrowRight');
  await page.getByRole('tab', {name: 'Projects', selected: true}).waitFor();
  const covers = await page.locator('[data-short-project] .portfolio-photo').evaluateAll(photos =>
    photos.map(el => ({ top: el.offsetTop, ratio: el.clientWidth / el.clientHeight })));
  assert.equal(covers.length, 4);
  assert.equal(covers[0].top, covers[1].top);
  assert.ok(covers.every(cover => Math.abs(cover.ratio - 1.6) < .02), 'Expected 16:10 project covers');
  const project = page.locator('[data-short-project="backseat"]');
  assert.equal(await project.getByRole('link', { name: 'Backseat' }).getAttribute('href'), 'https://backseatnav.com/');
  await project.getByRole('link', { name: /GitHub/ }).waitFor();
  await page.getByRole('tab', {name: 'Projects'}).press('ArrowUp');
  await page.getByRole('tab', {name: 'Experience', selected: true}).waitFor();
  await checkExperiences(page, mobile);
  assert.equal(await page.locator('.short-portfolio summary').count(), 0);
  await page.locator('.bio-brokerplus img').evaluate(image => image.decode());
  await page.locator('.profile-sections .short-writing').waitFor();
  await writing.click();
  await page.waitForURL('**/writing');
  await page.getByRole('heading', { name: 'Writing', exact: true }).waitFor();
  await page.getByText('Coming soon', { exact: true }).waitFor();
  await page.getByRole('link', { name: 'Ammar Adam' }).click();
  await page.waitForURL('**/short');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const atCheckIn = url => url.pathname === '/airport' && url.hash === '#experience';
  const firstRoom = page.locator('[data-airport-view="room"][data-chapter="1"]');
  await airport.click();
  await page.locator('.opening-film').waitFor();
  assert.equal(new URL(page.url()).hash, '#top');
  await page.locator('.of-skip').click();
  await page.waitForURL(atCheckIn);
  await firstRoom.waitFor();
  await page.locator('.opening-film').waitFor({ state: 'detached' });
  await page.getByRole('link', { name: 'Short profile', exact: true }).click();
  await page.waitForURL('**/short');

  await airport.click();
  const firstView = await Promise.race([
    page.waitForURL(atCheckIn).then(() => 'room'),
    page.locator('.opening-film').waitFor().then(() => 'film'),
  ]);
  assert.equal(firstView, 'room', 'A repeat profile visit should go directly to check-in');
  await firstRoom.waitFor();
  await page.getByRole('button', { name: 'Play intro', exact: true }).click();
  await page.locator('.opening-film').waitFor();
  assert.equal(new URL(page.url()).hash, '#top');
}

async function checkShortPage(browser, origin) {
  const reportFile = path.join(output, 'verification.json');
  const results = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : {};
  results.short ??= {};

  for (const [label, width, height, mobile] of devices) {
    const screenshotDir = path.join(output, label);
    fs.mkdirSync(screenshotDir, { recursive: true });
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
    const page = await context.newPage();
    await page.goto(origin + '/short');
    // CityClocks replaces its placeholders after the portfolio hydrates.
    await page.locator('.city-clocks time').filter({ hasText: /\d{2}:\d{2}/ }).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const result = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      viewport: innerHeight,
      contentHeight: document.querySelector('.short-content').getBoundingClientRect().height,
      rows: document.querySelectorAll('[data-short-role], [data-short-project]').length,
      bioLinks: document.querySelectorAll('.short-introduction a').length,
      lowercaseStyles: [...document.querySelectorAll('*')].filter(el => getComputedStyle(el).textTransform === 'lowercase').length,
      text: document.body.innerText,
    }));
    assert.equal(result.bioLinks, 4);
    await page.locator('a[href*="beliapp.com"]').waitFor();
    await page.locator('a[href*="liverpool"]').waitFor();
    assert.equal(await page.locator('[data-short-role]').count(), 6);
    assert.equal(await page.locator('[data-short-project]').count(), 4);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Unexpected horizontal overflow');
    if (!mobile) assert.ok(result.scrollHeight <= 1020, 'Desktop profile exceeds 1020 pixels');
    await screenshot(page, label + '/short.webp', { fullPage: true });
    await checkProfile(page, mobile);
    results.short[label] = result;
    console.log(label, result.scrollHeight, result.bioLinks);
    await context.close();
  }
  fs.writeFileSync(reportFile, JSON.stringify(results, null, 2));
}

runBrowserCheck(3108, checkShortPage).catch(error => { console.error(error); process.exitCode = 1; });
