import type { Block, Graph } from "./blocks.ts";

// A writer publishes once per pass of its nearest enclosing loop. A reader
// outside that loop sees the final value unless it helps initialize the loop.
export function variableUpdates(graph: Graph, inputs: Map<string, Block[]>) {
  const nodes = new Map(graph.nodes.map((n) => [n.id, n]));
  const targets = new Map<string, Block[]>();
  const local = new Set<string>();
  function dependsOn(
    node: Block,
    id: string,
    seen = new Set<string>(),
  ): boolean {
    if (node.id === id) return true;
    if (seen.has(node.id)) return false;
    seen.add(node.id);
    return (
      inputs.get(node.id)?.some((src) => dependsOn(src, id, seen)) ?? false
    );
  }
  for (const edge of graph.edges) {
    if (edge.targetHandle !== "update") continue;
    const variable = nodes.get(edge.target)!;
    const loopId = nodes.get(edge.source)!.parentId!;
    const group = targets.get(loopId) ?? [];
    group.push(variable);
    targets.set(loopId, group);
    if (loopId === variable.parentId) {
      local.add(variable.id);
      continue;
    }
    let owner = nodes.get(loopId)!;
    while (owner.parentId !== variable.parentId)
      owner = nodes.get(owner.parentId!)!;
    for (const [id, deps] of inputs) {
      if (
        deps.includes(variable) &&
        !dependsOn(owner, id) &&
        !deps.includes(owner)
      )
        deps.push(owner);
    }
  }
  return { targets, local };
}
