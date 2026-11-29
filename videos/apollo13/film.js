// अपोलो 13 — "ह्यूस्टन, हमें प्रॉब्लम है" — KISSA DASTAK. 1 unit = 1 m. Sky scenes near origin: launch pad PAD, Pacific OC; indoor Mission Control MC, engineers' table JG; space SP (own black sky + stars).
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
const puffTex = (() => { const c = cv(256, 256), g = c.getContext('2d'); for (let i = 0; i < 26; i++) { const x = 128 + (hash(i) - 0.5) * 120, y = 128 + (hash(i * 3) - 0.5) * 120, r = 30 + 50 * hash(i * 5), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } return new THREE.CanvasTexture(c); })();
const PAD = V(-500, 0, 0), OC = V(500, 0, 0), MC = V(0, 0, 700), JG = V(0, 0, 900), SP = V(0, 0, 9000);
const metal = (c, r = 0.3) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.8, roughness: r, envMap: ENV, envMapIntensity: 0.45 });

// ================================================================ cut-outs
async function cutout(svgStr, { h = 1.7, border = 9, res = 900, parent = scene } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const st = cv(w, hh), s2 = st.getContext('2d'); for (let a = 0; a < 24; a++) s2.drawImage(im, o + Math.cos(a / 24 * TAU) * border, o + Math.sin(a / 24 * TAU) * border, iw * sc, ih * sc);
  s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh);
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(st, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, side: THREE.DoubleSide }));
  const grp = new THREE.Group(); grp.add(m); parent.add(grp); return grp;
}
const svg = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`;
const face = (cx, cy, s, skin, hair, glasses = false) => `<ellipse cx="${cx}" cy="${cy}" rx="${66 * s}" ry="${74 * s}" fill="${skin}" stroke="#26160c" stroke-width="8"/><path d="M${cx - 68 * s} ${cy - 8 * s} Q${cx - 60 * s} ${cy - 84 * s} ${cx} ${cy - 84 * s} Q${cx + 60 * s} ${cy - 84 * s} ${cx + 68 * s} ${cy - 8 * s} Q${cx + 40 * s} ${cy - 50 * s} ${cx - 68 * s} ${cy - 8 * s} Z" fill="${hair}"/>
  <circle cx="${cx - 22 * s}" cy="${cy}" r="${7 * s}" fill="#2a1a0c"/><circle cx="${cx + 22 * s}" cy="${cy}" r="${7 * s}" fill="#2a1a0c"/>${glasses ? `<circle cx="${cx - 22 * s}" cy="${cy}" r="${20 * s}" fill="none" stroke="#111" stroke-width="6"/><circle cx="${cx + 22 * s}" cy="${cy}" r="${20 * s}" fill="none" stroke="#111" stroke-width="6"/>` : ''}
  <path d="M${cx - 18 * s} ${cy + 34 * s} Q${cx} ${cy + 46 * s} ${cx + 18 * s} ${cy + 34 * s}" fill="none" stroke="#7a1e24" stroke-width="6" stroke-linecap="round"/>`;
const astroSVG = (band) => svg(440, 1000, `<path d="M110 360 Q220 320 330 360 L350 700 L90 700 Z" fill="#f2f2f0" stroke="#26160c" stroke-width="9"/><rect x="150" y="420" width="140" height="80" rx="10" fill="#dcdcd6" stroke="#26160c" stroke-width="6"/><rect x="160" y="430" width="40" height="18" fill="${band}"/>
  <path d="M100 700 L110 960 L200 960 L215 720 Z M340 700 L330 960 L240 960 L225 720 Z" fill="#f2f2f0" stroke="#26160c" stroke-width="9"/><path d="M100 380 Q50 520 80 640 L130 630 Q110 520 150 410 Z M340 380 Q390 520 360 640 L310 630 Q330 520 290 410 Z" fill="#f2f2f0" stroke="#26160c" stroke-width="8"/>
  <circle cx="220" cy="210" r="150" fill="rgba(180,220,255,0.35)" stroke="#26160c" stroke-width="9"/>${face(220, 220, 1.0, '#e8c098', '#6a4a2a')}<rect x="80" y="${700 - 20}" width="30" height="20" fill="${band}"/>`);
const deskSVG = (shirt, glasses) => svg(400, 520, `<path d="M70 300 Q200 250 330 300 L350 520 L50 520 Z" fill="${shirt}" stroke="#26160c" stroke-width="9"/><path d="M190 300 L200 420 L210 300 Z" fill="#1a2a5a"/><rect x="175" y="230" width="50" height="60" fill="#e8c098" stroke="#26160c" stroke-width="7"/>${face(200, 160, 1.0, '#e8c098', '#3a2a1c', glasses)}
  <path d="M130 120 Q200 40 270 120" fill="none" stroke="#222" stroke-width="10"/><circle cx="128" cy="160" r="16" fill="#222"/><path d="M128 176 Q140 220 170 226" stroke="#222" stroke-width="5" fill="none"/>`);
const engSVG = svg(440, 1240, `<path d="M120 380 Q220 340 320 380 L340 820 L100 820 Z" fill="#f4f4f2" stroke="#26160c" stroke-width="9"/><path d="M210 390 L220 620 L230 390 Z" fill="#1a3a7a"/><path d="M110 820 L120 1200 L200 1200 L215 840 Z M330 820 L320 1200 L240 1200 L225 840 Z" fill="#3a3e46" stroke="#26160c" stroke-width="9"/>
  <path d="M120 400 Q60 520 110 640 L150 620 Q120 520 160 430 Z M320 400 Q400 480 380 560 L340 560 Q340 500 290 440 Z" fill="#f4f4f2" stroke="#26160c" stroke-width="8"/><rect x="195" y="300" width="50" height="60" fill="#e8c098" stroke="#26160c" stroke-width="7"/>${face(220, 230, 1.1, '#e8c098', '#2a2018', true)}`);

// ================================================================ LAUNCH PAD + SATURN V (sky scene)
add(new THREE.CircleGeometry(420, 64).rotateX(-Math.PI / 2), mat(0xc8b890, 0.95), PAD.x, 0.02, PAD.z, scene, false).receiveShadow = true;
add(new THREE.CylinderGeometry(30, 34, 6, 32), mat(0x9a9890, 0.85), PAD.x, 3, PAD.z);
const seaM = new THREE.MeshPhysicalMaterial({ color: 0x1a6a8a, roughness: 0.15, clearcoat: 0.6, envMap: ENV, envMapIntensity: 0.3 });
add(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), seaM, 0, -0.4, 0, scene, false).receiveShadow = true;
const towerM = mat(0xb83a2a, 0.6, 0.3); const TW = group(PAD.x - 18, 6, PAD.z);
for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) add(new THREE.BoxGeometry(0.6, 120, 0.6), towerM, x, 60, z, TW);
for (let y = 4; y < 120; y += 6) { add(new THREE.BoxGeometry(6.6, 0.3, 0.3), towerM, 0, y, -3, TW, false); add(new THREE.BoxGeometry(6.6, 0.3, 0.3), towerM, 0, y, 3, TW, false); add(new THREE.BoxGeometry(0.3, 0.3, 6.6), towerM, -3, y, 0, TW, false); add(new THREE.BoxGeometry(0.3, 0.3, 6.6), towerM, 3, y, 0, TW, false); }
const arms = [20, 50, 75, 100].map((y) => add(new THREE.BoxGeometry(12, 1.2, 1.6), towerM, 9, y, 0, TW, false));
const saturn = group(PAD.x, 6, PAD.z);
const rollTex = (() => { const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#121214'; g.fillRect(0, 0, 128, 128); g.fillRect(256, 0, 128, 128); g.fillRect(128, 384, 128, 128); g.fillRect(384, 384, 128, 128); g.font = '900 64px sans-serif'; g.save(); g.translate(170, 140); g.rotate(Math.PI / 2); g.fillStyle = '#121214'; g.fillText('USA', 0, 0); g.restore(); return tex(c); })();
const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.5 });
add(new THREE.CylinderGeometry(5, 5, 42, 48), new THREE.MeshStandardMaterial({ map: rollTex, roughness: 0.5 }), 0, 21, 0, saturn);
add(new THREE.CylinderGeometry(5, 5, 25, 48), white, 0, 54.5, 0, saturn); add(new THREE.CylinderGeometry(5.02, 5.02, 1.2, 48), basic(0x18181a), 0, 42.5, 0, saturn, false);
add(new THREE.CylinderGeometry(3.3, 5, 6, 48), white, 0, 70, 0, saturn); add(new THREE.CylinderGeometry(3.3, 3.3, 18, 48), white, 0, 82, 0, saturn); add(new THREE.CylinderGeometry(3.32, 3.32, 3, 48), basic(0x18181a), 0, 74.5, 0, saturn, false);
add(new THREE.CylinderGeometry(2, 3.3, 9, 48), metal(0xc8ccd2, 0.4), 0, 95.5, 0, saturn); add(new THREE.CylinderGeometry(2, 2, 4, 32), white, 0, 102, 0, saturn); add(new THREE.ConeGeometry(2, 3.5, 32), metal(0xdfe2e6, 0.25), 0, 105.7, 0, saturn);
add(new THREE.CylinderGeometry(0.3, 0.6, 9, 8), mat(0xc8281a, 0.5), 0, 112, 0, saturn); for (const s of [0, 1, 2, 3]) add(new THREE.BoxGeometry(0.8, 0.3, 4.2), mat(0x1a1a1a, 0.6), 0, 3 + 0, 0, saturn, false).rotation.y = s * Math.PI / 4;
for (const [x, z] of [[0, 0], [2.6, 2.6], [-2.6, 2.6], [2.6, -2.6], [-2.6, -2.6]]) add(new THREE.CylinderGeometry(0.9, 1.9, 5.5, 20), mat(0x2a2c30, 0.4, 0.6), x, -2.2, z, saturn);
for (const a of [0, 1, 2, 3]) { const f = add(new THREE.BoxGeometry(0.3, 6, 3.5), mat(0xf4f4f2, 0.5), Math.cos(a * Math.PI / 2 + Math.PI / 4) * 5.5, 3, Math.sin(a * Math.PI / 2 + Math.PI / 4) * 5.5, saturn); f.rotation.y = -(a * Math.PI / 2 + Math.PI / 4); }
const fire = particles(700, HDR(3.2, 1.8, 0.6), 2.6); fire.p.material.map = dotTex;
const smoke = particles(420, new THREE.Color(0.82, 0.8, 0.78), 22, { additive: false, opacity: 0.6 }); smoke.p.material.map = puffTex;

// ================================================================ PACIFIC (re-entry, chutes, splashdown)
const cmM = metal(0xdfe2e6, 0.22);
const cm2 = group(OC.x, 0, OC.z); add(new THREE.ConeGeometry(1.95, 3.2, 48), cmM, 0, 1.6, 0, cm2); add(new THREE.CylinderGeometry(1.97, 1.97, 0.35, 48), mat(0x8a6a3a, 0.6), 0, 0.1, 0, cm2);
const collar = add(new THREE.TorusGeometry(2.1, 0.32, 12, 40).rotateX(Math.PI / 2), mat(0xff7a1a, 0.6), 0, 0.3, 0, cm2, false);
const plasma = add(new THREE.SphereGeometry(2.6, 32, 16), new THREE.MeshBasicMaterial({ color: HDR(3, 1.2, 0.3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, -0.6, 0, cm2, false); plasma.scale.set(1, 0.6, 1);
const trail = particles(300, HDR(3, 1.4, 0.4), 1.2); trail.p.material.map = dotTex;
const gores = (() => { const c = cv(1024, 256), g = c.getContext('2d'); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff6a1a'; g.fillRect(i * 64, 0, 64, 256); } return tex(c); })();
const chuteM = new THREE.MeshStandardMaterial({ map: gores, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: gores, emissiveIntensity: 0.12 });
const chutes = [-1, 0, 1].map((k) => { const g2 = group(0, 0, 0, cm2); g2.position.set(k * 9, 26, k === 0 ? -5 : 2); add(new THREE.SphereGeometry(7.5, 40, 12, 0, TAU, 0, Math.PI * 0.42).scale(1, 0.55, 1), chuteM, 0, 0, 0, g2, false);
  const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 7.5 * Math.sin(Math.PI * 0.42); pts.push(V(Math.cos(a) * r, 7.5 * 0.55 * Math.cos(Math.PI * 0.42), Math.sin(a) * r), V(-k * 9 * 1, -26 + 3.2, (k === 0 ? 5 : -2))); } g2.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xdddddd }))); return g2; });
const splashP = particles(260, HDR(1.6, 1.7, 1.8), 1.4, { additive: false, opacity: 0.8 }); splashP.p.material.map = dotTex;

// ================================================================ MISSION CONTROL (indoor)
const mc = group(MC.x, 0, MC.z);
add(new THREE.BoxGeometry(30, 9, 30), new THREE.MeshStandardMaterial({ color: 0x1a2232, side: THREE.BackSide, roughness: 0.9 }), 0, 4.5, 0, mc, false);
const bigC = cv(1024, 512), bg = bigC.getContext('2d'); bg.fillStyle = '#04101c'; bg.fillRect(0, 0, 1024, 512); bg.strokeStyle = '#5dff8a'; bg.lineWidth = 6; bg.beginPath(); bg.arc(200, 280, 60, 0, 7); bg.stroke(); bg.beginPath(); bg.arc(820, 230, 34, 0, 7); bg.stroke();
bg.strokeStyle = '#ffd24a'; bg.setLineDash([16, 12]); bg.beginPath(); bg.moveTo(250, 260); bg.bezierCurveTo(500, 120, 760, 120, 860, 220); bg.bezierCurveTo(900, 300, 760, 360, 520, 330); bg.lineTo(260, 300); bg.stroke(); bg.setLineDash([]); bg.fillStyle = '#5dff8a'; bg.font = '700 40px sans-serif'; bg.fillText('APOLLO 13', 40, 60);
add(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: tex(bigC), color: HDR(1.3, 1.3, 1.3) }), 0, 5, -14.8, mc, false);
const scrC = cv(128, 96), sg = scrC.getContext('2d'); sg.fillStyle = '#062a12'; sg.fillRect(0, 0, 128, 96); sg.fillStyle = '#5dff8a'; for (let y = 10; y < 90; y += 12) sg.fillRect(8, y, 40 + 70 * hash(y), 5); const scrT = tex(scrC);
const ctrl = []; for (let row = 0; row < 4; row++) for (let i = -3; i <= 3; i++) { const x = i * 3.2, z = -8 + row * 4, y = row * 0.5;
  add(new THREE.BoxGeometry(3.0, 1.0, 1.1), mat(0x8a9098, 0.6), x, 0.5 + y, z, mc); add(new THREE.BoxGeometry(2.8, 0.7, 0.4), mat(0x5a6068, 0.6), x, 1.35 + y, z - 0.35, mc, false); add(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshBasicMaterial({ map: scrT }), x - 0.6, 1.35 + y, z - 0.14, mc, false).rotation.y = Math.PI;
  add(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshBasicMaterial({ map: scrT }), x + 0.6, 1.35 + y, z - 0.14, mc, false).rotation.y = Math.PI; if (row < 4) add(new THREE.BoxGeometry(3.0, y + 0.01, 4), mat(0x2a3040, 0.9), x, y / 2, z + 1.5, mc, false); }
const ctrlTex = []; for (let i = 0; i < 4; i++) ctrlTex.push(await cutout(deskSVG(['#f4f4f2', '#e8eef8', '#f8f0e0', '#eef4ee'][i], i % 2 === 1), { h: 0.95, res: 420, parent: mc })); ctrlTex.forEach((c) => (c.visible = false));
for (let row = 0; row < 4; row++) for (let i = -3; i <= 3; i++) { if (hash(row * 9 + i) < 0.3) continue; const g2 = ctrlTex[(row * 7 + i + 8) % 4].clone(); g2.visible = true; g2.position.set(i * 3.2 + (hash(i + row) - 0.5), 0.85 + row * 0.5, -8 + row * 4 + 0.95); g2.rotation.y = Math.PI; mc.add(g2); }
for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xc8e0ff, 30, 18, 1.6); l.position.set(-10 + i * 4, 7.5, -2); mc.add(l); }
const radioRings = Array.from({ length: 5 }, () => add(new THREE.TorusGeometry(1, 0.04, 6, 48), new THREE.MeshBasicMaterial({ color: HDR(0.6, 2, 2.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 5, -14.6, mc, false));

// ================================================================ JUGAAD TABLE (square canister → round hole)
const jg = group(JG.x, 0, JG.z);
add(new THREE.BoxGeometry(24, 8, 24), new THREE.MeshStandardMaterial({ color: 0x2a2620, side: THREE.BackSide, roughness: 0.9 }), 0, 4, 0, jg, false);
add(new THREE.BoxGeometry(3.2, 0.12, 1.8), mat(0x6a5038, 0.7), 0, 1.0, 0, jg); for (const [x, z] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) add(new THREE.BoxGeometry(0.08, 1.0, 0.08), mat(0x3a2a1a, 0.7), x, 0.5, z, jg);
const lamp = new THREE.SpotLight(0xffe2b0, 22, 10, 0.6, 0.5, 1.2); lamp.position.set(JG.x, 4, JG.z + 1.5); lamp.target.position.set(JG.x, 1, JG.z); scene.add(lamp, lamp.target);
const canC = cv(256, 256), cg2 = canC.getContext('2d'); cg2.fillStyle = '#c8ccd2'; cg2.fillRect(0, 0, 256, 256); cg2.fillStyle = '#1a1a1a'; cg2.font = '800 40px sans-serif'; cg2.fillText('LiOH', 70, 140); for (let i = 0; i < 6; i++) { cg2.fillStyle = '#8a9098'; cg2.fillRect(30 + i * 34, 180, 20, 50); }
const canister = add(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshStandardMaterial({ map: tex(canC), metalness: 0.6, roughness: 0.35, envMap: ENV }), -0.7, 1.27, 0, jg);
const socket = group(0.9, 1.06, 0, jg); add(new THREE.BoxGeometry(0.8, 0.06, 0.8), mat(0x5a6068, 0.5, 0.5), 0, 0, 0, socket); add(new THREE.TorusGeometry(0.17, 0.035, 10, 32).rotateX(Math.PI / 2), mat(0x8a9098, 0.4, 0.8), 0, 0.04, 0, socket, false); add(new THREE.CircleGeometry(0.15, 32).rotateX(-Math.PI / 2), basic(0x050505), 0, 0.035, 0, socket, false);
const hose = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.9, 1.1, 0), V(0.6, 1.5, 0.1), V(0.0, 1.6, 0.05), V(-0.45, 1.5, 0)]), 30, 0.06, 10), mat(0x2a3040, 0.6), 0, 0, 0, jg, false);
const bag = add(new THREE.SphereGeometry(0.34, 24, 16).scale(1, 0.8, 1), new THREE.MeshPhysicalMaterial({ color: 0xf0f6ff, transparent: true, opacity: 0.16, roughness: 0.1, envMap: ENV, side: THREE.DoubleSide, depthWrite: false }), -0.7, 1.3, 0, jg, false);
const card = add(new THREE.BoxGeometry(0.5, 0.01, 0.4), mat(0xb08a5a, 0.9), 0, 0, 0, jg, false); const tapes = [0, 1, 2].map((i) => add(new THREE.BoxGeometry(0.06, 0.48, 0.47), mat(0x9aa0a8, 0.5, 0.3), 0, 0, 0, jg, false));
const engineer = await cutout(engSVG, { h: 1.75, res: 700, parent: jg }); engineer.position.set(1.9, 0, -0.6); engineer.rotation.y = -0.35;

// ================================================================ SPACE: stars, Earth, Moon, the CSM + LM stack
const space = group(SP.x, SP.y, SP.z);
{ const n = 3000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = hash(i * 3) * 2 - 1, a = hash(i * 7) * TAU, r = 2300, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], i * 3); const b = 0.6 + 2.4 * hash(i * 11) ** 3; col.set([b, b * (0.9 + 0.1 * hash(i)), b * (0.95 + 0.15 * hash(i * 5))], i * 3); }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g2.setAttribute('color', new THREE.BufferAttribute(col, 3));
  space.add(new THREE.Points(g2, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false }))); }
const earthTex = (() => { const c = cv(1024, 512), g = c.getContext('2d'), d = g.createImageData(1024, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) { const n = fbm(x / 120, y / 120, 5), lat = Math.abs(y - 256) / 256, i = (y * 1024 + x) * 4;
    let r, gg, b; if (lat > 0.86) { r = 235; gg = 240; b = 245; } else if (n > 0.55) { const k = (n - 0.55) * 4; r = 70 + 90 * k; gg = 110 + 40 * k; b = 50 + 20 * k; } else { r = 12; gg = 50 + 40 * n; b = 120 + 60 * n; }
    const cl = fbm(x / 60 + 40, y / 40, 4); if (cl > 0.58) { const k = Math.min(1, (cl - 0.58) * 5); r = lerp(r, 245, k); gg = lerp(gg, 245, k); b = lerp(b, 250, k); } d.data[i] = r; d.data[i + 1] = gg; d.data[i + 2] = b; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return tex(c); })();
const EARTH = V(-1100, -380, -1500), ER = 420;
add(new THREE.SphereGeometry(ER, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.7 }), EARTH.x, EARTH.y, EARTH.z, space, false).rotation.y = 2.2;
add(new THREE.SphereGeometry(ER * 1.035, 96, 64), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.5); gl_FragColor = vec4(vec3(0.3,0.6,1.6) * f * 1.4, f); }' }), EARTH.x, EARTH.y, EARTH.z, space, false);
const moonTex = (() => { const c = cv(1024, 512), g = c.getContext('2d'), d = g.createImageData(1024, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) { const n = fbm(x / 90, y / 90, 6), m2 = fbm(x / 300 + 9, y / 200, 3), v = 120 + 90 * n - (m2 > 0.55 ? 45 : 0), i = (y * 1024 + x) * 4; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v * 0.98; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  for (let i = 0; i < 260; i++) { const x = 1024 * hash(i * 3), y = 512 * hash(i * 7), r = 2 + 18 * hash(i * 11) ** 2; g.strokeStyle = 'rgba(60,60,60,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(70,70,70,0.25)'; g.beginPath(); g.arc(x + r * 0.2, y + r * 0.2, r * 0.8, 0, 7); g.fill(); } return tex(c); })();
const MOON = V(1300, 260, -1700), MR = 260; const moon = add(new THREE.SphereGeometry(MR, 96, 64), new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.95, bumpMap: moonTex, bumpScale: 3 }), MOON.x, MOON.y, MOON.z, space, false);
// free-return path (figure 8 around the Moon back to Earth)
const pathC = new THREE.CatmullRomCurve3([EARTH.clone().add(V(300, 330, 260)), V(-300, 120, -600), V(400, 260, -1300), MOON.clone().add(V(150, 330, 200)), MOON.clone().add(V(340, 0, 140)), MOON.clone().add(V(150, -300, 160)), V(300, -60, -1000), V(-500, -320, -1100), EARTH.clone().add(V(330, -60, 330))]);
const pathM = new THREE.MeshBasicMaterial({ color: HDR(2.6, 2.0, 0.4), transparent: true, opacity: 0 }); add(new THREE.TubeGeometry(pathC, 400, 3, 6), pathM, 0, 0, 0, space, false);
const pathDot = add(new THREE.SphereGeometry(10, 16, 12), basic(HDR(3, 3, 3)), 0, 0, 0, space, false);
// the stack: SM (-x) | CM | LM (+x)
const stack = group(0, 0, 0, space);
const smGroup = group(-4.2, 0, 0, stack); const smM = metal(0xd8dce2, 0.32);
add(new THREE.CylinderGeometry(1.95, 1.95, 7.4, 48, 1, false).rotateZ(Math.PI / 2), smM, 0, 0, 0, smGroup); for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(7.2, 0.05, 0.9), mat(0xf6f6f4, 0.4), 0, Math.cos(i / 6 * TAU) * 1.97, Math.sin(i / 6 * TAU) * 1.97, smGroup, false).rotation.x = i / 6 * TAU;
add(new THREE.CylinderGeometry(0.5, 1.25, 2.8, 32, 1, true).rotateZ(Math.PI / 2), metal(0x3a3c40, 0.5), -5.0, 0, 0, smGroup); for (const a of [0, 1, 2, 3]) add(new THREE.BoxGeometry(0.5, 0.5, 0.5), mat(0xc8ccd2, 0.4), 2.6, Math.cos(a * Math.PI / 2) * 2.1, Math.sin(a * Math.PI / 2) * 2.1, smGroup, false);
add(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), mat(0xe8e8e8, 0.4), 0.5, 2.0 + 1.4, 0.8, smGroup, false);
const bay = group(0, 0, 0, smGroup); add(new THREE.CylinderGeometry(1.99, 1.99, 4.2, 16, 1, true, -0.55, 1.1).rotateZ(Math.PI / 2), mat(0xf0f0ee, 0.4, 0.3), 0, 0, 0, bay, false);
const tanksG = group(0, 0, 0, smGroup); tanksG.visible = false; const tankM = [0, 1].map(() => new THREE.MeshStandardMaterial({ color: 0x9ad0ff, roughness: 0.3, metalness: 0.4, emissive: 0x000000 }));
add(new THREE.SphereGeometry(0.68, 24, 16), tankM[0], -0.8, 0.75, 0.6, tanksG, false); add(new THREE.SphereGeometry(0.68, 24, 16), tankM[1], 0.8, 0.75, 0.6, tanksG, false);
const cm = group(0, 0, 0, stack); add(new THREE.ConeGeometry(1.95, 3.2, 48).rotateZ(-Math.PI / 2), metal(0xb8bcc2, 0.3), 0.2 + 1.6, 0, 0, cm); add(new THREE.CylinderGeometry(1.97, 1.97, 0.3, 48).rotateZ(Math.PI / 2), mat(0x6a4a2a, 0.6), 0.05, 0, 0, cm, false);
for (const z of [-0.6, 0.6]) add(new THREE.CircleGeometry(0.2, 16), basic(HDR(1.2, 1.0, 0.6)), 1.2, 0.95, z, cm, false).lookAt(10, 20, z * 10);
add(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 24).rotateZ(Math.PI / 2), metal(0xc8ccd2, 0.4), 3.7, 0, 0, cm);
const lm = group(6.6, 0, 0, stack); const foil = (() => { const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#d8a420'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${hash(i) < 0.5 ? '255,230,140' : '120,80,10'},${0.35 * hash(i * 3)})`; g.beginPath(); g.moveTo(256 * hash(i * 5), 256 * hash(i * 7)); g.lineTo(256 * hash(i * 9), 256 * hash(i * 11)); g.lineTo(256 * hash(i * 13), 256 * hash(i * 17)); g.fill(); } return tex(c); })();
const foilM = new THREE.MeshStandardMaterial({ map: foil, metalness: 0.9, roughness: 0.35, envMap: ENV, envMapIntensity: 1.3 });
add(new THREE.CylinderGeometry(2.1, 2.1, 2.0, 8).rotateZ(Math.PI / 2), foilM, 3.0, 0, 0, lm);
for (const a of [0, 1, 2, 3]) { const ca = Math.cos(a * Math.PI / 2 + Math.PI / 4), sa = Math.sin(a * Math.PI / 2 + Math.PI / 4); rod(V(3.6, ca * 1.8, sa * 1.8), V(4.6, ca * 3.0, sa * 3.0), 0.07, metal(0xc8ccd2, 0.4), lm); add(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 16).rotateZ(Math.PI / 2), metal(0xc8ccd2, 0.4), 4.65, ca * 3.0, sa * 3.0, lm, false); }
const asc = group(1.0, 0, 0, lm); add(new THREE.BoxGeometry(1.8, 2.6, 3.0), metal(0xb8bcc2, 0.5), 0, 0, 0, asc); add(new THREE.BoxGeometry(1.0, 1.4, 1.4), metal(0x9aa0a8, 0.5), -0.4, 1.4, 0.8, asc); add(new THREE.CylinderGeometry(0.6, 0.6, 0.6, 16).rotateZ(Math.PI / 2), mat(0x1a1a1a, 0.5), -0.8, 0, 0, asc);
for (const z of [-0.6, 0.6]) add(new THREE.PlaneGeometry(0.45, 0.4), basic(HDR(0.9, 0.8, 0.5)), 0.91, 0.5, z, asc, false).rotation.y = Math.PI / 2;
add(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), mat(0xe8e8e8), 0.3, 2.0, -0.9, asc, false);
// explosion debris + venting gas; crew silhouettes moving CM → LM; CO2 haze; frost
const debris = []; for (let i = 0; i < 26; i++) { const m = add(new THREE.BoxGeometry(0.15 + 0.3 * hash(i), 0.03, 0.12 + 0.25 * hash(i * 3)), mat(0xe8e8e6, 0.5, 0.4), 0, 0, 0, space, false); m.visible = false; debris.push({ m, d: V(hash(i * 5) - 0.3, 0.4 + hash(i * 7), hash(i * 9) - 0.5).normalize(), s: 2 + 5 * hash(i * 11) }); }
const gas = particles(500, HDR(1.6, 1.7, 1.9), 0.5, { additive: true, opacity: 0.7 }); gas.p.material.map = dotTex; scene.remove(gas.p); space.add(gas.p);
const crewS = []; for (let i = 0; i < 3; i++) { const a = await cutout(astroSVG(['#c8281a', '#1a4aa8', '#2a8a4a'][i]), { h: 1.0, res: 500, parent: stack }); a.visible = false; crewS.push(a); }
const haze = particles(220, HDR(0.6, 1.4, 0.4), 0.9, { additive: true, opacity: 0.5 }); haze.p.material.map = puffTex; scene.remove(haze.p); lm.add(haze.p);
const frost = particles(300, HDR(1.4, 1.8, 2.4), 0.12); frost.p.material.map = dotTex; scene.remove(frost.p); stack.add(frost.p);
const sunL = new THREE.DirectionalLight(0xfff4e8, 0); scene.add(sunL, sunL.target);

// ================================================================ photos
const PH = { crew: await img('img/crew.jpg'), co2: await img('img/co2.jpg'), splash: await img('img/splash.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth, ih = im.naturalHeight, h = w * ih / iw, b = Math.max(14, w * 0.04), ch = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}

// ================================================================ cameras
const SPACE = { sky: false, e: 10, az: 1.5, sun: 2.6, sunCol: '#fff6ea', ambI: 0.06, amb: '#4a5a8a', fog: 0, exposure: 1.0, dof: 0.25 };
const DAY = { e: 26, az: 2.5, sun: 2.8, ambI: 0.6, fog: 0.0004, exposure: 1.0, dof: 0.4 };
const MCR = { sky: false, e: 60, sun: 0.3, ambI: 0.35, amb: '#9ab8e8', fog: 0, exposure: 1.15, dof: 0.6 };
const JGE = { sky: false, e: 60, sun: 0.3, ambI: 0.3, amb: '#ffd8a8', fog: 0, exposure: 1.15, dof: 0.8 };
const s = (x, y, z) => V(SP.x + x, SP.y + y, SP.z + z), p = (x, y, z) => V(PAD.x + x, y, PAD.z + z), o = (x, y, z) => V(OC.x + x, y, OC.z + z), mcv = (x, y, z) => V(MC.x + x, y, MC.z + z), j = (x, y, z) => V(JG.x + x, y, JG.z + z);
const KEYS = [
  [0, 0, s(10, 7, 24), s(-2, 0, 0), 40, SPACE], [0.05, 3.6, s(8, 5, 19), s(-3, 0, 0), 40, SPACE],
  [3.72, 3.72, p(150, 30, 230), p(0, 55, 0), 46, DAY], [3.75, 6.9, p(140, 70, 210), p(0, 95, 0), 46, DAY],
  [6.98, 6.98, s(-22, 9, 28), s(2, 0, 0), 40, SPACE], [7.0, 11.0, s(-15, 6, 24), s(2, 0, 0), 40, SPACE],
  [11.13, 11.13, s(-2, 9, 13), s(-4, 0.5, 0.6), 40, SPACE], [11.16, 13.1, s(0, 7, 12), s(-4, 0.5, 0.6), 40, SPACE],
  [13.2, 13.2, mcv(0, 4.5, 12), mcv(0, 4, -12), 50, MCR], [13.25, 16.4, mcv(0, 4.0, 8), mcv(0, 4.4, -12), 50, MCR],
  [16.48, 16.48, s(MOON.x + 760, MOON.y + 480, MOON.z + 820), s(MOON.x + 60, MOON.y - 60, MOON.z), 50, SPACE], [16.52, 19.8, s(MOON.x + 700, MOON.y + 400, MOON.z + 760), s(MOON.x + 60, MOON.y - 60, MOON.z), 50, SPACE],
  [19.88, 19.88, s(4.0, 5.5, 18), s(4.5, 0, 0), 44, SPACE], [19.92, 26.4, s(5.5, 4.5, 15.5), s(5.0, 0, 0), 44, SPACE],
  [26.48, 26.48, s(14, 4, 11), s(7.5, 0, 0), 44, SPACE], [26.52, 29.7, s(13, 3, 10), s(7.6, 0, 0), 44, SPACE],
  [29.8, 29.8, j(0.6, 2.9, 5.0), j(0.1, 1.2, 0), 40, JGE], [29.85, 37.0, j(0.3, 2.6, 4.3), j(0.1, 1.25, 0), 40, JGE],
  [37.08, 37.08, s(MOON.x + 420, MOON.y + 200, MOON.z + 380), s(MOON.x + 120, MOON.y + 60, MOON.z), 44, SPACE], [37.12, 41.3, s(MOON.x + 380, MOON.y + 120, MOON.z + 420), s(MOON.x + 160, MOON.y + 100, MOON.z + 80), 44, SPACE],
  [41.34, 41.34, o(34, 296, 70), o(0, 304, 0), 46, DAY], [41.38, 43.4, o(30, 270, 62), o(0, 272, 0), 46, DAY], [43.5, 45.5, o(28, 6, 42), o(0, 6, 0), 46, DAY],
  [45.54, 45.54, s(30, 14, 50), s(-400, -150, -900), 44, SPACE], [45.58, 49.4, s(24, 10, 40), s(-500, -200, -1000), 44, SPACE]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [[12.75, 0.02], [4.3, 0.01]],
  titles: [[-1, 3.6, 'अंतरिक्ष में धमाका!', 104, '#ff7a4a', 300, 'और घर… 3 लाख किमी दूर'], [3.8, 6.9, 'अपोलो 13', 140, '#ffffff', 300, 'अप्रैल 1970'],
    [12.6, 13.1, 'धमाका!', 140, '#ff4a2a', 300], [14.6, 16.4, '"ह्यूस्टन… प्रॉब्लम है"', 84, '#7fd8ff', 300, '"Houston, we\'ve had a problem"'],
    [16.6, 19.8, 'अब एक ही मक़सद:', 80, '#ffffff', 300, 'ज़िंदा लौटना'], [21.4, 26.4, 'लूनर मॉड्यूल बना लाइफ़बोट', 76, '#ffc21a', 300, 'बना था 2 लोग, 2 दिन के लिए'],
    [26.6, 29.7, 'CO₂ बढ़ने लगी!', 110, '#9aff6a', 300], [31.0, 36.9, 'जुगाड़!', 140, '#ffd24a', 300, 'चौकोर फ़िल्टर → गोल छेद'],
    [37.2, 41.2, 'चाँद के पीछे से…', 96, '#ffffff', 300, 'ठंड में, 4 दिन'], [44.3, 45.4, 'तीनों ज़िंदा!', 120, '#5dff8a', 300], [45.6, 999, '"कामयाब नाकामी"', 104, '#ffd24a', 300, 'Successful Failure']],
  pills: [[0.6, 3.6, 'घर से ~3,20,000 किमी', 1300, '#7fd8ff'], [8.4, 11.0, 'जिम लवेल  •  जैक स्विगर्ट  •  फ़्रेड हेज़', 1390, '#ffffff'], [41.6, 43.4, '17 अप्रैल 1970  •  प्रशांत महासागर', 1300, '#ffd24a']],
  labels: [[11.3, 12.6, 'ऑक्सीजन टैंक', s(-4.2 + 0.8, 0.75, 0.6), 200, -260, '#7fd8ff'], [20.4, 26.3, 'लूनर मॉड्यूल', s(9.6, 1.5, 0), 120, -300, '#ffc21a'], [20.8, 26.3, 'कमांड मॉड्यूल', s(1.6, 1.2, 0), -160, -220, '#ffffff'],
    [31.6, 34.0, 'चौकोर फ़िल्टर', j(-0.7, 1.5, 0), -120, -240, '#ffd24a'], [32.0, 34.0, 'गोल छेद', j(0.9, 1.1, 0), 120, -200, '#7fd8ff']],
  overlay: (g, t, { txt, pill }) => {
    if (t >= 19.9 && t < 26.4) { const a = seg(t, 20.0, 20.3) * (1 - seg(t, 26.1, 26.4)); [['बिजली', '#ffd24a', 20.3], ['पानी', '#7fd8ff', 20.8]].forEach(([k2, col, at], i) => { const v = 1 - 0.75 * smooth(seg(t, at, at + 2.5)); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(140 + i * 460, 1180, 340, 46); g.fillStyle = col; g.fillRect(146 + i * 460, 1186, 328 * v, 34); g.restore(); txt(`${k2} ▼`, 310 + i * 460, 1140, 48, col, a, 1, 8); }); }
    if (t >= 26.48 && t < 29.8) { const a = seg(t, 26.6, 26.9) * (1 - seg(t, 29.5, 29.8)), v = smooth(seg(t, 26.8, 29.4)); g.save(); g.globalAlpha = a; g.translate(540, 1240); g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 110, Math.PI, 0); g.stroke(); g.strokeStyle = '#ff3a2a'; g.beginPath(); g.arc(0, 0, 110, -0.5, 0); g.stroke();
      g.rotate(-Math.PI / 2 + Math.PI * (0.1 + 0.85 * v)); g.fillStyle = '#ffd24a'; g.fillRect(-4, -100, 8, 100); g.restore(); txt('CO₂', 540, 1300, 56, '#9aff6a', a, 1, 8); }
    if (t >= 39.4 && t < 41.3) txt('दिन 4', 540, 1250, 90, '#ffffff', seg(t, 39.6, 39.9) * (1 - seg(t, 41.0, 41.3)), 1, 10);
    const crd = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), oo = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - oo), w * kk, rot + 0.02 * Math.sin(t), oo, cap); };
    crd(PH.crew, 8.0, 11.0, 540, 1000, 620, -0.02, 'अपोलो 13 के तीनों यात्री (असली, NASA)');
    crd(PH.co2, 34.2, 37.0, 540, 1140, 760, 0.02, 'असली जुगाड़ वाला फ़िल्टर (NASA)');
    crd(PH.splash, 43.6, 45.5, 540, 1120, 860, -0.02, 'प्रशांत महासागर में स्प्लैशडाउन (असली, NASA)');
  } });
const { on } = F;

// ================================================================ animation
const up = V(0, 1, 0);
on((t) => {
  sunL.intensity = 0;
  // Saturn V launch (3.72-6.98): ignition 4.0, lift-off 4.3
  const ly = t < 4.3 ? 0 : 5.5 * (t - 4.3) ** 2; saturn.position.y = 6 + ly; saturn.visible = t >= 3.72 && t < 7.0; arms.forEach((a, i) => (a.rotation.y = -0.9 * smooth(seg(t, 4.0 + i * 0.05, 4.6))));
  const ign = t >= 3.9 && t < 7.0;
  for (let i = 0; i < fire.n; i++) { const k = (t * 3 + hash(i)) % 1, on2 = ign; const r = 2.5 + 8 * k * (ly < 5 ? 1.8 : 1); fire.pos.set(on2 ? [PAD.x + (hash(i * 3) - 0.5) * r, saturn.position.y - 5 - 22 * k * (ly < 5 ? 0.5 : 1), PAD.z + (hash(i * 5) - 0.5) * r] : [0, -999, 0], i * 3); } fire.geo.attributes.position.needsUpdate = true;
  for (let i = 0; i < smoke.n; i++) { const k = clamp((t - 4.0 - 1.5 * hash(i * 7)) / 2.6), a = hash(i) * TAU, r = 8 + 90 * easeOut(k); smoke.pos.set(ign && k > 0 ? [PAD.x + Math.cos(a) * r, 4 + 22 * k * hash(i * 3) + (hash(i * 11) < 0.3 ? saturn.position.y * 0.5 * hash(i * 13) : 0), PAD.z + Math.sin(a) * r * 0.7] : [0, -999, 0], i * 3); } smoke.geo.attributes.position.needsUpdate = true;
  // explosion (11.13-13.2): x-ray tanks, tank 2 glows then bursts at 12.75; bay panel flies off, gas vents (keeps venting later)
  tanksG.visible = t >= 11.13 && t < 13.2; tankM[1].emissive.setRGB(seg(t, 11.8, 12.7) * 2.5, seg(t, 11.8, 12.7) * 0.4, 0); smM.transparent = true; smM.opacity = tanksG.visible ? 0.35 : 1; smM.depthWrite = !tanksG.visible;
  const be = t >= 12.75 || t < 3.72 ? (t < 3.72 ? 0.6 + t * 0.25 : t - 12.75) : -1;
  bay.visible = be < 0; debris.forEach((d, i) => { d.m.visible = be >= 0 && be < 6 && (t < 3.72 || t < 20); if (d.m.visible) { d.m.position.copy(V(-4.2, 1.8, 1.2).addScaledVector(d.d, d.s * be)); d.m.rotation.set(be * 5 + i, be * 3, i); } });
  for (let i = 0; i < gas.n; i++) { const k = ((be >= 0 ? be : 0) * 0.9 + hash(i)) % 1, on2 = be >= 0 && (t < 3.72 || (t >= 12.75 && t < 29.8)); const dir = V(hash(i * 3) - 0.5, 0.6 + hash(i * 5), 0.4 + hash(i * 7)).normalize(); const p2 = V(-4.2, 1.8, 1.2).addScaledVector(dir, (on2 ? 1 : 0) * 12 * k * (be < 1 ? be + 0.2 : 1));
    gas.pos.set(on2 ? [p2.x, p2.y, p2.z] : [0, -999, 0], i * 3); } gas.geo.attributes.position.needsUpdate = true;
  // crew moves CM → LM (21.6-24.4), drawn x-ray style
  const xr = t >= 19.88 && t < 29.8; crewS.forEach((c, i) => { const kk = clamp((t - 21.6 - i * 0.5) / 1.6); c.visible = xr; c.position.set(lerp(1.0, 7.0, easeInOut(kk)) + i * 0.15, -0.5 + 0.1 * Math.sin(t * 2 + i), 2.3 + i * 0.05); });
  // CO2 haze in the LM (26.5-29.8)
  for (let i = 0; i < haze.n; i++) { const on2 = t >= 26.48 && t < 29.8 && hash(i * 3) < seg(t, 26.6, 29.0); haze.pos.set(on2 ? [1 + 1.8 * (hash(i) - 0.5), (hash(i * 5) - 0.5) * 2.4 + 0.2 * Math.sin(t + i), (hash(i * 7) - 0.5) * 2.8 + 1.6] : [0, -999, 0], i * 3); } haze.geo.attributes.position.needsUpdate = true;
  // jugaad assembly (30.3-36.5)
  const as = (a, b) => easeInOut(seg(t, a, b));
  card.position.set(lerp(1.6, -0.7, as(30.4, 31.2)), lerp(2.2, 1.49, as(30.4, 31.2)), 0); card.rotation.z = lerp(1.2, 0, as(30.4, 31.2));
  bag.scale.setScalar(Math.max(0.01, as(32.2, 33.0))); tapes.forEach((tp, i) => { const k2 = as(33.0 + i * 0.4, 33.4 + i * 0.4); tp.position.set(-0.7 - 0.15 + i * 0.15, lerp(2.4, 1.27, k2), lerp(1.0, 0, k2)); tp.visible = k2 > 0.01; });
  hose.visible = t >= 34.5; hose.scale.setScalar(Math.max(0.01, as(34.5, 35.3)));
  // Moon swing: stack placed at the limb; frost
  const atMoon = t >= 37.08 && t < 41.34; stack.position.copy(atMoon ? MOON.clone().add(V(250, 150, 210)).add(V(-14 * (t - 37), 0, 6 * (t - 37))) : V(0, 0, 0)); stack.rotation.set(0, atMoon ? 0.6 : 0, 0); stack.scale.setScalar(atMoon ? 3 : 1);
  for (let i = 0; i < frost.n; i++) { const on2 = atMoon; frost.pos.set(on2 ? [-8 + 16 * hash(i), (hash(i * 3) - 0.5) * 5, (hash(i * 5) - 0.5) * 5] : [0, -999, 0], i * 3); } frost.geo.attributes.position.needsUpdate = true; frost.p.material.opacity = 0.4 + 0.4 * Math.sin(t * 6 + 1);
  // free-return path (16.5-19.8)
  pathM.opacity = t >= 16.48 && t < 19.88 ? smooth(seg(t, 16.6, 17.4)) : 0; pathDot.visible = pathM.opacity > 0.01; pathDot.position.copy(pathC.getPointAt(clamp((t - 16.7) / 3.1)));
  // re-entry + chutes + splashdown (41.34-45.54)
  const cy = t < 43.4 ? 300 - 16 * (t - 41.34) : lerp(8, 0.3, smooth(seg(t, 43.5, 44.4)));
  cm2.position.set(OC.x, cy, OC.z); cm2.visible = t >= 41.34 && t < 45.54; plasma.material.opacity = t < 42.3 ? 0.85 * (1 - seg(t, 41.9, 42.3)) * (0.8 + 0.2 * Math.sin(t * 40)) : 0;
  chutes.forEach((c, i) => { const k2 = backOut(seg(t, 42.2 + 0.15 * i, 42.9 + 0.15 * i), 1.3); c.visible = t >= 42.2 && t < 44.4; c.scale.setScalar(Math.max(0.01, k2)); if (t > 44.0) c.position.y = 26 - 20 * seg(t, 44.0, 44.4); });
  collar.visible = t >= 44.2;
  for (let i = 0; i < trail.n; i++) { const k = (t * 2 + hash(i)) % 1; trail.pos.set(t < 42.4 && cm2.visible ? [OC.x + (hash(i * 3) - 0.5) * 3, cy + 2 + 30 * k, OC.z + (hash(i * 5) - 0.5) * 3] : [0, -999, 0], i * 3); } trail.geo.attributes.position.needsUpdate = true;
  for (let i = 0; i < splashP.n; i++) { const k = clamp((t - 44.25 - 0.3 * hash(i)) / 0.9), a = hash(i) * TAU; splashP.pos.set(t > 44.25 && t < 45.54 && k < 1 ? [OC.x + Math.cos(a) * (2 + 5 * k), 6 * k * (1 - k) * 2 * hash(i * 3), OC.z + Math.sin(a) * (2 + 5 * k)] : [0, -999, 0], i * 3); } splashP.geo.attributes.position.needsUpdate = true;
  // radio rings in Mission Control
  radioRings.forEach((r, i) => { const k = ((t - 13.3) * 0.7 + i / 5) % 1; r.material.opacity = t >= 13.3 && t < 16.48 ? 0.9 * (1 - k) : 0; r.scale.setScalar(1 + 6 * k); });
  stack.rotation.x = t < 20 && t >= 12.75 ? 0.05 * Math.sin((t - 12.75) * 2) : stack.rotation.x;
});
