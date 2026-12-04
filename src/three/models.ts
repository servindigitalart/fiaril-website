// Procedural 3D models inspired by three systems of FIARIL's 2026 catalogue (no external files, no licences).
// They are CONCEPTUAL: proportions and colours follow the catalogue photographs (gold-anodised helical
// blade and green locking screws of the PFNA, green-gold anodised LCP plates, polished steel Thompson
// stems), but they are not the manufacturer's geometry, sizes or specifications. Every surface that
// shows them says so, and each one sits next to the real photograph of the system.
import {
  BoxGeometry, BufferGeometry, ConeGeometry, Curve, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh,
  MeshPhysicalMaterial, Path, Quaternion, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3, type Material,
} from 'three';

export const materials = () => ({
  titanium: new MeshPhysicalMaterial({ color: 0xb9bec6, metalness: 1, roughness: 0.32 }),
  steel: new MeshPhysicalMaterial({ color: 0xdfe2e6, metalness: 1, roughness: 0.12 }),
  gold: new MeshPhysicalMaterial({ color: 0xd2b04a, metalness: 1, roughness: 0.3 }),    // anodised helical blade
  green: new MeshPhysicalMaterial({ color: 0x4fae8f, metalness: 0.9, roughness: 0.34 }), // anodised locking screws
  lcp: new MeshPhysicalMaterial({ color: 0x9fbf4a, metalness: 1, roughness: 0.26, iridescence: 0.6, iridescenceIOR: 1.6 }), // green-gold plates
});
export type Materials = ReturnType<typeof materials>;

const Y = new Vector3(0, 1, 0);
/** A mesh whose local +Y axis runs from a to b. */
function between(geo: BufferGeometry, mat: Material, a: Vector3, b: Vector3) {
  const m = new Mesh(geo, mat), d = b.clone().sub(a);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.copy(new Quaternion().setFromUnitVectors(Y, d.normalize()));
  return m;
}

class Helix extends Curve<Vector3> {
  constructor(private r: number, private len: number, private turns: number) { super(); }
  getPoint(t: number, target = new Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return target.set(Math.cos(a) * this.r, t * this.len - this.len / 2, Math.sin(a) * this.r);
  }
}

/** Bone screw along local -Y from its head at the origin. */
export function screw(mat: Material, length = 0.9, r = 0.034) {
  const g = new Group();
  const head = new LatheGeometry([
    new Vector2(0, 0.05), new Vector2(r * 1.9, 0.045), new Vector2(r * 2.15, 0.02), new Vector2(r * 2.1, -0.02), new Vector2(r * 1.2, -0.05), new Vector2(r, -0.06),
  ], 32);
  g.add(new Mesh(head, mat));
  const shaft = new Mesh(new CylinderGeometry(r * 0.78, r * 0.6, length, 20), mat);
  shaft.position.y = -0.06 - length / 2;
  g.add(shaft);
  const thread = new Mesh(new TubeGeometry(new Helix(r * 0.86, length * 0.86, length * 20), 220, r * 0.2, 5), mat);
  thread.position.y = -0.06 - length * 0.53;
  g.add(thread);
  const tip = new Mesh(new ConeGeometry(r * 0.6, 0.08, 16), mat);
  tip.rotation.z = Math.PI; tip.position.y = -0.1 - length;
  g.add(tip);
  return g;
}

/** PFNA: proximal femoral nail (titanium), gold helical blade at ~130°, green distal locking screw. */
export function pfna(m: Materials) {
  const g = new Group();
  // nail profile: wide proximal end tapering to the distal shaft, rounded tip
  const prof = [
    new Vector2(0, 1.45), new Vector2(0.08, 1.45), new Vector2(0.088, 1.4), new Vector2(0.088, 0.62), new Vector2(0.062, 0.34),
    new Vector2(0.058, -1.42), new Vector2(0.045, -1.56), new Vector2(0, -1.6),
  ];
  const nail = new LatheGeometry(prof, 40);
  // proximal mediolateral angle and a gentle anterior bow along the shaft
  const p = nail.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + (y > 0.5 ? (y - 0.5) * 0.1 : 0));
    p.setZ(i, p.getZ(i) + 0.05 * Math.pow(Math.min(0, y - 0.3), 2) / 3.6);
  }
  nail.computeVertexNormals();
  g.add(new Mesh(nail, m.titanium));
  // helical blade: a flat blade twisted a quarter turn along its length, on a round shank
  // blade axis at ~130° to the distal shaft (50° from the nail axis), entering from the lateral side
  const u = new Vector3(-Math.sin((50 * Math.PI) / 180), Math.cos((50 * Math.PI) / 180), 0);
  const axisA = new Vector3(0.22, 0.86, 0), tip = axisA.clone().addScaledVector(u, 1.1);
  const bladeLen = 0.62;
  const blade = new BoxGeometry(0.17, bladeLen, 0.024, 1, 48, 1);
  const b = blade.attributes.position;
  for (let i = 0; i < b.count; i++) {
    const t = (b.getY(i) + bladeLen / 2) / bladeLen, a = t * Math.PI * 0.5;
    const x = b.getX(i), z = b.getZ(i);
    b.setX(i, x * Math.cos(a) - z * Math.sin(a)); b.setZ(i, x * Math.sin(a) + z * Math.cos(a));
  }
  blade.computeVertexNormals();
  const bladeStart = axisA.clone().addScaledVector(u, 1.1 - bladeLen);
  g.add(between(blade, m.gold, bladeStart, tip));
  g.add(between(new CylinderGeometry(0.05, 0.05, 1.1 - bladeLen + 0.25, 28), m.gold, axisA.clone().addScaledVector(u, -0.25), bladeStart));
  // distal locking screw, across the shaft
  const s = screw(m.green, 0.42, 0.028);
  s.rotation.z = Math.PI / 2; s.position.set(0.24, -1.18, 0);
  g.add(s);
  g.rotation.set(0.1, -0.5, 0.18);
  return g;
}

/** LCP plate: green-gold anodised, combination holes (round + compression slot), locking screws. */
export function lcp(m: Materials) {
  const g = new Group();
  const L = 2.5, W = 0.27, n = 8;
  const s = new Shape();
  s.moveTo(-L / 2, -W / 2); s.lineTo(L / 2, -W / 2); s.absarc(L / 2, 0, W / 2, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-L / 2, W / 2); s.absarc(-L / 2, 0, W / 2, Math.PI / 2, Math.PI * 1.5, false);
  const xs: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + 0.1 + (i * (L - 0.2)) / (n - 1);
    xs.push(x);
    // combination hole drawn as one stadium: the round locking part and the oval compression part
    const h = new Path(), r = 0.055, half = 0.05;
    h.moveTo(x - half, -r); h.lineTo(x + half, -r); h.absarc(x + half, 0, r, -Math.PI / 2, Math.PI / 2, false);
    h.lineTo(x - half, r); h.absarc(x - half, 0, r, Math.PI / 2, Math.PI * 1.5, false);
    s.holes.push(h);
  }
  const geo = new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.016, bevelSegments: 3, curveSegments: 12 }); // 12: the holes stay round on screen, a quarter less triangulation
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 0.06 * p.getX(i) * p.getX(i));
  geo.computeVertexNormals();
  g.add(new Mesh(geo, m.lcp));
  [1, 3, 4, 6].forEach((i, k) => {
    const sc = screw(m.titanium, 0.62 - (k % 2) * 0.12, 0.03);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(xs[i] + 0.05, 0, 0.08 - 0.06 * xs[i] * xs[i]);
    g.add(sc);
  });
  g.rotation.set(-0.95, 0.2, 0.4);
  return g;
}

/** Thompson hemiarthroplasty: one polished steel piece, curved stem, collar and a large femoral head. */
export function thompson(m: Materials) {
  const g = new Group();
  const s = new Shape();
  s.moveTo(0.02, -1.3);
  s.bezierCurveTo(0.1, -0.95, 0.16, -0.2, 0.18, 0.34);
  s.lineTo(0.14, 0.48);
  s.lineTo(-0.04, 0.5);
  s.lineTo(-0.22, 0.42);
  s.bezierCurveTo(-0.24, 0.26, -0.1, 0.02, -0.07, -0.42);
  s.bezierCurveTo(-0.05, -0.9, -0.03, -1.2, 0.02, -1.3);
  const stem = new ExtrudeGeometry(s, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.04, bevelSegments: 6, curveSegments: 40 });
  stem.translate(0, 0, -0.055);
  g.add(new Mesh(stem, m.steel));
  // collar: a flat oval seat on the calcar, perpendicular to the neck
  const neckA = new Vector3(-0.12, 0.44, 0), neckB = new Vector3(-0.34, 0.68, 0);
  const collar = between(new CylinderGeometry(0.17, 0.17, 0.035, 40), m.steel, neckA.clone().addScaledVector(neckB.clone().sub(neckA), -0.05), neckA);
  collar.scale.set(1, 1, 0.62);
  g.add(collar);
  g.add(between(new CylinderGeometry(0.07, 0.085, neckA.distanceTo(neckB), 32), m.steel, neckA, neckB));
  const head = new Mesh(new SphereGeometry(0.27, 64, 48), m.steel);
  head.position.copy(neckB).add(new Vector3(-0.12, 0.13, 0));
  g.add(head);
  g.rotation.set(0.1, -0.55, 0.06);
  return g;
}

export const MODELS = { pfna, lcp, thompson } as const;
export type ModelName = keyof typeof MODELS;
