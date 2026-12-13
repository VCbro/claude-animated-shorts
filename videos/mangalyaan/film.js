// मंगलयान (Mars Orbiter Mission) — 6-minute 16:9 documentary, KaiseChaltaHai3D. 1 unit = 1 m on the ground sets; diagrams are not to scale.
// Sets (each far from the others, camera cuts between them):
//   MARS  (0,0,0)         Mars r=40, the craft, capture orbit, Phobos           HEL  (-6000,0,0)  Sun, Earth & Mars orbits, transfer path
//   ORB   (6000,0,0)      Earth r=8 with orbit-raising ellipses                  ELIMB (0,0,6000)  Earth limb below, PSLV upper stage + separation
//   CR    (0,0,-8000)     ISTRAC control room                                     PAD  (8000,0,-8000) Sriharikota launch pad + sea
//   ANT   (16000,0,-8000) Byalalu 32 m dish at night                              SW   (24000,0,-8000) garden swing (analogy)
//   ROAD  (32000,0,-8000) street + auto-rickshaw                                  MS   (40000,0,-8000) Mars surface + rover
//   CLEAN (48000,0,-8000) clean room, craft being built                           ST   (56000,0,-8000) dark studio: turntable, x-ray, rockets, note
import { THREE, V, TAU, W, H, film, scene, renderer, sky, mat, add, group, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, hash, fbm, vnoise } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeHuman } from './human.js';

const A = await (await fetch('out/anchors.json')).json();
const a = (k) => { if (A[k] === undefined) throw new Error('anchor ' + k); return A[k]; };
const total = 366.0;
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const HDR = (r, g, b) => new THREE.Color(r, g, b);
const svgURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const dotTex = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const sprite = (c, s, parent = scene) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); m.scale.setScalar(s); parent.add(m); return m; };
const vis = (o, on) => { o.visible = !!on; };
const win = (t, x, y) => t >= x && t < y;

// set origins
const MARS = V(0, 0, 0), HEL = V(-6000, 0, 0), ORB = V(6000, 0, 0), ELIMB = V(0, 0, 6000);
const CR = V(0, 0, -8000), PAD = V(8000, 0, -8000), ANT = V(16000, 0, -8000), SW = V(24000, 0, -8000), ROAD = V(32000, 0, -8000), MS = V(40000, 0, -8000), CLEAN = V(48000, 0, -8000), ST = V(56000, 0, -8000);
const P = (o, x, y, z) => o.clone().add(V(x, y, z));

// ================================================================ cut-outs
async function cutout(svgStr, { h = 1.7, border = 10, res = 1000, parent = scene } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const stc = cv(w, hh), s2 = stc.getContext('2d'); for (let k = 0; k < 24; k++) s2.drawImage(im, o + Math.cos(k / 24 * TAU) * border, o + Math.sin(k / 24 * TAU) * border, iw * sc, ih * sc);
  s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh);
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(stc, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, transparent: true, side: THREE.DoubleSide })); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); const grp = new THREE.Group(); grp.add(m); parent.add(grp); grp.userData.m = m; return grp;
}
// real photo as a paper card (texture from file) with a caption strip
async function photo(src, caption, w = 1) {
  const im = await img(src); const iw = im ? im.naturalWidth : 4, ih = im ? im.naturalHeight : 3, px = 1024, b = 40, capH = caption ? 96 : 0, ph = Math.round((px - 2 * b) * ih / iw);
  const c = cv(px, ph + 2 * b + capH), g = c.getContext('2d'); g.fillStyle = '#f4efe3'; g.fillRect(0, 0, px, c.height);
  if (im) g.drawImage(im, b, b, px - 2 * b, ph); else { g.fillStyle = '#333'; g.fillRect(b, b, px - 2 * b, ph); }
  if (caption) { g.fillStyle = '#2a2622'; g.font = `800 46px BalooD, BalooL, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(caption, px / 2, b + ph + capH * 0.55); }
  g.fillStyle = 'rgba(235,220,170,0.85)'; for (const x of [0.15, 0.85]) { g.save(); g.translate(px * x, 14); g.rotate(x < 0.5 ? -0.45 : 0.45); g.fillRect(-80, -20, 160, 44); g.restore(); }
  const t = tex(c), hgt = w * c.height / px, m = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, fog: false, toneMapped: false }));
  const grp = new THREE.Group(); grp.add(m); scene.add(grp); grp.visible = false; grp.userData.h = hgt; return grp;
}

// ================================================================ stars (follow the camera in space shots)
const STARS = (() => { const n = 12000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), up = V(0.35, 0.86, 0.37).normalize(), tmp = V(0, 0, 0);
  for (let i = 0; i < n; i++) { const u = hash(i * 1.31) * 2 - 1, ph = hash(i * 7.77) * TAU, s = Math.sqrt(1 - u * u); tmp.set(s * Math.cos(ph), u, s * Math.sin(ph));
    if (i % 5 < 2) { const d = tmp.dot(up); tmp.addScaledVector(up, -d * 0.92).normalize(); }      // 40 % crowd a band: the Milky Way
    tmp.multiplyScalar(2300); pos.set([tmp.x, tmp.y, tmp.z], i * 3);
    const b = 0.25 + 2.4 * Math.pow(hash(i * 3.3), 7), tint = hash(i * 9.1); col.set([b * (tint < 0.2 ? 0.8 : 1), b * (tint > 0.8 ? 0.85 : 0.95), b * (tint < 0.2 ? 1.25 : tint > 0.8 ? 0.7 : 1)], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  p.frustumCulled = false; p.renderOrder = -10; scene.add(p);
  // faint Milky Way glow
  const neb = new THREE.Group(); p.add(neb);
  for (let i = 0; i < 46; i++) { const ph = i / 46 * TAU, side = V(1, 0, 0).cross(up).normalize(), oth = up.clone().cross(side).normalize(), d = side.clone().multiplyScalar(Math.cos(ph)).addScaledVector(oth, Math.sin(ph)).multiplyScalar(2200);
    const s = sprite(i % 3 ? HDR(0.05, 0.05, 0.08) : HDR(0.09, 0.06, 0.07), 380 + 260 * hash(i), neb); s.position.copy(d).addScaledVector(up, (hash(i * 5) - 0.5) * 120); }
  return p; })();

// ================================================================ planets
function fresnel(color, power = 3, k = 1, back = false) {
  return new THREE.ShaderMaterial({ uniforms: { c: { value: color }, p: { value: power }, k: { value: k } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: back ? THREE.BackSide : THREE.FrontSide, fog: false,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 c; uniform float p, k; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); ${back ? 'f = pow(clamp(f*1.0,0.0,1.0), p) * 1.6;' : 'f = pow(f, p);'} gl_FragColor = vec4(c * f * k, 1.0); }` });
}
const MARS_REAL = await new Promise((r) => new THREE.TextureLoader().load('img/mars.jpg', (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; r(tx); }, undefined, () => r(null)));
const MARS_TEX = (() => { const w = 2048, h = 1024, c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h), b = cv(w, h), bg = b.getContext('2d'), bd = bg.createImageData(w, h);
  const per = (fx, u, v) => lerp(fx(u, v), fx(u - w, v), u / w);   // seamless in longitude
  const cr = []; for (let i = 0; i < 260; i++) cr.push([hash(i * 3.7) * w, h * (0.25 + 0.7 * Math.pow(hash(i * 1.9), 0.8)), 4 + 34 * Math.pow(hash(i * 5.3), 3)]);
  for (let y = 0; y < h; y++) { const lat = (0.5 - y / h) * Math.PI; for (let x = 0; x < w; x++) {
    const n = per((u, v) => fbm(u / 150, v / 150, 5), x, y), n2 = per((u, v) => fbm(u / 40 + 9, v / 40, 3), x, y), dark = per((u, v) => fbm(u / 320 + 3, v / 260 - 2, 4), x, y);
    let r = 0.74 + 0.22 * n, gg = 0.38 + 0.14 * n, bb = 0.2 + 0.08 * n;
    const al = smooth(clamp((dark - 0.52) * 5)); r = lerp(r, 0.36, al * 0.75); gg = lerp(gg, 0.2, al * 0.75); bb = lerp(bb, 0.13, al * 0.7);
    const vm = Math.exp(-(((y - h * 0.54) / 9) ** 2)) * smooth(clamp(1 - Math.abs(x - w * 0.36) / (w * 0.11))) * (0.7 + 0.3 * n2);   // Valles Marineris
    r -= vm * 0.28; gg -= vm * 0.15; bb -= vm * 0.08;
    let hgt = n * 0.6 + n2 * 0.25 - vm * 0.6;
    for (const [vx, vy, vr] of [[w * 0.26, h * 0.42, 46], [w * 0.29, h * 0.47, 30], [w * 0.31, h * 0.52, 30], [w * 0.27, h * 0.52, 28]]) { const dd = Math.hypot(x - vx, y - vy) / vr; if (dd < 1.6) { hgt += Math.max(0, 1 - dd) * 1.2; const ring = Math.exp(-(((dd - 0.25) / 0.08) ** 2)); r -= ring * 0.15; gg -= ring * 0.08; } }
    for (const [cx, cy, rr] of cr) { const dx = Math.min(Math.abs(x - cx), w - Math.abs(x - cx)), dd = Math.hypot(dx, y - cy) / rr; if (dd < 1.3) { const rim = Math.exp(-(((dd - 1) / 0.12) ** 2)); hgt += rim * 0.3 - (dd < 1 ? 0.25 * (1 - dd * dd) : 0); r += rim * 0.05 - (dd < 0.9 ? 0.05 : 0); } }
    const cap = smooth(clamp((Math.abs(lat) - (lat > 0 ? 1.28 : 1.33)) * 9 + (n2 - 0.5) * 1.5)); r = lerp(r, 0.95, cap); gg = lerp(gg, 0.93, cap); bb = lerp(bb, 0.9, cap);
    const i = (y * w + x) * 4; d.data[i] = 255 * clamp(r); d.data[i + 1] = 255 * clamp(gg); d.data[i + 2] = 255 * clamp(bb); d.data[i + 3] = 255;
    const hv = 255 * clamp(0.5 + hgt * 0.4); bd.data[i] = bd.data[i + 1] = bd.data[i + 2] = hv; bd.data[i + 3] = 255; } }
  g.putImageData(d, 0, 0); bg.putImageData(bd, 0, 0); const t = tex(c), bt = new THREE.CanvasTexture(b); bt.anisotropy = 8; return { map: t, bump: bt }; })();
function makeMars(r, parent = scene) {
  const g = new THREE.Group(); parent.add(g);
  const m = add(new THREE.SphereGeometry(r, 128, 64), new THREE.MeshStandardMaterial({ map: MARS_REAL || MARS_TEX.map, bumpMap: MARS_TEX.bump, bumpScale: 1.4, roughness: 0.97, metalness: 0 }), 0, 0, 0, g); m.castShadow = false;
  add(new THREE.SphereGeometry(r * 1.035, 64, 32), fresnel(HDR(1.0, 0.5, 0.3), 3.2, 0.55, true), 0, 0, 0, g, false);
  add(new THREE.SphereGeometry(r * 1.004, 64, 32), fresnel(HDR(1.0, 0.55, 0.35), 2.5, 0.35), 0, 0, 0, g, false);
  g.userData.surf = m; return g;
}
const EARTH_MAP = await new Promise((r) => new THREE.TextureLoader().load('img/earth.jpg', (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r(t); }, undefined, () => r(null)));
const CLOUDS = (() => { const w = 1024, h = 512, c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = lerp(fbm(x / 60, y / 40, 5), fbm((x - w) / 60, y / 40, 5), x / w), lat = Math.abs(y / h - 0.5) * 2, band = 0.55 + 0.25 * Math.cos(lat * 6.0);
    const v = smooth(clamp((n - (1.02 - band * 0.5)) * 3.5)); const i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = 255 * v; }
  g.putImageData(d, 0, 0); return tex(c); })();
function makeEarth(r, parent = scene) {
  const g = new THREE.Group(); parent.add(g);
  const m = add(new THREE.SphereGeometry(r, 128, 64), new THREE.MeshStandardMaterial({ map: EARTH_MAP, roughness: 0.75, metalness: 0.05 }), 0, 0, 0, g); m.castShadow = false;
  const cl = add(new THREE.SphereGeometry(r * 1.008, 96, 48), new THREE.MeshStandardMaterial({ map: CLOUDS, transparent: true, depthWrite: false, roughness: 1 }), 0, 0, 0, g, false);
  add(new THREE.SphereGeometry(r * 1.05, 64, 32), fresnel(HDR(0.3, 0.6, 1.4), 3.0, 0.8, true), 0, 0, 0, g, false);
  add(new THREE.SphereGeometry(r * 1.01, 64, 32), fresnel(HDR(0.35, 0.65, 1.3), 2.2, 0.45), 0, 0, 0, g, false);
  g.userData.surf = m; g.userData.clouds = cl; return g;
}
// India faces the camera when the globe's y-rotation is about this (texture u=0 at lon -180)
const INDIA_ROT = -Math.PI / 2 - (78 * Math.PI / 180);

// ================================================================ the spacecraft (MOM): gold-foil cube bus, one 3-panel solar wing, 2.2 m dish, 440 N engine
const foilTex = (() => { const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = 512 * hash(i * 1.3), y = 512 * hash(i * 2.9), r = 8 + 40 * hash(i * 4.1); const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); const v = 90 + 120 * hash(i * 7); gr.addColorStop(0, `rgb(${v},${v},${v})`); gr.addColorStop(1, `rgb(${255 - v},${255 - v},${255 - v})`); g.fillStyle = gr; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y + r * 0.3); g.lineTo(x - r * 0.6, y + r * 0.7); g.closePath(); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const cellTex = (() => { const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#0a1638'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { const gr = g.createLinearGradient(0, y * 64, 0, y * 64 + 60); gr.addColorStop(0, '#1e3a8a'); gr.addColorStop(1, '#10245a'); g.fillStyle = gr; g.fillRect(x * 85 + 4, y * 64 + 3, 78, 58); g.strokeStyle = 'rgba(160,190,255,0.35)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x * 85 + 4 + k * 19.5, y * 64 + 3); g.lineTo(x * 85 + 4 + k * 19.5, y * 64 + 61); g.stroke(); } }
  return tex(c); })();
const foilM = new THREE.MeshStandardMaterial({ color: 0xb07a22, metalness: 1, roughness: 0.55, envMap: ENV, envMapIntensity: 0.55, bumpMap: foilTex, bumpScale: 0.08, transparent: true });
const whiteM = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.45, metalness: 0.1, envMap: ENV, envMapIntensity: 0.4 });
const darkM = new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.4, metalness: 0.8, envMap: ENV });
const cellM = new THREE.MeshStandardMaterial({ map: cellTex, metalness: 0.5, roughness: 0.25, envMap: ENV, envMapIntensity: 1.0 });
function makeCraft({ s = 1, panels = true, parent = scene } = {}) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const bus = add(new THREE.BoxGeometry(1.5, 1.5, 1.5), foilM, 0, 0, 0, g);
  add(new THREE.BoxGeometry(1.52, 0.06, 1.52), whiteM, 0, 0.75, 0, g); add(new THREE.BoxGeometry(1.52, 0.06, 1.52), whiteM, 0, -0.75, 0, g);
  // high-gain antenna (2.2 m) on top, on a short mast
  const dishG = new THREE.LatheGeometry([...Array(17)].map((_, i) => { const r = 1.1 * i / 16; return new THREE.Vector2(r, 0.2 * (r / 1.1) ** 2); }), 48);
  const dish = new THREE.Group(); dish.position.set(0, 1.05, 0); g.add(dish); add(new THREE.CylinderGeometry(0.08, 0.1, 0.3, 12), darkM, 0, -0.15, 0, dish);
  add(dishG, new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.5, side: THREE.DoubleSide }), 0, 0, 0, dish);
  for (let i = 0; i < 3; i++) { const ang = i / 3 * TAU; const r = add(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 6), darkM, 0, 0, 0, dish); r.position.set(Math.cos(ang) * 0.42, 0.33, Math.sin(ang) * 0.42); r.lookAt(V(0, 0.68, 0).add(dish.position)); r.rotateX(Math.PI / 2); }
  add(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 12), darkM, 0, 0.66, 0, dish);
  // solar wing (+x): yoke + 3 panels; panels fold (deploy 0..1)
  const wing = new THREE.Group(); wing.position.set(0.76, 0, 0); g.add(wing); add(new THREE.BoxGeometry(0.5, 0.05, 0.05), darkM, 0.25, 0, 0, wing);
  const pnl = []; let prev = wing, x0 = 0.5;
  for (let i = 0; i < 3; i++) { const hinge = new THREE.Group(); hinge.position.set(i === 0 ? x0 : 1.82, 0, 0); prev.add(hinge); const p = add(new THREE.BoxGeometry(1.8, 0.03, 1.4), cellM, 0.91, 0, 0, hinge); add(new THREE.BoxGeometry(1.82, 0.035, 1.42), new THREE.MeshStandardMaterial({ color: 0xc8c8c8, metalness: 0.8, roughness: 0.4, wireframe: false }), 0.91, -0.012, 0, hinge).scale.y = 0.4; pnl.push(hinge); prev = hinge; }
  wing.visible = panels;
  // 440 N liquid apogee motor (bottom), 8 small thrusters
  const noz = add(new THREE.LatheGeometry([...Array(12)].map((_, i) => { const k = i / 11; return new THREE.Vector2(0.08 + 0.2 * k * k, -k * 0.5); }), 32), new THREE.MeshStandardMaterial({ color: 0x6a5a50, metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide, envMap: ENV }), 0, -0.8, 0, g);
  for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU + 0.4; add(new THREE.ConeGeometry(0.035, 0.08, 8), darkM, Math.cos(ang) * 0.68, -0.68, Math.sin(ang) * 0.68, g); }
  // instruments on the Mars-facing (-z) panel: camera, methane sensor, TIS, LAP, MENCA
  const instM = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.6, roughness: 0.35, emissive: 0x000000, envMap: ENV });
  const inst = [[-0.42, 0.35, 'cyl'], [0.1, 0.42, 'box'], [0.45, 0.1, 'box'], [-0.35, -0.3, 'cyl'], [0.25, -0.38, 'box']].map(([x, y, k], i) => {
    const m = add(k === 'cyl' ? new THREE.CylinderGeometry(0.11, 0.11, 0.2, 18).rotateX(Math.PI / 2) : new THREE.BoxGeometry(0.24, 0.18, 0.16), instM.clone(), x, y, -0.83, g); if (k === 'cyl') add(new THREE.CircleGeometry(0.075, 20), new THREE.MeshStandardMaterial({ color: 0x0a1428, metalness: 1, roughness: 0.05, envMap: ENV }), x, y, -0.935, g).rotation.y = Math.PI; return m; });
  // fuel tank inside (seen in x-ray)
  const tank = add(new THREE.SphereGeometry(0.42, 32, 20), new THREE.MeshStandardMaterial({ color: 0xff8a2a, emissive: HDR(1.2, 0.45, 0.1), emissiveIntensity: 0, transparent: true, opacity: 0 }), 0, -0.05, 0, g, false);
  // engine flame
  const flame = new THREE.Group(); flame.position.set(0, -1.3, 0); g.add(flame);
  const f1 = add(new THREE.ConeGeometry(0.34, 1.8, 24, 1, true).translate(0, -0.9, 0), glowMat(HDR(1.0, 1.2, 2.6), 0.85), 0, 0, 0, flame, false);
  const f2 = add(new THREE.ConeGeometry(0.18, 1.0, 24, 1, true).translate(0, -0.5, 0), glowMat(HDR(2.6, 2.6, 3.6), 1), 0, 0, 0, flame, false);
  f1.position.y = 0.25; f2.position.y = 0.25;
  const fs = sprite(HDR(1.2, 1.4, 2.8), 1.1, flame); fs.position.y = -0.3;
  flame.scale.setScalar(0.0001);
  // status LEDs (computer "thinking")
  const leds = [0, 1, 2, 3].map((i) => { const l = add(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: HDR(0.2, 2.5, 0.6) }), -0.5 + i * 0.12, -0.55, 0.76, g, false); return l; });
  return { g, bus, dish, wing, pnl, inst, tank, flame, leds, noz };
}
function deploy(c, k) { const e = smooth(clamp(k)); c.pnl[0].rotation.y = 0; c.pnl[1].rotation.y = lerp(Math.PI * 0.98, 0, e); c.pnl[2].rotation.y = lerp(-Math.PI * 0.98, 0, e); c.pnl[0].rotation.z = lerp(-Math.PI / 2, 0, e); }
function burn(c, k, flick = 0) { c.flame.scale.set(1, k < 0.001 ? 0.0001 : k * (1 + 0.08 * Math.sin(flick * 53) + 0.05 * Math.sin(flick * 97)), 1); if (k < 0.001) c.flame.scale.setScalar(0.0001); }

// ================================================================ MARS set: planet, craft, trajectories, Phobos, dust storm
const RM = 40, mars = makeMars(RM); mars.position.copy(MARS);
const craft = makeCraft({ s: 1 }); deploy(craft, 1);
const tube = (pts, r, m, closed = false) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(64, pts.length * 3), r, 8, closed), m, 0, 0, 0, scene, false);
// approach (hyperbola-like) from +x/-z, periapsis on the sun-lit side, then capture ellipse in the XZ plane
const peri = V(-RM * 1.18, 0, 0);
const approach = (k) => { const ang = lerp(-1.9, 0, k), rr = RM * 1.18 / Math.max(0.12, (0.55 + 0.45 * Math.cos(ang))); return V(-Math.cos(ang) * rr, 0, Math.sin(ang) * rr * 1.05); };   // k 0..1 -> peri
const capE = { a: RM * 3.2, e: 1 - (RM * 1.18) / (RM * 3.2) }, capB = capE.a * Math.sqrt(1 - capE.e ** 2);
const capPos = (E) => V(-(capE.a * (Math.cos(E) - capE.e)), 0, -capB * Math.sin(E));   // E=0 at periapsis (-x)
function keplerE(M, e) { let E = M; for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }
const appM = glowMat(HDR(1.0, 0.85, 0.4), 0), capM = glowMat(HDR(0.3, 1.8, 0.6), 0), badM1 = glowMat(HDR(2.2, 0.25, 0.2), 0), badM2 = glowMat(HDR(2.2, 0.25, 0.2), 0);
const appTube = tube([...Array(40)].map((_, i) => approach(i / 39)), 0.25, appM);
const capTube = tube([...Array(80)].map((_, i) => capPos(i / 80 * TAU)), 0.25, capM, true);
const crashTube = tube([...Array(30)].map((_, i) => { const k = i / 29, ang = lerp(0, 1.4, k), rr = lerp(RM * 1.18, RM * 0.92, k * k); return V(-Math.cos(ang) * rr, 0, -Math.sin(ang) * rr); }), 0.25, badM1);
const flyTube = tube([...Array(30)].map((_, i) => { const k = i / 29, ang = lerp(0, 1.9, k), rr = RM * 1.18 / Math.max(0.12, 0.62 + 0.38 * Math.cos(ang)); return V(-Math.cos(ang) * rr, 0, -Math.sin(ang) * rr); }), 0.25, badM2);
const phobos = (() => { const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], k = 0.8 + 0.35 * fbm(x * 2 + 5, y * 2 + z * 1.7, 4) - 0.15 * Math.exp(-((x - 0.6) ** 2 + (y - 0.3) ** 2 + (z - 0.6) ** 2) * 8); p[i] = x * k * 1.35; p[i + 1] = y * k * 0.95; p[i + 2] = z * k * 1.1; } g.computeVertexNormals();
  return add(g, new THREE.MeshStandardMaterial({ color: 0x6a5a50, roughness: 1, flatShading: false }), 0, 0, 0, scene, false); })(); phobos.scale.setScalar(2.2);
// dust storm: a swirling translucent layer on Mars
const stormTex = (() => { const w = 1024, h = 512, c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (const cxu of [0.05, 0.38, 0.72]) { const dx = (x - w * cxu) / 200, dy = (y - h * 0.6) / 95, r = Math.hypot(dx, dy); if (r > 1.4) continue; const ang = Math.atan2(dy, dx) + r * 1.4; const n = fbm(Math.cos(ang) * r * 2 + 4 + cxu * 9, Math.sin(ang) * r * 2, 5);
    v = Math.max(v, clamp((1.3 - r) * 1.2) * smooth(clamp((n - 0.35) * 2.5))); } const i = (y * w + x) * 4; d.data[i] = 252; d.data[i + 1] = 228; d.data[i + 2] = 192; d.data[i + 3] = 255 * Math.min(1, v * 1.3); }
  g.putImageData(d, 0, 0); return tex(c); })();
const storm = add(new THREE.SphereGeometry(RM * 1.012, 96, 48), new THREE.MeshStandardMaterial({ map: stormTex, transparent: true, opacity: 0, depthWrite: false, roughness: 1 }), 0, 0, 0, mars, false);
// signal rings sent from Earth / received (reused in several sets)
const ringM = glowMat(HDR(0.4, 1.4, 2.6), 0);
const rings = [...Array(6)].map(() => add(new THREE.TorusGeometry(1, 0.06, 8, 64), ringM.clone(), 0, -9999, 0, scene, false));

// ================================================================ HEL set: Sun, orbits, planets, transfer path, signal pulse
const RE_O = 50, RM_O = 76, sun3 = add(new THREE.SphereGeometry(6, 48, 24), new THREE.MeshBasicMaterial({ color: HDR(4, 2.6, 1.2), fog: false }), HEL.x, HEL.y, HEL.z, scene, false);
const sunGlow = sprite(HDR(1.6, 1.0, 0.45), 22); sunGlow.position.copy(HEL); const sunGlow2 = sprite(HDR(0.35, 0.18, 0.06), 48); sunGlow2.position.copy(HEL);
const orbitLine = (r, c) => { const pts = [...Array(181)].map((_, i) => P(HEL, Math.cos(i / 180 * TAU) * r, 0, -Math.sin(i / 180 * TAU) * r)); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.9, fog: false })); scene.add(l); return l; };
orbitLine(RE_O, HDR(0.5, 0.8, 1.6)); orbitLine(RM_O, HDR(1.6, 0.6, 0.35));
const hEarth = makeEarth(3.6); const hMars = makeMars(3.0);
const hEarthLbl = sprite(HDR(0.25, 0.5, 1.1), 3.2, hEarth); const hMarsLbl = sprite(HDR(1.1, 0.4, 0.2), 2.8, hMars);
const DEG = Math.PI / 180, TH_E0 = 200 * DEG;                       // Earth at launch; Mars then 68° ahead; transfer sweeps 224° in 298 days
const thE = (d) => TH_E0 + d * TAU / 365.25, thM = (d) => TH_E0 + 68 * DEG + d * TAU / 687;
const helPos = (r, th) => P(HEL, Math.cos(th) * r, 0, -Math.sin(th) * r);
const xfer = (k) => { const th = TH_E0 + 224 * DEG * k, rr = lerp(RE_O, RM_O, smooth(k)) + 6 * Math.sin(Math.PI * k); return helPos(rr, th); };
const xferM = glowMat(HDR(2.4, 1.8, 0.6), 0), xferPts = [...Array(120)].map((_, i) => xfer(i / 119));
const xferTube = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(xferPts), 240, 0.35, 8), xferM, 0, 0, 0, scene, false); xferTube.geometry.setDrawRange(0, 0);
const hCraft = sprite(HDR(3, 2.4, 1.2), 4); const ghostMars = makeMars(3.0); ghostMars.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; } });
const ghostRing = add(new THREE.TorusGeometry(4.2, 0.18, 8, 48).rotateX(Math.PI / 2), glowMat(HDR(2.2, 1.4, 0.5), 0), 0, -9999, 0, scene, false);
const lineEM = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(1, 0, 0)]), new THREE.LineDashedMaterial({ color: HDR(1.6, 1.6, 1.6), dashSize: 2, gapSize: 1.4, transparent: true, opacity: 0, fog: false })); scene.add(lineEM);
const pulse = sprite(HDR(0.6, 2.0, 3.2), 5);
// timelapse alignment line (window scene)
const alignM = glowMat(HDR(0.4, 2.2, 0.8), 0), alignLine = add(new THREE.CylinderGeometry(0.4, 0.4, 1, 8), alignM, 0, -9999, 0, scene, false);

// ================================================================ ORB set: Earth with orbit-raising ellipses (scaled: Earth r=8, 1 unit ≈ 800 km)
const RE = 8, oEarth = makeEarth(RE); oEarth.position.copy(ORB); oEarth.rotation.y = INDIA_ROT + 0.6;
const KM = RE / 6371, PERI = (6371 + 250) * KM;
const APO = [23550, 28825, 40186, 71636, 118642, 192874].map((x) => (6371 + x) * KM);
const ellPts = (apo, n = 160) => { const aa = (PERI + apo) / 2, e = (apo - PERI) / (apo + PERI), b = aa * Math.sqrt(1 - e * e); return [...Array(n)].map((_, i) => { const E = i / n * TAU; return P(ORB, aa * (Math.cos(E) - e), 0, b * Math.sin(E)); }); };
const ellPos = (apo, M) => { const aa = (PERI + apo) / 2, e = (apo - PERI) / (apo + PERI), b = aa * Math.sqrt(1 - e * e), E = keplerE(M, e); return P(ORB, aa * (Math.cos(E) - e), 0, b * Math.sin(E)); };
const ellM = APO.map(() => glowMat(HDR(0.9, 1.4, 2.4), 0));
const ells = APO.map((apo, i) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ellPts(apo), true), 320, 0.12 + 0.02 * i, 6, true), ellM[i], 0, 0, 0, scene, false));
const oCraft = sprite(HDR(3, 2.6, 1.5), 3.5); const oFlash = sprite(HDR(3, 1.8, 0.6), 0.001);
const escM = glowMat(HDR(2.4, 1.8, 0.6), 0), escPts = [...Array(60)].map((_, i) => { const k = i / 59, ang = lerp(0, 2.2, k), rr = PERI / Math.max(0.08, 0.5 + 0.5 * Math.cos(ang) - 0.12 * k); return P(ORB, -Math.cos(ang) * rr * -1, 0, Math.sin(ang) * rr); });
const escTube = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(escPts), 200, 0.3, 8), escM, 0, 0, 0, scene, false); escTube.geometry.setDrawRange(0, 0);
const stuckM = glowMat(HDR(2.4, 0.3, 0.25), 0), stuck = add(new THREE.TorusGeometry(RE * 1.5, 0.15, 8, 96).rotateX(Math.PI / 2), stuckM, ORB.x, ORB.y, ORB.z, scene, false);

// ================================================================ ELIMB set: Earth limb below, PSLV 4th stage, craft separates and opens its wing
const bigEarth = makeEarth(320); bigEarth.position.copy(P(ELIMB, 0, -332, 0)); bigEarth.rotation.set(0.5, INDIA_ROT + 0.3, 0.15);
const sepCraft = makeCraft({ s: 1 }); sepCraft.g.position.copy(P(ELIMB, 0, 0, 0));
const ps4 = new THREE.Group(); scene.add(ps4); ps4.position.copy(P(ELIMB, 0, -2.2, 0));
add(new THREE.CylinderGeometry(1.0, 1.0, 2.4, 32), whiteM, 0, -1.2, 0, ps4); add(new THREE.CylinderGeometry(1.0, 0.7, 0.5, 32), darkM, 0, 0.2, 0, ps4);
add(new THREE.LatheGeometry([...Array(10)].map((_, i) => { const k = i / 9; return new THREE.Vector2(0.15 + 0.35 * k, -2.4 - 0.7 * k); }), 24), darkM, 0, 0, 0, ps4);

// ================================================================ CR: control room (dark, glowing consoles, big wall screens, scientists)
const crRoom = new THREE.Group(); crRoom.position.copy(CR); scene.add(crRoom);
add(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.35, metalness: 0.3, envMap: ENV, envMapIntensity: 0.3 }), 0, 0, 0, crRoom);
add(new THREE.BoxGeometry(40, 9, 0.3), mat(0x14171e, 0.9), 0, 4.5, -11, crRoom); add(new THREE.BoxGeometry(0.3, 9, 30), mat(0x14171e, 0.9), -16, 4.5, 0, crRoom); add(new THREE.BoxGeometry(0.3, 9, 30), mat(0x14171e, 0.9), 16, 4.5, 0, crRoom);
add(new THREE.BoxGeometry(40, 0.3, 30), mat(0x0e1016, 0.9), 0, 9, 0, crRoom, false);
const scrC = cv(1600, 600), scrG = scrC.getContext('2d'), scrT = tex(scrC);
const wall = add(new THREE.PlaneGeometry(22, 8.25), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: true }), 0, 4.6, -10.8, crRoom, false);
const sideC = cv(800, 600), sideG = sideC.getContext('2d'), sideT = tex(sideC);
for (const x of [-12.5, 12.5]) add(new THREE.PlaneGeometry(5.6, 4.2), new THREE.MeshBasicMaterial({ map: sideT }), x, 4.4, -10.8, crRoom, false);
const crLight = new THREE.PointLight(0x6fa0ff, 70, 34, 1.4); crLight.position.set(0, 5, -6); crRoom.add(crLight);
const crWarm = new THREE.PointLight(0xffc890, 40, 30, 1.4); crWarm.position.set(0, 6, 8); crRoom.add(crWarm);
const crFill = new THREE.PointLight(0xfff2e6, 12, 14, 1.2); crFill.position.set(0, 2.6, 12.5); crRoom.add(crFill);
const consoleM = mat(0x2a303c, 0.5, 0.4), monM = new THREE.MeshBasicMaterial({ color: HDR(0.25, 0.7, 1.2) });
const PEOPLE = [];   // { std, alt, k }
const ROWS = [[-5, 1.0], [0, 0.0], [5, -1.0]];
for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -10 + i * 4, z = ROWS[r][0];
  add(new THREE.BoxGeometry(3.4, 1.0, 1.0), consoleM, x, 0.5, z, crRoom); const mm = add(new THREE.PlaneGeometry(0.9, 0.55), monM, x - 0.6, 1.45, z - 0.25, crRoom, false); mm.rotation.x = -0.2; const m2 = add(new THREE.PlaneGeometry(0.9, 0.55), monM, x + 0.6, 1.45, z - 0.25, crRoom, false); m2.rotation.x = -0.2;
  add(new THREE.BoxGeometry(1.0, 0.6, 0.06), mat(0x111111, 0.5), x - 0.6, 1.45, z - 0.28, crRoom).rotation.x = -0.2; add(new THREE.BoxGeometry(1.0, 0.6, 0.06), mat(0x111111, 0.5), x + 0.6, 1.45, z - 0.28, crRoom).rotation.x = -0.2; }
const COLS_F = [0xa8203e, 0x1e6e48, 0xc0581a, 0x5e2a7a, 0xb02a24, 0x23529a], COLS_M = [0xdfe8f2, 0xf4f4f0, 0xd8eadc, 0xe8dcc8, 0xbcd0ea, 0xcfd8e8], SKINS = [0x9a6a48, 0x7a5034, 0xb0805a, 0x8a5a3a];
const chairM = mat(0x22262e, 0.5, 0.3);
{ let q = 0; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { if (hash(q * 3.3) < 0.18) { q++; continue; } const female = hash(q * 7.1) < 0.45;
  const x = -10 + i * 4 + (hash(q) - 0.5) * 0.6, z = ROWS[r][0] + 0.75;
  const hm = makeHuman({ kind: female ? 'woman' : 'man', shirt: COLS_M[q % 6], saree: COLS_F[q % 6], skin: SKINS[q % 4], glasses: hash(q * 2.2) < 0.3, seed: q, pants: [0x2e3440, 0x3a3020, 0x202830][q % 3] });
  hm.g.position.set(x, 0, z); hm.g.rotation.y = Math.PI; crRoom.add(hm.g);
  const ch = new THREE.Group(); ch.position.set(x, 0, z + 0.12); crRoom.add(ch); add(new THREE.BoxGeometry(0.5, 0.08, 0.5), chairM, 0, 0.46, 0, ch); add(new THREE.BoxGeometry(0.5, 0.6, 0.07), chairM, 0, 0.8, 0.25, ch); add(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), chairM, 0, 0.22, 0, ch); add(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 16), chairM, 0, 0.03, 0, ch);
  PEOPLE.push({ h: hm, ch, k: q, cheerPose: hash(q * 1.7) < 0.6 ? 'cheer' : 'clap' }); q++; } }
// ceiling light panels (soft practicals)
for (let x = -12; x <= 12; x += 6) for (let z = -6; z <= 8; z += 7) add(new THREE.BoxGeometry(3, 0.06, 0.8), new THREE.MeshBasicMaterial({ color: HDR(1.1, 1.15, 1.25) }), x, 8.9, z, crRoom, false);
// hero group of women scientists in sarees, front of the room (the famous celebration)
const WOMEN = []; for (let i = 0; i < 5; i++) { const hm = makeHuman({ kind: 'woman', saree: COLS_F[(i * 2 + 1) % 6], skin: SKINS[i % 4], glasses: i === 2, seed: 40 + i }); hm.g.position.set(-3.2 + i * 1.6, 0, 8.6 + (i % 2) * 0.4); crRoom.add(hm.g); WOMEN.push(hm); }
const flashes = [...Array(5)].map(() => sprite(HDR(4, 4, 4), 0.001, crRoom));
function drawScreens(t) {
  const g = scrG, w = 1600, h = 600; g.fillStyle = '#04070d'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(80,140,255,0.15)'; g.lineWidth = 1; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  // trajectory plot: Mars and approach
  const cx = 520, cy = 310; g.fillStyle = '#c8603a'; g.beginPath(); g.arc(cx, cy, 70, 0, 7); g.fill();
  g.strokeStyle = '#ffd24a'; g.lineWidth = 4; g.setLineDash([12, 8]); g.beginPath(); g.ellipse(cx + 150, cy, 230, 110, 0, 0, 7); g.stroke(); g.setLineDash([]);
  const ph = t * 0.4; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + 150 + Math.cos(ph) * 230, cy + Math.sin(ph) * 110, 9, 0, 7); g.fill();
  const ok = t > a('aos') && t < a('ch7') + 4, lost = t > a('blackout') && t < a('aos');
  g.font = '800 46px BalooL, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#9ad0ff'; g.fillText('MOM · MARS ORBIT INSERTION', 900, 90);
  g.font = '800 38px BalooL, sans-serif'; g.fillStyle = '#cfe6ff';
  const vel = (22.1 - (t > a('ignite') ? Math.min(1, (t - a('ignite')) / (a('behind') - a('ignite') + 9)) * 1.1 : 0)).toFixed(3);
  g.fillText(`VEL  ${vel} km/s`, 900, 170); g.fillText(`ALT  ${(515 + 40 * Math.sin(t)).toFixed(0)} km`, 900, 225); g.fillText(`ENGINE  ${t > a('ignite') && t < a('cheer') ? 'ON' : 'OFF'}`, 900, 280);
  g.fillText(`IST  ${t < a('ignite') ? '07:1' + Math.min(6, Math.floor(t / 10) % 7) : t < a('aos') ? '07:' + (17 + Math.floor((t - a('ignite')) / 1.0) % 40) : '08:00'}`, 900, 335);
  g.font = '800 64px BalooL, sans-serif';
  if (lost) { g.fillStyle = Math.floor(t * 3) % 2 ? '#ff4040' : '#801818'; g.fillText('NO SIGNAL', 900, 450); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${0.2 * hash(i + Math.floor(t * 24) * 13)})`; g.fillRect(1200 * hash(i * 3.1 + Math.floor(t * 24)), 600 * hash(i * 1.7 + t), 6, 2); } }
  else if (ok) { g.fillStyle = '#5aff8a'; g.fillText('SIGNAL ACQUIRED ✓', 900, 450); }
  else { g.fillStyle = '#ffd24a'; g.fillText('TRACKING…', 900, 450); }
  scrT.needsUpdate = true;
  const s = sideG; s.fillStyle = '#04070d'; s.fillRect(0, 0, 800, 600); s.strokeStyle = '#5aff8a'; s.lineWidth = 4; s.beginPath(); for (let x = 0; x < 800; x += 6) { const y = 300 + (lost ? 0 : 80 * Math.sin(x * 0.03 + t * 6) * Math.sin(x * 0.007 + t)); x ? s.lineTo(x, y) : s.moveTo(x, y); } s.stroke(); sideT.needsUpdate = true;
}

// ================================================================ PAD: Sriharikota — sand, sea, launch tower, PSLV-XL
const padG = new THREE.Group(); padG.position.copy(PAD); scene.add(padG);
add(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: 1 }), 0, 0, 0, padG);
const sea = add(new THREE.PlaneGeometry(4000, 2000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a4a7a, roughness: 0.12, metalness: 0.4, envMap: ENV, envMapIntensity: 0.6 }), 0, 0.05, -1300, padG, false);
add(new THREE.BoxGeometry(60, 1.2, 60), mat(0x8a8a86, 0.85), 0, 0.6, 0, padG);
for (let i = 0; i < 60; i++) { const x = (hash(i * 3) - 0.5) * 900, z = 80 + 600 * hash(i * 7); add(new THREE.ConeGeometry(2 + 2 * hash(i), 9 + 6 * hash(i * 5), 6), mat(0x3a6a2a, 0.9), x, 5, z, padG); add(new THREE.CylinderGeometry(0.3, 0.4, 4, 5), mat(0x5a3a22, 0.9), x, 1.5, z, padG); }
const rocketM = new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.45, metalness: 0.05, envMap: ENV, envMapIntensity: 0.5 }), bandM = mat(0x55524c, 0.6), boosterM = new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: 0.5 });
const decal = (() => { const c = cv(512, 1024), g = c.getContext('2d'); g.fillStyle = '#f0eee8'; g.fillRect(0, 0, 512, 1024); const fx = 40, fy = 120; g.fillStyle = '#ff9933'; g.fillRect(fx, fy, 140, 30); g.fillStyle = '#ffffff'; g.fillRect(fx, fy + 30, 140, 30); g.fillStyle = '#138808'; g.fillRect(fx, fy + 60, 140, 30); g.strokeStyle = '#000080'; g.lineWidth = 3; g.beginPath(); g.arc(fx + 70, fy + 45, 11, 0, 7); g.stroke();
  g.save(); g.translate(300, 520); g.rotate(-Math.PI / 2); g.fillStyle = '#1a3a8a'; g.font = '800 120px BalooL, sans-serif'; g.textAlign = 'center'; g.fillText('PSLV', 0, 40); g.restore(); return tex(c); })();
function makePSLV(parent) {
  const g = new THREE.Group(); parent.add(g);
  add(new THREE.CylinderGeometry(1.4, 1.4, 20, 40), new THREE.MeshStandardMaterial({ map: decal, roughness: 0.45, envMap: ENV, envMapIntensity: 0.4 }), 0, 10, 0, g);   // PS1
  add(new THREE.CylinderGeometry(1.42, 1.42, 0.5, 40), bandM, 0, 20.2, 0, g); add(new THREE.CylinderGeometry(1.4, 1.4, 12.5, 40), rocketM, 0, 26.7, 0, g);   // PS2
  add(new THREE.CylinderGeometry(1.42, 1.42, 0.4, 40), bandM, 0, 33.1, 0, g); add(new THREE.CylinderGeometry(1.1, 1.4, 1.2, 40), rocketM, 0, 33.9, 0, g); add(new THREE.CylinderGeometry(1.1, 1.1, 3, 40), rocketM, 0, 36, 0, g);   // PS3
  add(new THREE.CylinderGeometry(1.6, 1.1, 1.0, 40), rocketM, 0, 38, 0, g); add(new THREE.CylinderGeometry(1.6, 1.6, 4.5, 40), rocketM, 0, 40.7, 0, g);   // heat shield
  add(new THREE.LatheGeometry([...Array(14)].map((_, i) => { const k = i / 13; return new THREE.Vector2(1.6 * Math.cos(k * Math.PI / 2) ** 0.8, k * 4.2); }), 40), rocketM, 0, 42.95, 0, g);
  for (let i = 0; i < 6; i++) { const ang = i / 6 * TAU + 0.26, bx = Math.cos(ang) * 2.45, bz = Math.sin(ang) * 2.45;   // 6 strap-ons (XL)
    add(new THREE.CylinderGeometry(0.5, 0.5, 12, 24), boosterM, bx, 7, bz, g); add(new THREE.ConeGeometry(0.5, 1.6, 24), boosterM, bx, 13.8, bz, g); add(new THREE.CylinderGeometry(0.42, 0.55, 0.9, 20), darkM, bx, 0.6, bz, g); add(new THREE.CylinderGeometry(0.52, 0.52, 0.3, 24), bandM, bx, 4, bz, g); }
  add(new THREE.CylinderGeometry(0.9, 1.3, 1.2, 24), darkM, 0, 0.4, 0, g);
  const fl = new THREE.Group(); g.add(fl); fl.position.y = -0.2;
  const fc = add(new THREE.ConeGeometry(2.6, 22, 32, 1, true).translate(0, -11, 0).rotateX(Math.PI).rotateX(Math.PI), glowMat(HDR(3.2, 1.8, 0.6), 0.85), 0, 0, 0, fl, false); fc.position.y = 0;
  const fcore = add(new THREE.ConeGeometry(1.4, 12, 32, 1, true).translate(0, -6, 0), glowMat(HDR(5, 4, 2.4), 1), 0, 0, 0, fl, false);
  const fglow = sprite(HDR(2.2, 1.3, 0.55), 18, fl); fglow.position.y = -6;
  const lt = new THREE.PointLight(0xffb060, 0, 300, 1.4); lt.position.y = -4; fl.add(lt);
  fl.scale.setScalar(0.0001); g.userData = { fl, lt }; return g;
}
const pslv = makePSLV(padG); pslv.position.set(0, 1.2, 0);
// umbilical tower (lattice) beside it
{ const tw = new THREE.Group(); tw.position.set(-9, 1.2, 0); padG.add(tw); const steel = mat(0xb8482a, 0.6, 0.5);
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) add(new THREE.BoxGeometry(0.35, 52, 0.35), steel, x, 26, z, tw);
  for (let y = 2; y < 52; y += 3) { add(new THREE.BoxGeometry(4.3, 0.2, 0.2), steel, 0, y, -2, tw); add(new THREE.BoxGeometry(4.3, 0.2, 0.2), steel, 0, y, 2, tw); add(new THREE.BoxGeometry(0.2, 0.2, 4.3), steel, -2, y, 0, tw); add(new THREE.BoxGeometry(0.2, 0.2, 4.3), steel, 2, y, 0, tw); const d = add(new THREE.BoxGeometry(0.15, 4.2, 0.15), steel, 0, y + 1.5, -2, tw); d.rotation.z = 0.8; }
  for (const y of [18, 30, 40]) add(new THREE.BoxGeometry(6, 0.4, 0.8), steel, 4.5, y, 0, tw); }
const smoke = particles(420, HDR(0.8, 0.78, 0.75), 14, { additive: false, opacity: 0.32 }); smoke.p.material.map = dotTex; smoke.p.material.depthWrite = false;
function padSmoke(t) { const t0 = a('liftoff'); for (let i = 0; i < smoke.n; i++) { const born = t0 - 0.6 + 7 * hash(i * 1.3), age = t - born;
  if (age < 0) { smoke.pos.set([0, -999, 0], i * 3); continue; } const ang = hash(i * 7.7) * TAU, sp = 6 + 18 * hash(i * 3.1), r = sp * Math.sqrt(age) * 2.2, up = Math.max(0, pslv.position.y - 1.2) * hash(i * 9.9);
  smoke.pos.set([PAD.x + Math.cos(ang) * r, PAD.y + 2 + age * 1.2 * hash(i) + (i % 4 === 0 ? up : 0), PAD.z + Math.sin(ang) * r], i * 3); } smoke.geo.attributes.position.needsUpdate = true; }

// ================================================================ ANT: Byalalu 32 m deep-space antenna at night
const antG = new THREE.Group(); antG.position.copy(ANT); scene.add(antG);
add(new THREE.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2a3a22, roughness: 1 }), 0, 0, 0, antG);
for (let i = 0; i < 18; i++) { const ang = i / 18 * TAU, r = 600 + 200 * hash(i); add(new THREE.ConeGeometry(160 + 80 * hash(i * 2), 90 + 70 * hash(i * 3), 7), new THREE.MeshStandardMaterial({ color: 0x1a2418, roughness: 1, flatShading: true }), Math.cos(ang) * r, 30, Math.sin(ang) * r, antG); }
add(new THREE.CylinderGeometry(9, 10, 3, 40), mat(0xb8b4aa, 0.9), 0, 1.5, 0, antG);
add(new THREE.CylinderGeometry(4.5, 5.5, 10, 8), mat(0xe8e6e0, 0.6), 0, 8, 0, antG);
const antHead = new THREE.Group(); antHead.position.set(0, 16, 0); antG.add(antHead);
add(new THREE.BoxGeometry(9, 4, 6), mat(0xeeeeea, 0.5), 0, 0, 0, antHead);
const antDish = new THREE.Group(); antDish.position.set(0, 3, 0); antHead.add(antDish);
add(new THREE.LatheGeometry([...Array(25)].map((_, i) => { const r = 16 * i / 24; return new THREE.Vector2(r, 4.2 * (r / 16) ** 2); }), 96), new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.85, metalness: 0.1, side: THREE.DoubleSide }), 0, 0, 0, antDish);
for (let i = 0; i < 4; i++) { const ang = i / 4 * TAU + 0.785; const r = add(new THREE.CylinderGeometry(0.12, 0.12, 13, 6), mat(0xdddddd, 0.6), 0, 0, 0, antDish); r.position.set(Math.cos(ang) * 6.5, 7.6, Math.sin(ang) * 6.5); r.lookAt(antDish.localToWorld(V(0, 13.5, 0))); r.rotateX(Math.PI / 2); }
add(new THREE.CylinderGeometry(0.9, 1.2, 2.2, 16), mat(0xdddddd, 0.6), 0, 13.5, 0, antDish);
antHead.rotation.y = 0.6; antDish.rotation.x = -0.75;
{ const fl = new THREE.SpotLight(0xffe0b0, 110, 120, 0.7, 0.6, 1.3); fl.position.set(26, 3, 30); fl.target.position.set(0, 18, 0); antG.add(fl, fl.target); }
const antLamp = sprite(HDR(3, 0.3, 0.2), 1.2, antDish); antLamp.position.set(0, 14.8, 0);
for (let i = 0; i < 6; i++) { const b = add(new THREE.BoxGeometry(14, 4, 9), mat(0xd8d4c8, 0.8), -60 + i * 10 * (i % 2 ? 1 : -1.2), 2, 40 + 15 * i, antG); const w = add(new THREE.PlaneGeometry(10, 1.2), new THREE.MeshBasicMaterial({ color: HDR(1.6, 1.3, 0.8) }), b.position.x, 2.6, b.position.z + 4.52, antG, false); }

// ================================================================ SW: garden swing (analogy for orbit raising)
const swG = new THREE.Group(); swG.position.copy(SW); scene.add(swG);
add(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5e8a3a, roughness: 1 }), 0, 0, 0, swG);
add(new THREE.CylinderGeometry(0.6, 0.9, 7, 10), mat(0x5a3a22, 0.9), -4, 3.5, 0, swG); const br = add(new THREE.CylinderGeometry(0.28, 0.4, 9, 8), mat(0x5a3a22, 0.9), 0, 6.4, 0, swG); br.rotation.z = Math.PI / 2;
for (let i = 0; i < 9; i++) add(new THREE.IcosahedronGeometry(2.4 + hash(i) * 1.2, 1), new THREE.MeshStandardMaterial({ color: 0x3f7a2a, roughness: 0.9, flatShading: true }), -4 + (hash(i * 3) - 0.3) * 8, 8 + hash(i * 5) * 2.5, (hash(i * 7) - 0.5) * 4, swG);
const swPivot = new THREE.Group(); swPivot.position.set(0.5, 6.2, 0); swG.add(swPivot);
for (const x of [-0.7, 0.7]) add(new THREE.CylinderGeometry(0.03, 0.03, 4.6, 6), mat(0xc8a878, 0.9), x, -2.3, 0, swPivot);
add(new THREE.BoxGeometry(1.7, 0.12, 0.6), mat(0x8a5a2a, 0.8), 0, -4.6, 0, swPivot);
const kidH = makeHuman({ kind: 'kid', shirt: 0xff8a1a, pants: 0x2a4a8a, skin: 0x9a6a48, seed: 77 }); swPivot.add(kidH.g); kidH.g.position.set(0, -4.55, 0.02); kidH.pose('swing', 0, 0);
for (let i = 0; i < 40; i++) add(new THREE.SphereGeometry(0.1, 6, 4), new THREE.MeshStandardMaterial({ color: [0xff5a8a, 0xffd23a, 0xffffff][i % 3] }), (hash(i) - 0.5) * 20, 0.1, (hash(i * 3) - 0.5) * 14 + 3, swG, false);
const swingAng = (t) => { const s0 = a('swing'); if (t < s0) return 0; const tt = t - s0, amp = Math.min(1.05, 0.18 + 0.2 * Math.floor(tt / 1.6) + 0.12 * ((tt % 1.6) / 1.6)); return amp * Math.sin(tt * TAU / 1.6); };

// ================================================================ ROAD: street + auto-rickshaw (₹7/km)
const rdG = new THREE.Group(); rdG.position.copy(ROAD); scene.add(rdG);
add(new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2), mat(0x8a8478, 1), 0, 0, 0, rdG); add(new THREE.PlaneGeometry(1000, 9).rotateX(-Math.PI / 2), mat(0x2a2a2e, 0.9), 0, 0.02, 0, rdG);
for (let x = -300; x < 300; x += 6) add(new THREE.PlaneGeometry(3, 0.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xeeeeee }), x, 0.03, 0, rdG, false);
for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1, x = -300 + (i >> 1) * 20 + 6 * hash(i), hh = 6 + 14 * hash(i * 3); add(new THREE.BoxGeometry(14, hh, 10), mat([0xe8c88a, 0xd88a6a, 0xa8c8d8, 0xf0e0c0, 0xc8a8d8][i % 5], 0.9), x, hh / 2, side * 14, rdG); }
const auto = new THREE.Group(); rdG.add(auto);
{ const yel = mat(0xffd21a, 0.5, 0.1), grn = mat(0x1a8a3a, 0.5, 0.1), blk = mat(0x111111, 0.6);
  add(new THREE.BoxGeometry(2.6, 0.9, 1.4), grn, 0, 0.75, 0, auto); add(new THREE.BoxGeometry(1.1, 0.9, 1.3), grn, 1.35, 0.85, 0, auto);
  const roof = add(new THREE.CylinderGeometry(0.72, 0.72, 2.9, 24, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xffd21a, roughness: 0.5, side: THREE.DoubleSide }), 0.1, 1.25, 0, auto); roof.rotation.set(0, 0, Math.PI / 2);
  add(new THREE.BoxGeometry(0.05, 0.8, 1.2), new THREE.MeshStandardMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.4 }), 1.45, 1.6, 0, auto);
  for (const [x, z] of [[1.6, 0], [-0.9, -0.62], [-0.9, 0.62]]) { const w = add(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 18), blk, x, 0.32, z, auto); w.rotation.x = Math.PI / 2; }
  add(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: HDR(3, 3, 2) }), 1.92, 0.95, 0, auto, false); }

// ================================================================ MS: Mars surface + rover ("Namaste")
const msG = new THREE.Group(); msG.position.copy(MS); scene.add(msG);
{ const g = new THREE.PlaneGeometry(900, 900, 220, 220).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), y = 1.2 * fbm(x / 9, z / 9, 4) + Math.max(0, r - 60) * 0.12 * fbm(x / 60, z / 60, 3) + (z < -150 ? (-150 - z) * 0.35 * fbm(x / 40, 3, 2) : 0); p.setY(i, y); const n = 0.8 + 0.3 * fbm(x / 4, z / 4, 3); col.set([0.72 * n, 0.38 * n, 0.22 * n], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); add(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 0, 0, 0, msG).receiveShadow = true;
  for (let i = 0; i < 140; i++) { const r = 0.2 + 0.9 * Math.pow(hash(i * 2.2), 3), x = (hash(i * 3) - 0.5) * 60, z = (hash(i * 7) - 0.5) * 60; const g2 = new THREE.IcosahedronGeometry(r, 1), pp = g2.attributes.position.array; for (let k = 0; k < pp.length; k += 3) { const s = 0.75 + 0.4 * hash(k + i); pp[k] *= s; pp[k + 1] *= s * 0.7; pp[k + 2] *= s; } g2.computeVertexNormals(); add(g2, new THREE.MeshStandardMaterial({ color: 0x6a3a26, roughness: 1, flatShading: true }), x, r * 0.3, z, msG); } }
const msSky = add(new THREE.SphereGeometry(800, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'varying vec3 vD; void main(){ float y = clamp(vD.y, 0.0, 1.0); vec3 c = mix(vec3(1.25,0.78,0.5), vec3(0.55,0.36,0.3), pow(y, 0.6)); gl_FragColor = vec4(c, 1.0); }' }), 0, 0, 0, msG, false);
const rover = new THREE.Group(); rover.position.set(0, 0, 0); msG.add(rover);
{ const wM = mat(0xe8e4dc, 0.5, 0.3), dk = mat(0x2a2622, 0.7), gold = new THREE.MeshStandardMaterial({ color: 0xc89a3a, metalness: 1, roughness: 0.3, envMap: ENV });
  add(new THREE.BoxGeometry(2.8, 0.7, 1.9), wM, 0, 1.25, 0, rover); add(new THREE.BoxGeometry(1.0, 0.8, 1.0), wM, -1.0, 1.9, 0, rover);
  for (const x of [-1.15, 0, 1.15]) for (const z of [-1.15, 1.15]) { const w = add(new THREE.CylinderGeometry(0.33, 0.33, 0.4, 20), dk, x, 0.34, z, rover); w.rotation.x = Math.PI / 2; add(new THREE.BoxGeometry(0.1, 0.7, 0.1), dk, x, 0.75, z * 0.85, rover); }
  add(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 8), wM, 0.95, 2.4, 0.55, rover); const head = add(new THREE.BoxGeometry(0.5, 0.35, 0.3), wM, 0.95, 3.25, 0.55, rover);
  for (const z of [0.45, 0.65]) { const l = add(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), dk, 1.22, 3.25, z, rover); l.rotation.z = Math.PI / 2; }
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 20), gold, 0.3, 1.65, -0.7, rover); add(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), wM, 1.6, 1.4, -0.5, rover).rotation.z = 1.1; }

// ================================================================ CLEAN: clean room — craft on a stand, engineers in bunny suits
const clG = new THREE.Group(); clG.position.copy(CLEAN); scene.add(clG);
add(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8ecf0, roughness: 0.3, metalness: 0.1, envMap: ENV, envMapIntensity: 0.4 }), 0, 0, 0, clG);
add(new THREE.BoxGeometry(40, 10, 0.3), mat(0xf4f6f8, 0.7), 0, 5, -12, clG); add(new THREE.BoxGeometry(0.3, 10, 40), mat(0xf4f6f8, 0.7), -14, 5, 0, clG); add(new THREE.BoxGeometry(0.3, 10, 40), mat(0xf4f6f8, 0.7), 14, 5, 0, clG);
for (let x = -10; x <= 10; x += 5) for (let z = -8; z <= 8; z += 4) add(new THREE.BoxGeometry(3.6, 0.08, 0.5), new THREE.MeshBasicMaterial({ color: HDR(2.4, 2.4, 2.3) }), x, 9.9, z, clG, false);
const clLight = new THREE.PointLight(0xffffff, 40, 40, 1.4); clLight.position.set(0, 9, 2); clG.add(clLight);
add(new THREE.CylinderGeometry(1.2, 1.5, 1.4, 24), mat(0x5a6a7a, 0.4, 0.6), 0, 0.7, 0, clG);
const clCraft = makeCraft({ s: 1.4, panels: false, parent: clG }); clCraft.g.position.set(0, 2.5, 0);
add(new THREE.BoxGeometry(6, 0.15, 0.15), mat(0xffd21a, 0.5), 0, 6.5, -1.2, clG); add(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6), mat(0x333333, 0.5), 0, 5.2, -1.2, clG);
const TECH = []; for (const [x, z, pose, ry] of [[-2.8, 1.2, 'reach', 0.6], [2.6, 1.6, 'hold', -0.7], [-1.2, 3.4, 'stand', 0.2], [3.6, -1.4, 'reach', -1.2], [-4.2, -1.6, 'stand', 1.0]]) { const hm = makeHuman({ kind: 'suit', seed: TECH.length + 60 }); hm.g.position.set(x, 0, z); hm.g.rotation.y = ry; clG.add(hm.g); hm.p = pose; TECH.push(hm); }
// big wall calendar (canvas, updates)
const calC = cv(1024, 512), calG = calC.getContext('2d'), calT = tex(calC); const cal = add(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: calT }), -5, 5.5, -11.8, clG, false);
function drawCal(t) { const g = calG; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#d8282a'; g.fillRect(0, 0, 1024, 110);
  const k = clamp((t - a('fifteen')) / (a('ch3') - a('fifteen'))), left = Math.max(0, Math.round(15 - k * 15));
  g.fillStyle = '#fff'; g.font = '800 70px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('लॉन्च तक', 512, 58);
  g.fillStyle = '#1a1a1a'; g.font = '800 260px BalooL, sans-serif'; g.fillText(String(left), 400, 320); g.font = '800 90px BalooD, BalooL, sans-serif'; g.fillText('महीने', 760, 330); calT.needsUpdate = true; }

// ================================================================ ST: dark studio — turntable (craft x-ray), rockets compared, cost bars, the note
const stG = new THREE.Group(); stG.position.copy(ST); scene.add(stG);
add(new THREE.CircleGeometry(60, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.6, metalness: 0.1 }), 0, 0, 0, stG);
const turn = add(new THREE.CylinderGeometry(2.6, 2.8, 0.3, 64), mat(0x1a1e28, 0.4, 0.6), 0, 0.15, 0, stG); add(new THREE.TorusGeometry(2.7, 0.03, 8, 96).rotateX(Math.PI / 2), glowMat(HDR(0.4, 1.4, 2.6), 1), 0, 0.31, 0, stG, false);
const stKey = new THREE.SpotLight(0xfff0e0, 110, 60, 0.5, 0.6, 1.5); stKey.position.set(6, 10, 8); stKey.target.position.set(0, 2, 0); stG.add(stKey, stKey.target);
const stRim = new THREE.SpotLight(0x80a8ff, 90, 60, 0.6, 0.6, 1.5); stRim.position.set(-8, 6, -8); stRim.target.position.set(0, 2, 0); stG.add(stRim, stRim.target);
const stCraft = makeCraft({ s: 1.25, parent: stG }); stCraft.g.position.set(0, 2.6, 0); deploy(stCraft, 1);
// rockets compared (offset in the studio)
const cmp = new THREE.Group(); cmp.position.set(-120, 0, 0); stG.add(cmp);
const pslv2 = makePSLV(cmp); pslv2.position.set(-7, 0, 0);
const holoM = new THREE.MeshBasicMaterial({ color: HDR(0.3, 0.9, 1.8), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, wireframe: true });
const big = makePSLV(cmp); big.position.set(9, 0, 0); big.scale.set(1.5, 1.75, 1.5); big.traverse((o) => { if (o.isSprite) o.visible = false; else if (o.isMesh) { if (o.material.blending === THREE.AdditiveBlending) o.visible = false; else o.material = holoM; } else if (o.isLight) o.intensity = 0; });
const cmpKey = new THREE.SpotLight(0xffffff, 900, 160, 0.5, 0.5, 1.2); cmpKey.position.set(0, 40, 50); cmpKey.target.position.set(0, 25, 0); cmp.add(cmpKey, cmpKey.target);
// the note (stylised, not a replica): pink paper with a craft motif
const noteC = cv(1600, 700), ng = noteC.getContext('2d'); { const gr = ng.createLinearGradient(0, 0, 1600, 700); gr.addColorStop(0, '#f2a8c8'); gr.addColorStop(1, '#d878a8'); ng.fillStyle = gr; ng.fillRect(0, 0, 1600, 700); ng.strokeStyle = 'rgba(120,30,80,0.35)'; for (let i = 0; i < 70; i++) { ng.lineWidth = 2; ng.beginPath(); ng.arc(800, 350, 40 + i * 9, 0, 7); ng.stroke(); }
  ng.fillStyle = '#7a1e50'; ng.font = '800 150px BalooL, sans-serif'; ng.fillText('₹2000', 70, 190); ng.font = '800 80px BalooD, BalooL, sans-serif'; ng.fillText('मंगलयान', 1050, 640);
  ng.save(); ng.translate(1180, 330); ng.fillStyle = '#c8901a'; ng.fillRect(-90, -90, 180, 180); ng.fillStyle = '#2a3a8a'; ng.fillRect(90, -40, 300, 80); ng.strokeStyle = '#eee'; ng.lineWidth = 10; ng.beginPath(); ng.ellipse(0, -150, 120, 40, 0, 0, 7); ng.stroke(); ng.restore();
  ng.fillStyle = '#c8901a'; ng.beginPath(); ng.arc(330, 450, 120, 0, 7); ng.fill(); }
const noteT = tex(noteC); const note = add(new THREE.PlaneGeometry(8, 3.5), new THREE.MeshStandardMaterial({ map: noteT, roughness: 0.7, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: noteT, emissiveIntensity: 0.25 }), 120, 3, 0, stG);

// ================================================================ photos (real, cited in youtube.txt)
const PH = {
  launch: await photo('img/launch.jpg', 'PSLV-C25 का लॉन्च, 5 नवंबर 2013 (असली)', 3.2),
  craft: await photo('img/craft.jpg', 'मंगलयान (असली, इसरो)', 3.0),
  tvac: await photo('img/tvac.jpg', 'परीक्षण के लिए ले जाया जाता मंगलयान (असली)', 3.2),
  tharsis: await photo('img/tharsis.png', 'मंगलयान से मंगल: थार्सिस और वैलेस मैरिनेरिस (असली)', 3.4),
  phobos: await photo('img/phobos.jpg', 'मंगलयान से फ़ोबोस, 14 अक्टूबर 2014 (असली)', 3.0),
};

// ================================================================ HEL lighting: a point light at the Sun (only reaches the diagram)
const sunPt = new THREE.PointLight(0xfff0e0, 6, 260, 0); sunPt.position.copy(HEL); scene.add(sunPt);

// ================================================================ camera: shots
const SPACE = (az = 2.2, e = 18, x = {}) => ({ space: true, sky: false, e, az, sun: 3.6, sunCol: '#fff2e4', ambI: 0.05, amb: '#26324a', fog: 0, exposure: 1.0, dof: 0.25, ...x });
const DIAG = { space: true, sky: false, e: 30, az: 1, sun: 0.0, ambI: 0.35, amb: '#40506a', fog: 0, exposure: 1.0, dof: 0 };
const ROOM = { sky: false, e: 40, az: 1, sun: 0.0, ambI: 0.75, amb: '#3a4a6a', fog: 0.012, fogCol: '#05070c', exposure: 1.15, dof: 0.6 };
const DAY = { e: 34, az: -1.1, fog: 0.0012, exposure: 0.95 }, GOLD = { e: 9, az: -1.3, fog: 0.0016 }, NIGHT = { e: -14, az: 1.2, fog: 0.0016, exposure: 0.9, ambI: 0.1, sun: 0.25 };
const WHITE = { sky: false, e: 50, az: 0.5, sun: 0.6, ambI: 0.9, amb: '#dfe6f0', fog: 0.004, fogCol: '#e8ecf2', exposure: 0.85, dof: 0.6 };
const STUDIO = { sky: false, e: 50, az: 0.8, sun: 0.25, ambI: 0.12, amb: '#3a4560', fog: 0.01, fogCol: '#05060a', exposure: 1.05, dof: 0.6 };
const MARSDAY = { sky: false, e: 22, az: 2.4, sunCol: '#ffe6c8', sun: 2.6, ambI: 0.45, amb: '#c88a6a', fog: 0.006, fogCol: '#c88a62', exposure: 0.95 };
const keys = [];
function shot(t0, t1, e0, l0, e1, l1, fov = 36, env = {}, fov1 = fov) { keys.push([t0, t0, e0, l0, fov, env]); if (e1) keys.push([t0, t1, e1, l1, fov1, env]); }
const N = (k) => a(k);
// approach point helper for close craft shots near Mars
const CP = approach(0.82);

// 0 hook — Mars looms, the small craft approaches
const HK = approach(0.64); shot(0, N('ctrl'), HK.clone().add(V(-7, 2.2, 9)), HK.clone().add(V(8, -2, -10)), HK.clone().add(V(-5, 1.4, 6.5)), HK.clone().add(V(8, -2.5, -10)), 34, SPACE(-0.7, 15));
shot(N('ctrl'), N('dist'), P(CR, 9, 3.6, 12), P(CR, 0, 3, -8), P(CR, 6, 3.2, 9), P(CR, 0, 3.2, -8), 40, ROOM);
shot(N('dist'), N('engine0'), P(HEL, 0, 210, 60), P(HEL, 0, 0, 0), P(HEL, 0, 170, 50), P(HEL, 0, 0, 0), 36, DIAG);
shot(N('engine0'), N('lost'), CP.clone().add(V(3.4, -2.6, 4.6)), CP.clone().add(V(0, -0.6, 0)), CP.clone().add(V(4.2, -1.9, 4.0)), CP.clone().add(V(0, -0.6, 0)), 32, SPACE(-0.7, 15, { dof: 0.6 }));
shot(N('lost'), N('nocmd'), V(10, 120, 60), V(-20, 0, -10), V(0, 140, 90), V(-30, 0, -20), 40, SPACE(-0.7, 25));
shot(N('nocmd'), N('self'), P(HEL, 30, 120, 120), P(HEL, 10, 0, 0), P(HEL, 20, 130, 110), P(HEL, 5, 0, 0), 38, DIAG);
shot(N('self'), N('title'), CP.clone().add(V(-1.0, -0.4, 2.6)), CP.clone().add(V(-0.3, -0.5, 0.7)), CP.clone().add(V(-0.6, -0.3, 2.0)), CP.clone().add(V(-0.3, -0.5, 0.7)), 30, SPACE(-0.7, 15, { dof: 0.8 }));
shot(N('title'), N('ch1'), V(0, 18, 150), V(0, 6, 0), V(0, 10, 120), V(0, 4, 0), 34, SPACE(-0.9, 12));
// ch1 — Mars, the hardest destination
shot(N('ch1'), N('japan'), V(0, 14, 135), V(0, 0, 0), V(-40, 30, 120), V(0, 0, 0), 36, SPACE(-0.5, 10));
shot(N('japan'), N('china'), V(30, 60, 150), V(-10, 0, 0), V(10, 70, 160), V(-10, 0, 0), 38, SPACE(-0.5, 20));
shot(N('china'), N('india'), P(ORB, 0, 25, 48), P(ORB, 0, 0, 0), P(ORB, 12, 22, 44), P(ORB, 0, 0, 0), 38, SPACE(-1.1, 20));
shot(N('india'), N('ch2'), P(ORB, -2, 6, 20), P(ORB, 0, 2, 0), P(ORB, -1, 4, 16), P(ORB, 0, 2.6, 0), 34, SPACE(-0.5, 25));
// ch2 — only 15 months
shot(N('ch2'), N('window'), P(CLEAN, 0, 6, 16), P(CLEAN, -2, 4, -6), P(CLEAN, 3, 5, 13), P(CLEAN, -2, 4.5, -6), 40, WHITE);
shot(N('window'), N('fifteen'), P(HEL, 0, 230, 40), P(HEL, 0, 0, 0), P(HEL, 0, 200, 90), P(HEL, 0, 0, 0), 36, DIAG);
shot(N('fifteen'), N('team'), P(CLEAN, 6, 3.2, 8), P(CLEAN, 0, 2.6, 0), P(CLEAN, 4, 2.8, 6), P(CLEAN, 0, 2.6, 0), 38, WHITE);
shot(N('team'), N('ch3'), P(CLEAN, -6, 2.4, 6), P(CLEAN, 0, 2.2, 0), P(CLEAN, -4.6, 2.6, 5), P(CLEAN, 0, 2.4, 0), 38, WHITE);
// ch3 — small rocket, big jugaad
shot(N('ch3'), N('weak'), P(PAD, 140, 18, 120), P(PAD, 0, 22, 0), P(PAD, 110, 16, 95), P(PAD, 0, 22, 0), 30, DAY);
shot(N('weak'), N('pslv'), P(ST, -120, 30, 88), P(ST, -120, 28, 0), P(ST, -120, 34, 80), P(ST, -120, 30, 0), 40, STUDIO);
shot(N('pslv'), N('trick'), P(PAD, 22, 4, 26), P(PAD, 0, 30, 0), P(PAD, 18, 3, 22), P(PAD, 0, 34, 0), 42, GOLD);
shot(N('trick'), N('perigee'), P(ORB, 0, 90, 60), P(ORB, 10, 0, 0), P(ORB, 0, 80, 50), P(ORB, 10, 0, 0), 38, SPACE(-0.3, 30));
shot(N('perigee'), N('swing'), P(ORB, 20, 70, 50), P(ORB, 12, 0, 0), P(ORB, 10, 80, 60), P(ORB, 15, 0, 0), 40, SPACE(-0.3, 30));
shot(N('swing'), N('six'), P(SW, 7, 3.2, 9), P(SW, 0.5, 3.0, 0), P(SW, 6, 2.6, 8), P(SW, 0.5, 2.8, 0), 40, DAY);
shot(N('six'), N('launch'), P(ORB, 60, 260, 180), P(ORB, 90, 0, 0), P(ORB, 40, 330, 220), P(ORB, 100, 0, 0), 40, SPACE(-0.3, 30));
// launch
shot(N('launch'), N('liftoff'), P(PAD, 60, 3, 70), P(PAD, 0, 22, 0), P(PAD, 50, 3, 60), P(PAD, 0, 24, 0), 36, DAY);
shot(N('liftoff'), N('liftoff') + 2.6, P(PAD, 34, 2, 40), P(PAD, 0, 14, 0), P(PAD, 36, 2, 42), P(PAD, 0, 22, 0), 46, DAY);
shot(N('liftoff') + 2.6, N('sep'), P(PAD, 80, 4, 90), P(PAD, 0, 40, 0), P(PAD, 90, 4, 100), P(PAD, 0, 140, 0), 40, DAY);
shot(N('sep'), N('tmi'), P(ELIMB, 9, 2.5, 13), P(ELIMB, 0, -0.4, 0), P(ELIMB, 8, 4.2, 11), P(ELIMB, 0, 1.0, 0), 36, SPACE(-0.4, 20, { dof: 0.4 }));
shot(N('tmi'), N('onway'), P(ORB, 120, 160, 200), P(ORB, 60, 0, 40), P(ORB, 160, 260, 320), P(ORB, 120, 0, 120), 40, SPACE(-0.3, 30));
shot(N('onway'), N('ch4'), V(-200, 4, 560), V(-170, 0, 500), V(-196, 3, 552), V(-170, 0, 500), 30, SPACE(-0.7, 10, { dof: 0.5 }));
// ch4 — the craft (studio)
shot(N('ch4'), N('fuel'), P(ST, 7, 4.2, 9), P(ST, 0, 2.6, 0), P(ST, 5.5, 3.6, 7.5), P(ST, 0, 2.6, 0), 36, STUDIO);
shot(N('fuel'), N('payload'), P(ST, 4, 3.2, 6), P(ST, 0, 2.4, 0), P(ST, 3.4, 3.0, 5.4), P(ST, 0, 2.4, 0), 36, STUDIO);
shot(N('payload'), N('ch5'), P(ST, 1.2, 3.0, -5.4), P(ST, 0, 2.6, 0), P(ST, -1.0, 2.8, -4.6), P(ST, 0, 2.6, 0), 36, STUDIO);
// ch5 — 300 days
shot(N('ch5'), N('ball'), P(HEL, 0, 200, 140), P(HEL, 0, 0, 0), P(HEL, -30, 160, 110), P(HEL, 0, 0, 0), 38, DIAG);
shot(N('ball'), N('dsn'), P(HEL, 40, 150, 60), P(HEL, -30, 0, -40), P(HEL, 30, 140, 40), P(HEL, -40, 0, -40), 36, DIAG);
shot(N('dsn'), N('ch6'), P(ANT, 36, 6, 40), P(ANT, 0, 18, 0), P(ANT, 28, 5, 32), P(ANT, 0, 20, 0), 40, NIGHT);
// ch6 — do or die
shot(N('ch6'), N('fear'), V(-90, 20, 50), V(-30, 0, -10), V(-80, 14, 40), V(-30, 0, -10), 34, SPACE(-0.7, 15));
shot(N('fear'), N('slow'), CP.clone().add(V(4.6, -2.2, 5.2)), CP.clone().add(V(0, -0.7, 0)), CP.clone().add(V(3.8, -2.6, 4.6)), CP.clone().add(V(0, -0.8, 0)), 32, SPACE(-0.7, 15, { dof: 0.6 }));
shot(N('slow'), N('ignite'), V(0, 110, 140), V(-10, 0, 0), V(0, 100, 150), V(-10, 0, 0), 40, SPACE(-0.7, 30));
shot(N('ignite'), N('behind'), peri.clone().add(V(4, 2.5, 7)), peri.clone().add(V(0, -0.5, -2)), peri.clone().add(V(3, 1.5, 5)), peri.clone().add(V(0, -0.5, -4)), 34, SPACE(-0.7, 15, { dof: 0.5 }));
shot(N('behind'), N('waiting'), V(0, 8, 190), V(-10, 0, 0), V(0, 8, 186), V(-10, 0, 0), 30, SPACE(-0.7, 15));
shot(N('waiting'), N('aos'), P(CR, -3, 3.4, 10), P(CR, 0, 3.0, -8), P(CR, -2.2, 3.2, 8.8), P(CR, 0, 3.2, -8), 40, ROOM);
shot(N('aos'), N('success'), P(ANT, -30, 4, 30), P(ANT, 0, 22, 0), P(ANT, -24, 3, 24), P(ANT, 0, 26, 0), 42, NIGHT);
shot(N('success'), N('cheer'), V(100, 40, 120), V(0, 0, 0), V(80, 30, 100), V(0, 0, 0), 38, SPACE(-0.7, 18));
shot(N('cheer'), N('ch7'), P(CR, 0, 3.4, 14), P(CR, 0, 1.8, 0), P(CR, 0, 2.8, 10), P(CR, 0, 1.8, 0), 44, ROOM);
// ch7 — history
shot(N('ch7'), N('fourth'), P(ORB, 0, 8, 26), P(ORB, 0, 2, 0), P(ORB, 4, 6, 20), P(ORB, 0, 2.5, 0), 36, SPACE(-0.5, 25));
shot(N('fourth'), N('namaste'), V(70, 26, 120), V(0, 0, 0), V(50, 20, 100), V(0, 0, 0), 38, SPACE(-0.7, 18));
shot(N('namaste'), N('ch8'), P(MS, 6, 2.2, 7), P(MS, 0, 1.8, 0), P(MS, 4.6, 1.8, 5.6), P(MS, 0, 1.9, 0), 38, MARSDAY);
// ch8 — cheap but brilliant
shot(N('ch8'), N('perkm'), P(ST, 6, 4, 8), P(ST, 0, 2.6, 0), P(ST, -6, 4, 8), P(ST, 0, 2.6, 0), 36, STUDIO);
shot(N('perkm'), N('photo'), P(ROAD, 4, 2.4, 13), P(ROAD, 0, 1.2, 0), P(ROAD, 7, 2.0, 11), P(ROAD, 5, 1.2, 0), 40, DAY);
shot(N('photo'), N('note'), P(CR, 0, 2.0, 15), P(CR, 0, 1.4, 8.8), P(CR, 0, 1.9, 13.5), P(CR, 0, 1.4, 8.8), 36, ROOM);
shot(N('note'), N('ch9'), P(ST, 120, 3.4, 9), P(ST, 120, 3, 0), P(ST, 121, 3.2, 7.5), P(ST, 120, 3, 0), 36, STUDIO);
// ch9 — six months promised, eight years served
shot(N('ch9'), N('images'), V(110, 50, 110), V(0, 0, 0), V(90, 40, 140), V(0, 0, 0), 38, SPACE(-0.7, 18));
shot(N('images'), N('phobos'), V(0, 10, 120), V(0, 0, 0), V(-10, 10, 110), V(0, 0, 0), 36, SPACE(-0.9, 15));
shot(N('phobos'), N('storm'), V(60, 10, 70), V(20, 0, 20), V(50, 8, 64), V(20, 0, 20), 36, SPACE(-0.9, 15));
shot(N('storm'), N('end22'), V(-20, 30, 100), V(0, 0, 0), V(-10, 20, 95), V(0, 0, 0), 36, SPACE(-1.1, 15));
shot(N('end22'), N('lesson'), V(-70, 10, 70), V(-46, 0, 30), V(-74, 12, 80), V(-46, 0, 30), 34, SPACE(-0.7, 6, { sun: 1.2 }));
shot(N('lesson'), N('today'), V(-30, 6, 160), V(0, 4, 0), V(-20, 8, 130), V(0, 4, 0), 34, SPACE(-0.4, 8));
shot(N('today'), total, V(-6, 8, 135), V(-8, 2, 0), V(-14, 6, 108), V(-10, 2, 0), 36, SPACE(-0.4, 8));

// ================================================================ animation
const F = film({ total, keys, exposure: 1.0, lens: true, shutter: 0.5 / 30, titles: [], labels: [], overlay: (g, t, u) => overlay(g, t, u) });
const camSpace = (t) => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; return keys[i][5] || {}; };
F.onCam((t, camera) => { sky.position.copy(camera.position); STARS.position.copy(camera.position); const e = camSpace(t); STARS.visible = !!e.space; });
const hide = (o) => o.position.set(0, -99999, 0);
function showCard(c, t, t0, t1, pos, faceTo, s = 1) { if (t < t0 - 0.05 || t > t1 + 0.4) { c.visible = false; return; } c.visible = true; const k = backOut(clamp((t - t0) / 0.45), 1.6) * (1 - smooth(clamp((t - t1) / 0.35))); c.position.copy(pos); c.lookAt(faceTo); c.scale.setScalar(Math.max(0.001, k * s)); c.rotateZ(0.04 * Math.sin(t * 0.9)); }

F.on((t) => {
  // ---------- Mars + main craft ----------
  mars.rotation.y = 1.2 + t * 0.006; storm.material.opacity = smooth(seg(t, N('storm'), N('storm') + 2)) * (1 - seg(t, N('end22'), N('end22') + 1)); storm.rotation.y = -mars.rotation.y - 1.885 + (t - N('storm')) * 0.02;
  let cp = null, burnK = 0;
  if (t < N('ctrl')) cp = approach(lerp(0.6, 0.68, t / N('ctrl')));
  else if (win(t, N('engine0'), N('lost')) || win(t, N('self'), N('title')) || win(t, N('fear'), N('slow'))) cp = CP.clone();
  else if (win(t, N('title'), N('ch1'))) cp = V(-14, 4, 46);
  else if (win(t, N('ch6'), N('fear'))) cp = approach(lerp(0.66, 0.74, seg(t, N('ch6'), N('fear'))));
  else if (win(t, N('ignite'), N('behind'))) cp = peri.clone().add(V(0, 0, lerp(2, -4, seg(t, N('ignite'), N('behind')))));
  else if (win(t, N('behind'), N('waiting'))) cp = V(-55, 5, 30).lerp(V(-20, 5, -60), smooth(seg(t, N('behind'), N('behind') + 5.5)));
  else if (win(t, N('success'), N('cheer')) || win(t, N('fourth'), N('namaste')) || win(t, N('ch9'), N('images')) || win(t, N('phobos'), N('end22'))) { const per = win(t, N('ch9'), N('images')) ? 2.2 : 26; cp = capPos(keplerE(TAU * ((t - N('success')) / per) + 0.6, capE.e)); }
  else if (win(t, N('end22'), N('today'))) cp = V(-46, 0, 30).add(V(0, 0.3 * Math.sin(t * 0.3), 0));
  else if (t >= N('today')) cp = V(-26, 2, 52);
  else if (win(t, N('onway'), N('ch4'))) cp = V(-188, 0.5, 532).add(V(0.4 * (t - N('onway')), 0, -0.6 * (t - N('onway'))));
  if (cp) { craft.g.position.copy(cp); craft.g.rotation.set(0.25, -0.6 + 0.25 * Math.sin(t * 0.05), 0.15); } else hide(craft.g);
  if (win(t, N('test4'), N('test4') + 1.6)) burnK = Math.sin(Math.PI * seg(t, N('test4') + 0.1, N('test4') + 1.5)) * 0.7;
  if (win(t, N('ignite'), N('behind') + 6)) burnK = smooth(seg(t, N('ignite'), N('ignite') + 0.5));
  burn(craft, burnK, t);
  const ledOn = !(t > N('end22') + 2.5 && t < N('today')); craft.leds.forEach((l, i) => { l.visible = ledOn && (Math.floor(t * (win(t, N('self'), N('title')) ? 9 : 2) + i * 1.7) % 3 !== 0); });
  // trajectories (top-down diagram + "would fly past")
  appM.opacity = win(t, N('slow'), N('ignite')) ? smooth(seg(t, N('slow'), N('slow') + 1)) : 0;
  badM1.opacity = win(t, N('slow'), N('ignite')) ? smooth(seg(t, N('toomuch'), N('toomuch') + 0.6)) * (1 - 0.6 * seg(t, N('toolittle') + 2, N('toolittle') + 3)) : 0;
  badM2.opacity = win(t, N('lost'), N('nocmd')) ? smooth(seg(t, N('lost') + 0.5, N('lost') + 2.5)) : win(t, N('slow'), N('ignite')) ? smooth(seg(t, N('toolittle'), N('toolittle') + 0.6)) * (1 - 0.6 * seg(t, N('toolittle') + 2, N('toolittle') + 3)) : 0;
  capM.opacity = win(t, N('slow'), N('ignite')) ? smooth(seg(t, N('toolittle') + 2.2, N('toolittle') + 3.2)) : win(t, N('success'), N('cheer')) ? 0.6 * smooth(seg(t, N('success'), N('success') + 1.5)) : 0;
  appTube.visible = appM.opacity > 0.01; crashTube.visible = badM1.opacity > 0.01; flyTube.visible = badM2.opacity > 0.01; capTube.visible = capM.opacity > 0.01;
  // Phobos
  const pa = (t - N('phobos')) * 0.12 - 0.6; phobos.position.set(Math.cos(pa) * 70, 4, -Math.sin(pa) * 70 * 0.6 + 10); phobos.rotation.set(t * 0.05, t * 0.08, 0);
  if (!win(t, N('images'), N('end22'))) phobos.position.y = -9999;

  // ---------- HEL diagram ----------
  let dE = 298, dM = 298;   // day since launch for Earth / Mars positions
  if (win(t, N('window'), N('fifteen'))) { dE = dM = (t - N('window') - 5.0) * 150; }
  if (win(t, N('ch5'), N('dsn'))) { dE = dM = 298 * smooth(clamp((t - N('journey')) / (N('dsn') - 1 - N('journey')))); }
  hEarth.position.copy(helPos(RE_O, thE(dE))); hMars.position.copy(helPos(RM_O, thM(dM))); hEarth.rotation.y = t * 0.5; hMars.rotation.y = t * 0.4;
  const showLine = win(t, N('dist'), N('engine0')) || win(t, N('nocmd'), N('self'));
  lineEM.material.opacity = showLine ? smooth(seg(t, (t < N('nocmd') ? N('dist') : N('nocmd')) + 0.3, (t < N('nocmd') ? N('dist') : N('nocmd')) + 1.2)) * 0.9 : 0;
  lineEM.geometry.setFromPoints([hEarth.position, hMars.position]); lineEM.computeLineDistances();
  if (win(t, N('nocmd'), N('self'))) { const k = clamp((t - N('signal')) / (N('self') - N('signal') - 0.2)); pulse.position.copy(hEarth.position).lerp(hMars.position, k); pulse.scale.setScalar(k > 0 && k < 1 ? 5 + 2 * Math.sin(t * 20) : 0.001); } else pulse.scale.setScalar(0.001);
  const jk = win(t, N('ch5'), N('dsn')) ? clamp((t - N('journey')) / (N('dsn') - 1 - N('journey'))) : 0;
  xferM.opacity = win(t, N('ch5'), N('dsn')) ? 1 : 0; xferTube.geometry.setDrawRange(0, Math.floor(smooth(jk) * xferTube.geometry.index.count / 6) * 6);
  if (win(t, N('ch5'), N('dsn'))) hCraft.position.copy(xfer(smooth(jk))); else hCraft.position.y = -9999;
  const showGhost = win(t, N('ball'), N('dsn')); ghostMars.position.copy(showGhost ? helPos(RM_O, TH_E0 + 224 * DEG) : V(0, -9999, 0)); ghostRing.position.copy(ghostMars.position); ghostRing.material.opacity = showGhost ? 0.8 + 0.2 * Math.sin(t * 6) : 0;
  // alignment flash in the timelapse
  { const diff = ((thM(dM) - thE(dE)) % TAU + TAU) % TAU, on = win(t, N('window'), N('fifteen')) && Math.abs(diff - 68 * DEG) < 9 * DEG;
    alignM.opacity = on ? 0.9 : 0; if (on) { const p1 = hEarth.position, p2 = hMars.position; alignLine.position.copy(p1).lerp(p2, 0.5); alignLine.scale.set(1, p1.distanceTo(p2), 1); alignLine.quaternion.setFromUnitVectors(V(0, 1, 0), p2.clone().sub(p1).normalize()); } else alignLine.position.y = -9999; }

  // ---------- ORB: orbit raising ----------
  const ob0 = N('ellipse'), stepT = [N('perigee') + 1.2, N('perigee') + 3.6, N('six') + 0.6, N('six') + 1.6, N('six') + 2.6];
  let nE = 0; stepT.forEach((s) => { if (t >= s) nE++; });
  const orbShow = win(t, N('trick'), N('swing')) || win(t, N('six'), N('launch')) || win(t, N('tmi'), N('onway'));
  ells.forEach((e, i) => { const show = orbShow && (t >= N('tmi') ? true : t >= ob0 && i <= nE); ellM[i].opacity = show ? (i === nE || t >= N('tmi') && i === 5 ? 1.0 : 0.3) * smooth(seg(t, i === 0 ? ob0 : stepT[i - 1], (i === 0 ? ob0 : stepT[i - 1]) + 0.5)) : 0; e.visible = ellM[i].opacity > 0.01; });
  if (orbShow && t >= ob0 && t < N('tmi')) { const cur = Math.min(nE, 5), base = cur === 0 ? ob0 : stepT[cur - 1], next = cur < 5 ? stepT[cur] : base + 6, M = TAU * clamp((t - base) / Math.max(0.6, next - base)) + Math.PI; oCraft.position.copy(ellPos(APO[cur], M)); }
  else if (win(t, N('tmi'), N('onway'))) { const k = seg(t, N('tmi') + 1.0, N('onway') - 0.5); oCraft.position.copy(k <= 0 ? ellPos(APO[5], TAU * seg(t, N('tmi'), N('tmi') + 1.0) + Math.PI) : escPts[Math.min(59, Math.floor(k * 59))]); escM.opacity = 1; escTube.geometry.setDrawRange(0, Math.floor(k * escTube.geometry.index.count / 6) * 6); }
  else oCraft.position.y = -9999;
  if (!win(t, N('tmi'), N('onway'))) escTube.geometry.setDrawRange(0, 0);
  { let fl = 0; for (const s of [...stepT, N('tmi') + 1.0]) fl = Math.max(fl, Math.exp(-Math.max(0, t - s) * 4) * (t >= s - 0.3 ? smooth(seg(t, s - 0.3, s)) : 0)); oFlash.position.copy(ellPos(APO[0], 0)); oFlash.scale.setScalar(Math.max(0.001, fl * 14)); }
  oEarth.rotation.y = (win(t, N('india'), N('ch2')) || win(t, N('ch7'), N('fourth'))) ? INDIA_ROT - 0.05 + 0.006 * (t - N('india')) % 0.2 : INDIA_ROT + 0.6 + t * 0.01; oEarth.userData.clouds.rotation.y = t * 0.004;
  stuckM.opacity = win(t, N('china'), N('india')) ? 0.9 : 0; stuck.visible = stuckM.opacity > 0;
  if (win(t, N('china'), N('india'))) { const ang = (t - N('china')) * 1.5; oCraft.position.copy(P(ORB, Math.cos(ang) * RE * 1.5, 0, -Math.sin(ang) * RE * 1.5)); }

  // ---------- ELIMB: separation ----------
  { const k = seg(t, N('sep') + 0.6, N('sep') + 3.4); sepCraft.g.position.copy(P(ELIMB, 0, 0.2 + 2.2 * smooth(k), 0)); sepCraft.g.rotation.set(0, t * 0.08, 0); deploy(sepCraft, seg(t, N('sep') + 2.2, N('sep') + 4.6)); ps4.position.copy(P(ELIMB, 0, -2.2 - 1.2 * smooth(k), 0)); ps4.rotation.set(0.1 * smooth(k), 0, 0.12 * smooth(k)); bigEarth.rotation.y = INDIA_ROT + 0.3 + t * 0.003; }

  // ---------- control room ----------
  const inCR = win(t, N('ctrl'), N('dist')) || win(t, N('waiting'), N('aos')) || win(t, N('cheer'), N('ch7')) || win(t, N('photo'), N('note'));
  if (inCR) drawScreens(t);
  const cheering = win(t, N('cheer'), N('ch7')) || win(t, N('photo'), N('note'));
  PEOPLE.forEach((p) => { const c = cheering && hash(p.k * 1.9) < 0.85; const worry = win(t, N('waiting'), N('aos')) || win(t, N('blackout'), N('aos')); p.h.pose(c ? p.cheerPose : worry && hash(p.k * 5.5) < 0.6 ? 'worry' : 'type', t); p.ch.visible = true; });
  WOMEN.forEach((o, i) => { o.g.visible = win(t, N('photo'), N('note')) || win(t, N('cheer'), N('ch7')); o.pose(i % 2 ? 'cheer' : 'clap', t); });
  flashes.forEach((f, i) => { const tt = N('photo') + 0.8 + i * 1.3; const k = Math.exp(-Math.max(0, t - tt) * 9) * (t >= tt ? 1 : 0); f.position.set(-2 + i * 1.2, 2.2, 11); f.scale.setScalar(Math.max(0.001, k * 3)); });
  crLight.intensity = win(t, N('waiting'), N('aos')) ? 35 : 70;

  // ---------- launch ----------
  { const lt = t - N('liftoff'), up = lt > 0 ? 0.5 * 7 * lt * lt + 1.5 * lt : 0; pslv.position.y = 1.2 + up; const ig = smooth(seg(t, N('liftoff') - 0.8, N('liftoff') + 0.2)); pslv.userData.fl.scale.set(ig, ig * (1 + 0.06 * Math.sin(t * 61)), ig); pslv.userData.lt.intensity = ig * 500; padSmoke(t); }

  // ---------- antenna ----------
  { const sending = win(t, N('dsn'), N('ch6')), recv = win(t, N('aos'), N('success')); antHead.rotation.y = 0.6 + 0.02 * Math.sin(t * 0.2);
    rings.forEach((r, i) => { if (!(sending || recv)) { r.position.y = -9999; return; } const per = 1.4, ph = ((t * (1 / per) + i / rings.length) % 1), k = recv ? 1 - ph : ph; const ax = V(0, 1, 0).applyQuaternion(antDish.getWorldQuaternion(new THREE.Quaternion())), base = antDish.getWorldPosition(V(0, 0, 0));
      r.position.copy(base).addScaledVector(ax, 14 + k * 60); r.quaternion.setFromUnitVectors(V(0, 0, 1), ax); r.scale.setScalar(4 + k * 10); r.material.opacity = (recv ? 1.2 : 0.9) * Math.sin(Math.PI * k); }); antLamp.visible = Math.floor(t * 1.5) % 2 === 0; }

  // ---------- swing ----------
  swPivot.rotation.x = swingAng(t); kidH.pose('swing', t, Math.max(0, -swingAng(t)));

  // ---------- road: auto drives ----------
  auto.position.set(-5 + (t - N('perkm')) * 1.6, 0, 2); auto.rotation.y = 0;

  // ---------- studio ----------
  stCraft.g.rotation.y = t * 0.25; turn.rotation.y = t * 0.25;
  { const xr = win(t, N('fuel'), N('ch5')) ? smooth(seg(t, N('fuel'), N('fuel') + 1)) : 0; foilM.opacity = 1 - 0.75 * xr; foilM.depthWrite = xr < 0.5; stCraft.tank.material.opacity = xr; stCraft.tank.material.emissiveIntensity = xr * (0.3 + 0.08 * Math.sin(t * 4)); craft.tank.material.opacity = 0; clCraft.tank.material.opacity = 0; sepCraft.tank.material.opacity = 0;
    const ins = win(t, N('payload'), N('ch5')); stCraft.inst.forEach((m, i) => { const on = ins && t > [N('camera'), N('methane'), N('others'), N('others') + 0.8, N('others') + 1.6][i]; m.material.emissive.setRGB(on ? 0.2 : 0, on ? 1.2 : 0, on ? 1.8 : 0); }); }
  note.rotation.set(0.08 * Math.sin(t * 0.7), 0.25 * Math.sin(t * 0.4), 0.03); note.position.y = 3 + 0.15 * Math.sin(t * 0.9);

  // ---------- clean room ----------
  if (win(t, N('ch2'), N('ch3'))) drawCal(t);
  clCraft.g.rotation.y = 0.4 + t * 0.03; TECH.forEach((o) => o.pose(o.p, t));

  // ---------- photo cards (placed near the active set, facing the camera) ----------
  showCard(PH.launch, t, N('liftoff') + 2.8, N('sep') - 0.1, P(PAD, 40, 60, 40), P(PAD, 90, 4, 100), 4.5);
  showCard(PH.craft, t, N('mass') + 0.3, N('fuel') - 0.2, P(ST, 3.6, 3.2, 4), P(ST, 7, 4, 9), 1.0);
  showCard(PH.tvac, t, N('team') + 0.2, N('ch3') - 0.2, P(CLEAN, -2.6, 2.6, 3), P(CLEAN, -5, 2.6, 5.4), 0.9);
  showCard(PH.tharsis, t, N('images') + 0.3, N('phobos') - 0.1, V(-12, 6, 88), V(-6, 10, 113), 1.5);
  showCard(PH.phobos, t, N('phobos') + 0.6, N('storm') - 0.1, V(44, 6.5, 57), V(52, 8, 66), 1.0);
});

// ================================================================ 2D overlay: chapter cards, stamps, counters, graphics
const FNT = (px) => `800 ${px}px BalooD, BalooL, sans-serif`;
const fmtIN = (n) => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; };
function overlay(g, t, { txt, pill, proj }) {
  const fade = (x, y, d = 0.3) => clamp(Math.min((t - x) / d, (y - t) / d));
  const box = (x, y, w, h, al, col = 'rgba(8,10,16,0.72)', r = 18) => { g.save(); g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.restore(); };
  // chapter cards
  const CH = [['ch1', 1, 'मंगल: सबसे मुश्किल मंज़िल'], ['ch2', 2, 'सिर्फ़ 15 महीने'], ['ch3', 3, 'छोटा रॉकेट, बड़ा जुगाड़'], ['ch4', 4, 'छोटा यान, बड़े सवाल'], ['ch5', 5, '300 दिन का अकेला सफ़र'], ['ch6', 6, 'करो या मरो'], ['ch7', 7, 'इतिहास बन गया'], ['ch8', 8, 'सस्ता, पर शानदार'], ['ch9', 9, '6 महीने का वादा, 8 साल का साथ']];
  for (const [k, n, s] of CH) { const t0 = N(k), al = fade(t0 - 0.1, t0 + 2.9, 0.35); if (al <= 0) continue; const sl = 1 - easeOut(clamp((t - t0) / 0.5));
    g.save(); g.globalAlpha = al; const gr = g.createLinearGradient(0, 0, 1100, 0); gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 380, 1300, 260);
    g.fillStyle = '#ff7a2a'; g.fillRect(110 - sl * 200, 430, 10, 160); g.restore();
    g.save(); g.globalAlpha = al; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = FNT(44); g.fillStyle = '#ff9a4a'; g.fillText(`अध्याय ${n}`, 150 - sl * 200, 465); g.font = FNT(86); g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.strokeText(s, 150 - sl * 200, 545); g.fillStyle = '#ffffff'; g.fillText(s, 150 - sl * 200, 545); g.restore(); }
  // stamp (top-left typewriter)
  const stamp = (t0, t1, s1, s2) => { const al = fade(t0, t1); if (al <= 0) return; const n1 = Math.floor(clamp((t - t0) / 1.0) * s1.length); box(60, 60, 820, s2 ? 150 : 96, al * 0.9);
    g.save(); g.globalAlpha = al; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = FNT(54); g.fillStyle = '#ffd24a'; g.fillText(s1.slice(0, n1), 92, 108); if (s2) { g.font = FNT(38); g.fillStyle = '#e8eef8'; g.fillText(s2, 92, 172); } g.restore(); };
  stamp(0.15, N('ctrl') + 2.4, '24 सितंबर 2014 · सुबह 7:17', 'मंगल से कुछ घंटे दूर');
  stamp(N('launch'), N('liftoff') + 1.5, '5 नवंबर 2013 · दोपहर 2:38', 'श्रीहरिकोटा · PSLV-C25');
  stamp(N('sep'), N('tmi') - 0.3, 'लॉन्च के लगभग 43 मिनट बाद', 'यान रॉकेट से अलग');
  stamp(N('tmi'), N('onway') - 0.3, '1 दिसंबर 2013', 'आख़िरी धक्का: धरती की पकड़ से बाहर');
  stamp(N('sep24'), N('fear') + 2, '24 सितंबर 2014', 'मंगल की कक्षा में घुसने का दिन');
  stamp(N('test4'), N('worked') + 1.2, '22 सितंबर 2014', 'इंजन का 4 सेकंड का टेस्ट');
  stamp(N('ignite'), N('behind'), 'सुबह 7:17 · इंजन चालू', 'लगभग 23 मिनट जलना है');
  stamp(N('aos'), N('success') + 0.5, 'सुबह लगभग 8:00', 'ब्यालालु: सिग्नल मिला!');
  stamp(N('dsn'), N('ch6') - 0.3, 'ब्यालालु, कर्नाटक', '32 मीटर का डीप-स्पेस एंटीना');
  stamp(N('end22'), N('lesson') - 0.3, 'अप्रैल 2022', 'ईंधन और बैटरी ख़त्म · संपर्क टूटा');
  // big centre statements
  const big = (t0, t1, s, col = '#ffffff', y = 520, px = 96, sub = null) => { const al = fade(t0, t1, 0.25); if (al <= 0) return; txt(s, 960, y, px, col, al, backOut(clamp((t - t0) / 0.35), 2), 14); if (sub) txt(sub, 960, y + px * 0.75, 44, '#e8eef8', al, 1, 8); };
  big(N('title') + 0.1, N('ch1') - 0.2, 'मंगलयान', '#ff8a3a', 470, 190, 'भारत: पहली ही कोशिश में मंगल तक');
  big(N('lost') + 0.3, N('nocmd') - 0.1, 'इंजन नहीं चला, तो…', '#ff5a4a', 170, 70, 'यान मंगल के पास से निकल जाता');
  big(N('self') + 0.2, N('title') - 0.1, 'सब कुछ, यान को ख़ुद करना था', '#ffd24a', 170, 64);
  big(N('miss'), N('fifteen') - 0.1, 'मौक़ा चूके तो: 2 साल से ज़्यादा इंतज़ार', '#ff8a4a', 160, 60);
  big(N('window') + 0.3, N('miss') - 0.1, 'धरती और मंगल: लगभग हर 26 महीने में एक मौक़ा', '#9ad8ff', 160, 54);
  big(N('blackout'), N('aos'), 'संपर्क टूटा', '#ff4a3a', 170, 96, 'यान मंगल के पीछे');
  big(N('success'), N('cheer'), 'मंगल की कक्षा में!', '#5aff8a', 170, 100, 'मार्स ऑर्बिट इंसर्शन सफल');
  big(N('firstnation'), N('asia'), 'पहली कोशिश में मंगल तक', '#ffd24a', 160, 76, 'ऐसा करने वाला दुनिया का पहला देश');
  big(N('asia'), N('fourth'), 'एशिया का पहला देश', '#ffd24a', 160, 84, 'जो मंगल की कक्षा तक पहुँचा');
  big(N('hausla'), N('today') - 0.1, 'बड़ा बजट नहीं, बड़ा हौसला', '#ffd24a', 500, 104);
  big(N('today') + 0.3, N('sub') - 0.1, 'और आज, नज़र फिर मंगल पर', '#ff8a3a', 170, 70);
  // distance + signal timer
  if (win(t, N('dist'), N('engine0'))) { const al = fade(N('dist') + 0.8, N('engine0')); const [x1, y1] = proj(hEarth.position), [x2, y2] = proj(hMars.position); pill('लगभग 22 करोड़ किलोमीटर', (x1 + x2) / 2, (y1 + y2) / 2 - 60, '#ffd24a', al, 44); pill('धरती', x1, y1 + 60, '#7ab8ff', al, 34); pill('मंगल', x2, y2 + 60, '#ff8a5a', al, 34); }
  if (win(t, N('nocmd'), N('self'))) { const al = fade(N('nocmd') + 0.2, N('self')), k = clamp((t - N('signal')) / (N('self') - N('signal') - 0.2)); const [x1, y1] = proj(hEarth.position), [x2, y2] = proj(hMars.position); pill('धरती', x1, y1 + 60, '#7ab8ff', al, 34); pill('मंगल', x2, y2 + 60, '#ff8a5a', al, 34);
    box(1380, 70, 480, 170, al); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(36); g.fillStyle = '#9ad8ff'; g.fillText('सिग्नल पहुँचने में', 1620, 115); g.font = FNT(70); g.fillStyle = '#ffffff'; g.fillText(`${(12.5 * k).toFixed(1)} मिनट`, 1620, 190); g.restore(); }
  // mission grid (50+ missions, more than half failed)
  if (win(t, N('fifty'), N('japan'))) { const al = fade(N('fifty'), N('japan')), n = 51, shown = Math.floor(clamp((t - N('fifty')) / 2.5) * n), redK = clamp((t - N('failed')) / 2.2);
    box(1180, 150, 660, 560, al); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(42); g.fillStyle = '#fff'; g.fillText('मंगल की ओर मिशन (2013 तक)', 1510, 200);
    for (let i = 0; i < shown; i++) { const cx = 1240 + (i % 9) * 66, cy = 270 + Math.floor(i / 9) * 66, fail = hash(i * 4.7) < 0.55 && i * 1 < redK * n * 1.5; g.fillStyle = fail ? '#ff4a3a' : '#5ad88a'; g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fill(); if (fail) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 9, cy - 9); g.lineTo(cx + 9, cy + 9); g.moveTo(cx + 9, cy - 9); g.lineTo(cx - 9, cy + 9); g.stroke(); } }
    g.font = FNT(40); g.fillStyle = '#ffd24a'; if (t > N('failed') + 0.6) g.fillText('आधे से ज़्यादा: नाकाम', 1510, 670); g.restore(); }
  if (win(t, N('usa'), N('japan'))) { const al = fade(N('usa'), N('japan')); ['अमेरिका', 'रूस', 'यूरोप'].forEach((s, i) => pill(`${s}: शुरुआती मिशन नाकाम`, 560, 330 + i * 110 + 20 * (1 - easeOut(clamp((t - N('usa') - i * 0.5) / 0.4))), '#ff8a6a', al * clamp((t - N('usa') - i * 0.5) / 0.3), 44)); }
  if (win(t, N('japan'), N('china'))) pill('जापान · नोज़ोमी (1998): मंगल की कक्षा तक नहीं पहुँचा', 960, 950 - 70, '#ff8a6a', fade(N('japan') + 0.3, N('china')), 44);
  if (win(t, N('china'), N('india'))) pill('चीन · यिंगहुओ-1 (2011): धरती की कक्षा में ही फँसा', 960, 880, '#ff8a6a', fade(N('china') + 0.3, N('india')), 44);
  if (win(t, N('india'), N('ch2'))) pill('अब बारी भारत की', 960, 880, '#ffd24a', fade(N('india') + 0.3, N('ch2')), 52);
  // calendar (approval -> launch)
  if (win(t, N('approve'), N('window'))) { const al = fade(N('approve'), N('window')); const card = (x, s1, s2, k, col) => { const yy = 330 + 30 * (1 - easeOut(k)); box(x - 210, yy, 420, 330, al * k, '#ffffff', 22); g.save(); g.globalAlpha = al * k; g.fillStyle = col; g.beginPath(); g.roundRect(x - 210, yy, 420, 90, [22, 22, 0, 0]); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(46); g.fillStyle = '#fff'; g.fillText(s1, x, yy + 47); g.font = FNT(120); g.fillStyle = '#1a1a1a'; g.fillText(s2, x, yy + 210); g.restore(); };
    card(620, 'मंज़ूरी', 'अग. 2012', clamp((t - N('approve')) / 0.4), '#2a8a5a'); card(1300, 'लॉन्च', 'नव. 2013', clamp((t - N('launchdate')) / 0.4), '#d8282a');
    if (t > N('launchdate') + 0.5) { g.save(); g.globalAlpha = al; g.strokeStyle = '#ffd24a'; g.lineWidth = 8; g.beginPath(); g.moveTo(860, 500); g.lineTo(1060, 500); g.stroke(); g.restore(); txt('15 महीने', 960, 450, 52, '#ffd24a', al, 1, 10); } }
  if (win(t, N('fifteen'), N('ch3'))) big(N('fifteen'), N('team'), 'सिर्फ़ 15 महीने', '#ffd24a', 160, 84);
  // rockets compared
  if (win(t, N('weak'), N('pslv'))) { const al = fade(N('weak') + 0.3, N('pslv')); const [x1, y1] = proj(P(ST, -127, 50, 0)), [x2, y2] = proj(P(ST, -111, 84, 0)); pill('PSLV (भारत के पास)', x1, y1 - 40, '#ffd24a', al, 40); pill('ज़रूरत: इससे कहीं ताक़तवर रॉकेट', x2, y2 - 40, '#7ad0ff', al, 40); }
  // orbit raising counter
  if (win(t, N('perigee'), N('swing')) || win(t, N('six'), N('launch'))) { const stepT = [N('perigee') + 1.2, N('perigee') + 3.6, N('six') + 0.6, N('six') + 1.6, N('six') + 2.6]; let n = 1; stepT.forEach((s) => { if (t >= s) n++; }); const al = win(t, N('perigee'), N('swing')) ? fade(N('perigee'), N('swing')) : fade(N('six'), N('launch'));
    box(1460, 70, 400, 150, al); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(38); g.fillStyle = '#9ad8ff'; g.fillText('कक्षा', 1660, 112); g.font = FNT(72); g.fillStyle = '#fff'; g.fillText(`${n} / 6`, 1660, 182); g.restore();
    if (win(t, N('perigee'), N('swing'))) { const [x, y] = proj(ellPos(APO[0], 0)); pill('धरती के सबसे पास: इंजन चालू', x + 260, y - 80, '#ffd24a', fade(N('perigee') + 0.6, N('swing')), 38); } }
  if (win(t, N('swing'), N('six'))) { const al = fade(N('swing') + 0.3, N('six')); pill('हर बार सही समय पर धक्का = हर बार और ऊँचा', 960, 160, '#ffd24a', al, 46); }
  // craft facts
  const counter = (t0, t1, val, unit, label, x = 1500, y = 180, col = '#ffd24a') => { const al = fade(t0, t1); if (al <= 0) return; const k = easeOut(clamp((t - t0) / 1.4)); box(x - 300, y - 110, 600, 230, al); txt(fmtIN(val * k), x, y - 6, 110, col, al, 1, 0); txt(unit, x, y + 74, 42, '#ffffff', al, 1, 0); if (label) txt(label, x, y - 82, 34, '#9ad8ff', al, 1, 0); };
  counter(N('mass') + 0.2, N('fuel') - 0.1, 1337, 'किलो', 'कुल वज़न');
  counter(N('fuel') + 0.2, N('payload') - 0.1, 852, 'किलो ईंधन', 'इसमें से');
  counter(N('payload') + 0.2, N('camera') - 0.1, 15, 'किलो · 5 उपकरण', 'वैज्ञानिक उपकरण');
  if (win(t, N('camera'), N('ch5'))) { const L = [[N('camera'), 'मार्स कलर कैमरा'], [N('methane'), 'मीथेन सेंसर'], [N('others'), 'तापमान (TIS)'], [N('others') + 0.8, 'हाइड्रोजन (LAP)'], [N('others') + 1.6, 'वायुमंडल (MENCA)']];
    L.forEach(([t0, s], i) => { const m = stCraft.inst[i], p = m.getWorldPosition(V(0, 0, 0)), [x, y, z] = proj(p); if (z > 1) return; const al = fade(t0, N('ch5')), lx = i < 2 ? 420 : 1500, ly = 260 + i * 120; g.save(); g.globalAlpha = al; g.strokeStyle = '#7ad0ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.stroke(); g.fillStyle = '#7ad0ff'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.restore(); pill(s, lx, ly, '#7ad0ff', al, 38); });
    if (win(t, N('methane'), N('others'))) pill('मीथेन: धरती पर ज़्यादातर जीवों से बनती है', 960, 900, '#ffd24a', fade(N('methane') + 1.2, N('others')), 40); }
  // journey days
  if (win(t, N('journey'), N('dsn'))) { const al = fade(N('journey'), N('dsn')), d = 298 * smooth(clamp((t - N('journey')) / (N('dsn') - 1 - N('journey')))); box(1460, 70, 400, 150, al); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(38); g.fillStyle = '#ffd24a'; g.fillText('सफ़र का दिन', 1660, 112); g.font = FNT(72); g.fillStyle = '#fff'; g.fillText(String(Math.round(d)), 1660, 182); g.restore();
    const [xs, ys] = proj(HEL); pill('सूरज', xs, ys + 70, '#ffd24a', al, 34); }
  if (win(t, N('ball'), N('dsn'))) { const [x, y] = proj(ghostMars.position); pill('10 महीने बाद मंगल यहाँ होगा', x, y - 70, '#ffb24a', fade(N('ball') + 0.4, N('dsn')), 40); }
  // engine label
  if (win(t, N('lam'), N('slow')) || win(t, N('engine0'), N('lost'))) { const p = craft.noz.getWorldPosition(V(0, 0, 0)), [x, y, z] = proj(p); if (z < 1) { const lab = t < N('lost') ? 'मुख्य इंजन: लगभग 300 दिन से बंद' : '440 न्यूटन का इंजन'; const al = t < N('lost') ? fade(N('engine0') + 0.4, N('lost')) : fade(N('lam') + 0.2, N('slow')); g.save(); g.globalAlpha = al; g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 260, y + 160); g.stroke(); g.restore(); pill(lab, Math.min(1600, x + 260), Math.min(900, y + 160), '#ffd24a', al, 40); } }
  if (win(t, N('worked'), N('slow'))) pill('इंजन चल पड़ा!', 960, 160, '#5aff8a', fade(N('worked'), N('slow')), 56);
  // MOI diagram labels
  if (win(t, N('slow'), N('ignite'))) { const al = fade(N('slow'), N('ignite')); pill('मंगल का गुरुत्व पकड़ ले, इतनी ही रफ़्तार कम करनी है', 960, 140, '#ffffff', al, 42);
    pill('ज़्यादा धीमा: मंगल से टकराता', 420, 760, '#ff6a5a', al * clamp((t - N('toomuch')) / 0.4), 40); pill('कम धीमा: आगे निकल जाता', 1500, 760, '#ff6a5a', al * clamp((t - N('toolittle')) / 0.4), 40); pill('बिल्कुल सही: मंगल की कक्षा', 960, 860, '#5aff8a', al * clamp((t - N('toolittle') - 2.2) / 0.4), 46); }
  if (win(t, N('burn'), N('behind'))) { const al = fade(N('burn'), N('behind') + 0.2), k = clamp((t - N('burn')) / (N('behind') - N('burn'))); box(1460, 70, 400, 150, al); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(36); g.fillStyle = '#ffd24a'; g.fillText('इंजन जल रहा है', 1660, 112); g.font = FNT(72); g.fillStyle = '#fff'; g.fillText(`${Math.floor(k * 23)} मिनट`, 1660, 182); g.restore(); }
  // history: the four agencies
  if (win(t, N('fourth'), N('namaste'))) { const al = fade(N('fourth'), N('namaste')); [['सोवियत संघ', '#c8c8c8'], ['नासा (अमेरिका)', '#c8c8c8'], ['यूरोप (ESA)', '#c8c8c8'], ['इसरो (भारत)', '#ffd24a']].forEach(([s, c], i) => { const k = clamp((t - N('fourth') - 0.6 - i * 0.9) / 0.35); if (k <= 0) return; const x = 330 + i * 420, y = 820; box(x - 190, y - 70, 380, 140, al * k, i === 3 ? 'rgba(80,50,0,0.85)' : 'rgba(8,10,16,0.78)'); txt(`${i + 1}`, x - 130, y, 64, c, al * k, 1, 0); txt(s, x + 30, y, 40, '#fff', al * k, 1, 0); }); txt('मंगल तक पहुँचने वाली अंतरिक्ष एजेंसियाँ', 960, 690, 46, '#ffffff', al, 1, 10); }
  if (win(t, N('namaste'), N('ch8'))) { const al = fade(N('namaste') + 0.5, N('ch8')), [x, y] = proj(P(MS, 0.95, 3.6, 0.55)); box(x + 30, y - 190, 560, 130, al, 'rgba(255,255,255,0.95)', 30); g.save(); g.globalAlpha = al; g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.moveTo(x + 70, y - 62); g.lineTo(x + 20, y - 10); g.lineTo(x + 130, y - 62); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(54); g.fillStyle = '#c8401a'; g.fillText('नमस्ते, मंगलयान!', x + 310, y - 125); g.restore(); pill('नासा का क्यूरियोसिटी रोवर', 960, 150, '#ffffff', al, 40); }
  // cost
  counter(N('c450'), N('gravity') - 0.1, 450, 'करोड़ रुपये', 'पूरे मिशन की लागत', 960, 470);
  if (win(t, N('gravity'), N('perkm'))) { const al = fade(N('gravity'), N('perkm')), k = easeOut(clamp((t - N('gravity')) / 1.0)); box(360, 300, 1200, 440, al); txt('बजट (लगभग)', 960, 350, 44, '#9ad8ff', al, 1, 0);
    [['मंगलयान', 7.4, '#ffd24a'], ['हॉलीवुड फ़िल्म "ग्रैविटी"', 10, '#9a9aa8']].forEach(([s, v, c], i) => { const y = 470 + i * 150; g.save(); g.globalAlpha = al; g.fillStyle = c; g.fillRect(820, y - 40, 640 * (v / 10) * k, 80); g.restore(); txt(s, 600, y, 44, '#fff', al, 1, 0); txt(`${v} करोड़ डॉलर`, 820 + 640 * (v / 10) * k + 150, y, 40, c, al * k, 1, 0); }); }
  if (win(t, N('perkm'), N('photo'))) { const al = fade(N('perkm') + 0.2, N('photo')); box(1300, 90, 520, 220, al); txt('लगभग', 1560, 140, 40, '#9ad8ff', al, 1, 0); txt('₹7 / किलोमीटर', 1560, 220, 78, '#ffd24a', al, 1, 0); if (t > N('auto')) pill('शहर के ऑटो-रिक्शा से भी सस्ता!', 960, 860, '#5aff8a', fade(N('auto'), N('photo')), 52); }
  if (win(t, N('women'), N('note'))) pill('इसरो की महिला वैज्ञानिक', 960, 160, '#ffd24a', fade(N('women'), N('note')), 46);
  if (win(t, N('note'), N('ch9'))) pill('2000 रुपये के नोट पर भी मंगलयान', 960, 160, '#ffd24a', fade(N('note') + 0.3, N('ch9')), 46);
  // 6 months vs 8 years
  if (win(t, N('sixm'), N('images'))) { const al = fade(N('sixm'), N('images')), k1 = easeOut(clamp((t - N('sixm')) / 0.8)), k2 = easeOut(clamp((t - N('eight')) / 1.6)); box(260, 640, 1400, 300, al);
    txt('योजना', 420, 720, 42, '#fff', al, 1, 0); g.save(); g.globalAlpha = al; g.fillStyle = '#9a9aa8'; g.fillRect(560, 690, 1000 * (0.5 / 8) * k1, 60); g.fillStyle = '#ffd24a'; g.fillRect(560, 820, 1000 * k2, 60); g.restore(); txt('6 महीने', 560 + 62 * k1 + 110, 720, 40, '#c8c8d0', al * k1, 1, 0);
    txt('असल में', 420, 850, 42, '#fff', al, 1, 0); if (k2 > 0) txt(`${(2014 + 8 * k2).toFixed(0)}`, Math.min(1480, 560 + 1000 * k2 - 70), 850, 44, '#1a1a1a', al, 1, 0); if (k2 > 0.95) txt('लगभग 8 साल!', 960, 600, 60, '#ffd24a', al, 1, 10); }
  // subscribe end card
  if (t > N('sub')) { const al = clamp((t - N('sub')) / 0.4); box(560, 380, 800, 300, al, 'rgba(10,10,16,0.82)', 30); txt('KaiseChaltaHai3D', 960, 450, 66, '#ffd24a', al, 1, 0); txt('ऐसी ही और कहानियों के लिए', 960, 530, 42, '#ffffff', al, 1, 0);
    g.save(); g.globalAlpha = al * (0.85 + 0.15 * Math.sin(t * 5)); g.fillStyle = '#e8281a'; g.beginPath(); g.roundRect(780, 572, 360, 80, 40); g.fill(); g.restore(); txt('सब्सक्राइब', 960, 614, 48, '#ffffff', al, 1, 0); }
}
