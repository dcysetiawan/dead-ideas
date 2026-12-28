// One shared look for everything: moonlight, rim light, up to 16 small lamps, and mauve fog swallowing the underside.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const LAMPS = 16;
export const U = {
  uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uParty: { value: 0 }, uWarm: { value: 0 }, uClear: { value: 0 },
  uLP: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -99, 0, 0)) },
  uLC: { value: Array.from({ length: LAMPS }, () => new THREE.Color('#ffb060')) },
};
export const SKY = `
uniform vec2 uRes; uniform float uTime, uParty, uWarm;
vec3 li(vec3 c){ return pow(c, vec3(2.2)); }
vec3 sky(vec2 s){
  vec3 a = li(vec3(.62,.50,.66)), b = li(vec3(.36,.40,.58)), c = li(vec3(.13,.18,.31));
  vec3 k = mix(a, b, smoothstep(0., .5, s.y)); k = mix(k, c, smoothstep(.35, 1.05, s.y));
  k = mix(k, k * vec3(1.35,1.02,.86), uWarm * .7);
  float h = uTime * 1.6 + s.x * 5.;
  return mix(k, k * .5 + .22 * (.5 + .5 * cos(h + vec3(0.,2.1,4.2))), uParty);
}`;

export function lit(opt = {}) {
  const { sway, ...rest } = opt;
  const m = new THREE.MeshLambertMaterial({ vertexColors: !rest.map, ...rest });
  if (sway) m.defines = { SWAY: 1 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'varying vec3 vW; uniform float uTime;\n' + s.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef SWAY
          transformed.x += sin(uTime*1.7 + instanceMatrix[3].x + instanceMatrix[3].z*.6) * .25 * position.y;
        #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wq = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        vW = (modelMatrix * wq).xyz;`);
    s.fragmentShader = `varying vec3 vW; uniform float uClear; uniform vec4 uLP[${LAMPS}]; uniform vec3 uLC[${LAMPS}];\n${SKY}\n` + s.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 wn = inverseTransformDirection(normal, viewMatrix);
      vec3 sum = vec3(0.);
      for (int i = 0; i < ${LAMPS}; i++) {
        if (uLP[i].w < .01) continue;
        vec3 d = uLP[i].xyz - vW; float q = dot(d, d);
        sum += uLC[i] * uLP[i].w * (.3 + .7 * max(dot(wn, d / sqrt(q + .001)), 0.)) / (1. + q * .75);
      }
      outgoingLight += diffuseColor.rgb * sum * 2.4;
      float rim = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 3.);
      outgoingLight += (diffuseColor.rgb * .8 + .08) * vec3(.42,.5,.85) * rim * .55;
      vec2 scr = gl_FragCoord.xy / uRes;
      float deep = smoothstep(-1.2 - uClear * 3.6, -8.5 - uClear * 1.5, vW.y + sin(vW.x*.9 + uTime*.3)*.35);
      outgoingLight = mix(outgoingLight, sky(scr), deep);
      #include <opaque_fragment>`);
  };
  return m;
}
export const solid = lit();
export const soft = lit({ transparent: true, opacity: .55, depthWrite: false });

// Shapes -------------------------------------------------------------------
const C = new THREE.Color(), E = new THREE.Euler(), Q = new THREE.Quaternion(), X = new THREE.Matrix4(), V = new THREE.Vector3(), S = new THREE.Vector3();
// Paint, place and return a geometry ready to merge. `o`: p position, r rotation, s scale, dark: shade at the foot.
export function part(geo, color, o = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.computeBoundingBox(); const b = g.boundingBox, n = g.attributes.position.count, a = new Float32Array(n * 3);
  C.set(color); const dark = o.dark ?? .28;
  for (let i = 0; i < n; i++) {
    const y = (g.attributes.position.getY(i) - b.min.y) / (b.max.y - b.min.y || 1), k = 1 - dark * (1 - y);
    a[i * 3] = C.r * k; a[i * 3 + 1] = C.g * k; a[i * 3 + 2] = C.b * (k * .85 + .15);
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  const s = o.s ?? 1;
  X.compose(V.set(...(o.p || [0, 0, 0])), Q.setFromEuler(E.set(...(o.r || [0, 0, 0]))), Array.isArray(s) ? S.set(...s) : S.set(s, s, s));
  return g.applyMatrix4(X);
}
export function mesh(...parts) {
  const m = new THREE.Mesh(parts.length > 1 ? mergeGeometries(parts) : parts[0], solid); m.castShadow = m.receiveShadow = true; return m;
}
export const group = (...kids) => { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; };

// Words on things ----------------------------------------------------------
export function plate(w, h, px, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.plain ? new THREE.MeshBasicMaterial({ map: t, transparent: true }) : lit({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.redraw = (f) => { g.clearRect(0, 0, c.width, c.height); f(g, c.width, c.height); t.needsUpdate = true; };
  m.redraw(draw); return m;
}
export function wrap(g, text, x, y, max, lh) {
  const lines = ['']; for (const w of text.split(' ')) { const l = lines[lines.length - 1], n = l ? l + ' ' + w : w; if (g.measureText(n).width > max && l) lines.push(w); else lines[lines.length - 1] = n; }
  lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh)); return lines.length;
}

const gc = document.createElement('canvas'); gc.width = gc.height = 128;
{ const g = gc.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.42)'); r.addColorStop(.6, 'rgba(255,255,255,.09)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
export const dot = new THREE.CanvasTexture(gc);
export function glow(color, size, opacity = .8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); return s;
}
