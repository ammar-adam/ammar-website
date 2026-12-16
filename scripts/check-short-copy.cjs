const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { devices, output, runBrowserCheck, screenshot } = require('./verify-content-pass.cjs');

async function swipe(page, x, y, dx, dy) {
  const client = await page.context().newCDPSession(page);
  try {
    for (let i = 0; i <= 5; i++) {
      await client.send('Input.dispatchTouchEvent', {
        type: i === 0 ? 'touchStart' : i === 5 ? 'touchEnd' : 'touchMove',
        touchPoints: i === 5 ? [] : [{ x: x + dx * i / 4, y: y + dy * i / 4 }],
      });
    }
  } finally {
    await client.detach();
  }
}

async function checkPhoneSections(page) {
  const tabs = page.getByRole('tab');
  const widths = await tabs.evaluateAll(nodes => nodes.map(node => node.clientWidth));
  assert.ok(Math.min(...widths) >= 100, 'Every tab should have a full touch target');
  const portraits = page.locator('.job-reveal .experience-photo img');
  assert.equal(await portraits.count(), 0, 'Collapsed phone roles must not mount six portraits');
  assert.equal(await page.locator('.portfolio-photo img').count(), 0, 'Unvisited project covers should stay off the initial page');
  const company = page.locator('[data-short-role="openai"] button');
  await company.tap();
  await portraits.first().evaluate(img => img.decode());
  assert.equal(await portraits.count(), 1, 'Only the selected role needs a photo');
  await page.locator('[data-short-role="sagard"] button').tap();
  assert.equal(await company.getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('.profile-job[aria-expanded=true]').count(), 1);
  const nav = await page.locator('.profile-sections').boundingBox();
  assert.ok(nav.y >= 0);
  await swipe(page, 265, nav.y + 21, -140, 4);
  await page.getByRole('tab', { name: 'Projects', selected: true }).waitFor();
  await swipe(page, 82, nav.y + 21, 150, -2);
  await page.getByRole('tab', { name: 'Experience', selected: true }).waitFor();
  assert.equal(await page.locator('.profile-job[aria-expanded=true]').count(), 0);

  // Swiping from the plane during its invitation should switch tabs, not open the airport.
  const { x, y } = await holdPlaneForInput(page);
  await swipe(page, x, y, -Math.min(140, x - 8), 0);
  await page.locator('.toronto-flight').evaluate(scene => {
    for (const animation of scene.getAnimations({ subtree: true })) {
      if (animation.playState === 'paused') animation.play();
    }
  });
  await page.getByRole('tab', { name: 'Projects', selected: true }).waitFor();
  const social = await page.locator('.short-socials a').nth(1).boundingBox();
  await swipe(page, social.x + social.width / 2, social.y + social.height / 2, 150, 0);
  await page.getByRole('tab', { name: 'Experience', selected: true }).waitFor();
  assert.equal(page.context().pages().length, 1, 'A swipe should not follow a link');
}

async function checkExperiences(page, mobile) {
  const rows = page.locator('li[data-short-role]');
  const marks = rows.locator('button.profile-job img.job-icon');
  assert.equal(await marks.count(), 6);
  await marks.evaluateAll(images => Promise.all(images.map(img => img.decode())));
  assert.ok(await marks.evaluateAll(images => images.every(img => img.src.endsWith('.png') && img.naturalWidth > 0)));
  assert.equal(await page.locator('[data-short-role] > a[href]').count(), 0);
  const brokerplus = page.locator('[data-short-role="brokerplus"] button.profile-job');
  assert.match(await brokerplus.innerText(), /Engineering Intern/);

  const sagard = page.locator('[data-short-role="sagard"]');
  const trigger = sagard.getByRole('button', { name: /Sagard/ });
  const following = page.locator('[data-short-role="datastealth"]');
  const story = mobile ? sagard.locator('.job-reveal') : page.locator('.story-page[aria-hidden=false]');
  const originalTop = await following.evaluate(row => row.getBoundingClientRect().top + scrollY);
  if (mobile) {
    await trigger.tap();
    await page.waitForFunction(top => document.querySelector('[data-short-role="datastealth"]').getBoundingClientRect().top + scrollY > top + 100, originalTop);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  } else {
    await trigger.hover();
    await page.locator('[data-story="sagard"]').waitFor();
    assert.equal(await following.evaluate(row => row.getBoundingClientRect().top + scrollY), originalTop, 'Hover must not move the index');
    await trigger.click();
    assert.equal(await trigger.getAttribute('aria-pressed'), 'true');
    await following.locator('.profile-job').hover();
    await page.locator('[data-story="datastealth"]').waitFor();
    await page.mouse.move(1, 1);
    await page.locator('[data-story="sagard"]').waitFor();
    await trigger.press('Tab');
    await page.locator('[data-story="datastealth"]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('[data-story="sagard"]').waitFor();
  }
  assert.match(await story.locator('.experience-copy').innerText(), /Legal AI Hub/);
  assert.equal(await sagard.locator('.job-role').innerText(), 'AI Engineer');
  assert.equal(await page.locator('dialog[open]').count(), 0);
  const portrait = story.locator('.experience-photo img');
  await portrait.evaluate(image => image.decode());
  assert.match(await portrait.evaluate(img => getComputedStyle(img.parentElement, '::after').backgroundImage), /paper-edge\.svg/);
  assert.ok(await portrait.evaluate(image =>
    Math.abs(image.clientWidth / image.clientHeight - image.naturalWidth / image.naturalHeight) < .01));
  assert.equal(page.context().pages().length, 1, 'Opening an experience should stay in the same tab');
  if (mobile) {
    await trigger.tap();
    await sagard.locator('.job-reveal[aria-hidden="true"]').waitFor({ state: 'attached' });
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  }
}

// Playwright's visibility check alone also matches fully transparent text.
function invitationVisible() {
  const hint = document.querySelector('.toronto-flight .airport-invite');
  return hint.innerText.trim().length > 0 && hint.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    && Number(getComputedStyle(hint).opacity) > .9;
}

async function seekFlight(page, fraction, pause = false) {
  await page.locator('.toronto-flight').evaluate((scene, { fraction, pause }) => {
    // Sample the second lap so a negative delay never seeks before time zero.
    const animations = scene.getAnimations({ subtree: true });
    const route = animations.find(animation => animation.animationName === 'plane-route');
    const { delay, duration } = route.effect.getTiming();
    for (const animation of animations) {
      if (animation.effect.getTiming().iterations !== Infinity) continue;
      if (pause) animation.pause();
      animation.currentTime = delay + duration * (1 + fraction);
    }
  }, { fraction, pause });
}

async function holdPlaneForInput(page) {
  await seekFlight(page, .85, true);
  assert.ok(await page.evaluate(invitationVisible), 'The invitation should appear during the slow flyby');
  const plane = await page.locator('a.short-airport svg.paper-plane').boundingBox();
  assert.ok(plane && plane.width > 0 && plane.height > 0, 'The paper plane should be visible');
  return { x: plane.x + plane.width / 2, y: plane.y + plane.height / 2 };
}

async function checkFlight(page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const scene = page.locator('.toronto-flight');
  const airport = scene.locator('a.short-airport');
  assert.equal(await page.locator('a.short-airport').count(), 1);
  assert.equal(await scene.locator('img, .flight-jet, .flight-city').count(), 0);
  assert.equal(await airport.locator('.paper-flight svg.paper-plane').count(), 1);
  assert.equal(await page.locator('.paper-plane').count(), 1);
  assert.equal(await scene.locator('.airport-invite').count(), 1);

  const travel = await airport.evaluate(link => {
    const route = link.getAnimations().find(animation => animation.animationName === 'plane-route');
    if (route?.playState !== 'running' || route.effect.getTiming().iterations !== Infinity) {
      throw Error('The airport link should follow a continuous flight path');
    }
    const { delay, duration } = route.effect.getTiming();
    const positions = Array.from({ length: 24 }, (_, index) => {
      route.currentTime = delay + duration * (1 + index / 24);
      const { x, width } = link.getBoundingClientRect();
      return x + width / 2;
    });
    return Math.max(...positions) - Math.min(...positions);
  });
  assert.ok(travel >= Math.min(240, page.viewportSize().width * .35), 'The plane should travel across the page');

  await seekFlight(page, .25);
  assert.equal(await page.evaluate(invitationVisible), false, 'The prompt should disappear between flybys');
  await page.locator('.short-socials a').last().press('Tab');
  assert.ok(await airport.evaluate(link => link.matches(':focus-visible')));
  await page.waitForFunction(invitationVisible, undefined, { timeout: 3000 });
  const pausedAt = await airport.evaluate(link => {
    const route = link.getAnimations().find(animation => animation.animationName === 'plane-route');
    if (route.playState !== 'paused') throw Error('Keyboard focus should pause the flight');
    return getComputedStyle(link).offsetDistance;
  });
  await page.keyboard.press('Tab');
  await page.waitForFunction(distance =>
    getComputedStyle(document.querySelector('a.short-airport')).offsetDistance !== distance, pausedAt, { timeout: 3000 });
  await page.evaluate(() => document.activeElement.blur());

  // Finish the focus scale transition before changing the OS preference.
  await airport.evaluate(link => Promise.all(link.getAnimations({ subtree: true })
    .filter(animation => animation instanceof CSSTransition)
    .map(animation => animation.finished)));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await airport.evaluate(el => el.getAnimations({ subtree: true }).length), 0,
    'Reduced motion should keep the paper plane still');
  assert.ok(await page.evaluate(invitationVisible), 'Reduced motion should keep the invitation visible');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
}

async function checkProfile(page, mobile) {
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  assert.match(description, /\S+\s+\S+/, 'Homepage description should be a readable phrase');
  assert.doesNotMatch(description, /\bTODO\b/i);
  assert.equal(await page.locator('meta[property="og:description"]').getAttribute('content'), description);
  assert.equal(await page.locator('meta[name="twitter:description"]').getAttribute('content'), description);
  assert.match(await page.locator('.short-introduction').textContent(), /CS and Finance student at the University of Waterloo/);
  const airport = page.getByRole('link', { name: /airport/i });
  assert.equal(await airport.getAttribute('href'), '/airport?from=short#top');
  const writing = page.getByRole('tab', { name: 'Writing' });
  if (mobile) await checkPhoneSections(page);
  assert.ok(await page.locator('footer .city-clocks').evaluate(el => el.getBoundingClientRect().top > document.querySelector('.short-portfolio').getBoundingClientRect().bottom));

  await page.getByRole('tab', {name: 'Experience'}).press('ArrowRight');
  await page.getByRole('tab', {name: 'Projects', selected: true}).waitFor();
  const images = page.locator('[data-short-project] .portfolio-photo img');
  await images.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())));
  const covers = await images.evaluateAll(nodes => nodes.map(img => {
    const { top, bottom, width, height } = img.parentElement.getBoundingClientRect();
    return { top, bottom, width, height, fit: getComputedStyle(img).objectFit };
  }));
  assert.equal(covers.length, 4);
  for (const cover of covers) {
    assert.ok(Math.abs(cover.height - covers[0].height) < 1 && Math.abs(cover.width - covers[0].width) < 1,
      'All four covers should be the same size');
    assert.ok(Math.abs(cover.width / cover.height - 4 / 3) < .01);
    assert.ok(['contain', 'cover'].includes(cover.fit), 'No image stretching');
  }
  for (const i of [0, 2]) {
    assert.equal(covers[i].top, covers[i + 1].top);
    assert.ok(Math.abs(covers[i].bottom - covers[i + 1].bottom) < 1);
  }
  assert.ok(covers[2].top > covers[0].bottom);
  assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'Projects should fit the viewport');
  assert.match(await page.locator('#project-more-waterloo-venture h2').textContent(), /^Founders we[’']ve worked with raised \$13\.9M\.?$/i);
  const project = page.locator('[data-short-project="backseat"]');
  const projectButton = project.getByRole('button', { name: /Backseat/ });
  const rocket = page.locator('[data-short-project="rocketship"] button');
  if (mobile) {
    await rocket.tap();
    const detail = page.locator('#project-more-rocketship');
    await detail.waitFor();
    await page.waitForFunction(() => document.querySelector('#project-more-rocketship').getBoundingClientRect().bottom <= innerHeight + 1);
    await rocket.tap();
    await detail.waitFor({ state: 'hidden' });
    await projectButton.tap();
  } else {
    const link = project.getByRole('link', { name: /Try Backseat/ });
    await rocket.hover();
    await page.locator('#project-more-rocketship').waitFor();
    await page.mouse.move(1, 1);
    await link.waitFor();
    await rocket.click();
    await page.mouse.move(1, 1);
    await page.locator('#project-more-rocketship').waitFor();
    await projectButton.hover();
    await link.hover();
    assert.equal(await projectButton.getAttribute('data-pinned'), 'false');
    assert.match(await project.locator('.project-more p').innerText(), /Waze/);
    await page.mouse.move(1, 1);
    await project.locator('button[aria-expanded=false]').waitFor();
    await page.getByRole('tab', { name: 'Projects' }).press('Tab');
    await projectButton.press('Tab');
    assert.equal(await link.evaluate(el => document.activeElement === el), true);
    await link.press('Escape');
    assert.equal(await projectButton.getAttribute('aria-expanded'), 'false');
    await projectButton.click();
    await page.mouse.move(1, 1);
  }
  assert.equal(await projectButton.getAttribute('data-pinned'), 'true');
  assert.equal(await projectButton.getAttribute('aria-expanded'), 'true');
  assert.match(await project.locator('.project-more p').innerText(), /reverse[- ]engineered/i);
  assert.equal(await project.getByRole('link', { name: /Try Backseat/ }).getAttribute('href'), 'https://backseatnav.com/');
  await project.getByRole('link', { name: /GitHub/ }).waitFor();
  await page.getByRole('tab', {name: 'Projects'}).press('ArrowUp');
  await page.getByRole('tab', {name: 'Experience', selected: true}).waitFor();
  await checkExperiences(page, mobile);
  assert.equal(await page.locator('.short-portfolio summary').count(), 0);
  await page.locator('.bio-brokerplus img').evaluate(image => image.decode());
  await writing.waitFor();
  await writing.click();
  await page.waitForURL('**/writing');
  await page.getByRole('tab', { name: 'Writing', selected: true }).waitFor();
  await page.getByRole('heading', { name: 'Ammar Adam', exact: true }).waitFor();
  await page.getByText('Coming soon', { exact: true }).waitFor();
  await writing.press('Home');
  await page.waitForURL(url => url.pathname === '/');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const atCheckIn = url => url.pathname === '/airport' && url.hash === '#experience';
  const firstRoom = page.locator('[data-airport-view="room"][data-chapter="1"]');
  const { x, y } = await holdPlaneForInput(page);
  if (mobile) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await page.locator('.opening-film').waitFor();
  assert.equal(new URL(page.url()).hash, '#top');
  await page.locator('.of-skip').click();
  await page.waitForURL(atCheckIn);
  await firstRoom.waitFor();
  await page.locator('.opening-film').waitFor({ state: 'detached' });
  if (mobile) {
    const cells = page.locator('.airport-item-picker button');
    await cells.first().waitFor();
    assert.ok(await cells.evaluateAll(buttons => buttons.length === 6 &&
      buttons.every(button => button.clientHeight >= 44 && button.clientWidth >= 100)));
    const cell = await cells.first().boundingBox();
    await swipe(page, cell.x + 12, cell.y + 22, 0, -97);
    assert.equal(new URL(page.url()).hash, '#experience', 'Swiping on a control must not change rooms');
    const next = await page.locator('.tour-next').boundingBox();
    // Two independent round trips can take seconds during GPU setup.
    // Supply the intended touch times to Chrome in a single sequence.
    const client = await page.context().newCDPSession(page);
    const base = Date.now() / 1000 - .25;
    try {
      await Promise.all([0, .045, .15, .195].map((dt, index) =>
        client.send('Input.dispatchTouchEvent', {
          type: index % 2 ? 'touchEnd' : 'touchStart',
          timestamp: base + dt,
          touchPoints: index % 2 ? [] : [{ x: next.x + 15, y: next.y + 22 }],
        })));
    } finally {
      await client.detach();
    }
    await page.locator('[data-chapter="2"][data-travelling="false"]').waitFor();
    assert.equal(new URL(page.url()).hash, '#projects', 'A double tap must advance one room');
    await page.getByRole('button', { name: 'Work', exact: true }).tap();
    await page.waitForURL(atCheckIn);
  }
  await page.getByRole('link', { name: /Back to Ammar’s profile/ }).click();
  await page.waitForURL(url => url.pathname === '/');

  await airport.press('Enter');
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
    const oldArtwork = [];
    function trackArtwork(request) {
      if (/aircraft-departure|terminal-city/.test(request.url())) oldArtwork.push(request.url());
    }
    page.on('request', trackArtwork);
    const home = await page.goto(origin + '/');
    assert.equal(home.status(), 200);
    assert.equal(home.request().redirectedFrom(), null, 'The profile must render directly at the root');
    assert.equal(new URL(page.url()).pathname, '/');
    const legacy = await context.request.get(origin + '/short?ref=bookmark', { maxRedirects: 0 });
    assert.equal(legacy.status(), 308);
    assert.equal(new URL(legacy.headers().location, origin).href, origin + '/?ref=bookmark');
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
    const expectedLinks = [
      [/University of Waterloo/, 'https://uwaterloo.ca/computing-financial-management/', 'Waterloo logo'],
      [/BrokerPlus/, 'https://brokerplus.ca/', 'BrokerPlus logo'],
      [/Waterloo Tech Week/, 'https://waterlootechweek.ca/', 'Waterloo Tech Week logo'],
      [/soccer/i, 'https://www.fotmob.com/teams/8650/overview/liverpool', 'Liverpool logo'],
      [/new food/i, 'https://beliapp.com/app/ammaradam', 'Beli logo'],
    ];
    assert.equal(result.bioLinks, expectedLinks.length);
    for (const [name, href, alt] of expectedLinks) {
      const link = page.locator('.short-introduction').getByRole('link', { name });
      assert.equal(await link.getAttribute('href'), href);
      await link.getByAltText(alt, { exact: true }).evaluate(img => img.decode());
    }
    assert.equal(await page.locator('[data-short-role]').count(), 6);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Unexpected horizontal overflow');
    assert.ok(result.scrollHeight <= result.viewport, 'Experience should fit the viewport');
    await checkFlight(page);
    await screenshot(page, label + '/short.webp', { fullPage: true });
    page.off('request', trackArtwork);
    assert.deepEqual(oldArtwork, [], 'The profile should not download airport photos');
    await checkProfile(page, mobile);
    results.short[label] = result;
    console.log(label, result.scrollHeight, result.bioLinks);
    await context.close();
  }
  fs.writeFileSync(reportFile, JSON.stringify(results, null, 2));
}

runBrowserCheck(3108, checkShortPage).catch(error => { console.error(error); process.exitCode = 1; });
