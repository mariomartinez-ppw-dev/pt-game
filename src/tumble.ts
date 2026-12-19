import type { Board, DataArea } from './board';
import { prefersReducedMotion } from './motion';

/**
 * "Check" and "Take apart" in Build (GDD §3.5), as something that happens
 * to the tiles rather than a message.
 *
 * Check: every placed tile lifts and trembles for a moment (all of them, so
 * none is singled out early); the wrong ones fall with real physics and fly
 * back to their stacks, the right ones settle. Take apart: every tile falls
 * and flies back. The state changes at once (the board, the strip and ARIA
 * are right from the start); what moves here are stand-in tiles above the
 * page, hidden from assistive technology. With reduced motion nothing moves:
 * the change is simply shown.
 *
 * The physics engine, Matter.js, is part of the app (no CDN) and is loaded
 * only when Build is chosen, so the other modes never download it.
 */

type Matter = typeof import('matter-js');
let engineModule: Promise<Matter> | null = null;

/** Starts loading the physics engine; Build calls it when it opens. */
export function loadPhysics(): Promise<Matter> {
  engineModule ??= import('matter-js').then((module) => (module.default ?? module) as Matter);
  return engineModule;
}

export interface Tile {
  row: number;
  col: number;
  value: number;
  /** Check: right tiles settle, wrong ones fall. Take apart: all fall. */
  falls: boolean;
}

export interface TumbleHooks {
  /** Where a value's stack is on screen, to fly back to it. */
  stackBox(value: number): DOMRect;
  /** A tile leaves the board for its stack (+1) or reaches it (−1). */
  carry(value: number, change: number): void;
}

/** Lift and tremble before Check (ms); under half a second. */
const TREMBLE_MS = 420;
/** Longest fall before the tiles fly back (ms). */
const FALL_MS = 1500;
/** Flight back to the stack (ms). */
const RETURN_MS = 300;

let running: { abort: () => void } | null = null;
/** Tiles taken back by a tap, on their way to the stack. */
const flights = new Set<() => void>();

/** Stops whatever is moving and leaves the page as the state says (leaving Build). */
export function stopTumble(): void {
  running?.abort();
  for (const stop of [...flights]) stop();
}

/**
 * A tap took a placed tile back (GDD §3.5): it flies straight to its stack,
 * without falling, since falling says a tile was wrong. The state has
 * changed already; what flies is a stand-in, and the stack shows it only
 * once it lands. With reduced motion it is simply back.
 */
export function flyBack(board: Board, tile: { row: number; col: number; value: number }, hooks: TumbleHooks): void {
  if (prefersReducedMotion()) return;
  const area = board.dataArea();
  const size = Math.min(area.cellWidth, area.cellHeight);
  const x = area.left + (tile.col - 0.5) * area.cellWidth;
  const y = area.top + (tile.row - 0.5) * area.cellHeight;
  const layer = document.createElement('div');
  layer.className = 'tumble-layer';
  layer.setAttribute('aria-hidden', 'true');
  const el = document.createElement('div');
  el.className = 'tumble-tile';
  el.textContent = String(tile.value);
  el.style.setProperty('--size', `${size}px`);
  el.style.left = `${x - size / 2}px`;
  el.style.top = `${y - size / 2}px`;
  layer.append(el);
  document.body.append(layer);
  hooks.carry(tile.value, 1);
  const box = hooks.stackBox(tile.value);
  const flight = el.animate(
    [
      { transform: moved(0, 0, 0), opacity: 1 },
      { transform: moved(box.left + box.width / 2 - x, box.top + box.height / 2 - y, 0, box.width / size), opacity: 0.6 },
    ],
    { duration: RETURN_MS, easing: 'ease-in-out', fill: 'forwards' },
  );
  const land = () => {
    if (!flights.delete(land)) return;
    layer.remove();
    hooks.carry(tile.value, -1);
  };
  flights.add(land);
  flight.finished.then(land, land);
}

/**
 * Plays Check or Take apart. `apply` changes the state; it is called once
 * the tiles have lifted (Check) or at once (Take apart). Resolves when every
 * stand-in is gone.
 */
export async function tumble(
  board: Board,
  tiles: readonly Tile[],
  tremble: boolean,
  hooks: TumbleHooks,
  apply: () => void,
): Promise<void> {
  running?.abort();
  if (!tiles.length) {
    apply();
    return;
  }
  const area = board.dataArea();
  if (prefersReducedMotion()) {
    fadeAway(area, tiles.filter((tile) => tile.falls));
    apply();
    return;
  }
  const physics = loadPhysics();
  const cellOf = (tile: Tile) =>
    board.element.querySelector<HTMLElement>(`.cell[data-row="${tile.row}"][data-col="${tile.col}"]`)!;

  // Stand-ins: tile faces right over their cells, whose numbers hide meanwhile.
  const layer = document.createElement('div');
  layer.className = 'tumble-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const size = Math.min(area.cellWidth, area.cellHeight);
  const ghosts = tiles.map((tile) => {
    const el = document.createElement('div');
    el.className = 'tumble-tile';
    el.textContent = String(tile.value);
    el.style.setProperty('--size', `${size}px`);
    const x = area.left + (tile.col - 0.5) * area.cellWidth;
    const y = area.top + (tile.row - 0.5) * area.cellHeight;
    // Placed by left/top, so its own center is the origin for tremble and turns.
    el.style.left = `${x - size / 2}px`;
    el.style.top = `${y - size / 2}px`;
    layer.append(el);
    cellOf(tile).toggleAttribute('data-lifted', true);
    return { tile, el, x, y };
  });

  let aborted = false;
  let applied = false;
  const applyOnce = () => {
    if (applied) return;
    applied = true;
    apply();
  };
  let frame = 0;
  const carried: number[] = [];
  running = {
    abort() {
      aborted = true;
      // Interrupted before the change: it still happens, without the show.
      applyOnce();
      cancelAnimationFrame(frame);
      finish();
    },
  };
  function finish(): void {
    for (const { tile } of ghosts) cellOf(tile).removeAttribute('data-lifted');
    for (const value of carried.splice(0)) hooks.carry(value, -1);
    layer.remove();
    running = null;
  }

  if (tremble) {
    await Promise.all(
      ghosts.map(({ el }, i) =>
        el
          .animate(
            [
              { translate: '0 0', rotate: '0deg', scale: '1', boxShadow: 'none' },
              { translate: '0 -0.2rem', rotate: '-4deg', scale: '1.12', offset: 0.2 },
              { translate: '0 -0.2rem', rotate: '4deg', scale: '1.12', offset: 0.45 },
              { translate: '0 -0.2rem', rotate: '-3deg', scale: '1.12', offset: 0.7 },
              { translate: '0 -0.2rem', rotate: '0deg', scale: '1.12', offset: 0.9 },
              { translate: '0 0', rotate: '0deg', scale: '1' },
            ],
            { duration: TREMBLE_MS, delay: (i % 5) * 12, easing: 'ease-in-out' },
          )
          .finished.catch(() => undefined),
      ),
    );
    if (aborted) return;
  }

  applyOnce();
  const falling = ghosts.filter(({ tile }) => tile.falls);
  for (const { tile } of falling) {
    hooks.carry(tile.value, 1);
    carried.push(tile.value);
  }

  // The right ones settle: the stand-in goes, the cell shows its number again.
  for (const { tile, el } of ghosts.filter(({ tile }) => !tile.falls)) {
    el.remove();
    cellOf(tile).removeAttribute('data-lifted');
  }
  for (const { tile } of falling) cellOf(tile).removeAttribute('data-lifted');
  if (!falling.length) {
    finish();
    return;
  }

  // The fall: real bodies under gravity, bouncing on the bottom of the screen.
  const Matter = await physics;
  if (aborted) return;
  const { Engine, Bodies, Body, Composite } = Matter;
  const engine = Engine.create({ gravity: { x: 0, y: 2 } });
  const width = window.innerWidth;
  const height = window.innerHeight;
  const wall = 200;
  Composite.add(engine.world, [
    Bodies.rectangle(width / 2, height + wall / 2, width * 3, wall, { isStatic: true, friction: 0.6 }),
    Bodies.rectangle(-wall / 2, height / 2, wall, height * 4, { isStatic: true }),
    Bodies.rectangle(width + wall / 2, height / 2, wall, height * 4, { isStatic: true }),
  ]);
  const bodies = falling.map(({ x, y }) => {
    const body = Bodies.rectangle(x, y, size, size, {
      restitution: 0.35,
      friction: 0.4,
      chamfer: { radius: size * 0.12 },
    });
    // A little pop up and to one side, so each one falls its own way.
    Body.setVelocity(body, { x: (Math.random() - 0.5) * 4, y: -3 - Math.random() * 3 });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.2);
    return body;
  });
  Composite.add(engine.world, bodies);

  await new Promise<void>((resolve) => {
    const start = performance.now();
    let last = start;
    const step = (now: number) => {
      if (aborted) return resolve();
      Engine.update(engine, Math.min(1000 / 30, now - last));
      last = now;
      bodies.forEach((body, i) => {
        const { x, y } = falling[i];
        falling[i].el.style.transform = moved(body.position.x - x, body.position.y - y, body.angle);
      });
      const resting = now - start > 600 && bodies.every((body) => body.speed < 0.3);
      if (now - start > FALL_MS || resting) return resolve();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });
  if (aborted) return;

  // Back to their stacks, one after another, and the stacks grow again.
  await Promise.all(
    falling.map(({ tile, el, x, y }, i) => {
      const body = bodies[i];
      const box = hooks.stackBox(tile.value);
      const flight = el.animate(
        [
          { transform: moved(body.position.x - x, body.position.y - y, body.angle), opacity: 1 },
          {
            transform: moved(box.left + box.width / 2 - x, box.top + box.height / 2 - y, 0, box.width / size),
            opacity: 0.6,
          },
        ],
        { duration: RETURN_MS, delay: Math.min(i * 18, 400), easing: 'ease-in', fill: 'forwards' },
      );
      return flight.finished
        .catch(() => undefined)
        .then(() => {
          if (aborted) return;
          el.remove();
          const index = carried.indexOf(tile.value);
          if (index >= 0) carried.splice(index, 1);
          hooks.carry(tile.value, -1);
        });
    }),
  );
  if (!aborted) finish();
}

/**
 * Reduced motion: no tremble and no fall. The tiles that leave fade out
 * where they were, without moving, and are back in their stacks at once.
 */
function fadeAway(area: DataArea, tiles: readonly Tile[]): void {
  if (!tiles.length) return;
  const layer = document.createElement('div');
  layer.className = 'tumble-layer';
  layer.setAttribute('aria-hidden', 'true');
  const size = Math.min(area.cellWidth, area.cellHeight);
  for (const tile of tiles) {
    const el = document.createElement('div');
    el.className = 'tumble-tile';
    el.textContent = String(tile.value);
    el.style.setProperty('--size', `${size}px`);
    el.style.left = `${area.left + (tile.col - 1) * area.cellWidth + (area.cellWidth - size) / 2}px`;
    el.style.top = `${area.top + (tile.row - 1) * area.cellHeight + (area.cellHeight - size) / 2}px`;
    el.style.boxShadow = 'none';
    layer.append(el);
  }
  document.body.append(layer);
  layer
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' })
    .finished.then(() => layer.remove(), () => layer.remove());
}

/** A stand-in moved (dx, dy) from its cell, turned by `angle` and scaled. */
function moved(dx: number, dy: number, angle: number, scale = 1): string {
  return `translate(${dx}px, ${dy}px) rotate(${angle}rad) scale(${scale})`;
}
