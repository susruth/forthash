import type { Graph } from "../engine/blocks.ts";
export const regions = [
  "Classical communication",
  "Mathematical foundations",
  "The information age",
  "Public-key cryptography",
  "Elliptic curves",
  "Quantum computing",
  "Post-quantum research",
];
const numbers: Record<string, number> = {
  caesar: 1,
  vigenere: 2,
  xor: 3,
  clock: 4,
  common: 5,
  multiplier: 6,
  powers: 7,
  prime: 8,
  vault: 9,
  archive: 10,
  shared: 11,
  seal: 12,
  curves: 13,
  qubits: 14,
  rsa: 15,
  lattice: 16,
};
export const assignmentId = (q: Quest) =>
  "V–" + String(numbers[q.id] ?? q.id).padStart(2, "0");
export interface Profile {
  id: string;
  name: string;
  avatar: number;
  started: string[];
  claims: Record<string, { mastered: boolean }>;
  showcase?: string;
}
export interface Quest {
  id: string;
  region: number;
  title: string;
  concept: string;
  summary: string;
  difficulty: string;
  minutes: number;
  prerequisites: string[];
  xp: number;
  fragments: number;
  artifact: { name: string; description: string; rarity: string };
  released: boolean;
  unlocks: string[];
  kind?: "side" | "boss";
  content?: QuestContent;
}
export interface QuestContent {
  objectives: string[];
  reading: number;
  theory: string;
  formula: string;
  example: string;
  demo: "caesar" | "vigenere" | "xor" | "quantum";
  check: {
    question: string;
    options: string[];
    correct: number;
    explanation: string;
  };
  objective: string;
  parameters: Record<string, string>;
  hints: string[];
  blocks: string[];
  helpers: string[];
  initial: () => Graph;
  validation?: Validation;
  explanation: string;
  alternative: string;
  mastery: string;
  guide?: string;
}
export interface Validation {
  expected: bigint;
  operation: string;
  required: string[];
}
export function stateOf(q: Quest, p: Profile) {
  if (p.claims[q.id]) return p.claims[q.id].mastered ? "mastered" : "completed";
  if (!q.released || !q.prerequisites.every((id) => p.claims[id]))
    return "locked";
  return p.started.includes(q.id) ? "in-progress" : "available";
}
export const ranks = [
  "Research Intern",
  "Research Assistant",
  "Junior Researcher",
  "Cryptographer",
  "Senior Researcher",
  "Principal Scientist",
  "Research Fellow",
];
export function stats(p: Profile, quests: Quest[]) {
  const completed = quests.filter((q) => p.claims[q.id]);
  const xp = completed.reduce((n, q) => n + q.xp, 0),
    fragments = completed.reduce((n, q) => n + q.fragments, 0);
  const level = 1 + Math.floor(xp / 150);
  return {
    xp,
    fragments,
    level,
    rank: ranks[Math.min(level - 1, ranks.length - 1)],
    levelXP: xp % 150,
    nextXP: 150,
    unlocked: [...new Set(completed.flatMap((q) => q.unlocks))],
  };
}
export function claim(p: Profile, q: Quest, mastered: boolean): Profile {
  if (
    stateOf(q, p) === "locked" ||
    p.claims[q.id]?.mastered ||
    (p.claims[q.id] && !mastered)
  )
    return p;
  return { ...p, claims: { ...p.claims, [q.id]: { mastered } } };
}
