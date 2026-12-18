# Order of the Veil · design review

The first release tests a single learning journey through classical ciphers. A player can also open the existing RSA expedition directly. The remaining atlas locations describe the curriculum ahead.

## 1. Starting point and architecture

The original Vite entry mounted one React Flow provider and one workspace. The sidebar, reset action, initial graph, local save key and final verifier all assumed the same RSA archive. The reusable parts were already substantial.

| Existing module | Responsibility retained |
| --- | --- |
| `src/engine/blocks.ts` | Catalog, ports, fallback inputs, graph creation, import validation and operation dispatch |
| `src/engine/math.ts` and `src/engine/challengeHelpers.ts` | Exact arithmetic, expressions, bounded quantum operations and archive helpers |
| `src/engine/engine.ts` and `src/engine/control.ts` | Dependency ordering, actual execution, branch selection, verification and cancellation |
| `src/engine/loopOutputs.ts` and `src/engine/variableUpdates.ts` | Nested loop returns and delayed writes |
| `src/laboratory/workspace.tsx` and `src/laboratory/useExecution.ts` | Graph editing, undo, persistence, keyboard handling, run lifecycle and results |

The new shell supplies an editor session with a quest, storage key and navigation callbacks. Mounting the provider with that key isolates selection, history and transient values. This preserves the graph format and keeps the learning screens independent of React Flow. The original graph remains available through `#legacy`. The first visit to the RSA expedition can seed a separate copy from that graph.

## 2. Research institute design

Order of the Veil now uses a technical research atlas, numbered assignment records and collection plates. The connected route follows mathematical prerequisites. The independent RSA study preserves immediate access to the historical playground. Instrument Sans, Instrument Serif, JetBrains Mono and KaTeX run locally. Shared CSS tokens link the editorial and laboratory surfaces. See [the artwork notes](ART.md) for the original research instruments and portraits.

The briefing renderer reads section data from `src/platform/briefings.ts`. Its instrument registry uses the existing cipher transformations and quantum operations. Every small worked circuit evaluates through the block dispatcher. Tab-local reading and widget state lives separately from the durable graph and progress records.

## 3. Page hierarchy

The local identity selector opens the atlas. Each playable quest links to a lesson, a workspace and a verified completion page. The profile shows collected relics, titles, capabilities and domain progress. Hash routes support browser history and direct links. Release flags, prerequisites and stored claims determine whether a route is available.

## 4. Quest configuration

The model and ordered registry live in `src/platform/model.ts` and `src/platform/quests.ts`. Prerequisite IDs define the path and let the completion page derive successors. Optional side and boss kinds can share the same routing. A playable definition supplies lesson data, a starter graph factory, public inputs, allowed operations, hints, verification and rewards. The introductory evaluator checks which operations contributed to the submitted value. The RSA quest retains the existing archive verifier. The [README](../README.md) describes how to add blocks and quests.

## 5. Progress and rewards

A profile records started quests, a claim per completed ID and an optional featured relic. The first successful verification creates a claim. A later attempt can improve mastery. XP, fragments, ranks and permanent block unlocks derive from the distinct claims. Currency has no effect on access. Profile storage, current identity and circuit persistence are browser-local. These checks are appropriate for a demonstration. A real service would need authenticated accounts and server-side verification with atomic claims.

## 6. Delivery phases

1. Ship the three introductory assignments and the RSA expedition. Validate the full player journey, independent graphs, one-time awards, responsive navigation and old exports.
2. Evaluate where learners get stuck before expanding the Foundations, Vault, Citadel and Curves. Add the Codex and a separate personal laboratory using the permanent unlock record. Introduce standalone quantum lessons before connecting the main path to the RSA expedition. The final region can then cover post-quantum concepts. These features remain outside this vertical slice.
