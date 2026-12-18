import { bindingKey, loadBindings } from "./shortcuts";
import { place, contain, descendants, placeOnClick } from "./layout";
import { useRef, useState, useContext, useEffect, createContext } from "react";
import { useReactFlow } from "@xyflow/react";
import { type Graph, type Block, make, frame } from "../engine/blocks";

import { useExecution } from "./useExecution";
import { allowed, readCircuit, saveCircuit } from "../platform/storage";
import type { Quest } from "../platform/model";
export interface EditorSession {
  quest: Quest;
  storageKey: string;
  onComplete?: (g: Graph, mastered: boolean) => void;
  onLesson?: () => void;
  onMap?: () => void;
}
function isCollapsed(panel: string) {
  try {
    return localStorage.getItem("quanta-collapsed-" + panel) === "true";
  } catch {
    return false;
  }
}
function useWorkspaceState(session: EditorSession) {
  const { quest, storageKey: key } = session;
  const content = quest.content!;
  const canUse = (kind: string) => allowed(quest, kind);
  const [bindings, setBindings] = useState(loadBindings);
  useEffect(() => {
    try {
      localStorage.setItem(bindingKey, JSON.stringify(bindings));
    } catch {
      print("Unable to save shortcuts", "Error");
    }
  }, [bindings]);
  const [graph, setGraph] = useState(() => readCircuit(key, quest)),
    [left, setLeftOpen] = useState(true),
    [right, setRightOpen] = useState(
      () => innerWidth > 1080 && !isCollapsed("inspector"),
    ),
    [brief, setBrief] = useState(true),
    [query, setQuery] = useState(""),
    [opened, setOpened] = useState(quest.id === "rsa" ? [0, 1] : [0, 5, 6, 7]),
    [height, setHeight] = useState(() => (isCollapsed("console") ? 40 : 154)),
    [hand, setPanMode] = useState(false),
    [modal, setModal] = useState(""),
    [hints, setHints] = useState(() => {
      try {
        return Math.max(
          0,
          Math.min(
            content.hints.length,
            Number(localStorage.getItem(key + ":hints")) || 0,
          ),
        );
      } catch {
        return 0;
      }
    });
  useEffect(() => {
    try {
      localStorage.setItem(key + ":hints", String(hints));
    } catch {
      print("Unable to save hint history.", "Error");
    }
  }, [hints, key]);
  useEffect(() => {
    try {
      if (innerWidth > 1080)
        localStorage.setItem("quanta-collapsed-inspector", String(!right));
      localStorage.setItem("quanta-collapsed-console", String(height === 40));
    } catch {}
  }, [right, height]);
  const rf = useReactFlow<Block>(),
    past = useRef<Graph[]>([]),
    future = useRef<Graph[]>([]),
    file = useRef<HTMLInputElement>(null),
    [logs, setLogs] = useState<string[][]>([]);
  function print(msg: string, type = "Info") {
    setLogs((a) => [
      ...a.slice(-299),
      [new Date().toTimeString().slice(0, 8), type, msg],
    ]);
  }
  useEffect(() => {
    print(quest.title + " loaded.");
    print(content.objective, "Objective");
  }, []);

  const {
    busy,
    results,
    setResults,
    feedback,
    done,
    setDone,
    running,
    run,
    setFeedback,
  } = useExecution(
    graph,
    print,
    setModal,
    content.validation,
    session.onComplete,
    hints === 0,
  );

  useEffect(() => {
    try {
      saveCircuit(key, graph);
    } catch {
      print("Unable to save locally", "Error");
    }
  }, [graph]);
  useEffect(() => {
    const m = matchMedia("(max-width: 900px)");
    function narrow() {
      if (m.matches) {
        setLeftOpen(false);
        setRightOpen(false);
      }
      fit();
    }
    m.addEventListener("change", narrow);
    return () => m.removeEventListener("change", narrow);
  }, []);
  const selected = graph.nodes.filter((n) => n.selected),
    node = selected.at(-1);
  function snapshot() {
    past.current = [...past.current.slice(-60), graph];
    future.current = [];
  }
  function change(next: Graph) {
    if (busy) return;
    snapshot();
    setDone(false);
    setGraph(next);
    setResults({});
  }
  function history(redo = false) {
    if (busy) return;
    let [a, b] = redo ? [future, past] : [past, future],
      n = a.current.pop();
    if (n) {
      b.current.push(graph);
      setDone(false);
      setGraph(n);
      setResults({});
    }
  }
  function fit() {
    setTimeout(() => rf.fitView({ duration: 220 }), 90);
  }
  function deleteItems(nodeIds: string[], edgeIds: string[]) {
    const nodesToDelete = descendants(graph.nodes, nodeIds);
    const edgesToDelete = new Set(edgeIds);
    if (!nodesToDelete.size && !edgesToDelete.size) return;
    change({
      nodes: graph.nodes.filter((n) => !nodesToDelete.has(n.id)),
      edges: graph.edges.filter(
        (e) =>
          !edgesToDelete.has(e.id) &&
          !nodesToDelete.has(e.source) &&
          !nodesToDelete.has(e.target),
      ),
    });
  }
  function remove() {
    deleteItems(
      selected.map((n) => n.id),
      graph.edges.filter((e) => e.selected).map((e) => e.id),
    );
    setModal("");
  }
  function duplicate() {
    const included = descendants(
      graph.nodes,
      selected.map((n) => n.id),
    );
    const family = graph.nodes.filter((n) => included.has(n.id));
    let ids = new Map(family.map((n) => [n.id, crypto.randomUUID()]));
    if (graph.nodes.length + ids.size > 250)
      return print("250 block limit", "Error");
    change({
      nodes: contain([
        ...graph.nodes.map((n) => ({ ...n, selected: false })),
        ...family.map((n) => ({
          ...n,
          id: ids.get(n.id)!,
          parentId: n.parentId
            ? (ids.get(n.parentId) ?? n.parentId)
            : undefined,
          position:
            n.parentId && ids.has(n.parentId)
              ? n.position
              : { x: n.position.x + 34, y: n.position.y + 46 },
        })),
      ]),
      edges: [
        ...graph.edges,
        ...graph.edges
          .filter((e) => ids.has(e.source) && ids.has(e.target))
          .map((e) => ({
            ...e,
            id: crypto.randomUUID(),
            source: ids.get(e.source)!,
            target: ids.get(e.target)!,
          })),
      ],
    });
    setModal("");
  }
  function inspect() {
    setRightOpen(true);
    if (innerWidth <= 900) setLeftOpen(false);
  }
  function add(k: string, pos?: { x: number; y: number }) {
    if (!canUse(k)) return print("Block unavailable in this quest.", "Error");
    if (graph.nodes.length >= 250) return print("250 block limit", "Error");
    let box = document.querySelector("main")!.getBoundingClientRect(),
      point = rf.screenToFlowPosition(
        pos || { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      );
    let n = make(k, point.x - 110, point.y - 45);
    if (frame(n))
      n.position = { x: point.x - n.width! / 2, y: point.y - n.height! / 2 };
    if (pos || !frame(n)) n = place(n, graph.nodes, point);
    const placed = pos ? n : placeOnClick(n, graph.nodes);
    change({
      ...graph,
      nodes: contain([
        ...graph.nodes.map((a) => ({ ...a, selected: false })),
        { ...placed, selected: true },
      ]),
    });
    if ((frame(n) && (!pos || placed.parentId)) || placed !== n) fit();
    if (innerWidth <= 900) setLeftOpen(false);
  }
  function sidebar(desc: boolean) {
    setLeftOpen(true);
    setBrief(desc);
    if (innerWidth <= 900) setRightOpen(false);
  }
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setModal("");
        return;
      }
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.isComposing ||
        (e.target as HTMLElement).isContentEditable ||
        modal ||
        busy ||
        ["INPUT", "SELECT", "TEXTAREA"].includes(
          (e.target as HTMLElement).tagName,
        )
      )
        return;
      let k = e.key.toLowerCase();
      if (e.metaKey || e.ctrlKey) {
        if (!["d", "z", "y", "enter", "a"].includes(k)) return;
        e.preventDefault();
        if (k === "d") duplicate();
        else if (k === "enter") run();
        else if (k === "a")
          setGraph({
            ...graph,
            nodes: graph.nodes.map((n) => ({ ...n, selected: true })),
          });
        else history(k === "y" || e.shiftKey);
      } else if (k === "delete" || k === "backspace") remove();
      else if (k === "f") fit();
      else if (k === "h" || k === "v") setPanMode(k === "h");
      else if (k === "?") setModal("help");
      else if (!e.shiftKey && !e.repeat && Object.hasOwn(bindings, k)) {
        e.preventDefault();
        add(bindings[k]);
      }
    }
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  });
  function exportFile() {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(graph, null, 2)], { type: "application/json" }),
    );
    a.download = "quanta-flow.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
    setModal("");
  }
  return {
    session,
    quest,
    content,
    canUse,
    bindings,
    setBindings,
    graph,
    setGraph,
    results,
    setResults,
    busy,
    left,
    setLeftOpen,
    right,
    setRightOpen,
    brief,
    setBrief,
    query,
    setQuery,
    opened,
    setOpened,
    height,
    setHeight,
    hand,
    setPanMode,
    modal,
    setModal,
    feedback,
    setFeedback,
    hints,
    setHints,
    done,
    setDone,
    past,
    future,
    file,
    logs,
    setLogs,
    print,
    node,
    snapshot,
    change,
    history,
    fit,
    remove,
    deleteItems,
    duplicate,
    inspect,
    add,
    running,
    run,
    sidebar,
    exportFile,
  };
}
const WorkspaceContext = createContext<ReturnType<
  typeof useWorkspaceState
> | null>(null);
export function WorkspaceProvider({
  children,
  session,
}: {
  children: React.ReactNode;
  session: EditorSession;
}) {
  const workspace = useWorkspaceState(session);
  return (
    <WorkspaceContext.Provider value={workspace}>
      {children}
    </WorkspaceContext.Provider>
  );
}
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw Error("Missing WorkspaceProvider");
  return context;
}
