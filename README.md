# FortHash

FortHash’s marketing website, internal audit workspace and interactive cryptography lab share this repository.

## Projects

| Directory | Purpose |
| --- | --- |
| `site/` | Static marketing website, service pages, research guides, and the public sample report viewer |
| `dashboard/` | Audit engagements, findings, code evidence, and versioned PDF reports built with React, Vinext, shadcn/ui, and Cloudflare D1 |
| [`arena/`](arena/README.md) | Interactive cryptography briefings, a node-based laboratory and browser-local research progress |
| `architecture/` | Proposed audit lifecycle and integration architecture |
| `scripts/` | Public sample-report generation and historical report-comparison utilities |

## Marketing website

Use Node.js 22.13 or newer. The marketing site has no npm dependencies.

```sh
npm --prefix site run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory site/dist
```

Open <http://127.0.0.1:4173/>. Edit templates and content in `site/src/`, then rebuild. Brand assets and downloadable reports live in `site/public/`.

The enquiry form currently prepares an email draft; the planned Cloudflare enquiry backend is not implemented. Canonical URLs still point to the existing ChatGPT Site, and the visible layout grid is enabled for design review.

## Cryptography arena

Run the standalone learning platform from the repository root.

```sh
npm --prefix arena ci
npm --prefix arena run dev -- --port 5173 --strictPort
```

Open [Arena](http://localhost:5173/) and create a local researcher ID. If the dashboard is already using port 5173, substitute 5174 for manual exploration. Arena’s browser tests and screenshot tooling use port 5173. See the [Arena README](arena/README.md) for test setup, saved circuits and assignment authoring.

## Audit workspace

```sh
cd dashboard
npm run install:ci
npm run dev -- --hostname 127.0.0.1 --port 5173
```

See [dashboard/README.md](dashboard/README.md) for authentication, local database migrations, report generation, and verification commands. The local preview supplies loopback-only mock sign-in. Production access depends on the existing Sites authentication and sharing controls.

## Sample report

The public report in `site/public/reports/` is a fictional demonstration generated with the workspace's PDF renderer. Its findings and statuses do not represent an actual audit.

To regenerate it, install the dashboard dependencies, Python packages `pypdf`, `reportlab`, and `Pillow`, and Poppler's `pdftoppm`, then run from this directory:

```sh
node scripts/generate-sample-audit.mjs
python3 scripts/finalize-sample-audit.py
npm --prefix site run build
```

The older Trail of Bits comparison scripts require local reference files that are not part of this repository. They are not needed to build either application.

## Deployment and local files

Each application retains its existing Sites identity in `.openai/hosting.json`. Source control does not deploy either application automatically. Deployment, production database migrations, custom domains, and secrets are configured separately.

Dependencies, build output, local database state, credentials, generated banner concepts, archived report experiments, and review screenshots are ignored. Committed brand assets and vendored dependencies retain their accompanying licenses and notices.
