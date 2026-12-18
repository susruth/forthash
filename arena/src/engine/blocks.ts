import { operations, byName } from "../platform/operations.ts";
import {
  archivePeriod,
  archivePhi,
  periodBlock,
  phiBlock,
} from "./challengeHelpers.ts";
import {
  randomInteger,
  expr,
  fail,
  quantum,
  type Value,
  type State,
} from "./math.ts";
import type { Node, Edge } from "@xyflow/react";
import {
  Ampersand,
  Columns2,
  Ban,
  CircleOff,
  Repeat2,
  Signpost,
  OctagonX,
  StepForward,
  Dices,
  Hash,
  Braces,
  Variable,
  Plus,
  Minus,
  X,
  Divide,
  Superscript,
  Radical,
  BetweenVerticalStart,
  Percent,
  SquareFunction,
  Blend,
  Combine,
  Undo2,
  ListOrdered,
  Cpu,
  SquareDashed,
  SquareX,
  SquareDashedBottom,
  GitBranch,
  Box,
  Waves,
  AudioWaveform,
  Gauge,
  Scale,
  Split,
  Equal,
  Monitor,
  ChartColumn,
  Send,
  type LucideIcon,
} from "lucide-react";
export const groups = [
  "Inputs",
  "Arithmetic",
  "Number theory",
  "Quantum",
  "Logic & control",
  "Outputs",
  "Challenge helpers",
  "Cipher tools",
];
export const colors = [
  "#275690",
  "#2335d8",
  "#394287",
  "#5244a0",
  "#415687",
  "#10135f",
  "#1a479e",
  "#453ca2",
];
export type Spec = {
  name: string;
  icon: LucideIcon;
  g: number;
  ports: string[];
  formula: string;
  info: string;
  field: string;
  initial: string;
  out: string;
};
const specs: Spec[] = [];
function add(
  g: number,
  name: string,
  icon: LucideIcon,
  ports: string,
  formula: string,
  info: string,
  field = "",
  initial = "",
  out = "Integer",
) {
  specs.push({
    g,
    name,
    icon,
    ports: ports ? ports.split(" ") : [],
    formula,
    info,
    field,
    initial,
    out,
  });
}
add(
  0,
  "Constant",
  Hash,
  "",
  "x",
  "Evaluate an integer expression. Use N, e or C for public values.",
  "Expression",
  "7",
);
add(
  0,
  "Challenge parameter",
  Braces,
  "",
  "",
  "Read a public value from the intercepted archive.",
  "Parameter",
  "N",
);
add(
  0,
  "Variable",
  Variable,
  "a update",
  "x_0 = a",
  "Starts fresh each run. Connect an integer from a loop to Update to store it at the end of each pass. Skipped updates keep the previous value.",
  "Name",
  "x",
);
add(1, "Addition", Plus, "a b", "a+b", "Add two integers.");
add(1, "Subtraction", Minus, "a b", "a-b", "Subtract b from a.");
add(1, "Multiplication", X, "a b", "a \\times b", "Multiply two integers.");
add(
  1,
  "Division",
  Divide,
  "a b",
  "\\frac a b",
  "Divide exactly. The quotient must be integral.",
);
add(
  1,
  "Exponentiation",
  Superscript,
  "a b",
  "a^b",
  "Raise a to a nonnegative integer power.",
);
add(
  1,
  "Square root",
  Radical,
  "a",
  "\\sqrt{a}",
  "Return the exact root of a perfect square.",
);
add(
  1,
  "Absolute value",
  BetweenVerticalStart,
  "a",
  "|a|",
  "Return the magnitude of an integer.",
);
add(
  2,
  "Modulo",
  Percent,
  "a m",
  "a \\bmod m",
  "Return the least nonnegative residue.",
);
add(
  2,
  "Modular exponentiation",
  SquareFunction,
  "a b m",
  "a^b \\bmod m",
  "Reduce powers modulo m during evaluation.",
);
add(2, "GCD", Blend, "a b", "\\gcd(a,b)", "Greatest common divisor.");
add(2, "LCM", Combine, "a b", "\\mathrm{lcm}(a,b)", "Least common multiple.");
add(
  2,
  "Modular inverse",
  Undo2,
  "a m",
  "a^{-1} \\bmod m",
  "Multiply by a to obtain one modulo m.",
);
add(
  2,
  "Continued fractions",
  ListOrdered,
  "a b",
  "[a_0;a_1,\\ldots]",
  "Expand a nonnegative fraction. Output one coefficient by index, starting at zero.",
  "Coefficient index",
  "0",
);
add(
  3,
  "Quantum register",
  Cpu,
  "",
  "|0\\rangle^{\\otimes n}",
  "Initialize one to six qubits in the zero state.",
  "Qubits",
  "3",
  "State",
);
function gate(name: string, icon: LucideIcon, f: string, d: string, p = "") {
  add(3, name, icon, "state", f, d, p, p === "Base" ? "2" : "0", "State");
}
gate(
  "Hadamard",
  SquareDashed,
  "H_j",
  "Mix the two basis amplitudes on qubit j. Bit 0 is least significant.",
  "Target",
);
gate("X gate", SquareX, "X_j", "Flip the target bit.", "Target");
gate(
  "Z gate",
  SquareDashedBottom,
  "Z_j",
  "Negate amplitudes with target bit set.",
  "Target",
);
gate(
  "Controlled operation",
  GitBranch,
  "CX_{1,0}",
  "Flip bit 0 when bit 1 is set.",
);
gate(
  "Educational function oracle",
  Box,
  "(-1)^{(a^x \\bmod N)}",
  "Phase oracle on the bounded register. Odd modular powers negate the amplitude.",
  "Base",
);
gate(
  "Quantum Fourier Transform",
  Waves,
  "F_{2^n}",
  "Change to the discrete Fourier basis with positive phase.",
);
gate(
  "Inverse Quantum Fourier Transform",
  AudioWaveform,
  "F_{2^n}^{-1}",
  "Apply the normalized inverse discrete Fourier transform.",
);
add(
  3,
  "Measurement",
  Gauge,
  "state",
  "|\\alpha_x|^2",
  "Sample an integer from the basis probabilities.",
);
add(
  4,
  "Comparison",
  Scale,
  "a b",
  "a<b",
  "True if a is less than b.",
  "",
  "",
  "Boolean",
);
add(
  4,
  "AND",
  Ampersand,
  "left right",
  "a \\land b",
  "True only when both inputs are true.",
  "",
  "",
  "Boolean",
);
add(
  4,
  "OR",
  Columns2,
  "left right",
  "a \\lor b",
  "True when either or both inputs are true.",
  "",
  "",
  "Boolean",
);
add(
  4,
  "NOT",
  Ban,
  "condition",
  "\\neg a",
  "Reverse a Boolean value.",
  "",
  "",
  "Boolean",
);
add(
  4,
  "NOR",
  CircleOff,
  "left right",
  "\\neg(a \\lor b)",
  "True only when both inputs are false.",
  "",
  "",
  "Boolean",
);
add(
  4,
  "Conditional",
  Split,
  "condition true false",
  "c\\,?\\,a:b",
  "Return the integer on the branch matching the Boolean condition.",
);
add(
  4,
  "Equality",
  Equal,
  "a b",
  "a=b",
  "Test integer equality.",
  "",
  "",
  "Boolean",
);
add(
  5,
  "Display value",
  Monitor,
  "value",
  "x",
  "Preview an incoming value.",
  "",
  "",
  "",
);
add(
  5,
  "Plot distribution",
  ChartColumn,
  "state",
  "|\\alpha_x|^2",
  "Inspect amplitudes and basis probabilities.",
  "",
  "",
  "",
);
add(
  5,
  "Submit answer",
  Send,
  "code",
  "x",
  "Connect your computed result and submit the circuit for verification.",
  "",
  "",
  "",
);
add(
  4,
  "Loop",
  Repeat2,
  "start next stop",
  "x_{i+1}=f(x_i)",
  "Each pass takes Current value and computes Next value. The next pass starts with that value. Final result is optional. A loop can just update a Variable.",
  "Maximum passes (optional)",
  "",
);
add(
  0,
  "Random integer",
  Dices,
  "min max",
  "X \\sim \\mathrm{Unif}\\{a,\\ldots,b-1\\}",
  "Draw once per run or once per pass inside a loop. The minimum is included and the maximum is excluded.",
  "",
  "100",
);
add(
  4,
  "If / Else",
  Signpost,
  "condition",
  "",
  "Only the selected branch runs. Connect a blue triangle to the control input on another block.",
  "",
  "",
  "",
);
add(
  4,
  "Break",
  OctagonX,
  "carry",
  "",
  "Exit the innermost loop now. Optionally supply a final value, otherwise keep the current one.",
  "",
  "",
  "",
);
add(
  4,
  "Continue",
  StepForward,
  "carry",
  "",
  "Skip the rest of this pass. Optionally supply the next value, otherwise keep the current one.",
  "",
  "",
  "",
);
add(
  6,
  phiBlock,
  SquareFunction,
  "p q",
  "\\varphi(N)=(p-1)(q-1)",
  "Calculate Euler’s totient for the archive using its two prime factors.",
);
add(
  6,
  periodBlock,
  Waves,
  "base N",
  "f(x)=a^x\\bmod N,\\quad f(1+r)=f(1)",
  "Quantum period-finding simulator. Returns the smallest positive repeat distance for this archive. A bounded classical calculation models the ideal result.",
);
for (const op of operations)
  add(op.source ? 0 : 7, op.name, op.icon, op.ports, op.formula, op.info);
export const isJump = (kind: string) => kind === "Break" || kind === "Continue";
export const isControl = (kind: string) => kind === "If / Else" || isJump(kind);
export const controlOutputs = (kind: string) =>
  kind === "If / Else" ? ["onTrue", "onFalse"] : isJump(kind) ? [] : ["then"];
export const catalog = Object.fromEntries(specs.map((s) => [s.name, s]));
export type LoopOutput = { id: string; name: string };
export type Data = {
  noResult?: boolean;
  outputs?: LoopOutput[];
  kind: string;
  p: string;
  operands?: Record<string, string>;
  minimum?: string;
  value?: string;
  archive?: boolean;
};
export type Block = Node<Data, "block">;
export type Graph = { nodes: Block[]; edges: Edge[] };
export const ports = (d: Data) =>
  d.archive
    ? ["N", "e", "C"]
    : d.kind === "Educational function oracle"
      ? ["state", "base"]
      : catalog[d.kind].ports;
export const portLabel = (d: Data, p: string) =>
  d.kind === "Variable"
    ? p === "a"
      ? "Initial"
      : "Update"
    : p === "carry"
      ? "value"
      : p;
export function acceptsOperands(d: Data) {
  const group = catalog[d.kind].g;
  return (
    group === 6 ||
    group === 1 ||
    group === 2 ||
    (group === 4 && d.kind !== "Loop")
  );
}
export function fallbackInput(d: Data, port: string) {
  if (d.kind === periodBlock && port === "N") return d.operands?.N ?? "N";
  if (acceptsOperands(d)) return d.operands?.[port] ?? "";
  if (d.kind === "Variable" && port === "a") return d.value ?? "0";
  if (d.kind === "Random integer")
    return port === "min" ? (d.minimum ?? "1") : d.p;
  if (port === "base" && d.kind === "Educational function oracle") return d.p;
}
export const inputType = (p: string) =>
  p === "state"
    ? "State"
    : ["condition", "stop", "left", "right"].includes(p)
      ? "Boolean"
      : p === "value"
        ? "Any"
        : "Integer";
export type Result = {
  outputs?: Record<string, Value>;
  v?: Value;
  args?: Value[];
  error?: string;
  busy?: boolean;
  skipped?: boolean;
  branch?: string;
  note?: string;
  history?: string[];
  passes?: number;
};
// Dispatch by operation name so library ordering never changes the math.
const expressions: Record<string, string> = {
  Addition: "a+b",
  Subtraction: "a-b",
  Multiplication: "a*b",
  Division: "a/b",
  Exponentiation: "a^b",
  "Square root": "sqrt(a)",
  "Absolute value": "abs(a)",
  Modulo: "a mod b",
  "Modular exponentiation": "powmod(a,b,m)",
  GCD: "gcd(a,b)",
  LCM: "lcm(a,b)",
  "Modular inverse": "inverse(a,b)",
};
export function compute(d: Data, args: Value[]): Result {
  let [a, b, m] = args as bigint[],
    k = d.kind,
    s = catalog[k],
    p = s.field === "Base" ? b : s.field && s.field !== "Name" ? expr(d.p) : 0n;
  if (d.archive) return { args, note: "3 values" };
  const op = byName.get(k);
  if (op) {
    const v = op.run(...(args as bigint[]));
    return { v, args, note: op.format?.(v) };
  }
  let v: Value;
  if (k === periodBlock) v = archivePeriod(a, b);
  else if (k === phiBlock) v = archivePhi(a, b);
  else if (k === "Random integer") v = randomInteger(a, b);
  else if (s.g === 3) v = quantum(k, args[0] as State, p);
  else if (k === "Continued fractions") {
    if (a < 0n || b <= 0n || p < 0n) fail("Check fraction or index");
    let list = [];
    while (b) {
      list.push(a / b);
      [a, b] = [b, a % b];
    }
    v = list[Number(p)] ?? fail("Index outside expansion");
    return { v, args, note: "[" + list.join(", ") + "]" };
  } else if (Object.hasOwn(expressions, k))
    v = expr(expressions[k], { a, b, m });
  else if (k === "Conditional") v = args[0] ? b : m;
  else if (k === "AND") v = Boolean(args[0] && args[1]);
  else if (k === "OR") v = Boolean(args[0] || args[1]);
  else if (k === "NOT") v = !args[0];
  else if (k === "NOR") v = !(args[0] || args[1]);
  else if (k === "Equality") v = a === b;
  else if (k === "Comparison") v = a < b;
  else v = args[0] ?? p;
  return { v, args };
}
export function make(
  kind: string,
  x: number,
  y: number,
  p = catalog[kind].initial,
  id = crypto.randomUUID() as string,
): Block {
  return {
    id,
    ...(kind === "Loop" ? { width: 670, height: 530, zIndex: -1 } : {}),
    type: "block",
    position: { x, y },
    data: { kind, p },
  };
}
export const initial = (): Graph => ({
  nodes: [
    ...["N", "e", "C"].map((p, i) => ({
      ...make("Challenge parameter", 0, i * 154, p, p),
      selected: !i,
    })),
    {
      ...make("Display value", 364, 107, "", "preview"),
      data: { kind: "Display value", p: "", archive: true },
    },
  ],
  edges: ["N", "e", "C"].map((p) => ({
    id: p + "-preview",
    source: p,
    target: "preview",
    targetHandle: p,
  })),
});
export const loopLimit = (input: string, conditional: boolean) =>
  input.trim() || (conditional ? "" : "8");
export const frame = (n: Block) => n.data.kind === "Loop";
// Project each dependency into the scope where its source is computed.
// A value entering a nested frame must be ready before that frame starts.
type Wire = Pick<Edge, "source" | "target" | "targetHandle" | "sourceHandle">;
function dependency(nodes: Map<string, Block>, edge: Wire) {
  const from = nodes.get(edge.source)!;
  let to = nodes.get(edge.target)!;
  // Feedback is delayed. Initialize the variable before its writer loop.
  if (edge.targetHandle === "update") {
    if (!from.parentId || edge.sourceHandle === "current")
      return "Connect an integer computed inside a loop to Update.";
    if (from.parentId === to.parentId) return;
    let owner = nodes.get(from.parentId)!;
    while (owner.parentId !== to.parentId) {
      if (!owner.parentId)
        return "Keep the variable in the writer loop or an enclosing scope.";
      owner = nodes.get(owner.parentId)!;
    }
    return { from: to, to: owner };
  }
  if (
    frame(to) &&
    edge.targetHandle !== "start" &&
    edge.targetHandle !== "exec"
  ) {
    if (from.parentId !== to.id || edge.sourceHandle === "current")
      return "Connect this port from inside the loop";
    return;
  }
  const current = edge.sourceHandle === "current";
  const scope = current ? from.id : from.parentId;
  while (to.parentId !== scope) {
    if (!to.parentId)
      return current
        ? "Current belongs inside its loop"
        : "Use the loop result to leave the frame";
    to = nodes.get(to.parentId)!;
  }
  if (current) return;
  return { from, to };
}
export function dependencies(g: Graph) {
  const nodes = new Map(g.nodes.map((n) => [n.id, n]));
  const inputs = new Map<string, Block[]>();
  for (const edge of g.edges) {
    const dep = dependency(nodes, edge);
    if (typeof dep === "string") fail(dep);
    if (dep) {
      const list = inputs.get(dep.to.id) ?? [];
      list.push(dep.from);
      inputs.set(dep.to.id, list);
    }
  }
  return inputs;
}
export function check(
  g: Graph,
  e: Pick<Edge, "source" | "target" | "targetHandle" | "sourceHandle">,
) {
  const a = g.nodes.find((n) => n.id === e.source),
    b = g.nodes.find((n) => n.id === e.target),
    p = e.targetHandle || "";
  if (!a || !b) return "Invalid ports";
  if (g.edges.some((x) => x.target === b.id && x.targetHandle === p))
    return b.data.kind === "Variable"
      ? "This Variable input is occupied. Disconnect it before replacing the wire."
      : "Disconnect the occupied input first";
  if (a.data.noResult && e.sourceHandle === "result")
    return "Restore Final result in the loop inspector first.";
  if (a === b) return "Use a block between loop ports";
  const control = controlOutputs(a.data.kind).includes(e.sourceHandle || "");
  if (control || p === "exec") {
    if (!control || p !== "exec")
      return "Connect white control triangles to each other";
    if (a.parentId !== b.parentId)
      return "Keep control wires in the same loop or connect the loop frame";
    if (isJump(b.data.kind) && !b.parentId)
      return "Place " + b.data.kind + " inside a loop";
  } else {
    if (
      (!ports(b.data).includes(p) &&
        !b.data.outputs?.some((o) => "in-" + o.id === p)) ||
      !catalog[a.data.kind].out
    )
      return "Invalid ports";
    if (inputType(p) !== "Any" && inputType(p) !== catalog[a.data.kind].out)
      return "Expected " + inputType(p) + " input";
    if (
      frame(a)
        ? !["current", "result"].includes(e.sourceHandle || "") &&
          !a.data.outputs?.some((o) => o.id === e.sourceHandle)
        : !!e.sourceHandle
    )
      return "Invalid output";
  }
  const dep = dependency(new Map(g.nodes.map((n) => [n.id, n])), e);
  if (typeof dep === "string" || !dep) return dep;
  const inputs = dependencies(g);
  const ancestors = new Set([dep.from.id]);
  for (const id of ancestors)
    for (const input of inputs.get(id) ?? []) ancestors.add(input.id);
  if (ancestors.has(dep.to.id)) return "Use a Loop frame for feedback";
}
export function validate(g: Graph) {
  const prior: Graph = { nodes: g.nodes, edges: [] };
  for (const e of g.edges) {
    const error = check(prior, e);
    if (error) return error;
    prior.edges.push(e);
  }
}
export function read(raw: string): Graph {
  let { nodes, edges } = JSON.parse(raw),
    g: Graph = { nodes: [], edges: [] };
  if (
    !Array.isArray(nodes) ||
    !Array.isArray(edges) ||
    nodes.length > 250 ||
    edges.length > 750
  )
    fail("Invalid graph size");
  for (let {
    id,
    parentId,
    width,
    height,
    position: { x, y },
    data: { kind, p, archive, minimum, value, operands, outputs, noResult },
  } of nodes) {
    if (
      typeof id !== "string" ||
      !/^[-\w]+$/.test(id) ||
      id in Object.prototype ||
      g.nodes.some((n) => n.id === id) ||
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Object.hasOwn(catalog, kind) ||
      typeof p !== "string" ||
      p.length > 256 ||
      (archive && kind !== "Display value") ||
      (kind === "Challenge parameter" && !["N", "e", "C"].includes(p))
    )
      fail("Invalid block");
    let n = make(kind, x, y, p, id);
    if (frame(n) && noResult === true) n.data.noResult = true;
    if (outputs !== undefined) {
      if (
        !frame(n) ||
        !Array.isArray(outputs) ||
        outputs.length > 250 ||
        outputs.some(
          (o) =>
            typeof o?.id !== "string" ||
            !/^out-[-\w]+$/.test(o.id) ||
            typeof o.name !== "string" ||
            o.name.length > 32,
        ) ||
        new Set(outputs.map((o) => o.id)).size !== outputs.length
      )
        fail("Invalid loop outputs");
      n.data.outputs = outputs;
    }
    if (operands !== undefined) {
      if (
        !acceptsOperands(n.data) ||
        !operands ||
        typeof operands !== "object" ||
        Array.isArray(operands) ||
        Object.entries(operands).some(
          ([port, v]) =>
            !ports(n.data).includes(port) ||
            typeof v !== "string" ||
            v.length > 256,
        )
      )
        fail("Invalid block inputs");
      n.data.operands = operands;
    }
    if (kind === "Variable" && value !== undefined) {
      if (typeof value !== "string" || value.length > 256)
        fail("Invalid variable value");
      n.data.value = value;
    }
    if (kind === "Random integer" && minimum !== undefined) {
      if (typeof minimum !== "string" || minimum.length > 256)
        fail("Invalid minimum");
      n.data.minimum = minimum;
    }
    if (parentId !== undefined) {
      if (
        typeof parentId !== "string" ||
        kind === "Submit answer" ||
        !g.nodes.some((x) => x.id === parentId && frame(x))
      )
        fail("Invalid loop membership");
      n.parentId = parentId;
    }
    if (frame(n) && Number.isFinite(width) && Number.isFinite(height)) {
      n.width = Math.max(500, width);
      n.height = Math.max(320, height);
    }
    n.data.archive = !!archive;
    g.nodes.push(n);
  }
  for (let { source, sourceHandle, target, targetHandle } of edges) {
    if (g.nodes.find((n) => n.id === target)?.data.kind === "Conditional") {
      if (targetHandle === "yes") targetHandle = "true";
      if (targetHandle === "no") targetHandle = "false";
    }
    let e = {
      source,
      sourceHandle,
      target,
      targetHandle,
      id: crypto.randomUUID(),
    };
    let err = check(g, e);
    if (err) fail(err);
    g.edges.push(e);
  }
  return g;
}
