import { ArrowRight, RotateCcw } from "lucide-react";
import { compute, catalog } from "../engine/blocks";
import { quantum, type State } from "../engine/math";
import { shift, transform } from "./operations";
import type { Topic } from "./briefings";
import { useBench } from "./useBench";
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function letters(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 10);
}
export function Plate({ topic }: { topic: Topic }) {
  return (
    <svg viewBox="0 0 248 116" className="brief-plate" aria-hidden="true">
      {topic === "caesar" ? (
        <g transform="translate(124 58)">
          {[19, 33, 45, 54].map((r) => (
            <circle key={r} r={r} />
          ))}
          {[...alphabet].map((c, i) => (
            <g key={c} transform={`rotate(${(i * 360) / 26})`}>
              <path d="M0 -54V-46M0 -33V-22" />
              <text textAnchor="middle" y="-37">
                {c}
              </text>
            </g>
          ))}
          <path d="M0 -57 11 0 0 57 -11 0Z" className="instrument-accent" />
        </g>
      ) : (
        Array.from({ length: topic === "quantum" ? 13 : 6 }, (_, i) => (
          <path
            key={i}
            className={i === 3 ? "instrument-accent" : ""}
            d={Array.from({ length: 241 }, (_, x) => {
              const y =
                topic === "vigenere"
                  ? 12 + ((i * 11 + x * 0.55) % 90)
                  : topic === "xor"
                    ? 16 + i * 16 - (x % (20 + 10 * i) < 11 ? 10 : 0)
                    : 58 +
                      Math.sin(x / 19 + i * 0.3) *
                        Math.sin((x * Math.PI) / 240) *
                        51;
              return (
                (x === 0 || (topic === "vigenere" && y < 12.55) ? "M" : "L") +
                (x + 4) +
                " " +
                y
              );
            }).join("")}
          />
        ))
      )}
    </svg>
  );
}
function Wheel() {
  const [turn, setTurn] = useBench("turn", 3),
    [plain, setPlain] = useBench("plain", "WXYZ"),
    [focus, setFocus] = useBench("focus", 24);
  const cipher = [...plain].map((c) => shift(c, turn)).join("");
  const mapped = (focus + turn) % 26;
  return (
    <>
      <h3>Turn the wheel</h3>
      <div className="wheel-layout">
        <svg
          className="alphabet-ring"
          viewBox="-164 -164 328 328"
          role="group"
          aria-label="Alphabet wheel"
        >
          {[159, 127, 120, 88, 80].map((r) => (
            <circle key={r} r={r} />
          ))}
          {[...alphabet].map((letter, i) => (
            <g
              key={letter}
              transform={`rotate(${(i * 360) / 26})`}
              className={focus === i ? "selected" : ""}
              onClick={() => setFocus(i)}
            >
              <path d="M-15 -154H15V-131H-15Z" />
              <text y="-138">{letter}</text>
              <line y1="-127" y2="-118" />
            </g>
          ))}
          <g
            className="dial"
            style={{ transform: `rotate(${(-turn * 360) / 26}deg)` }}
          >
            {[...alphabet].map((c, i) => (
              <g
                key={c}
                transform={`rotate(${(i * 360) / 26})`}
                className={i === mapped ? "mapped" : ""}
              >
                <text y="-99">{c}</text>
              </g>
            ))}
          </g>
          <text className="wheel-result" y="-1">
            {alphabet[focus]} → {alphabet[mapped]}
          </text>
          <text className="wheel-sum" y="23">
            {focus} + {turn} {focus + turn >= 26 ? "− 26" : ""} = {mapped}
          </text>
        </svg>
        <div>
          <label>
            Plaintext
            <input
              value={plain}
              maxLength={10}
              onChange={(e) => {
                const v = letters(e.target.value);
                setPlain(v);
                if (v) setFocus(alphabet.indexOf(v[0]));
              }}
            />
          </label>
          <label>
            Inspect letter
            <select
              value={focus}
              onChange={(e) => setFocus(Number(e.target.value))}
            >
              {[...alphabet].map((c, i) => (
                <option key={c} value={i}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            Shift by {turn}
            <input
              aria-label="Shift"
              type="range"
              min="0"
              max="25"
              value={turn}
              onChange={(e) => setTurn(+e.target.value)}
            />
          </label>
          <div className="instrument-reading">
            Ciphertext<output>{cipher || "—"}</output>
          </div>
        </div>
      </div>
    </>
  );
}
function Tableau() {
  const [plain, setPlain] = useBench("plain", "BALM"),
    [key, setKey] = useBench("key", "BC"),
    [focus, setFocus] = useBench("focus", 0);
  const pos = Math.min(focus, Math.max(0, plain.length - 1)),
    stream = key.repeat(10).slice(0, plain.length),
    cipher = stream ? transform(plain, key) : "";
  const row = alphabet.indexOf(stream[pos]),
    col = alphabet.indexOf(plain[pos]);
  return (
    <>
      <h3>Align the keyword</h3>
      <div className="instrument-fields">
        <label>
          Plaintext
          <input
            value={plain}
            onChange={(e) => setPlain(letters(e.target.value))}
          />
        </label>
        <label>
          Keyword
          <input
            value={key}
            onChange={(e) => setKey(letters(e.target.value))}
          />
        </label>
      </div>
      {cipher ? (
        <>
          <div className="key-stream">
            <div>
              Plaintext
              <br />
              Key stream
              <br />
              Ciphertext
            </div>
            {[...plain].map((c, i) => (
              <button
                aria-label={"Inspect position " + (i + 1)}
                key={i}
                aria-pressed={pos === i}
                onClick={() => setFocus(i)}
              >
                {c}
                <br />
                {stream[i]}
                <br />
                {cipher[i]}
              </button>
            ))}
          </div>
          <div className="tableau-layout">
            <svg
              viewBox="0 0 270 270"
              role="img"
              aria-label="Vigenère tableau with highlighted row and column"
            >
              <rect x={(col + 1) * 10} width="10" height="270" />
              <rect y={(row + 1) * 10} height="10" width="270" />
              {[...alphabet].map((a, i) => (
                <g key={a}>
                  <text x={15 + i * 10} y="8">
                    {a}
                  </text>
                  <text x="5" y={18 + i * 10}>
                    {a}
                  </text>
                  {[...alphabet].map((b, j) => (
                    <text
                      key={b}
                      className={
                        i === row && j === col
                          ? "hit"
                          : i === row || j === col
                            ? "track"
                            : "other"
                      }
                      x={15 + j * 10}
                      y={18 + i * 10}
                    >
                      {shift(b, i)}
                    </text>
                  ))}
                </g>
              ))}
            </svg>
            <div className="instrument-reading">
              Position {pos + 1}
              <output>
                {plain[pos]} + {stream[pos]} → {cipher[pos]}
              </output>
              <p>
                Read down column {plain[pos]} to row {stream[pos]}. Move {row}{" "}
                places from {plain[pos]} to reach {cipher[pos]}.
              </p>
            </div>
          </div>
        </>
      ) : (
        <p>Enter at least one letter in each field.</p>
      )}
    </>
  );
}
function Switches() {
  const [a, setA] = useBench("a", 10),
    [b, setB] = useBench("b", 3),
    [pos, setPos] = useBench("pos", 3);
  const binary = (n: number) => n.toString(2).padStart(4, "0");
  const match = 2 * Number(binary(a)[pos]) + Number(binary(b)[pos]);
  return (
    <>
      <h3>Four-bit relay</h3>
      <div className="bits-layout">
        <div>
          {[a, b, a ^ b].map((n, i) => (
            <div key={i} className="switch-row">
              <strong>{["Input", "Mask", "Output"][i]}</strong>
              {[...binary(n)].map((bit, j) =>
                i === 2 ? (
                  <output key={j} className={pos === j ? "inspect-bit" : ""}>
                    {bit}
                  </output>
                ) : (
                  <button
                    key={j}
                    aria-label={`Toggle ${i ? "mask" : "input"} bit ${j + 1}`}
                    aria-pressed={bit === "1"}
                    className={pos === j ? "inspect-bit" : ""}
                    onClick={() => {
                      setPos(j);
                      (i ? setB : setA)(n ^ (8 >> j));
                    }}
                  >
                    {bit}
                  </button>
                ),
              )}
            </div>
          ))}
        </div>
        <table>
          <caption>Truth table · bit {pos + 1}</caption>
          <thead>
            <tr>
              <th>In</th>
              <th>Mask</th>
              <th>Out</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1, 2, 3].map((n) => (
              <tr key={n} className={n === match ? "bit-match" : ""}>
                <td>{n >> 1}</td>
                <td>{n % 2}</td>
                <td>{(n >> 1) ^ (n % 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Column {pos + 1} ·{" "}
        {match === 0 || match === 3
          ? "Equal inputs give zero."
          : "Different inputs give one."}
      </p>
    </>
  );
}
function Quantum() {
  const [register, setRegister] = useBench<State>("register", [
    [1, 0],
    [0, 0],
  ]);
  const apply = (name: string) =>
    setRegister(quantum(name, register, 0n) as State);
  return (
    <>
      <h3>One-qubit instrument</h3>
      <p>Ideal, real-valued amplitudes · No measurement</p>
      {register.map(([x], i) => (
        <div key={i} className="qubit-row">
          |{i}⟩
          <div>
            Amplitude {x.toFixed(3)}
            <div className="phase-meter">
              <div
                style={{
                  width: Math.abs(x) * 50 + "%",
                  left: Math.min(0, x) * 50 + 50 + "%",
                }}
              />
            </div>
          </div>
          <div>
            Probability {Math.round(x * x * 100)}%
            <progress value={Math.min(x * x, 1)} max={1} />
          </div>
        </div>
      ))}
      <div className="brief-actions">
        <button onClick={() => apply("Hadamard")}>Apply H</button>
        <button onClick={() => apply("Z gate")}>Apply Z</button>
        <button
          onClick={() =>
            setRegister([
              [1, 0],
              [0, 0],
            ])
          }
        >
          Reset
        </button>
      </div>
    </>
  );
}
export const instruments: Record<Topic, () => React.JSX.Element> = {
  caesar: Wheel,
  vigenere: Tableau,
  xor: Switches,
  quantum: Quantum,
};
const circuits = {
  caesar: [
    "Modulo",
    "Position",
    24,
    50,
    26,
    "Find the clock position after a full turn. Move past 25 to see the boundary.",
  ],
  vigenere: [
    "Modulo",
    "Index",
    7,
    24,
    3,
    "Find a position within a three-letter keyword. Index 0 means the first letter.",
  ],
  xor: [
    "Byte XOR",
    "Input",
    10,
    15,
    15,
    "Compare a small word with four ones. Watch each bit reverse.",
  ],
  quantum: [
    "Exponentiation",
    "Base",
    2,
    6,
    3,
    "Raise a small integer to the third power. This example stops before any modular reduction.",
  ],
} as const;
export function Circuit({ topic }: { topic: Topic }) {
  const [op, label, initial, max, fixed, aim] = circuits[topic];
  const [value, setValue] = useBench<number>("value", initial),
    [step, setStep] = useBench("stage", 3);
  const result = compute({ kind: op, p: "" }, [BigInt(value), BigInt(fixed)]).v;
  if (typeof result !== "bigint")
    throw Error("Expected an integer training operation.");
  const display = (n: bigint | number) =>
    topic === "xor" ? n.toString(2).padStart(4, "0") : String(n);
  const rows = [
    ["Inputs", display(value) + " · " + display(fixed), catalog.Constant.icon],
    [op, display(result), catalog[op].icon],
    ["Display value", display(result), catalog["Display value"].icon],
  ] as const;
  return (
    <div className="cipher-desk brief-circuit">
      <div className="brief-tag">Training circuit</div>
      <p>{aim}</p>
      <label>
        {label} · {display(value)}
        <input
          type="range"
          min={0}
          max={max}
          value={value}
          aria-label="Circuit input"
          onChange={(e) => {
            setValue(+e.target.value);
            setStep(3);
          }}
        />
      </label>
      <div className="brief-flow">
        {rows.map(([name, v, Icon], i) => (
          <div key={name} className={i < step ? "flow-on" : ""}>
            <div>
              <Icon />
              {name}
            </div>
            <output>{i < step ? v : "—"}</output>
          </div>
        ))}
      </div>
      <div className="brief-actions">
        <button onClick={() => setStep(0)}>
          <RotateCcw />
          Restart
        </button>
        <button disabled={step === 3} onClick={() => setStep(step + 1)}>
          Step <ArrowRight />
        </button>
        <div aria-live="polite">
          {
            [
              "Ready to run",
              "Inputs loaded",
              "Operation evaluated",
              "Result displayed",
            ][step]
          }
        </div>
      </div>
    </div>
  );
}
