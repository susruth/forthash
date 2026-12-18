import {
  Braces,
  RotateCcw,
  Repeat2,
  KeyRound,
  Binary,
  type LucideIcon,
} from "lucide-react";
import { fail } from "../engine/math.ts";
// Base 27 stores A…Z as digits 1…26, preserving leading As and word length.
export function pack(word: string) {
  return [...word].reduce((n, c) => n * 27n + BigInt(c.charCodeAt(0) - 64), 0n);
}
export function unpack(n: bigint) {
  let text = "";
  while (n > 0n && text.length < 20) {
    const digit = Number(n % 27n);
    if (!digit) fail("Use an alphabetic message.");
    text = String.fromCharCode(64 + digit) + text;
    n /= 27n;
  }
  if (!text || n) fail("Use a short alphabetic message.");
  return text;
}
export const shift = (letter: string, amount: number) =>
  String.fromCharCode(
    65 + ((((letter.charCodeAt(0) - 65 + amount) % 26) + 26) % 26),
  );
export function transform(text: string, key: string, direction = 1) {
  return [...text]
    .map((c, i) => shift(c, direction * (key.charCodeAt(i % key.length) - 65)))
    .join("");
}
type Operation = {
  name: string;
  icon: LucideIcon;
  ports: string;
  formula: string;
  info: string;
  run: (...values: bigint[]) => bigint;
  format?: (v: bigint) => string;
  source?: boolean;
};
const word = unpack;
export const bits = (n: bigint) => n.toString(2).padStart(8, "0");
function source(
  name: string,
  value: bigint,
  format?: (n: bigint) => string,
): Operation {
  return {
    name,
    icon: Braces,
    ports: "",
    formula:
      format === word
        ? "\\mathrm{" + word(value) + "}"
        : format
          ? format(value) + "_2"
          : String(value),
    info: "A fixed input from the quest brief.",
    run: () => value,
    format,
    source: true,
  };
}
export const operations: Operation[] = [
  source("Imperial dispatch", pack("JFXY"), word),
  source("Wheel offset", 5n),
  source("Sealed message", pack("VJZOP"), word),
  source("Key fragment", pack("IV"), word),
  source("Masked byte", 0b10110010n, bits),
  source("Mask", 0b01101100n, bits),
  {
    name: "Caesar shift",
    icon: RotateCcw,
    ports: "message offset",
    formula: "P_i=(C_i-k)\\bmod 26",
    info: "Rotate every letter backwards by the same offset. The alphabet wraps after Z.",
    format: word,
    run: (message, offset) =>
      pack(
        [...word(message)].map((c) => shift(c, -Number(offset % 26n))).join(""),
      ),
  },
  {
    name: "Repeat key",
    icon: Repeat2,
    ports: "key message",
    formula: "K_i=k_{i\\bmod m}",
    info: "Repeat a short keyword to match a message’s length.",
    format: word,
    run: (key, message) =>
      pack(
        word(key).repeat(word(message).length).slice(0, word(message).length),
      ),
  },
  {
    name: "Vigenère shift",
    icon: KeyRound,
    ports: "message stream",
    formula: "P_i=(C_i-K_i)\\bmod 26",
    info: "Shift each letter back by its paired key letter. Use a stream as long as the message.",
    format: word,
    run: (message, key) => {
      if (word(message).length !== word(key).length)
        fail("The key stream must match the message length.");
      return pack(transform(word(message), word(key), -1));
    },
  },
  {
    name: "Byte XOR",
    icon: Binary,
    ports: "byte mask",
    formula: "x\\oplus y",
    info: "Compare two eight-bit values. A bit is 1 where its inputs differ.",
    format: bits,
    run: (a, b) => {
      if (a < 0n || b < 0n || a > 255n || b > 255n)
        fail("Use two bytes between 0 and 255.");
      return a ^ b;
    },
  },
];
export const byName = new Map(operations.map((op) => [op.name, op]));

export function cipherType(kind: string, port?: string) {
  if (port === "offset") return "Integer";
  const format = byName.get(kind)?.format;
  if (format === bits) return "Byte";
  if (format === word) return "Text";
}
