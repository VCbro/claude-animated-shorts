// श्रीनिवास रामानुजन — KISSA DASTAK. 1 unit = 1 m.
// HM home room (night: slate, dream, lamp), KS Kumbakonam street + gopuram, OF Madras office, SP space (black hole + Earth globe),
// CB Cambridge Great Court (day / snow), TX taxi 1729 at the nursing home, CU the 1729 cubes.
import { THREE, V, TAU, W, H, film, scene, renderer, mat, add, group, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, hash, fbm } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ramanujan, hardy } from './toon.js';

const total = 49.4;
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const HDR = (r, g, b) => new THREE.Color(r, g, b);
const svgURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const dotTex = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const glowMat = (c, o = 1, map = null) => new THREE.MeshBasicMaterial({ color: c, map, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const m4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), tc = new THREE.Color();
const HM = V(-200, 0, 0), KS = V(-200, 0, 140), OF = V(200, 0, 0), CB = V(0, 0, -420), TX = V(230, 0, -420), CU = V(-300, 0, -420), SP = V(0, 0, 6000), GL = V(0, 0, 5200);

// ground
add(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), mat(0x7a7a5a, 1), 0, -0.02, 0, scene, false).receiveShadow = true;

// formulas as glowing text
const FORM = ['1/π = (2√2/9801) Σ (4k)!(1103+26390k) / (k!)⁴ 396⁴ᵏ', '√(1 + 2√(1 + 3√(1 + 4√(1 + …)))) = 3', 'p(n) ~ e^(π√(2n/3)) / 4n√3', '1 + 2 + 3 + 4 + … = −1/12  (ℛ)',
  'f(q) = 1 + q/(1+q)² + q⁴/(1+q)²(1+q²)² + …', '1729 = 1³ + 12³ = 9³ + 10³', 'e^(π√163) ≈ 640320³ + 744', '1 + 1/(1·3) + 1/(1·3·5) + … = √(πe/2)'];
const formTex = FORM.map((f) => { const c = cv(1400, 140), g = c.getContext('2d'); g.font = 'italic 600 70px "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,90,0.9)'; g.shadowBlur = 18; g.fillStyle = '#fff2c8'; g.fillText(f, 700, 72); return tex(c); });
const formPlane = (i, w = 4) => { const m = add(new THREE.PlaneGeometry(w, w * 0.1), glowMat(HDR(1.6, 1.25, 0.7), 0, formTex[i % FORM.length]), 0, -999, 0, scene, false); return m; };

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
const canvasTex = (w, h, draw) => { const c = cv(w, h); draw(c.getContext('2d'), w, h); return tex(c); };

// ================================================================ HM: the home room at night (window with stars, brass lamp, mat, slate, notebooks)
const RW = 7, RD = 5.5, RH = 3.3, hy = 0;
const wallM = new THREE.MeshStandardMaterial({ color: 0xd8b98a, roughness: 0.9 }), floorM = new THREE.MeshPhysicalMaterial({ color: 0x8a2a1e, roughness: 0.25, clearcoat: 0.8, envMap: ENV, envMapIntensity: 0.3 }), woodM = mat(0x5a3a22, 0.7);
const room = group(HM.x, 0, HM.z);
add(new THREE.BoxGeometry(RW, 0.1, RD), floorM, 0, -0.05, 0, room); add(new THREE.BoxGeometry(RW, 0.1, RD), wallM, 0, RH, 0, room);
for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.16, 0.2, RD), woodM, -RW / 2 + 0.6 + i * 1.15, RH - 0.15, 0, room);
add(new THREE.BoxGeometry(0.15, RH, RD), wallM, -RW / 2, RH / 2, 0, room); add(new THREE.BoxGeometry(0.15, RH, RD), wallM, RW / 2, RH / 2, 0, room);
// back wall with a window (1.4 x 1.3) at x=1.2, sill 1.0
const WX = 1.2, WW = 1.5, WS = 1.0, WT = 2.4, bz = -RD / 2;
add(new THREE.BoxGeometry(RW / 2 + WX - WW / 2, RH, 0.2), wallM, (-RW / 2 + WX - WW / 2) / 2, RH / 2, bz, room); add(new THREE.BoxGeometry(RW / 2 - WX - WW / 2, RH, 0.2), wallM, (WX + WW / 2 + RW / 2) / 2, RH / 2, bz, room);
add(new THREE.BoxGeometry(WW, WS, 0.2), wallM, WX, WS / 2, bz, room); add(new THREE.BoxGeometry(WW, RH - WT, 0.2), wallM, WX, (RH + WT) / 2, bz, room);
for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.025, 0.025, WT - WS, 8), woodM, WX - WW / 2 + 0.25 + i * 0.25, (WS + WT) / 2, bz, room);
add(new THREE.BoxGeometry(WW + 0.2, 0.1, 0.32), woodM, WX, WS, bz, room); add(new THREE.BoxGeometry(WW + 0.2, 0.1, 0.32), woodM, WX, WT, bz, room);
// mat, shelf with palm-leaf bundles and books
const matTex = canvasTex(256, 256, (g) => { g.fillStyle = '#d8b86a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 8) { g.fillStyle = i % 16 ? '#c8a050' : '#e8c87a'; g.fillRect(0, i, 256, 4); } g.strokeStyle = '#8a2a1e'; g.lineWidth = 10; g.strokeRect(10, 10, 236, 236); });
add(new THREE.BoxGeometry(2.2, 0.02, 1.2), new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.9 }), -0.6, 0.01, 0.4, room, false);
add(new THREE.BoxGeometry(1.6, 0.06, 0.35), woodM, -2.6, 1.6, bz + 0.25, room); for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(0.12 + 0.06 * hash(i), 0.3 + 0.1 * hash(i * 3), 0.25), mat([0x7a3a2a, 0x3a5a7a, 0x6a6a3a, 0x8a6a3a][i % 4], 0.8), -3.2 + i * 0.18, 1.8, bz + 0.25, room);
// brass kuthu-vilakku lamp (lathe) with five flames
const brass = new THREE.MeshStandardMaterial({ color: 0xd8a84a, metalness: 1, roughness: 0.22, envMap: ENV, envMapIntensity: 1.2 });
const LP = V(0.9, 0, 0.2); { const pr = [[0.22, 0], [0.24, 0.04], [0.06, 0.1], [0.05, 0.7], [0.09, 0.74], [0.05, 0.78], [0.04, 0.95], [0.2, 1.0], [0.22, 1.04], [0.05, 1.06], [0.03, 1.25], [0.07, 1.3], [0.0, 1.42]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(pr, 32), brass, LP.x, 0, LP.z, room); }
const flames = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, f = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(3, 1.6, 0.5), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); f.position.set(LP.x + Math.cos(a) * 0.19, 1.1, LP.z + Math.sin(a) * 0.19); f.scale.set(0.09, 0.16, 1); room.add(f); flames.push(f); }
const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(1.2, 0.6, 0.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); lampGlow.position.set(LP.x, 1.12, LP.z); lampGlow.scale.setScalar(1.3); room.add(lampGlow);
const lampL = new THREE.PointLight(0xffa050, 9, 14, 1.6); lampL.position.set(LP.x, 1.3, LP.z); lampL.castShadow = true; room.add(lampL);
// slate with chalk formulas (revealed line by line)
const slateC = cv(1024, 720), slateG = slateC.getContext('2d'), slateT = tex(slateC); let slateN = -1;
function drawSlate(n) { if (n === slateN) return; slateN = n; const g = slateG; g.fillStyle = '#1e2422'; g.fillRect(0, 0, 1024, 720); g.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = 0; i < 60; i++) g.fillRect(1024 * hash(i), 720 * hash(i * 3), 120, 6);
  g.font = 'italic 600 46px "Times New Roman", serif'; g.fillStyle = '#f2f0e6'; [FORM[1], FORM[2], FORM[3], FORM[6], FORM[7]].slice(0, n).forEach((f, i) => g.fillText(f.slice(0, 40), 40, 110 + i * 130)); slateT.needsUpdate = true; }
drawSlate(0);
const slate = group(-0.6, 0.5, 1.05, room); add(new THREE.BoxGeometry(0.7, 0.5, 0.03), mat(0x8a5a2a, 0.7), 0, 0, -0.01, slate); add(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshStandardMaterial({ map: slateT, roughness: 0.9, emissive: 0xffffff, emissiveMap: slateT, emissiveIntensity: 0.15 }), 0, 0, 0.01, slate, false); slate.rotation.x = -0.55;
// notebooks (end): three open books with glowing pages
const pageT = canvasTex(512, 700, (g) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 512, 700); g.font = 'italic 30px "Times New Roman", serif'; g.fillStyle = '#2a3a7a'; for (let i = 0; i < 16; i++) g.fillText(FORM[i % FORM.length].slice(0, 26), 24, 50 + i * 41); });
const books = []; for (let i = 0; i < 3; i++) { const b = group(-1.4 + i * 0.75, 0.03, 0.55 + 0.15 * Math.sin(i * 2), room); b.rotation.y = (i - 1) * 0.25; add(new THREE.BoxGeometry(0.62, 0.025, 0.42), mat([0x3a5a3a, 0x7a2a2a, 0x2a3a5a][i], 0.8), 0, 0, 0, b);
  for (const s of [-1, 1]) { const p = add(new THREE.PlaneGeometry(0.29, 0.4), new THREE.MeshStandardMaterial({ map: pageT, emissive: 0xffe0a0, emissiveMap: pageT, emissiveIntensity: 0.25, side: THREE.DoubleSide }), s * 0.15, 0.03, 0, b, false); p.rotation.set(-Math.PI / 2, s * 0.12, 0); } books.push(b); }
const shawlFold = add(new THREE.BoxGeometry(0.6, 0.12, 0.4), mat(0x8a8a96, 0.95), -0.2, 0.06, -0.1, room);
const dust = particles(160, HDR(0.9, 0.75, 0.5), 0.02); dust.p.material.map = dotTex;
// characters in the room
const rSleep = await cutout(ramanujan({ pose: 'sleep' }), { h: 0.62, res: 500, parent: room }); rSleep.position.set(-0.6, 0.02, 0.4);
const rSit = await cutout(ramanujan({ pose: 'sit' }), { h: 1.05, res: 800, parent: room }); rSit.position.set(-0.6, 0.02, 0.45);
// dream formulas (hook + ending): rise from his head, curl out of the window
const dreamF = [...Array(8)].map((_, i) => formPlane(i, 1.6));
const dreamPath = (i, k) => { const a = HM.clone().add(V(-0.9, 0.5, 0.45)), b = HM.clone().add(V(WX, 1.7, bz - 0.5)), c = HM.clone().add(V(WX + 3 * Math.sin(i), 14 + i * 2, bz - 30)); const p = k < 0.5 ? a.clone().lerp(b, k * 2) : b.clone().lerp(c, (k - 0.5) * 2); p.x += 0.6 * Math.sin(k * 9 + i); p.y += 0.6 * Math.sin(k * Math.PI) * (i % 3) * 0.3; return p; };

// ================================================================ KS: Kumbakonam street (day): tiled-roof houses with thinnai verandas, kolam, palms, temple gopuram
const tileTex = canvasTex(256, 256, (g) => { g.fillStyle = '#a8482a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 22) { g.fillStyle = `rgb(${150 + 40 * hash(x + y)},${60 + 20 * hash(x * y)},40)`; g.beginPath(); g.ellipse(x + (y / 16 % 2) * 11, y + 8, 10, 8, 0, 0, Math.PI); g.fill(); } });
tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(3, 2);
const kolamTex = canvasTex(512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(80 + i * 88, 80 + j * 88, 5, 0, TAU); g.fill(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(124 + i * 88, 124 + j * 88, 40, 40, Math.PI / 4, 0, TAU); g.stroke(); } g.strokeStyle = '#ff5a7a'; g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 220, 0, TAU); g.stroke(); });
const kolamM = new THREE.MeshBasicMaterial({ map: kolamTex, transparent: true, depthWrite: false });
const houseCols = [0xf0e0b8, 0xe8c8a0, 0xd8e0c8, 0xf4d8b8, 0xe0c0c8, 0xc8d8e8];
add(new THREE.PlaneGeometry(12, 140).rotateX(-Math.PI / 2), mat(0xb8a078, 1), KS.x, 0.01, KS.z - 50, scene, false).receiveShadow = true;
for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const x = KS.x + side * 9.5, z = KS.z + 12 - i * 9.2, g = group(x, 0, z); g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  add(new THREE.BoxGeometry(8.6, 4.2, 6), mat(houseCols[(i + (side > 0 ? 3 : 0)) % 6], 0.9), 0, 2.1, -1.2, g); add(new THREE.BoxGeometry(8.6, 0.6, 2.2), mat(0x9a4a2a, 0.8), 0, 0.3, 2.6, g);
  for (let k = 0; k < 4; k++) add(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 10), mat(0xf4f0e8, 0.7), -3.6 + k * 2.4, 1.9, 3.5, g);
  const roof = add(new THREE.PlaneGeometry(9.2, 4.4), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.9, side: THREE.DoubleSide }), 0, 4.0, 2.3, g); roof.rotation.x = -Math.PI / 2 + 0.45;
  add(new THREE.BoxGeometry(1.1, 2.2, 0.1), mat(0x5a3a22, 0.7), 0, 1.7, 1.82, g); add(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), kolamM, 0, 0.03, 5.4, g, false); }
// gopuram at the end of the street
const gop = group(KS.x, 0, KS.z - 120); const gopT = canvasTex(512, 512, (g) => { g.fillStyle = '#e8d0a0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = 20 + i * 82, y = 20 + j * 124; g.fillStyle = ['#e2382e', '#2f7fe0', '#2fb07a', '#ffb21a', '#ff7ab0'][(i + j) % 5]; g.beginPath(); g.ellipse(x + 30, y + 40, 22, 34, 0, 0, TAU); g.fill(); g.fillStyle = '#8a6a3a'; g.fillRect(x, y + 84, 70, 10); } });
for (let i = 0; i < 9; i++) { const s = 1 - i * 0.085; add(new THREE.BoxGeometry(24 * s, 5, 12 * s), new THREE.MeshStandardMaterial({ map: gopT, roughness: 0.85 }), 0, 2.5 + i * 5, 0, gop); add(new THREE.BoxGeometry(24 * s + 0.6, 0.5, 12 * s + 0.6), mat(0xc8a070, 0.8), 0, 5 + i * 5, 0, gop); }
add(new THREE.CylinderGeometry(4, 4, 6, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), mat(0xe8b84a, 0.6), 0, 48, 0, gop);
for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.35, 1.4, 12), new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 1, roughness: 0.3, envMap: ENV }), -4 + i * 2, 51.5, 0, gop);
// palms
for (let i = 0; i < 10; i++) { const x = KS.x + (i % 2 ? 1 : -1) * (15 + 6 * hash(i)), z = KS.z + 10 - i * 12; const pts = [V(0, 0, 0), V(0.5, 4, 0), V(1.4, 8, 0.3), V(2, 11, 0.4)]; const g = group(x, 0, z); g.rotation.y = hash(i * 3) * TAU; add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.22, 8), mat(0x8a7058, 0.9), 0, 0, 0, g);
  for (let f = 0; f < 9; f++) { const fr = add(new THREE.PlaneGeometry(0.9, 4.4), new THREE.MeshStandardMaterial({ color: 0x3a7a2a, side: THREE.DoubleSide, roughness: 0.8 }), 2, 11, 0.4, g); fr.rotation.set(-1.0, f / 9 * TAU, 0); fr.translateY(-2); } }
const boy = await cutout(ramanujan({ pose: 'boy' }), { h: 1.35, res: 800 }); boy.position.set(KS.x - 1.2, 0, KS.z);

// ================================================================ OF: Madras Port Trust office (day): desk, ledgers, ceiling fan, report card with FAIL stamps
const of = group(OF.x, 0, OF.z); add(new THREE.BoxGeometry(10, 0.1, 8), mat(0x8a6a4a, 0.7), 0, -0.05, 0, of); add(new THREE.BoxGeometry(10, 4, 0.2), mat(0xc8d8c0, 0.9), 0, 2, -4, of);
add(new THREE.BoxGeometry(0.2, 4, 8), mat(0xc8d8c0, 0.9), -5, 2, 0, of); add(new THREE.BoxGeometry(10, 0.1, 8), mat(0xe8e8e0, 0.9), 0, 4, 0, of);
for (let i = 0; i < 2; i++) { const wx = -2 + i * 4; add(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshBasicMaterial({ color: HDR(1.6, 1.6, 1.5) }), wx, 2.3, -3.88, of, false); add(new THREE.BoxGeometry(1.8, 0.12, 0.3), woodM, wx, 1.25, -3.85, of); }
const desk = group(0, 0, 0, of); add(new THREE.BoxGeometry(2.4, 0.08, 1.2), woodM, 0, 0.95, 0, desk); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.BoxGeometry(0.08, 0.95, 0.08), woodM, a * 1.1, 0.475, b * 0.52, desk);
add(new THREE.BoxGeometry(2.3, 0.6, 0.04), woodM, 0, 0.62, 0.56, desk);
for (let i = 0; i < 14; i++) add(new THREE.BoxGeometry(0.42, 0.07, 0.32), mat([0x7a2a2a, 0x2a3a5a, 0x3a5a3a, 0x8a6a3a][i % 4], 0.8), -0.85 + (i > 6 ? 0.5 : 0), 1.03 + (i % 7) * 0.075, -0.25, desk);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), mat(0x1a2a4a, 0.3), 0.7, 1.03, 0.1, desk); add(new THREE.CylinderGeometry(0.005, 0.005, 0.3, 4), mat(0xf4f0e0, 0.6), 0.72, 1.15, 0.08, desk).rotation.z = 0.3;
for (let i = 0; i < 3; i++) { const cab = group(3.2 + i * 0.01, 0, -3.3 + i * 1.3, of); add(new THREE.BoxGeometry(1.0, 2.2, 0.6), mat(0x6a5a3a, 0.7), 0, 1.1, 0, cab); for (let j = 0; j < 6; j++) add(new THREE.BoxGeometry(0.4, 0.12, 0.3), mat(0xf0e8d0, 0.9), -0.2 + 0.4 * (j % 2), 0.4 + Math.floor(j / 2) * 0.6, 0.18, cab); }
const fan = group(0, 3.6, 0.5, of); add(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), mat(0x3a2a1a, 0.5), 0, 0.2, 0, fan); add(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 16), mat(0x3a2a1a, 0.5), 0, 0, 0, fan);
const blades = group(0, -0.04, 0, fan); for (let i = 0; i < 4; i++) { const b = add(new THREE.BoxGeometry(0.9, 0.02, 0.16), woodM, 0.5, 0, 0, group(0, 0, 0, blades)); b.parent.rotation.y = i * Math.PI / 2; }
const rClerk = await cutout(ramanujan({ pose: 'stand' }), { h: 1.75, res: 1000, parent: of }); rClerk.position.set(0, 0, -0.9);
const shaft = add(new THREE.PlaneGeometry(1.6, 5), glowMat(HDR(0.25, 0.24, 0.2), 1), -2, 1.6, -2.2, of, false); shaft.rotation.set(-0.7, 0, 0);
// report card
const cardT = canvasTex(900, 1200, (g) => { g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, 900, 1200); g.strokeStyle = '#8a6a3a'; g.lineWidth = 10; g.strokeRect(20, 20, 860, 1160); g.fillStyle = '#2a2216'; g.textAlign = 'center'; g.font = '800 60px BalooD, BalooL, sans-serif'; g.fillText('कॉलेज परीक्षा', 450, 130); g.font = '700 40px BalooD, BalooL, sans-serif'; g.fillText('छात्र: एस. रामानुजन', 450, 200);
  g.textAlign = 'left'; g.font = '800 54px BalooD, BalooL, sans-serif'; ['अंग्रेज़ी', 'इतिहास', 'शरीर-विज्ञान', 'संस्कृत', 'गणित'].forEach((s, i) => { g.fillStyle = i === 4 ? '#1a6a2a' : '#2a2216'; g.fillText(s, 90, 340 + i * 170); g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, 370 + i * 170); g.lineTo(820, 370 + i * 170); g.stroke(); });
  g.fillStyle = '#1a6a2a'; g.font = '800 70px BalooD, BalooL, sans-serif'; g.fillText('★★★', 600, 1020); });
const card = group(0, 1.0, 0.15, of); add(new THREE.PlaneGeometry(0.6, 0.8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: cardT, roughness: 0.8, emissive: 0xffffff, emissiveMap: cardT, emissiveIntensity: 0.2 }), 0, 0.005, 0, card, false);
const stampT = canvasTex(400, 140, (g) => { g.strokeStyle = '#d81e1e'; g.lineWidth = 12; g.strokeRect(10, 10, 380, 120); g.fillStyle = '#d81e1e'; g.font = '900 86px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('फ़ेल', 200, 74); });
const stamps = [0, 1, 2, 3].map((i) => { const s = add(new THREE.PlaneGeometry(0.2, 0.07).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: stampT, transparent: true, depthWrite: false }), 0.17, 0.012, -0.2 + i * 0.113, card, false); s.rotation.y = 0.15 * (hash(i) - 0.5); return s; });

// ================================================================ SP: space — stars, black hole with accretion disk; Earth globe with the letter's flight
const starGeo = new THREE.BufferGeometry(), sp = [], sc = []; for (let i = 0; i < 5000; i++) { const u = hash(i * 1.7) * 2 - 1, a = hash(i * 3.1) * TAU, r = 1300, s = Math.sqrt(1 - u * u); sp.push(SP.x + r * s * Math.cos(a), SP.y + r * u, (SP.z + GL.z) / 2 + r * s * Math.sin(a)); const k = 0.6 + 0.8 * hash(i * 5); tc.setHSL(0.08 + 0.55 * hash(i * 9), 0.4, 0.75); sc.push(tc.r * k, tc.g * k, tc.b * k); }
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); starGeo.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false })));
const diskU = { t: { value: 0 } };
const diskM = new THREE.ShaderMaterial({ uniforms: diskU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform float t; varying vec3 vP; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){ float r = length(vP.xy), a = atan(vP.y, vP.x); float sw = n(vec2(a*6.0 + 40.0/r - t*1.6, r*0.25)) * 0.6 + n(vec2(a*14.0 - t*2.2 + 90.0/r, r*0.6)) * 0.4;
      float ring = smoothstep(26.0, 30.0, r) * (1.0 - smoothstep(55.0, 92.0, r)); float dop = 0.55 + 0.45 * sin(a + 0.6);
      vec3 c = mix(vec3(1.6,1.3,0.9), vec3(1.4,0.45,0.12), smoothstep(30.0, 80.0, r)); gl_FragColor = vec4(c * ring * (0.35 + 0.9 * sw) * dop * 1.3, 1.0); }` });
const bh = group(SP.x, SP.y, SP.z); const disk = add(new THREE.RingGeometry(26, 92, 160, 8), diskM, 0, 0, 0, bh, false); disk.rotation.x = -Math.PI / 2 + 0.22;
const arc = add(new THREE.RingGeometry(24, 38, 120, 2, 0, Math.PI), diskM, 0, 0, -2, bh, false); arc.rotation.z = 0;
add(new THREE.SphereGeometry(23, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }), 0, 0, 0, bh, false);
const photon = add(new THREE.TorusGeometry(24.2, 0.5, 8, 120), glowMat(HDR(2.4, 1.8, 1.0), 0.9), 0, 0, 0, bh, false);
const bhForm = [...Array(8)].map((_, i) => formPlane(i, 26));
// Earth
const earthT = new THREE.TextureLoader().load('img/earth.jpg'); earthT.colorSpace = THREE.SRGBColorSpace; earthT.anisotropy = 8;
const GR = 60, globe = group(GL.x, GL.y, GL.z); add(new THREE.SphereGeometry(GR, 128, 96), new THREE.MeshStandardMaterial({ map: earthT, roughness: 0.85, emissive: 0xffffff, emissiveMap: earthT, emissiveIntensity: 0.12 }), 0, 0, 0, globe, false);
const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(0.3, 0.6, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 })); atm.scale.setScalar(GR * 2.9); globe.add(atm);
const LL = (lat, lon, r = GR) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return V(Math.cos(a) * Math.cos(b) * r, Math.sin(a) * r, -Math.cos(a) * Math.sin(b) * r); };
const pIndia = LL(13.08, 80.27).normalize(), pUK = LL(52.2, 0.12).normalize();
const letterPos = (k) => { const q = new THREE.Quaternion().setFromUnitVectors(pIndia, pUK), q2 = new THREE.Quaternion().slerp(q, clamp(k)); return pIndia.clone().applyQuaternion(q2).multiplyScalar(GR * (1.02 + 0.22 * Math.sin(Math.PI * clamp(k)))).add(GL); };
const arcPts = [...Array(61)].map((_, i) => letterPos(i / 60)); const arcLine = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 120, 0.35, 8), glowMat(HDR(2.2, 1.6, 0.6), 0), 0, 0, 0, scene, false);
for (const [p, col] of [[pIndia, HDR(2.6, 1.6, 0.4)], [pUK, HDR(1.2, 1.8, 2.8)]]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.position.copy(p.clone().multiplyScalar(GR * 1.01).add(GL)); s.scale.setScalar(7); scene.add(s); }
const envT = canvasTex(600, 400, (g) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, 600, 400); g.strokeStyle = '#c8b890'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(300, 220); g.lineTo(600, 0); g.stroke(); g.fillStyle = '#c8281a'; g.beginPath(); g.arc(300, 220, 40, 0, TAU); g.fill();
  g.fillStyle = '#e8d8a8'; g.fillRect(470, 30, 100, 120); g.fillStyle = '#2a6a3a'; g.fillRect(480, 40, 80, 100); g.fillStyle = '#3a2a1a'; g.font = 'italic 34px serif'; g.fillText('Mr. G. H. Hardy', 60, 320); g.fillText('Trinity College, Cambridge', 60, 362); });
const envl = group(0, -999, 0); add(new THREE.BoxGeometry(6, 4, 0.25), new THREE.MeshStandardMaterial({ map: envT, roughness: 0.8, emissive: 0xffffff, emissiveMap: envT, emissiveIntensity: 0.4 }), 0, 0, 0, envl);
const envTrail = particles(80, HDR(1.6, 1.2, 0.5), 0.5); envTrail.p.material.map = dotTex;

// ================================================================ CB: Trinity College Great Court (day / snow): stone ranges, gate tower, fountain, lawns
const stoneT = canvasTex(1024, 512, (g) => { g.fillStyle = '#cbb894'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 8; i++) { const x = 30 + i * 125; g.fillStyle = '#3a3a44'; g.beginPath(); g.moveTo(x, 440); g.lineTo(x, 180); g.quadraticCurveTo(x + 40, 110, x + 80, 180); g.lineTo(x + 80, 440); g.fill(); g.strokeStyle = '#e8dcc0'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 40, 140); g.lineTo(x + 40, 440); g.moveTo(x, 300); g.lineTo(x + 80, 300); g.stroke(); }
  g.fillStyle = 'rgba(90,70,40,0.12)'; for (let i = 0; i < 400; i++) g.fillRect(1024 * hash(i), 512 * hash(i * 3), 40, 3); });
stoneT.wrapS = THREE.RepeatWrapping;
const stoneM = new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.85 }), stoneP = mat(0xc8b490, 0.85);
const cb = group(CB.x, 0, CB.z); const CS = 46;
for (const [x, z, ry] of [[0, -CS, 0], [0, CS, Math.PI], [-CS, 0, Math.PI / 2], [CS, 0, -Math.PI / 2]]) { const r = group(x, 0, z, cb); r.rotation.y = ry; const t2 = stoneT.clone(); t2.needsUpdate = true; t2.repeat.set(8, 1); t2.wrapS = THREE.RepeatWrapping;
  add(new THREE.BoxGeometry(92, 12, 10), [stoneP, stoneP, stoneP, stoneP, new THREE.MeshStandardMaterial({ map: t2, roughness: 0.85 }), stoneP], 0, 6, -5, r); }
const cren = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.9, 0.6), stoneP, 4 * 58); { let k = 0; for (let s = 0; s < 4; s++) for (let i = 0; i < 58; i++) { const u = -45 + i * 1.6, p = [V(u, 12.45, -CS + 0.3), V(u, 12.45, CS - 0.3), V(-CS + 0.3, 12.45, u), V(CS - 0.3, 12.45, u)][s]; m4.compose(p, Q0, V(1, 1, 1)); cren.setMatrixAt(k++, m4); } } cb.add(cren);
const gate = group(0, 0, CS - 4, cb); add(new THREE.BoxGeometry(14, 22, 9), stoneP, 0, 11, 0, gate); add(new THREE.PlaneGeometry(4.4, 7), mat(0x2a2218, 0.9), 0, 3.5, -4.52, gate, false);
for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { add(new THREE.CylinderGeometry(1.3, 1.3, 26, 8), stoneP, a * 7, 13, b * 4.5, gate); add(new THREE.ConeGeometry(1.4, 2.4, 8), stoneP, a * 7, 27.2, b * 4.5, gate); }
add(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.8 }), 0, 15, -4.52, gate, false).rotation.y = Math.PI;
const lawnM = new THREE.MeshStandardMaterial({ color: 0x4a8a3a, roughness: 0.95 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), lawnM, a * 22.5, 0.03, b * 22.5, cb, false).receiveShadow = true;
add(new THREE.PlaneGeometry(92, 92).rotateX(-Math.PI / 2), mat(0xb8a888, 1), 0, 0.015, 0, cb, false).receiveShadow = true;
const fount = group(0, 0, 0, cb); add(new THREE.CylinderGeometry(4.2, 4.4, 0.8, 8), stoneP, 0, 0.4, 0, fount); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(new THREE.CylinderGeometry(0.22, 0.25, 4, 10), stoneP, Math.cos(a) * 3.2, 2.8, Math.sin(a) * 3.2, fount); }
add(new THREE.CylinderGeometry(3.8, 3.8, 0.6, 8), stoneP, 0, 5.0, 0, fount); add(new THREE.LatheGeometry([[3.6, 0], [3.2, 1.2], [1.5, 2.6], [0.6, 3.6], [0.2, 4.4], [0, 4.6]].map(([r, y]) => new THREE.Vector2(r, y)), 8), stoneP, 0, 5.3, 0, fount);
add(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 1, roughness: 0.3, envMap: ENV }), 0, 10.1, 0, fount);
const bench = group(-9, 0, 12, cb); add(new THREE.BoxGeometry(2.4, 0.1, 0.6), woodM, 0, 0.5, 0, bench); add(new THREE.BoxGeometry(2.4, 0.5, 0.08), woodM, 0, 0.85, -0.3, bench); for (const a of [-1, 1]) add(new THREE.BoxGeometry(0.08, 0.5, 0.6), mat(0x2a2a2a, 0.5), a * 1.1, 0.25, 0, bench);
const snow = particles(2200, HDR(1, 1, 1.05), 0.07, { additive: false }); snow.p.material.map = dotTex;
const rCoat = await cutout(ramanujan({ pose: 'coat' }), { h: 1.72, res: 1000, parent: cb }); const rShawl = await cutout(ramanujan({ pose: 'shawl' }), { h: 1.25, res: 900, parent: cb }); rShawl.position.set(-9, 0.4, 12.28);
const hRead = await cutout(hardy({ pose: 'read' }), { h: 1.8, res: 1000, parent: cb }); hRead.position.set(6, 0, 10);
const frs = add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 1, roughness: 0.25, envMap: ENV, emissive: 0x3a2a00 }), 0, -999, 0, cb, false);
const frsT = canvasTex(256, 256, (g) => { g.fillStyle = '#c8962a'; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill(); g.fillStyle = '#5a3a0a'; g.font = '900 76px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRS', 128, 118); g.font = '700 30px serif'; g.fillText('1918', 128, 180); });
const frsFace = add(new THREE.CircleGeometry(0.48, 40), new THREE.MeshStandardMaterial({ map: frsT, metalness: 0.6, roughness: 0.3, emissive: 0xffffff, emissiveMap: frsT, emissiveIntensity: 0.25 }), 0, 0, 0.035, frs, false);

// ================================================================ TX: the nursing home street at dusk, the 1918 taxi with plate 1729 (BOLD)
const tx = group(TX.x, 0, TX.z); add(new THREE.PlaneGeometry(40, 60).rotateX(-Math.PI / 2), mat(0x4a4a4e, 0.7), 0, 0.02, 0, tx, false).receiveShadow = true;
const brickT = canvasTex(1024, 512, (g) => { g.fillStyle = '#8a3a2a'; g.fillRect(0, 0, 1024, 512); g.fillStyle = 'rgba(40,20,10,0.35)'; for (let y = 0; y < 512; y += 16) { g.fillRect(0, y, 1024, 2); for (let x = (y / 16 % 2) * 20; x < 1024; x += 40) g.fillRect(x, y, 2, 16); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = 60 + i * 160, y = 60 + j * 220; g.fillStyle = '#f0e8d8'; g.fillRect(x - 8, y - 8, 96, 156); g.fillStyle = j === 1 && (i === 1 || i === 4) ? '#ffcf7a' : '#2a3040'; g.fillRect(x, y, 80, 140); g.fillStyle = '#f0e8d8'; g.fillRect(x + 38, y, 4, 140); g.fillRect(x, y + 68, 80, 4); } });
brickT.wrapS = THREE.RepeatWrapping; brickT.repeat.set(2, 1);
add(new THREE.BoxGeometry(40, 14, 3), [stoneP, stoneP, stoneP, stoneP, new THREE.MeshStandardMaterial({ map: brickT, roughness: 0.9, emissive: 0xffffff, emissiveMap: brickT, emissiveIntensity: 0.05 }), stoneP], 0, 7, -10, tx);
const signT = canvasTex(1024, 160, (g) => { g.fillStyle = '#1e2a22'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#e8d8a0'; g.font = '700 84px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NURSING  HOME', 512, 84); });
add(new THREE.PlaneGeometry(8, 1.25), new THREE.MeshStandardMaterial({ map: signT, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.3 }), 0, 4.6, -8.45, tx, false); add(new THREE.BoxGeometry(1.8, 3.0, 0.2), mat(0x2a1a12, 0.6), 0, 1.5, -8.45, tx);
add(new THREE.BoxGeometry(40, 0.25, 3), stoneP, 0, 0.12, -7, tx);
for (const x of [-7, 7]) { add(new THREE.CylinderGeometry(0.08, 0.12, 4.2, 10), mat(0x1a1a1a, 0.5), x, 2.1, -5.2, tx); const lt = add(new THREE.BoxGeometry(0.45, 0.6, 0.45), new THREE.MeshBasicMaterial({ color: HDR(3, 2.2, 1.1) }), x, 4.5, -5.2, tx, false); const pl = new THREE.PointLight(0xffc070, 18, 16, 1.6); pl.position.set(x, 4.3, -5.2); tx.add(pl); }
const taxi = group(0, 0, 0, tx); const blk = new THREE.MeshPhysicalMaterial({ color: 0x15171c, roughness: 0.25, clearcoat: 1, envMap: ENV, envMapIntensity: 0.8 }), chrome = new THREE.MeshStandardMaterial({ color: 0xdadde2, metalness: 1, roughness: 0.15, envMap: ENV });
add(new THREE.BoxGeometry(1.7, 0.9, 2.2), blk, 0, 1.2, -0.3, taxi); add(new THREE.BoxGeometry(1.4, 0.75, 1.2), blk, 0, 1.0, 1.4, taxi); add(new THREE.BoxGeometry(1.75, 0.08, 2.4), blk, 0, 2.3, -0.4, taxi);
for (const a of [-1, 1]) for (const z of [-1.2, 0.6]) add(new THREE.BoxGeometry(0.06, 0.3, 0.06), blk, a * 0.82, 2.1, z, taxi);
add(new THREE.BoxGeometry(1.6, 0.5, 0.05), new THREE.MeshPhysicalMaterial({ color: 0x8aa0b0, roughness: 0.05, transmission: 0.2, transparent: true, opacity: 0.5 }), 0, 1.9, 0.9, taxi, false);
add(new THREE.BoxGeometry(1.2, 0.6, 0.08), chrome, 0, 1.05, 2.02, taxi); for (let i = 0; i < 8; i++) add(new THREE.BoxGeometry(0.02, 0.5, 0.02), mat(0x1a1a1a, 0.4), -0.5 + i * 0.14, 1.05, 2.07, taxi);
for (const a of [-1, 1]) { add(new THREE.CylinderGeometry(0.16, 0.13, 0.22, 16).rotateX(Math.PI / 2), chrome, a * 0.62, 1.55, 2.0, taxi); add(new THREE.CircleGeometry(0.13, 16), new THREE.MeshBasicMaterial({ color: HDR(2.6, 2.3, 1.6) }), a * 0.62, 1.55, 2.115, taxi, false); add(new THREE.BoxGeometry(0.25, 0.05, 3.0), blk, a * 0.98, 0.55, 0.2, taxi); }
const wheels = []; for (const [a, z] of [[-1, -1.1], [1, -1.1], [-1, 1.35], [1, 1.35]]) { const w = group(a * 0.85, 0.42, z, taxi); add(new THREE.TorusGeometry(0.36, 0.09, 10, 28).rotateY(Math.PI / 2), mat(0x111111, 0.8), 0, 0, 0, w); for (let i = 0; i < 12; i++) { const s = add(new THREE.BoxGeometry(0.02, 0.66, 0.03), mat(0xd8c8a0, 0.6), 0, 0, 0, w, false); s.rotation.x = i / 12 * Math.PI; } add(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12).rotateZ(Math.PI / 2), chrome, 0, 0, 0, w); wheels.push(w);
  const fd = add(new THREE.TorusGeometry(0.5, 0.06, 6, 20, Math.PI).rotateY(Math.PI / 2), blk, a * 0.85, 0.45, z, taxi, false); }
const plateT = canvasTex(512, 160, (g) => { g.fillStyle = '#111'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#eee'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 144); g.fillStyle = '#f4f4f4'; g.font = '900 112px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1729', 256, 86); });
for (const z of [2.1, -1.52]) { const p = add(new THREE.PlaneGeometry(0.72, 0.225), new THREE.MeshStandardMaterial({ map: plateT, emissive: 0xffffff, emissiveMap: plateT, emissiveIntensity: 0.55, roughness: 0.4 }), 0, 0.72, z, taxi, false); if (z < 0) p.rotation.y = Math.PI; }
const hStand = await cutout(hardy({ pose: 'stand' }), { h: 1.82, res: 1000, parent: tx }); hStand.position.set(-1.5, 0.25, -4.6);

// ================================================================ CU: 1729 as cubes — 1³ + 12³  and  9³ + 10³ (BOLD, instanced unit blocks)
const cu = group(CU.x, 0, CU.z); add(new THREE.CylinderGeometry(9, 9, 0.2, 64), new THREE.MeshPhysicalMaterial({ color: 0x12141c, roughness: 0.2, clearcoat: 1, envMap: ENV, envMapIntensity: 0.3 }), 0, 0.1, 0, cu);
add(new THREE.TorusGeometry(9, 0.05, 8, 120).rotateX(Math.PI / 2), glowMat(HDR(1.8, 1.4, 0.6), 0.8), 0, 0.2, 0, cu, false);
const BS = 0.25, BLK = [], cubeAt = (n, ox, oy, oz, col, t0, t1) => { for (let y = 0; y < n; y++) for (let i = 0; i < n * n; i++) { const x = i % n, z = Math.floor(i / n); BLK.push({ p: V(ox + (x - (n - 1) / 2) * BS, oy + (y + 0.5) * BS + 0.2, oz + (z - (n - 1) / 2) * BS), t: t0 + (t1 - t0) * (y + hash(i * 7.1 + y) * 0.9) / n, col }); } };
cubeAt(12, -2.1, 0, 0, 0x2f7fe0, 37.7, 39.5); cubeAt(1, -2.1, 3.0, 0, 0xffc21a, 39.6, 39.7); cubeAt(10, 2.1, 0, 0, 0xff7a1a, 39.8, 41.0); cubeAt(9, 2.1, 2.5, 0, 0x2fb07a, 41.0, 41.9);
const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(BS * 0.92, BS * 0.92, BS * 0.92), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.1, envMap: ENV, envMapIntensity: 0.4 }), BLK.length);
BLK.forEach((b, i) => { blocks.setColorAt(i, tc.set(b.col)); }); blocks.castShadow = true; blocks.frustumCulled = false; cu.add(blocks);
const cuKey = new THREE.SpotLight(0xffffff, 260, 40, 0.55, 0.5, 1.4); cuKey.position.set(4, 12, 9); cuKey.target.position.set(0, 2, 0); cuKey.castShadow = true; cu.add(cuKey, cuKey.target);
const cuRim = new THREE.PointLight(0x8ab0ff, 60, 30, 1.6); cuRim.position.set(-5, 6, -6); cu.add(cuRim);
const rIdea = await cutout(ramanujan({ pose: 'idea' }), { h: 1.4, res: 900, parent: cu }); rIdea.position.set(-0.2, 0.2, 3.8);
let blkState = -1; function placeBlocks(t) { const live = t > 37.5 && t < 42.5; if (!live && blkState === 0) return; blkState = live ? 1 : 0;
  BLK.forEach((b, i) => { const k = live ? easeOut(clamp((t - b.t) / 0.35)) : 0, s = Math.max(0.0001, k); m4.compose(V(b.p.x, b.p.y + 5 * (1 - k), b.p.z), Q0, V(s, s, s)); blocks.setMatrixAt(i, m4); }); blocks.instanceMatrix.needsUpdate = true; }
placeBlocks(0);
const eqT = canvasTex(1024, 180, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 1024, 180); g.font = '900 120px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd24a'; g.shadowColor = 'rgba(255,190,60,0.9)'; g.shadowBlur = 24; g.fillText('= 1729 =', 512, 96); });
const eq = add(new THREE.PlaneGeometry(4.2, 0.74), glowMat(HDR(1.5, 1.3, 0.8), 0, eqT), 0, 5.6, 0, cu, false);

// ================================================================ photos
const PH = { ram: await img('img/ramanujan.jpg'), hardy: await img('img/hardy.jpg'), camb: await img('img/cambridge.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth, ih = im.naturalHeight, h = w * ih / iw, b = Math.max(14, w * 0.04), ch2 = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch2 + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}

// ================================================================ cameras + light
const NIGHTR = { e: -14, az: 2.6, sun: 0.5, sunCol: '#8aa0ff', ambI: 0.28, amb: '#6a70a0', fog: 0.0008, fogCol: '#070a14', exposure: 1.35, dof: 0.8 };
const DAY = { e: 32, az: 0.7, sun: 2.8, ambI: 0.7, fog: 0.0015, exposure: 1.0, dof: 0.6 };
const OFFD = { e: 40, az: 2.8, sun: 2.0, ambI: 0.9, amb: '#fff0d8', fog: 0.0005, exposure: 1.05, dof: 0.8 };
const SPACE = { sky: false, e: 14, az: 1.3, sun: 3.0, sunCol: '#fff6e8', ambI: 0.06, amb: '#203040', fog: 0.00001, fogCol: '#000000', exposure: 1.0, dof: 0.2 };
const CAMB = { e: 24, az: 0.6, sun: 2.2, sunCol: '#fff0e0', ambI: 0.75, amb: '#d8dce8', fog: 0.0016, exposure: 1.0, dof: 0.6 };
const SNOW = { e: 10, az: 0.6, sun: 0.7, sunCol: '#d8e0ff', ambI: 1.0, amb: '#c8d4e8', fog: 0.012, fogCol: '#b8c0cc', exposure: 1.1, dof: 0.6 };
const DUSKL = { e: 1, az: 0.9, sun: 1.2, sunCol: '#ff9a60', ambI: 0.55, amb: '#a0a8d0', fog: 0.004, fogCol: '#4a4a6a', exposure: 1.2, dof: 0.6 };
const CUBEN = { e: -14, az: 2.2, sun: 0.4, ambI: 0.45, amb: '#6a70a0', fog: 0.0008, fogCol: '#070a14', exposure: 1.2, dof: 0.4 };
const H_ = (x, y, z) => HM.clone().add(V(x, y, z)), C_ = (x, y, z) => CB.clone().add(V(x, y, z)), T_ = (x, y, z) => TX.clone().add(V(x, y, z)), U_ = (x, y, z) => CU.clone().add(V(x, y, z)), O_ = (x, y, z) => OF.clone().add(V(x, y, z));
const KEYS = [
  // hook: asleep, formulas rise out of the window
  [0, 0, H_(-0.85, 0.5, 1.45), H_(-1.0, 0.3, 0.4), 42, NIGHTR], [0.04, 2.36, H_(0.0, 1.25, 3.0), H_(0.3, 1.0, -1), 46, NIGHTR],
  // black hole
  [2.4, 2.4, SP.clone().add(V(40, 70, 230)), SP.clone().add(V(0, 0, 0)), 40, SPACE], [2.44, 4.66, SP.clone().add(V(20, 40, 160)), SP.clone().add(V(0, 0, 0)), 42, SPACE],
  // Kumbakonam street
  [4.7, 4.7, KS.clone().add(V(2, 1.6, 9)), KS.clone().add(V(-1, 3, -20)), 44, DAY], [4.74, 7.48, KS.clone().add(V(1.2, 1.3, 5.6)), KS.clone().add(V(-1, 2.6, -20)), 44, DAY],
  // report card, then the clerk
  [7.52, 7.52, O_(0.0, 2.6, 0.4), O_(0.0, 1.0, 0.12), 40, OFFD], [7.56, 9.7, O_(0.0, 2.4, 0.36), O_(0.0, 1.0, 0.12), 40, OFFD],
  [9.74, 9.74, O_(1.0, 1.8, 3.4), O_(0, 1.35, -0.6), 42, OFFD], [9.78, 12.34, O_(0.6, 1.7, 2.7), O_(0, 1.35, -0.6), 42, OFFD],
  // slate at night
  [12.38, 12.38, H_(0.5, 1.35, 3.3), H_(-0.6, 0.65, 0.5), 42, NIGHTR], [12.42, 16.86, H_(0.2, 1.25, 2.85), H_(-0.6, 0.62, 0.6), 42, NIGHTR],
  // the letter across the globe
  [16.9, 16.9, GL.clone().add(pIndia.clone().lerp(pUK, 0.2).normalize().multiplyScalar(170)).add(V(0, -10, 0)), GL.clone().add(pIndia.clone().multiplyScalar(40)), 40, SPACE],
  [16.94, 22.98, GL.clone().add(pIndia.clone().lerp(pUK, 0.7).normalize().multiplyScalar(175)).add(V(0, 20, 0)), GL.clone().add(pUK.clone().multiplyScalar(40)), 42, SPACE],
  // Hardy reads it
  [23.02, 23.02, C_(7.2, 1.7, 14.2), C_(6, 1.5, 10), 40, CAMB], [23.06, 25.74, C_(6.6, 1.6, 13.0), C_(6, 1.5, 10), 40, CAMB],
  // Cambridge: Great Court
  [25.78, 25.78, C_(-4, 4, 40), C_(0, 6, -10), 50, CAMB], [25.82, 29.46, C_(-1.5, 2.4, 28), C_(0.5, 3.6, 0), 48, CAMB],
  // ill, alone in the snow
  [29.5, 29.5, C_(-8.6, 1.0, 14.6), C_(-9, 0.85, 12.1), 40, SNOW], [29.54, 32.56, C_(-8.2, 2.6, 19.5), C_(-9, 0.8, 12.1), 42, SNOW],
  // the taxi
  [32.6, 32.6, T_(5, 1.6, 9), T_(0, 1.0, -2), 44, DUSKL], [32.64, 34.2, T_(3.5, 1.3, 7), T_(0, 0.9, -1.5), 44, DUSKL],
  [34.24, 34.24, T_(0.4, 0.9, 1.5), T_(0, 0.72, -1.1), 36, DUSKL], [34.28, 34.9, T_(0.35, 0.88, 1.2), T_(0, 0.72, -1.1), 36, DUSKL], [34.94, 34.94, T_(-4.0, 1.5, 1.2), T_(-1.3, 1.1, -4.4), 42, DUSKL], [34.98, 36.86, T_(-3.4, 1.45, 0.6), T_(-1.3, 1.1, -4.4), 42, DUSKL],
  // 1729 as cubes
  [36.9, 36.9, U_(0.6, 1.2, 6.6), U_(-0.2, 0.9, 3.8), 40, CUBEN], [36.94, 37.7, U_(0.4, 1.3, 6.9), U_(-0.2, 0.9, 3.8), 40, CUBEN],
  [37.74, 42.32, U_(0.3, 3.2, 11.2), U_(0, 2.4, 0), 48, CUBEN],
  // gone at 32 — the lamp
  [42.36, 42.36, H_(1.6, 1.3, 2.6), H_(0.6, 0.9, 0.0), 40, NIGHTR], [42.4, 44.82, H_(1.3, 1.2, 2.1), H_(0.6, 0.9, 0.0), 40, NIGHTR],
  // notebooks, formulas to the stars
  [44.86, 44.86, H_(-0.4, 1.4, 2.2), H_(-0.7, 0.2, 0.5), 42, NIGHTR], [44.9, 49.4, H_(0.6, 1.6, 3.4), H_(0.9, 2.2, -2), 46, NIGHTR]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [[8.0, 0.004], [8.3, 0.004], [8.6, 0.004], [8.9, 0.004], [33.9, 0.004]],
  titles: [[-1, 2.36, 'सपनों में देखे फ़ॉर्मूले…', 88, '#ffd24a', 300], [2.42, 4.66, '100 साल बाद भी काम के!', 86, '#ffffff', 300, 'आज ब्लैक होल की रिसर्च तक में'],
    [4.8, 7.45, 'श्रीनिवास रामानुजन', 96, '#ffd24a', 300, 'कुंभकोणम, तमिलनाडु'], [7.6, 9.7, 'गणित छोड़… हर विषय में फ़ेल', 80, '#ff6a4a', 300], [9.8, 12.3, 'क्लर्क की नौकरी', 92, '#ffffff', 300, '₹30 महीना, मद्रास'],
    [12.5, 16.8, 'रात-रात भर… स्लेट पर', 88, '#ffd24a', 300, 'ऐसे सूत्र, जो किताबों में नहीं थे'], [17.0, 22.9, '1913: हार्डी को चिट्ठी', 88, '#ffffff', 300, '100 से ज़्यादा सूत्र, मद्रास → कैम्ब्रिज'],
    [23.1, 25.7, '"असाधारण प्रतिभा!"', 96, '#ffd24a', 300, '— जी. एच. हार्डी'], [25.9, 29.4, 'कैम्ब्रिज → रॉयल सोसाइटी', 80, '#ffffff', 300, 'फ़ेलो (FRS), 1918'],
    [29.6, 32.5, 'ठंड… अकेलापन… बीमारी', 84, '#cfe0ff', 300], [32.7, 36.8, 'टैक्सी नंबर 1729', 96, '#ffd24a', 300, '"बड़ा उबाऊ नंबर"'],
    [37.0, 42.3, '1729 = 1³ + 12³ = 9³ + 10³', 70, '#ffd24a', 300, 'दो घनों का जोड़, दो तरीक़ों से: सबसे छोटा नंबर'], [42.5, 44.8, 'सिर्फ़ 32 साल…', 100, '#ffffff', 300, '1887 – 1920'],
    [45.0, 999, 'उनकी नोटबुक्स…', 92, '#ffd24a', 300, 'आज भी रास्ता दिखा रही हैं']],
  pills: [], labels: [[38.4, 42.3, '1³ + 12³', U_(-2.1, 3.6, 0), 0, -110, '#8ac0ff'], [40.4, 42.3, '9³ + 10³', U_(2.1, 5.0, 0), 0, -110, '#9af0b0']],
  overlay: (g, t) => {
    const card = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), o = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - o), w * kk, rot + 0.02 * Math.sin(t), o, cap); };
    card(PH.ram, 5.7, 7.48, 540, 1180, 400, -0.03, 'श्रीनिवास रामानुजन (असली तस्वीर)');
    card(PH.hardy, 23.5, 25.74, 760, 1220, 300, 0.04, 'जी. एच. हार्डी (असली)');
    card(PH.camb, 27.0, 29.46, 400, 1300, 560, -0.02, 'कैम्ब्रिज में रामानुजन, बीच में (असली)');
    card(PH.ram, 46.2, 49.4, 540, 1200, 440, 0.025, 'श्रीनिवास रामानुजन, 1887–1920 (असली)');
  } });
const { on } = F;

// ================================================================ animation
on((t) => {
  // room: who is there, lamp, slate, notebooks, dream formulas
  const inRoom = t < 2.4 || (t >= 12.38 && t < 16.9) || t >= 42.36;
  rSleep.visible = t < 2.4; rSit.visible = t >= 12.38 && t < 16.9; slate.visible = t >= 12.38 && t < 16.9 || t >= 42.36; shawlFold.visible = t >= 42.36; books.forEach((b) => (b.visible = t >= 44.86));
  if (t >= 42.36) { slate.position.set(-0.9, 0.06, 0.1); slate.rotation.set(-Math.PI / 2 + 0.1, 0, 0.3); } else { slate.position.set(-0.6, 0.5, 1.05); slate.rotation.set(-0.55, 0, 0); }
  drawSlate(t < 12.38 ? 0 : t >= 42.36 ? 5 : Math.min(5, Math.floor((t - 12.7) / 0.8) + 1));
  const fl = t >= 42.36 && t < 44.86 ? 1 - smooth(seg(t, 43.0, 44.6)) : 1, fk = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3);
  flames.forEach((f, i) => { f.scale.set(0.09 * fl, (0.16 + 0.03 * Math.sin(t * 13 + i)) * fl, 1); f.visible = fl > 0.02; }); lampGlow.material.opacity = fl * fk; lampL.intensity = (inRoom ? 9 : 0) * Math.max(fl, t >= 44.86 ? 0.6 : 0) * fk;
  for (let i = 0; i < dust.n; i++) { const k = (t * 0.03 + hash(i)) % 1; dust.pos.set(inRoom ? [HM.x - 2 + 4 * hash(i * 3), 0.3 + 2.6 * k, HM.z - 2 + 3.5 * hash(i * 5)] : [0, -999, 0], i * 3); } dust.geo.attributes.position.needsUpdate = true;
  dreamF.forEach((m, i) => { const dream = t < 2.4 ? (t + 0.3 - i * 0.25) / 3.0 : t >= 44.86 ? (t - 44.9 - i * 0.35) / 4.2 : -1, on2 = dream > 0 && dream < 1;
    if (!on2) { m.position.y = -999; return; } m.position.copy(dreamPath(i, dream)); m.lookAt(m.position.clone().add(V(0.3, 0, 1))); m.material.opacity = smooth(seg(dream, 0, 0.12)) * (1 - smooth(seg(dream, 0.85, 1))); m.scale.setScalar(0.8 + 1.4 * dream); });
  books.forEach((b, i) => { b.children.slice(1).forEach((p) => { p.material.emissiveIntensity = 0.25 + 0.35 * smooth(seg(t, 45.2 + i * 0.3, 46.2 + i * 0.3)); }); });
  // black hole: disk swirl, formulas spiral in
  diskU.t.value = t; arc.lookAt(F.camera ? F.camera.position : SP.clone().add(V(0, 0, 100))); arc.rotation.z = 0;
  bhForm.forEach((m, i) => { const on2 = t > 2.3 && t < 4.8; if (!on2) { m.position.y = -999; return; } const k = clamp((t - 2.3) / 2.6 + i * 0.09), a = i * 0.8 + k * 5, r = 150 * (1 - k) + 26; m.position.set(SP.x + Math.cos(a) * r, SP.y + 10 * (1 - k) * Math.sin(i), SP.z + Math.sin(a) * r * 0.5 + 20); m.lookAt(SP.clone().add(V(20, 40, 160))); m.material.opacity = (1 - smooth(seg(k, 0.75, 1))) * smooth(seg(t, 2.3, 2.7)); m.scale.setScalar(0.4 + 0.6 * (1 - k)); });
  // the letter
  const lk = smooth(seg(t, 17.3, 22.6)); arcLine.material.opacity = t > 16.9 && t < 23 ? 0.55 * smooth(seg(t, 17.3, 17.8)) : 0;
  if (t > 16.9 && t < 23) { const p = letterPos(lk), p2 = letterPos(Math.min(1, lk + 0.01)); envl.position.copy(p); envl.lookAt(p2); envl.rotateY(Math.PI / 2); envl.rotateZ(0.15 * Math.sin(t * 3)); envl.scale.setScalar(1); } else envl.position.y = -999;
  for (let i = 0; i < envTrail.n; i++) { const q = letterPos(Math.max(0, lk - i * 0.004)); envTrail.pos.set(t > 17.3 && t < 23 ? [q.x, q.y, q.z] : [0, -999, 0], i * 3); } envTrail.geo.attributes.position.needsUpdate = true;
  // street: the boy walks to school
  boy.position.set(KS.x - 1.0 + 0.0 * t, 0.04 * Math.abs(Math.sin(t * 7)), KS.z - 1.2 * (t - 4.7)); boy.visible = t >= 4.7 && t < 7.52;
  // office: fan, stamps, clerk
  blades.rotation.y = t * 6; card.visible = t >= 7.52 && t < 9.74; rClerk.visible = t >= 9.74 && t < 12.38;
  stamps.forEach((s, i) => { const k = backOut(seg(t, 7.9 + i * 0.3, 8.05 + i * 0.3), 2.0); s.visible = k > 0.01; s.scale.setScalar(Math.max(0.001, k * (1 + 0.8 * (1 - k)))); });
  // Cambridge: Ramanujan arrives, Hardy reads, FRS medal, snow
  hRead.visible = t >= 23.02 && t < 25.78; rCoat.visible = t >= 25.78 && t < 29.5; rCoat.position.set(0.9, 0.04 * Math.abs(Math.sin(t * 6)), 12 + 1.7 * (t - 25.78)); rShawl.visible = t >= 29.5 && t < 32.6;
  const fr = backOut(seg(t, 27.6, 28.1), 1.8); frs.visible = t >= 27.6 && t < 29.5; frs.position.set(rCoat.position.x, 2.35 + 0.05 * Math.sin(t * 3), rCoat.position.z + 0.2); frs.scale.setScalar(Math.max(0.001, fr)); frs.rotation.y = 0.4 * Math.sin(t * 2);
  const snowy = t >= 29.5 && t < 32.6; lawnM.color.set(snowy ? 0xe8eef4 : 0x4a8a3a);
  for (let i = 0; i < snow.n; i++) { const k = (t * 0.12 + hash(i)) % 1; snow.pos.set(snowy ? [CB.x - 9 + (hash(i * 3) - 0.5) * 24 + 0.4 * Math.sin(t + i), 8 * (1 - k), CB.z + 14 + (hash(i * 5) - 0.5) * 20] : [0, -999, 0], i * 3); } snow.geo.attributes.position.needsUpdate = true;
  // taxi drives in, stops; Hardy steps out
  const dk = easeOut(clamp((t - 32.6) / 1.5)); taxi.position.set(0, 0, -16 * (1 - dk) - 3.2); taxi.rotation.y = 0; wheels.forEach((w) => (w.rotation.x = -dk * 16)); hStand.visible = t >= 34.94 && t < 36.9; hStand.position.set(-1.6, 0.25, -5.0);
  // cubes
  placeBlocks(t); eq.material.opacity = smooth(seg(t, 41.9, 42.2)) * (t < 42.36 ? 1 : 0); rIdea.visible = t >= 36.9 && t < 42.36;
});
