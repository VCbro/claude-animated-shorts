// नीरजा भनोट — पैन ऐम 73 — KISSA DASTAK. 1 unit = 1 m. Exterior 747 at origin (nose +x). Cabin set at CB, cockpit at KP, cake at CK, medal at MD.
import { THREE, V, TAU, W, H, film, scene, renderer, mat, add, group, rod, particles, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, spring, hash } from './cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const total = 49.4;
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const HDR = (r, g, b) => new THREE.Color(r, g, b);
const svgURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const dotTex = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const CB = V(500, 0, 0), KP = V(800, 0, 0), CK = V(1100, 0, 0), MD = V(1300, 0, 0);
const basic = (c) => new THREE.MeshBasicMaterial({ color: c });

// ================================================================ 2D cartoon cut-outs (people stay 2D)
async function cutout(svgStr, { h = 1.7, border = 9, res = 1000, parent = scene } = {}) {
  const im = await img(svgURL(svgStr)), iw = im.naturalWidth, ih = im.naturalHeight, sc = res / ih, w = Math.round(iw * sc) + border * 4, hh = Math.round(ih * sc) + border * 4, o = border * 2;
  const st = cv(w, hh), s2 = st.getContext('2d'); for (let a = 0; a < 24; a++) s2.drawImage(im, o + Math.cos(a / 24 * TAU) * border, o + Math.sin(a / 24 * TAU) * border, iw * sc, ih * sc);
  s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#f6f0e1'; s2.fillRect(0, 0, w, hh);
  const c = cv(w, hh), g = c.getContext('2d'); g.drawImage(st, 0, 0); g.drawImage(im, o, o, iw * sc, ih * sc); const t = tex(c);
  const geo = new THREE.PlaneGeometry(h * w / hh, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22, transparent: true, side: THREE.DoubleSide })); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); const grp = new THREE.Group(); grp.add(m); parent.add(grp); grp.userData.m = m; return grp;
}
const SK = ['#d9a074', '#c58a5e', '#e0b48a', '#b07a52'];
const face = (cx, cy, s, skin, hair, { smile = true, bun = false, beard = false, cap = null, closed = false } = {}) => `
  <ellipse cx="${cx}" cy="${cy}" rx="${70 * s}" ry="${78 * s}" fill="${skin}" stroke="#26160c" stroke-width="8"/>
  <path d="M${cx - 74 * s} ${cy - 6 * s} Q${cx - 70 * s} ${cy - 88 * s} ${cx} ${cy - 90 * s} Q${cx + 70 * s} ${cy - 88 * s} ${cx + 74 * s} ${cy - 6 * s} Q${cx + 50 * s} ${cy - 54 * s} ${cx} ${cy - 56 * s} Q${cx - 50 * s} ${cy - 54 * s} ${cx - 74 * s} ${cy - 6 * s} Z" fill="${hair}"/>
  ${bun ? `<circle cx="${cx}" cy="${cy - 92 * s}" r="${30 * s}" fill="${hair}" stroke="#26160c" stroke-width="6"/>` : ''}${cap ? `<path d="M${cx - 66 * s} ${cy - 40 * s} Q${cx} ${cy - 120 * s} ${cx + 66 * s} ${cy - 40 * s} Z" fill="${cap}" stroke="#26160c" stroke-width="6"/>` : ''}
  ${closed ? `<path d="M${cx - 34 * s} ${cy} q14 8 28 0 M${cx + 6 * s} ${cy} q14 8 28 0" stroke="#2a1a0c" stroke-width="6" fill="none"/>` : `<circle cx="${cx - 24 * s}" cy="${cy}" r="${7 * s}" fill="#2a1a0c"/><circle cx="${cx + 24 * s}" cy="${cy}" r="${7 * s}" fill="#2a1a0c"/>`}
  ${beard ? `<path d="M${cx - 50 * s} ${cy + 20 * s} Q${cx} ${cy + 110 * s} ${cx + 50 * s} ${cy + 20 * s} Q${cx} ${cy + 60 * s} ${cx - 50 * s} ${cy + 20 * s} Z" fill="#3a2a1c"/>` : ''}
  <path d="M${cx - 20 * s} ${cy + 36 * s} Q${cx} ${cy + (smile ? 50 : 34) * s} ${cx + 20 * s} ${cy + 36 * s}" fill="none" stroke="#7a1e24" stroke-width="6" stroke-linecap="round"/>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const neerjaSVG = svg(520, 1300, `<path d="M180 880 L170 1230 L230 1230 L250 900 Z M340 880 L350 1230 L290 1230 L270 900 Z" fill="${SK[2]}" stroke="#26160c" stroke-width="8"/>
  <path d="M160 1220 L240 1220 L240 1260 L150 1260 Z M280 1220 L360 1220 L370 1260 L280 1260 Z" fill="#1a1a2a" stroke="#26160c" stroke-width="7"/>
  <path d="M150 600 L370 600 L400 920 L120 920 Z" fill="#1d3f8a" stroke="#26160c" stroke-width="9"/>
  <path d="M140 380 Q260 340 380 380 L390 640 L130 640 Z" fill="#1d3f8a" stroke="#26160c" stroke-width="9"/><path d="M230 380 L260 470 L290 380 Z" fill="#ffffff" stroke="#26160c" stroke-width="6"/><path d="M250 400 L270 400 L265 440 L255 440 Z" fill="#c8281a"/>
  <path d="M140 390 Q90 520 120 650 L160 640 Q140 540 180 420 Z M380 390 Q430 520 400 650 L360 640 Q380 540 340 420 Z" fill="#1d3f8a" stroke="#26160c" stroke-width="8"/>
  <ellipse cx="140" cy="660" rx="26" ry="24" fill="${SK[2]}" stroke="#26160c" stroke-width="7"/><ellipse cx="380" cy="660" rx="26" ry="24" fill="${SK[2]}" stroke="#26160c" stroke-width="7"/>
  <rect x="235" y="310" width="50" height="60" fill="${SK[2]}" stroke="#26160c" stroke-width="7"/><rect x="300" y="420" width="50" height="14" rx="4" fill="#ffd24a"/>${face(260, 230, 1.15, SK[2], '#1d1612', { bun: true })}`);
const seatedSVG = (skin, shirt, hair, opt) => svg(400, 520, `<path d="M70 300 Q200 250 330 300 L350 520 L50 520 Z" fill="${shirt}" stroke="#26160c" stroke-width="9"/><rect x="175" y="230" width="50" height="60" fill="${skin}" stroke="#26160c" stroke-width="7"/>${face(200, 160, 1.0, skin, hair, opt)}`);
const kidSVG = (skin, shirt, hair, opt) => svg(300, 620, `<path d="M90 400 L80 600 L130 600 L145 420 Z M210 400 L220 600 L170 600 L155 420 Z" fill="#3a4a6a" stroke="#26160c" stroke-width="8"/>
  <path d="M70 250 Q150 220 230 250 L240 430 L60 430 Z" fill="${shirt}" stroke="#26160c" stroke-width="8"/><rect x="128" y="200" width="44" height="50" fill="${skin}" stroke="#26160c" stroke-width="6"/>${face(150, 130, 0.95, skin, hair, opt)}`);
const darkSVG = svg(420, 1260, `<path d="M120 380 Q210 330 300 380 L330 860 L90 860 Z M100 860 L110 1230 L190 1230 L205 880 Z M320 860 L310 1230 L230 1230 L215 880 Z" fill="#1c1e24" stroke="#08090c" stroke-width="8"/>
  <ellipse cx="210" cy="250" rx="90" ry="100" fill="#22252c" stroke="#08090c" stroke-width="8"/><rect x="160" y="230" width="100" height="22" rx="10" fill="#3a3e46"/>
  <path d="M300 470 L420 430 L430 450 L310 500 Z" fill="#0c0d10"/>`);
const pilotSVG = (shirt) => svg(360, 1000, `<path d="M110 300 Q180 270 250 300 L260 640 L100 640 Z" fill="${shirt}" stroke="#26160c" stroke-width="8"/><path d="M100 640 L110 980 L170 980 L180 660 Z M260 640 L250 980 L190 980 L180 660 Z" fill="#1a2030" stroke="#26160c" stroke-width="8"/>
  <path d="M110 310 Q80 180 110 40 L150 40 Q130 180 150 300 Z M250 310 Q280 180 250 40 L210 40 Q230 180 210 300 Z" fill="${shirt}" stroke="#26160c" stroke-width="8"/><circle cx="130" cy="30" r="24" fill="${SK[0]}" stroke="#26160c" stroke-width="6"/><circle cx="230" cy="30" r="24" fill="${SK[0]}" stroke="#26160c" stroke-width="6"/>
  ${face(180, 210, 0.9, SK[0], '#2a2018', { smile: false })}<rect x="168" y="290" width="24" height="10" fill="#c8a030"/>`);

// ================================================================ EXTERIOR: night apron, terminal, floodlights, the 747
const apronTex = (() => { const c = cv(1024, 1024), g = c.getContext('2d'); g.fillStyle = '#3a3c40'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${hash(i) < 0.5 ? '20,20,22' : '120,120,125'},${0.08 * hash(i * 3)})`; g.fillRect(1024 * hash(i * 5), 1024 * hash(i * 7), 6, 6); }
  g.strokeStyle = '#d8b02a'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 512); g.lineTo(1024, 512); g.stroke(); const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; })();
add(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: apronTex, roughness: 0.6, envMap: ENV, envMapIntensity: 0.15 }), 0, 0, 0, scene, false).receiveShadow = true;
const termWin = (() => { const c = cv(1024, 256), g = c.getContext('2d'); g.fillStyle = '#2a2c30'; g.fillRect(0, 0, 1024, 256); for (let y = 30; y < 230; y += 50) for (let x = 10; x < 1010; x += 34) { g.fillStyle = hash(x * 7 + y) < 0.7 ? '#ffd890' : '#3a3c40'; g.fillRect(x, y, 24, 28); } const t = tex(c); return t; })();
add(new THREE.BoxGeometry(320, 22, 40), new THREE.MeshStandardMaterial({ map: termWin, emissive: 0xffffff, emissiveMap: termWin, emissiveIntensity: 0.9, roughness: 0.8 }), -40, 11, -210, scene, false);
add(new THREE.CylinderGeometry(4, 5, 40, 12), mat(0x6a6e74, 0.8), 150, 20, -190, scene, false); add(new THREE.CylinderGeometry(9, 9, 6, 16), new THREE.MeshStandardMaterial({ color: 0x9ad0ff, emissive: 0x6ab0ff, emissiveIntensity: 1.4 }), 150, 43, -190, scene, false);
const flood = []; for (const [x, z] of [[-90, -70], [90, -70], [-90, 70], [110, 70]]) { rod(V(x, 0, z), V(x, 30, z), 0.4, mat(0x6a6e74, 0.6, 0.5)); add(new THREE.BoxGeometry(5, 1.2, 2), basic(HDR(3, 2.7, 2.0)), x, 30, z, scene, false); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(1.4, 1.2, 0.9), blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x, 30, z); s.scale.setScalar(6); scene.add(s); flood.push(s); }
const fl = new THREE.PointLight(0xffd8a0, 900, 160, 1.6); fl.position.set(40, 40, 60); scene.add(fl);
// the jumbo (fuselage centre y = 6.4, radius 3.2, ~70 m long)
const FY = 6.4, FR = 3.2;
const winTex = (() => { const c = cv(2048, 128), g = c.getContext('2d'); g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, 2048, 128); g.fillStyle = '#1a4a9a'; g.fillRect(0, 70, 2048, 16); g.fillStyle = '#5a8ad8'; g.fillRect(0, 90, 2048, 6);
  for (let x = 120; x < 1900; x += 16) { g.fillStyle = '#ffcf80'; g.beginPath(); g.roundRect(x, 46, 8, 14, 3); g.fill(); } for (const x of [180, 560, 1000, 1480, 1820]) { g.fillStyle = '#c8ccd2'; g.fillRect(x, 30, 28, 52); } const t = tex(c); return t; })();
const bodyM = new THREE.MeshPhysicalMaterial({ map: winTex, roughness: 0.3, clearcoat: 0.6, envMap: ENV, envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: (() => { const c = cv(2048, 128), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 128); for (let x = 120; x < 1900; x += 16) { g.fillStyle = '#ffb060'; g.fillRect(x, 46, 8, 14); } return tex(c); })(), emissiveIntensity: 1.2 });
const jet = group(0, 0, 0);
{ const prof = [[0, 35], [0.9, 34.2], [2.0, 32.6], [2.9, 30], [3.2, 26], [3.2, -18], [2.6, -28], [1.4, -34], [0.4, -36]].map(([r, x]) => new THREE.Vector2(r, x));
  const lat = new THREE.LatheGeometry(prof, 64); lat.rotateZ(-Math.PI / 2); lat.rotateX(Math.PI / 2);
  const uv = lat.attributes.uv, pos = lat.attributes.position; for (let i = 0; i < uv.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); uv.setXY(i, 1 - (x + 36) / 71, 0.5 + Math.atan2(y, z) / Math.PI * 0.9); }
  add(lat, bodyM, 0, FY, 0, jet); }
{ const hp = [[0, 31.5], [0.7, 30], [1.6, 27], [2.1, 22], [2.15, 12], [1.6, 8], [0.2, 6.5]].map(([r, x]) => new THREE.Vector2(r, x)); const hm = add(new THREE.LatheGeometry(hp, 40).rotateZ(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xf2f2f0, roughness: 0.3, clearcoat: 0.6, envMap: ENV, envMapIntensity: 0.5 }), 0, FY + 2.0, 0, jet); hm.scale.set(1, 1.0, 0.95); }
for (let i = 0; i < 8; i++) add(new THREE.BoxGeometry(0.5, 0.35, 0.05), basic(HDR(1.8, 1.4, 0.8)), 26 - i * 1.6, FY + 3.55, i % 1 ? 0 : 2.1, jet, false);
const winS = new THREE.Shape(); winS.moveTo(6, 0); winS.lineTo(-10, 30); winS.lineTo(-15, 30); winS.lineTo(-8, 0); winS.closePath();
for (const s of [1, -1]) { add(new THREE.ExtrudeGeometry(winS, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2 }).rotateX(s * Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd8dade, roughness: 0.4, metalness: 0.3, envMap: ENV }), 0, FY - 1.8, 0, jet);
  for (const [dx, dz] of [[-1.5, 11], [-8, 21]]) { const e = group(dx, FY - 3.2, s * dz, jet); add(new THREE.CylinderGeometry(1.35, 1.2, 5.2, 28).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe6e8ec, metalness: 0.6, roughness: 0.3, envMap: ENV }), 0, 0, 0, e); add(new THREE.CircleGeometry(1.15, 28).rotateY(Math.PI / 2), mat(0x1a1c20, 0.6), 2.61, 0, 0, e, false); } }
const finS = new THREE.Shape(); finS.moveTo(-24, 0); finS.lineTo(-33, 13); finS.lineTo(-37, 13); finS.lineTo(-35, 0); finS.closePath(); add(new THREE.ExtrudeGeometry(finS, { depth: 0.4, bevelEnabled: false }).translate(0, 0, -0.2), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4 }), 0, FY + 2.6, 0, jet);
add(new THREE.CircleGeometry(1.6, 32), basic(HDR(0.2, 0.5, 1.6)), -32, FY + 9.5, 0.22, jet, false); add(new THREE.CircleGeometry(1.6, 32).rotateY(Math.PI), basic(HDR(0.2, 0.5, 1.6)), -32, FY + 9.5, -0.22, jet, false);
for (const s of [1, -1]) { const hs = new THREE.Shape(); hs.moveTo(-26, 0); hs.lineTo(-33, 9); hs.lineTo(-36, 9); hs.lineTo(-35, 0); hs.closePath(); add(new THREE.ExtrudeGeometry(hs, { depth: 0.3, bevelEnabled: false }).rotateX(s * Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8e8e6, roughness: 0.4 }), 0, FY + 0.6, 0, jet); }
for (const [x, z] of [[27, 0], [-2, 3], [-2, -3], [2, 5], [2, -5]]) { add(new THREE.CylinderGeometry(0.2, 0.2, 3, 8), mat(0x8a8e94, 0.4, 0.8), x, 1.8, z, jet, false); for (const dz of [-0.4, 0.4]) add(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 20).rotateX(Math.PI / 2), mat(0x111214, 0.9), x, 0.62, z + dz, jet); }
const beacon = add(new THREE.SphereGeometry(0.3, 10, 8), basic(HDR(3, 0.2, 0.1)), 4, FY + FR + 0.1, 0, jet, false);
// L1 door + airstairs; rear door (L5) opens later with a slide
const stairs = group(26.5, 0, -6.4); add(new THREE.BoxGeometry(5, 1.2, 2.6), mat(0xe8e8ea, 0.6), 0, 0.8, 0, stairs); for (let i = 0; i < 14; i++) add(new THREE.BoxGeometry(1.8, 0.12, 0.35), mat(0x9aa0a8, 0.5, 0.5), 0, 1.4 + i * 0.5, -0.2 + i * 0.0, stairs, false).position.set(0.8 - i * 0.05, 1.4 + i * 0.5, 2.2 - i * 0.28);
const doorR = group(17.4, FY - 0.7, -FR + 0.05, jet); add(new THREE.BoxGeometry(1.1, 1.95, 0.12), mat(0xe8e8ea, 0.4), 0.55, 0, 0, doorR, false);
add(new THREE.PlaneGeometry(1.0, 1.85).rotateY(Math.PI), basic(HDR(1.6, 1.3, 0.8)), 17.95, FY - 0.7, -FR + 0.02, jet, false);
const slideM = new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: 0.55, emissive: 0x3a2a00 });
const slide = group(17.95, FY - 1.6, -FR, jet); { const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, -0.6, -2.2), V(0, -2.6, -5.5), V(0, -4.7, -8.5), V(0, -4.75, -9.6)]); add(new THREE.TubeGeometry(c, 40, 0.42, 10), slideM, -0.55, 0, 0, slide, false); add(new THREE.TubeGeometry(c, 40, 0.42, 10), slideM, 0.55, 0, 0, slide, false); const sh = add(new THREE.TubeGeometry(c, 40, 0.02, 4), slideM, 0, -0.2, 0, slide, false); sh.scale.set(14, 1, 1); }
// the van (hijackers disguised as airport security) + running figures
const van = group(0, 0, 0); add(new THREE.BoxGeometry(5, 2.2, 2.2), mat(0xe8e6e0, 0.5), 0, 1.5, 0, van); add(new THREE.BoxGeometry(1.6, 1.0, 2.0), mat(0x1a2a3a, 0.2), 1.7, 2.0, 0, van, false);
for (const z of [-0.7, 0.7]) add(new THREE.SphereGeometry(0.16, 8, 6), basic(HDR(3, 3, 2.5)), 2.52, 1.0, z, van, false); for (const [x, z] of [[1.6, 1.1], [-1.6, 1.1], [1.6, -1.1], [-1.6, -1.1]]) add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14).rotateX(Math.PI / 2), mat(0x111111, 0.9), x, 0.42, z, van);
add(new THREE.BoxGeometry(0.4, 0.15, 1.6), basic(HDR(0.4, 0.8, 3)), 0, 2.65, 0, van, false);
const runners = []; for (let i = 0; i < 4; i++) runners.push(await cutout(darkSVG, { h: 1.8, res: 600 }));

// ================================================================ CABIN SET (3-4-3, bins, PSU with oxygen-mask doors, lights)
const cabin = group(CB.x, 0, 0);
const wallC = (() => { const c = cv(1024, 512), g = c.getContext('2d'); g.fillStyle = '#e6e0d4'; g.fillRect(0, 0, 1024, 512); for (let x = 32; x < 1024; x += 128) { g.fillStyle = '#c8c0b0'; g.beginPath(); g.roundRect(x, 160, 64, 110, 26); g.fill(); g.fillStyle = '#0a1426'; g.beginPath(); g.roundRect(x + 8, 170, 48, 90, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 4; k++) g.fillRect(x + 12 + 40 * hash(x + k), 175 + 80 * hash(x * 3 + k), 2, 2); }
  const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(10, 1); return t; })();
add(new THREE.CylinderGeometry(3.05, 3.05, 60, 48, 1, true, Math.PI * 0.08, Math.PI * 1.84).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: wallC, side: THREE.BackSide, roughness: 0.8 }), -10, 1.9, 0, cabin, false);
const carpet = (() => { const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a4a7a'; for (let i = 0; i < 40; i++) g.fillRect(256 * hash(i), 256 * hash(i * 3), 8, 8); const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 3); return t; })();
add(new THREE.PlaneGeometry(60, 6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 }), -10, 0, 0, cabin, false).receiveShadow = true;
const SEATZ = [-2.35, -1.85, -1.35, -0.75, -0.25, 0.25, 0.75, 1.35, 1.85, 2.35], ROWS = 52, ROWX = (r) => 8 - r * 0.84;
const seatFab = (() => { const c = cv(128, 128), g = c.getContext('2d'); g.fillStyle = '#c23a2a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#a82a1e'; g.lineWidth = 4; for (let i = 0; i < 128; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); } return tex(c); })();
const seatM = new THREE.MeshStandardMaterial({ map: seatFab, roughness: 0.85 }), seatN = ROWS * SEATZ.length;
const sBase = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.14, 0.44), seatM, seatN), sBack = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.72, 0.44), seatM, seatN), sHead = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.2, 0.4), mat(0xf4f2ec, 0.8), seatN), sArm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.06, 0.05), mat(0x5a5e66, 0.6), seatN);
{ const m4 = new THREE.Matrix4(); let i = 0; for (let r = 0; r < ROWS; r++) for (const z of SEATZ) { const x = ROWX(r); m4.makeTranslation(x, 0.5, z); sBase.setMatrixAt(i, m4); m4.makeTranslation(x - 0.24, 0.92, z); sBack.setMatrixAt(i, m4); m4.makeTranslation(x - 0.25, 1.24, z); sHead.setMatrixAt(i, m4); m4.makeTranslation(x, 0.68, z + 0.24); sArm.setMatrixAt(i, m4); i++; } }
for (const im of [sBase, sBack, sHead, sArm]) { im.castShadow = true; im.receiveShadow = true; cabin.add(im); }
const binM = new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 0.6 });
for (const z of [-2.3, 2.3]) { add(new THREE.BoxGeometry(60, 0.55, 0.9), binM, -10, 2.35, z, cabin, false); for (let x = -40; x < 20; x += 1.7) add(new THREE.BoxGeometry(0.02, 0.5, 0.02), mat(0xb8b0a0, 0.6), x, 2.35, z + Math.sign(-z) * 0.46, cabin, false); }
add(new THREE.BoxGeometry(60, 0.5, 1.5), binM, -10, 2.55, 0, cabin, false);
// PSU strip: reading lights + attendant call + oxygen-mask doors (with an "O2" mark)
const psuC = (() => { const c = cv(512, 64), g = c.getContext('2d'); g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, 512, 64); for (let x = 0; x < 512; x += 128) { g.fillStyle = '#fff6d0'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + 18 + k * 18, 32, 7, 0, 7); g.fill(); } g.fillStyle = '#3a6ad8'; g.beginPath(); g.arc(x + 80, 32, 6, 0, 7); g.fill();
  g.strokeStyle = '#a89c88'; g.lineWidth = 3; g.strokeRect(x + 92, 10, 32, 44); g.fillStyle = '#ffc21a'; g.font = '700 14px sans-serif'; g.fillText('O₂', x + 98, 38); } const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(60 / 1.7, 1); return t; })();
for (const z of [-1.95, 1.95]) add(new THREE.BoxGeometry(60, 0.04, 0.4), new THREE.MeshStandardMaterial({ map: psuC, roughness: 0.6, emissive: 0xffffff, emissiveMap: psuC, emissiveIntensity: 0.25 }), -10, 2.06, z, cabin, false);
const mask = group(1.25, 2.04, -1.95, cabin); add(new THREE.BoxGeometry(0.35, 0.02, 0.32), mat(0xd8d2c4, 0.6), 0, -0.12, 0.17, mask, false).rotation.x = 1.2; add(new THREE.CylinderGeometry(0.07, 0.06, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: 0.5, emissive: 0x3a2a00 }), 0, -0.08, 0, mask, false); add(new THREE.SphereGeometry(0.08, 10, 8).scale(1, 0.6, 1), new THREE.MeshStandardMaterial({ color: 0xffe8a0, transparent: true, opacity: 0.6 }), 0, -0.02, 0.1, mask, false);
const coveM = basic(HDR(2.2, 1.8, 1.2)); for (const z of [-0.9, 0.9]) add(new THREE.BoxGeometry(60, 0.05, 0.12), coveM, -10, 2.84, z, cabin, false);
const emerM = basic(HDR(2.6, 0.9, 0.2)); for (const z of [-1.05, 1.05]) for (let x = -38; x < 20; x += 0.9) add(new THREE.BoxGeometry(0.12, 0.02, 0.05), emerM, x, 0.01, z, cabin, false);
const cabL = [V(4, 2.6, 0), V(-6, 2.6, 0), V(-16, 2.6, 0)].map((p) => { const l = new THREE.PointLight(0xffe2b0, 18, 14, 1.6); l.position.copy(p); cabin.add(l); return l; });
// emergency exit (front of the set, left side): a door that swings out, the night outside
const exitDoor = group(9.6, 0.05, -3.0, cabin); add(new THREE.BoxGeometry(1.1, 1.95, 0.12), mat(0xd8d2c4, 0.6), 0.55, 0.98, 0, exitDoor, false); add(new THREE.BoxGeometry(0.4, 0.06, 0.08), mat(0xc8281a, 0.5), 0.55, 1.1, 0.1, exitDoor, false);
add(new THREE.PlaneGeometry(1.2, 2.0), basic(HDR(0.02, 0.03, 0.08)), 10.15, 1.0, -3.04, cabin, false);
add(new THREE.BoxGeometry(2.6, 2.4, 0.2), mat(0xd8d2c4, 0.7), 10.2, 1.2, -3.12, cabin, false).position.y = 2.3;
add(new THREE.BoxGeometry(0.5, 0.18, 0.05), basic(HDR(2.6, 0.2, 0.15)), 10.15, 2.2, -2.95, cabin, false);
const doorLight = new THREE.SpotLight(0xc8d8ff, 0, 14, 0.7, 0.5, 1.2); doorLight.position.set(CB.x + 10.2, 2.0, -4.5); doorLight.target.position.set(CB.x + 9.2, 0.8, -1.2); scene.add(doorLight, doorLight.target);
const iphone = group(9.85, 1.45, -2.9, cabin); add(new THREE.BoxGeometry(0.28, 0.4, 0.06), mat(0x3a3e46, 0.5), 0, 0, 0, iphone, false); add(new THREE.BoxGeometry(0.08, 0.3, 0.07), mat(0x111111, 0.5), -0.07, 0, 0.04, iphone, false); const iLamp = add(new THREE.SphereGeometry(0.025, 8, 6), basic(HDR(3, 0.2, 0.1)), 0.08, 0.12, 0.04, iphone, false);
const muzzle = []; for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(3, 2.2, 0.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); s.position.set(CB.x - 22 - i * 3, 1.4, (i - 1) * 0.6); s.scale.setScalar(1.6); scene.add(s); muzzle.push(s); }
// passengers (cut-outs in the front rows), Neerja, hijacker at the far end, three kids
const PAX = []; const shirts = ['#3a7ad8', '#e8a03a', '#4aa86a', '#d84a7a', '#7a5ad8', '#e8e0d0'], hairs = ['#1d1612', '#3a2a1c', '#6a6a6a', '#1d1612'];
const paxSV = [0, 1, 2, 3, 4, 5].map((i) => seatedSVG(SK[i % 4], shirts[i], hairs[i % 4], { beard: i === 2, cap: i === 4 ? '#e8e8e8' : null, smile: false }));
const paxTex = []; for (const s of paxSV) paxTex.push(await cutout(s, { h: 0.72, res: 420, parent: cabin }));
paxTex.forEach((p) => (p.visible = false));
for (let r = 1; r < 16; r++) for (let k = 0; k < SEATZ.length; k++) { if (hash(r * 13 + k) < 0.25) continue; const src = paxTex[(r * 7 + k) % paxTex.length], g2 = src.clone(); g2.visible = true; g2.position.set(ROWX(r) - 0.05, 0.6, SEATZ[k]); g2.rotation.y = Math.PI / 2; cabin.add(g2); PAX.push(g2); }
const neerja = await cutout(neerjaSVG, { h: 1.68, res: 900, parent: cabin }); neerja.rotation.y = Math.PI / 2;
const hij = await cutout(darkSVG, { h: 1.8, res: 700, parent: cabin }); hij.rotation.y = Math.PI / 2; hij.position.set(-14, 0, 1.05);
const kids = []; for (let i = 0; i < 3; i++) { const k = await cutout(kidSVG(SK[(i + 1) % 4], ['#ff8a3a', '#5ad0a0', '#ff6aa0'][i], hairs[i % 3], { smile: false }), { h: 0.95 + 0.12 * i, res: 500, parent: cabin }); k.rotation.y = Math.PI / 2; kids.push(k); }
// passports (blue booklets) + galley trash bin
const pp = []; const ppM = new THREE.MeshStandardMaterial({ color: 0x1a3a8a, roughness: 0.6, emissive: 0x0a1a4a, emissiveIntensity: 0.6 });
for (let i = 0; i < 8; i++) { const m = add(new THREE.BoxGeometry(0.13, 0.02, 0.09), ppM, 0, 0, 0, cabin, false); add(new THREE.BoxGeometry(0.05, 0.021, 0.04), mat(0xd8b02a, 0.4), 0, 0, 0, m, false); pp.push(m); }
const bin = group(7.2, 0, 1.6, cabin); add(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 20), mat(0x9aa0a8, 0.4, 0.7), 0, 0.35, 0, bin); add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), mat(0x6a6e74, 0.4, 0.7), 0, 0.72, 0, bin, false);
const ppGlow = particles(40, HDR(0.6, 1.2, 3), 0.08); ppGlow.p.material.map = dotTex;

// ================================================================ COCKPIT SET (overhead hatch, ropes, alert lamp)
const ck = group(KP.x, 0, 0);
add(new THREE.CylinderGeometry(2.4, 2.4, 6, 32, 1, true).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a3e46, side: THREE.BackSide, roughness: 0.8 }), 0, 1.6, 0, ck, false);
const panC = (() => { const c = cv(1024, 384), g = c.getContext('2d'); g.fillStyle = '#1a1c22'; g.fillRect(0, 0, 1024, 384); for (let i = 0; i < 26; i++) { const x = 40 + (i % 13) * 76, y = 60 + Math.floor(i / 13) * 150; g.fillStyle = '#0a0c10'; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.strokeStyle = '#e8e8e8'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22 * Math.cos(i), y + 22 * Math.sin(i)); g.stroke(); }
  return tex(c); })();
add(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshStandardMaterial({ map: panC, emissive: 0xffffff, emissiveMap: panC, emissiveIntensity: 0.6 }), 2.2, 1.25, 0, ck, false).rotation.y = -Math.PI / 2;
add(new THREE.PlaneGeometry(3.2, 0.9), basic(HDR(0.01, 0.015, 0.05)), 2.4, 2.25, 0, ck, false).rotation.y = -Math.PI / 2;
for (let i = 0; i < 40; i++) add(new THREE.PlaneGeometry(0.012, 0.012), basic(HDR(2, 2, 2)), 2.38, 1.9 + 0.7 * hash(i * 3), (hash(i) - 0.5) * 3, ck, false).rotation.y = -Math.PI / 2;
for (const z of [-0.7, 0.7]) { add(new THREE.BoxGeometry(0.6, 0.12, 0.55), mat(0x5a4a3a, 0.8), 0.6, 0.55, z, ck); add(new THREE.BoxGeometry(0.12, 0.9, 0.55), mat(0x5a4a3a, 0.8), 0.3, 1.0, z, ck); }
const alarm = add(new THREE.SphereGeometry(0.09, 12, 8), basic(HDR(3, 0.2, 0.1)), 2.1, 1.95, 0.9, ck, false);
add(new THREE.BoxGeometry(0.9, 0.05, 0.7), mat(0x1a1c22, 0.6), -0.3, 3.2, 0, ck, false); const hatchLight = add(new THREE.PlaneGeometry(0.8, 0.6).rotateX(Math.PI / 2), basic(HDR(0.4, 0.5, 1.0)), -0.3, 3.15, 0, ck, false);
for (const z of [-0.2, 0.2]) rod(V(-0.3, 3.2, z), V(-0.1, 0.2, z * 2), 0.015, mat(0xe8d8b0, 0.8), ck);
const pilots = []; for (let i = 0; i < 2; i++) { const p = await cutout(pilotSVG(i ? '#f4f4f4' : '#e8eef8'), { h: 1.75, res: 700, parent: ck }); p.rotation.y = Math.PI / 2; pilots.push(p); }
const sigDot = particles(30, HDR(3, 0.6, 0.3), 0.6); sigDot.p.material.map = dotTex;

// ================================================================ CAKE (23rd birthday) + MEDAL (Ashoka Chakra)
const bokeh = particles(50, HDR(1.2, 0.8, 0.45), 0.32); bokeh.p.material.map = dotTex; for (let i = 0; i < bokeh.n; i++) bokeh.pos.set([CK.x - 6 + 12 * hash(i), 0.5 + 4 * hash(i * 3), -6 - 4 * hash(i * 5)], i * 3); bokeh.geo.attributes.position.needsUpdate = true;
const cake = group(CK.x, 0, 0); add(new THREE.CylinderGeometry(2.4, 2.4, 0.2, 48), mat(0x3a2a22, 0.8), 0, 0.1, 0, cake);
add(new THREE.CylinderGeometry(0.62, 0.62, 0.42, 40), mat(0xf6e8d8, 0.6), 0, 0.41, 0, cake); add(new THREE.CylinderGeometry(0.64, 0.64, 0.08, 40), mat(0xff8ab0, 0.5), 0, 0.64, 0, cake);
for (let i = 0; i < 16; i++) add(new THREE.SphereGeometry(0.05, 8, 6), mat(0xff8ab0, 0.5), Math.cos(i / 16 * TAU) * 0.6, 0.66, Math.sin(i / 16 * TAU) * 0.6, cake, false);
const numC = cv(256, 160), ng = numC.getContext('2d'); ng.fillStyle = '#ffd24a'; ng.font = '900 140px sans-serif'; ng.textAlign = 'center'; ng.fillText('23', 128, 135);
add(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshStandardMaterial({ map: tex(numC), transparent: true, roughness: 0.5 }), 0, 0.84, 0.05, cake, false); add(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), mat(0x222222), 0, 1.01, 0.05, cake, false);
const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: HDR(3, 1.8, 0.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); flame.position.set(CK.x, 1.1, 0.05); flame.scale.set(0.1, 0.18, 1); scene.add(flame);
const candleL = new THREE.PointLight(0xffa040, 4, 5, 1.6); candleL.position.set(CK.x, 1.2, 0.3); scene.add(candleL);
const wisp = particles(60, new THREE.Color(0.5, 0.5, 0.52), 0.12, { additive: false, opacity: 0.5 }); wisp.p.material.map = dotTex;
const medal = group(MD.x, 1.6, 0); const gold = new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 1, roughness: 0.22, envMap: ENV, envMapIntensity: 1.4 });
add(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 64).rotateX(Math.PI / 2), gold, 0, 0, 0, medal); add(new THREE.TorusGeometry(0.56, 0.03, 10, 64), gold, 0, 0, 0.04, medal, false);
for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, sp = add(new THREE.BoxGeometry(0.018, 0.3, 0.02), gold, Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0.045, medal, false); sp.rotation.z = -a; }
add(new THREE.TorusGeometry(0.34, 0.025, 8, 48), gold, 0, 0, 0.045, medal, false); add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16).rotateX(Math.PI / 2), gold, 0, 0, 0.05, medal, false);
for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, lf = add(new THREE.SphereGeometry(0.05, 8, 6).scale(1, 0.5, 0.5), gold, Math.sin(a) * 0.46, Math.cos(a) * 0.46, 0.04, medal, false); lf.rotation.z = -a; }
const ribbon = group(0, 0.62, 0, medal); add(new THREE.BoxGeometry(0.5, 0.9, 0.02), new THREE.MeshStandardMaterial({ color: 0x1a8a3a, roughness: 0.6 }), 0, 0.5, -0.01, ribbon, false); add(new THREE.BoxGeometry(0.06, 0.9, 0.022), new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.6 }), 0, 0.5, -0.008, ribbon, false);
add(new THREE.BoxGeometry(0.56, 0.08, 0.05), gold, 0, 0.06, 0, ribbon, false);
add(new THREE.CylinderGeometry(3, 3, 0.1, 48), new THREE.MeshStandardMaterial({ color: 0x3a0a14, roughness: 0.9 }), MD.x, 0, 0, scene);
const spot = new THREE.SpotLight(0xfff0d8, 22, 20, 0.4, 0.6, 1.4); spot.position.set(MD.x + 2, 6, 4); spot.target.position.set(MD.x, 1.6, 0); scene.add(spot, spot.target);
const lanterns = particles(260, HDR(3, 2.0, 0.9), 0.5); lanterns.p.material.map = dotTex;

// ================================================================ photos
const PH = { b747: await img('img/b747.jpg'), stamp: await img('img/stamp.jpg'), neerja: await img('img/neerja.jpg') };
function paper(g, im, x, y, w, rot, a, cap) {
  if (!im || a <= 0.001) return; const iw = im.naturalWidth, ih = im.naturalHeight, h = w * ih / iw, b = Math.max(14, w * 0.04), ch = cap ? 54 : 0;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#f5f0e3'; g.beginPath(); g.moveTo(-w / 2 - b, -h / 2 - b); g.lineTo(w / 2 + b, -h / 2 - b); for (let i = 0; i <= 40; i++) g.lineTo(w / 2 + b - i / 40 * (w + 2 * b), h / 2 + b + ch + 8 * hash(i * 3.1)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h / 2, w, h);
  if (cap) { g.fillStyle = '#2a2622'; g.font = '800 28px BalooD, BalooL, sans-serif'; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 + b + 36); }
  g.fillStyle = 'rgba(238,224,170,0.85)'; for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.36, -h / 2 - b * 0.6); g.rotate(s * 0.5); g.fillRect(-46, -14, 92, 28); g.restore(); } g.restore();
}

// ================================================================ cameras + film
const NIGHT = { e: -16, az: 2.2, sun: 0.35, sunCol: '#8aa0ff', ambI: 0.35, amb: '#5a6a9a', fog: 0.0016, fogCol: '#0a0e18', exposure: 1.35, dof: 0.6 };
const CAB = { sky: false, e: 70, az: 2.0, sun: 0.25, ambI: 0.55, amb: '#ffe8c8', fog: 0, exposure: 1.1, dof: 0.8 };
const DARK = { ...CAB, ambI: 0.12, amb: '#6a7ab0', exposure: 1.4 };
const COCK = { sky: false, e: 60, sun: 0.2, ambI: 0.5, amb: '#9ab0d8', fog: 0, exposure: 1.2, dof: 0.6 };
const WARM = { sky: false, e: 50, az: 2.0, sun: 0.4, sunCol: '#ffb070', ambI: 0.25, amb: '#ffb080', fog: 0, exposure: 1.3, dof: 1.0 };
const MEDL = { ...WARM, ambI: 0.15, exposure: 0.85 };
const c = (x, y, z) => V(CB.x + x, y, z), k = (x, y, z) => V(KP.x + x, y, z), q = (x, y, z) => V(CK.x + x, y, z), m = (x, y, z) => V(MD.x + x, y, z);
const KEYS = [
  [0, 0, c(9.4, 1.45, 1.05), c(4.6, 1.2, 1.0), 40, CAB], [0.05, 3.4, c(8.2, 1.4, 1.05), c(4.6, 1.25, 1.0), 38, CAB],
  [3.5, 3.5, V(70, 9, 56), V(0, 8, 0), 40, NIGHT], [3.55, 8.8, V(56, 6, 44), V(2, 7, 0), 42, NIGHT],
  [8.94, 8.94, V(62, 6, -44), V(28, 4, -6), 44, NIGHT], [8.98, 12.1, V(56, 5.5, -38), V(27, 4, -6), 44, NIGHT],
  [12.21, 12.21, c(8.7, 1.45, 1.0), c(9.6, 1.3, -2.3), 44, CAB], [12.25, 15.2, c(8.85, 1.4, 0.6), c(9.6, 1.35, -2.3), 40, CAB],
  [15.3, 15.3, k(-2.7, 1.5, 0.9), k(0.3, 1.9, 0), 54, COCK], [15.35, 18.9, k(-2.8, 1.4, 1.1), k(0.0, 2.2, 0), 54, COCK],
  [18.98, 18.98, c(8.4, 1.7, 0.6), c(4.6, 1.0, 0), 44, CAB], [19.0, 24.3, c(7.9, 1.6, 0.9), c(4.6, 0.9, 0.2), 44, CAB],
  [24.42, 24.42, c(9.0, 1.7, 0.2), c(-2, 1.3, 0), 44, CAB], [24.45, 25.4, c(8.6, 1.65, 0.1), c(-2, 1.3, 0), 44, CAB], [25.5, 28.2, c(8.2, 1.6, 0.05), c(-3, 1.3, 0), 44, DARK],
  [28.28, 28.28, V(36, 3, -26), V(18, 3.5, -6), 44, NIGHT], [28.32, 31.3, V(33, 2.6, -23), V(18, 3.0, -7), 44, NIGHT],
  [31.4, 31.4, c(8.75, 1.3, 1.0), c(9.9, 0.95, -2.1), 46, DARK], [31.45, 37.6, c(8.85, 1.2, 0.65), c(9.9, 0.9, -2.1), 42, DARK],
  [38.18, 38.18, q(1.4, 1.2, 2.2), q(0, 0.85, 0), 34, WARM], [38.22, 40.6, q(1.0, 1.1, 1.7), q(0, 0.9, 0), 32, WARM],
  [40.68, 40.68, m(0.2, 1.9, 3.4), m(0, 1.75, 0), 36, MEDL], [40.72, 45.0, m(-0.3, 1.8, 2.7), m(0, 1.8, 0), 36, MEDL],
  [45.08, 45.08, V(80, 6, 52), V(0, 16, 0), 44, NIGHT], [45.12, 49.4, V(72, 5, 46), V(0, 20, 0), 46, NIGHT]];
const F = film({ total, keys: KEYS, exposure: 1.0, shutter: 0.3 / 30,
  hits: [[11.32, 0.004], [27.22, 0.006], [37.42, 0.006]],
  titles: [[-1, 3.4, 'सिर्फ़ 22 साल…', 104, '#ffd24a', 300, 'और 2 दिन बाद जन्मदिन'], [9.0, 12.0, 'विमान पर हमला!', 104, '#ff5a4a', 300],
    [12.5, 15.2, 'चुपके से… ख़तरे का कोड', 84, '#ffb21a', 300], [16.0, 18.9, 'अब ये विमान उड़ नहीं सकता', 76, '#ff7a5a', 300, 'पायलट ऊपर के रास्ते से निकल गए'],
    [20.8, 24.3, 'पासपोर्ट छिपा दिए', 96, '#7fd8ff', 300, 'कुछ सीटों के नीचे, कुछ कूड़े में'], [25.5, 28.2, 'डर… अँधेरा…', 104, '#ffffff', 300],
    [28.4, 31.3, 'इमरजेंसी दरवाज़ा खुला!', 90, '#ffc21a', 300], [33.4, 37.3, 'तीन बच्चों को बचाया', 92, '#ffd24a', 300, 'ख़ुद आगे खड़ी रही'],
    [41.2, 45.0, 'अशोक चक्र', 128, '#ffd24a', 300, 'सबसे कम उम्र में ये सम्मान'], [45.2, 999, 'बाईस साल की उम्र…', 92, '#ffd24a', 300, 'और सैकड़ों ज़िंदगियाँ उसके नाम']],
  pills: [[3.7, 8.8, '5 सितंबर 1986  •  कराची', 1300, '#ffd24a'], [6.3, 8.8, 'पैन ऐम फ़्लाइट 73  •  379 लोग सवार', 1390, '#7fd8ff'], [1.3, 3.3, 'सीनियर पर्सर: नीरजा भनोट', 1300, '#ff9ad0']],
  labels: [[0.6, 3.3, 'ऑक्सीजन मास्क (ऊपर बंद खाने में)', c(1.25, 2.0, -1.95), -140, -260, '#ffc21a']],
  overlay: (g, t, { txt, pill }) => {
    if (t >= 24.42 && t < 28.2) { const h = Math.min(17, (t - 24.42) * 6), a = seg(t, 24.5, 24.8) * (1 - seg(t, 27.9, 28.2)); g.save(); g.globalAlpha = a; g.translate(540, 1180); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 90, 0, 7); g.stroke();
      g.rotate(t * 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -70); g.stroke(); g.restore(); txt(`${Math.floor(h)} घंटे`, 540, 1330, 64, '#ffffff', a, 1, 9); }
    if (t >= 16.2 && t < 18.9) { const a = seg(t, 16.3, 16.6) * (1 - seg(t, 18.6, 18.9)); g.save(); g.globalAlpha = a; g.strokeStyle = '#ff3a2a'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(380, 820); g.lineTo(700, 1140); g.moveTo(700, 820); g.lineTo(380, 1140); g.stroke(); g.restore(); }
    for (const at of [27.22, 27.5, 27.75]) if (t >= at && t < at + 0.08) { g.save(); g.fillStyle = 'rgba(255,220,160,0.25)'; g.fillRect(0, 0, W, H); g.restore(); }
    if (t >= 37.2 && t < 38.3) { g.save(); g.fillStyle = `rgba(255,245,230,${0.85 * seg(t, 37.2, 37.6) * (1 - seg(t, 37.95, 38.3))})`; g.fillRect(0, 0, W, H); g.restore(); }
    const card = (im, a, b2, x, y, w, rot, cap) => { if (t < a || t > b2) return; const kk = backOut(seg(t, a, a + 0.4), 1.6), o = 1 - smooth(seg(t, b2 - 0.3, b2)); paper(g, im, x, y + 60 * (1 - kk) + 120 * (1 - o), w * kk, rot + 0.02 * Math.sin(t), o, cap); };
    card(PH.b747, 6.0, 8.85, 540, 1080, 880, -0.02, 'पैन ऐम का बोइंग 747 (उसी दौर की असली तस्वीर)');
    card(PH.stamp, 42.4, 45.0, 540, 1130, Math.min(480, (PH.stamp?.naturalWidth || 318) * 1.5), 0.03, 'भारत का डाक टिकट, 2004 (असली)');
    card(PH.neerja, 46.0, 49.4, 540, 1060, Math.min(420, (PH.neerja?.naturalWidth || 253) * 1.6), -0.03, 'नीरजा भनोट (1963–1986)');
  } });
const { on } = F;

// ================================================================ animation
on((t) => {
  // van + runners (8.9-12.2)
  const vk = clamp((t - 8.6) / 2.0), vx = lerp(90, 31, easeOut(vk)); van.visible = t >= 8.6 && t < 12.3; van.position.set(vx, 0, -12); van.rotation.y = 0;
  runners.forEach((r, i) => { const rk = clamp((t - 10.3 - i * 0.18) / 1.6); r.visible = van.visible && t > 10.2 + i * 0.18; const p = V(31 - i * 0.8, 0, -10.5).lerp(V(27.2, 0.6 + 6.5 * smooth(clamp((rk - 0.4) / 0.6)), -6.4 + 0.3 * i), rk); r.position.copy(p); r.rotation.y = -0.8; });
  beacon.material.color.setRGB(3, 0.2, 0.1).multiplyScalar(Math.sin(t * 6) > 0.6 ? 1 : 0.05);
  // rear door + slide (28.3-31.3)
  const dk = smooth(seg(t, 28.5, 29.2)), sk = backOut(seg(t, 29.0, 29.9), 1.3); doorR.rotation.y = -1.9 * dk; slide.visible = t > 29.0; slide.scale.set(1, Math.max(0.01, sk), Math.max(0.01, sk));
  // cabin lights: normal → dark at 25.5 (emergency floor lights only)
  const dark = t >= 25.5 && t < 38.2; cabL.forEach((l) => (l.intensity = dark ? 0 : 18)); doorLight.intensity = t >= 28.6 && t < 38.2 ? 60 : 0; coveM.color.setRGB(2.2, 1.8, 1.2).multiplyScalar(dark ? 0.02 : 1); emerM.color.setRGB(2.6, 0.9, 0.2).multiplyScalar(dark ? 1.4 : 0.4);
  muzzle.forEach((s, i) => { const at = [27.22, 27.5, 27.75][i]; s.material.opacity = t >= at && t < at + 0.07 ? 1 : 0; });
  // Neerja: hook (aisle), code beat (at the interphone by the door), passports, kids (shielding)
  let np = V(4.6, 0, 1.05); if (t >= 12.21 && t < 18.98) np = V(9.25, 0, -1.9); else if (t >= 18.98 && t < 24.42) np = V(6.2 - 1.2 * seg(t, 19.2, 23.8), 0, 1.05); else if (t >= 24.42 && t < 31.4) np = V(3.5, 0, 0.05); else if (t >= 31.4) np = V(9.35, 0, -0.95);
  neerja.position.copy(np); neerja.rotation.y = (t >= 31.4 || (t >= 12.21 && t < 18.98)) ? -0.37 : Math.PI / 2; neerja.userData.m.material.opacity = t >= 37.3 ? 1 - seg(t, 37.3, 38.0) : 1;
  kids.forEach((kd, i) => { kd.visible = t >= 31.4 && t < 38.2; kd.position.set(9.72 + 0.33 * (i - 1), 0, -1.62 + 0.13 * (i - 1)); kd.rotation.y = -0.37; });
  hij.visible = t >= 18.98 && t < 31.4; hij.position.x = -14 + 0.6 * Math.sin(t * 0.7);
  exitDoor.rotation.y = t >= 28.28 ? -1.6 * smooth(seg(t, 28.4, 29.0)) : 0;
  // passports fly to under-seat / bin (20.8-24.3)
  pp.forEach((p, i) => { const a = 20.9 + i * 0.38, kk = clamp((t - a) / 0.6); p.visible = t >= 18.98 && t < 24.42; const from = V(np.x + 0.15, 1.05, np.z), to = i % 3 === 2 ? V(7.2, 0.7, 1.6) : V(ROWX(1 + (i % 6)) + 0.1, 0.25, SEATZ[3 + (i % 4)]);
    const p2 = t < a ? from.clone().add(V(0.05 * i, 0.03 * i, 0)) : from.clone().lerp(to, easeInOut(kk)).add(V(0, Math.sin(kk * Math.PI) * 0.5, 0)); p.position.copy(p2); p.rotation.set(kk * 6, kk * 3, 0); });
  for (let i = 0; i < ppGlow.n; i++) { const P = pp[i % pp.length]; const on2 = P.visible && t > 20.8; const wp = on2 ? P.position.clone().add(CB).add(V((hash(i) - 0.5) * 0.15, (hash(i * 3) - 0.5) * 0.15, (hash(i * 5) - 0.5) * 0.15)) : V(0, -999, 0); ppGlow.pos.set([wp.x, wp.y, wp.z], i * 3); } ppGlow.geo.attributes.position.needsUpdate = true;
  // cockpit: alarm, signal, pilots climb out (15.3-18.9)
  iLamp.material.color.setRGB(3, 0.2, 0.1).multiplyScalar(t > 13.4 && t < 15.3 && Math.sin(t * 16) > 0 ? 1 : 0.05); alarm.material.color.setRGB(3, 0.2, 0.1).multiplyScalar(t > 15.3 && Math.sin(t * 14) > 0 ? 1 : 0.1);
  pilots.forEach((p, i) => { const kk = clamp((t - 15.9 - i * 0.7) / 1.6); p.visible = t >= 15.3 && t < 18.98; p.position.set(-0.3 + 0.05 * i, 0.15 + 3.2 * easeInOut(kk), (i - 0.5) * 0.5); p.userData.m.material.opacity = 1 - seg(kk, 0.85, 1); });
  hatchLight.material.color.setRGB(0.4, 0.5, 1.0).multiplyScalar(t > 15.6 ? 2 : 0.3);
  for (let i = 0; i < sigDot.n; i++) { const kk = ((t - 13.0) * 1.2 + i / sigDot.n * 0.4) % 1, on2 = t > 13.4 && t < 15.3; sigDot.pos.set(on2 ? [CB.x + 9.85 + 4 * kk, 1.6 + 0.9 * kk, -2.8 + 1.5 * kk] : [0, -999, 0], i * 3); } sigDot.geo.attributes.position.needsUpdate = true;
  // cake candle: flicker, blown out softly at 40.2
  const out = seg(t, 40.1, 40.4); flame.scale.set(0.1 * (1 - out) + 0.001, (0.18 + 0.03 * Math.sin(t * 23)) * (1 - out) + 0.001, 1); candleL.intensity = 4 * (1 - out) * (0.9 + 0.1 * Math.sin(t * 31));
  for (let i = 0; i < wisp.n; i++) { const kk = (t - 40.2) * 0.5 + hash(i) * 0.3; wisp.pos.set(t > 40.2 && t < 40.68 ? [CK.x + 0.05 * Math.sin(kk * 12 + i), 1.1 + kk * 0.8, 0.05] : [0, -999, 0], i * 3); } wisp.geo.attributes.position.needsUpdate = true;
  medal.rotation.y = -0.5 + 0.35 * Math.sin((t - 40.68) * 0.6) + 0.4 * (1 - easeOut(seg(t, 40.68, 42)));
  // lanterns: saved lives rising over the jet (45-49.4)
  for (let i = 0; i < lanterns.n; i++) { const kk = clamp((t - 45.1 - 1.8 * hash(i * 7)) / 3.4); lanterns.pos.set(t > 45.1 ? [-25 + 55 * hash(i), 4 + 40 * easeOut(kk) + 2 * Math.sin(t + i), -12 + 24 * hash(i * 3)] : [0, -999, 0], i * 3); } lanterns.geo.attributes.position.needsUpdate = true;
});
