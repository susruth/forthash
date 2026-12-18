import type { Validation } from "../platform/model";
import { useEffect, useRef, useState } from "react";
import { execute } from "../engine/engine";
import { show } from "../engine/math";
import { type Graph, type Result } from "../engine/blocks";
import { title } from "./presentation";
export function useExecution(
  graph: Graph,
  print: (message: string, type?: string) => void,
  setModal: (name: string) => void,
  validation?: Validation,
  onComplete?: (g: Graph, mastered: boolean) => void,
  mastered = false,
) {
  const [results, setResults] = useState<Record<string, Result>>({}),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState(""),
    [done, setDone] = useState(false);
  const running = useRef<AbortController | null>(null);
  useEffect(() => () => running.current?.abort(), []);
  async function run(id?: string, verify = false) {
    if (busy) return;
    if (
      graph.nodes.some((n) => n.id === id && n.data.kind === "Submit answer")
    ) {
      id = undefined;
      verify = true;
    }
    setModal("");
    setFeedback("");
    const controller = new AbortController();
    running.current = controller;
    setBusy(true);

    print(
      verify
        ? "Checking circuit…"
        : id
          ? "Running selected block and dependencies…"
          : "Running flow…",
    );
    try {
      const { out, errors, feedback } = await execute(
        graph,
        id,
        (o) => setResults(id ? { ...results, ...o } : o),
        (n, z) =>
          print(
            title(n.data) +
              (z.error ? " · " + z.error : " → " + (z.note ?? show(z.v))),
            z.error ? "Error" : "Result",
          ),
        100,
        controller.signal,
        validation,
      );
      const skipped = Object.values(out).filter((z) => z.skipped).length;
      print(
        errors
          ? errors + " block(s) failed"
          : Object.keys(out).length -
              skipped +
              " blocks executed" +
              (skipped ? " · " + skipped + " skipped" : ""),
        errors ? "Error" : "Success",
      );
      if (
        verify ||
        (!onComplete &&
          graph.nodes.some(
            (n) => n.data.kind === "Submit answer" && (!id || id === n.id),
          ))
      ) {
        if (feedback) {
          setFeedback(feedback);
          setModal("submit");
          print(feedback, "Error");
        } else {
          setDone(true);
          if (onComplete) onComplete(graph, mastered);
          else setModal("success");
          print("Circuit verified.", "Success");
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) throw error;
      setResults((prev) =>
        Object.fromEntries(Object.entries(prev).filter(([, z]) => !z.busy)),
      );
      print("Run stopped.", "Info");
    } finally {
      running.current = null;
      setBusy(false);
    }
  }
  return {
    busy,
    results,
    setResults,
    feedback,
    done,
    setDone,
    running,
    run,
    setFeedback,
  };
}
