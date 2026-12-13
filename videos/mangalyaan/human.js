// Full-3D people built in code (no paper cut-outs): jointed bodies, clothes, faces, hair. 1 unit = 1 m.
// makeHuman({ kind: 'man' | 'woman' | 'suit' | 'kid', skin, shirt, pants, saree, border, hair, glasses, h })
//   -> { g, pose(name, t, k) } ; poses: 'stand' | 'sit' | 'type' | 'cheer' | 'clap' | 'worry' | 'point' | 'reach' | 'hold' | 'swing'
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (color, rough = 0.7, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, ...extra });
function part(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
const joint = (x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const cap = (r, len, seg = 12) => new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, seg);
function ribbon(curve, w0, w1 = w0, n = 60, twist = (k) => 0) { const pos = [], idx = [], up = V(0, 0, 1); const fr = curve.computeFrenetFrames(n, false);
  for (let i = 0; i <= n; i++) { const k = i / n, p = curve.getPointAt(k), b = fr.binormals[i].clone(), w = w0 + (w1 - w0) * k; pos.push(p.x - b.x * w / 2, p.y - b.y * w / 2, p.z - b.z * w / 2, p.x + b.x * w / 2, p.y + b.y * w / 2, p.z + b.z * w / 2); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
// skin: physical material with sheen for a soft, living look
const skinMat = (c) => M(c, 0.62, { sheen: 0.15, sheenColor: new THREE.Color(0xc89080), sheenRoughness: 0.7 });
const clothMat = (c, r = 0.85) => M(c, r, { sheen: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.4), sheenRoughness: 0.8 });

export function makeHuman({ kind = 'man', skin = 0x9a6a48, shirt = 0xdfe8f2, pants = 0x2e3440, saree = 0xc8285a, border = 0xe8b84a, hair = 0x16110e, glasses = false, h = 1.0, seed = 0 } = {}) {
  const g = new THREE.Group(), body = joint(0, 0, 0, g); g.scale.setScalar(h);
  const S = skinMat(skin), H = M(hair, 0.45, { sheen: 0.5, sheenColor: new THREE.Color(0x6a5040) }), shoeM = M(0x1a1412, 0.4, { clearcoat: 0.6 });
  const suit = kind === 'suit', woman = kind === 'woman', kidd = kind === 'kid';
  const topM = suit ? clothMat(0xf2f4f8, 0.9) : woman ? clothMat(new THREE.Color(saree).multiplyScalar(0.72).getHex(), 0.75) : clothMat(shirt), botM = suit ? clothMat(0xf2f4f8, 0.9) : clothMat(pants);
  const hips = joint(0, 0.95, 0, body);
  // legs
  const legs = [-1, 1].map((s) => { const hip = joint(s * 0.1, 0, 0, hips); part(cap(0.085, 0.34), botM, 0, -0.24, 0, hip); const knee = joint(0, -0.47, 0, hip);
    part(cap(0.068, 0.35), botM, 0, -0.22, 0, knee); const shoe = part(new THREE.SphereGeometry(0.07, 16, 10), suit ? M(0xc8d8ea, 0.6) : shoeM, 0, -0.45, 0.05, knee); shoe.scale.set(0.95, 0.55, 1.7); return { hip, knee }; });
  // torso (lathe: waist -> chest -> shoulders), slightly flattened front-back
  const spine = joint(0, 0.02, 0, hips);
  const torso = part(lathe([[0.001, -0.06], [0.13, -0.05], [0.158, 0.0], [0.16, 0.1], [0.155, 0.2], [0.172, 0.3], [0.19, 0.38], [0.195, 0.44], [0.17, 0.5], [0.1, 0.54], [0.05, 0.555], [0.001, 0.56]], 36), topM, 0, 0, 0, spine); torso.scale.z = 0.66;
  if (!suit && !woman && !kidd) { part(new THREE.TorusGeometry(0.06, 0.018, 8, 20), topM, 0, 0.545, 0.012, spine).rotation.x = Math.PI / 2 - 0.25;   // collar
    part(new THREE.BoxGeometry(0.07, 0.08, 0.01), M(0xffffff, 0.5), -0.075, 0.36, 0.118, spine);   // ID card
    part(new THREE.BoxGeometry(0.07, 0.02, 0.011), M(0x2a6ad8, 0.5), -0.075, 0.39, 0.119, spine);
    part(new THREE.TorusGeometry(0.152, 0.015, 6, 28), M(0x2a1a14, 0.4), 0, -0.035, 0, spine).rotation.x = Math.PI / 2; }   // belt
  if (woman) {   // saree: pleated skirt to the floor + pallu across the chest over the left shoulder, gold border
    const skirtG = lathe([[0.26, -0.93], [0.25, -0.9], [0.22, -0.6], [0.19, -0.25], [0.16, 0.0]], 48), p = skirtG.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), k = 1 + (y < -0.15 ? 0.04 * Math.sin(a * 14) * Math.min(1, (-y - 0.15) * 3) * (z > 0 ? 1 : 0.3) : 0); p.setX(i, x * k); p.setZ(i, z * k); }
    skirtG.computeVertexNormals(); const sk = part(skirtG, clothMat(saree, 0.6), 0, 0.02, 0, hips); sk.scale.z = 0.85;
    part(new THREE.TorusGeometry(0.255, 0.018, 6, 48), M(border, 0.35, { metalness: 0.6 }), 0, -0.88, 0, hips).rotation.x = Math.PI / 2;
    const pallu = new THREE.CatmullRomCurve3([V(0.15, 0.02, 0.1), V(0.06, 0.25, 0.135), V(-0.08, 0.42, 0.12), V(-0.16, 0.53, 0.02), V(-0.17, 0.5, -0.1), V(-0.15, 0.2, -0.13), V(-0.14, -0.15, -0.12)]);
    const pm = part(ribbon(pallu, 0.2, 0.3), M(saree, 0.6, { side: THREE.DoubleSide, emissive: new THREE.Color(saree).multiplyScalar(0.18), sheen: 0.6, sheenColor: new THREE.Color(saree).lerp(new THREE.Color(0xffffff), 0.4) }), 0, 0, 0, spine);
    const pe = new THREE.CatmullRomCurve3(pallu.getPoints(40).map((p) => p.clone().multiplyScalar(1.0).add(V(0, 0, 0.004)))); part(new THREE.TubeGeometry(pe, 60, 0.008, 6), M(border, 0.35, { metalness: 0.6 }), 0, 0, 0, spine).scale.set(1.04, 1, 1);
    const pb = part(new THREE.TubeGeometry(pallu, 60, 0.08, 8, false), M(border, 0.35, { metalness: 0.5, transparent: true, opacity: 0.0 }), 0, 0, 0, spine); pb.visible = false;
    part(new THREE.TorusGeometry(0.15, 0.012, 6, 28), M(border, 0.35, { metalness: 0.6 }), 0, 0.01, 0, spine).rotation.x = Math.PI / 2; }
  // arms
  const arms = [-1, 1].map((s) => { const sh = joint(s * 0.205, 0.465, 0, spine); part(new THREE.SphereGeometry(woman ? 0.054 : 0.062, 18, 12), topM, -s * 0.01, -0.01, 0, sh); const up = part(cap(woman ? 0.052 : 0.06, 0.22), woman ? S : topM, 0, -0.16, 0, sh);
    if (woman) part(cap(0.056, 0.06), topM, 0, -0.04, 0, sh);
    const el = joint(0, -0.32, 0, sh); part(cap(woman ? 0.045 : 0.05, 0.21), (suit || kidd) ? topM : S, 0, -0.14, 0, el);
    if (!woman && !suit && !kidd) part(cap(0.05, 0.02), topM, 0, -0.02, 0, el);
    const wr = joint(0, -0.29, 0, el); const hand = part(new THREE.SphereGeometry(0.05, 14, 10), suit ? M(0x7ab0e0, 0.5) : S, 0, -0.05, 0.005, wr); hand.scale.set(0.75, 1.15, 0.45);
    part(cap(0.014, 0.035), suit ? M(0x7ab0e0, 0.5) : S, -s * 0.03, -0.04, 0.02, wr).rotation.z = s * 0.6;
    if (woman) part(new THREE.TorusGeometry(0.04, 0.007, 6, 16), M(0xe8b84a, 0.3, { metalness: 0.8 }), 0, -0.25, 0, el).rotation.x = Math.PI / 2;
    return { sh, el, wr }; });
  // neck + head
  const neck = joint(0, 0.545, 0, spine); part(cap(0.055, 0.035), S, 0, 0.03, 0, neck);
  const head = joint(0, 0.065, 0, neck);
  if (suit) {   // hood, goggles, mask
    part(new THREE.SphereGeometry(0.125, 24, 18), topM, 0, 0.1, -0.01, head).scale.set(1, 1.15, 1.05);
    part(new THREE.SphereGeometry(0.1, 20, 14, -0.9, 1.8, 1.0, 0.8), S, 0, 0.1, 0.03, head);
    const gog = part(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 24, 1, true, -1.0, 2.0), M(0x1a2a3a, 0.1, { clearcoat: 1, metalness: 0.3 }), 0, 0.13, 0.02, head);
    part(new THREE.SphereGeometry(0.09, 18, 12, -1.0, 2.0, 1.6, 0.9), M(0xdfe8f2, 0.9), 0, 0.1, 0.035, head);
  } else {
    const skull = part(new THREE.SphereGeometry(0.105, 32, 24), S, 0, 0.11, 0, head); skull.scale.set(0.9, 1.12, 1.0);
    const jaw = part(new THREE.SphereGeometry(0.078, 24, 16), S, 0, 0.065, 0.006, head); jaw.scale.set(1.0, 0.95, 0.95);
    part(new THREE.ConeGeometry(0.016, 0.045, 10), S, 0, 0.1, 0.1, head).rotation.x = Math.PI / 2 + 0.25;   // nose
    for (const s of [-1, 1]) { part(new THREE.SphereGeometry(0.02, 10, 8), S, s * 0.088, 0.105, 0, head).scale.set(0.5, 1, 0.8);   // ears
      const eye = part(new THREE.SphereGeometry(0.0115, 12, 10), M(0xe8e2da, 0.2, { clearcoat: 1 }), s * 0.034, 0.12, 0.087, head);
      part(new THREE.SphereGeometry(0.0075, 10, 8), M(0x1a0e08, 0.1, { clearcoat: 1 }), s * 0.034, 0.12, 0.096, head);
      part(new THREE.SphereGeometry(0.0125, 12, 8, 0, Math.PI * 2, 0, 1.25), S, s * 0.034, 0.1215, 0.087, head).rotation.x = 0.35;
      part(new THREE.BoxGeometry(0.035, 0.007, 0.01), H, s * 0.035, 0.145, 0.09, head).rotation.z = -s * 0.12; }
    part(new THREE.TorusGeometry(0.018, 0.004, 6, 12, Math.PI), M(0x7a3a30, 0.5), 0, 0.058, 0.093, head).rotation.z = Math.PI;   // lips
    if (glasses) for (const s of [-1, 1]) part(new THREE.TorusGeometry(0.022, 0.003, 6, 18), M(0x1a1a1a, 0.3), s * 0.035, 0.122, 0.1, head);
    if (woman) { part(new THREE.SphereGeometry(0.11, 28, 20, 0, Math.PI * 2, 0, 1.05), H, 0, 0.118, -0.004, head).scale.set(0.92, 1.12, 1.0); part(new THREE.SphereGeometry(0.108, 28, 20, Math.PI, Math.PI, 0, 2.2), H, 0, 0.112, -0.006, head).scale.set(0.91, 1.12, 1.0);
      part(new THREE.SphereGeometry(0.055, 16, 12), H, 0, 0.09, -0.11, head);   // bun
      part(new THREE.SphereGeometry(0.006, 8, 6), M(0xd8182a, 0.3), 0, 0.15, 0.098, head);   // bindi
    } else { part(new THREE.SphereGeometry(0.108, 28, 20, 0, Math.PI * 2, 0, 1.0), H, 0, 0.123, -0.004, head).scale.set(0.92, 1.1, 1.0); part(new THREE.SphereGeometry(0.107, 28, 20, Math.PI, Math.PI, 0, 1.75), H, 0, 0.118, -0.006, head).scale.set(0.91, 1.1, 1.0);
      if (seed % 3 === 1) part(new THREE.TorusGeometry(0.03, 0.006, 6, 16, Math.PI), H, 0, 0.075, 0.093, head).rotation.z = Math.PI; }   // moustache
  }
  if (kidd) g.scale.setScalar(h * 0.62);
  const R = (o, x, y, z) => o.rotation.set(x, y, z);
  function pose(name, t = 0, k = 0) {
    const [L, Rr] = arms, ph = seed * 1.7, w = Math.sin(t * 6 + ph);
    R(spine, 0, 0, 0); R(neck, 0, 0, 0); R(head, 0, 0, 0); legs.forEach((l) => { R(l.hip, 0, 0, 0); R(l.knee, 0, 0, 0); }); body.position.y = 0;
    const armSet = (a, s, sx, sz, ex, wx = 0) => { R(a.sh, sx, 0, s * sz); R(a.el, ex, 0, 0); R(a.wr, wx, 0, 0); };
    if (name === 'sit' || name === 'type' || name === 'worry') { legs.forEach((l) => { R(l.hip, -1.5, 0, 0); R(l.knee, 1.5, 0, 0); }); body.position.y = -0.47; R(spine, 0.08, 0, 0); }
    if (name === 'swing') { legs.forEach((l) => { R(l.hip, -1.4, 0, 0); R(l.knee, 1.2 + 0.3 * k, 0, 0); }); body.position.y = -0.45; }
    switch (name) {
      case 'type': armSet(L, -1, -0.55, 0.12, -1.0 + 0.05 * w); armSet(Rr, 1, -0.55, 0.12, -1.0 - 0.05 * w); R(head, 0.25, 0.1 * Math.sin(t * 0.7 + ph), 0); break;
      case 'worry': armSet(L, -1, -0.5, 0.15, -1.0); armSet(Rr, 1, -1.2, 0.25, -2.3); R(head, 0.15, 0, 0.1); break;
      case 'cheer': { const j = Math.abs(Math.sin(t * 5 + ph)); armSet(L, -1, -0.2, 2.7 + 0.15 * j, -0.3); armSet(Rr, 1, -0.2, 2.7 + 0.15 * j, -0.3); body.position.y = 0.06 * j; R(head, -0.25, 0, 0); break; }
      case 'clap': { const c = 0.5 + 0.5 * Math.sin(t * 14 + ph); armSet(L, -1, -0.9, 0.35 - 0.15 * c, -1.25); armSet(Rr, 1, -0.9, 0.35 - 0.15 * c, -1.25); R(head, -0.1, 0, 0); break; }
      case 'point': armSet(L, -1, 0, 0.12, -0.1); armSet(Rr, 1, -1.5, 0.2, -0.15); break;
      case 'reach': armSet(L, -1, -1.0, 0.2, -0.6); armSet(Rr, 1, -1.3, 0.1, -0.3); R(spine, 0.2, 0, 0); break;
      case 'hold': armSet(L, -1, -0.8, 0.1, -1.0); armSet(Rr, 1, -0.8, 0.1, -1.0); break;
      case 'swing': armSet(L, -1, -2.6, 0.12, -0.4); armSet(Rr, 1, -2.6, 0.12, -0.4); R(head, -0.15, 0, 0); break;
      case 'sit': armSet(L, -1, -0.4, 0.1, -0.9); armSet(Rr, 1, -0.4, 0.1, -0.9); break;
      default: armSet(L, -1, 0.05 * Math.sin(t * 0.9 + ph), 0.1, -0.12); armSet(Rr, 1, -0.05 * Math.sin(t * 0.9 + ph), 0.1, -0.12); R(head, 0, 0.15 * Math.sin(t * 0.4 + ph), 0);
    }
  }
  pose('stand'); g.traverse((o) => { if (o.isMesh) o.frustumCulled = true; });
  return { g, pose };
}
