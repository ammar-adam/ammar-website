const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const vm = require('node:vm');
const ts = require('typescript');
const sharp = require('sharp');
const { chromium } = require(process.env.CONTENT_PASS_PLAYWRIGHT || 'playwright');

const rooms = [
  { chapter: 1, label: 'Work', hash: 'experience', stage: 'checkin' },
  { chapter: 2, label: 'Projects', hash: 'projects', stage: 'security' },
  { chapter: 3, label: 'About me', hash: 'people', stage: 'concourse' },
  { chapter: 4, label: 'Contact', hash: 'contact', stage: 'gate' },
];
const devices = [['desktop', 1440, 900, false], ['mobile', 390, 844, true]];
const output = path.resolve(process.env.CONTENT_PASS_DIR || 'shots/content-pass');

async function runBrowserCheck(port, check) {
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let browser;
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(Error('Server startup timed out')), 45000);
      server.stdout.on('data', data => {
        if (data.toString().includes('Ready')) { clearTimeout(timeout); resolve(); }
      });
      server.stderr.pipe(process.stderr, { end: false });
      server.once('error', error => { clearTimeout(timeout); reject(error); });
      server.once('exit', code => { clearTimeout(timeout); reject(Error(`Server exited with code ${code}`)); });
    });
    browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=default', '--enable-gpu'] });
    fs.mkdirSync(output, { recursive: true });
    await check(browser, origin);
  } finally {
    await browser?.close();
    server.kill();
  }
}

async function waitForRoom(page, room) {
  await page.locator(`[data-airport-view="room"][data-chapter="${room.chapter}"][data-world-ready="true"]:not([data-travelling="true"])`).waitFor({ timeout: 120000 });
  await page.locator(`.terminal-world[data-stage="${room.stage}"]`).waitFor();
  assert.equal((await page.locator('.tour-stop[aria-current="step"]').innerText()).trim(), room.label);
}

async function screenshot(page, filename, options = {}) {
  await sharp(await page.screenshot(options)).webp({ quality: 94 }).toFile(path.join(output, filename));
}

async function checkGesture(page, mobile) {
  const { width, height } = page.viewportSize();
  const x = Math.round(width * .9);
  if (mobile) {
    const client = await page.context().newCDPSession(page);
    try {
      for (const [type, y] of [['touchStart', .38], ['touchMove', .27], ['touchEnd', 0]]) {
        await client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: Math.round(height * y) }] });
      }
    } finally {
      await client.detach();
    }
  } else {
    await page.mouse.move(x, Math.round(height * .38));
    await page.mouse.wheel(0, 220);
  }
  await waitForRoom(page, rooms[1]);
  await page.locator('[data-project-detail="backseat"]').waitFor();
}

async function checkRooms(page, origin, label, mobile) {
  await page.goto(origin + '/airport');
  const stops = page.locator('.tour-stop');
  await waitForRoom(page, rooms[0]);
  assert.equal(await stops.count(), rooms.length);
  await page.locator('[data-experience-detail="brokerplus"]').waitFor();
  const records = [];
  for (const room of rooms) {
    if (room.chapter > 1) {
      await page.locator('button.tour-next').click();
      await page.waitForURL(url => url.hash === '#' + room.hash);
      await waitForRoom(page, room);
    }
    await screenshot(page, `${label}/room-${room.hash}.webp`);
    records.push({ chapter: room.chapter, stage: room.stage, drawCalls: await page.locator('.terminal-world').getAttribute('data-draw-calls') });
  }
  const socials = page.locator('.bp-socials a');
  assert.equal(await socials.count(), 4);
  const scanner = page.locator('.bp-scanner');
  const sweep = () => scanner.locator('.bp-code-bars').evaluate(el => getComputedStyle(el, '::after').animationName);
  assert.equal(await scanner.getAttribute('href'), '/Ammar_Adam.pdf');
  assert.equal(await sweep(), 'bp-scan-preview');
  const hello = page.getByRole('button', { name: 'Say hello' });
  // Enter with the keyboard so :focus-visible is exercised after mouse navigation.
  await hello.press('Shift+Tab');
  assert.ok(await scanner.evaluate(el => el.matches(':focus-visible')));
  assert.equal(await sweep(), 'bp-scan');
  const email = 'ammar.adam@uwaterloo.ca';
  await hello.click();
  await page.getByText(email, { exact: true }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Email Ammar' }).getAttribute('href'), 'mailto:' + email);
  // Exercise the clipboard UI without changing the developer's clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async value => { window.copiedAddress = value; },
    } });
  });
  const copy = page.getByRole('button', { name: 'Copy email address' });
  await copy.click();
  await page.getByText('Copied!', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.copiedAddress), email);
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Denied'); }; });
  await copy.click();
  await page.getByText('Select the address to copy it').waitFor();
  assert.ok(await page.getByText(email, { exact: true }).isVisible());
  await page.evaluate(() => { delete navigator.clipboard; });
  await hello.click();
  assert.ok(await socials.evaluateAll(links => links.every(a => a.querySelector('svg') && a.ariaLabel && !a.innerText.trim())));
  assert.equal(await page.locator('a.tour-next').getAttribute('href'), '/');

  // Visit optional content separately from the three-click route through the terminal.
  await stops.filter({ hasText: 'Work' }).click();
  await waitForRoom(page, rooms[0]);
  await page.getByRole('button', { name: 'Sagard', exact: true }).click();
  await page.locator('[data-experience-detail="sagard"]').waitFor();
  assert.equal(await page.locator('.mf-role').innerText(), 'AI Engineer · Toronto');
  assert.match(await page.locator('.mf-result').innerText(), /Legal AI Hub/);
  assert.equal(await page.getByRole('link', { name: /Company website/ }).count(), 0);
  await checkGesture(page, mobile);
  const details = page.locator('[data-project-detail="backseat"] .mf-caption');
  await details.waitFor();
  assert.equal(await page.locator('dialog[open]').count(), 0);
  assert.match(await details.innerText(), /Waze/);
  if (!mobile) await screenshot(page, 'backseat-details.webp');
  assert.equal(await details.getByRole('link', { name: /Try Backseat/ }).getAttribute('href'), 'https://backseatnav.com/');
  await page.getByRole('button', { name: 'RocketShip', exact: true }).click();
  await page.locator('[data-project-detail="rocketship"]').waitFor();
  await stops.filter({ hasText: 'About me' }).click();
  await waitForRoom(page, rooms[2]);
  if (await page.locator('.terminal-world[data-fallback="0"]').count()) {
    await page.getByRole('button', { name: 'Sports wall' }).click();
    await page.getByRole('button', { name: 'Back to café' }).waitFor();
    await page.waitForTimeout(1000);
    await screenshot(page, `${label}/sports-wall.webp`);
    await page.getByRole('button', { name: 'Back to café' }).click();
  }
  await page.getByText(/since I was 12/).waitFor();
  await page.locator('.cj-postcard a[href*="beliapp.com"]').waitFor();
  await page.locator('.cj-postcard a[href*="liverpool"]').waitFor();
  await page.getByRole('button', { name: 'Photo album' }).click();
  const album = page.getByRole('dialog', { name: 'Photo album' });
  await album.locator('.cj-photo').evaluate(img => img.decode());
  assert.ok(await album.evaluate(el => el.scrollWidth <= el.clientWidth), 'Album overflows its dialog');
  await page.getByRole('button', { name: 'Close photo album' }).click();
  return records;
}

async function verify(browser, origin) {
  const errors = [];
  const results = { short: {}, errors };
  for (const [label, width, height, mobile] of devices) {
    fs.mkdirSync(path.join(output, label), { recursive: true });
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(`${label}: ${error.message}`));
    results[label] = await checkRooms(page, origin, label, mobile);
    await page.goto(origin);
    await page.waitForURL(url => url.pathname === '/');
    await page.evaluate(() => document.fonts.ready);
    results.short[label] = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight, viewport: innerHeight,
      rows: document.querySelectorAll('[data-short-role], [data-short-project]').length, text: document.body.innerText,
    }));
    await screenshot(page, `${label}/short.webp`, { fullPage: true });
    await context.close();
  }

  const page = await browser.newPage();
  await page.goto(origin + '/airport#top');
  const film = page.locator('.opening-film video');
  await film.evaluate(video => video.pause());
  for (const [index, time] of [0, 2, 4.4].entries()) {
    await film.evaluate((video, seconds) => { video.currentTime = seconds; video.dispatchEvent(new Event('timeupdate')); }, time);
    await screenshot(page, `intro-${index + 1}.webp`);
  }
  await film.evaluate(video => video.play());
  await page.waitForURL(url => url.hash === '#experience');
  await waitForRoom(page, rooms[0]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(origin + '/airport#top');
  await page.waitForURL(url => url.hash === '#experience');
  await waitForRoom(page, rooms[0]);
  const copy = { exports: {}, process };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/data/copy.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, copy);
  fs.writeFileSync(path.join(output, 'copy.json'), JSON.stringify(copy.exports, null, 2));
  fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(results, null, 2));
  assert.deepEqual(errors, []);
}

module.exports = { rooms, devices, output, runBrowserCheck, waitForRoom, screenshot };
if (require.main === module) runBrowserCheck(3103, verify).catch(error => { console.error(error); process.exitCode = 1; });
