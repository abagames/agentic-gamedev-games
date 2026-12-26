// Scenery over the road: warps along the course (every STEP m up to KM km) and, for every built mesh that is not
// road, wall, deck or pad, samples its triangles and reports points that lie over the road surface (inside the
// road's width and from 0.3 m below to 25 m above it). Also the lowest road height against the sea plane (y = 0).
// Meshes marked userData.overRoad (gallery roofs, crane booms) are meant to be over the road and are skipped.
// node docs/dawn-line/tools/overlap.js   (SEED, COURSE, START, KM, STEP env; a warp builds 16 km, so runs with different STARTs can go in parallel)
const { chromium } = require('playwright');
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html';
const SEED = +(process.env.SEED || 3), COURSE = +(process.env.COURSE || 0), KM = +(process.env.KM || 60), STEP = +(process.env.STEP || 2500);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 320, height: 180 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base); await p.waitForFunction(() => window.__dawn); await p.evaluate(([seed, course]) => __dawn.debug({ seed, course }), [SEED, COURSE]); await p.waitForTimeout(1500);
  await p.evaluate(() => { __dawn.paused = true; });
  const found = new Map(); let minY = Infinity;
  for (let s = +(process.env.START || 100); s < KM * 1000; s += STEP) {
    const r = await p.evaluate((s) => {
      const D = __dawn, T = D.track, Wd = D.world, W = DawnSim.C.W; D.warpTo(s);
      const segs = T.segs, G = new Map(), cell = 100;
      for (let i = 0; i < segs.length; i += 1) { const q = segs[i], k = Math.floor(q.px / cell) + ',' + Math.floor(q.pz / cell); (G.get(k) || G.set(k, []).get(k)).push(i); }
      const over = (x, y, z) => {
        const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const a = G.get((cx + dx) + ',' + (cz + dz)); if (!a) continue;
          for (const i of a) { const q = segs[i], ex = x - q.px, ez = z - q.pz, lat = ex * Math.cos(q.h) + ez * Math.sin(q.h), al = ex * Math.sin(q.h) - ez * Math.cos(q.h);
            if (Math.abs(al) <= 2.6 && Math.abs(lat) < W - 0.5 && y > q.y - 0.3 && y < q.y + 25) return i; } }
        return -1;
      };
      const skip = new Set([Wd.roadMat, Wd.wallMat, Wd.darkMat, Wd.padMat]);
      const xf = (m, x, y, z) => { const e = m; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
      const mul = (a, b) => { const o = new Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
      const hits = []; const groups = [...Wd.chunks.values(), ...Wd.sceneObjs.values()];
      for (const g of groups) { g.updateMatrixWorld(true); g.traverse((o) => {
        if (!o.isMesh || skip.has(o.material) || !o.geometry || o.userData.overRoad) return;
        const pos = o.geometry.attributes.position, idx = o.geometry.index, nT = idx ? idx.count / 3 : pos.count / 3;
        const inst = o.isInstancedMesh ? o.count : 1;
        const label = o.isInstancedMesh ? (o.geometry.type || 'inst') : (o.material.type === 'ShaderMaterial' ? 'shader' : o.material.type) + ':' + (o.geometry.type || '');
        for (let n = 0; n < inst; n++) {
          let M = o.matrixWorld.elements; if (o.isInstancedMesh) M = mul(M, o.instanceMatrix.array.slice(n * 16, n * 16 + 16));
          for (let t = 0; t < nT; t++) {
            const P = [0, 1, 2].map((k) => { const j = idx ? idx.getX(t * 3 + k) : t * 3 + k; return xf(M, pos.getX(j), pos.getY(j), pos.getZ(j)); });
            const e = Math.max(Math.hypot(P[0][0] - P[1][0], P[0][2] - P[1][2]), Math.hypot(P[1][0] - P[2][0], P[1][2] - P[2][2]), Math.hypot(P[0][0] - P[2][0], P[0][2] - P[2][2]));
            const k = Math.min(60, Math.max(1, Math.ceil(e / 3)));
            for (let a = 0; a <= k; a++) for (let c = 0; a + c <= k; c++) {
              const u = a / k, w = c / k, v = 1 - u - w, x = P[0][0] * v + P[1][0] * u + P[2][0] * w, y = P[0][1] * v + P[1][1] * u + P[2][1] * w, z = P[0][2] * v + P[1][2] * u + P[2][2] * w;
              const i = over(x, y, z); if (i >= 0) { hits.push([label, i, Math.round(y - segs[i].y), T.scenes[segs[i].sc].kind]); a = k + 1; break; }
            }
          }
        }
      }); }
      let mY = Infinity; for (const q of segs) mY = Math.min(mY, q.y);
      return { hits, mY };
    }, s);
    minY = Math.min(minY, r.mY);
    for (const [label, i, dy, kind] of r.hits) { const key = label + '@' + Math.floor(i / 20); if (!found.has(key)) found.set(key, { label, i, dy, kind }); }
  }
  const byLabel = {}; for (const f of found.values()) { const k = f.label + ' (' + f.kind + ')'; (byLabel[k] = byLabel[k] || []).push(f.i); }
  for (const [k, a] of Object.entries(byLabel)) console.log(`${k}: ${a.length} places, road km ${[...new Set(a.map((i) => (i * 5 / 1000).toFixed(1)))].slice(0, 12).join(' ')}`);
  console.log(`places over the road: ${found.size}; lowest road y ${minY.toFixed(1)} m (sea at 0)`);
  console.log('errors:', errs.length ? errs.slice(0, 3) : 'none'); await b.close();
})();
