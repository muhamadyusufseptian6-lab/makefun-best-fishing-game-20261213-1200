// Screenshot scenes behind ?shot=cover|bite|shop|landed. Each one plays the
// real rules forward with an autopilot angler — charge to the deep ring, wait
// through nibbles, strike on the dive, reel on rests and ease off on surges,
// sell the catch and buy gear — so every frame is a moment a player reaches,
// and the same seed always gives the same frame.
import { LINES, RODS, SPOTS, STEP } from './config.js';
import { MODE_BITE, MODE_CHARGING, MODE_DAYEND, MODE_FIGHTING, MODE_LANDED, MODE_LOST, MODE_READY, MODE_WAITING } from './world.js';

const idle = () => ({ hold: false, press: false, spot: -1, bait: -1, tab: null, buy: null });

/** One autopilot decision for the world's current state. */
export function autopilotInput(world) {
  const s = world.state;
  const input = idle();
  if (s.mode === MODE_READY) {
    // Spend the day's money the way a player would: rod, line, bait, rod.
    if (s.rod === 0 && s.coins >= RODS[1].price + 10) { input.buy = { kind: 'rod', index: 1 }; return input; }
    if (s.line === 0 && s.coins >= LINES[1].price + 10) { input.buy = { kind: 'line', index: 1 }; return input; }
    if (s.rod === 1 && s.coins >= RODS[2].price + 10) { input.buy = { kind: 'rod', index: 2 }; return input; }
    if (s.baitStock[s.bait] <= 0) {
      const stocked = s.baitStock.findIndex((n) => n > 0);
      if (stocked >= 0) { input.bait = stocked; return input; }
      if (s.coins >= 10) { input.buy = { kind: 'bait', index: 0 }; return input; }
    }
    // Fish where the hour is kind: dawn jetty, day channel, dusk mangrove, night reef.
    const phase = world.phase().id;
    const wanted = phase === 'dawn' ? 1 : phase === 'day' ? (s.rod >= 1 ? 3 : 1)
      : phase === 'dusk' ? (s.rod >= 1 ? 2 : 0) : (s.rod >= 2 ? 4 : 2);
    if (s.spot !== wanted && RODS[s.rod].reach >= SPOTS[wanted].depth - 0.18) { input.spot = wanted; return input; }
    const wantedBait = phase === 'night' && s.baitStock[2] > 2 ? 2 : s.spot === 3 && s.baitStock[1] > 2 ? 1 : s.bait;
    if (s.bait !== wantedBait) { input.bait = wantedBait; return input; }
    input.hold = true; input.press = true;
    return input;
  }
  if (s.mode === MODE_CHARGING) {
    const target = SPOTS[s.spot].depth / (RODS[s.rod].reach * 1.25);
    input.hold = s.charge < Math.min(0.98, target);
    return input;
  }
  if (s.mode === MODE_BITE) { input.press = true; input.hold = true; return input; }
  if (s.mode === MODE_FIGHTING) {
    const cap = LINES[s.line].tensionCap;
    input.hold = s.fishPhase === 'rest' ? s.tension < cap * 0.82
      : s.fishPhase === 'sulk' ? s.tension < cap * 0.45
      : s.tension < cap * 0.22;
    return input;
  }
  if (s.mode === MODE_LANDED || s.mode === MODE_LOST || s.mode === MODE_DAYEND) {
    if (s.modeTime > 0.4) input.press = true;
    return input;
  }
  return input; // flying / waiting: hands still, eyes on the bobber
}

function playUntil(world, stopWhen, maxSteps) {
  for (let i = 0; i < maxSteps; i += 1) {
    if (stopWhen(world.state)) return true;
    world.step(STEP, autopilotInput(world));
    world.state.events.length = 0;
  }
  return stopWhen(world.state);
}

/** Set `world` to the named screenshot scene by playing the game to it. */
export function stageShot(name, world) {
  const s = world.state;
  if (name === 'bite') {
    // Two fish in the log, then freeze on the dive: bobber down, "!" up.
    playUntil(world, (st) => st.catchCount >= 2, 60 * 600);
    playUntil(world, (st) => st.mode === MODE_BITE, 60 * 300);
    s.tab = 'log';
    return;
  }
  if (name === 'shop') {
    // Earn enough for the Reedwood Rod, buy it, open Fen's shop at the channel.
    playUntil(world, (st) => st.rod >= 1 && st.mode === MODE_READY, 60 * 1800);
    playUntil(world, (st) => st.mode === MODE_WAITING && st.modeTime > 1.2, 60 * 300);
    s.tab = 'shop';
    return;
  }
  if (name === 'landed') {
    playUntil(world, (st) => st.mode === MODE_LANDED && st.lastCatch && st.lastCatch.kg >= 1.1, 60 * 1800);
    s.tab = 'log';
    return;
  }
  // Cover: fish into a dusk with a full log, then freeze mid-fight — line
  // tight, fish leaping on the end of it, counter and log in the frame.
  playUntil(world, (st) => st.catchCount >= 7 && st.hour >= 16 && st.hour <= 19 && st.mode === MODE_READY, 60 * 3600);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const froze = playUntil(world, (st) => st.mode === MODE_FIGHTING && st.fishDistance < 0.62 && st.fish && st.fish.kg >= 0.7, 60 * 300);
    if (!froze) { playUntil(world, (st) => st.mode === MODE_READY, 60 * 300); continue; }
    // Let the surge build so the line sings and the fish breaks the surface,
    // without reeling it all the way in.
    for (let i = 0; i < 60 * 5 && s.mode === MODE_FIGHTING; i += 1) {
      if (s.fish && ((s.fish.leap > 0.45 && s.tension > 0.3) || (i > 150 && s.tension > 0.45))) break;
      world.step(STEP, { ...idle(), hold: s.tension < 0.58 });
      s.events.length = 0;
    }
    if (s.mode === MODE_FIGHTING) break;
    playUntil(world, (st) => st.mode === MODE_READY, 60 * 300);
  }
  s.tab = 'log';
}
