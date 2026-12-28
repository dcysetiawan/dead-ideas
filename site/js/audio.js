// Every sound is made here, live. No audio files.
let ctx, master, wet, on = true, hushed = false, noise;
export const isOn = () => on;
export function start() {
  if (ctx) { ctx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ctx = new A(); master = ctx.createGain(); master.gain.value = on ? .8 : 0;
  const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ir = ctx.createBuffer(2, ctx.sampleRate * 2.2, ctx.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); }
  const cv = ctx.createConvolver(); cv.buffer = ir; wet = ctx.createGain(); wet.gain.value = .35; wet.connect(cv).connect(master);
  // wind, and a tired electrical hum
  const w = ctx.createBufferSource(); w.buffer = noise; w.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = .8;
  const g = ctx.createGain(); g.gain.value = .05; w.connect(f).connect(g).connect(master); w.start();
  const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .09; lg.gain.value = 170; l.connect(lg).connect(f.frequency); l.start();
  const h = ctx.createOscillator(), hg = ctx.createGain(); h.type = 'triangle'; h.frequency.value = 58; hg.gain.value = .02; h.connect(hg).connect(master); h.start();
}
const level = () => master && master.gain.setTargetAtTime(on && !hushed ? .8 : 0, ctx.currentTime, .03);
export function toggle() { on = !on; level(); return on; }
export function hush(v) { hushed = v; level(); }

export function note(f, o = {}) {
  if (!ctx) return; const t = (o.at || ctx.currentTime) + (o.wait || 0), len = o.len || .3, os = ctx.createOscillator(), g = ctx.createGain();
  os.type = o.type || 'triangle'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .15, t + (o.attack || .006)); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  os.connect(g); g.connect(master); if (o.wet !== 0) g.connect(wet); os.start(t); os.stop(t + len + .05);
}
export function hiss(o = {}) {
  if (!ctx) return; const t = ctx.currentTime + (o.wait || 0), len = o.len || .3, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 800, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + len);
  g.gain.setValueAtTime(o.vol || .3, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + len);
}
export const sfx = {
  chime() { [659, 988, 1319].forEach((f, i) => note(f, { wait: i * .07, len: 1.4, vol: .06, type: 'sine' })); },
  tick() { note(900, { len: .04, vol: .04, type: 'square', wet: 0 }); },
  dig() { hiss({ len: .5, f: 500, to: 90, vol: .5 }); note(70, { to: 38, len: .5, vol: .4 }); },
  rise() { note(110, { to: 660, len: .7, vol: .1, type: 'sawtooth' }); },
  boing() { note(160, { to: 520, len: .22, vol: .18, type: 'sine' }); note(320, { to: 180, len: .25, wait: .1, vol: .08, type: 'sine' }); },
  thud() { note(120, { to: 40, len: .3, vol: .45, type: 'sine' }); hiss({ len: .12, f: 700, vol: .25 }); },
  splat() { hiss({ len: .18, f: 1600, to: 200, vol: .35 }); note(240, { to: 70, len: .16, vol: .16, type: 'sine' }); },
  cannon() { note(150, { to: 34, len: .5, vol: .6, type: 'sine' }); hiss({ len: .35, f: 2400, to: 120, vol: .5 }); },
  ding() { note(1568, { len: 1.1, vol: .13, type: 'sine' }); },
  scratch() { for (let i = 0; i < 5; i++) hiss({ wait: i * .07, len: .05, f: 3800, type: 'bandpass', vol: .16 }); },
  squeak() { note(700, { to: 1250, len: .13, vol: .08, type: 'sine' }); },
  bubble() { note(220, { to: 460, len: .16, vol: .16, type: 'sine' }); },
  zap() { note(1200, { to: 180, len: .2, vol: .06, type: 'sawtooth' }); },
  sad() { [311, 294, 277].forEach((f, i) => note(f, { wait: i * .3, len: .32, vol: .11, type: 'sawtooth', wet: 0 })); note(262, { to: 196, wait: .9, len: 1.1, vol: .13, type: 'sawtooth' }); },
  ooh() { note(420, { to: 330, len: .5, attack: .1, vol: .07, type: 'sine' }); },
};

// A wobbly graveyard waltz that plays while something is alive.
const CH = [[57, 60, 64], [57, 60, 64], [50, 57, 65], [52, 56, 62], [57, 60, 64], [53, 57, 60], [52, 56, 62], [57, 60, 64]];
const ML = [76, 0, 72, 69, 0, 72, 74, 77, 74, 71, 0, 68, 76, 75, 76, 81, 0, 77, 76, 74, 71, 69, 0, 0];
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
let tune = null;
export function play(o) { if (ctx) tune = { i: 0, at: ctx.currentTime + .06, beat: 60 / (o.bpm || 190), up: o.up || 0, type: o.type || 'square', big: o.big }; }
export function quiet() { tune = null; }
export function tickTune() {
  if (!tune || !ctx) return;
  if (tune.at < ctx.currentTime - .5) tune.at = ctx.currentTime;
  while (tune.at < ctx.currentTime + .15) {
    const b = tune.i % 24, c = CH[b / 3 | 0], at = tune.at, up = tune.up;
    if (b % 3 === 0) note(hz(c[0] - 12 + up), { at, len: .28, vol: .24, wet: 0 });
    else for (const n of c) note(hz(n + up), { at, len: .1, vol: .05, type: 'square', wet: 0 });
    if (ML[b]) { note(hz(ML[b] + up), { at, len: .24, vol: .055, type: tune.type }); if (tune.big) note(hz(ML[b] + up + 12), { at, len: .3, vol: .05, type: 'sine' }); }
    tune.at += tune.beat; tune.i++;
  }
}
