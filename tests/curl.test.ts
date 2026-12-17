import test from 'node:test';
import assert from 'node:assert/strict';
import {
  commitTurn,
  completionPoint,
  contains,
  cornerPoint,
  flapPolygon,
  flatPolygon,
  followFinger,
  gestureVelocity,
  grabCorner,
  pageCleared,
  pagePoint,
  peelLayout,
  projectNested,
  stepSpring,
} from '../src/components/book/curl.ts';
import type { Corner, Point } from '../src/components/book/curl.ts';

const width = 420;
const height = 640;

function inside(polygon: Point[], point: Point) {
  let crossings = 0;
  for (let index = 0; index < polygon.length; index += 1) {
    const start = polygon[index];
    const end = polygon[(index + 1) % polygon.length];
    if (start.y > point.y === end.y > point.y) continue;
    const x = start.x + ((point.y - start.y) * (end.x - start.x)) / (end.y - start.y);
    if (point.x < x) crossings += 1;
  }
  return crossings % 2 === 1;
}

function near(point: Point, expected: Point, slack = 0.75) {
  assert.ok(Math.abs(point.x - expected.x) <= slack, `x ${point.x} vs ${expected.x}`);
  assert.ok(Math.abs(point.y - expected.y) <= slack, `y ${point.y} vs ${expected.y}`);
}

test('a resting finger leaves the sheet flat', () => {
  const corner = cornerPoint('bottom-right', width, height);
  const layout = peelLayout(width, height, 'bottom-right', corner);
  assert.equal(layout.peeled, false);
  near(projectNested([layout.flatPage, layout.flatClip], 12, 40), { x: 12, y: 40 });
});

test('the sheet stays put on the flat side and the corner folds to the finger', () => {
  const finger = { x: width - 90, y: height - 70 };
  const layout = peelLayout(width, height, 'bottom-right', finger);
  assert.equal(layout.peeled, true);
  const samples = [
    { x: 20, y: 30 },
    { x: width * 0.5, y: height * 0.45 },
    { x: 8, y: height - 8 },
  ];
  for (const sample of samples) {
    near(projectNested([layout.flatPage, layout.flatClip], sample.x, sample.y), sample);
    assert.equal(contains(layout.flatClip, sample), true);
  }
  const grabbed = cornerPoint('bottom-right', width, height);
  near(projectNested([layout.flapPaper, layout.flapClip], grabbed.x, grabbed.y), finger);
  assert.equal(contains(layout.flatClip, grabbed), false);
  assert.equal(contains(layout.flapClip, finger), true);
});

test('the folded back covers the whole peeled sheet', () => {
  const finger = { x: width - 110, y: height - 140 };
  const grabbed = cornerPoint('bottom-right', width, height);
  const flap = flapPolygon(width, height, 'bottom-right', finger);
  assert.ok(flap.length >= 3);
  const dx = grabbed.x - finger.x;
  const dy = grabbed.y - finger.y;
  const distance = Math.hypot(dx, dy);
  const normal = { x: dx / distance, y: dy / distance };
  const origin = { x: (grabbed.x + finger.x) / 2, y: (grabbed.y + finger.y) / 2 };
  const amountOf = (point: Point) =>
    (point.x - origin.x) * normal.x + (point.y - origin.y) * normal.y;
  const mirror = (point: Point) => {
    const amount = amountOf(point);
    return { x: point.x - 2 * amount * normal.x, y: point.y - 2 * amount * normal.y };
  };
  let peeled = 0;
  for (let y = 8; y < height; y += 16) {
    for (let x = 8; x < width; x += 16) {
      if (amountOf({ x, y }) < 4) continue;
      peeled += 1;
      assert.equal(inside(flap, mirror({ x, y })), true);
    }
  }
  assert.ok(peeled > 8);
});

test('dragging the corner around still lands it on the finger', () => {
  for (const finger of [
    { x: 40, y: height * 0.2 },
    { x: width * 0.2, y: height + 40 },
    { x: width * 0.55, y: 30 },
  ]) {
    const layout = peelLayout(
      width,
      height,
      'bottom-right',
      followFinger('bottom-right', width, height, finger),
    );
    const held = followFinger('bottom-right', width, height, finger);
    const grabbed = cornerPoint('bottom-right', width, height);
    if (!layout.peeled) continue;
    near(projectNested([layout.flapPaper, layout.flapClip], grabbed.x, grabbed.y), held, 1.5);
  }
});

test('a drag anywhere on a page picks that sheet up', () => {
  assert.deepEqual(grabCorner(8, height - 12, width, height), {
    corner: 'bottom-left',
    direction: 'prev',
  });
  assert.deepEqual(grabCorner(width * 2 - 10, 12, width, height), {
    corner: 'top-right',
    direction: 'next',
  });
  assert.deepEqual(grabCorner(width * 0.7, height * 0.25, width, height), {
    corner: 'top-left',
    direction: 'prev',
  });
  assert.deepEqual(grabCorner(width + 20, height * 0.7, width, height), {
    corner: 'bottom-right',
    direction: 'next',
  });
  assert.equal(grabCorner(-4, height * 0.5, width, height), null);
  assert.equal(grabCorner(width * 2 + 4, height * 0.5, width, height), null);
  assert.equal(grabCorner(width * 0.4, -4, width, height), null);
  assert.equal(grabCorner(width * 0.4, height + 4, width, height), null);
});

test('the flat sheet and the folded back meet across the whole page', () => {
  const finger = { x: width * 0.42, y: height * 0.48 };
  const flat = flatPolygon(width, height, 'bottom-right', finger);
  const flap = flapPolygon(width, height, 'bottom-right', finger);
  const grabbed = cornerPoint('bottom-right', width, height);
  const dx = grabbed.x - finger.x;
  const dy = grabbed.y - finger.y;
  const distance = Math.hypot(dx, dy);
  const normal = { x: dx / distance, y: dy / distance };
  const origin = { x: (grabbed.x + finger.x) / 2, y: (grabbed.y + finger.y) / 2 };
  const amountOf = (point: Point) =>
    (point.x - origin.x) * normal.x + (point.y - origin.y) * normal.y;
  const mirror = (point: Point) => {
    const amount = amountOf(point);
    return { x: point.x - 2 * amount * normal.x, y: point.y - 2 * amount * normal.y };
  };
  let flatCount = 0;
  let peeled = 0;
  for (let y = 8; y < height; y += 16) {
    for (let x = 8; x < width; x += 16) {
      const point = { x, y };
      const amount = amountOf(point);
      if (Math.abs(amount) < 4) continue;
      if (amount < 0) {
        flatCount += 1;
        assert.equal(inside(flat, point), true);
      } else {
        peeled += 1;
        assert.equal(inside(flap, mirror(point)), true);
        assert.equal(inside(flat, point), false);
      }
    }
  }
  assert.ok(flatCount > 8);
  assert.ok(peeled > 8);
});

test('a short drag falls back and a long drag or a flick turns the page', () => {
  const origin = cornerPoint('bottom-right', width, height);
  assert.equal(
    commitTurn('bottom-right', { x: origin.x - 20, y: origin.y }, { x: 0, y: 0 }, width),
    false,
  );
  assert.equal(
    commitTurn(
      'bottom-right',
      { x: origin.x - width * 0.4, y: origin.y - 30 },
      { x: 0, y: 0 },
      width,
    ),
    true,
  );
  assert.equal(
    commitTurn('bottom-right', { x: origin.x - 50, y: origin.y }, { x: -900, y: -100 }, width),
    true,
  );
  assert.equal(commitTurn('top-left', { x: width * 0.4, y: 20 }, { x: 0, y: 0 }, width), true);
});

test('the spring lands a committed sheet and settles a cancelled one', () => {
  const target = completionPoint('bottom-right', width, height);
  let pos = { x: width - 40, y: height - 20 };
  let vel = { x: -900, y: -200 };
  let done = false;
  for (let frame = 0; frame < 180 && !done; frame += 1) {
    const step = stepSpring(pos, vel, target, 1 / 60);
    pos = step.pos;
    vel = step.vel;
    done = step.done;
  }
  assert.equal(done, true);
  assert.equal(pageCleared(width, height, 'bottom-right', target), true);

  const home = cornerPoint('top-left', width, height);
  pos = { x: 30, y: 24 };
  vel = { x: 40, y: 10 };
  done = false;
  for (let frame = 0; frame < 180 && !done; frame += 1) {
    const step = stepSpring(pos, vel, home, 1 / 60);
    pos = step.pos;
    vel = step.vel;
    done = step.done;
  }
  assert.equal(done, true);
  near(pos, home);
});

const corners: Corner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

test('all four corners land the printed reverse exactly on the destination page', () => {
  // Half-point dimensions catch seams caused by rounding one half of a spread.
  const w = 420.5;
  for (const corner of corners) {
    const target = completionPoint(corner, w, height);
    const layout = peelLayout(w, height, corner, target);
    const destinationX = corner.endsWith('right') ? -w : w;
    assert.deepEqual(flatPolygon(w, height, corner, target), []);
    assert.equal(layout.flatClip.opacity, 0);
    assert.equal(layout.flapClip.opacity, 1);
    assert.ok(layout.cast.opacity < 1e-10);
    assert.ok(layout.fold.opacity < 1e-10);
    for (const point of [
      { x: 0, y: 0 },
      { x: w, y: height },
      { x: 24, y: 83 },
    ]) {
      // Back-face printing is horizontally reversed before the sheet folds.
      near(
        projectNested([layout.flapPaper, layout.flapClip], w - point.x, point.y),
        {
          x: destinationX + point.x,
          y: point.y,
        },
        1e-6,
      );
    }
  }
});

test('extreme drags keep both ends of the spine attached and the corner in reach', () => {
  for (const corner of corners) {
    const spineX = corner.endsWith('right') ? 0 : width;
    const grabbed = cornerPoint(corner, width, height);
    for (const point of [
      { x: -2000, y: -2000 },
      { x: 2000, y: 2000 },
      { x: 100, y: 300 },
    ]) {
      const held = followFinger(corner, width, height, point);
      assert.ok(Math.hypot(held.x - spineX, held.y - grabbed.y) <= width + 1e-6);
      assert.ok(
        Math.hypot(held.x - spineX, held.y - (height - grabbed.y)) <=
          Math.hypot(width, height) + 1e-6,
      );
      assert.ok(held.y >= 0 && held.y <= height);
      const layout = peelLayout(width, height, corner, point);
      assert.equal(contains(layout.flatClip, { x: spineX, y: 0 }, 1e-6), true);
      assert.equal(contains(layout.flatClip, { x: spineX, y: height }, 1e-6), true);
      if (layout.peeled)
        near(projectNested([layout.flapPaper, layout.flapClip], grabbed.x, grabbed.y), held);
    }
  }
});

function area(points: Point[]) {
  return (
    Math.abs(
      points.reduce((sum, point, index) => {
        const next = points[(index + 1) % points.length];
        return sum + point.x * next.y - next.x * point.y;
      }, 0),
    ) / 2
  );
}

test('paper coverage is conserved throughout forward and backward turns', () => {
  for (const corner of corners) {
    const start = cornerPoint(corner, width, height);
    const end = completionPoint(corner, width, height);
    for (let frame = 0; frame <= 40; frame += 1) {
      const progress = frame / 40;
      const finger = followFinger(corner, width, height, {
        x: start.x + (end.x - start.x) * progress,
        y: start.y + (corner.startsWith('bottom') ? -1 : 1) * 100 * Math.sin(Math.PI * progress),
      });
      const flat = flatPolygon(width, height, corner, finger);
      const folded = flapPolygon(width, height, corner, finger);
      assert.ok(Math.abs(area(flat) + area(folded) - width * height) < 0.01);
      const layout = peelLayout(width, height, corner, finger);
      assert.equal(layout.flatPage.opacity, 1);
      if (folded.length) assert.equal(layout.flapPaper.opacity, 1);
      // The rest of the sheet stays fixed; it never drifts with the mask.
      near(projectNested([layout.flatPage, layout.flatClip], 24, 83), { x: 24, y: 83 }, 1e-6);
    }
  }
});

test('real PanResponder flick velocities use the same units as the spring', () => {
  const shortDrag = { x: width - 50, y: height - 15 };
  const flick = gestureVelocity(-0.9, -0.1);
  assert.deepEqual(flick, { x: -900, y: -100 });
  assert.equal(commitTurn('bottom-right', shortDrag, flick, width), true);
  assert.equal(commitTurn('bottom-right', shortDrag, gestureVelocity(0.9, 0), width), false);
});

test('scaled canvases pick the same page and preserve drag and flick distances', () => {
  const frame = { x: 48, y: 173 };
  for (const scale of [0.65, 1, 1.33, 2]) {
    const local = { x: width * 2 - 12, y: height - 18 };
    const screen = { x: frame.x + local.x * scale, y: frame.y + local.y * scale };
    const point = pagePoint(screen, frame, scale);
    near(point, local, 1e-6);
    assert.deepEqual(grabCorner(point.x, point.y, width, height), {
      corner: 'bottom-right',
      direction: 'next',
    });
    near(gestureVelocity(-0.9 * scale, 0.2 * scale, scale), { x: -900, y: 200 }, 1e-6);
  }
});
