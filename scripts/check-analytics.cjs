const assert = require("node:assert/strict");
const { runBrowserCheck } = require("./verify-content-pass.cjs");

// Build with NEXT_PUBLIC_POSTHOG_KEY=phc_local_intercept_only first.
// No event requests (including keepalive sends on navigation) may reach PostHog.
async function check(browser, origin, mobile) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 375, height: 812 } : { width: 1366, height: 768 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mobile ? "reduce" : "no-preference",
  });
  const events = [];
  const errors = [];
  const records = name => events.filter(item => item.event === name);
  const stops = () => records("airport_stop_reached").map(item => item.properties.stop);
  await context.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) return route.continue();
    if (url.hostname.endsWith(".i.posthog.com") && url.pathname === "/i/v0/e/") {
      if (request.method() === "POST") events.push(request.postDataJSON());
      return route.fulfill({ status: 200, json: { status: 1 }, headers: { "Access-Control-Allow-Origin": "*" } });
    }
    return route.abort();
  });
  const page = await context.newPage();
  page.on("pageerror", e => errors.push(e.message));
  const activate = locator => mobile ? locator.tap() : locator.click();
  const goToRoom = async index => {
    await activate(page.locator(".tour-stop").nth(index - 1));
    await page.locator(`[data-chapter="${index}"][data-travelling="false"] .tj-story-layer`).waitFor();
  };
  try {
    await page.goto(origin);
    await activate(page.getByRole("tab", { name: "Projects" }));
    const card = page.locator('[data-short-project="rocketship"] button');
    if (!mobile) {
      await card.hover();
      await page.locator("#project-more-rocketship").waitFor();
      await card.focus();
    }
    assert.equal(events.length, 0, "Loading, previewing or focusing must not count as opening");
    await activate(card);
    await activate(card);
    if (mobile) await activate(card);
    await activate(page.locator("#project-more-rocketship a").first());
    await activate(page.locator('.short-socials [href$=".pdf"]'));
    const plane = page.locator(".short-airport");
    if (mobile) await plane.tap();
    else await plane.press("Enter");
    if (!mobile) await page.locator(".of-skip").click();
    await page.locator('[data-experience-detail="brokerplus"]').waitFor();
    assert.equal(records("paper_plane_clicked").length, 1);
    assert.equal(records("airport_entered")[0].properties.entry, "paper_plane");
    assert.deepEqual(records("airport_intro_finished").map(r => r.properties.outcome), mobile ? [] : ["skipped"]);
    await goToRoom(2);
    const pick = page.getByRole("button", { name: "RocketShip", exact: true });
    await activate(pick);
    await activate(pick);
    await activate(page.locator(".mf-links a").first());
    await goToRoom(3);
    await goToRoom(4);
    if (!mobile) {
      // Cancel in the same task. Playwright's actionability checks on a busy
      // WebGL frame can otherwise take longer than the two-second departure.
      await page.evaluate(() => {
        document.querySelector(".bp-scanner").click();
        document.querySelectorAll(".tour-stop")[1].click();
      });
      await page.locator('[data-chapter="2"][data-travelling="false"] .tj-story-layer').waitFor();
      await goToRoom(4);
      assert.equal(records("resume_clicked").length, 1, "Canceled scans must not count");
    }
    await activate(page.locator(".bp-scanner"));
    await page.waitForURL("**/Ammar_Adam.pdf", { waitUntil: "commit" });
    assert.deepEqual(records("resume_clicked").map(r => r.properties.surface), ["homepage", "airport"]);
    const fullTrip = ["experience", "projects", "about", "contact"];
    assert.deepEqual(stops(), mobile ? fullTrip : [...fullTrip, "projects", "contact"]);
    assert.deepEqual(records("project_opened").map(r => r.properties.surface),
      mobile ? ["homepage", "homepage", "airport"] : ["homepage", "airport"]);
    assert.deepEqual(records("project_link_clicked").map(r => r.properties.surface), ["homepage", "airport"]);
    assert.ok(records("project_opened").every(r => r.properties.project === "RocketShip"));
    assert.equal(new Set(events.map(r => r.distinct_id)).size, 1);
    const visit = records("airport_entered")[0].properties.airport_visit_id;
    assert.ok(visit && records("airport_stop_reached").every(r => r.properties.airport_visit_id === visit));
    await page.goto(origin + "/airport#contact");
    await page.locator(".bp-scanner").waitFor();
    await page.goto(origin + "/credits");
    await activate(page.locator('a[href$=".pdf"]'));
    await page.goto(origin);
    assert.equal(records("airport_entered").length, 2);
    assert.equal(records("airport_entered")[1].properties.entry, "direct");
    assert.notEqual(records("airport_entered")[1].properties.airport_visit_id, visit);
    assert.deepEqual(stops().slice(-2), ["contact", "contact"]);
    assert.equal(records("resume_clicked").at(-1).properties.surface, "credits");
    assert.ok(events.every(r => r.properties.$process_person_profile === false && r.api_key === "phc_local_intercept_only"));
    const total = events.length;
    await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
    await page.goto(origin + "/airport#projects");
    await page.locator('[data-project-detail="backseat"]').waitFor();
    await goToRoom(4);
    assert.equal(events.length, total);
    assert.deepEqual(errors, []);
    console.log(mobile ? "Mobile" : "Desktop", total, "intercepted events. All checks passed.");
  } catch (error) {
    console.error(events.map(r => [r.event, r.properties.stop ?? r.properties.surface ?? r.properties.entry]), errors);
    throw error;
  } finally {
    await context.close();
  }
}

runBrowserCheck(3218, async (browser, origin) => {
  await check(browser, origin, false);
  await check(browser, origin, true);
}).catch(error => { console.error(error); process.exitCode = 1; });
