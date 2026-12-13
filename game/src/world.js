// The whole game as a state machine: ready -> charging -> flying -> waiting
// -> bite -> fighting -> landed/lost, with the day clock, the catch log, the
// shop and the 7-day boat goal around it. Pure logic, no drawing: render.js
// reads this state, input.js feeds it, shots.js plays it with an autopilot.
import { BAITS, DAY_END_HOUR, DAY_START_HOUR, GOAL_COINS, LINES, RODS, SPECIES, SPOTS, TOTAL_DAYS, phaseForHour } from './config.js';
import { createRandom, pickWeighted } from './random.js';

export const MODE_READY = 'ready';
export const MODE_CHARGING = 'charging';
export const MODE_FLYING = 'flying';
export const MODE_WAITING = 'waiting';
export const MODE_BITE = 'bite';
export const MODE_FIGHTING = 'fighting';
export const MODE_LANDED = 'landed';
export const MODE_LOST = 'lost';
export const MODE_DAYEND = 'dayend';
export const MODE_OVER = 'over';

export function createWorld(seed) {
  const random = createRandom(seed);
  const state = {
    time: 0, day: 1, hour: DAY_START_HOUR, coins: 24, earned: 0, dayEarned: 0,
    spot: 0, rod: 0, line: 0, bait: 0, baitStock: [12, 4, 0, 2],
    mode: MODE_READY, modeTime: 0, charge: 0, chargeDir: 1,
    castDistance: 0, bobberX: 0, bobberY: 0, nibbleAt: 0, biteAt: 0, nibbles: 0,
    fish: null, fishDistance: 0, tension: 0, fishPhase: 'rest', fishPhaseTime: 0,
    catchCount: 0, log: [], lastCatch: null, message: 'Hold SPACE to charge your cast.',
    tab: 'log', events: [], splash: 0, shake: 0, won: false, bestKg: 0,
    shadows: [], // fish silhouettes drifting under the surface
  };
  for (let i = 0; i < 7; i += 1) {
    state.shadows.push({ x: random(), y: 0.25 + random() * 0.65, speed: 0.01 + random() * 0.025, dir: random() < 0.5 ? -1 : 1, size: 0.6 + random() * 0.9, species: Math.floor(random() * SPECIES.length) });
  }

  function emit(kind) { state.events.push(kind); }
  function say(text) { state.message = text; }
  function phase() { return phaseForHour(state.hour); }
  function spot() { return SPOTS[state.spot]; }

  function chooseFish() {
    const phaseIndex = ['dawn', 'day', 'dusk', 'night'].indexOf(phase().id);
    const depthFit = 1 - Math.abs(state.castDistance - spot().depth);
    const weights = SPECIES.map((s) => {
      let w = s.spots[state.spot] * (0.25 + s.phases[phaseIndex]);
      if (s.bait === state.bait) w *= 3.2;
      // A cast that lands in the spot's true depth calls the bigger mouths.
      w *= 0.45 + depthFit * (0.4 + s.fight);
      return w;
    });
    const index = pickWeighted(random, weights);
    const species = SPECIES[index < 0 ? 0 : index];
    const roll = Math.pow(random(), 1.6);
    const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * roll;
    // Fen pays by the fish, not the kilo: a trophy is worth more, not ten times more.
    return { species, kg, value: Math.max(2, Math.round(species.price * Math.sqrt(kg) * 0.55)), leap: 0 };
  }

  function advanceHour() {
    state.hour += 1;
    if (state.hour >= DAY_END_HOUR) {
      if (state.day >= TOTAL_DAYS) {
        state.mode = MODE_OVER;
        state.won = state.earned >= GOAL_COINS;
        say(state.won ? 'The boat is yours again, Mara.' : 'The market bell rings. The boat sails without you.');
      } else {
        state.mode = MODE_DAYEND;
        say(`Day ${state.day} is worth ${state.dayEarned} coins. Old Fen pays at the stall.`);
      }
      emit('bell');
    }
  }

  function resolveCast() { advanceHour(); }

  function startCharge() {
    if (state.baitStock[state.bait] <= 0) { say(`No ${BAITS[state.bait].name} left — buy bait in the shop (B).`); emit('denied'); return; }
    state.mode = MODE_CHARGING; state.modeTime = 0; state.charge = 0; state.chargeDir = 1;
    say('Release to cast — land it in the deep ring.');
  }

  function releaseCast() {
    state.baitStock[state.bait] -= 1;
    state.castDistance = Math.min(1, state.charge * RODS[state.rod].reach * 1.25);
    state.mode = MODE_FLYING; state.modeTime = 0;
    emit('cast');
    say(state.castDistance < spot().depth - 0.25 ? 'Short cast — the shallows are watching.' : 'A good cast. Watch the bobber, not the sky.');
  }

  function beginWait() {
    state.mode = MODE_WAITING; state.modeTime = 0; state.nibbles = 0;
    const rate = phase().bite * (0.7 + state.castDistance);
    state.nibbleAt = (1.2 + random() * 2.4) / rate;
    state.biteAt = state.nibbleAt + (1.4 + random() * 3.2) / rate;
  }

  function hookFish() {
    state.fish = chooseFish();
    state.fishDistance = 0.45 + state.castDistance * 0.5;
    state.tension = 0.25; state.fishPhase = 'rest'; state.fishPhaseTime = 0;
    state.mode = MODE_FIGHTING; state.modeTime = 0; state.splash = 1;
    emit('hook');
    say('Hooked! Reel when it rests, ease off when it surges.');
  }

  function loseFish(reason) {
    state.mode = MODE_LOST; state.modeTime = 0; state.splash = 0.7; state.shake = 0.35;
    emit('lost'); say(reason); resolveCast();
  }

  function landFish() {
    const caught = state.fish;
    state.catchCount += 1;
    state.coins += caught.value; state.earned += caught.value; state.dayEarned += caught.value;
    state.bestKg = Math.max(state.bestKg, caught.kg);
    state.lastCatch = { name: caught.species.name, kg: caught.kg, value: caught.value, day: state.day, phase: phase().name };
    state.log.unshift(state.lastCatch);
    if (state.log.length > 14) state.log.pop();
    state.mode = MODE_LANDED; state.modeTime = 0; state.splash = 1.4;
    emit('landed');
    say(`${caught.species.name}, ${caught.kg.toFixed(1)} kg — Old Fen pays ${caught.value} coins.`);
    resolveCast();
  }

  // The fight: every species fights in readable beats. A surge is when the
  // line sings — reel then and tension spikes; a rest is your window.
  function fightStep(dt, hold) {
    const fish = state.fish;
    state.fishPhaseTime -= dt;
    if (state.fishPhaseTime <= 0) {
      const pattern = fish.species.pattern;
      if (state.fishPhase === 'rest') {
        state.fishPhase = pattern === 'sulk' ? 'sulk' : 'surge';
        state.fishPhaseTime = pattern === 'dart' ? 0.55 + random() * 0.5 : 0.9 + random() * 0.9;
        emit('surge');
      } else {
        state.fishPhase = 'rest';
        state.fishPhaseTime = pattern === 'sulk' ? 1.5 + random() : 0.9 + random() * 0.8;
      }
    }
    const strength = fish.species.fight * (0.7 + fish.kg / 8);
    const cap = LINES[state.line].tensionCap;
    if (hold) {
      const reelRate = 0.16 * RODS[state.rod].power;
      const fightingBack = state.fishPhase === 'surge' ? 0.1 * strength : state.fishPhase === 'sulk' ? 0.05 * strength : 0;
      state.fishDistance -= Math.max(0.015, reelRate - fightingBack) * dt;
      state.tension += (state.fishPhase === 'rest' ? 0.16 : 0.62 * strength) * dt;
    } else {
      state.tension -= 0.55 * dt;
      if (state.fishPhase === 'surge') state.fishDistance += 0.075 * strength * dt;
      if (state.fishPhase === 'sulk') state.fishDistance += 0.02 * dt;
    }
    state.tension = Math.max(0, state.tension);
    fish.leap = Math.max(0, fish.leap - dt * 1.4);
    if (state.fishPhase === 'surge' && random() < dt * 1.7) { fish.leap = 1; state.splash = Math.max(state.splash, 0.8); emit('leap'); }
    if (state.tension >= cap) return loseFish('The line snapped! Ease off during a surge.');
    if (state.fishDistance >= 1.05) return loseFish('It shook the hook and is gone.');
    if (state.fishDistance <= 0.04) return landFish();
  }

  function nextDay() {
    state.day += 1; state.hour = DAY_START_HOUR; state.dayEarned = 0;
    state.mode = MODE_READY; state.modeTime = 0; state.fish = null;
    say(`Day ${state.day}. ${GOAL_COINS - state.earned} coins to the boat. Dawn bites best.`);
    emit('bell');
  }

  function buy(kind, index) {
    if (kind === 'bait') {
      const bait = BAITS[index];
      if (state.coins < bait.price * 5) { say('Old Fen shakes his head: not enough coins.'); emit('denied'); return; }
      state.coins -= bait.price * 5; state.baitStock[index] += 5; state.bait = index;
      say(`Five ${bait.name} in the tin. ${bait.note}.`); emit('buy'); return;
    }
    const table = kind === 'rod' ? RODS : LINES;
    const owned = kind === 'rod' ? state.rod : state.line;
    if (index <= owned) { say('Already yours.'); return; }
    if (state.coins < table[index].price) { say(`${table[index].name} costs ${table[index].price} — keep fishing.`); emit('denied'); return; }
    state.coins -= table[index].price;
    if (kind === 'rod') state.rod = index; else state.line = index;
    say(`${table[index].name}! ${table[index].note}.`); emit('buy');
  }

  function chooseSpot(index) {
    if (state.mode !== MODE_READY && state.mode !== MODE_LANDED && state.mode !== MODE_LOST) return;
    if (RODS[state.rod].reach < SPOTS[index].depth - 0.18) {
      say(`${SPOTS[index].name} is too far for the ${RODS[state.rod].name}. Buy a longer rod.`);
      emit('denied'); return;
    }
    state.spot = index; state.mode = MODE_READY; state.fish = null;
    say(`${SPOTS[index].name} — ${SPOTS[index].note}.`);
    emit('spot');
  }

  // input: { hold, press, spot (-1 none), bait (-1 none), tab, buy }
  function step(dt, input) {
    state.time += dt; state.modeTime += dt;
    state.splash = Math.max(0, state.splash - dt * 1.6);
    state.shake = Math.max(0, state.shake - dt);
    for (const shadow of state.shadows) {
      shadow.x += shadow.speed * shadow.dir * dt;
      if (shadow.x > 1.05) { shadow.x = -0.05; shadow.species = Math.floor(random() * SPECIES.length); }
      if (shadow.x < -0.05) { shadow.x = 1.05; shadow.species = Math.floor(random() * SPECIES.length); }
    }
    if (input.spot >= 0) chooseSpot(input.spot);
    if (input.bait >= 0 && state.mode === MODE_READY) { state.bait = input.bait; say(`${BAITS[input.bait].name} on the hook — ${BAITS[input.bait].note}.`); }
    if (input.tab) state.tab = input.tab;
    if (input.buy) buy(input.buy.kind, input.buy.index);

    switch (state.mode) {
      case MODE_READY:
        if (input.press) startCharge();
        break;
      case MODE_CHARGING:
        state.charge += state.chargeDir * dt * 0.85;
        if (state.charge >= 1) { state.charge = 1; state.chargeDir = -1; }
        if (state.charge <= 0.05 && state.chargeDir < 0) { state.charge = 0.05; state.chargeDir = 1; }
        if (!input.hold) releaseCast();
        break;
      case MODE_FLYING:
        if (state.modeTime >= 0.85) { beginWait(); state.splash = 0.6; emit('splash'); }
        break;
      case MODE_WAITING:
        if (state.modeTime >= state.nibbleAt && state.nibbles < 2) {
          state.nibbles += 1; state.nibbleAt += 0.7 + random();
          emit('nibble'); say('A nibble… not yet. Wait for the bobber to dive.');
        }
        if (input.press) loseFish('Too soon — you struck at a nibble and scared it off.');
        else if (state.modeTime >= state.biteAt) {
          state.mode = MODE_BITE; state.modeTime = 0; state.splash = 0.9;
          emit('bite'); say('NOW! Strike!');
        }
        break;
      case MODE_BITE:
        if (input.press) hookFish();
        else if (state.modeTime > 0.85) loseFish('Too slow — it took the bait and left.');
        break;
      case MODE_FIGHTING:
        fightStep(dt, input.hold);
        break;
      case MODE_LANDED:
      case MODE_LOST:
        if (state.hour >= DAY_END_HOUR) { /* dayend/over already set by advanceHour */ }
        else if (input.press || state.modeTime > 3.2) { state.mode = MODE_READY; state.fish = null; say('Hold SPACE to charge your cast.'); }
        break;
      case MODE_DAYEND:
        if (input.press) nextDay();
        break;
      case MODE_OVER:
        break;
      default:
        break;
    }
    // advanceHour may have ended the day mid-landed/lost: honour it once the
    // banner has had its moment, unless the game is over.
    if ((state.mode === MODE_LANDED || state.mode === MODE_LOST) && state.hour >= DAY_END_HOUR && state.modeTime > 2.4) {
      state.mode = state.day >= TOTAL_DAYS ? MODE_OVER : MODE_DAYEND;
      state.won = state.earned >= GOAL_COINS;
    }
  }

  return { state, step, phase, spot, buy, chooseSpot, nextDay };
}
