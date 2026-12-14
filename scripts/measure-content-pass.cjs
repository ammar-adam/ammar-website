const fs = require('node:fs');
const path = require('node:path');
const { rooms, devices, output, runBrowserCheck, waitForRoom, screenshot } = require('./verify-content-pass.cjs');

async function measure(browser, origin) {
  const results = {};
  for (const [label, width, height, mobile] of devices) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
    const page = await context.newPage();
    await page.goto(origin + '/airport');
    fs.mkdirSync(path.join(output, label), { recursive: true });
    results[label] = [];
    for (const room of rooms) {
      if (room.chapter > 1) await page.locator('.tour-stop').filter({ hasText: room.label }).click();
      await waitForRoom(page, room);
      const sample = await page.locator('.terminal-world').evaluate(async world => {
        const start = performance.now();
        const firstFrame = Number(world.dataset.frames);
        await new Promise(resolve => setTimeout(resolve, 3500));
        const gl = world.querySelector('canvas').getContext('webgl2');
        const info = gl?.getExtension('WEBGL_debug_renderer_info');
        return {
          stage: world.dataset.stage,
          fps: (Number(world.dataset.frames) - firstFrame) / ((performance.now() - start) / 1000),
          drawCalls: Number(world.dataset.drawCalls),
          renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unavailable',
        };
      });
      results[label].push({ name: room.label, ...sample });
      console.log(label, room.label, sample);
      await screenshot(page, `${label}/room-${room.hash}.webp`);
    }
    await context.close();
  }
  fs.writeFileSync(path.join(output, 'performance.json'), JSON.stringify(results, null, 2));
}

runBrowserCheck(3106, measure).catch(error => { console.error(error); process.exitCode = 1; });
