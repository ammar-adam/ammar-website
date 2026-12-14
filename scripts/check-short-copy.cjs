const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { devices, output, runBrowserCheck, screenshot } = require('./verify-content-pass.cjs');

async function checkProfile(page) {
  const airport = page.getByRole('link', { name: 'Enter the 3D airport', exact: true });
  assert.equal(await airport.getAttribute('href'), '/airport?from=short#top');
  const writing = page.locator('.short-writing');
  assert.equal(await writing.getAttribute('href'), '/writing');

  await page.getByRole('tab', {name: 'Experience'}).press('ArrowRight');
  await page.getByRole('tab', {name: 'Projects', selected: true}).waitFor();
  const project = page.locator('[data-short-project="backseat"]');
  await project.locator('summary').click();
  await project.getByRole('link', { name: /View Project/ }).waitFor();
  await project.locator('summary').click();

  await page.getByRole('tab', {name: 'Experience'}).click();
  const work = page.locator('[data-short-role="brokerplus"]');
  await work.getByText('Incoming first engineering hire').waitFor();
  assert.equal(await work.locator('summary').count(), 0);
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
    assert.equal(result.bioLinks, 3);
    await page.locator('a[href*="beliapp.com"]').waitFor();
    await page.locator('a[href*="liverpool"]').waitFor();
    assert.equal(await page.locator('[data-short-role]').count(), 6);
    assert.equal(await page.locator('[data-short-project]').count(), 4);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Unexpected horizontal overflow');
    if (!mobile) assert.ok(result.scrollHeight <= 1020, 'Collapsed desktop profile exceeds 1020 pixels');
    await screenshot(page, label + '/short.webp', { fullPage: true });
    await checkProfile(page);
    results.short[label] = result;
    console.log(label, result.scrollHeight, result.bioLinks);
    await context.close();
  }
  fs.writeFileSync(reportFile, JSON.stringify(results, null, 2));
}

runBrowserCheck(3108, checkShortPage).catch(error => { console.error(error); process.exitCode = 1; });
