import { fail, params } from "./math.ts";

export const periodBlock = "Quantum period simulator";
export const phiBlock = "φ(N) calculator";

// Only the fixed archive is supported. Its modulus is a product of two distinct primes.
export function archivePhi(p: bigint, q: bigint) {
  if (p <= 1n || q <= 1n || p * q !== params.N)
    fail(
      "Use two factors greater than 1 whose product equals the archive modulus.",
    );
  return (p - 1n) * (q - 1n);
}

// Emulate the ideal output of the user's loop, starting with f(1).
// Never allocate a state vector or search arbitrary moduli.
export function archivePeriod(base: bigint, modulus: bigint) {
  if (modulus !== params.N)
    fail("This simulator only supports the archive modulus N.");
  if (base < 1n || base >= params.N) fail("Choose a base from 1 to N − 1.");
  let value = base;
  for (let r = 1n; r <= 2048n; r++) {
    value = (value * base) % params.N;
    if (value === base) return r;
  }
  return fail("No repeat within the toy simulator range.");
}

// Aggregate the equally weighted ideal phases k/r into display bins.
export function phaseBins(period: bigint) {
  const r = Number(period);
  const bins = Array<number>(Math.min(32, r * 2)).fill(0);
  for (let k = 0; k < r; k++) bins[Math.floor((k * bins.length) / r)] += 1 / r;
  return bins;
}
