'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'js', 'world.js'), 'utf8');

// The canvas double checks finite drawing coordinates and lifecycle behaviour.
// It deliberately does not claim to test visual quality or screen-reader access.
function eventTarget() {
  const listeners = new Map();
  return {
    listeners,
    addEventListener(type, callback) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(callback);
    },
    removeEventListener(type, callback) {
      listeners.get(type)?.delete(callback);
      if (listeners.get(type)?.size === 0) listeners.delete(type);
    },
    dispatch(type, event = {}) {
      for (const callback of listeners.get(type) || []) callback(event);
    }
  };
}

function drawingContext() {
  const context = { renders: 0, operations: 0, paintCounts: new Map() };
  const methods = ['beginPath', 'closePath', 'fill', 'stroke', 'save', 'restore',
    'clip', 'rect', 'clearRect', 'fillRect', 'roundRect', 'moveTo', 'lineTo', 'ellipse',
    'translate', 'rotate', 'scale', 'setTransform', 'fillText'];
  for (const method of methods) {
    context[method] = (...args) => {
      context.operations++;
      if (method === 'fill' || method === 'fillRect') {
        context.paintCounts.set(context.fillStyle, (context.paintCounts.get(context.fillStyle) || 0) + 1);
      }
      for (const value of args.flat()) {
        if (typeof value === 'number') assert.ok(Number.isFinite(value), `${method} received ${value}`);
      }
    };
  }
  context.drawImage = () => { context.renders++; };
  context.measureText = value => ({ width: String(value).length * 7 });
  return context;
}

function fixture({ resizeObserver = true, pixelRatio = 1 } = {}) {
  const frames = new Map();
  const contexts = [];
  const observers = [];
  const interactions = [];
  const targets = [];
  let nextFrame = 0;
  let dimensions = { width: 960, height: 640, left: 0, top: 0 };

  function makeCanvas() {
    const context = drawingContext();
    contexts.push(context);
    return {
      ...eventTarget(),
      width: 960, height: 640, focused: false,
      getContext: kind => kind === '2d' ? context : null,
      getBoundingClientRect: () => dimensions,
      focus() { this.focused = true; }
    };
  }
  const canvas = makeCanvas();
  const document = { ...eventTarget(), hidden: false, createElement: makeCanvas };
  const window = { ...eventTarget(), devicePixelRatio: pixelRatio };
  const sandbox = {
    window, document,
    requestAnimationFrame(callback) { const id = ++nextFrame; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); }
  };
  if (resizeObserver) {
    sandbox.ResizeObserver = class {
      constructor(callback) { this.callback = callback; this.disconnected = false; observers.push(this); }
      observe(target) { this.target = target; }
      disconnect() { this.disconnected = true; }
    };
  }
  vm.runInNewContext(script, sandbox, { filename: 'world.js' });
  const world = window.SHWorld.create(canvas, {
    onInteract: id => interactions.push(id),
    onTarget: value => targets.push(value ? { ...value } : null)
  });
  return {
    world, canvas, document, window, frames, contexts, observers, interactions, targets,
    rooms: window.SHWorld.rooms,
    tick(time) {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach(callback => callback(time));
    },
    setHidden(value) { document.hidden = value; document.dispatch('visibilitychange'); },
    resize(width, height, left = 0, top = 0) {
      dimensions = { width, height, left, top };
      if (observers.length) observers.forEach(observer => observer.callback());
      else window.dispatch('resize');
    }
  };
}

function position(f) {
  const p = f.world.getPlayer();
  return { x: p.x, y: p.y };
}

function distance(point, object) {
  const x = Math.max(object.x, Math.min(point.x, object.x + object.w));
  const y = Math.max(object.y, Math.min(point.y, object.y + object.h));
  return Math.hypot(point.x - x, point.y - y);
}

// A map-design check: navigate the discrete control grid, then replay the found
// routes through the public world API. Reachability means a target is actually
// the nearest interaction, not merely somewhere inside another target's radius.
function routesToTargets(room) {
  const radius = 13;
  const bounds = room.bounds;
  const solids = [...room.obstacles, ...room.objects.filter(object => object.solid)];
  const targets = [...room.objects, ...room.exits.map(exit => ({ ...exit, id: 'exit:' + exit.to }))];
  const valid = p => p.x - radius >= bounds.x && p.x + radius <= bounds.x + bounds.w &&
    p.y - radius >= bounds.y && p.y + radius <= bounds.y + bounds.h &&
    !solids.some(o => p.x + radius > o.x && p.x - radius < o.x + o.w && p.y + radius > o.y && p.y - radius < o.y + o.h);
  assert.ok(valid(room.spawn), `${room.name} needs a clear spawn`);
  const queue = [{ ...room.spawn, route: [] }];
  const visited = new Set();
  const routes = new Map();
  const directions = { up: [0, -24], down: [0, 24], left: [-24, 0], right: [24, 0] };
  for (let index = 0; index < queue.length; index++) {
    const p = queue[index];
    const key = `${p.x},${p.y}`;
    if (visited.has(key)) continue;
    visited.add(key);
    const nearest = targets.map(object => ({ object, distance: distance(p, object) }))
      .filter(candidate => candidate.distance <= 87).sort((a, b) => a.distance - b.distance)[0];
    if (nearest && !routes.has(nearest.object.id)) routes.set(nearest.object.id, p.route);
    for (const [direction, [dx, dy]] of Object.entries(directions)) {
      // Sample the intervening space too: never allow a route to hop furniture.
      if ([.25, .5, .75, 1].every(fraction => valid({ x: p.x + dx * fraction, y: p.y + dy * fraction }))) {
        queue.push({ x: p.x + dx, y: p.y + dy, route: [...p.route, direction] });
      }
    }
  }
  return { routes, targets };
}

test('every room object and exit is reachable and interactable using tap-to-step', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  let targetCount = 0;
  for (const [roomId, room] of Object.entries(f.rooms)) {
    assert.ok(room.name && room.description, 'Every room has a semantic name and description');
    for (const exit of room.exits) {
      assert.ok(f.rooms[exit.to], `${roomId} links to a real room`);
      assert.ok(f.rooms[exit.to].exits.some(back => back.to === roomId), `${roomId}/${exit.to} is connected in both directions`);
    }
    const { routes, targets } = routesToTargets(room);
    for (const target of targets) {
      assert.ok(routes.has(target.id), `${roomId}: ${target.id} must be reachable without teleporting`);
      f.world.setRoom(roomId);
      for (const direction of routes.get(target.id)) f.world.step(direction);
      assert.equal(f.targets.at(-1)?.id, target.id, `${roomId}: the reachable target is announced`);
      assert.equal(f.targets.at(-1)?.label, target.label);
      f.world.interact();
      assert.equal(f.interactions.at(-1), target.id, `${roomId}: interact reaches the same target`);
      targetCount++;
    }
  }
  assert.equal(targetCount, 17, 'The three-room milestone exposes eleven objects and six exits');
});

test('movement stops at furniture and room boundaries, including after a delayed frame', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  f.world.setRoom('kitchen');
  for (let i = 0; i < 25; i++) f.world.step('up');
  const cake = f.rooms.kitchen.objects.find(object => object.id === 'cake');
  assert.ok(position(f).y >= cake.y + cake.h + 13, 'The kitchen island blocks upward movement');
  assert.equal(position(f).x, f.rooms.kitchen.spawn.x);
  const stopped = position(f);
  f.world.setInput('up', true);
  f.tick(100);
  f.tick(10000);
  assert.ok(position(f).y >= cake.y + cake.h + 13, 'A delayed frame cannot tunnel through the island');
  assert.ok(stopped.y - position(f).y <= 8, 'Elapsed time is capped after a delay');
  f.world.setInput('up', false);
  f.world.setRoom('kitchen', { x: 480, y: 580 });
  for (let i = 0; i < 40; i++) f.world.step('left');
  assert.ok(position(f).x >= f.rooms.kitchen.bounds.x + 13);
  const wall = position(f);
  f.world.step('left');
  assert.deepEqual(position(f), wall, 'Repeated input remains stopped at the wall');
});

test('pause, backgrounding and window blur stop held input without a catch-up jump', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  f.world.setRoom('kitchen', { x: 617, y: 365 });
  assert.equal(f.targets.at(-1).id, 'nell');
  f.world.setInput('down', true);
  f.world.setPaused(true);
  const paused = position(f);
  f.world.step('down');
  f.world.interact();
  f.tick(100);
  f.tick(5000);
  assert.deepEqual(position(f), paused);
  assert.equal(f.interactions.length, 0, 'A dialogue pause also blocks canvas interaction');
  f.world.setPaused(false);
  f.tick(6000);
  f.tick(6016);
  assert.deepEqual(position(f), paused, 'Unpausing does not resume a stale held key');

  f.world.setInput('down', true);
  f.setHidden(true);
  f.world.step('down');
  f.world.interact();
  f.tick(8000);
  assert.deepEqual(position(f), paused);
  f.setHidden(false);
  f.tick(9000);
  f.tick(9016);
  assert.deepEqual(position(f), paused, 'Returning to the tab requires fresh movement input');

  f.world.setInput('down', true);
  f.window.dispatch('blur');
  f.tick(10000);
  assert.deepEqual(position(f), paused);
});

test('saved positions are restored safely and room changes clear movement', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  for (const [roomId, room] of Object.entries(f.rooms)) {
    const expected = { x: room.spawn.x, y: room.spawn.y };
    f.world.setRoom(roomId, { x: -200, y: 900 });
    assert.deepEqual(position(f), expected);
    const object = room.objects[0];
    f.world.setRoom(roomId, { x: object.x + object.w / 2, y: object.y + object.h / 2 });
    assert.deepEqual(position(f), expected, 'A save inside solid furniture falls back to a clear spawn');
    f.world.setRoom(roomId, { x: NaN, y: Infinity });
    assert.deepEqual(position(f), expected);
    f.world.step('down');
    const saved = position(f);
    f.world.setInput('right', true);
    f.world.setRoom(roomId, saved);
    f.tick(100); f.tick(200);
    assert.deepEqual(position(f), saved, 'A valid saved position is retained and old input is cleared');
  }
  const before = position(f);
  f.world.setRoom('missing-room');
  assert.deepEqual(position(f), before);
});

test('grief removes Nell from drawing targets while the other scenes and flags remain usable', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  f.world.setRoom('kitchen', { x: 617, y: 365 });
  assert.equal(f.targets.at(-1).id, 'nell');
  f.world.setFlags({ grief: true, teaReady: true, flowers: true, mugs: true, cake: true, quiet: true });
  assert.notEqual(f.targets.at(-1)?.id, 'nell');
  f.world.interact();
  assert.ok(!f.interactions.includes('nell'));
  for (const roomId of ['garden', 'sitting', 'kitchen']) {
    f.world.setRoom(roomId);
    f.world.setReducedMotion(true);
    f.world.step('down');
    f.tick(100);
  }
  f.world.setFlags({});
  f.world.setRoom('kitchen', { x: 617, y: 365 });
  assert.equal(f.targets.at(-1).id, 'nell', 'Returning to the first Sunday restores its character');
});

test('the later Sunday respects the mug choice and clears old tea preparations', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  const paints = f.contexts[0].paintCounts;
  let time = 100;
  const draw = flags => {
    paints.clear();
    f.world.setFlags(flags);
    f.tick(time += 100);
  };
  const BLUE_MUG = '#6e93a6';
  const OTHER_MUGS = ['#9dafa1', '#c28670'];
  const TABLE_CAKE = '#e6cc8b';
  const FLOWER_VASE = '#9aad95';
  const firstSunday = { teaReady: true, mugs: true, cake: true, flowers: true };
  f.world.setRoom('sitting');
  draw(firstSunday);
  assert.ok(paints.get(BLUE_MUG), 'Nell has the blue mug described by the story');
  assert.ok(paints.get(TABLE_CAKE), 'The first Sunday still has cake for tea');

  for (const choice of [{}, { griefMugAway: true }, { griefMugOut: true, griefMugAway: true }]) {
    draw({ ...firstSunday, grief: true, ...choice });
    assert.equal(paints.get(BLUE_MUG) || 0, 0, 'Default or cupboard choices leave the table without Nell’s mug');
    assert.ok(OTHER_MUGS.every(colour => !paints.get(colour)), 'Earlier tea mugs do not leak into the later Sunday');
    assert.equal(paints.get(TABLE_CAKE) || 0, 0, 'Old cake does not remain on the table');
    assert.ok(paints.get(FLOWER_VASE), 'The fresh stems in the later story are visible');
  }
  draw({ grief: true, griefMugOut: true });
  assert.ok(paints.get(BLUE_MUG), 'Choosing the mug puts it on the table, even without earlier preparation flags');
  assert.ok(OTHER_MUGS.every(colour => !paints.get(colour)));
  assert.ok(paints.get(FLOWER_VASE));
  assert.equal(paints.get(TABLE_CAKE) || 0, 0);

  f.world.setRoom('kitchen');
  draw({ grief: true, ...firstSunday });
  assert.equal(paints.get('#e3c57d') || 0, 0, 'The old cake is also cleared from the kitchen island');
  assert.equal(paints.get(BLUE_MUG) || 0, 0, 'The cupboard choice leaves the mug behind the closed cupboard door');
  assert.equal(f.rooms.kitchen.objects.find(object => object.id === 'cake').label, 'The orange cake');
  assert.match(f.rooms.kitchen.description, /orange cake/);
});

test('reduced motion keeps navigation and meaningful state changes working', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  f.world.setReducedMotion(true);
  const start = position(f);
  f.world.setInput('right', true);
  f.tick(100);
  f.tick(145);
  assert.ok(position(f).x > start.x);
  assert.equal(position(f).y, start.y);
  f.world.setInput('right', false);
  f.tick(160);
  const stopped = position(f);
  const renders = f.contexts[0].renders;
  f.tick(176);
  assert.deepEqual(position(f), stopped);
  assert.equal(f.contexts[0].renders, renders, 'A still room does not repeatedly repaint');
  f.world.setFlags({ teaReady: true });
  f.tick(192);
  assert.ok(f.contexts[0].renders > renders, 'Story changes still repaint in reduced motion');
});

test('pointer clicks use responsive coordinates, focus the world, and never teleport', t => {
  const f = fixture();
  t.after(() => f.world.destroy());
  f.resize(375, 250, 20, 40);
  const start = position(f);
  const clickAt = (x, y) => f.canvas.dispatch('click', { clientX: 20 + x / 960 * 375, clientY: 40 + y / 640 * 250 });
  clickAt(617, 315);
  assert.equal(f.canvas.focused, true);
  assert.equal(f.interactions.length, 0, 'A distant person cannot be activated by clicking');
  assert.deepEqual(position(f), start);
  clickAt(480, 550);
  assert.deepEqual(position(f), start, 'Clicking blank floor never starts hidden movement');
  f.world.setRoom('kitchen', { x: 617, y: 365 });
  clickAt(617, 315);
  assert.equal(f.interactions.at(-1), 'nell');
  f.world.setPaused(true);
  const count = f.interactions.length;
  clickAt(617, 315);
  assert.equal(f.interactions.length, count);
});

test('resize caps pixel density and destroy disconnects observers, events and animation', () => {
  const f = fixture({ pixelRatio: 3 });
  assert.equal(f.canvas.width, 1920);
  assert.equal(f.canvas.height, 1280);
  f.resize(375, 250);
  assert.equal(f.canvas.width, 750);
  assert.equal(f.canvas.height, 500);
  f.tick(100);
  assert.equal(f.frames.size, 1, 'There is exactly one animation scheduler');
  f.world.destroy();
  f.world.destroy();
  assert.equal(f.frames.size, 0);
  assert.equal(f.document.listeners.size, 0);
  assert.equal(f.window.listeners.size, 0);
  assert.equal(f.canvas.listeners.size, 0);
  assert.ok(f.observers.every(observer => observer.disconnected));
  const renders = f.contexts[0].renders;
  f.tick(1000);
  f.resize(600, 400);
  assert.equal(f.contexts[0].renders, renders);
});

test('the window resize fallback also cleans up when ResizeObserver is unavailable', () => {
  const f = fixture({ resizeObserver: false });
  assert.ok(f.window.listeners.has('resize'));
  f.resize(600, 400);
  assert.equal(f.canvas.width, 600);
  assert.equal(f.canvas.height, 400);
  f.world.destroy();
  assert.equal(f.window.listeners.size, 0);
  assert.equal(f.frames.size, 0);
});
