"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import EvidenceCode from "@/components/evidence-code";
import { codeLanguageLabels, codeLanguages, normalizeCode, type CodeSnippet } from "@/lib/evidence-code";

export default function EvidenceEditor({ evidence, snippets, onChange, codeOnly=false }: { evidence: string; snippets: CodeSnippet[]; onChange: (evidence: string, snippets: CodeSnippet[]) => void; codeOnly?:boolean }) {
  function update(id: string, patch: Partial<CodeSnippet>) {
    onChange(evidence, snippets.map(s => {
      if (s.id !== id) return s;
      const next = { ...s, ...patch };
      next.highlightedLines = next.highlightedLines.filter(n => n <= normalizeCode(next.code).split("\n").length);
      return next;
    }));
  }
  function add(moveEvidence = false) {
    onChange(moveEvidence ? "" : evidence, [...snippets, { id: crypto.randomUUID(), filename: "", language: "solidity", code: moveEvidence ? evidence : "", startLine: 1, highlightedLines: [] }]);
  }
  return <div className="evidence-editor">
    {!codeOnly&&<div className="form-field"><label htmlFor="finding-evidence">Evidence notes / reproduction steps</label><Textarea id="finding-evidence" className="code-textarea" value={evidence} onChange={e => onChange(e.target.value, snippets)} rows={5} maxLength={16000} placeholder="Steps to reproduce, test output, or supporting references."/></div>}
    {!codeOnly&&<div className="evidence-editor-heading"><h4>Code snippets</h4><Button type="button" variant="outline" size="sm" onClick={() => add()} disabled={snippets.length >= 6}>Add code snippet</Button></div>}
    {evidence.trim() && !snippets.length && <Button type="button" variant="outline" className="evidence-convert" onClick={() => add(true)}>Move evidence into a code snippet</Button>}
    {snippets.map((snippet, index) => <section key={snippet.id} className="evidence-snippet-editor" aria-label={`Code snippet ${index + 1}`}>
      <div className="evidence-snippet-title"><strong>Snippet {index + 1}</strong><Button type="button" size="sm" variant="ghost" aria-label={`Remove snippet ${index + 1}`} onClick={() => onChange(evidence, snippets.filter(s => s.id !== snippet.id))}>Remove</Button></div>
      <div className="evidence-snippet-fields">
        <div className="form-field evidence-filename"><label htmlFor={`${snippet.id}-file`}>Filename</label><Input id={`${snippet.id}-file`} value={snippet.filename} maxLength={500} placeholder="src/Vault.sol" onChange={e => update(snippet.id, { filename: e.target.value })}/></div>
        <div className="form-field"><label htmlFor={`${snippet.id}-language`}>Language</label><NativeSelect id={`${snippet.id}-language`} value={snippet.language} onChange={e => update(snippet.id, { language: e.target.value as CodeSnippet["language"] })}>{codeLanguages.map(l => <option value={l} key={l}>{codeLanguageLabels[l]}</option>)}</NativeSelect></div>
        <div className="form-field"><label htmlFor={`${snippet.id}-start`}>Starting line</label><Input id={`${snippet.id}-start`} type="number" min={1} max={999999} step={1} required value={snippet.startLine} onChange={e => update(snippet.id, { startLine: e.target.valueAsNumber || 1 })}/></div>
      </div>
      <div className="form-field"><label htmlFor={`${snippet.id}-code`}>Code</label><Textarea id={`${snippet.id}-code`} className="code-textarea" value={snippet.code} rows={7} maxLength={16000} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder="Paste the code excerpt…" onChange={e => update(snippet.id, { code: e.target.value })}/></div>
      {snippet.code && <EvidenceCode snippet={snippet} onHighlightChange={highlightedLines => update(snippet.id, { highlightedLines })}/>}
    </section>)}
  </div>;
}
