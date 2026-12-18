import { useRef } from "react";
import { connect } from "../engine/loopOutputs";
import { place, contain } from "./layout";
import {
  ReactFlow,
  MiniMap,
  Background,
  BackgroundVariant,
  applyNodeChanges,
  applyEdgeChanges,
  useReactFlow,
  useViewport,
  SelectionMode,
} from "@xyflow/react";
import {
  Info,
  PanelLeft,
  PanelRight,
  MousePointer2,
  Hand,
  Undo2,
  Redo2,
  Maximize,
  Plus,
  Minus,
  Trash2,
  Copy,
} from "lucide-react";
import { type Block, catalog, colors, validate } from "../engine/blocks";
import { action } from "./presentation";
import { nodeTypes } from "./BlockNode";
import { useWorkspace } from "./workspace";
function Zoom() {
  let { zoom } = useViewport(),
    rf = useReactFlow();
  return (
    <div className="tools zoom">
      <button title="Zoom out" onClick={() => rf.zoomOut()}>
        <Minus />
      </button>
      <code>{Math.round(zoom * 100)}%</code>
      <button title="Zoom in" onClick={() => rf.zoomIn()}>
        <Plus />
      </button>
      <hr />
      <button
        title="Fit view (F)"
        onClick={() => rf.fitView({ duration: 240 })}
      >
        <Maximize />
      </button>
    </div>
  );
}
export function Canvas() {
  const flow = useReactFlow<Block>();
  const selectedBeforeClick = useRef<string | undefined>(undefined);
  const {
    graph,
    setGraph,
    results,
    setResults,
    busy,
    left,
    right,
    brief,

    hand,
    setPanMode,
    setDone,
    past,
    future,
    print,
    node,
    snapshot,
    change,
    history,
    remove,
    duplicate,
    inspect,
    add,
    sidebar,
    deleteItems,
    setModal,
  } = useWorkspace();
  const tones = new Map(
    graph.nodes.map((n) => [n.id, colors[catalog[n.data.kind].g]]),
  );
  return (
    <main
      onPointerDownCapture={(event) => {
        const id = (event.target as HTMLElement)
          .closest(".react-flow__node")
          ?.getAttribute("data-id");
        selectedBeforeClick.current = graph.nodes.find(
          (n) => n.selected && n.id === id,
        )?.id;
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        let k = e.dataTransfer.getData("block");
        if (Object.hasOwn(catalog, k)) add(k, { x: e.clientX, y: e.clientY });
      }}
    >
      <ReactFlow<Block>
        nodes={graph.nodes}
        edges={graph.edges.map((e) => {
          const control = e.targetHandle === "exec";
          const from = results[e.source],
            to = results[e.target];
          const inactive =
            from?.skipped ||
            to?.skipped ||
            (control && from?.branch && from.branch !== e.sourceHandle);
          return {
            ...e,
            animated: !!results[e.target]?.busy,
            style: {
              stroke: e.selected
                ? "#10135f"
                : results[e.target]?.error
                  ? "#a62938"
                  : control
                    ? "#10135f"
                    : (tones.get(e.source) ?? "#2335d8"),
              strokeDasharray: inactive ? "5 5" : undefined,
              opacity: inactive && !e.selected ? 0.32 : 1,
              strokeWidth: e.selected ? 3 : 2.15,
            },
          };
        })}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.22, maxZoom: 1.08 }}
        minZoom={0.12}
        colorMode="light"
        proOptions={{ hideAttribution: true }}
        deleteKeyCode={null}
        selectionOnDrag={!hand}
        selectionMode={SelectionMode.Partial}
        panOnDrag={hand ? true : [1, 2]}
        nodesConnectable={!busy}
        onNodeContextMenu={(event, node) => {
          event.preventDefault();
          deleteItems([node.id], []);
        }}
        onEdgeContextMenu={(event, edge) => {
          event.preventDefault();
          deleteItems([], [edge.id]);
        }}
        onNodeClick={(event, n) => {
          if (
            !right &&
            selectedBeforeClick.current === n.id &&
            !event.shiftKey &&
            !(event.target as HTMLElement).closest("button,.react-flow__handle")
          )
            inspect();
        }}
        nodesDraggable={!busy}
        onNodeDragStart={snapshot}
        onNodeDragStop={(event, n, dragged) => {
          if (dragged.length !== 1) return;
          const moved = place(
            n,
            graph.nodes,
            flow.screenToFlowPosition({ x: event.clientX, y: event.clientY }),
          );
          if (moved.parentId === n.parentId && !n.parentId) return;
          const next = {
            ...graph,
            nodes: contain(graph.nodes.map((a) => (a.id === n.id ? moved : a))),
          };
          const error = validate(next);
          if (error) {
            print(error, "Error");
            const old = past.current.at(-1);
            if (old) setGraph(old);
          } else {
            setGraph(next);
            if (moved.parentId === n.parentId) return;
            setResults({});
            setDone(false);
          }
        }}
        onSelectionDragStart={snapshot}
        onNodesChange={(c) =>
          setGraph((a) => ({ ...a, nodes: applyNodeChanges(c, a.nodes) }))
        }
        onEdgesChange={(c) =>
          setGraph((a) => ({ ...a, edges: applyEdgeChanges(c, a.edges) }))
        }
        onConnect={(e) => {
          const next = connect(graph, e);
          if (typeof next === "string") {
            print(next, "Error");
          } else change({ ...next, nodes: contain(next.nodes) });
        }}
      >
        <Background id="points" gap={20} size={1.1} color="#b8bfe1" />
        <Background
          id="ruling"
          gap={100}
          lineWidth={0.6}
          variant={BackgroundVariant.Lines}
          color="#cbd0ee"
        />
        <MiniMap
          pannable
          zoomable
          nodeColor={(n) =>
            n.data.kind === "Loop"
              ? "#454eae"
              : colors[catalog[String(n.data.kind)].g]
          }
          maskColor="#e4e8fab5"
          style={{ width: 140, height: 89 }}
        />
      </ReactFlow>

      <div className="tools top">
        <button
          title="Select (V)"
          className={!hand ? "on" : ""}
          onClick={() => setPanMode(false)}
        >
          <MousePointer2 />
        </button>
        <button
          className={hand ? "on" : ""}
          title="Pan (H)"
          onClick={() => setPanMode(true)}
        >
          <Hand />
        </button>
        <hr />
        {action("Undo", Undo2, () => history(), !past.current.length)}
        {action("Redo", Redo2, () => history(true), !future.current.length)}
        <hr />
        {action("Duplicate", Copy, duplicate, !node)}
        {action(
          "Delete",
          Trash2,
          remove,
          !node && !graph.edges.some((e) => e.selected),
        )}
      </div>
      {!left && (
        <div className="tools tl">
          {action("Open library", PanelLeft, () => sidebar(brief))}
        </div>
      )}
      <div className="tools tr">
        {action("Playground help", Info, () => setModal("help"))}
        {!right && action("Open inspector", PanelRight, inspect)}
      </div>
      <Zoom />
    </main>
  );
}
