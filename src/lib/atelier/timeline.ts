/**
 * Scroll story of the exploded drawing, as pure functions of the progress (0 → 1) so the WebGL scene,
 * the HTML labels and the tests share one timeline: parts leave one by one, everything is held open,
 * then the machine closes again.
 */
export const START = 0.06;
export const OPEN_END = 0.82;
export const HOLD_END = 0.9;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** How far part `i` of `n` is from its place: 0 = in place, 1 = fully out. */
export function partOpen(p: number, i: number, n: number): number {
  const slot = (OPEN_END - START) / n;
  const out = ease(clamp01((p - START - slot * i) / (slot * 0.62)));
  const back = ease(clamp01((p - HOLD_END) / (0.985 - HOLD_END)));
  return out * (1 - back);
}

/** Part being explained, or null (closed, all open, closing). */
export function activePart(p: number, n: number): number | null {
  if (p < START || p >= OPEN_END) return null;
  return Math.min(n - 1, Math.floor(((p - START) / (OPEN_END - START)) * n));
}

export type Phase = "closed" | "part" | "open" | "closing";
export const phaseOf = (p: number): Phase => (p < START ? "closed" : p < OPEN_END ? "part" : p < HOLD_END ? "open" : "closing");

/** Progress at which part `i` is out and explained (used to jump to it). */
export const partProgress = (i: number, n: number) => START + ((OPEN_END - START) / n) * (i + 0.7);
export const HOLD = (OPEN_END + HOLD_END) / 2;
