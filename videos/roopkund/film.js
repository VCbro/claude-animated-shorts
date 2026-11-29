// रूपकुंड — कंकालों की झील — KISSA DASTAK. 1 unit = 1 m. The lake bowl at origin (night, Milky Way), DNA lab LB (dark void), Earth globe GL (space).
import { THREE, V, TAU, W, H, film, scene, renderer, mat, add, group, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, hash, fbm } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ranger, ghost } from './toon.js';

const total = 49.4;
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const HDR = (r, g, b) => new THREE.Color(r, g, b);
const svgURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const dotTex = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const glowMat = (c, o = 1, map = null) => new THREE.MeshBasicMaterial({ color: c, map, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const canvasTex = (w, h, draw) => { const c = cv(w, h); draw(c.getContext('2d'), w, h); return tex(c); };
const m4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), tc = new THREE.Color(), E = new THREE.Euler(), q = new THREE.Quaternion();
const LB = V(0, 300, 1000), GL = V(0, 0, 5200), LR = 15;

// ================================================================ the lake bowl: snow, scree and rock; Trishul behind
const hf = (x, z) => { const r = Math.hypot(x, z); let y = r < LR ? -0.6 : 170 * Math.tanh(Math.pow(r - LR, 1.35) * 0.08 / 170) ; y += (0.4 + Math.min(r, 400) * 0.03) * (fbm(x / 30, z / 30, 4) - 0.45) * 3;
  y += 330 * Math.exp(-((x + 60) ** 2 + (z + 640) ** 2) / (2 * 200 ** 2)) + 220 * Math.exp(-((x - 420) ** 2 + (z + 420) ** 2) / (2 * 150 ** 2)) + 180 * Math.exp(-((x + 520) ** 2 + (z + 300) ** 2) / (2 * 160 ** 2)); return y; };
function terrain(size, n, sink) { const g = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hf(x, z) - (sink && Math.hypot(x, z) < 92 ? 3 : 0)); } g.computeVertexNormals();
  const nrm = g.attributes.normal, col = new Float32Array(p.count * 3), snowC = new THREE.Color(0xe8eef6), rockC = new THREE.Color(0x4a4640), screeC = new THREE.Color(0x7a746a);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ny = nrm.getY(i), n2 = fbm(x / 9, z / 9, 3); const n3 = fbm(x / 45, z / 45, 3), snow = clamp((ny - 0.6) * 4 + (n3 - 0.5) * 1.6 + (p.getY(i) > 90 ? 0.5 : 0)); tc.copy(rockC).lerp(screeC, clamp((n2 - 0.35) * 3)).lerp(snowC, snow); col.set([tc.r, tc.g, tc.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = add(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), 0, 0, 0, scene, false); m.receiveShadow = true; return m; }
terrain(200, 240, false); terrain(2600, 260, true);
const iceM = new THREE.MeshPhysicalMaterial({ color: 0x7ab0c4, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.62, envMap: ENV, envMapIntensity: 0.6 });
const ice = add(new THREE.CircleGeometry(LR + 0.6, 96).rotateX(-Math.PI / 2), iceM, 0, -0.25, 0, scene, false);
const cracks = add(new THREE.CircleGeometry(LR + 0.5, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 1024, (g) => { g.clearRect(0, 0, 1024, 1024); g.strokeStyle = 'rgba(230,245,255,0.55)'; g.lineWidth = 2.5; for (let i = 0; i < 70; i++) { let x = 1024 * hash(i * 3), y = 1024 * hash(i * 5); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hash(i * 7 + k) - 0.5) * 120; y += (hash(i * 11 + k) - 0.5) * 120; g.lineTo(x, y); } g.stroke(); } }), transparent: true, depthWrite: false }), 0, -0.23, 0, scene, false);
// the Milky Way band + moon
const milky = add(new THREE.PlaneGeometry(2400, 520), glowMat(HDR(0.55, 0.6, 0.8), 0.75, canvasTex(2048, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 512); for (let i = 0; i < 26000; i++) { const x = 2048 * hash(i * 1.3), y = 256 + (hash(i * 2.7) + hash(i * 3.9) + hash(i * 5.1) - 1.5) * 220, a = 0.25 + 0.75 * hash(i * 7.3); g.fillStyle = `rgba(${200 + 55 * hash(i)},${200 + 40 * hash(i * 2)},255,${a})`; g.fillRect(x, y, hash(i * 9) < 0.03 ? 3 : 1.4, hash(i * 9) < 0.03 ? 3 : 1.4); }
  for (let i = 0; i < 90; i++) { const x = 2048 * hash(i * 13.1), y = 256 + (hash(i * 4.2) - 0.5) * 120, r = 60 + 120 * hash(i * 6.6); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(180,170,220,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 40; i++) { const x = 2048 * hash(i * 17.7), y = 256 + (hash(i * 8.8) - 0.5) * 60; g.fillStyle = 'rgba(20,10,30,0.5)'; g.beginPath(); g.ellipse(x, y, 60 + 80 * hash(i), 8 + 10 * hash(i * 3), 0.1, 0, TAU); g.fill(); } })), 0, 520, -1100, scene, false);
milky.position.set(-100, 820, -1250); milky.rotation.set(0.2, 0, -0.5); milky.material.fog = false;
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(2.4, 2.4, 2.2), fog: false, depthWrite: false })); moon.position.set(700, 620, -600); moon.scale.setScalar(80); scene.add(moon);
// ================================================================ skeletons (BOLD): merged bone geometry, instanced across the shore and under the ice
const boneM = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.55, emissive: 0x2a2620 });
const BONE = new THREE.Color(0xe6dcc4), HOLE = new THREE.Color(0x0a0806);
const colG = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
function longBone(L, r) { const a = new THREE.CylinderGeometry(r, r * 0.9, L, 8); const e1 = new THREE.SphereGeometry(r * 1.8, 8, 6).translate(0, L / 2, 0), e2 = new THREE.SphereGeometry(r * 1.6, 8, 6).translate(0, -L / 2, 0); return mergeGeometries([a, e1, e2].map((g) => colG(g, BONE))); }
function skullGeo(s = 1) { const parts = [colG(new THREE.SphereGeometry(0.1, 20, 16).scale(0.88, 0.92, 1.12).translate(0, 0.02, -0.01), BONE), colG(new THREE.SphereGeometry(0.07, 16, 12).scale(1.05, 0.9, 0.9).translate(0, -0.035, 0.05), BONE), colG(new THREE.BoxGeometry(0.075, 0.035, 0.05).translate(0, -0.085, 0.075), BONE),
    colG(new THREE.SphereGeometry(0.024, 10, 8).scale(1, 0.85, 0.6).translate(-0.033, -0.005, 0.1), HOLE), colG(new THREE.SphereGeometry(0.024, 10, 8).scale(1, 0.85, 0.6).translate(0.033, -0.005, 0.1), HOLE), colG(new THREE.ConeGeometry(0.012, 0.03, 6).rotateX(Math.PI).translate(0, -0.045, 0.112), HOLE),
    ...[-2, -1, 0, 1, 2].map((k) => colG(new THREE.BoxGeometry(0.011, 0.016, 0.01).translate(k * 0.013, -0.067, 0.1), new THREE.Color(0xf4f0e0)))]; const g = mergeGeometries(parts); g.scale(s, s, s); return g; }
const ni = (g) => colG(g, g.attributes.color ? BONE : BONE);
function skeletonGeo(seed) { const P = [], r = (k) => hash(seed * 13.7 + k) - 0.5, T = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); P.push(ni(g)); };
  T(skullGeo(1.0), 0, 0.09, -0.78, -1.2 + r(1), r(2), r(3)); for (let i = 0; i < 16; i++) T(colG(new THREE.BoxGeometry(0.04, 0.03, 0.035), BONE), 0, 0.03, -0.66 + i * 0.033);
  for (let i = 0; i < 6; i++) { const rib = colG(new THREE.TorusGeometry(0.11 + i * 0.008, 0.009, 4, 14, Math.PI), BONE); T(rib, 0, 0.04, -0.6 + i * 0.045, 0, 0, Math.PI / 2 + Math.PI / 2); }
  T(colG(new THREE.TorusGeometry(0.1, 0.025, 6, 16), BONE), 0, 0.03, -0.08, Math.PI / 2 - 0.4);
  for (const s of [-1, 1]) { T(longBone(0.44, 0.017), s * 0.08 + r(4) * 0.1, 0.03, 0.18, Math.PI / 2, 0, r(5) * 0.6); T(longBone(0.4, 0.014), s * 0.1 + r(6) * 0.2, 0.025, 0.6, Math.PI / 2, 0, r(7) * 0.8);
    T(longBone(0.3, 0.012), s * 0.2, 0.03, -0.5 + r(8) * 0.1, Math.PI / 2, 0, s * (0.5 + r(9))); T(longBone(0.25, 0.01), s * (0.28 + 0.1 * r(10)), 0.025, -0.25, Math.PI / 2, 0, s * (0.2 + r(11))); }
  return mergeGeometries(P); }
const NSK = 46, skelGeos = [0, 1, 2].map((k) => skeletonGeo(k + 1)), SKEL = [];
const skels = skelGeos.map((g) => { const m = new THREE.InstancedMesh(g, boneM, Math.ceil(NSK / 3)); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });
for (let i = 0; i < NSK; i++) { const a = hash(i * 3.3) * TAU, under = i < 14, rr = under ? 3 + 11 * hash(i * 5.1) : LR + 0.6 + 7 * hash(i * 5.1) ** 1.5, x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = under ? -0.75 : hf(x, z) + 0.02; SKEL.push({ x, y, z, ry: hash(i * 9) * TAU, tilt: under ? 0 : 0.15 * (hash(i * 11) - 0.5), mesh: i % 3, idx: Math.floor(i / 3) }); }
SKEL.forEach((s) => { E.set(s.tilt, s.ry, 0); q.setFromEuler(E); m4.compose(V(s.x, s.y, s.z), q, V(1.15, 1.15, 1.15)); skels[s.mesh].setMatrixAt(s.idx, m4); });
const NL = 700, loose = new THREE.InstancedMesh(longBone(0.34, 0.016), boneM, NL), NK = 70, skulls = new THREE.InstancedMesh(skullGeo(1.15), boneM, NK);
for (let i = 0; i < NL; i++) { const a = hash(i * 1.7) * TAU, rr = LR + 0.3 + 10 * hash(i * 2.9) ** 1.6, x = Math.cos(a) * rr, z = Math.sin(a) * rr; E.set(Math.PI / 2 + (hash(i) - 0.5) * 0.4, hash(i * 5) * TAU, (hash(i * 7) - 0.5) * 0.4); q.setFromEuler(E); const s = 0.6 + 0.8 * hash(i * 13); m4.compose(V(x, hf(x, z) + 0.03, z), q, V(s, s, s)); loose.setMatrixAt(i, m4); }
for (let i = 0; i < NK; i++) { const a = hash(i * 4.1) * TAU, rr = LR + 0.4 + 8 * hash(i * 6.3) ** 1.4, x = Math.cos(a) * rr, z = Math.sin(a) * rr; E.set(-1 + hash(i) * 0.8, hash(i * 3) * TAU, (hash(i * 9) - 0.5)); q.setFromEuler(E); m4.compose(V(x, hf(x, z) + 0.09, z), q, V(1, 1, 1)); skulls.setMatrixAt(i, m4); }
loose.castShadow = skulls.castShadow = true; loose.frustumCulled = skulls.frustumCulled = false; scene.add(loose, skulls);
const HERO = V(4.5, 0, LR + 2.2); HERO.y = hf(HERO.x, HERO.z); const heroSkull = add(skullGeo(2.2), boneM, HERO.x, HERO.y + 0.2, HERO.z, scene); heroSkull.rotation.set(-0.35, 0.5, 0.1);
for (const s of [-1, 1]) { const e = add(new THREE.SphereGeometry(0.035, 10, 8), mat(0x050505, 1), 0, 0, 0, heroSkull, false); e.position.set(s * 0.04, 0.0, 0.09).multiplyScalar(1); }
// snow cover that melts back in 1942
const snowCover = add((() => { const g = new THREE.RingGeometry(LR - 0.5, LR + 14, 96, 12).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hf(p.getX(i), p.getZ(i)) + 0.28 + 0.08 * hash(i)); g.computeVertexNormals(); return g; })(), new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.8 }), 0, 0, 0, scene, false);
snowCover.receiveShadow = true;
const mist = particles(110, HDR(0.75, 0.82, 0.95), 3.2, { additive: false, opacity: 0.06 }); mist.p.material.map = dotTex;
for (let i = 0; i < mist.n; i++) mist.pos.set([(hash(i) - 0.5) * 50, 0.3 + 1.2 * hash(i * 3), (hash(i * 5) - 0.5) * 50], i * 3); mist.geo.attributes.position.needsUpdate = true;

// ================================================================ cut-outs (ranger, ghosts)
async function cutout(svgStr, { h = 1.7, border = 10, res = 1100, parent = scene, glow = 0.25 } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const st = cv(w, hh), s2 = st.getContext('2d'); if (glow < 0.5) { for (let a = 0; a < 24; a++) s2.drawImage(im, o + Math.cos(a / 24 * TAU) * border, o + Math.sin(a / 24 * TAU) * border, iw * sc, ih * sc); s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh); }
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(st, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: glow < 0.5 ? 0.5 : 0.05, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: glow, transparent: true, side: THREE.DoubleSide, depthWrite: glow < 0.5 })); m.castShadow = glow < 0.5;
  const grp = new THREE.Group(); grp.add(m); parent.add(grp); grp.userData.m = m; return grp;
}
const RG = V(7.5, 0, LR + 5.5); RG.y = hf(RG.x, RG.z);
const cRanger = await cutout(ranger(), { h: 1.78, res: 1000 }); cRanger.position.copy(RG); cRanger.rotation.y = -0.35;
const lantern = new THREE.PointLight(0xffc070, 0, 14, 1.6); scene.add(lantern);
const HYP = ['soldier', 'pilgrim', 'sick'].map((k, i) => ({ k, p: V(-1.8 + i * 1.8, 0, LR + 4.2 + (i === 1 ? -0.6 : 0)) })); for (const h of HYP) h.p.y = hf(h.p.x, h.p.z);
const cHyp = await Promise.all(HYP.map((h) => cutout(ghost({ kind: h.k }), { h: 1.9, res: 700, glow: 0.9 }))); cHyp.forEach((c, i) => c.position.copy(HYP[i].p));
const GD = [], GG = []; for (let i = 0; i < 7; i++) { const p = V(-7.2 + i * 1.0, 0, LR + 3.2 + 0.9 * (i % 2)); p.y = hf(p.x, p.z); GD.push(p); const p2 = V(1.0 + i * 1.0, 0, LR + 3.2 + 0.9 * ((i + 1) % 2)); p2.y = hf(p2.x, p2.z); GG.push(p2); }
const cDesi = await Promise.all(GD.map((_, i) => cutout(ghost({ kind: i % 3 === 2 ? 'pilgrim' : 'desi', col: '#ffb070' }), { h: 1.75 + 0.1 * hash(i), res: 600, glow: 0.9 })));
const cGreek = await Promise.all(GG.map((_, i) => cutout(ghost({ kind: 'greek', col: '#8ac0ff' }), { h: 1.8 + 0.1 * hash(i * 3), res: 600, glow: 0.9 })));
cDesi.forEach((c, i) => c.position.copy(GD[i])); cGreek.forEach((c, i) => c.position.copy(GG[i]));
const qT = canvasTex(256, 256, (g) => { g.font = '900 220px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.shadowColor = '#9ad0ff'; g.shadowBlur = 30; g.fillText('?', 128, 140); });
const QM = [...Array(14)].map((_, i) => { const m = add(new THREE.PlaneGeometry(1.4, 1.4), glowMat(HDR(1.3, 1.6, 2.2), 0, qT), (hash(i * 3) - 0.5) * 24, 2 + 6 * hash(i * 5), LR + 2 - 14 * hash(i * 7), scene, false); m.userData.p = m.position.clone(); return m; });

// ================================================================ LB: the DNA lab (dark void): bone on a plinth, scanning laser, double helix that splits in two
const lab = group(LB.x, LB.y, LB.z); add(new THREE.CylinderGeometry(2.2, 2.4, 1.0, 48), new THREE.MeshPhysicalMaterial({ color: 0x1a1e26, roughness: 0.3, clearcoat: 1, envMap: ENV, envMapIntensity: 0.4 }), 0, 0.5, 0, lab);
add(new THREE.TorusGeometry(2.25, 0.04, 8, 80).rotateX(Math.PI / 2), glowMat(HDR(0.6, 1.6, 2.4), 0.9), 0, 1.0, 0, lab, false);
add(new THREE.CircleGeometry(30, 64).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x0a0c12, roughness: 0.25, clearcoat: 1, envMap: ENV, envMapIntensity: 0.2 }), 0, 0, 0, lab, false);
const labSkull = add(skullGeo(5), boneM, 0, 1.5, 0, lab); labSkull.rotation.set(-0.1, 0.6, 0);
const laser = add(new THREE.TorusGeometry(0.8, 0.012, 6, 64).rotateX(Math.PI / 2), glowMat(HDR(0.4, 2.4, 1.6), 1), 0, 1.5, 0, lab, false), laserDisk = add(new THREE.CircleGeometry(0.8, 48).rotateX(-Math.PI / 2), glowMat(HDR(0.1, 0.5, 0.35), 0.5), 0, 1.5, 0, lab, false);
const labKey = new THREE.SpotLight(0xd8e8ff, 45, 30, 0.5, 0.6, 1.4); labKey.position.set(3, 8, 6); labKey.target.position.set(0, 1.5, 0); lab.add(labKey, labKey.target);
const labRim = new THREE.PointLight(0x4ac8ff, 30, 20, 1.6); labRim.position.set(-3, 4, -3); lab.add(labRim);
const NB = 44, HX = [0, 1].map((h) => { const g = group(0, 0, -2.5, lab), a = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.25 }), NB * 2), rung = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.15 }), NB);
  for (let i = 0; i < NB; i++) { const y = 1.2 + i * 0.16, an = i * 0.42 + h * 0.21; for (let s = 0; s < 2; s++) { const aa = an + s * Math.PI; m4.compose(V(Math.cos(aa) * 0.75, y, Math.sin(aa) * 0.75), Q0, V(1, 1, 1)); a.setMatrixAt(i * 2 + s, m4); a.setColorAt(i * 2 + s, tc.set([0x5ac8ff, 0xff7ab0, 0xffc21a, 0x7aff9a][(i + s) % 4])); }
    q.setFromUnitVectors(V(0, 1, 0), V(Math.cos(an), 0, Math.sin(an))); m4.compose(V(0, y, 0), q, V(1, 1.5, 1)); rung.setMatrixAt(i, m4); rung.setColorAt(i, tc.set(0xd8e8ff)); }
  g.add(a, rung); return { g, a, rung }; });

// ================================================================ GL: Earth globe in space — Greece -> Roopkund
const starGeo = new THREE.BufferGeometry(), sp = [], sc = []; for (let i = 0; i < 5000; i++) { const u = hash(i * 1.7) * 2 - 1, a = hash(i * 3.1) * TAU, r = 1300, s = Math.sqrt(1 - u * u); sp.push(GL.x + r * s * Math.cos(a), GL.y + r * u, GL.z + r * s * Math.sin(a)); const k = 0.6 + 0.8 * hash(i * 5); tc.setHSL(0.08 + 0.55 * hash(i * 9), 0.4, 0.75); sc.push(tc.r * k, tc.g * k, tc.b * k); }
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); starGeo.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false })));
const earthT = new THREE.TextureLoader().load('img/earth.jpg'); earthT.colorSpace = THREE.SRGBColorSpace; earthT.anisotropy = 8;
const GR = 60, globe = group(GL.x, GL.y, GL.z); add(new THREE.SphereGeometry(GR, 128, 96), new THREE.MeshStandardMaterial({ map: earthT, roughness: 0.85, emissive: 0xffffff, emissiveMap: earthT, emissiveIntensity: 0.14 }), 0, 0, 0, globe, false);
const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(0.3, 0.6, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 })); atm.scale.setScalar(GR * 2.9); globe.add(atm);
const LL = (lat, lon, r = 1) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return V(Math.cos(a) * Math.cos(b) * r, Math.sin(a) * r, -Math.cos(a) * Math.sin(b) * r); };
const pGR = LL(37.0, 23.5), pRK = LL(30.26, 79.73);
const arcPos = (k) => { const qq = new THREE.Quaternion().setFromUnitVectors(pGR, pRK), q2 = new THREE.Quaternion().slerp(qq, clamp(k)); return pGR.clone().applyQuaternion(q2).multiplyScalar(GR * (1.01 + 0.18 * Math.sin(Math.PI * clamp(k)))).add(GL); };
const arcCurve = new THREE.CatmullRomCurve3([...Array(61)].map((_, i) => arcPos(i / 60)));
const arcTube = add(new THREE.TubeGeometry(arcCurve, 160, 0.45, 8), glowMat(HDR(0.6, 1.4, 2.6), 0.9), 0, 0, 0, scene, false); arcTube.geometry.setDrawRange(0, 0);
const pinG = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(0.8, 1.6, 3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); pinG.position.copy(pGR.clone().multiplyScalar(GR * 1.01).add(GL)); pinG.scale.setScalar(8); scene.add(pinG);
const pinR = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(3, 1.4, 0.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); pinR.position.copy(pRK.clone().multiplyScalar(GR * 1.01).add(GL)); pinR.scale.setScalar(8); scene.add(pinR);
const traveller = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(1.6, 2.2, 3.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); traveller.scale.setScalar(6); scene.add(traveller);

// ================================================================ photos
const PH = { sk: await img('img/skeletons.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth, ih = im.naturalHeight, h = w * ih / iw, b = Math.max(14, w * 0.04), ch2 = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch2 + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}

// ================================================================ cameras + light
const NIGHT = { e: -14, az: 0.9, sun: 1.6, sunCol: '#9ab0ff', ambI: 0.42, amb: '#5a6a9a', fog: 0.0009, fogCol: '#070a16', exposure: 1.45, dof: 0.5 };
const BLUE = { e: -3, az: 2.2, sun: 0.8, sunCol: '#c8d0ff', ambI: 0.6, amb: '#8a9ac8', fog: 0.0014, fogCol: '#3a4a6a', exposure: 1.3, dof: 0.5 };
const VOID = { sky: false, e: 30, az: 1.0, sun: 0.4, ambI: 0.15, amb: '#405070', fog: 0.012, fogCol: '#04060a', exposure: 1.2, dof: 0.5 };
const SPACE = { sky: false, e: 14, az: 1.3, sun: 3.0, sunCol: '#fff6e8', ambI: 0.06, amb: '#203040', fog: 0.00001, fogCol: '#000000', exposure: 1.0, dof: 0.2 };
const L_ = (x, y, z) => LB.clone().add(V(x, y, z)), Hy = (x, z, dy) => V(x, hf(x, z) + dy, z);
const mid = pGR.clone().add(pRK).normalize();
const KEYS = [
  // hook: from the peaks + Milky Way down into the bowl, then the bones
  [0, 0, V(10, 70, 120), V(-60, 470, -640), 52, NIGHT], [0.04, 2.9, V(-6, 22, 52), V(0, -2, 0), 50, NIGHT],
  [2.94, 2.94, Hy(HERO.x + 1.4, HERO.z + 2.2, 0.9), Hy(HERO.x, HERO.z, 0.25), 38, NIGHT], [2.98, 5.52, Hy(HERO.x + 2.4, HERO.z + 4.2, 1.6), Hy(HERO.x - 1, HERO.z - 2, 0.2), 42, NIGHT],
  // Uttarakhand, 1942: the ranger at blue hour; the snow melts
  [5.56, 5.56, V(40, 60, 120), V(0, 0, 0), 48, BLUE], [5.6, 9.6, V(16, 14, 46), V(0, 0, 4), 48, BLUE],
  [9.64, 9.64, Hy(RG.x + 1.2, RG.z + 4.2, 1.6), Hy(RG.x - 3, RG.z - 4, 0.6), 44, BLUE], [9.68, 13.42, Hy(RG.x + 0.4, RG.z + 6.2, 2.4), Hy(RG.x - 4, RG.z - 6, 0.2), 46, BLUE],
  // who were they? soldiers? pilgrims? disease?
  [13.46, 13.46, Hy(0, LR + 14, 1.8), Hy(0, LR + 3.8, 1.2), 46, NIGHT], [13.5, 17.4, Hy(0, LR + 12.6, 1.6), Hy(0, LR + 3.8, 1.1), 46, NIGHT],
  [17.44, 19.38, Hy(-2, LR + 16, 6), Hy(0, LR + 2, 2.5), 50, NIGHT],
  // 2019: DNA
  [19.42, 19.42, L_(2.6, 2.4, 5.4), L_(0, 1.9, 0), 40, VOID], [19.46, 22.2, L_(1.6, 2.2, 4.4), L_(0, 1.8, 0), 40, VOID], [22.24, 27.0, L_(0.4, 4.2, 9.4), L_(0, 4.4, -2.5), 46, VOID],
  // group 1: South Asian, ~1200 years ago
  [27.04, 27.04, Hy(-4.2, LR + 15, 2.4), Hy(-4.2, LR + 3.5, 1.2), 44, NIGHT], [27.08, 31.6, Hy(-3.8, LR + 13.5, 2.2), Hy(-4.0, LR + 3.5, 1.1), 44, NIGHT],
  // group 2: eastern Mediterranean, ~200 years ago
  [31.64, 31.64, Hy(3.6, LR + 14, 2.3), Hy(3.8, LR + 3.5, 1.1), 44, NIGHT], [31.68, 34.2, Hy(0, LR + 17, 2.8), Hy(0, LR + 3.5, 1.1), 48, NIGHT],
  // Greece -> Himalaya on the globe
  [34.24, 34.24, GL.clone().add(pGR.clone().multiplyScalar(175)).add(V(0, 10, 0)), GL.clone().add(pGR.clone().multiplyScalar(30)), 38, SPACE], [34.28, 38.06, GL.clone().add(pGR.clone().lerp(mid, 0.6).normalize().multiplyScalar(185)), GL.clone().add(mid.clone().multiplyScalar(30)), 40, SPACE],
  [38.1, 42.7, GL.clone().add(mid.clone().lerp(pRK, 0.5).normalize().multiplyScalar(200)).add(V(0, 12, 0)), GL.clone().add(mid.clone().lerp(pRK, 0.4).normalize().multiplyScalar(30)), 42, SPACE],
  // still a mystery: fog, question marks
  [42.74, 42.74, V(0, 4, 40), V(0, 3, 0), 48, NIGHT], [42.78, 44.96, V(0, 3.4, 33), V(0, 2.6, 0), 48, NIGHT],
  // the ice keeps its secret (loops to the opening)
  [45.0, 45.0, Hy(HERO.x + 2.4, HERO.z + 4.2, 1.6), Hy(HERO.x - 1, HERO.z - 2, 0.2), 42, NIGHT], [45.04, 49.4, V(10, 64, 118), V(-60, 440, -640), 52, NIGHT]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [[25.2, 0.006]],
  titles: [[-1, 2.9, '5,000 मीटर ऊपर…', 100, '#cfe0ff', 300, 'हिमालय की एक झील'], [2.94, 5.52, 'सैकड़ों इंसानी कंकाल!', 92, '#ffffff', 300],
    [5.7, 9.6, 'रूपकुंड, उत्तराखंड', 96, '#cfe0ff', 300, '1942: एक फ़ॉरेस्ट रेंजर ने देखा'], [10.3, 13.42, 'बर्फ़ पिघली…', 96, '#ffffff', 300, 'हड्डियाँ ही हड्डियाँ'],
    [13.5, 17.4, 'कौन थे ये लोग?', 96, '#ffffff', 300], [17.5, 19.38, 'सालों तक… सिर्फ़ अंदाज़े', 84, '#cfe0ff', 300],
    [19.5, 25.1, '2019: DNA जाँच', 100, '#7affc8', 300, 'कंकालों की हड्डियों से'], [25.2, 26.96, 'एक साथ नहीं मरे थे!', 96, '#ffd24a', 300],
    [27.1, 31.6, 'समूह 1: दक्षिण एशिया', 84, '#ffb070', 300, 'लगभग 1,200 साल पहले'], [31.7, 34.2, 'समूह 2: भूमध्य सागर', 84, '#8ac0ff', 300, 'यूनान के आस-पास के लोग'],
    [34.3, 38.06, 'सिर्फ़ ~200 साल पहले!', 92, '#8ac0ff', 300, 'यूनान → हिमालय'], [38.1, 42.7, 'हज़ारों किलोमीटर दूर…', 88, '#ffffff', 300, 'वो यहाँ तक कैसे पहुँचे?'],
    [42.8, 44.96, 'आज भी अनसुलझा', 100, '#cfe0ff', 300], [45.1, 999, 'रूपकुंड की बर्फ़…', 96, '#cfe0ff', 300, 'अपने राज़ नहीं खोलती']],
  pills: [], labels: [[13.9, 17.4, 'सैनिक?', HYP[0].p.clone().add(V(0, 2.2, 0)), 0, -60, '#cfe0ff'], [14.6, 17.4, 'तीर्थयात्री?', HYP[1].p.clone().add(V(0, 2.2, 0)), 0, -60, '#cfe0ff'], [15.9, 17.4, 'बीमारी?', HYP[2].p.clone().add(V(0, 2.2, 0)), 0, -60, '#cfe0ff']],
  overlay: (g, t) => {
    const card = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), o = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - o), w * kk, rot + 0.02 * Math.sin(t), o, cap); };
    card(PH.sk, 11.2, 13.42, 540, 1220, 700, -0.025, 'रूपकुंड झील के कंकाल (असली तस्वीर)');
    card(PH.sk, 46.4, 49.4, 540, 1240, 660, 0.02, 'रूपकुंड, 5,029 मीटर (असली)');
    // timeline 27–34: year axis with two groups
    if (t > 27.1 && t < 34.2) { const o = smooth(seg(t, 27.1, 27.5)) * (1 - smooth(seg(t, 33.9, 34.2))); g.save(); g.globalAlpha = o; const x0 = 140, x1 = 940, y = 1330, X = (yr) => x0 + (x1 - x0) * (yr - 600) / (2025 - 600);
      g.fillStyle = 'rgba(6,10,20,0.7)'; g.beginPath(); g.roundRect(100, y - 110, 880, 200, 26); g.fill(); g.strokeStyle = '#cfe0ff'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      g.font = '800 30px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#cfe0ff'; for (const yr of [800, 1200, 1600, 2000]) { g.fillRect(X(yr) - 2, y - 12, 4, 24); g.fillText(yr + ' ई.', X(yr), y + 52); }
      const dot = (yr, col, lab, a) => { if (a <= 0) return; g.globalAlpha = o * a; g.fillStyle = col; g.beginPath(); g.arc(X(yr), y, 20 * backOut(clamp(a), 2), 0, TAU); g.fill(); g.font = '900 34px BalooD, BalooL, sans-serif'; g.fillText(lab, X(yr), y - 40); g.globalAlpha = o; };
      dot(820, '#ffb070', 'समूह 1', seg(t, 29.4, 29.8)); dot(1800, '#8ac0ff', 'समूह 2', seg(t, 32.0, 32.4)); g.restore(); }
    // distance counter on the globe
    if (t > 38.4 && t < 42.7) { const k = smooth(seg(t, 38.4, 41.4)), o = smooth(seg(t, 38.4, 38.8)) * (1 - smooth(seg(t, 42.4, 42.7))); g.save(); g.globalAlpha = o; g.fillStyle = 'rgba(6,10,20,0.7)'; g.beginPath(); g.roundRect(290, 1250, 500, 120, 26); g.fill();
      g.fillStyle = '#8ac0ff'; g.font = '900 64px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText('~' + Math.round(k * 5100).toLocaleString('en-IN') + ' किमी', 540, 1333); g.restore(); }
  } });
const { on } = F;

// ================================================================ animation
on((t) => {
  // snow melts back in 1942 (covered before 10.3)
  const melt = smooth(seg(t, 10.3, 12.8)), covered = t >= 5.56 && t < 13.46; snowCover.visible = covered; snowCover.position.y = -0.5 * melt; ice.material.opacity = covered ? lerp(0.95, 0.62, melt) : 0.62;
  cRanger.visible = t >= 5.56 && t < 13.46; lantern.intensity = cRanger.visible ? 6 * (0.9 + 0.1 * Math.sin(t * 13)) : 0; lantern.position.copy(RG).add(V(0.55, 0.95, 0.25));
  // ghosts: hypotheses, then the two groups
  cHyp.forEach((c, i) => { const a = smooth(seg(t, 13.8 + i * 0.75, 14.4 + i * 0.75)) * (1 - smooth(seg(t, 17.6, 18.4))); c.visible = a > 0.01; c.userData.m.material.opacity = 0.75 * a; c.position.y = HYP[i].p.y + 0.08 * Math.sin(t * 1.5 + i); });
  cDesi.forEach((c, i) => { const a = smooth(seg(t, 27.3 + i * 0.18, 27.9 + i * 0.18)) * (1 - smooth(seg(t, 33.8, 34.24))); c.visible = a > 0.01; c.userData.m.material.opacity = 0.75 * a; });
  cGreek.forEach((c, i) => { const a = smooth(seg(t, 31.8 + i * 0.16, 32.4 + i * 0.16)) * (1 - smooth(seg(t, 33.9, 34.24))); c.visible = a > 0.01; c.userData.m.material.opacity = 0.75 * a; });
  QM.forEach((m, i) => { const a = Math.max(smooth(seg(t, 17.5 + i * 0.05, 18.0 + i * 0.05)) * (1 - smooth(seg(t, 19.0, 19.4))), smooth(seg(t, 42.8 + i * 0.07, 43.4 + i * 0.07)) * (1 - smooth(seg(t, 44.6, 45.0)))); m.material.opacity = 0.8 * a; m.visible = a > 0.01; m.position.set(m.userData.p.x, m.userData.p.y + 0.3 * Math.sin(t + i), m.userData.p.z); m.lookAt(F.camera.position); });
  for (let i = 0; i < mist.n; i++) mist.pos[i * 3] += 0; mist.p.visible = false;
  // DNA lab: laser scans, helices spin, split at 25.2
  const sy = 1.0 + 1.0 * (0.5 + 0.5 * Math.sin(t * 3)); laser.position.y = laserDisk.position.y = sy; laser.visible = laserDisk.visible = t > 19.6 && t < 24.6;
  const sp2 = smooth(seg(t, 25.2, 26.3)); HX.forEach((h, k) => { h.g.rotation.y = t * 0.8 * (k ? -1 : 1); h.g.position.set((k ? 1 : -1) * 1.5 * sp2, 0, -2.5); const gr = smooth(seg(t, 19.8, 22.4)); h.g.scale.set(1, Math.max(0.001, gr), 1);
    const tint = k ? HDR(0.5, 0.8, 1.6) : HDR(1.6, 0.8, 0.4); h.a.material.color.setRGB(1, 1, 1).lerp(tint, sp2); h.rung.material.color.setRGB(1, 1, 1).lerp(tint, sp2); });
  // globe: arc grows Greece -> Roopkund
  const ak = smooth(seg(t, 38.3, 41.4)); arcTube.geometry.setDrawRange(0, Math.floor(ak * arcTube.geometry.index.count / 6) * 6); traveller.position.copy(arcPos(ak)); traveller.visible = t > 38.3 && t < 42.74;
  pinG.scale.setScalar(8 + 3 * Math.sin(t * 5)); pinR.scale.setScalar(t > 41.2 ? 8 + 3 * Math.sin(t * 5) : 0.001);
});
