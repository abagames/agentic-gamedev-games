/** Flat-polygon models as merged, vertex-coloured geometry. All vehicles face +X with y = 0 on the road. */
import { Box3, BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, IcosahedronGeometry, OctahedronGeometry, Vector3 } from 'three';
import { PIPE, RIG } from './pipe.ts';
import { Tris } from './world.ts';
import { cyl, xf } from './statics.ts';

const col = (h: number) => new Color(h), box = new BoxGeometry(1, 1, 1);
type Ring = [x: number, halfW: number, y0: number, y1: number];
/** Skins cross-sections (front to back or back to front) into a closed hull. */
function hull(t: Tris, rings: Ring[], c: (seg: number, face: number) => Color) {
  const P = (r: Ring) => [[r[2], -r[1]], [r[3], -r[1]], [r[3], r[1]], [r[2], r[1]]].map(([y, z]) => new Vector3(r[0], y, z));
  for (let i = 0; i < rings.length - 1; i++) {
    const a = P(rings[i]), b = P(rings[i + 1]);
    for (let k = 0; k < 4; k++) t.quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k], c(i, k));
  }
  const a = P(rings[0]), b = P(rings[rings.length - 1]);
  t.quad(a[3], a[2], a[1], a[0], c(-1, 0)); t.quad(b[0], b[1], b[2], b[3], c(-2, 0));
}
/** Paint of the lamps on every car: `lamps` looks for it. */
const HEAD = 0xfff4c8, TAIL = 0xff2a20;
const wheelGeo = (t: Tris, x: number, z: number, r = 0.33, w = 0.26) => {
  t.geo(new CylinderGeometry(r, r, w, 10), xf(x, r, z, 0, 0, Math.PI / 2), col(0x1c1e22));
  t.geo(new CylinderGeometry(r * 0.55, r * 0.55, w + 0.03, 6), xf(x, r, z, 0, 0, Math.PI / 2), col(0xc9ced4));
};
export function wheel() { const t = new Tris(); t.geo(new CylinderGeometry(0.33, 0.33, 0.27, 12), xf(0, 0, 0, 0, 0, Math.PI / 2), col(0x1c1e22)); t.geo(new CylinderGeometry(0.2, 0.2, 0.3, 5), xf(0, 0, 0, 0, 0, Math.PI / 2), col(0xd5dae0)); return t.build(); }

export function sportsCar(color: number, wheels = false): BufferGeometry {
  const t = new Tris(), body = col(color), dark = body.clone().multiplyScalar(0.72), glass = col(0x24303c), black = col(0x1a1c20);
  hull(t, [[-2.12, 0.8, 0.36, 0.86], [-1.7, 0.92, 0.22, 0.9], [-0.6, 0.93, 0.2, 0.84], [0.7, 0.92, 0.2, 0.74], [1.7, 0.88, 0.22, 0.6], [2.15, 0.76, 0.28, 0.48]], (s, f) => (f === 3 ? black : f === 1 ? body : s === -2 ? dark : s === -1 ? black : body));
  // cabin
  const a = [-1.45, 0.7, 0.86] as const, b = [-0.55, 0.6, 1.2], c = [0.05, 0.6, 1.2], d = [0.95, 0.74, 0.74];
  const V = (p: readonly number[], s: number) => new Vector3(p[0], p[2], p[1] * s);
  t.quad(V(c, -1), V(c, 1), V(d, 1), V(d, -1), glass); t.quad(V(b, -1), V(b, 1), V(c, 1), V(c, -1), body); t.quad(V(a, -1), V(a, 1), V(b, 1), V(b, -1), dark);
  for (const s of [-1, 1]) t.quad(V(a, s), V(b, s), V(c, s), V(d, s), glass);
  // details
  t.geo(box, xf(-2.0, 1.06, 0, 0, 0, 0, 0.34, 0.06, 1.7), dark); for (const s of [-1, 1]) t.geo(box, xf(-1.95, 0.95, s * 0.6, 0, 0, 0, 0.14, 0.2, 0.08), dark);
  for (const s of [-1, 1]) {
    t.geo(box, xf(-2.13, 0.7, s * 0.52, 0, 0, 0, 0.06, 0.16, 0.42), col(TAIL)); t.geo(box, xf(2.02, 0.5, s * 0.55, 0, 0, 0, 0.2, 0.09, 0.32), col(HEAD));
    t.geo(box, xf(0.55, 0.86, s * 0.95, 0, 0, 0, 0.18, 0.13, 0.2), dark); t.geo(box, xf(-0.75, 0.55, s * 0.935, 0, 0, 0, 0.6, 0.22, 0.03), black);
  }
  t.geo(box, xf(-2.14, 0.5, 0, 0, 0, 0, 0.04, 0.14, 0.42), col(0xf0f0f0));
  if (wheels) for (const x of [1.3, -1.25]) for (const s of [-1, 1]) wheelGeo(t, x, s * 0.8);
  return t.build();
}
/** City cab: upright, roof sign, checkered belt. Without wheels it goes on the player's own. */
export function taxi(color: number, wheels = false): BufferGeometry {
  const t = new Tris(), body = col(color), dark = body.clone().multiplyScalar(0.75), glass = col(0x24303c), black = col(0x1a1c20), white = col(0xf4f0e4);
  hull(t, [[-2.15, 0.8, 0.34, 0.9], [-1.85, 0.9, 0.24, 0.94], [1.5, 0.9, 0.24, 0.88], [2.15, 0.8, 0.3, 0.72]], (s, f) => (f === 3 ? black : s < 0 ? dark : body));
  hull(t, [[-1.6, 0.8, 0.9, 0.95], [-1.05, 0.66, 0.9, 1.36], [0.25, 0.66, 0.9, 1.36], [1.0, 0.8, 0.86, 0.9]], (s, f) => (f === 1 && s === 1 ? body : glass));
  t.geo(box, xf(-0.4, 1.47, 0, 0, 0, 0, 0.3, 0.2, 0.9), white); t.geo(box, xf(-0.4, 1.47, 0, 0, 0, 0, 0.32, 0.07, 0.6), black);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) t.geo(box, xf(-1.35 + i * 0.28, i % 2 ? 0.62 : 0.74, s * 0.905, 0, 0, 0, 0.28, 0.12, 0.02), black);
    t.geo(box, xf(-2.16, 0.72, s * 0.58, 0, 0, 0, 0.06, 0.18, 0.3), col(TAIL)); t.geo(box, xf(2.12, 0.6, s * 0.56, 0, 0, 0, 0.12, 0.16, 0.3), col(HEAD));
  }
  t.geo(box, xf(-2.17, 0.5, 0, 0, 0, 0, 0.04, 0.14, 0.42), white);
  if (wheels) for (const x of [1.3, -1.25]) for (const s of [-1, 1]) wheelGeo(t, x, s * 0.8);
  return t.build();
}
const ends = (t: Tris, front: number, back: number, y: number, z: number, tail = 0.62) => { for (const s of [-1, 1]) { t.geo(box, xf(front, y, s * z, 0, 0, 0, 0.1, 0.2, 0.28), col(HEAD)); t.geo(box, xf(back, tail, s * 0.72, 0, 0, 0, 0.06, 0.3, 0.16), col(TAIL)); } t.geo(box, xf(back - 0.01, 0.42, 0, 0, 0, 0, 0.04, 0.14, 0.42), col(0xf0f0f0)); };
const onWheels = (t: Tris) => { for (const x of [1.3, -1.25]) for (const s of [-1, 1]) wheelGeo(t, x, s * 0.8); };
/** Farm pickup: tall cab, open bed with hay in it, cattle horns over the grille. */
export function pickup(color: number, wheels = false): BufferGeometry {
  const t = new Tris(), body = col(color), dark = body.clone().multiplyScalar(0.72), glass = col(0x24303c), black = col(0x1a1c20), bone = col(0xe8dcc0);
  hull(t, [[-2.15, 0.88, 0.42, 0.72], [0.5, 0.92, 0.4, 0.74], [0.6, 0.92, 0.4, 1.02], [2.0, 0.88, 0.4, 0.96], [2.15, 0.82, 0.44, 0.84]], (s, f) => (f === 3 || s === -2 ? black : s < 0 ? dark : body));
  for (const s of [-1, 1]) t.geo(box, xf(-1.2, 0.88, s * 0.86, 0, 0, 0, 1.9, 0.36, 0.1), body); t.geo(box, xf(-2.1, 0.88, 0, 0, 0, 0, 0.1, 0.36, 1.72), dark);
  hull(t, [[-0.35, 0.8, 0.72, 1.66], [0.35, 0.74, 0.72, 1.68], [0.95, 0.84, 0.72, 1.02]], (s, f) => (f === 1 && s === 0 ? body : glass)); t.geo(box, xf(0, 1.7, 0, 0, 0, 0, 0.8, 0.07, 1.6), body);
  t.geo(box, xf(-1.45, 1.05, 0.05, 0, 0, 0, 0.95, 0.6, 1.3), col(0xdcb550)); t.geo(box, xf(-1.45, 1.06, 0.05, 0, 0, 0, 0.12, 0.62, 1.32), col(0x9a7428));
  t.geo(box, xf(2.12, 1.05, 0, 0, 0, 0, 0.1, 0.1, 1.0), bone); for (const s of [-1, 1]) t.geo(new ConeGeometry(0.07, 0.5, 5), xf(2.12, 1.26, s * 0.55, 0, 0, 0), bone); t.geo(box, xf(2.18, 0.5, 0, 0, 0, 0, 0.1, 0.16, 1.7), col(0xc8ccd4));
  ends(t, 2.14, -2.17, 0.74, 0.62); if (wheels) onWheels(t); return t.build();
}
/** Fishmonger's van: a tall blunt box with a big fish on each side. */
export function fishVan(color: number, wheels = false): BufferGeometry {
  const t = new Tris(), body = col(color), white = col(0xf4f0e4), glass = col(0x24303c), black = col(0x1a1c20), blue = col(0x4878b0);
  hull(t, [[-2.15, 0.9, 0.34, 0.95], [1.9, 0.92, 0.34, 0.95], [2.15, 0.86, 0.38, 0.9]], (_, f) => (f === 3 ? black : body));
  hull(t, [[-2.13, 0.88, 0.95, 2.1], [0.85, 0.88, 0.95, 2.1]], () => white); hull(t, [[0.85, 0.86, 0.95, 2.02], [1.35, 0.8, 0.95, 1.9], [1.98, 0.86, 0.92, 0.98]], (s, f) => (s === 1 || f !== 1 ? glass : body)); t.geo(box, xf(-0.65, 2.12, 0, 0, 0, 0, 2.9, 0.08, 1.7), body);
  for (const s of [-1, 1]) { const z = s * 0.89; t.geo(new CylinderGeometry(0.5, 0.5, 0.04, 10), xf(-0.4, 1.5, z, 0, 0, Math.PI / 2, 1.5, 1, 0.64), blue); t.tri(...(s > 0 ? [0, 1, 2] : [0, 2, 1]).map((q) => [new Vector3(-0.95, 1.5, z + s * 0.02), new Vector3(-1.6, 1.82, z + s * 0.02), new Vector3(-1.6, 1.18, z + s * 0.02)][q]) as [Vector3, Vector3, Vector3], blue); t.geo(box, xf(0.06, 1.58, s * 0.915, 0, 0, 0, 0.12, 0.12, 0.02), white); }
  t.geo(box, xf(-2.15, 1.5, 0, 0, 0, 0, 0.04, 1.0, 0.06), black); t.geo(box, xf(2.18, 0.45, 0, 0, 0, 0, 0.1, 0.18, 1.75), white);
  ends(t, 2.14, -2.17, 0.72, 0.62, 0.72); if (wheels) onWheels(t); return t.build();
}
/** Hot rod: low black body, chopped roof far back, the engine out in the open. */
export function hotRod(color: number, wheels = false): BufferGeometry {
  const t = new Tris(), body = col(color), glass = col(0x5a7890), chrome = col(0xc8d0d8), red = col(0xd82a20), dark = col(0x2a2e3a);
  hull(t, [[-2.12, 0.62, 0.4, 0.78], [-1.7, 0.72, 0.28, 0.92], [0.1, 0.68, 0.26, 0.86], [1.9, 0.42, 0.3, 0.7], [2.1, 0.36, 0.34, 0.66]], (s, f) => (s === -2 ? chrome : f === 1 && s === 2 ? dark : body));
  hull(t, [[-1.55, 0.6, 0.86, 0.94], [-1.15, 0.52, 0.86, 1.24], [-0.4, 0.52, 0.86, 1.22], [-0.1, 0.6, 0.84, 0.88]], (s, f) => (f === 1 && s === 1 ? body : glass));
  t.geo(box, xf(0.85, 0.9, 0, 0, 0, 0, 0.95, 0.34, 0.5), chrome); t.geo(box, xf(0.85, 1.14, 0, 0, 0, 0, 0.6, 0.16, 0.34), col(0x8890a0)); t.geo(box, xf(1.0, 1.28, 0, 0, 0, 0, 0.36, 0.16, 0.44), red);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) t.geo(box, xf(0.5 + i * 0.24, 0.72, s * 0.62, 0, 0, 0, 0.1, 0.1, 0.42), chrome); t.geo(box, xf(-0.2, 0.36, s * 0.84, 0, 0, 0, 1.7, 0.14, 0.14), chrome); t.geo(box, xf(-1.25, 0.76, s * 0.82, 0, 0, 0, 0.9, 0.08, 0.32), body); t.geo(box, xf(1.3, 0.76, s * 0.78, 0, 0, 0, 0.6, 0.06, 0.26), body); t.geo(box, xf(-0.75, 0.62, s * 0.715, 0, 0, 0, 1.7, 0.1, 0.03), red); }
  for (const s of [-1, 1]) { t.geo(box, xf(1.95, 0.62, s * 0.58, 0, 0, 0, 0.16, 0.18, 0.18), col(HEAD)); t.geo(box, xf(-2.14, 0.6, s * 0.44, 0, 0, 0, 0.06, 0.16, 0.2), col(TAIL)); }
  if (wheels) onWheels(t); return t.build();
}
/** Stunt car: white, high and square, with a roll cage in place of a roof, bull bars, stripes and a big number. */
export function stuntCar(color: number, wheels = false): BufferGeometry {
  const t = new Tris(), body = col(color), red = col(0xd82a20), blue = col(0x2848b0), glass = col(0x24303c), black = col(0x1a1c20), steel = col(0xb8c0c8), yellow = col(0xf0c020), bar = (x: number, y: number, z: number, l: number, h: number, w: number, c = steel, tilt = 0) => t.geo(box, xf(x, y, z, 0, tilt, 0, l, h, w), c);
  hull(t, [[-2.1, 0.82, 0.44, 0.9], [-1.7, 0.92, 0.34, 0.96], [0.6, 0.92, 0.34, 0.94], [1.75, 0.88, 0.36, 0.82], [2.08, 0.8, 0.42, 0.72]], (s, f) => (f === 3 ? black : f === 1 && s === 2 ? body : s === -2 ? blue : body));
  hull(t, [[-1.2, 0.7, 0.92, 1.0], [-0.95, 0.66, 0.92, 1.3], [0.2, 0.66, 0.92, 1.3], [0.75, 0.74, 0.9, 0.95]], (s, f) => (f === 1 && s === 1 ? red : glass));
  for (const s of [-1, 1]) { bar(-0.95, 1.16, s * 0.7, 0.08, 0.56, 0.08); bar(0.24, 1.16, s * 0.7, 0.08, 0.56, 0.08); bar(-0.35, 1.45, s * 0.7, 1.28, 0.08, 0.08); bar(-1.5, 1.2, s * 0.7, 1.15, 0.07, 0.07, steel, 0.5); // cage
    bar(-0.2, 0.66, s * 0.925, 2.6, 0.16, 0.03, red); bar(-0.2, 0.48, s * 0.925, 2.6, 0.1, 0.03, blue); t.geo(new CylinderGeometry(0.27, 0.27, 0.04, 12), xf(-0.3, 0.68, s * 0.935, 0, 0, Math.PI / 2), black); t.geo(new CylinderGeometry(0.22, 0.22, 0.06, 12), xf(-0.3, 0.68, s * 0.935, 0, 0, Math.PI / 2), yellow);
    bar(1.2, 0.9, s * 0.3, 1.5, 0.04, 0.2, s < 0 ? red : blue, -0.13); bar(-1.9, 1.16, s * 0.6, 0.1, 0.5, 0.06, black); bar(2.2, 0.66, s * 0.45, 0.08, 0.56, 0.08); }
  bar(-0.95, 1.45, 0, 0.08, 0.08, 1.4); bar(0.24, 1.45, 0, 0.08, 0.08, 1.4); bar(-1.86, 1.42, 0, 0.46, 0.06, 1.84, red); bar(2.2, 0.92, 0, 0.08, 0.08, 1.2); bar(2.2, 0.42, 0, 0.1, 0.12, 1.7);
  for (const z of [-0.45, -0.15, 0.15, 0.45]) t.geo(box, xf(0.3, 1.56, z, 0, 0, 0, 0.08, 0.15, 0.2), col(0xd8d4b8)); // switched off: only the two in front are lamps
  ends(t, 2.09, -2.12, 0.62, 0.62, 0.68); if (wheels) onWheels(t); return t.build();
}
/** The car for having done everything: a long low violet wedge with a glass canopy, two tail fins and gold edges. */
export function cometCar(color: number, wheels = false): BufferGeometry {
  const t = new Tris(), body = col(color), light = body.clone().lerp(new Color(1, 1, 1), 0.22), dark = body.clone().multiplyScalar(0.55), glass = col(0x203850), gold = col(0xf0c030), black = col(0x1a1c20);
  hull(t, [[-2.2, 0.86, 0.34, 0.8], [-1.5, 0.95, 0.2, 0.9], [-0.3, 0.88, 0.18, 0.74], [0.9, 0.94, 0.18, 0.66], [1.8, 0.8, 0.2, 0.42], [2.28, 0.5, 0.26, 0.32]], (s, f) => (f === 3 ? black : f === 1 ? (s === 2 ? light : body) : s === -2 ? dark : dark));
  hull(t, [[-1.75, 0.3, 0.84, 0.92], [-0.9, 0.56, 0.76, 1.1], [-0.1, 0.56, 0.72, 1.08], [1.05, 0.4, 0.6, 0.66]], (s, f) => (s === 0 && f === 1 ? light : glass));
  for (const s of [-1, 1]) {
    const fin = [new Vector3(-0.9, 0.84, s * 0.84), new Vector3(-2.22, 1.42, s * 0.98), new Vector3(-2.22, 1.3, s * 0.98), new Vector3(-2.15, 0.8, s * 0.86)], inn = fin.map((p) => p.clone().setZ(p.z - s * 0.07));
    t.quad(fin[0], fin[1], fin[2], fin[3], body); t.quad(inn[0], inn[1], inn[2], inn[3], light); t.quad(fin[0], inn[0], inn[1], fin[1], gold);
    t.geo(box, xf(-0.1, 0.24, s * 0.93, 0, 0, 0, 2.5, 0.07, 0.08), gold); t.geo(box, xf(-0.75, 0.5, s * 0.92, 0, 0, 0, 0.7, 0.24, 0.04), black);
    t.geo(new CylinderGeometry(0.13, 0.17, 0.26, 8), xf(-2.1, 0.5, s * 0.3, 0, Math.PI / 2, 0), gold);
    for (const x of [1.45, -1.45]) { t.geo(box, xf(x, 0.2, s * 0.62, 0, 0, 0, 0.42, 0.1, 0.3), gold); t.geo(box, xf(x, 0.14, s * 0.62, 0, 0, 0, 0.26, 0.06, 0.18), black); } // thrusters
    t.geo(box, xf(2.0, 0.36, s * 0.5, 0, 0, 0, 0.22, 0.06, 0.3), col(HEAD)); t.geo(box, xf(-2.23, 0.7, s * 0.58, 0, 0, 0, 0.06, 0.1, 0.5), col(TAIL));
  }
  t.geo(box, xf(-2.22, 0.32, 0, 0, 0, 0, 0.04, 0.13, 0.42), col(0xf0f0f0)); if (wheels) onWheels(t); return t.build();
}
const SHAPES: Record<string, (color: number, wheels?: boolean) => BufferGeometry> = { taxi, pickup, van: fishVan, rod: hotRod, dare: stuntCar, comet: cometCar };
/** Any car's body. */
export const carBody = (c: { color: number; shape?: string }, wheels = false) => (SHAPES[c.shape ?? ''] ?? sportsCar)(c.color, wheels);
/** Lamps that shine by themselves, as flat panels, found by their paint on a car's body: `on` for the dark hours, `stop` for braking.
 *  The brake is told by its size and not only by its red, since far away a lamp is a few dots. */
export function lamps(body: BufferGeometry): { on: BufferGeometry; stop: BufferGeometry } {
  const P = body.getAttribute('position'), C = body.getAttribute('color'), on = new Tris(), stop = new Tris(), is = (i: number, c: Color) => Math.abs(C.getX(i) - c.r) + Math.abs(C.getY(i) - c.g) + Math.abs(C.getZ(i) - c.b) < 1e-3;
  for (const [paint, ahead] of [[HEAD, true], [TAIL, false]] as const) { const c = col(paint); for (let i = 0; i < P.count; ) {
    if (!is(i, c)) { i += 3; continue; }
    const b = new Box3(), v = new Vector3(); for (let k = 0; k < 36; k++) b.expandByPoint(v.fromBufferAttribute(P, i + k)); i += 36; // one lamp is one box
    const m = b.getCenter(new Vector3()), d = b.getSize(new Vector3()), panel = (t: Tris, w: number, h: number, out: number, shine: number) => t.geo(box, xf(m.x, m.y, m.z, 0, 0, 0, d.x + out, Math.max(0.16, d.y * h), Math.min(0.6, d.z * w)), col(shine));
    if (ahead) panel(on, 1.8, 2, 0.06, 0xfffbe0); else { panel(on, 1.2, 1.2, 0.04, 0xd01408); panel(stop, 2.1, 1.7, 0.08, 0xff3420); }
  } }
  return { on: on.build(), stop: stop.build() };
}
export function trafficCar(kind: number, color: number): BufferGeometry {
  const t = new Tris(), body = col(color), glass = col(0x2a3642), black = col(0x1a1c20);
  if (kind === 2) { // lorry
    hull(t, [[1.7, 1.05, 0.5, 2.5], [2.9, 1.05, 0.5, 2.4], [3.6, 1.0, 0.5, 1.5]], (s, f) => (f === 3 ? black : s === 1 && f === 1 ? glass : body));
    t.geo(box, xf(-1.1, 1.95, 0, 0, 0, 0, 5.1, 2.7, 2.2), col(0xe9e4d8)); t.geo(box, xf(-0.2, 0.5, 0, 0, 0, 0, 6.6, 0.25, 1.4), black);
    t.geo(box, xf(-1.1, 1.9, 0, 0, 0, 0, 5.12, 0.5, 2.22), body);
    for (const x of [2.6, -1.4, -2.7]) for (const s of [-1, 1]) wheelGeo(t, x, s * 0.95, 0.46, 0.34);
  } else {
    const van = kind === 1, h = van ? 1.85 : 1.38;
    hull(t, [[-2.2, 0.82, 0.32, 0.92], [-1.9, 0.9, 0.26, 0.95], [1.5, 0.9, 0.26, 0.9], [2.2, 0.82, 0.32, 0.74]], (_, f) => (f === 3 ? black : body));
    hull(t, van ? [[-2.12, 0.84, 0.92, h - 0.1], [-1.95, 0.78, 0.92, h], [0.7, 0.76, 0.9, h], [1.5, 0.84, 0.86, 0.92]] : [[-1.75, 0.8, 0.9, 0.95], [-1.0, 0.66, 0.9, h], [0.3, 0.66, 0.9, h], [1.1, 0.8, 0.86, 0.92]], (s, f) => (f === 1 && s === 1 ? body : glass));
    for (const x of [1.35, -1.35]) for (const s of [-1, 1]) wheelGeo(t, x, s * 0.8);
  }
  const X = kind === 2 ? 3.62 : 2.2, Y = kind === 2 ? 0.85 : 0.64;
  for (const s of [-1, 1]) { t.geo(box, xf(X, Y, s * 0.6, 0, 0, 0, 0.08, 0.16, 0.3), col(HEAD)); t.geo(box, xf(kind === 2 ? -3.68 : -2.22, 0.75, s * 0.62, 0, 0, 0, 0.08, 0.16, 0.28), col(TAIL)); }
  return t.build();
}
export function cowBody(golden: boolean, seed: number): BufferGeometry {
  const t = new Tris(), w = col(golden ? 0xffc928 : 0xf6f1e6), k = col(golden ? 0xd99a10 : 0x2b2522), pink = col(golden ? 0xffe28a : 0xe8a6a0);
  hull(t, [[-1.05, 0.34, 0.85, 1.42], [-0.75, 0.46, 0.68, 1.55], [0.55, 0.46, 0.68, 1.5], [0.95, 0.3, 0.85, 1.52]], () => w);
  // patches sit just proud of the hide
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, x = -0.6 + ((seed * 7 + i * 3) % 5) * 0.26; t.geo(box, xf(x, 1.02 + ((seed + i) % 3) * 0.16, s * 0.45, 0, 0, 0, 0.42, 0.34, 0.06), k); }
  t.geo(box, xf(-0.2 + (seed % 3) * 0.2, 1.53, 0, 0, 0, 0, 0.6, 0.06, 0.5), k);
  for (const x of [-0.78, 0.68]) for (const s of [-1, 1]) { t.geo(box, xf(x, 0.42, s * 0.28, 0, 0, 0, 0.17, 0.84, 0.17), w); t.geo(box, xf(x, 0.08, s * 0.28, 0, 0, 0, 0.19, 0.16, 0.19), k); }
  t.geo(box, xf(-0.45, 0.66, 0, 0, 0, 0, 0.36, 0.2, 0.34), pink); t.geo(box, xf(-1.1, 1.05, 0, 0, 0, 0, 0.06, 0.75, 0.06), w); t.geo(box, xf(-1.1, 0.64, 0, 0, 0, 0, 0.12, 0.2, 0.12), k);
  return t.build();
}
/** Origin is the neck joint, so the view can lower it to graze. */
export function cowHead(golden: boolean): BufferGeometry {
  const t = new Tris(), w = col(golden ? 0xffc928 : 0xf6f1e6), k = col(golden ? 0xd99a10 : 0x2b2522), pink = col(golden ? 0xffe28a : 0xe8a6a0);
  hull(t, [[-0.1, 0.2, -0.28, 0.12], [0.4, 0.16, -0.05, 0.3]], () => w); hull(t, [[0.28, 0.2, -0.12, 0.38], [0.72, 0.14, -0.14, 0.2]], (_, f) => (f === 1 ? w : k));
  t.geo(box, xf(0.76, 0.0, 0, 0, 0, 0, 0.16, 0.24, 0.32), pink);
  for (const s of [-1, 1]) { t.geo(box, xf(0.3, 0.28, s * 0.3, 0, 0, 0, 0.1, 0.12, 0.26), k); t.geo(new ConeGeometry(0.05, 0.22, 5), xf(0.32, 0.46, s * 0.14), col(0xe8dcc0)); t.geo(box, xf(0.5, 0.2, s * 0.175, 0, 0, 0, 0.08, 0.09, 0.04), col(0xffffff)); }
  t.geo(box, xf(0.12, -0.34, 0, 0, 0, 0, 0.16, 0.16, 0.14), col(0xe8b52b));
  return t.build();
}
export function tree(kind: 0 | 1) {
  const t = new Tris();
  t.geo(cyl(0.2, 0.32, 2, 5), xf(0, 1, 0), col(0x5f4330));
  if (kind === 0) for (const [y, r, h, c] of [[2.7, 2.1, 3, 0x3f7a4a], [4.4, 1.6, 2.6, 0x4b8a53], [5.9, 1.05, 2.2, 0x5a9a5e]]) t.geo(new ConeGeometry(r, h, 6), xf(0, y, 0, y), col(c));
  else { t.geo(new IcosahedronGeometry(1.9, 0), xf(0, 3.5, 0), col(0x6fa548)); t.geo(new IcosahedronGeometry(1.35, 0), xf(1.1, 4.4, 0.5), col(0x80b552)); t.geo(new IcosahedronGeometry(1.2, 0), xf(-0.9, 4.2, -0.7), col(0x639a42)); }
  return t.build();
}
export function tuft() { const t = new Tris(); for (let i = 0; i < 3; i++) { const a = i * 2.1, c = Math.cos(a) * 0.12, s = Math.sin(a) * 0.12; t.tri(new Vector3(-c, 0, -s), new Vector3(c, 0, s), new Vector3(s * 1.6, 0.62, c * 1.6), col(0xffffff)); } return t.build(); }
export function prop(kind: string) {
  const t = new Tris();
  if (kind === 'bale') { t.geo(new CylinderGeometry(0.75, 0.75, 1.4, 9), xf(0, 0, 0, 0, 0, Math.PI / 2), col(0xdcb550)); t.geo(new CylinderGeometry(0.5, 0.5, 1.44, 9), xf(0, 0, 0, 0, 0, Math.PI / 2), col(0xc39a3a)); }
  if (kind === 'fence') { for (const y of [-0.05, 0.4]) t.geo(box, xf(0, y, 0, 0, 0, 0, 3.95, 0.14, 0.08), col(0xefe9dc)); for (const x of [-1.9, 0]) t.geo(box, xf(x, 0, 0, 0, 0, 0, 0.15, 1.3, 0.15), col(0xd8d0bf)); }
  if (kind === 'cone') { t.geo(new ConeGeometry(0.24, 0.72, 7), xf(0, 0.03, 0), col(0xf0642b)); t.geo(cyl(0.13, 0.17, 0.14, 7), xf(0, 0.05, 0), col(0xffffff)); t.geo(box, xf(0, -0.32, 0, 0, 0, 0, 0.52, 0.06, 0.52), col(0xd2501c)); }
  if (kind === 'pin') { // 2.5 m tall: a belly, a neck with two red bands, a head
    const W = col(0xf8f4ea), R = col(0xd82a20), ring = (r1: number, r0: number, a: number, b: number, c = W) => t.geo(cyl(r1, r0, b - a, 8), xf(0, (a + b) / 2 - 1.25, 0), c); ring(0.42, 0.27, 0, 0.75); ring(0.36, 0.42, 0.75, 1.15); ring(0.2, 0.36, 1.15, 1.6); ring(0.18, 0.2, 1.6, 1.72, R); ring(0.18, 0.18, 1.72, 1.8); ring(0.2, 0.18, 1.8, 1.92, R); ring(0.27, 0.2, 1.92, 2.12); ring(0.24, 0.27, 2.12, 2.36); ring(0.1, 0.24, 2.36, 2.5);
  }
  if (kind === 'rig') { // a cleaning rig, bent to the wall it creeps along: hazard stripes behind, brushes at both ends, a lamp
    const N = 12, P = (a: number, rho: number, x: number) => new Vector3(x, PIPE.r - rho * Math.cos(a), rho * Math.sin(a)), o = PIPE.r - 0.25, i = PIPE.r - RIG.deep, l = RIG.long; for (let k = 0; k < N; k++) {
      const a = -RIG.half + (2 * RIG.half * k) / N, b = a + (2 * RIG.half) / N, e = k === 0 || k === N - 1, c = e ? col(0x30343a) : k % 2 ? col(0xf08a18) : col(0xf4f0e4), top = e ? col(0x30343a) : col(0xd87810), m = i + (e ? 0.7 : 0);
      t.quad(P(a, o, -l), P(b, o, -l), P(b, m, -l), P(a, m, -l), c); t.quad(P(a, m, l), P(b, m, l), P(b, o, l), P(a, o, l), c); t.quad(P(a, m, -l), P(b, m, -l), P(b, m, l), P(a, m, l), top); t.quad(P(a, o, l), P(b, o, l), P(b, o, -l), P(a, o, -l), col(0x24282c)); if (k === 0) t.quad(P(a, o, -l), P(a, m, -l), P(a, m, l), P(a, o, l), c); if (k === N - 1) t.quad(P(b, m, -l), P(b, o, -l), P(b, o, l), P(b, m, l), c);
    } for (const z of [-0.9, 0.9]) t.geo(box, xf(-l - 0.05, 1.3, z, 0, 0, 0, 0.1, 0.4, 0.7), col(TAIL)); t.geo(box, xf(0, RIG.deep + 0.25, 0, 0, 0, 0, 1.2, 0.6, 1.2), col(0x2f6a9a));
  }
  if (kind === 'sign') { t.geo(box, xf(0, -0.3, 0, 0, 0, 0, 0.1, 1.7, 0.1), col(0x8a9097)); t.geo(new CylinderGeometry(0.62, 0.62, 0.07, 4), xf(0, 0.75, 0, 0, Math.PI / 2, 0), col(0xf5c518)); t.geo(new CylinderGeometry(0.42, 0.42, 0.09, 3), xf(0, 0.75, 0, 0, Math.PI / 2, 0), col(0x22252a)); }
  return t.build();
}
export function millBlades() { const t = new Tris(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; const c = Math.cos(a), s = Math.sin(a); t.geo(box, xf(c * 4, s * 4, 0, 0, a, 0, 8, 0.2, 0.15), col(0x54382c)); t.geo(box, xf(c * 5 - s * 0.6, s * 5 + c * 0.6, 0, 0, a, 0, 5.6, 1.2, 0.06), col(0xf4efe2)); } return t.build(); }
export function ferrisWheel() {
  const t = new Tris(), g = new Tris(), N = 14, cs = [0xd83a3a, 0x3a70c0, 0xe8b020, 0x2f9a6a, 0x8a4ab0];
  for (let i = 0; i < N; i++) { const a = (i / N) * 6.28319, b = ((i + 1) / N) * 6.28319, m = (a + b) / 2, l = 2 * 26 * Math.sin(Math.PI / N);
    for (const z of [-2.4, 2.4]) { t.geo(box, xf(Math.cos(m) * 25.4, Math.sin(m) * 25.4, z, 0, m + Math.PI / 2, 0, l, 0.5, 0.4), col(0xe8e8ee)); t.geo(box, xf(Math.cos(a) * 13, Math.sin(a) * 13, z, 0, a, 0, 26, 0.3, 0.25), col(0xc8ccd4)); g.geo(box, xf(Math.cos(a) * 26.4, Math.sin(a) * 26.4, z, 0, 0, 0, 0.8, 0.8, 0.8), col(i % 2 ? 0xff50a0 : 0xffe040)); g.geo(box, xf(Math.cos(a) * 15, Math.sin(a) * 15, z, 0, 0, 0, 0.6, 0.6, 0.6), col(0x40e0ff)); }
    t.geo(new OctahedronGeometry(2), xf(Math.cos(a) * 26, Math.sin(a) * 26, 0), col(cs[i % 5])); }
  return { body: t.build(), lights: g.build() };
}
