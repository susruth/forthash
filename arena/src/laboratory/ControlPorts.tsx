import { useLayoutEffect, useRef } from "react";
import { Handle, Position, useUpdateNodeInternals } from "@xyflow/react";
import { isControl, isJump } from "../engine/blocks";
import { useWorkspace } from "./workspace";

export function ControlPorts({ id, kind }: { id: string; kind: string }) {
  const { graph, results } = useWorkspace();
  const scope = graph.nodes.find((n) => n.id === id)?.parentId;
  const visible =
    graph.nodes.some((n) => n.parentId === scope && isControl(n.data.kind)) ||
    graph.edges.some(
      (e) => e.targetHandle === "exec" && (e.source === id || e.target === id),
    );
  const update = useUpdateNodeInternals();
  const previous = useRef(visible);
  useLayoutEffect(() => {
    if (previous.current !== visible) update(id);
    previous.current = visible;
  }, [id, visible, update]);
  if (!visible) return null;
  const branch = results[id]?.branch;
  return (
    <>
      <Handle
        className="execution"
        type="target"
        position={Position.Left}
        id="exec"
        title="Run when this control path is active"
      />
      {kind === "If / Else" ? (
        <div className="branches">
          {["onTrue", "onFalse"].map((key) => (
            <div key={key} className={branch === key ? "chosen-branch" : ""}>
              {key === "onTrue" ? "True" : "False"}
              <Handle
                className="execution"
                type="source"
                position={Position.Right}
                id={key}
                title={"Run when " + (key === "onTrue" ? "true" : "false")}
              />
            </div>
          ))}
        </div>
      ) : (
        !isJump(kind) && (
          <Handle
            className="execution"
            type="source"
            position={Position.Right}
            id="then"
            title="Run next"
          />
        )
      )}
    </>
  );
}
