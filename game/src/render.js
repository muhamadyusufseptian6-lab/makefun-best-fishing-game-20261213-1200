// All drawing: the Tidewick shore (sky and water that carry the mood of each
// phase, pier, angler, bending rod, sagging line, bobber, leaping fish) and
// the ledger panel that stays out of the water — catch log, shop, gear.
import { BAITS, FIELD, FONT, GOAL_COINS, LINES, RODS, SPECIES, SPOTS, TOTAL_DAYS } from './config.js';
import { drawShadowFish, drawSpeciesFish } from './fish-art.js';
import { MODE_BITE, MODE_CHARGING, MODE_DAYEND, MODE_FIGHTING, MODE_FLYING, MODE_LANDED, MODE_LOST, MODE_OVER, MODE_WAITING } from './world.js';

const W = FIELD.width; const H = FIELD.height; const SW = FIELD.sceneW; const WY = FIELD.waterY;
const PIER_Y = 438; const ANGLER_X = 168;

export function bobberPosition(state) {
  return { x: 318 + state.castDistance * 492, y: WY + 6 + state.castDistance * 26 };
}
export function fishPosition(state) {
  const bob = bobberPosition(state);
  const leap = state.fish ? state.fish.leap : 0;
  return {
    x: 318 + state.fishDistance * 492,
    y: bob.y + 34 + state.fishDistance * 60 - Math.sin(Math.min(1, leap) * Math.PI) * 92,
    leap,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawSky(ctx, state, phase) {
  const grad = ctx.createLinearGradient(0, 0, 0, WY);
  grad.addColorStop(0, phase.sky[0]); grad.addColorStop(0.62, phase.sky[1]); grad.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, SW, WY);
  // Sun low at dawn/dusk, high at day; moon + stars at night.
  if (phase.sun >= 0) {
    const sx = 640; const sy = WY - 26 - phase.sun * 210;
    const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 150);
    halo.addColorStop(0, 'rgba(255,236,180,0.95)'); halo.addColorStop(0.25, 'rgba(255,205,120,0.55)'); halo.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = halo; ctx.fillRect(sx - 160, sy - 160, 320, 320);
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
  } else {
    for (let i = 0; i < 70; i += 1) {
      const sx = (i * 137) % SW; const sy = (i * 89) % 240;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + ((i * 29) % 10) / 16})`;
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.fillStyle = '#f4ecd2'; ctx.beginPath(); ctx.arc(676, 84, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = phase.sky[0]; ctx.beginPath(); ctx.arc(690, 76, 23, 0, Math.PI * 2); ctx.fill();
  }
  // Clouds drifting with the clock.
  ctx.fillStyle = phase.id === 'night' ? 'rgba(30,44,78,0.8)' : 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 211 + state.time * (4 + i)) % (SW + 220)) - 110;
    const cy = 52 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 23], [-34, 8, 21], [8, -12, 22]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Far headland + lighthouse, the Tidewick landmark.
  ctx.fillStyle = phase.id === 'night' ? '#14263f' : '#4a6b7d';
  ctx.beginPath();
  ctx.moveTo(430, WY); ctx.quadraticCurveTo(600, WY - 92, 760, WY - 54);
  ctx.quadraticCurveTo(830, WY - 34, SW, WY - 22); ctx.lineTo(SW, WY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase.id === 'night' ? '#1d3350' : '#5d8296';
  ctx.beginPath();
  ctx.moveTo(0, WY); ctx.quadraticCurveTo(120, WY - 58, 300, WY - 30); ctx.lineTo(430, WY); ctx.closePath(); ctx.fill();
  const lx = 782; const ly = WY - 58;
  ctx.fillStyle = '#e8e0cc'; ctx.fillRect(lx - 9, ly - 64, 18, 64);
  ctx.fillStyle = '#c65d4a'; ctx.fillRect(lx - 9, ly - 50, 18, 12); ctx.fillRect(lx - 9, ly - 26, 18, 12);
  ctx.fillStyle = '#2c3e4a'; ctx.fillRect(lx - 12, ly - 76, 24, 13);
  const lampOn = phase.id === 'night' || phase.id === 'dusk' || phase.id === 'dawn';
  if (lampOn) {
    const beam = ctx.createLinearGradient(lx, ly - 70, lx - 320, ly - 30);
    beam.addColorStop(0, 'rgba(255,240,170,0.5)'); beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(lx, ly - 70); ctx.lineTo(lx - 330, ly - 96); ctx.lineTo(lx - 330, ly - 6); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = lampOn ? '#ffe98a' : '#9db4c0';
  ctx.beginPath(); ctx.arc(lx, ly - 70, 6, 0, Math.PI * 2); ctx.fill();
  // Birds at dawn and dusk.
  if (phase.id === 'dawn' || phase.id === 'dusk') {
    ctx.strokeStyle = 'rgba(30,40,60,0.75)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i += 1) {
      const bx = 120 + i * 66 + Math.sin(state.time * 0.7 + i) * 9;
      const by = 84 + (i % 3) * 26 + Math.cos(state.time + i * 2) * 5;
      const flap = Math.sin(state.time * 6 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx + 1, by);
      ctx.quadraticCurveTo(bx + 3, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function drawWater(ctx, state, phase) {
  const grad = ctx.createLinearGradient(0, WY, 0, H);
  grad.addColorStop(0, phase.water[0]); grad.addColorStop(1, phase.water[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, WY, SW, H - WY);
  // Sun/moon glitter path.
  const gx = phase.sun >= 0 ? 640 : 676;
  for (let i = 0; i < 46; i += 1) {
    const gy = WY + 8 + i * 7.4;
    const spread = 16 + i * 2.6;
    const off = Math.sin(state.time * 2.2 + i * 1.9) * spread * 0.6;
    ctx.fillStyle = phase.id === 'night' ? 'rgba(220,232,255,0.30)' : 'rgba(255,226,160,0.42)';
    ctx.fillRect(gx + off - spread / 2, gy, spread, 2.6);
  }
  // Layered wave lines.
  for (let row = 0; row < 9; row += 1) {
    const y = WY + 14 + row * 36;
    ctx.strokeStyle = `rgba(255,255,255,${0.20 - row * 0.016})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= SW; x += 16) {
      const yy = y + Math.sin(x * 0.02 + state.time * (1.1 + row * 0.12) + row * 2) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The deep ring: where this spot's best fish hold.
  const spot = SPOTS[state.spot];
  const ringX = 318 + spot.depth * 492;
  ctx.strokeStyle = 'rgba(255,240,190,0.65)'; ctx.lineWidth = 2.6;
  ctx.setLineDash([9, 8]);
  ctx.beginPath(); ctx.ellipse(ringX, WY + 22 + spot.depth * 26, 74, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, 'DEEP RING', ringX, WY + 56 + spot.depth * 26, 13, 'rgba(255,244,205,0.9)', 'center');
  // Underwater silhouettes: the fish you have not caught yet.
  for (const shadow of state.shadows) {
    drawShadowFish(ctx, SPECIES[shadow.species], 250 + shadow.x * 580, WY + 60 + shadow.y * 230,
      64 * shadow.size, shadow.dir, 0.34);
  }
  // Spot dressing: reeds, stones, mangrove roots, channel buoys, reef lanterns.
  if (state.spot === 0 || state.spot === 2) {
    ctx.strokeStyle = state.spot === 0 ? '#5d8a45' : '#3e6b3a'; ctx.lineWidth = 4;
    for (let i = 0; i < 16; i += 1) {
      const rx = 268 + i * 15 + (i % 4) * 6;
      const sway = Math.sin(state.time * 1.4 + i) * 5;
      ctx.beginPath(); ctx.moveTo(rx, WY + 42);
      ctx.quadraticCurveTo(rx + sway, WY - 26, rx + sway * 1.8, WY - 58 - (i % 5) * 9); ctx.stroke();
      if (i % 3 === 0) { ctx.fillStyle = '#8a6b42'; ctx.fillRect(rx + sway * 1.8 - 3, WY - 76 - (i % 5) * 9, 6, 20); }
    }
  }
  if (state.spot === 1) {
    ctx.fillStyle = '#7d8b99';
    for (const [rx, ry, r] of [[330, 30, 34], [386, 44, 24], [730, 36, 30], [786, 52, 20]]) {
      ctx.beginPath(); ctx.ellipse(rx, WY + ry, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.spot === 3 || state.spot === 4) {
    for (const bx of [430, 640]) {
      const bob = Math.sin(state.time * 1.8 + bx) * 4;
      ctx.fillStyle = state.spot === 4 ? '#e8a34c' : '#c65d4a';
      ctx.beginPath(); ctx.moveTo(bx - 13, WY + 26 + bob); ctx.lineTo(bx + 13, WY + 26 + bob); ctx.lineTo(bx, WY + 2 + bob); ctx.closePath(); ctx.fill();
      if (state.spot === 4) {
        const glow = ctx.createRadialGradient(bx, WY + bob, 2, bx, WY + bob, 44);
        glow.addColorStop(0, 'rgba(255,205,110,0.8)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(bx, WY + bob, 44, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

function drawPierAndAngler(ctx, state) {
  // Pier planks and posts.
  ctx.fillStyle = '#7a5a3d';
  for (let x = 0; x < 308; x += 34) ctx.fillRect(x + 2, PIER_Y, 30, 13);
  ctx.fillStyle = '#5d4429'; ctx.fillRect(0, PIER_Y + 13, 308, 7);
  for (const px of [36, 140, 252, 296]) ctx.fillRect(px, PIER_Y + 16, 13, 128);
  // Bucket + bait tin + lantern on the pier.
  ctx.fillStyle = '#4a7d8c'; ctx.beginPath();
  ctx.moveTo(226, PIER_Y); ctx.lineTo(232, PIER_Y - 30); ctx.lineTo(262, PIER_Y - 30); ctx.lineTo(268, PIER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9d6da'; ctx.fillRect(230, PIER_Y - 34, 34, 6);
  
  const lampGlow = ctx.createRadialGradient(92, PIER_Y - 44, 2, 92, PIER_Y - 44, 66);
  lampGlow.addColorStop(0, 'rgba(255,214,130,0.75)'); lampGlow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = lampGlow; ctx.beginPath(); ctx.arc(92, PIER_Y - 44, 66, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c3e4a'; ctx.fillRect(84, PIER_Y - 58, 16, 26);
  ctx.fillStyle = '#ffe98a'; ctx.fillRect(88, PIER_Y - 54, 8, 17);

  // Mara the angler: oilskin coat, hat, boots; she leans into the fight.
  const lean = state.mode === MODE_FIGHTING ? -0.1 - state.tension * 0.08 : state.mode === MODE_CHARGING ? 0.08 : 0;
  ctx.save(); ctx.translate(ANGLER_X, PIER_Y); ctx.rotate(lean);
  ctx.fillStyle = '#33424e'; ctx.fillRect(-13, -46, 11, 46); ctx.fillRect(4, -46, 11, 46); // legs
  ctx.fillStyle = '#22303a'; ctx.fillRect(-16, -8, 16, 8); ctx.fillRect(2, -8, 16, 8);    // boots
  ctx.fillStyle = '#d96c3f'; // oilskin coat
  ctx.beginPath(); ctx.moveTo(-19, -44); ctx.lineTo(-14, -104); ctx.lineTo(15, -104); ctx.lineTo(21, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b9552e'; ctx.fillRect(-19, -58, 40, 7); // belt
  ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(2, -122, 15, 0, Math.PI * 2); ctx.fill(); // face
  ctx.fillStyle = '#5d4429'; ctx.beginPath(); ctx.arc(-3, -126, 13, Math.PI * 0.7, Math.PI * 1.9); ctx.fill(); // hair
  ctx.fillStyle = '#e8b34c'; ctx.beginPath(); ctx.ellipse(2, -133, 26, 7, -0.06, 0, Math.PI * 2); ctx.fill(); // hat brim
  ctx.beginPath(); ctx.arc(2, -134, 14, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#22303a'; ctx.beginPath(); ctx.arc(9, -121, 2.2, 0, Math.PI * 2); ctx.fill(); // eye
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#d96c3f'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -96); ctx.lineTo(38, -82); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -88); ctx.lineTo(30, -70); ctx.stroke();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(39, -82, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(31, -70, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return { x: ANGLER_X + 38, y: PIER_Y - 82 };
}

function rodTip(state, grip) {
  const bend = state.mode === MODE_FIGHTING ? state.tension * 0.55
    : state.mode === MODE_CHARGING ? -state.charge * 0.5
    : state.mode === MODE_BITE ? 0.35 : 0.12;
  const angle = -0.62 + bend * 0.55;
  const len = 196 + state.rod * 26;
  return { x: grip.x + Math.cos(angle) * len, y: grip.y + Math.sin(angle) * len, bend };
}

function drawRodLineAndFish(ctx, state, grip) {
  const tip = rodTip(state, grip);
  // Rod, bent by tension.
  ctx.strokeStyle = state.rod === 2 ? '#8a5a2b' : '#6b4a2f';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 16);
  ctx.quadraticCurveTo(grip.x + 92, grip.y - 92 + tip.bend * 46, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#c9d6da'; ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i += 1) {
    const t = i / 5;
    const gx = grip.x + (tip.x - grip.x) * t;
    const gy = grip.y + (tip.y - grip.y) * t + tip.bend * 20 * t;
    ctx.beginPath(); ctx.arc(gx, gy + 4, 3.4, 0, Math.PI * 2); ctx.stroke();
  }

  const bob = bobberPosition(state);
  let lineEnd = null;
  if (state.mode === MODE_FLYING) {
    const t = Math.min(1, state.modeTime / 0.85);
    lineEnd = { x: tip.x + (bob.x - tip.x) * t, y: tip.y + (bob.y - tip.y) * t - Math.sin(t * Math.PI) * 130 };
  } else if (state.mode === MODE_WAITING || state.mode === MODE_BITE) {
    const dip = state.mode === MODE_BITE ? 13 : Math.sin(state.time * 2.4) * 2.5 + (state.nibbles > 0 && state.modeTime % 1 < 0.18 ? 5 : 0);
    lineEnd = { x: bob.x, y: bob.y + dip };
  } else if (state.mode === MODE_FIGHTING && state.fish) {
    const fp = fishPosition(state);
    lineEnd = { x: fp.x + 30, y: fp.y };
  } else if (state.mode === MODE_LANDED && state.fish) {
    lineEnd = { x: 300, y: PIER_Y - 92 };
  }
  if (lineEnd) {
    // The line: slack sags, tension pulls it straight and turns it red.
    const tension = state.mode === MODE_FIGHTING ? state.tension : 0.12;
    const sag = Math.max(2, 74 - tension * 96);
    for (const [style, width] of [['rgba(16,40,54,0.55)', 4.6], [tension > 0.78 ? '#e5534b' : tension > 0.5 ? '#f2c94c' : '#ffffff', 2.6]]) {
      ctx.strokeStyle = style; ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo((tip.x + lineEnd.x) / 2, Math.max(tip.y, lineEnd.y) + sag, lineEnd.x, lineEnd.y);
      ctx.stroke();
    }
  }
  // Bobber + ripples while waiting; the dive is the bite you must read.
  if (state.mode === MODE_WAITING || state.mode === MODE_BITE || state.mode === MODE_FLYING) {
    const p = lineEnd;
    if (state.mode !== MODE_FLYING) {
      for (let i = 0; i < 3; i += 1) {
        const rr = 12 + ((state.time * 22 + i * 17) % 46);
        ctx.strokeStyle = `rgba(255,255,255,${0.5 - rr / 110})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(bob.x, bob.y + 4, rr, rr * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.fillStyle = '#e5534b'; ctx.beginPath(); ctx.arc(p.x, p.y - 4, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f7f3e8'; ctx.beginPath(); ctx.arc(p.x, p.y - 4, 8, 0, Math.PI); ctx.fill();
    if (state.mode === MODE_BITE) {
      text(ctx, '!', p.x, p.y - 44, 54, '#ffe14c', 'center', '900');
      ctx.strokeStyle = '#ffe14c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, 26 + Math.sin(state.time * 18) * 5, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // The hooked fish, on the end of the line, leaping when it surges.
  if ((state.mode === MODE_FIGHTING || state.mode === MODE_LOST) && state.fish) {
    const fp = fishPosition(state);
    const len = 74 + state.fish.kg * 17;
    drawSpeciesFish(ctx, state.fish.species, fp.x, fp.y, len, -1, fp.leap > 0.05 ? -0.55 : 0.12);
    if (fp.leap > 0.05 || state.splash > 0.25) drawSplash(ctx, fp.x, WY + 12 + state.fishDistance * 20, state.splash);
  }
  if (state.mode === MODE_LANDED && state.fish) {
    const len = 92 + state.fish.kg * 18;
    drawSpeciesFish(ctx, state.fish.species, 318, PIER_Y - 96, len, -1, -0.35);
    drawSplash(ctx, 330, WY + 16, state.splash);
  }
  if (state.splash > 0.05 && state.mode === MODE_WAITING) drawSplash(ctx, bob.x, bob.y + 6, state.splash * 0.7);
  return tip;
}

function drawSplash(ctx, x, y, strength) {
  if (strength <= 0.03) return;
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI;
    const r = 12 + strength * 46 * (0.5 + ((i * 37) % 10) / 14);
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r, y - Math.sin(a) * r * 0.72, 1.8 + strength * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(x, y + 4, 26 + strength * 40, 8 + strength * 9, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawSceneHud(ctx, state, phase) {
  // Top-left: where and when — spots and times that matter, in the frame.
  ctx.fillStyle = 'rgba(10,32,44,0.72)';
  roundRect(ctx, 16, 14, 372, 76, 14); ctx.fill();
  text(ctx, SPOTS[state.spot].name.toUpperCase(), 34, 40, 27, '#ffffff');
  text(ctx, `Day ${state.day} of ${TOTAL_DAYS} · ${phase.name} ${String(state.hour).padStart(2, '0')}:00 · ${SPOTS[state.spot].note}`, 34, 70, 16.5, '#bfe0ea', 'left', '600');
  // Catch counter, big enough to read shrunk.
  ctx.fillStyle = 'rgba(10,32,44,0.72)';
  roundRect(ctx, SW - 196, 14, 180, 76, 14); ctx.fill();
  text(ctx, `🐟 ${state.catchCount}`, SW - 106, 40, 34, '#ffe14c', 'center', '900');
  text(ctx, 'CAUGHT', SW - 106, 70, 15, '#bfe0ea', 'center');
  // Spot tabs along the bottom of the scene (keys 1-5 or click).
  for (let i = 0; i < SPOTS.length; i += 1) {
    const x = 16 + i * 166; const y = H - 52;
    const locked = RODS[state.rod].reach < SPOTS[i].depth - 0.18;
    ctx.fillStyle = i === state.spot ? '#e8a34c' : 'rgba(10,32,44,0.78)';
    roundRect(ctx, x, y, 156, 38, 10); ctx.fill();
    text(ctx, `${i + 1} ${SPOTS[i].name.replace(' ', '\n')}`, x + 78, y + 19, 14.5,
      i === state.spot ? '#2c1e08' : locked ? '#7d99a8' : '#eaf6fa', 'center');
    if (locked) text(ctx, '🔒', x + 140, y + 19, 15, '#ffffff', 'center');
  }
  // Message ribbon above the tabs.
  ctx.fillStyle = 'rgba(10,32,44,0.78)';
  roundRect(ctx, 16, H - 104, SW - 32, 42, 12); ctx.fill();
  text(ctx, state.message, SW / 2, H - 83, 20, '#ffffff', 'center');

  if (state.mode === MODE_CHARGING) {
    bar(ctx, 250, 128, 360, 30, state.charge, '#7dd87d', '#e5534b', 'CAST POWER — release in the deep ring');
    const target = SPOTS[state.spot].depth / (RODS[state.rod].reach * 1.25);
    const tx = 250 + Math.min(1, target) * 360;
    ctx.fillStyle = '#ffe14c'; ctx.fillRect(tx - 3, 120, 6, 46);
  }
  if (state.mode === MODE_FIGHTING && state.fish) {
    const cap = LINES[state.line].tensionCap;
    bar(ctx, 250, 116, 360, 26, Math.min(1, state.tension / cap), '#f2c94c', '#e5534b',
      state.fishPhase === 'surge' ? '⚠ IT SURGES — EASE OFF!' : state.fishPhase === 'sulk' ? 'IT SULKS — REEL STEADY' : 'IT RESTS — REEL NOW!');
    bar(ctx, 250, 186, 360, 20, 1 - state.fishDistance, '#4fc3f7', '#4fc3f7', `${state.fish.species.name} · ${state.fish.kg.toFixed(1)} kg`);
  }
  if (state.mode === MODE_LANDED && state.lastCatch) {
    ctx.fillStyle = 'rgba(16,52,38,0.92)';
    roundRect(ctx, 196, 104, 464, 96, 16); ctx.fill();
    ctx.strokeStyle = '#ffe14c'; ctx.lineWidth = 3; roundRect(ctx, 196, 104, 464, 96, 16); ctx.stroke();
    text(ctx, `🎣 ${state.lastCatch.name}`, SW / 2, 136, 34, '#ffffff', 'center', '900');
    text(ctx, `${state.lastCatch.kg.toFixed(1)} kg · +${state.lastCatch.value} coins · catch #${state.catchCount}`, SW / 2, 174, 21, '#ffe14c', 'center');
  }
  if (state.mode === MODE_DAYEND || state.mode === MODE_OVER) {
    ctx.fillStyle = 'rgba(8,24,36,0.88)'; ctx.fillRect(0, 0, SW, H);
    text(ctx, state.mode === MODE_OVER ? (state.won ? '⛵ THE BOAT IS YOURS' : '🔔 THE MARKET BELL') : `🌙 DAY ${state.day} IS DONE`, SW / 2, 250, 46, '#ffe14c', 'center', '900');
    text(ctx, `Today was worth ${state.dayEarned} coins · ${state.catchCount} fish caught · best ${state.bestKg.toFixed(1)} kg`, SW / 2, 308, 23, '#ffffff', 'center');
    text(ctx, `Boat fund: ${state.earned} of ${GOAL_COINS} coins`, SW / 2, 346, 23, '#bfe0ea', 'center');
    text(ctx, state.mode === MODE_OVER ? 'Press R to fish another week' : 'Press SPACE for dawn', SW / 2, 404, 21, '#ffffff', 'center');
  }
}

function bar(ctx, x, y, w, h, frac, colorA, colorB, label) {
  ctx.fillStyle = 'rgba(10,32,44,0.8)';
  roundRect(ctx, x - 8, y - 8, w + 16, h + 40, 12); ctx.fill();
  text(ctx, label, x + w / 2, y + h + 14, 16.5, '#ffffff', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, colorA); grad.addColorStop(1, colorB);
  ctx.fillStyle = grad;
  if (frac > 0.01) { roundRect(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); ctx.fill(); }
}

// ---- The ledger panel: log, shop, gear — what the day was worth. ----
export const PANEL_X = SW;
export function panelHit(x, y) {
  if (x < PANEL_X) {
    for (let i = 0; i < SPOTS.length; i += 1) {
      const tx = 16 + i * 166;
      if (x >= tx && x <= tx + 156 && y >= H - 52 && y <= H - 14) return { spot: i };
    }
    return null;
  }
  const px = x - PANEL_X;
  if (y >= 150 && y <= 188) return { tab: px < 212 ? 'log' : 'shop' };
  if (y >= 221 && y < 221 + 10 * 34) return { row: Math.floor((y - 221) / 34) };
  if (y >= H - 118 && y <= H - 78) {
    const i = Math.floor((px - 14) / 100);
    if (i >= 0 && i < 4) return { bait: i };
  }
  return null;
}

function drawPanel(ctx, state, phase) {
  ctx.fillStyle = '#f3e9d2'; ctx.fillRect(PANEL_X, 0, W - PANEL_X, H);
  ctx.fillStyle = '#e2d2ae'; ctx.fillRect(PANEL_X, 0, 6, H);
  const cx = PANEL_X + 212;
  text(ctx, 'LAST LIGHT', cx, 34, 34, '#17303d', 'center', '900');
  text(ctx, 'AT TIDEWICK', cx, 66, 20, '#8a6b42', 'center', '900');
  text(ctx, '5 spots · 18 species · 4 phases · 10 gear', cx, 92, 15.5, '#5d6b73', 'center', '600');
  // Boat fund.
  ctx.fillStyle = '#17303d'; roundRect(ctx, PANEL_X + 18, 106, 388, 38, 10); ctx.fill();
  text(ctx, `⛵ ${state.earned}/${GOAL_COINS}`, PANEL_X + 34, 125, 21, '#ffe14c');
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; roundRect(ctx, PANEL_X + 168, 116, 150, 18, 9); ctx.fill();
  ctx.fillStyle = '#7dd87d';
  const frac = Math.min(1, state.earned / GOAL_COINS);
  if (frac > 0.01) { roundRect(ctx, PANEL_X + 168, 116, Math.max(18, 150 * frac), 18, 9); ctx.fill(); }
  text(ctx, `${state.coins}¢`, PANEL_X + 392, 125, 21, '#ffffff', 'right');
  // Tabs.
  for (const [i, label] of [[0, `📖 CATCH LOG (${state.catchCount})`], [1, '🛒 FEN’S SHOP']]) {
    const active = (i === 0 && state.tab === 'log') || (i === 1 && state.tab === 'shop');
    ctx.fillStyle = active ? '#17303d' : '#d9c9a3';
    roundRect(ctx, PANEL_X + 18 + i * 198, 152, 190, 36, 10); ctx.fill();
    text(ctx, label, PANEL_X + 113 + i * 198, 170, 17, active ? '#ffe14c' : '#5d4a26', 'center');
  }
  if (state.tab === 'log') drawLog(ctx, state); else drawShop(ctx, state);
  // Bait tin.
  text(ctx, 'BAIT ON THE HOOK (Q/W/E/R or click):', PANEL_X + 18, H - 132, 14.5, '#5d4a26');
  for (let i = 0; i < BAITS.length; i += 1) {
    const x = PANEL_X + 14 + i * 100;
    ctx.fillStyle = i === state.bait ? '#e8a34c' : '#e9dcbc';
    roundRect(ctx, x, H - 118, 94, 42, 9); ctx.fill();
    text(ctx, BAITS[i].name.split(' ').pop(), x + 47, H - 104, 15, '#17303d', 'center');
    text(ctx, `× ${state.baitStock[i]}`, x + 47, H - 86, 14, '#5d4a26', 'center');
  }
  text(ctx, `${RODS[state.rod].name} · ${LINES[state.line].name}`, cx, H - 56, 16, '#17303d', 'center');
  text(ctx, 'SPACE hold/release cast · strike · reel — 1-5 spots', cx, H - 30, 14.5, '#5d6b73', 'center', '600');
  void phase;
}

function drawLog(ctx, state) {
  text(ctx, `TODAY WAS WORTH ${state.dayEarned} COINS`, PANEL_X + 212, 212, 19, '#8a5a1e', 'center', '900');
  if (state.log.length === 0) {
    text(ctx, 'No fish yet. Dawn and dusk', PANEL_X + 212, 268, 19, '#5d6b73', 'center');
    text(ctx, 'bite hardest — cast to the ring.', PANEL_X + 212, 296, 19, '#5d6b73', 'center');
  }
  state.log.slice(0, 8).forEach((entry, i) => {
    const y = 244 + i * 40;
    ctx.fillStyle = i === 0 ? '#f7e3ae' : 'rgba(255,255,255,0.45)';
    roundRect(ctx, PANEL_X + 18, y - 17, 388, 36, 9); ctx.fill();
    const species = SPECIES.find((s) => s.name === entry.name) || SPECIES[0];
    drawSpeciesFish(ctx, species, PANEL_X + 58, y, 62, 1);
    text(ctx, entry.name, PANEL_X + 100, y - 1, 16, '#17303d');
    text(ctx, `${entry.kg.toFixed(1)}kg`, PANEL_X + 322, y, 16, '#5d6b73', 'right', '600');
    text(ctx, `+${entry.value}¢`, PANEL_X + 392, y, 18, '#8a5a1e', 'right');
  });
  const seen = new Set(state.log.map((e) => e.name)).size;
  text(ctx, `Species in the book: ${seen} of 18 · best ${state.bestKg.toFixed(1)} kg`, PANEL_X + 212, 562, 16, '#5d4a26', 'center', '600');
}

function drawShop(ctx, state) {
  text(ctx, 'GEAR CHANGES THE CAST — CLICK TO BUY', PANEL_X + 212, 208, 16, '#8a5a1e', 'center', '900');
  const rows = [
    ...RODS.map((r, i) => ({ kind: 'rod', index: i, name: r.name, note: r.note, price: r.price, owned: i <= state.rod })),
    ...LINES.map((l, i) => ({ kind: 'line', index: i, name: l.name, note: l.note, price: l.price, owned: i <= state.line })),
    ...BAITS.map((b, i) => ({ kind: 'bait', index: i, name: `${b.name} ×5`, note: b.note, price: b.price * 5, owned: false })),
  ];
  rows.forEach((row, i) => {
    const y = 238 + i * 34;
    ctx.fillStyle = row.owned ? 'rgba(125,216,125,0.35)' : 'rgba(255,255,255,0.55)';
    roundRect(ctx, PANEL_X + 18, y - 16, 388, 33, 9); ctx.fill();
    text(ctx, row.owned ? `✓ ${row.name}` : row.name, PANEL_X + 30, y - 6, 16.5, '#17303d');
    text(ctx, row.note, PANEL_X + 30, y + 11, 13.5, '#5d6b73', 'left', '600');
    text(ctx, row.owned ? 'OWNED' : `${row.price}¢`, PANEL_X + 392, y, 17, row.owned ? '#3e7d3a' : '#8a5a1e', 'right');
  });
  text(ctx, 'Click a row to buy · you hold ' + state.coins + ' coins', PANEL_X + 212, 562, 16, '#5d4a26', 'center', '600');
}

export function shopRowAt(index) {
  const rows = [
    ...RODS.map((_, i) => ({ kind: 'rod', index: i })),
    ...LINES.map((_, i) => ({ kind: 'line', index: i })),
    ...BAITS.map((_, i) => ({ kind: 'bait', index: i })),
  ];
  return rows[index] || null;
}

export function drawGame(ctx, world) {
  const state = world.state;
  const phase = world.phase();
  ctx.save();
  if (state.shake > 0) ctx.translate(Math.sin(state.time * 70) * state.shake * 9, 0);
  drawSky(ctx, state, phase);
  drawWater(ctx, state, phase);
  const grip = drawPierAndAngler(ctx, state);
  drawRodLineAndFish(ctx, state, grip);
  ctx.restore();
  drawSceneHud(ctx, state, phase);
  drawPanel(ctx, state, phase);
}
