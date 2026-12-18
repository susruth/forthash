# Order of the Veil

A browser-local cryptographic research institute with a research atlas, four interactive briefings and a node-based laboratory. Use Node 22.13+ or a newer LTS and npm.

```sh
cd arena
npm ci
npm run dev
```

Open the URL printed by Vite and create a local researcher ID. Follow the Caesar, Vigenère and XOR assignments in sequence or open the independent **Harvest Now, Decrypt Later** study. Numbered atlas stations show dependencies and progress. Use the shortcuts below the graph to jump to a released study. Future stations are marked upcoming.

Each briefing has seven sections with a worked example, editable instrument, training circuit and two knowledge checks. Allow about six to seven minutes for each introduction. Choose **Enter laboratory**, build a circuit and select **Submit Solution → Verify circuit**. Use **Briefing** to return to the same reading position. Success awards XP, fragments, a museum artifact and tool unlocks once. A successful attempt without hints grants mastery. Reset the flow for a fresh attempt.

The standalone laboratory remains accessible at `/#legacy`. The RSA study reads the old `quanta-v1` graph on first use and saves subsequent changes under a researcher-specific key. The standalone route continues to use its original key. Existing IDs, graph formats, reward claims, avatar indices and showcased items remain compatible. The RSA verifier still requires the educational quantum method.

[Atlas](docs/screenshots/atlas.jpg) · [Briefing](docs/screenshots/briefing.jpg) · [Interactive wheel](docs/screenshots/wheel.jpg) · [Laboratory](docs/screenshots/laboratory.jpg) · [Research record](docs/screenshots/profile.jpg) · [Mobile](docs/screenshots/atlas-mobile.jpg)

## Project layout

| Path | Contents |
| --- | --- |
| `src/main.tsx` | Application entry and routing |
| `src/engine/` | Math, block definitions, execution and verification |
| `src/laboratory/` | Node editor, controls, panels and execution state |
| `src/platform/` | Assignments, briefings, atlas, profiles and persistence |
| `src/styles/` | Shared tokens and stylesheets |
| `public/art/` | Artwork served by Vite |
| `tests/` | Engine, editor and learning journey tests |
| `scripts/` | Screenshot capture |
| `docs/` | [Architecture](docs/ARCHITECTURE.md), [artwork](docs/ART.md), screenshots and design history |

## Local data and trust

Identity switching is a local profile selector. Anyone with access to the same browser can choose a profile or edit its data. There are no passwords, remote accounts or server-side checks. Anyone clearing site storage loses all local progress. Export important graphs from the editor. Each profile has one independent saved graph and hint counter per quest. Reading position, worked steps and instrument settings use sessionStorage per tab, researcher and assignment. Panel preferences and shortcuts apply across identities on the device. Verification checks the output and the operations that actually fed the submission in the local runtime. A production deployment would need authenticated accounts, server-side verification and durable atomic reward claims.

## Laboratory

**Brief** contains the scenario and public parameters. Drag a block onto the canvas or click it to add it. Connect a right-side output to a left-side input. If the inspector is closed, click a selected node again to open it. Closing the inspector or console keeps it collapsed during runs and edits. Right-click a block or wire to delete it. Deleting a loop removes its contents. Undo restores the deletion.

Use **F** to fit the graph, **H** to pan, **V** to select, and **?** or the info button in the upper-right of the canvas for help. Drag the top of the console to resize it. The graph saves in localStorage. The top-right menu imports and exports JSON.

Open **Blocks → Challenge helpers** for the φ(N) calculator and Quantum period simulator. Both are restricted to this archive. The simulator uses a bounded classical calculation to reproduce the ideal repeat distance and displays a binned illustration of the ideal phase probabilities. The verifier recognizes the simulator when its output contributes to the submitted calculation.

Use the keyboard icon beside block search or **Help → Configure block shortcuts** to assign letters or digits. A adds Addition and S adds Subtraction by default. Choose the dash to clear a binding. F, H and V remain reserved for canvas actions. Bindings save locally, separately from exported flows.

Arithmetic, number theory, and logic blocks accept values in the inspector. Canvas ports show read-only values. For Conditional, select true or false or connect a Boolean wire. Each port can use a wire or a typed expression. A wire takes precedence until disconnected.

Constants and typed inputs accept decimal integers, parentheses, N, e, C, arithmetic operators, mod, gcd, lcm, inverse, sqrt, abs and powmod. Division and square root require integral results. Calculations use BigInt with a 4096-bit result limit.

The educational register holds 1–6 qubits. Gates transform complex amplitudes, the illustrative oracle applies a phase using the fixed public modulus, and measurement samples the distribution without modifying upstream nodes. Hover over bars for individual values. This model does not simulate a full RSA-scale circuit. Verification is local and intended only for this toy archive.

## Design system

Shared color, spacing, type, radius, icon, motion and focus styles live in `src/styles/tokens.css`. The atlas and reading surfaces add scoped layouts. The laboratory uses `src/styles/base.css` for editor behavior and `src/styles/laboratory.css` for instrument details. The node strip identifies the module family. Input sockets have open centers, outputs are filled, and the control triangles retain their original behavior. See [artwork notes](docs/ART.md) for asset locations, generation prompts and the earlier technical plates. The paper and cobalt surfaces use Instrument Serif, Instrument Sans and JetBrains Mono. The light laboratory pairs a warm paper drafting grid with high-contrast cobalt controls. The reusable canvas renderer in `src/platform/Engraving.tsx` accepts local engraving sheets or procedural drawings and respects reduced motion.

## Code layout

- `src/main.tsx` routes the map, profile, lessons, editor and completion pages. Each editor mount receives an `EditorSession`.
- `src/platform/model.ts` defines quest and player types, prerequisite checks, mastery and idempotent reward claims. Stats derive from unique claims.
- `src/platform/storage.ts` contains local profile access, graph migration and quest-aware import checks. Replace this adapter to change persistence.
- `src/platform/quests.ts` holds content and curriculum. `src/platform/operations.ts` registers introductory sources and transformations, including text formatting over integer wires.
- `src/platform/Academy.tsx` renders lessons and completion. `src/platform/QuestMap.tsx`, `Identity.tsx`, `Shell.tsx`, `Profile.tsx` and `Art.tsx` implement the rest of the learning environment.
- `src/laboratory/workspace.tsx` manages shared editor state, history and persistence. `src/laboratory/useExecution.ts` controls runs and cancellation.
- `src/engine/blocks.ts` defines the block library, graph validation and block evaluation. `src/engine/engine.ts` handles dependencies, loops and verification. `src/engine/math.ts` contains integer arithmetic and the quantum model.

## Adding an assignment

1. In `src/platform/quests.ts`, add a unique ID and a `Quest` to the ordered curriculum. Set the region index, prerequisites, duration, difficulty, summary, rewards and unlocks. Multiple quests may depend on the same predecessor. Use `released: false` for an upcoming milestone. Assign a position in `src/platform/QuestMap.tsx` and a stable assignment number in `src/platform/model.ts`. Register a specimen index and period in `src/platform/Art.tsx`. Assign the corresponding illustration in `src/platform/QuestMap.tsx` and `src/platform/Academy.tsx`. See [the artwork notes](docs/ART.md) for plate ordering.
2. Add `content` for a playable quest. Include objectives, teaching text, a KaTeX formula, a worked example with different data, a demo and knowledge check, public inputs, hints, mastery and a completion explanation. Add the numbered sections in `src/platform/briefings.ts`. Reuse an existing instrument or extend the demo union, instrument registry and training circuits in `src/platform/Instruments.tsx`. Use `useBench` for controls that should survive a trip to the laboratory.
3. Specify ordinary `blocks` and quest-only `helpers`. Register new integer transformations or fixed sources in `src/platform/operations.ts` with named input ports, an evaluator and optional display formatter. Block names must be unique and stable for JSON compatibility. Keep public values in the brief and the operation registry consistent.
4. Provide an `initial` factory using `make()` and named wire handles. The introductory `validation` strategy checks an exact result, a required operation and contributing source names independent of node order. Omit it only for the existing RSA proof strategy. Define a new strategy in the engine for a genuinely different rubric.
5. Add successful and rejected fixture circuits to `tests/journey.test.mjs`, check replay and imports, then run the build and browser suite.

## Checks

Run `npm run build` to type-check and build. With the development server on localhost port 5173, run `npx playwright install chromium` once and then `npm test` for engine checks, the legacy editor regression suite, the assignment journey, map and profile tests and interactive briefing checks. The engraving regression test also exercises cursor response, reduced motion and plate changes. Run `npm run capture` with the same server to refresh the desktop and mobile screenshots. The completion screenshot contains a worked answer.

## Branching

**If / Else** runs one branch. Set its Boolean in the inspector or wire a condition to the round input. Connect the white **True** triangle to the first calculation and **False** to **Break** or **Continue** inside the same loop. Use the right-hand triangle on a calculation to sequence another block. Blocks that need data from a skipped operation also skip. Independent blocks run unless a jump ends the pass.

**Break** exits only the innermost loop. **Continue** skips the remaining work and starts another pass. Both use the current value unless you supply a replacement through the optional value port or inspector. Connect an updated counter there if the next iteration needs it. The loop maximum still applies.

## Loops and verification

Find **Loop** in **Logic & control**. Click it to place a frame beside the graph, or drag it into free space. Select the frame to resize it or set an optional maximum number of passes. Drop blocks inside or drag existing blocks across its border. Moving or duplicating the frame includes its contents.

- **Initial value** accepts an optional integer and defaults to zero. External inputs are evaluated once.
- **Current value** feeds the carried integer into the body. Wire an internal integer to **Next value**.
- **Stop if true** accepts an optional Boolean. The loop checks it after computing the next value.
- **Final result** exposes the last value. The inspector shows the latest 100 passes.

To return multiple integers, drop each wire on **+ Result**. Each drop creates its own output. Connect each output to a separate Variable outside the loop. You can also wire each calculation directly to its outside Variable. A named output appears on the frame for each distinct source. Select the loop to rename or add outputs. Run Flow computes them together on the final pass, including a pass that exits via Break. A skipped producer has no result on that pass. Saved graphs preserve the wires and names, not the last run’s computed values.

To nest loops, drag **Loop** inside a frame. Each outer pass runs the inner loop from its own initial value. For example, connect the outer **Current value** to the inner **Initial value**, then the inner **Final result** to the outer **Next value**. Each loop uses its own stop condition and pass count. Inner history shows the latest invocation.

With a blank maximum, a loop runs eight passes only when **Stop if true** is disconnected. Connecting a condition removes the fallback. An explicit maximum still applies alongside a condition. The first one reached ends the loop. Use **Stop run** to interrupt execution. If a condition never becomes true and no maximum is set, the loop continues until you stop it. The Conditional block selects between its **true** and **false** inputs. Use one **Submit answer** block outside the frame. Verification reruns the graph, checks the executed mathematical dependencies and verifies the output against the archive. A fresh run can produce different measurement outcomes. This local teaching rubric cannot establish arbitrary circuit equivalence or prevent deliberate bypass.

**Inputs → Random integer** samples uniformly from the integers in `[min, max)` (1 through 99 by default). Edit both bounds in the inspector. **Variable** also takes its name and value directly in the inspector. Each input is optional. A wire overrides the matching field and disconnecting restores its saved expression. Inside a loop it draws once per pass and records recent draws in its inspector. Outside a loop it draws once per run. All outgoing wires share the same draw. The educational oracle accepts an optional wired base.
