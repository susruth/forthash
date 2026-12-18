import { Engraving } from "./Engraving";
import { assignmentId, type Quest } from "./model";

export function Emblem({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
      aria-hidden="true"
      fill="none"
      stroke="var(--accent)"
      strokeWidth="3.25"
    >
      {[0, 5, 10, 15].map((offset) => (
        <path key={offset} d={`M${2 + offset} 4l12 34L${26 + offset} 4`} />
      ))}
    </svg>
  );
}
export const portraits = [
  "Signal engineer",
  "Systems analyst",
  "Research associate",
  "Mathematician",
];
function tile(index: number, size: number) {
  return {
    width: size,
    height: size,
    backgroundPosition:
      (index % 2) * 100 + "% " + Math.floor(index / 2) * 100 + "%",
  };
}
export function Avatar({
  avatar,
  size = 44,
}: {
  avatar: number;
  size?: number;
}) {
  return (
    <div
      className="veil-avatar"
      role="img"
      aria-label={portraits[avatar]}
      style={tile(avatar, size)}
    />
  );
}
const plates: Record<string, [number, string]> = {
  caesar: [0, "Classical method · Replica"],
  vigenere: [1, "Renaissance method · Replica"],
  xor: [2, "Digital electronics · 1960s"],
  rsa: [3, "Quantum computing · 21st century"],
};
function specimen(q: Quest) {
  return { plate: "specimens" as const, index: plates[q.id]?.[0] ?? 0 };
}

const atlasDetails: Record<string, number> = { vigenere: 7, xor: 8 };

export function atlasIllustration(q: Quest) {
  if (q.id === "rsa") return specimen(q);
  return { plate: "regions" as const, index: atlasDetails[q.id] ?? q.region };
}

export function accession(q: Quest) {
  return {
    serial: "OV-" + assignmentId(q).slice(2).padStart(3, "0"),
    period: plates[q.id]?.[1] ?? "Study collection",
  };
}
export function Relic({
  quest,
  size = 88,
  inverse = false,
}: {
  quest: Quest;
  size?: number;
  inverse?: boolean;
}) {
  return (
    <div
      className="veil-relic"
      role="img"
      aria-label={quest.artifact.name}
      style={{ width: size, height: size }}
    >
      <Engraving
        {...specimen(quest)}
        inverse={inverse}
        animate={size > 120}
      />
    </div>
  );
}
