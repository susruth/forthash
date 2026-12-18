import { BlockShortcuts } from "./BlockShortcuts";
import { Help } from "./Help";
import {
  Play,
  Lightbulb,
  Trash2,
  Copy,
  Upload,
  Download,
  X,
  CheckCircle2,
  ArrowRight,
  Keyboard,
} from "lucide-react";
import { fail } from "../engine/math";
import { importCircuit } from "../platform/storage";
import { title, action } from "./presentation";
import { useWorkspace } from "./workspace";
export function Dialogs() {
  const {
    quest,
    content,
    busy,

    modal,
    setModal,
    feedback,
    hints,
    setHints,
    setDone,
    file,
    setLogs,
    print,
    node,
    change,
    fit,
    remove,
    duplicate,
    run,
    exportFile,
  } = useWorkspace();
  return (
    <>
      <input
        ref={file}
        hidden
        type="file"
        accept=".json"
        onChange={async (e) => {
          let f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            try {
              if (f.size > 2000000) fail("File exceeds 2 MB");
              change(importCircuit(quest, await f.text()));
              fit();
              print("Flow imported");
            } catch (err) {
              print(String(err), "Error");
            }
        }}
      />
      {modal && (
        <div className="shade" onMouseDown={() => setModal("")}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            className={modal === "help" ? "dialog help" : "dialog"}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <header id="dialog-title">
              {
                {
                  shortcuts: "Block shortcuts",
                  file: "Workspace",
                  node: node && title(node.data),
                  help: "Playground help",
                  hints: "Progressive hints",
                  reset: "Reset flow?",
                  submit: "Submit solution",
                  success: "Challenge complete",
                }[modal]
              }
              <span />
              {action("Close", X, () => setModal(""))}
            </header>
            {modal === "file" && (
              <>
                <button onClick={exportFile}>
                  <Download />
                  Export JSON
                </button>
                <button
                  disabled={busy}
                  onClick={() => {
                    setModal("");
                    file.current?.click();
                  }}
                >
                  <Upload />
                  Import JSON
                </button>
                <button onClick={() => setModal("help")}>
                  <Keyboard />
                  Help and shortcuts
                </button>
              </>
            )}
            {modal === "shortcuts" && <BlockShortcuts />}
            {modal === "help" && <Help />}
            {modal === "node" && node && (
              <>
                <button onClick={() => run(node.id)} disabled={busy}>
                  <Play />
                  Run node
                </button>
                <button onClick={duplicate}>
                  <Copy />
                  Duplicate
                </button>
                <button onClick={remove}>
                  <Trash2 />
                  Delete
                </button>
              </>
            )}
            {modal === "hints" && (
              <>
                {content.hints.slice(0, hints).map((h, i) => (
                  <p key={h}>
                    {i + 1}. {h}
                  </p>
                ))}
                {hints < content.hints.length && (
                  <button onClick={() => setHints(hints + 1)}>
                    <Lightbulb />
                    Reveal hint {hints + 1} of {content.hints.length}
                  </button>
                )}
              </>
            )}
            {modal === "reset" && (
              <>
                <p>
                  Restore the original assignment blocks and clear execution
                  results?
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    change(content.initial());
                    fit();
                    setLogs([]);
                    print("Workspace reset");
                    setModal("");
                    setHints(0);
                    setDone(false);
                  }}
                >
                  Reset flow
                </button>
              </>
            )}
            {modal === "submit" && (
              <>
                <p>
                  Connect your computed code to Submit answer. Verification runs
                  the flow and checks the mathematical operations that produced
                  the code.
                </p>
                <aside>{feedback}</aside>
                <button
                  className="primary"
                  onClick={() => run(undefined, true)}
                >
                  Verify circuit <ArrowRight />
                </button>
              </>
            )}
            {modal === "success" && (
              <>
                <CheckCircle2 size={42} color="var(--mint)" />
                <h2>Authorization verified</h2>
                <p>
                  You recovered the code. The archived ciphertext exposed a
                  secret twelve years after the breach.
                </p>
                <button onClick={() => setModal("")}>
                  Return to workspace
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
