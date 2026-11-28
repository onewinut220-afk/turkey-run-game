// Gobble Dash — the run itself: the turkey, the farmer behind it, the farm it flees through.
// The turkey auto-runs to the right; the world scrolls past. Jump the fences, hay bales, ovens
// and ground knives; slide under the low branches; splash through mud and the farmer gains.
// Reach 600 m and the turkey is in the woods — escaped. Three hits, or the farmer closing the
// gap to zero, and it is caught.
import {
  FIELD, PX_PER_M, ESCAPE_DISTANCE, TURKEY_X, TURKEY, LIVES,
  GAP_START, GAP_MAX, GAP_HIT_LOSS, GAP_RECOVER, GAP_FEATHER, GAP_MUD_LOSS,
  SPEED, LEVEL, SPAWN, PICKUP_POINTS, POOL_SIZE,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_BRANCH = 'branch';
export const KIND_PUDDLE = 'puddle';

const JUMP_KINDS = [KIND_FENCE, KIND_HAY, KIND_OVEN, KIND_KNIFE];

/** Width / height of each obstacle kind, in pixels. */
export const OBSTACLE_SIZE = {
  [KIND_FENCE]: { w: 46, h: 64 },
  [KIND_HAY]: { w: 74, h: 56 },
  [KIND_OVEN]: { w: 92, h: 112 },
  [KIND_KNIFE]: { w: 36, h: 72 },
  [KIND_BRANCH]: { w: 48, h: 590 },
  [KIND_PUDDLE]: { w: 130, h: 14 },
};

export function createWorld(random) {
  const state = {
    status: 'running', // 'running' | 'caught' | 'escaped'
    distance: 0,
    score: 0,
    pickupScore: 0,
    lives: LIVES,
    gap: GAP_START,
    level: 1,
    speed: SPEED.start,
    time: 0,
    scrollX: 0,
    spawnTimer: 1.2,
    slowTimer: 0,
    sinceHit: 99,
    flash: 0,
    turkey: {
      x: TURKEY_X,
      feetY: FIELD.groundY,
      vy: 0,
      onGround: true,
      sliding: false,
      slideTimer: 0,
      invulnerable: 0,
      runPhase: 0,
      jumpsLeft: 2,
    },
    obstacles: [],
    pickups: [],
    particles: [],
  };
  for (let i = 0; i < POOL_SIZE; i += 1) {
    state.obstacles.push({ kind: KIND_FENCE, x: 0, y: 0, w: 0, h: 0, active: false, passed: false, seed: 0 });
    state.pickups.push({ kind: 'corn', x: 0, y: 0, active: false, taken: false, bob: 0 });
  }

  function reset() {
    state.status = 'running';
    state.distance = 0;
    state.score = 0;
    state.pickupScore = 0;
    state.lives = LIVES;
    state.gap = GAP_START;
    state.level = 1;
    state.speed = SPEED.start;
    state.time = 0;
    state.scrollX = 0;
    state.spawnTimer = 1.2;
    state.slowTimer = 0;
    state.sinceHit = 99;
    state.flash = 0;
    const t = state.turkey;
    t.feetY = FIELD.groundY;
    t.vy = 0;
    t.onGround = true;
    t.sliding = false;
    t.slideTimer = 0;
    t.invulnerable = 0;
    t.runPhase = 0;
    t.jumpsLeft = 2;
    for (const o of state.obstacles) o.active = false;
    for (const p of state.pickups) p.active = false;
    state.particles.length = 0;
  }

  function spawnObstacle(kind, x) {
    for (const o of state.obstacles) {
      if (o.active) continue;
      const size = OBSTACLE_SIZE[kind];
      o.kind = kind;
      o.w = size.w;
      o.h = size.h;
      o.x = x;
      o.y = kind === KIND_BRANCH ? 0 : FIELD.groundY - size.h;
      o.active = true;
      o.passed = false;
      o.seed = random();
      return o;
    }
    return null;
  }

  function spawnPickup(kind, x, y) {
    for (const p of state.pickups) {
      if (p.active) continue;
      p.kind = kind;
      p.x = x;
      p.y = y;
      p.active = true;
      p.taken = false;
      p.bob = random() * Math.PI * 2;
      return p;
    }
    return null;
  }

  function spawnPattern() {
    const x0 = FIELD.width + 60;
    const roll = random();
    if (roll < 0.42) {
      spawnObstacle(JUMP_KINDS[Math.floor(random() * JUMP_KINDS.length)], x0);
    } else if (roll < 0.58) {
      const kind = JUMP_KINDS[Math.floor(random() * JUMP_KINDS.length)];
      spawnObstacle(kind, x0);
      spawnPickup(random() < 0.12 ? 'feather' : 'corn', x0 + 190, FIELD.groundY - 150);
    } else if (roll < 0.74) {
      spawnObstacle(KIND_BRANCH, x0);
      spawnPickup('corn', x0 + 170, FIELD.groundY - 30);
    } else if (roll < 0.88) {
      spawnObstacle(KIND_PUDDLE, x0);
      spawnPickup('corn', x0 + 40, FIELD.groundY - 150);
      spawnPickup('corn', x0 + 90, FIELD.groundY - 150);
    } else {
      spawnPickup('corn', x0, FIELD.groundY - 150);
      spawnPickup('corn', x0 + 60, FIELD.groundY - 190);
      spawnPickup(random() < 0.25 ? 'pumpkin' : 'corn', x0 + 120, FIELD.groundY - 150);
    }
  }

  function addDust(x, y, n) {
    for (let i = 0; i < n; i += 1) {
      state.particles.push({
        kind: 'dust', x: x + (random() - 0.5) * 20, y,
        vx: -40 - random() * 60, vy: -30 - random() * 50,
        life: 0.4 + random() * 0.3, max: 0.7, size: 3 + random() * 4,
      });
    }
    if (state.particles.length > 120) state.particles.splice(0, state.particles.length - 120);
  }

  function addLeaves(n) {
    for (let i = 0; i < n; i += 1) {
      state.particles.push({
        kind: 'leaf', x: FIELD.width + random() * 200, y: 40 + random() * 300,
        vx: -60 - random() * 80, vy: 20 + random() * 40,
        life: 4 + random() * 3, max: 7, size: 5 + random() * 5, spin: random() * Math.PI * 2,
      });
    }
    if (state.particles.length > 120) state.particles.splice(0, state.particles.length - 120);
  }

  /**
   * Advance the world one fixed step. `input` is { jump, slide, sprint, brake } where jump is
   * true only on the frame it was pressed. `attract` runs the scenery with no hazards (title).
   * Returns a bitmask of EVENT_*.
   */
  function step(dt, input, attract) {
    const t = state.turkey;
    let events = 0;
    state.time += dt;
    if (state.flash > 0) state.flash -= dt;
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (state.slowTimer > 0) state.slowTimer -= dt;
    state.sinceHit += dt;

    // Speed: grows with level — one level per 120 m; sprint/brake/slow shape it.
    const level = Math.min(LEVEL.max, 1 + Math.floor(state.distance / 120));
    state.level = level;
    let speed = Math.min(SPEED.max, SPEED.start + (level - 1) * SPEED.perLevel);
    if (input.sprint) speed *= 1 + SPEED.sprintBonus;
    if (input.brake) speed *= SPEED.brakeFactor;
    if (state.slowTimer > 0) speed *= 0.55;
    state.speed = speed;

    // Turkey vertical motion: a jump from the ground, plus one weaker jump in the air.
    if (input.jump && !attract) {
      if (t.onGround) {
        t.jumpsLeft = 2;
        t.vy = -TURKEY.jumpVelocity;
        t.onGround = false;
        t.jumpsLeft -= 1;
        t.sliding = false;
        addDust(t.x, FIELD.groundY, 4);
      } else if (t.jumpsLeft > 0) {
        t.vy = -TURKEY.doubleJumpVelocity;
        t.jumpsLeft -= 1;
        t.sliding = false;
        addDust(t.x, t.feetY, 3);
      }
    }
    if (!t.onGround) {
      t.vy += TURKEY.gravity * dt;
      t.feetY += t.vy * dt;
      if (t.feetY >= FIELD.groundY) {
        t.feetY = FIELD.groundY;
        t.vy = 0;
        t.onGround = true;
        t.jumpsLeft = 2;
        addDust(t.x, FIELD.groundY, 5);
      }
    }
    t.sliding = Boolean(input.slide && t.onGround);
    if (t.sliding) t.slideTimer += dt;
    else t.slideTimer = 0;
    t.runPhase += dt * (speed / 28);

    // Scroll the world; distance only counts in a real run.
    const dx = speed * dt;
    state.scrollX += dx;
    if (!attract) {
      state.distance += dx / PX_PER_M;
      state.score = Math.floor(state.distance) + state.pickupScore;
      // The farmer gains on a stumble, pulls back when the turkey runs clean.
      const recover = input.brake ? 0.8 : input.sprint ? 0.1 : GAP_RECOVER;
      if (state.sinceHit > 2) state.gap = Math.min(GAP_MAX, state.gap + recover * dt);
    }

    // Spawn. Patterns stay at least one full jump apart (plus a margin), so the
    // turkey always lands before the next hazard arrives — the run stays fair
    // even as the speed grows and each jump carries further.
    if (!attract) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnPattern();
        const airTime = (2 * TURKEY.jumpVelocity) / TURKEY.gravity;
        const minInterval = Math.max(SPAWN.intervalMin, airTime + 100 / speed);
        const interval = Math.max(minInterval, SPAWN.intervalStart * Math.pow(SPAWN.intervalScale, level - 1));
        state.spawnTimer = interval * (0.85 + random() * 0.3);
      }
    }
    if (random() < dt * 0.5) addLeaves(1);

    // Move obstacles and pickups; cull what scrolled off.
    const boxH = t.sliding ? TURKEY.slideHeight : TURKEY.height;
    const box = { x: t.x - 26, y: t.feetY - boxH, w: 52, h: boxH };
    for (const o of state.obstacles) {
      if (!o.active) continue;
      o.x -= dx;
      if (o.x + o.w < -80) { o.active = false; continue; }
      if (attract || state.status !== 'running') continue;
      // Passed cleanly: a small reward for clearing a hazard.
      if (!o.passed && o.x + o.w < box.x) {
        o.passed = true;
        if (o.kind !== KIND_PUDDLE) state.pickupScore += 2;
      }
      if (t.invulnerable > 0 || o.kind === KIND_PUDDLE) {
        if (o.kind === KIND_PUDDLE && box.x < o.x + o.w && box.x + box.w > o.x && t.onGround) {
          if (state.slowTimer <= 0) {
            state.slowTimer = 0.8;
            state.gap = Math.max(0, state.gap - GAP_MUD_LOSS);
            addDust(t.x, FIELD.groundY, 8);
          }
        }
        continue;
      }
      const overlap = box.x < o.x + o.w - 6 && box.x + box.w > o.x + 6 && box.y < o.y + o.h && box.y + box.h > o.y;
      if (overlap) {
        o.active = false;
        state.lives -= 1;
        state.gap = Math.max(0, state.gap - GAP_HIT_LOSS);
        state.slowTimer = 0.7;
        state.sinceHit = 0;
        t.invulnerable = TURKEY.invulnerable;
        state.flash = 0.35;
        events |= EVENT_HIT;
        addDust(t.x, t.feetY - 30, 10);
        if (state.lives <= 0 || state.gap <= 0) {
          state.status = 'caught';
          events |= EVENT_OVER;
        }
      }
    }
    for (const p of state.pickups) {
      if (!p.active) continue;
      p.x -= dx;
      p.bob += dt * 4;
      if (p.x < -40) { p.active = false; continue; }
      if (attract || state.status !== 'running') continue;
      const px = p.x - 16;
      const py = p.y - 16 + Math.sin(p.bob) * 4;
      if (box.x < px + 32 && box.x + box.w > px && box.y < py + 32 && box.y + box.h > py) {
        p.active = false;
        p.taken = true;
        state.pickupScore += PICKUP_POINTS[p.kind];
        if (p.kind === 'feather') state.gap = Math.min(GAP_MAX, state.gap + GAP_FEATHER);
        events |= EVENT_PICKUP;
      }
    }

    // Particles.
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.x += (p.vx - (p.kind === 'leaf' ? speed * 0.25 : 0)) * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < -30) state.particles.splice(i, 1);
    }

    // Escape: the woods at 600 m.
    if (!attract && state.status === 'running' && state.distance >= ESCAPE_DISTANCE) {
      state.status = 'escaped';
      state.distance = ESCAPE_DISTANCE;
      events |= EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
