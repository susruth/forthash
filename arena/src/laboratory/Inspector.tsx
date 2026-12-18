import { cipherType } from "../platform/operations";
import { periodBlock, phaseBins } from "../engine/challengeHelpers";
import { LoopOutputs } from "./LoopOutputs";
import { Operand } from "./Operand";
import React from "react";
import katex from "katex";
import { PanelRight, Play, SlidersHorizontal } from "lucide-react";

import { params, show, type State } from "../engine/math";
import {
  acceptsOperands,
  isControl,
  isJump,
  catalog,
  groups,
  colors,
  frame,
  loopLimit,
  fallbackInput,
  ports,
  portLabel,
  inputType,
} from "../engine/blocks";
import {
  labels,
  title,
  inputDisplay,
  cipherPreview,
  chart,
  action,
} from "./presentation";
import { SidePanel } from "./SidePanel";
import { useWorkspace } from "./workspace";
export function Inspector() {
  const { graph, results, busy, setRightOpen, node, change, run } =
    useWorkspace();
  const d = node?.data,
    s = d && catalog[d.kind],
    r = node && results[node.id];
  const stopConnected =
    !!node &&
    frame(node) &&
    graph.edges.some((e) => e.target === node.id && e.targetHandle === "stop");
  const inputs = node ? ports(node.data) : [];
  const wiredInput = (p: string) =>
    graph.edges.some((e) => e.target === node?.id && e.targetHandle === p);
  function updateField(
    field: "p" | "minimum" | "value" | "operands",
    value: string | Record<string, string>,
  ) {
    change({
      ...graph,
      nodes: graph.nodes.map((n) =>
        n === node ? { ...n, data: { ...n.data, [field]: value } } : n,
      ),
    });
  }
  function editor(port: string, label: string) {
    if (!d) return null;
    return (
      <Operand
        label={label}
        port={port}
        value={fallbackInput(d, port) ?? ""}
        wired={wiredInput(port)}
        busy={busy}
        onChange={(value) => {
          if (acceptsOperands(d))
            updateField("operands", { ...d.operands, [port]: value });
          else
            updateField(
              port === "min" ? "minimum" : port === "max" ? "p" : "value",
              value,
            );
        }}
      />
    );
  }
  return (
    <SidePanel side="right">
      <header>
        <SlidersHorizontal />
        Inspector
        <span />
        {action("Collapse inspector", PanelRight, () => setRightOpen(false))}
      </header>
      {node && s ? (
        <>
          <div
            className="details"
            style={{ "--tone": colors[s.g] } as React.CSSProperties}
          >
            <article>
              <header>
                <b>
                  <s.icon />
                </b>
                <div>
                  <strong>{title(d)}</strong>
                  <div>{frame(node) ? "Control flow" : groups[s.g]}</div>
                </div>
              </header>
              <p>
                {d.kind === "Challenge parameter"
                  ? (
                      {
                        N: "The public modulus defines the range of values in this RSA system.",
                        e: "The public exponent used to encrypt archive values.",
                        C: "The encrypted authorization code from the archive.",
                      } as Record<string, string>
                    )[d.p]
                  : s.info}
              </p>
              {s.g === 3 && (
                <div className="warn">Simplified simulation · 6 qubits max</div>
              )}
            </article>
            {d.kind === periodBlock && (
              <article>
                <small>Ideal phase probabilities</small>
                <p className="warn">Simplified simulation · fixed archive</p>
                {typeof r?.v === "bigint" ? (
                  <>
                    <div
                      className="bars b0"
                      aria-label="Ideal phase probabilities"
                    >
                      {phaseBins(r.v).map((prob, i, bins) => (
                        <i
                          key={i}
                          title={`Phase bin ${i + 1} · ${(prob * 100).toFixed(2)}%`}
                          style={{
                            height: (100 * prob) / Math.max(...bins) + "%",
                          }}
                        />
                      ))}
                    </div>
                    <p>
                      Phases from 0 to 1, grouped into at most 32 bins. Tallest
                      bar scaled to fit.
                    </p>
                  </>
                ) : (
                  <p>Run this block to preview its distribution.</p>
                )}
              </article>
            )}
            {frame(node) && <LoopOutputs loop={node} />}
            {r?.history && (
              <article>
                <small>
                  {(r.passes ?? 0) > 100 ? "Last 100 passes" : "Pass history"}
                </small>
                <div className="history">
                  {[...r.history].reverse().map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
              </article>
            )}
            {d.kind === "Random integer" && (
              <article>
                <small>Range · [min, max)</small>
                {["min", "max"].map((p) => {
                  const label = p === "min" ? "Minimum" : "Maximum";
                  return (
                    <div key={p} className="bound">
                      {label}
                      {editor(p, label)}
                    </div>
                  );
                })}
                <p>
                  {inputs.some(wiredInput)
                    ? "Disconnect a wired bound to edit it here."
                    : "Use integers or expressions such as N - 1."}
                </p>
              </article>
            )}
            {s.field && (
              <article>
                <small>{frame(node) ? "When to stop" : "Parameters"}</small>
                {frame(node) && (
                  <div className="stopHint">
                    {stopConnected
                      ? "Stop if true is connected. A maximum also stops the loop if reached first."
                      : "Runs 8 passes by default. Connect Stop if true to remove the default."}
                  </div>
                )}
                {s.field}
                {React.createElement(
                  s.field === "Parameter" ? "select" : "input",
                  {
                    disabled: busy || wiredInput("base"),
                    value: wiredInput("base") ? "From wire" : d.p,
                    placeholder: frame(node)
                      ? loopLimit("", stopConnected) || "No maximum"
                      : undefined,
                    "aria-label": s.field,
                    maxLength: 256,
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                      updateField("p", e.target.value),
                  },
                  s.field === "Parameter"
                    ? Object.keys(labels).map((p) => (
                        <option value={p} key={p}>
                          {labels[p]} ({p})
                        </option>
                      ))
                    : undefined,
                )}
                {d.kind === "Variable" && (
                  <div className="variable-value">
                    Initial value
                    {editor("a", "Initial value")}
                    <p>
                      {wiredInput("a")
                        ? "Disconnect Initial to enter a value."
                        : "Enter an integer or expression such as gcd(48, 15)."}
                    </p>
                  </div>
                )}
                {s.field === "Expression" && (
                  <p>Try gcd(48, 15) or (7^4 - 1) mod 15</p>
                )}
              </article>
            )}
            {!frame(node) && inputs.length > 0 && (
              <article>
                <small>Inputs</small>
                {acceptsOperands(d) ? (
                  <>
                    {inputs.map((p) => (
                      <div className="bound" key={p}>
                        {portLabel(d, p)} ·{" "}
                        {cipherType(d.kind, p) ?? inputType(p)}
                        {isJump(d.kind) ? " (optional)" : ""}
                        {editor(p, d.kind + " input " + p)}
                      </div>
                    ))}
                    <p>
                      {inputs.some(wiredInput)
                        ? "Disconnect a wire to edit its input here."
                        : "Enter values here or connect inputs on the canvas."}
                    </p>
                  </>
                ) : (
                  inputs.map((p, i) => (
                    <footer key={p}>
                      {portLabel(d, p)} ·{" "}
                      {cipherType(d.kind, p) ?? inputType(p)}
                      <span />
                      <code>
                        {inputDisplay(graph, node.id, p, results, r?.args?.[i])}
                      </code>
                    </footer>
                  ))
                )}
              </article>
            )}
            {!frame(node) && !isControl(d.kind) && (
              <article>
                <small>Mathematical form</small>
                <div
                  className="formula"
                  dangerouslySetInnerHTML={{
                    __html: katex.renderToString(
                      (d.kind === "Variable" &&
                      /^[A-Za-z]+$/.test(d.p) &&
                      typeof r?.v === "bigint"
                        ? d.p + " = " + r.v
                        : d.kind === "Constant" && /^[0-9 +*/^()-]+$/.test(d.p)
                          ? d.p
                              .replaceAll("*", "\\cdot ")
                              .replace(/\^(\d+)/g, "^{$1}")
                          : s.formula) ||
                        d.p + " = " + params[d.p as keyof typeof params],
                      { throwOnError: false },
                    ),
                  }}
                />
              </article>
            )}
            {isControl(d.kind) && (
              <article>
                <small>Control flow</small>
                {isJump(d.kind)
                  ? "Connect a blue triangle from the same loop. Leave value empty to keep Current value."
                  : "Wire True and False to blue triangles. Only the matching path runs."}
                {r?.note && <p>{r.note}</p>}
                {r?.error && <aside>{r.error}</aside>}
              </article>
            )}
            {!d.archive && !d.noResult && !isControl(d.kind) && (
              <article>
                <small>Output</small>
                <footer>
                  <i />
                  {cipherType(d.kind) || s.out || "Value"}
                  <span />
                  <code>
                    {cipherPreview(d.kind, r) ??
                      (d.kind === "Submit answer" ? r?.note : undefined) ??
                      show(
                        d.kind === "Challenge parameter"
                          ? params[d.p as keyof typeof params]
                          : r?.v,
                      )}
                  </code>
                </footer>
                {!cipherPreview(d.kind, r) &&
                  d.kind !== "Submit answer" &&
                  r?.note}
                {(Array.isArray(r?.v) || Array.isArray(r?.args?.[0])) &&
                  chart((Array.isArray(r?.v) ? r.v : r?.args?.[0]) as State)}
                {r?.error && <aside>{r.error}</aside>}
              </article>
            )}
          </div>
          <button
            className="run execute"
            disabled={busy}
            onClick={() => run(node.id)}
          >
            <Play />
            Run node
          </button>
        </>
      ) : (
        <article className="lab-empty">
          <svg
            viewBox="0 0 160 76"
            width="152"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeDasharray="3 4" d="M0 38H160 M80 0V76" />
            <path d="M10 25H44V51H10Z M116 25H150V51H116Z M44 38H116" />
            <circle cx="44" cy="38" r="4" fill="currentColor" />
            <circle cx="116" cy="38" r="4" fill="currentColor" />
            <path
              stroke="var(--accent)"
              d="M6 31V21H16 M38 21H48V31 M6 45V55H16 M38 55H48V45"
            />
          </svg>
          <strong>No module selected</strong>
          <p>
            Select a block to inspect its settings, mathematics and live values.
          </p>
        </article>
      )}
    </SidePanel>
  );
}
