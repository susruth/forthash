import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch();
try {
  await mkdir("docs/screenshots", { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const root = "http://localhost:5173/";
  const shot = async (name, selector) => {
    await page.locator(selector).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
    await page.screenshot({
      path: "docs/screenshots/" + name + ".jpg",
      quality: 90,
    });
  };
  await page.goto(root);
  await shot("registration", "#veil-name");
  await page.getByLabel("Username").fill("Morgan");
  await button("Create identity");
  await shot("atlas", ".atlas-point");
  await button("Begin assignment");
  await shot("briefing", ".brief-title");
  await page.locator("#brief-4").evaluate((el) => el.scrollIntoView());
  await shot("wheel", ".wheel-layout");
  await button("Open laboratory");
  await page.locator("[data-id=operator] header").click();
  await shot("laboratory", ".details");
  for (const [a, b, c] of [
    ["key", "operator", "offset"],
    ["operator", "answer", "code"],
  ]) {
    const start = await page
      .locator('[data-id="' + a + '"] .source')
      .boundingBox();
    const end = await page
      .locator('[data-id="' + b + '"] [data-handleid="' + c + '"]')
      .boundingBox();
    await page.mouse.move(
      start.x + start.width / 2,
      start.y + start.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, {
      steps: 22,
    });
    await page.mouse.up();
  }
  await button("Submit Solution");
  await button("Verify circuit");
  await shot("completion", ".veil-relic");
  await button("Profile");
  await shot("profile", ".veil-profile");
  await page.setViewportSize({ width: 390, height: 844 });
  await button("Research atlas");
  await shot("atlas-mobile", ".atlas-panel");
} finally {
  await browser.close();
}
