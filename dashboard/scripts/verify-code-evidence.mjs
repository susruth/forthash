import { build } from "esbuild";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";
await mkdir(".sites-runtime", { recursive: true });
const output = path.resolve(".sites-runtime/code-evidence-module.mjs");
await build({ entryPoints: ["lib/evidence-code.ts"], outfile: output, bundle: true, platform: "node", format: "esm", target: "node22", logLevel: "silent" });
const { highlightCode, wrapCodeTokens, codeLanguages, codePalette } = await import(pathToFileURL(output));
const examples = {
  solidity: '/* A multiline comment\n   remains a comment. */\nfunction setGuardian(address next) external {\n    require(next != address(0), "zero address");\n    guardian = next;\n}',
  typescript: 'const amount: number = 42; // amount\nconsole.log("evidence");',
  rust: 'fn main() { let amount = 42; println!("evidence"); }',
  noir: '/* A multiline comment\n   remains a comment. */\npub unconstrained fn helper(value: Field) -> Field {\n    let message = "evidence";\n    value + 42\n}\nfn main(secret: Field, expected: pub Field) {\n    assert(secret * secret == expected);\n}',
  json: '{ "amount": 42, "safe": false }',
  bash: '# reproduce\nprintf "%s" "evidence"',
  text: '<script>alert("literal evidence")</script>\n\tIndented ≤ ≥ α β → café.',
};
for (const language of codeLanguages) {
  const snippet = { id: "test", filename: "test", language, code: examples[language], startLine: 42, highlightedLines: [2] };
  const lines = await highlightCode(snippet);
  assert.equal(lines.map(l => l.tokens.map(t => t.content).join("")).join("\n"), snippet.code, `${language}: no code may be changed or dropped`);
  assert.equal(lines[0].sourceLine, 42);
  if (lines.length > 1) assert.equal(lines[1].highlighted, true);
  if (language !== "text") assert.ok(new Set(lines.flatMap(l => l.tokens.map(t => t.color))).size > 1, `${language}: real grammar-based colors must be present`);
  if (["solidity", "noir"].includes(language)) assert.ok(lines[1].tokens.every(t => t.color === codePalette.comment), "Multiline comment state must carry to the next source line");
  if (language === "noir") {
    const tokens=lines.flatMap(l=>l.tokens);
    assert.ok(tokens.some(t=>t.content.includes("Field") && t.color===codePalette.function), "Noir Field types must receive type highlighting");
    assert.ok(tokens.some(t=>t.content.includes("unconstrained") && t.color===codePalette.keyword), "Noir-specific unconstrained keyword must be highlighted");
    assert.ok(tokens.some(t=>t.content.includes("42") && t.color===codePalette.number));
    assert.ok(tokens.some(t=>t.content.includes("evidence") && t.color===codePalette.string));
  }
}
const tokens = [{ content: "    "+"veryLongIdentifier".repeat(50), color: codePalette.keyword }, { content: '\t// Unicode ≤ α', color: codePalette.comment }];
const wrapped = wrapCodeTokens(tokens, text => Array.from(text).length, 32);
assert.equal(wrapped.flat().map(t => t.content).join(""), tokens.map(t => t.content.replaceAll("\t", "    ")).join(""), "PDF wrapping must preserve all whitespace and characters");
assert.ok(wrapped.every(row => Array.from(row.map(t => t.content).join("")).length <= 32));
assert.equal(wrapped[0][0].color, codePalette.keyword);
assert.equal(wrapped.at(-1).at(-1).color, codePalette.comment);
assert.deepEqual(wrapCodeTokens([], s => s.length, 32), [[]], "Blank source lines need one visual row");
console.log("Code evidence checks passed: all seven grammars including Solidity, Rust, and Noir; Noir-specific keywords and Field types; unchanged source, multiline comments, source numbers, emphasis, Unicode, and lossless colored wrapping.");
