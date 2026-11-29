// भीम और बूढ़े बंदर की पूँछ (महाभारत) — KISSA DASTAK. 1 unit = 1 m. Mountain path at origin (path along x), lotus pond at LP, battlefield chariot at RT.
import { THREE, V, TAU, W, H, film, scene, renderer, mat, add, group, rod, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, spring, hash, fbm } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { hanuman, bhim, draupadi, oldMonkey, flag } from './toon.js';

const total = 49.4;
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const HDR = (r, g, b) => new THREE.Color(r, g, b);
const svgURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const dotTex = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const LP = V(-300, 0, 260), RT = V(380, 0, -300);

// ================================================================ cut-outs (paper border, alpha-tested planes in 3D)
async function cutout(svgStr, { h = 1.7, border = 10, res = 1100, parent = scene } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const st = cv(w, hh), s2 = st.getContext('2d'); for (let a = 0; a < 24; a++) s2.drawImage(im, o + Math.cos(a / 24 * TAU) * border, o + Math.sin(a / 24 * TAU) * border, iw * sc, ih * sc);
  s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh);
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(st, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25, transparent: true, side: THREE.DoubleSide })); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); const grp = new THREE.Group(); grp.add(m); parent.add(grp); grp.userData.m = m; return grp;
}

// ================================================================ the mountain world (moderate): terrain, path, deodars, flowers, peaks, mist
const groundTex = (() => { const c = cv(1024, 1024), g = c.getContext('2d'), d = g.createImageData(1024, 1024); for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) { const n = fbm(x / 60, y / 60, 5), i = (y * 1024 + x) * 4; d.data[i] = 70 + 50 * n; d.data[i + 1] = 110 + 50 * n; d.data[i + 2] = 50 + 25 * n; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  for (let i = 0; i < 1800; i++) { g.fillStyle = ['#f2d24a', '#e86a8a', '#ffffff', '#9a7ae8'][i % 4]; g.globalAlpha = 0.8; g.beginPath(); g.arc(1024 * hash(i * 3), 1024 * hash(i * 7), 1.5 + 2 * hash(i), 0, 7); g.fill(); } g.globalAlpha = 1; const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); return t; })();
const hf = (x, z) => { const r = Math.hypot(x, z); return (r < 30 ? 0 : (r - 30) * 0.05 * (0.5 + fbm(x / 80, z / 80, 3))) + 1.2 * fbm(x / 25, z / 25, 3) - 0.6 + Math.max(0, -z - 60) * 0.25; };
{ const g = new THREE.PlaneGeometry(1600, 1600, 260, 260).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hf(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const m = add(g, new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95 }), 0, 0, 0, scene, false); m.receiveShadow = true; }
const pathM = new THREE.MeshStandardMaterial({ color: 0xa88a5a, roughness: 0.95 }); { const g = new THREE.PlaneGeometry(240, 3.2, 240, 4).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 2.5 * Math.sin(x / 18); p.setZ(i, z); p.setY(i, hf(x, z) + 0.04); } g.computeVertexNormals(); add(g, pathM, 0, 0, 0, scene, false).receiveShadow = true; }
const pathZ = (x) => 2.5 * Math.sin(x / 18);
const trunkM = mat(0x5a3a22, 0.9), needleM = new THREE.MeshStandardMaterial({ color: 0x2a5a32, roughness: 0.85 });
const NT = 420, trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.4, 1, 6), trunkM, NT), cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 8), needleM, NT * 3);
{ const m4 = new THREE.Matrix4(); let k = 0; for (let i = 0; i < NT; i++) { let x = (hash(i * 3) - 0.5) * 700, z = (hash(i * 7) - 0.5) * 700; if (Math.abs(z - pathZ(x)) < 6) z += 12 * Math.sign(z - pathZ(x) || 1); if (Math.hypot(x - LP.x, z - LP.z) < 40) x += 60; const y = hf(x, z), h = 8 + 10 * hash(i * 11);
    m4.compose(V(x, y + h * 0.25, z), new THREE.Quaternion(), V(1, h * 0.5, 1)); trunks.setMatrixAt(i, m4); for (let j = 0; j < 3; j++) { const s = (3.2 - j * 0.9) * (0.7 + 0.5 * hash(i)); m4.compose(V(x, y + h * (0.35 + j * 0.22), z), new THREE.Quaternion(), V(s, h * 0.38, s)); cones.setMatrixAt(k++, m4); } } }
trunks.castShadow = cones.castShadow = true; scene.add(trunks, cones);
for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, r = 900; const m = add(new THREE.ConeGeometry(160 + 90 * hash(i), 300 + 220 * hash(i * 3), 7), new THREE.MeshStandardMaterial({ color: 0x8a96a8, roughness: 0.9, flatShading: true }), Math.sin(a) * r, 120, -Math.cos(a) * r, scene, false);
  add(new THREE.ConeGeometry(70 + 40 * hash(i), 120, 7), new THREE.MeshStandardMaterial({ color: 0xf6f8ff, roughness: 0.7, flatShading: true }), Math.sin(a) * r, 120 + (300 + 220 * hash(i * 3)) / 2 - 50, -Math.cos(a) * r, scene, false); }
const boulders = []; for (let i = 0; i < 30; i++) { const x = (hash(i * 13) - 0.5) * 120, z = pathZ(x) + (hash(i * 17) < 0.5 ? -1 : 1) * (4 + 10 * hash(i * 19)); const g = new THREE.DodecahedronGeometry(0.6 + 1.4 * hash(i), 1); add(g, mat(0x8a8478, 0.9), x, hf(x, z) + 0.3, z, scene); }
const mist = particles(260, HDR(1.0, 1.0, 1.05), 18, { additive: false, opacity: 0.18 }); mist.p.material.map = dotTex; for (let i = 0; i < mist.n; i++) mist.pos.set([(hash(i) - 0.5) * 500, 4 + 30 * hash(i * 3), -60 - 300 * hash(i * 5)], i * 3); mist.geo.attributes.position.needsUpdate = true;

// ================================================================ the old monkey + its 3D tail across the path (BOLD main object)
const MX = 6, MZ = pathZ(6) - 3.4, MY = hf(6, MZ);
const tailPts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; tailPts.push(V(MX + 1.3 + 1.2 * Math.sin(k * 5), MY + 0.3 + 0.05 * Math.sin(k * 9), MZ + 0.2 + k * 8.2)); }
const tailCurve = new THREE.CatmullRomCurve3(tailPts);
const furTex = (() => { const c = cv(512, 64), g = c.getContext('2d'); g.fillStyle = '#cfc8bc'; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 900; i++) { g.strokeStyle = hash(i) < 0.5 ? 'rgba(150,140,128,0.6)' : 'rgba(250,246,238,0.7)'; g.lineWidth = 1.2; const x = 512 * hash(i * 3), y = 64 * hash(i * 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 3); g.stroke(); } const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(10, 1); return t; })();
const tailM = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.9, emissive: 0x3a3428, emissiveIntensity: 0.25 });
const tailGeo = new THREE.TubeGeometry(tailCurve, 160, 0.24, 14); const tailBase = tailGeo.attributes.position.array.slice(); const tail = add(tailGeo, tailM, 0, 0, 0, scene); tail.castShadow = true;
const tuft = add(new THREE.SphereGeometry(0.42, 16, 12).scale(1.4, 0.9, 1), tailM, 0, 0, 0, scene); tuft.position.copy(tailPts[16]);
const monkey = await cutout(oldMonkey(), { h: 1.25, res: 600 }); monkey.position.set(MX - 0.9, MY, MZ); monkey.rotation.y = 0;
const monkeySm = await cutout(oldMonkey({ smile: true }), { h: 1.25, res: 600 }); monkeySm.position.copy(monkey.position); monkeySm.visible = false;
const hanu = await cutout(hanuman({ pose: 'namaste' }), { h: 2.0, res: 1400 }); hanu.visible = false; hanu.position.set(MX, MY, MZ);
const rays = []; for (let i = 0; i < 18; i++) { const r = add(new THREE.PlaneGeometry(1.2, 40), new THREE.MeshBasicMaterial({ color: HDR(2.4, 1.8, 0.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), MX, MY + 8, MZ - 1, scene, false); r.rotation.z = i / 18 * TAU; rays.push(r); }
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(2.6, 1.9, 0.7), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); scene.add(halo);
const sparkle = particles(400, HDR(3, 2.4, 0.8), 0.3); sparkle.p.material.map = dotTex;
// Bhim (pose swaps), sweat
const B = {}; for (const p of ['walk', 'proud', 'strain', 'namaste']) { B[p] = await cutout(bhim({ pose: p }), { h: 2.35, res: 1200 }); B[p].visible = false; }
const sweat = particles(16, HDR(0.9, 1.2, 1.6), 0.05, { additive: false }); sweat.p.material.map = dotTex;

// ================================================================ lotus pond with Draupadi + the saugandhika lotus (glowing)
const pond = add(new THREE.CircleGeometry(16, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x2a6a7a, roughness: 0.08, clearcoat: 1, envMap: ENV, envMapIntensity: 0.6 }), LP.x, hf(LP.x, LP.z) + 0.15, LP.z, scene, false);
for (let i = 0; i < 26; i++) { const a = hash(i * 3) * TAU, r = 3 + 11 * hash(i * 5); add(new THREE.CircleGeometry(0.5 + 0.5 * hash(i), 16, 0.3, TAU - 0.6).rotateX(-Math.PI / 2), mat(0x3a8a3a, 0.6), LP.x + Math.cos(a) * r, hf(LP.x, LP.z) + 0.17, LP.z + Math.sin(a) * r, scene, false); }
function lotus(petalCol, s) { const g = new THREE.Group(); scene.add(g); const pm2 = new THREE.MeshStandardMaterial({ color: petalCol, roughness: 0.4, emissive: petalCol, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 8; i++) { const p = add(new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI, 0, Math.PI).scale(0.35, 1, 0.12), pm2, 0, 0, 0, g, false); p.position.set(0, 0.4, 0); p.rotation.set(-0.5 + ring * 0.35, i / 8 * TAU + ring * 0.2, 0); p.translateY(0.1); p.scale.multiplyScalar(1 - ring * 0.22); }
  add(new THREE.SphereGeometry(0.18, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffd21a, emissive: 0xffb21a, emissiveIntensity: 1 }), 0, 0.45, 0, g, false); g.scale.setScalar(s); return g; }
const gold = lotus(0xffb84a, 1.0); const draupa = await cutout(draupadi(), { h: 1.7, res: 1100 }); draupa.position.set(LP.x - 3, hf(LP.x - 3, LP.z + 12), LP.z + 12); draupa.rotation.y = 0.3;
for (let i = 0; i < 9; i++) lotus([0xff8ab0, 0xffffff, 0xff6a9a][i % 3], 0.6).position.set(LP.x + (hash(i * 7) - 0.5) * 22, hf(LP.x, LP.z) + 0.2, LP.z + (hash(i * 9) - 0.5) * 22);
const goldTrail = particles(160, HDR(3, 2.2, 0.8), 0.18); goldTrail.p.material.map = dotTex;

// ================================================================ Arjuna's chariot with the Hanuman flag (sunset battlefield)
const ch = group(RT.x, hf(RT.x, RT.z), RT.z); const wood = mat(0x8a5a2a, 0.7), goldM = new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 1, roughness: 0.25, envMap: ENV });
add(new THREE.BoxGeometry(3.2, 1.4, 2.6), wood, 0, 1.8, 0, ch); add(new THREE.BoxGeometry(3.3, 0.2, 2.7), goldM, 0, 2.55, 0, ch);
for (const z of [-1.5, 1.5]) { const w = group(0, 1.3, z, ch); add(new THREE.TorusGeometry(1.25, 0.1, 8, 40), goldM, 0, 0, 0, w); for (let i = 0; i < 12; i++) { const sp = add(new THREE.BoxGeometry(0.06, 2.4, 0.06), wood, 0, 0, 0, w, false); sp.rotation.z = i / 12 * Math.PI; } add(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12).rotateX(Math.PI / 2), goldM, 0, 0, 0, w, false); }
add(new THREE.CylinderGeometry(0.08, 0.1, 9, 10), goldM, -0.8, 6.8, 0, ch); add(new THREE.BoxGeometry(5, 0.15, 0.2), wood, -3.4, 1.4, 0, ch);
const flagT = await (async () => { const im = await img(svgURL(flag())); const c = cv(600, 400); c.getContext('2d').drawImage(im, 0, 0); return tex(c); })();
const flagGeo = new THREE.PlaneGeometry(3.6, 2.4, 24, 12); flagGeo.translate(1.8, 0, 0); const flagBase = flagGeo.attributes.position.array.slice();
const flagMesh = add(flagGeo, new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveMap: flagT, emissiveIntensity: 0.25 }), -0.8, 10.0, 0, ch, false);
const horseSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="700" viewBox="0 0 900 700"><path d="M160 300 Q200 200 420 210 L620 220 Q700 160 720 80 L800 60 Q840 120 780 200 Q760 260 700 290 Q660 400 600 420 L240 420 Q140 400 160 300 Z" fill="#f4f2ec" stroke="#2a160c" stroke-width="10"/>
  <path d="M240 410 L230 660 L280 660 L300 420 Z M560 410 L560 660 L610 660 L620 420 Z M320 410 L340 650 L380 650 L370 420 Z M500 410 L490 650 L530 650 L540 420 Z" fill="#f4f2ec" stroke="#2a160c" stroke-width="9"/><path d="M160 300 Q90 360 110 480" fill="none" stroke="#2a160c" stroke-width="30" stroke-linecap="round"/>
  <path d="M700 100 Q640 140 620 220" fill="none" stroke="#c8a050" stroke-width="22"/><circle cx="760" cy="110" r="10" fill="#2a160c"/><path d="M430 210 Q520 260 640 220" fill="none" stroke="#e8b84a" stroke-width="16"/></svg>`;
for (let i = 0; i < 4; i++) { const hz = await cutout(horseSVG, { h: 2.1, res: 600, parent: ch }); hz.position.set(-6.0 - (i % 2) * 2.2, 0, -1.6 + Math.floor(i / 2) * 1.1 + (i % 2) * 0.5); hz.rotation.y = Math.PI; }
const dust = particles(200, HDR(1.4, 1.0, 0.7), 2.5, { additive: false, opacity: 0.3 }); dust.p.material.map = dotTex;

// ================================================================ photos
const PH = { painting: await img('img/painting.jpg'), kathakali: await img('img/kathakali.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth, ih = im.naturalHeight, h = w * ih / iw, b = Math.max(14, w * 0.04), ch2 = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch2 + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}

// ================================================================ cameras
const MORN = { e: 22, az: 2.0, sun: 2.8, ambI: 0.65, fog: 0.0012, exposure: 1.0, dof: 0.6 };
const GOLDEN = { e: 9, az: 2.6, sun: 2.6, sunCol: '#ffc888', ambI: 0.6, amb: '#ffd8b0', fog: 0.0016, exposure: 1.05, dof: 0.6 };
const DIVINE = { ...GOLDEN, ambI: 0.7, exposure: 0.95, dof: 0.4 };
const SUNSET = { e: 4, az: 2.9, sun: 2.4, ambI: 0.55, amb: '#ffb090', fog: 0.002, exposure: 1.1, dof: 0.4 };
const gy = (x, z) => hf(x, z);
const KEYS = [
  [0, 0, V(MX + 8, MY + 2.4, MZ + 9), V(MX + 1.5, MY + 1.1, MZ + 4), 40, GOLDEN], [0.05, 5.8, V(MX + 6.5, MY + 2.0, MZ + 7.5), V(MX + 1.5, MY + 1.1, MZ + 4), 38, GOLDEN],
  [5.92, 5.92, V(LP.x + 10, gy(LP.x, LP.z) + 4, LP.z + 26), V(LP.x - 2, gy(LP.x, LP.z) + 2.4, LP.z + 10), 40, MORN], [5.96, 10.7, V(LP.x + 7, gy(LP.x, LP.z) + 3.4, LP.z + 22), V(LP.x - 2, gy(LP.x, LP.z) + 2.8, LP.z + 10), 40, MORN],
  [10.8, 10.8, V(-70, 26, 60), V(-20, 6, 0), 44, MORN], [10.84, 13.2, V(-60, 22, 52), V(-14, 6, 0), 44, MORN],
  [13.32, 13.32, V(MX + 10, MY + 6, MZ + 16), V(MX + 1, MY + 0.6, MZ + 3), 44, GOLDEN], [13.36, 18.1, V(MX + 7, MY + 4, MZ + 12), V(MX + 1, MY + 0.6, MZ + 3), 44, GOLDEN],
  [18.24, 18.24, V(MX - 2, MY + 1.6, MZ + 10), V(MX - 3.5, MY + 1.4, MZ + 4.5), 40, GOLDEN], [18.28, 24.1, V(MX - 0.5, MY + 1.5, MZ + 9.5), V(MX - 2, MY + 1.0, MZ + 2.5), 40, GOLDEN],
  [24.26, 24.26, V(MX + 7, MY + 1.6, MZ + 8.5), V(MX + 2.2, MY + 0.9, MZ + 4.4), 40, GOLDEN], [24.3, 31.6, V(MX + 5.5, MY + 1.3, MZ + 7.4), V(MX + 2.2, MY + 0.9, MZ + 4.4), 38, GOLDEN],
  [31.76, 31.76, V(MX + 2, MY + 1.4, MZ + 9), V(MX, MY + 1.0, MZ + 1), 40, DIVINE], [31.8, 33.7, V(MX + 2, MY + 1.3, MZ + 8.4), V(MX, MY + 1.1, MZ + 1), 40, DIVINE],
  [33.74, 33.74, V(MX + 3, MY + 2, MZ + 14), V(MX, MY + 3, MZ), 46, DIVINE], [33.78, 40.6, V(MX + 4, MY + 3, MZ + 30), V(MX, MY + 9, MZ), 50, DIVINE],
  [40.72, 40.72, V(RT.x + 16, gy(RT.x, RT.z) + 5, RT.z + 18), V(RT.x + 1, gy(RT.x, RT.z) + 6, RT.z), 44, SUNSET], [40.76, 44.9, V(RT.x + 10, gy(RT.x, RT.z) + 7, RT.z + 13), V(RT.x, gy(RT.x, RT.z) + 8.5, RT.z), 44, SUNSET],
  [44.98, 44.98, V(MX + 6, MY + 3, MZ + 20), V(MX, MY + 5, MZ), 46, DIVINE], [45.02, 49.4, V(MX + 4, MY + 2.6, MZ + 17), V(MX, MY + 5, MZ), 46, DIVINE]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [[25.6, 0.006], [28.3, 0.008], [35.2, 0.01]],
  titles: [[-1, 5.8, '10,000 हाथियों जितना बल…', 80, '#ffd24a', 300, 'पर एक पूँछ नहीं उठी!'], [6.2, 10.7, 'सौगंधिक कमल', 104, '#ffb84a', 300, 'वनवास के दिन'], [11.0, 13.2, 'गंधमादन पर्वत की ओर', 80, '#ffffff', 300],
    [16.0, 18.1, 'पूरा रास्ता… एक पूँछ!', 88, '#ffd24a', 300], [18.5, 20.3, '"हटो रास्ते से!"', 104, '#ff7a4a', 300], [20.6, 24.1, '"बेटा, मैं बूढ़ा हूँ…"', 92, '#ffffff', 300, '"तुम ही पूँछ हटा दो"'],
    [25.0, 26.7, 'एक हाथ… हिली तक नहीं', 82, '#ffd24a', 300], [27.0, 31.6, 'दोनों हाथ, पूरी ताक़त!', 86, '#ff7a4a', 300, 'टस से मस नहीं'], [32.0, 33.6, '"आप कौन हैं?"', 104, '#ffffff', 300],
    [36.6, 40.6, 'हनुमान जी!', 130, '#ffb21a', 300, 'पवनपुत्र — भीम के बड़े भाई'], [41.0, 44.9, 'अर्जुन के रथ की ध्वजा पर', 78, '#ffd24a', 300, 'हनुमान जी का आशीर्वाद'], [45.2, 999, 'असली ताक़त…', 110, '#ffd24a', 300, 'विनम्रता में है']],
  pills: [], labels: [[14.6, 18.0, 'बूढ़े बंदर की पूँछ', V(MX + 1.5, MY + 0.4, MZ + 5.5), 160, -260, '#ffd24a']],
  overlay: (g, t, { txt, pill }) => {
    const card = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), o = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - o), w * kk, rot + 0.02 * Math.sin(t), o, cap); };
    card(PH.painting, 2.6, 5.8, 540, 1040, 560, -0.03, 'भीम और हनुमान — पुरानी पेंटिंग (असली)');
    card(PH.kathakali, 46.0, 49.4, 540, 1180, 820, 0.02, 'कथकली "कल्याणसौगंधिकम्" — आज भी यही कथा (असली)');
  } });
const { on } = F;

// ================================================================ animation
const bhimAt = (x) => V(x, hf(x, pathZ(x)), pathZ(x) + 0.3);
on((t) => {
  // which Bhim pose, where
  let pose = null, bx = 0;
  if (t < 5.92) { pose = 'strain'; bx = MX + 2.0; } else if (t >= 5.92 && t < 10.8) pose = 'walkLP'; else if (t < 13.32) { pose = 'walk'; bx = -30 + 6 * (t - 10.8); }
  else if (t < 18.24) { pose = 'walk'; bx = -8 + 2.6 * (t - 13.32); } else if (t < 24.26) { pose = 'proud'; bx = MX - 3.2; } else if (t < 31.76) { pose = 'strain'; bx = MX + 2.0; } else if (t < 40.72) { pose = 'namaste'; bx = MX + 0.6; } else if (t >= 44.98) { pose = 'namaste'; bx = MX - 2.4; }
  for (const k in B) B[k].visible = false;
  if (pose === 'walkLP') { B.walk.visible = true; B.walk.position.set(LP.x + 2.5, hf(LP.x + 2.5, LP.z + 12.5), LP.z + 12.5); B.walk.rotation.y = -0.3; }
  else if (pose) { const b = B[pose]; b.visible = true; b.position.copy(bhimAt(bx)); if (pose === 'strain') { b.position.z = MZ + 4.6; b.position.y = hf(bx, MZ + 4.6) - 0.35; } if (pose === 'namaste') { b.position.z = MZ + 3.8; b.position.y = hf(bx, MZ + 3.8); } b.rotation.y = pose === 'walk' ? 0 : 0.15; if (pose === 'walk') b.position.y += 0.06 * Math.abs(Math.sin(t * 6)); }
  // tail: lifts a hair when Bhim pulls (25.4-26.2 one hand, 27.4-31.0 both), then drops
  const pull = Math.max(t < 5.92 ? 0.6 + 0.4 * Math.sin(t * 9) : 0, seg(t, 25.4, 25.7) * (1 - seg(t, 26.0, 26.3)) * 0.6, seg(t, 27.4, 27.8) * (1 - seg(t, 30.8, 31.2)) * (0.8 + 0.2 * Math.sin(t * 11)));
  const P = tail.geometry.attributes.position, A = P.array; for (let i = 0; i < A.length; i += 3) { const z = tailBase[i + 2], k = Math.exp(-(((z - (MZ + 4.6)) / 1.6) ** 2)); A[i] = tailBase[i]; A[i + 1] = tailBase[i + 1] + 0.09 * pull * k; A[i + 2] = z; } P.needsUpdate = true;
  tail.visible = tuft.visible = t < 36.4;
  for (let i = 0; i < sweat.n; i++) { const k = (t * 1.5 + hash(i)) % 1, on2 = (t >= 27.4 && t < 31.7) || t < 5.92; sweat.pos.set(on2 ? [MX + 2.3 + (hash(i * 3) - 0.5) * 0.6, MY + 2.4 - 1.4 * k, MZ + 4.7 + (hash(i * 5) - 0.5) * 0.4] : [0, -999, 0], i * 3); } sweat.geo.attributes.position.needsUpdate = true;
  // monkey smile when asked; reveal 34.1-36.6: Hanuman grows to giant
  monkey.visible = t < 34.1 && t >= 13.32 || t < 5.92; monkeySm.visible = t >= 32.6 && t < 34.4; if (monkeySm.visible) monkey.visible = false;
  const gr = smooth(seg(t, 34.1, 36.4)), giant = t >= 34.1 && t < 40.72 || t >= 44.98; hanu.visible = giant; hanu.position.set(MX, MY, MZ - 1 - 2 * gr); hanu.scale.setScalar(t >= 44.98 ? 6.5 : 0.6 + 7.4 * gr); hanu.userData.m.material.opacity = t >= 44.98 ? 1 : clamp(gr * 3);
  rays.forEach((r, i) => { r.material.opacity = giant ? 0.06 * gr * (0.6 + 0.4 * Math.sin(t * 2 + i)) : 0; r.rotation.z = i / 18 * TAU + t * 0.1; r.position.set(MX, MY + 9 * (t >= 44.98 ? 0.8 : gr), MZ - 4); });
  halo.material.opacity = giant ? 0.3 * gr : 0; halo.position.set(MX, MY + 10 * (t >= 44.98 ? 0.8 : gr), MZ - 3.5); halo.scale.setScalar(16);
  for (let i = 0; i < sparkle.n; i++) { const k = (t * 0.4 + hash(i)) % 1; sparkle.pos.set(giant ? [MX + (hash(i * 3) - 0.5) * 18, MY + 18 * k, MZ - 2 + (hash(i * 5) - 0.5) * 6] : [0, -999, 0], i * 3); } sparkle.geo.attributes.position.needsUpdate = true;
  // golden lotus drifting on the breeze at the pond
  const lk = seg(t, 5.92, 10.8); gold.position.set(LP.x + 2 + 4 * lk + 0.4 * Math.sin(t * 2), hf(LP.x, LP.z) + 3.2 + 0.4 * Math.sin(t * 1.4), LP.z + 9 - 2 * lk); gold.rotation.set(0.3 * Math.sin(t), t * 0.6, 0.2); gold.visible = t >= 5.92 && t < 10.8;
  for (let i = 0; i < goldTrail.n; i++) { const k = (t * 0.6 + hash(i)) % 1; goldTrail.pos.set(gold.visible ? [gold.position.x - 4 * k + (hash(i * 3) - 0.5) * 0.6, gold.position.y + (hash(i * 5) - 0.5) * 0.8 - 0.4 * k, gold.position.z + (hash(i * 7) - 0.5) * 0.6] : [0, -999, 0], i * 3); } goldTrail.geo.attributes.position.needsUpdate = true;
  // flag waves
  const FP = flagMesh.geometry.attributes.position, FA = FP.array; for (let i = 0; i < FA.length; i += 3) { const x = flagBase[i]; FA[i + 2] = 0.35 * (x / 3.6) * Math.sin(x * 2.2 - t * 6) + 0.1 * Math.sin(flagBase[i + 1] * 3 + t * 4) * (x / 3.6); } FP.needsUpdate = true; flagMesh.geometry.computeVertexNormals();
  for (let i = 0; i < dust.n; i++) { const k = (t * 0.2 + hash(i)) % 1; dust.pos.set(t >= 40.72 && t < 44.98 ? [RT.x - 40 + 80 * hash(i * 3) + 10 * k, hf(RT.x, RT.z) + 1 + 4 * hash(i * 5), RT.z - 30 + 40 * hash(i * 7)] : [0, -999, 0], i * 3); } dust.geo.attributes.position.needsUpdate = true;
});
