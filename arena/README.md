# FortHash Arena · Order of the Veil

Arena is a browser-based cryptography lab. Read a research briefing, experiment with a cipher, then build a circuit that demonstrates what you learned. The verifier checks the submitted value and the operations that produced it.

[![The research atlas with the first assignment selected](docs/screenshots/atlas.jpg)](docs/screenshots/atlas.jpg)

[Briefing](docs/screenshots/briefing.jpg) · [Interactive wheel](docs/screenshots/wheel.jpg) · [Laboratory](docs/screenshots/laboratory.jpg) · [Researcher profile](docs/screenshots/profile.jpg) · [Mobile atlas](docs/screenshots/atlas-mobile.jpg)

## Run locally

Use Node.js 22.13 or newer and npm. From the FortHash repository root, run

```sh
cd arena
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [localhost:5173](http://localhost:5173/) and create a local researcher ID. Arena runs without a backend or API keys.

**Port conflict?** The FortHash dashboard also uses port 5173 in its local setup. For manual exploration, stop any existing Arena server, then start Arena with `npm run dev -- --port 5174` and open [localhost:5174](http://localhost:5174/). The automated browser tests and screenshot script expect Arena at `http://localhost:5173`. Each port has separate browser storage.

## Playable assignments

| Assignment | Topic | Briefing | Experiment | Availability |
| --- | --- | ---: | ---: | --- |
| The Emperor’s Message | Caesar cipher | 6 min | 4 min | Start here |
| A Repeating Secret | Vigenère cipher | 7 min | 6 min | Complete The Emperor’s Message |
| The Hidden Mask | Bitwise XOR | 6 min | 5 min | Complete A Repeating Secret |
| Harvest Now, Decrypt Later | Quantum threats and toy RSA | 4 min | 35 min | Independent study |

Times are estimates. Use **Jump to** below the atlas to find a released assignment. Stations marked **Upcoming** preview the planned curriculum.

1. Select **Begin assignment**. Each briefing includes a worked example, an interactive experiment, a practice circuit and knowledge checks.
2. Choose **Enter laboratory**. The **Brief** panel lists your objective and public inputs. Use **Briefing** to return to your reading position without losing the circuit.
3. Connect your result to **Submit answer**. Use **Run Flow** to inspect the calculation, then **Submit Solution → Verify circuit** to submit it. Verification runs the circuit again, so random draws and measurements may change.
4. Review the findings and rewards. Each assignment grants XP, fragments, an artifact and tool unlocks once. Completing it without hints earns mastery. You can revisit your circuit from the completion screen.

## Laboratory guide

[![The light laboratory with a selected block, its inspector and the execution log](docs/screenshots/laboratory.jpg)](docs/screenshots/laboratory.jpg)

Click a block in **Blocks** or drag it onto the canvas. Drag from a filled output circle to a compatible open input circle. Select a node to inspect it. If the inspector is closed, click the selected node again. **Run node** evaluates that node and its inputs.

| Action | Shortcut or gesture |
| --- | --- |
| Select, pan or fit the graph | `V`, `H` or `F` |
| Pan temporarily | Space + drag |
| Select an area | Shift + drag |
| Duplicate the selection | Ctrl/⌘ + D |
| Delete a block or wire | Right-click it, or select it and press Delete |
| Undo or redo | Ctrl/⌘ + Z or Ctrl/⌘ + Shift + Z |
| Run the graph | Ctrl/⌘ + Enter |
| Open help | `?` or the canvas info button |

Drag a panel divider to resize it. Double-click a side divider to restore its width. The inspector and console stay collapsed during runs if you close them.

Use the keyboard icon beside block search to customize shortcuts. By default, `A` adds Addition and `S` adds Subtraction where those blocks are available. Choose the dash to clear a binding. Canvas shortcuts `F`, `H` and `V` are reserved.

### Values and expressions

For optional inputs, enter a value in the inspector or connect a wire. A wire overrides the saved expression until you disconnect it. Constants and numeric inputs accept expressions such as `(7^4 - 1) mod 15`, `gcd(48, 15)` and `inverse(7, 17)`. Other supported functions include `lcm`, `sqrt`, `abs` and `powmod`. The archive study also uses the symbols `N`, `e` and `C`.

Classical calculations use exact integers with a 4,096-bit result limit. Division and square roots must produce integers.

### Loops, branches and stored values

In assignments that allow **Logic & control**, drag **Loop** onto the canvas and place blocks inside its frame. Moving, duplicating or deleting the frame includes its contents. Undo restores a deleted frame.

- **Carry a value.** The optional **Initial value** defaults to zero. Read **Current value** inside the loop and wire an integer to **Next value**. **Final result** exposes the last value. The inspector keeps the latest 100 passes.
- **Stop a loop.** With no maximum and no **Stop if true** connection, the loop runs eight passes. Connecting a stop condition removes that fallback. An explicit maximum still applies. If the condition never becomes true, use **Stop run**.
- **Choose a branch.** **Conditional** selects a value. **If / Else** uses blue triangles to control which blocks execute. A dashed connection marks a skipped path. **Break** exits the innermost loop and **Continue** starts the next pass. Both keep the current value unless you supply a replacement.
- **Store a counter.** Place a **Variable** outside the loop. Feed it to **Addition** inside the frame, set the other input to 1 and connect the sum back to **Update**. If a branch skips the addition, the stored value stays unchanged. Each run starts from the initial value.
- **Return multiple integers.** Drop each wire on **+ Result** to create a named output. You can also wire an internal calculation directly to an outside variable. A producer skipped on the final pass has no result for that pass. A loop that only updates variables can omit returned values.
- **Nest loops.** Drop a loop inside another frame. The inner loop restarts on each outer pass and has its own stop condition and maximum.
- **Sample a random integer.** The maximum is exclusive. The default range is 1 through 99. A block outside the loop draws once per run. An executed block inside the loop draws once per pass. All outgoing wires share the draw.

### Educational simulation

Quantum registers hold one to six qubits. Gates transform complex amplitudes, and measurement samples the distribution without changing upstream nodes. Hover over chart bars for individual values.

The independent archive study provides two additional blocks under **Blocks → Challenge helpers**. The φ(N) calculator and quantum period simulator are scoped to the fictional exercise. The simulator uses a bounded classical calculation and illustrates idealized probabilities. It does not simulate a full RSA-scale quantum circuit.

## Saved work and prototype limits

| Data | Where it lives |
| --- | --- |
| Researcher IDs, progress, rewards, circuits and hints | Browser local storage, with separate circuits and hint counts per researcher and assignment |
| Reading position, worked steps and instrument settings | Session storage for the current tab, researcher and assignment |
| Panel preferences and keyboard shortcuts | Shared across local profiles in the same browser origin |

**Export important circuits as JSON** from the laboratory menu before clearing site data or changing browser origins. Imports and exports preserve the graph and named outputs. They exclude computed results, profile progress and shortcuts.

The [standalone laboratory](http://localhost:5173/#legacy) still uses the original `quanta-v1` graph. On first use, the archive assignment can initialize its own copy from that graph. Subsequent edits are saved separately.

Identity selection, verification and reward claims run locally. Anyone with browser access can switch profiles or edit local data. Production use would require authenticated accounts, server-side verification and durable, atomic reward claims.

## Development

Run these commands from `arena/`. The production build type-checks the source and writes Vite output to `dist/`.

```sh
npm run build
```

For browser checks, leave the development server running on port 5173. In a second terminal, install Chromium once and run the suite.

```sh
npx playwright install chromium
npm test
```

The six suites cover mathematical operations, the editor, assignment verification and rewards, atlas navigation, interactive briefings and engraving rendering. To run the engine checks alone without a server, use `node --experimental-strip-types tests/engine.test.mjs`.

Run `npm run capture` to refresh desktop and mobile previews in [docs/screenshots](docs/screenshots/). The completion screenshot contains a worked answer.

### Project layout

| Path | Responsibility |
| --- | --- |
| [src/main.tsx](src/main.tsx) | Routes, profile selection and editor sessions |
| [src/engine/](src/engine/) | Block catalog, arithmetic, execution, control flow and verification |
| [src/laboratory/](src/laboratory/) | React Flow canvas, panels, shortcuts, graph history and run controls |
| [src/platform/](src/platform/) | Curriculum, briefings, atlas, profiles, rewards and storage |
| [src/styles/](src/styles/) | Shared tokens, editorial layouts and laboratory styling |
| [public/art/](public/art/) | Engraving sheets served by Vite |
| [tests/](tests/) | Engine fixtures and Playwright browser checks |
| [scripts/](scripts/) | Screenshot capture |
| [docs/](docs/) | [Architecture](docs/ARCHITECTURE.md), [artwork notes](docs/ART.md), screenshots and design history |

The interface uses Instrument Serif, Instrument Sans and JetBrains Mono. KaTeX renders mathematical notation. [Engraving.tsx](src/platform/Engraving.tsx) renders local illustrations and procedural drawings with an ASCII reveal that respects reduced motion.

### Add an assignment

1. **Define the assignment** in [quests.ts](src/platform/quests.ts). Give it a stable ID, region, prerequisites, difficulty, duration, rewards and unlocks. Use `released: false` for a preview. Check the assignment number in [model.ts](src/platform/model.ts) and its placement in [QuestMap.tsx](src/platform/QuestMap.tsx).
2. **Write the briefing** in [briefings.ts](src/platform/briefings.ts). Include objectives, a worked example with separate parameters and knowledge checks. Reuse a widget in [Instruments.tsx](src/platform/Instruments.tsx) or extend the demo types and registry. Use [useBench](src/platform/useBench.ts) to preserve interactive state across navigation.
3. **Configure the experiment.** Set public inputs, allowed blocks, helpers, hints, mastery criteria and completion findings. Register new transformations in [operations.ts](src/platform/operations.ts). Keep block names and port IDs stable for saved circuits.
4. **Build the starter graph and verifier.** Use `make()` and named wire handles in the `initial` factory. Introductory assignments use `validation` to check the result, required operation and contributing sources. The archive uses its own verification strategy.
5. **Connect the illustrations** in [Art.tsx](src/platform/Art.tsx) and [Academy.tsx](src/platform/Academy.tsx). See the [plate ordering](docs/ART.md) before choosing an index.
6. **Test the assignment** with accepted and rejected circuits in [journey.test.mjs](tests/journey.test.mjs). Check replay, imports and reward claims, then run the build and full test suite.
