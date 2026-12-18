import { Engraving } from "./Engraving";
import { useRef, useState, useEffect } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LockKeyhole,
  Minus,
  Plus,
  RotateCcw,
  Layers,
  Star,
  CircleDashed,
} from "lucide-react";
import {
  assignmentId,
  regions,
  stateOf,
  stats,
  type Profile,
  type Quest,
} from "./model";
import { Relic, accession, atlasIllustration } from "./Art";
import "../styles/atlas.css";

const states = {
  "in-progress": "In progress",
  available: "Available",
  completed: "Completed",
  mastered: "Mastered",
  locked: "Locked",
};
// Vertical lanes follow the reading order. Side studies have a separate entry rail.
const positions: Record<string, number> = {
  caesar: 175,
  vigenere: 373,
  xor: 565,
  clock: 472,
  common: 278,
  multiplier: 112,
  powers: 245,
  prime: 462,
  vault: 580,
  archive: 422,
  shared: 203,
  seal: 112,
  curves: 377,
  qubits: 260,
  rsa: 531,
  lattice: 419,
};
const units = [
  "01   Classical ciphers",
  "02   Foundations",
  "03   Digital systems",
  "04   Public keys",
  "05   Curves",
  "06   Quantum",
  "07   Lattices",
];
function locationFor(q: Quest, index: number) {
  return { x: positions[q.id] ?? 340, y: 104 + index * 128 };
}
function rosette(g: CanvasRenderingContext2D, size: number) {
  g.translate(size / 2, size / 2);
  g.strokeStyle = "#2335d8";
  g.lineWidth = size / 160;
  for (let i = 0; i < 14; i++) {
    g.rotate(Math.PI / 14);
    g.beginPath();
    g.ellipse(0, 0, size * 0.46, size * 0.17, 0, 0, 2 * Math.PI);
    g.stroke();
  }
}
function Motif({ index }: { index: number }) {
  if (index === 0)
    return <Engraving plate="geometry" draw={rosette} chars=" ·+*#@" />;
  return (
    <svg
      className="atlas-motif"
      viewBox="0 0 120 90"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (Math.PI * i) / 14;
        if (index % 4 === 0)
          return (
            <ellipse
              key={i}
              cx="60"
              cy="45"
              rx="44"
              ry="16"
              transform={`rotate(${(i * 180) / 14} 60 45)`}
            />
          );
        if (index % 4 === 1)
          return (
            <path
              key={i}
              d={`M10 ${i * 5 + 12}L${i * 7 + 10} 12 L110 ${78 - i * 5} L${110 - i * 7} 78Z`}
            />
          );
        if (index % 4 === 2)
          return (
            <path
              key={i}
              d={`M5 45 Q30 ${45 - 52 * Math.sin(angle)} 60 45 T115 45`}
              transform={`translate(0 ${i * 2 - 14})`}
            />
          );
        return (
          <ellipse
            key={i}
            cx={39 + i * 3}
            cy="45"
            rx={13 + i}
            ry="32"
            transform="rotate(22 60 45)"
          />
        );
      })}
    </svg>
  );
}
type Props = {
  quests: Quest[];
  profile: Profile;
  onOpen: (id: string) => void;
};
export function QuestMap({ quests, profile, onOpen }: Props) {
  const initial =
    quests.find((q) => stateOf(q, profile) === "in-progress") ??
    quests.find((q) => stateOf(q, profile) === "available") ??
    quests[0];
  const [active, setActive] = useState(initial.id),
    [zoom, setZoom] = useState(1);
  const board = useRef<HTMLDivElement>(null);
  const q = quests.find((x) => x.id === active) ?? initial;
  const index = quests.indexOf(q),
    state = stateOf(q, profile),
    s = stats(profile, quests);
  const released = quests.filter((x) => x.released);
  const [compact, setCompact] = useState(() => innerWidth <= 620);
  useEffect(() => {
    const media = matchMedia("(max-width:620px)");
    const change = () => {
      setCompact(media.matches);
      setZoom(1);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  const point = (item: Quest) => {
    const i = quests.indexOf(item);
    const p = locationFor(item, i);
    return compact ? { ...p, x: i % 2 ? 228 : 158 } : p;
  };
  const height = quests.length * 128 + 80;
  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const center = () => {
      const { x, y } = point(q);
      el.scrollTo({
        left:
          (x * el.scrollWidth) / 720 - el.clientWidth * (compact ? 0.28 : 0.5),
        top:
          index < 3 && el.clientHeight > 420 * zoom
            ? 0
            : y * zoom - el.clientHeight / 2,
      });
    };
    center();
    const observer = new ResizeObserver(center);
    observer.observe(el);
    return () => observer.disconnect();
  }, [q, zoom, compact]);
  return (
    <div className="veil-atlas">
      <div className="atlas-head">
        <div>
          <div className="veil-eyebrow">Institute / Curriculum</div>
          <h1>Research atlas</h1>
        </div>
        <div className="atlas-progress">
          <div>
            {s.rank}
            <span />
            {s.levelXP} / {s.nextXP} XP
          </div>
          <progress value={s.levelXP} max={s.nextXP} />
        </div>
      </div>
      <div className="atlas-layout">
        <div className="atlas-panel">
          <div className="atlas-toolbar">
            <div className="atlas-counter">
              {released.filter((x) => profile.claims[x.id]).length} /{" "}
              {released.length} complete
            </div>
            <span />
            <button
              title="Zoom out"
              disabled={zoom <= (compact ? 1 : 0.8)}
              onClick={() => setZoom(Math.round(zoom * 10 - 2) / 10)}
            >
              <Minus />
            </button>
            <button
              title="Reset map"
              aria-label="Reset map"
              onClick={() => setZoom(1)}
            >
              <RotateCcw />
              {Math.round(zoom * 100)}%
            </button>
            <button
              title="Zoom in"
              disabled={zoom >= 1.8}
              onClick={() => setZoom(Math.round(zoom * 10 + 2) / 10)}
            >
              <Plus />
            </button>
          </div>
          <div
            className="veil-viewport"
            ref={board}
            tabIndex={0}
            aria-label="Assignment timeline"
          >
            <div
              className="atlas-field"
              style={{
                width: 100 * zoom + "%",
                minWidth: compact ? 0 : Math.max(640, 640 * zoom),
                height: height * zoom,
              }}
            >
              <svg
                className="atlas-wires"
                viewBox={`0 0 720 ${height}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {quests.flatMap((item) =>
                  item.prerequisites.map((id) => {
                    const src = quests.find((x) => x.id === id);
                    if (!src) return null;
                    const a = point(src),
                      b = point(item),
                      mid = (a.y + b.y) / 2;
                    return (
                      <path
                        key={item.id + id}
                        d={`M${a.x} ${a.y} V${mid - 18} Q${a.x} ${mid} ${a.x + Math.sign(b.x - a.x) * 18} ${mid} H${b.x - Math.sign(b.x - a.x) * 18} Q${b.x} ${mid} ${b.x} ${mid + 18} V${b.y}`}
                        fill="none"
                        stroke={
                          profile.claims[id]
                            ? "var(--teal)"
                            : item.released
                              ? "var(--accent)"
                              : "#8f9cef"
                        }
                        strokeWidth="2"
                        strokeDasharray={profile.claims[id] ? "" : "5 4"}
                      />
                    );
                  }),
                )}
              </svg>
              {quests.map((item, i) => {
                const { x, y } = point(item);
                const status = stateOf(item, profile);
                const illustrated =
                  item.released || quests[i - 1]?.region !== item.region;
                const Icon =
                  status === "locked"
                    ? LockKeyhole
                    : status === "completed"
                      ? Check
                      : status === "mastered"
                        ? Star
                        : CircleDashed;
                return (
                  <div
                    className="atlas-row"
                    style={{ top: y * zoom }}
                    key={item.id}
                  >
                    {quests[i - 1]?.region !== item.region && (
                      <div className="atlas-zone">
                        {units[item.region] ?? regions[item.region]}
                      </div>
                    )}
                    <div className="atlas-reference">{assignmentId(item)}</div>
                    {!compact && i % 2 === 0 && (
                      <div
                        className="motif-location"
                        style={{ left: x < 360 ? "76%" : "12%" }}
                      >
                        <Motif index={i / 2} />
                      </div>
                    )}
                    <button
                      className={`atlas-point ${illustrated ? "station" : ""} ${status} ${x > 415 ? "reverse" : ""}`}
                      style={
                        {
                          left: x / 7.2 + "%",
                          "--room-size": Math.min(1, zoom) * 120 + "px",
                        } as React.CSSProperties
                      }
                      aria-label={item.title}
                      aria-pressed={q === item}
                      onClick={() => setActive(item.id)}
                    >
                      {illustrated && (
                        <span className="scene">
                          <Engraving
                            {...atlasIllustration(item)}
                            animate={item === q}
                          />
                        </span>
                      )}
                      <span className="probe">
                        <Icon />
                      </span>
                      <span className="atlas-caption">
                        <small>
                          {item.released ? states[status] : "Upcoming"}
                        </small>
                        <strong>{item.title}</strong>
                        <span>{item.concept}</span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="atlas-jump">
            <span>Jump to</span>
            {released.map((item) => (
              <button
                key={item.id}
                aria-pressed={q === item}
                onClick={() => setActive(item.id)}
              >
                {item.concept}
              </button>
            ))}
          </div>
        </div>
        <div className="atlas-brief" aria-live="polite">
          <div className="atlas-controls">
            <div className="veil-eyebrow">
              {assignmentId(q)} /{" "}
              {q.kind === "side" ? "Independent study" : "Assignment"}
            </div>
            <span />
            {[-1, 1].map((d) => (
              <button
                key={d}
                title={d === 1 ? "Next assignment" : "Previous assignment"}
                disabled={!quests[index + d]}
                onClick={() => setActive(quests[index + d].id)}
              >
                {d === 1 ? <ChevronRight /> : <ChevronLeft />}
              </button>
            ))}
          </div>
          <div className="atlas-plate">
            {q.released ? (
              <Relic quest={q} size={174} inverse />
            ) : (
              <div className="veil-relic">
                <Engraving plate="regions" index={q.region} inverse />
              </div>
            )}
            <small>{q.released ? accession(q).serial : "PREVIEW"}</small>
          </div>
          <div className="atlas-notes">
            <div className="atlas-meta">
              {regions[q.region]} · {q.difficulty}
            </div>
            <h2>{q.title}</h2>
            <p>
              {q.released
                ? q.summary
                : "This assignment is in preparation. Explore the available studies using the shortcuts below the atlas."}
            </p>
            {q.released && (
              <>
                <div className="atlas-cost">
                  <Clock3 />
                  {q.minutes} min <Star />
                  {q.xp} XP <Layers />
                  {q.fragments} fragments
                </div>
                <div className="atlas-item">
                  {profile.claims[q.id] ? "Collected" : "Artifact"}
                  <span />
                  {q.artifact.name}
                </div>
              </>
            )}
            {state === "locked" ? (
              <div className="veil-locked">
                <LockKeyhole />
                {q.released
                  ? "Complete " +
                    q.prerequisites
                      .map((id) => quests.find((x) => x.id === id)?.title)
                      .join(" and ") +
                    " first."
                  : "In preparation"}
              </div>
            ) : (
              <button className="veil-primary" onClick={() => onOpen(q.id)}>
                {profile.claims[q.id]
                  ? "Revisit assignment"
                  : state === "in-progress"
                    ? "Resume assignment"
                    : "Begin assignment"}
                <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
