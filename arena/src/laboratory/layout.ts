import { type Block, catalog, frame, ports } from "../engine/blocks";
type Point = { x: number; y: number };
function bounds(n: Block, all: Block[]) {
  let x = n.position.x,
    y = n.position.y,
    depth = 0;
  let parentId = n.parentId;
  while (parentId) {
    const parent = all.find((a) => a.id === parentId)!;
    x += parent.position.x;
    y += parent.position.y;
    depth++;
    parentId = parent.parentId;
  }
  return { x, y, depth };
}
export function descendants(nodes: Block[], ids: string[]) {
  const included = new Set(ids);
  for (const n of nodes)
    if (n.parentId && included.has(n.parentId)) included.add(n.id);
  return included;
}
export function place(n: Block, all: Block[], pointer?: Point) {
  if (n.data.kind === "Submit answer") return n;
  const { x, y } = bounds(n, all);
  const point = pointer ?? { x: x + (n.width ?? 224) / 2, y: y + 45 };
  const moving = descendants(all, [n.id]);
  const hit = all
    .filter((a) => frame(a) && !moving.has(a.id))
    .map((a) => ({ frame: a, ...bounds(a, all) }))
    .filter(
      (a) =>
        point.x > a.x &&
        point.x < a.x + a.frame.width! &&
        point.y > a.y &&
        point.y < a.y + a.frame.height!,
    )
    .sort((a, b) => b.depth - a.depth)[0];
  if (!hit) return { ...n, parentId: undefined, position: { x, y } };
  const container = hit.frame;
  const width = n.width ?? 224;
  const left = Math.max(
    125,
    Math.min(container.width! - width - 121, x - hit.x),
  );
  let top = Math.max(
    94,
    Math.min(container.height! - blockHeight(n) - 16, y - hit.y),
  );
  const siblings = all
    .filter(
      (a) =>
        a.id !== n.id &&
        a.parentId === container.id &&
        a.position.x < left + width + 20 &&
        left < a.position.x + (a.width ?? 224) + 20,
    )
    .sort((a, b) => a.position.y - b.position.y);
  for (const sibling of siblings) {
    const bottom = sibling.position.y + blockHeight(sibling) + 22;
    if (top < bottom && top + blockHeight(n) + 22 > sibling.position.y)
      top = bottom;
  }
  return { ...n, parentId: container.id, position: { x: left, y: top } };
}
function blockHeight(n: Block) {
  return (
    n.height ??
    n.measured?.height ??
    62 +
      (n.data.kind === "If / Else" ? 64 : 0) +
      41 * (ports(n.data).length + Number(!!catalog[n.data.kind].out))
  );
}
// React Flow requires parents first. Expand from the inside out so that
// every ancestor encloses the entire subtree, including both port rails.
export function contain(nodes: Block[]) {
  const ordered = [...nodes].sort(
    (a, b) => bounds(a, nodes).depth - bounds(b, nodes).depth,
  );
  const index = new Map(ordered.map((n) => [n.id, n]));
  for (let i = ordered.length - 1; i >= 0; i--) {
    const child = index.get(ordered[i].id)!;
    if (!child.parentId) continue;
    const parent = index.get(child.parentId)!;
    const height = Math.max(
      parent.height!,
      child.position.y + blockHeight(child) + 18,
    );
    const width = Math.max(
      parent.width!,
      child.position.x + (child.width ?? 224) + 121,
    );
    if (width !== parent.width || height !== parent.height)
      index.set(parent.id, { ...parent, width, height });
  }
  return ordered.map((n) => index.get(n.id)!);
}

// A library click has no drop target. Leave room for the handles on both sides.
export function placeOnClick(block: Block, nodes: Block[]) {
  if (block.parentId) return block;
  const roots = nodes.filter((n) => !n.parentId);
  const { x, y } = block.position;
  const gap = 48;
  const right = (n: Block) => n.position.x + (n.width ?? 224);
  const bottom = (n: Block) => n.position.y + (n.height ?? blockHeight(n));
  const overlaps = roots.some(
    (n) =>
      x < right(n) + gap &&
      right(block) + gap > n.position.x &&
      y < bottom(n) + gap &&
      bottom(block) + gap > n.position.y,
  );
  if (!overlaps) return block;
  return { ...block, position: { x: Math.max(...roots.map(right)) + gap, y } };
}
