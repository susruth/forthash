"use client";

import { useEffect, useRef, useState } from "react";
import { codeLanguageLabels, highlightCode, plainCodeLines, type CodeLine, type CodeSnippet } from "@/lib/evidence-code";

export default function EvidenceCode({ snippet, onHighlightChange }: { snippet: CodeSnippet; onHighlightChange?: (lines: number[]) => void }) {
  const [result, setResult] = useState<{ code: string; language: string; lines: CodeLine[] } | null>(null);
  const [error, setError] = useState(false);
  const selectionAnchor = useRef<number | null>(null);
  useEffect(() => {
    let active = true; setError(false);
    const timer = setTimeout(() => {
      highlightCode({ ...snippet, startLine: 1, highlightedLines: [] }).then(lines => {
        if (active) setResult({ code: snippet.code, language: snippet.language, lines });
      }).catch(() => { if (active) setError(true); });
    }, 100);
    return () => { active = false; clearTimeout(timer); };
  }, [snippet.code, snippet.language]);
  const lines = result?.code === snippet.code && result.language === snippet.language ? result.lines : plainCodeLines(snippet);
  function selectLine(line: number, range: boolean) {
    if (!onHighlightChange) return;
    const selected = new Set(snippet.highlightedLines);
    const anchor = range && selectionAnchor.current !== null ? selectionAnchor.current : line;
    const remove = selected.has(line);
    for (let n = Math.min(anchor, line); n <= Math.max(anchor, line); n++) {
      if (remove) selected.delete(n); else selected.add(n);
    }
    selectionAnchor.current = line;
    onHighlightChange([...selected].sort((a, b) => a - b));
  }
  return <div className={`evidence-code${onHighlightChange ? " evidence-code-selectable" : ""}`} role="group" aria-label={`Code snippet: ${snippet.filename || codeLanguageLabels[snippet.language]}`}>
    <div className="evidence-code-header"><strong>{snippet.filename || "Code excerpt"}</strong><span>{codeLanguageLabels[snippet.language]} · {snippet.startLine}–{snippet.startLine + lines.length - 1}</span></div>
    <div className="evidence-code-scroll"><div className="evidence-code-lines">
      {lines.map((line, index) => {
        const sourceLine = snippet.startLine + index, selected = snippet.highlightedLines.includes(index + 1);
        return <div key={index} className={`evidence-code-line${selected ? " is-emphasized" : ""}`}>
          {onHighlightChange ? <button type="button" className="evidence-line-number" aria-label={`Emphasize source line ${sourceLine}`} aria-pressed={selected} onClick={e => selectLine(index + 1, e.shiftKey)}>{sourceLine}</button> : <span className="evidence-line-number" aria-hidden="true">{sourceLine}</span>}
          <code>{line.tokens.map((token, n) => <span key={n} style={{ color: token.color }}>{token.content}</span>)}{!line.tokens.some(t => t.content) && "\u200b"}</code>
        </div>;
      })}
    </div></div>
    {onHighlightChange && <div className="evidence-code-selection"><span>{snippet.highlightedLines.length ? `${snippet.highlightedLines.length} ${snippet.highlightedLines.length === 1 ? "line" : "lines"} emphasized` : "Click line numbers to emphasize. Shift-click selects a range."}</span>{snippet.highlightedLines.length > 0 && <button type="button" onClick={() => onHighlightChange([])}>Clear emphasis</button>}</div>}
    {error && <p className="evidence-code-error" role="status">Syntax colors could not load. The code is preserved; retry by reopening this finding.</p>}
  </div>;
}
