// The hill: a slice of cemetery, cut out of the world and left floating in the fog.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, mesh, group, solid, lit, soft, plate, wrap, glow, SKY, U } from './mat.js';

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const TAU = Math.PI * 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const at = (deg, r) => { const a = deg / 360 * TAU; return { a, x: Math.sin(a) * r, z: Math.cos(a) * r }; };
// Ten graves, then the visitor's own plot.
export const SLOTS = [...[0, 45, 90, 135, 180, 225, 270].map((d) => at(d, 9.7)), at(35, 5), at(155, 5), at(275, 5), at(315, 9.7)];
const SPOKE = 337 / 360 * TAU;

const rim = (a) => 13 + Math.sin(a * 3 + 1) * .5 + Math.sin(a * 7) * .3 + Math.sin(a * 13 + 2) * .16;
const raw = (x, z) => { const r = Math.hypot(x, z); return 4.1 * Math.exp(-((r / 6) ** 2)) + Math.sin(x * .8 + 1) * Math.cos(z * .7) * .16 + Math.sin(x * 2.1) * Math.sin(z * 1.9) * .05; };
const PADS = [...SLOTS.map((s) => ({ ...s, h: raw(s.x, s.z), r: 1.5 })), { x: 0, z: 0, h: 4.05, r: 1.9 }];
export function height(x, z) { let h = raw(x, z); for (const p of PADS) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + 1.3) h += (p.h - h) * (1 - sm(p.r, p.r + 1.3, d)); } return h; }
const pathAt = (x, z) => {
  const r = Math.hypot(x, z), a = Math.atan2(x, z), ring = Math.abs(r - 7.35 - Math.sin(a * 5) * .16);
  const along = x * Math.sin(SPOKE) + z * Math.cos(SPOKE), off = Math.abs(x * Math.cos(SPOKE) - z * Math.sin(SPOKE) + Math.sin(along * 1.3) * .22);
  return Math.max(1 - sm(.42, .62, ring), along > 1 ? 1 - sm(.42, .62, off) : 0);
};
SLOTS.forEach((s) => (s.y = height(s.x, s.z)));

export const RB = (w, h, d, r = .06, n = 2) => new RoundedBoxGeometry(w, h, d, n, r);
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
const ball = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * .7));

function ground() {
  const R = 120, S = 360, pos = [], col = [], idx = [], c = new THREE.Color(), g1 = new THREE.Color('#4f6b66'), g2 = new THREE.Color('#6d8274'), p = new THREE.Color('#b9a6ad'), dirt = new THREE.Color('#6b5058');
  for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) {
    const a = j / S * TAU, r = rim(a) * i / R, x = Math.sin(a) * r, z = Math.cos(a) * r, e = sm(.965, 1, i / R);
    pos.push(x, height(x, z) - e * e * .3, z);
    c.copy(g1).lerp(g2, .5 + .5 * Math.sin(x * 1.3 + Math.sin(z * 1.7)) * Math.cos(z * .9)).lerp(p, pathAt(x, z) * .85 * (1 - e));
    let m = 0; for (const s of SLOTS) m = Math.max(m, 1 - sm(.75, 1.35, Math.hypot((x - s.x - Math.sin(s.a) * .7), (z - s.z - Math.cos(s.a) * .7)))); c.lerp(dirt, m * .8);
    col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const k = i * (S + 1) + j, n = k + S + 1; idx.push(k, n, k + 1, k + 1, n, n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, solid); m.receiveShadow = true; m.name = 'ground'; return m;
}

// The cut side, with everything the town would rather you had not seen.
const DEPTH = 8.5, sideR = (a, t) => rim(a) * (1 - .1 * t - .62 * t * t * t) + (Math.sin(a * 9 + t * 7) * .22 + Math.sin(a * 23 - t * 11) * .1) * Math.min(1, t * 6);
function side() {
  const S = 220, T = 46, pos = [], col = [], idx = [], c = new THREE.Color(), bands = ['#4f6b66', '#7a5862', '#8f6a68', '#6a4f63', '#7f6272', '#584560', '#6b5470', '#4b3f5c'].map((h) => new THREE.Color(h));
  for (let i = 0; i <= T; i++) for (let j = 0; j <= S; j++) {
    const t = i / T, a = j / S * TAU, r = sideR(a, t), x = Math.sin(a) * r, z = Math.cos(a) * r, top = height(Math.sin(a) * rim(a), Math.cos(a) * rim(a)) - .3;
    pos.push(x, top * (1 - t) - DEPTH * t, z);
    const b = t * 11 + Math.sin(a * 6) * .35 + Math.sin(a * 17) * .12; c.copy(bands[b < .55 ? 0 : 1 + Math.floor(b) % 7]); col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < T; i++) for (let j = 0; j < S; j++) { const k = i * (S + 1) + j, n = k + S + 1; idx.push(k, n, k + 1, k + 1, n, n + 1); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  return new THREE.Mesh(g, solid);
}
function buried(root) {
  const put = (deg, t, o, out = 0) => { const a = deg / 360 * TAU, r = sideR(a, t) + out, top = height(Math.sin(a) * rim(a), Math.cos(a) * rim(a)) - .3; o.position.set(Math.sin(a) * r, top * (1 - t) - DEPTH * t, Math.cos(a) * r); o.rotation.y = a; root.add(o); return o; };
  const B = '#e9dfd0';
  for (const [d, t, tilt] of [[8, .17, .12], [52, .2, -.2], [98, .16, .1], [140, .22, .3], [188, .17, -.1], [236, .21, .16], [282, .17, -.14], [322, .23, .1]]) {
    const c = mesh(part(RB(1.9, .62, .5, .08), '#9a6b52'), part(RB(1.98, .14, .56, .05), '#b98763', { p: [0, .32, 0] }), part(cyl(.05, .05, .12, 8), '#e6bf6b', { p: [.5, .02, .27], r: [1.57, 0, 0] }), part(cyl(.05, .05, .12, 8), '#e6bf6b', { p: [-.5, .02, .27], r: [1.57, 0, 0] })); c.rotation.z = tilt; put(d, t, group(c));
  }
  // a dinosaur that never shipped either
  const dino = [part(ball(.5), B, { s: [1.25, .8, .5], p: [-1.9, .5, 0] }), part(RB(.85, .22, .3, .08), B, { p: [-2.35, .15, 0], r: [0, 0, .12] }), part(ball(.12), '#3a2f45', { p: [-2.05, .62, .24], s: [1, 1, .5] })];
  for (let i = 0; i < 11; i++) dino.push(part(ball(.17, 8), B, { p: [-1.3 + i * .36, .42 + Math.sin(i * .5) * .22, 0] }));
  for (let i = 0; i < 6; i++) dino.push(part(new THREE.TorusGeometry(.42 - Math.abs(i - 2) * .05, .05, 6, 12, 3), B, { p: [-.8 + i * .32, .15, .05], r: [0, 1.35, 0] }));
  for (const x of [-.9, .9]) dino.push(part(new THREE.CapsuleGeometry(.09, .7, 3, 8), B, { p: [x, -.45, .1], r: [0, 0, .3] }));
  const dn = put(22, .5, mesh(...dino), .12); dn.scale.setScalar(.95);
  // the mole who rents down here
  const room = group(mesh(part(ball(.95, 20), '#ffc27a', { s: [1, .82, .35], dark: .1 })), mesh(part(new THREE.TorusGeometry(.92, .13, 8, 28), '#5c4155', { s: [1, .82, 1], p: [0, 0, .18] }), part(ball(.34), '#4a3f55', { p: [.05, -.2, .38], s: [1, 1.15, .6] }), part(ball(.09, 8), '#f08c8c', { p: [.05, -.1, .62] }), part(RB(.9, .1, .3), '#8a5f4a', { p: [.05, -.5, .42] }), part(RB(.26, .3, .06), '#e9dfd0', { p: [-.4, .22, .32] })), glow('#ffb060', 3.6, .5));
  put(342, .42, room, .02);
  const lamp = put(342, .42, group(), 1.1); root.userData.mole = lamp.position.clone();
  for (const [d, t] of [[70, .45], [118, .5], [165, .42], [205, .5], [255, .45], [300, .5]]) { const b = mesh(part(new THREE.CapsuleGeometry(.09, .7, 3, 8), B), ...[-1, 1].flatMap((s) => [part(ball(.14, 8), B, { p: [.08, s * .42, 0] }), part(ball(.14, 8), B, { p: [-.08, s * .42, 0] })])); b.rotation.set(0, 0, 1.25 + (d % 7) * .1); b.position.z = .16; put(d, t, group(b)); }
  const boot = mesh(part(RB(.36, .6, .34, .1), '#c4705a'), part(RB(.62, .24, .34, .1), '#c4705a', { p: [.14, -.3, 0] })); boot.rotation.z = -.4; put(62, .33, group(boot), .1);
}

function tree(h, lean, s = 1) {
  const out = [], grow = (p, dir, len, r, d) => {
    const q = p.clone().addScaledVector(dir, len), mid = p.clone().lerp(q, .5), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    out.push(part(cyl(r * .62, r, len * 1.06, 7), d ? '#66566f' : '#5c4d62', { p: mid.toArray(), r: [e.x, e.y, e.z], dark: 0 }));
    if (d < 4) for (let i = 0; i < (d ? 2 : 3); i++) { const v = dir.clone().add(new THREE.Vector3(rnd() - .5, rnd() * .35, rnd() - .5).multiplyScalar(1.7)).normalize(); grow(q, v, len * (.62 + rnd() * .16), r * .6, d + 1); }
  };
  grow(new THREE.Vector3(), new THREE.Vector3(lean, 1, .1).normalize(), h, .22 * s, 0); return mesh(...out);
}

function chapel() {
  const w = '#a39bb5', roof = '#4b4a68', win = '#ffc878';
  const g = group(mesh(
    part(RB(2, 1.7, 2.3, .08), w, { p: [0, .85, 0] }), part(RB(1.15, 2.7, 1.1, .08), '#afa6bf', { p: [.05, 1.35, 1.15], r: [0, 0, -.05] }),
    part(new THREE.CylinderGeometry(.05, 1.75, 1.35, 4), roof, { p: [0, 2.3, -.1], r: [0, .785, 0], s: [1, 1, 1.1] }),
    part(new THREE.ConeGeometry(1.02, 1.9, 4), roof, { p: [.16, 3.6, 1.15], r: [0, .785, -.09] }),
    part(ball(.1, 8), '#e6bf6b', { p: [.27, 4.6, 1.15] }), part(RB(.62, 1.02, .1, .05), '#7c4a4f', { p: [-.02, .5, 1.71] }), part(cyl(.31, .31, .1, 20), '#7c4a4f', { p: [-.02, 1, 1.71], r: [1.57, 0, 0] }), part(ball(.05, 8), '#e6bf6b', { p: [.18, .55, 1.79] })),
    mesh(part(cyl(.22, .22, .06, 20), win, { p: [.09, 2.05, 1.69], r: [1.57, 0, 0], dark: 0 }), part(RB(.08, .75, .4, .03), win, { p: [1, .95, .2], dark: 0 }), part(RB(.08, .75, .4, .03), win, { p: [-1, .95, .2], dark: 0 }), part(RB(.08, .75, .4, .03), win, { p: [1, .95, -.6], dark: 0 }), part(RB(.08, .75, .4, .03), win, { p: [-1, .95, -.6], dark: 0 })));
  const sign = plate(1, .5, 320, (c, W, H) => { c.fillStyle = '#efe6dc'; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 18); c.fill(); c.fillStyle = '#2b2740'; c.font = '34px Caprasimo'; c.fillText('Back in 5 min', W / 2, H * .38); c.font = '600 25px Figtree'; c.fillText('since 1974', W / 2, H * .7); });
  sign.position.set(-.02, 1.52, 1.8); sign.rotation.z = -.09; g.add(sign); return g;
}

function signpost(text, deg, r) {
  const s = at(deg, r), g = group(mesh(part(cyl(.05, .07, 1.5, 7), '#6d5866', { p: [0, .75, 0] }), part(RB(1.75, .46, .09, .05), '#c9b4a8', { p: [.1, 1.32, .04], r: [0, 0, -.05] })));
  const p = plate(1.68, .42, 512, (c, W, H) => { c.fillStyle = '#352c44'; c.font = '50px Caprasimo'; const k = Math.min(1, (W - 40) / c.measureText(text).width); c.font = `${50 * k}px Caprasimo`; c.fillText(text, W / 2, H / 2 + 2); });
  p.position.set(.1, 1.32, .095); p.rotation.z = -.05; g.add(p); g.position.set(s.x, height(s.x, s.z), s.z); g.rotation.y = s.a + (rnd() - .5) * .3; return g;
}

export function makeLand(scene) {
  const root = group(ground(), side()); buried(root); scene.add(root);
  const ch = chapel(); ch.position.y = height(0, 0) - .05; ch.rotation.y = SPOKE; root.add(ch);
  for (const [d, r, h, l] of [[64, 11.6, 1.5, .2], [112, 7.9, 1.2, -.2], [202, 11.7, 1.7, .3], [247, 6.2, 1.1, .1], [293, 11.9, 1.3, -.25], [98, 3.3, .9, .2]]) { const s = at(d, r), t = tree(h, l); t.position.set(s.x, height(s.x, s.z) - .05, s.z); t.rotation.y = d; root.add(t); }
  root.add(signpost('Scope Creep Row', 24, 8.4), signpost('It Was 2 a.m.', 113, 11), signpost('Gone By Monday', 203, 8.5), signpost('Nearly Finished', 95, 5.9), signpost('Fresh Plots', 297, 9));

  // grass, kept off the paths and graves
  const blade = new THREE.ConeGeometry(.05, .24, 4); blade.translate(0, .1, 0); const N = 5200, gr = new THREE.InstancedMesh(part(blade, '#7f9a88', { dark: .25 }), lit({ sway: true }), N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); let n = 0;
  while (n < N) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * (rim(a) - .25), x = Math.sin(a) * r, z = Math.cos(a) * r; if (pathAt(x, z) > .15 || r < 2.2 || SLOTS.some((s) => Math.hypot(x - s.x - Math.sin(s.a) * .3, z - s.z - Math.cos(s.a) * .3) < 1.45)) continue; const k = .6 + rnd() * .9; e.set((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .5); m.compose(new THREE.Vector3(x, height(x, z) - .02, z), q.setFromEuler(e), new THREE.Vector3(k, k, k)); gr.setMatrixAt(n, m); gr.setColorAt(n, c.setHSL(.36 + rnd() * .12, .2, .78 + rnd() * .22)); n++; }
  gr.receiveShadow = true; root.add(gr);
  // iron fence round the edge, with gaps where nobody finished it
  const post = mergeBits([part(cyl(.035, .035, .8, 6), '#3e4058', { p: [0, .4, 0] }), part(new THREE.ConeGeometry(.075, .2, 5), '#3e4058', { p: [0, .88, 0] }), part(RB(.44, .045, .045, .01, 1), '#3e4058', { p: [.19, .62, 0] }), part(RB(.44, .045, .045, .01, 1), '#3e4058', { p: [.19, .25, 0] })]);
  const F = 196, fence = new THREE.InstancedMesh(post, solid, F); let k = 0;
  for (let i = 0; i < F; i++) { const a = i / F * TAU, d = i / F * 360; if (Math.abs(d - 337) < 7 || (d > 128 && d < 139) || (d > 240 && d < 246) || (d > 78 && d < 82)) continue; const r = rim(a) - .45, x = Math.sin(a) * r, z = Math.cos(a) * r; e.set((rnd() - .5) * .16, a, (rnd() - .5) * .2); m.compose(new THREE.Vector3(x, height(x, z) - .05, z), q.setFromEuler(e), new THREE.Vector3(1, .85 + rnd() * .3, 1)); fence.setMatrixAt(k++, m); }
  fence.count = k; fence.castShadow = true; root.add(fence);
  // gate
  const s = at(337, 12.6), gate = group(mesh(...[-1, 1].flatMap((d) => [part(RB(.42, 1.9, .42, .06), '#8d86a0', { p: [d * 1.05, .95, 0] }), part(RB(.56, .16, .56, .05), '#a39bb5', { p: [d * 1.05, 1.95, 0] }), part(ball(.2), '#a39bb5', { p: [d * 1.05, 2.2, 0] })]), part(new THREE.TorusGeometry(1.05, .05, 6, 24, Math.PI), '#3e4058', { p: [0, 1.95, 0] }))); gate.position.set(s.x, height(s.x, s.z) - .1, s.z); gate.rotation.y = s.a; root.add(gate);
  const rocks = []; for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = 3 + rnd() * 9.3, x = Math.sin(a) * r, z = Math.cos(a) * r; if (pathAt(x, z) > 0 || SLOTS.some((s) => Math.hypot(x - s.x, z - s.z) < 1.9)) continue; rocks.push(part(new THREE.DodecahedronGeometry(.12 + rnd() * .2), '#8b87a0', { p: [x, height(x, z), z], r: [rnd() * 3, rnd() * 3, 0], s: [1, .7, 1] })); } root.add(mesh(...rocks));
  // drifting fog around the foot
  const puffs = []; for (let i = 0; i < 26; i++) { const p = glow('#a797bd', 7 + rnd() * 7, .2); p.material.blending = THREE.NormalBlending; const a = rnd() * TAU; p.userData = { a, r: 11 + rnd() * 6, y: -7.5 + rnd() * 3.5, v: .01 + rnd() * .02 }; puffs.push(p); root.add(p); }
  root.userData.tick = (t) => { for (const p of puffs) { const u = p.userData, a = u.a + t * u.v; p.position.set(Math.sin(a) * u.r, u.y + Math.sin(t * .2 + u.a) * .4, Math.cos(a) * u.r); } };
  return root;
}
import { mergeGeometries as mergeBits } from 'three/addons/utils/BufferGeometryUtils.js';

export function makeSky(scene) {
  const uMoon = { value: new THREE.Vector2(.8, .84) };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uRes: U.uRes, uTime: U.uTime, uParty: U.uParty, uWarm: U.uWarm, uMoon },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: SKY + `uniform vec2 uMoon;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5); }
    void main(){ vec2 s = gl_FragCoord.xy / uRes; vec3 c = sky(s); float as = uRes.x / uRes.y;
      vec2 st = gl_FragCoord.xy / uRes.y * 34.; vec2 id = floor(st); float r = h2(id); vec2 o = fract(st) - .5 - (vec2(h2(id+3.), h2(id+7.)) - .5) * .7;
      c += step(.86, r) * smoothstep(.07, .0, length(o)) * smoothstep(.45, 1., s.y) * (.35 + .3 * sin(uTime * 1.5 + r * 90.));
      vec2 d = (s - uMoon) * vec2(as, 1.); float l = length(d), R = .062;
      c += vec3(.55,.5,.7) * exp(-l * 7.) * .28;
      vec3 mc = vec3(.93,.86,.78) - .13 * smoothstep(.02,.012,length(d-vec2(.016,.018))) - .1 * smoothstep(.013,.007,length(d+vec2(.022,.006))) - .1 * smoothstep(.011,.006,length(d-vec2(-.004,-.03)));
      vec2 u = d / R; float zz = sqrt(max(0., 1. - dot(u,u))); vec2 sp = vec2(atan(u.x, zz) + uTime * .8, asin(clamp(u.y,-1.,1.))) * 5.; float tile = h2(floor(sp) + floor(uTime * 5.) * .13);
      vec3 disco = (.25 + tile) * (.6 + .5 * cos(tile * 9. + uTime * 3. + vec3(0.,2.,4.))) * step(.1, fract(sp.x)) * step(.1, fract(sp.y));
      c = mix(c, mix(mc, disco, uParty), smoothstep(R, R - .0025, l));
      gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
    }`.replace('; #include', ';\n#include') }));
  m.frustumCulled = false; m.renderOrder = -10; m.userData.moon = uMoon.value; scene.add(m); return m;
}
