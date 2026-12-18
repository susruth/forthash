import { cipherType } from "../platform/operations";
import { outputSpacing } from "../engine/loopOutputs";
import { OutputPorts, RemoveOutput } from "./LoopOutputs";
import { ControlPorts } from "./ControlPorts";
import { useWorkspace } from "./workspace";
import { NodeResizer, Handle, Position, type NodeProps } from "@xyflow/react";
import { Check, MoreHorizontal, Blocks, Activity } from "lucide-react";
import { params, show } from "../engine/math";
import {
  type Block,
  catalog,
  colors,
  loopLimit,
  ports,
  portLabel,
  fallbackInput,
  inputType,
} from "../engine/blocks";
import {
  labels,
  title,
  preview,
  inputDisplay,
  cipherPreview,
  chart,
} from "./presentation";
function Card({ data: d, id, selected }: NodeProps<Block>) {
  const { results, graph, setGraph, setModal } = useWorkspace();
  function openMenu() {
    setGraph({
      ...graph,
      nodes: graph.nodes.map((n) => ({ ...n, selected: n.id === id })),
    });
    setModal("node");
  }
  const r = results[id],
    s = catalog[d.kind],
    param = d.kind === "Challenge parameter",
    v = param ? params[d.p as keyof typeof params] : r?.v;

  const wired = (port: string) =>
    graph.edges.some((e) => e.target === id && e.targetHandle === port);
  if (d.kind === "Loop") {
    const extra = (d.outputs?.length ?? 0) * outputSpacing;
    const nested = !!graph.nodes.find((n) => n.id === id)?.parentId;
    const conditional = !!wired("stop");
    const count = loopLimit(d.p, conditional);
    const mode = conditional
      ? count
        ? "Until true · max " + count
        : "Until true"
      : "Repeat × " + count;
    return (
      <div
        className={
          "frame " +
          (nested ? "nested-frame " : "") +
          (r?.skipped ? "skipped " : "") +
          (selected ? "chosen " : "") +
          (r?.error ? "bad" : "")
        }
      >
        <NodeResizer
          isVisible={selected}
          minWidth={500}
          minHeight={320 + extra}
          color="#2335d8"
        />
        <header>
          <s.icon />
          {nested ? "Inner loop" : "Loop"} <code className="mode">{mode}</code>
          <span />
          {r?.passes && (
            <code>
              {r.passes} {r.passes === 1 ? "pass" : "passes"}
              {r.args?.[2] ? " · stopped" : ""}
            </code>
          )}
          <button className="nodrag" title="Node actions" onClick={openMenu}>
            <MoreHorizontal />
          </button>
        </header>
        <div className="rail io">
          <Handle
            type="target"
            position={Position.Left}
            id="start"
            title="Optional integer from outside the frame"
          />
          Initial value{" "}
          <code>
            {show(
              r?.args?.[0] ??
                (wired("start") ? preview(graph, id, "start", results) : 0n),
            )}
          </code>
          <span />
          {!d.noResult && (
            <>
              Final result <code>{show(r?.v)}</code>
              <RemoveOutput id={id} />
              <Handle
                type="source"
                id="result"
                position={Position.Right}
                title="Last computed integer"
              />
            </>
          )}
        </div>
        <div className="inner">
          <div className="socket current">
            Current value
            <Handle
              type="source"
              position={Position.Right}
              id="current"
              title="Use as an input inside the loop"
            />
          </div>
          <div
            className="socket next"
            style={{ top: "calc(46% + " + extra * 0.54 + "px)" }}
          >
            <Handle
              type="target"
              position={Position.Left}
              id="next"
              title="Carry one integer to the next pass. Use + Result for additional outputs."
            />
            Next value
          </div>
        </div>
        <div
          className="socket stop"
          style={{ top: "calc(75% + " + extra * 0.25 + "px)" }}
        >
          <Handle
            type="target"
            position={Position.Left}
            id="stop"
            title="Finish after this pass if true"
          />
          Stop if true
        </div>
        <OutputPorts id={id} data={d} />
        {!graph.nodes.some((x) => x.parentId === id) && (
          <div className="dropmsg">
            <Blocks />
            Drop blocks here to repeat them
          </div>
        )}
        <ControlPorts id={id} kind={d.kind} />
        {r?.error && <aside>{r.error}</aside>}
      </div>
    );
  }
  return (
    <div
      className={
        "card " +
        (r && !r.busy && !r.error && !r.skipped ? "executed " : "") +
        (r?.skipped ? "skipped " : "") +
        (selected ? "selected " : "") +
        (r?.error ? "bad" : r?.busy ? "busy" : "")
      }
      style={{ "--tone": colors[s.g] } as React.CSSProperties}
    >
      <div className="module-strip" aria-hidden="true">
        <span className="module-sign">
          {["→", "±", "≡", "ψ", "∧", "↗", "ƒ", "↻"][s.g]}
        </span>
        <span>
          {["IN", "AR", "NT", "QT", "LC", "OUT", "AUX", "CT"][s.g]} ·{" "}
          {String(Object.keys(catalog).indexOf(s.name) + 1).padStart(2, "0")}
        </span>
        <span className="vent" />
        <span className="led" />
      </div>
      <header>
        <b>
          <s.icon size={17} />
        </b>
        <strong>{title(d)}</strong>
        {r?.skipped ? (
          <small>Skipped</small>
        ) : r?.busy ? (
          <Activity />
        ) : r && !r.error ? (
          <Check color="var(--mint)" />
        ) : null}
        <button className="nodrag" title="Node actions" onClick={openMenu}>
          <MoreHorizontal />
        </button>
      </header>
      {ports(d).map((p, i) => (
        <div
          className="port"
          key={p}
          data-signal={cipherType(d.kind, p) ?? inputType(p)}
        >
          <Handle
            type="target"
            id={p}
            position={Position.Left}
            title={
              p === "update"
                ? "Optional integer · stored at the end of the pass"
                : (cipherType(d.kind, p) ?? inputType(p)) +
                  (fallbackInput(d, p) !== undefined ? " · optional" : "")
            }
          />
          {d.archive ? labels[p] : portLabel(d, p)}
          <span />
          <code>
            {inputDisplay(graph, id, p, results, r?.args?.[i]) || "—"}
          </code>
        </div>
      ))}
      {s.out && (
        <div className="out" data-signal={cipherType(d.kind) ?? s.out}>
          {param ? (
            <em>{d.p}</em>
          ) : (
            <small>
              {d.kind === "Variable"
                ? "Stored value"
                : s.field && !r
                  ? d.p
                  : (cipherType(d.kind) ?? s.out)}
            </small>
          )}
          <code>{cipherPreview(d.kind, r) ?? show(v)}</code>
          <Handle
            type="source"
            position={Position.Right}
            title={cipherType(d.kind) ?? s.out}
          />
        </div>
      )}
      <ControlPorts id={id} kind={d.kind} />
      {Array.isArray(v) && chart(v, true)}
      {r?.error && <aside>{r.error}</aside>}
    </div>
  );
}
export const nodeTypes = { block: Card };
