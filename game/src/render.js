// All art is drawn in code on one canvas: the autumn farm, the turkey, the farmer on its
// heels, the oven and the carving knife, and the HUD and screens. No image files.
import { FIELD, ESCAPE_DISTANCE, TURKEY_X, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function lerp(a, b, t) { return a + (b - a) * t; }
function lerpColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1); const b = p(c2);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function sky(progress) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    for (let i = 0; i < 3; i += 1) {
      g.addColorStop(i / 2, lerpColor(PALETTE.skyMorning[i], PALETTE.skyDusk[i], progress));
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // The sun sinks as the run goes on; a moon rises late.
    const sunX = 1050 - progress * 500;
    const sunY = 120 + progress * 260;
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 207, 77, 0.25)';
    ctx.beginPath(); ctx.arc(sunX, sunY, 62, 0, Math.PI * 2); ctx.fill();
    if (progress > 0.65) {
      ctx.fillStyle = PALETTE.moon;
      ctx.beginPath(); ctx.arc(180, 110, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lerpColor(PALETTE.skyMorning[0], PALETTE.skyDusk[0], progress);
      ctx.beginPath(); ctx.arc(192, 102, 26, 0, Math.PI * 2); ctx.fill();
    }
  }

  function clouds(scrollX) {
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 6; i += 1) {
      const baseX = i * 260 + 80;
      const x = ((baseX - scrollX * 0.08) % 1500 + 1500) % 1500 - 110;
      const y = 60 + (i % 3) * 55;
      ctx.beginPath();
      ctx.ellipse(x, y, 52, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 34, y + 6, 36, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 36, y + 8, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hills(scrollX, progress) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      const wx = x + scrollX * 0.15;
      ctx.lineTo(x, FIELD.groundY - 90 - Math.sin(wx * 0.004) * 45 - Math.sin(wx * 0.0013) * 30);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath(); ctx.fill();
    // The woods thicken as the turkey nears freedom.
    const trees = 6 + Math.floor(progress * 14);
    for (let i = 0; i < trees; i += 1) {
      const wx = i * 173 + 60;
      const x = ((wx - scrollX * 0.3) % 1500 + 1500) % 1500 - 110;
      drawTree(x, FIELD.groundY - 70 - (i % 3) * 8, 0.8 + (i % 3) * 0.18, true);
    }
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      const wx = x + scrollX * 0.3;
      ctx.lineTo(x, FIELD.groundY - 34 - Math.sin(wx * 0.006 + 2) * 18);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath(); ctx.fill();
  }

  function drawTree(x, baseY, s, far) {
    ctx.fillStyle = PALETTE.treeTrunk;
    ctx.fillRect(x - 5 * s, baseY - 34 * s, 10 * s, 34 * s);
    ctx.fillStyle = far ? PALETTE.hillFar : PALETTE.tree;
    ctx.beginPath(); ctx.arc(x, baseY - 52 * s, 30 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 20 * s, baseY - 36 * s, 20 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 20 * s, baseY - 36 * s, 20 * s, 0, Math.PI * 2); ctx.fill();
    if (!far) {
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath(); ctx.arc(x + 12 * s, baseY - 46 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 14 * s, baseY - 58 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    }
  }

  function barn(scrollX) {
    // The farmhouse the turkey fled: it scrolls away behind the start and is gone by 60 m.
    const x = 180 - scrollX * 0.9;
    if (x < -260 || x > FIELD.width + 60) return;
    const y = FIELD.groundY;
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(x, y - 150, 190, 150);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 150); ctx.lineTo(x + 95, y - 210); ctx.lineTo(x + 202, y - 150);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.fillRect(x + 70, y - 90, 50, 90);
    ctx.strokeStyle = '#7e2c22'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 70, y - 90); ctx.lineTo(x + 120, y); ctx.moveTo(x + 120, y - 90); ctx.lineTo(x + 70, y);
    ctx.stroke();
    ctx.fillStyle = '#2b2a33';
    ctx.fillRect(x + 20, y - 120, 34, 34);
    ctx.fillRect(x + 136, y - 120, 34, 34);
  }

  function ground(scrollX, progress) {
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 14);
    ctx.fillStyle = PALETTE.dirt;
    ctx.fillRect(0, FIELD.groundY + 14, FIELD.width, FIELD.height - FIELD.groundY - 14);
    ctx.fillStyle = PALETTE.dirtDark;
    for (let i = 0; i < 26; i += 1) {
      const wx = i * 97 + 30;
      const x = ((wx - scrollX) % 1400 + 1400) % 1400 - 60;
      ctx.fillRect(x, FIELD.groundY + 26 + (i % 3) * 16, 26, 5);
    }
    // Fence posts march past; pumpkins dot the field.
    ctx.fillStyle = PALETTE.fence;
    for (let i = 0; i < 14; i += 1) {
      const wx = i * 130;
      const x = ((wx - scrollX) % 1560 + 1560) % 1560 - 140;
      ctx.fillRect(x, FIELD.groundY - 52, 8, 52);
      ctx.fillRect(x, FIELD.groundY - 40, 130, 5);
      ctx.fillRect(x, FIELD.groundY - 24, 130, 5);
    }
    for (let i = 0; i < 8; i += 1) {
      const wx = i * 211 + 90;
      const x = ((wx - scrollX * 0.85) % 1500 + 1500) % 1500 - 110;
      drawPumpkin(x, FIELD.groundY - 4, 0.55 + (i % 3) * 0.12);
    }
    void progress;
  }

  function drawPumpkin(x, y, s) {
    ctx.fillStyle = PALETTE.pumpkin;
    ctx.beginPath(); ctx.ellipse(x, y - 12 * s, 18 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b95c14'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(x - 8 * s, y - 24 * s); ctx.quadraticCurveTo(x - 10 * s, y - 10 * s, x - 8 * s, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8 * s, y - 24 * s); ctx.quadraticCurveTo(x + 10 * s, y - 10 * s, x + 8 * s, y); ctx.stroke();
    ctx.fillStyle = '#3e6b34';
    ctx.fillRect(x - 2 * s, y - 28 * s, 4 * s, 8 * s);
  }

  function drawTurkey(t, blink) {
    if (blink) return;
    const x = t.x;
    const feet = t.feetY;
    const sliding = t.sliding;
    const phase = t.runPhase;
    const legSwing = t.onGround && !sliding ? Math.sin(phase) * 12 : 0;
    const airTilt = t.onGround ? 0 : -0.18;
    ctx.save();
    ctx.translate(x, feet);
    ctx.rotate(airTilt);
    if (sliding) ctx.scale(1.25, 0.62);
    // Tail fan.
    for (let i = 0; i < 5; i += 1) {
      const a = -0.5 - i * 0.35;
      ctx.strokeStyle = PALETTE.turkeyTail[i % PALETTE.turkeyTail.length];
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(-18, -34);
      ctx.lineTo(-18 + Math.cos(a + Math.PI) * 42, -34 + Math.sin(a + Math.PI) * 42);
      ctx.stroke();
    }
    // Legs.
    ctx.strokeStyle = PALETTE.turkeyLeg;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-6, -16); ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -16); ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath(); ctx.ellipse(0, -34, 34, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath(); ctx.ellipse(-6, -28, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath(); ctx.ellipse(-4, -32, 18, 11, -0.3 + (t.onGround ? Math.sin(phase * 2) * 0.08 : -0.5), 0, Math.PI * 2); ctx.fill();
    // Neck + head.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.fillRect(20, -62, 10, 26);
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath(); ctx.arc(26, -66, 13, 0, Math.PI * 2); ctx.fill();
    // Beak, wattle, eye.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath(); ctx.moveTo(36, -68); ctx.lineTo(50, -64); ctx.lineTo(36, -60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath(); ctx.ellipse(33, -56, 4, 8, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d1a16';
    ctx.beginPath(); ctx.arc(29, -69, 2.5, 0, Math.PI * 2); ctx.fill();
    // A red headband: this turkey is running for its life in style.
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(26, -66, 13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.restore();
  }

  function drawFarmer(gap, runPhase, time) {
    const x = TURKEY_X - 60 - gap * 6;
    if (x < -90) return;
    const feet = FIELD.groundY;
    const swing = Math.sin(runPhase * 1.15) * 13;
    const close = gap < 8;
    ctx.save();
    ctx.translate(x, feet);
    // Legs (overalls) + boots.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-4, -34); ctx.lineTo(-4 + swing, 0);
    ctx.moveTo(6, -34); ctx.lineTo(6 - swing, 0);
    ctx.stroke();
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(-10 + swing, -6, 14, 6);
    ctx.fillRect(0 - swing, -6, 14, 6);
    // Body: red shirt, blue overalls.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-14, -66, 30, 36);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-12, -52, 26, 22);
    // Arm + pitchfork.
    ctx.strokeStyle = PALETTE.farmerSkin;
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(12, -58); ctx.lineTo(30, -44); ctx.stroke();
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(28, -90); ctx.lineTo(40, -20); ctx.stroke();
    ctx.strokeStyle = '#c9ced6';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(28 + i * 5, -90); ctx.lineTo(32 + i * 5, -106); ctx.stroke();
    }
    // Head + straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath(); ctx.arc(2, -78, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath(); ctx.ellipse(2, -86, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-8, -102, 20, 16);
    // Angry brows + moustache.
    ctx.strokeStyle = '#1d1a16'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-4, -82); ctx.lineTo(3, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -80); ctx.lineTo(14, -82); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -72); ctx.lineTo(10, -72); ctx.stroke();
    ctx.fillStyle = '#1d1a16';
    ctx.beginPath(); ctx.arc(0, -79, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -79, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (close) {
      const bob = Math.sin(time * 6) * 4;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x + 10, feet - 150 + bob, 74, 24, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c0392b';
      ctx.font = `bold 17px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('Come back here!', x + 10, feet - 144 + bob);
      ctx.fillStyle = PALETTE.danger;
      ctx.font = `bold 30px ${FONT}`;
      ctx.fillText('!', x + 34, feet - 118);
    }
  }

  function drawObstacle(o) {
    const x = o.x; const y = o.y; const w = o.w; const h = o.h;
    if (o.kind === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(x, y, 8, h);
      ctx.fillRect(x + w - 8, y, 8, h);
      ctx.fillRect(x, y + 10, w, 7);
      ctx.fillRect(x, y + 30, w, 7);
      ctx.fillStyle = '#7d5530';
      ctx.fillRect(x, y + 10, w, 2);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 6, w / 2, h - 6, 0, Math.PI, 0); ctx.fill();
      ctx.fillRect(x, y + h - 12, w, 12);
      ctx.strokeStyle = '#b98f2e'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath(); ctx.moveTo(x + 8 + i * 18, y + 8); ctx.lineTo(x + 4 + i * 18, y + h - 14); ctx.stroke();
      }
    } else if (o.kind === 'oven') {
      ctx.fillStyle = PALETTE.oven;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = PALETTE.ovenDark;
      ctx.fillRect(x, y, w, 10);
      ctx.fillRect(x + w - 26, y - 34, 22, 34);
      // Fire glow in the door window.
      const flicker = 0.7 + Math.sin(o.seed * 20 + performance.now() / 130) * 0.3;
      ctx.fillStyle = `rgba(255, 123, 47, ${flicker})`;
      ctx.fillRect(x + 18, y + 26, w - 36, 40);
      ctx.fillStyle = '#2b2a33';
      ctx.fillRect(x + 18, y + 26, w - 36, 6);
      ctx.fillRect(x + 18, y + 60, w - 36, 6);
      ctx.fillStyle = '#c9ced6';
      ctx.fillRect(x + w / 2 - 16, y + 78, 32, 6);
      ctx.fillStyle = '#fff';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', x + w / 2, y + 16 + 12);
      // Smoke.
      ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
      ctx.beginPath(); ctx.arc(x + w - 15, y - 44, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w - 8, y - 56, 9, 0, Math.PI * 2); ctx.fill();
    } else if (o.kind === 'knife') {
      ctx.save();
      ctx.translate(x + w / 2, y + h);
      ctx.rotate(-0.5);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-9, 0); ctx.lineTo(-13, -58); ctx.lineTo(4, -72); ctx.lineTo(11, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-8, -56, 4, 48);
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-14, -6, 26, 12);
      ctx.restore();
      ctx.fillStyle = PALETTE.dirtDark;
      ctx.beginPath(); ctx.ellipse(x + w / 2, FIELD.groundY + 2, w, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (o.kind === 'branch') {
      // A low limb hanging down from a tree above the path, with a carving knife
      // tied to it: the turkey must slide under it, not jump into it.
      ctx.strokeStyle = '#5a3a22';
      ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(x + 46, -10); ctx.lineTo(x + 16, 540); ctx.stroke();
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(x + 30, 260); ctx.lineTo(x + 44, 330); ctx.stroke();
      ctx.fillStyle = PALETTE.tree;
      const leaves = [[14, 420, 30], [38, 470, 26], [8, 520, 28], [34, 550, 24], [20, 380, 22], [44, 420, 20]];
      for (const [lx, ly, r] of leaves) {
        ctx.beginPath(); ctx.arc(x + lx, ly, r, 0, Math.PI * 2); ctx.fill();
      }
      // A carving knife dangles from the limb on a string.
      ctx.strokeStyle = '#d8cdb4'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 24, 470); ctx.lineTo(x + 24, 520); ctx.stroke();
      ctx.save();
      ctx.translate(x + 24, 520);
      ctx.rotate(0.12);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-9, 52); ctx.lineTo(3, 66); ctx.lineTo(9, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-11, -8, 20, 10);
      ctx.restore();
      ctx.fillStyle = 'rgba(20, 24, 18, 0.72)';
      ctx.beginPath(); ctx.roundRect(x - 6, 592, 60, 26, 8); ctx.fill();
      ctx.fillStyle = PALETTE.danger;
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('DUCK!', x + w / 2, 611);
    } else if (o.kind === 'puddle') {
      ctx.fillStyle = '#6b8cae';
      ctx.beginPath(); ctx.ellipse(x + w / 2, FIELD.groundY - 2, w / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(x + w / 2 - 18, FIELD.groundY - 4, 22, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a6a8a';
      ctx.font = `bold 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('MUD', x + w / 2, FIELD.groundY - 12);
    }
  }

  function drawPickup(p) {
    const bob = Math.sin(p.bob) * 4;
    const x = p.x; const y = p.y + bob;
    if (p.kind === 'corn') {
      ctx.fillStyle = '#3e6b34';
      ctx.beginPath(); ctx.ellipse(x, y + 8, 12, 8, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath(); ctx.ellipse(x, y, 9, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d9a92c'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 5, y - 10); ctx.lineTo(x - 5, y + 10); ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 12); ctx.moveTo(x + 5, y - 10); ctx.lineTo(x + 5, y + 10); ctx.stroke();
    } else if (p.kind === 'pumpkin') {
      drawPumpkin(x, y + 10, 0.8);
    } else if (p.kind === 'feather') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.5);
      ctx.fillStyle = PALETTE.feather;
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 20); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#fff';
      ctx.font = `bold 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('+50', x, y - 26);
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      if (p.kind === 'dust') {
        ctx.fillStyle = `rgba(190, 160, 120, ${Math.max(0, p.life / p.max) * 0.6})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin + p.life);
        ctx.fillStyle = `rgba(214, 120, 40, ${Math.max(0, p.life / p.max) * 0.9})`;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
    }
  }

  function hearts(x, y, lives) {
    for (let i = 0; i < 3; i += 1) {
      const hx = x + i * 30;
      ctx.fillStyle = i < lives ? '#ff5a4d' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(hx, y, 8, 0, Math.PI * 2);
      ctx.arc(hx + 11, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 7, y + 2); ctx.lineTo(hx + 5.5, y + 16); ctx.lineTo(hx + 18, y + 2);
      ctx.closePath(); ctx.fill();
    }
  }

  function hud(state, best, muted) {
    const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 24px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, 20, 41);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`BEST ${best}`, 20, 58);
    // Distance bar.
    const bx = 430; const bw = 420;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(bx, 22, bw, 14);
    ctx.fillStyle = PALETTE.good;
    ctx.fillRect(bx, 22, bw * progress, 14);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(state.distance)}m / ${ESCAPE_DISTANCE}m — THE WOODS`, bx + bw / 2, 52);
    ctx.textAlign = 'left';
    // Lives + level.
    hearts(1080, 26, state.lives);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(`LVL ${state.level}`, 1080, 60);
    // The farmer gap meter.
    const gapFrac = state.gap / 30;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(20, FIELD.height - 52, 250, 34);
    ctx.fillStyle = gapFrac > 0.4 ? PALETTE.good : gapFrac > 0.2 ? '#ffb84d' : PALETTE.danger;
    ctx.fillRect(26, FIELD.height - 42, 180 * gapFrac, 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.strokeRect(26, FIELD.height - 42, 180, 12);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText(`FARMER ${Math.max(0, Math.ceil(state.gap))}m`, 26, FIELD.height - 24);
    ctx.fillText('BEHIND', 214, FIELD.height - 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT}`;
    ctx.fillText('SPACE jump · ↓ slide · → sprint · P pause · M mute', FIELD.width - 20, FIELD.height - 22);
    ctx.textAlign = 'left';
    if (muted) {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = `bold 15px ${FONT}`;
      ctx.fillText('MUTED', FIELD.width - 90, 92);
    }
  }

  function panel(title, lines, color) {
    ctx.fillStyle = 'rgba(10, 12, 8, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(24, 28, 20, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    const w = 760; const h = 130 + lines.length * 36;
    const x = (FIELD.width - w) / 2; const y = (FIELD.height - h) / 2 - 20;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = `bold 54px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, y + 78);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `21px ${FONT}`;
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, y + 128 + i * 36));
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best, muted) {
    const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    sky(progress);
    clouds(state.scrollX);
    hills(state.scrollX, progress);
    barn(state.scrollX);
    ground(state.scrollX, progress);
    for (const p of state.pickups) if (p.active) drawPickup(p);
    for (const o of state.obstacles) if (o.active) drawObstacle(o);
    drawParticles(state);
    if (screen !== SCREEN_TITLE) drawFarmer(state.gap, state.turkey.runPhase, state.time);
    const blink = state.turkey.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    drawTurkey(state.turkey, blink && screen === SCREEN_PLAY);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 40, ${state.flash * 0.9})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(20, 16, 8, 0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffcf4d';
      ctx.font = `bold 92px ${FONT}`;
      ctx.fillText('GOBBLE DASH', FIELD.width / 2, 190);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 34px ${FONT}`;
      ctx.fillText('The Great Turkey Escape', FIELD.width / 2, 244);
      ctx.font = `20px ${FONT}`;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('Thanksgiving is coming. The farmer is coming faster. Run 600 m to the woods!', FIELD.width / 2, 292);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 22px ${FONT}`;
      ctx.fillText('SPACE / CLICK — jump      ↓ — slide under branches      → — sprint', FIELD.width / 2, 350);
      ctx.fillText('Grab corn, pumpkin & golden feathers. Dodge the oven and the carving knife!', FIELD.width / 2, 388);
      if (best > 0) {
        ctx.fillStyle = '#ffcf4d';
        ctx.font = `bold 22px ${FONT}`;
        ctx.fillText(`BEST SCORE ${best}`, FIELD.width / 2, 436);
      }
      const pulse = 0.65 + Math.sin(state.time * 4) * 0.35;
      ctx.fillStyle = `rgba(255, 248, 231, ${pulse})`;
      ctx.font = `bold 28px ${FONT}`;
      ctx.fillText('— PRESS SPACE OR CLICK TO RUN —', FIELD.width / 2, 500);
      ctx.textAlign = 'left';
    } else if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      hud(state, best, muted);
      if (screen === SCREEN_PAUSED) {
        panel('PAUSED', ['The turkey catches its breath.', 'Press P or Space to keep running.'], '#ffcf4d');
      }
    } else if (screen === SCREEN_OVER) {
      hud(state, best, muted);
      if (state.status === 'escaped') {
        panel('ESCAPED!', [
          'You made it to the woods — Thanksgiving is saved!',
          `Score ${state.score} · Distance ${Math.floor(state.distance)} m · Best ${Math.max(best, state.score)}`,
          'Press R or Space to run again.',
        ], PALETTE.good);
      } else {
        panel('CAUGHT!', [
          'The farmer got you... dinner is served.',
          `Score ${state.score} · Distance ${Math.floor(state.distance)} m · Best ${Math.max(best, state.score)}`,
          'Tip: slide under the low branches, jump the oven early.',
          'Press R or Space to try again.',
        ], PALETTE.danger);
      }
    }
  }

  return { draw };
}
