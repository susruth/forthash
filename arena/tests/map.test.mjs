import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  async function inspect(name) {
    await page.evaluate(() => document.fonts.ready);
    if (process.env.CAPTURE)
      await page.screenshot({
        path: "node_modules/" + name + ".jpg",
        quality: 88,
      });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      page.viewportSize().width,
      name,
    );
  }
  await page.goto("http://localhost:5173");
  await button("Create identity").waitFor();
  await inspect("identity");
  await page.getByLabel("Username").fill("Ari");
  await button("Create identity").click();
  await button("Begin assignment").waitFor();
  await inspect("map");
  await button("Zoom in").click();
  assert.ok(
    await page
      .locator(".veil-viewport")
      .evaluate((el) => el.scrollWidth > el.clientWidth),
  );
  await button("Reset map").click();
  await button("A Repeating Secret").click();
  await page.getByText(/Complete The Emperor/).waitFor();
  await button("The Emperor’s Message").click();
  await button("Begin assignment").click();
  await page.locator(".brief-goals").first().waitFor();
  await inspect("lesson");
  await button("Research atlas").click();
  await button("Resume assignment").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await inspect("atlas-mobile");
  await button("Quantum threats").click();
  await page
    .getByRole("heading", { name: "Harvest Now, Decrypt Later" })
    .waitFor();
  await button("Profile").click();
  await page.locator(".veil-record").waitFor();
  await inspect("profile-mobile");
  // Seed a second local fixture solely to test switching and showcasing relics.
  await page.evaluate(() => {
    const people = JSON.parse(localStorage.getItem("veil:accounts"));
    people.push({
      name: "Ada",
      id: "two",
      avatar: 3,
      started: ["caesar", "vigenere"],
      claims: { caesar: { mastered: true }, vigenere: { mastered: false } },
    });
    localStorage.setItem("veil:accounts", JSON.stringify(people));
  });
  await button("Switch identity").click();
  await button("Ada").click();
  await button("Profile").click();
  await button("Showcase").click();
  await page.reload();
  await page
    .locator(".veil-featured")
    .getByText("Polyalphabetic slide rule")
    .waitFor();
  await page.setViewportSize({ width: 1300, height: 870 });
  await inspect("profile");
  await button("Switch identity").click();
  await button("Ari").click();
  await button("Resume assignment").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Map, responsive layouts, account switching and relic showcase passed",
  );
} finally {
  await browser.close();
}
