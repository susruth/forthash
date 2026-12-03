# FortHash public sample audit report

`forthash-sample-audit-report.pdf` is a fictional Sample Vault engagement rendered with the audit workspace's standard PDF engine. It demonstrates the report structure and highlighted finding evidence that a customer can receive. No audit, test execution, client response or retest was performed for this sample. Dates, paths, code, findings and remediation states are illustrative.

Every page has a subtle diagonal SAMPLE watermark and a small PUBLIC SAMPLE / FICTIONAL ENGAGEMENT footer. The cover identifies the document as a sample. No certification or verification seal is asserted.

The report uses the current ice, slate and coral web palette, including code evidence. Export colors are shared with the sample-label overlay through `dashboard/lib/report-palette.json`; generation checks those colors against the marketing web theme. Website PDF and cover links include the document hash so browsers pick up a regenerated edition.

The PDF is created by `scripts/generate-sample-audit.mjs` and `scripts/finalize-sample-audit.py`. The latter adds public-sample page furniture without changing the standard report pagination. The authoritative deliverable is also saved in `output/pdf/forthash-sample-audit-report.pdf`.

`forthash-sample-audit-report-cover.png` is rendered from the actual first page. `forthash-sample-audit-report.json` records the actual page count, image dimensions and SHA-256 hash used by the website build.

The earlier Aave / Trail of Bits layout comparison is archived outside the website's public assets. It is no longer used as the marketing site's sample report.
