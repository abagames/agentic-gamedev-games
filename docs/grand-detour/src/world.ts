/** World geometry + collision. The triangles you see are the triangles you drive on. */
import { BufferAttribute, BufferGeometry, Color, Matrix4, Vector3 } from 'three';
import { clamp, fbm, lerp, smooth } from './math.ts';
import { buildCourse, JUMPS, LAKE, PIT, RIVER, SEA, type Course, type Frame, type Road } from './track.ts';

export const SURF = { road: 0, soft: 1, wall: 2 } as const;
export interface Hit { t: number; n: Vector3; surf: number; frame: Frame | null; ground: boolean }
export const newHit = (): Hit => ({ t: 0, n: new Vector3(), surf: 0, frame: null, ground: false });

const CELL = 8;
const key = (x: number, z: number) => (x + 4096) * 8192 + (z + 4096);

/** Accumulates flat-coloured triangles; optionally registers them for collision. */
export class Tris {
  pos: number[] = []; col: number[] = [];
  private world: World | null;
  constructor(world: World | null = null) { this.world = world; }
  tri(a: Vector3, b: Vector3, c: Vector3, color: Color, surf = -1, normals?: [Vector3, Vector3, Vector3], frame: Frame | null = null) {
    this.pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for (let i = 0; i < 3; i++) this.col.push(color.r, color.g, color.b);
    if (surf >= 0) this.world?.addTri(a, b, c, surf, normals, frame);
  }
  quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, color: Color, surf = -1) {
    this.tri(a, b, c, color, surf); this.tri(a, c, d, color, surf);
  }
  geo(g: BufferGeometry, m: Matrix4, color: Color, surf = -1) {
    const s = g.index ? g.toNonIndexed() : g, p = s.getAttribute('position');
    for (let i = 0; i < p.count; i += 3) {
      const v = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(p, i + j).applyMatrix4(m));
      this.tri(v[0], v[1], v[2], color, surf);
    }
  }
  build() { return geometry(this.pos, this.col); }
  /** The same triangles split into map squares, so whatever is off screen costs nothing. */
  tiles(size = 260) {
    const m = new Map<string, { p: number[]; c: number[] }>(), P = this.pos, C = this.col;
    for (let i = 0; i < P.length; i += 9) {
      const k = `${Math.floor((P[i] + P[i + 3] + P[i + 6]) / 3 / size)},${Math.floor((P[i + 2] + P[i + 5] + P[i + 8]) / 3 / size)}`; let q = m.get(k); if (!q) m.set(k, (q = { p: [], c: [] }));
      for (let j = 0; j < 9; j++) { q.p.push(P[i + j]); q.c.push(C[i + j]); }
    }
    return [...m.values()].map((q) => geometry(q.p, q.c));
  }
}

function geometry(pos: number[], col: number[]) {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); g.computeVertexNormals(); return g;
}

interface CTri {
  a: Vector3; e1: Vector3; e2: Vector3; n: Vector3; vn?: [Vector3, Vector3, Vector3]; surf: number; frame: Frame | null;
}
export interface Obstacle { x: number; z: number; r: number; h: number; kind: 'tree' | 'cow' | 'post'; /** Not there at the moment (gates of other courses). */ off?: boolean }

export const TERRAIN = { cx: -30, cz: -110, half: 1300, cell: 10, n: 260 };
export const inLake = (x: number, z: number) => Math.abs(x - LAKE.x) < LAKE.hx && Math.abs(z - LAKE.z) < LAKE.hz + 2;
const Q = JUMPS.quarry;
/** In the water, or at the bottom of the quarry trench. */
export const inWater = (p: Vector3) => p.y < SEA || (p.y < LAKE.y && inLake(p.x, p.z)) || inTrench(p);
export const inTrench = (p: Vector3) => p.y < 2 && Math.abs(p.x - Q.x) < 16 && Math.abs(p.z - Q.z) < 28;
const riverDist = (x: number, z: number) => {
  let b = Infinity; for (let i = 1; i < RIVER.length; i++) { const [ax, az] = RIVER[i - 1], dx = RIVER[i][0] - ax, dz = RIVER[i][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b;
};
/** Survey points: x, z, ground level, roughness. The land between roads is interpolated from these. */
const SURVEY = [
  [-860, 250, 13, 3], [-600, 150, 6, 2], [-300, 150, 6, 3], [0, 100, 3, 2], [200, 200, 2, 1], [-300, -300, 15, 7], [0, -300, 15, 6], [-600, -250, 14, 6], [-1050, 0, 24, 9], [-500, -500, 24, 5], [-100, -450, 23, 5], [40, -560, 30, 3],
  [-950, -800, 46, 9], [-500, -1160, 52, 8], [-100, -1000, 46, 8], [60, -850, 42, 6], [520, -850, 46, 8], [285, -1090, 50, 8], [110, -640, 34, 0], [450, -640, 34, 0], [200, -400, 15, 3], [480, -400, 19, 4], [430, -150, 6, 2], [300, 0, 3, 1],
  [700, -640, 38, 6], [880, -480, 34, 9], [620, -300, 28, 9], [950, -150, 6, 2], [700, 50, 2.2, 0], [900, 300, 2.2, 0], [750, 500, 2, 0], [1060, 200, 3, 1], [200, 500, 2, 0], [100, 700, 2, 0], [320, 640, 1.6, 0], [-100, 650, 7, 2], [100, 850, 6, 4],
  [-400, 700, 26, 9], [-600, 700, 42, 10], [-760, 780, 54, 10], [-1050, 650, 42, 8], [-800, 500, 32, 9], [-600, 480, 24, 8], [-350, 450, 13, 5], [-900, 920, 60, 10], [-500, 950, 48, 10],
];
function baseHeight(x: number, z: number) {
  let w = 0, y = 0, a = 0; for (const [sx, sz, sy, sa] of SURVEY) { const k = ((x - sx) ** 2 + (z - sz) ** 2 + 1600) ** -1.6; w += k; y += k * sy; a += k * sa; }
  return y / w + fbm(x / 130, z / 130) * (a / w) * 1.5;
}
/** 0 inland, 1 well out at sea (south-east). */
const seaward = (x: number, z: number) => smooth(0, 45, Math.min(x - 395, z - 662));
export type Region = 'farm' | 'pit' | 'city' | 'fair' | 'pines' | 'hills';
export function region(x: number, z: number): Region {
  if (x > -870 && x < -160 && z < -585) return 'pit'; if (x > 585 && z > -170) return 'city'; if (x > -60 && x < 400 && z > 430) return 'fair';
  if (z > 400 && x <= -60) return 'pines'; if (z < -400 || x > 420 || x < -930) return 'hills'; return 'farm';
}

/** The tablelands in the west. */
export const mesaLand = (x: number, z: number) => (x < -925 && z < 400) || (x < -1085 && z < 760);
/** The same with the rim beside the climb: where the ground is red and nothing green grows. */
export const redLand = (x: number, z: number) => mesaLand(x, z) || (x < -868 && z < -780);

const C = (h: number) => new Color(h);
const PAL = {
  asphalt: [C(0x39424e), C(0x363f4a)], dash: C(0xf0a030), shoulder: C(0x9a5a2c), skirt: C(0x5d7a35),
  dirt: [C(0xa87a4a), C(0x9f7144)], loopEdge: [C(0xb8c0c8), C(0x8d5d48)], loopBack: [C(0xd09a7c), C(0xb98468)],
  concrete: C(0x9aa0a6), concreteDark: C(0x83898f),
  grass: [C(0x4f8f3a), C(0x58993f), C(0x478536), C(0x60a045)], wheat: C(0xd9b24a), wheat2: C(0xcaa23f),
  plough: C(0x7a4c2e), plough2: C(0x6d4329), rape: C(0xe8d040), rock: C(0x857a6c), rock2: C(0x766c60), snow: C(0xf2f5fa), bed: C(0x5a5446),
  mesa: [C(0xb8482c), C(0xd8a070), C(0xa03c26), C(0xc65a34), C(0xe6bc8c)], mesaTop: [C(0xd89a62), C(0xd0905a), C(0xdea46c), C(0xc88850)],
  strata: [C(0xc8703c), C(0xb55c30), C(0xd98c50), C(0x9c4a2a), C(0xe0a468)], sand: C(0xdcc48c), paving: [C(0x6a7078), C(0x737a82), C(0x626870)], lawn: [C(0x6fae48), C(0x67a542)], pine: [C(0x2f6b40), C(0x377548), C(0x2a6038), C(0x3f7d4a)], barrier: [C(0xd8dce0), C(0xc03a30)], deck: C(0x70767e),
};
/** Crop fields, aligned to the terrain grid. */
export const FIELDS = [
  { x0: -810, x1: -640, z0: 100, z1: 230, c: [PAL.wheat, PAL.wheat2] }, { x0: -560, x1: -390, z0: 230, z1: 390, c: [PAL.rape, PAL.rape] },
  { x0: -210, x1: -50, z0: 200, z1: 330, c: [PAL.plough, PAL.plough2] }, { x0: 30, x1: 230, z0: 160, z1: 280, c: [PAL.wheat, PAL.wheat2] },
  { x0: -60, x1: 110, z0: -260, z1: -130, c: [PAL.rape, PAL.plough] }, { x0: -560, x1: -330, z0: -340, z1: -190, c: [PAL.wheat, PAL.plough2] }, { x0: -240, x1: -90, z0: -20, z1: 60, c: [PAL.rape, PAL.rape] },
];

export class World {
  course: Course;
  tris: CTri[] = [];
  obstacles: Obstacle[] = [];
  private grid = new Map<number, number[]>();
  private obGrid = new Map<number, Obstacle[]>();
  heights: Float32Array; /** The land as it was before the mesa road: vegetation elsewhere is scattered by it, so that a new area moves no tree. */ before: { heights: Float32Array; roadDist: Float32Array };
  roadDist: Float32Array;
  roadGeo: BufferGeometry[];
  terrainGeo: BufferGeometry[];
  /** See pipe.ts. */ pipe: { landing(p: Vector3, v: Vector3, out: Vector3): boolean } | null = null;

  constructor() {
    this.course = buildCourse();
    const N = TERRAIN.n + 1;
    this.heights = new Float32Array(N * N);
    this.roadDist = new Float32Array(N * N).fill(1e9);
    this.makeTerrain(false); this.before = { heights: this.heights.slice(), roadDist: this.roadDist.slice() }; this.roadDist.fill(1e9); this.makeTerrain(true);
    const t = new Tris(this);
    for (const r of this.course.roads) this.ribbon(t, r);
    this.roadGeo = t.tiles();
    this.terrainGeo = this.terrainMesh();
  }

  addTri(a: Vector3, b: Vector3, c: Vector3, surf: number, vn: [Vector3, Vector3, Vector3] | undefined, frame: Frame | null) {
    const e1 = b.clone().sub(a), e2 = c.clone().sub(a), n = e1.clone().cross(e2);
    if (n.lengthSq() < 1e-10) return;
    const id = this.tris.push({ a: a.clone(), e1, e2, n: n.normalize(), vn, surf, frame }) - 1;
    const f = (v: number) => Math.floor(v / CELL);
    for (let x = f(Math.min(a.x, b.x, c.x)); x <= f(Math.max(a.x, b.x, c.x)); x++)
      for (let z = f(Math.min(a.z, b.z, c.z)); z <= f(Math.max(a.z, b.z, c.z)); z++) {
        const k = key(x, z), l = this.grid.get(k);
        if (l) l.push(id); else this.grid.set(k, [id]);
      }
  }
  addObstacle(o: Obstacle) {
    this.obstacles.push(o);
    const k = key(Math.floor(o.x / CELL), Math.floor(o.z / CELL));
    const l = this.obGrid.get(k);
    if (l) l.push(o); else this.obGrid.set(k, [o]);
  }
  nearObstacles(x: number, z: number, cb: (o: Obstacle) => void) {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) this.obGrid.get(key(cx + i, cz + j))?.forEach(cb);
  }

  /** Nearest hit along a short ray (a few metres). The returned normal always faces the ray origin. */
  raycast(o: Vector3, d: Vector3, len: number, hit: Hit, terrain = true): boolean {
    let best = len, found = false;
    const f = (v: number) => Math.floor(v / CELL);
    const ex = o.x + d.x * len, ez = o.z + d.z * len;
    for (let x = f(Math.min(o.x, ex)); x <= f(Math.max(o.x, ex)); x++)
      for (let z = f(Math.min(o.z, ez)); z <= f(Math.max(o.z, ez)); z++) {
        const l = this.grid.get(key(x, z));
        if (!l) continue;
        for (const id of l) {
          const T = this.tris[id], { e1, e2, a } = T;
          const px = d.y * e2.z - d.z * e2.y, py = d.z * e2.x - d.x * e2.z, pz = d.x * e2.y - d.y * e2.x;
          const det = e1.x * px + e1.y * py + e1.z * pz;
          if (Math.abs(det) < 1e-9) continue;
          const inv = 1 / det, tx = o.x - a.x, ty = o.y - a.y, tz = o.z - a.z;
          const u = (tx * px + ty * py + tz * pz) * inv;
          if (u < -1e-5 || u > 1.00001) continue;
          const qx = ty * e1.z - tz * e1.y, qy = tz * e1.x - tx * e1.z, qz = tx * e1.y - ty * e1.x;
          const v = (d.x * qx + d.y * qy + d.z * qz) * inv;
          if (v < -1e-5 || u + v > 1.00001) continue;
          const t = (e2.x * qx + e2.y * qy + e2.z * qz) * inv;
          if (t < 0 || t >= best) continue;
          best = t; found = true;
          hit.surf = T.surf; hit.frame = T.frame; hit.ground = false;
          if (T.vn) hit.n.copy(T.vn[0]).multiplyScalar(1 - u - v).addScaledVector(T.vn[1], u).addScaledVector(T.vn[2], v).normalize();
          else hit.n.copy(T.n);
          if (hit.n.dot(d) > 0) hit.n.negate();
        }
      }
    if (terrain) {
      const ey = o.y + d.y * best, h = this.height(o.x + d.x * best, o.z + d.z * best, tmpN);
      if (ey < h) {
        const vd = d.dot(tmpN);
        const depth = (h - ey) * tmpN.y; // distance below the plane
        const t = clamp(best + (vd < -1e-4 ? depth / vd : 0), 0, best);
        best = t; found = true;
        hit.surf = SURF.soft; hit.frame = null; hit.ground = true; hit.n.copy(tmpN);
      }
    }
    hit.t = best;
    return found;
  }

  /** Down in one of the mesa road's gaps. */
  inGap(p: Vector3) { return this.course.mesa.jumps.some((k) => { const x = p.x - k.lip.x, z = p.z - k.lip.z, a = x * k.t.x + z * k.t.z; return a > 1 && a < 2 * k.half + 2 && Math.abs(x * k.t.z - z * k.t.x) < 22 && p.y < k.far.y - 3.5; }); }
  private vh(i: number, j: number) {
    const N = TERRAIN.n;
    return this.heights[clamp(j, 0, N) * (N + 1) + clamp(i, 0, N)];
  }
  height(x: number, z: number, n?: Vector3) {
    const { cx, cz, half, cell } = TERRAIN;
    const gx = (x - cx + half) / cell, gz = (z - cz + half) / cell;
    const i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    const a = this.vh(i, j), b = this.vh(i + 1, j), c = this.vh(i, j + 1), d = this.vh(i + 1, j + 1);
    let dx: number, dz: number, h: number;
    if (u + v < 1) { dx = b - a; dz = c - a; h = a + dx * u + dz * v; }
    else { dx = d - c; dz = d - b; h = d - dx * (1 - u) - dz * (1 - v); }
    n?.set(-dx / cell, 1, -dz / cell).normalize();
    return h;
  }
  /** Distance to the nearest road centre line, from the terrain grid (coarse; capped at ~70 m). */
  distToRoad(x: number, z: number) {
    const { cx, cz, half, cell, n } = TERRAIN;
    const i = clamp(Math.round((x - cx + half) / cell), 0, n), j = clamp(Math.round((z - cz + half) / cell), 0, n);
    return this.roadDist[j * (n + 1) + i];
  }

  private makeTerrain(mesa: boolean) {
    const { cx, cz, half, cell, n } = TERRAIN, N = n + 1, roadY = new Float32Array(N * N), near = new Float32Array(N * N).fill(1e9), cap = new Float32Array(N * N).fill(1e9), shelf = new Float32Array(N * N), far = new Float32Array(N * N).fill(1e9);
    for (const road of this.course.roads) for (const f of road.frames) {
      const top = road.name === 'mesa' || road.name === 'bypass'; if ((top || road.name === 'pier' || road.name === 'works' || road.name === 'weir') && !mesa) continue; const pier = road.name === 'pier';
      // Elevated spans leave the ground alone; the pit's terraces reach all the way to the next one.
      if (pier && f.kind === 'deck') continue; const R = Math.abs(f.p.x - PIT.x) < 330 && f.p.z < -590 && !top ? 190 : top ? 175 : 70, up = f.kind === 'deck', gx = (f.p.x - cx + half) / cell, gz = (f.p.z - cz + half) / cell, w = Math.ceil(R / cell);
      for (let j = Math.max(0, Math.floor(gz - w)); j <= Math.min(n, gz + w); j++)
        for (let i = Math.max(0, Math.floor(gx - w)); i <= Math.min(n, gx + w); i++) {
          const d = Math.hypot(gx - i, gz - j) * cell, k = j * N + i;
          if (top && !f.gap && d < far[k]) { far[k] = d; shelf[k] = f.ground; } if (top && d > 70) continue;
          if (d < this.roadDist[k]) this.roadDist[k] = d;
          if (up && d < 17) cap[k] = Math.min(cap[k], f.p.y - 1.7);
          if (!up && d < near[k]) { near[k] = d; roadY[k] = f.ground - (road.name === 'weir' ? 0.25 : 0); /* steep where it joins: the coarse land would stand over its edge */ }
        }
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = cx - half + i * cell, z = cz - half + j * cell, k = j * N + i, sea = seaward(x, z);
      let h = baseHeight(x, z);
      const rim = smooth(1060, 1290, Math.max(Math.abs(x - cx), Math.abs(z - cz))) * (1 - smooth(470, 640, z) * smooth(250, 420, x));
      h += rim * (80 + 170 * Math.abs(fbm(x / 90, z / 90)));
      if (mesa && mesaLand(x, z) && far[k] < 175) { // tablelands: every shelf of the road runs on to the next, with buttes standing on it
        const q = fbm(x / 46 + 3, z / 46), butte = smooth(48, 70, near[k]) * (smooth(0.16, 0.24, q) * 13 + smooth(0.34, 0.42, q) * 13); h = lerp(shelf[k] + butte, h, smooth(120, 172, far[k]));
      }
      const pit = x > -778 && x < -230 && z > -1060 && z < -640;
      h = lerp(roadY[k] - 0.45, h, pit ? 0 : near[k] > 1e8 ? 1 : smooth(22, 65, near[k]));
      if (mesa) for (const g of this.course.mesa.jumps) { // the gaps are cracks right across the shelf
        const a = (x - g.x) * g.hx + (z - g.z) * g.hz, b = Math.abs((x - g.x) * g.hz - (z - g.z) * g.hx); if (Math.abs(a) < g.half && b < 120 && (b < 22 || near[k] > 34)) h = Math.min(h, lerp(g.far.y - 14 - g.half * 0.5, h, smooth(70, 120, b)));
      }
      const rd = riverDist(x, z); if (rd < 160) h = Math.min(h, lerp(-11, h, smooth(15, 36 + 90 * smooth(-380, -600, z), rd)));
      if (sea > 0) h = lerp(h, -13, sea);
      if (inLake(x, z)) h = lerp(h, 6, smooth(0, 35, Math.min(LAKE.hx - Math.abs(x - LAKE.x), z - LAKE.z + LAKE.hz)));
      if (Math.abs(x - Q.x) < 6 && Math.abs(z - Q.z) < 25) h = -3;
      this.heights[k] = Math.min(h, cap[k]);
    }
  }

  terrainMesh() {
    const { cx, cz, half, cell, n } = TERRAIN, t = new Tris(), P = (i: number, j: number) =>
      new Vector3(cx - half + i * cell, this.vh(i, j), cz - half + j * cell);
    const c = new Color();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = P(i, j), b = P(i + 1, j), d = P(i, j + 1), e = P(i + 1, j + 1);
      const mx = a.x + cell / 2, mz = a.z + cell / 2;
      const tint = fbm(mx / 60, mz / 60);
      const field = FIELDS.find((f) => mx > f.x0 && mx < f.x1 && mz > f.z0 && mz < f.z1);
      const reg = region(mx, mz), pick = clamp(Math.floor((tint + 1) * 2), 0, 3);
      const paint = (p: Vector3, q: Vector3, r: Vector3, o: number) => {
        const y = (p.y + q.y + r.y) / 3, steep = 1 - q.clone().sub(p).cross(r.clone().sub(p)).normalize().y;
        if (redLand(mx, mz) && y < 150) c.copy(steep > 0.07 ? PAL.mesa[Math.floor(Math.max(0, y + 3) / 5 + o * 0.3) % 5] : PAL.mesaTop[pick]);
        else if (reg === 'pit') c.copy(steep > 0.05 ? PAL.strata[Math.floor(Math.max(0, y + 6) / 4.5 + o * 0.4) % 5] : PAL.strata[(pick & 1) * 2]);
        else if (y < -3) c.copy(PAL.bed); else if (y < 0.6 && steep < 0.2) c.copy(PAL.sand);
        else if (field) c.copy(field.c[Math.floor(mz / cell) & 1]);
        else if (y > 125 + tint * 25) c.copy(PAL.snow);
        else if (steep > 0.13) c.copy(o ? PAL.rock : PAL.rock2);
        else c.copy(reg === 'city' ? PAL.paving[pick % 3] : reg === 'fair' ? PAL.lawn[pick & 1] : reg === 'pines' ? PAL.pine[pick] : PAL.grass[pick]).multiplyScalar(o ? 1 : 0.97);
        t.tri(p, q, r, c);
      };
      paint(a, d, b, 0); paint(b, d, e, 1);
    }
    return t.tiles();
  }

  /** Frames of roads already laid, for keeping one clean surface where roads overlap. */
  private laid = new Map<number, Frame[]>();
  private ribbon(t: Tris, road: Road) {
    const fs = road.frames, n = fs.length, dirt = road.name === 'lane', skirt = (f: Frame) => (redLand(f.p.x, f.p.z) && road.name !== 'main' ? PAL.mesaTop[0] : PAL.skirt);
    const cellOf = (v: number) => Math.floor(v / 12);
    const over = (p: Vector3) => {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const m of this.laid.get(key(cellOf(p.x) + i, cellOf(p.z) + j)) ?? []) {
        const dx = p.x - m.p.x, dz = p.z - m.p.z; if (Math.abs(dx * m.t.x + dz * m.t.z) < 2.2 && Math.abs(dx * m.r.x + dz * m.r.z) < m.hw - 0.6 && Math.abs(p.y - m.p.y) < 1.6) return true;
      } return false;
    };
    const at = (f: Frame, o: number) => f.p.clone().addScaledVector(f.r, o);
    for (let i = 0; i < (road.closed ? n : n - 1); i++) {
      const A = fs[i], B = fs[(i + 1) % n];
      if (A.gap || B.gap) continue;
      const kind = A.kind === 'loop' || B.kind === 'loop' ? 'loop' : A.kind === 'ramp' && B.kind === 'ramp' ? 'ramp' : A.kind === 'deck' && B.kind === 'deck' ? 'deck' : A.kind === 'ramp' || A.kind === 'deck' ? 'road' : A.kind;
      const cols = (f: Frame) => [-f.hw, -f.hw + 0.8, -0.15, 0.15, f.hw - 0.8, f.hw].map((o) => at(f, o));
      const a = cols(A), b = cols(B), alt = Math.floor(i / 2) & 1;
      for (let k = 0; k < 5; k++) {
        const mid = a[k].clone().add(b[k + 1]).multiplyScalar(0.5);
        const shared = over(mid);
        if (shared && (k === 0 || k === 4)) continue;
        let c = dirt ? PAL.dirt[(i + k) & 1] : PAL.asphalt[alt];
        if (!dirt && !shared) {
          if (k === 2 && (i & 3) < 2) c = PAL.dash;
          if (k === 0 || k === 4) c = kind === 'loop' ? PAL.loopEdge[alt] : kind === 'ramp' || kind === 'deck' ? PAL.concrete : PAL.shoulder;
        }
        const surf = dirt ? SURF.soft : SURF.road;
        t.tri(a[k], a[k + 1], b[k + 1], c, surf, [A.u, A.u, B.u], A);
        t.tri(a[k], b[k + 1], b[k], c, surf, [A.u, B.u, B.u], A);
      }
      if (kind === 'loop') {
        const th = -0.6, lo = (p: Vector3, f: Frame) => p.clone().addScaledVector(f.u, th);
        const c = PAL.loopBack[alt];
        const a0 = lo(a[0], A), a5 = lo(a[5], A), b0 = lo(b[0], B), b5 = lo(b[5], B);
        t.quad(a5, a0, b0, b5, c); t.quad(a0, a[0], b[0], b0, PAL.loopEdge[alt]); t.quad(a[5], a5, b5, b[5], PAL.loopEdge[alt]);
      } else if (kind === 'ramp') {
        const g = (p: Vector3) => new Vector3(p.x, A.ground - 14, p.z);
        t.quad(g(a[0]), a[0], b[0], g(b[0]), PAL.concrete, SURF.wall); t.quad(a[5], g(a[5]), g(b[5]), b[5], PAL.concrete, SURF.wall);
        for (const [f, q] of [[fs[i - 1], a], [fs[i + 2], b]] as const) if (f?.gap) t.quad(q[0], q[5], g(q[5]), g(q[0]), PAL.concreteDark, SURF.wall);
      } else if (kind === 'deck') {
        const lo = (p: Vector3) => new Vector3(p.x, p.y - 1.1, p.z), hi = (p: Vector3) => new Vector3(p.x, p.y + 0.85, p.z);
        t.quad(lo(a[5]), lo(a[0]), lo(b[0]), lo(b[5]), PAL.deck, SURF.wall);
        for (const k of [0, 5]) { t.quad(lo(a[k]), a[k], b[k], lo(b[k]), PAL.concrete); t.quad(a[k], hi(a[k]), hi(b[k]), b[k], PAL.barrier[(i >> 1) % 4 ? 0 : 1], SURF.wall); }
      } else {
        const out = (p: Vector3, f: Frame, sg: number) => {
          // Raised (banked) edges get a long, drivable run-off instead of a rollover-inducing embankment.
          const w = dirt ? 1.5 : Math.min(16, Math.max(4, (p.y - f.ground + 0.7) * 4.5)), l = Math.hypot(f.r.x, f.r.z);
          const q = p.clone(); q.x += (f.r.x / l) * sg * w; q.z += (f.r.z / l) * sg * w; q.y = f.ground - 0.7; return q;
        };
        if (!over(out(a[0], A, -1)) && !over(a[0])) t.quad(out(a[0], A, -1), a[0], b[0], out(b[0], B, -1), skirt(A), SURF.soft);
        if (!over(out(a[5], A, 1)) && !over(a[5])) t.quad(a[5], out(a[5], A, 1), out(b[5], B, 1), b[5], skirt(A), SURF.soft);
      }
    }
    for (const f of fs) if (f.kind !== 'loop') { const q = key(cellOf(f.p.x), cellOf(f.p.z)), l = this.laid.get(q); if (l) l.push(f); else this.laid.set(q, [f]); }
  }
}
const tmpN = new Vector3();
