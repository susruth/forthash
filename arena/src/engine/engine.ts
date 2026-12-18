import { periodBlock } from "./challengeHelpers.ts";
import type { Validation } from "../platform/model.ts";
import { byName } from "../platform/operations.ts";
import { variableUpdates } from "./variableUpdates.ts";
import { controlPlan } from "./control.ts";
import {
  type Graph,
  type Block,
  type Result,
  compute,
  ports,
  frame,
  loopLimit,
  fallbackInput,
  inputType,
  dependencies,
  isJump,
} from "./blocks.ts";
import { params, power, expr, fail, show, type Value } from "./math.ts";

// Evidence travels with executed values, including the value carried across iterations.
type Sample = {
  value: Value;
  proof: Set<string>;
  alternates?: Value[];
  factor?: bigint;
};
const sample = (value: Value, ...tags: string[]): Sample => ({
  value,
  proof: new Set(tags),
});
function trace(n: Block, inputs: Sample[], v: Value): Sample {
  const k = n.data.kind,
    [a, b, m] = inputs;
  if (byName.has(k))
    return sample(v, k, ...inputs.flatMap((x) => [...x.proof]));
  if (k === "Random integer") return sample(v);
  if (k === "Challenge parameter") return sample(v, n.data.p);
  if (k === periodBlock) {
    // Reuse the verifier's alternate-sample check for an idealized measurement.
    return {
      ...sample(v, "N", "spectrum"),
      alternates: [2n, 4n, 6n].filter((x) => x !== v),
    };
  }
  if (k === "Quantum register") return sample(v, "register");
  if (k === "Hadamard" && a.proof.has("register"))
    return sample(v, "register", "mixed");
  if (k === "Educational function oracle" && a.proof.has("mixed"))
    return sample(v, "oracle");
  if (k.includes("Fourier") && a.proof.has("oracle"))
    return sample(v, "spectrum");
  if (k === "Measurement") {
    const measurement = sample(v);
    if (a.proof.has("spectrum") && Array.isArray(a.value)) {
      measurement.alternates = a.value
        .flatMap(([x, y], i) =>
          x * x + y * y > 1e-10 && BigInt(i) !== v ? [BigInt(i)] : [],
        )
        .slice(0, 3);
    }
    return measurement;
  }
  if (k === "Conditional") {
    const chosen = a.value ? b : m;
    return {
      ...chosen,
      alternates:
        a.alternates?.map((x, i) => {
          const branch = x ? b : m;
          return branch.alternates?.[i] ?? branch.value;
        }) ?? chosen.alternates,
    };
  }
  if (k === "Variable" || k === "Submit answer") return a;
  if ((k === "Multiplication" && v === 0n) || (k === "Subtraction" && a === b))
    return sample(v);
  const proof = new Set(
    inputs.flatMap((i) => [...i.proof].filter((t) => t !== "decoded")),
  );
  // Probe other possible samples through the same arithmetic. This rejects
  // decorative measurements cancelled out before reaching the number theory.
  const result: Sample = { value: v, proof };
  const size = Math.max(0, ...inputs.map((x) => x.alternates?.length ?? 0));
  if (size)
    result.alternates = Array.from({ length: size }, (_, i) => {
      try {
        return (
          compute(
            n.data,
            inputs.map((x) => x.alternates?.[i] ?? x.value),
          ).v ?? v
        );
      } catch {
        return v;
      }
    });
  result.factor = inputs.find((x) => x.factor)?.factor;
  if (
    k === "GCD" &&
    typeof v === "bigint" &&
    v > 1n &&
    v < params.N &&
    params.N % v === 0n &&
    ((a.value === params.N && a.proof.has("N")) ||
      (b.value === params.N && b.proof.has("N"))) &&
    result.alternates?.some((x) => x !== v)
  )
    result.factor = v;
  if (
    k === "Modular inverse" &&
    a.value === params.e &&
    a.proof.has("e") &&
    b.factor &&
    typeof v === "bigint"
  ) {
    const product = params.e * v - 1n;
    if (
      product % (b.factor - 1n) === 0n &&
      product % (params.N / b.factor - 1n) === 0n
    )
      proof.add("key");
  }
  if (
    k === "Modular exponentiation" &&
    a.value === params.C &&
    a.proof.has("C") &&
    b.proof.has("key") &&
    m.value === params.N &&
    m.proof.has("N")
  )
    proof.add("decoded");
  return result;
}
export async function execute(
  g: Graph,
  id?: string,
  update: (o: Record<string, Result>) => void = () => {},
  log: (n: Block, z: Result) => void = () => {},
  delay = 0,
  signal?: AbortSignal,
  validation?: Validation,
) {
  const nodes = new Map(g.nodes.map((n) => [n.id, n])),
    sources = new Map(g.edges.map((e) => [e.target + ":" + e.targetHandle, e]));
  const values = new Map<string, Sample>(),
    out: Record<string, Result> = {},
    seen = new Set<string>();
  const inputs = dependencies(g);
  const { targets, local } = variableUpdates(g, inputs);
  const control = controlPlan(g, inputs);
  const changed = new Set<Block>();
  let passes = 0;
  const tick = async (ms: number) => {
    update({ ...out });
    // Yield for cancellation even when animation delays are disabled.
    if (ms || signal) await new Promise((r) => setTimeout(r, ms));
    signal?.throwIfAborted();
  };
  const source = (n: Block, p: string) =>
    nodes.get(sources.get(n.id + ":" + p)?.source || "");
  function read(n: Block, p: string) {
    const src = source(n, p);
    if (!src) {
      const fallback = fallbackInput(n.data, p);
      if (fallback === undefined) fail("Connect input " + p);
      const expression = fallback.trim();
      if (!expression) fail("Enter a value or connect input " + p);
      if (inputType(p) === "Boolean") {
        if (expression !== "true" && expression !== "false")
          fail("Choose true or false, or connect a Boolean.");
        return sample(expression === "true");
      }
      try {
        const value = expr(expression);
        return Object.hasOwn(params, expression)
          ? sample(value, expression)
          : sample(value);
      } catch (error) {
        fail("Input " + p + " · " + (error as Error).message);
      }
    }
    const handle = sources.get(n.id + ":" + p)?.sourceHandle;
    if (handle?.startsWith("out-")) {
      const result = values.get(src.id + ":" + handle);
      if (!result)
        fail(
          "No final value for " +
            src.data.outputs?.find((o) => o.id === handle)?.name +
            ". Check the loop output wire and branch.",
        );
      return result;
    }
    return values.get(src.id) ?? fail("Upstream error");
  }
  function evaluate(n: Block) {
    const args = ports(n.data)
      .filter((p) => p !== "update")
      .map((p) => read(n, p));
    if (n.data.kind === "If / Else") {
      const condition = args[0].value;
      return {
        args: [condition],
        branch: condition ? "onTrue" : "onFalse",
        note: condition ? "True branch" : "False branch",
      };
    }
    const z = compute(
      n.data,
      args.map((i) => i.value),
    );
    if (
      (n.data.kind === "Submit answer" || n.data.kind === "Display value") &&
      !n.data.archive
    ) {
      const input = source(n, ports(n.data)[0]);
      if (input && byName.has(input.data.kind)) z.note = out[input.id]?.note;
    }
    if (z.v !== undefined) values.set(n.id, trace(n, args, z.v));
    return z;
  }
  async function loop(n: Block): Promise<Result> {
    const conditional = !!source(n, "stop");
    const limit = loopLimit(n.data.p, conditional);
    const count = limit ? expr(limit) : undefined;
    if (count !== undefined && count < 1n)
      fail("Maximum passes must be positive");
    const order = control.order(n);
    const updates = targets.get(n.id) ?? [];
    const localState = new Map<string, { sample: Sample; result: Result }>();
    const next = source(n, "next");
    const outputs = n.data.outputs ?? [];
    for (const o of outputs) values.delete(n.id + ":" + o.id);
    if (
      !n.data.noResult &&
      !next &&
      !updates.length &&
      !outputs.some((o) => source(n, "in-" + o.id)) &&
      !order.some((c) => isJump(c.data.kind))
    )
      fail("Connect an integer from inside the loop to Next value.");
    const start = source(n, "start");

    const initial = start ? read(n, "start") : sample(0n);
    let current = initial;
    const history: string[] = [];
    let continued = false;
    for (let i = 1; count === undefined || i <= Number(count); i++) {
      values.set(n.id, current);
      let jump = "";
      for (const c of order) {
        values.delete(c.id);
        if (jump || control.inactive(c, out)) {
          control.skip(c, out);
          continue;
        }
        try {
          if (isJump(c.data.kind)) {
            if (!source(c, "exec"))
              fail("Connect a control triangle to " + c.data.kind);
            jump = c.data.kind;
            if (source(c, "carry") || c.data.operands?.carry?.trim())
              current = read(c, "carry");
            out[c.id] = { note: jump, args: [current.value] };
            continue;
          }
          const stored = localState.get(c.id);
          if (stored) {
            values.set(c.id, stored.sample);
            out[c.id] = stored.result;
            continue;
          }
          const z: Result = frame(c) ? await loop(c) : evaluate(c);
          if (local.has(c.id))
            localState.set(c.id, { sample: values.get(c.id)!, result: z });
          if (c.data.kind === "Random integer") {
            const history = i === 1 ? [] : (out[c.id]?.history ?? []);
            if (history.length === 100) history.shift();
            history.push(i + " → " + show(z.v));
            z.history = history;
            z.passes = i;
          }
          out[c.id] = z;
        } catch (e) {
          out[c.id] = { error: (e as Error).message };
          throw Error(
            "Iteration " + i + " · " + c.data.kind + " · " + out[c.id].error,
          );
        }
      }
      if (!jump && next && !out[next.id]?.skipped) current = read(n, "next");
      continued = jump === "Continue";
      const stop =
        jump === "Break" ||
        (!jump &&
          conditional &&
          !out[source(n, "stop")!.id]?.skipped &&
          read(n, "stop").value === true);
      // Snapshot every write before changing any stored value.
      const pending = updates.flatMap((variable) => {
        const writer = source(variable, "update")!;
        if (out[writer.id]?.skipped || out[variable.id]?.skipped) return [];
        return [{ variable, value: read(variable, "update") }];
      });
      for (const { variable, value } of pending) {
        const previous = out[variable.id];
        values.set(variable.id, value);
        if (!variable.parentId) changed.add(variable);
        out[variable.id] = {
          ...previous,
          args: [previous.args![0], value.value],
          v: value.value,
        };
        if (local.has(variable.id))
          localState.set(variable.id, {
            sample: value,
            result: out[variable.id],
          });
      }
      if (history.length === 100) history.shift();
      history.push(
        i +
          " → " +
          show(current.value) +
          (jump ? " · " + jump : stop ? " · stopped" : ""),
      );
      out[n.id] = {
        busy: true,
        v: n.data.noResult ? undefined : current.value,
        args: [initial.value, current.value, stop],
        history,
        passes: i,
      };
      // Share animation pacing across all depths, including single-pass inner loops.
      passes++;
      if (passes <= 5 || passes % 32 === 0 || (!n.parentId && stop))
        await tick(Math.min(delay, passes <= 5 ? 85 : 8));
      if (stop) break;
    }
    // Publish a single snapshot. Never reuse a skipped value from an earlier pass.
    if (continued && outputs.length)
      fail("Pass limit reached on Continue. No named outputs were returned.");
    const returned: Record<string, Value> = {};
    for (const o of outputs) {
      const port = "in-" + o.id;
      const src = source(n, port);
      if (!src || out[src.id]?.skipped) continue;
      const value = read(n, port);
      values.set(n.id + ":" + o.id, value);
      returned[o.id] = value.value;
    }
    if (n.data.noResult) values.delete(n.id);
    else values.set(n.id, current);
    return {
      outputs: returned,
      ...out[n.id],
      busy: false,
      note:
        out[n.id].passes +
        (out[n.id].passes === 1 ? " iteration" : " iterations") +
        (n.data.noResult ? "" : " → " + show(current.value)),
    };
  }
  async function visit(n: Block): Promise<void> {
    if (n.parentId) return visit(nodes.get(n.parentId)!);
    if (seen.has(n.id)) return;
    seen.add(n.id);
    try {
      for (const src of inputs.get(n.id) ?? []) await visit(src);
      if (control.inactive(n, out)) control.skip(n, out);
      else if (isJump(n.data.kind))
        fail("Place " + n.data.kind + " inside a loop");
      else if (frame(n)) out[n.id] = await loop(n);
      else {
        out[n.id] = { busy: true };
        await tick(delay);
        out[n.id] = evaluate(n);
      }
    } catch (e) {
      signal?.throwIfAborted();
      values.delete(n.id);
      out[n.id] = { error: (e as Error).message };
    }
    log(n, out[n.id]);
    for (const variable of changed) log(variable, out[variable.id]);
    changed.clear();
    update({ ...out });
  }
  for (const n of g.nodes) if (!id || n.id === id) await visit(n);
  const sinks = g.nodes.filter((n) => n.data.kind === "Submit answer");
  const answer = sinks.length === 1 ? values.get(sinks[0].id) : undefined;
  const errors = Object.values(out).filter((z) => z.error).length;
  const feedback =
    sinks.length !== 1
      ? "Connect exactly one Submit answer block."
      : errors
        ? "Resolve execution errors before submitting."
        : validation
          ? !answer ||
            ![validation.operation, ...validation.required].every((k) =>
              answer.proof.has(k),
            )
            ? "Connect the public inputs to the calculation that reaches Submit answer."
            : answer.value !== validation.expected
              ? "The result does not match the hidden message. Check the input order."
              : ""
          : !answer?.proof.has("decoded")
            ? "The executed math behind your answer does not demonstrate the required method."
            : typeof answer.value !== "bigint" ||
                answer.value < 0n ||
                answer.value > 9999n ||
                power(answer.value, params.e, params.N) !== params.C
              ? "The computed code did not match the archive."
              : "";
  return { out, errors, feedback };
}
