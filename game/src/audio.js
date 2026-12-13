// Small original WebAudio sounds, made from oscillators and filtered noise:
// cast whoosh, splash, nibble tick, bite bell, reel clicks, the landing thump
// and the market bell. Nothing loads; everything is synthesised in the page.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
    const ac = ensure(); if (!ac) return;
    const osc = ac.createOscillator(); const amp = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + dur);
  }
  function noise(dur, gain = 0.14, freq = 900) {
    const ac = ensure(); if (!ac) return;
    const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource(); src.buffer = buffer;
    const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
    const amp = ac.createGain(); amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ac.destination);
    src.start();
  }
  return {
    unlock() { ensure(); },
    play(event) {
      switch (event) {
        case 'cast': noise(0.32, 0.08, 1600); break;
        case 'splash': noise(0.28, 0.16, 800); break;
        case 'nibble': tone(660, 0.07, 'triangle', 0.06); break;
        case 'bite': tone(1180, 0.16, 'triangle', 0.16); tone(1560, 0.22, 'triangle', 0.12); break;
        case 'hook': noise(0.4, 0.18, 700); tone(220, 0.2, 'sawtooth', 0.05, 140); break;
        case 'surge': tone(180, 0.3, 'sawtooth', 0.045, 320); break;
        case 'leap': noise(0.22, 0.12, 1100); break;
        case 'landed': tone(392, 0.16, 'triangle', 0.14); setTimeout(() => tone(523, 0.16, 'triangle', 0.14), 110); setTimeout(() => tone(659, 0.3, 'triangle', 0.16), 220); noise(0.3, 0.1, 600); break;
        case 'lost': tone(300, 0.35, 'triangle', 0.1, 150); break;
        case 'buy': tone(880, 0.1, 'square', 0.05); setTimeout(() => tone(1320, 0.14, 'square', 0.05), 80); break;
        case 'denied': tone(160, 0.18, 'square', 0.06); break;
        case 'bell': tone(740, 0.9, 'sine', 0.16); tone(1108, 0.7, 'sine', 0.07); break;
        case 'spot': tone(520, 0.09, 'triangle', 0.07); break;
        default: break;
      }
    },
  };
}
