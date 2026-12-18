import {
  frame,
  isJump,
  type Graph,
  type Block,
  type Result,
} from "./blocks.ts";

// Control edges share the data dependency graph, but never carry a value.
export function controlPlan(graph: Graph, inputs: Map<string, Block[]>) {
  const gates = new Map(
    graph.edges
      .filter((e) => e.targetHandle === "exec")
      .map((e) => [e.target, e]),
  );
  const children = new Map<string, Block[]>();
  for (const node of graph.nodes)
    if (node.parentId) {
      const group = children.get(node.parentId) ?? [];
      group.push(node);
      children.set(node.parentId, group);
    }
  const orders = new Map<string, Block[]>();
  function order(loop: Block) {
    const cached = orders.get(loop.id);
    if (cached) return cached;
    const list: Block[] = [],
      seen = new Set<string>();
    function sort(node: Block) {
      if (seen.has(node.id)) return;
      seen.add(node.id);
      for (const src of inputs.get(node.id) ?? []) sort(src);
      list.push(node);
    }
    const body = children.get(loop.id) ?? [];
    // Decide jumps before independent work, regardless of canvas insertion order.
    for (const node of body) if (node.data.kind === "Continue") sort(node);
    // Returning a value is part of exiting the loop. Resolve its producers before Break.
    for (const edge of graph.edges)
      if (edge.target === loop.id && edge.targetHandle?.startsWith("in-out-")) {
        const producer = body.find((n) => n.id === edge.source);
        if (producer) sort(producer);
      }
    for (const node of body) if (isJump(node.data.kind)) sort(node);
    for (const node of body) sort(node);
    orders.set(loop.id, list);
    return list;
  }
  function inactive(node: Block, out: Record<string, Result>) {
    const gate = gates.get(node.id);
    if (gate && out[gate.source]?.error) return true;
    if (
      gate &&
      gate.sourceHandle !== "then" &&
      out[gate.source]?.branch !== gate.sourceHandle
    )
      return true;
    return inputs.get(node.id)?.some((src) => out[src.id]?.skipped);
  }
  function skip(node: Block, out: Record<string, Result>) {
    out[node.id] = { skipped: true, note: "Skipped" };
    if (frame(node))
      for (const child of children.get(node.id) ?? []) skip(child, out);
  }
  return { order, skip, inactive };
}
