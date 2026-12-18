import { Play } from "lucide-react";
import { byName } from "../platform/operations";
import { params, show, type State, type Value } from "../engine/math";
import { type Graph, type Result, type Data, fallbackInput } from "../engine/blocks";
export const labels: Record<string, string> = {
  N: "Public modulus",
  e: "Public exponent",
  C: "Ciphertext",
};
export function title(d: Data) {
  return d.kind === "Variable"
    ? "Variable · " + d.p
    : labels[d.p] && d.kind === "Challenge parameter"
      ? labels[d.p]
      : d.archive
        ? "Archive preview"
        : d.kind;
}
export function chart(s: State, small = false) {
  return (
    <div className="chart">
      {(small
        ? ["Probability"]
        : ["Probability", "Real amplitude", "Imaginary amplitude"]
      ).map((l, j) => (
        <div key={l}>
          {!small && <small>{l}</small>}
          <div className={"bars b" + j}>
            {s.map(([a, b], i) => {
              let v = j === 0 ? a * a + b * b : j === 1 ? a : b;
              return (
                <i
                  key={i}
                  title={"|" + i + "⟩ " + v.toFixed(5)}
                  style={{
                    height: Math.abs(v) * (j ? 50 : 100) + "%",
                    bottom: (j ? 50 + Math.min(v, 0) * 50 : 0) + "%",
                  }}
                />
              );
            })}
          </div>
          {!small && (
            <footer>
              |0⟩
              <span />|{s.length - 1}⟩
            </footer>
          )}
        </div>
      ))}
    </div>
  );
}
export function cipherPreview(kind: string, result?: Result) {
  const op = byName.get(kind);
  if (op?.source) {
    const value = op.run();
    return op.format?.(value) ?? show(value);
  }
  return op ? result?.note : undefined;
}
export function inputDisplay(
  graph: Graph,
  id: string,
  port: string,
  results: Record<string, Result>,
  arg?: Value,
) {
  const edge = graph.edges.find(
    (e) => e.target === id && e.targetHandle === port,
  );
  const src = graph.nodes.find((n) => n.id === edge?.source);
  return (
    (src && cipherPreview(src.data.kind, results[src.id])) ??
    show(arg ?? preview(graph, id, port, results))
  );
}
export function preview(
  graph: Graph,
  id: string,
  p: string,
  results: Record<string, Result>,
) {
  let edge = graph.edges.find((e) => e.target === id && e.targetHandle === p);
  let source = graph.nodes.find((n) => n.id === edge?.source);
  if (source && edge?.sourceHandle?.startsWith("out-"))
    return results[source.id]?.outputs?.[edge.sourceHandle];
  if (source)
    return source.data.kind === "Challenge parameter"
      ? params[source.data.p as keyof typeof params]
      : results[source.id]?.v;
  const target = graph.nodes.find((n) => n.id === id);
  if (target) return fallbackInput(target.data, p);
}
export const action = (
  name: string,
  Icon: typeof Play,
  fn: () => unknown,
  disabled = false,
) => (
  <button title={name} aria-label={name} disabled={disabled} onClick={fn}>
    <Icon />
  </button>
);
