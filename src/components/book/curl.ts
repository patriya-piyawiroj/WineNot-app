/**
 * A page turn peels from a corner. The crease is the perpendicular bisector
 * of the grabbed corner and the finger, so the corner stays under the finger.
 * Letting go springs the corner back, or carries it through when the flick
 * or the distance says the page should turn.
 */

export type Point = { x: number; y: number };
export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export type TransformStep =
  | { translateX: number }
  | { translateY: number }
  | { rotate: number }
  | { scaleX: number }
  | { scaleY: number };

export type Placed = {
  left: number;
  top: number;
  width: number;
  height: number;
  transform: TransformStep[];
  opacity: number;
};

export type PeelLayout = {
  /** False when the finger is still on the corner and the sheet is flat. */
  peeled: boolean;
  flatClip: Placed;
  flatPage: Placed;
  flapClip: Placed;
  flapPaper: Placed;
  /** Soft shadow cast through the peeled opening, sitting on the crease. */
  cast: Placed;
  /** Lighting on the folded face, clipped to the same crease as its content. */
  fold: Placed;
};

const REST_DISTANCE = 0.8;

export function cornerPoint(corner: Corner, width: number, height: number): Point {
  const right = corner.endsWith('right');
  const bottom = corner.startsWith('bottom');
  return { x: right ? width : 0, y: bottom ? height : 0 };
}

/**
 * A drag anywhere on a page picks that sheet up. The nearer outer corner
 * follows the finger, so the page stays in the hand until it is released.
 * `x` and `y` are in spread coordinates (the right page starts at pageWidth).
 */
export function grabCorner(
  x: number,
  y: number,
  pageWidth: number,
  pageHeight: number,
): { corner: Corner; direction: 'next' | 'prev' } | null {
  if (pageWidth <= 0 || pageHeight <= 0) return null;
  if (x < 0 || y < 0 || y > pageHeight || x > pageWidth * 2) return null;
  const next = x >= pageWidth;
  const top = y < pageHeight / 2;
  if (next) return { corner: top ? 'top-right' : 'bottom-right', direction: 'next' };
  return { corner: top ? 'top-left' : 'bottom-left', direction: 'prev' };
}

/**
 * Keep both ends of the spine attached. The held corner can travel across the
 * full spread, but cannot stretch farther from either hinge than a real sheet.
 */
export function followFinger(corner: Corner, width: number, height: number, finger: Point): Point {
  const origin = cornerPoint(corner, width, height);
  if (width <= 0 || height <= 0) return origin;
  const spineX = corner.endsWith('right') ? 0 : width;
  const near = { x: spineX, y: origin.y };
  const far = { x: spineX, y: height - origin.y };
  const held = withinCircle({ x: finger.x, y: clamp(finger.y, 0, height) }, near, width);
  // The far circle contains the near hinge, so this projection preserves the
  // first constraint as well.
  return withinCircle(held, far, Math.hypot(width, height));
}

/** PanResponder reports points/ms; the spring and flick threshold use points/s. */
export function gestureVelocity(vx: number, vy: number, scale = 1): Point {
  return { x: (vx * 1000) / scale, y: (vy * 1000) / scale };
}

/** Screen-space touches must be converted back into the scaled canvas's units. */
export function pagePoint(point: Point, frame: Point, scale: number): Point {
  return { x: (point.x - frame.x) / scale, y: (point.y - frame.y) / scale };
}

export function commitTurn(corner: Corner, finger: Point, velocity: Point, width: number): boolean {
  if (width <= 0) return false;
  const origin = cornerPoint(corner, width, 0).x;
  const inward = corner.endsWith('right') ? origin - finger.x : finger.x - origin;
  const speed = corner.endsWith('right') ? -velocity.x : velocity.x;
  return inward > width * 0.33 || (inward > width * 0.1 && speed > 650);
}

/** Land the reverse face exactly on the opposite page, still joined at the spine. */
export function completionPoint(corner: Corner, width: number, height: number): Point {
  return {
    x: corner.endsWith('right') ? -width : width * 2,
    y: cornerPoint(corner, width, height).y,
  };
}

export function flipVelocity(corner: Corner, width: number, height: number): Point {
  const across = corner.endsWith('right') ? -1 : 1;
  const lift = corner.startsWith('bottom') ? -1 : 1;
  return { x: across * width * 1.1, y: lift * Math.min(width, height) * 3 };
}

export function stepSpring(
  pos: Point,
  vel: Point,
  target: Point,
  dt: number,
): { pos: Point; vel: Point; done: boolean } {
  const step = clamp(dt, 0.001, 0.034);
  const stiffness = 120;
  const damping = 22;
  const vx = vel.x + (-stiffness * (pos.x - target.x) - damping * vel.x) * step;
  const vy = vel.y + (-stiffness * (pos.y - target.y) - damping * vel.y) * step;
  const next = { x: pos.x + vx * step, y: pos.y + vy * step };
  const dist = Math.hypot(next.x - target.x, next.y - target.y);
  const speed = Math.hypot(vx, vy);
  if (dist < 1.25 && speed < 36) return { pos: target, vel: { x: 0, y: 0 }, done: true };
  return { pos: next, vel: { x: vx, y: vy }, done: false };
}

export function pageCleared(width: number, height: number, corner: Corner, finger: Point): boolean {
  return flatPolygon(width, height, corner, finger).length === 0;
}

export function peelLayout(
  width: number,
  height: number,
  corner: Corner,
  finger: Point,
): PeelLayout {
  const peel = describePeel(width, height, corner, finger);
  const flat = {
    left: 0,
    top: 0,
    width,
    height,
    transform: [] as TransformStep[],
    opacity: 1,
  };
  if (!peel) {
    const hidden = { ...flat, opacity: 0 };
    return {
      peeled: false,
      flatClip: flat,
      flatPage: flat,
      flapClip: hidden,
      flapPaper: hidden,
      cast: hidden,
      fold: hidden,
    };
  }
  const clip = clipBox(peel, width, height);
  const page = uprightPage(clip, peel, width, height);
  const paper = reflectedPage(clip, peel, width, height);
  const flatArea = polygonArea(clipHalfPlane(pageRect(width, height), peel, 'flat'));
  const foldedArea = width * height - flatArea;
  const lift = Math.sin(Math.PI * clamp(foldedArea / (width * height), 0, 1));
  return {
    peeled: true,
    flatClip: { ...clip, opacity: flatArea > 0.01 ? 1 : 0 },
    flatPage: page,
    flapClip: { ...clip, opacity: foldedArea > 0.01 ? 1 : 0 },
    flapPaper: paper,
    cast: creaseShade(peel, width, height, Math.min(56, width * 0.13), 1, lift),
    fold: creaseShade(peel, width, height, Math.min(40, width * 0.09), -1, lift),
  };
}

/**
 * Map a point measured from a view's top-left into its parent.
 * Matches React Native: the transform origin is the view center, and the
 * transform list is applied from last to first.
 */
export function project(view: Placed, dx: number, dy: number): Point {
  const moved = applySteps(dx - view.width / 2, dy - view.height / 2, view.transform);
  return {
    x: view.left + view.width / 2 + moved.x,
    y: view.top + view.height / 2 + moved.y,
  };
}

/** Inverse of `project`. A page point comes back in the view's top-left coordinates. */
export function unproject(view: Placed, point: Point): Point {
  const moved = invertSteps(
    point.x - (view.left + view.width / 2),
    point.y - (view.top + view.height / 2),
    view.transform,
  );
  return { x: moved.x + view.width / 2, y: moved.y + view.height / 2 };
}

export function contains(view: Placed, point: Point, slack = 1): boolean {
  const local = unproject(view, point);
  return (
    local.x >= -slack &&
    local.y >= -slack &&
    local.x <= view.width + slack &&
    local.y <= view.height + slack
  );
}

export function projectNested(views: Placed[], dx: number, dy: number): Point {
  let point = { x: dx, y: dy };
  for (const view of views) point = project(view, point.x, point.y);
  return point;
}

type Peel = { origin: Point; normal: Point; radians: number };

function describePeel(width: number, height: number, corner: Corner, finger: Point): Peel | null {
  const grabbed = cornerPoint(corner, width, height);
  const held = followFinger(corner, width, height, finger);
  const dx = grabbed.x - held.x;
  const dy = grabbed.y - held.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= REST_DISTANCE) return null;
  const normal = { x: dx / distance, y: dy / distance };
  return {
    origin: { x: (grabbed.x + held.x) / 2, y: (grabbed.y + held.y) / 2 },
    normal,
    radians: Math.atan2(normal.y, normal.x),
  };
}

function clipBox(peel: Peel, width: number, height: number): Placed {
  const big = Math.hypot(width, height) * 4 + 32;
  const pivotX = big;
  const centerX = big / 2;
  return {
    left: peel.origin.x - pivotX,
    top: peel.origin.y - big / 2,
    width: big,
    height: big,
    opacity: 1,
    transform: [
      { translateX: pivotX - centerX },
      { rotate: (peel.radians * 180) / Math.PI },
      { translateX: -(pivotX - centerX) },
    ],
  };
}

function uprightPage(clip: Placed, peel: Peel, width: number, height: number): Placed {
  const pivot = { x: clip.width, y: clip.height / 2 };
  const center = { x: width / 2, y: height / 2 };
  const shift = rotate(center.x - peel.origin.x, center.y - peel.origin.y, -peel.radians);
  const localCenter = { x: pivot.x + shift.x, y: pivot.y + shift.y };
  return {
    left: localCenter.x - center.x,
    top: localCenter.y - center.y,
    width,
    height,
    opacity: 1,
    transform: [{ rotate: (-peel.radians * 180) / Math.PI }],
  };
}

/**
 * The folded flap is the grabbed part of the sheet reflected across the crease.
 * Coordinates are inside the clip, which hides everything on the far side.
 */
function reflectedPage(clip: Placed, peel: Peel, width: number, height: number): Placed {
  const center = { x: width / 2, y: height / 2 };
  const origin = unproject(clip, reflect(center, peel));
  const axisX = unproject(clip, reflect({ x: center.x + 1, y: center.y }, peel));
  const axisY = unproject(clip, reflect({ x: center.x, y: center.y + 1 }, peel));
  const vx = { x: axisX.x - origin.x, y: axisX.y - origin.y };
  const vy = { x: axisY.x - origin.x, y: axisY.y - origin.y };
  const degrees = (Math.atan2(vx.y, vx.x) * 180) / Math.PI;
  const reflected = vx.x * vy.y - vx.y * vy.x < 0;
  return {
    left: origin.x - center.x,
    top: origin.y - center.y,
    width,
    height,
    opacity: 1,
    transform: reflected ? [{ rotate: degrees }, { scaleY: -1 }] : [{ rotate: degrees }],
  };
}

/** The part of the sheet that stays flat, in page coordinates. */
export function flatPolygon(width: number, height: number, corner: Corner, finger: Point): Point[] {
  const rect = pageRect(width, height);
  const peel = describePeel(width, height, corner, finger);
  if (!peel) return rect;
  const flat = clipHalfPlane(rect, peel, 'flat');
  return polygonArea(flat) > 0.01 ? flat : [];
}

/** The back of the peeled sheet, in page coordinates. It covers the whole fold. */
export function flapPolygon(width: number, height: number, corner: Corner, finger: Point): Point[] {
  const peel = describePeel(width, height, corner, finger);
  if (!peel) return [];
  const peeled = clipHalfPlane(pageRect(width, height), peel, 'peeled');
  if (polygonArea(peeled) <= 0.01) return [];
  return peeled.map((point) => reflect(point, peel));
}

function pageRect(width: number, height: number): Point[] {
  return [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
}

function clipHalfPlane(polygon: Point[], peel: Peel, keep: 'peeled' | 'flat'): Point[] {
  const output: Point[] = [];
  const inside = (point: Point) => {
    const value = side(point, peel.origin, peel.normal);
    return keep === 'peeled' ? value >= -0.01 : value <= 0.01;
  };
  for (let index = 0; index < polygon.length; index += 1) {
    const current = polygon[index];
    const next = polygon[(index + 1) % polygon.length];
    const currentIn = inside(current);
    const nextIn = inside(next);
    if (currentIn && nextIn) output.push(next);
    else if (currentIn && !nextIn) output.push(crossCrease(current, next, peel));
    else if (!currentIn && nextIn) {
      output.push(crossCrease(current, next, peel));
      output.push(next);
    }
  }
  return output;
}

function crossCrease(start: Point, end: Point, peel: Peel): Point {
  const startSide = side(start, peel.origin, peel.normal);
  const endSide = side(end, peel.origin, peel.normal);
  const t = startSide / (startSide - endSide);
  return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
}

function reflect(point: Point, peel: Peel): Point {
  const amount = side(point, peel.origin, peel.normal);
  return {
    x: point.x - 2 * amount * peel.normal.x,
    y: point.y - 2 * amount * peel.normal.y,
  };
}

function creaseShade(
  peel: Peel,
  width: number,
  height: number,
  thick: number,
  direction: 1 | -1,
  lift: number,
): Placed {
  const points: Point[] = [];
  const rect = pageRect(width, height);
  for (let index = 0; index < rect.length; index += 1) {
    const start = rect[index];
    const end = rect[(index + 1) % rect.length];
    const a = side(start, peel.origin, peel.normal);
    const b = side(end, peel.origin, peel.normal);
    if (Math.abs(a) < 0.01) points.push(start);
    if (a * b < 0) points.push(crossCrease(start, end, peel));
  }
  const first = points[0] ?? peel.origin;
  const last = points.reduce(
    (furthest, point) =>
      Math.hypot(point.x - first.x, point.y - first.y) >
      Math.hypot(furthest.x - first.x, furthest.y - first.y)
        ? point
        : furthest,
    first,
  );
  const long = Math.hypot(last.x - first.x, last.y - first.y);
  const degrees = (Math.atan2(-peel.normal.x, peel.normal.y) * 180) / Math.PI;
  const nudge = {
    x: peel.normal.x * (thick / 2) * direction,
    y: peel.normal.y * (thick / 2) * direction,
  };
  return {
    left: (first.x + last.x) / 2 - long / 2 + nudge.x,
    top: (first.y + last.y) / 2 - thick / 2 + nudge.y,
    width: long,
    height: thick,
    opacity: long > 0.01 ? lift : 0,
    transform: [{ rotate: degrees }],
  };
}

function polygonArea(points: Point[]): number {
  return (
    Math.abs(
      points.reduce((area, point, index) => {
        const next = points[(index + 1) % points.length];
        return area + point.x * next.y - next.x * point.y;
      }, 0),
    ) / 2
  );
}

function withinCircle(point: Point, center: Point, radius: number): Point {
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= radius) return point;
  return { x: center.x + (dx * radius) / distance, y: center.y + (dy * radius) / distance };
}

function side(point: Point, origin: Point, normal: Point) {
  return (point.x - origin.x) * normal.x + (point.y - origin.y) * normal.y;
}

function rotate(x: number, y: number, radians: number): Point {
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

function applySteps(x: number, y: number, steps: TransformStep[]): Point {
  let px = x;
  let py = y;
  for (let index = steps.length - 1; index >= 0; index -= 1) {
    const step = steps[index];
    if ('translateX' in step) px += step.translateX;
    else if ('translateY' in step) py += step.translateY;
    else if ('rotate' in step) {
      const next = rotate(px, py, (step.rotate * Math.PI) / 180);
      px = next.x;
      py = next.y;
    } else if ('scaleX' in step) px *= step.scaleX;
    else py *= step.scaleY;
  }
  return { x: px, y: py };
}

function invertSteps(x: number, y: number, steps: TransformStep[]): Point {
  let px = x;
  let py = y;
  for (const step of steps) {
    if ('translateX' in step) px -= step.translateX;
    else if ('translateY' in step) py -= step.translateY;
    else if ('rotate' in step) {
      const next = rotate(px, py, (-step.rotate * Math.PI) / 180);
      px = next.x;
      py = next.y;
    } else if ('scaleX' in step) px /= step.scaleX;
    else py /= step.scaleY;
  }
  return { x: px, y: py };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
