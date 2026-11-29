// हाचिको — वफ़ादारी की कहानी — KISSA DASTAK. 1 unit = 1 m.
// SB Shibuya station 1920s (plaza at origin, platform behind), HS Ueno's house + sakura, LH empty lecture room, MD modern Shibuya + bronze statue, RU reunion among the stars.
import { THREE, V, TAU, W, H, film, scene, renderer, mat, add, group, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, hash, fbm } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { hachiko, ueno, commuter } from './toon.js';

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
const m4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), tc = new THREE.Color();
const HS = V(-260, 0, 220), LH = V(260, 0, 220), MD = V(0, 0, -470), RU = V(0, 260, 760);

// ================================================================ ground
const cobT = canvasTex(512, 512, (g) => { g.fillStyle = '#8a8478'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) { const v = 120 + 40 * hash(x * 3 + y); g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.beginPath(); g.roundRect(x + 2 + (y / 32 % 2) * 16, y + 2, 28, 28, 6); g.fill(); } });
cobT.wrapS = cobT.wrapT = THREE.RepeatWrapping; cobT.repeat.set(30, 30);
const groundM = new THREE.MeshPhysicalMaterial({ map: cobT, roughness: 0.85, clearcoat: 0, envMap: ENV, envMapIntensity: 0.2 });
add(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), groundM, 0, 0, 10, scene, false).receiveShadow = true;
add(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), mat(0x5a6a4a, 1), 0, -0.05, 0, scene, false).receiveShadow = true;
// background town: low tiled-roof houses around the plaza
{ const N = 140, bx = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xd8ccb4, 0.9), N), rf = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 0.5, 4).rotateY(Math.PI / 4), mat(0x3a3a44, 0.8), N); let k = 0;
  for (let i = 0; i < 400 && k < N; i++) { const x = (hash(i * 3.1) - 0.5) * 260, z = (hash(i * 7.3) - 0.5) * 260 + 10; if (Math.abs(x) < 40 && z > -40 && z < 50) continue; if (Math.hypot(x - MD.x, z - MD.z) < 120) continue; const w = 6 + 5 * hash(i), h = 4 + 4 * hash(i * 5), d = 6 + 4 * hash(i * 9);
    m4.compose(V(x, h / 2, z), Q0, V(w, h, d)); bx.setMatrixAt(k, m4); m4.compose(V(x, h + 1.4, z), Q0, V(w * 1.05, 2.8, d * 1.05)); rf.setMatrixAt(k, m4); bx.setColorAt(k, tc.set([0xd8ccb4, 0xc8b89a, 0xb8a888, 0xe0d4bc][k % 4])); k++; }
  bx.count = rf.count = k; bx.castShadow = rf.castShadow = true; scene.add(bx, rf); }

// ================================================================ SB: Shibuya station, 1920s — stucco hall, clock tower, sign, lamps; platform + train behind
const stucco = mat(0xe8dcc0, 0.85), timber = mat(0x4a3222, 0.7), roofM = mat(0x3a3e48, 0.7);
const sb = group(0, 0, -10);
add(new THREE.BoxGeometry(26, 5.4, 9), stucco, 0, 2.7, 0, sb); add(new THREE.BoxGeometry(27, 0.5, 10), timber, 0, 5.6, 0, sb); { const r = add(new THREE.ConeGeometry(16, 3.2, 4), roofM, 0, 7.4, 0, sb); r.rotation.y = Math.PI / 4; r.scale.set(1.2, 1, 0.45); }
for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.3, 5.4, 0.3), timber, -12 + i * 3, 2.7, 4.6, sb);
for (let i = 0; i < 4; i++) { const x = -7.5 + i * 5; add(new THREE.PlaneGeometry(3.2, 3.6), new THREE.MeshStandardMaterial({ color: 0x2a2018, emissive: 0xffb060, emissiveIntensity: 0.0 }), x, 1.8, 4.56, sb, false).userData.win = true; }
const tower = group(0, 0, 2.5, sb); add(new THREE.BoxGeometry(5, 12, 5), stucco, 0, 6, 0, tower); add(new THREE.BoxGeometry(5.6, 0.4, 5.6), timber, 0, 12.1, 0, tower); { const r = add(new THREE.ConeGeometry(4.4, 3.6, 4), roofM, 0, 14.1, 0, tower); r.rotation.y = Math.PI / 4; }
const clockT = canvasTex(512, 512, (g) => { g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = 14; g.stroke(); g.fillStyle = '#2a2018'; g.font = '700 54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - Math.PI / 2; g.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1], 256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); } });
const clockFace = add(new THREE.CircleGeometry(1.7, 48), new THREE.MeshStandardMaterial({ map: clockT, emissive: 0xffe8b0, emissiveMap: clockT, emissiveIntensity: 0.15 }), 0, 9.6, 2.52, tower, false);
const hourH = group(0, 9.6, 2.56, tower), minH = group(0, 9.6, 2.58, tower); add(new THREE.BoxGeometry(0.12, 0.9, 0.03).translate(0, 0.4, 0), mat(0x1a1410, 0.5), 0, 0, 0, hourH, false); add(new THREE.BoxGeometry(0.08, 1.35, 0.03).translate(0, 0.6, 0), mat(0x1a1410, 0.5), 0, 0, 0, minH, false);
const signT = canvasTex(1024, 220, (g) => { g.fillStyle = '#1e1a16'; g.fillRect(0, 0, 1024, 220); g.strokeStyle = '#c8a050'; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 204); g.fillStyle = '#f0e0b0'; g.font = '900 120px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('澁谷驛', 330, 112); g.font = '700 64px serif'; g.fillText('SHIBUYA', 780, 112); });
add(new THREE.PlaneGeometry(8.4, 1.8), new THREE.MeshStandardMaterial({ map: signT, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.3 }), 0, 4.4, 5.02, sb, false);
add(new THREE.BoxGeometry(5, 0.25, 2.2), timber, 0, 3.4, 5.6, sb); for (const x of [-2.3, 2.3]) add(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 10), timber, x, 1.7, 6.5, sb);
const lamps = []; for (const [x, z] of [[-9, 3], [9, 3], [-14, 14], [14, 14]]) { add(new THREE.CylinderGeometry(0.07, 0.1, 4.2, 10), mat(0x1a1a1a, 0.5), x, 2.1, z); const g = add(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: HDR(2.6, 2.0, 1.2) }), x, 4.35, z, scene, false); const l = new THREE.PointLight(0xffc070, 0, 18, 1.6); l.position.set(x, 4.2, z); scene.add(l); lamps.push({ g, l }); }
const stationL = new THREE.PointLight(0xffb060, 0, 16, 1.6); stationL.position.set(0, 3, -3.5); scene.add(stationL);
// platform + train (behind the station)
const PZ = -26; add(new THREE.BoxGeometry(70, 1.0, 6), mat(0x9a948a, 0.9), 0, 0.5, PZ + 4); add(new THREE.BoxGeometry(70, 0.15, 7), roofM, 0, 4.4, PZ + 4.2); for (let i = 0; i < 12; i++) add(new THREE.CylinderGeometry(0.1, 0.1, 3.4, 8), timber, -30 + i * 5.5, 2.7, PZ + 5.8);
{ const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.12, 2.6), timber, 200); for (let i = 0; i < 200; i++) { m4.compose(V(-100 + i, 0.06, PZ), Q0, V(1, 1, 1)); sl.setMatrixAt(i, m4); } scene.add(sl); for (const z of [-0.72, 0.72]) add(new THREE.BoxGeometry(200, 0.12, 0.08), mat(0x8a8a90, 0.3, 0.8), 0, 0.18, PZ + z, scene, false); }
const winT = canvasTex(1024, 128, (g) => { g.fillStyle = '#4a2a1a'; g.fillRect(0, 0, 1024, 128); for (let i = 0; i < 10; i++) { g.fillStyle = '#ffd890'; g.fillRect(30 + i * 100, 24, 70, 60); g.fillStyle = 'rgba(80,50,30,0.6)'; g.fillRect(30 + i * 100, 54, 70, 4); } });
const trainM = new THREE.MeshStandardMaterial({ color: 0x5a3422, roughness: 0.5, metalness: 0.2 }), winM = new THREE.MeshStandardMaterial({ map: winT, emissive: 0xffffff, emissiveMap: winT, emissiveIntensity: 0.5 });
const train = group(0, 0, PZ); for (let c = 0; c < 2; c++) { const car = group(-c * 16.6, 0, 0, train); add(new THREE.BoxGeometry(16, 2.6, 2.8), trainM, 0, 2.2, 0, car); add(new THREE.CylinderGeometry(1.5, 1.5, 16, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.35, 1), trainM, 0, 3.5, 0, car);
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(15, 1.2), winM, 0, 2.7, s * 1.41, car, false).rotation.y = s > 0 ? 0 : Math.PI; add(new THREE.BoxGeometry(1.6, 0.08, 0.6), mat(0x1a1a1a, 0.4), 0, 4.15, 0, car); add(new THREE.BoxGeometry(0.05, 0.9, 1.2), mat(0x1a1a1a, 0.4), 0, 4.6, 0, car).rotation.z = 0.5;
  for (const x of [-5.5, 5.5]) add(new THREE.BoxGeometry(2.4, 0.7, 2.4), mat(0x1a1a1a, 0.7), x, 0.6, 0, car); }
add(new THREE.CircleGeometry(0.35, 20), new THREE.MeshBasicMaterial({ color: HDR(3, 2.6, 1.6) }), 8.02, 2.6, 0, train, false).rotation.y = Math.PI / 2;
const trainX = (t) => { for (const a of [14.1, 22.4]) if (t >= a - 0.2 && t < a + 3.5) return -90 * (1 - easeOut(clamp((t - a + 0.2) / 2.0))) + 10; return -400; };
// Hachi at the entrance (left of the doors), commuters, plaza details
const HP = V(-3.6, 0, -2.6);
const D = {}; for (const p of ['sit', 'look', 'walk', 'jump', 'lie']) { D[p] = await cutout(hachiko({ pose: p }), { h: p === 'walk' ? 0.95 : p === 'lie' ? 0.5 : p === 'jump' ? 1.25 : 1.05, res: 700 }); D[p].visible = false; }
const U = {}; for (const p of ['walk', 'wave', 'hold', 'arms']) { U[p] = await cutout(ueno({ pose: p }), { h: 1.72, res: 1000 }); U[p].visible = false; }
const puppy = await cutout(hachiko({ pose: 'puppy' }), { h: 0.55, res: 600 }); puppy.visible = false;
const COM = []; for (let i = 0; i < 10; i++) { const k = ['suit', 'kimono', 'student', 'suit', 'kimono'][i % 5]; const c = await cutout(commuter({ kind: k, c: ['#3a4a6a', '#c84a6a', '#1a1a22', '#5a4a3a', '#4a7a8a', '#7a3a5a'][i % 6] }), { h: 1.6 + 0.12 * hash(i), res: 700 }); c.visible = false; COM.push({ c, x0: -2 + 4 * hash(i * 3), sp: 1.2 + 0.4 * hash(i * 5), d: 0.25 * i }); }
const feeder = await cutout(commuter({ kind: 'feed', c: '#4a7a8a' }), { h: 1.6, res: 800 }); feeder.position.set(HP.x - 0.85, 0, HP.z + 0.5); feeder.visible = false;
const kid = await cutout(commuter({ kind: 'student', c: '#1a1a22' }), { h: 1.2, res: 700 }); kid.position.set(HP.x + 1.2, 0, HP.z + 0.8); kid.visible = false;
const bowl = add(new THREE.CylinderGeometry(0.16, 0.11, 0.08, 20), mat(0xf4f0e8, 0.4), HP.x + 0.55, 0.04, HP.z + 0.35); const food = add(new THREE.SphereGeometry(0.12, 12, 8).scale(1, 0.4, 1), mat(0xc8843a, 0.7), HP.x + 0.55, 0.09, HP.z + 0.35);
// weather: rain streaks, snow, snow blanket, falling petals
const NR = 1600, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.55, 0.012), new THREE.MeshBasicMaterial({ color: HDR(0.7, 0.8, 1.0), transparent: true, opacity: 0.55 }), NR); rain.frustumCulled = false; scene.add(rain);
const snow = particles(1800, HDR(1, 1, 1.05), 0.07, { additive: false }); snow.p.material.map = dotTex;
const snowBlanket = add(new THREE.PlaneGeometry(60, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2f6fc, roughness: 0.9, transparent: true, opacity: 0 }), 0, 0.03, 8, scene, false);
const roofSnow = add(new THREE.BoxGeometry(27.2, 0.25, 10.2), new THREE.MeshStandardMaterial({ color: 0xf2f6fc, roughness: 0.9, transparent: true, opacity: 0 }), 0, 5.95, -10, scene, false);
const ripples = particles(200, HDR(0.6, 0.7, 0.9), 0.25, { opacity: 0.5 }); ripples.p.material.map = dotTex;

// ================================================================ HS: Ueno's house — engawa, glowing shoji, tiled hip roof, stone lantern, sakura with falling petals
const hs = group(HS.x, 0, HS.z); add(new THREE.BoxGeometry(14, 0.6, 7), timber, 0, 0.3, -2, hs); add(new THREE.BoxGeometry(14, 0.12, 1.6), mat(0x8a6a4a, 0.5), 0, 0.62, 2.1, hs);
const shojiT = canvasTex(512, 512, (g) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#5a3a22'; g.lineWidth = 10; for (let x = 0; x <= 512; x += 85) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } });
add(new THREE.PlaneGeometry(12, 2.6), new THREE.MeshStandardMaterial({ map: shojiT, emissive: 0xffd8a0, emissiveMap: shojiT, emissiveIntensity: 0.35 }), 0, 1.95, 1.3, hs, false);
for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.2, 2.8, 0.2), timber, -6 + i * 2.4, 2.0, 1.4, hs); add(new THREE.BoxGeometry(14, 2.8, 6), mat(0xe8dcc0, 0.9), 0, 2.0, -2, hs);
{ const r = add(new THREE.ConeGeometry(9.5, 3.4, 4), roofM, 0, 5.0, -1.4, hs); r.rotation.y = Math.PI / 4; r.scale.set(1.15, 1, 0.75); }
const toro = group(4.5, 0, 5.4, hs); add(new THREE.CylinderGeometry(0.3, 0.4, 0.3, 6), mat(0x8a8a84, 0.95), 0, 0.15, 0, toro); add(new THREE.CylinderGeometry(0.1, 0.12, 0.8, 6), mat(0x8a8a84, 0.95), 0, 0.7, 0, toro); add(new THREE.BoxGeometry(0.5, 0.45, 0.5), mat(0x8a8a84, 0.95), 0, 1.3, 0, toro); add(new THREE.ConeGeometry(0.5, 0.35, 6), mat(0x8a8a84, 0.95), 0, 1.7, 0, toro);
add(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ color: HDR(2.4, 1.8, 0.8) }), 0, 1.3, 0.26, toro, false);
add(new THREE.PlaneGeometry(30, 18).rotateX(-Math.PI / 2), mat(0xc8c0b0, 0.95), 0, 0.02, 6, hs, false); for (let i = 0; i < 7; i++) add(new THREE.CylinderGeometry(0.35, 0.38, 0.08, 10), mat(0x7a7a74, 0.9), -1 + i * 0.3, 0.05, 3.2 + i * 0.9, hs);
const sak = group(-5, 0, 5.5, hs); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.4, 2, 0), V(-0.3, 3.6, 0.2), V(0.2, 4.6, 0)]), 16, 0.28, 10), mat(0x4a3428, 0.9), 0, 0, 0, sak);
{ const bl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xffc0d4, roughness: 0.7, emissive: 0x4a1a2a }), 26); for (let i = 0; i < 26; i++) { const a = hash(i * 3) * TAU, r = 1.6 * hash(i * 5) + 0.8, s = 0.9 + 0.7 * hash(i * 7); m4.compose(V(Math.cos(a) * r, 4.6 + (hash(i * 9) - 0.3) * 2.2, Math.sin(a) * r), Q0, V(s, s * 0.8, s)); bl.setMatrixAt(i, m4); bl.setColorAt(i, tc.set([0xffc0d4, 0xffd8e4, 0xffa8c4][i % 3])); } bl.castShadow = true; sak.add(bl); }
const petals = particles(500, HDR(1.6, 0.9, 1.1), 0.09, { additive: false }); petals.p.material.map = dotTex;

// ================================================================ LH: the empty lecture room — desk with his hat + glasses, chalkboard, fading window light
const lh = group(LH.x, 0, LH.z); add(new THREE.BoxGeometry(10, 0.1, 8), mat(0x7a5a3a, 0.7), 0, 0, 0, lh); add(new THREE.BoxGeometry(10, 4, 0.2), mat(0xc8c0a8, 0.9), 0, 2, -4, lh); add(new THREE.BoxGeometry(0.2, 4, 8), mat(0xc8c0a8, 0.9), -5, 2, 0, lh);
const boardT = canvasTex(1024, 512, (g) => { g.fillStyle = '#23302a'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = '#e8e4d8'; g.fillStyle = '#e8e4d8'; g.lineWidth = 4; g.font = '48px serif'; g.fillText('農業工学', 60, 100); g.fillText('水田の灌漑', 60, 180); g.beginPath(); g.moveTo(560, 380); g.quadraticCurveTo(700, 160, 900, 300); g.stroke(); g.fillText('Q = A·v', 600, 120); });
add(new THREE.PlaneGeometry(6, 2.4), new THREE.MeshStandardMaterial({ map: boardT, roughness: 0.9 }), 0, 2.2, -3.88, lh, false);
const lDesk = group(0, 0, -1.2, lh); add(new THREE.BoxGeometry(2.4, 0.08, 1.0), timber, 0, 1.0, 0, lDesk); add(new THREE.BoxGeometry(2.3, 0.9, 0.06), timber, 0, 0.55, 0.47, lDesk);
const hat = group(-0.4, 1.04, 0.1, lDesk); add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), mat(0x2a2a30, 0.8), 0, 0, 0, hat); add(new THREE.SphereGeometry(0.13, 18, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.9, 1.1), mat(0x2a2a30, 0.8), 0, 0.01, 0, hat); add(new THREE.TorusGeometry(0.135, 0.012, 6, 24).rotateX(Math.PI / 2), mat(0x111111, 0.6), 0, 0.03, 0, hat, false);
const glasses = group(0.3, 1.05, 0.15, lDesk); for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.035, 0.004, 6, 24).rotateX(Math.PI / 2), mat(0x222222, 0.3, 0.8), s * 0.045, 0, 0, glasses, false); add(new THREE.BoxGeometry(0.02, 0.003, 0.003), mat(0x222222, 0.3, 0.8), 0, 0, 0, glasses, false);
for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.3, 0.05, 0.22), mat([0x7a2a2a, 0x2a3a5a, 0x3a5a3a, 0x8a6a3a][i], 0.8), 0.8, 1.06 + i * 0.05, -0.2, lDesk);
const lhWin = add(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ color: HDR(1.6, 1.5, 1.3) }), -4.88, 2.3, -1.2, lh, false); lhWin.rotation.y = Math.PI / 2;
const lhShaft = add(new THREE.PlaneGeometry(1.4, 6), glowMat(HDR(0.3, 0.28, 0.22), 1), -2.6, 1.6, -1.2, lh, false); lhShaft.rotation.set(0, Math.PI / 2, 0.9);
const lhL = new THREE.SpotLight(0xfff0d8, 30, 20, 0.6, 0.6, 1.4); lhL.position.set(-4.5, 3, -1.2); lhL.target.position.set(0.3, 1, -1.2); lh.add(lhL, lhL.target);
const lDust = particles(140, HDR(0.9, 0.85, 0.7), 0.02); lDust.p.material.map = dotTex;

// ================================================================ MD: modern Shibuya at night — towers with neon, big screens, zebra crossing, crowds, the BRONZE STATUE (3D)
const md = group(MD.x, 0, MD.z); add(new THREE.PlaneGeometry(140, 140).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x2a2a30, roughness: 0.35, clearcoat: 0.6, envMap: ENV, envMapIntensity: 0.3 }), 0, 0.01, 0, md, false).receiveShadow = true;
for (let i = 0; i < 12; i++) add(new THREE.PlaneGeometry(0.9, 14).rotateX(-Math.PI / 2), mat(0xe8e8e8, 0.6), -10 + i * 1.8, 0.02, 22, md, false);
for (let i = 0; i < 12; i++) add(new THREE.PlaneGeometry(14, 0.9).rotateX(-Math.PI / 2), mat(0xe8e8e8, 0.6), 22, 0.02, -10 + i * 1.8, md, false);
const NEON = ['SHIBUYA', 'ハチ公', 'TOKYO', 'カフェ', '109', 'ラーメン', 'MUSIC', '渋谷', 'BOOKS', 'SUSHI'];
const neonT = NEON.map((s, i) => canvasTex(512, 256, (g) => { g.fillStyle = '#0a0a12'; g.fillRect(0, 0, 512, 256); g.font = '900 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const c = ['#ff3a8a', '#3ad8ff', '#ffd23a', '#7aff6a', '#ff7a2a'][i % 5]; g.shadowColor = c; g.shadowBlur = 30; g.fillStyle = c; g.fillText(s, 256, 132); }));
const winTex = canvasTex(256, 512, (g) => { g.fillStyle = '#14161e'; g.fillRect(0, 0, 256, 512); for (let y = 8; y < 512; y += 24) for (let x = 8; x < 256; x += 20) { g.fillStyle = hash(x * 7 + y) < 0.55 ? '#ffe6a8' : '#283040'; g.fillRect(x, y, 12, 14); } }); winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 48 + 10 * hash(i), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 22 + 40 * hash(i * 3), w = 14 + 8 * hash(i * 5); const t2 = winTex.clone(); t2.needsUpdate = true; t2.repeat.set(w / 10, h / 20);
  const b = add(new THREE.BoxGeometry(w, h, 12), new THREE.MeshStandardMaterial({ map: t2, emissive: 0xffffff, emissiveMap: t2, emissiveIntensity: 0.6, roughness: 0.6 }), x, h / 2, z, md); b.lookAt(md.localToWorld(V(0, h / 2, 0)).clone().sub(MD).add(V(0, 0, 0))); b.rotation.set(0, Math.atan2(-x, -z), 0);
  const sg = add(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: neonT[i % NEON.length], color: HDR(1.6, 1.6, 1.6) }), x * 0.86, 8 + 10 * hash(i * 7), z * 0.86, md, false); sg.rotation.y = Math.atan2(-x, -z); }
// bronze Hachiko statue (sitting), granite plinth
const bronze = new THREE.MeshStandardMaterial({ color: 0x5a4630, metalness: 1, roughness: 0.45, envMap: ENV, envMapIntensity: 0.8 });
const statue = group(0, 0, 0, md); add(new THREE.BoxGeometry(2.0, 1.6, 1.4), new THREE.MeshStandardMaterial({ color: 0x6a6a6e, roughness: 0.4, envMap: ENV, envMapIntensity: 0.5 }), 0, 0.8, 0, statue);
const dog = group(0, 1.6, 0, statue); dog.rotation.y = -Math.PI / 2 + 0.25;
add(new THREE.SphereGeometry(0.34, 24, 18).scale(1.25, 1.0, 0.95), bronze, -0.18, 0.32, 0, dog); add(new THREE.SphereGeometry(0.3, 24, 18).scale(0.9, 1.35, 0.85), bronze, 0.16, 0.56, 0, dog);
for (const z of [-0.12, 0.12]) { add(new THREE.CapsuleGeometry(0.075, 0.5, 6, 12), bronze, 0.32, 0.3, z, dog); add(new THREE.SphereGeometry(0.09, 12, 10).scale(1.4, 0.6, 1), bronze, 0.38, 0.04, z, dog); add(new THREE.SphereGeometry(0.2, 18, 12).scale(1.3, 0.8, 0.6), bronze, -0.3, 0.16, z * 1.9, dog); }
const dHead = group(0.3, 0.98, 0, dog); add(new THREE.SphereGeometry(0.22, 24, 18).scale(1, 0.95, 0.95), bronze, 0, 0, 0, dHead); add(new THREE.CapsuleGeometry(0.1, 0.18, 6, 12).rotateZ(Math.PI / 2), bronze, 0.22, -0.06, 0, dHead); add(new THREE.SphereGeometry(0.045, 10, 8), bronze, 0.36, -0.04, 0, dHead);
add(new THREE.ConeGeometry(0.08, 0.2, 10), bronze, -0.02, 0.24, -0.11, dHead).rotation.x = -0.3; const ear2 = add(new THREE.ConeGeometry(0.08, 0.2, 10), bronze, 0.0, 0.18, 0.15, dHead); ear2.rotation.x = 1.0;
add(new THREE.TorusGeometry(0.13, 0.05, 10, 24, Math.PI * 1.5), bronze, -0.48, 0.55, 0, dog).rotation.set(0, 0, 0.6);
const sKey = new THREE.SpotLight(0xffe8c8, 80, 30, 0.45, 0.6, 1.4); sKey.position.set(6, 8, 8); sKey.target.position.set(0, 2, 0); md.add(sKey, sKey.target); const sRim = new THREE.PointLight(0xff4a9a, 40, 20, 1.6); sRim.position.set(-4, 4, -3); md.add(sRim); const sRim2 = new THREE.PointLight(0x3ad8ff, 40, 20, 1.6); sRim2.position.set(4, 3, -4); md.add(sRim2);
// planters + crowd
for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5, x = Math.cos(a) * 11, z = Math.sin(a) * 11 - 3; add(new THREE.CylinderGeometry(0.15, 0.2, 2.5, 8), mat(0x4a3428, 0.9), x, 1.25, z, md); add(new THREE.IcosahedronGeometry(1.3, 1), mat(0x2a5a2a, 0.8), x, 3.2, z, md); }
const NP = 700, cBody = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.24, 0.9, 3, 8).translate(0, 0.7, 0), mat(0xffffff, 0.75), NP), cHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 8, 6).translate(0, 1.5, 0), mat(0xe8c098, 0.7), NP);
const CR = []; for (let i = 0; i < NP; i++) { let x = (hash(i * 3.3) - 0.5) * 70, z = (hash(i * 5.5) - 0.5) * 70; if (Math.hypot(x, z) < 7) x += 9 * Math.sign(x || 1); CR.push({ x, z, a: hash(i * 7) * TAU, sp: 0.6 + 0.8 * hash(i * 9) }); cBody.setColorAt(i, tc.set([0x1a1a22, 0x3a3a48, 0xd8d8e0, 0x8a2a3a, 0x2a4a7a, 0xe8c84a, 0x5a5a5a][i % 7])); }
cBody.frustumCulled = cHead.frustumCulled = false; md.add(cBody, cHead);
const mdPetals = particles(300, HDR(1.6, 0.9, 1.1), 0.08, { additive: false }); mdPetals.p.material.map = dotTex;

// ================================================================ RU: reunion among the stars — clouds below, glow
const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xc8d0e8, roughness: 1, emissive: 0x30344a }), 120); for (let i = 0; i < 120; i++) { const s = 4 + 6 * hash(i * 3); m4.compose(V(RU.x + (hash(i) - 0.5) * 120, RU.y - 6 - 3 * hash(i * 5), RU.z + (hash(i * 7) - 0.5) * 90 - 20), Q0, V(s * 1.6, s * 0.6, s)); clouds.setMatrixAt(i, m4); } scene.add(clouds);
const ruGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(1.6, 1.3, 0.9), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 })); ruGlow.position.copy(RU).add(V(0, 1.4, -4)); ruGlow.scale.setScalar(6); ruGlow.material.opacity = 0.3; scene.add(ruGlow);
const ruSparks = particles(260, HDR(2, 1.7, 1.1), 0.08); ruSparks.p.material.map = dotTex;
const ruU = await cutout(ueno({ pose: 'arms' }), { h: 1.75, res: 1000 }); ruU.position.copy(RU).add(V(0.9, 0, 0)); ruU.userData.m.material.emissiveIntensity = 0.55;
const ruD = await cutout(hachiko({ pose: 'jump' }), { h: 1.3, res: 800 }); ruD.userData.m.material.emissiveIntensity = 0.55;

// ================================================================ cut-outs helper (hoisted function)
async function cutout(svgStr, { h = 1.7, border = 10, res = 1100, parent = scene } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const st = cv(w, hh), s2 = st.getContext('2d'); for (let a = 0; a < 24; a++) s2.drawImage(im, o + Math.cos(a / 24 * TAU) * border, o + Math.sin(a / 24 * TAU) * border, iw * sc, ih * sc);
  s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh);
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(st, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25, transparent: true, side: THREE.DoubleSide })); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); const grp = new THREE.Group(); grp.add(m); parent.add(grp); grp.userData.m = m; return grp;
}

// ================================================================ photos + newspaper
const PH = { hachi: await img('img/hachi.png'), st33: await img('img/station1933.png'), statue: await img('img/statue.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, h = w * ih / iw, b = Math.max(14, w * 0.04), ch2 = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch2 + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}
const news = (() => { const c = cv(700, 900), g = c.getContext('2d'); g.fillStyle = '#efe6cc'; g.fillRect(0, 0, 700, 900); g.fillStyle = '#2a2218'; g.font = '900 96px serif'; g.textAlign = 'center'; g.fillText('忠犬ハチ公', 350, 140); g.font = '800 40px BalooD, BalooL, sans-serif'; g.fillText('"वफ़ादार कुत्ता हाचिको"', 350, 210);
  g.fillRect(40, 240, 620, 6); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(40,34,24,0.55)'; g.fillRect(50 + (i % 2) * 320, 280 + Math.floor(i / 2) * 70, 280, 14); g.fillRect(50 + (i % 2) * 320, 302 + Math.floor(i / 2) * 70, 220, 14); } g.font = '700 34px serif'; g.fillStyle = '#2a2218'; g.fillText('1932 · 東京', 350, 860); return c; })();

// ================================================================ cameras + light
const DUSKE = { e: 3, az: -0.9, sun: 2.0, sunCol: '#ff9a5a', ambI: 0.6, amb: '#ffb8a0', fog: 0.004, fogCol: '#b88a7a', exposure: 1.15, dof: 0.6 };
const MORN = { e: 14, az: 0.8, sun: 2.6, sunCol: '#ffe8c8', ambI: 0.7, fog: 0.003, exposure: 1.0, dof: 0.6 };
const SPRING = { e: 30, az: 0.6, sun: 2.6, sunCol: '#fff4e8', ambI: 0.75, amb: '#ffe0ec', fog: 0.002, exposure: 1.0, dof: 0.7 };
const INROOM = { e: 20, az: 2.5, sun: 0.0001, ambI: 0.55, amb: '#d8d0c0', fog: 0.001, exposure: 1.1, dof: 0.8 };
const NIGHT = { e: -14, az: 2.2, sun: 0.5, sunCol: '#8aa0ff', ambI: 0.35, amb: '#5a6a9a', fog: 0.003, fogCol: '#0a0e18', exposure: 1.35, dof: 0.6 };
const RAIN = { e: 10, az: 0.8, sun: 0.4, sunCol: '#b0c0d8', ambI: 0.8, amb: '#8a98b0', fog: 0.012, fogCol: '#7a8494', exposure: 1.05, dof: 0.6 };
const SNOWE = { e: 8, az: 0.8, sun: 0.6, sunCol: '#d8e0ff', ambI: 0.95, amb: '#c8d4e8', fog: 0.01, fogCol: '#c0c8d4', exposure: 1.1, dof: 0.6 };
const SUMMER = { e: 45, az: 0.5, sun: 3.0, sunCol: '#fff2d8', ambI: 0.7, fog: 0.002, exposure: 1.0, dof: 0.6 };
const NEONN = { e: -14, az: 2.2, sun: 0.3, ambI: 0.45, amb: '#6a5a9a', fog: 0.004, fogCol: '#120a1e', exposure: 1.25, dof: 0.5 };
const STARS = { e: -16, az: 2.2, sun: 0.3, ambI: 0.5, amb: '#7a7ab0', fog: 0.0005, fogCol: '#05060e', exposure: 1.35, dof: 0.4 };
const S_ = (x, y, z) => V(x, y, z), H_ = (x, y, z) => HS.clone().add(V(x, y, z)), L_ = (x, y, z) => LH.clone().add(V(x, y, z)), M_ = (x, y, z) => MD.clone().add(V(x, y, z)), R_ = (x, y, z) => RU.clone().add(V(x, y, z));
const WAITCAM = [S_(HP.x + 2.4, 1.0, HP.z + 5.2), S_(HP.x - 0.3, 1.5, HP.z - 3)];
const KEYS = [
  // hook: Hachi waiting at dusk, people flowing past
  [0, 0, S_(HP.x + 3.6, 1.4, HP.z + 8.5), S_(HP.x + 0.6, 2.2, HP.z - 4), 44, DUSKE], [0.04, 5.2, S_(HP.x + 2.2, 0.9, HP.z + 4.6), S_(HP.x - 0.2, 1.0, HP.z - 1), 42, DUSKE],
  // Tokyo 1924: the house, the sakura, the puppy
  [5.24, 5.24, H_(2, 3.2, 16), H_(-1, 3, 0), 46, SPRING], [5.28, 7.14, H_(1.2, 2.4, 13), H_(-1, 2.6, 0), 46, SPRING],
  [7.18, 7.18, H_(0.6, 1.4, 7.4), H_(0, 1.1, 3.2), 40, SPRING], [7.22, 11.14, H_(0.4, 1.1, 6.2), H_(0.1, 0.9, 3.2), 40, SPRING],
  // the routine: morning walk, evening train, joy
  [11.18, 11.18, S_(3.6, 1.4, 17), S_(-0.2, 1.0, 5), 44, MORN], [11.22, 14.06, S_(3.0, 1.3, 15), S_(-0.2, 1.0, 4), 44, MORN],
  [14.1, 14.1, S_(14, 2.2, PZ + 12), S_(4, 1.8, PZ), 44, DUSKE], [14.14, 15.3, S_(11, 2.0, PZ + 10), S_(2, 1.8, PZ + 2), 44, DUSKE],
  [15.34, 15.34, S_(HP.x + 2.0, 1.0, HP.z + 4.6), S_(HP.x + 0.6, 1.0, HP.z), 42, DUSKE], [15.38, 16.76, S_(HP.x + 1.8, 0.9, HP.z + 4.2), S_(HP.x + 0.6, 1.0, HP.z), 42, DUSKE],
  // May 1925: he leaves, and never returns
  [16.8, 16.8, S_(HP.x + 2.4, 1.3, HP.z + 7.2), S_(HP.x + 0.8, 1.2, HP.z - 1), 42, MORN], [16.84, 19.86, S_(HP.x + 1.9, 1.2, HP.z + 6.4), S_(HP.x + 0.8, 1.2, HP.z - 1), 42, MORN],
  [19.9, 19.9, L_(1.6, 1.6, 1.6), L_(-0.1, 1.05, -1.2), 40, INROOM], [19.94, 22.24, L_(0.9, 1.4, 0.6), L_(-0.1, 1.05, -1.1), 40, INROOM],
  // that evening — trains came, the face did not
  [22.28, 22.28, S_(12, 2.0, PZ + 10), S_(2, 1.8, PZ + 2), 44, DUSKE], [22.32, 24.1, S_(10, 1.8, PZ + 9), S_(0, 1.8, PZ + 2), 44, DUSKE],
  [24.14, 24.14, S_(HP.x + 1.8, 0.8, HP.z + 3.8), S_(HP.x + 0.2, 0.9, HP.z), 40, DUSKE], [24.18, 26.74, S_(HP.x + 1.4, 0.75, HP.z + 3.2), S_(HP.x + 0.2, 0.9, HP.z), 40, DUSKE],
  // again, and again (time-lapse)
  [26.78, 26.78, WAITCAM[0], WAITCAM[1], 42, MORN], [27.5, 27.5, WAITCAM[0], WAITCAM[1], 42, NIGHT], [28.3, 28.3, WAITCAM[0], WAITCAM[1], 42, DUSKE],
  // rain, snow, summer
  [29.1, 29.1, WAITCAM[0], WAITCAM[1], 42, RAIN], [30.3, 30.3, WAITCAM[0], WAITCAM[1], 42, SNOWE], [31.7, 31.7, WAITCAM[0], WAITCAM[1], 42, SUMMER], [31.74, 32.74, S_(HP.x + 2.0, 1.0, HP.z + 4.4), WAITCAM[1], 42, SUMMER],
  // people recognise him, feed him
  [32.78, 32.78, S_(HP.x + 1.4, 1.5, HP.z + 6), S_(HP.x + 0.3, 1.0, HP.z), 42, MORN], [32.82, 37.28, S_(HP.x + 0.8, 1.3, HP.z + 5), S_(HP.x + 0.2, 0.9, HP.z), 42, MORN],
  // March 1935 — the last night
  [37.32, 37.32, S_(HP.x + 2.4, 1.2, HP.z + 5), S_(HP.x, 0.4, HP.z), 40, NIGHT], [37.36, 41.04, S_(HP.x + 1.0, 0.7, HP.z + 2.6), S_(HP.x, 0.3, HP.z), 40, NIGHT],
  // today: the statue
  [41.08, 41.08, M_(3.4, 2.4, 5.6), M_(0, 2.3, 0), 40, NEONN], [41.12, 45.28, M_(-1.4, 2.2, 4.4), M_(0, 2.3, 0), 40, NEONN],
  // reunion
  [45.32, 45.32, R_(0, 1.2, 7.5), R_(0, 1.2, 0), 44, STARS], [45.36, 49.4, R_(0.2, 1.4, 5.8), R_(0, 1.3, 0), 44, STARS]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [],
  titles: [[-1, 5.2, '10 साल… हर शाम…', 100, '#ffd24a', 300, 'एक कुत्ते का इंतज़ार'], [5.3, 7.14, 'टोक्यो, 1924', 104, '#ffffff', 300], [7.3, 11.1, 'प्रोफ़ेसर उएनो', 92, '#ffd24a', 300, 'और अकिता पिल्ला: हाचिको'],
    [11.3, 14.06, 'हर सुबह… साथ स्टेशन तक', 82, '#ffffff', 300], [14.2, 16.76, 'हर शाम… ठीक ट्रेन के समय', 80, '#ffd24a', 300], [17.0, 19.86, 'मई 1925', 104, '#ffffff', 300, 'वो काम पर गए…'],
    [20.0, 22.24, '…और कभी नहीं लौटे', 92, '#cfe0ff', 300], [22.4, 26.74, 'ट्रेनें आईं… लोग उतरे…', 84, '#ffffff', 300, 'पर वो चेहरा नहीं आया'], [26.9, 29.0, 'अगले दिन… फिर…', 96, '#ffd24a', 300],
    [29.2, 30.25, 'बारिश', 120, '#cfe0ff', 300], [30.35, 31.65, 'बर्फ़', 120, '#ffffff', 300], [31.75, 32.74, 'गर्मी', 120, '#ffd24a', 300], [32.9, 37.2, 'लोग पहचानने लगे', 88, '#ffffff', 300, 'पूरे जापान में कहानी फैली'],
    [37.5, 41.0, 'मार्च 1935', 104, '#cfe0ff', 300, 'उसी इंतज़ार में…'], [41.2, 45.2, 'शिबुया, आज', 96, '#ffffff', 300, 'आज भी इंतज़ार करती मूर्ति'], [45.5, 999, 'वफ़ादारी…', 120, '#ffd24a', 300, 'कभी नहीं भूलती']],
  pills: [], labels: [],
  overlay: (g, t) => {
    const card = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), o = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - o), w * kk, rot + 0.02 * Math.sin(t), o, cap); };
    card(PH.hachi, 8.6, 11.1, 290, 1190, 340, -0.04, 'असली हाचिको');
    card(news, 33.6, 35.6, 800, 1230, 340, -0.04, '1932: अख़बार में कहानी (दृश्य)');
    card(PH.st33 || PH.hachi, 35.4, 37.28, 540, 1220, 620, 0.03, 'शिबुया स्टेशन पर हाचिको, लगभग 1933 (असली)');
    card(PH.statue, 42.4, 45.28, 540, 1240, 620, -0.02, 'शिबुया में हाचिको की मूर्ति (असली)');
    const fade = smooth(seg(t, 40.2, 41.04)) * (1 - smooth(seg(t, 41.08, 41.5))); if (fade > 0) { g.fillStyle = `rgba(0,0,0,${0.85 * fade})`; g.fillRect(0, 0, W, H); }
  } });
const { on } = F;

// ================================================================ animation
on((t) => {
  // the station's lights + clock (time-lapse spins it)
  const eve = (t < 5.24) || (t >= 14.1 && t < 16.8) || (t >= 22.28 && t < 26.78) || (t >= 27.5 && t < 29.1) || (t >= 37.32 && t < 41.08);
  lamps.forEach(({ g, l }) => { l.intensity = eve ? 14 : 0; g.material.color.set(eve ? HDR(2.6, 2.0, 1.2) : HDR(0.8, 0.8, 0.8)); }); stationL.intensity = eve ? 16 : 0;
  sb.children.forEach((c) => { if (c.userData.win) c.material.emissiveIntensity = eve ? 0.9 : 0.05; });
  const clk = t >= 26.78 && t < 29.1 ? 17 + (t - 26.78) * 60 : t < 14 ? 16.9 + t * 0.002 : 17.0; minH.rotation.z = -(clk % 1) * TAU; hourH.rotation.z = -(clk / 12) * TAU;
  train.position.x = trainX(t);
  // which Hachi, where
  for (const k in D) D[k].visible = false; for (const k in U) U[k].visible = false; puppy.visible = false;
  const showD = (p, pos, ry = 0) => { D[p].visible = true; D[p].position.copy(pos); D[p].rotation.y = ry; };
  if (t < 5.24) showD('look', HP);
  else if (t < 11.18) { puppy.visible = true; puppy.position.copy(HS).add(V(0.6, 0.68, 3.4)); U.hold.visible = t >= 7.18; U.hold.position.copy(HS).add(V(-0.3, 0.68, 2.8)); if (t < 7.18) { U.walk.visible = true; U.walk.position.copy(HS).add(V(-0.6, 0.68, 2.8)); } }
  else if (t < 14.1) { const k = (t - 11.18) / 2.9, z = 12 - 9 * k; U.walk.visible = true; U.walk.position.set(0.4, 0.03 * Math.abs(Math.sin(t * 6)), z); showD('walk', V(-0.9, 0.02 * Math.abs(Math.sin(t * 9)), z + 0.3)); }
  else if (t < 15.34) { U.walk.visible = true; U.walk.position.set(2 + 1.5 * (t - 14.1), 0.48 + 0.03 * Math.abs(Math.sin(t * 6)), PZ + 3.4); }
  else if (t < 16.8) { showD('jump', V(HP.x + 0.4, 0, HP.z + 0.4)); U.walk.visible = true; U.walk.position.set(HP.x + 1.5, 0, HP.z - 0.3); }
  else if (t < 19.9) { showD('sit', HP); U.wave.visible = true; U.wave.position.set(HP.x + 1.6 + 0.4 * Math.max(0, t - 18.4), 0, HP.z - 0.6 - 2.2 * Math.max(0, t - 18.4)); U.wave.userData.m.material.opacity = 1 - smooth(seg(t, 19.0, 19.8)); }
  else if (t < 22.28) { }
  else if (t < 37.32) showD(t >= 24.14 && t < 26.78 ? 'look' : 'sit', HP);
  else if (t < 41.08) showD('lie', V(HP.x - 0.2, 0, HP.z + 0.1));
  // commuters stream out of the doors (hook, evenings)
  const flow = t < 5.24 || (t >= 22.28 && t < 26.78) || (t >= 14.1 && t < 16.8);
  COM.forEach((c, i) => { if (!flow) { c.c.visible = false; return; } const base = t < 5.24 ? 0 : t < 16.8 ? 14.1 : 22.28, k = ((t - base) * c.sp * 0.25 + c.d) % 1.4; c.c.visible = k < 1.0; c.c.position.set(0.6 + 3.2 * Math.abs(c.x0) / 2 + 1.2 * k * (i % 2 ? 1 : 0.3), 0.02 * Math.abs(Math.sin(t * 6 + i)), -4 + 7.5 * k); });
  // feeding scene
  const feed = t >= 32.78 && t < 37.32; feeder.visible = feed; kid.visible = feed && t > 34.2; bowl.visible = food.visible = feed;
  // weather
  const raining = t >= 29.1 && t < 30.3, snowing = (t >= 30.3 && t < 31.7) || (t >= 37.32 && t < 41.08);
  groundM.clearcoat = raining ? 1 : 0; groundM.roughness = raining ? 0.25 : 0.85;
  for (let i = 0; i < NR; i++) { const k = (t * 2.2 + hash(i)) % 1; m4.compose(raining ? V(HP.x + (hash(i * 3) - 0.5) * 16, 8 * (1 - k), HP.z + 6 - 14 * hash(i * 5)) : V(0, -999, 0), Q0, V(1, 1, 1)); rain.setMatrixAt(i, m4); } rain.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < ripples.n; i++) { const k = (t * 3 + hash(i)) % 1; ripples.pos.set(raining ? [HP.x + (hash(i * 3) - 0.5) * 12, 0.03, HP.z + 6 - 12 * hash(i * 5)] : [0, -999, 0], i * 3); } ripples.geo.attributes.position.needsUpdate = true;
  for (let i = 0; i < snow.n; i++) { const k = (t * 0.15 + hash(i)) % 1; snow.pos.set(snowing ? [HP.x + (hash(i * 3) - 0.5) * 18 + 0.4 * Math.sin(t + i), 7 * (1 - k), HP.z + 6 - 14 * hash(i * 5)] : [0, -999, 0], i * 3); } snow.geo.attributes.position.needsUpdate = true;
  const sb2 = t >= 30.3 && t < 31.7 ? 1 : t >= 37.32 && t < 41.08 ? 0.5 : 0; snowBlanket.material.opacity = 0.85 * sb2; roofSnow.material.opacity = sb2;
  // house: petals
  for (let i = 0; i < petals.n; i++) { const k = (t * 0.12 + hash(i)) % 1; petals.pos.set(t >= 5.24 && t < 11.18 ? [HS.x - 5 + (hash(i * 3) - 0.3) * 12 + 2 * Math.sin(t * 0.8 + i), 6.5 * (1 - k), HS.z + 5.5 + (hash(i * 5) - 0.3) * 10] : [0, -999, 0], i * 3); } petals.geo.attributes.position.needsUpdate = true;
  // lecture room: light fades
  const lk = 1 - smooth(seg(t, 20.4, 22.2)); lhL.intensity = 30 * lk; lhShaft.material.opacity = lk; lhWin.material.color.setRGB(1.6 * lk + 0.2, 1.5 * lk + 0.2, 1.3 * lk + 0.25);
  for (let i = 0; i < lDust.n; i++) { const k = (t * 0.04 + hash(i)) % 1; lDust.pos.set(t >= 19.9 && t < 22.28 ? [LH.x - 3 + 3.5 * hash(i * 3), 0.8 + 2 * k, LH.z - 2 + 1.6 * hash(i * 5)] : [0, -999, 0], i * 3); } lDust.geo.attributes.position.needsUpdate = true;
  // modern Shibuya: crowds drift, petals
  if (t > 41 && t < 45.4) { CR.forEach((c, i) => { const x = c.x + Math.cos(c.a) * c.sp * (t - 41), z = c.z + Math.sin(c.a) * c.sp * (t - 41), y = 0.03 * Math.abs(Math.sin(t * 6 + i)); m4.compose(V(x, y, z), Q0, V(1, 1, 1)); cBody.setMatrixAt(i, m4); cHead.setMatrixAt(i, m4); }); cBody.instanceMatrix.needsUpdate = cHead.instanceMatrix.needsUpdate = true; }
  for (let i = 0; i < mdPetals.n; i++) { const k = (t * 0.1 + hash(i)) % 1; mdPetals.pos.set(t > 41 && t < 45.4 ? [MD.x + (hash(i * 3) - 0.5) * 20, 8 * (1 - k), MD.z + (hash(i * 5) - 0.5) * 20] : [0, -999, 0], i * 3); } mdPetals.geo.attributes.position.needsUpdate = true;
  // reunion: Hachi runs to him
  const rk = easeOut(seg(t, 45.6, 47.4)); ruD.position.copy(RU).add(V(-2.6 + 2.6 * rk, 0.25 * Math.sin(Math.PI * rk), 0.2)); ruU.visible = ruD.visible = t >= 45.32;
  for (let i = 0; i < ruSparks.n; i++) { const k = (t * 0.2 + hash(i)) % 1; ruSparks.pos.set(t >= 45.32 ? [RU.x + (hash(i * 3) - 0.5) * 8, RU.y + 4 * k - 0.5, RU.z - 1 + (hash(i * 5) - 0.5) * 4] : [0, -999, 0], i * 3); } ruSparks.geo.attributes.position.needsUpdate = true;
});
