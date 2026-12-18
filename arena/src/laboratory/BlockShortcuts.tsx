import { useState } from "react";
import { catalog } from "../engine/blocks";
import { defaults, keys, shortcutFor, matchesBlock } from "./shortcuts";
import { useWorkspace } from "./workspace";

export function BlockShortcuts() {
  const { bindings, setBindings, canUse } = useWorkspace();
  const [filter, setFilter] = useState("");
  const list = Object.keys(catalog)
    .filter(canUse)
    .filter((name) => matchesBlock(name, filter));
  function assign(name: string, key: string) {
    const next = { ...bindings };
    delete next[shortcutFor(bindings, name)];
    if (key) next[key] = name;
    setBindings(next);
  }
  return (
    <div className="bindings">
      <p>
        Press a key on the canvas to add a block. F, H and V control the canvas.
        Choose — to free a key.
      </p>
      <input
        autoFocus
        placeholder="Find a block…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <div className="binding-list">
        {list.map((name) => {
          const selected = shortcutFor(bindings, name);
          return (
            <label key={name}>
              {name}
              <select
                aria-label={name + " shortcut"}
                value={selected}
                onChange={(e) => assign(name, e.target.value)}
              >
                <option value="">—</option>
                {keys.map((key) => (
                  <option
                    key={key}
                    value={key}
                    disabled={!!bindings[key] && selected !== key}
                  >
                    {key.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
        {!list.length && <p>No matching blocks</p>}
      </div>
      <button onClick={() => setBindings(defaults)}>Restore defaults</button>
    </div>
  );
}
