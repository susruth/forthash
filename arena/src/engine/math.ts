export const params = { N: 302177n, e: 65537n, C: 91666n };
export function fail(m: string): never {
  throw Error(m);
}
const abs = (a: bigint) => (a < 0n ? -a : a);
function limit(a: bigint) {
  if (abs(a) >> 4096n) fail("4096-bit limit exceeded");
  return a;
}
function gcd(a: bigint, b: bigint) {
  while (b) [a, b] = [b, a % b];
  return abs(a);
}
function mod(a: bigint, m: bigint) {
  if (m <= 0n) fail("Use a positive modulus");
  return ((a % m) + m) % m;
}
function inverse(a: bigint, m: bigint) {
  let b = m,
    x = 1n,
    y = 0n;
  a = mod(a, m);
  while (b) {
    let q = a / b;
    [a, b] = [b, a % b];
    [x, y] = [y, x - q * y];
  }
  if (a !== 1n || m === 1n) fail("No modular inverse");
  return mod(x, m);
}
export function power(a: bigint, b: bigint, m?: bigint) {
  if (b < 0n) fail("Negative exponent");
  const reduce = (v: bigint) => (m === undefined ? limit(v) : mod(v, m));
  let r = reduce(1n);
  while (b) {
    if (b & 1n) r = reduce(r * a);
    b >>= 1n;
    if (b) a = reduce(a * a);
  }
  return r;
}
function sqrt(a: bigint) {
  if (a < 0n) fail("Negative radicand");
  let x = a;
  while (x * x > a) x = (x + a / x) / 2n;
  if (x * x !== a) fail("Result is not an integer");
  return x;
}
const ops: Record<string, (...args: bigint[]) => bigint> = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => {
    if (!b) fail("Division by zero");
    if (a % b) fail("Result is not an integer");
    return a / b;
  },
  "^": (a, b) => power(a, b),
  gcd,
  lcm: (a, b) => (a && b ? abs(a * b) / gcd(a, b) : 0n),
  inverse,
  mod,
  powmod: (a, b, c) => power(a, b, c),
  sqrt,
  abs,
};
export function expr(s: string, vars: Record<string, bigint> = {}) {
  if (s.length > 256) fail("Expression too long");
  const t = s.match(/\d+|[A-Za-z_]\w*|\S/g) || [];
  let i = 0;
  function parse(min = 0): bigint {
    const k = t[i++];
    let a: bigint;
    if (k === "-") a = -parse(3);
    else if (k === "(") {
      a = parse();
      if (t[i++] !== ")") fail("Expected )");
    } else if (/^\d+$/.test(k)) a = BigInt(k);
    else if (Object.hasOwn(vars, k)) a = vars[k];
    else if (Object.hasOwn(params, k)) a = params[k as keyof typeof params];
    else if (Object.hasOwn(ops, k) && t[i++] === "(") {
      let args = [parse()];
      while (t[i] === ",") {
        i++;
        args.push(parse());
      }
      if (t[i++] !== ")" || ops[k].length !== args.length)
        fail("Check function arguments");
      a = ops[k](...args);
    } else fail("Expected a number or function");
    while (true) {
      let op = t[i],
        p = ["+", "-"].includes(op)
          ? 1
          : ["*", "/", "mod", "%"].includes(op)
            ? 2
            : op === "^"
              ? 3
              : -1;
      if (p < min) return limit(a);
      i++;
      a = limit(ops[op === "%" ? "mod" : op](a, parse(op === "^" ? p : p + 1)));
    }
  }
  const v = parse();
  if (i !== t.length) fail("Unexpected token " + t[i]);
  return v;
}
export type State = number[][];
export type Value = State | bigint | boolean;
export const show = (v?: Value | string) =>
  Array.isArray(v)
    ? Math.log2(v.length) + " qubits"
    : v === undefined
      ? "—"
      : String(v);
export function quantum(op: string, s: State, n: bigint): Value {
  if (op === "Quantum register") {
    if (n < 1n || n > 6n) fail("Choose 1–6 qubits");
    return Array.from({ length: 2 ** Number(n) }, (_, i) => [+!i, 0]);
  }
  let size = s.length;
  if (op === "Measurement") {
    let r = Math.random();
    return (
      BigInt(s.findIndex(([a, b]) => (r -= a * a + b * b) <= 0) >>> 0) %
      BigInt(size)
    );
  }
  if (op.includes("Fourier"))
    return s.map((_, j) =>
      s.reduce(
        ([x, y], [a, b], i) => {
          const t =
              ((op.startsWith("Inverse") ? -2 : 2) * Math.PI * i * j) / size,
            c = Math.cos(t) / Math.sqrt(size),
            d = Math.sin(t) / Math.sqrt(size);
          return [x + a * c - b * d, y + a * d + b * c];
        },
        [0, 0],
      ),
    );
  if (op.includes("oracle"))
    return s.map((v, i) =>
      v.map((x) => (power(n, BigInt(i), params.N) & 1n ? -x : x)),
    );
  if (op.startsWith("Controlled")) {
    if (size < 4) fail("Requires two qubits");
    return s.map((_, i) => s[i & 2 ? i ^ 1 : i]);
  }
  if (n < 0n || n >= BigInt(Math.log2(size))) fail("Target outside register");
  const mask = 1 << Number(n);
  return s.map((v, i) =>
    op === "X gate"
      ? s[i ^ mask]
      : v.map((x, j) =>
          op === "Z gate"
            ? i & mask
              ? -x
              : x
            : ((i & mask ? -x : x) + s[i ^ mask][j]) / Math.SQRT2,
        ),
  );
}

// Rejection sampling keeps every integer equally likely even for non-power-of-two ranges.
export function randomInteger(min: bigint, max: bigint): bigint {
  if (min >= max) fail("Maximum must be greater than minimum.");
  const span = max - min;
  if (span === 1n) return min;
  const bits = (span - 1n).toString(2).length;
  const bytes = new Uint8Array(Math.ceil(bits / 8));
  for (;;) {
    crypto.getRandomValues(bytes);
    bytes[0] &= 255 >>> (bytes.length * 8 - bits);
    let value = 0n;
    for (const byte of bytes) value = (value << 8n) | BigInt(byte);
    if (value < span) return min + value;
  }
}
