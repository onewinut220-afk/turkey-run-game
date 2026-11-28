// All sound is synthesized with WebAudio: no audio files, no network request.
// A gobble, a jump chirp, pickup chimes, a thud, and two little tunes for escape / caught.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t0 = c.currentTime + when;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  function noise(dur, vol, when = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t0 = c.currentTime + when;
      const len = Math.floor(c.sampleRate * dur);
      const buffer = c.createBuffer(1, len, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource();
      const gain = c.createGain();
      src.buffer = buffer;
      gain.gain.value = vol;
      src.connect(gain).connect(c.destination);
      src.start(t0);
    } catch {
      // See above.
    }
  }

  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    /** The turkey's own call: a quick gobble-gobble. */
    gobble() {
      tone(520, 0.09, 'square', 0.12, 0, 380);
      tone(520, 0.09, 'square', 0.12, 0.11, 380);
      tone(660, 0.12, 'square', 0.12, 0.22, 440);
      tone(660, 0.12, 'square', 0.1, 0.35, 440);
    },
    jump() { tone(280, 0.16, 'sine', 0.14, 0, 620); },
    pickup(kind) {
      if (kind === 'feather') { tone(880, 0.1, 'sine', 0.14); tone(1174, 0.14, 'sine', 0.14, 0.08); }
      else if (kind === 'pumpkin') { tone(660, 0.1, 'sine', 0.14); tone(880, 0.12, 'sine', 0.14, 0.07); }
      else tone(740, 0.09, 'sine', 0.12);
    },
    hit() { noise(0.18, 0.25); tone(140, 0.22, 'square', 0.16, 0, 70); },
    splash() { noise(0.25, 0.12); },
    escape() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.13));
      tone(1568, 0.4, 'triangle', 0.14, 0.68);
    },
    caught() {
      [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.1, i * 0.22));
    },
  };
}
