import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 850 } });
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const root = "http://localhost:5173/";
  const button = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = (name) => button(name).click();
  const loc = (selector) => p.locator(selector);
  async function capture(name) {
    await p.evaluate(() => document.fonts.ready);
    if (process.env.CAPTURE)
      await p.screenshot({
        path: "node_modules/" + name + ".jpg",
        quality: 85,
      });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      p.viewportSize().width,
    );
  }
  await p.goto(root);
  await p.getByLabel("Username").fill("Ada");
  await click("Create identity");
  await click("Begin assignment");
  await loc(".brief-goals").first().waitFor();
  await capture("briefing");
  await loc("details summary").first().click();
  await click("Next step");
  await p.getByText("Read the middle", { exact: true }).waitFor();
  await click("Step 4");
  await p.getByText("Check a boundary", { exact: true }).waitFor();
  assert.equal(await loc(".katex-error").count(), 0);
  await loc("#brief-4").evaluate((el) => el.scrollIntoView());
  await p.getByLabel("Shift", { exact: true }).press("ArrowRight");
  assert.equal(await loc(".instrument-reading output").innerText(), "ABCD");
  const currentSection = loc('.brief-rail [aria-current="location"]');
  await currentSection.filter({ hasText: "Interactive experiment" }).waitFor();
  assert.equal(await currentSection.count(), 1);
  await capture("wheel");
  await p.getByLabel("Circuit input").press("ArrowRight");
  await p.getByLabel("Circuit input").press("ArrowRight");
  assert.equal(await loc(".brief-flow output").last().innerText(), "0");
  await click("Restart");
  await click("Step");
  assert.equal(await loc(".brief-flow .flow-on").count(), 1);
  await click("Step");
  await click("Step");
  assert.equal(await loc(".brief-flow .flow-on").count(), 3);
  await click("Y");
  await p.getByText("Try again.", { exact: false }).waitFor();
  await click("C");
  await p.getByText("Correct.", { exact: false }).waitFor();
  await loc("#brief-4").evaluate((el) => el.scrollIntoView());
  await p.waitForTimeout(150);
  const y = await p.evaluate(() => scrollY);
  await click("Open laboratory");
  await loc(".react-flow").waitFor();
  await loc('[title="Revisit lesson"]').click();
  await loc(".brief").waitFor();
  await p.waitForTimeout(300);
  assert.equal(await loc(".instrument-reading output").innerText(), "ABCD");
  assert.equal(await loc("details[open]").count(), 1);
  assert.equal(await loc(".brief-flow output").last().innerText(), "0");
  await p.getByText("Check a boundary", { exact: true }).waitFor();
  const after = await p.evaluate(() => scrollY);
  assert.ok(Math.abs(y - after) < 80, `Scroll restoration ${y} → ${after}`);
  await p.evaluate(() => {
    const profiles = JSON.parse(localStorage.getItem("veil:accounts"));
    profiles[0].claims = {
      caesar: { mastered: true },
      vigenere: { mastered: false },
    };
    localStorage.setItem("veil:accounts", JSON.stringify(profiles));
  });
  await p.reload();
  await p.goto(root + "#learn/vigenere");
  await p.getByLabel("Keyword").fill("B");
  await p.getByLabel("Plaintext").fill("ADZ");
  await click("Inspect position 3");
  assert.equal(await loc(".tableau-layout .hit").textContent(), "A");
  await loc(".tableau-layout").evaluate((el) =>
    el.scrollIntoView({ block: "center" }),
  );
  await currentSection.filter({ hasText: "Interactive experiment" }).waitFor();
  assert.equal(await currentSection.count(), 1);
  await capture("tableau");
  await p.goto(root + "#learn/xor");
  await click("Toggle input bit 1");
  await click("Toggle mask bit 1");
  assert.equal(
    (await loc(".switch-row output").allTextContents()).join(""),
    "1001",
  );
  await p.goto(root + "#learn/rsa");
  await click("Apply H");
  await click("Apply Z");
  await click("Apply H");
  assert.ok((await loc(".qubit-row").last().innerText()).includes("100%"));
  await p.setViewportSize({ width: 390, height: 820 });
  for (const id of ["caesar", "vigenere", "xor", "rsa"]) {
    await p.goto(root + "#learn/" + id);
    await loc("#brief-4").evaluate((el) => el.scrollIntoView());
    await p.waitForTimeout(150);
    await capture("mobile-" + id);
    assert.equal(await loc(".katex-error").count(), 0);
    assert.equal(await loc(".brief-chapter").count(), 7);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Briefing diagrams, editable instruments, step-through execution, checks, progress and mobile layout passed",
  );
} finally {
  await browser.close();
}
