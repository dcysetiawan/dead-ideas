// The dead. Each idea has its words, its stone, a clue left on the grave, and a body that gets ten more seconds.
// make(api) returns { g, run(t, dt), poke(), die(k, dt), eyes, height }. t runs 0..10, k runs 0..1.
import * as THREE from 'three';
import { part, mesh, group, solid, soft, plate, wrap, glow } from './mat.js';
import { RB } from './land.js';
import { sfx, hush } from './audio.js';

const cyl = (a, b, h, n = 20, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
const ball = (r, n = 22) => new THREE.SphereGeometry(r, n, Math.round(n * .7));
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12);
const cone = (r, h, n = 18) => new THREE.ConeGeometry(r, h, n);
const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
const sin = Math.sin, abs = Math.abs, clamp = (x) => Math.min(1, Math.max(0, x)), ease = (x) => x * x * (3 - 2 * x), R = (a = 1, b = 0) => b + Math.random() * (a - b);
const place = (o, x, y, z) => (o.position.set(x, y, z), o);

// Googly eyes. Everybody here has them; nobody asked for them.
function eyes(gap = .3, r = .17, lids) {
  const g = group(); g.pupils = [];
  for (const s of [-1, 1]) { const p = mesh(part(ball(r * .52, 12), '#1d1830', { s: [1, 1, .45], dark: 0 })); const e = group(mesh(part(ball(r), '#fffaf2', { s: [1, 1, .7], dark: .1 })), p); e.position.x = s * gap / 2; g.add(e); g.pupils.push({ p, r: r * .42, z: r * .62, a: R(6), v: 0 }); }
  g.look = (dt, wild) => { for (const u of g.pupils) { u.v += (-sin(u.a) * 60 + wild * R(160, -160)) * dt; u.v *= Math.exp(-dt * 2.2); u.a += u.v * dt; u.p.position.set(sin(u.a) * u.r, -Math.cos(u.a) * u.r, u.z); } };
  g.look(0, 0); return g;
}
const legs = (color, x = .3, h = .4, foot = '#3a3450') => [-1, 1].map((s) => { const l = group(mesh(part(cap(.07, h), color, { p: [0, -h / 2, 0] }), part(RB(.24, .13, .36, .06), foot, { p: [0, -h - .06, .07] }))); l.position.set(s * x, h + .12, 0); return l; });
const walk = (ls, t, v = 12, a = .7) => ls.forEach((l, i) => (l.rotation.x = sin(t * v + i * Math.PI) * a));
const bubble = (texts) => texts[Math.floor(Math.random() * texts.length)];

export const IDEAS = [
{
  id: 'giraffe', name: 'One Scarf for One Giraffe', where: 'Scope Creep Row', dates: 'October – Neck', stone: 'tall', tint: '#a99fc0',
  cause: 'Wool', epitaph: 'We budgeted for the neck. We did not budget for the neck.',
  verb: 'Knit faster', again: 'Reached the clouds. Still no shoulders.', gus: 'Some nights I hear knitting.', tune: { up: 3, bpm: 200, type: 'triangle' },
  relic: () => [part(ball(.24), '#e0574f', { p: [.35, .2, .2] }), part(cyl(.02, .02, .9, 6), '#e9dfd0', { p: [.35, .35, .2], r: [0, 0, .6] }), part(cyl(.02, .02, .9, 6), '#e9dfd0', { p: [.35, .35, .2], r: [.3, 0, -.6] })],
  make(api) {
    const Y = '#f0b14d', g = group(), body = mesh(part(cap(.42, .7), Y, { p: [0, 1.05, -.35], r: [1.57, 0, 0] }), ...[[-.25, .1], [.25, .1], [-.25, -.8], [.25, -.8]].flatMap(([x, z]) => [part(cap(.085, .65), Y, { p: [x, .45, z] }), part(cyl(.11, .13, .14, 10), '#6d4438', { p: [x, .07, z] })]), ...[[.3, 1.25, -.1], [-.32, 1.2, -.5], [.33, 1, -.6], [-.3, 1, 0]].map(([x, y, z]) => part(ball(.17, 10), '#b9713c', { p: [x, y, z], s: [.6, 1, 1] })));
    const N = 46, segs = new THREE.InstancedMesh(part(new THREE.TorusGeometry(.17, .12, 8, 16), '#ffffff', { r: [1.57, 0, 0], dark: .1 }), solid, N); segs.castShadow = true; segs.frustumCulled = false;
    const cols = ['#e0574f', '#fff3df', '#4aa39a', '#fff3df'], c = new THREE.Color(); for (let i = 0; i < N; i++) segs.setColorAt(i, c.set(cols[(i >> 1) % 4]));
    const ey = eyes(.44, .16); ey.position.set(0, .16, .12); const tail = mesh(part(cap(.03, .5), Y, { p: [0, -.25, 0] }), part(ball(.09, 8), '#6d4438', { p: [0, -.55, 0] })); tail.position.set(0, 1.25, -1);
    const head = group(mesh(part(RB(.42, .4, .5, .16, 3), Y, { p: [0, .08, 0] }), part(RB(.36, .27, .44, .12, 3), '#f7d79a', { p: [0, -.02, .38] }), ...[-1, 1].flatMap((s) => [part(cap(.035, .18), Y, { p: [s * .12, .38, -.05] }), part(ball(.075, 10), '#6d4438', { p: [s * .12, .52, -.05] }), part(cone(.09, .3, 8), Y, { p: [s * .34, .18, -.1], r: [0, 0, -s * 1.3] }), part(ball(.035, 8), '#6d4438', { p: [s * .08, .02, .6] })])), ey);
    g.add(body, tail, segs, head); let len = 3, vis = 3, v = 0; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), e = new THREE.Euler();
    const neck = (t, bend, flop) => {
      p.set(0, 1.25, .12); let a = .22, b = 0; for (let i = 0; i < N; i++) { const f = i / Math.max(vis, 1); if (i < vis) { a = .22 - f * .3 + sin(t * 2.1 + i * .16) * bend * f + flop * f * 2.9; b = sin(t * 1.5 + i * .13) * bend * f * 1.1 + flop * f * sin(i * .5) * .8; e.set(a, 0, -b); q.setFromEuler(e); m.compose(p, q, one); segs.setMatrixAt(i, m); p.x += sin(b) * .16; p.y = Math.max(.15, p.y + Math.cos(a) * Math.cos(b) * .16); p.z += sin(a) * .16; } }
      segs.count = Math.max(1, Math.floor(vis)); segs.instanceMatrix.needsUpdate = true; head.position.copy(p); head.position.y += .1; head.rotation.set(a * .5, 0, -b * .6);
    };
    return { g, eyes: ey, get height() { return head.position.y + .4; }, poke() { len = Math.min(N, len + 3.4); v += 14; sfx.squeak(); api.puff(head, '#e0574f', 4); }, run(t, dt) { len = Math.min(N, len + dt * 1.1); v += ((len - vis) * 60 - v * 7) * dt; vis = Math.min(N, vis + v * dt); neck(t, .1 + vis * .007, 0); tail.rotation.z = sin(t * 8) * .5; }, die(k) { neck(k * 6, .2 * (1 - k), ease(clamp(k * 1.25))); } };
  },
},
{
  id: 'soup', name: 'Soup, by Cannon', where: 'Scope Creep Row', dates: 'Monday – lunch', stone: 'wide', tint: '#9c96b3',
  cause: 'Success', epitaph: 'Delivery in four seconds. In every direction.',
  verb: 'Fire the soup', again: 'Nine customers served. None had ordered.', gus: 'I still find noodles in my sheet.', tune: { up: 0, bpm: 210, type: 'sawtooth' },
  relic: () => [part(cyl(.34, .24, .2, 18), '#f4ecdf', { p: [.45, .12, .25], r: [.2, 0, .3] }), part(cyl(.29, .29, .03, 18), '#e88a3c', { p: [.42, .2, .27], r: [.2, 0, .3], dark: 0 })],
  make(api) {
    const g = group(), M = '#47506e', barrel = group(mesh(part(lathe([[0, -.55], [.34, -.5], [.46, -.2], [.4, .2], [.34, .9], [.42, .95], [.42, 1.12], [.3, 1.12], [.28, .5]]), M), part(new THREE.TorusGeometry(.43, .05, 8, 24), '#e6bf6b', { p: [0, .1, 0], r: [1.57, 0, 0] }), part(ball(.12, 10), '#e6bf6b', { p: [0, -.65, 0] })));
    const ey = eyes(.42, .2); ey.position.set(0, .32, .42); ey.rotation.x = -1.25; const soup = mesh(part(ball(.3), '#ef8f3a', { s: [1, .45, 1], dark: 0 })); soup.position.y = 1.08; barrel.add(ey, soup); barrel.position.set(0, .85, 0); barrel.rotation.x = .75;
    const wheels = [-1, 1].map((s) => place(mesh(part(new THREE.TorusGeometry(.42, .08, 8, 24), '#9a6b52', { r: [0, 1.57, 0] }), ...[0, 1, 2].map((i) => part(RB(.07, .8, .07, .02, 1), '#b98763', { r: [i * 1.047, 0, 0] })), part(ball(.12, 10), '#e6bf6b')), s * .55, .5, 0));
    const pot = place(mesh(part(cyl(.36, .3, .46, 22), '#c4524c'), part(cyl(.31, .31, .05, 22), '#ef8f3a', { p: [0, .23, 0], dark: 0 }), part(cyl(.02, .02, .7, 6), '#e9dfd0', { p: [.1, .4, 0], r: [0, 0, -.4] })), 1.15, .24, .35);
    g.add(barrel, ...wheels, pot, mesh(part(RB(.75, .2, 1.1, .07), '#9a6b52', { p: [0, .5, -.2] }))); let kick = 0, aim = 0, next = 1.2, shots = 0;
    const fire = () => { kick = 1; shots++; sfx.cannon(); aim = R(1.1, -1.1); g.rotation.y = aim; barrel.updateWorldMatrix(true, false); for (let i = 0; i < 6; i++) { const v = new THREE.Vector3(R(.12, -.12), 1, R(.12, -.12)).transformDirection(barrel.matrixWorld).multiplyScalar(R(9, 5)); v.y += R(3, 1); api.lob(barrel.localToWorld(new THREE.Vector3(0, 1.2, 0)), v, i === 3 ? '#e9e0c8' : i === 4 ? '#7fae5a' : i === 5 ? '#d9572f' : '#ef8f3a', i > 2 ? .09 : R(.24, .15)); } };
    return { g, eyes: ey, height: 2.2, poke: fire, run(t, dt) { kick *= Math.exp(-dt * 7); if (t > next) { fire(); next = t + 2.1; } barrel.scale.set(1 + kick * .3, 1 - kick * .3, 1 + kick * .3); g.position.z = -kick * .35; wheels.forEach((w) => (w.rotation.x = -kick)); pot.rotation.z = kick * .3; soup.scale.y = 1 + sin(t * 9) * .3; }, die(k, dt, first) { if (first) { sfx.cannon(); for (let i = 0; i < 30; i++) api.lob(barrel.getWorldPosition(new THREE.Vector3()), new THREE.Vector3(R(6, -6), R(9, 4), R(6, -6)), bubble(['#ef8f3a', '#ef8f3a', '#d9572f', '#7fae5a']), R(.26, .1)); } barrel.rotation.x = .75 + ease(clamp(k * 2)) * 1.35; barrel.position.y = .85 - ease(k) * .25; wheels[0].position.x = -.55 - k * 1.3; wheels[0].rotation.x = k * 9; } };
  },
},
{
  id: 'toaster', name: 'The Toaster That Asks', where: 'Scope Creep Row', dates: 'v1.0 – v1.0 (are you sure?)', stone: 'slab', tint: '#b2a4b4',
  cause: 'Consent', epitaph: 'It never once made toast. But it always made certain.',
  verb: 'Yes, I’m sure', again: 'Toast approved. The bread had moved on.', gus: 'It asked if I was sure I was dead.', tune: { up: 5, bpm: 180, type: 'square' },
  relic: () => [part(RB(.5, .52, .12, .07), '#d99a56', { p: [.4, .2, .25], r: [-.5, .2, .2] }), part(RB(.4, .4, .13, .05), '#f3cf94', { p: [.4, .21, .26], r: [-.5, .2, .2] })],
  make(api) {
    const g = group(), ls = legs('#c8cfe0', .32, .3), ey = eyes(.42, .2); ey.position.set(0, .82, .47);
    const slice = (c, d) => mesh(part(RB(.62, .62, .13, .1, 3), d), part(RB(.5, .5, .15, .07), c)), toast = [slice('#f3cf94', '#d99a56'), slice('#f3cf94', '#d99a56')], burnt = slice('#2d2530', '#1e1a26'); toast.forEach((x, i) => place(x, 0, 1.02, i ? -.2 : .14)); burnt.visible = false;
    const lever = place(mesh(part(RB(.2, .1, .22, .04), '#2f2b45')), .72, .85, 0), body = group(mesh(part(RB(1.25, .95, .85, .24, 4), '#dfe4ef', { p: [0, .7, 0] }), part(RB(1.27, .12, .87, .05), '#e0574f', { p: [0, .34, 0] }), part(RB(.86, .04, .16, .02), '#2f2b45', { p: [0, 1.17, .14] }), part(RB(.86, .04, .16, .02), '#2f2b45', { p: [0, 1.17, -.2] }), part(cap(.03, .22), '#2f2b45', { p: [0, .55, .44], r: [0, 0, 1.57] })), ey, lever, ...toast, burnt); g.add(...ls, body);
    const Q = ['Toast?', 'Are you sure?', 'Really sure?', 'Does the bread know?', 'Accept all crumbs?', 'Is this about breakfast?', 'Rate your toast so far', 'Have you told your mother?', 'Sure sure?', 'Last chance. Sure?', 'Remember this toast?', 'Who hurt you?'];
    const cards = Q.map((text, i) => { const p = plate(1.75, .92, 420, (c, W, H) => { c.fillStyle = 'rgba(29,24,48,.25)'; c.beginPath(); c.roundRect(10, 14, W - 16, H - 18, 26); c.fill(); c.fillStyle = '#fff7ec'; c.beginPath(); c.roundRect(5, 4, W - 14, H - 18, 26); c.fill(); c.fillStyle = '#e0574f'; c.beginPath(); c.roundRect(5, 4, W - 14, 34, [26, 26, 0, 0]); c.fill(); c.fillStyle = '#2b2740'; c.font = '35px Caprasimo'; wrap(c, text, W / 2, 88, W - 60, 36); c.font = '700 24px Figtree'; for (const [x, l] of [[W * .3, 'Yes'], [W * .68, 'Yes, but why']]) { c.fillStyle = '#ffc46b'; c.beginPath(); c.roundRect(x - 78, H - 82, 156, 46, 14); c.fill(); c.fillStyle = '#2b2740'; c.fillText(l, x, H - 58); } }, { plain: true }); p.visible = false; p.renderOrder = 5 + i; const a = i * 2.4; p.userData = { x: i ? sin(a) * (1 + (i % 4) * .3) : 0, y: 2.75 + (i ? (i % 5) * .5 - .5 : 0), z: .5 + i * .07, s: 0 }; g.add(p); return p; });
    let n = 0, hop = 0; const ask = () => { const p = cards[n % cards.length]; p.visible = true; p.userData.s = 0; n++; sfx.ding(); };
    return { g, eyes: ey, height: 3.2, poke() { hop = 1; ask(); if (n % 3 === 0) ask(); }, run(t, dt) { if (!n && t > .3) ask(); if (t > n * 2.6 + .5) ask(); hop *= Math.exp(-dt * 6); body.position.y = abs(sin(t * 7)) * .08 + hop * .4; body.scale.set(1 + hop * .12, 1 - hop * .12, 1); lever.position.y = .85 - hop * .3; walk(ls, t, 7, .25); toast.forEach((x, i) => (x.position.y = 1.02 + sin(t * 5 + i) * .05 + hop * .35)); for (const p of cards) if (p.visible) { const u = p.userData; u.s += (1 - u.s) * Math.min(1, dt * 14); p.scale.setScalar(u.s); p.position.set(u.x, u.y + sin(t * 2 + u.x * 5) * .05, u.z); p.rotation.z = sin(u.x * 9) * .1; } }, die(k, dt, first) { if (first) { sfx.boing(); toast.forEach((x) => (x.visible = false)); burnt.visible = true; api.puff(body, '#3a3346', 26); } for (const p of cards) { p.position.y -= dt * 7 * k; p.rotation.z += dt * 2; } const j = clamp(k * 1.6); burnt.position.set(.3 * j, 1 + sin(j * 3.1) * 2 + (j === 1 ? -.55 : 0), .1 + j * .75); burnt.rotation.x = j * 7.6; body.rotation.z = ease(clamp(k * 2 - 1)) * .25; } };
  },
},
{
  id: 'clock', name: 'The Silent Alarm Clock', where: 'It Was 2 a.m.', dates: '07:00 – 11:42', stone: 'round', tint: '#a6abc4',
  cause: 'Overslept', epitaph: 'Woke nobody. Exactly as promised.',
  verb: 'Snooze', again: 'It rang the whole time. You’re welcome.', gus: '…', tune: null, silent: true,
  relic: () => [part(ball(.24), '#e6bf6b', { p: [.4, .14, .25], s: [1, .8, 1] }), part(ball(.06, 8), '#7c4a4f', { p: [.4, .36, .25] })],
  make(api) {
    const g = group(), ls = legs('#7c4a4f', .34, .22, '#e6bf6b'), ey = eyes(.5, .21); ey.position.set(0, .2, .34);
    const hand = (l, w) => { const h = group(mesh(part(RB(w, l, .04, .015, 1), '#2b2740', { p: [0, l / 2, 0] }))); h.position.z = .3; return h; }, h1 = hand(.5, .06), h2 = hand(.36, .09), ham = group(mesh(part(cap(.03, .3), '#2b2740', { p: [0, .16, 0] }), part(ball(.11, 10), '#2b2740', { p: [0, .36, 0] }))); ham.position.y = .86;
    const bells = [-1, 1].map((s) => { const b = mesh(part(new THREE.SphereGeometry(.35, 20, 10, 0, 7, 0, 1.6), '#e6bf6b'), part(ball(.06, 8), '#7c4a4f', { p: [0, .37, 0] })); b.position.set(s * .5, .82, 0); b.rotation.z = -s * .5; return b; });
    const face = group(mesh(part(cyl(.88, .88, .5, 36), '#d5564f', { r: [1.57, 0, 0] }), part(new THREE.TorusGeometry(.84, .09, 10, 40), '#e6bf6b', { p: [0, 0, .25] }), part(cyl(.76, .76, .04, 36), '#fff6e6', { p: [0, 0, .26], r: [1.57, 0, 0], dark: .05 }), ...Array.from({ length: 12 }, (_, i) => part(RB(.05, i % 3 ? .08 : .15, .03, .01, 1), '#2b2740', { p: [sin(i * .5236) * .64, Math.cos(i * .5236) * .64, .285], r: [0, 0, -i * .5236] }))), h1, h2, ey, ham, ...bells); face.position.y = 1.2; g.add(...ls, face);
    const rings = ['(ring)', '(ring ring)', '(RING)', '(wake up)', '(please)'].map((s, i) => { const p = plate(1.1, .34, 300, (c, W, H) => { c.fillStyle = '#fff3df'; c.font = '46px Caprasimo'; c.fillText(s, W / 2, H / 2); }, { plain: true }); g.add(p); return p; });
    let nap = 0;
    return { g, eyes: ey, height: 2.6, poke() { nap = nap > 0 ? 0 : 1.1; api.say(nap ? '(snoozing)' : '(!!!)'); }, run(t, dt) { nap = Math.max(0, nap - dt); const w = nap ? 0 : .5 + t * .09; face.position.set(R(.07, -.07) * w, 1.2 + abs(sin(t * 11)) * .28 * w, 0); face.rotation.z = sin(t * 47) * .12 * w; ham.rotation.z = sin(t * 60) * .75 * w; h1.rotation.z = -t * 5; h2.rotation.z = -t * .6; walk(ls, t, 26, .6 * w); ey.scale.y = nap ? .12 : 1; g.position.x = sin(t * 1.7) * .4 * w; rings.forEach((p, i) => { const q = ((t * .55 + i / 5) % 1), s = i % 2 ? 1 : -1; p.position.set(s * (.9 + q * 1.1), 1.8 + q * 1.3 + i * .08, .5); p.material.opacity = nap ? 0 : sin(q * 3.14); p.scale.setScalar(.6 + q * .7); }); }, die(k) { rings.forEach((p) => (p.material.opacity = 0)); ey.scale.y = Math.max(.1, 1 - k * 4); face.rotation.z = -ease(clamp(k * 1.4)) * 1.5; face.position.set(ease(k) * .5, 1.2 - ease(k) * .32, 0); if (k > .3) hush(false); } };
  },
},
{
  id: 'fish', name: 'Umbrella for Fish', where: 'It Was 2 a.m.', dates: 'Spring – splash', stone: 'broken', tint: '#93a5bd',
  cause: 'The sea', epitaph: 'Kept off the rain. The rest was a problem.',
  verb: 'Pop the umbrella', again: 'Gone with the wind. Fish still wet.', gus: 'Lovely fish. Damp, but lovely.', tune: { up: 7, bpm: 205, type: 'sine' },
  relic: () => [part(new THREE.TorusGeometry(.13, .035, 7, 14, 3.4), '#9a6b52', { p: [.4, .55, .2], r: [0, 0, 0] }), part(cyl(.035, .035, .6, 8), '#e9dfd0', { p: [.53, .28, .2] })],
  make(api) {
    const g = group(), O = '#f27a4d', ey = eyes(.62, .23); ey.position.set(0, .22, .3);
    const tail = group(mesh(part(cone(.34, .55, 4), '#ffb15c', { r: [-1.57, 0, 0], p: [0, 0, -.25], s: [.35, 1, 1.2] }))); tail.position.z = -.62; const fin = [-1, 1].map((s) => { const f = group(mesh(part(ball(.2, 12), '#ffb15c', { s: [1.2, .25, .7], p: [s * .2, 0, 0] }))); f.position.set(s * .42, -.05, .05); return f; });
    const fish = group(mesh(part(ball(.6, 26), O, { s: [.86, .82, 1.15] }), part(ball(.5, 20), '#ffd9a8', { s: [.8, .7, 1.1], p: [0, -.13, .08] }), part(cone(.2, .4, 5), '#ffb15c', { p: [0, .58, -.1], r: [-.5, 0, 0], s: [.4, 1, 1.2] }), part(new THREE.TorusGeometry(.11, .045, 8, 14), '#c4524c', { p: [0, -.12, .68] })), ey, tail, ...fin);
    const ribs = 8, top = group(mesh(...Array.from({ length: ribs }, (_, i) => part(new THREE.SphereGeometry(1.05, 5, 8, i / ribs * 6.2832, 6.2832 / ribs, 0, 1.15), i % 2 ? '#fff3df' : '#4aa39a', { s: [1, .75, 1], dark: .15 })), ...Array.from({ length: ribs }, (_, i) => part(new THREE.SphereGeometry(1.03, 5, 8, i / ribs * 6.2832, 6.2832 / ribs, 0, 1.15).toNonIndexed().scale(1, 1, -1), i % 2 ? '#d9cbbd' : '#357b78', { s: [1, .74, 1] })), part(cone(.05, .2, 8), '#9a6b52', { p: [0, .86, 0] }))), um = group(mesh(part(cyl(.035, .035, 1.7, 8), '#e9dfd0', { p: [0, -.1, 0] })), top); um.position.set(.5, 1.75, .1); um.rotation.z = -.12;
    const bowl = mesh(part(cyl(1, 1.08, .1, 30), '#6fa9c9', { p: [0, .06, 0], dark: 0 })), rain = new THREE.InstancedMesh(part(cap(.018, .16), '#bfe3ff', { dark: 0 }), soft, 60), m = new THREE.Matrix4(), drops = Array.from({ length: 60 }, () => [R(1.5, -1.5), R(4), R(1.3, -1.3)]); rain.frustumCulled = false; const cloud = mesh(...[[0, 0, .55], [.55, -.05, .42], [-.6, -.04, .45], [.2, .2, .42]].map(([x, y, r]) => part(ball(r, 14), '#c9c6dc', { p: [x, y, 0], s: [1.2, .8, 1] }))); cloud.position.set(0, 4.4, 0);
    g.add(bowl, group(fish, um), rain, cloud); const pair = fish.parent; let open = 1, want = 1, hop = 0;
    return { g, eyes: ey, height: 3.4, poke() { want = want ? 0 : 1; hop = 1; sfx.splat(); sfx.squeak(); api.puff(fish, '#8fd0ee', 12); }, run(t, dt) { open += (want - open) * Math.min(1, dt * 14); if (!want && hop < .15) want = 1; top.scale.set(.2 + open * .8, 1.5 - open * .5, .2 + open * .8); hop *= Math.exp(-dt * 2.4); const j = abs(sin(t * 4.5)) * (.18 + hop * .9); fish.position.y = .72 + j; fish.rotation.z = sin(t * 9) * .22 + hop * 5; tail.rotation.y = sin(t * 19) * .7; fin.forEach((f, i) => (f.rotation.z = sin(t * 16) * (i ? .6 : -.6))); um.position.y = 1.8 + j * .6; drops.forEach((d, i) => { d[1] -= dt * 7; const lid = Math.hypot(d[0] - .5, d[2]) < open && d[1] < 2.4 - .3; if (d[1] < .1 || lid) { d[1] = 4.2; } m.makeTranslation(d[0], d[1], d[2]); rain.setMatrixAt(i, m); }); rain.instanceMatrix.needsUpdate = true; bowl.scale.setScalar(1 + sin(t * 9) * .03); }, die(k, dt, first) { if (first) { want = 1; top.scale.setScalar(1); sfx.ooh(); api.say('oh no'); } rain.visible = k < .2; cloud.scale.setScalar(Math.max(.01, 1 - k * 2)); const e = k * k; pair.position.set(e * 4, e * 9, -e * 3); pair.rotation.z = -sin(k * 9) * .4 * k - k * .5; fish.position.set(.45 * k, .72 + .1 * k, 0); tail.rotation.y = sin(k * 60) * .8; bowl.scale.setScalar(Math.max(.01, 1 - k)); } };
  },
},
{
  id: 'torch', name: 'The Solar-Powered Torch', where: 'It Was 2 a.m.', dates: 'Noon – sunset', stone: 'obelisk', tint: '#a79db2',
  cause: 'Night', epitaph: 'Worked perfectly. At noon.',
  verb: 'Lend it your lantern', again: 'Finally shone. Went blind.', gus: 'Bright idea. Not a bright torch.', tune: { up: -2, bpm: 170, type: 'triangle' },
  relic: () => [part(cyl(.16, .16, .36, 14), '#e6bf6b', { p: [.42, .14, .2], r: [1.2, 0, .5] }), part(cyl(.16, .16, .36, 14), '#e6bf6b', { p: [.75, .12, .42], r: [1.57, 0, 1.2] })],
  make(api) {
    const g = group(), Y = '#efb941', ls = legs('#47506e', .2, .34), ey = eyes(.44, .19); ey.position.set(0, 1.2, .4);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.5, 6, 32, 1, true).translate(0, 3, 0).rotateX(Math.PI).translate(0, 6, 0), new THREE.MeshBasicMaterial({ color: '#ffe3a0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })), halo = glow('#ffe3a0', 1, 0); beam.position.y = halo.position.y = 2.15;
    const hat = group(mesh(part(RB(1.15, .06, .75, .03), '#c8cfe0'), ...[0, 1, 2, 3, 4, 5].map((i) => part(RB(.33, .03, .31, .01, 1), '#3f63a8', { p: [(i % 3 - 1) * .37, .04, i > 2 ? .17 : -.17], dark: 0 })))); hat.position.set(0, 1.75, -.55); hat.rotation.x = -.75;
    const body = group(mesh(part(cyl(.32, .32, 1.2, 24), Y, { p: [0, 1, 0] }), part(cyl(.56, .33, .42, 28), Y, { p: [0, 1.8, 0] }), part(cyl(.6, .6, .12, 28), '#47506e', { p: [0, 2.05, 0] }), part(cyl(.5, .5, .04, 28), '#fff3cf', { p: [0, 2.12, 0], dark: 0 }), part(RB(.14, .26, .1, .04), '#d5564f', { p: [.34, 1.05, 0] }), part(cyl(.33, .33, .1, 24), '#47506e', { p: [0, .72, 0] })), ey, hat, beam, halo); g.add(...ls, body); let charge = 0;
    return { g, eyes: ey, height: 2.7, poke() { charge = Math.min(1.3, charge + .34); api.flash(1); sfx.zap(); api.say(charge > 1 ? 'I CAN SEE' : bubble(['more', 'a bit more', 'ooh', 'yes'])); }, run(t, dt) { charge = Math.max(0, charge - dt * .3 + (api.near() ? dt * .5 : 0)); const f = charge * (.8 + R(.2)); beam.material.opacity = f * .3; halo.material.opacity = clamp(f); halo.scale.setScalar(1 + f * 3); api.lamp('#ffe3a0', f * .9, 2.6); body.rotation.z = sin(t * 2) * (.05 + charge * .25); body.rotation.x = .12 - clamp(charge) * .12 + (charge < .15 ? .22 : 0); body.position.y = abs(sin(t * 6)) * .1 * (1 + charge * 2); walk(ls, t, 9, .2 + charge * .5); if (charge < .1 && t > 1.2 && t % 3 < dt) api.say(bubble(['so dark', 'is it noon yet?', 'hello?'])); }, die(k) { const f = k < .45 ? 1.6 + sin(k * 90) * .5 : k < .6 ? R(1) : 0; beam.material.opacity = f * .4; halo.material.opacity = clamp(f); halo.scale.setScalar(1 + f * 5); api.lamp('#ffe3a0', f * 1.2, 2.6); body.rotation.x = -ease(clamp(k * 2.4 - 1.3)) * 1.5; body.position.y = ease(clamp(k * 2.4 - 1.3)) * .3; } };
  },
},
{
  id: 'gym', name: 'The New Me', where: 'Gone By Monday', dates: '1 January – 3 January', stone: 'slab', tint: '#a4aab6',
  cause: 'Stairs', epitaph: 'Paid for twelve months. Remembered for three days.',
  verb: 'One more rep', again: 'Three reps. A personal best. Also the total.', gus: 'He waves at me every January.', tune: { up: 2, bpm: 230, type: 'sawtooth' },
  relic: () => [part(cyl(.2, .2, .13, 6), '#47506e', { p: [.32, .16, .25], r: [0, 0, 1.4] }), part(cyl(.2, .2, .13, 6), '#47506e', { p: [.72, .22, .25], r: [0, 0, 1.4] }), part(cyl(.05, .05, .4, 8), '#c8cfe0', { p: [.52, .19, .25], r: [0, 0, 1.4] })],
  make(api) {
    const g = group(), skin = '#f0a38a', ey = eyes(.46, .22); ey.position.set(0, .3, .46);
    const torso = group(mesh(part(RB(1.05, 1.05, .8, .36, 4), skin), part(RB(1.08, .17, .83, .08), '#e0574f', { p: [0, .3, 0], dark: 0 }), part(RB(1.02, .36, .82, .16), '#3f63a8', { p: [0, -.4, 0] }), part(cap(.03, .16), '#7c3d42', { p: [0, .02, .41], r: [0, 0, 1.57] }), part(ball(.09, 10), '#ef8a80', { p: [.36, .05, .37], s: [1, .7, .4] }), part(ball(.09, 10), '#ef8a80', { p: [-.36, .05, .37], s: [1, .7, .4] })), ey); ey.position.y = .16; torso.position.y = 1;
    const ls = legs(skin, .28, .3, '#fff3df'), arms = [-1, 1].map((s) => { const a = group(mesh(part(cap(.1, 1), skin, { p: [0, .5, 0] }))); a.position.set(s * .58, 1.1, .05); return a; });
    const bar = group(mesh(part(cyl(.045, .045, 2.9, 10), '#c8cfe0', { r: [0, 0, 1.57] }), ...[-1, 1].flatMap((s) => [part(cyl(.48, .48, .16, 26), '#47506e', { p: [s * 1.15, 0, 0], r: [0, 0, 1.57] }), part(cyl(.34, .34, .14, 26), '#e0574f', { p: [s * 1.32, 0, 0], r: [0, 0, 1.57] })]))); g.add(torso, ...ls, ...arms, bar); let lift = 0, reps = 0, up = 0, tired = 0;
    const pose = (y) => { bar.position.set(0, y, .3); arms.forEach((a, i) => { const s = i ? 1 : -1, dy = y - 1.1; a.scale.y = Math.max(.35, Math.hypot(dy, .25) / 1.1); a.rotation.z = -s * .22; a.rotation.x = dy > 0 ? .2 : Math.PI - .2; }); };
    return { g, eyes: ey, height: 2.8, get done() { return reps >= 3 && up <= 0; }, poke() { if (up <= 0 && reps < 3) { up = 1; reps++; sfx.boing(); api.say(['ONE', 'TWO', 'THR… nnngh'][reps - 1]); } }, run(t, dt) { up = Math.max(0, up - dt * (reps === 3 ? .45 : 1)); lift = up > 0 ? sin((1 - up) * Math.PI) : 0; tired = reps / 3; const sh = R(.06, -.06) * lift * (1 + reps); pose(.75 + lift * (1.75 - tired * .3)); bar.rotation.z = sh * 1.6; torso.position.y = 1 + sin(t * (5 + reps * 4)) * .04 - lift * .05 * reps; torso.scale.set(1 + lift * .1, 1 - lift * .1, 1); if (!up && !reps) { torso.rotation.z = sin(t * 6) * .25; } else torso.rotation.z = sh; walk(ls, t, 12, up ? .05 : .2); if (reps === 1 && !up && t % 2.4 < dt) api.say('looking good'); }, die(k, dt, first) { if (first) sfx.thud(); const e = ease(clamp(k * 2.2)); pose(.75 - e * .25); torso.rotation.x = e * 1.35; torso.rotation.z = 0; torso.position.set(0, 1 - e * .5, e * .15); ls.forEach((l) => (l.rotation.x = -e * 1.2)); bar.position.z = .3 + e * .75; bar.position.x = e * .2 + k * .9; bar.rotation.x = k * 5; arms.forEach((a, i) => { a.scale.y = .75; a.position.y = 1.1 - e * .7; a.rotation.z = (i ? -1 : 1) * (.2 + e * 1.2); }); } };
  },
},
{
  id: 'dough', name: 'Doughlores, a Sourdough Starter', where: 'Gone By Monday', dates: 'Day 1 – Day 9', stone: 'round', tint: '#b9a9a8',
  cause: 'A weekend away', epitaph: 'She only asked for flour. And a card, now and then.',
  verb: 'Feed her', again: 'Overfed. She went the way she rose.', gus: 'She’s been moved four times. She keeps rising.', tune: { up: -4, bpm: 165, type: 'sine' },
  relic: () => [part(cyl(.24, .24, .4, 18), '#c3d6de', { p: [.42, .2, .22], r: [.1, 0, .35] }), part(cyl(.26, .26, .09, 18), '#d5564f', { p: [.33, .42, .24], r: [.1, 0, .35] })],
  make(api) {
    const g = group(), D = '#f6dfb4', ey = eyes(.4, .19), jar = new THREE.Mesh(part(lathe([[0, 0], [.66, .02], [.74, .12], [.74, 1.05], [.6, 1.25], [.6, 1.42]]), '#bfe0ea', { dark: 0 }), soft); jar.renderOrder = 3;
    const rim = place(mesh(part(new THREE.TorusGeometry(.61, .06, 8, 30), '#d6edf2', { r: [1.57, 0, 0] })), 0, 1.42, 0), fill = mesh(part(cyl(.66, .62, 1, 28), D, { p: [0, .5, 0] })), lid = mesh(part(cyl(.68, .68, .18, 28), '#d5564f')), label = plate(.95, .5, 300, (c, W, H) => { c.fillStyle = '#fff7ec'; c.beginPath(); c.roundRect(3, 3, W - 6, H - 6, 16); c.fill(); c.fillStyle = '#2b2740'; c.font = '48px Caprasimo'; c.fillText('Doughlores', W / 2, 62); c.font = '600 28px Figtree'; c.fillText('do not throw away', W / 2, 112); }); label.position.set(0, .45, .77);
    const lumps = Array.from({ length: 9 }, (_, i) => { const m = mesh(part(ball(.5, 20), D, { dark: .2 })); const a = i * 2.4; m.userData = { x: i ? sin(a) * .55 : 0, y: i ? .15 + (i % 3) * .22 : .35, z: i ? Math.cos(a) * .45 - .32 : .1, r: i ? R(.8, .55) : 1.15, p: R(6) }; return m; }), mouth = mesh(part(ball(.13, 14), '#7c3d42', { s: [1.2, .8, .3] })); g.add(fill, jar, rim, lid, label, ...lumps, ey, mouth); let size = .3, vis = .3, v = 0;
    const show = (t, s) => { fill.scale.y = .95 + Math.min(.4, s * .3); for (const m of lumps) { const u = m.userData, w = 1 + sin(t * 5 + u.p) * .07; m.position.set(u.x * s * 1.25, 1.32 + u.y * s * 1.3, u.z * s * 1.25); m.scale.set(u.r * s * w * 1.1, u.r * s / w, u.r * s * w * 1.1); } const top = lumps[0]; ey.position.set(0, top.position.y + .16 * s, lumps[0].position.z + .52 * s * 1.15 + .02); mouth.position.set(0, ey.position.y - .24 - .08 * s, ey.position.z + .02); ey.scale.setScalar(.75 + s * .35); mouth.scale.setScalar(.7 + s * .5 + abs(v) * .03); };
    return { g, eyes: ey, get height() { return 1.8 + vis * 1.2; }, poke() { size = Math.min(2.7, size + .34); v += 2.5; sfx.bubble(); api.puff(lumps[0], '#fffdf5', 10); if (size > 1.4 && Math.random() < .5) api.say(bubble(['more', 'MORE', 'is that rye?'])); }, run(t, dt) { size = Math.min(2.7, size + dt * .07); v += ((size - vis) * 90 - v * 9) * dt; vis += v * dt; show(t, vis); lid.position.set(.05, 1.55 + vis * 1.75, .1); lid.rotation.z = sin(t * 4) * .2; }, die(k, dt, first) { if (k < .35) show(k * 40, vis * (1 + k * 1.2)); else if (!this.pop) { this.pop = 1; sfx.splat(); sfx.thud(); api.puff(lumps[0], D, 40); for (let i = 0; i < 22; i++) api.lob(lumps[0].getWorldPosition(new THREE.Vector3()), new THREE.Vector3(R(6, -6), R(8, 3), R(6, -6)), D, R(.25, .1)); } else { const e = clamp((k - .35) * 4); vis += (.12 - vis) * Math.min(1, dt * 14); show(0, vis); ey.scale.y = .2; lid.position.set(1.2 * e, Math.max(.1, 3 - e * 3.2 + sin(e * 3) * 1.2), .6 * e); lid.rotation.x = e * 9; } } };
  },
},
{
  id: 'novel', name: 'The Great Novel', where: 'Nearly Finished', dates: 'Chapter One – Chapter One', stone: 'wide', tint: '#aa9fae',
  cause: 'A cup of tea', epitaph: 'Fourteen years in the making. One sentence in the end.',
  verb: 'Suggest a better opening', again: 'Finished the sentence. It was the wrong sentence.', gus: 'I’m in it, you know. I get cut.', tune: { up: 0, bpm: 175, type: 'triangle' },
  relic: () => [part(cyl(.18, .22, .28, 14), '#3b3f66', { p: [.4, .14, .22] }), part(cone(.09, .9, 6), '#fff3df', { p: [.52, .62, .22], r: [0, 0, -.35], s: [1, 1, .3] })],
  make(api) {
    const L = ['It was a dark and stormy night.', 'It was a night.', 'Was it a night?', 'Night, it was.', 'The night was wet. No. Moist. No.', 'Call me Kevin.', 'It was the best of times. That was it.', 'Chapter One. See Chapter Two.', 'The butler did it. Hello, I’m the butler.', 'Dear reader, how are you?'];
    const g = group(), ls = legs('#3b3f66', .4, .3), ey = eyes(.5, .21); let line = 0, chars = 0, n = 0, drawn = '';
    const page = (s) => { const u = group(mesh(part(RB(1.25, 1.65, .09, .04), '#8c3f4d', { p: [s * .62, 0, -.1] }), part(RB(1.13, 1.52, .13, .04), '#fff6e6', { p: [s * .58, 0, 0], dark: .08 }))); return u; }, l = page(-1), r = page(1);
    const text = plate(1.05, 1.4, 420, () => {}); text.position.set(.58, 0, .075); r.add(text); const left = plate(1.05, .7, 420, (c, W, H) => { c.fillStyle = '#2b2740'; c.font = '46px Caprasimo'; wrap(c, 'The Great Novel', W / 2, 90, 300, 50); c.font = '600 26px Figtree'; c.fillText('Draft 4,016', W / 2, 190); }); left.position.set(-.58, -.32, .075); l.add(left, ey); ey.position.set(-.58, .4, .12);
    const quill = group(mesh(part(cone(.13, 1.05, 8), '#8fd0c8', { p: [0, .62, 0], s: [1, 1, .25] }), part(cyl(.02, .012, .3, 6), '#2b2740', { p: [0, .03, 0] }))), book = group(l, r, quill); book.position.y = 1.35; g.add(...ls, book); const mug = place(group(mesh(part(cyl(.32, .27, .56, 22), '#4aa39a', { p: [0, .28, 0] }), part(cyl(.27, .27, .03, 22), '#7a4a35', { p: [0, .56, 0], dark: 0 }), part(new THREE.TorusGeometry(.17, .05, 8, 16), '#4aa39a', { p: [.36, .3, 0] }))), 1.1, -1, .5); g.add(mug);
    const write = () => { const s = L[line % L.length].slice(0, chars), key = line + ':' + (chars | 0); if (key === drawn) return; drawn = key; text.redraw((c, W, H) => { c.fillStyle = '#2b2740'; c.font = '700 25px Figtree'; const from = Math.max(0, line - 3); for (let i = from; i < line; i++) { const y = 60 + (i - from) * 108; c.globalAlpha = .65; const k = wrap(c, L[i % L.length], W / 2, y, W - 60, 29); c.strokeStyle = '#d5564f'; c.lineWidth = 5; c.globalAlpha = .9; for (let j = 0; j < k; j++) { c.beginPath(); c.moveTo(40, y + (j - (k - 1) / 2) * 29 + 4); c.lineTo(W - 40, y + (j - (k - 1) / 2) * 29 - 3); c.stroke(); } } c.globalAlpha = 1; c.font = '38px Caprasimo'; wrap(c, s, W / 2, 75 + Math.min(line, 3) * 108 + 40, W - 40, 42); }); };
    return { g, eyes: ey, height: 2.9, poke() { line++; chars = 0; sfx.scratch(); api.puff(quill, '#2b2740', 5); }, run(t, dt) { const full = L[line % L.length].length; if (chars < full) { const o = chars | 0; chars = Math.min(full, chars + dt * 26); if ((chars | 0) > o && (chars | 0) % 2) sfx.tick(); } write(); const w = .28 + sin(t * 3) * .05; l.rotation.y = w; r.rotation.y = -w; quill.position.set(.5 + (chars * .13 % 1) * .7, .02 - Math.min(line, 3) * .3 + sin(t * 30) * .03, .3); quill.rotation.set(.35, 0, -.5 + sin(t * 24) * .12); book.position.y = 1.35 + abs(sin(t * 5)) * .1; book.rotation.x = -.12; walk(ls, t, 10, .3); }, die(k, dt, first) { if (first) api.say('tea first'); const e = ease(clamp(k * 1.8)); mug.position.y = -1 + e * 1; const c = ease(clamp(k * 3 - 1)); l.rotation.y = .28 + c * 1.28; r.rotation.y = -.28 - c * 1.28; if (k > .62 && !this.shut) { this.shut = 1; sfx.thud(); } ls.forEach((x) => (x.rotation.x = -c * 1.4)); book.position.y = 1.35 - c * .4; quill.position.y -= dt * 2; } };
  },
},
{
  id: 'chair', name: 'The Standing Chair', where: 'Nearly Finished', dates: 'Stood 2 years, sat once', stone: 'tall', tint: '#9fa8bb',
  cause: 'Exhaustion', epitaph: 'It stood up so that you didn’t have to.',
  verb: 'Try to sit down', again: 'Finally sat down. On itself.', gus: 'I’ve never sat in it either. I’m vapour.', tune: { up: 4, bpm: 225, type: 'square' },
  relic: () => [part(cap(.05, .6), '#b0704f', { p: [.35, .3, .2], r: [0, 0, .25] }), part(cap(.05, .5), '#b0704f', { p: [.68, .24, .3], r: [.3, 0, -.4] })],
  make(api) {
    const g = group(), W = '#c07a50', ey = eyes(.44, .2), seat = group(mesh(part(RB(1.15, .16, 1.05, .07), W), part(RB(1, .16, .9, .08), '#e0574f', { p: [0, .1, .02] }), ...[-1, 1].map((s) => part(cap(.07, 1.15), W, { p: [s * .5, .68, -.45], r: [-.1, 0, 0] })), part(RB(1.05, .34, .12, .06), W, { p: [0, 1.22, -.52], r: [-.1, 0, 0] }), part(RB(1.02, .16, .1, .05), W, { p: [0, .72, -.46], r: [-.1, 0, 0] })), ey); ey.position.set(0, 1.24, -.38);
    const lg = [[-.45, .38], [.45, .38], [-.45, -.4], [.45, -.4]].map(([x, z]) => { const l = group(mesh(part(cap(.065, .75), W, { p: [0, -.42, 0] }), part(RB(.2, .13, .32, .06), '#fff3df', { p: [0, -.86, .06] }), part(cyl(.08, .08, .12, 10), '#4aa39a', { p: [0, -.72, 0] }))); l.position.set(x, -.02, z); seat.add(l); return l; }); g.add(seat); let tx = 0, x = 0, run = 0, stand = 0, n = 0;
    return { g, eyes: ey, height: 2.7, poke() { const s = x > 0 ? -1 : 1; tx = s * R(2, 1); run = 1; n++; sfx.squeak(); sfx.boing(); api.say(bubble(['no', 'nope', 'busy', 'taken', 'don’t you dare', 'I’m standing'])); api.puff(seat, '#b9a6ad', 6); }, run(t, dt) { run = Math.max(0, run - dt * .9); const d = tx - x; x += d * Math.min(1, dt * 5); stand += ((run > .1 ? 1 : 0) - stand) * Math.min(1, dt * 9); g.position.x = x; g.rotation.y = clamp(abs(d)) * Math.sign(d) * .9; seat.position.y = 1 + abs(sin(t * (6 + run * 14))) * (.07 + run * .3) + stand * .25; seat.rotation.x = -stand * .5; seat.rotation.z = sin(t * 5) * .06; lg.forEach((l, i) => (l.rotation.x = stand * (i < 2 ? -.9 : .5) + sin(t * (9 + run * 16) + (i % 3 ? 0 : 3.14)) * (.15 + run * .8))); }, die(k, dt, first) { if (first) api.say('…just for a second'); const e = ease(clamp(k * 1.7)); x += (0 - x) * Math.min(1, dt * 6); g.position.x = x; seat.rotation.set(0, 0, 0); seat.position.y = 1 - e * .68; lg.forEach((l, i) => { l.rotation.x = i < 2 ? -e * 1.5 : e * 1.5; }); ey.scale.y = Math.max(.12, 1 - e * 1.1); if (e > .95 && !this.sat) { this.sat = 1; sfx.thud(); } } };
  },
},
];

// Whatever the visitor buried comes back as... something. Shape, legs and hat all come from the name.
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
export function visitorIdea(name, cause, words) {
  const h = hash(name + cause), pick = (a, k) => a[(h >>> k) % a.length];
  return {
    id: 'yours', name, where: 'Fresh Plots', dates: 'Recently – more recently', stone: pick(['round', 'tall', 'wide', 'slab', 'obelisk', 'broken'], 3), tint: pick(['#a99fc0', '#93a5bd', '#b9a9a8', '#a4aab6'], 6), cause, epitaph: words || 'No comment was given.',
    verb: pick(['Encourage it', 'Believe in it', 'Give it funding', 'Clap politely'], 9), again: 'It meant well. Whatever it was.', gus: 'So that’s what that was.', tune: { up: pick([-3, 0, 2, 5], 5), bpm: 200, type: pick(['square', 'triangle', 'sawtooth'], 8) },
    relic: () => [part(cone(.05, .5, 6), '#6fa77a', { p: [.4, .25, .3] }), ...[0, 1, 2, 3, 4].map((i) => part(ball(.09, 8), '#f2a0b4', { p: [.4 + sin(i * 1.257) * .12, .52 + Math.cos(i * 1.257) * .12, .32] })), part(ball(.08, 8), '#ffd36b', { p: [.4, .52, .36] })],
    make(api) {
      const c = pick(['#7fc4b4', '#f08c7a', '#e6bf6b', '#a58be0', '#7fb0e0', '#f2a0b4'], 2), d = pick(['#e0574f', '#3f63a8', '#4aa39a', '#efb941'], 11), g = group(), n = 2 + h % 3, ey = eyes(.42, .2);
      const shape = pick([() => ball(.62), () => RB(1.1, 1.1, 1, .3, 4), () => cap(.45, .6), () => cone(.75, 1.4), () => new THREE.IcosahedronGeometry(.72, 0), () => new THREE.TorusGeometry(.5, .26, 14, 30)], 4)(), ls = Array.from({ length: n }, (_, i) => { const l = legs(d, 0, .4)[0]; l.position.x = (i - (n - 1) / 2) * .36; return l; });
      const hat = pick([() => [part(cone(.3, .6), d), part(ball(.09, 8), '#fff3df', { p: [0, .32, 0] })], () => [part(cyl(.27, .27, .4), d), part(cyl(.45, .45, .06), d, { p: [0, -.2, 0] })], () => [part(RB(.2, .3, .2, .04), '#e9dfd0', { p: [0, -.1, 0] }), part(ball(.25), '#ffe08a', { p: [0, .2, 0], dark: 0 })], () => [0, 1, 2].map((i) => part(cone(.1, .5, 8), d, { p: [(i - 1) * .22, 0, 0], r: [0, 0, (1 - i) * .4] }))], 13)();
      const arms = [-1, 1].map((s) => { const a = group(mesh(part(cap(.07, .5), c, { p: [0, .3, 0] }), part(ball(.13, 10), '#fff3df', { p: [0, .65, 0] }))); a.position.set(s * .6, 1.2, 0); return a; }), body = group(mesh(part(shape, c)), place(mesh(...hat), 0, .92, 0), ey, mesh(part(ball(.12, 12), '#7c3d42', { p: [0, -.2, .62], s: [1.3, .7, .3] }))); ey.position.set(0, .12, .62); body.position.y = 1.2; g.add(body, ...ls, ...arms); let hop = 0;
      return { g, eyes: ey, height: 2.7, poke() { hop = 1; sfx.boing(); api.say(bubble([words || 'hello?', name + '!', 'I’m back!', 'did we launch?'])); api.puff(body, d, 10); }, run(t, dt) { hop *= Math.exp(-dt * 3); const j = abs(sin(t * 7)) * (.12 + hop); body.position.y = 1.2 + j; body.rotation.y = hop * 7; body.rotation.z = sin(t * 7) * .15; ls.forEach((l) => (l.position.y = .52 + j)); walk(ls, t, 14, .6); arms.forEach((a, i) => { a.position.y = 1.2 + j; a.rotation.z = (i ? -1 : 1) * (.8 + sin(t * 13) * .5); }); g.position.x = sin(t * 1.4) * .5; }, die(k, dt, first) { if (first) { sfx.ooh(); api.say('worth it'); } const e = ease(k); body.scale.set(1 + e * .5, Math.max(.08, 1 - e), 1 + e * .5); body.position.y = 1.2 - e * 1.1; ls.forEach((l) => l.scale.setScalar(Math.max(.05, 1 - e))); arms.forEach((a) => { a.position.y = 1.2 - e * 1.1; a.rotation.z *= .96; }); } };
    },
  };
}
export const CAUSES = ['It was Tuesday', 'Someone asked how', 'Too many meetings', 'It already existed', 'Mum said no', 'I bought the domain, then rested', 'Got a dog', 'Ran out of snacks'];

// The keeper: a ghost with a shovel, a lantern and opinions.
export function makeGus() {
  const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push([Math.sqrt(1 - k * k) * .42 + (1 - k) * .16, k * 1.3]); }
  const sheet = lathe(pts, 32), P = sheet.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getX(i), P.getZ(i)), k = 1 + sin(a * 6) * .13 * clamp(1 - y); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } sheet.computeVertexNormals();
  const ey = eyes(.3, .13); ey.position.set(0, .92, .4);
  const shovel = group(mesh(part(cyl(.03, .03, 1.2, 8), '#9a6b52', { p: [0, .6, 0] }), part(RB(.26, .34, .05, .05), '#8d94ac', { p: [0, -.08, 0] }), part(RB(.26, .06, .06, .03), '#9a6b52', { p: [0, 1.2, 0] }))); shovel.position.set(.55, .25, .15); shovel.rotation.z = -.15;
  const lamp = place(group(mesh(part(cyl(.1, .1, .2, 10), '#ffd48a', { dark: 0 }), part(cone(.15, .12, 10), '#3e4058', { p: [0, .16, 0] }), part(cyl(.12, .12, .05, 10), '#3e4058', { p: [0, -.12, 0] })), glow('#ffb060', 1.3, .7)), -.55, .62, .2);
  const g = group(mesh(part(sheet, '#f3eefb', { dark: .22 }), part(cyl(.2, .22, .3, 18), '#3b3f66', { p: [.05, 1.42, 0], r: [0, 0, -.14] }), part(cyl(.36, .36, .05, 20), '#3b3f66', { p: [.03, 1.27, 0], r: [0, 0, -.14] }), part(ball(.05, 8), '#7c3d42', { p: [0, .74, .47], s: [1.2, 1.5, .4] })), ey, shovel, lamp); g.eyes = ey; g.shovel = shovel; return g;
}
