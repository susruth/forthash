import { chromium } from "playwright";
import assert from "node:assert/strict";
import { make, initial } from "../src/engine/blocks.ts";
import { execute } from "../src/engine/engine.ts";
import { claim, stateOf, stats } from "../src/platform/model.ts";
import { quests, rsa } from "../src/platform/quests.ts";
import { importCircuit } from "../src/platform/storage.ts";
const [first, second, third] = quests;
const profile = {
  name: "Tester",
  id: "test",
  avatar: 0,
  started: [],
  claims: {},
};
assert.equal(stateOf(second, profile), "locked");
assert.equal(claim(profile, second, true), profile);
const earned = claim(profile, first, false);
assert.equal(stateOf(first, earned), "completed");
assert.equal(stateOf(second, earned), "available");
const mastered = claim(earned, first, true);
assert.equal(stateOf(first, mastered), "mastered");
assert.deepEqual(stats(earned, quests), stats(mastered, quests));
assert.equal(claim(mastered, first, true), mastered);
assert.throws(() => importCircuit(first, JSON.stringify(initial())), /outside/);
assert.equal(importCircuit(rsa, JSON.stringify(initial())).nodes.length, 4);
function solve(q) {
  const g = q.content.initial();
  const add = (kind, id, x, y) => g.nodes.push(make(kind, x, y, "", id));
  function link(source, target, targetHandle) {
    g.edges.push({ source, target, targetHandle, id: "edge" + g.edges.length });
  }
  if (q.id === "caesar") link("key", "operator", "offset");
  if (q.id === "vigenere") {
    add("Repeat key", "stream", 310, 210);
    add("Vigenère shift", "operator", 650, 30);
    g.nodes.find((n) => n.id === "answer").position.x = 980;
    link("message", "stream", "message");
    link("key", "stream", "key");
    link("message", "operator", "message");
    link("stream", "operator", "stream");
  }
  if (q.id === "xor") {
    add("Byte XOR", "operator", 310, 45);
    link("message", "operator", "byte");
    link("key", "operator", "mask");
  }
  link("operator", "answer", "code");
  return g;
}
for (const q of [first, second, third]) {
  const valid = importCircuit(q, JSON.stringify(solve(q)));
  const validate = (g) =>
    execute(
      g,
      undefined,
      undefined,
      undefined,
      0,
      undefined,
      q.content.validation,
    );
  assert.equal((await validate(valid)).feedback, "");
  const bad = solve(q);
  bad.edges.at(-1).source = "message";
  assert.notEqual((await validate(bad)).feedback, "");
}
console.log(
  "All introductory circuits, direct-answer rejection, availability and claims passed",
);
const browser = await chromium.launch();
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const root = "http://localhost:5173/";
  const button = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = (name) => button(name).click();
  const see = (t) => p.getByText(t).first().waitFor();
  const qa = (s) => p.locator(s);
  const importJSON = (graph) =>
    qa("input[type=file]").setInputFiles({
      name: "circuit.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(graph)),
    });
  async function submit() {
    await click("Submit Solution");
    await click("Verify circuit");
    await see("Research findings");
  }
  await p.goto(root);
  await p.getByLabel("Username").fill("Azra");
  await click("Create identity");
  await see("Research atlas");
  await p.goto(root + "#solve/xor");
  await see("Research atlas");
  assert.equal(await qa(".react-flow").count(), 0);
  await click(first.title);
  await click("Begin assignment");
  await see("Turn the wheel");
  await click("C");
  await see("Correct.");
  await click("Enter laboratory");
  await see("Wheel offset");
  await click("Blocks");
  assert.equal(await qa(".item").count(), 4);
  await p.keyboard.press("a");
  assert.equal(await qa(".card").count(), 4);
  await importJSON(initial());
  await see("outside this assignment");
  await click("Submit Solution");
  await click("Verify circuit");
  await see("Resolve execution errors");
  await click("Close");
  async function connect(source, target, port) {
    const a = await qa('[data-id="' + source + '"] .source').boundingBox(),
      b = await qa(
        '[data-id="' + target + '"] [data-handleid="' + port + '"]',
      ).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 16 });
    await p.mouse.up();
  }
  await connect("key", "operator", "offset");
  await connect("operator", "answer", "code");
  await qa(".react-flow__edge").nth(2).waitFor({ state: "attached" });
  await qa('[title="Revisit lesson"]').click();
  await click("Enter laboratory");
  await qa(".react-flow__edge").nth(2).waitFor({ state: "attached" });
  await qa('[title="Run Flow"]').click();
  await see("Caesar shift → EAST");
  await see("Submit answer → EAST");
  assert.equal(await qa("[data-id=operator] .out small").textContent(), "Text");
  await submit();
  await see("Mastered");
  await click("View completed circuit");
  await submit();
  await see("Already claimed");
  await click("Continue research");
  for (const q of [second, third]) {
    await click(q.title);
    await click("Begin assignment");
    await click("Enter laboratory");
    if (q.id === "vigenere") {
      await qa(".hint").click();
      await click("Reveal hint 1 of 3");
      await click("Close");
      await qa('[title="Revisit lesson"]').click();
      await click("Enter laboratory");
      await p.reload();
      await see("1/3");
    }
    await importJSON(solve(q));
    await see("Flow imported");
    await submit();
    if (q.id === "vigenere") await see("Optional mastery");
    await click("Continue research");
  }
  await click("Profile");
  await see("360 XP");
  await see("Archivist");
  await click("Research atlas");
  await click(rsa.title);
  await click("Begin assignment");
  await click("Apply H");
  await see("50%");
  await click("Enter laboratory");
  await see("Archive preview");
  await qa('[title="Research atlas"]').click();
  await p.goto(root + "#solve/caesar");
  await qa(".react-flow__edge").nth(2).waitFor({ state: "attached" });
  await p.reload();
  await qa(".react-flow__edge").nth(2).waitFor({ state: "attached" });
  await qa('[title="Research atlas"]').click();
  await click("Switch identity");
  await click("Azra");
  await see("Research atlas");
  await p.setViewportSize({ width: 390, height: 820 });
  for (const route of [
    "map",
    "learn/caesar",
    "learn/rsa",
    "complete/caesar",
    "profile",
    "solve/caesar",
  ]) {
    await p.goto(root + "#" + route);
    await p.waitForTimeout(300);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      route + " overflow",
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Onboarding, replay, unlocking, submission, profile, persistence and mobile checks passed",
  );
} finally {
  await browser.close();
}
