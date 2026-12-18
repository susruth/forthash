import {
  Keyboard,
  PanelLeft,
  Search,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  GripVertical,
  X,
  Blocks,
  ArrowRight,
  FileText,
} from "lucide-react";
import { assignmentId } from "../platform/model";
import { matchesBlock, shortcutFor } from "./shortcuts";

import { catalog, groups, colors } from "../engine/blocks";
import { action } from "./presentation";
import { SidePanel } from "./SidePanel";
import { useWorkspace } from "./workspace";
// Keep optional challenge tools visible without exposing their names by default.
const libraryOrder = groups
  .map((_, i) => i)
  .sort(
    (a, b) =>
      Number(groups[b] === "Challenge helpers") -
      Number(groups[a] === "Challenge helpers"),
  );
export function Library() {
  const {
    quest,
    content,
    canUse,
    bindings,
    setLeftOpen,
    brief,
    setBrief,
    query,
    setQuery,
    opened,
    setOpened,
    setModal,
    hints,
    add,
  } = useWorkspace();
  return (
    <SidePanel side="left">
      <div className="tabs">
        <button
          className={brief ? "active" : ""}
          onClick={() => setBrief(true)}
        >
          <FileText />
          Brief
        </button>
        <button
          className={!brief ? "active" : ""}
          onClick={() => setBrief(false)}
        >
          <Blocks />
          Blocks
        </button>
        <span />
        {action("Collapse library", PanelLeft, () => setLeftOpen(false))}
      </div>
      {brief ? (
        <article>
          <small>
            {assignmentId(quest)} / {quest.concept}
          </small>
          <h2>{quest.title}</h2>
          <p>{quest.summary}</p>
          <small>Objective</small>
          <p>{content.objective}</p>
          <small>Public inputs</small>
          {Object.entries(content.parameters).map(([name, value]) => (
            <footer key={name}>
              {name}
              <span />
              <code>{value}</code>
            </footer>
          ))}
          <p className="warn">
            {content.guide ??
              "Fictional simulation with small educational parameters."}
          </p>
          <button className="run" onClick={() => setBrief(false)}>
            Open blocks <ArrowRight />
          </button>
        </article>
      ) : (
        <>
          <div className="search">
            <Search />
            <input
              placeholder="Search blocks…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {action("Block shortcuts", Keyboard, () => setModal("shortcuts"))}
            {query && action("Clear", X, () => setQuery(""))}
          </div>
          <div className="library">
            {libraryOrder.map((i) => {
              const name = groups[i];
              let list = Object.values(catalog).filter(
                  (b) =>
                    canUse(b.name) &&
                    b.g === i &&
                    matchesBlock(b.name + " " + name, query),
                ),
                open = query || opened.includes(i);
              return (
                list.length > 0 && (
                  <div
                    className="group"
                    key={name}
                    style={{ "--tone": colors[i] } as React.CSSProperties}
                  >
                    <button
                      onClick={() =>
                        setOpened(
                          open ? opened.filter((x) => x !== i) : [...opened, i],
                        )
                      }
                    >
                      {open ? <ChevronDown /> : <ChevronRight />}
                      <i />
                      {name}
                      <span />
                      <code>{list.length}</code>
                    </button>
                    {open &&
                      list.map((b) => (
                        <button
                          className="item"
                          key={b.name}
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData("block", b.name)
                          }
                          onClick={() => add(b.name)}
                        >
                          <b>
                            <b.icon />
                          </b>
                          {b.name}
                          <span />
                          {shortcutFor(bindings, b.name) && (
                            <kbd aria-hidden="true">
                              {shortcutFor(bindings, b.name).toUpperCase()}
                            </kbd>
                          )}
                          <GripVertical />
                        </button>
                      ))}
                  </div>
                )
              );
            })}
            {!Object.values(catalog).some(
              (b) =>
                canUse(b.name) &&
                matchesBlock(b.name + " " + groups[b.g], query),
            ) && <p>No matching blocks</p>}
          </div>
        </>
      )}
      <button className="hint" onClick={() => setModal("hints")}>
        <Lightbulb />
        Hints
        <span />
        <code>
          {hints}/{content.hints.length}
        </code>
        <ChevronRight />
      </button>
    </SidePanel>
  );
}
