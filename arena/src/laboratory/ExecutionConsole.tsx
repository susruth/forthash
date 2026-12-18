import { useRef, useEffect } from "react";
import { ChevronUp, ChevronDown, Terminal, Trash2 } from "lucide-react";
import { action } from "./presentation";
import { useWorkspace } from "./workspace";
export function ExecutionConsole() {
  const { busy, height, setHeight, logs, setLogs } = useWorkspace();
  const consoleBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    consoleBox.current?.scrollTo(0, 999999);
  }, [logs, height]);
  return (
    <div className="console" style={{ height }}>
      <div
        className="resize"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            setHeight(
              Math.max(
                40,
                Math.min(innerHeight * 0.56, innerHeight - e.clientY),
              ),
            );
        }}
      />
      <header>
        <Terminal />
        Execution log
        <span />
        {height === 40 && logs.some(([, type]) => type === "Error") && (
          <button className="console-errors" onClick={() => setHeight(154)}>
            View errors
          </button>
        )}
        <i className={busy ? "logging" : ""} />
        {busy ? "Running" : "Idle"}
        <hr />
        {action("Clear console", Trash2, () => setLogs([]))}
        {action("Toggle console", height === 40 ? ChevronUp : ChevronDown, () =>
          setHeight(height === 40 ? 154 : 40),
        )}
      </header>
      <div ref={consoleBox}>
        {logs.map(([t, type, m], i) => (
          <footer key={i} className={type}>
            <time>{t}</time>
            <b>{type}</b>
            {m}
          </footer>
        ))}
      </div>
    </div>
  );
}
