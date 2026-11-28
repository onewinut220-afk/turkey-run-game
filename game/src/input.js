// Keyboard and pointer input. Held keys steer (slide, sprint, brake); one-shot presses
// (jump, start/restart, pause, mute) are queued as bit flags and taken once by the loop,
// so a press between two frames is never lost and never counted twice.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE = new Set(['ArrowDown', 'KeyS']);
const SPRINT = new Set(['ArrowRight', 'KeyD']);
const BRAKE = new Set(['ArrowLeft', 'KeyA']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);
const RESTART = new Set(['KeyR']);

export function createInput(target, onJump) {
  let jump = false;
  let slide = false;
  let sprint = false;
  let brake = false;
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (JUMP.has(event.code)) {
      if (!event.repeat) {
        jump = true;
        // Space / Up also confirms on the title and end screens (start / restart).
        actions |= ACTION_CONFIRM;
        if (onJump) onJump();
      }
    } else if (SLIDE.has(event.code)) slide = true;
    else if (SPRINT.has(event.code)) sprint = true;
    else if (BRAKE.has(event.code)) brake = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (JUMP.has(event.code)) jump = false;
    else if (SLIDE.has(event.code)) slide = false;
    else if (SPRINT.has(event.code)) sprint = false;
    else if (BRAKE.has(event.code)) brake = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    jump = false;
    slide = false;
    sprint = false;
    brake = false;
  });
  // Click / tap: jump while playing, confirm on the title and end screens.
  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    jump = true;
    if (onJump) onJump(x, y);
    actions |= ACTION_CONFIRM;
  });

  return {
    /** The held-keys state for this frame; `jump` is consumed by takeInput(). */
    takeInput() {
      const taken = { jump, slide, sprint, brake };
      jump = false;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
