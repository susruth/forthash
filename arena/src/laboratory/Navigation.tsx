import { Emblem } from "../platform/Art";
import { assignmentId } from "../platform/model";
import {
  RotateCcw,
  Play,
  Square,
  BookOpen,
  EllipsisVertical,
  Send,
} from "lucide-react";
import { action } from "./presentation";
import { useWorkspace } from "./workspace";
export function Navigation() {
  const {
    quest,
    session,
    busy,
    left,
    brief,
    setBrief,
    setModal,
    setFeedback,
    done,
    running,
    run,
    sidebar,
  } = useWorkspace();
  return (
    <nav>
      <div className="brand">
        <Emblem size={31} />
        Laboratory
      </div>
      {session.onMap && (
        <button onClick={session.onMap} title="Research atlas">
          ← Atlas
        </button>
      )}
      <hr />
      <strong>
        <span className="lab-id">{assignmentId(quest)}</span>
        {quest.title}
      </strong>
      {session.onLesson && (
        <button
          onClick={session.onLesson}
          title="Revisit lesson"
          aria-label="Return to briefing"
        >
          <BookOpen />
          Briefing
        </button>
      )}
      <label>{done ? "Solved" : quest.difficulty}</label>
      <span />
      {action("Challenge description", BookOpen, () =>
        left && brief ? setBrief(false) : sidebar(true),
      )}
      {action("Reset flow", RotateCcw, () => setModal("reset"), busy)}
      <hr />
      <button
        className="run"
        title={busy ? "Stop run" : "Run Flow"}
        onClick={() => (busy ? running.current?.abort() : run())}
      >
        {busy ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
        <u>{busy ? "Stop run" : "Run Flow"}</u>
      </button>
      <button
        className="primary"
        disabled={busy}
        title="Submit Solution"
        onClick={() => {
          setFeedback("");
          setModal("submit");
        }}
      >
        <Send />
        <u>Submit Solution</u>
      </button>
      {action("Flow menu", EllipsisVertical, () => setModal("file"))}
    </nav>
  );
}
