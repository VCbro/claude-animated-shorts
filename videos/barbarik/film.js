// बर्बरीक — खाटू श्याम (महाभारत लोक-कथा) — KISSA DASTAK. 1 unit = 1 m.
// Kurukshetra armies at origin (Pandava -x, Kaurava +x), hill HT, peepal tree PP, forest clearing TP (tapasya, hut), Khatu temple KT.
import { THREE, V, TAU, W, H, film, scene, renderer, mat, add, group, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, hash, fbm } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { barbarik, mother, ghatotkacha, bhim, brahmin, krishna, shyam, devotee } from './toon.js';

const total = 49.4;
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const HDR = (r, g, b) => new THREE.Color(r, g, b);
const svgURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const dotTex = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

// ================================================================ land
const HT0 = { x: 175, z: 40 }, PP = V(420, 0, 150), TP = V(-420, 0, 150), KT = V(0, 0, -620), LN = V(-420, 0, 215);
const bump = (x, z, cx, cz, h, r) => h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * r * r));
const hf = (x, z) => { const r = Math.hypot(x, z * 0.8); let y = 0.6 * fbm(x / 40, z / 40, 3) - 0.3; y += bump(x, z, HT0.x, HT0.z, 11, 20); y += Math.max(0, r - 820) * 0.22 * (0.5 + fbm(x / 120, z / 120, 3));
  const flat = (cx, cz, rr) => { const d = Math.hypot(x - cx, z - cz); return d < rr ? 1 : Math.max(0, 1 - (d - rr) / 15); };
  y *= 1 - 0.85 * Math.max(flat(PP.x, PP.z, 30), flat(TP.x, TP.z, 30), flat(LN.x, LN.z, 14), flat(KT.x, KT.z, 70)); return y; };
const HT = V(HT0.x, hf(HT0.x, HT0.z), HT0.z);
const green = (x, z) => clamp(Math.max(1 - Math.hypot(x - PP.x, z - PP.z) / 160, 1 - Math.hypot(x - TP.x, z - TP.z) / 200, 1 - Math.hypot(x - KT.x, z - KT.z) / 260) * 1.4 + 0.35 * (fbm(x / 70, z / 70, 3) - 0.4));
const detail = (() => { const c = cv(512, 512), g = c.getContext('2d'), d = g.createImageData(512, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const n = fbm(x / 18, y / 18, 4), i = (y * 512 + x) * 4, v = 180 + 70 * n; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(220, 220); return t; })();
{ const g = new THREE.PlaneGeometry(2700, 2700, 320, 320).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), dust = new THREE.Color(0xc8a66e), gr = new THREE.Color(0x5e8a3a), tc = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hf(x, z)); tc.copy(dust).lerp(gr, green(x, z)); const n = 0.85 + 0.3 * fbm(x / 9, z / 9, 2); col.set([tc.r * n, tc.g * n, tc.b * n], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); add(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: detail, roughness: 0.95 }), 0, 0, 0, scene, false).receiveShadow = true; }
// far ridges (Aravalli feel) and scattered trees
for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 1250; add(new THREE.ConeGeometry(130 + 70 * hash(i), 160 + 120 * hash(i * 3), 6), new THREE.MeshStandardMaterial({ color: 0x8a7a6a, roughness: 1, flatShading: true }), Math.cos(a) * r, 40, Math.sin(a) * r, scene, false); }
const trunkM = mat(0x5a3a22, 0.9), leafBlobM = new THREE.MeshStandardMaterial({ color: 0x3f6a2a, roughness: 0.85, flatShading: true });
{ const spots = []; for (let i = 0; i < 900 && spots.length < 520; i++) { const x = (hash(i * 3.1) - 0.5) * 1900, z = (hash(i * 7.7) - 0.5) * 1900; if (Math.abs(x) < 170 && Math.abs(z) < 110) continue; if (Math.hypot(x - PP.x, z - PP.z) < 34 || Math.hypot(x - TP.x, z - TP.z) < 26 || Math.hypot(x - LN.x, z - LN.z) < 14 || Math.abs(x - KT.x) < 60 && z < -500 || Math.hypot(x - HT.x, z - HT.z) < 30) continue; if (green(x, z) < 0.25 && hash(i) < 0.7) continue; spots.push([x, z, 0.7 + 0.8 * hash(i * 11)]); }
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.45, 1, 6), trunkM, spots.length), bl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), leafBlobM, spots.length * 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
  spots.forEach(([x, z, s], i) => { const y = hf(x, z); m4.compose(V(x, y + 2 * s, z), q, V(s, 4 * s, s)); tr.setMatrixAt(i, m4); for (let j = 0; j < 3; j++) { const r = (2.4 - 0.4 * j) * s * 1.4; m4.compose(V(x + (hash(i + j) - 0.5) * 2 * s, y + (4.5 + j * 1.3) * s, z + (hash(i * 2 + j) - 0.5) * 2 * s), q, V(r, r * 0.8, r)); bl.setMatrixAt(k++, m4); } });
  tr.castShadow = bl.castShadow = true; scene.add(tr, bl); }

// ================================================================ cut-outs
async function cutout(svgStr, { h = 1.7, border = 10, res = 1100, parent = scene } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const st = cv(w, hh), s2 = st.getContext('2d'); for (let a = 0; a < 24; a++) s2.drawImage(im, o + Math.cos(a / 24 * TAU) * border, o + Math.sin(a / 24 * TAU) * border, iw * sc, ih * sc);
  s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh);
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(st, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25, transparent: true, side: THREE.DoubleSide })); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); const grp = new THREE.Group(); grp.add(m); parent.add(grp); grp.userData.m = m; return grp;
}

// ================================================================ the arrow (BOLD hero object): gold shaft, glowing blue-white head, red fletching
const shaftM = new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 0.9, roughness: 0.25, envMap: ENV, envMapIntensity: 0.8 });
const headM = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, emissive: HDR(0.6, 1.0, 1.4), emissiveIntensity: 1, metalness: 0.6, roughness: 0.2 });
const fletchM = new THREE.MeshStandardMaterial({ color: 0xe2382e, side: THREE.DoubleSide, roughness: 0.6, emissive: 0x401010 });
function makeArrow(s = 1) {
  const g = group(0, -999, 0); add(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 10).rotateX(Math.PI / 2), shaftM, 0, 0, 0, g);
  add(new THREE.ConeGeometry(0.09, 0.32, 12).rotateX(Math.PI / 2), headM, 0, 0, 0.96, g); for (const z of [-0.5, 0.62]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10).rotateX(Math.PI / 2), shaftM, 0, 0, z, g);
  for (let i = 0; i < 3; i++) { const f = add(new THREE.PlaneGeometry(0.12, 0.34), fletchM, 0, 0, -0.66, g); f.rotation.set(Math.PI / 2, 0, i / 3 * TAU); f.translateX(0.07); }
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(0.7, 1.1, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.position.z = 1.0; gl.scale.setScalar(0.45); g.add(gl);
  g.scale.setScalar(s); const tr = particles(70, HDR(1.4, 2.2, 3.2), 0.22 * s); tr.p.material.map = dotTex; g.userData.trail = tr; return g; }
const _a = V(0, 0, 0), _b = V(0, 0, 0);
function flyArrow(ar, path, t, on = true) { // path(t) -> Vector3
  const tr = ar.userData.trail; if (!on) { ar.position.y = -999; for (let i = 0; i < tr.n; i++) tr.pos.set([0, -999, 0], i * 3); tr.geo.attributes.position.needsUpdate = true; return; }
  _a.copy(path(t)); _b.copy(path(t + 0.01)); ar.position.copy(_a); if (_b.distanceToSquared(_a) > 1e-8) ar.lookAt(_b);
  const moving = path(t - 0.06).distanceTo(_a) > 0.08;
  for (let i = 0; i < tr.n; i++) { if (!moving) { tr.pos.set([0, -999, 0], i * 3); continue; } const p = path(t - i * 0.006); tr.pos.set([p.x + (hash(i) - 0.5) * 0.04, p.y + (hash(i * 3) - 0.5) * 0.04, p.z], i * 3); } tr.geo.attributes.position.needsUpdate = true; }

// ================================================================ Kurukshetra: two armies (instanced 3D soldiers), banners, chariots
const SKIN = new THREE.Color(0xc98a58), GOLDC = new THREE.Color(0xe8b84a), WOOD = new THREE.Color(0x6a4a2a);
const colorGeo = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const bodyGeo = mergeGeometries([new THREE.CylinderGeometry(0.24, 0.3, 1.15, 8).translate(0, 0.62, 0), new THREE.SphereGeometry(0.3, 8, 6).scale(1.2, 0.6, 0.9).translate(0, 1.18, 0), new THREE.CylinderGeometry(0.34, 0.34, 0.06, 14).rotateX(Math.PI / 2).translate(-0.22, 0.95, 0.3)]);
const accGeo = mergeGeometries([colorGeo(new THREE.SphereGeometry(0.17, 10, 8).translate(0, 1.45, 0), SKIN), colorGeo(new THREE.ConeGeometry(0.19, 0.3, 8).translate(0, 1.66, 0), GOLDC), colorGeo(new THREE.CylinderGeometry(0.025, 0.025, 2.7, 5).translate(0.36, 1.3, 0.05), WOOD), colorGeo(new THREE.ConeGeometry(0.06, 0.24, 6).translate(0.36, 2.76, 0.05), new THREE.Color(0xdde4ea))]);
const SOL = []; // {x,z,y,side,vt}
for (const side of [-1, 1]) for (let ix = 0; ix < 46; ix++) for (let iz = 0; iz < 62; iz++) { const x = side * (26 + ix * 2.1 + (hash(ix * 31 + iz) - 0.5) * 0.7), z = -64 + iz * 2.1 + (hash(ix * 7 + iz * 13) - 0.5) * 0.7; SOL.push({ x, z, y: hf(x, z), side, vt: 1e9 }); }
const NS = SOL.length, bodyMesh = new THREE.InstancedMesh(bodyGeo, mat(0xffffff, 0.75), NS), accMesh = new THREE.InstancedMesh(accGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 }), NS);
bodyMesh.castShadow = accMesh.castShadow = true; bodyMesh.frustumCulled = accMesh.frustumCulled = false; scene.add(bodyMesh, accMesh);
const qL = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2), qR = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), m4 = new THREE.Matrix4(), tc = new THREE.Color();
SOL.forEach((s, i) => { tc.set(s.side < 0 ? [0xf0a020, 0xe89018, 0xf4b830][i % 3] : [0xb02030, 0x9a1a2a, 0xc02a3a][i % 3]); bodyMesh.setColorAt(i, tc); });
// who falls when (front ranks first): Kaurava loses 40% in [31.4,32.2], Pandava 60% in [32.2,33.0], Kaurava rest [33.0,33.6], Pandava rest [33.6,34.3]
for (const side of [-1, 1]) { const L = SOL.filter((s) => s.side === side).sort((a, b) => Math.abs(a.x) - Math.abs(b.x) + 0.3 * (hash(a.z) - 0.5)), n = L.length;
  const ph = side > 0 ? [[0, 0.4, 31.4, 32.2], [0.4, 1, 33.0, 33.6]] : [[0, 0.6, 32.2, 33.0], [0.6, 1, 33.6, 34.3]];
  for (const [f0, f1, t0, t1] of ph) for (let k = Math.floor(f0 * n); k < Math.floor(f1 * n); k++) L[k].vt = t0 + (t1 - t0 - 0.25) * (k - f0 * n) / ((f1 - f0) * n) + 0.08 * hash(k); }
let armyState = -1;
function placeArmy(t) { const live = t > 29.6 && t < 35.0, st = live ? 2 : 1; if (!live && armyState === 1) return; armyState = st;
  SOL.forEach((s, i) => { const k = live ? 1 - smooth(seg(t, s.vt, s.vt + 0.28)) : 1, sc = Math.max(0.0001, k); m4.compose(V(s.x, s.y - (1 - k) * 0.9, s.z), s.side < 0 ? qL : qR, V(sc, sc, sc)); bodyMesh.setMatrixAt(i, m4); accMesh.setMatrixAt(i, m4); });
  bodyMesh.instanceMatrix.needsUpdate = accMesh.instanceMatrix.needsUpdate = true; }
placeArmy(0);
// banners
const NB = 120, poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 7, 5).translate(0, 3.5, 0), mat(0x6a4a2a, 0.8), NB), flags = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.8, 1.1).translate(0.9, 6.3, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.7, emissive: 0x222222 }), NB);
const BAN = []; for (let i = 0; i < NB; i++) { const side = i < NB / 2 ? -1 : 1, x = side * (30 + 90 * hash(i * 3)), z = -60 + 120 * hash(i * 7); BAN.push({ x, z, side }); m4.compose(V(x, hf(x, z), z), new THREE.Quaternion(), V(1, 1, 1)); poles.setMatrixAt(i, m4); flags.setMatrixAt(i, m4); tc.set(side < 0 ? [0xffc21a, 0xff8a1a, 0xffffff][i % 3] : [0xd81e2e, 0x2a2a2a, 0x8a1a8a][i % 3]); flags.setColorAt(i, tc); }
poles.frustumCulled = flags.frustumCulled = false; scene.add(poles, flags);
// chariots on the front lines
const chM = { wood: mat(0x8a5a2a, 0.7), gold: new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 1, roughness: 0.3, envMap: ENV }), horse: mat(0xf2efe8, 0.7), dark: mat(0x3a2a22, 0.8) };
const CHAR = [];
for (const side of [-1, 1]) for (let i = 0; i < 12; i++) { const x = side * 20, z = -55 + i * 10, g = group(x, hf(x, z), z); g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  add(new THREE.BoxGeometry(1.8, 0.9, 1.4), chM.wood, 0, 1.2, 0, g); add(new THREE.BoxGeometry(1.9, 0.12, 1.5), chM.gold, 0, 1.7, 0, g);
  for (const zz of [-0.85, 0.85]) { const w = add(new THREE.TorusGeometry(0.72, 0.07, 6, 24), chM.gold, 0, 0.75, zz, g); w.rotation.y = 0; }
  add(new THREE.CylinderGeometry(0.04, 0.05, 5, 6), chM.wood, -0.6, 3.6, 0, g); const fl = add(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshStandardMaterial({ color: side < 0 ? 0xffb21a : 0xd81e2e, side: THREE.DoubleSide, emissive: 0x332200 }), 0.1, 5.6, 0, g); CHAR.push(fl);
  for (const zz of [-0.45, 0.45]) { add(new THREE.BoxGeometry(0.5, 0.7, 1.7).rotateY(Math.PI / 2), chM.horse, 0, 1.25, 0, group(0, 0, 0, g)).position.set(2.6, 1.25, zz);
    const nk = add(new THREE.BoxGeometry(0.28, 0.8, 0.3), chM.horse, 3.5, 1.75, zz, g); nk.rotation.z = -0.5; add(new THREE.BoxGeometry(0.55, 0.26, 0.26), chM.horse, 3.85, 2.1, zz, g);
    for (const lx of [2.0, 3.2]) add(new THREE.CylinderGeometry(0.06, 0.05, 0.95, 5), chM.horse, lx, 0.47, zz, g); } }
const dust = particles(260, HDR(1.2, 0.95, 0.7), 2.2, { additive: false, opacity: 0.1 }); dust.p.material.map = dotTex;
for (let i = 0; i < dust.n; i++) dust.pos.set([(hash(i) - 0.5) * 300, 0.6 + 4 * hash(i * 3), (hash(i * 5) - 0.5) * 160], i * 3); dust.geo.attributes.position.needsUpdate = true;
const sparks = particles(1600, HDR(3, 1.5, 0.5), 0.9); sparks.p.material.map = dotTex; const SPK = [...Array(sparks.n)].map((_, j) => Math.floor(hash(j * 17.3) * NS));
const beam = add(new THREE.CylinderGeometry(7, 7, 200, 40, 1, true), glowMat(HDR(1.6, 1.2, 0.4), 0), 0, 100, 0, scene, false);
const beamRing = add(new THREE.TorusGeometry(9, 0.5, 8, 64).rotateX(Math.PI / 2), glowMat(HDR(3, 2.2, 0.8), 0), 0, 0.6, 0, scene, false);
const hookArrows = [0, 1, 2].map(() => makeArrow(3));

// ================================================================ lineage pedestals (LN): Bhim -> Ghatotkacha -> Barbarik, glowing gold links
const stoneM = new THREE.MeshStandardMaterial({ color: 0xd8cbb4, roughness: 0.7 });
const LB = hf(LN.x, LN.z), LIN = []; for (const [dx, hh, dz] of [[-1.6, 4.6, -6], [1.7, 2.5, -3], [-0.3, 0.7, 0]]) { const x = LN.x + dx, z = LN.z + dz; add(new THREE.CylinderGeometry(1.2, 1.4, hh + 1, 24), stoneM, x, LB + (hh - 1) / 2, z, scene); add(new THREE.TorusGeometry(1.22, 0.07, 8, 40).rotateX(Math.PI / 2), chM.gold, x, LB + hh, z, scene); LIN.push(V(x, LB + hh, z)); }
const linkM = glowMat(HDR(2.6, 1.9, 0.6), 0), links = [0, 1].map((i) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([LIN[i].clone().add(V(0, 0.05, 1.25)), LIN[i].clone().lerp(LIN[i + 1], 0.5).add(V(0, 0.4, 1.6)), LIN[i + 1].clone().add(V(0, 0.05, 1.25))]), 30, 0.07, 8), linkM, 0, 0, 0, scene, false));
const cBhim = await cutout(bhim({ pose: 'proud' }), { h: 2.5, res: 900 }), cGhat = await cutout(ghatotkacha(), { h: 2.75, res: 900 }), cBarL = await cutout(barbarik(), { h: 2.1, res: 900 });
cBhim.position.copy(LIN[0]); cGhat.position.copy(LIN[1]); cBarL.position.copy(LIN[2]);

// ================================================================ forest clearing TP: hut, yagya kund + fire, clay pots on posts (targets)
const mud = mat(0xb07a4a, 0.95), thatch = (() => { const c = cv(512, 256), g = c.getContext('2d'); g.fillStyle = '#b8924a'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 1400; i++) { g.strokeStyle = ['#8a6a2a', '#d8b86a', '#a07a3a'][i % 3]; g.lineWidth = 1.5; const x = 512 * hash(i * 3), y = 256 * hash(i * 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 18); g.stroke(); } return tex(c); })();
{ const hx = TP.x - 7.5, hz = TP.z - 1.5, y = hf(hx, hz); add(new THREE.CylinderGeometry(2.4, 2.5, 2.3, 28), mud, hx, y + 1.15, hz); add(new THREE.ConeGeometry(3.4, 2.6, 28), new THREE.MeshStandardMaterial({ map: thatch, roughness: 1 }), hx, y + 3.6, hz);
  add(new THREE.PlaneGeometry(1.0, 1.7), mat(0x1a120c, 1), hx + 0.6, y + 0.85, hz + 2.48, scene, false).rotation.y = 0.25; add(new THREE.BoxGeometry(0.7, 0.7, 0.7), mat(0xc8643a, 0.8), TP.x - 3.4, y + 0.35, TP.z - 1.5); for (let i = 0; i < 6; i++) add(new THREE.IcosahedronGeometry(0.22, 1), leafBlobM, TP.x - 3.4 + (hash(i) - 0.5) * 0.4, y + 0.9 + 0.25 * hash(i * 3), TP.z - 1.5 + (hash(i * 5) - 0.5) * 0.4, scene, false); }
const KUND = V(TP.x, hf(TP.x, TP.z + 1.7), TP.z + 1.7); { const brick = mat(0xa8482a, 0.9); for (let i = 0; i < 4; i++) { const b = add(new THREE.BoxGeometry(1.5, 0.35, 0.25), brick, 0, 0, 0); b.position.copy(KUND).add(V(Math.cos(i * Math.PI / 2) * 0.62, 0.17, Math.sin(i * Math.PI / 2) * 0.62)); b.rotation.y = i * Math.PI / 2 + Math.PI / 2; }
  for (let i = 0; i < 6; i++) { const l = add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 5), mat(0x4a2a1a, 0.9), 0, 0, 0); l.position.copy(KUND).add(V((hash(i) - 0.5) * 0.4, 0.2, (hash(i * 3) - 0.5) * 0.4)); l.rotation.set(1.2, i, 0.3); } }
const fire = particles(90, HDR(1.3, 0.42, 0.08), 0.16); fire.p.material.map = dotTex; const embers = particles(60, HDR(3, 1.8, 0.6), 0.08); embers.p.material.map = dotTex;
const fireL = new THREE.PointLight(0xff8a3a, 0, 40, 1.6); fireL.position.copy(KUND).add(V(0, 1.2, 0)); scene.add(fireL);
const POTS = []; for (let i = 0; i < 7; i++) { const a = -0.95 + i * 0.317, r = 13 + 3 * hash(i * 3), x = TP.x + Math.sin(a) * r, z = TP.z - 2 - Math.cos(a) * r, y = hf(x, z), g = group(x, y, z);
  add(new THREE.CylinderGeometry(0.07, 0.09, 1.6, 6), mat(0x6a4a2a, 0.9), 0, 0.8, 0, g); const pot = add(new THREE.SphereGeometry(0.42, 18, 12).scale(1, 0.9, 1), mat(0xb8582e, 0.8), 0, 1.85, 0, g); add(new THREE.CylinderGeometry(0.2, 0.26, 0.18, 16), mat(0xa04a26, 0.8), 0, 2.27, 0, g);
  add(new THREE.TorusGeometry(0.43, 0.03, 6, 30).rotateX(Math.PI / 2), mat(0xf4f0e0, 0.6), 0, 1.92, 0, g, false);
  const ring = add(new THREE.TorusGeometry(0.62, 0.05, 8, 40), glowMat(HDR(3.2, 0.5, 0.3), 0), 0, 1.9, 0, g, false); POTS.push({ g, pot, ring, p: V(x, y + 1.9, z) }); }
const shards = particles(7 * 40, HDR(2.2, 1.0, 0.5), 0.16); shards.p.material.map = dotTex;
const tapArrows = [0, 1, 2].map(() => makeArrow(1.3)); const skyBeam = add(new THREE.CylinderGeometry(0.1, 0.1, 80, 12, 1, true), glowMat(HDR(1.6, 1.3, 0.6), 0), KUND.x, KUND.y + 40, KUND.z, scene, false);
const HOV = (i, t) => V(KUND.x - 1.2 + i * 1.2, KUND.y + 2.6 + 0.12 * Math.sin(t * 2 + i), KUND.z + 0.3);
const curve1 = new THREE.CatmullRomCurve3([HOV(0, 9.82), ...POTS.map((p) => p.p.clone().add(V(0, 0.35, 0))), V(TP.x + 30, 30, TP.z - 8)]);
const curve2 = new THREE.CatmullRomCurve3([HOV(1, 11.02), ...POTS.map((p) => p.p.clone()), V(TP.x + 26, 26, TP.z - 8)]);
const NC = POTS.length + 2, potHit1 = POTS.map((_, i) => 9.85 + 1.0 * (i + 1) / (NC - 1)), potHit2 = POTS.map((_, i) => 11.05 + 0.9 * (i + 1) / (NC - 1));
const fireflies = particles(120, HDR(1.8, 2.6, 0.8), 0.1); fireflies.p.material.map = dotTex;
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(2.2, 2.2, 2.0), fog: false, depthWrite: false })); moon.position.set(-320, 420, -480); moon.scale.setScalar(70); scene.add(moon);
const cBarMed = await cutout(barbarik({ pose: 'meditate' }), { h: 1.6, res: 900 }); cBarMed.position.set(TP.x, hf(TP.x, TP.z), TP.z);
const cMother = await cutout(mother(), { h: 1.72, res: 900 }); cMother.position.set(TP.x - 0.95, hf(TP.x, TP.z), TP.z + 3.4);
const cBarStandTP = await cutout(barbarik(), { h: 1.85, res: 1000 }); cBarStandTP.position.set(TP.x + 0.6, hf(TP.x, TP.z), TP.z + 3.7);

// ================================================================ the peepal tree PP (BOLD): trunk + branches as tubes, 3600 instanced heart-shaped leaves that glow when pierced
const barkTex = (() => { const c = cv(256, 512), g = c.getContext('2d'); g.fillStyle = '#7a6a5a'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 260; i++) { g.strokeStyle = hash(i) < 0.5 ? 'rgba(60,48,38,0.7)' : 'rgba(150,138,120,0.6)'; g.lineWidth = 2 + 4 * hash(i * 3); const x = 256 * hash(i * 5); g.beginPath(); g.moveTo(x, 0); for (let y = 0; y < 512; y += 32) g.lineTo(x + 8 * Math.sin(y / 40 + i), y); g.stroke(); } const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();
const barkM = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.9 });
const tree = group(PP.x, hf(PP.x, PP.z), PP.z); const PY = tree.position.y;
add(new THREE.CylinderGeometry(3.3, 3.5, 0.6, 40), stoneM, 0, 0.3, 0, tree); add(new THREE.TorusGeometry(3.32, 0.08, 8, 60).rotateX(Math.PI / 2), mat(0xc8643a, 0.8), 0, 0.6, 0, tree, false);
{ const pts = [V(0, 0, 0), V(0.3, 2.5, 0.1), V(-0.2, 5, 0), V(0, 6.5, 0)]; add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 1.1, 18), barkM, 0, 0, 0, tree); add(new THREE.CylinderGeometry(1.15, 1.9, 1.4, 18), barkM, 0, 0.7, 0, tree);
  for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(1.16, 0.035, 6, 40).rotateX(Math.PI / 2), mat(i % 2 ? 0xe2282e : 0xf4c21a, 0.6), 0, 1.3 + i * 0.09, 0, tree, false); }
const TIPS = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, L = 6.5 + 2 * hash(i * 3), e = V(Math.cos(a) * L, 6.5 + 4 + 3 * hash(i * 5), Math.sin(a) * L);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 5.5, 0), V(Math.cos(a) * L * 0.4, 8, Math.sin(a) * L * 0.4), e]), 16, 0.42, 10), barkM, 0, 0, 0, tree);
  for (let j = 0; j < 3; j++) { const b = j / 3 * TAU + i, f = e.clone().add(V(Math.cos(b) * 3, 2 + 2 * hash(i * 7 + j), Math.sin(b) * 3)); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([e, e.clone().lerp(f, 0.5).add(V(0, 0.6, 0)), f]), 8, 0.16, 6), barkM, 0, 0, 0, tree); TIPS.push(f); } }
TIPS.push(V(0, 16.5, 0), V(2, 15.5, 2), V(-2, 15.5, -2));
const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(-0.55, 0.05, -0.62, 0.78, -0.1, 1.1); leafShape.lineTo(0, 1.5); leafShape.lineTo(0.1, 1.1); leafShape.bezierCurveTo(0.62, 0.78, 0.55, 0.05, 0, 0);
const leafM = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.55 });
leafM.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )\ntotalEmissiveRadiance += max(vColor.rgb - 1.0, 0.0) * 0.6;\n#endif'); };
const NL = 3600, leaves = new THREE.InstancedMesh(new THREE.ShapeGeometry(leafShape, 6).translate(0, -0.1, 0), leafM, NL); leaves.castShadow = true; leaves.frustumCulled = false; tree.add(leaves);
const LEAF = []; { const q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < NL; i++) { const tp = TIPS[i % TIPS.length], r = 2.6 * Math.cbrt(hash(i * 3.3)), th = hash(i * 5.1) * TAU, ph = Math.acos(2 * hash(i * 7.7) - 1); const p = tp.clone().add(V(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.8, r * Math.sin(ph) * Math.sin(th)));
  e.set((hash(i * 2) - 0.5) * 1.6 + Math.PI, hash(i * 9) * TAU, (hash(i * 4) - 0.5) * 1.2); q.setFromEuler(e); const s = 0.62 + 0.3 * hash(i * 11); m4.compose(p, q, V(s, s, s)); leaves.setMatrixAt(i, m4);
  const uh = clamp((17.5 - p.y) / 10), ang = Math.atan2(p.z, p.x), n = Math.round((uh * 5 * TAU - ang) / TAU), u = clamp((n * TAU + ang) / (5 * TAU)); const base = new THREE.Color().setHSL(0.27 + 0.05 * hash(i * 13), 0.55, 0.28 + 0.14 * hash(i * 17)); LEAF.push({ th: 23.3 + 1.5 * u, base }); leaves.setColorAt(i, base); } }
const spiral = (t) => { const u = clamp((t - 23.3) / 1.5), a = u * 5 * TAU, r = 7.6 - 1.2 * u; return V(PP.x + Math.cos(a) * r, PY + 17.5 - 10 * u, PP.z + Math.sin(a) * r); };
const KR = V(PP.x + 1.15, PY + 0.6, PP.z + 9.5), BB = V(PP.x - 1.15, PY + 0.6, PP.z + 9.8), BRM = KR.clone();
KR.y = hf(KR.x, KR.z) * 0 + PY + 0.02; BB.y = PY + 0.02; BRM.y = PY + 0.02;
const footPath = (t) => { if (t < 24.9) return spiral(t); const k = smooth(seg(t, 24.9, 25.7)), a = (t - 24.9) * 7.5, orb = V(KR.x + Math.cos(a) * 0.55, KR.y + 0.16 + 0.03 * Math.sin(t * 9), KR.z + 0.15 + Math.sin(a) * 0.4); return spiral(24.8).lerp(orb, k); };
const peepArrow = makeArrow(1.0);
const hidLeaf = add(new THREE.ShapeGeometry(leafShape, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x4a8a2a, side: THREE.DoubleSide, roughness: 0.5, emissive: HDR(0, 0, 0) }), KR.x + 0.08, KR.y + 0.015, KR.z + 0.05, scene, false); hidLeaf.scale.setScalar(0.32); hidLeaf.rotation.y = 0.5;
const cBrah = await cutout(brahmin(), { h: 1.78, res: 1000 }); cBrah.position.copy(BRM);
const K = { flute: await cutout(krishna({ pose: 'flute' }), { h: 1.9, res: 1100 }), ask: await cutout(krishna({ pose: 'ask' }), { h: 1.9, res: 1100 }), bless: await cutout(krishna({ pose: 'bless' }), { h: 1.9, res: 1100 }) };
const BP = { stand: await cutout(barbarik(), { h: 1.88, res: 1100 }), aim: await cutout(barbarik({ pose: 'aim' }), { h: 1.88, res: 1100 }), namaste: await cutout(barbarik({ pose: 'namaste' }), { h: 1.88, res: 1100 }) };
const cHill = await cutout(barbarik(), { h: 1.9, res: 1000 }); cHill.position.copy(HT); cHill.rotation.y = Math.PI / 2;
const cShyam = await cutout(shyam(), { h: 10, res: 1100 }); cShyam.position.set(PP.x, PY + 16, PP.z + 6); cShyam.userData.m.material.emissiveIntensity = 0.55;
const rays = []; for (let i = 0; i < 18; i++) { const r = add(new THREE.PlaneGeometry(1.4, 46), glowMat(HDR(2.2, 1.7, 0.8), 0), PP.x, PY + 21.5, PP.z + 5, scene, false); r.rotation.z = i / 18 * TAU; rays.push(r); }
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(2.4, 1.8, 0.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); halo.position.set(PP.x, PY + 21.5, PP.z + 5.5); halo.scale.setScalar(22); scene.add(halo);
const flashK = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(2, 2.6, 3.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); flashK.position.copy(KR).add(V(0, 1.1, 0.2)); flashK.scale.setScalar(5); scene.add(flashK);
const pillar = add(new THREE.CylinderGeometry(1.1, 1.1, 40, 32, 1, true), glowMat(HDR(2.4, 1.8, 0.7), 0), BB.x, BB.y + 20, BB.z, scene, false);
const goldUp = particles(300, HDR(3, 2.3, 0.8), 0.16); goldUp.p.material.map = dotTex;

// ================================================================ Khatu Shyam temple KT (night, lit): plinth, mandapa, shikhara, kalash, flags, string lights, devotees with nishan
const marble = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.45, envMap: ENV, envMapIntensity: 0.3 });
const archTex = (() => { const c = cv(512, 256), g = c.getContext('2d'); g.fillStyle = '#f4efe6'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 6; i++) { const x = 18 + i * 82; g.fillStyle = '#d6c8b0'; g.beginPath(); g.moveTo(x, 240); g.lineTo(x, 120); g.quadraticCurveTo(x + 36, 40, x + 72, 120); g.lineTo(x + 72, 240); g.fill(); g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(x + 10, 240); g.lineTo(x + 10, 128); g.quadraticCurveTo(x + 36, 62, x + 62, 128); g.lineTo(x + 62, 240); g.fill(); } g.fillStyle = '#e8b84a'; g.fillRect(0, 16, 512, 10); return tex(c); })();
const archM = new THREE.MeshStandardMaterial({ map: archTex, roughness: 0.5 });
const T = group(KT.x, hf(KT.x, KT.z), KT.z), TY = T.position.y;
add(new THREE.BoxGeometry(44, 2.2, 34), marble, 0, 1.1, -4, T); for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(16 - i * 0.2, 0.44, 1.0), marble, 0, 0.22 + i * 0.44, 13.5 - i * 0.5 + 0.5, T);
// sanctum + shikhara
add(new THREE.BoxGeometry(13, 10, 13), archM, 0, 7.2, -10, T); const prof = []; for (let i = 0; i <= 24; i++) { const k = i / 24; prof.push(new THREE.Vector2(6.8 * (1 - k) ** 0.85 * (1 + 0.06 * Math.sin(k * 40)) + 0.6 * (1 - k), k * 17)); }
add(new THREE.LatheGeometry(prof, 16), marble, 0, 12.2, -10, T);
for (let i = 1; i < 9; i++) { const k = i / 9, r = 6.8 * (1 - k) ** 0.85 * (1 + 0.06 * Math.sin(k * 40)) + 0.6 * (1 - k); add(new THREE.TorusGeometry(r + 0.05, 0.16, 6, 32).rotateX(Math.PI / 2), i % 2 ? chM.gold : new THREE.MeshStandardMaterial({ color: 0xe8642a, roughness: 0.6 }), 0, 12.2 + k * 17, -10, T, false); }
for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const sub = add(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x * 0.42, p.y * 0.45)), 12), marble, Math.cos(a) * 5.2, 11.5, -10 + Math.sin(a) * 5.2, T); } add(new THREE.TorusGeometry(1.2, 0.45, 10, 24).rotateX(Math.PI / 2), marble, 0, 29.4, -10, T);
const kalash = group(0, 30.2, -10, T); add(new THREE.SphereGeometry(0.7, 16, 12), chM.gold, 0, 0.6, 0, kalash); add(new THREE.ConeGeometry(0.4, 1.4, 16), chM.gold, 0, 1.8, 0, kalash);
add(new THREE.CylinderGeometry(0.06, 0.06, 6, 6), chM.wood, 0.6, 3.5, 0, kalash); const tFlagGeo = new THREE.PlaneGeometry(3.4, 1.8, 20, 8); tFlagGeo.translate(1.7, 0, 0); const tFlagBase = tFlagGeo.attributes.position.array.slice();
const tFlag = add(tFlagGeo, new THREE.MeshStandardMaterial({ color: 0xff8a1a, side: THREE.DoubleSide, emissive: 0x8a3a00, roughness: 0.8 }), 0.6, 5.6, 0, kalash, false);
// mandapa: pillars + roof + dome + corner chhatris
const pil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.38, 6, 12), marble, 16); { let k = 0; for (let i = 0; i < 4; i++) for (const z of [-3, 1, 5, 9]) { m4.compose(V(-7.5 + i * 5, 5.2, z), new THREE.Quaternion(), V(1, 1, 1)); pil.setMatrixAt(k++, m4); } } T.add(pil); pil.castShadow = true;
add(new THREE.BoxGeometry(18, 0.9, 15), marble, 0, 8.6, 3, T); add(new THREE.SphereGeometry(5, 32, 16, 0, TAU, 0, Math.PI / 2), marble, 0, 9.0, 3, T); add(new THREE.SphereGeometry(0.5, 12, 10), chM.gold, 0, 14.2, 3, T);
for (const [x, z] of [[-8, -3], [8, -3], [-8, 9.5], [8, 9.5], [-19, 10], [19, 10], [-19, -18], [19, -18]]) { const c = group(x, x * x > 100 ? 2.2 : 9.05, z, T); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6), marble, a * 0.9, 1.1, b * 0.9, c); add(new THREE.BoxGeometry(2.4, 0.25, 2.4), marble, 0, 2.3, 0, c); add(new THREE.SphereGeometry(1.15, 18, 10, 0, TAU, 0, Math.PI / 2), marble, 0, 2.4, 0, c); add(new THREE.SphereGeometry(0.18, 8, 6), chM.gold, 0, 3.7, 0, c); }
// sanctum door glow (the darbar)
add(new THREE.PlaneGeometry(3.2, 4.6), new THREE.MeshBasicMaterial({ color: HDR(2.6, 1.6, 0.7) }), 0, 4.5, -3.45, T, false);
// courtyard + side walls
add(new THREE.BoxGeometry(70, 0.1, 80), new THREE.MeshStandardMaterial({ color: 0xd8cbb4, roughness: 0.6 }), 0, 0.05, 30, T, false);
for (const s of [-1, 1]) add(new THREE.BoxGeometry(1.2, 4, 70), archM, s * 35, 2, 30, T);
// string lights along every edge (instanced warm bulbs)
const BULB = []; const edge = (a, b, n) => { for (let i = 0; i <= n; i++) BULB.push(a.clone().lerp(b, i / n)); };
edge(V(-22, 2.3, 13), V(22, 2.3, 13), 60); edge(V(-22, 2.3, -21), V(-22, 2.3, 13), 46); edge(V(22, 2.3, -21), V(22, 2.3, 13), 46); edge(V(-9, 9.1, 10.5), V(9, 9.1, 10.5), 30); edge(V(-9, 9.1, -4.5), V(-9, 9.1, 10.5), 20); edge(V(9, 9.1, -4.5), V(9, 9.1, 10.5), 20);
for (let i = 0; i <= 40; i++) { const k = i / 40, y = k * 17; for (const a of [0, 1, 2, 3]) { const ang = a * Math.PI / 2 + Math.PI / 4, r = 6.8 * (1 - k) ** 0.85 + 0.6 * (1 - k) + 0.12; BULB.push(V(Math.cos(ang) * r, 12.2 + y, -10 + Math.sin(ang) * r)); } }
for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI; BULB.push(V(Math.cos(a) * 5.05, 9.0 + Math.sin(a) * 5.05, 3)); }
edge(V(-35, 4.1, -5), V(-35, 4.1, 65), 50); edge(V(35, 4.1, -5), V(35, 4.1, 65), 50);
const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), BULB.length); BULB.forEach((p, i) => { m4.compose(p, new THREE.Quaternion(), V(1, 1, 1)); bulbs.setMatrixAt(i, m4); bulbs.setColorAt(i, [HDR(3, 2, 0.8), HDR(3, 0.9, 0.5), HDR(1.2, 2.4, 3)][i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0]); }); T.add(bulbs);
const tL1 = new THREE.PointLight(0xffb060, 70, 70, 1.6); tL1.position.set(0, 12, 22); T.add(tL1); const tL2 = new THREE.PointLight(0xff9a50, 90, 50, 1.6); tL2.position.set(0, 30, 6); T.add(tL2);
const tSpot = new THREE.SpotLight(0xffe0b0, 160, 140, 0.5, 0.6, 1.4); tSpot.position.set(0, 10, 60); tSpot.target.position.set(0, 12, -8); T.add(tSpot, tSpot.target);
// diyas on the plinth edge
const diyas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: HDR(3, 1.8, 0.6) }), 80); for (let i = 0; i < 80; i++) { m4.compose(V(-21.5 + i * 0.545, 2.32, 12.9), new THREE.Quaternion(), V(1, 0.7, 1)); diyas.setMatrixAt(i, m4); } T.add(diyas);
// crowd: 3D instanced pilgrims on the approach + nishan flags, plus cut-out devotees near the steps
const NP = 900, crowdBody = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.26, 0.9, 3, 8).translate(0, 0.72, 0), mat(0xffffff, 0.8), NP), crowdHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 6).translate(0, 1.55, 0), mat(0xc98a58, 0.7), NP);
const CROWD = []; for (let i = 0; i < NP; i++) { const x = (hash(i * 3.3) - 0.5) * 26, z = 22 + 60 * hash(i * 5.5); CROWD.push({ x, z, ph: hash(i) * TAU }); crowdBody.setColorAt(i, tc.set([0xff4a3a, 0xffb21a, 0xff7ab0, 0xf6f2e8, 0x3a8aff, 0x2fb07a, 0xff8a1a][i % 7])); }
crowdBody.frustumCulled = crowdHead.frustumCulled = false; T.add(crowdBody, crowdHead);
const NN = 90, nPole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 4).translate(0, 1.7, 0), mat(0x8a6a3a, 0.8), NN), nFlag = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 0.8).translate(0.55, 3.0, 0), new THREE.MeshStandardMaterial({ color: 0xff8a1a, emissive: 0x8a3a00, side: THREE.DoubleSide }), NN);
nPole.frustumCulled = nFlag.frustumCulled = false; T.add(nPole, nFlag);
const DEV = []; for (let i = 0; i < 14; i++) { const d = await cutout(devotee({ c: ['#e2382e', '#ffb21a', '#ff4a9a', '#2fb07a', '#3a7ae0', '#ff8a1a', '#8a3ab0'][i % 7], female: i % 2 === 1, nishan: i % 3 === 0, sk: ['#c98a58', '#b9784a', '#d89a6a'][i % 3] }), { h: 1.7 + 0.1 * hash(i), res: 700, parent: T }); const x = -6 + (i % 7) * 2.0 + (hash(i) - 0.5), z = 17 + Math.floor(i / 7) * 3.2; d.position.set(x, 0.1, z); DEV.push({ d, x, z }); }
const loopArrows = [0, 1, 2].map(() => makeArrow(2.2));
const lampsUp = particles(160, HDR(3, 1.9, 0.7), 0.35); lampsUp.p.material.map = dotTex;

// ================================================================ photos
const PH = { ext: await img('img/temple2.jpg'), darbar: await img('img/temple.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth, ih = im.naturalHeight, h = w * ih / iw, b = Math.max(14, w * 0.04), ch2 = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch2 + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}

// ================================================================ cameras + light
const SUNSET = { e: 5, az: -1.45, sun: 2.6, sunCol: '#ffb070', ambI: 0.6, amb: '#ffc8a0', fog: 0.0026, fogCol: '#c89070', exposure: 1.05, dof: 0.4 };
const SUNF = { ...SUNSET, az: 1.2, fog: 0.0018 };
const DUSK = { e: 2, az: 0.9, sun: 2.2, sunCol: '#ff9a60', ambI: 0.65, amb: '#ffb0a0', fog: 0.0018, exposure: 1.1, dof: 0.6 };
const GOLD = { e: 16, az: 0.75, sun: 2.8, sunCol: '#ffe0b0', ambI: 0.65, fog: 0.0012, exposure: 1.0, dof: 0.6 };
const MORN = { e: 12, az: 0.5, sun: 2.6, sunCol: '#ffd8a8', ambI: 0.7, fog: 0.0014, exposure: 1.0, dof: 0.6 };
const NIGHT = { e: -14, az: 2.2, sun: 0.35, sunCol: '#8aa0ff', ambI: 0.32, amb: '#5a6a9a', fog: 0.0012, fogCol: '#0a0e18', exposure: 1.35, dof: 0.5 };
const DIVINE = { ...DUSK, exposure: 0.98, dof: 0.4 };
const KTN = { ...NIGHT, ambI: 0.4, fog: 0.0008, exposure: 1.1 };
const TAPN = { ...NIGHT, ambI: 0.6, sun: 0.8, exposure: 1.55 };
const gy = (x, z) => hf(x, z);
const KEYS = [
  // hook: three arrows over Kurukshetra (looking -x across both armies)
  [0, 0, V(215, 26, 34), V(60, 4, 0), 44, SUNSET], [0.05, 2.28, V(190, 18, 26), V(20, 3, -2), 44, SUNSET],
  // Barbarik on the hill, armies behind
  [2.32, 2.32, V(HT.x + 7.2, HT.y + 1.9, HT.z + 2.2), V(HT.x - 1, HT.y + 1.2, HT.z - 0.6), 40, SUNF], [2.36, 3.86, V(HT.x + 6.0, HT.y + 1.7, HT.z + 1.6), V(HT.x - 1, HT.y + 1.2, HT.z - 0.6), 40, SUNF],
  // lineage: a vertical family stack, pan down from Bhim to Barbarik
  [3.88, 3.88, V(LN.x + 1.6, LB + 7.6, LN.z + 12), V(LN.x - 0.4, LB + 6.4, LN.z - 4), 50, DUSK], [3.92, 7.44, V(LN.x + 1.2, LB + 3.9, LN.z + 11.5), V(LN.x - 0.2, LB + 3.7, LN.z - 3), 50, DUSK],
  // tapasya at night (stars, fire, arrows descend)
  [7.48, 7.48, V(TP.x + 1.4, KUND.y + 2.4, TP.z + 6.4), V(TP.x, KUND.y + 1.0, TP.z), 42, TAPN], [7.52, 9.7, V(TP.x + 1.0, KUND.y + 2.3, TP.z + 5.4), V(TP.x, KUND.y + 1.6, TP.z), 44, TAPN],
  [9.74, 9.74, V(TP.x + 3.5, KUND.y + 3.6, TP.z + 10), V(TP.x, KUND.y + 1.4, TP.z - 8), 50, TAPN], [9.78, 12.5, V(TP.x + 2.5, KUND.y + 3.2, TP.z + 8.5), V(TP.x, KUND.y + 1.4, TP.z - 8), 50, TAPN],
  // vow to mother (morning)
  [12.54, 12.54, V(TP.x - 0.15, KUND.y + 1.8, TP.z + 11.5), V(TP.x - 0.15, KUND.y + 1.1, TP.z + 3.4), 42, MORN], [12.58, 16.26, V(TP.x - 0.15, KUND.y + 1.6, TP.z + 10.3), V(TP.x - 0.15, KUND.y + 1.1, TP.z + 3.4), 42, MORN],
  // brahmin under the peepal
  [16.3, 16.3, V(PP.x, PY + 3, PP.z + 25), V(PP.x, PY + 4, PP.z + 9), 46, GOLD], [16.34, 18.3, V(PP.x, PY + 1.8, PP.z + 16.6), V(PP.x, PY + 1.2, PP.z + 9.6), 44, GOLD],
  [18.34, 19.38, V(KR.x + 0.3, PY + 1.5, KR.z + 4.2), V(KR.x, PY + 1.1, KR.z), 40, GOLD],
  // the test: wide on the tree, the two below
  [19.42, 19.42, V(PP.x, PY + 1.7, PP.z + 22), V(PP.x, PY + 6.5, PP.z + 5), 54, GOLD], [19.46, 23.16, V(PP.x - 0.5, PY + 1.5, PP.z + 19.5), V(PP.x, PY + 6.5, PP.z + 5), 54, GOLD],
  // the arrow pierces every leaf
  [23.18, 23.18, V(PP.x + 5, PY + 2.5, PP.z + 27), V(PP.x, PY + 11, PP.z), 54, GOLD], [23.22, 24.86, V(PP.x + 8, PY + 3, PP.z + 24), V(PP.x, PY + 11, PP.z), 54, GOLD],
  // the foot
  [24.9, 24.9, V(KR.x + 2.6, KR.y + 1.6, KR.z + 4.6), V(KR.x, KR.y + 0.6, KR.z), 40, GOLD], [24.94, 27.4, V(KR.x + 1.1, KR.y + 0.5, KR.z + 2.4), V(KR.x, KR.y + 0.22, KR.z), 40, GOLD],
  [27.44, 29.66, V(KR.x + 0.7, KR.y + 0.45, KR.z + 1.7), V(KR.x + 0.05, KR.y + 0.12, KR.z + 0.05), 40, GOLD],
  // logic: everyone falls (high over Kurukshetra)
  [29.7, 29.7, V(178, 84, 12), V(12, 0, 0), 50, SUNF], [29.74, 34.9, V(152, 68, 10), V(10, 0, 0), 50, SUNF],
  // the ask + the gift
  [34.94, 34.94, V(PP.x, PY + 2.0, PP.z + 17.5), V(PP.x, PY + 1.3, PP.z + 9.6), 44, DUSK], [34.98, 37.04, V(PP.x, PY + 1.8, PP.z + 16.4), V(PP.x, PY + 1.2, PP.z + 9.6), 44, DUSK],
  [37.08, 37.08, V(BB.x + 0.5, BB.y + 1.6, BB.z + 4.6), V(BB.x, BB.y + 1.25, BB.z), 38, DUSK], [37.12, 39.66, V(BB.x + 0.3, BB.y + 1.5, BB.z + 3.4), V(BB.x, BB.y + 1.3, BB.z), 38, DUSK],
  // the boon: Shyam above the peepal
  [39.7, 39.7, V(PP.x + 1.5, PY + 1.6, PP.z + 36), V(PP.x, PY + 13, PP.z + 3), 52, DIVINE], [39.74, 42.8, V(PP.x + 1, PY + 2.4, PP.z + 32), V(PP.x, PY + 14, PP.z + 3), 52, DIVINE],
  // Khatu today
  [42.84, 42.84, V(KT.x + 9, TY + 22, KT.z + 66), V(KT.x, TY + 15, KT.z - 6), 46, KTN], [42.88, 46.4, V(KT.x + 5, TY + 9, KT.z + 50), V(KT.x, TY + 15, KT.z - 6), 46, KTN],
  [46.44, 49.4, V(KT.x + 2.5, TY + 4, KT.z + 38), V(KT.x, TY + 17, KT.z - 6), 46, KTN]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [[11.9, 0.008], [33.6, 0.006], [39.5, 0.006]],
  titles: [[-1, 2.25, 'तीन बाण…', 124, '#ffd24a', 300, 'और पूरा महाभारत ख़त्म!'], [2.36, 3.85, 'फिर लड़ा क्यों नहीं?', 92, '#ffffff', 300],
    [3.95, 7.4, 'भीम का पोता', 96, '#ffd24a', 300, 'घटोत्कच का बेटा — बर्बरीक'], [7.6, 9.7, 'तपस्या का वरदान', 92, '#ffb84a', 300, 'तीन अद्भुत बाण'],
    [9.8, 10.98, 'पहला बाण: निशाना तय', 82, '#ff6a4a', 300], [11.04, 12.45, 'दूसरा बाण: सब ख़त्म!', 82, '#ffd24a', 300],
    [12.7, 16.2, '"जो हारेगा…', 92, '#ffffff', 300, 'मैं उसी की ओर से लड़ूँगा"'], [16.4, 18.4, 'एक ब्राह्मण…', 96, '#ffffff', 300], [18.6, 19.4, 'असल में… श्रीकृष्ण!', 92, '#8ab8ff', 300],
    [19.6, 23.1, '"पीपल के सारे पत्ते…', 84, '#ffffff', 300, 'एक बाण से छेद सकते हो?"'], [23.3, 24.85, 'हर पत्ते पर निशान!', 92, '#ffd24a', 300],
    [25.0, 27.4, 'बाण घूमने लगा…', 88, '#ffffff', 300, 'कृष्ण के पैर के चारों ओर'], [27.6, 29.6, 'पैर के नीचे… एक पत्ता!', 88, '#ffd24a', 300],
    [29.8, 31.35, 'जो हारेगा → बर्बरीक उधर', 74, '#ffffff', 300], [31.4, 33.5, 'फिर दूसरा पक्ष हारेगा…', 80, '#ff8a4a', 300], [33.6, 34.9, 'कोई नहीं बचेगा', 104, '#ff4a3a', 300],
    [35.0, 37.0, 'दान में… शीश', 104, '#ffd24a', 300], [37.2, 39.6, 'मुस्कुराकर… शीश दान', 92, '#ffd24a', 300],
    [39.9, 42.8, 'कलियुग में…', 96, '#8ab8ff', 300, '"मेरे नाम — श्याम — से पूजे जाओगे"'], [43.0, 45.8, 'खाटू, राजस्थान', 96, '#ffffff', 300, 'आज लाखों भक्त'], [45.9, 999, 'खाटू श्याम', 130, '#ffb21a', 300, 'हारे का सहारा']],
  pills: [], labels: [[4.3, 7.4, 'भीम', LIN[0].clone().add(V(0, 2.8, 0)), 0, -90, '#ffd24a'], [4.7, 7.4, 'घटोत्कच', LIN[1].clone().add(V(0, 3.0, 0)), 0, -90, '#ffd24a'], [5.6, 7.4, 'बर्बरीक', LIN[2].clone().add(V(0, 2.3, 0)), 0, -90, '#ffb21a']],
  overlay: (g, t) => {
    const card = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), o = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - o), w * kk, rot + 0.02 * Math.sin(t), o, cap); };
    card(PH.ext, 44.1, 46.4, 540, 1260, 660, -0.025, 'खाटू श्याम मंदिर, सीकर (असली)');
    card(PH.darbar, 46.6, 49.4, 540, 1270, 680, 0.02, 'श्याम दरबार में भक्त (असली)');
    // army strength bars during the logic beat
    if (t > 29.75 && t < 34.95) { const o = smooth(seg(t, 29.75, 30.1)) * (1 - smooth(seg(t, 34.6, 34.95)));
      const left = (side) => SOL.reduce((a, s) => a + (s.side === side && t < s.vt + 0.14 ? 1 : 0), 0) / (NS / 2);
      g.save(); g.globalAlpha = o; [[-1, 'पांडव सेना', '#ffb21a', 1270], [1, 'कौरव सेना', '#e2382e', 1390]].forEach(([s, name, col, y]) => { const v = left(s);
        g.fillStyle = 'rgba(10,8,6,0.62)'; g.beginPath(); g.roundRect(150, y - 44, 780, 88, 22); g.fill(); g.fillStyle = '#fff'; g.font = '800 40px BalooD, BalooL, sans-serif'; g.textAlign = 'left'; g.fillText(name, 180, y + 14);
        g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(420, y - 14, 380, 28); g.fillStyle = col; g.fillRect(420, y - 14, 380 * v, 28); g.fillStyle = '#fff'; g.textAlign = 'right'; g.fillText(Math.round(v * 100) + '%', 905, y + 14); }); g.restore(); }
    // golden bloom as he offers his head
    const fl = smooth(seg(t, 39.1, 39.62)) * (1 - smooth(seg(t, 39.7, 40.3))); if (fl > 0) { g.fillStyle = `rgba(255,236,190,${0.92 * fl})`; g.fillRect(0, 0, W, H); }
    const fk = Math.exp(-(((t - 18.55) / 0.14) ** 2)); if (fk > 0.01) { g.fillStyle = `rgba(200,225,255,${0.7 * fk})`; g.fillRect(0, 0, W, H); }
  } });
const { on } = F;

// ================================================================ animation
const show = (o, v) => { o.visible = v; };
on((t) => {
  placeArmy(t);
  // hook arrows: fly from the camera over both armies
  hookArrows.forEach((ar, i) => { const s = V(198, 17 + i * 1.2, 20 + (i - 1) * 3.2), e = V(-70, 3, -40 + i * 40); flyArrow(ar, (tt) => { const k = clamp((tt - 0.05 * i) / 2.2); return s.clone().lerp(e, k).add(V(0, 9 * Math.sin(Math.PI * k), 0)); }, t, t < 2.32 && t >= 0.05 * i); });
  // the loop-closing arrows over the temple
  loopArrows.forEach((ar, i) => { flyArrow(ar, (tt) => { const k = clamp((tt - 48.2) / 1.2); return V(KT.x - 3 + i * 3, TY + 6 + 22 * k, KT.z + 30 - 18 * k); }, t, t > 48.2); });
  // flags flutter
  const fw = Math.sin(t * 3); flags.rotation.y = 0; for (const f of CHAR) f.rotation.y = 0.25 * Math.sin(t * 4 + f.id);
  for (let i = 0; i < dust.n; i++) dust.pos[i * 3] += 0; dust.p.visible = t < 3.9 || (t > 29.6 && t < 35);
  // sparks where soldiers fall + the beam over the side Barbarik joins
  const live = t > 29.6 && t < 35; for (let j = 0; j < sparks.n; j++) { const s = SOL[SPK[j]], d = t - s.vt; sparks.pos.set(live && d > 0 && d < 0.6 ? [s.x + (hash(j) - 0.5) * 1.2 * d, s.y + 1 + 5 * d, s.z + (hash(j * 3) - 0.5) * 1.2 * d] : [0, -999, 0], j * 3); } sparks.geo.attributes.position.needsUpdate = true;
  const bside = t < 31.4 ? 0 : t < 32.2 ? -1 : t < 33.0 ? 1 : t < 33.6 ? -1 : t < 34.3 ? 1 : 0, bo = live && bside ? 0.13 * (0.7 + 0.3 * Math.sin(t * 20)) : 0; beam.material.opacity = bo; beamRing.material.opacity = bo * 5; beam.position.x = beamRing.position.x = bside * 72; beamRing.rotation.z = t; beamRing.scale.setScalar(1 + 0.2 * Math.sin(t * 6));
  // lineage links glow on in turn
  linkM.opacity = 0.9 * smooth(seg(t, 4.6, 5.4)) * (t < 7.5 ? 1 : 0); links[1].visible = t > 5.2;
  // tapasya: fire, descending arrows, markers, bursts
  const night = t >= 7.48 && t < 12.54; fire.p.visible = embers.p.visible = night; fireL.intensity = night ? 12 * (0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7)) : 0;
  const fs = night ? 1 : 0.35; for (let i = 0; i < fire.n; i++) { const k = (t * 1.6 + hash(i)) % 1; fire.pos.set([KUND.x + (hash(i * 3) - 0.5) * 0.7 * (1 - k), KUND.y + 0.2 + 1.1 * k * fs, KUND.z + (hash(i * 5) - 0.5) * 0.7 * (1 - k)], i * 3); } fire.geo.attributes.position.needsUpdate = true;
  for (let i = 0; i < embers.n; i++) { const k = (t * 0.5 + hash(i)) % 1; embers.pos.set([KUND.x + (hash(i * 3) - 0.5) * 2 * k, KUND.y + 0.5 + 5 * k, KUND.z + (hash(i * 5) - 0.5) * 2 * k], i * 3); } embers.geo.attributes.position.needsUpdate = true;
  for (let i = 0; i < fireflies.n; i++) fireflies.pos.set(night ? [TP.x + (hash(i) - 0.5) * 30 + Math.sin(t + i), KUND.y + 0.5 + 3 * hash(i * 3) + 0.4 * Math.sin(t * 1.3 + i), TP.z + (hash(i * 5) - 0.5) * 30] : [0, -999, 0], i * 3); fireflies.geo.attributes.position.needsUpdate = true;
  skyBeam.material.opacity = 0.06 * smooth(seg(t, 7.9, 8.3)) * (1 - smooth(seg(t, 9.3, 9.8))) * (night ? 1 : 0);
  tapArrows.forEach((ar, i) => { const desc = (tt) => { const k = easeOut(clamp((tt - 8.2 - 0.18 * i) / 1.0)); return HOV(i, tt).add(V(0, 40 * (1 - k), 0)); };
    if (!night) return flyArrow(ar, desc, t, false);
    if (i === 0 && t > 9.85) return flyArrow(ar, (tt) => curve1.getPoint(clamp((tt - 9.85) / 1.0)), t, t < 10.95);
    if (i === 1 && t > 11.05) return flyArrow(ar, (tt) => curve2.getPoint(clamp((tt - 11.05) / 0.9)), t, t < 12.1);
    const p = (tt) => desc(tt); flyArrow(ar, p, t, t > 8.2 + 0.18 * i); if (t > 9.3) { ar.rotation.set(-Math.PI / 2, 0, 0); } });
  POTS.forEach((P, i) => { const marked = t > potHit1[i] && t < potHit2[i] + 0.05, burst = t > potHit2[i]; P.ring.material.opacity = marked ? 0.9 * (0.75 + 0.25 * Math.sin(t * 14)) : 0; P.ring.rotation.y = t * 2; P.pot.visible = !(burst && t < 16.3) || t >= 16.3; });
  for (let j = 0; j < shards.n; j++) { const i = Math.floor(j / 40), d = t - potHit2[i], P = POTS[i]; shards.pos.set(d > 0 && d < 0.9 && t < 12.54 ? [P.p.x + (hash(j) - 0.5) * 5 * d, P.p.y + 3 * d - 5 * d * d, P.p.z + (hash(j * 3) - 0.5) * 5 * d] : [0, -999, 0], j * 3); } shards.geo.attributes.position.needsUpdate = true;
  show(cBarMed, t >= 7.48 && t < 12.54); show(cMother, t >= 12.54 && t < 16.3); show(cBarStandTP, t >= 12.54 && t < 16.3);
  cMother.rotation.y = 0.12; cBarStandTP.rotation.y = -0.12;
  // peepal: brahmin -> Krishna, Barbarik poses
  show(cBrah, t >= 16.3 && t < 18.55); flashK.material.opacity = Math.exp(-(((t - 18.55) / 0.18) ** 2)) * 1.2;
  const kp = t >= 18.55 && t < 19.42 ? 'flute' : t >= 19.42 && t < 29.7 ? 'ask' : t >= 34.94 && t < 37.08 ? 'ask' : t >= 39.7 && t < 42.84 ? 'bless' : null;
  for (const k in K) { K[k].visible = k === kp; K[k].position.copy(KR); K[k].rotation.y = -0.18; } if (t >= 39.7) { K.bless.position.set(PP.x + 1.2, PY + 0.02, PP.z + 13); K.bless.rotation.y = 0; }
  const bp = t >= 16.3 && t < 22.4 ? 'stand' : t >= 22.4 && t < 24.9 ? 'aim' : t >= 34.94 && t < 37.08 ? 'stand' : t >= 37.08 && t < 39.7 ? 'namaste' : null;
  for (const k in BP) { BP[k].visible = k === bp; BP[k].position.copy(BB); BP[k].rotation.y = 0.18; }
  if (t >= 16.3 && t < 18.3) BP.stand.position.x = BB.x - 3 + 3 * easeOut(seg(t, 16.3, 18.0));
  // leaves light up as the arrow passes; hidden leaf glows
  if (t > 23.0 && t < 30) { for (let i = 0; i < NL; i++) { const L = LEAF[i], d = t - L.th; if (d > 0) { const fl = Math.exp(-d * 3); tc.setRGB(lerp(1.05, 2.0, fl), lerp(0.8, 1.5, fl), lerp(0.22, 0.45, fl)); } else tc.copy(L.base); leaves.setColorAt(i, tc); } leaves.instanceColor.needsUpdate = true; }
  else if (t >= 30 && leaves.userData.reset !== 1) { for (let i = 0; i < NL; i++) leaves.setColorAt(i, LEAF[i].base); leaves.instanceColor.needsUpdate = true; leaves.userData.reset = 1; }
  if (t < 23) leaves.userData.reset = 0;
  peepArrow.scale.setScalar(lerp(1.0, 0.3, smooth(seg(t, 24.9, 25.6)))); flyArrow(peepArrow, footPath, t, t >= 23.18 && t < 29.7);
  hidLeaf.material.emissive.setRGB(1.6, 1.2, 0.3).multiplyScalar(smooth(seg(t, 27.5, 28.0)) * (0.7 + 0.3 * Math.sin(t * 8))); hidLeaf.visible = t >= 19.42 && t < 29.7;
  // the gift: pillar of light; the boon: Shyam above the tree
  const gl = smooth(seg(t, 37.6, 39.5)) * (t < 39.75 ? 1 : 0); pillar.material.opacity = 0.1 * gl; pillar.position.set(BB.x, BB.y + 20, BB.z);
  for (let i = 0; i < goldUp.n; i++) { const k = (t * 0.5 + hash(i)) % 1, onG = t > 37.4 && t < 39.75, onB = t >= 39.7 && t < 42.84; goldUp.pos.set(onG ? [BB.x + (hash(i * 3) - 0.5) * 2.2, BB.y + 6 * k, BB.z + (hash(i * 5) - 0.5) * 1.2] : onB ? [PP.x + (hash(i * 3) - 0.5) * 14, PY + 14 + 14 * k, PP.z + 4 + (hash(i * 5) - 0.5) * 4] : [0, -999, 0], i * 3); } goldUp.geo.attributes.position.needsUpdate = true;
  const sh = t >= 39.7 && t < 42.84, sk = smooth(seg(t, 39.8, 41.0)); cShyam.visible = sh; cShyam.scale.setScalar(0.7 + 0.3 * sk); cShyam.position.y = PY + 15.2 + 1.0 * sk; cShyam.userData.m.material.opacity = sk;
  rays.forEach((r, i) => { r.material.opacity = sh ? 0.07 * sk * (0.6 + 0.4 * Math.sin(t * 2 + i)) : 0; r.rotation.z = i / 18 * TAU + t * 0.1; }); halo.material.opacity = sh ? 0.4 * sk : 0;
  // hill + lineage visibility
  show(cHill, t >= 2.3 && t < 3.9); for (const c of [cBhim, cGhat, cBarL]) show(c, t >= 3.88 && t < 7.48);
  // temple: flag, crowd walking, nishan flags, sky lanterns of light
  const TF = tFlag.geometry.attributes.position, TA = TF.array; for (let i = 0; i < TA.length; i += 3) { const x = tFlagBase[i]; TA[i + 2] = 0.4 * (x / 3.4) * Math.sin(x * 2 - t * 5) + 0.1 * Math.sin(tFlagBase[i + 1] * 3 + t * 4) * (x / 3.4); } TF.needsUpdate = true; tFlag.geometry.computeVertexNormals();
  if (t > 42.8) { CROWD.forEach((c, i) => { const z = c.z - 1.1 * (t - 42.8), y = 0.1 + 0.04 * Math.abs(Math.sin(t * 5 + c.ph)); m4.compose(V(c.x, y, z), new THREE.Quaternion(), V(1, 1, 1)); crowdBody.setMatrixAt(i, m4); crowdHead.setMatrixAt(i, m4); if (i < NN) { m4.compose(V(c.x + 0.3, y + 0.4, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.3 * Math.sin(t * 3 + i)), V(1, 1, 1)); nPole.setMatrixAt(i, m4); nFlag.setMatrixAt(i, m4); } });
    crowdBody.instanceMatrix.needsUpdate = crowdHead.instanceMatrix.needsUpdate = nPole.instanceMatrix.needsUpdate = nFlag.instanceMatrix.needsUpdate = true; }
  DEV.forEach(({ d, x, z }, i) => { d.position.set(x, 0.1 + 0.03 * Math.abs(Math.sin(t * 4 + i)), z - 0.5 * Math.max(0, t - 42.8)); });
  for (let i = 0; i < lampsUp.n; i++) { const k = (t * 0.08 + hash(i)) % 1; lampsUp.pos.set(t > 42.8 ? [KT.x + (hash(i * 3) - 0.5) * 80, TY + 3 + 60 * k, KT.z + 10 + (hash(i * 5) - 0.5) * 80] : [0, -999, 0], i * 3); } lampsUp.geo.attributes.position.needsUpdate = true;
  moon.visible = night || t > 42.8;
});
