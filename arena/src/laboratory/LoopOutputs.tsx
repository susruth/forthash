import { useLayoutEffect } from "react";
import { Handle, Position, useUpdateNodeInternals } from "@xyflow/react";
import { Plus, X } from "lucide-react";
import { type Block, type Data, type LoopOutput } from "../engine/blocks";
import { newOutput, withOutputs, outputSpacing } from "../engine/loopOutputs";
import { show } from "../engine/math";
import { useWorkspace } from "./workspace";
import { contain } from "./layout";

export function RemoveOutput({
  id,
  output,
}: {
  id: string;
  output?: LoopOutput;
}) {
  const { graph, change, busy } = useWorkspace();
  const handle = output?.id ?? "result";
  function remove() {
    change({
      nodes: graph.nodes.map((n) => {
        if (n.id !== id) return n;
        if (output)
          return withOutputs(
            n,
            (n.data.outputs ?? []).filter((o) => o.id !== handle),
          );
        return { ...n, data: { ...n.data, noResult: true } };
      }),
      edges: graph.edges.filter(
        (e) =>
          !(e.source === id && e.sourceHandle === handle) &&
          !(e.target === id && e.targetHandle === "in-" + handle),
      ),
    });
  }
  return (
    <button
      className="remove-output nodrag"
      title={"Remove " + (output?.name ?? "Final result")}
      disabled={busy}
      onClick={(e) => {
        e.stopPropagation();
        remove();
      }}
    >
      <X size={14} />
    </button>
  );
}

export function OutputPorts({ id, data }: { id: string; data: Data }) {
  const { results } = useWorkspace();
  const update = useUpdateNodeInternals();
  const outputs = data.outputs ?? [];
  const ids = outputs.map((o) => o.id).join(",");
  useLayoutEffect(() => {
    update(id);
  }, [id, ids, data.noResult, update]);
  return (
    <>
      <div className="socket add-result">
        <Handle
          type="target"
          id="add-result"
          position={Position.Left}
          title="Drop an integer here to create a separate loop result"
        />
        <Plus /> Result
      </div>
      {outputs.map((o, i) => (
        <div
          key={o.id}
          className="socket named-output"
          style={{ top: 106 + (i + 1) * outputSpacing }}
        >
          <Handle
            type="target"
            id={"in-" + o.id}
            position={Position.Left}
            title={"Inside · " + o.name}
          />
          <RemoveOutput id={id} output={o} />
          <span>{o.name || "Output"}</span>
          <code>{show(results[id]?.outputs?.[o.id])}</code>
          <Handle
            type="source"
            id={o.id}
            position={Position.Right}
            title={"Outside · " + o.name}
          />
        </div>
      ))}
    </>
  );
}

export function LoopOutputs({ loop }: { loop: Block }) {
  const { graph, change, busy, results } = useWorkspace();
  const outputs = loop.data.outputs ?? [];
  function edit(list: LoopOutput[]) {
    change({
      nodes: contain(
        graph.nodes.map((n) => (n.id === loop.id ? withOutputs(n, list) : n)),
      ),
      edges: graph.edges,
    });
  }
  return (
    <article className="loop-outputs">
      <small>Loop outputs</small>
      {loop.data.noResult ? (
        <button
          className="run"
          disabled={busy}
          onClick={() =>
            change({
              ...graph,
              nodes: graph.nodes.map((n) =>
                n.id === loop.id
                  ? { ...n, data: { ...n.data, noResult: false } }
                  : n,
              ),
            })
          }
        >
          <Plus /> Restore Final result
        </button>
      ) : (
        <footer>
          Final result
          <span />
          <RemoveOutput id={loop.id} />
        </footer>
      )}
      {outputs.map((o, i) => (
        <footer key={o.id}>
          <input
            aria-label={"Output name " + (i + 1)}
            maxLength={32}
            disabled={busy}
            value={o.name}
            onChange={(e) =>
              edit(
                outputs.map((item) =>
                  item.id === o.id ? { ...item, name: e.target.value } : item,
                ),
              )
            }
          />
          <code>{show(results[loop.id]?.outputs?.[o.id])}</code>
          <RemoveOutput id={loop.id} output={o} />
        </footer>
      ))}
      <button
        className="run"
        disabled={busy || outputs.length >= 250}
        onClick={() => edit([...outputs, newOutput(loop)])}
      >
        <Plus />
        Add output
      </button>
      <p>
        Outputs are optional when updating a Variable. Removing an output
        disconnects its wires. Next value still carries data between passes.
      </p>
    </article>
  );
}
