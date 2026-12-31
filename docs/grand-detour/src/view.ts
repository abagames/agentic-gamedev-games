/** Everything visible in 3D. Flat polygons, modern light: soft shadows, haze, a day cycle, particles. */
import * as THREE from 'three';
import { clamp, damp, fbm, lerp, rng, smooth } from './math.ts';
import { CAR_NAMES, CARS, type CarName } from './cars.ts';
import { BAY } from './places.ts';
import { ways } from './fish.ts';
import { PEN, penPosts } from './herd.ts';
import { DUELS, foeCar, LOGS, raceRoad, type DuelName, type DuelSpec } from './duel.ts';
import { GATE, TITLES, type Game } from './game.ts';
import { carBody, lamps, cowBody, cowHead, ferrisWheel, millBlades, prop, sportsCar, tree, trafficCar, tuft, wheel } from './models.ts';
import { LAKE, SEA, type CourseName, type Frame } from './track.ts';
import { line, text } from './font.ts';
import { RH, RW } from './hud.ts';
import { replaySpot, SWAY } from './replaycam.ts';

interface Phase { at: number; top: number; hor: number; sun: number; sunI: number; amb: number; gnd: number; ambI: number; el: number }
const PHASES: Phase[] = [
  { at: 0.0, top: 0x3f86e0, hor: 0xcfe6f5, sun: 0xfff4dc, sunI: 2.9, amb: 0xbcd9ff, gnd: 0x6d7a4a, ambI: 1.35, el: 55 },
  { at: 0.36, top: 0x3a78cf, hor: 0xf3e3c0, sun: 0xffe2b0, sunI: 2.8, amb: 0xc4d4f5, gnd: 0x7a7048, ambI: 1.2, el: 34 },
  { at: 0.52, top: 0x4a4a94, hor: 0xff9a5c, sun: 0xff8f4a, sunI: 2.5, amb: 0xb39ac8, gnd: 0x6a4a44, ambI: 1.05, el: 10 },
  { at: 0.64, top: 0x0c1638, hor: 0x35407a, sun: 0xa8c0ff, sunI: 1.15, amb: 0x7c92d8, gnd: 0x39426a, ambI: 1.7, el: 38 },
  { at: 0.84, top: 0x0f1c44, hor: 0x46508a, sun: 0xa8c0ff, sunI: 1.15, amb: 0x8096d8, gnd: 0x3c456c, ambI: 1.7, el: 30 },
  { at: 0.93, top: 0x5a78c0, hor: 0xffc9a0, sun: 0xffc08a, sunI: 2.0, amb: 0xc0b8dc, gnd: 0x5a5a4a, ambI: 1.1, el: 12 },
  { at: 1.0, top: 0x3f86e0, hor: 0xcfe6f5, sun: 0xfff4dc, sunI: 2.9, amb: 0xbcd9ff, gnd: 0x6d7a4a, ambI: 1.35, el: 55 },
];
const HOURS: [string, number][] = [['MORNING', 0.08], ['AFTERNOON', 0.36], ['SUNSET', 0.5], ['NIGHT', 0.7], ['DAWN', 0.92]], off = (a: number, b: number) => Math.min(Math.abs(a - b), 1 - Math.abs(a - b));
const V = THREE.Vector3;
const lam = (o: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });

export type Cam = 'chase' | 'cockpit' | 'far';
export class View {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(62, 1, 0.12, 5200);
  cam: Cam = 'cockpit'; tod = 0.08; night = 0; shake = 0; post!: THREE.ShaderMaterial;
  /** Set by the cabinet: slow title orbit, or no 3D at all behind full-page screens. */
  orbit = false; blank = false;
  private rt = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter }); private hudTex!: THREE.CanvasTexture; private postScene = new THREE.Scene(); private fill = new THREE.AmbientLight(0xdfe6ff, 0.45); private tuftTiles: THREE.InstancedMesh[] = [];
  private g: Game; private sun = new THREE.DirectionalLight(); private hemi = new THREE.HemisphereLight(); private sky: THREE.ShaderMaterial; private dome: THREE.Mesh;
  /** What the red car is painted in. */
  private player = new THREE.Group(); private body!: THREE.Mesh; private shells!: Record<CarName, THREE.BufferGeometry>; private paint = new THREE.MeshLambertMaterial({ color: 0xe02a1f }); private foeShells!: Record<CarName, THREE.BufferGeometry>; /** Bodies of rivals whose cars nobody can win. */ private own: Partial<Record<DuelName, THREE.BufferGeometry>> = {}; /** Stacks of logs across the road, up during their race only. */ private logs = {} as Partial<Record<DuelName, THREE.Group>>; private arrows: THREE.Group[] = []; private baySigns: THREE.Object3D[] = []; private wheels: THREE.Mesh[] = []; private lamp = new THREE.SpotLight(0xfff0c8, 0, 130, 0.5, 0.7, 0.9);
  private beam = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); private rival: THREE.Mesh; private traffic: THREE.Mesh[]; private cows: { g: THREE.Group; head: THREE.Mesh }[]; private props = new Map<string, { m: THREE.InstancedMesh; ids: number[] }>();
  private blades: THREE.Mesh; private clouds: THREE.InstancedMesh; private puffsOf: { x: number; y: number; z: number; r: number; at: THREE.Vector3; size: THREE.Vector3 }[] = []; private cloudAt = new THREE.Object3D(); private ferris = new THREE.Group(); private boards: THREE.Group[] = []; /** Speeds asked for at the tops of the loops: up during the event only. */ private tops: THREE.Group[] = []; private turnOff!: THREE.Group; private gates = {} as Record<CourseName, THREE.Group[]>; private duelGates = {} as Record<DuelName, THREE.Group[]>; private foes: THREE.Mesh[] = []; private pen = new THREE.Group(); private fishing = new THREE.Group(); private neon = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); private glow: THREE.MeshBasicMaterial;
  private parts: { m: THREE.InstancedMesh; p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; max: number; s: number; grav: number; grow: number; c: THREE.Color; r: number }[]; next: number };
  private camPos = new V(); private camLook = new V(); private camUp = new V(0, 1, 0); private camInit = false; private roll = 0;
  private replayFrom = new V();

  constructor(canvas: HTMLCanvasElement, g: Game, hud: HTMLCanvasElement) {
    this.g = g; this.makePost(hud);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.BasicShadowMap;
    const s = this.scene; s.fog = new THREE.Fog(0xffffff, 250, 3000);
    this.sky = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sunD: { value: new V() }, night: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w; }',
      fragmentShader: `varying vec3 d; uniform vec3 top,hor,sunC,sunD; uniform float night;
        float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
        void main(){ vec3 n = normalize(d); float y = max(n.y,0.);
          vec3 c = mix(hor, top, floor(smoothstep(0.,.62,pow(y,.75))*10.+.5)/10.);
          float s = dot(n, sunD); c += sunC * (step(.9984,s)*1.4);
          vec3 q = floor(n*110.); c += night * step(.9955,h(q)) * smoothstep(.05,.3,y) * .8;
          gl_FragColor = vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    });
    this.dome = new THREE.Mesh(new THREE.IcosahedronGeometry(100, 4), this.sky); this.dome.frustumCulled = false; this.dome.renderOrder = -10; s.add(this.dome);
    s.add(this.hemi, this.sun, this.sun.target, this.fill);
    this.sun.castShadow = true; const sh = this.sun.shadow; sh.mapSize.set(1024, 1024); sh.bias = -0.0004; sh.normalBias = 0.06;
    Object.assign(sh.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 10, far: 520 });

    const add = (geo: THREE.BufferGeometry, cast: boolean, mat: THREE.Material = lam()) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; s.add(m); return m; };
    const two = lam({ side: THREE.DoubleSide }), one = lam(); for (const q of g.world.terrainGeo) add(q, false, one); for (const q of g.world.roadGeo) add(q, true, two); for (const q of g.statics.geo) add(q, true, two); for (const q of g.statics.lights) s.add(new THREE.Mesh(q, this.neon));
    { const f = ferrisWheel(), b = new THREE.Mesh(f.body, two); b.castShadow = true; this.ferris.add(b, new THREE.Mesh(f.lights, this.neon)); this.ferris.position.copy(g.statics.spin.ferris); s.add(this.ferris); }
    this.mountains(); this.makeWater();
    this.trees(); this.tufts(); this.clouds = this.makeClouds(); this.signs();
    this.blades = add(millBlades(), true); this.blades.position.copy(g.statics.spin.mill).add(new V(0, 14.4, -3.1));

    this.shells = Object.fromEntries(CAR_NAMES.map((c) => [c, carBody(CARS[c])])) as Record<CarName, THREE.BufferGeometry>; this.body = new THREE.Mesh(this.shells.red, lam({ side: THREE.DoubleSide })); this.body.castShadow = true; this.player.add(this.body); s.add(this.player);
    for (const x of [1.45, -1.45]) for (const z of [-0.62, 0.62]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.17, 1, 5).rotateX(Math.PI).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: 0xd8f4ff })); m.position.set(x, -0.46, z); m.visible = false; this.player.add(m); this.flames.push(m); }
    const wg = wheel(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(wg, lam()); m.castShadow = true; this.player.add(m); this.wheels.push(m); }
    this.lamp.position.set(1.9, 0.6, 0); this.lamp.target.position.set(30, -0.4, 0); this.player.add(this.lamp, this.lamp.target);
    this.rival = new THREE.Mesh(sportsCar(0x38e0ff, true), lam({ transparent: true, opacity: 0.6, emissive: 0x1a6a88, side: THREE.DoubleSide })); this.rival.visible = false; s.add(this.rival);
    this.foeShells = Object.fromEntries(CAR_NAMES.map((c) => [c, carBody(CARS[c], true)])) as Record<CarName, THREE.BufferGeometry>; for (let i = 0; i < 3; i++) { const m = add(this.foeShells.red, true, lam({ side: THREE.DoubleSide })); m.visible = false; this.foes.push(m); }
    this.traffic = g.traffic.map((c) => { return add(trafficCar(c.kind, c.color), true, lam({ side: THREE.DoubleSide })); });
    this.cows = g.cows.map((c, i) => { const q = new THREE.Group(), b = new THREE.Mesh(cowBody(c.golden, i), lam({ side: THREE.DoubleSide })), h = new THREE.Mesh(cowHead(c.golden), lam({ side: THREE.DoubleSide })); h.position.set(0.88, 1.35, 0); b.castShadow = h.castShadow = true; q.add(b, h); s.add(q); return { g: q, head: h }; });
    for (const kind of ['bale', 'fence', 'cone', 'sign', 'pin', 'rig']) {
      const ids = g.props.flatMap((p, i) => (p.kind === kind ? [i] : [])), m = new THREE.InstancedMesh(prop(kind), lam(kind === 'rig' ? { side: THREE.DoubleSide } : {}), ids.length);
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.add(m); this.props.set(kind, { m, ids });
    }
    this.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    const pm = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.9 }), 420); pm.frustumCulled = false; pm.castShadow = false; pm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(420 * 3), 3); s.add(pm);
    this.parts = { m: pm, next: 0, p: Array.from({ length: 420 }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s: 0, grav: 0, grow: 0, c: new THREE.Color(), r: Math.random() * 6 })) };
    this.makeBlast(); this.resize(); this.applySky(0);
  }

  private mountains() {
    const N = 90, pos: number[] = [], col: number[] = [], c = new THREE.Color();
    const P = (i: number, k: number) => { const a = ((i % N) / N) * Math.PI * 2 + (k & 1) * 0.035, n = fbm(Math.cos(a) * 4 + k * 3, Math.sin(a) * 4 + 9), r = [1400, 1850, 2350, 2900][k], sea = smooth(0.02, 0.2, a) * (1 - smooth(1.25, 1.45, a)); return new V(-30 + Math.cos(a) * r, [20, 190 + n * 160, 430 + n * 420, 0][k] * (1 - sea) - sea * 60, -110 + Math.sin(a) * r); };
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) for (const t of [[P(i, k), P(i, k + 1), P(i + 1, k)], [P(i + 1, k), P(i, k + 1), P(i + 1, k + 1)]]) {
      const y = (t[0].y + t[1].y + t[2].y) / 3; c.set(y > 300 ? 0xf4f7fb : y > 215 ? 0x8a93a3 : y > 110 ? 0x66756a : 0x4d6f45); for (const p of t) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    this.scene.add(new THREE.Mesh(g, lam({ side: THREE.DoubleSide })));
  }
  private makeWater() {
    const plane = (w: number, h: number, x: number, y: number, z: number, n: number) => { // gently faceted, so the flat sheet still catches the light
      const g = new THREE.PlaneGeometry(w, h, n, n).rotateX(-Math.PI / 2).toNonIndexed(), p = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, fbm(p.getX(i) / 31 + 5, p.getZ(i) / 29) * 0.35 - 0.35); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: 0x2f78b4, flatShading: true, shininess: 50, specular: 0x88aacc })); m.position.set(x, y, z); m.receiveShadow = true; this.scene.add(m);
    };
    plane(760, 1300, 430, SEA, 50, 60); plane(4600, 4000, 2695, SEA, 2700, 40); plane(LAKE.hx * 2, LAKE.hz * 2, LAKE.x, LAKE.y, LAKE.z, 26);
  }
  private trees() {
    const o = new THREE.Object3D(), c = new THREE.Color();
    // Split into map tiles so off-screen forest is culled in both the colour and shadow passes.
    const tiles = new Map<string, typeof this.g.statics.trees>();
    for (const t of this.g.statics.trees) { const k = `${t.kind},${Math.floor(t.x / 260)},${Math.floor(t.z / 260)}`; const l = tiles.get(k); if (l) l.push(t); else tiles.set(k, [t]); }
    const geo = [tree(0), tree(1)], mat = lam();
    for (const l of tiles.values()) {
      const m = new THREE.InstancedMesh(geo[l[0].kind], mat, l.length);
      l.forEach((t, i) => { o.position.set(t.x, t.y - 0.2, t.z); o.rotation.y = t.yaw; o.scale.setScalar(t.s * 1.25); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(0.2 + t.tint * 0.08, 0.25, 0.78 + t.tint * 0.18)); });
      m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); this.scene.add(m);
    }
  }
  private tufts() {
    const o = new THREE.Object3D(), c = new THREE.Color(), geo = tuft(), mat = lam({ side: THREE.DoubleSide }), tiles = new Map<string, typeof this.g.statics.tufts>();
    for (const t of this.g.statics.tufts) { const k = `${Math.floor(t.x / 200)},${Math.floor(t.z / 200)}`; const l = tiles.get(k); if (l) l.push(t); else tiles.set(k, [t]); }
    for (const l of tiles.values()) {
      const m = new THREE.InstancedMesh(geo, mat, l.length);
      l.forEach((t, i) => { o.position.set(t.x, t.y - 0.05, t.z); o.rotation.y = t.c * 6; o.scale.setScalar(t.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(t.c < 0.05 ? 0xfff2f8 : t.c < 0.09 ? 0xffd84a : t.c < 0.5 ? 0x7cb84e : 0x68a640)); });
      m.receiveShadow = true; m.computeBoundingSphere(); this.scene.add(m); this.tuftTiles.push(m);
    }
  }
  private makeClouds() {
    const R = rng(3), m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, flatShading: true, fog: false }), 110);
    for (let k = 0; k < 22; k++) { const x = (R() - 0.5) * 3600, z = (R() - 0.5) * 3600, y = 330 + R() * 190; for (let j = 0; j < 5; j++) { const at = new V((j - 2) * 42 + R() * 20, R() * 14, (R() - 0.5) * 46), q = 26 + R() * 34 - Math.abs(j - 2) * 7; this.puffsOf.push({ x, y, z, at, size: new V(q * 1.5, q * 0.5, q), r: R() * 6 }); } }
    m.frustumCulled = false; this.scene.add(m); return m;
  }
  /** Each cloud drifts by itself; at the far end it shrinks away and grows again at the other. */
  private drift(T: number) {
    const o = this.cloudAt, W = 2000;
    this.puffsOf.forEach((c, i) => { const x = ((((c.x + T * 3 + W) % (2 * W)) + 2 * W) % (2 * W)) - W, k = Math.max(0.001, smooth(0, 200, W - Math.abs(x))); o.position.set(x + c.at.x * k, c.y + c.at.y * k, c.z + c.at.z * k); o.scale.copy(c.size).multiplyScalar(k); o.rotation.y = c.r; o.updateMatrix(); this.clouds.setMatrixAt(i, o.matrix); });
    this.clouds.instanceMatrix.needsUpdate = true;
  }
  private signs() {
    // Low-resolution sign art in the machine's own lettering.
    const panel = (w: number, h: number, x: number, y: number, z: number, ry: number, bg: string, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = Math.round((256 * h) / w); const k = c.getContext('2d')!; k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.fillStyle = bg; k.fillRect(4, 4, c.width - 8, c.height - 8); draw(k, c.width, c.height);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 })); m.position.set(x, y, z); m.rotation.y = ry; this.scene.add(m); return m;
    };
    const face = (f: Frame, w: number, h: number, up: number, back: number, bg: string, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, flip = 1) => panel(w, h, f.p.x - f.t.x * back * flip, f.p.y + up, f.p.z - f.t.z * back * flip, Math.atan2(-f.t.x * flip, -f.t.z * flip), bg, draw);
    const C = this.g.world.course; for (const n of Object.keys(C.routes) as CourseName[]) { const f = C.routes[n][0], [a, b] = TITLES[n].split(/ (?=\S+$)/); face(f, 13, 3, 8.8, 0.4, '#c22f25', (c, w) => text(c, `${a} ${b}`, w / 2, 19, '#fff', 3 - Number(TITLES[n].length > 12), 'c')); face(f, 13, 3, 8.8, 0.4, '#c22f25', (c, w) => text(c, 'FINISH', w / 2, 19, '#fff', 3, 'c'), -1); }
    for (const k of [...C.forks, ...C.side.filter((q) => !q.left)]) face(k.f, 14, 3.6, 9.2, 0.4, '#1f6b42', (c) => {
      text(c, k.ahead, 84, 9, '#fff', 3 - Number(k.ahead.length > 5), 'c'); text(c, k.right, 170, 36, '#ffe000', 3 - Number(k.right.length > 5), 'c');
      line(c, 18, 52, 18, 14, '#fff', 5); line(c, 18, 12, 9, 22, '#fff', 4); line(c, 18, 12, 27, 22, '#fff', 4); line(c, 232, 56, 232, 40, '#ffe000', 5); line(c, 232, 40, 244, 40, '#ffe000', 5); line(c, 247, 40, 239, 32, '#ffe000', 3); line(c, 247, 40, 239, 48, '#ffe000', 3);
    });
    for (const k of C.side.filter((q) => q.left)) face(k.f, 14, 3.6, 9.2, 0.4, '#1f6b42', (c) => { // these part to the left
      text(c, k.left!, 88, 36, '#ffe000', 3 - Number(k.left!.length > 5), 'c'); text(c, k.ahead, 168, 9, '#fff', 3 - Number(k.ahead.length > 5), 'c');
      line(c, 236, 52, 236, 14, '#fff', 5); line(c, 236, 12, 227, 22, '#fff', 4); line(c, 236, 12, 245, 22, '#fff', 4); line(c, 24, 56, 24, 40, '#ffe000', 5); line(c, 24, 40, 12, 40, '#ffe000', 5); line(c, 9, 40, 17, 32, '#ffe000', 3); line(c, 9, 40, 17, 48, '#ffe000', 3);
    });
    const had = this.scene.children.length;
    for (const b of this.g.bays) { // lay-bys: a sign at the far end, and an arrow over the slab while the player is free to stop
      const { f, side } = b, at = (a: number, o: number) => f.p.clone().addScaledVector(f.t, a).addScaledVector(f.r, o * side), q = at(BAY.half + 4, BAY.far - 1.5), ry = Math.atan2(-f.t.x, -f.t.z);
      panel(8.4, 4.2, q.x, f.p.y + 4.6, q.z, ry, b.extra ? '#7a4a20' : '#e06000', (c, w) => { text(c, b.extra ? 'EXTRA' : 'DETOUR', w / 2, 14, '#fff', 5, 'c'); text(c, b.title, w / 2, 62, '#ffe000', 3, 'c'); text(c, 'STOP HERE', w / 2, 96, '#fff', 3, 'c'); });
      const back = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.3, 0.1), new THREE.MeshLambertMaterial({ color: 0x8a9098 })); back.position.set(q.x + f.t.x * 0.1, f.p.y + 4.6, q.z + f.t.z * 0.1); back.rotation.y = ry; this.scene.add(back);
      for (const s of [-3, 3]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6, 0.25), new THREE.MeshLambertMaterial({ color: 0x8a9098 })); m.position.copy(q).addScaledVector(f.r, s).addScaledVector(f.t, 0.3); m.position.y = f.p.y; m.castShadow = true; this.scene.add(m); }
      const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: 0xffd020, emissive: 0x806000, flatShading: true }), tip = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 4), mat), stem = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2, 1.1), mat); tip.rotation.x = Math.PI; stem.position.y = 2; g.add(tip, stem); g.position.copy(at(0, (BAY.near + BAY.far) / 2)); g.userData.y = f.p.y + 6; this.scene.add(g); this.arrows.push(g);
    }
    for (const { f, title } of this.g.places) for (const d of [1, -1]) { // places on the map: a blue sign on the right for each way
      const q = f.p.clone().addScaledVector(f.r, (f.hw + 4.6) * d), ry = Math.atan2(-f.t.x * d, -f.t.z * d); panel(6.4, 3.2, q.x, f.p.y + 4.2, q.z, ry, '#1048b0', (c, w) => { text(c, title, w / 2, 20, '#fff', title.length > 6 ? 3 : 5, 'c'); text(c, 'COUNTY MAP', w / 2, 68, '#ffe000', 2, 'c'); }); { const b = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 0.1), new THREE.MeshLambertMaterial({ color: 0x8a9098 })); b.position.set(q.x + f.t.x * 0.1 * d, f.p.y + 4.2, q.z + f.t.z * 0.1 * d); b.rotation.y = ry; this.scene.add(b); }
      for (const x of [-2.4, 2.4]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 7, 0.22), new THREE.MeshLambertMaterial({ color: 0x8a9098 })); m.position.copy(q).addScaledVector(f.r, x).addScaledVector(f.t, 0.2 * d); m.position.y = f.p.y + 1; m.castShadow = true; this.scene.add(m); }
    }
    this.baySigns = this.scene.children.slice(had).filter((o) => !this.arrows.includes(o as THREE.Group));
    // speed boards: bend and speed for corners, name and speed for stunts
    const post = new THREE.BoxGeometry(0.22, 4.6, 0.22).translate(0, -1.4, -0.14), grey = new THREE.MeshLambertMaterial({ color: 0x8a9098 }), faces = new Map<string, THREE.Mesh>();
    const stand = (b: { p: THREE.Vector3; t: THREE.Vector3; kph: number; way: number; sub: string }) => {
      const id = `${b.kph}${b.way}${b.sub}`; let m = faces.get(id);
      if (!m) {
        m = panel(5.6, 2.8, 0, 0, 0, 0, '#ffb010', (c, w) => {
          if (!b.kph) { line(c, w / 2 + 26, 78, w / 2 + 26, 34, '#000', 14); line(c, w / 2 + 26, 34, w / 2 - 26, 34, '#000', 14); line(c, w / 2 - 26, 34, w / 2 - 26, 60, '#000', 14); c.fillStyle = '#000'; c.beginPath(); c.moveTo(w / 2 - 50, 54); c.lineTo(w / 2 - 2, 54); c.lineTo(w / 2 - 26, 84); c.fill(); text(c, b.sub, w / 2, 98, '#000', 2, 'c'); return; } // a U-turn
          if (b.sub) { text(c, `${b.kph}`, w / 2, 12, '#000', 9, 'c'); text(c, b.sub, w / 2, 94, '#000', 3, 'c'); return; }
          text(c, `${b.kph}`, 174, 34, '#000', b.kph > 99 ? 6 : 8, 'c'); const X = (q: number) => 50 + (q - 50) * b.way; // bend arrow: up, then round
          line(c, X(28), 108, X(28), 54, '#000', 16); line(c, X(28), 54, X(48), 38, '#000', 16); line(c, X(44), 38, X(64), 38, '#000', 16); c.fillStyle = '#000'; c.beginPath(); c.moveTo(X(62), 14); c.lineTo(X(88), 38); c.lineTo(X(62), 62); c.fill();
        }); this.scene.remove(m); faces.set(id, m);
      }
      const g = new THREE.Group(), k = [-1.9, 1.9].map((x) => { const q = new THREE.Mesh(post, grey); q.position.x = x; q.castShadow = true; return q; }), f = m.clone(); f.position.y = 1.5; g.add(f, ...k); g.position.copy(b.p).add(new V(0, 1.2, 0)); g.rotation.set(0, Math.atan2(-b.t.x, -b.t.z), 0, 'YXZ'); this.scene.add(g); return g;
    };
    this.boards = this.g.signs.map(stand); this.tops = C.loops.jumps.map((k) => { const f = C.loops.line[k.at![0] - 2]; const g = stand({ p: f.p.clone().addScaledVector(f.r, -9.6), t: f.t, kph: k.top!, way: 0, sub: `LOOP ${k.slot + 1}` }); g.scale.setScalar(1.7); g.position.y += 1.6; return g; });
    { const f = C.loops.line.find((q, i) => i > C.loops.jumps[1].at![1] && q.p.x < 4)!; this.turnOff = new THREE.Group(); this.scene.add(this.turnOff); for (const s of [-1, 1]) this.turnOff.add(stand({ p: f.p.clone().addScaledVector(f.r, 8.8 * s), t: f.t, kph: 0, way: 0, sub: 'TURN ROUND' })); }
    // checkpoint gates and painted lines; only the course being driven has its gates up
    const steel = new THREE.MeshLambertMaterial({ color: 0x2458c8 }), stripe = (R: Frame[], i: number, rows: number, two: number[]) => {
      const pos: number[] = [], col: number[] = [], c = new THREE.Color(), a = R[i], b = R[Math.min(i + 1, R.length - 1)], L = a.p.distanceTo(b.p), n = 12, at = (x: number, d: number) => new V().lerpVectors(a.p, b.p, d / L).addScaledVector(a.r.clone().lerp(b.r, d / L), x).addScaledVector(a.u, 0.035);
      for (let r = 0; r < rows; r++) for (let q = 0; q < n; q++) { const w = a.hw - 0.3, x0 = -w + (2 * w * q) / n, x1 = x0 + (2 * w) / n, d0 = r * 0.9, d1 = d0 + 0.9, p = [at(x0, d0), at(x1, d0), at(x1, d1), at(x0, d1)]; c.set(two[(q + r) % 2]); for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(p[k].x, p[k].y, p[k].z); col.push(c.r, c.g, c.b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, lam({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.receiveShadow = true; return m;
    };
    const gate = (R: Frame[], f: Frame, label = 'CHECKPOINT') => {
        const g = new THREE.Group(), end = label !== 'CHECKPOINT'; g.add(stripe(R, R.indexOf(f), end ? 3 : 2, end ? [0xf4f4f4, 0x181818] : [0xffd020, 0x2458c8]));
        for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.7, 10, 0.7), steel); q.position.copy(f.p).addScaledVector(f.r, s * GATE); q.position.y = f.p.y + 3; q.rotation.y = Math.atan2(-f.t.z, f.t.x); q.castShadow = true; g.add(q); }
        const m = panel(GATE * 2 + 0.7, 2.6, f.p.x, f.p.y + 7.6, f.p.z, Math.atan2(-f.t.x, -f.t.z), '#2458c8', (c, w) => text(c, label, w / 2, 12, '#ffd020', 3, 'c')); m.material.side = THREE.DoubleSide; g.add(m); g.userData.lit = m.material; g.visible = false; this.scene.add(g); return g;
    };
    for (const n of Object.keys(C.routes) as CourseName[]) { const R = C.routes[n]; this.scene.add(stripe(R, 0, 3, [0xf4f4f4, 0x181818])); this.gates[n] = this.g.cps[n].map((f) => gate(R, f)); }
    { const R = C.mesa.line, f = R[8]; this.scene.add(stripe(R, 8, 3, [0xf4f4f4, 0x181818])); face(f, 13, 3, 8.8, 0.4, '#c22f25', (c, w) => text(c, 'MESA RUN', w / 2, 19, '#fff', 3, 'c')); }
    { const R = C.pier.line, f = R[8]; this.scene.add(stripe(R, 8, 3, [0xf4f4f4, 0x181818])); face(f, 13, 3, 8.8, 0.4, '#c22f25', (c, w) => text(c, 'DOCK DROPS', w / 2, 19, '#fff', 3, 'c')); }
    { // the pen of ROUND UP: posts and two rails, a tall flag at each side of the opening
      const wood = new THREE.MeshLambertMaterial({ color: 0xf2ead8 }), box = (x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material = wood) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = true; this.pen.add(q); }, G = (x: number, z: number) => this.g.world.height(x, z), P = penPosts();
      P.forEach(([x, z], i) => { box(x, G(x, z) + 0.7, z, 0.28, 1.7, 0.28); const n = P[i + 1]; if (!n || Math.hypot(n[0] - x, n[1] - z) > 2.6) return; const w = Math.hypot(n[0] - x, n[1] - z), a = Math.atan2(-(n[1] - z), n[0] - x), y = (G(x, z) + G(n[0], n[1])) / 2; for (const h of [0.6, 1.2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, 0.1), wood); r.position.set((x + n[0]) / 2, y + h, (z + n[1]) / 2); r.rotation.y = a; this.pen.add(r); } });
      const flag = new THREE.MeshLambertMaterial({ color: 0xffd020 }); for (const z of PEN.gate) { const y = G(PEN.x1, z); box(PEN.x1, y + 3, z, 0.3, 6, 0.3); box(PEN.x1, y + 5.2, z + (z === PEN.gate[0] ? -0.9 : 0.9), 0.1, 1.2, 1.6, flag); } this.pen.visible = false; this.scene.add(this.pen);
    }
    { // FRESH FISH: the gate at the farms, and a board where the harbour road is left across the grass
      const w = ways(C), R = w.county, q = gate(R, R.at(-2)!, 'FARMS'); q.visible = true; const f = w.coast.find((k) => k.kind === 'dirt')!, p = f.p.clone().addScaledVector(f.t, 14).addScaledVector(f.r, -8.8);
      const m = panel(8, 4, p.x, f.p.y + 3.6, p.z, Math.atan2(-f.t.x, -f.t.z), '#ffb010', (c, k) => { text(c, 'FARMS', k / 2, 12, '#000', 5, 'c'); line(c, k / 2 - 50, 84, k / 2 + 24, 84, '#000', 16); c.fillStyle = '#000'; c.beginPath(); c.moveTo(k / 2 + 18, 58); c.lineTo(k / 2 + 56, 84); c.lineTo(k / 2 + 18, 110); c.fill(); });
      this.fishing.add(q, m); for (const s of [-3, 3]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6, 0.25), grey); b.position.copy(p).addScaledVector(f.r, s).addScaledVector(f.t, 0.3); b.position.y = f.p.y; this.fishing.add(b); } this.fishing.visible = false; this.scene.add(this.fishing);
    }
    for (const n of Object.keys(DUELS) as DuelName[]) this.duelGates[n] = this.g.duelGates[n].map((f, i, all) => gate(raceRoad(C, DUELS[n].route), f, i === all.length - 1 ? 'FINISH' : 'CHECKPOINT'));
    for (const n of Object.keys(DUELS) as DuelName[]) {
      const S: DuelSpec = DUELS[n], R = raceRoad(C, S.route); if (!S.prize && !S.own && !S.pack) this.own[n] = carBody({ color: S.rival.color }, true); if (!S.logs) continue;
      const G = (this.logs[n] = new THREE.Group()), bark = [0x7a5030, 0x8c6038, 0x684428].map((color) => new THREE.MeshLambertMaterial({ color, flatShading: true })), cut = new THREE.MeshLambertMaterial({ color: 0xe8c088 }), L = LOGS.to - LOGS.from, trunk = new THREE.CylinderGeometry(0.46, 0.46, L, 7);
      for (const l of S.logs) for (const k of [0, 1]) {
        const f = R.find((q) => q.s >= l.at + k * LOGS.apart)!, s = k ? -l.side : l.side, mid = f.p.clone().addScaledVector(f.r, (s * (LOGS.from + LOGS.to)) / 2), turn = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), f.r);
        [[-0.48, 0.44], [0.48, 0.44], [0, 1.24]].forEach(([t, u], i) => { const q = new THREE.Mesh(trunk, [bark[(i + k) % 3], cut, cut]); q.position.copy(mid).addScaledVector(f.t, t).addScaledVector(f.u, u); q.quaternion.copy(turn); q.castShadow = true; G.add(q); });
        const p = f.p.clone().addScaledVector(f.r, s * 3.6).addScaledVector(f.t, -1.1); // arrows to the open side
        const b = panel(5.6, 1.5, p.x, f.p.y + 1.35, p.z, Math.atan2(-f.t.x, -f.t.z), '#ffc810', (c, w, h) => { c.fillStyle = '#101010'; const e = w / 5; for (let i = 0; i < 5; i++) { const x = e * (i + 0.5), d = -s * e * 0.26; c.beginPath(); c.moveTo(x - d, 0); c.lineTo(x - d + d * 1.6, 0); c.lineTo(x + d * 2, h / 2); c.lineTo(x - d + d * 1.6, h); c.lineTo(x - d, h); c.lineTo(x + d * 0.4, h / 2); c.fill(); } }); G.add(b);
      }
      G.userData.at = S.logs.map((l) => R.find((q) => q.s >= l.at)!.p); G.visible = false; this.scene.add(G);
    }
  }

  resize() {
    // Largest 16:9 picture that fits; the scene itself is always RW x RH.
    const r = Math.min(devicePixelRatio, 2), h = Math.floor(Math.min(innerHeight, (innerWidth * 9) / 16)), w = Math.floor((h * 16) / 9); this.renderer.setPixelRatio(r); this.renderer.setSize(w, h); this.post.uniforms.lines.value = h * r >= 760 ? 1 : 0;
  }
  private makePost(hud: HTMLCanvasElement) {
    this.hudTex = new THREE.CanvasTexture(hud); this.hudTex.minFilter = this.hudTex.magFilter = THREE.NearestFilter; this.hudTex.generateMipmaps = false; this.hudTex.premultiplyAlpha = true;
    const m = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { tex: { value: this.rt.texture }, hud: { value: this.hudTex }, crt: { value: 1 }, lines: { value: 1 }, scene: { value: 1 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 u; uniform sampler2D tex, hud; uniform float crt, lines, scene; const vec2 R = vec2(${RW}.,${RH}.);
        // One machine pixel: scene in 5 bits per channel with the overlay on top (display-referred).
        vec3 px(vec2 p){ vec2 q = (clamp(floor(p),vec2(0.),R-1.)+.5)/R; vec3 c = pow(clamp(texture2D(tex,q).rgb,0.,1.),vec3(1./2.2)); c = floor(c*31.+.5)/31.; vec4 h = texture2D(hud,q); return c*scene*(1.-h.a)+h.rgb; }
        void main(){
          vec2 k = u*2.-1.; if (crt > .5) k *= 1. + dot(k.yx,k.yx)*.012; vec2 v = k*.5+.5; if (v.x<0.||v.y<0.||v.x>1.||v.y>1.) { gl_FragColor = vec4(0.,0.,0.,1.); return; }
          // Crisp pixels whatever the window size: blend only across the last screen pixel of an edge.
          vec2 p = v*R-.5, i = floor(p), f = p-i, w = fwidth(p); f = clamp((f-.5)/max(w,vec2(1e-4))+.5,0.,1.); i += .5;
          vec3 c = mix(mix(px(i),px(i+vec2(1.,0.)),f.x),mix(px(i+vec2(0.,1.)),px(i+vec2(1.,1.)),f.x),f.y);
          if (crt > .5) { vec3 g = px(i+vec2(-1.,0.))+px(i+vec2(2.,0.)); c = c*.94 + g*.05; float s = .5+.5*cos(6.28318*(v.y*R.y-.5)); c *= mix(1., mix(.72,1.12,s), lines); c *= 1.-.16*dot(k,k)*.5; }
          gl_FragColor = vec4(c,1.); }`,
    });
    this.post = m; const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; this.postScene.add(q);
  }

  private lampsOf = new Map<THREE.BufferGeometry, ReturnType<typeof lamps>>(); private lampsOn = new Map<THREE.Mesh, [THREE.Mesh, THREE.Mesh]>();
  /** Lamps of one car: lit from sunset to dawn, brake lamps at any hour. */
  private shine(m: THREE.Mesh, stop: boolean, dead = false) {
    let l = this.lampsOf.get(m.geometry), q = this.lampsOn.get(m); if (!l) this.lampsOf.set(m.geometry, (l = lamps(m.geometry)));
    if (!q) { q = [new THREE.Mesh(l.on, this.beam), new THREE.Mesh(l.stop, this.beam)]; m.add(...q); this.lampsOn.set(m, q); }
    q[0].geometry = l.on; q[1].geometry = l.stop; q[0].visible = !dead && this.tod > 0.44 && this.tod < 0.97; q[1].visible = !dead && stop;
  }
  private applySky(dt: number) {
    this.tod = (this.tod + dt / 900) % 1;
    let i = 0; while (PHASES[i + 1].at < this.tod) i++;
    const a = PHASES[i], b = PHASES[i + 1], k = smooth(0, 1, (this.tod - a.at) / (b.at - a.at)), mix = (x: number, y: number, o: THREE.Color) => o.set(x).lerp(tc.set(y), k);
    const u = this.sky.uniforms; mix(a.top, b.top, u.top.value); mix(a.hor, b.hor, u.hor.value); mix(a.sun, b.sun, this.sun.color); u.sunC.value.copy(this.sun.color); this.sun.intensity = lerp(a.sunI, b.sunI, k); mix(a.amb, b.amb, this.hemi.color); mix(a.gnd, b.gnd, this.hemi.groundColor); this.hemi.intensity = lerp(a.ambI, b.ambI, k);
    (this.scene.fog as THREE.Fog).color.copy(u.hor.value);
    this.night = smooth(0.52, 0.64, this.tod) * (1 - smooth(0.84, 0.93, this.tod)); u.night.value = this.night;
    const el = (lerp(a.el, b.el, k) * Math.PI) / 180, az = 0.7 + this.tod * 2.4 + smooth(0.6, 0.88, this.tod) * (Math.PI * 2 - 2.4); // the rest of the circle is made up at night, so that a new day begins where the last one ended
    u.sunD.value.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    (this.clouds.material as THREE.MeshLambertMaterial).emissive.copy(u.hor.value).lerp(tc.set(0xffffff), 0.25).multiplyScalar(0.62 - this.night * 0.35);
    this.neon.color.setScalar(lerp(0.42, 1, clamp(this.night * 1.6, 0, 1)));
    this.lamp.intensity = this.night * 190;
  }
/** Time of day by name, for the settings page. */
  get hour() { return HOURS.reduce((a, b) => (off(b[1], this.tod) < off(a[1], this.tod) ? b : a)); }
  turnHour(d: 1 | -1) { this.tod = HOURS[(HOURS.indexOf(this.hour) + d + HOURS.length) % HOURS.length][1]; }

  burst(p: THREE.Vector3, n: number, o: { c: number[]; v: number; up: number; s: number; life: number; grav?: number; grow?: number; vel?: THREE.Vector3 }) {
    for (let i = 0; i < n; i++) {
      const q = this.parts.p[this.parts.next]; this.parts.next = (this.parts.next + 1) % this.parts.p.length;
      const a = Math.random() * 6.283, r = Math.random() * o.v; q.x = p.x + Math.cos(a) * 0.3; q.y = p.y; q.z = p.z + Math.sin(a) * 0.3; q.vx = Math.cos(a) * r + (o.vel?.x ?? 0); q.vz = Math.sin(a) * r + (o.vel?.z ?? 0); q.vy = o.up * (0.3 + Math.random() * 0.7) + (o.vel?.y ?? 0);
      q.life = q.max = o.life * (0.6 + Math.random() * 0.6); q.s = o.s * (0.5 + Math.random()); q.grav = o.grav ?? 9; q.grow = o.grow ?? 0; q.c.set(o.c[Math.floor(Math.random() * o.c.length)]);
    }
  }

  // ---- explosion: a few big flat-shaded fireballs and recognisable pieces of car, not a cloud of confetti
  private puffs: { m: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>; t: number; life: number; r: number; v: THREE.Vector3; smoke: boolean }[] = [];
  private wreck: { m: THREE.Mesh; v: THREE.Vector3; w: THREE.Vector3; on: boolean; r: number }[] = [];
  /** What comes out of the thrusters. */ private flames: THREE.Mesh[] = [];
  private wasReplay = false; private carWas = new V(); private carV = new V();
  private makeBlast() {
    const ball: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 1), R = rng(9), P = ball.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < P.count; i++) { tmp.fromBufferAttribute(P, i); tmp.multiplyScalar(1 + 0.24 * Math.sin(tmp.x * 7.1 + tmp.y * 11.3 + tmp.z * 5.7)); P.setXYZ(i, tmp.x, tmp.y, tmp.z); } // jagged, still closed
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(ball, new THREE.MeshLambertMaterial({ flatShading: true })); m.visible = false; m.rotation.set(R() * 6, R() * 6, 0); this.scene.add(m); this.puffs.push({ m, t: 9, life: 1, r: 1, v: new V(), smoke: i > 5 }); }
    const red = 0xe02a1f, B = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
    for (const [geo, c, r] of [[B(1.35, 0.09, 1.5), red, 0.2], [B(1.1, 0.75, 0.09), red, 0.2], [B(1.1, 0.75, 0.09), red, 0.2], [B(0.3, 0.32, 1.75), 0x23262b, 0.17], [B(0.9, 0.08, 1.4), red, 0.2], [wheel(), 0, 0.33], [wheel(), 0, 0.33]] as [THREE.BufferGeometry, number, number][]) {
      const m = new THREE.Mesh(geo, c === red ? this.paint : c ? new THREE.MeshLambertMaterial({ color: c }) : lam()); m.castShadow = true; m.visible = false; this.scene.add(m); this.wreck.push({ m, v: new V(), w: new V(), on: false, r });
    }
  }
  explode(p: THREE.Vector3) {
    const inside = this.cockpit, a0 = Math.random() * 6.283;
    this.puffs.forEach((q, i) => { // from the driver's seat the broken windscreen says it all
      const a = a0 + i * 2.4, d = i === 0 || i === 6 ? 0 : q.smoke ? 1.1 : 1.5; q.t = inside ? 9 : q.smoke ? -0.3 - (i - 6) * 0.12 : -i * 0.05; q.life = q.smoke ? 1.9 : 0.75; q.r = q.smoke ? 1.7 + Math.random() * 0.6 : i ? 1.3 + Math.random() * 0.7 : 2.5;
      q.m.position.set(p.x + Math.cos(a) * d, p.y + 0.5 + (i % 3) * 0.55, p.z + Math.sin(a) * d); q.v.set(Math.cos(a) * d * 1.3, q.smoke ? 3.4 : 1.8, Math.sin(a) * d * 1.3);
    });
    this.wreck.forEach((q, i) => { const a = a0 + i * 0.9 + Math.random() * 0.5, v = 4 + Math.random() * 5; q.on = q.m.visible = true; q.m.position.set(p.x + Math.cos(a) * 1.2, p.y + 0.4, p.z + Math.sin(a) * 1.2); q.v.set(Math.cos(a) * v, 6 + Math.random() * 5, Math.sin(a) * v).addScaledVector(this.carV, 0.65); q.w.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(16); });
  }
  clearBlast() { this.camInit = false; for (const q of this.puffs) { q.t = 9; q.m.visible = false; } for (const q of this.wreck) q.on = q.m.visible = false; }
  private blast(dt: number) {
    // the fire stays with the wreck as it slides; smoke is left behind
    const move = tmp.subVectors(this.player.position, this.carWas); this.carWas.copy(this.player.position); if (move.length() > 8) move.set(0, 0, 0); if (dt > 0) this.carV.copy(move).divideScalar(dt);
    for (const q of this.puffs) {
      q.t += dt; const k = q.t / q.life; q.m.visible = k > 0 && k < 1; if (k <= 0) q.m.position.add(move); if (!q.m.visible) continue;
      q.m.position.addScaledVector(q.v, dt).addScaledVector(move, q.smoke ? 0.55 : 1); q.m.rotation.y += dt * 0.8; q.m.scale.setScalar(q.r * (1 - (1 - Math.min(1, k * 3.2)) ** 3) * (k > 0.55 ? 1 - ((k - 0.55) / 0.45) ** 2 : 1) + 0.01);
      const c = q.smoke ? 0x34302e : k < 0.16 ? 0xfff2a0 : k < 0.42 ? 0xffa818 : k < 0.7 ? 0xf05010 : 0x8c2410; q.m.material.color.setHex(c); q.m.material.emissive.setHex(q.smoke ? 0x0c0a0a : c).multiplyScalar(q.smoke ? 1 : 0.6);
    }
    for (const q of this.wreck) {
      if (!q.on || dt === 0) continue; const m = q.m; q.v.y -= 14 * dt; m.position.addScaledVector(q.v, dt); m.rotation.x += q.w.x * dt; m.rotation.y += q.w.y * dt; m.rotation.z += q.w.z * dt;
      let y = this.g.groundY(m.position.x, m.position.z); if (y > m.position.y + 2.5) y = this.g.world.height(m.position.x, m.position.z); // beneath a bridge
      if (m.position.y < y + q.r) { m.position.y = y + q.r; q.v.set(q.v.x * 0.6, Math.abs(q.v.y) * 0.32, q.v.z * 0.6); q.w.multiplyScalar(0.55); if (q.v.length() < 0.7) q.on = false; }
    }
  }

  get cockpit() { return this.cam === 'cockpit' && this.g.mode !== 'replay' && !this.orbit; }
  frame(dt: number) {
    const title = this.orbit; this.hudTex.needsUpdate = true; this.post.uniforms.scene.value = this.blank ? 0 : 1; if (this.blank) { this.applySky(dt); this.present(); return; }
    const g = this.g, car = g.car, s = this.scene, T = g.time; this.applySky(dt);
    // ---- player pose, live or from the replay buffer
    const replay = g.mode === 'replay' && g.history.length > 2, cut = replay !== this.wasReplay, i0 = replay ? clamp(Math.floor(g.replayI), 0, g.history.length - 2) : 0, A = replay ? g.history[i0] : null, B = replay ? g.history[i0 + 1] : null, mix = clamp(g.replayI - i0, 0, 1); this.wasReplay = replay;
    if (cut && replay) { this.clearBlast(); for (const q of this.parts.p) q.life = 0; } // nothing of the crash may show before it happens
    let steer = car.steer, spin = car.wheels.map((w) => w.spin);
    if (replay) {
      const i = clamp(Math.floor(g.replayI), 0, g.history.length - 2), a = g.history[i], b = g.history[i + 1], k = clamp(g.replayI - i, 0, 1);
      pos.lerpVectors(a.car.p, b.car.p, k); quat.slerpQuaternions(a.car.q, b.car.q, k); steer = a.steer; spin = spin.map(() => lerp(a.spin, b.spin, k));
      a.traffic.forEach((t, j) => { this.traffic[j].position.lerpVectors(t.p, b.traffic[j].p, k); this.traffic[j].quaternion.slerpQuaternions(t.q, b.traffic[j].q, k); });
    } else { car.pose(g.alpha, pos, quat); g.traffic.forEach((t, j) => { this.traffic[j].position.copy(t.pos); this.traffic[j].quaternion.copy(t.quat); }); }
    this.player.position.copy(pos); this.player.quaternion.copy(quat); this.body.position.y = -0.58;
    car.wheels.forEach((w, i) => { const m = this.wheels[i]; m.position.set(w.local.x, -0.58 + 0.33 + (w.contact && !replay ? clamp(w.comp - 0.1, -0.1, 0.24) : w.contact ? 0 : -0.1), w.local.z); m.rotation.set(0, i < 2 ? -steer : 0, 0, 'YXZ'); m.rotateZ(-spin[i]); });
    g.traffic.forEach((t, j) => this.shine(this.traffic[j], A ? !!A.traffic[j].stop : t.stop > 0 && t.knocked <= 0));
    fwd.set(1, 0, 0).applyQuaternion(quat); up.set(0, 1, 0).applyQuaternion(quat);
    this.body.geometry = this.shells[g.carName]; this.shine(this.body, A ? !!A.car.stop : car.braking, g.exploded); this.paint.color.setHex(CARS[g.carName].color); const cockpit = this.cockpit; (this.body.material as THREE.MeshLambertMaterial).color.setHex(g.exploded ? 0x3a3432 : 0xffffff); this.body.visible = !cockpit; this.wheels.forEach((w) => (w.visible = !cockpit));

    this.pen.visible = !!g.herd; this.fishing.visible = !!g.fish; const looping = g.leap?.name === 'loops'; this.tops.forEach((b, i) => { b.visible = looping && g.leap!.slot === i && !g.leap!.turn; }); this.turnOff.visible = looping && g.leap!.turn;
    const stacks = g.duel && this.logs[g.duel.name]?.userData.at as THREE.Vector3[] | undefined;
    this.boards.forEach((b, i) => { const q = g.signs[i], down = A ? A.signs[i] : q.down; if (cut) b.rotation.x = down ? -1.5 : 0; b.visible = q.p.distanceToSquared(pos) < 420 ** 2 && !(looping && q.sub === 'LOOPS') && !(stacks && stacks.some((l) => q.p.distanceToSquared(l) < 70 ** 2)); /* a bend's speed is not the speed of the gap */ b.rotation.x += ((down ? -1.5 : 0) - b.rotation.x) * damp(9, dt); });
    // the next gate flashes, the ones behind go dark
    for (const n of Object.keys(this.gates) as CourseName[]) this.gates[n].forEach((q, i) => { q.visible = g.gates === n; const next = g.race && !g.race.pre ? g.race.cp : 0; (q.userData.lit as THREE.MeshLambertMaterial).emissiveIntensity = i === next ? 0.65 + 0.35 * Math.sign(Math.sin(T * 9)) : 0.12; });
    const blink = 0.65 + 0.35 * Math.sign(Math.sin(T * 9)); for (const n of Object.keys(this.duelGates) as DuelName[]) this.duelGates[n].forEach((q, i) => { q.visible = g.duel?.name === n; (q.userData.lit as THREE.MeshLambertMaterial).emissiveIntensity = i === g.duel?.gate ? blink : 0.12; });
    for (const n of Object.keys(this.logs) as DuelName[]) this.logs[n]!.visible = g.duel?.name === n;
    const signs = !g.demo && !g.timed; for (const o of this.baySigns) o.visible = signs; // they mean nothing in a RACE game
    for (const q of this.arrows) { q.visible = g.free && !g.stop && !replay; q.position.y = q.userData.y + Math.abs(Math.sin(T * 3)) * 1.2; q.rotation.y = T * 1.5; }
    for (const [i, m] of this.foes.entries()) {
      const d = g.duel, f = d?.foes[i], a = A?.foes[i], b = B?.foes[i]; m.visible = !!f; if (!d || !f) continue; { const n = foeCar(d.spec, g.carName, f.own).name; m.geometry = n ? this.foeShells[n] : this.own[d.name]!; } // in his car, he takes yours
      if (a && b) { m.position.lerpVectors(a.p, b.p, a.p.distanceToSquared(b.p) > 100 ? 0 : mix); m.quaternion.slerpQuaternions(a.q, b.q, mix); } else f.car.pose(g.alpha, m.position, m.quaternion);
      m.position.addScaledVector(tmp.set(0, 1, 0).applyQuaternion(m.quaternion), -0.58);
      this.shine(m, a ? !!a.stop : f.car.braking);
    }
    this.rival.visible = !!g.rival; if (g.rival) { this.rival.position.copy(g.rival.pos); this.rival.quaternion.copy(g.rival.quat); }
    (A?.cows ?? g.cows).forEach((c, i) => {
      const m = this.cows[i]; m.g.position.set(c.x, c.y + (c.state === 'flee' ? Math.abs(Math.sin(c.phase)) * 0.22 : 0), c.z); m.g.rotation.set(c.state === 'air' ? T * 6 : 0, -c.heading, 0, 'YXZ');
      const graze = c.state === 'graze' && c.mooT > 0.6 && c.callT <= 0; m.head.rotation.z += ((graze ? -1.0 + Math.sin(c.phase * 2.2) * 0.1 : c.state === 'graze' ? 0.45 : Math.sin(c.phase) * 0.1) - m.head.rotation.z) * damp(5, dt);
      m.head.position.y = 1.35 + Math.min(0, m.head.rotation.z) * 0.12;
    });
    for (const { m, ids } of this.props.values()) { ids.forEach((id, i) => { const p = g.props[id], a = A?.props[id], b = B?.props[id]; if (a && b) mat.compose(a === b ? a.p : tmp.lerpVectors(a.p, b.p, mix), a === b ? a.q : tq.slerpQuaternions(a.q, b.q, mix), one); else mat.compose(p.pos, p.quat, one); m.setMatrixAt(i, mat); }); m.instanceMatrix.needsUpdate = true; }
    this.blades.rotation.z = T * 0.7; this.ferris.rotation.z = T * 0.12; this.drift(T);
    this.thrust(dt, A && B ? lerp(A.jets, B.jets, mix) : car.jets.level, cockpit);
    this.effects(dt, replay);
    // The inside of the loop faces away from the sun; lift it so the lane stays readable.
    this.fill.intensity += ((car.inPipe ? 1.9 : car.onLoop && car.up.y < 0.6 ? 2.4 : 0.45) - this.fill.intensity) * damp(8, dt);

    // ---- camera
    const sp = car.vel.length(), cam = this.camera; let fov = 62;
    if (replay || (g.mode === 'crash' && !cockpit)) {
      if (g.mode === 'crash') this.follow(dt, 7.5, 3.4, false);
      else {
        if (cut) { this.replayFrom.copy(replaySpot(g.world, g.history.map((h) => h.car.p), g.crashPos)); this.camLook.copy(pos); }
        cam.position.copy(this.replayFrom); cam.position.x += Math.sin(g.modeT * 0.35) * SWAY; this.camLook.lerp(pos, damp(7, dt)); cam.up.set(0, 1, 0); cam.lookAt(this.camLook); fov = clamp(1500 / Math.max(18, cam.position.distanceTo(pos)), 26, 62); this.camInit = false;
      }
    } else if (title) { // slow orbit around the demo car
      const a = T * 0.12 + 2.4; this.camPos.lerp(tmp.set(pos.x + Math.cos(a) * 11, Math.max(pos.y + 3.2, g.world.height(pos.x + Math.cos(a) * 11, pos.z + Math.sin(a) * 11) + 1.5), pos.z + Math.sin(a) * 11), this.camInit ? damp(6, dt) : 1); this.camInit = true; cam.up.set(0, 1, 0); cam.position.copy(this.camPos); cam.lookAt(tmp.copy(pos).addScaledVector(up, 1)); fov = 58;
    } else if (cockpit) {
      cam.position.copy(pos).addScaledVector(up, 0.56).addScaledVector(fwd, 0.15); side.crossVectors(fwd, up); cam.position.addScaledVector(side, -0.3);
      tmp.copy(car.vel).addScaledVector(fwd, 14).normalize(); look.copy(fwd).lerp(tmp, 0.25).normalize(); cam.up.copy(up); cam.lookAt(tmp.copy(cam.position).add(look)); cam.rotateX(-0.04); fov = 68 + clamp(sp / 60, 0, 1) * 14; this.camInit = false;
    } else { this.follow(dt, this.cam === 'far' ? 10.5 : 6.4, this.cam === 'far' ? 4.2 : 2.35, true); fov = 60 + clamp(sp / 60, 0, 1) * 20; }
    this.shake = Math.max(0, this.shake - dt * 1.8); const q = this.shake ** 2 * 0.5 + (g.mode === 'drive' ? clamp((sp - 38) / 40, 0, 1) * 0.012 : 0);
    if (q > 0) { cam.position.x += (Math.random() - 0.5) * q; cam.position.y += (Math.random() - 0.5) * q; cam.position.z += (Math.random() - 0.5) * q; }
    // With the panel on screen the picture's centre moves up, so the horizon stays clear of it.
    if (replay || title) { if (cam.view?.enabled) cam.clearViewOffset(); cam.aspect = RW / RH; } else cam.setViewOffset(RW, RH + 70, 0, 70, RW, RH); if (!replay && !title) cam.aspect = RW / (RH + 70);
    for (const m of this.tuftTiles) m.visible = m.boundingSphere!.center.distanceTo(cam.position) < 190;
    cam.fov += (fov - cam.fov) * (replay ? 1 : damp(5, dt)); cam.updateProjectionMatrix();

    // ---- lights follow the action; snapping to shadow texels stops edge crawl
    const texel = 170 / 1024; tmp.copy(pos).addScaledVector(tmp2.set(fwd.x, 0, fwd.z), 38); tmp.set(Math.round(tmp.x / texel) * texel, Math.round(tmp.y / texel) * texel, Math.round(tmp.z / texel) * texel);
    this.sun.target.position.copy(tmp); this.sun.position.copy(tmp).addScaledVector(this.sky.uniforms.sunD.value, 260); this.dome.position.copy(cam.position); this.dome.scale.setScalar(20);
    this.renderer.setRenderTarget(this.rt); this.renderer.render(s, cam); this.triangles = this.renderer.info.render.triangles; this.calls = this.renderer.info.render.calls; this.renderer.setRenderTarget(null); this.present();
  }
  triangles = 0; calls = 0;
  private present() { this.renderer.render(this.postScene, this.camera); }
  private follow(dt: number, dist: number, h: number, chase: boolean) {
    const g = this.g, car = g.car, v = car.vel.length();
    // Trail the direction of travel, but stay glued to the car's frame while on the loop.
    const loop = car.onLoop || car.inPipe || (g.tube.banked && car.grounded > 1) || (car.up.y < 0.55 && car.grounded > 1); dir.copy(fwd); if (!loop) { if (v > 6 && car.speed > 0) dir.lerp(tmp.copy(car.vel).divideScalar(v), 0.45); dir.y *= 0.55; } dir.normalize();
    tmp2.copy(loop ? up : tmp.set(0, 1, 0)); this.camUp.lerp(tmp2, this.camInit ? damp(loop ? 9 : 4, dt) : 1).normalize();
    tmp.copy(pos).addScaledVector(dir, -dist - v * 0.02).addScaledVector(this.camUp, h);
    if (!this.camInit || this.camPos.distanceTo(tmp) > 60) { this.camPos.copy(tmp); this.camUp.copy(tmp2); this.roll = 0; this.camInit = true; }
    else { this.camPos.addScaledVector(car.vel, dt); this.camPos.lerp(tmp, damp(loop ? 16 : chase ? 7 : 3, dt)); }
    const ground = g.world.height(this.camPos.x, this.camPos.z) + 0.8; if (this.camPos.y < ground && this.camPos.y > ground - 8) this.camPos.y = ground;
    this.roll += (clamp(car.steer * v * 0.006, -0.07, 0.07) - this.roll) * damp(4, dt);
    const cam = this.camera; cam.position.copy(this.camPos); cam.up.copy(this.camUp); cam.lookAt(look.copy(pos).addScaledVector(this.camUp, 1.05).addScaledVector(dir, 3.5)); cam.rotateZ(-this.roll);
  }
  /** Short white jets under the four corners; from the seat, where those are out of sight, fine spray to both sides of the bonnet. */
  private thrust(dt: number, level: number, cockpit: boolean) {
    const on = level > 0.05 && !this.g.exploded; for (const m of this.flames) { m.visible = on && !cockpit; m.scale.set(1, (0.5 + 1.3 * level) * (0.75 + Math.random() * 0.5), 1); }
    if (!on || !cockpit || dt === 0) return; side.crossVectors(fwd, up);
    for (const s of [-1, 1]) for (let k = dt * 130 * level; k > Math.random(); k--) { tmp2.copy(pos).addScaledVector(fwd, 2.6).addScaledVector(side, s * 1.35 - 0.3).addScaledVector(up, -0.15); this.burst(tmp2, 1, { c: [0xffffff, 0xd8f4ff], v: 0.5, up: 0, s: 0.05, life: 0.22, grav: 0, grow: 0.6, vel: tmp.copy(this.carV).addScaledVector(side, s * 4).addScaledVector(up, 2.5) }); }
  }
  private effects(dt: number, replay: boolean) {
    const g = this.g, car = g.car;
    if (!replay && g.mode !== 'replay') for (const w of car.wheels.slice(2)) if (w.contact) {
      side.copy(w.local).applyQuaternion(car.quat).add(car.pos).addScaledVector(car.up, -0.8); const v = car.vel.length();
      if (w.hit.surf === 1 && v > 7 && Math.random() < dt * v * 1.4) this.burst(side, 1, { c: [0xb79a68, 0x9c8455, 0x7f9a4c], v: 1.5, up: 1.6, s: 0.22, life: 0.8, grav: 2, grow: 0.9, vel: tmp.copy(car.vel).multiplyScalar(0.25) });
      else if (w.slip > 0.3 && v > 5 && Math.random() < dt * 60 * w.slip) this.burst(side, 1, { c: [0xf2f2f2, 0xd8d8dc], v: 0.8, up: 1, s: 0.26, life: 0.9, grav: -0.6, grow: 1.3 });
    }
    this.blast(dt); const o = dummy, P = this.parts;
    P.p.forEach((q, i) => { if (q.life > 0) { q.life -= dt; q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const k = Math.max(0, q.life / q.max); o.position.set(q.x, q.y, q.z); o.rotation.set(q.r + q.life * 5, q.r * 2 + q.life * 3, 0); o.scale.setScalar(q.s * (1 + q.grow * (1 - k)) * Math.min(1, k * 2.5)); } else { o.position.set(0, -99, 0); o.scale.setScalar(0.0001); } o.updateMatrix(); P.m.setMatrixAt(i, o.matrix); P.m.setColorAt(i, q.c); });
    P.m.instanceMatrix.needsUpdate = true; P.m.instanceColor!.needsUpdate = true;
  }
}
const tq = new THREE.Quaternion(), tc = new THREE.Color(), pos = new V(), quat = new THREE.Quaternion(), fwd = new V(), up = new V(), side = new V(), dir = new V(), look = new V(), tmp = new V(), tmp2 = new V(), mat = new THREE.Matrix4(), one = new V(1, 1, 1), dummy = new THREE.Object3D();
