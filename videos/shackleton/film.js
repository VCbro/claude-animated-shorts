// शैकलटन — बर्फ़ में फँसा जहाज़ — KISSA DASTAK. 1 unit = 1 m. Ice field at origin (ship "Endurance", bow +x), Elephant Island EI, storm area ST, South Georgia SG, wreck DEEP (underwater).
import { THREE, V, TAU, W, H, film, scene, renderer, mat, add, group, rod, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, spring, hash, fbm } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const total = 49.4;
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const HDR = (r, g, b) => new THREE.Color(r, g, b);
const svgURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
const dotTex = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const EI = V(900, 0, 300), ST = V(-900, 0, -300), SG = V(0, 0, -950), DEEP = V(0, -3000, 0);

// ================================================================ sea (waves; storm swells), ice field, icebergs, ridges
const waveU = { uTime: { value: 0 }, uAmp: { value: 0.25 } };
const waveH = (x, z, t, A) => { const y = -z, w1 = Math.sin(x * 0.045 + t * 1.1) * Math.cos(y * 0.035 + t * 0.7), w2 = Math.sin(x * 0.11 - y * 0.09 + t * 1.8); return A * (w1 * 1.2 + w2 * 0.5); };
const seaM = new THREE.MeshPhysicalMaterial({ color: 0x163a52, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.25, envMap: ENV, envMapIntensity: 0.3 });
seaM.onBeforeCompile = (sh) => { sh.uniforms.uTime = waveU.uTime; sh.uniforms.uAmp = waveU.uAmp;
  sh.vertexShader = 'uniform float uTime, uAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; vec4 wp = modelMatrix * vec4(position, 1.0);
    float w1 = sin(wp.x * 0.045 + uTime * 1.1) * cos(-wp.z * 0.035 + uTime * 0.7), w2 = sin(wp.x * 0.11 + wp.z * 0.09 + uTime * 1.8); transformed.y += uAmp * (w1 * 1.2 + w2 * 0.5);`)
    .replace('#include <beginnormal_vertex>', `vec4 wq = modelMatrix * vec4(position, 1.0); vec3 objectNormal = normalize(vec3(-uAmp * 0.054 * cos(wq.x * 0.045 + uTime * 1.1) * cos(-wq.z * 0.035 + uTime * 0.7), 1.0, -uAmp * 0.042 * sin(wq.x * 0.045 + uTime * 1.1) * sin(-wq.z * 0.035 + uTime * 0.7)));`); };
const sea = add(new THREE.PlaneGeometry(3400, 3400, 420, 420).rotateX(-Math.PI / 2), seaM, 0, -0.3, 0, scene, false); sea.receiveShadow = true;
const iceTex = (() => { const c = cv(1024, 1024), g = c.getContext('2d'), d = g.createImageData(1024, 1024); for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) { const n = fbm(x / 70, y / 70, 5), v = 205 + 45 * n, i = (y * 1024 + x) * 4; d.data[i] = v - 12; d.data[i + 1] = v - 4; d.data[i + 2] = Math.min(255, v + 10); d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  g.strokeStyle = 'rgba(90,130,170,0.55)'; for (let i = 0; i < 60; i++) { g.lineWidth = 1 + 2 * hash(i); g.beginPath(); let x = 1024 * hash(i * 3), y = 1024 * hash(i * 5); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hash(i * 7 + k) - 0.5) * 140; y += (hash(i * 11 + k) - 0.5) * 140; g.lineTo(x, y); } g.stroke(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); return t; })();
const iceM = new THREE.MeshStandardMaterial({ map: iceTex, roughness: 0.45, envMap: ENV, envMapIntensity: 0.25 });
const iceDisc = add(new THREE.CircleGeometry(520, 96).rotateX(-Math.PI / 2), iceM, 0, 0.45, 0, scene, false); iceDisc.receiveShadow = true;
const hole = add(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), seaM, 0, 0.47, 0, scene, false); hole.visible = false; hole.scale.set(30, 1, 9);
const ridgeM = new THREE.MeshStandardMaterial({ color: 0xdfeefa, roughness: 0.35, envMap: ENV, envMapIntensity: 0.3 });
const ridge = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), ridgeM, 600); ridge.frustumCulled = false; ridge.castShadow = true; scene.add(ridge);
const RIDGE = Array.from({ length: 600 }, (_, i) => { const nearShip = i < 160, a = hash(i * 3) * TAU, r = nearShip ? 5 + 6 * hash(i * 5) : 30 + 460 * hash(i * 5); return { x: nearShip ? (hash(i * 7) - 0.5) * 50 : Math.cos(a) * r, z: nearShip ? (hash(i) < 0.5 ? -1 : 1) * (4.6 + 3 * hash(i * 9)) : Math.sin(a) * r, s: V(1 + 3 * hash(i * 11), 0.6 + 2.2 * hash(i * 13), 0.8 + 2 * hash(i * 17)), ry: hash(i * 19) * 3, rx: (hash(i * 23) - 0.5) * 0.9, near: nearShip }; });
function berg(seed, s) { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), n = 0.75 + 0.45 * fbm(v.x * 1.7 + seed, v.y * 1.7 + v.z, 3); v.multiplyScalar(n); v.y = Math.max(v.y, -0.2) * 1.0; p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const m = new THREE.Mesh(g, ridgeM); m.scale.set(s * 1.4, s * 0.8, s); m.castShadow = true; scene.add(m); return m; }
for (let i = 0; i < 26; i++) { const a = hash(i * 31) * TAU, r = 120 + 900 * hash(i * 37); berg(i, 8 + 26 * hash(i * 41)).position.set(Math.cos(a) * r, 0, Math.sin(a) * r); }
const snow = particles(1200, HDR(1.2, 1.25, 1.35), 0.18, { additive: false, opacity: 0.85 }); snow.p.material.map = dotTex;

// ================================================================ the ship (Endurance: black hull, 3 masts, funnel) — make(dark) builds the wreck too
function makeShip(wreck = false) {
  const g = new THREE.Group(); scene.add(g); const hullM = new THREE.MeshStandardMaterial({ color: wreck ? 0x4a4234 : 0x15151a, roughness: wreck ? 0.95 : 0.55, metalness: 0.1, envMap: ENV, envMapIntensity: 0.3 });
  const prof = new THREE.Shape(); [[-21, 2.2], [-22.5, 1.0], [-20, -2.6], [18, -2.6], [23.5, 1.0], [24.8, 2.6], [21.5, 2.6]].forEach(([x, y], i) => (i ? prof.lineTo(x, y) : prof.moveTo(x, y)));
  const geo = new THREE.ExtrudeGeometry(prof, { depth: 7.6, bevelEnabled: false, curveSegments: 6, steps: 1 }); geo.translate(0, 0, -3.8);
  { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), tx = x > 10 ? Math.sqrt(Math.max(0, 1 - ((x - 10) / 14.8) ** 2)) : x < -16 ? Math.sqrt(Math.max(0, 1 - ((x + 16) / 6.8) ** 2)) * 0.9 + 0.1 : 1, ty = 0.55 + 0.45 * clamp((y + 2.6) / 4); p.setZ(i, z * Math.max(0.04, tx) * ty); } geo.computeVertexNormals(); }
  add(geo, hullM, 0, 0, 0, g); add(new THREE.BoxGeometry(40, 0.25, 6.6), mat(wreck ? 0x3a3024 : 0x9a7a52, 0.8), 0, 2.4, 0, g, false);
  add(new THREE.BoxGeometry(43, 0.35, 0.3), mat(wreck ? 0x5a4a30 : 0xd8b04a, 0.6), 0, 2.2, 3.7, g, false); add(new THREE.BoxGeometry(43, 0.35, 0.3), mat(wreck ? 0x5a4a30 : 0xd8b04a, 0.6), 0, 2.2, -3.7, g, false);
  if (!wreck) for (let i = 0; i < 12; i++) for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.16, 10), basic(HDR(2.2, 1.6, 0.8)), -14 + i * 2.6, 0.9, s * 3.62, g, false).rotation.y = s > 0 ? 0 : Math.PI;
  add(new THREE.BoxGeometry(5, 2.2, 4), mat(wreck ? 0x2a2420 : 0x8a6a4a, 0.8), -12, 3.6, 0, g); add(new THREE.CylinderGeometry(0.8, 0.8, 4.5, 16), mat(wreck ? 0x221e1a : 0xc8a050, 0.6), -6, 4.8, 0, g); add(new THREE.CylinderGeometry(0.85, 0.85, 0.6, 16), mat(0x111111, 0.6), -6, 7.0, 0, g, false);
  const masts = []; const spar = mat(wreck ? 0x3a3024 : 0x8a6236, 0.7);
  for (const [x, h] of [[12, 26], [0, 28], [-15, 22]]) { const m = new THREE.Group(); m.position.set(x, 2.4, 0); g.add(m); add(new THREE.CylinderGeometry(0.25, 0.35, h, 10), spar, 0, h / 2, 0, m); if (x > -10) for (const yy of [h * 0.45, h * 0.65, h * 0.82]) add(new THREE.CylinderGeometry(0.12, 0.12, 12 - yy * 0.2, 8).rotateX(Math.PI / 2), spar, 0, yy, 0, m, false); masts.push(m);
    const pts = []; for (const s of [-1, 1]) { pts.push(V(0, h, 0), V(-3, -0.2, s * 3.6)); pts.push(V(0, h * 0.82, 0), V(3, -0.2, s * 3.6)); } m.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: wreck ? 0x2a2a2a : 0x2a1c10 }))); }
  add(new THREE.CylinderGeometry(0.12, 0.12, 14, 8).rotateZ(-1.2), spar, 26, 6, 0, g, false);
  g.userData.masts = masts; return g;
}
const ship = makeShip(false); const crack = particles(160, HDR(1.6, 1.7, 1.8), 0.35, { additive: false }); crack.p.material.map = dotTex;

// ================================================================ camp on the ice: boats, tents, men
async function cutout(svgStr, { h = 1.7, border = 9, res = 700, parent = scene } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const st = cv(w, hh), s2 = st.getContext('2d'); for (let a = 0; a < 24; a++) s2.drawImage(im, o + Math.cos(a / 24 * TAU) * border, o + Math.sin(a / 24 * TAU) * border, iw * sc, ih * sc);
  s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh);
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(st, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25, side: THREE.DoubleSide })); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); const grp = new THREE.Group(); grp.add(m); parent.add(grp); return grp;
}
const manSVG = (coat, hat, beard, wave = false) => `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="1240" viewBox="0 0 460 1240">
  <path d="M120 760 L130 1200 L210 1200 L225 780 Z M340 760 L330 1200 L250 1200 L235 780 Z" fill="#3a3a40" stroke="#26160c" stroke-width="9"/><path d="M110 1190 L215 1190 L215 1235 L100 1235 Z M245 1190 L350 1190 L360 1235 L245 1235 Z" fill="#2a2018" stroke="#26160c" stroke-width="8"/>
  <path d="M100 380 Q230 330 360 380 L380 800 L80 800 Z" fill="${coat}" stroke="#26160c" stroke-width="9"/><path d="M110 400 Q60 520 90 660 L130 650 Q110 540 150 430 Z" fill="${coat}" stroke="#26160c" stroke-width="8"/>
  ${wave ? `<path d="M350 400 Q440 300 420 150 L380 150 Q390 290 320 360 Z" fill="${coat}" stroke="#26160c" stroke-width="8"/><ellipse cx="402" cy="140" rx="28" ry="26" fill="#3a2a1c" stroke="#26160c" stroke-width="7"/>` : `<path d="M350 400 Q400 520 370 660 L330 650 Q350 540 310 430 Z" fill="${coat}" stroke="#26160c" stroke-width="8"/>`}
  <ellipse cx="230" cy="250" rx="78" ry="86" fill="#e0b48a" stroke="#26160c" stroke-width="8"/><path d="M150 210 Q230 120 310 210 L310 180 Q230 90 150 180 Z" fill="${hat}" stroke="#26160c" stroke-width="7"/>
  ${beard ? `<path d="M160 270 Q230 380 300 270 Q300 320 230 345 Q160 320 160 270 Z" fill="#5a3a22"/>` : ''}<circle cx="205" cy="245" r="8" fill="#2a1a0c"/><circle cx="255" cy="245" r="8" fill="#2a1a0c"/><path d="M212 290 Q230 300 248 290" stroke="#7a1e24" stroke-width="6" fill="none"/></svg>`;
const COATS = ['#8a6a3a', '#5a6a4a', '#9a5a3a', '#6a5a5a', '#7a7a5a'], HATS = ['#3a2a1a', '#2a3a5a', '#7a2a1a', '#4a4a4a'];
const menT = []; for (let i = 0; i < 5; i++) menT.push(await cutout(manSVG(COATS[i], HATS[i % 4], i !== 2, i % 2 === 0), { h: 1.8, res: 520 })); menT.forEach((m) => (m.visible = false));
const lifeboat = (c) => { const g = new THREE.Group(); scene.add(g); const sh = new THREE.Shape(); sh.moveTo(-3.4, 0.6); sh.quadraticCurveTo(-3.6, -0.4, -2.4, -0.7); sh.lineTo(2.4, -0.7); sh.quadraticCurveTo(3.6, -0.4, 3.6, 0.7); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 2, bevelEnabled: false }); geo.translate(0, 0, -1); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = Math.sqrt(Math.max(0.02, 1 - (x / 3.6) ** 4)); p.setZ(i, z * t); } geo.computeVertexNormals(); }
  add(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }), 0, 0, 0, g); add(new THREE.BoxGeometry(6.6, 0.1, 1.7), mat(0x9a7a52, 0.8), 0, 0.45, 0, g, false); return g; };
const boats = [0x6a4a2a, 0x8a5a2a, 0x5a3a22].map((c) => lifeboat(c));
const tents = []; for (let i = 0; i < 5; i++) { const t2 = add(new THREE.ConeGeometry(1.8, 2.4, 4), new THREE.MeshStandardMaterial({ color: [0xe8dcc0, 0xd8c8a0, 0xe0d4b8][i % 3], roughness: 0.9 }), 0, 0, 0, scene); t2.visible = false; tents.push(t2); }
const camp = []; for (let i = 0; i < 9; i++) { const m = menT[i % 5].clone(); scene.add(m); m.visible = false; camp.push(m); }

// ================================================================ Elephant Island (rocky, snow) + rescue tug; South Georgia mountains
function terrainMesh(cx, cz, size, hf, col) { const g = new THREE.PlaneGeometry(size, size, 160, 160).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hf(x, z)); } g.computeVertexNormals();
  const cols = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i), n = g.attributes.normal.getY(i), sn = y > 6 && n > 0.75 ? 1 : 0; const c = sn ? [0.92, 0.95, 1.0] : [0.22, 0.2, 0.2]; cols.set(c, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true })); m.position.set(cx, 0, cz); m.receiveShadow = true; m.castShadow = true; scene.add(m); return m; }
terrainMesh(EI.x + 60, EI.z - 40, 260, (x, z) => { const r = Math.hypot(x, z * 1.3); return Math.max(-3, 70 * Math.exp(-((r / 85) ** 2)) * (0.6 + 0.8 * fbm(x / 40, z / 40, 4)) - 4 + (x < -60 ? -8 : 0)); }, 0);
const beach = add(new THREE.BoxGeometry(60, 1, 18), mat(0x3a3836, 0.95), EI.x - 40, 0.2, EI.z + 10, scene, false); beach.rotation.y = 0.2;
const hut = group(EI.x - 40, 0.7, EI.z + 6); for (const dx of [-1.4, 1.4]) { const b = lifeboat(0x6a4a2a); b.rotation.z = Math.PI; b.position.set(dx, 1.4, 0); hut.add(b); }
const beachMen = []; for (let i = 0; i < 22; i++) { const m = menT[i % 5].clone(); scene.add(m); m.visible = false; m.position.set(EI.x - 58 + i * 1.6, 0.7, EI.z + 12 + 1.2 * hash(i)); m.rotation.y = 0.2; beachMen.push(m); }
const tug = makeShip(false); tug.scale.set(0.8, 0.8, 0.8); tug.userData.masts.forEach((m, i) => (m.visible = i === 1)); tug.visible = false;
terrainMesh(SG.x, SG.z, 400, (x, z) => { const ridgeH = 60 * Math.exp(-((z / 60) ** 2)) + 30 * fbm(x / 50, z / 50, 5) - 10; return Math.max(-2, ridgeH + 20 * Math.sin(x / 40)); }, 0);
const sgY = (x) => Math.max(-2, 60 * Math.exp(-((2 / 60) ** 2)) + 30 * fbm(x / 50 - SG.x / 50, 2 / 50, 5) - 10 + 20 * Math.sin((x - SG.x) / 40));
const trek = []; for (let i = 0; i < 3; i++) { const m = menT[i].clone(); scene.add(m); m.visible = false; trek.push(m); }
const sgRope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(1, 0, 0), V(2, 0, 0)]), new THREE.LineBasicMaterial({ color: 0xc8a060 })); scene.add(sgRope);

// ================================================================ James Caird in the storm
const caird = lifeboat(0x7a4a22); add(new THREE.CylinderGeometry(0.08, 0.1, 5, 8), mat(0x6a4a2a, 0.8), 0.6, 2.8, 0, caird, false); add(new THREE.PlaneGeometry(2.2, 2.8), new THREE.MeshStandardMaterial({ color: 0xd8c8a0, side: THREE.DoubleSide, roughness: 0.9 }), 1.4, 3.2, 0, caird, false).rotation.y = Math.PI / 2;
const crew6 = []; for (let i = 0; i < 6; i++) { const m = menT[i % 5].clone(); m.scale.setScalar(0.55); caird.add(m); m.position.set(-2.2 + i * 0.8, 0.45, 0.3 * (i % 2 ? 1 : -1)); m.visible = true; crew6.push(m); }
const spray = particles(500, HDR(1.4, 1.5, 1.6), 0.9, { additive: false, opacity: 0.75 }); spray.p.material.map = dotTex;
const rain = particles(1500, HDR(0.8, 0.85, 0.95), 0.12, { additive: false, opacity: 0.55 });

// ================================================================ the deep (wreck at 3,008 m): blue gloom, marine snow, ROV light
const deepBg = add(new THREE.SphereGeometry(260, 32, 16), new THREE.MeshBasicMaterial({ color: HDR(0.005, 0.02, 0.05), side: THREE.BackSide, fog: false }), DEEP.x, DEEP.y, DEEP.z, scene, false);
add(new THREE.PlaneGeometry(400, 400, 60, 60).rotateX(-Math.PI / 2), mat(0x2a2a28, 1.0), DEEP.x, DEEP.y - 3, DEEP.z, scene, false).receiveShadow = true;
const wreck = makeShip(true); wreck.position.set(DEEP.x, DEEP.y - 1.5, DEEP.z); wreck.rotation.set(0.06, 0.4, 0.05); wreck.userData.masts.forEach((m, i) => { if (i === 0) m.rotation.z = -1.3; if (i === 2) m.visible = false; m.scale.y = i === 1 ? 0.35 : 1; });
const nameC = cv(512, 128), ng = nameC.getContext('2d'); ng.fillStyle = '#c8b07a'; ng.font = '700 76px serif'; ng.textAlign = 'center'; ng.fillText('★ ENDURANCE ★', 256, 90);
add(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshStandardMaterial({ map: tex(nameC), transparent: true, roughness: 0.8 }), -21.6, 1.4, 0, wreck, false).rotation.y = -Math.PI / 2;
const rovL = new THREE.SpotLight(0xd8eaff, 0, 70, 0.32, 0.6, 1.2); scene.add(rovL, rovL.target);
const msnow = particles(900, HDR(0.6, 0.7, 0.8), 0.12, { additive: false, opacity: 0.7 }); msnow.p.material.map = dotTex;
const rov = group(0, 0, 0); add(new THREE.BoxGeometry(2, 1.2, 1.4), mat(0xffc21a, 0.5), 0, 0, 0, rov); add(new THREE.SphereGeometry(0.22, 12, 8), basic(HDR(3, 3, 3)), 1.05, 0, 0.4, rov, false); add(new THREE.SphereGeometry(0.22, 12, 8), basic(HDR(3, 3, 3)), 1.05, 0, -0.4, rov, false);

// ================================================================ photos
const PH = { endurance: await img('img/endurance.jpg'), caird: await img('img/caird.jpg'), allsafe: await img('img/allsafe.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth, ih = im.naturalHeight, h = w * ih / iw, b = Math.max(14, w * 0.04), ch = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}

// ================================================================ cameras
const POLAR = { e: 7, az: 2.0, sun: 2.6, ambI: 0.55, amb: '#a8c0e8', fog: 0.0009, exposure: 1.05, dof: 0.4 };
const NIGHT = { e: -14, az: 2.0, sun: 0.4, sunCol: '#8aa8ff', ambI: 0.4, amb: '#6a80c0', fog: 0.0012, fogCol: '#0a1020', exposure: 1.5, dof: 0.4 };
const STORM = { e: 14, az: 2.6, sun: 0.7, ambI: 0.75, amb: '#7a8a9a', fog: 0.006, fogCol: '#4a5560', exposure: 0.85, dof: 0.3 };
const ISLE = { e: 14, az: 0.35, sun: 2.2, ambI: 0.6, amb: '#a0b0c8', fog: 0.0015, exposure: 1.0, dof: 0.4 };
const SEABED = { sky: false, e: 60, sun: 0.0, ambI: 0.45, amb: '#4a7aaa', fog: 0.018, fogCol: '#03101c', exposure: 1.4, dof: 0.5 };
const KEYS = [
  [0, 0, V(34, 8, 30), V(0, 4, 0), 44, POLAR], [0.05, 3.9, V(28, 6, 24), V(0, 5, 0), 44, POLAR],
  [3.98, 3.98, V(160, 60, 150), V(0, 8, 0), 40, POLAR], [4.02, 9.0, V(110, 34, 104), V(0, 8, 0), 40, POLAR],
  [9.04, 9.04, V(30, 6, 34), V(0, 6, 0), 44, NIGHT], [9.08, 12.5, V(36, 9, 38), V(0, 2, 0), 44, NIGHT],
  [12.58, 12.58, V(40, 4, 26), V(18, 2, 0), 44, POLAR], [12.62, 15.6, V(36, 3.5, 22), V(18, 2, 0), 44, POLAR],
  [15.7, 15.7, V(EI.x - 180, 18, EI.z + 120), V(EI.x, 25, EI.z), 44, ISLE], [15.74, 20.6, V(EI.x - 150, 14, EI.z + 100), V(EI.x - 20, 22, EI.z), 44, ISLE],
  [20.74, 20.74, V(ST.x + 18, 6, ST.z + 16), V(ST.x, 2, ST.z), 46, STORM], [20.78, 26.7, V(ST.x + 14, 5, ST.z + 13), V(ST.x, 2, ST.z), 46, STORM],
  [26.78, 26.78, V(SG.x - 14, sgY(SG.x - 28) + 8, SG.z + 26), V(SG.x - 30, sgY(SG.x - 30) + 1.5, SG.z), 44, NIGHT], [26.82, 33.2, V(SG.x - 8, sgY(SG.x - 24) + 6, SG.z + 22), V(SG.x - 24, sgY(SG.x - 24) + 1.5, SG.z), 44, NIGHT],
  [33.32, 33.32, V(EI.x - 230, 10, EI.z + 160), V(EI.x - 120, 5, EI.z + 30), 44, ISLE], [33.36, 37.2, V(EI.x - 200, 9, EI.z + 140), V(EI.x - 90, 6, EI.z + 30), 44, ISLE],
  [37.3, 37.3, V(EI.x - 40, 4, EI.z + 46), V(EI.x - 40, 2.5, EI.z + 10), 46, ISLE], [37.34, 43.0, V(EI.x - 40, 3.5, EI.z + 38), V(EI.x - 40, 2.4, EI.z + 10), 46, ISLE],
  [43.12, 43.12, V(DEEP.x + 34, DEEP.y + 10, DEEP.z + 30), V(DEEP.x, DEEP.y + 1, DEEP.z), 44, SEABED], [43.16, 49.4, V(DEEP.x + 26, DEEP.y + 7, DEEP.z + 24), V(DEEP.x - 6, DEEP.y + 1, DEEP.z), 44, SEABED]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [[0.6, 0.008], [11.24, 0.012], [21.5, 0.01], [23.0, 0.01]],
  titles: [[-1, 3.8, 'बर्फ़ ने जहाज़ पीस दिया!', 92, '#7fd8ff', 300, '28 लोग… बर्फ़ के रेगिस्तान में अकेले'], [4.2, 8.9, 'एंड्योरेंस', 120, '#ffd24a', 300, 'अर्नेस्ट शैकलटन का जहाज़'],
    [11.3, 12.5, 'जहाज़ डूब गया', 100, '#ff7a5a', 300], [12.8, 15.6, '3 नावें + बर्फ़ पर तंबू', 86, '#ffffff', 300], [16.0, 20.6, 'एलिफ़ेंट आइलैंड', 104, '#7fd8ff', 300, 'यहाँ कोई बचाने नहीं आता'],
    [24.0, 26.7, '1300 किमी!', 130, '#ffd24a', 300, 'दुनिया का सबसे ख़तरनाक समुद्र'], [27.0, 29.3, '16 दिन बाद: साउथ जॉर्जिया', 76, '#ffffff', 300], [29.4, 33.2, '36 घंटे पैदल', 110, '#ffd24a', 300, 'बिना रुके, बर्फ़ीले पहाड़'],
    [33.5, 37.2, 'वो वापस आए!', 104, '#5dff8a', 300], [40.7, 43.0, '28 में से 28', 120, '#5dff8a', 300, 'सब ज़िंदा!'], [43.3, 999, '2022: जहाज़ मिला', 96, '#ffd24a', 300, 'समुद्र में 3 किमी गहराई पर']],
  pills: [[4.6, 8.9, '1915  •  अंटार्कटिका', 1300, '#7fd8ff'], [21.0, 23.8, 'शैकलटन + 5 साथी  •  छोटी नाव', 1300, '#ffffff'], [45.0, 49.4, 'गहराई: 3,008 मीटर', 1300, '#7fd8ff']],
  overlay: (g, t, { txt, pill }) => {
    if (t >= 33.9 && t < 37.2) { const a = 1 - seg(t, 36.9, 37.2); ['✗', '✗', '✗', '✓'].forEach((s2, i) => txt(s2, 300 + i * 160, 1230, 110, i < 3 ? '#ff5a4a' : '#5dff8a', a * seg(t, 34.0 + i * 0.5, 34.2 + i * 0.5), 1, 10)); txt('4 कोशिशें', 540, 1360, 52, '#ffffff', a * seg(t, 34.0, 34.3), 1, 8); }
    if (t >= 37.6 && t < 40.7) { const n = Math.min(22, Math.floor((t - 37.7) * 9)); txt(`${n}`, 540, 1240, 150, '#ffffff', seg(t, 37.6, 37.9) * (1 - seg(t, 40.4, 40.7)), 1, 12); }
    if (t >= 20.8 && t < 26.7) { g.save(); g.globalAlpha = 0.25; g.strokeStyle = '#c8d8e8'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = 1080 * hash(i * 3), y0 = ((hash(i) * 1920 + t * 2400) % 2100) - 100; g.beginPath(); g.moveTo(x, y0); g.lineTo(x - 30, y0 + 80); g.stroke(); } g.restore(); }
    const card = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), o = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - o), w * kk, rot + 0.02 * Math.sin(t), o, cap); };
    card(PH.endurance, 9.3, 11.1, 540, 1000, 560, -0.02, 'बर्फ़ में फँसा एंड्योरेंस, 1915 (असली)');
    card(PH.caird, 21.3, 23.9, 540, 1150, 860, 0.02, 'जेम्स केयर्ड नाव रवाना (असली)');
    card(PH.allsafe, 41.0, 43.0, 540, 1120, 860, -0.02, '"ऑल सेफ़, ऑल वेल" — बचाव, 1916 (असली)');
  } });
const { on } = F;

// ================================================================ animation
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler();
on((t) => {
  waveU.uTime.value = t; const storm = t >= 20.74 && t < 26.78; waveU.uAmp.value = storm ? 3.6 : 0.25;
  // ice pressure (hook + sink): near-ship ridges grow and push
  const press = Math.max(t < 3.98 ? 1 : 0, smooth(seg(t, 9.1, 11.0)));
  RIDGE.forEach((r, i) => { const g2 = r.near ? press : 1; e3.set(r.rx, r.ry, 0); q.setFromEuler(e3); const sy = r.s.y * (r.near ? 0.3 + 1.6 * g2 : 1); m4.compose(V(r.x, 0.4 + sy * 0.3, r.z * (r.near ? 1 - 0.25 * g2 : 1)), q, V(r.s.x, Math.max(0.05, sy), r.s.z)); ridge.setMatrixAt(i, m4); }); ridge.instanceMatrix.needsUpdate = true;
  // ship: heel under pressure; sink 11.2-12.5; hidden after
  const heel = t < 3.98 ? 0.32 + 0.03 * Math.sin(t * 2) : 0.34 * smooth(seg(t, 9.2, 11.0)), sink = smooth(seg(t, 11.2, 12.5));
  ship.visible = t < 12.58; ship.position.set(0, -0.6 - 14 * sink, 0); ship.rotation.set(heel + 0.4 * sink, 0, 0.25 * sink);
  ship.userData.masts.forEach((m, i) => { m.rotation.z = (t < 3.98 || t > 10.4) ? (i === 0 ? -0.5 : i === 2 ? 0.3 : 0.05) * (t < 3.98 ? 1 : smooth(seg(t, 10.4, 11.0))) : 0; });
  hole.visible = t >= 11.0 && t < 12.6;
  for (let i = 0; i < crack.n; i++) { const k = (t * 1.3 + hash(i)) % 1, on2 = t < 3.98 || (t > 9.6 && t < 12.5); crack.pos.set(on2 ? [(hash(i * 3) - 0.5) * 40, 0.6 + 3 * k, (hash(i) < 0.5 ? -1 : 1) * (4.2 + 1.5 * k)] : [0, -999, 0], i * 3); } crack.geo.attributes.position.needsUpdate = true;
  // camp (12.58-15.7)
  const cmp = t >= 12.58 && t < 15.7; boats.forEach((b, i) => { b.visible = cmp || storm && false; b.position.set(14 + i * 8, 0.95, -6 + i * 2); b.rotation.set(0, 0.3 * i, 0); });
  tents.forEach((tt, i) => { tt.visible = cmp; tt.position.set(12 + i * 5, 1.6, 6 + (i % 2) * 3); tt.rotation.y = 0.785; });
  camp.forEach((m, i) => { m.visible = cmp; m.position.set(11 + i * 2.6, 0.45, 2 + 1.6 * hash(i)); m.rotation.y = 0.8; });
  // Elephant Island: boats rowing in (15.7-20.7) / rescue tug (33.3-37.3) / men on the beach
  const isle = t >= 15.7 && t < 20.74; if (isle) boats.forEach((b, i) => { b.visible = true; b.position.set(EI.x - 140 + 30 * seg(t, 15.7, 20.7) + i * 9, 0.1 + waveH(EI.x - 140, EI.z + 40, t, 0.25), EI.z + 40 + i * 6); b.rotation.set(0.05 * Math.sin(t * 1.5 + i), 0.3, 0.05 * Math.sin(t * 1.2 + i)); });
  tug.visible = t >= 33.32 && t < 37.3; tug.position.set(EI.x - 160 + 18 * (t - 33.32), -0.6, EI.z + 30); tug.rotation.y = 0.15;
  beachMen.forEach((m, i) => { m.visible = t >= 33.32 && t < 43.12; m.position.y = 0.7 + (t > 37.7 + i * 0.13 && t < 43.12 ? 0.12 * Math.abs(Math.sin(t * 5 + i)) : 0); });
  // storm: James Caird rides the swell
  caird.visible = storm; if (storm) { const x = ST.x, z = ST.z, h0 = waveH(x, z, t, 3.6), hx = waveH(x + 2, z, t, 3.6) - waveH(x - 2, z, t, 3.6), hz = waveH(x, z + 2, t, 3.6) - waveH(x, z - 2, t, 3.6); caird.position.set(x, -0.3 + h0 + 0.3, z); caird.rotation.set(Math.atan2(hz, 4) * 0.9, 0.5, -Math.atan2(hx, 4) * 0.9); }
  for (let i = 0; i < spray.n; i++) { const k = (t * 1.6 + hash(i)) % 1; spray.pos.set(storm ? [ST.x + (hash(i * 3) - 0.5) * 24, Math.max(0, waveH(ST.x, ST.z, t, 3.6)) + 4 * Math.sin(k * Math.PI) * hash(i * 5) + 0.5, ST.z + (hash(i * 7) - 0.5) * 24] : [0, -999, 0], i * 3); } spray.geo.attributes.position.needsUpdate = true;
  for (let i = 0; i < rain.n; i++) { const k = (t * 1.4 + hash(i)) % 1; rain.pos.set(storm ? [ST.x - 30 + 60 * hash(i * 3), 30 - 32 * k, ST.z - 30 + 60 * hash(i * 5)] : [0, -999, 0], i * 3); } rain.geo.attributes.position.needsUpdate = true;
  // South Georgia trek (26.78-33.3): 3 men roped on the ridge
  const trk = t >= 26.78 && t < 33.32; trek.forEach((m, i) => { m.visible = trk; const x = SG.x - 30 + 1.3 * (t - 26.78) - i * 3.2, z = SG.z + 2; const y = sgY(x); m.position.set(x, y, z); m.rotation.y = 0.6; m.scale.setScalar(1.1); });
  if (trk) { const P = trek.map((m) => m.position.clone().add(V(0, 1.1, 0))); sgRope.geometry.setFromPoints(P); } sgRope.visible = trk;
  // snow everywhere on the ice (and on the mountains)
  const sc = t < 15.7 ? V(0, 0, 0) : trk ? V(SG.x, 40, SG.z) : null;
  for (let i = 0; i < snow.n; i++) { const k = (t * 0.25 + hash(i)) % 1; snow.pos.set(sc ? [sc.x - 60 + 120 * hash(i * 3) + 8 * Math.sin(t + i), sc.y + 40 - 42 * k, sc.z - 60 + 120 * hash(i * 5)] : [0, -999, 0], i * 3); } snow.geo.attributes.position.needsUpdate = true;
  // deep: ROV sweeps its lamp over the wreck
  const dp = t >= 43.12; rovL.intensity = dp ? 2500 : 0; rov.visible = dp; rov.position.set(DEEP.x + 16 - 5 * (t - 43.12), DEEP.y + 6, DEEP.z + 12); rov.rotation.y = 2.6;
  rovL.position.copy(rov.position); rovL.target.position.set(DEEP.x - 20 + 6 * (t - 43.12), DEEP.y, DEEP.z); rovL.target.updateMatrixWorld();
  for (let i = 0; i < msnow.n; i++) { const k = (t * 0.08 + hash(i)) % 1; msnow.pos.set(dp ? [DEEP.x - 40 + 80 * hash(i * 3), DEEP.y + 20 - 26 * k, DEEP.z - 30 + 60 * hash(i * 5)] : [0, -999, 0], i * 3); } msnow.geo.attributes.position.needsUpdate = true;
});
