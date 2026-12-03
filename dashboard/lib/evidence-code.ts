import type { HighlighterCore, ThemeRegistration } from "shiki/core";

export const codeLanguages = ["solidity", "rust", "noir", "typescript", "json", "bash", "text"] as const;
export type CodeLanguage = typeof codeLanguages[number];
export const codeLanguageLabels: Record<CodeLanguage, string> = { solidity: "Solidity", rust: "Rust", noir: "Noir", typescript: "TypeScript", json: "JSON", bash: "Bash", text: "Plain text / logs" };
export type CodeSnippet = { id: string; filename: string; language: CodeLanguage; code: string; startLine: number; highlightedLines: number[] };
export type CodeToken = { content: string; color: string };
export type CodeLine = { tokens: CodeToken[]; sourceLine: number; relativeLine: number; highlighted: boolean };
export const codePalette = { background: "#F2F0EA", foreground: "#0B0D0E", comment: "#4C5254", keyword: "#65408B", string: "#315F3A", number: "#935024", function: "#245D7A", emphasis: "#E1F2BE", marker: "#B7F34A" };
export const forthashCodeTheme: ThemeRegistration = {
  name: "forthash-code", type: "light",
  colors: { "editor.background": codePalette.background, "editor.foreground": codePalette.foreground },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: codePalette.comment } },
    { scope: ["keyword", "storage"], settings: { foreground: codePalette.keyword } },
    { scope: ["string"], settings: { foreground: codePalette.string } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: codePalette.number } },
    { scope: ["entity.name.function", "support.function", "entity.name.type", "support.type"], settings: { foreground: codePalette.function } },
  ],
};

// Normalize only line endings; tabs and indentation remain part of the evidence.
export const normalizeCode = (code: string) => code.replaceAll("\r\n", "\n").replaceAll("\r", "\n");
export function plainCodeLines(snippet: CodeSnippet): CodeLine[] {
  return normalizeCode(snippet.code).split("\n").map((content, index) => ({ tokens: [{ content, color: codePalette.foreground }], sourceLine: snippet.startLine + index, relativeLine: index + 1, highlighted: snippet.highlightedLines.includes(index + 1) }));
}

let highlighter: Promise<HighlighterCore> | undefined;
const languageLoads = new Map<string, Promise<void>>();
const grammars = {
  solidity: () => import("shiki/langs/solidity.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  noir: () => import("./grammars/noir"),
  json: () => import("shiki/langs/json.mjs"),
  bash: () => import("shiki/langs/bash.mjs"),
};
async function getHighlighter() {
  if (!highlighter) {
    highlighter = Promise.all([import("shiki/core"), import("shiki/engine/javascript")]).then(([core, engine]) => core.createHighlighterCore({ themes: [forthashCodeTheme], langs: [], engine: engine.createJavaScriptRegexEngine() }));
    highlighter.catch(() => { highlighter = undefined; });
  }
  return highlighter;
}
export async function highlightCode(snippet: CodeSnippet): Promise<CodeLine[]> {
  const lines = plainCodeLines(snippet);
  if (snippet.language === "text") return lines;
  const h = await getHighlighter();
  if (!languageLoads.has(snippet.language)) {
    const loading = grammars[snippet.language]().then(module => h.loadLanguage(module.default));
    languageLoads.set(snippet.language, loading);
    loading.catch(() => languageLoads.delete(snippet.language));
  }
  await languageLoads.get(snippet.language);
  const { tokens } = h.codeToTokens(normalizeCode(snippet.code), { lang: snippet.language, theme: "forthash-code" });
  return lines.map((line, index) => ({ ...line, tokens: (tokens[index] || []).map(token => ({ content: token.content, color: token.color || codePalette.foreground })) }));
}

// PDF wrapping preserves token colors, whitespace, and source-line identity.
export function wrapCodeTokens(tokens: CodeToken[], measure: (text: string) => number, width: number): CodeToken[][] {
  const rows: CodeToken[][] = []; let row: CodeToken[] = [], used = 0;
  for (const token of tokens) for (const char of Array.from(token.content.replaceAll("\t", "    "))) {
    const size = measure(char);
    if (used + size > width && row.length) { rows.push(row); row = []; used = 0; }
    const last = row.at(-1);
    if (last?.color === token.color) last.content += char;
    else row.push({ content: char, color: token.color });
    used += size;
  }
  rows.push(row); return rows;
}
