/** Logical positions are unbounded; only catalogue lookups wrap. */
export function wrapIndex(position: number, count: number): number {
  if (count < 1) throw new RangeError('A carousel needs at least one bottle.');
  return ((Math.round(position) % count) + count) % count;
}

/** A deliberate drag or a fast flick advances one bottle. Tiny taps stay put. */
export function swipeTarget(origin: number, distance: number, velocity: number): number {
  const base = Math.round(origin);
  if (Math.abs(distance) < 12) return base;
  if (Math.abs(distance) >= 64 || Math.abs(velocity) > 0.45) return base + (distance < 0 ? 1 : -1);
  return base;
}

/** Off-screen slots make the last-to-first transition identical to every other swipe. */
export function visiblePositions(center: number): number[] {
  return Array.from({ length: 8 }, (_, i) => Math.round(center) + 4 - i);
}
