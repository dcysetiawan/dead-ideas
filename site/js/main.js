import * as THREE from 'three';
import { U, LAMPS, part, mesh, group, solid, plate, wrap, glow } from './mat.js';
import { makeLand, makeSky, height, SLOTS, RB } from './land.js';
import { IDEAS, CAUSES, visitorIdea, makeGus } from './ideas.js';
import * as au from './audio.js';
const { sfx } = au, $ = (s) => document.querySelector(s), store = { get(k) { try { return JSON.parse(localStorage.getItem('cem-' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('cem-' + k, JSON.stringify(v)); } catch {} } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2;

try { await Promise.race([Promise.all(['40px Caprasimo', '600 20px Figtree', '700 20px Figtree'].map((f) => document.fonts.load(f, 'Ab'))), new Promise((r) => setTimeout(r, 4000))]); } catch {}

let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { loader.fail('This hill needs 3D graphics (WebGL), and this browser has them switched off. Try another browser.'); throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const breathe = () => new Promise((r) => setTimeout(r, 40)); loader.set(.76); await breathe();
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .5, 160), sky = makeSky(scene), land = makeLand(scene);
scene.add(new THREE.HemisphereLight('#a9b8ee', '#8a5f7c', 1.5));
const moon = new THREE.DirectionalLight('#cbd6ff', 2.1); moon.position.set(14, 19, -5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .04; moon.shadow.radius = 4; scene.add(moon);

loader.set(.88); await breathe();
// Lamps ---------------------------------------------------------------------
const lamp = (i, x, y, z, w, c) => { U.uLP.value[i].set(x, y, z, w); if (c) U.uLC.value[i].set(c); };
const L = { hand: 11, spark: 12, gus: 13, chapel: 14, mole: 15 };
{ const a = 337 / 360 * TAU; lamp(L.chapel, Math.sin(a) * 2.5, height(0, 0) + 1, Math.cos(a) * 2.5, 1.1, '#ffb060'); const m = land.userData.mole; lamp(L.mole, m.x, m.y, m.z, 1.5, '#ffb060'); }

// Graves ----------------------------------------------------------------------
function stoneShape(kind) {
  const s = new THREE.Shape(), box = { tall: [.56, 2], round: [.68, 1.6], wide: [.86, 1.35], slab: [.72, 1.6], broken: [.72, 1.55], obelisk: [.62, 2.1] }[kind], [w, h] = box;
  s.moveTo(-w, 0); s.lineTo(w, 0);
  if (kind === 'round') { s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, Math.PI); }
  else if (kind === 'tall') { s.lineTo(w, h - .5); s.quadraticCurveTo(w, h - .12, 0, h); s.quadraticCurveTo(-w, h - .12, -w, h - .5); }
  else if (kind === 'wide') { s.lineTo(w, h - .28); s.quadraticCurveTo(w * .7, h - .26, w * .62, h - .06); s.quadraticCurveTo(0, h + .16, -w * .62, h - .06); s.quadraticCurveTo(-w * .7, h - .26, -w, h - .28); }
  else if (kind === 'slab') { s.lineTo(w, h - .2); s.lineTo(w - .2, h); s.lineTo(-w + .2, h); s.lineTo(-w, h - .2); }
  else if (kind === 'broken') { s.lineTo(w, h - .1); s.lineTo(w * .45, h - .02); s.lineTo(w * .2, h - .22); s.lineTo(-w * .15, h - .12); s.lineTo(-w * .4, h - .36); s.lineTo(-w, h - .3); }
  else { s.lineTo(w * .8, h - .3); s.lineTo(0, h); s.lineTo(-w * .8, h - .3); }
  s.closePath(); return { geo: new THREE.ExtrudeGeometry(s, { depth: .24, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 16 }), w, h };
}
const graves = [], hits = [], hitMat = new THREE.MeshBasicMaterial({ visible: false });
const revived = store.get('revived') || {};
function buildGrave(i, idea) {
  const s = SLOTS[i], old = graves[i]; if (old) { scene.remove(old.g); hits.splice(hits.indexOf(old.hit), 1); }
  const g = group(); g.position.set(s.x, s.y, s.z); g.rotation.y = s.a; const G = { i, idea, g, s, state: 'rest', t: 0, shake: 0 };
  const mound = new THREE.SphereGeometry(1, 22, 12, 0, TAU, 0, 1.6); const moundM = G.mound = mesh(part(mound, '#7a5a5e', { s: [.78, .26, 1.12], p: [0, -.02, .72] })); g.add(moundM);
  const st = stoneShape(idea ? idea.stone : 'slab'), stone = G.stone = group(mesh(part(st.geo, idea ? idea.tint : '#9a93a8', { p: [0, 0, -.12], dark: .4 }), part(RB(st.w * 2 + .45, .2, .62, .06), '#8d86a0', { p: [0, .05, 0] }))); stone.position.set(0, .02, -.78); stone.rotation.z = Math.sin(i * 5.3) * .055; stone.rotation.x = -.05; g.add(stone);
  if (idea) {
    const p = plate(st.w * 1.96, st.w * 1.96 * .8, 460, (c, W, H) => { const ink = (y0, f) => { c.fillStyle = 'rgba(255,255,255,.4)'; f(y0 + 2.5); c.fillStyle = '#322a45'; f(y0); }; c.font = '74px Caprasimo'; let size = 74; const words = idea.name; const count = () => { let l = '', k = 1; for (const w of words.split(' ')) { const n = l ? l + ' ' + w : w; if (c.measureText(n).width > W - 16 && l) { k++; l = w; } else l = n; } return k; }; while (size > 26 && (count() * size > 235 || words.split(' ').some((w) => c.measureText(w).width > W - 16))) c.font = `${--size}px Caprasimo`; ink(H * .42, (y) => wrap(c, words, W / 2, y, W - 16, size * 1)); c.font = '700 25px Figtree'; ink(H * .88, (y) => { const k = Math.min(1, (W - 30) / c.measureText(idea.dates).width); c.font = `700 ${25 * k}px Figtree`; c.fillText(idea.dates, W / 2, y); }); });
    p.position.set(0, { tall: 1.1, obelisk: 1.05, broken: .68, wide: .78 }[idea.stone] || .9, .178); stone.add(p); g.add(mesh(...idea.relic()));
  } else {
    const hole = mesh(part(RB(1.1, .06, 1.6, .03), '#241d30', { p: [0, .04, .8], dark: 0 }), ...[[-.72, .1, .8, .4, .3, 2], [.72, .1, .8, .4, .3, 2]].map(([x, y, z, w, h, d]) => part(RB(w, h, d, .14), '#7a5a5e', { p: [x, y, z] }))); moundM.visible = false; const p = plate(1.35, .8, 380, (c, W, H) => { c.fillStyle = '#322a45'; c.font = '56px Caprasimo'; wrap(c, 'Your idea here', W / 2, H / 2, W - 60, 60); }); p.position.set(0, .85, .178); stone.add(p); g.add(hole);
  }
  // the lamp that lights for good once somebody has visited
  g.add(mesh(part(new THREE.CylinderGeometry(.035, .05, .95, 7), '#3e4058', { p: [-1.12, .45, -.1] }), part(RB(.24, .05, .24, .02), '#3e4058', { p: [-1.12, .94, -.1] }), part(new THREE.ConeGeometry(.2, .16, 4), '#3e4058', { p: [-1.12, 1.27, -.1], r: [0, .785, 0] })));
  const flame = G.flame = group(mesh(part(RB(.16, .22, .16, .04), '#ffd48a', { p: [0, 0, 0], dark: 0 })), glow('#ffac52', 2.1, .75)); flame.position.set(-1.12, 1.07, -.1); g.add(flame);
  const wisp = G.wisp = glow(idea ? '#a9ffd8' : '#ffd0e0', .75, .75); g.add(wisp); G.lampAt = g.localToWorld ? (g.updateMatrixWorld(true), g.localToWorld(new THREE.Vector3(-.95, 1.15, .25))) : null; G.warm = 0;
  const hit = G.hit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 3), hitMat); hit.position.set(-.1, 1.1, .1); hit.userData.i = i; g.add(hit); hits.push(hit); scene.add(g); graves[i] = G; return G;
}
IDEAS.forEach((x, i) => buildGrave(i, x)); buildGrave(10, null);

loader.set(.95); await breathe();

// Bits that fly ----------------------------------------------------------------
const NB = 420, bits = new THREE.InstancedMesh(part(new THREE.IcosahedronGeometry(1, 1), '#ffffff', { dark: .15 }), solid, NB), B = Array.from({ length: NB }, () => ({ life: 0, p: new THREE.Vector3(0, -50, 0), v: new THREE.Vector3(), s: .1, splat: 0, max: 1, flat: 0 })); let bi = 0; const col = new THREE.Color(), M4 = new THREE.Matrix4(), QI = new THREE.Quaternion(), SV = new THREE.Vector3();
bits.frustumCulled = false; bits.castShadow = true; for (let i = 0; i < NB; i++) { bits.setColorAt(i, col.set('#fff')); bits.setMatrixAt(i, M4.makeScale(0, 0, 0)); } scene.add(bits);
function bit(p, v, color, s, life, splat) { const i = bi++ % NB, b = B[i]; b.p.copy(p); b.v.copy(v); b.s = s; b.life = b.max = life; b.splat = splat; b.flat = 0; bits.setColorAt(i, col.set(color)); bits.instanceColor.needsUpdate = true; }
const rr = (a) => (Math.random() * 2 - 1) * a, V = (x, y, z) => new THREE.Vector3(x, y, z);
function puff(at, color, n, sp = 2.6) { const p = at.isVector3 ? at : at.getWorldPosition(V()); for (let i = 0; i < n; i++) bit(p.clone().add(V(rr(.4), rr(.3), rr(.4))), V(rr(sp), 1 + Math.random() * sp * 1.4, rr(sp)), color, .05 + Math.random() * .08, .9 + Math.random() * .7, 0); }
function moveBits(dt) { B.forEach((b, i) => { if (b.life <= 0) return; b.life -= dt; if (!b.flat) { b.v.y -= 13 * dt; b.p.addScaledVector(b.v, dt); const r = Math.hypot(b.p.x, b.p.z), h = r < 12.7 ? height(b.p.x, b.p.z) : -99; if (b.p.y < h) { if (b.splat) { b.flat = 1; b.p.y = h; b.life = b.max = 9; if (b.s > .14 && Math.random() < .5) sfx.splat(); } else { b.p.y = h; b.v.set(b.v.x * .5, -b.v.y * .3, b.v.z * .5); } } } const k = b.life <= 0 ? 0 : Math.min(1, b.life / b.max * 4) * b.s; SV.set(b.flat ? k * 1.9 : k, b.flat ? k * .25 : k, b.flat ? k * 1.9 : k); bits.setMatrixAt(i, M4.compose(b.p, QI, SV)); }); bits.instanceMatrix.needsUpdate = true; }

// Camera -----------------------------------------------------------------------
const home = { th: .16, ph: 1.0, d: 34, x: 0, y: -1.1, z: 0, ox: 0, oy: 0 }, now = { ...home, th: -.9, d: 58, ph: .8 }, want = { ...home }; let W = 1, H = 1, port = false, ratio = Math.min(2, devicePixelRatio);
const ptr = { x: 0, y: 0, on: false, touch: false }, hand = V(0, -50, 0); let mode = 'intro', cur = null, spin = 0;
function size() { W = innerWidth; H = innerHeight; port = W / H < .85; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); renderer.getDrawingBufferSize(U.uRes.value); cam.aspect = W / H; const hv = Math.atan(Math.tan(16 * Math.PI / 180) * cam.aspect); home.d = Math.max(38, 14.6 / Math.tan(hv)); home.ph = port ? .74 : 1.0; frame(); }
function frame() { // where the camera would like to be
  const wide = W > 760, c = $('#card'), cw = c.hidden ? 0 : c.offsetWidth, ch = c.hidden ? 0 : c.offsetHeight;
  if (cur && mode !== 'intro') { const s = cur.s, h = cur.body ? cur.body.height : 1.9, alive = cur.state === 'alive' || cur.state === 'rise' || cur.state === 'fall'; let th = s.a + .32; th += Math.round((want.th - th) / TAU) * TAU; if (cur.fresh) { want.th = th; want.ph = 1.22; cur.fresh = false; } want.x = s.x + Math.sin(s.a) * .2; want.z = s.z + Math.cos(s.a) * .2; want.y = s.y + (alive ? Math.max(1.35, h * .5) : 1); want.d = (alive ? 8.2 + Math.max(0, h - 2) * 1.75 : 7.6) * (port ? 1.35 : 1); want.ox = wide ? cw / 2 : 0; want.oy = alive ? Math.min(110, H * .1) : wide ? 0 : ch / 2; }
  else { want.x = home.x; want.y = home.y; want.z = home.z; want.d = home.d * (mode === 'intro' ? (W > 900 ? Math.max(1, 2.15 / cam.aspect) : 1.12) : port ? .84 : 1); want.ox = mode === 'intro' && W > 900 ? -W * .215 : 0; want.oy = mode === 'intro' && W <= 900 ? -H * .17 : 0; }
}
// The opening: we fall through the grave, come out underneath, and swing up over the edge as the cemetery wakes.
const FLIGHT = 5.4, opening = { t: -1, speed: 1, sunk: 0, from: null, popped: 0 }, glide = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
function fly(dt) {
  opening.from ??= { th: want.th + 1.3, ph: 1.6, d: port ? 27 : 22, x: 0, y: -3.7, z: 0, ox: 0, oy: 0 }; opening.t += dt * opening.speed; const q = Math.min(1, opening.t / FLIGHT), turn = glide(-.35, .95, q), k = glide(.2, 1, q), late = glide(.38, 1, q), f = opening.from; opening.sunk = 1 - glide(.45, 1, q);
  for (const n in now) now[n] = f[n] + (want[n] - f[n]) * (n === 'th' ? turn : n === 'd' || n === 'ox' || n === 'oy' ? late : k); U.uClear.value = opening.sunk; lamp(L.spark, Math.sin(now.th - .25) * 15.5, -2.6, Math.cos(now.th - .25) * 15.5, opening.sunk * 5, '#ffb868');
  graves.forEach((g, i) => { const u = clamp((q - .5 - i * .032) / .13), o = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; g.g.position.y = g.s.y - 2.9 * (1 - o); if (u > 0 && opening.popped <= i) { opening.popped = i + 1; puff(V(g.s.x, g.s.y + .2, g.s.z), '#7a5a5e', 14, 3.2); } });
  U.uLP.value[L.chapel].w = 1.1 * (q < .55 ? 0 : q < .72 ? +(Math.sin(q * 190) > 0) * .8 : 1); if (q >= 1) endOpening();
}
function endOpening() { opening.t = -1; opening.sunk = U.uClear.value = 0; lamp(L.spark, 0, -99, 0, 0); for (const g of graves) g.g.position.y = g.s.y; U.uLP.value[L.chapel].w = 1.1; document.body.classList.remove('opening'); }
const hurry = () => { if (opening.t > .3) opening.speed = 4; }; addEventListener('pointerdown', hurry); addEventListener('keydown', hurry);
function moveCam(dt) { frame(); const k = 1 - Math.exp(-dt * (mode === 'intro' ? 1.5 : 3.2)); if (mode === 'intro' && !calm) want.th += dt * .06; else if (!drag.on) { want.th += spin * dt; spin *= Math.exp(-dt * 3); } want.ph = clamp(want.ph, .35, 1.42); if (opening.t >= 0) fly(dt); else for (const q in now) now[q] += (want[q] - now[q]) * k; const zoom = cur ? 1 : zoomBy; const d = now.d * zoom, s = Math.sin(now.ph); cam.position.set(now.x + Math.sin(now.th) * s * d, now.y + Math.cos(now.ph) * d, now.z + Math.cos(now.th) * s * d); const cr = Math.hypot(cam.position.x, cam.position.z); if (cr < 13) cam.position.y = Math.max(cam.position.y, height(cam.position.x, cam.position.z) + .7); cam.lookAt(now.x, now.y, now.z); cam.setViewOffset(W, H, now.ox, now.oy, W, H); sky.userData.moon.set((port ? .76 : .83) + Math.sin(now.th) * .06, port && mode === 'intro' ? .6 : port ? .8 : .85 - (now.ph - 1) * .12); sky.userData.moon.y -= opening.sunk * .75; }
let zoomBy = 1;

// Input ------------------------------------------------------------------------
const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), cv = $('#view'), drag = { on: false, moved: 0, pts: new Map(), gap: 0 };
const aim = (x, y) => { ray.setFromCamera(nd.set(x / W * 2 - 1, 1 - y / H * 2), cam); };
const pick = (x, y) => { aim(x, y); const h = ray.intersectObjects(hits)[0]; return h ? graves[h.object.userData.i] : null; };
cv.addEventListener('pointerdown', (e) => { drag.pts.set(e.pointerId, [e.clientX, e.clientY]); drag.on = true; if (drag.pts.size === 1) drag.moved = 0; drag.gap = 0; ptr.touch = e.pointerType !== 'mouse'; Object.assign(ptr, { x: e.clientX, y: e.clientY, on: true }); try { cv.setPointerCapture(e.pointerId); } catch {} });
addEventListener('pointermove', (e) => { Object.assign(ptr, { x: e.clientX, y: e.clientY, on: true, touch: e.pointerType !== 'mouse' }); const p = drag.pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy); if (mode === 'intro') return;
  if (drag.pts.size === 2) { const [a, b] = [...drag.pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (drag.gap) zoomBy = clamp(zoomBy * drag.gap / g, .45, 1.25); drag.gap = g; return; } if (drag.moved > 7) { want.th -= dx * .0062; want.ph -= dy * .004; spin = -dx * .12; } });
const up = (e) => { if (!drag.pts.delete(e.pointerId)) return; drag.on = drag.pts.size > 0; if (e.type === 'pointerup' && drag.moved < 8 && mode !== 'intro') tap(e.clientX, e.clientY); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
cv.addEventListener('wheel', (e) => { e.preventDefault(); if (mode === 'play') { if (cur && e.deltaY > 30 && cur.state === 'rest') leave(); else if (!cur) zoomBy = clamp(zoomBy * Math.exp(e.deltaY * .001), .45, 1.25); } }, { passive: false });
addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]') || mode === 'intro') return; if (e.key === 'Escape') leave(); if (e.key === 'ArrowLeft') want.th -= .35; if (e.key === 'ArrowRight') want.th += .35; if (e.key === ' ' && cur?.state === 'alive' && document.activeElement?.id !== 'poke') { e.preventDefault(); poke(); } });
function tap(x, y) {
  if (party) { for (const g of graves) g.body?.poke?.(); return; }
  if (cur && cur.state !== 'rest') { poke(); return; }
  aim(x, y); if (ray.intersectObject(gus, true)[0]) { gusSay(GUS[gn++ % GUS.length]); sfx.ooh(); return; }
  const g = pick(x, y); if (!g) { if (cur) leave(); return; } if (g !== cur) visit(g);
}

// Visiting -----------------------------------------------------------------------
const card = $('#card'), set = (id, t) => ($(id).textContent = t);
function visit(g) { if (party || (cur && cur.state !== 'rest')) return; sfx.chime(); if (!g.idea) { openBury(); return; } cur = g; g.fresh = true; g.just = false; showCard(); if (g.idea.gus) setTimeout(() => cur === g && g.state === 'rest' && gusSay(g.idea.gus), 900); location.hash.startsWith('#rip-') && g.i !== 10 && history.replaceState(null, '', ' '.trim() || location.pathname + location.search); }
function showCard() {
  const g = cur, d = g.idea, n = revived[d.id] || 0; card.hidden = false; set('#cWhere', d.where); set('#cName', d.name); set('#cDates', d.dates); set('#cCause', d.cause); set('#cWords', d.epitaph);
  $('#cAgain').hidden = !g.just; set('#cAgain', g.just ? d.again : ''); set('#cCount', n ? (n === 1 ? 'Revived once' : `Revived ${n} times`) : 'Never revived'); set('#revive', n ? 'Ten more seconds' : 'Give it ten more seconds');
  $('#share').hidden = d.id !== 'yours'; $('#wakeAll').hidden = !(g.just && total() === 10); card.scrollTop = 0; frame();
}
function leave() { if (party || (cur && cur.state !== 'rest')) return; if (cur) want.ph = home.ph; cur = null; card.hidden = true; gusEl.hidden = true; }
const total = () => IDEAS.filter((d) => revived[d.id]).length;
function counter() { const n = total(); set('#count', n === 10 ? 'Wake everybody' : `${n} of 10 revived`); $('#count').classList.toggle('ready', n === 10); $('#count').disabled = n < 10; }
const next = () => { const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], at = cur ? cur.i : -1; const g = graves[order.map((k) => (at + 1 + k) % 10).find((k) => !revived[IDEAS[k].id]) ?? (at + 1) % 10]; visit(g); };

const LIFE = 10, FALL = 2.4; let party = null, sparkT = 0;
function api(g) { return {
  puff: (o, c, n) => puff(o, c, n), lob: (p, v, c, s) => bit(p, v, c, s, 6, 1), say: (t) => say(g, t), flash: (k) => (sparkT = k), near: () => ptr.on && !ptr.touch && hand.distanceTo(g.g.position) < 2.6,
  lamp: (c, w, y) => { if (!party) lamp(L.spark, g.s.x + Math.sin(g.s.a), g.s.y + y, g.s.z + Math.cos(g.s.a), w, c); } }; }
function rise(g) { g.body = g.idea.make(api(g)); g.root = group(g.body.g); g.root.position.set(0, -4, .75); g.root.visible = false; g.g.add(g.root); g.state = 'rise'; g.t = 0; g.pokes = 0; }
function revive() { if (!cur || cur.state !== 'rest' || party) return; const g = cur; card.hidden = true; rise(g); sfx.dig(); if (g.idea.silent) setTimeout(() => { if (g.state !== 'rest') au.hush(true); }, 900); set('#poke', g.idea.verb); $('#mute').hidden = !g.idea.silent; $('#top').inert = true; $('#poke').focus({ preventScroll: true }); }
function poke() { if (cur?.state === 'alive') { cur.pokes++; cur.body.poke(); } }
function drop(g) { g.g.remove(g.root); g.root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== solid && o.material.map?.isCanvasTexture && o.isMesh) { o.material.map.dispose(); o.material.dispose(); } }); g.body = g.root = null; g.state = 'rest'; }
function finish(g) {
  drop(g); lamp(L.spark, 0, -99, 0, 0); if (party) return; au.hush(false); $('#live').hidden = true; $('#top').inert = false; revived[g.idea.id] = (revived[g.idea.id] || 0) + 1; store.set('revived', revived); counter(); g.just = true; showCard(); $('#revive').focus({ preventScroll: true });
}
function runGrave(g, dt, t) {
  const rest = g.state === 'rest', lit = revived[g.idea?.id] || party; g.warm += ((lit ? 1 : 0) - g.warm) * Math.min(1, dt * 2); const fl = g.warm * (.9 + Math.sin(t * 9 + g.i * 2) * .06 + Math.sin(t * 23 + g.i) * .04); g.flame.scale.setScalar(Math.max(.001, g.warm)); lamp(g.i, g.lampAt.x, g.lampAt.y, g.lampAt.z, fl * 1.15);
  g.wisp.material.opacity = (1 - g.warm) * (rest ? .55 + Math.sin(t * 2 + g.i) * .2 : 0); g.wisp.position.set(Math.sin(t * .9 + g.i) * .35, 1.05 + Math.sin(t * 1.3 + g.i * 2) * .3, .9); const hov = hover === g && rest && !cur ? 1 : 0; g.shake += (hov - g.shake) * Math.min(1, dt * 10); g.stone.scale.setScalar(1 + g.shake * .08);
  if (rest) { g.mound.scale.y += (1 - g.mound.scale.y) * Math.min(1, dt * 3); return; } g.t += dt; const b = g.body;
  if (b.eyes) b.eyes.look(dt, calm ? 0 : 1.6);
  if (g.state === 'rise') { const k = g.t / 1.5; g.mound.scale.y = 1 + Math.abs(Math.sin(g.t * 38)) * .5 * Math.min(1, k * 2); g.stone.position.x = Math.sin(g.t * 45) * .035; if (!party && Math.random() < dt * 30) puff(g.g.localToWorld(V(rr(.4), .3, .8 + rr(.5))), '#7a5a5e', 2, 2.4); if (!party) lamp(L.spark, g.s.x + Math.sin(g.s.a), g.s.y + .8, g.s.z + Math.cos(g.s.a), k * 2.4, '#8dffcf'); if (k >= .62) { if (!g.root.visible) { g.root.visible = true; if (!party) { sfx.rise(); sfx.thud(); } puff(g.g.localToWorld(V(0, .4, .8)), '#7a5a5e', party ? 8 : 34, 4.5); } const q = clamp((k - .62) / .38), o = 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2); g.root.position.y = -4 * (1 - o); g.root.scale.setScalar(.6 + .4 * o); b.run(0, dt); } if (k >= 1) { g.state = 'alive'; g.t = 0; g.root.position.y = 0; g.root.scale.setScalar(1); g.stone.position.x = 0; if (!party) { $('#live').hidden = false; if (g.idea.tune) au.play(g.idea.tune); lamp(L.spark, 0, -99, 0, 0); } } return; }
  g.mound.scale.y += (.45 - g.mound.scale.y) * Math.min(1, dt * 6);
  if (g.state === 'alive') { b.run(g.t, dt); const life = party ? 14 : LIFE; if (g === cur) { const k = clamp(1 - g.t / LIFE); $('#wax').style.transform = `scaleX(${k})`; $('#fire').style.left = k * 100 + '%'; set('#secs', Math.ceil(LIFE - g.t)); } if (g.t >= life || (!party && b.done)) { g.state = 'fall'; g.t = 0; $('#live').hidden = true; if (!party) { au.quiet(); sfx.sad(); } } return; }
  if (g.state === 'fall') { const k = clamp(g.t / FALL); b.die(k, dt, !g.fell); g.fell = true; if (g.t > FALL) { const q = (g.t - FALL) / .8; g.root.position.y = -4 * q * q; if (Math.random() < dt * 20) puff(g.g.localToWorld(V(rr(.5), .2, .8 + rr(.5))), '#7a5a5e', 1, 1.6); if (q >= 1) { g.fell = false; finish(g); } } }
}
function startParty() { if (party || total() < 10 || (cur && cur.state !== 'rest')) return; cur = null; want.ph = home.ph; card.hidden = true; party = { t: 0 }; $('#top').inert = true; for (const g of graves) if (g.idea) { rise(g); g.t = -Math.random() * .7; } au.hush(false); au.play({ up: 0, bpm: 220, type: 'square', big: true }); sfx.dig(); gusSay('Oh no. Not all of them.'); say(null); }
function runParty(dt, t) { if (!party) return; party.t += dt; const p = party.t; U.uParty.value = clamp(p * .7) * clamp((17.6 - p) * .8); lamp(L.spark, Math.sin(t * 2) * 6, 7, Math.cos(t * 2) * 6, U.uParty.value * 9, col.setHSL(t * .3 % 1, .8, .65).getStyle()); lamp(L.mole, Math.sin(t * 2 + 3) * 8, 5, Math.cos(t * 2 + 3) * 8, U.uParty.value * 9, col.setHSL((t * .3 + .5) % 1, .8, .65).getStyle()); if (!calm) want.th += dt * .22; if (Math.random() < dt * 5) { const g = graves[Math.random() * 10 | 0]; g.body && g.state === 'alive' && g.idea.id !== 'gym' && g.body.poke(); } if (Math.random() < dt * 22 && p < 15) bit(V(rr(9), 12, rr(9)), V(rr(1), 0, rr(1)), ['#ffc46b', '#f08c7a', '#8dffcf', '#a58be0'][Math.random() * 4 | 0], .1, 3, 0); if (p > 15.4 && !party.q) { party.q = 1; au.quiet(); sfx.sad(); } if (graves.every((g) => g.state === 'rest')) { party = null; U.uParty.value = 0; $('#top').inert = false; const m = land.userData.mole; lamp(L.mole, m.x, m.y, m.z, 1.5, '#ffb060'); lamp(L.spark, 0, -99, 0, 0); gusSay('Every year I say no more parties.'); } }

// Speech --------------------------------------------------------------------------
const sayEl = $('#say'), gusEl = $('#gusSay'), P3 = V(); let sayG = null, sayT = 0, gusT = 0;
function say(g, t) { if (party) return; sayG = g; sayT = 1.7; sayEl.hidden = !g; if (g) { sayEl.textContent = t; sayEl.style.animation = 'none'; sayEl.offsetWidth; sayEl.style.animation = ''; } }
function gusSay(t) { gusEl.textContent = t; gusEl.hidden = false; gusT = 4.2; }
function pin(el, p) { P3.copy(p).project(cam); const w = el.offsetWidth / 2 + 10; el.style.left = clamp((P3.x + 1) / 2 * W, w, W - w) + 'px'; el.style.top = Math.max(118, (1 - P3.y) / 2 * H) + 'px'; }

// Gus -------------------------------------------------------------------------------
const gus = makeGus(); scene.add(gus); let ga = -.25, gr = 7.35, gn = 0;
const GUS = ['Mind the giraffe.', 'I was an idea too, once. “Invisible doorman.”', 'We don’t say failed. We say horizontal.', 'Visiting hours are always. Nobody visits.', 'The mole downstairs pays rent. In worms.', 'Please don’t feed the ideas.', 'I only came here for the weekend.'];
function runGus(dt, t) { let ta, tr = 7.35; if (cur) { ta = cur.s.a - .27; tr = Math.hypot(cur.s.x, cur.s.z) + (cur.s.a === undefined ? 0 : .5); if (tr < 6.5) { ta = cur.s.a - .5; tr = 6; } } else ta = ga + .4 * dt * 8; let d = ta - ga; d -= Math.round(d / TAU) * TAU; const v = clamp(d * 2.4, -1.6, 1.6); ga += (cur ? v : .1) * dt; gr += (tr - gr) * Math.min(1, dt * 2); const x = Math.sin(ga) * gr, z = Math.cos(ga) * gr; gus.position.set(x, height(x, z) + .22 + Math.sin(t * 2.2) * .1, z); const face = party ? t * 5 : cur && Math.abs(d) < .15 ? now.th + .2 : ga + (cur ? Math.sign(d) * 1.2 : 1.2); let f = face - gus.rotation.y; f -= Math.round(f / TAU) * TAU; gus.rotation.y += f * Math.min(1, dt * 5); gus.rotation.z = Math.sin(t * 1.6) * .06; gus.shovel.rotation.z = -.15 + (cur?.state === 'rise' ? Math.sin(t * 20) * .3 : 0); gus.eyes.look(dt, .3); lamp(L.gus, x + Math.sin(now.th) * 1.5, gus.position.y + .8, z + Math.cos(now.th) * 1.5, .5, '#ffb060'); }

// Burying your own --------------------------------------------------------------------
const encode = (a) => { let n = 1n; for (const b of new TextEncoder().encode(JSON.stringify(a))) n = n * 256n + BigInt(b); return 'rip-' + n.toString(36); };
function decode(h) { try { let n = 0n; const s = h.replace(/^#?rip-/, ''); if (!/^[0-9a-z]{4,900}$/.test(s)) return null; for (const c of s) n = n * 36n + BigInt(parseInt(c, 36)); const o = []; while (n > 1n) { o.unshift(Number(n & 255n)); n >>= 8n; } const a = JSON.parse(new TextDecoder().decode(new Uint8Array(o))); if (!Array.isArray(a) || typeof a[0] !== 'string' || !a[0].trim()) return null; return [a[0].slice(0, 40), String(CAUSES[a[1]] || CAUSES[0]), String(a[2] || '').slice(0, 80), CAUSES[a[1]] ? a[1] : 0]; } catch { return null; } }
let mine = null; const bury = $('#bury');
function install(a) { mine = a; delete revived.yours; buildGrave(10, visitorIdea(a[0], a[1], a[2])); renderList(); }
$('#causes').innerHTML = CAUSES.map((c, i) => `<label><input type="radio" name="cause" id="cause${i}" value="${i}" ${i ? '' : 'checked'}><span>${c}</span></label>`).join('');
function openBury() { if (party || (cur && cur.state !== 'rest')) return; bury.showModal(); $('#ideaName').focus(); }
$('#buryForm').addEventListener('submit', (e) => { e.preventDefault(); const name = $('#ideaName').value.trim(); if (!name) { set('#buryErr', 'Even a bad idea needs a name.'); $('#ideaName').focus(); return; } const k = +document.querySelector('[name=cause]:checked').value, a = [name, CAUSES[k], $('#lastWords').value.trim(), k]; set('#buryErr', ''); bury.close(); e.target.reset(); install(a); store.set('mine', a); cur = null; try { history.replaceState(null, '', '#' + encode([a[0], k, a[2]])); } catch {} visit(graves[10]); sfx.dig(); puff(graves[10].g.position.clone().add(V(0, .4, 0)), '#7a5a5e', 40, 4); });
$('#share').addEventListener('click', async (e) => { const base = document.querySelector('meta[name=share]')?.content || location.href.split('#')[0], url = base + '#' + encode([mine[0], mine[3], mine[2]]); try { await navigator.clipboard.writeText(url); e.target.textContent = 'Link copied'; setTimeout(() => (e.target.textContent = 'Copy a link to this grave'), 2200); } catch { $('#link').hidden = false; $('#link').value = url; $('#link').select(); } });
function renderList() { const ul = $('#dead'); ul.replaceChildren(...graves.filter((g) => g.idea).map((g) => { const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), c = document.createElement('span'), k = revived[g.idea.id]; n.textContent = g.idea.name; c.textContent = `${g.idea.cause}. ${k ? 'Revived ' + (k === 1 ? 'once' : k + ' times') : 'Not revived yet'}`; b.append(n, c); b.addEventListener('click', () => { $('#list').close(); visit(g); }); li.append(b); return li; })); }

$('#ideaName').addEventListener('input', () => set('#buryErr', ''));
// A new version of the page reloads it: keep what somebody was typing.
{ const hot = window.claude?.hot; hot?.snapshot?.(() => ({ n: $('#ideaName').value, w: $('#lastWords').value, c: document.querySelector('[name=cause]:checked')?.value })); hot?.ready?.((d) => { if (d?.n) $('#ideaName').value = d.n; if (d?.w) $('#lastWords').value = d.w; if (CAUSES[d?.c]) $('#cause' + d.c).checked = true; }); }

// Buttons ----------------------------------------------------------------------------
$('#revive').addEventListener('click', revive); $('#poke').addEventListener('click', poke); $('#next').addEventListener('click', next); $('#close').addEventListener('click', leave); $('#wakeAll').addEventListener('click', startParty); $('#count').addEventListener('click', startParty);
$('#openList').addEventListener('click', () => { renderList(); $('#list').showModal(); }); $('#openBury').addEventListener('click', openBury); document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close())); document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => e.target === d && d.close()));
$('#sound').addEventListener('click', (e) => { const on = au.toggle(); e.currentTarget.textContent = on ? 'Sound on' : 'Sound off'; e.currentTarget.setAttribute('aria-pressed', on); });
$('#go').addEventListener('click', () => { au.start(); sfx.chime(); mode = 'play'; document.body.classList.remove('intro'); want.th = now.th + ((home.th - now.th) % TAU); if (shared) visit(graves[10]); else setTimeout(() => !cur && gusSay('Evening. Pick a grave, any grave.'), 1400); });

const shared = decode(location.hash), kept = shared || store.get('mine'); if (Array.isArray(kept) && typeof kept[0] === 'string') install(kept); counter();
if (shared) { set('#pitch', `Somebody buried “${shared[0]}” here. Pay your respects, or dig it up and give it ten more seconds.`); set('#go', 'Visit the grave'); }

// Loop ----------------------------------------------------------------------------------
let hover = null, T = 0; const tag = $('#tag');
function step(dt) {
  T += dt; U.uTime.value = T; const c = total() / 10; U.uWarm.value += (c - U.uWarm.value) * Math.min(1, dt);
  land.userData.tick(T); moveCam(dt); cam.updateMatrixWorld();
  if (mode === 'play' && ptr.on && !ptr.touch) { aim(ptr.x, ptr.y); const o = ray.ray.origin, d = ray.ray.direction; let s = 0, found = false; for (let i = 0; i < 70; i++) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s, r = Math.hypot(x, z), h = r < 13 ? height(x, z) : -9; if (y < h + .05) { P3.set(x, h + .9, z); found = r < 13; break; } s += Math.max(.12, (y - h) * .55); } if (found) hand.lerp(hand.y < -20 ? P3 : P3, hand.y < -20 ? 1 : Math.min(1, dt * 14)); sparkT = Math.max(0, sparkT - dt * 2); lamp(L.hand, hand.x, hand.y, hand.z, found ? .95 + sparkT * 1.6 : .35, '#ffb868'); }
  else { sparkT = Math.max(0, sparkT - dt * 2); if (cur) lamp(L.hand, cur.s.x + Math.sin(now.th) * 1.8, cur.s.y + 1.7, cur.s.z + Math.cos(now.th) * 1.8, .8 + sparkT * 1.6, '#ffb868'); else lamp(L.hand, 0, -99, 0, 0); }
  hover = mode === 'play' && ptr.on && !ptr.touch && !cur && !party && !drag.on && document.elementFromPoint(ptr.x, ptr.y) === cv ? pick(ptr.x, ptr.y) : null; cv.style.cursor = hover ? 'pointer' : 'grab'; tag.hidden = !hover; if (hover) { tag.textContent = hover.idea ? hover.idea.name : 'Bury your own idea'; tag.style.left = clamp(ptr.x, 130, W - 130) + 'px'; tag.style.top = ptr.y + 'px'; }
  for (const g of graves) runGrave(g, dt, T); runParty(dt, T); runGus(dt, T); moveBits(dt); au.tickTune();
  sayT -= dt; if (sayT <= 0) sayEl.hidden = true; if (sayG?.body && !sayEl.hidden) pin(sayEl, sayG.g.localToWorld(V(.2, sayG.body.height + .3, .8))); gusT -= dt; if (gusT <= 0) gusEl.hidden = true; if (!gusEl.hidden) pin(gusEl, gus.position.clone().add(V(0, 1.85, 0)));
}
const draw = () => renderer.render(scene, cam);
let last = 0, slow = 0, stopped = false; addEventListener('resize', size); size();
function loop(ms) { if (stopped) return; requestAnimationFrame(loop); const raw = (ms - last) / 1000; last = ms; const dt = Math.min(.05, raw || .016); step(dt); draw(); if (raw > .026 && raw < .3) slow++; else slow = Math.max(0, slow - .5); if (slow > 50 && ratio > 1) { slow = 0; ratio = Math.max(1, ratio - .35); size(); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { au.quiet(); } });
const testing = new URLSearchParams(location.search).has('test');
// draw once behind the loader, so the flight starts without a hitch
if (!testing && !calm) opening.t = 0;
step(0); draw(); if (!testing) await loader.full();
loader.open(testing); if (opening.t < 0) endOpening(); requestAnimationFrame((ms) => { last = ms; loop(ms); });
if (new URLSearchParams(location.search).has('test')) window.CEM = { opening, step, draw, graves, visit, revive, poke, startParty, revived, now, want, encode, install, renderer, counter, stop: () => (stopped = true), get cur() { return cur; }, get party() { return party; }, run(s, dt = .033) { for (let x = 0; x < s; x += dt) step(dt); draw(); } };
