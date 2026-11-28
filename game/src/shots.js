// The screenshot scenes behind ?shot=start|play|chase|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (jump the jumpable hazards in time, slide under the low branches), so the frame is what
// a short game really looks like and the same seed always gives the same frame.
import { STEP, ESCAPE_DISTANCE, TURKEY } from './config.js';
import { EVENT_OVER, KIND_BRANCH, KIND_PUDDLE, OBSTACLE_SIZE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 22;
const CHASE_SECONDS = 16;
const END_LIMIT_SECONDS = 120;
const DUCK_RANGE = 150; // px ahead at which the pilot slides under a branch

/** The next hazard the turkey is about to meet, if any. */
function nextHazard(state) {
  let best = null;
  for (const o of state.obstacles) {
    if (!o.active) continue;
    if (o.x + o.w < state.turkey.x - 30) continue; // fully past the turkey
    const gap = o.x - (state.turkey.x + 26);
    if (best === null || gap < best.gap) best = { kind: o.kind, gap };
  }
  return best;
}

/**
 * The middle of the jump window for a hazard: the turkey must be above the hazard's
 * top from when its front reaches the turkey until its tail has passed. Jumping when
 * the gap equals this point centres the flight on that window; it grows with speed,
 * so the pilot stays on time as the run gets faster.
 */
function jumpPoint(kind, speed) {
  const size = OBSTACLE_SIZE[kind];
  return speed * (TURKEY.jumpVelocity / TURKEY.gravity) - (size.w + 52) / 2;
}

/** Jump hazards in time, slide under branches, otherwise run. */
function autopilot(state) {
  const hazard = nextHazard(state);
  const input = { jump: false, slide: false, sprint: false, brake: false };
  if (!hazard) return input;
  const t = state.turkey;
  if (hazard.kind === KIND_BRANCH) {
    if (hazard.gap < DUCK_RANGE) input.slide = true;
  } else if (hazard.kind !== KIND_PUDDLE) {
    if (t.onGround) {
      if (hazard.gap > 0 && hazard.gap <= jumpPoint(hazard.kind, state.speed)) input.jump = true;
    } else if (t.jumpsLeft > 0 && t.vy > 0 && hazard.gap > 0 && hazard.gap < 80) {
      input.jump = true; // second jump in the air, to clear a hazard the first hop won't
    }
  }
  return input;
}

/** A hurried pilot: reacts late, never uses the second jump, so it takes a hit or two. */
function carelessPilot(state) {
  const hazard = nextHazard(state);
  const input = { jump: false, slide: false, sprint: false, brake: false };
  if (!hazard) return input;
  if (hazard.kind === KIND_BRANCH) {
    if (hazard.gap < 60) input.slide = true;
  } else if (hazard.kind !== KIND_PUDDLE) {
    if (hazard.gap > 0 && hazard.gap < 55 && state.turkey.onGround) input.jump = true;
  }
  return input;
}

function runFor(world, seconds, pilot) {
  const steps = Math.floor(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    if (world.step(STEP, pilot(world.state), false) & EVENT_OVER) return true;
  }
  return false;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the best score.
 * start: the title over the farm at dawn. play: a clean mid-run with hazards and corn on
 * screen. chase: after a stumble or two, the farmer right behind the turkey. end: the
 * turkey reaches the woods — the escaped screen.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'chase' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, { jump: false, slide: false, sprint: false, brake: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, autopilot);
    return { screen: world.state.status === 'running' ? SCREEN_PLAY : SCREEN_OVER, best: world.state.score };
  }
  if (name === 'chase') {
    runFor(world, CHASE_SECONDS, carelessPilot);
    if (world.state.status !== 'running' || world.state.gap > 14 || world.state.lives > 2) {
      // The careless run stayed too clean: stage the chase directly — a real mid-run
      // state (two lives, the farmer 6 m back) and let the good pilot run it on.
      world.reset();
      world.state.distance = 240;
      world.state.score = 240;
      world.state.lives = 2;
      world.state.gap = 6;
      world.state.scrollX = 240 * 32;
      runFor(world, 3, autopilot);
    }
    return { screen: world.state.status === 'running' ? SCREEN_PLAY : SCREEN_OVER, best: world.state.score };
  }
  // end: start near the woods and let the good pilot finish the run.
  world.state.distance = ESCAPE_DISTANCE - 55;
  world.state.score = ESCAPE_DISTANCE - 55;
  world.state.scrollX = (ESCAPE_DISTANCE - 55) * 32;
  world.state.gap = 24;
  const over = runFor(world, END_LIMIT_SECONDS, autopilot);
  void over;
  return { screen: SCREEN_OVER, best: world.state.score };
}
