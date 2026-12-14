const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const sharp = require('sharp');
const { chromium } = require(process.env.CONTENT_PASS_PLAYWRIGHT || 'playwright');

async function checkProfile(page) {
  const airport = page.getByRole('link', { name: 'Enter the airport for an interactive 3D tour' });
  assert.equal(await airport.getAttribute('href'), '/airport#top');
  const writing = page.getByRole('link', { name: /Writing Coming soon/ });
  assert.equal(await writing.getAttribute('href'), '/writing');

  const project = page.locator('[data-short-project="backseat"]');
  await project.locator('summary').click();
  await project.getByRole('link', { name: /View Project/ }).waitFor();
  await project.locator('summary').click();

  const photo = page.getByRole('button', { name: 'Show next photo' });
  const caption = page.locator('#snapshot-caption');
  const firstCaption = await caption.textContent();
  await photo.click();
  assert.notEqual(await caption.textContent(), firstCaption);

  await writing.click();
  await page.waitForURL('**/writing');
  await page.getByRole('heading', { name: 'Writing', exact: true }).waitFor();
  await page.getByText('Coming soon', { exact: true }).waitFor();
  await page.getByRole('link', { name: 'Ammar Adam' }).click();
  await page.waitForURL('**/short');

  // Repeat the trip to catch cached navigations that duplicate the #top fragment.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (let trip = 0; trip < 2; trip++) {
    await airport.click();
    await page.locator('.opening-film').waitFor();
    assert.equal(new URL(page.url()).hash, '#top');
    await page.locator('.of-skip').click();
    await page.getByRole('heading', { name: 'Departures', exact: true }).waitFor();
    await page.getByRole('link', { name: 'Short profile', exact: true }).click();
    await page.waitForURL('**/short');
  }
}

async function main() {
  const reportDir = path.resolve(process.env.CONTENT_PASS_DIR || 'shots/content-pass');
  const reportFile = path.join(reportDir, 'verification.json');
  const results = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : {};
  results.short ??= {};

  const server = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3108',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  let browser;
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('server timeout')), 45000);
      server.stdout.on('data', buffer => {
        if (buffer.toString().includes('Ready')) {
          clearTimeout(timer);
          resolve();
        }
      });
      server.stderr.on('data', buffer => process.stderr.write(buffer));
    });
    browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=default', '--enable-gpu'] });
    for (const [label, width, height, mobile] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
      const screenshotDir = path.join(reportDir, label);
      fs.mkdirSync(screenshotDir, { recursive: true });
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:3108/short');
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
      assert.ok(result.bioLinks > 0, 'Expected a link in the bio');
      assert.equal(await page.locator('[data-short-role]').count(), 5);
      assert.equal(await page.locator('[data-short-project]').count(), 4);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Unexpected horizontal overflow');
      if (!mobile) assert.ok(result.scrollHeight <= height, 'Collapsed desktop profile exceeds one viewport');
      await sharp(await page.screenshot({ fullPage: true })).webp({ quality: 94 }).toFile(path.join(screenshotDir, 'short.webp'));
      await checkProfile(page);
      results.short[label] = result;
      console.log(label, result.scrollHeight, result.bioLinks);
      await context.close();
    }
    fs.writeFileSync(reportFile, JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    server.kill();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
