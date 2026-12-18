import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  let p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  let errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(4500);
  await p.goto("http://localhost:5173/#legacy");
  const q = (s) => p.locator(s),
    click = (s) =>
      q('[title="' + s + '"]')
        .first()
        .click(),
    see = async (s) => {
      try {
        await p.getByText(s).first().waitFor();
      } catch (error) {
        console.error(await q(".console").innerText(), errors);
        throw error;
      }
    };
  await see("Archive preview");
  await see("Objective");
  await click("Playground help");
  await see("Right-click a block");
  await p.keyboard.press("Escape");
  await p.keyboard.press("?");
  await see("Keyboard shortcuts");
  await click("Close");
  await q('[data-id="C"] .card header').click({ button: "right" });
  assert.equal(await q(".card").count(), 3);
  assert.equal(await q(".react-flow__edge").count(), 2);
  await click("Undo");
  await q(
    '.react-flow__edge[data-id="e-preview"] .react-flow__edge-interaction',
  ).click({ button: "right" });
  assert.equal(await q(".react-flow__edge").count(), 2);
  assert.equal(await q(".card").count(), 4);
  await click("Undo");
  assert.equal(await q(".react-flow__edge").count(), 3);
  assert.equal(await q(".tabs button").first().innerText(), "Brief");
  for (const [side, delta] of [
    ["left", 80],
    ["right", -70],
  ]) {
    const panel = q("." + side + ".side"),
      divider = panel.getByRole("separator");
    const initial = (await panel.boundingBox()).width;
    const rect = await divider.boundingBox();
    await p.mouse.move(rect.x + 5, rect.y + 220);
    await p.mouse.down();
    await p.mouse.move(rect.x + 5 + delta, rect.y + 220, { steps: 8 });
    await p.mouse.up();
    const resized = initial + Math.abs(delta);
    assert.equal((await panel.boundingBox()).width, resized);
    await p.reload();
    await divider.waitFor();
    assert.equal((await panel.boundingBox()).width, resized);
    await divider.press("ArrowLeft");
    assert.equal(
      (await panel.boundingBox()).width,
      resized + (side === "left" ? -16 : 16),
    );
    await divider.dblclick();
    assert.equal((await panel.boundingBox()).width, initial);
  }
  const openBlocks = () =>
    p.getByRole("button", { name: "Blocks", exact: true }).click();
  await openBlocks();
  await click("Run Flow");
  await see("4 blocks executed");
  await p
    .getByText("Constant", { exact: true })
    .first()
    .dragTo(q("main"), { targetPosition: { x: 715, y: 125 } });
  await q(".details input").fill("(7^4 - 1) mod 15");
  await clickRun();
  async function clickRun() {
    await q(".execute").click();
    await see("1 blocks executed");
  }
  await see("Constant → 0");
  await q(".details input").fill("inverse(7, 17)");
  await clickRun();
  await see("Constant → 5");
  await click("Duplicate");
  assert.equal(await q(".card").count(), 6);
  await click("Undo");
  assert.equal(await q(".card").count(), 5);
  await click("Redo");
  await p.keyboard.press("Delete");
  assert.equal(await q(".card").count(), 5);
  await p.waitForTimeout(300);
  await p.reload();
  await openBlocks();
  await see("Constant");
  assert.equal(await q(".card").count(), 5);
  await q(".search input").fill("addition");
  await q(".item").dragTo(q("main"), { targetPosition: { x: 680, y: 550 } });
  async function wire(id, i) {
    let a = await q('[data-id="' + id + '"] .source').boundingBox(),
      b = await q(".card.selected .target").nth(i).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 15 });
    await p.mouse.up();
  }
  const aInput = q(".details [aria-label='Addition input a']");
  const bInput = q(".details [aria-label='Addition input b']");
  assert.equal(await q(".card input, .card select").count(), 0);
  await aInput.fill("2^4");
  await bInput.fill("gcd(48, 15)");
  await q(".execute").click();
  await see("Addition → 19");
  await wire("N", 0);
  await q(".execute").click();
  await see("Addition → 302180");
  await click("Undo");
  assert.equal(await aInput.inputValue(), "2^4");
  await wire("N", 0);
  await wire("e", 1);
  await q(".execute").click();
  await see("Addition → 367714");
  await click("Flow menu");
  const download = p.waitForEvent("download");
  await p.getByText("Export JSON").click();
  let f = await (await download).path();
  await click("Reset flow");
  await q(".dialog .primary").click();
  await q("input[type=file]").setInputFiles(f);
  await see("Flow imported");
  assert.equal(await q(".card").count(), 6);
  await click("Submit Solution");
  await p.getByText("Verify circuit").click();
  await see("Connect exactly one Submit answer block.");
  await p.keyboard.press("Escape");
  await q(".search input").fill("NOR");
  await q(".item").filter({ hasText: "NOR" }).first().click();
  await p.getByLabel("NOR input left").selectOption("false");
  await p.getByLabel("NOR input right").selectOption("false");
  await q(".execute").click();
  await see("NOR → true");
  await p.getByLabel("NOR input left").selectOption("true");
  await q(".execute").click();
  await see("NOR → false");
  await q(".search input").fill("Conditional");
  await q(".item").first().click();
  const condition = p.getByLabel("Conditional input condition");
  await condition.selectOption("false");
  await p.getByLabel("Conditional input true").fill("2^6");
  await p.getByLabel("Conditional input false").fill("5");
  assert.equal(await q(".card input, .card select").count(), 0);
  await q(".execute").click();
  await see("Conditional → 5");
  await condition.selectOption("true");
  await q(".execute").click();
  await see("Conditional → 64");
  await q(".search input").fill("Quantum register");
  await q(".item").first().click();
  await q(".execute").click();
  await q(".details .chart").waitFor();
  assert.equal(await q(".details .b0 i").count(), 8);
  await p.keyboard.press("Control+a");
  await p.keyboard.press("Delete");
  await q(".search input").fill("Loop");
  await q(".item").first().click();
  await p.waitForTimeout(500);
  await q(".search input").fill("Addition");
  await q(".item")
    .first()
    .dragTo(q(".frame"), { targetPosition: { x: 310, y: 160 } });
  await p.waitForTimeout(300);
  async function connect(src, tgt) {
    const a = await q(src).boundingBox(),
      b = await q(tgt).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 20 });
    await p.mouse.up();
  }
  await connect(".inner .source", ".card [data-handleid=a]");
  await connect(".inner .source", ".card [data-handleid=b]");
  await connect(".card .source", ".inner .target");
  await q(".frame header").click();
  assert.equal(await q(".details input").inputValue(), "");
  await see("Repeat × 8");
  await q(".execute").click();
  await p.waitForTimeout(1100);

  await see("Loop → 8 iterations → 0");
  await p.reload();
  await openBlocks();
  await q(".frame header").click();
  await q(".details input").fill("3");
  await q(".execute").click();
  await see("Loop → 3 iterations → 0");
  await q(".details input").fill("10000");
  await q(".execute").click();
  await click("Stop run");
  await see("Run stopped.");
  await q(".details input").fill("");
  await see("Repeat × 8");
  await q(".search input").fill("Equality");
  await q(".item")
    .first()
    .dragTo(q(".frame"), { targetPosition: { x: 315, y: 318 } });
  await connect(".inner .source", ".selected [data-handleid=a]");
  await connect(".inner .source", ".selected [data-handleid=b]");
  await connect(".selected .source", ".stop .target");
  await see("Until true");
  await q(".frame header").click();
  await q(".execute").click();
  await see("1 pass · stopped");
  const rows = await q(".card").evaluateAll((cards) =>
    cards
      .map((c) => c.getBoundingClientRect().toJSON())
      .sort((a, b) => a.y - b.y),
  );
  assert.ok(rows[0].bottom < rows[1].top);
  await q('[title="Run Flow"]').waitFor();
  await p.keyboard.press("Control+a");
  await p.keyboard.press("Delete");
  await q(".search input").fill("Loop");
  await q(".item").first().click();
  await p.waitForTimeout(450);
  await q(".details input").fill("2");
  await q(".item").first().dragTo(q(".frame"));
  await see("Inner loop");
  await p.waitForTimeout(500);
  await q(".details input").fill("3");
  await q(".search input").fill("Variable");
  await q(".item").dragTo(q(".frame").last());
  await p.getByLabel("Initial value", { exact: true }).fill("42");
  await connect(
    ".card .source",
    ".frame:has(header:text('Inner loop')) .next .target",
  );
  await connect(
    ".frame:has(header:text('Inner loop')) [data-handleid=result]",
    ".frame:not(:has(header:text('Inner loop'))) .next .target",
  );
  await q(".frame header").first().click();
  await q(".execute").click();
  await see("Loop → 2 iterations → 42");
  await p.waitForTimeout(200);
  await p.reload();
  await openBlocks();
  await see("Inner loop");
  assert.equal(await q(".react-flow__edge").count(), 2);
  await q(".frame header").first().click();
  await click("Duplicate");
  assert.equal(await q(".frame").count(), 4);
  assert.equal(await q(".card").count(), 2);
  await p.keyboard.press("Delete");
  assert.equal(await q(".frame").count(), 2);
  assert.equal(await q(".card").count(), 1);
  await click("Reset flow");
  await q(".dialog .primary").click();
  await p.waitForTimeout(400);
  await q(".search input").fill("Random integer");
  await q(".item").click();
  assert.equal(await q(".card.selected .target").count(), 2);
  await p.getByLabel("Minimum").fill("7+2");
  await p.getByLabel("Maximum").fill("10");
  await q(".execute").click();
  await see("Random integer → 9");
  await p.waitForTimeout(350);
  await wire("e", 1);
  assert.equal(await p.getByLabel("Maximum").inputValue(), "From wire");
  assert.equal(await p.getByLabel("Minimum").inputValue(), "7+2");
  await click("Undo");
  assert.equal(await p.getByLabel("Maximum").inputValue(), "10");
  await p.waitForTimeout(250);
  await p.reload();
  await q(".card").filter({ hasText: "Random integer" }).click();
  assert.equal(await p.getByLabel("Minimum").inputValue(), "7+2");
  await p.getByLabel("Maximum").fill("9");
  await q(".execute").click();
  await see("Maximum must be greater than minimum.");
  await openBlocks();
  await q(".search input").fill("Variable");
  await q(".item").dragTo(q("main"), { targetPosition: { x: 680, y: 520 } });
  assert.equal(await q(".card.selected .target").count(), 2);
  await p.getByLabel("Name", { exact: true }).fill("testVar");
  await p.getByLabel("Initial value", { exact: true }).fill("3^4");
  await q(".execute").click();
  await see("Variable · testVar → 81");
  await wire("N", 0);
  assert.equal(
    await p.getByLabel("Initial value", { exact: true }).inputValue(),
    "From wire",
  );
  await q(".execute").click();
  await see("Variable · testVar → 302177");
  await click("Undo");
  assert.equal(
    await p.getByLabel("Initial value", { exact: true }).inputValue(),
    "3^4",
  );
  await p.waitForTimeout(200);
  await p.reload();
  await q(".card").filter({ hasText: "testVar" }).click();
  assert.equal(
    await p.getByLabel("Initial value", { exact: true }).inputValue(),
    "3^4",
  );
  const branchGraph = {
    nodes: [
      {
        id: "loop",
        data: { kind: "Loop", p: "3" },
        width: 840,
        height: 500,
        position: { x: 0, y: 0 },
      },
      {
        id: "branch",
        parentId: "loop",
        data: { kind: "If / Else", p: "", operands: { condition: "false" } },
        position: { x: 130, y: 150 },
      },
      {
        id: "exit",
        parentId: "loop",
        data: { kind: "Break", p: "", operands: { carry: "7" } },
        position: { x: 475, y: 300 },
      },
      {
        id: "retry",
        parentId: "loop",
        data: { kind: "Continue", p: "", operands: { carry: "8" } },
        position: { x: 475, y: 110 },
      },
    ],
    edges: [],
  };
  await q("input[type=file]").setInputFiles({
    name: "branches.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(branchGraph)),
  });
  await see("If / Else");
  await p.waitForTimeout(450);
  await connect(
    "[data-handleid=onTrue]",
    "[data-id=retry] [data-handleid=exec]",
  );
  await connect(
    "[data-handleid=onFalse]",
    "[data-id=exit] [data-handleid=exec]",
  );
  assert.equal(await q(".react-flow__edge").count(), 2);
  await click("Run Flow");
  await see("Loop → 1 iteration → 7");
  await q("[data-id=branch] header").click();
  await p.getByLabel("If / Else input condition").selectOption("true");
  await click("Run Flow");
  await see("Loop → 3 iterations → 8");
  await q("[data-id=exit] .skipped").waitFor();
  const pairGraph = {
    nodes: [
      { id: "frame", data: { kind: "Loop", p: "2" }, position: { x: 0, y: 0 } },
      ...[0, 1].flatMap((i) => [
        {
          id: "src" + i,
          data: { kind: "Constant", p: String(12 + i) },
          parentId: "frame",
          position: { x: 180, y: 145 + i * 160 },
        },
        {
          id: "var" + i,
          data: { kind: "Variable", p: "item" + i },
          position: { x: 800, y: 115 + i * 180 },
        },
      ]),
    ],
    edges: [],
  };
  await q("input[type=file]").setInputFiles({
    name: "pair.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(pairGraph)),
  });
  await p.waitForTimeout(500);
  for (const i of [0, 1]) {
    await connect("[data-id=src" + i + "] .source", ".next .target");
  }
  assert.equal(await q(".named-output").count(), 1);
  await click("Undo");
  await click("Undo");
  for (const i of [0, 1]) {
    await connect("[data-id=src" + i + "] .source", ".add-result .target");
    await q(".named-output").nth(i).waitFor();
    await connect(
      ":nth-match(.named-output, " + (i + 1) + ") .source",
      "[data-id=var" + i + "] [data-handleid=a]",
    );
  }
  assert.equal(await q(".named-output").count(), 2);
  await q(".frame header").click();
  await p.getByLabel("Output name 1").fill("first");
  await click("Run Flow");
  await see("Variable · item0 → 12");
  await see("Variable · item1 → 13");
  await p.reload();
  await q(".frame header").click();
  assert.equal(await p.getByLabel("Output name 1").inputValue(), "first");
  assert.equal(await q(".react-flow__edge").count(), 4);
  await p.getByText("Add output", { exact: true }).click();
  assert.equal(await q(".named-output").count(), 3);
  await click("Undo");
  assert.equal(await q(".named-output").count(), 2);
  await q(".named-output").first().hover();
  await q(".named-output .remove-output").first().click();
  assert.equal(await q(".named-output").count(), 1);
  assert.equal(await q(".react-flow__edge").count(), 2);
  await click("Undo");
  await q(".react-flow__edge").nth(3).waitFor({ state: "attached" });
  assert.equal(await q(".react-flow__edge").count(), 4);
  await q("input[type=file]").setInputFiles({
    name: "counter.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        nodes: [
          {
            id: "counterLoop",
            data: { kind: "Loop", p: "3" },
            position: { x: 360, y: 0 },
          },
          {
            id: "count",
            data: { kind: "Variable", p: "count", value: "4" },
            position: { x: 0, y: 100 },
          },
          {
            id: "plus",
            parentId: "counterLoop",
            data: { kind: "Addition", p: "", operands: { b: "1" } },
            position: { x: 200, y: 140 },
          },
        ],
        edges: [],
      }),
    ),
  });
  await p.waitForTimeout(500);
  await connect("[data-id=count] .source", "[data-id=plus] [data-handleid=a]");
  await connect(
    "[data-id=plus] .source",
    "[data-id=count] [data-handleid=update]",
  );
  await q(".rail .remove-output").click();
  assert.equal(await q("[data-handleid=result]").count(), 0);
  await p.waitForTimeout(350);
  await p.reload();
  await q(".frame header").click();
  await see("Restore Final result");
  assert.equal(await q("[data-handleid=result]").count(), 0);
  await click("Run Flow");
  await see("Variable · count → 7");
  assert.equal(await q("[data-id=count] .out code").textContent(), "7");
  assert.equal(await q(".named-output").count(), 0);
  await p.getByText("Restore Final result", { exact: true }).click();
  await q("[data-handleid=result]").waitFor();
  await click("Reset flow");
  await q(".dialog .primary").click();
  await p.waitForTimeout(400);
  await click("Collapse inspector");
  await click("Toggle console");
  await q("[data-id=e] header").click();
  await q('[title="Open inspector"]').waitFor();
  await q("[data-id=e] header").click();
  await q(".details").waitFor();
  await click("Collapse inspector");
  await openBlocks();
  await q(".group > button").filter({ hasText: "Challenge helpers" }).click();
  await q(".item").filter({ hasText: "Quantum period simulator" }).waitFor();
  await click("Block shortcuts");
  await p.getByLabel("Addition shortcut", { exact: true }).selectOption("j");
  assert.equal(
    await q('[aria-label="Subtraction shortcut"] option[value=j]').isDisabled(),
    true,
  );
  await click("Close");
  await p.reload();
  await q('[title="Open inspector"]').waitFor();
  await p.keyboard.press("j");
  await q(".card.selected").filter({ hasText: "Addition" }).waitFor();
  assert.equal(await q(".details").count(), 0);
  await click("Undo");
  await click("Run Flow");
  await p.getByText("4 blocks executed").first().waitFor({ state: "attached" });
  assert.equal((await q(".console").boundingBox()).height, 40);
  await openBlocks();
  await q(".search input").pressSequentially("phi");
  assert.equal(await q(".card").count(), 4);
  await q(".item").filter({ hasText: "φ(N)" }).waitFor();
  await q(".search input").fill("period");
  await q(".item").click();
  assert.equal(await q(".details").count(), 0);
  await q(".card.selected header").click();
  await p.getByLabel("Quantum period simulator input base").fill("1");
  await q(".execute").click();
  await q('[aria-label="Ideal phase probabilities"]').waitFor();
  assert.equal((await q(".console").boundingBox()).height, 40);
  await p.setViewportSize({ width: 390, height: 810 });
  await p.reload();
  await see("Archive preview");
  await see("Objective");
  await click("Collapse library");
  await click("Open library");
  await see("Objective");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  assert.deepEqual(errors, []);
  console.log("Browser smoke checks passed");
} finally {
  await browser.close();
}
