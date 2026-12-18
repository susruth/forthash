import { catalog, initial, make, type Graph } from "../engine/blocks.ts";
import { periodBlock, phiBlock } from "../engine/challengeHelpers.ts";
import { params } from "../engine/math.ts";
import { byName, pack } from "./operations.ts";
import type { Quest } from "./model.ts";
function starter(a: string, b: string, operation?: string): Graph {
  return {
    nodes: [
      make(a, 0, 0, "", "message"),
      make(b, 0, 175, "", "key"),
      ...(operation ? [make(operation, 310, 36, "", "operator")] : []),
      make("Submit answer", 640, 90, "", "answer"),
    ],
    edges: operation
      ? [
          {
            id: "first",
            source: "message",
            target: "operator",
            targetHandle: "message",
          },
        ]
      : [],
  };
}
const mastery = "Verify your circuit without opening a hint.";
export const caesar: Quest = {
  id: "caesar",
  region: 0,
  title: "The Emperor’s Message",
  concept: "Caesar cipher",
  summary:
    "A Roman courier’s dispatch names the gate to use at dusk. Reconstruct the four-letter message using a replica cipher wheel from the institute archive.",
  difficulty: "Introductory",
  minutes: 4,
  prerequisites: [],
  xp: 100,
  fragments: 15,
  released: true,
  artifact: {
    name: "Alphabet cipher disc",
    description:
      "Teaching replica. Two concentric scales turn a fixed shift into a physical alignment.",
    rarity: "Common",
  },
  unlocks: ["Caesar shift"],
  content: {
    objectives: [
      "Read letters as positions from 0 to 25.",
      "Reverse a fixed shift across the alphabet boundary.",
    ],
    reading: 6,
    demo: "caesar",
    theory:
      "Picture a ring of 26 letters. A courier turns the ring forward by a secret number of places to hide each letter. The receiver turns it back by the same amount. Crossing A simply takes you to Z.",
    formula: "P=(C-k)\\bmod 26",
    example:
      "With a shift of 3, Z becomes C. Numbering A as 0, the encrypted position is 2. Moving back three places lands on 25, or Z.",
    check: {
      question:
        "If a courier moves each letter forward two places, what does A become?",
      options: ["Y", "B", "C"],
      correct: 2,
      explanation: "Two forward steps take A through B to C.",
    },
    objective: "Recover the gate name and submit the decoded word.",
    parameters: { "Imperial dispatch": "JFXY", "Wheel offset": "5" },
    hints: [
      "Every letter was turned forward by the same amount.",
      "Look for a free offset input on the wheel.",
      "The final word belongs in the code socket.",
    ],
    guide:
      "Drag from a right-hand dot to a left-hand dot. One wire is in place. Complete the two missing connections, then choose Submit Solution.",
    blocks: ["Imperial dispatch", "Wheel offset", "Submit answer"],
    helpers: ["Caesar shift"],
    initial: () => starter("Imperial dispatch", "Wheel offset", "Caesar shift"),
    validation: {
      expected: pack("EAST"),
      operation: "Caesar shift",
      required: ["Imperial dispatch", "Wheel offset"],
    },
    explanation:
      "The dispatch reads EAST. Each letter moves back five positions, wrapping around the alphabet as needed. The same shift everywhere makes this historical cipher easy to recognize.",
    alternative:
      "A paper alphabet wheel or a numbered alphabet gives the same result. Modern confidentiality needs far more than a small rotation.",
    mastery,
  },
};
const vigenere: Quest = {
  id: "vigenere",
  region: 0,
  title: "A Repeating Secret",
  concept: "Vigenère cipher",
  summary:
    "Beyond the gate, the bindery keeps a second direction in a five-letter seal. The key survived on a scrap of ribbon.",
  difficulty: "Beginner",
  minutes: 6,
  prerequisites: ["caesar"],
  xp: 120,
  fragments: 20,
  released: true,
  artifact: {
    name: "Polyalphabetic slide rule",
    description:
      "Sliding alphabets model a different substitution at each key position.",
    rarity: "Uncommon",
  },
  unlocks: ["Repeat key", "Vigenère shift"],
  content: {
    objectives: [
      "Align a short keyword with a longer text.",
      "Distinguish a changing shift from a single rotation.",
    ],
    reading: 7,
    demo: "vigenere",
    theory:
      "The binders vary the shift at each position. Each key letter supplies its own rotation, from A for zero to Z for 25. Once the key runs out, they start it again. The same plaintext letter can now appear in several disguises.",
    formula: "K_i=k_{i\\bmod m},\\qquad P_i=(C_i-K_i)\\bmod 26",
    example:
      "For the word BALM and the key BC, the aligned key is BCBC. The shifts alternate between one and two, producing CCMO.",
    check: {
      question:
        "Which key letter covers the fifth position when the keyword is SUN?",
      options: ["S", "U", "N"],
      correct: 1,
      explanation:
        "Write SUNSU above the first five letters. The fifth takes U.",
    },
    objective: "Recover the direction hidden in the binder’s seal.",
    parameters: { "Sealed message": "VJZOP", "Key fragment": "IV" },
    guide:
      "Open Blocks to find the available tools. A single output can feed several inputs. The message determines the length of the key stream.",
    blocks: ["Sealed message", "Key fragment", "Submit answer", "Caesar shift"],
    helpers: ["Repeat key", "Vigenère shift"],
    initial: () => starter("Sealed message", "Key fragment"),
    validation: {
      expected: pack("NORTH"),
      operation: "Vigenère shift",
      required: ["Sealed message", "Key fragment", "Repeat key"],
    },
    hints: [
      "Number the letters from A = 0.",
      "The key and text must line up across all five positions.",
      "The sealed message can supply both length and ciphertext.",
    ],
    explanation:
      "The aligned key IVIVI removes shifts of 8 and 21 from alternating letters. NORTH tells the courier which stair to take. Repeating a short key also repeats patterns that can reveal structure.",
    alternative:
      "You could split the letters into two columns and rotate each column separately. A genuine one-time pad avoids a repeated key and requires fresh random material as long as the message.",
    mastery,
  },
};
const xor: Quest = {
  id: "xor",
  region: 0,
  title: "The Hidden Mask",
  concept: "Bitwise XOR",
  summary:
    "At the northern stair, a century-old relay guards the reading room. Eight lamps encode its latch. A mask of punched brass hides their original state.",
  difficulty: "Beginner",
  minutes: 5,
  prerequisites: ["vigenere"],
  xp: 140,
  fragments: 25,
  released: true,
  artifact: {
    name: "Eight-bit switch bank",
    description: "Eight switches select which bits of a signal to invert.",
    rarity: "Rare",
  },
  unlocks: ["Byte XOR"],
  content: {
    objectives: [
      "Compare two bytes one bit at a time.",
      "Explain why applying the same mask twice restores data.",
    ],
    reading: 6,
    demo: "xor",
    theory:
      "A mask tells the relay which lamps to flip. A zero leaves its lamp alone. A one toggles it. Exclusive OR (XOR) returns one exactly when the two input bits differ. Two identical toggles cancel.",
    formula: "(x\\oplus m)\\oplus m=x",
    example:
      "Start with 1010. The mask 0011 flips only the last two bits, giving 1001. Apply it once more and the original 1010 returns.",
    check: {
      question: "Which mask leaves every lamp unchanged?",
      options: ["0000", "1111", "1010"],
      correct: 0,
      explanation: "Zero tells every lamp to keep its state.",
    },
    objective:
      "Restore the original eight-bit latch and submit the unmasked byte.",
    parameters: { "Masked byte": "10110010", Mask: "01101100" },
    guide:
      "Add a block from the library. Connect both inputs before running the circuit. Read the eight output bits from left to right.",
    blocks: [
      "Masked byte",
      "Mask",
      "Submit answer",
      "Display value",
      "Byte XOR",
    ],
    helpers: [],
    initial: () => starter("Masked byte", "Mask"),
    validation: {
      expected: 222n,
      operation: "Byte XOR",
      required: ["Masked byte", "Mask"],
    },
    hints: [
      "Compare the lamps in matching positions.",
      "A set mask bit reverses the lamp.",
      "The same operation masks and unmasks the relay.",
    ],
    explanation:
      "The restored byte is 11011110, or 222. Each set mask bit flips twice across masking and recovery. XOR is useful inside modern ciphers, but a reused mask exposes relationships between messages.",
    alternative:
      "A truth table gives the same result bit by bit. The order of the two inputs does not change XOR.",
    mastery,
  },
};
export const rsa: Quest = {
  id: "rsa",
  region: 5,
  title: "Harvest Now, Decrypt Later",
  concept: "Quantum threats",
  summary:
    "In 2026 a financial institution dismissed the theft of encrypted transaction archives. In the fictional year 2038, powerful quantum computers threaten classical public-key cryptography. The attacker still has those archives.",
  difficulty: "Advanced",
  minutes: 35,
  prerequisites: [],
  kind: "side",
  released: true,
  xp: 300,
  fragments: 50,
  artifact: {
    name: "Quantum processor",
    description:
      "A model chip for exploring interference and measurement in quantum circuits.",
    rarity: "Legendary",
  },
  unlocks: ["Modular exponentiation", "Modular inverse", "GCD"],
  content: {
    objectives: [
      "Distinguish an encrypted archive from its public parameters.",
      "Explore how a quantum measurement differs from a classical bit.",
    ],
    reading: 4,
    demo: "quantum",
    theory:
      "A qubit carries two amplitudes. Squaring their magnitudes gives the chances of measuring 0 or 1. Quantum circuits can make amplitudes reinforce or cancel. The Order’s toy devices illustrate those ideas without simulating a large quantum computer.",
    formula:
      "|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle,\\quad |\\alpha|^2+|\\beta|^2=1",
    example:
      "A Hadamard gate on the zero state makes two equally likely results. A second Hadamard before measurement restores zero. Separately, a tiny RSA example maps message 2 to 8 using exponent 3 and modulus 55, since 2³ mod 55 = 8.",
    check: {
      question: "Why does future computing power matter for an old archive?",
      options: [
        "The bytes change over time.",
        "Stored ciphertext can still be studied later.",
        "Public keys expire into plaintext.",
      ],
      correct: 1,
      explanation:
        "A copy can outlive the security assumptions that protected it.",
    },
    objective:
      "Recover the four-digit authorization code hidden in the encrypted transaction archive.",
    parameters: {
      "Public modulus (N)": String(params.N),
      "Public exponent (e)": String(params.e),
      "Ciphertext (C)": String(params.C),
    },
    hints: [
      "Consider what changes between the breach and the time the archive is revisited.",
      "The archive uses textbook RSA. There is no padding or extra encoding.",
      "You can check any candidate against the public data without accessing a private key.",
    ],
    blocks: Object.keys(catalog).filter(
      (k) => !byName.has(k) && k !== periodBlock && k !== phiBlock,
    ),
    helpers: [periodBlock, phiBlock],
    initial,
    explanation:
      "The circuit used periodic structure to recover factors of the toy modulus and reconstruct a decryption exponent. Re-encrypting the recovered code reproduces the archived ciphertext. The educational device models an ideal outcome, not the capabilities of current hardware.",
    alternative:
      "Classical enumeration is feasible at this toy scale. Long-lived secrets need protection chosen for their whole lifetime, including the time copies may remain available.",
    mastery,
  },
};
const roadmap: [string, string, string, number][] = [
  ["clock", "Around the Clock", "Modular arithmetic", 1],
  ["common", "Common Ground", "GCD and coprimality", 1],
  ["multiplier", "The Missing Multiplier", "Modular inverses", 1],
  ["powers", "Powers of the Unknown", "Modular exponentiation", 1],
  ["prime", "The Prime Vault", "Euler’s totient", 1],
  ["vault", "The Twin Locks", "Symmetric ciphers and authentication", 2],
  ["archive", "The Locked Archive", "RSA fundamentals", 3],
  ["shared", "A Shared Secret", "Diffie–Hellman", 3],
  ["seal", "The Digital Seal", "Digital signatures", 3],
  ["curves", "Beyond Straight Lines", "Elliptic curves", 4],
  ["qubits", "The Divided Light", "Quantum gates and measurement", 5],
  ["lattice", "The Woven Order", "Lattices and post-quantum cryptography", 6],
];
export const quests: Quest[] = [
  caesar,
  vigenere,
  xor,
  ...roadmap.slice(0, -1).map(planned),
  rsa,
  planned(roadmap.at(-1)!, roadmap.length - 1),
];
function planned(
  [id, title, concept, region]: (typeof roadmap)[number],
  i: number,
): Quest {
  return {
    id,
    title,
    concept,
    region,
    summary: "A planned assignment in the institute curriculum.",
    difficulty: "Upcoming",
    minutes: 0,
    prerequisites: [i ? roadmap[i - 1][0] : "xor"],
    released: false,
    xp: 0,
    fragments: 0,
    unlocks: [],
    artifact: { name: "Unrevealed", description: "", rarity: "Common" },
  };
}
