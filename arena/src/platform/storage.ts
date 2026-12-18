import type { Profile, Quest } from "./model.ts";
import { read, type Graph } from "../engine/blocks.ts";
const profilesKey = "veil:accounts",
  activeKey = "veil:active";
export function identities(): Profile[] {
  try {
    const data = JSON.parse(localStorage.getItem(profilesKey) ?? "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
export function save(p: Profile) {
  const rows = identities().filter((x) => x.id !== p.id);
  localStorage.setItem(profilesKey, JSON.stringify([p, ...rows]));
}
export function current() {
  return identities().find((p) => p.id === localStorage.getItem(activeKey));
}
export function login(id?: string) {
  if (id) localStorage.setItem(activeKey, id);
  else localStorage.removeItem(activeKey);
}
export function circuitKey(p: Profile, q: Quest) {
  return "veil:graph:" + p.id + ":" + q.id;
}
export function allowed(q: Quest, kind: string) {
  return (
    !!q.content &&
    (q.content.blocks.includes(kind) || q.content.helpers.includes(kind))
  );
}
export function importCircuit(q: Quest, raw: string) {
  const g = read(raw);
  if (
    g.nodes.some(
      (n) => !allowed(q, n.data.kind) || (n.data.archive && q.id !== "rsa"),
    )
  )
    throw Error("This flow uses blocks outside this assignment.");
  return g;
}
export function readCircuit(key: string, q: Quest) {
  try {
    const raw =
      localStorage.getItem(key) ??
      (q.id === "rsa" ? localStorage.getItem("quanta-v1") : null);
    if (raw) {
      const graph = importCircuit(q, raw);
      if (graph.nodes[0]) graph.nodes[0].selected = true;
      return graph;
    }
  } catch {}
  return q.content!.initial();
}
export function saveCircuit(key: string, g: Graph) {
  localStorage.setItem(key, JSON.stringify(g));
}
