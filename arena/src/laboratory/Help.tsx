import { MousePointer2, Keyboard, Play } from "lucide-react";

import { useWorkspace } from "./workspace";
const shortcuts = [
  ["Select / pan", "V", "H"],
  ["Fit canvas", "F"],
  ["Pan temporarily", "Space + drag"],
  ["Select an area", "Shift + drag"],
  ["Select all", "Ctrl / ⌘ + A"],
  ["Duplicate", "Ctrl / ⌘ + D"],
  ["Delete selection", "Delete", "Backspace"],
  ["Undo", "Ctrl / ⌘ + Z"],
  ["Redo", "Ctrl / ⌘ + Shift + Z"],
  ["Run flow", "Ctrl / ⌘ + Enter"],
  ["Help / close", "?", "Esc"],
];

export function Help() {
  const { setModal } = useWorkspace();
  return (
    <div className="help-content">
      <h3>
        <MousePointer2 /> Edit the flow
      </h3>
      <p>
        <strong>Add and edit.</strong> Drag from Blocks or click a block to add
        it. If the inspector is closed, click an already selected node to open
        it.
      </p>
      <p>
        <strong>Connect.</strong> Drag an output to a compatible input. For
        optional inputs, a wire overrides the inspector value until
        disconnected.
      </p>
      <p>
        <strong>Delete.</strong> Right-click a block or connection to delete it.
        Deleting a loop also removes its contents. Undo restores them.
      </p>
      <p>
        <strong>Navigate.</strong> Scroll to zoom. Drag a panel divider to
        resize it or double-click a side divider to reset it.
      </p>
      <h3>
        <Play /> Run and inspect
      </h3>
      <p>
        Run node evaluates the selected block and its inputs. Run Flow evaluates
        the graph. Check the console for results and errors.
      </p>
      <p>
        Drop blocks inside a loop and wire Next value. Connect Stop if true for
        conditional repeats, or set a maximum in the inspector.
      </p>
      <p>
        <strong>Combine conditions.</strong> Connect Boolean outputs to AND for
        both true, OR for either true, or NOR for both false. NOT reverses a
        condition. Wire the result to Stop if true or If / Else.
      </p>
      <p>
        <strong>If / Else.</strong> Use circles for data and blue triangles for
        execution. Wire True to the first block you want to run and False to
        Break or Continue. A dashed line marks a skipped path.
      </p>
      <p>
        <strong>Break</strong> exits the innermost loop.{" "}
        <strong>Continue</strong> skips to the next pass. Both keep the current
        value unless you supply a new one.
      </p>
      <p>
        <strong>Storing a counter.</strong> Place a Variable outside the loop.
        Feed its output into Addition inside the loop, set the other input to 1,
        and wire the sum back to Update. To count only some passes, connect an
        If / Else triangle to Addition. Skipped passes keep the stored value.
        Each run starts from Initial.
      </p>
      <p>
        <strong>Multiple results.</strong> Drag each integer to the same +
        Result socket on the loop. Each drop creates a separate output. Connect
        each output to its own Variable outside the loop. Select the frame to
        rename outputs.
      </p>
      <p>
        <strong>Nested loops.</strong> Drag Loop into another frame. The inner
        loop restarts each outer pass. Connect its Final result to the outer
        Next value to carry it forward.
      </p>
      <p>Changes save locally. Use the top menu to import or export JSON.</p>
      <h3>
        <Keyboard /> Keyboard shortcuts
      </h3>
      <button onClick={() => setModal("shortcuts")}>
        Configure block shortcuts
      </button>
      <dl>
        {shortcuts.map(([label, ...keys]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {keys.map((k) => (
                <kbd key={k}>{k}</kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
