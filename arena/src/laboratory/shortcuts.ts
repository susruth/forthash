import { catalog } from "../engine/blocks";

export type Bindings = Record<string, string>;
export const bindingKey = "quanta-block-shortcuts";
export const defaults: Bindings = { a: "Addition", s: "Subtraction" };
export const keys = [..."abcdefghijklmnopqrstuvwxyz0123456789"].filter(
  (key) => !"fhv".includes(key),
);

export function loadBindings(): Bindings {
  try {
    const json = localStorage.getItem(bindingKey);
    if (!json) return defaults;
    const parsed = JSON.parse(json);
    const result: Bindings = {};
    for (const key of keys) {
      const name = parsed[key];
      if (
        typeof name === "string" &&
        Object.hasOwn(catalog, name) &&
        !Object.values(result).includes(name)
      )
        result[key] = name;
    }
    return result;
  } catch {
    return defaults;
  }
}
export function shortcutFor(bindings: Bindings, name: string) {
  return Object.keys(bindings).find((key) => bindings[key] === name) ?? "";
}
export function matchesBlock(name: string, query: string) {
  const aliases = name.startsWith("φ")
    ? " phi(N) totient"
    : name.startsWith("Quantum period")
      ? " quantum period-finding simulator period finding"
      : "";
  return (name + aliases).toLowerCase().includes(query.trim().toLowerCase());
}
