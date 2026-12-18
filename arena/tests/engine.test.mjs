import assert from "node:assert/strict";
import { expr, quantum } from "../src/engine/math.ts";
for (const [s, v] of Object.entries({
  "(7^4 - 1) mod 15": 0n,
  "inverse(7, 17)": 5n,
  "gcd(48, 15)": 3n,
  "-2^2": -4n,
  "sqrt(144)": 12n,
  "lcm(12,8)": 24n,
  "powmod(3,4,11)": 4n,
  "2^80": 2n ** 80n,
  "-5 mod 3": 1n,
}))
  assert.equal(expr(s), v);
for (const s of [
  "2/3",
  "sqrt(2)",
  "2^4100",
  "1 mod 0",
  "inverse(4,8)",
  "alert(1)",
])
  assert.throws(() => expr(s));
let reg = quantum("Quantum register", [], 3n);
let h = quantum("Hadamard", reg, 1n);
let entangled = quantum("Controlled operation", h, 0n);
assert.ok(Math.abs(entangled[3][0] ** 2 - 0.5) < 1e-10);
let q = quantum("Quantum Fourier Transform", entangled, 0n);
let r = quantum("Inverse Quantum Fourier Transform", q, 0n);
assert.ok(r.flat().every((x, i) => Math.abs(x - entangled.flat()[i]) < 1e-10));
assert.throws(() => quantum("Quantum register", [], 7n));
console.log("Math and quantum checks passed");

import { execute } from "../src/engine/engine.ts";
import { make, read, check } from "../src/engine/blocks.ts";
const n = (id, k, p, parentId) => ({ ...make(k, 0, 0, p, id), parentId });
const edge = (source, target, targetHandle, sourceHandle) => ({
  source,
  target,
  targetHandle,
  sourceHandle,
});
const loop = {
  nodes: [
    n("L", "Loop", "9"),
    n("one", "Constant", "1"),
    n("limit", "Constant", "3"),
    n("step", "Addition", "", "L"),
    n("end", "Equality", "", "L"),
  ],
  edges: [
    edge("L", "step", "a", "current"),
    edge("one", "step", "b"),
    edge("step", "end", "a"),
    edge("limit", "end", "b"),
    edge("step", "L", "next"),
    edge("end", "L", "stop"),
  ],
};
const graph = read(JSON.stringify(loop));
const stopped = await execute(graph);
assert.equal(stopped.out.L.v, 3n);
assert.equal(stopped.out.L.history.length, 3);
assert.ok(check(graph, edge("step", "L", "start")));
assert.ok(check(graph, edge("L", "L", "start", "result")));
graph.nodes[0].data.p = "";
assert.equal((await execute(graph)).out.L.v, 3n);
graph.nodes.find((n) => n.id === "limit").data.p = "12";
assert.equal((await execute(graph)).out.L.v, 12n);
graph.nodes.find((n) => n.id === "limit").data.p = "12001";
const longRun = await execute(graph);
assert.equal(longRun.out.L.v, 12001n);
assert.equal(longRun.out.L.history.length, 100);
const controller = new AbortController();
setTimeout(() => controller.abort(), 10);
await assert.rejects(
  execute(graph, undefined, undefined, undefined, 0, controller.signal),
  { name: "AbortError" },
);
graph.edges.pop();
assert.equal((await execute(graph)).out.L.v, 8n);
graph.nodes[0].data.p = "9";
assert.equal((await execute(graph)).out.L.v, 9n);
graph.nodes[0].data.p = "129";
assert.equal((await execute(graph)).out.L.v, 129n);
const legacy = read(
  JSON.stringify({
    nodes: [
      n("a", "Constant", "1"),
      n("b", "Constant", "2"),
      n("c", "Equality"),
      n("branch", "Conditional"),
    ],
    edges: [
      edge("a", "c", "a"),
      edge("b", "c", "b"),
      edge("c", "branch", "condition"),
      edge("a", "branch", "yes"),
      edge("b", "branch", "no"),
    ],
  }),
);
assert.deepEqual(
  legacy.edges.slice(-2).map((e) => e.targetHandle),
  ["true", "false"],
);
assert.equal((await execute(legacy)).out.branch.v, 2n);
legacy.nodes[1].data.p = "1";
assert.equal((await execute(legacy)).out.branch.v, 1n);
const direct = {
  nodes: [n("fake", "Constant", "1234"), n("answer", "Submit answer")],
  edges: [edge("fake", "answer", "code")],
};
assert.match((await execute(direct)).feedback, /method/);
console.log("Loop and submission checks passed");
import { randomInteger } from "../src/engine/math.ts";
assert.throws(() => randomInteger(1n, -1n));
assert.throws(() => randomInteger(-10n, -10n));
assert.equal(randomInteger(-10n, -9n), -10n);
const draws = {
  nodes: [
    n("L", "Loop", "4"),
    n("rng", "Random integer", "5", "L"),
    n("diff", "Subtraction", "", "L"),
  ],
  edges: [
    edge("rng", "diff", "a"),
    edge("rng", "diff", "b"),
    edge("diff", "L", "next"),
  ],
};
let calls = 0;
const original = crypto.getRandomValues;
try {
  crypto.getRandomValues = (bytes) => bytes.fill(calls++);
  const roll = await execute(read(JSON.stringify(draws)));
  assert.equal(calls, 4);
  assert.deepEqual(roll.out.rng.history, ["1 → 1", "2 → 2", "3 → 3", "4 → 4"]);
  assert.deepEqual(roll.out.L.history, ["1 → 0", "2 → 0", "3 → 0", "4 → 0"]);
  draws.nodes[1].parentId = undefined;
  calls = 0;
  await execute(read(JSON.stringify(draws)));
  assert.equal(calls, 1);
  calls = 3;
  assert.equal(randomInteger(0n, 3n), 0n); // Reject 3 and retry.
  assert.equal(calls, 5);
} finally {
  crypto.getRandomValues = original;
}
const wired = {
  nodes: [
    n("fixed", "Constant", "2^80"),
    n("upper", "Constant", "2^80+1"),
    n("r", "Random integer", "1"),
    n("reg", "Quantum register", "2"),
    n("o", "Educational function oracle", "2"),
  ],
  edges: [
    edge("fixed", "r", "min"),
    edge("upper", "r", "max"),
    edge("reg", "o", "state"),
    edge("r", "o", "base"),
  ],
};
const run = await execute(read(JSON.stringify(wired)));
assert.equal(run.errors, 0);
assert.equal(run.out.o.args[1], 2n ** 80n);
console.log("Random integer checks passed");

// A connection overrides just one field without changing the stored expression.
const optionalInputs = read(
  JSON.stringify({
    nodes: [
      n("src", "Constant", "9"),
      {
        ...n("var", "Variable", "quantity"),
        data: { kind: "Variable", p: "quantity", value: "2^5" },
      },
      {
        ...n("random", "Random integer", "3*3+1"),
        data: { kind: "Random integer", p: "3*3+1", minimum: "1+1" },
      },
    ],
    edges: [edge("src", "var", "a"), edge("src", "random", "min")],
  }),
);
let evaluated = await execute(optionalInputs);
assert.equal(evaluated.out.var.v, 9n);
assert.deepEqual(evaluated.out.random.args, [9n, 10n]);
optionalInputs.edges = [];
evaluated = await execute(optionalInputs);
assert.equal(evaluated.out.var.v, 32n);
assert.deepEqual(evaluated.out.random.args, [2n, 10n]);
console.log("Optional port checks passed");

const nested = {
  nodes: [
    n("outer", "Loop", "3"),
    n("inner", "Loop", "2", "outer"),
    n("inc", "Addition", "", "inner"),
    n("one", "Constant", "1", "outer"),
  ],
  edges: [
    edge("outer", "inner", "start", "current"),
    edge("inner", "inc", "a", "current"),
    edge("one", "inc", "b"),
    edge("inc", "inner", "next"),
    edge("inner", "outer", "next", "result"),
  ],
};
const restored = read(JSON.stringify(nested));
const nestedRun = await execute(restored);
assert.equal(nestedRun.errors, 0);
assert.deepEqual(nestedRun.out.outer.history, ["1 → 2", "2 → 4", "3 → 6"]);
assert.deepEqual(nestedRun.out.inner.history, ["1 → 5", "2 → 6"]);
assert.equal((await execute(restored, "inc")).out.outer.v, 6n);
const triple = read(
  JSON.stringify({
    ...nested,
    nodes: [
      n("top", "Loop", "2"),
      { ...nested.nodes[0], parentId: "top" },
      ...nested.nodes.slice(1),
    ],
    edges: [
      ...nested.edges,
      edge("top", "outer", "start", "current"),
      edge("outer", "top", "next", "result"),
    ],
  }),
);
assert.equal((await execute(triple)).out.top.v, 12n);
assert.throws(() =>
  read(
    JSON.stringify({
      ...nested,
      edges: [...nested.edges.slice(0, 4), edge("inc", "outer", "next")],
    }),
  ),
);
console.log("Nested loop checks passed");

// The inner stop condition fires independently on each invocation.
const conditionalInner = read(
  JSON.stringify({
    nodes: [
      n("outer", "Loop", "3"),
      n("inner", "Loop", "", "outer"),
      n("inc", "Addition", "", "inner"),
      n("one", "Constant", "1", "outer"),
      n("limit", "Constant", "2"),
      n("end", "Equality", "", "inner"),
      n("sum", "Addition", "", "outer"),
    ],
    edges: [
      edge("inner", "inc", "a", "current"),
      edge("one", "inc", "b"),
      edge("inc", "inner", "next"),
      edge("inc", "end", "a"),
      edge("limit", "end", "b"),
      edge("end", "inner", "stop"),
      edge("inner", "sum", "a", "result"),
      edge("outer", "sum", "b", "current"),
      edge("sum", "outer", "next"),
    ],
  }),
);
const conditionalRun = await execute(conditionalInner);
assert.equal(conditionalRun.out.inner.passes, 2);
assert.equal(conditionalRun.out.outer.v, 6n);
assert.equal(conditionalRun.out.outer.passes, 3);
assert.ok(check(conditionalInner, edge("sum", "inner", "start")));
console.log("Nested conditions and cycle checks passed");

const examples = [
  ["Addition", { a: "2^80", b: "1" }, 2n ** 80n + 1n],
  ["Subtraction", { a: "5", b: "8" }, -3n],
  ["Multiplication", { a: "2", b: "7" }, 14n],
  ["Division", { a: "18", b: "3" }, 6n],
  ["Exponentiation", { a: "2", b: "8" }, 256n],
  ["Square root", { a: "81" }, 9n],
  ["Absolute value", { a: "-8" }, 8n],
  ["Modulo", { a: "-5", m: "3" }, 1n],
  ["Modular exponentiation", { a: "3", b: "4", m: "11" }, 4n],
  ["GCD", { a: "48", b: "15" }, 3n],
  ["LCM", { a: "12", b: "8" }, 24n],
  ["Modular inverse", { a: "7", m: "17" }, 5n],
  ["Continued fractions", { a: "7", b: "3" }, 2n],
];
for (const [kind, operands, expected] of examples) {
  const block = n("math", kind);
  block.data.operands = operands;
  const restored = read(JSON.stringify({ nodes: [block], edges: [] }));
  const { out } = await execute(restored);
  assert.equal(out.math.v, expected, kind);
}
const partial = {
  nodes: [n("src", "Constant", "22"), n("mod", "Modulo")],
  edges: [edge("src", "mod", "a")],
};
partial.nodes[1].data.operands = { a: "4+1", m: "3" };
assert.equal((await execute(partial)).out.mod.v, 1n);
partial.edges = [];
assert.equal((await execute(partial)).out.mod.v, 2n);
partial.nodes[1].data.operands.m = "";
assert.match((await execute(partial)).out.mod.error, /connect input m/);
console.log("Typed arithmetic and number theory inputs passed");

const logic = read(
  JSON.stringify({
    nodes: [
      {
        ...n("lt", "Comparison"),
        data: { kind: "Comparison", p: "", operands: { a: "3", b: "2^2" } },
      },
      {
        ...n("eq", "Equality"),
        data: { kind: "Equality", p: "", operands: { a: "5", b: "4" } },
      },
      {
        ...n("choice", "Conditional"),
        data: {
          kind: "Conditional",
          p: "",
          operands: { condition: "false", true: "8", false: "3+4" },
        },
      },
    ],
    edges: [edge("lt", "choice", "condition")],
  }),
);
const withWire = await execute(logic);
assert.equal(withWire.out.lt.v, true);
assert.equal(withWire.out.eq.v, false);
assert.equal(withWire.out.choice.v, 8n);
logic.edges = [];
assert.equal((await execute(logic)).out.choice.v, 7n);
logic.nodes[2].data.operands.condition = "unknown";
assert.match((await execute(logic)).out.choice.error, /true or false/);
console.log("Logic inspector and wire overrides passed");

const controlWire = (src, branch, target) => edge(src, target, "exec", branch);
function operandNode(id, kind, operands, parent = "L") {
  const block = n(id, kind, undefined, parent);
  block.data.operands = operands;
  return block;
}
const flow = {
  nodes: [
    n("L", "Loop", "9"),
    operandNode("bad", "Division", { a: "1", b: "0" }),
    operandNode("inc", "Addition", { b: "1" }),
    operandNode("test", "Comparison", { b: "3" }),
    n("gate", "If / Else", "", "L"),
    n("exit", "Break", "", "L"),
  ],
  edges: [
    edge("L", "test", "a", "current"),
    edge("test", "gate", "condition"),
    controlWire("gate", "onTrue", "inc"),
    edge("L", "inc", "a", "current"),
    edge("inc", "L", "next"),
    controlWire("gate", "onFalse", "exit"),
    controlWire("exit", "then", "bad"),
  ],
};
assert.throws(() => read(JSON.stringify(flow)), /triangle/);
flow.edges.pop();
flow.nodes.splice(1, 1);
const breakRun = await execute(read(JSON.stringify(flow)));
assert.equal(breakRun.errors, 0);
assert.equal(breakRun.out.L.v, 3n);
assert.equal(breakRun.out.L.passes, 4);
assert.ok(breakRun.out.inc.skipped);
assert.equal(breakRun.out.exit.note, "Break");
flow.nodes[0].data.p = "5";
flow.nodes[4] = operandNode("exit", "Continue", { carry: "0" });
const continued = await execute(read(JSON.stringify(flow)));
assert.equal(continued.errors, 0);
assert.equal(continued.out.L.v, 1n);
assert.equal(continued.out.L.passes, 5);
assert.match(continued.out.L.history[3], /Continue/);
const inactiveTest = {
  nodes: [
    operandNode("bad", "Division", { a: "1", b: "0" }, null),
    operandNode("if", "If / Else", { condition: "false" }, null),
    n("display", "Display value"),
    n("normal", "Constant", "12"),
  ].map((b) => ({ ...b, parentId: undefined })),
  edges: [
    controlWire("if", "onTrue", "bad"),
    edge("bad", "display", "value"),
    controlWire("if", "onFalse", "normal"),
  ],
};
const inactiveRun = await execute(read(JSON.stringify(inactiveTest)));
assert.equal(inactiveRun.errors, 0);
assert.ok(inactiveRun.out.bad.skipped);
assert.ok(inactiveRun.out.display.skipped);
assert.equal(inactiveRun.out.normal.v, 12n);
const innerFlow = read(
  JSON.stringify({
    nodes: [
      n("parent", "Loop", "2"),
      { ...flow.nodes[0], parentId: "parent" },
      ...flow.nodes.slice(1, 4),
      operandNode("exit", "Break", { carry: "42" }),
    ],
    edges: [...flow.edges, edge("L", "parent", "next", "result")],
  }),
);
const innerBreak = await execute(innerFlow);
assert.equal(innerBreak.out.parent.passes, 2);
assert.equal(innerBreak.out.parent.v, 42n);
assert.equal(innerBreak.out.L.passes, 4);
console.log("Control branches, break, continue and nested exits passed");

import { connect } from "../src/engine/loopOutputs.ts";
const resultLoop = {
  nodes: [
    n("L", "Loop", "3"),
    operandNode("add", "Addition", { b: "1" }),
    operandNode("mul", "Multiplication", { b: "10" }),
    n("x", "Variable", "first"),
    n("y", "Variable", "second"),
  ],
  edges: [
    edge("L", "add", "a", "current"),
    edge("add", "L", "next"),
    edge("add", "mul", "a"),
  ],
};
function exportTo(graph, source, target, sourceHandle = null) {
  const next = connect(graph, {
    source,
    sourceHandle,
    target,
    targetHandle: "a",
  });
  assert.notEqual(typeof next, "string");
  return next;
}
const pair = exportTo(exportTo(resultLoop, "add", "x"), "mul", "y");
assert.equal(pair.nodes[0].data.outputs.length, 2);
const pairSaved = read(JSON.stringify(pair));
const pairResult = await execute(pairSaved);
assert.equal(pairResult.errors, 0);
assert.equal(pairResult.out.x.v, 3n);
assert.equal(pairResult.out.y.v, 30n);
const exitPair = read(
  JSON.stringify({
    ...pair,
    nodes: [
      ...pair.nodes,
      operandNode("branch", "If / Else", { condition: "true" }),
      n("leave", "Break", "", "L"),
    ],
    edges: [...pair.edges, controlWire("branch", "onTrue", "leave")],
  }),
);
const exitValues = await execute(exitPair);
assert.equal(exitValues.out.x.v, 1n);
assert.equal(exitValues.out.y.v, 10n);
const skippedPair = read(
  JSON.stringify({
    ...pair,
    nodes: [
      ...pair.nodes,
      operandNode("test", "Comparison", { b: "3" }),
      n("branch", "If / Else", "", "L"),
    ],
    edges: [
      ...pair.edges,
      edge("add", "test", "a"),
      edge("test", "branch", "condition"),
      controlWire("branch", "onTrue", "mul"),
    ],
  }),
);
const last = await execute(skippedPair);
assert.equal(last.out.x.v, 3n);
assert.match(last.out.y.error, /No final value/);
const nestedPair = exportTo(
  { ...nested, nodes: [...nested.nodes, n("outside", "Variable", "outside")] },
  "inc",
  "outside",
);
assert.equal(
  (await execute(read(JSON.stringify(nestedPair)))).out.outside.v,
  6n,
);
console.log(
  "Loop output pairs, saved graphs, break, skipped paths and nested outputs passed",
);

for (const left of [true, false])
  for (const right of [true, false]) {
    const bools = { left: String(left), right: String(right) };
    for (const [kind, expected] of Object.entries({
      AND: left && right,
      OR: left || right,
      NOR: !(left || right),
      NOT: !left,
    })) {
      const gate = operandNode(
        "bool",
        kind,
        kind === "NOT" ? { condition: String(left) } : bools,
      );
      delete gate.parentId;
      const result = await execute(
        read(JSON.stringify({ nodes: [gate], edges: [] })),
      );
      assert.equal(result.out.bool.v, expected);
    }
  }
const retryPair = {
  nodes: [
    n("L", "Loop", ""),
    n("roll", "Random integer", "5", "L"),
    operandNode("other", "Subtraction", { a: "5" }),
    operandNode("firstCheck", "Equality", { b: "1" }),
    operandNode("secondCheck", "Equality", { b: "1" }),
    n("bothFalse", "NOR", "", "L"),
    n("first", "Variable", "x"),
    n("second", "Variable", "y"),
  ],
  edges: [
    edge("roll", "other", "b"),
    edge("roll", "firstCheck", "a"),
    edge("other", "secondCheck", "a"),
    edge("firstCheck", "bothFalse", "left"),
    edge("secondCheck", "bothFalse", "right"),
    edge("bothFalse", "L", "stop"),
  ],
};
const returnPair = exportTo(
  exportTo(retryPair, "roll", "first"),
  "other",
  "second",
);
try {
  const sequence = [0, 3, 1];
  crypto.getRandomValues = (bytes) => {
    assert.ok(sequence.length);
    return bytes.fill(sequence.shift());
  };
  const accepted = await execute(read(JSON.stringify(returnPair)));
  assert.equal(accepted.out.L.passes, 3);
  assert.equal(accepted.out.first.v, 2n);
  assert.equal(accepted.out.second.v, 3n);
} finally {
  crypto.getRandomValues = original;
}
console.log("Boolean truth tables and retrying paired outputs passed");

// Two different integers dropped on an occupied loop socket must stay separate.
const gcdGraph = {
  nodes: [
    n("L", "Loop", "1"),
    operandNode("left", "GCD", { a: "12", b: "18" }),
    operandNode("right", "GCD", { a: "20", b: "15" }),
  ],
  edges: [],
};
const dropResult = (g, source, targetHandle) =>
  connect(g, { source, target: "L", targetHandle, sourceHandle: null });
for (const first of ["next", "add-result"]) {
  const single = dropResult(gcdGraph, "left", first);
  const firstPort = single.edges[0].targetHandle;
  const both = dropResult(single, "right", firstPort);
  assert.equal(both.edges.length, 2);
  assert.equal(both.edges[0].targetHandle, firstPort);
  assert.notEqual(both.edges[1].targetHandle, firstPort);
  const { out, errors } = await execute(read(JSON.stringify(both)));
  assert.equal(errors, 0);
  const returned = Object.values(out.L.outputs);
  if (first === "next") returned.unshift(out.L.v);
  assert.deepEqual(returned, [6n, 5n]);
}
console.log("Occupied loop socket checks passed");

// Delayed feedback must not consume Next value or create a named output.
const counterDraft = {
  nodes: [
    n("displayCount", "Variable", "final"),
    n("L", "Loop", "5"),
    n("count", "Variable", "count"),
    operandNode("step", "Addition", { b: "1" }),
    operandNode("inc", "Addition", { b: "1" }),
    operandNode("test", "Comparison", { b: "3" }),
    n("gate", "If / Else", "", "L"),
    n("seed", "Constant", "10"),
  ],
  edges: [
    edge("count", "displayCount", "a"),
    edge("seed", "count", "a"),
    edge("L", "step", "a", "current"),
    edge("step", "L", "next"),
    edge("L", "test", "a", "current"),
    edge("test", "gate", "condition"),
    controlWire("gate", "onTrue", "inc"),
    edge("count", "inc", "a"),
  ],
};
const counted = connect(counterDraft, edge("inc", "count", "update"));
assert.equal(typeof counted, "object");
assert.equal(counted.edges.length, counterDraft.edges.length + 1);
const savedCounter = read(JSON.stringify(counted));
for (let repeat = 0; repeat < 2; repeat++) {
  const run = await execute(savedCounter);
  assert.equal(run.errors, 0);
  assert.equal(run.out.L.v, 5n);
  assert.equal(run.out.count.v, 13n);
  assert.equal(run.out.displayCount.v, 13n);
  assert.equal(run.out.inc.skipped, true);
}
const onlyFeedback = {
  nodes: [
    n("L", "Loop", "4"),
    n("count", "Variable", "counter"),
    operandNode("inc", "Addition", { b: "1" }),
  ],
  edges: [edge("count", "inc", "a"), edge("inc", "count", "update")],
};
assert.equal(
  (await execute(read(JSON.stringify(onlyFeedback)))).out.count.v,
  4n,
);
assert.ok(
  check(
    { ...onlyFeedback, edges: onlyFeedback.edges.slice(0, 1) },
    edge("inc", "count", "a"),
  ),
);
const nestedCounter = {
  nodes: [
    ...nested.nodes,
    n("tally", "Variable", "tally"),
    operandNode("tick", "Addition", { b: "1" }, "inner"),
  ],
  edges: [
    ...nested.edges,
    edge("tally", "tick", "a"),
    edge("tick", "tally", "update"),
  ],
};
assert.equal(
  (await execute(read(JSON.stringify(nestedCounter)))).out.tally.v,
  6n,
);
onlyFeedback.nodes[1].parentId = "L";
assert.equal(
  (await execute(read(JSON.stringify(onlyFeedback)))).out.count.v,
  4n,
);
console.log("Conditional, nested and local variable updates passed");
const swap = read(
  JSON.stringify({
    nodes: [
      n("L", "Loop", "1"),
      n("x", "Variable", "x", "L"),
      n("y", "Variable", "y", "L"),
      n("first", "Constant", "3"),
      n("second", "Constant", "8"),
    ],
    edges: [
      edge("first", "x", "a"),
      edge("second", "y", "a"),
      edge("x", "y", "update"),
      edge("y", "x", "update"),
    ],
  }),
);
const swapped = await execute(swap);
assert.deepEqual([swapped.out.x.v, swapped.out.y.v], [8n, 3n]);
console.log("Simultaneous variable updates passed");
const updateOnly = structuredClone(savedCounter);
updateOnly.nodes.find((node) => node.id === "L").data.noResult = true;
const restoredUpdateOnly = read(JSON.stringify(updateOnly));
const noReturn = await execute(restoredUpdateOnly);
assert.equal(noReturn.errors, 0);
assert.equal(noReturn.out.L.v, undefined);
assert.equal(noReturn.out.L.note, "5 iterations");
assert.equal(noReturn.out.count.v, 13n);
assert.ok(check(restoredUpdateOnly, edge("L", "count", "update", "result")));
console.log("Output-free loop with stored counter passed");

import {
  archivePeriod,
  archivePhi,
  phaseBins,
  periodBlock,
  phiBlock,
} from "../src/engine/challengeHelpers.ts";
import { params, power } from "../src/engine/math.ts";
assert.throws(() => archivePeriod(2n, 15n), /archive modulus/);
assert.throws(() => archivePeriod(0n, params.N), /base/);
assert.throws(() => archivePhi(1n, params.N), /factors/);
assert.equal(archivePeriod(params.N - 1n, params.N), 2n);
const helpers = read(
  JSON.stringify({
    nodes: [
      {
        ...operandNode("period", periodBlock, { base: "2" }),
        parentId: undefined,
      },
      {
        ...operandNode("totient", phiBlock, { p: "449", q: "673" }),
        parentId: undefined,
      },
    ],
    edges: [],
  }),
);
const helperRun = await execute(helpers);
assert.equal(helperRun.errors, 0);
assert.equal(helperRun.out.totient.v, 448n * 672n);
const distance = helperRun.out.period.v;
assert.equal(power(2n, distance + 1n, params.N), 2n);
assert.ok(Math.abs(phaseBins(distance).reduce((a, b) => a + b, 0) - 1) < 1e-10);
console.log("Challenge helpers passed");
