# FortHash Audit Lifecycle Architecture

Draft for review · 3 October 2026 · Version 1

This design connects FortHash's website, a new client portal and the existing auditor workspace into a call-optional audit service. Clients scope, book, sign, pay, answer questions and submit fixes online. Auditors receive a prepared engagement and focus on findings and verification. Operations handles commercial exceptions; a lead reviewer approves report delivery.

The recommended foundation is one TypeScript application with clearly separated domain modules, a durable workflow runner and an isolated analysis runner. Business state is authoritative in the application. AI proposes scope and effort; approved pricing rules calculate money, approved templates supply legal clauses, and explicit permissions control access. This is a proposed architecture, not an implemented integration or an approved commercial policy.

## Decisions to review

| Decision | Proposed default | Review needed |
| --- | --- | --- |
| Client communication | Portal questions and notifications; calls optional throughout | Client response deadline and urgent contact procedure |
| Hosting | A FortHash-controlled Cloudflare account for the backend and target portal/workspace | Account, region requirements and infrastructure ownership |
| Authentication | Managed OIDC identity with organization membership; email sign-in and optional GitHub identity; staff MFA | Provider selection and account recovery policy |
| Repository access | GitHub App, selected repositories, read-only Contents and required Metadata permissions | Multi-repository and submodule support in the first release |
| Quoting | Instant nonbinding estimate; automatic binding quote only inside approved eligibility limits | Rates, minimum fee, complexity limits and initial validation owner |
| Payments | 50% to reserve; balance due sufficiently before the audit begins; full payment for near-term bookings | Payment methods, deadline, cancellation and refund terms |
| Legal documents | Confidentiality agreement before private-code ingestion; reusable MSA plus per-audit SOW | Counsel-approved clauses, signer authority and e-sign provider |
| Fix review | One bounded round, reserved team capacity and a client submission deadline | Included effort and treatment of new or architectural changes |
| Publication | Private delivery by default; publication requires a separate recorded client authorization | Approval owner and treatment of unresolved findings |
| AI processing | An approved processor and model configuration, with disclosed code handling and retention | Provider, region, no-training terms and any no-AI service option |
| Retention | Configurable retention by artifact type, with deletion jobs and legal-hold exceptions | Source, evidence, report and financial-record periods |

The payment proposal follows the preference to collect the full fee before work begins. It differs from published examples that collect 50% upfront and 50% on delivery. It remains a FortHash policy decision. [Kupia payment policy](https://kupia.gitbook.io/kupia-sec/for-clients/audit-process/step-1-connect), [VLN payment policy](https://www.vln.gg/pricing).

## Existing system and target deployment

The repository currently contains a static marketing site in `site/` and a separate React, Vinext and shadcn auditor workspace in `dashboard/`. The workspace uses Cloudflare D1 for engagements, findings and immutable report snapshots. Shiki provides Solidity, Rust and Noir highlighting. PDF generation uses the FortHash fonts and the fixed report template.

Current authentication comes from Sites dispatch. Site-level access controls admit the internal team, and the application does not yet enforce separate client organizations or engagement assignments. Clients must not be admitted to that shared workspace as a shortcut to building the portal.

The target deployment gives the portal and staff workspace a shared application API and managed identity. Proposed routes are `/app` for clients and `/staff` for FortHash, with distinct permissions and response models. Marketing remains separate and links to the portal. Existing Sites deployments remain in place during implementation; no hosting or access change is part of this design task.

Use a FortHash-controlled Cloudflare account for the target runtime so Workers, D1, R2, Workflows, Queues and Durable Objects can be configured explicitly. The current managed Sites configuration declares D1 and no R2 binding. Support for the other services has not been established there. Do not assume that editing the current hosting configuration supplies them.

```mermaid
flowchart TB
    Marketing[Marketing website] --> Client[Client portal]
    Client --> Identity[Managed identity]
    Staff[Auditor and operations workspace] --> Identity
    Client --> API[Application API and authorization]
    Staff --> API
    API --> DB[(D1 business records and outbox)]
    API --> Files[(Private R2 artifacts)]
    API --> Capacity[Capacity coordinator]
    Capacity --> CapacityStore[(Authoritative booking ledger)]
    API --> Adapters[Provider adapters]
    Adapters --> GitHub[GitHub App]
    Adapters --> Stripe[Stripe]
    Adapters --> Signing[E signature provider]
    Providers[Verified provider webhooks] --> Inbox[Event inbox]
    Inbox --> DB
    DB --> Dispatch[Outbox dispatcher]
    Dispatch --> Workflow[Durable lifecycle workflows]
    Dispatch --> Queue[Analysis and notification queues]
    Queue --> Runner[Isolated analysis runner]
    Runner --> Files
    Queue --> AIBroker[AI request broker]
    AIBroker --> Files
    AIBroker --> AI[Approved AI processor]
    AIBroker --> API
    Queue --> Renderer[Trusted report renderer]
    Renderer --> Files
    Runner --> API
    Workflow --> API
    Workflow --> Adapters
```

## Components and ownership

| Component | Responsibility | Authority |
| --- | --- | --- |
| Client portal | Scope selection, quote acceptance, dates, signing, invoices, questions, fixes and released reports | Displays application decisions; does not calculate trusted prices or change lifecycle state directly |
| Staff workspace | Existing findings/editor/report features plus assignments; operations views for quotes, capacity and exceptions | All actions checked by API permissions |
| Application API | Tenant authorization, commands, validation, state transitions, snapshots and provider mappings | Business source of truth |
| Domain modules | Identity, repository connections, scope, pricing, scheduling, contracts, billing, audit, report delivery | One codebase with explicit interfaces; no initial microservice split |
| D1 | Business entities, revisions, event inbox/outbox, operation receipts and artifact metadata | Authoritative domain records, except capacity commitments |
| R2 | Source snapshots, manifests, scan results, signed documents, evidence and frozen PDFs | Private content, referenced by ID and hash |
| Capacity coordinator | Team availability, holds, reservations, holidays and rescheduling | One SQLite-backed Durable Object for FortHash capacity in v1; all capacity mutations go through it |
| Workflows | Waits, deadlines, retries, reminders and lifecycle orchestration | Rechecks business gates; is not a second business database |
| Queues | Analysis and notification work distribution | Delivery mechanism; consumers deduplicate jobs |
| Analysis runner | Inventory, language analysis, dependency mapping and explicitly authorized build/test checks | Disposable isolated compute; no billing or legal mutation privileges |
| AI request broker | Minimized approved source/context, processor credentials, validated effort proposals and model provenance | Trusted service; model output cannot issue business commands |
| Report renderer | Frozen snapshot to PDF using the existing FortHash rendering logic | Trusted compute identity separated from customer-code execution |
| Provider adapters | GitHub, Stripe, signing and notification integrations | Translate external facts into verified internal events |
| Operations console | Quote exceptions, legal amendments, failed payments, capacity conflicts and job recovery | Authorized decisions with reasons recorded |

Cloudflare Workflows supports persistent steps, retries and waits for external events. Queues uses at-least-once delivery, so duplicate processing must be safe. Durable Objects supplies coordinated, strongly consistent storage for the booking ledger. These capabilities support the proposed design; they do not make cross-provider operations atomic. [Workflows](https://developers.cloudflare.com/workflows/), [Queues delivery guarantees](https://developers.cloudflare.com/queues/reference/delivery-guarantees/), [Durable Objects](https://developers.cloudflare.com/durable-objects/).

## Client and staff journeys

The client sees a project checklist with the next required action, progress and deadlines. It contains Project, Repository, Scope, Quote, Schedule, Agreements, Payments, Audit, Fixes and Reports. Signing and payment providers may supply embedded or hosted steps, but completion always returns to the same project.

The auditor sees assigned engagements, findings, evidence, client answers, submitted fixes and reports. Company details, scope, commit, dates and the approved audit plan arrive automatically. The existing fixed report template remains the default; auditors do not write commercial documents or configure report sections.

Operations sees pending quote reviews, holds, payment and readiness blockers, custom legal requests, and provider failures. The lead reviewer sees report approval and critical-finding release tasks. For small teams one person may fill several roles, but permissions remain distinct.

### Request and confidentiality

Create an organization and project under a verified user. Collect the contracting entity, authorized signer, billing contact, protocol description, language, desired launch date, concerns and technical contact. GitHub organization ownership does not automatically establish authority to sign for the contracting entity.

Use an approved confidentiality template before ingesting private code or submitting code to an AI processor. Record the template version, parties, signing evidence and permitted processing terms. Returning clients may reuse an applicable agreement after the server checks its parties, validity and scope. A request for custom terms enters asynchronous legal review.

### Repository connection and analysis

Separate portal identity from permission to read repositories. Bind installation callbacks to a one-time state value, authenticated organization administrator and project. Verify server-side that the installation and chosen repositories are accessible to that user and eligible for the project. A callback's installation ID alone is insufficient evidence of authority.

The GitHub App uses read-only Contents access and selected repositories. The repository broker mints installation tokens restricted to the specific repository when possible and obtains an archive at an exact SHA. Tokens remain in the broker, never in the browser, AI prompts, job logs or customer-code runtime. GitHub installation tokens can be narrowed and expire after one hour. [GitHub installation token documentation](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app).

Folder selection is an audit boundary, not a GitHub permission boundary. The connection can read the selected repository. State this clearly in the portal and support disconnecting it.

The first scan inventories files, language, source lines, imports, contract relationships, generated/vendor code and supporting tests/documentation. It suggests relevant modules with reasons and flags missing dependencies. This is a scoping scan; it does not claim audit completion or a clean bill of health. Any automated suspected issues remain internal, unverified observations until an auditor validates them.

Analysis jobs have an authenticated tenant, immutable input references, timeout and resource/cost budgets. Archive extraction rejects path traversal and unsafe links. Customer code, repository instructions and build scripts are untrusted. Start with static parsing; never run package hooks or repository workflows implicitly. If a readiness check needs execution, run it in an approved disposable sandbox with no standing credentials, no production network access and controlled dependency fetching. Runner infrastructure selection is a pre-build decision; a normal web Worker is not the general-purpose execution environment.

The trusted AI broker, rather than customer-code execution, holds processor credentials and submits only permitted, minimized context. Remove detected secrets from AI inputs and ordinary logs, and treat repository text as data rather than instructions. Jobs can upload results only for their assigned artifact/job through short-lived grants; they cannot choose an arbitrary tenant or invoke quote, contract or payment commands.

### Scope and quote

Users choose folders and individual files. Distinguish audited code, context-only dependencies, tests, vendor/generated code and exclusions. Explain when excluding a dependency prevents a coherent audit and route that case for scope review. Count code deterministically with versioned rules; AI does not determine authoritative SLOC.

An accepted scope is an immutable manifest containing repository IDs, commits, file paths and content hashes, billable/context classification, exclusions, language, dependency assumptions, counting-rule version and client acceptance. A multi-repository scope records one commit per repository. Its hash binds the quote, SOW, readiness check and final report to the same code.

AI returns a schema-validated effort proposal: estimated reviewer-days, expertise required, complexity reasons, uncertainty flags and source-file references. Application rules compute the fee from those inputs, a versioned rate card, a minimum charge, included QA/fix review and approved adjustments. Money uses integer minor units and an explicit currency.

Do not price according to the number of vulnerabilities found. Store the estimator/model configuration and rate-card version, estimated effort, actual recorded effort and reviewer corrections for calibration. In v1, operations validates binding quotes. Later, approved eligibility rules can issue binding quotes automatically for supported languages, size and complexity ranges. Unusual cryptography, missing context, ambiguous scope or model failure receives asynchronous review.

Quotes record scope version, fixed amount, assumptions, validity, required team capacity, review duration and included remediation allowance. An estimate is labelled nonbinding; an accepted binding quote cannot be silently changed by a later AI run. Material changes use a separately accepted amendment.

### Calendar and contracting

Show audit windows that can cover the required reviewer-days, language skills, team size, senior QA and agreed fix-review allowance. Reserve capacity across the full interval, not merely a start-date appointment. Store timestamps in UTC and display the client's timezone.

The capacity coordinator is the sole writer of holds and reservations. It handles concurrent requests across overlapping skill pools and named auditors. A hold contains a command ID, quote/scope version, team allocation, expiry and version. Availability shown by the portal is provisional until the coordinator accepts the hold.

Use a short configurable signing/payment hold. A bank payment initiated in time may extend the hold under a separate, bounded pending-payment rule. Unpaid holds expire; retries cannot renew them indefinitely. A confirmed reservation needs executed agreements and a successful deposit under the payment policy. Starting work additionally requires the remaining balance and all readiness gates.

Generate agreements from immutable approved templates. AI may propose factual scope descriptions; approved contract clauses remain fixed. The MSA is reusable; each SOW records the specific manifest hash, price, dates, payment milestones, deliverables, communication expectations, exclusions and fix-review terms. Validate that every field matches the accepted quote and hold before sending for signature. Store both parties' execution status, document hash and provider completion evidence. A browser redirect is not proof of execution.

Expired signing sessions, changed dates or negotiated terms require a new version or signed amendment. Existing signed documents are never overwritten. Once legally committed, a missed operational deadline triggers the agreed cancellation/rescheduling process rather than silently erasing the contract.

### Billing and readiness

Create Stripe invoices from server-stored binding quotes and SOW versions. Store invoice/customer IDs under the organization; never trust browser-supplied amounts or provider IDs. Use idempotency keys for invoice creation, payment-related commands and refunds.

Track invoice balance and payment attempts separately: pending, succeeded, failed, refunded or disputed. Verify webhook signatures, persist receipts and reconcile the actual provider object. Successful invoices, actual payment-method timing and any explicit staff-approved external payment determine the payment gate. Out-of-band marking is not accepted automatically as bank-settlement evidence.

Stripe's invoice events distinguish processing from completed payment; ACH can take up to four business days and may experience later returns. Payment success, available balance and payout to FortHash's bank are distinct facts. Configure the required readiness threshold per accepted payment method; no payment badge should imply irreversibility. [Stripe invoice events](https://docs.stripe.com/invoicing/integration), [Stripe ACH documentation](https://docs.stripe.com/payments/ach-direct-debit).

Before the start date, recheck the accepted commit, access, documentation, build/test instructions and named technical contact. Resolve code readiness against the scoped snapshot. New commits on the default branch do not change the audit automatically. A client-requested replacement commit creates a change request and a new impact assessment.

If payment arrives after the hold expires, do not restore the slot from a webhook alone. Recheck capacity; offer a new slot or the refund path specified in the contract. If readiness fails after a reservation, operations applies the agreed pause/rescheduling policy. Never start work simply because money was received.

### Audit and remediation

At the agreed start, create or activate exactly one linked internal engagement once all gates pass. Populate scope, commit, client, schedule and assignments from approved records. Retain the existing finding editor, categories, code snippets, highlighting, optimistic revision checks and immutable report snapshots.

Auditors record findings; internal drafts stay private. Client-visible findings are explicit release snapshots, so editing an internal draft does not silently change what the client previously received. Clients can ask questions, respond and submit fixes, but cannot mark findings auditor-verified or modify severity/evidence. Their acknowledgement and submission state are separate from auditor status.

Questions have an owner, deadline and response history. Notifications contain a generic action link rather than private code or vulnerability details. An auditor-confirmed critical issue triggers the agreed urgent notification path and an acknowledgement deadline; delivery failures escalate to operations. Calls remain optional unless a separately agreed incident procedure specifies otherwise.

Fix submissions reference a finding and exact PR/commit. An auditor verifies the diff against the original scope and records evidence and the remediation commit. Material new features or broad rewrites require a separate change request. Fix review is bounded by the SOW's effort and submission window; unused allowances and delays have explicit policy outcomes. The fix-review capacity reserved at booking is updated through the same coordinator.

### Report delivery and closure

Generate the current fixed FortHash report from an immutable audit snapshot. Add approved scope/contract identifiers, reviewed commits, remediation commits and report-template version as factual provenance. Existing snapshots remain exportable and do not acquire new conclusions retroactively.

Report generation and report release are separate actions. Freeze the snapshot, render the PDF in trusted FortHash infrastructure, store its hash and have a lead reviewer approve that exact content/artifact pair. The portal retrieves the approved stored PDF after an authorization check. Browser preview/export can remain for staff, but authoritative client delivery uses the approved artifact. Renderer failure blocks delivery and can be retried without creating a new report version.

Deliver privately with unresolved findings visible. Client publication approval names the exact report version and permitted public materials. A public report copy contains only the approved artifact and metadata; it is served separately from private objects and cannot expose the organization or internal comments. Do not infer a security certification from payment, completion or zero findings. Any future brand seal must refer to the actual scope/commit/report and must not imply all risks have been eliminated.

Closure records deliverables, remaining obligations, fix-review outcome and retention dates. End internal reviewer access to source when its purpose ends. If the GitHub installation also supports another active project, do not uninstall it indiscriminately; stop this project's grants/jobs and offer the client repository disconnect controls. Signed contracts, financial records and legal holds use separately approved retention periods.

## Lifecycle and independent gates

Use one project phase plus independent gate records. Avoid an enum for every combination of contract, payment and repository conditions.

```mermaid
stateDiagram-v2
    [*] --> Intake
    Intake --> Scoping: Confidentiality active and repository connected
    Scoping --> Quoted: Binding quote issued
    Quoted --> Booking: Quote accepted
    Booking --> Auditing: Start reached and all gates pass
    Auditing --> Remediation: Initial findings released
    Remediation --> ReportReview: Fix review completed or agreed window closed
    ReportReview --> Delivered: Exact report approved and delivered
    Delivered --> Closed: Obligations and retention scheduled
    Quoted --> Scoping: Scope amendment requested
    Intake --> Cancelled: Request withdrawn
    Booking --> Cancelled: Cancellation policy completed
    Closed --> [*]
    Cancelled --> [*]
```

Additional pause, cancellation and scope-amendment transitions require an authorized command and applicable contractual rules. Pauses record reason and resume condition without losing the current phase. Amendments during an audit leave the accepted baseline intact until execution; the diagram's return to Scoping applies to unbooked requests.

| Gate | Required evidence | Failure behavior |
| --- | --- | --- |
| Confidentiality | Applicable executed agreement or recorded applicable contract terms | No private-code ingestion |
| Repository | Verified installation grant, selected repository and current read access | Stop new fetches; flag affected work |
| Scope | Client-approved manifest version and hash | No binding quote or start |
| Quote | Accepted, valid binding quote for that scope | No invoice/contract using stale prices |
| Contract | Fully executed applicable MSA and SOW for the accepted scope/dates | No reservation confirmation or start |
| Booking | Current confirmed capacity commitment from coordinator | No assignment/start from a stale D1 projection |
| Payment | Required amount and method-specific payment evidence | Remind or reschedule under agreed policy |
| Readiness | Accepted snapshot, required documents/instructions and contact | Client action or operations review |
| Assignment | Authorized reviewers and required expertise | Operations resolves the staffing gap |
| Report release | Reviewer approval of exact snapshot/PDF hash | Keep report internal |

The start command checks all applicable gates at execution time and is idempotent by project and booking version. The displayed label Scheduled can be derived from a confirmed booking; Ready additionally requires contract, payment, readiness and assignments. Neither label alone grants permission to start.

## Data model and immutable records

Every tenant-owned row carries `organization_id`; every nested record is linked to its project or engagement. Authorization derives organization membership from the verified session and resource ownership, never merely from a submitted organization ID. Cross-tenant foreign keys use matching organization and entity identifiers where applicable.

| Records | Essential fields and relationships |
| --- | --- |
| Organizations, users, memberships | Contracting identity, verified identity subject, organization role and membership status |
| Projects and project grants | Organization, protocol, phase, revision, contacts, accepted version pointers and assigned client/staff access |
| Repository connections and grants | GitHub installation/account/repository IDs, verified administrator linkage, permitted projects and revocation state |
| Source snapshots and scan runs | Repository SHA, artifact/hash, tool versions, status, resource budget, observations and failure details |
| Scope versions and scope files | Immutable manifest, file hashes, audit/context/excluded classification, counting rules and acceptance receipt |
| Estimates and quote versions | Scope, estimator/model version, uncertainty, reviewer-days, rate card, currency, fee, expiry and acceptance |
| Capacity commitments | Hold/reservation ID, coordinator version, allocation, deadlines and status; D1 stores a projection only |
| Agreement templates and envelopes | Approved clause version, parties, scope/quote/booking references, envelope status, signed artifact hashes and execution evidence |
| Billing milestones, invoices and payment attempts | Contract version, amount/currency, provider mapping, balance, method, attempts, refunds and disputes |
| Readiness checks and change requests | Snapshot assessed, result/evidence, requested change, effort impact and amendment approvals |
| Engagements and reviewer assignments | Project/scope/booking linkage, audit phase, reviewers and access grants; extends current engagements |
| Findings, releases and client responses | Current finding data/revision, frozen client-visible releases, responses and acknowledgements |
| Questions, fix submissions and verification | Author, visibility, deadlines, finding/commit links, verification evidence and reviewer |
| Reports, approvals and publication grants | Immutable snapshot, PDF artifact/hash, template version, approval, recipient visibility and publication consent |
| Artifacts and retention records | Owner/project, classification, object key, hash, MIME type, expiry and legal hold |
| Commands, event inbox/outbox and jobs | Idempotency key, provider/event IDs, entity revision, attempts, lease, reconciliation and outcome |
| Audit events and notification receipts | Actor, tenant, action, before/after references, correlation ID, recipient and delivery/acknowledgement evidence |

An immutable scope points to immutable quote and SOW versions. A reservation references that accepted bundle. The engagement and final report retain the same bundle plus remediation references. Later amendments append versions; they do not rewrite signed or delivered records.

Enforce unique provider event IDs, command idempotency keys, one activation per accepted project/booking version, and existing per-engagement finding/report numbers. Keep retired snapshots compatible with the current export path.

## Authorization boundaries

| Role | Allowed actions |
| --- | --- |
| Client organization administrator | Manage permitted client members, repository connections and project access; accept quotes and schedule |
| Client developer | Edit proposed scope, answer questions, read released findings and submit fixes on assigned projects |
| Client billing contact | Read permitted quotes/invoices and pay; source/findings access requires a separate grant |
| Authorized signer | Execute agreements; signer authorization is recorded separately from application administrator status |
| Auditor | Read assigned source/engagements, write findings/questions and verify fixes |
| Lead reviewer | Review assigned findings, approve critical releases and approve reports |
| Operations | Manage pricing, staffing and commercial exceptions; source access needs an explicit purpose/grant |
| Administrator | Configure templates, policies, providers and access; sensitive overrides are audited |

A user may hold several grants. Client roles never obtain internal drafts, private reviewer discussions or other clients' records. Staff roles do not automatically mean access to every source repository. Async jobs carry tenant/project context and artifact grants; they cannot use a globally privileged read path.

Staff MFA, short-lived artifact access, secret storage and session revocation are baseline requirements. Check permission again when a report or artifact is downloaded. Avoid secrets, source code and vulnerability descriptions in analytics and ordinary logs. Use CSRF/origin protections for session-authenticated writes and validate URLs/uploads independently of model output.

## Commands and provider events

Use explicit commands rather than a generic client-editable status endpoint. All commands carry an idempotency key and expected revision when applicable. The client receives an operation ID for asynchronous work.

| API command group | Examples |
| --- | --- |
| Intake | Create project, assign contacts, request confidentiality signing |
| Repository | Start installation flow, verify connection, request scan, disconnect project grant |
| Scope | Save proposed file selection, approve scope version, request scope change |
| Pricing | Request estimate, issue binding quote, accept quote, approve amendment |
| Scheduling | List candidate windows, create hold, confirm reservation, request reschedule |
| Contracts | Create signing session, inspect execution status, request custom terms |
| Billing | Create milestone invoice, request checkout, inspect balance, request policy-approved refund |
| Audit | Activate ready engagement, release finding, answer question, submit/verify fix |
| Report | Generate snapshot, render artifact, approve exact version, deliver, authorize publication |

Provider webhooks are separate endpoints for GitHub, Stripe and signing. Verify the provider-specific authenticity mechanism against the raw request, persist an inbox receipt, acknowledge promptly and process asynchronously. Validate that the provider object belongs to the stored tenant/project mapping and expected contract, amount and currency. Do not take tenant ownership or payment amounts from untrusted webhook metadata alone.

State changes and outbox insertion must be committed together. In D1, use guarded statements in a batch and prove rollback/concurrency behavior in phase 0. A conditional update that affects zero rows is a conflict, not a successful transition; dependent outbox writes must use the same successful command marker. External effects are not executed inside the database operation. [D1 batch semantics](https://developers.cloudflare.com/d1/worker-api/d1-database/).

Dispatch pending outbox entries with stable effect IDs. Retry provider calls with the same idempotency key where supported. When a provider cannot deduplicate an action, persist its object mapping and reconcile unknown outcomes before trying again. Workflows and queues may repeat delivery; command receipts make business effects repeat-safe. Stripe also documents duplicate and unordered webhook events. [Stripe webhook guidance](https://docs.stripe.com/webhooks).

The capacity coordinator commits its ledger and operation receipt locally. D1 holds an eventually consistent projection populated by repeat-safe reconciliation. A reservation is not considered confirmed from the projection alone. There is no atomic transaction spanning D1, the coordinator, Stripe and the signing provider. Compensating actions handle expired capacity, superseded documents, late payment and refunds. A scheduled reconciler repairs pending effects and compares provider facts to application state without silently overriding contractual obligations.

## Failure handling and operating requirements

| Failure | Required recovery |
| --- | --- |
| Scan timeout, oversized repository or unsupported language | Keep scope unapproved; show a useful reason and route an async review; cap repeated free jobs |
| AI failure or malformed output | Discard invalid proposal, retain deterministic inventory and request retry/review; never invent a quote |
| GitHub access removed | Cancel new fetches/jobs, show connection required and preserve only artifacts allowed by contract/retention |
| Two clients request overlapping capacity | Coordinator accepts only valid allocation; losing request receives current alternatives |
| Signature or payment callback duplicated/reordered | Deduplicate and reconcile; no duplicate contract, invoice, booking or engagement |
| Payment succeeds after slot expiry | Recheck availability; use agreed rebooking/refund process |
| Auditor becomes unavailable | Operations substitutes suitable capacity or obtains client-approved rescheduling/amendment |
| Client changes code or submits broad fixes | Preserve baseline; assess and accept a change order before expanding work |
| Client stops responding | Reminders, visible deadlines and contract-defined pause/window closure; no invented client approval |
| Notification fails | Retry and escalate by urgency; notification failure does not lose the portal task |
| PDF rendering fails | Retry the same frozen snapshot; delivery remains blocked |
| Refund/dispute occurs after payment success | Update billing evidence, notify operations and apply contract policy; do not erase performed work |

Use separate development, staging and production databases, buckets, GitHub installations, Stripe modes and signing configurations. Production source must not enter developer fixtures. Pin tool/model/template versions and retain artifact hashes. Collect queue age, job failure, stuck gate, invoice mismatch, capacity divergence, notification failure and report-render metrics with correlation IDs and redacted logs.

Set initial performance/resource budgets during phase 0 using representative Solidity, Rust and Noir repositories. Publish customer deadlines only after the team has approved them. Provide an operations runbook for replay, reconciliation and override; override actions require an actor, reason and evidence, and cannot bypass client consent or fabricate payment/signature facts.

Backup domain data and separately reconcile capacity ledger recovery. Exercise restoring artifact pointers, signed records and immutable report hashes. Define recovery objectives, legal holds and retention schedules before production onboarding. No uptime, response-time or recovery guarantee is assumed in this draft.

## Implementation phases and acceptance criteria

| Phase | Deliverable | Acceptance before moving on |
| --- | --- | --- |
| 0. Validate foundation | Confirm infrastructure/account ownership, auth/signing/AI/runner providers, legal templates, rate card and policies; prove D1 guarded outbox and coordinator recovery | Tests demonstrate no cross-tenant reads, no duplicate activation and no oversold capacity; cost/resource envelope and migration plan documented |
| 1. Intake and scope | Tenant portal, confidentiality signing, GitHub App, isolated inventory, deterministic manifests and client scope approval | A private test project reaches a frozen accepted scope without a call; revoked access and malicious archive cases fail safely |
| 2. Quote and booking | AI effort proposal, operations-approved binding quotes, capacity calendar, versioned MSA/SOW and Stripe test-mode milestones | Duplicate/out-of-order events, two competing bookings, expired holds, late payment, partial payment and changed scope cannot create an invalid booking |
| 3. Audit integration | Automatic engagement activation, assignments, released findings, portal questions and commit-linked fix submissions | Auditor workflow stays focused on findings; clients cannot read drafts or mark fixes verified; activation rechecks every start gate |
| 4. Delivery and pilot | Trusted report rendering, exact-version approval, private delivery, publication consent and bounded fix review | Delivered PDF matches approved snapshot/hash; old reports export; unauthorized publication/download fails; restore/reconciliation drill passes |
| 5. Expand automation | Calibrated automatic binding quotes for eligible scopes and broader language/team support | Pricing error/effort data meets an explicitly approved threshold; exceptions remain routable without a mandatory call |

Phase 4 should start with a small operational pilot, with internal review available for quote, legal and scheduling exceptions. The customer can remain entirely asynchronous while the commercial process is calibrated.

## Migration of the current workspace

Preserve existing finding/report logic, FortHash assets and Solidity/Rust/Noir highlighting. Add organization/project/scope linkage and explicit reviewer assignments. Keep historical snapshots as historical artifacts; do not add newly generated maturity or verification claims to them.

Build the target shared API before connecting client screens. Assign legacy engagements to a reviewed internal organization and intended reviewers. Move the target staff UI to the same verified identity model as the API, replacing dependence on Sites headers outside the current managed deployment. Do not trust those header names on an arbitrary public endpoint.

Use a reviewed export/import with record counts and report hashes, a short controlled write cutover, and a retained rollback snapshot. Choose one database as authoritative at cutover; avoid ongoing dual writes. Keep the current private Sites workspace available until the target has passed access, workflow and report compatibility checks, then switch links and retire it deliberately.

Only the design document is created at this stage. Application code, production data, credentials, access rules and deployments remain unchanged until implementation is authorized.

## Basis of the design

Existing behavior was checked against `dashboard/README.md`, `dashboard/db/schema.ts`, `dashboard/lib/audit-types.ts`, `dashboard/app/chatgpt-auth.ts` and both local hosting configurations. Provider links above support the specific integration capabilities and failure semantics described. Architecture choices and commercial defaults are FortHash proposals for review, not claims about universal audit-industry policy.

Code freeze, preparation and fix review align with documented audit practice. [OpenZeppelin audit readiness guide](https://www.openzeppelin.com/readiness-guide). Versioned signing templates are a supported integration approach; the exact signing provider and account plan remain undecided. [Docusign template documentation](https://developers.docusign.com/docs/esign-rest-api/how-to/create-template/).
