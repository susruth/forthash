import type { Connection } from "@xyflow/react";
import {
  type Block,
  type Graph,
  type LoopOutput,
  check,
  frame,
} from "./blocks.ts";

export const outputSpacing = 38;
export function newOutput(loop: Block, suggestion?: string): LoopOutput {
  const outputs = loop.data.outputs ?? [];
  let name = suggestion?.trim().slice(0, 32);
  if (!name || outputs.some((o) => o.name === name)) {
    let i = 1;
    while (outputs.some((o) => o.name === "Output " + i)) i++;
    name = "Output " + i;
  }
  return { id: "out-" + crypto.randomUUID(), name };
}
export function withOutputs(loop: Block, outputs: LoopOutput[]): Block {
  return {
    ...loop,
    data: { ...loop.data, outputs },
    height: Math.max(loop.height!, 320 + outputs.length * outputSpacing),
  };
}

// Route an outward wire through a named result at each crossed loop boundary.
// Work on a draft so invalid connections never leave half-connected ports.
export function connect(graph: Graph, wire: Connection): Graph | string {
  const draft = { nodes: [...graph.nodes], edges: [...graph.edges] };
  function append(e: Connection) {
    const error = check(draft, e);
    if (error) return error;
    draft.edges.push({ ...e, id: crypto.randomUUID() });
  }
  let { source, sourceHandle, target, targetHandle } = wire;
  const byId = (id: string) => draft.nodes.find((n) => n.id === id);
  const dest = byId(target);
  if (!dest) return "Unknown target";
  const scopes = new Set<string>();
  if (frame(dest) && targetHandle !== "start") scopes.add(dest.id);
  for (let parent = dest.parentId; parent; parent = byId(parent)?.parentId)
    scopes.add(parent);
  let parent = byId(source)?.parentId;
  while (
    parent &&
    !scopes.has(parent) &&
    targetHandle !== "exec" &&
    targetHandle !== "update" &&
    sourceHandle !== "current"
  ) {
    const loop = byId(parent)!;
    const existing = draft.edges.find(
      (e) =>
        e.source === source &&
        e.sourceHandle == sourceHandle &&
        e.target === parent &&
        e.targetHandle?.startsWith("in-out-"),
    );
    let id = existing?.targetHandle?.slice(3);
    if (!id) {
      const outputs = loop.data.outputs ?? [];
      if (outputs.length >= 250) return "Too many loop outputs";
      const output = newOutput(
        loop,
        dest.data.kind === "Variable" ? dest.data.p : undefined,
      );
      draft.nodes[draft.nodes.indexOf(loop)] = withOutputs(loop, [
        ...outputs,
        output,
      ]);
      id = output.id;
      const error = append({
        source,
        sourceHandle,
        target: parent,
        targetHandle: "in-" + id,
      });
      if (error) return error;
    }
    source = parent;
    sourceHandle = id;
    parent = loop.parentId;
  }
  // "+ Result" is a permanent drop target, never an actual stored edge.
  // If a result socket is already used, preserve it and allocate another.
  if (frame(dest) && targetHandle) {
    const occupied = draft.edges.find(
      (e) => e.target === target && e.targetHandle === targetHandle,
    );
    const overflow =
      occupied &&
      (targetHandle === "next" || targetHandle.startsWith("in-out-"));
    if (targetHandle === "add-result" || overflow) {
      if (occupied?.source === source && occupied.sourceHandle == sourceHandle)
        return "This value is already connected here.";
      const outputs = dest.data.outputs ?? [];
      if (outputs.length >= 250) return "Too many loop outputs";
      const input = byId(source);
      const output = newOutput(
        dest,
        input?.data.kind === "Variable" ? input.data.p : undefined,
      );
      draft.nodes[draft.nodes.indexOf(dest)] = withOutputs(dest, [
        ...outputs,
        output,
      ]);
      targetHandle = "in-" + output.id;
    }
  }
  return append({ source, sourceHandle, target, targetHandle }) ?? draft;
}
