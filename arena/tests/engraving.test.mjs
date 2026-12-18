import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
  });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto("http://localhost:5173/");
  const lab = page.locator(".signal-lab canvas");
  await page.waitForFunction(
    () => document.querySelector(".signal-lab canvas")?.width === 960,
  );
  await page.waitForTimeout(1200);
  const snapshot = async (canvas) =>
    canvas.evaluate((e) => e.toDataURL("image/jpeg", 0.5));
  const initial = await snapshot(lab);
  assert.ok(initial.length > 10000);
  await lab.hover();
  await page.waitForTimeout(80);
  assert.notEqual(await snapshot(lab), initial);
  await page.waitForTimeout(700);
  assert.equal(await snapshot(lab), initial);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(10, 10);
  await lab.hover();
  await page.waitForTimeout(80);
  assert.equal(await snapshot(lab), initial);
  await page.getByLabel("Username").fill("Marie");
  await page.getByRole("button", { name: "Create identity" }).click();
  const specimen = page.locator(".atlas-plate canvas");
  await page.waitForFunction(
    () => document.querySelector(".atlas-plate canvas")?.width === 480,
  );
  // A cached image can have dimensions before it has drawable pixels.
  // Check the rendered ink, since even a blank canvas has the expected size.
  const waitForInk = () =>
    page.waitForFunction(() => {
      const plates = document.querySelectorAll(
        ".station[aria-pressed=true] canvas, .atlas-plate canvas",
      );
      return (
        plates.length === 2 &&
        [...plates].every((canvas) => {
          const ctx = canvas.getContext("2d");
          const pixels = ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height,
          ).data;
          let dark = 0,
            light = 0;
          for (let i = 0; i < pixels.length; i += 64) {
            if (!pixels[i + 3]) continue;
            if (pixels[i] < 110) dark++;
            if (pixels[i] > 180) light++;
          }
          return dark > 50 && light > 50;
        })
      );
    });
  await waitForInk();
  const disc = await snapshot(specimen);
  await page.reload();
  await waitForInk();
  assert.equal(await snapshot(specimen), disc);
  await page.getByTitle("Next assignment").click();
  await page.waitForFunction(
    (disc) =>
      document
        .querySelector(".atlas-plate canvas")
        ?.toDataURL("image/jpeg", 0.5) !== disc,
    disc,
  );
  await page.getByTitle("Previous assignment").click();
  await page.getByRole("button", { name: "Begin assignment" }).click();
  await page.locator(".brief-title").waitFor();
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Plate rendering, cursor response, reduced motion and briefing widths passed",
  );
} finally {
  await browser.close();
}
