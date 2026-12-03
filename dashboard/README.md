# FortHash Audit Workspace

Private shared engagements, findings, and versioned security reports. Built with React, Vinext, shadcn/ui, Cloudflare D1, and PDF-LIB.

## Auditor workflow

1. Create an engagement and define its scope, code snapshot, reviewers, and review dates.
2. Add findings with severity, status, location, description, impact, evidence, recommendations, and resolution notes. In Evidence, add code snippets with a filename, language, and original starting line; click line numbers to emphasize relevant lines, or Shift-click to select a range.
3. Keep incomplete work as Draft. Open, Acknowledged, and Resolved findings are included in reports; drafts are excluded.
4. Add each finding once: category, severity, status, description, impact, evidence, recommendation and resolution notes.
5. Click Generate report. The fixed FortHash template automatically creates the executive summary, project dashboard, engagement goals, code maturity observations, recommendations summary, classifications, token integration reference, code quality recommendations and fix logs, along with the core scope and detailed findings. Auditors do not select, order or write report sections. Previous versions stay available in Reports.

## Access and data

The Site starts owner-private. Invite the intended auditors through the Site's sharing controls; every invited auditor can work with this shared audit workspace. Site sharing roles govern access to the Site, rather than separate per-engagement roles. Keep the Site restricted to the audit team.

Every API read and write requires a platform-authenticated user. Production identity comes from Sites dispatch, and the platform's access policy restricts the audience. Writes also validate origin and input. Concurrent edits use revision checks, and finding/report counters are allocated in database batches. Report requests are idempotent, and saved snapshots cannot be edited through the application.

Audit records and report snapshots live in D1, not browser storage. PDF generation runs in the browser using the original self-hosted FortHash fonts and a math fallback; report content is not sent to a third-party PDF service. Unsupported font characters are represented by their Unicode code point rather than silently discarded. Long cover names are abbreviated visibly; full values appear in report metadata.

## Development

Use Node 22.13 or newer. Install the existing lockfile with `npm run install:ci`, then run `npm run dev -- --hostname 127.0.0.1 --port 5173`. The portable starter supplies loopback-only mock sign-in; it is excluded from production.

The schema is in `db/schema.ts`. Generate migrations with `npm run db:generate` and inspect their SQL. Build before applying local migrations to the generated Wrangler configuration. Published migrations are immutable; append a new migration for later schema changes.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_low_carnage.sql
```

## Verification

With the local development server running on 127.0.0.1:5173:

```sh
node scripts/verify-audit.mjs
node scripts/verify-code-evidence.mjs
node scripts/verify-report-pdf.mjs
npx tsc --noEmit
```

The API checks cover authentication, origin restrictions, input validation, concurrent finding/report numbering, stale edit rejection, draft exclusion, immutable report snapshots, and idempotent report generation. Code evidence uses Shiki with a custom FortHash theme and a shared token renderer for browser previews and selectable PDF text. The supported languages are Solidity, Rust, Noir, TypeScript, JSON, Bash, and plain text. Noir uses the official `noir-lang/vscode-noir` TextMate grammar, bundled locally with its Apache-2.0 license in `vendor/noir`. Code settings are stored with findings and frozen into report snapshots; old findings and snapshots remain readable. PDF checks exercise font embedding, long identifiers, Unicode, colored wrapping, and multipage content.

Test records stay in the local preview database. Generated QA artifacts are in ignored `.sites-runtime/`; they are excluded from publication. The production database starts empty.

## Publishing

This project has its own Site identity in `.openai/hosting.json`. Use the Sites workflow to push the exact source, package the Worker and migration output, and publish the saved version. The FortHash marketing site is a separate project.

New report snapshots use the fixed `forthash-standard-v1` template. Section content and the generated summary are resolved and frozen at generation time. Finding categories drive the engineering, code quality and token integration summaries. Token checklist items remain "Not assessed" because the finding workflow does not record individual check results; finding counts do not produce maturity grades. Existing custom report snapshots are preserved and remain exportable. Previously authored engagement content remains in storage but is not used to construct new standard reports. The custom section editor and its write endpoint have been retired.

Run `node scripts/verify-standard-report.mjs` after `verify-audit.mjs` to exercise fixed section order, generated summaries, classification, unassessed states and immutable content. Then run `node scripts/verify-report-pdf.mjs` to check current and legacy PDF exports.
