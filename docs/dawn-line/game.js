// DAWN LINE — world-space renderer (three.js). The course exists in 3D ahead of you:
// what you see on the horizon is road you will actually drive.
import * as THREE from 'three';

const S = window.DawnSim, C = S.C, SEG = C.SEG, W = C.W;
const Q = new URLSearchParams(location.search);
// the course seed, an autopilot and a start zone: fixed in play; tools set them through __dawn.debug() (test hooks)
let SEED = 3, BOT_TAU = null, ZONE0 = 0;
// a touch screen draws the HUD on a smaller canvas, so text and actors come out a third larger on a phone
const TOUCH = matchMedia('(pointer: coarse)').matches;
const VW = TOUCH ? 720 : 960, VH = TOUCH ? 405 : 540, FONT = 'ui-monospace,Menlo,Consolas,monospace';
const CH = 50;                 // samples per terrain/road chunk (250 m)
const FOG_FAR = 9500;

// ---------------- helpers ----------------
const col = (h) => new THREE.Color(h);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (i) => { let x = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, seed) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i * 131 + seed * 7919), hash((i + 1) * 131 + seed * 7919), u) * 2 - 1; };

// ---------------- palettes ----------------
// Time of day moves along the journey: dusk coast → twilight highland → night bridge → deep-night city → pre-dawn canyon → dawn lake
const SKY = {
  coast:    { top: '#1d1747', hor: '#ff8a6a', bot: '#3a1c38', sun: '#ffc08a', el: 0.05, az: 2.6, size: 0.035, stars: 0.15, terr: '#2a1a33', ridge: '#5a3050', line: '#ff8fc0', water: '#1b1238', lamp: '#ffd2a0', near: 500 },
  highland: { top: '#0e1638', hor: '#8a96cc', bot: '#3a3f66', sun: '#e6ecff', el: 0.32, az: 0.9, size: 0.02, stars: 0.5, terr: '#1a2140', ridge: '#46507e', line: '#a8c0ff', water: '#10183a', lamp: '#d0e0ff', near: 500, cloud: '#b8c2ec' },
  bridge:   { top: '#040a1e', hor: '#2c3c80', bot: '#0b1230', sun: '#f0f2ff', el: 0.28, az: 0.5, size: 0.02, stars: 0.85, terr: '#0d1428', ridge: '#1f2c50', line: '#4fd8ff', water: '#081028', lamp: '#bff4ff', near: 600 },
  city:     { top: '#0a0418', hor: '#5a1a5a', bot: '#140820', sun: '#ff9ad5', el: 0.4, az: 3.6, size: 0.012, stars: 0.35, terr: '#120a1a', ridge: '#2a1430', line: '#ff4fa3', water: '#0e0618', lamp: '#ff9ad5', near: 400 },
  canyon:   { top: '#0a0c24', hor: '#3f5a8a', bot: '#101a2e', sun: '#ffe6c0', el: 0.08, az: 1.8, size: 0.025, stars: 0.6, terr: '#171b2c', ridge: '#323a58', line: '#7fe7ff', water: '#0c1a2a', lamp: '#cfefff', near: 500 },
  // mountain route: cold blues, snow, a starry plateau, then the sodium glow of the harbour
  dam:      { top: '#0b1430', hor: '#5a7aa8', bot: '#16223c', sun: '#dfe8ff', el: 0.22, az: 1.4, size: 0.022, stars: 0.45, terr: '#18223a', ridge: '#3e5070', line: '#7fc8ff', water: '#0c1830', lamp: '#cfe4ff', near: 500 },
  pass:     { top: '#0a1024', hor: '#9aa8d0', bot: '#2a3250', sun: '#f2f4ff', el: 0.38, az: 2.2, size: 0.03, stars: 0.6, terr: '#2a3352', ridge: '#c8d4f0', line: '#d8e6ff', water: '#101830', lamp: '#e8f0ff', near: 450 },
  plateau:  { top: '#02040c', hor: '#1c3a3a', bot: '#081014', sun: '#f6f0ff', el: 0.55, az: 0.4, size: 0.012, stars: 1.0, terr: '#121a20', ridge: '#2c3c44', line: '#7affd0', water: '#061014', lamp: '#b0ffe0', near: 600 },
  fjord:    { top: '#061428', hor: '#2a6a7a', bot: '#0a1a24', sun: '#e8fbff', el: 0.18, az: 3.3, size: 0.02, stars: 0.55, terr: '#122028', ridge: '#2e4a58', line: '#5ff0e0', water: '#06202a', lamp: '#c8fff4', near: 550 },
  harbor:   { top: '#120a14', hor: '#c26a2a', bot: '#24140e', sun: '#ffcc90', el: 0.07, az: 1.0, size: 0.03, stars: 0.2, terr: '#1c1416', ridge: '#3a2a26', line: '#ffb060', water: '#140c10', lamp: '#ffc070', near: 450 },
  // desert route: indigo night over pale salt, warm sand and red rock, floodlights, a green-lit oasis
  salt:     { top: '#070b24', hor: '#5a6aa8', bot: '#1c2446', sun: '#f4f6ff', el: 0.45, az: 1.2, size: 0.02, stars: 0.95, terr: '#3c4466', ridge: '#68729a', line: '#e6eeff', water: '#0c1430', lamp: '#fff0d8', near: 650 },
  dunes:    { top: '#0e0a26', hor: '#8a5870', bot: '#2a1a2c', sun: '#ffe2c8', el: 0.3, az: 2.1, size: 0.025, stars: 0.8, terr: '#3a2834', ridge: '#7a5258', line: '#ffb48c', water: '#140c20', lamp: '#ffd0a0', near: 550 },
  mesa:     { top: '#120818', hor: '#a0442c', bot: '#2a100e', sun: '#ffc8a0', el: 0.12, az: 3.0, size: 0.03, stars: 0.55, terr: '#2e1512', ridge: '#74301e', line: '#ff7a4c', water: '#1a0a0a', lamp: '#ffb080', near: 500 },
  launch:   { top: '#050916', hor: '#2c3c5c', bot: '#0c1220', sun: '#e8f0ff', el: 0.36, az: 0.6, size: 0.018, stars: 0.75, terr: '#1c2030', ridge: '#363e54', line: '#9ad4ff', water: '#0a1020', lamp: '#ffffff', near: 600 },
  oasis:    { top: '#081226', hor: '#3e6e62', bot: '#0e1e1c', sun: '#fff4d0', el: 0.2, az: 1.6, size: 0.026, stars: 0.6, terr: '#2c2820', ridge: '#4e4636', line: '#7affc4', water: '#08262a', lamp: '#ffd890', near: 450 },
  // sky route: wet neon under the clouds, indigo climb, a moonlit cloud sea, white and gold at the elevator, violet, then teal falls
  rain:     { top: '#0a0a1c', hor: '#4a2a5e', bot: '#160e22', sun: '#c890e0', el: 0.5, az: 1.0, size: 0.001, stars: 0.0, terr: '#14101e', ridge: '#2a2040', line: '#ff6ac8', water: '#0c0a1c', lamp: '#ffc890', near: 300, cloud: '#4a3058' },
  climb:    { top: '#080c2a', hor: '#3c4a90', bot: '#141a3a', sun: '#dfe6ff', el: 0.42, az: 0.7, size: 0.022, stars: 0.7, terr: '#101630', ridge: '#2c3868', line: '#8fa8ff', water: '#0a1028', lamp: '#d8e4ff', near: 450, cloud: '#5a68a8' },
  garden:   { top: '#0a1440', hor: '#8fb0dc', bot: '#4a6090', sun: '#fffbe8', el: 0.26, az: 0.5, size: 0.045, stars: 0.75, terr: '#14283a', ridge: '#3a6a6a', line: '#8affc8', water: '#101c40', lamp: '#e8ffd8', near: 700, cloud: '#c4d6f4' },
  elevator: { top: '#03050f', hor: '#4a5c90', bot: '#1a2444', sun: '#ffffff', el: 0.5, az: 2.4, size: 0.02, stars: 1.0, terr: '#101626', ridge: '#30405e', line: '#ffe6a8', water: '#080c1c', lamp: '#fff2d0', near: 700, cloud: '#7c8cc0' },
  skybridge:{ top: '#0c0624', hor: '#8a5ab8', bot: '#2c1a50', sun: '#ffe0f4', el: 0.14, az: 0.2, size: 0.04, stars: 0.8, terr: '#1a1230', ridge: '#44306a', line: '#d8a0ff', water: '#100a24', lamp: '#f4dcff', near: 700, cloud: '#a07cc8' },
  cascade:  { top: '#041420', hor: '#1f7a80', bot: '#0a2428', sun: '#d8fff4', el: 0.3, az: 1.4, size: 0.001, stars: 0.0, terr: '#0e2024', ridge: '#25484a', line: '#6affe0', water: '#06262c', lamp: '#ffd48a', near: 450, cloud: '#2c6c74' },
  lake:     { top: '#2a3a78', hor: '#ffb48a', bot: '#3a4a70', sun: '#fff0c8', el: 0.06, az: 3.0, size: 0.04, stars: 0.0, terr: '#202a3c', ridge: '#40506a', line: '#ffd0a0', water: '#2a3060', lamp: '#fff0c8', near: 600 },
};
for (const k in SKY) for (const f of ['top', 'hor', 'bot', 'sun', 'terr', 'ridge', 'line', 'water', 'lamp', 'cloud']) if (SKY[k][f]) SKY[k][f] = col(SKY[k][f]);
const CLASS_COL = ['#2be0ff', '#9b7bff', '#ff4fa3', '#ffa23a', '#3cff9a', '#e05cff', '#ff5340', '#f4ff3a', '#e8e8e8', '#ffffff'].map(col);

// ---------------- three setup ----------------
const box = document.getElementById('box'), glc = document.getElementById('gl'), hud = document.getElementById('hud'), g = hud.getContext('2d');
hud.width = VW; hud.height = VH;
// logarithmic depth: the road is seen 9.5 km ahead, and with a linear depth buffer (near 0.5 m) surfaces a few
// metres apart out there (the terrain shoulder 1.5 m under the road, the sea under it) fought through the road.
// The game's own shaders get the same log depth through LDMat.
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance', logarithmicDepthBuffer: true });
class LDMat extends THREE.ShaderMaterial {
  constructor(p) {
    super(p);
    this.onBeforeCompile = (sh) => {
      const v = sh.vertexShader, k = v.lastIndexOf('}');
      sh.vertexShader = '#ifdef USE_LOGDEPTHBUF\nvarying float vFragDepth;\n#endif\n' + v.slice(0, k) + '\n#ifdef USE_LOGDEPTHBUF\nvFragDepth = 1.0 + gl_Position.w;\n#endif\n}' + v.slice(k + 1);
      sh.fragmentShader = '#ifdef USE_LOGDEPTHBUF\nuniform float logDepthBufFC;\nvarying float vFragDepth;\n#endif\n' +
        sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, (m) => m + '\n#ifdef USE_LOGDEPTHBUF\ngl_FragDepth = log2(vFragDepth) * logDepthBufFC * 0.5;\n#endif\n');
    };
  }
}
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x000000, 500, FOG_FAR);
const camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.5, 40000);
function resize() {
  const w = innerWidth, h = innerHeight, s = Math.min(w / 16, h / 9);
  box.style.width = (16 * s) + 'px'; box.style.height = (9 * s) + 'px';
  renderer.setSize(16 * s, 9 * s, false);
}
addEventListener('resize', resize); resize();

const U = { // shared uniforms
  time: { value: 0 }, fogColor: { value: new THREE.Color() }, fogNear: { value: 500 }, fogFar: { value: FOG_FAR },
  colOld: { value: CLASS_COL[0].clone() }, colNew: { value: CLASS_COL[0].clone() }, waveS: { value: -1 },
  sunDir: { value: new THREE.Vector3(0, 0.1, -1) }, sunCol: { value: new THREE.Color() },
  top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() },
  stars: { value: 0 }, scrapeS: { value: 0 }, scrapeD: { value: 1 }, scrapeA: { value: 0 }, sunSize: { value: 0.03 }, water: { value: new THREE.Color() }, cloudCol: { value: new THREE.Color() }, cloudA: { value: 0 },
  eq: { value: 0 }, rain: { value: 0 }, dense: { value: 0 }, inCloud: { value: 0 }, layerY: { value: 0 }, aurora: { value: 0 }, lit: { value: 1 }, dawn: { value: 0 }, dawnDir: { value: new THREE.Vector3(0, 0, -1) }, sunrise: { value: 0 },
};
const FOG_GLSL = `uniform vec3 fogColor; uniform float fogNear, fogFar; varying float vDepth;
vec3 fogit(vec3 c, float k){ return mix(c, fogColor, smoothstep(fogNear, fogFar * k, vDepth)); }`;
// sky route: the road melts into the cloud's colour as its height nears the layer's, so the layer's flat sheets never
// draw a line across it; not close by, where the haze does this
const LAYER_GLSL = `uniform vec3 cloudCol; uniform float dense, layerY; varying float vWY;
vec3 layer(vec3 c){ return mix(c, mix(cloudCol, fogColor, 0.35), dense * (1. - smoothstep(10., 34., abs(vWY - layerY))) * smoothstep(60., 260., vDepth)); }`;

// sky dome: gradient + sun/moon + stars, follows the camera, oriented to the WORLD (turning swings the sky)
const sky = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), new LDMat({
  uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, bot, sunCol, sunDir; uniform float stars, sunSize, time, aurora, dawn, sunrise, inCloud; uniform vec3 fogColor; uniform vec3 dawnDir; varying vec3 vDir;
  float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
  void main(){ vec3 d = normalize(vDir); float y = d.y;
    vec3 c = y > 0. ? mix(hor, top, pow(clamp(y,0.,1.), 0.55)) : mix(hor, bot, pow(clamp(-y,0.,1.), 0.35));
    float sd = max(dot(d, sunDir), 0.);
    float moon = 1. - sunrise; // the night's moon fades as the dawn sun rises (b23)
    c += moon * sunCol * (pow(sd, 6.) * 0.25 + pow(sd, 60.) * 0.45);
    if (dawn > 0.001) { // dawn (b23): a warm glow low on the horizon ahead, widening as zone 100 nears; at the end the sun rises
      vec3 dh = normalize(vec3(d.x, 0., d.z)); float ah = max(dot(dh, dawnDir), 0.), lo = exp(-max(y, 0.) * (9. - 5. * dawn));
      c += dawn * (vec3(1.0, 0.45, 0.2) * pow(ah, 4.) * lo * 0.9 + vec3(0.25, 0.3, 0.5) * pow(ah, 1.5) * exp(-max(y, 0.) * 2.5) * 0.35);
      vec3 sd2 = normalize(vec3(dawnDir.x, -0.04 + 0.4 * sunrise, dawnDir.z)); float sk = dot(d, sd2);
      c = mix(c, vec3(1.0, 0.85, 0.6) * 1.4, smoothstep(0., 0.15, sunrise) * smoothstep(0.9985, 0.999, sk) * step(-0.005, y));
      c += sunrise * vec3(1.0, 0.6, 0.3) * pow(max(sk, 0.), 40.) * 0.6; }
    if (aurora > 0.001) { // curtains of green light over the plateau from its second lap (b22)
      float az = atan(d.z, d.x), cur = 0.5 + 0.5 * sin(az * 7. + time * 0.15 + sin(az * 3. + time * 0.1) * 2.);
      float band = smoothstep(0.03, 0.14, y) * smoothstep(0.6, 0.22, y), rays = 0.6 + 0.4 * sin(az * 90. + sin(az * 11. + time * 0.4) * 3.);
      c += aurora * mix(vec3(0.1, 0.95, 0.55), vec3(0.6, 0.3, 1.), smoothstep(0.25, 0.55, y)) * cur * cur * band * rays * 0.4; }
    c = mix(c, sunCol * 1.15, moon * smoothstep(cos(sunSize), cos(sunSize * 0.85), sd));
    vec3 g = floor(d * 380.); float s = step(0.9965, h3(g)) * smoothstep(0.02, 0.25, y);
    c += vec3(s) * stars * (1. - 0.85 * dawn) * (0.6 + 0.4 * sin(time * 2. + h3(g + 1.) * 40.));
    gl_FragColor = vec4(mix(c, fogColor, inCloud), 1.); }`,
}));
sky.renderOrder = -10; scene.add(sky);

// distant mountain rings (beyond the course corridor), silhouettes coloured from the sky
function mountainRing(radius, hMin, hMax, seed, n = 220) {
  const pos = [], cols = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, x = Math.sin(a) * radius, z = Math.cos(a) * radius;
    const ii = i % n;
    const h = hMin + (hMax - hMin) * Math.pow(Math.abs(vnoise(ii / 7, seed) * 0.6 + vnoise(ii / 2.3, seed + 3) * 0.4), 1.2);
    pos.push(x, -3000, z, x, h, z); cols.push(0, 0, 0, 1, 1, 1);
    if (i < n) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('t', new THREE.Float32BufferAttribute(cols.filter((_, k) => k % 3 === 0), 1));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new LDMat({
    uniforms: { ...U, k: { value: 0 } }, fog: false, side: THREE.DoubleSide,
    vertexShader: `attribute float t; varying float vT; void main(){ vT = t; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform vec3 hor, top, bot, fogColor; uniform float k, inCloud; varying float vT; void main(){ vec3 base = mix(bot, top, 0.35); gl_FragColor = vec4(mix(mix(hor, base, k) * (0.85 + 0.25 * vT), fogColor, inCloud), 1.); }`,
  }));
  m.renderOrder = -9;
  return m;
}
const rings = [mountainRing(19000, 600, 2600, 11), mountainRing(12500, 250, 1300, 23)];
rings[0].material.uniforms.k.value = 0.25; rings[1].material.uniforms.k.value = 0.55;
rings.forEach((r) => scene.add(r));

// sea: one plane at y = 0 everywhere (terrain above it hides it); fresnel + sun glitter + vector grid
const water = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000, 1, 1), new LDMat({
  uniforms: U, fog: false,
  vertexShader: `varying vec3 vW; varying float vDepth; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} uniform vec3 water, hor, sunCol, sunDir; uniform float time; varying vec3 vW;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 v = normalize(vW - cameraPosition); float fres = pow(1. - abs(v.y), 4.);
      vec3 c = mix(water, hor, fres * 0.85);
      vec3 r = reflect(v, vec3(0.,1.,0.)); float g = pow(max(dot(r, sunDir), 0.), 120.);
      vec2 cell = floor(vW.xz / vec2(6., 2.) + vec2(0., time * 0.6));
      c += sunCol * g * (0.4 + 1.6 * step(0.6, h2(cell)));
      vec2 gl = abs(fract(vW.xz / 80.) - 0.5); float line = smoothstep(0.495, 0.5, max(gl.x, gl.y));
      c += hor * line * 0.12 * (1. - fres);
      gl_FragColor = vec4(fogit(c, 1.15), 1.); }`,
}));
water.rotation.x = -Math.PI / 2; water.renderOrder = -5; scene.add(water);

// low cloud layer (highland): a sea of clouds you drive up through and then above
// five thin layers 4 m apart instead of one sheet: where the road climbs through the cloud top it fades into
// it over 16 m of height; a single sheet cut across the road in a hard line that read as water (b11-hits s1)
const cloudMat = new LDMat({
  uniforms: U, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
  vertexShader: `varying vec3 vW; varying float vDepth; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} uniform vec3 cloudCol, hor; uniform float cloudA, time, dense; varying vec3 vW;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz / 900. + vec2(time * 0.01, vW.y * 0.013); float n = vn(p) * 0.55 + vn(p * 2.3) * 0.3 + vn(p * 5.1) * 0.15;
      float a = smoothstep(0.32, 0.7, n) * cloudA * 0.3; vec3 c = mix(hor, cloudCol, 0.5 + 0.5 * n);
      a = mix(a, 0.55 + 0.25 * smoothstep(0.25, 0.65, n), dense) * mix(1., cloudA, dense); // the sky route's layer is closed: nothing shows through but the elevator's line
      c = mix(c, cloudCol * (0.35 + 1.0 * smoothstep(0.25, 0.75, n)), dense);
      float d = smoothstep(fogNear, fogFar * 1.6, vDepth); gl_FragColor = vec4(mix(c, fogColor, d * 0.7), a * (1. - d * 0.5 * (1. - dense))); }`,
});
const clouds = new THREE.Group();
for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000, 1, 1), cloudMat); m.rotation.x = -Math.PI / 2; m.position.y = (k - 2) * 4; clouds.add(m); }
clouds.visible = false; scene.add(clouds);
// see-through things on the player's own road (music bars, drift trail, sparks, the pad's ring): drawn after the clouds,
// which would otherwise paint over them, as neither writes depth
const roadFx = new THREE.Group(); roadFx.renderOrder = 3; scene.add(roadFx);

// ---- sky route: rain, and the orbital elevator's line ----
// rain: short streaks in a box that moves with the camera, slanted by the camera's own speed; faint, so the road stays clear
const RAIN_N = 700, RAIN_BOX = [70, 36, 110], rainVel = new THREE.Vector3(), rainPrev = new THREE.Vector3();
const rainMat = new LDMat({
  uniforms: { ...U, vel: { value: rainVel } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `uniform float time; uniform vec3 vel; attribute float aE; varying float vA, vDepth;
    void main(){ vec3 B = vec3(${RAIN_BOX.map((v) => v.toFixed(1)).join(', ')}), fall = vec3(2., -38., 0.);
      vec3 p = mod(position * B + fall * time - cameraPosition, B) - B * 0.5; // world-fixed drops, wrapped around the camera
      vec3 st = fall * 0.022 - vel * 0.012; float L = length(st); st *= min(1., 3.2 / L);
      vec4 mv = viewMatrix * vec4(cameraPosition + p + st * aE, 1.); vDepth = -mv.z; vA = (0.35 + 0.65 * aE) * smoothstep(4., 14., vDepth) * smoothstep(55., 30., vDepth); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float rain; uniform vec3 hor; varying float vA, vDepth; void main(){ gl_FragColor = vec4(mix(hor, vec3(0.75, 0.8, 1.), 0.6) * vA * rain * 0.38, 1.); }`,
});
const rainMesh = (() => {
  const pos = [], e = []; for (let k = 0; k < RAIN_N; k++) for (const q of [0, 1]) { pos.push(hash(k * 3), hash(k * 3 + 1), hash(k * 3 + 2)); e.push(q); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('aE', new THREE.Float32BufferAttribute(e, 1));
  const m = new THREE.LineSegments(gg, rainMat); m.frustumCulled = false; m.visible = false; return m;
})();
const rainG = new THREE.Group(); rainG.renderOrder = 3; rainG.add(rainMesh); scene.add(rainG);
// the line: a ribbon that faces the camera and never gets thinner than a few pixels, so it is seen from the start
// of the course, 15 km away, through the clouds; beads of light (the cars) climb it, more of them each lap
const TETHER_H = 16000;
const tetherMat = new LDMat({
  uniforms: { ...U, cars: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aX; varying float vX, vY, vDepth; void main(){ vX = aX; vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); vDepth = max(1., -mv.z);
    mv.x += aX * (9. + vDepth * 0.0085); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float time, cars, cloudA; uniform vec3 fogColor; uniform float fogFar; varying float vX, vY, vDepth;
    void main(){ float x = abs(vX), core = exp(-x * x * 170.), halo = exp(-x * x * 9.) * (1. - x);
      float b = fract(vY / (2600. / cars) - time * 0.09), bead = exp(-pow((b - 0.5) * 2600. / cars / (26. + vDepth * 0.006), 2.));
      float a = smoothstep(${TETHER_H.toFixed(1)}, 5000., vY) * (1. - smoothstep(19000., 24000., vDepth)) * mix(0.12, 1., smoothstep(400., 3000., fogFar));
      vec3 c = vec3(1., 0.93, 0.74) * (core * 0.95 + halo * 0.3) + vec3(0.75, 0.9, 1.) * bead * exp(-x * x * 60.) * 1.2;
      gl_FragColor = vec4(c * a, 1.); }`,
});

// ---------------- materials for course geometry ----------------
const roadMat = new LDMat({
  uniforms: U, side: THREE.DoubleSide,
  vertexShader: `attribute float aS; attribute float aU; varying float vS, vU, vDepth, vWY;
    void main(){ vWY = position.y; vS = aS; vU = aU; vec4 mv = modelViewMatrix * vec4(position,1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} ${LAYER_GLSL} uniform vec3 colOld, colNew; uniform float waveS, eq; varying float vS, vU;
    float band(float x, float w){ float f = fwidth(x) * 1.2; return 1. - smoothstep(w, w + f, abs(x)); }
    void main(){ float W = ${W.toFixed(1)}; vec3 lc = vS < waveS ? colNew : colOld;
      float stripe = mod(floor(vS / 20.), 2.);
      vec3 base = mix(vec3(0.035,0.04,0.07), vec3(0.05,0.055,0.09), stripe);
      float u = abs(vU), line = 0.;
      line += band(u - (W - 0.5), 0.22);
      line += band(u - W / 3., 0.07) * 0.55;
      line += band(mod(vS + 5., 10.) - 5., 0.12) * 0.35;
      float glow = (1. - smoothstep(0., W * 0.25, u)) * eq * 0.12;
      vec3 c = base + lc * (line + glow);
      // the wavefront of a class change: a bright band of the new colour across the whole road
      float wf = waveS > 0. ? exp(-abs(vS - waveS) / 12.) : 0.;
      c += mix(colNew, vec3(1.), 0.35) * wf * (0.6 + 2. * line);
      gl_FragColor = vec4(layer(fogit(c, 1.)), 1.); }`,
});
const wallMat = new LDMat({
  uniforms: U, side: THREE.DoubleSide,
  vertexShader: `attribute float aS; attribute float aH; attribute float aD; varying float vS, vH, vD, vDepth, vWY;
    void main(){ vWY = position.y; vS = aS; vH = aH; vD = aD; vec4 mv = modelViewMatrix * vec4(position,1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} ${LAYER_GLSL} uniform vec3 colOld, colNew; uniform float waveS, scrapeS, scrapeD, scrapeA; varying float vS, vH, vD;
    void main(){ vec3 lc = vS < waveS ? colNew : colOld; vec3 c = lc * (0.25 + 0.75 * smoothstep(0.75, 1., vH));
      float wf = waveS > 0. ? exp(-abs(vS - waveS) / 12.) : 0.; c += mix(colNew, vec3(1.), 0.35) * wf * 1.8;
      // wall contact (b16): the rail the ship touches glows warm white where it touches, with a short afterglow
      // behind; it fades within a fifth of a second of leaving the wall
      float ds = vS - scrapeS, sg = scrapeA * step(0.5, vD * scrapeD) * (ds > 0. ? exp(-ds / 3.) : exp(ds / 10.)) * (0.35 + 0.65 * smoothstep(0.6, 1., vH));
      c += vec3(1., 0.82, 0.6) * sg * 0.9;
      gl_FragColor = vec4(layer(fogit(c, 1.1)), 1.); }`,
});
const darkMat = new THREE.MeshBasicMaterial({ color: 0x07080d, side: THREE.DoubleSide });
const terrMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5 });
const neonLine = (c) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.95 });
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
const glowMat = (c, size) => new THREE.PointsMaterial({ color: c, size, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
// speed pad: a dark plate with a white border and white chevrons that flow forward (shape, not colour, sets it
// apart from the road lines, whose colour runs through the classes, white included)
const padMat = new LDMat({
  uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false,
  vertexShader: `attribute vec2 aUV; varying vec2 vUv; varying float vDepth, vWY; void main(){ vWY = position.y; vUv = aUV; vec4 mv = modelViewMatrix * vec4(position,1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} ${LAYER_GLSL} uniform float time; varying vec2 vUv;
    void main(){ float ax = abs(vUv.x), border = step(0.86, ax) + step(vUv.y, 0.025) + step(0.975, vUv.y);
      float p = fract(vUv.y * 4. + ax * 1.1 - time * 2.2), chev = smoothstep(0.0, 0.08, p) * smoothstep(0.5, 0.42, p) * step(ax, 0.8);
      vec3 c = mix(vec3(0.02, 0.025, 0.04), vec3(1.), clamp(border + chev, 0., 1.)) + vec3(0.25, 0.3, 0.4) * chev * (1. - vUv.y);
      gl_FragColor = vec4(layer(fogit(c, 1.1)), 0.96); }`,
});
const padGlow = new THREE.PointsMaterial({ color: new THREE.Color(0.85, 0.95, 1.0), size: 10, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false }); // fixed screen size: a dot far off, not a blob up close
const buildingMat = new LDMat({
  uniforms: U,
  vertexShader: `varying vec3 vW, vN; varying float vDepth, vId;
    void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vId = float(gl_InstanceID);
      vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} uniform vec3 colNew; uniform float lit; varying vec3 vW, vN; varying float vId;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c = vec3(0.03, 0.03, 0.06);
      if (abs(vN.y) < 0.5) { float a = abs(vN.x) > abs(vN.z) ? vW.z : vW.x; vec2 cell = floor(vec2(a / 4., vW.y / 3.6));
        vec2 f = fract(vec2(a / 4., vW.y / 3.6)); float win = step(0.25, f.x) * step(f.x, 0.8) * step(0.3, f.y) * step(f.y, 0.85);
        float r = h2(cell + vId * 7.31); vec3 wc = r < 0.12 * lit ? vec3(1., 0.78, 0.5) : r < 0.2 * lit ? vec3(0.5, 0.9, 1.) : r < 0.2 * lit + 0.03 ? colNew : vec3(0.); // lit: more windows each lap (b22)
        c += wc * win * 0.9; }
      gl_FragColor = vec4(fogit(c, 1.35), 1.); }`,
});
// ---- sky route buildings: one manner of building per scene ----
// unit shapes (footprint 1 × 1, height 1) merged from parts; aP says what a part is (0 wall with windows, 1 roof or trim, 2 lit),
// aR whether it is round (windows then run by angle). Each scene has two shapes and one window pattern.
const part = (geo, p = 0, round = 0) => { const g2 = geo.index ? geo.toNonIndexed() : geo, n = g2.attributes.position.count; g2.setAttribute('aP', new THREE.Float32BufferAttribute(new Float32Array(n).fill(p), 1)); g2.setAttribute('aR', new THREE.Float32BufferAttribute(new Float32Array(n).fill(round), 1)); return g2; };
const merge = (parts) => {
  const g2 = new THREE.BufferGeometry(); g2.userData.keep = true;
  for (const [k, n] of [['position', 3], ['normal', 3], ['aP', 1], ['aR', 1]]) g2.setAttribute(k, new THREE.Float32BufferAttribute(parts.flatMap((q) => Array.from(q.attributes[k].array)), n));
  return g2;
};
const bx = (w, d, y0, y1, x = 0, z = 0, p = 0) => part(new THREE.BoxGeometry(w, y1 - y0, d).translate(x, (y0 + y1) / 2, z), p);
const cy = (r0, r1, y0, y1, p = 0, n = 14, x = 0, z = 0) => part(new THREE.CylinderGeometry(r1, r0, y1 - y0, n).translate(x, (y0 + y1) / 2, z), p, 1);
const domeOf = (r, y0, h, p) => part(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(r, h, r).translate(0, y0, 0), p, 1);
const gable = (w, d, y0, y1) => { const a = [-w / 2, y0], b = [w / 2, y0], c = [0, y1], D = d / 2, q = [], tri = (...v) => q.push(...v.flat());
  tri([...a, D], [...b, D], [...c, D], [...b, -D], [...a, -D], [...c, -D], [...a, -D], [...a, D], [...c, D], [...a, -D], [...c, D], [...c, -D], [...b, D], [...b, -D], [...c, -D], [...b, D], [...c, -D], [...c, D]);
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g2.computeVertexNormals(); return part(g2, 1); };
const needle = (r, y0, y1, x = 0, z = 0) => part(new THREE.CylinderGeometry(r * 0.12, r, y1 - y0, 4).rotateY(Math.PI / 4).translate(x, (y0 + y1) / 2, z), 0);
const SHAPES = {
  rain: [ // gabled houses with eaves over the ground floor; flat blocks with a water tank on the roof
    merge([bx(1, 1, 0, 0.74), gable(1.18, 1.14, 0.74, 1), bx(1.16, 1.1, 0.34, 0.37, 0, 0, 1)]),
    merge([bx(1, 1, 0, 0.84), bx(1.06, 1.06, 0.84, 0.86, 0, 0, 1), cy(0.17, 0.17, 0.9, 1, 1, 10, 0.2, 0.15), bx(0.04, 0.04, 0.86, 0.9, 0.1, 0.15, 1), bx(0.04, 0.04, 0.86, 0.9, 0.3, 0.15, 1), bx(0.3, 0.26, 0.86, 0.92, -0.25, -0.2, 1), bx(1.14, 1.08, 0.3, 0.32, 0, 0, 1)])],
  climb: [ // setback skyscrapers: square, and eight-sided
    merge([bx(1, 1, 0, 0.52), bx(0.76, 0.76, 0.52, 0.76), bx(0.5, 0.5, 0.76, 0.91), bx(0.22, 0.22, 0.91, 1, 0, 0, 2)]),
    merge([cy(0.54, 0.54, 0, 0.62, 0, 8), cy(0.42, 0.42, 0.62, 0.86, 0, 8), cy(0.42, 0.04, 0.86, 1, 1, 8)])],
  garden: [ // round pale towers under a glass dome, and slim ones under a greenhouse spire
    merge([cy(0.4, 0.36, 0, 0.86, 0, 16), cy(0.46, 0.46, 0.85, 0.87, 1, 16), domeOf(0.4, 0.87, 0.13, 2)]),
    merge([cy(0.3, 0.24, 0, 0.72, 0, 16), cy(0.4, 0.4, 0.72, 0.735, 1, 16), cy(0.34, 0.01, 0.735, 1, 2, 16)])],
  elevator: [ // white works of the elevator: a drum with a wide deck, and a mast with three dishes
    merge([cy(0.36, 0.36, 0, 0.8, 0, 20), cy(0.36, 0.56, 0.8, 0.84, 1, 20), cy(0.56, 0.56, 0.84, 0.88, 0, 20), cy(0.02, 0.01, 0.88, 1, 1, 5)]),
    merge([cy(0.2, 0.07, 0, 0.88, 1, 10), cy(0.42, 0.46, 0.5, 0.53, 0, 20), cy(0.34, 0.38, 0.64, 0.67, 0, 20), cy(0.24, 0.28, 0.77, 0.8, 0, 20), cy(0.03, 0.01, 0.88, 1, 2, 5)])],
  skybridge: [ // needles, alone and in pairs
    merge([needle(0.5, 0, 1)]),
    merge([needle(0.4, 0, 1, -0.32, 0), needle(0.34, 0, 0.8, 0.34, 0.1), bx(0.5, 0.1, 0.5, 0.515, 0, 0.05, 2)])],
  cascade: [ // terraced houses, stepping down toward the road (−x), and halls with a small dome
    merge([bx(0.34, 1, 0, 0.45, -0.33), bx(0.34, 0.92, 0, 0.72, 0.005), bx(0.33, 0.84, 0, 1, 0.335), bx(0.36, 1.04, 0.45, 0.47, -0.33, 0, 1), bx(0.36, 0.96, 0.72, 0.74, 0, 0, 1)]),
    merge([bx(1, 1, 0, 0.5), bx(1.05, 1.05, 0.5, 0.52, 0, 0, 1), bx(0.62, 0.62, 0.52, 0.8), bx(0.66, 0.66, 0.8, 0.815, 0, 0, 1), domeOf(0.28, 0.815, 0.185, 1)])],
};
// window patterns: u along the wall and y up it (m), body colour, and what lights up
const WINDOWS = {
  rain: ['vec3(0.13, 0.1, 0.16)', `vec2 q = vec2(u / 3.6, y / 3.3), f = fract(q); float r = h2(floor(q) + vId * 7.31); // a few warm panes with a crossbar
      float w = step(0.2, f.x) * step(f.x, 0.85) * step(0.3, f.y) * step(f.y, 0.78) * step(0.04, abs(f.x - 0.52)); c += (r < 0.19 * lit ? vec3(1., 0.66, 0.34) : r < 0.23 * lit ? vec3(0.95, 0.85, 0.65) : vec3(0.)) * w * 0.85;
      float shop = step(1.6, y) * step(y, 4.) * step(0.08, fract(u / 1.8)) * step(h2(vec2(vId, 3.)), 0.55); c = mix(c, vec3(0.85, 0.5, 0.25), shop * 0.75);`],
  climb: ['vec3(0.045, 0.055, 0.12)', `vec2 q = vec2(u / 2.6, y / 4.2), f = fract(q); float r = h2(floor(q) + vId * 7.31); // cool panes between upright lines of light
      float w = step(0.25, f.x) * step(f.x, 0.8) * step(0.25, f.y) * step(f.y, 0.75); c += (r < 0.14 * lit ? vec3(0.6, 0.75, 1.) : vec3(0.)) * w * 0.7;
      float p = abs(fract(u / 15.6) - 0.5) * 15.6; c += vec3(0.5, 0.6, 1.) * (1. - smoothstep(0.35, 0.35 + fwidth(u) + 0.05, p)) * 0.75 * smoothstep(30., 170., y);`],
  garden: ['vec3(0.34, 0.42, 0.46)', `vec2 q = vec2(u / 5., y / 13.), f = fract(q) - 0.5; float r = h2(floor(q) + vId * 7.31); // pale stone, tall narrow openings
      float w = step(length(vec2(f.x * 5., max(0., abs(f.y) * 13. - 2.6))), 0.75); c = mix(c, r < 0.35 * lit ? vec3(1., 0.92, 0.62) : vec3(0.1, 0.15, 0.2), w);`],
  elevator: ['vec3(0.44, 0.49, 0.6)', `float f = fract(y / 11.), b = step(0.36, f) * step(f, 0.62); float r = h2(vec2(floor(u / 14.), floor(y / 11.) + vId * 7.31)); // white walls, bands of window right around
      c = mix(c, r < 0.55 * lit ? vec3(1., 0.95, 0.8) : vec3(0.1, 0.13, 0.22), b * step(0.06, fract(u / 3.5)));`],
  skybridge: ['vec3(0.12, 0.075, 0.2)', `float t = y / 34. + vId * 0.37, f = abs(fract(t) - 0.5) * 34.; c += vec3(0.95, 0.75, 1.) * (1. - smoothstep(0.7, 0.8 + fwidth(y), f)) * 0.8; // dark, a thin ring of light every 34 m`],
  cascade: ['vec3(0.1, 0.17, 0.175)', `vec2 q = vec2(u / 4.4, y / 5.), f = fract(q) - vec2(0.5, 0.2); float r = h2(floor(q) + vId * 7.31); // arched amber windows in rows
      float w = step(abs(f.x), 0.24) * step(0., f.y) * step(length(vec2(f.x * 4.4, max(0., f.y * 5. - 1.6))), 1.06); c = mix(c, r < 0.34 * lit ? vec3(1., 0.72, 0.36) : vec3(0.03, 0.06, 0.07), w);`],
};
const TRIM = { rain: ['0.23, 0.18, 0.3', '1., 0.7, 0.4'], climb: ['0.09, 0.11, 0.22', '0.75, 0.85, 1.'], garden: ['0.5, 0.6, 0.6', '0.45, 0.85, 0.62'], elevator: ['0.56, 0.6, 0.7', '1., 0.9, 0.66'], skybridge: ['0.2, 0.13, 0.3', '0.9, 0.7, 1.'], cascade: ['0.2, 0.31, 0.3', '1., 0.8, 0.5'] };
const skyBuildMat = Object.fromEntries(Object.entries(WINDOWS).map(([kind, [body, win]]) => {
  const m = new LDMat({
    uniforms: U, side: THREE.DoubleSide,
    vertexShader: `attribute float aP, aR; varying vec3 vL, vN, vNw; varying float vP, vR, vDepth, vId;
      void main(){ vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vL = position * sc; vN = normal; vP = aP; vR = aR; vId = float(gl_InstanceID);
        vNw = normalize(mat3(instanceMatrix) * (normal / (sc * sc))); vec4 mv = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${FOG_GLSL} uniform float lit; varying vec3 vL, vN, vNw; varying float vP, vR, vId;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ float sh = 0.72 + 0.38 * dot(normalize(vNw), normalize(vec3(0.5, 0.45, 0.6))); vec3 c = ${body} * sh; float y = vL.y;
        float u = vR > 0.5 ? atan(vL.z, vL.x) * length(vL.xz) : abs(vN.x) > abs(vN.z) ? vL.z : vL.x;
        if (vP > 1.5) { float rib = abs(fract(atan(vL.z, vL.x) * 1.91) - 0.5); c = vec3(${TRIM[kind][1]}) * (0.5 + 0.5 * step(0.42, rib)) * (0.8 + 0.2 * sh); }
        else if (vP > 0.5) c = vec3(${TRIM[kind][0]}) * sh;
        else if (abs(vN.y) < 0.6) { ${win.replace(/\/\/[^\n]*/g, '')} }
        gl_FragColor = vec4(fogit(c, 1.35), 1.); }`,
  });
  m.userData.keep = true; return [kind, m];
}));
// waterfall: layered sheets (aL 0 back, 1 main, 2 front veil) of falling streaks, a bright curl at the lip
// and foam at the foot; plunge pool rings; spray that rises and fades. All additive, all on U.time.
const fallMat = new LDMat({
  uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aL; varying vec2 vUv; varying float vL, vDepth; void main(){ vUv = uv; vL = aL; vec4 mv = modelViewMatrix * vec4(position,1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} uniform float time; varying vec2 vUv; varying float vL;
    float h(float x){ return fract(sin(x * 127.1) * 43758.5453); }
    void main(){ float cols = 40. - vL * 12.; float x = vUv.x * cols; float id = floor(x) + vL * 97.;
      float sp = (0.45 + h(id) * 0.8) * (0.75 + 0.35 * vL);
      float v = fract(vUv.y * (1.6 + vL * 0.6) + time * sp * 0.7 + h(id + 3.));
      float streak = smoothstep(0., 0.85, v) * (0.4 + 0.6 * h(id + 7.)) * smoothstep(0., 0.3, fract(x)) * smoothstep(1., 0.7, fract(x));
      float dens = vL > 1.5 ? step(0.55, h(id + 19.)) : 1.;
      float bright = vL < 0.5 ? 0.4 : vL < 1.5 ? 0.9 : 1.1;
      float edge = smoothstep(0., 0.1, vUv.x) * smoothstep(1., 0.9, vUv.x) * smoothstep(1., 0.985, vUv.y);
      float lip = smoothstep(0.9, 0.975, vUv.y) * edge, foam = smoothstep(0.16, 0., vUv.y) * edge;
      vec3 c = vec3(0.72, 0.9, 1.) * (0.3 + 0.8 * streak) * edge * dens * bright + vec3(0.9, 0.97, 1.) * (lip * 0.55 + foam * 0.75);
      float d = smoothstep(fogNear, fogFar * 1.4, vDepth);
      gl_FragColor = vec4(c * (1. - d), 1.); }`,
});
const poolMat = new LDMat({
  uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vUv; varying float vDepth; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} uniform float time; varying vec2 vUv;
    float h(float x){ return fract(sin(x * 127.1) * 43758.5453); }
    void main(){ vec2 q = vUv * 2. - 1.; float r = length(q), a = atan(q.y, q.x);
      float rings = 0.5 + 0.5 * sin(r * 26. - time * 5. + h(floor(a * 3.)) * 6.);
      float f = smoothstep(1., 0.25, r) * (0.25 + 0.75 * rings * rings) * (0.6 + 0.4 * h(floor(a * 9.) + floor(time * 3.)));
      float d = smoothstep(fogNear, fogFar * 1.4, vDepth);
      gl_FragColor = vec4(vec3(0.75, 0.9, 1.) * f * 0.55 * (1. - d), 1.); }`,
});
const sprayMat = new LDMat({
  uniforms: { ...U, sprayTex: { value: glowTex } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `uniform float time; attribute vec3 aSeed; attribute float aSize; varying float vA, vDepth;
    void main(){ float ph = fract(time * (0.25 + aSeed.z * 0.3) + aSeed.x * 7.);
      vec3 p = position + vec3((aSeed.x - 0.5) * aSize * 1.4, ph * aSize * 1.1, (aSeed.y - 0.2) * aSize * 0.8) * (0.4 + ph);
      vec4 mv = modelViewMatrix * vec4(p, 1.); vDepth = -mv.z; vA = (1. - ph) * smoothstep(0., 0.15, ph);
      gl_PointSize = aSize * (0.6 + 1.4 * ph) * 420. / max(1., -mv.z); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${FOG_GLSL} uniform sampler2D sprayTex; varying float vA;
    void main(){ float g = texture2D(sprayTex, gl_PointCoord).r; float d = smoothstep(fogNear, fogFar * 1.4, vDepth);
      gl_FragColor = vec4(vec3(0.7, 0.85, 0.95) * g * vA * 0.32 * (1. - d), 1.); }`,
});
const CNT = ['#5a2018', '#1a3050', '#1e4030', '#60401a', '#3a3a44', '#4a1830'].map((h) => col(h)); // container colours, dimmed for the night
const concreteMat = new THREE.MeshBasicMaterial({ color: 0x1c2232, side: THREE.DoubleSide });
const domeMat = new THREE.MeshBasicMaterial({ color: 0x8a94ac, side: THREE.DoubleSide });
const craneMat = new THREE.MeshBasicMaterial({ color: 0x3a2420 });
const laserMat = new THREE.MeshBasicMaterial({ color: 0x7affd0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
const laserMat2 = new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const rockMat = new THREE.MeshBasicMaterial({ color: 0x14182a, side: THREE.DoubleSide });

// sky route
const SIGNS = ['#ff3d9a', '#38d8ff', '#ffb040', '#58ff9c', '#b06cff'].map((h) => col(h));
// a sign's face: a lit frame and a column of made-up characters (strokes, no real script)
const signTex = (() => {
  const c = document.createElement('canvas'); c.width = 32; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#1c1c1c'; x.fillRect(0, 0, 32, 128);
  x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.strokeRect(2.5, 2.5, 27, 123); x.lineWidth = 3;
  for (let q = 0; q < 4; q++) for (let k = 0; k < 5; k++) { const y0 = 10 + q * 29, v = k < 2, t = 4 + hash(q * 17 + k * 5) * 14; x.beginPath(); if (v) { x.moveTo(8 + t * 0.9, y0); x.lineTo(8 + t * 0.9, y0 + 22); } else { x.moveTo(8, y0 + t); x.lineTo(24, y0 + t); } x.stroke(); }
  return new THREE.CanvasTexture(c);
})();
const glowFlat = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const facet = (hex) => new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide });
const isSky = () => tr.order.includes('elevator');

// ---------------- course geometry: chunks ----------------
const OFFS = [W + 1.5, 35, 90, 220, 500, 900], AMP = [0, 1.5, 4, 12, 35, 60];
// spatial grid of road samples: keeps one stretch's terrain from rising over another stretch of the same road
const GRID = 250, grid = new Map();
let gridN = 0;
function gridSync() {
  for (; gridN < tr.segs.length; gridN += 4) {
    const sg = tr.segs[gridN], k = Math.floor(sg.px / GRID) + ',' + Math.floor(sg.pz / GRID);
    let a = grid.get(k); if (!a) grid.set(k, (a = [])); a.push(gridN);
  }
}
// nearest road sample to (x, z) (every 4th sample, all stretches), and the lowest height a surface may have there
// to stay under every stretch farther than `far` samples along the road from i: 3 m below that road at its edge,
// rising 35% beyond (so scenery never covers another stretch of road)
function roadNear(x, z, i, far = 60) {
  const cx = Math.floor(x / GRID), cz = Math.floor(z / GRID); let d = Infinity, cap = Infinity;
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
    const a = grid.get((cx + dx) + ',' + (cz + dz)); if (!a) continue;
    for (const j of a) { const q = tr.segs[j], e = Math.hypot(q.px - x, q.pz - z); if (e < d) d = e;
      if (Math.abs(j - i) > far) cap = Math.min(cap, q.y - 3 + Math.max(0, e - W - 6) * 0.35); }
  }
  return { d, cap };
}
const chunks = new Map(), sceneObjs = new Map();
let tr = null;

function kSmooth(i) {
  let s = 0, n = 0; const g = tr.segs;
  for (let d = -60; d <= 60; d += 6) { const q = g[i + d]; if (q) { s += q.kappa; n++; } }
  return s / n;
}
function colsFor(seg, i, side) {
  const rel = side < 0 ? seg.L : seg.R;
  const hs = [-1.5, rel[0] * 0.85, rel[0], rel[1], rel[2], rel[2] * 1.15];
  if (tr.scenes[seg.sc].sky) { hs[0] = Math.min(-1.5, rel[0]); hs[1] = rel[0]; } // an elevated road: the ground runs flat under it, no embankment
  return hs.map((h, c) => h + AMP[c] * vnoise(i / 22, c * 13 + (side < 0 ? 0 : 101)));
}
function groundRel(seg, i, side, off) {
  const hs = colsFor(seg, i, side);
  for (let c = 0; c < OFFS.length - 1; c++) if (off <= OFFS[c + 1]) return lerp(hs[c], hs[c + 1], (off - OFFS[c]) / (OFFS[c + 1] - OFFS[c]));
  return hs[hs.length - 1];
}
// world position of a point on the road cross-section
function wpos(seg, u, up, out) {
  const ch = Math.cos(seg.h), sh = Math.sin(seg.h), cb = Math.cos(seg.bank), sb = Math.sin(seg.bank);
  out[0] = seg.px + ch * u * cb; out[1] = seg.y - u * sb + up; out[2] = seg.pz + sh * u * cb;
  return out;
}
const tmp = [0, 0, 0];
// each lap the same places return later in the night: darker sky, more stars, the light higher, whiter and
// from elsewhere (lap 0 is the scene's own palette; terrain and line colours are kept, so places stay known)
const palCache = new Map(), NIGHT = col('#04060f'), MOON = col('#e6ecff');
function palOf(sc) {
  const lap = Math.min(3, sc.lap || 0), key = sc.kind + lap; if (palCache.has(key)) return palCache.get(key);
  const b = SKY[sc.kind], k = Math.min(0.5, 0.2 * lap), P = { ...b };
  if (lap) {
    P.top = b.top.clone().lerp(NIGHT, k); P.bot = b.bot.clone().lerp(NIGHT, k * 0.8); P.hor = b.hor.clone().multiplyScalar(1 - 0.35 * k).lerp(b.top, k * 0.4);
    P.water = b.water.clone().lerp(NIGHT, k * 0.6); P.sun = b.sun.clone().lerp(MOON, Math.min(1, k * 2));
    P.stars = Math.min(1, b.stars + 0.25 * lap); P.el = Math.min(0.8, b.el + 0.12 * lap); P.az = b.az + 0.9 * lap; P.size = b.size * (1 - 0.12 * lap);
    if (b.cloud) P.cloud = b.cloud.clone().lerp(NIGHT, k * 0.6);
  }
  palCache.set(key, P); return P;
}
const palAt = (i) => palOf(tr.scenes[tr.segs[i].sc]);

function buildChunk(c) {
  gridSync();
  const g = tr.segs, i0 = c * CH, i1 = Math.min(g.length - 1, i0 + CH);
  const grp = new THREE.Group();
  // road surface, rail walls, deck skirts
  const rp = [], rs = [], ru = [], ri = [], wp = [], ws = [], wh = [], wd = [], wi = [], kp = [], ki = [];
  for (let i = i0; i <= i1; i++) {
    const sg = g[i], s = i * SEG;
    for (const u of [-W, W]) { wpos(sg, u, 0, tmp); rp.push(...tmp); rs.push(s); ru.push(u); }
    for (const u of [-W, W]) for (const h of [0, 1.1]) { wpos(sg, u, h, tmp); wp.push(...tmp); ws.push(s); wh.push(h / 1.1); wd.push(Math.sign(u)); }
    for (const u of [-W, W]) for (const h of [0, -2.6]) { wpos(sg, u, h, tmp); kp.push(...tmp); }
    if (i < i1) {
      const b = (i - i0) * 2; ri.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      const q = (i - i0) * 4;
      for (const o of [0, 2]) { wi.push(q + o, q + o + 4, q + o + 1, q + o + 1, q + o + 4, q + o + 5); ki.push(q + o, q + o + 4, q + o + 1, q + o + 1, q + o + 4, q + o + 5); }
    }
  }
  const mk = (pos, idx, attrs, mat) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    for (const [n, a] of attrs) geo.setAttribute(n, new THREE.Float32BufferAttribute(a, 1));
    geo.setIndex(idx); const m = new THREE.Mesh(geo, mat); grp.add(m); return m;
  };
  mk(rp, ri, [['aS', rs], ['aU', ru]], roadMat);
  mk(wp, wi, [['aS', ws], ['aH', wh], ['aD', wd]], wallMat);
  mk(kp, ki, [], darkMat);

  // terrain corridor (both sides), vertex-coloured, plus a faint vector grid over it
  const tp = [], tc = [], ti = [], lp = [], lc = [];
  const STEP = 2, rows = Math.floor((i1 - i0) / STEP) + 1, ncol = OFFS.length;
  const cc = new THREE.Color();
  for (const side of [-1, 1]) {
    const base = tp.length / 3;
    for (let r = 0; r < rows; r++) {
      const i = Math.min(i1, i0 + r * STEP), sg = g[i], P = palAt(i), ks = kSmooth(i);
      const hs = colsFor(sg, i, side);
      const lim = Math.sign(ks) === side && ks !== 0 ? 0.55 / Math.abs(ks) : Infinity;
      const ch = Math.cos(sg.h), sh = Math.sin(sg.h), offs = OFFS.slice(); if (tr.scenes[sg.sc].sky && hs[0] < -4) offs[0] = 0;
      for (let c2 = 1; c2 < ncol; c2++) {
        if (offs[c2] > lim) offs[c2] = Math.max(OFFS[0] + c2, lim * (0.6 + 0.4 * c2 / (ncol - 1))); // inner side of a tight curve
        // a point nearer another stretch of road than its own lies over or beside that stretch: pull it back
        for (let k = 0; k < 14; k++) { const n = roadNear(sg.px + ch * side * offs[c2], sg.pz + sh * side * offs[c2], i); if (n.d >= offs[c2] - 10 || offs[c2] <= OFFS[0] + c2) break; offs[c2] = Math.max(OFFS[0] + c2, offs[c2] * 0.82); }
      }
      for (let c2 = ncol - 2; c2 >= 1; c2--) offs[c2] = Math.min(offs[c2], offs[c2 + 1] - 1); // no folds
      for (let c2 = 0; c2 < ncol; c2++) {
        const off = offs[c2]; let hh = hs[c2];
        if (off !== OFFS[c2]) for (let q = 0; q < ncol - 1; q++) if (off <= OFFS[q + 1]) { hh = lerp(hs[q], hs[q + 1], (off - OFFS[q]) / (OFFS[q + 1] - OFFS[q])); break; }
        if (c2 >= 1) hh = Math.min(hh, roadNear(sg.px + ch * side * off, sg.pz + sh * side * off, i).cap - sg.y);
        const x = sg.px + ch * side * off, z = sg.pz + sh * side * off, y = sg.y + hh;
        tp.push(x, y, z);
        const hn = clamp((y - 0) / 220, 0, 1);
        cc.copy(P.terr).lerp(P.ridge, hn * 0.9); if (y < 0) cc.multiplyScalar(0.5);
        tc.push(cc.r, cc.g, cc.b);
        // grid lines: cross-sections every 6 samples, and lengthwise along columns
        const under = tr.scenes[sg.sc].sky && sg.y > tr.scenes[sg.sc].sky; // ground under the cloud sea: no lines, they would be drawn over the clouds
        if (!under && c2 > 0 && i % 6 === 0) { const pv = tp.length - 6; lp.push(tp[pv], tp[pv + 1], tp[pv + 2], x, y, z); lc.push(P.line.r, P.line.g, P.line.b, P.line.r, P.line.g, P.line.b); }
        if (!under && r > 0 && c2 >= 1 && c2 <= 4) { const pv = (base + (r - 1) * ncol + c2) * 3; lp.push(tp[pv], tp[pv + 1], tp[pv + 2], x, y, z); lc.push(P.line.r, P.line.g, P.line.b, P.line.r, P.line.g, P.line.b); }
      }
      if (r > 0) for (let c2 = 0; c2 < ncol - 1; c2++) {
        const a = base + (r - 1) * ncol + c2, b = base + r * ncol + c2;
        if (side < 0) ti.push(a, a + 1, b, b, a + 1, b + 1); else ti.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3)); tg.setIndex(ti);
  const tm = new THREE.Mesh(tg, terrMat); tm.material.side = THREE.DoubleSide; grp.add(tm);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
  grp.add(new THREE.LineSegments(lg, lineMat));

  // speed pads
  const pp = [], pi = [], puv = [];
  for (let i = i0; i < i1; i++) if (g[i].pad) {
    const b = pp.length / 3, x = g[i].pad.x; let k = 0;
    while (k < 2 && g[i - k - 1] && g[i - k - 1].pad && g[i - k - 1].pad.x === x) k++; // which third of the pad this sample is
    for (const u of [x - C.PAD_HALF, x + C.PAD_HALF]) { wpos(g[i], u, 0.06, tmp); pp.push(...tmp); puv.push(Math.sign(u - x), k / 3); }
    for (const u of [x - C.PAD_HALF, x + C.PAD_HALF]) { wpos(g[i + 1], u, 0.06, tmp); pp.push(...tmp); puv.push(Math.sign(u - x), (k + 1) / 3); }
    pi.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  // double-sided: the quads face away from the camera, so single-sided pads were never drawn
  if (pp.length) { const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setAttribute('aUV', new THREE.Float32BufferAttribute(puv, 2)); pg.setIndex(pi); grp.add(new THREE.Mesh(pg, padMat)); }
  // glow lights just above each pad, so a pad reads from a few seconds away and not only as a sliver
  const pgl = [];
  for (let i = i0; i < i1; i++) if (g[i].pad && !(g[i - 1] && g[i - 1].pad)) for (const u of [-C.PAD_HALF, 0, C.PAD_HALF]) { wpos(g[i + 1], g[i].pad.x + u, 0.7, tmp); pgl.push(...tmp); }
  if (pgl.length) { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pgl, 3)); grp.add(new THREE.Points(gg, padGlow)); }

  // roadside: lamps (glow points), trees, city blocks
  const sc = tr.scenes[g[i0].sc], P = palAt(i0);
  const lampPts = [];
  const lampsHere = sc.lamps || sc.objs.some((o) => o.type === 'beam' && i0 < o.i1 && i1 > o.i0);
  if (lampsHere) for (let i = i0; i < i1; i++) if (i % 8 === 0) for (const u of [-W - 0.8, W + 0.8]) { wpos(g[i], u, 7, tmp); lampPts.push(...tmp); }
  if (lampPts.length) {
    const lg2 = new THREE.BufferGeometry(); lg2.setAttribute('position', new THREE.Float32BufferAttribute(lampPts, 3));
    grp.add(new THREE.Points(lg2, glowMat(P.lamp, 4.5)));
    const poles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 7, 0.3).translate(0, 3.5, 0), darkMat, lampPts.length / 3);
    const m4 = new THREE.Matrix4();
    for (let k = 0; k < lampPts.length / 3; k++) { m4.makeTranslation(lampPts[k * 3], lampPts[k * 3 + 1] - 7, lampPts[k * 3 + 2]); poles.setMatrixAt(k, m4); }
    grp.add(poles);
  }
  const treeM = [], bldM = [], cntM = [], cntC = [], palmM = [], signM = [], signC = [], wetP = [], wetC = [], lanP = [], topP = [], skyB = {}, plinth = [];
  const putB = (kind, v, m) => { const k = kind + v; (skyB[k] || (skyB[k] = { kind, v, a: [] })).a.push(m); };
  for (let i = i0; i < i1; i += 2) {
    const sg = g[i], kind = tr.scenes[sg.sc].kind;
    if ((sg.tree && kind === 'lake') || kind === 'highland' || ((kind === 'pass' || kind === 'dam' || kind === 'fjord') && sg.y < 170 && hash(i * 41) < 0.6)) {
      for (const side of [-1, 1]) {
        const r = hash(i * 7 + side * 3); if (r > (kind === 'lake' ? 0.55 : 0.18)) continue;
        const off = W + 6 + hash(i * 13 + side) * (kind === 'lake' ? 110 : 60);
        const gy = groundRel(sg, i, side, off); if (sg.y + gy < 1) continue;
        const ch = Math.cos(sg.h), sh = Math.sin(sg.h), hgt = 8 + hash(i * 3 + side) * 10;
        if (roadNear(sg.px + ch * side * off, sg.pz + sh * side * off, i).d < W + 6 + hgt / 4) continue; // the cone's radius too (b22: raised ground lifted some over a road below)
        treeM.push(new THREE.Matrix4().compose(new THREE.Vector3(sg.px + ch * side * off, sg.y + gy, sg.pz + sh * side * off), new THREE.Quaternion(), new THREE.Vector3(hgt / 12, hgt / 12, hgt / 12)));
      }
    }
    if (kind === 'harbor' && i % 4 === 0) { // container stacks in rows on the quay (the land side)
      const sc2 = tr.scenes[sg.sc], side = -(sc2.side || 1);
      if (hash(i * 7 + 5) < 0.75) for (let row = 0; row < 3; row++) {
        const off = W + 14 + row * 16 + hash(i * 3 + row) * 70; if (hash(i * 11 + row) > 0.7) continue;
        const ch = Math.cos(sg.h), sh = Math.sin(sg.h), x = sg.px + ch * side * off, z = sg.pz + sh * side * off;
        if (roadNear(x, z, i).d < W + 16) continue;
        const n = 1 + Math.floor(hash(i * 5 + row) * 4), gy = sg.y + groundRel(sg, i, side, off);
        for (let k = 0; k < n; k++) { cntM.push(new THREE.Matrix4().compose(new THREE.Vector3(x, gy + k * 2.7, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sg.h + Math.PI / 2), new THREE.Vector3(12.2, 2.6, 2.5))); cntC.push(CNT[Math.floor(hash(i * 13 + row * 7 + k) * CNT.length)]); }
      }
    }
    if (kind === 'oasis') {
      const sc2 = tr.scenes[sg.sc], ch = Math.cos(sg.h), sh = Math.sin(sg.h);
      // palms: thick around the pool (its side), a few along the road elsewhere
      if (i % 2 === 0) for (const side of [-1, 1]) {
        const byPool = sc2.palms && i > sc2.palms[0] && i < sc2.palms[1], poolSide = side === (sc2.side || 1);
        if (hash(i * 31 + side * 5) > (byPool ? (poolSide ? 0.55 : 0.2) : 0.08)) continue;
        const off = W + 7 + hash(i * 37 + side) * (byPool && poolSide ? 90 : 30), gy = groundRel(sg, i, side, off), x = sg.px + ch * side * off, z = sg.pz + sh * side * off;
        if (sg.y + gy < 0.5 && !(byPool && poolSide)) continue;
        if (roadNear(x, z, i).d < W + 6) continue;
        const hgt = 10 + hash(i * 43 + side) * 9; palmM.push([x, Math.max(sg.y + gy, 0.2), z, hgt, hash(i * 47 + side) * 6]);
      }
      // the town: low flat-roofed houses on the side away from the pool
      if (i % 4 === 0) { const side = -(sc2.side || 1);
        if (hash(i * 5 + 3) < 0.7) for (let row = 0; row < 2; row++) {
          const off = W + 16 + row * 22 + hash(i * 17 + row) * 120, x = sg.px + ch * side * off, z = sg.pz + sh * side * off, w = 8 + hash(i * 19 + row) * 12, d = 8 + hash(i * 23 + row) * 12;
          if (roadNear(x, z, i).d < W + 10 + Math.hypot(w, d) / 2) continue;
          const h = 5 + hash(i * 29 + row) * 8, gy = sg.y + groundRel(sg, i, side, off);
          bldM.push(new THREE.Matrix4().compose(new THREE.Vector3(x, gy - 1, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sg.h), new THREE.Vector3(w, h + 1, d)));
        } }
    }
    if (kind === 'rain') {
      const ch = Math.cos(sg.h), sh = Math.sin(sg.h), rotY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sg.h);
      // the old town: narrow houses close to the road, some with an upright neon sign, whose colour lies as a wet streak on the ground
      if (i % 4 === 0) for (const side of [-1, 1]) for (let row = 0; row < 3; row++) {
        if (hash(i * 5 + side * 11 + row * 3) > (row ? 0.6 : 0.8)) continue;
        const off = W + 13 + row * 34 + hash(i * 17 + side + row) * 14, x = sg.px + ch * side * off, z = sg.pz + sh * side * off, w = 9 + hash(i * 19 + row) * 9, d = 9 + hash(i * 23 + side) * 8;
        if (roadNear(x, z, i).d < W + 4 + Math.hypot(w, d) / 2) continue;
        const h = 8 + hash(i * 29 + side + row) * (row ? 26 : 12), gy = Math.max(0, sg.y + groundRel(sg, i, side, off));
        putB('rain', hash(i * 107 + side + row) < 0.6 ? 0 : 1, new THREE.Matrix4().compose(new THREE.Vector3(x, gy - 1, z), rotY, new THREE.Vector3(w, h + 1, d)));
        if (row === 0 && hash(i * 41 + side) < 0.75) {
          const c = SIGNS[Math.floor(hash(i * 43 + side) * SIGNS.length)], so = off - w / 2 - 1.2, sx = sg.px + ch * side * so, sz = sg.pz + sh * side * so, H2 = 5 + hash(i * 47 + side) * 5;
          signM.push(new THREE.Matrix4().compose(new THREE.Vector3(sx, gy + 3, sz), rotY, new THREE.Vector3(2.2, H2, 0.5))); signC.push(c);
          const y = gy + 0.35, near = W + 2.5, P0 = (u, a) => [sg.px + ch * side * u + sh * a, y, sg.pz + sh * side * u - ch * a];
          const A = P0(so, -1.4), B = P0(so, 1.4), D = P0(near, -2.6), E = P0(near, 2.6), k = 0.42;
          wetP.push(...A, ...B, ...D, ...D, ...B, ...E); wetC.push(c.r * k, c.g * k, c.b * k, c.r * k, c.g * k, c.b * k, 0, 0, 0, 0, 0, 0, c.r * k, c.g * k, c.b * k, 0, 0, 0);
        }
      }
      // taller blocks behind, up to the cloud ceiling
      if (i % 8 === 0) for (const side of [-1, 1]) { if (hash(i * 53 + side) > 0.75) continue;
        const off = 150 + hash(i * 59 + side) * 620, x = sg.px + ch * side * off, z = sg.pz + sh * side * off, w = 22 + hash(i * 61) * 30; if (roadNear(x, z, i).d < W + 30 + w) continue;
        putB('rain', 1, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), rotY, new THREE.Vector3(w, 40 + hash(i * 67 + side) * 100, w))); }
      // strings of lanterns across the road
      if (i % 20 === 0) for (let k = 0; k <= 8; k++) { const t = k / 4 - 1; wpos(sg, t * (W + 3), 11.5 + 3.5 * t * t, tmp); lanP.push(...tmp); }
    }
    // towers that stand in the cloud: dark feet below it, lit tops above
    if (i % 8 === 0 && (kind === 'climb' || kind === 'garden' || kind === 'skybridge' || kind === 'elevator')) for (const side of [-1, 1]) {
      if (hash(i * 71 + side) > (kind === 'climb' ? 0.6 : kind === 'skybridge' ? 0.24 : kind === 'garden' ? 0.11 : 0.16)) continue;
      const off = 170 + hash(i * 73 + side) * 800, ch = Math.cos(sg.h), sh = Math.sin(sg.h), x = sg.px + ch * side * off, z = sg.pz + sh * side * off, w = 24 + hash(i * 79) * 34;
      if (roadNear(x, z, i).d < W + 40 + w) continue;
      const h = (kind === 'skybridge' ? 240 : 175) + Math.pow(hash(i * 83 + side), 1.8) * 230, wd = w * (kind === 'elevator' ? 1.7 : kind === 'garden' ? 1.4 : kind === 'climb' ? 1.25 : 0.5);
      putB(kind, hash(i * 109 + side) < 0.55 ? 0 : 1, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), hash(i) * 3), new THREE.Vector3(wd, h, wd))); topP.push(x, h + 3, z);
    }
    if (kind === 'cascade' && i % 4 === 0) for (const side of [-1, 1]) for (let row = 0; row < 2; row++) { // houses on the terraces
      if (hash(i * 89 + side * 7 + row) > 0.72) continue;
      const off = 85 + row * 90 + hash(i * 97 + side + row) * (row ? 420 : 80), ch = Math.cos(sg.h), sh = Math.sin(sg.h), x = sg.px + ch * side * off, z = sg.pz + sh * side * off, w = 13 + hash(i * 101 + row) * 22;
      if (roadNear(x, z, i).d < W + 14 + w * 1.35) continue;
      const gy = Math.max(0, sg.y + groundRel(sg, i, side, off)), h = 14 + Math.pow(hash(i * 103 + side), 2) * 70;
      // (the shapes start at the ground: stretched down to the sea they would lose their steps, so a plinth stands under them)
      const q4 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sg.h + (side < 0 ? Math.PI : 0)), W2 = w * 1.35;
      putB('cascade', hash(i * 113 + side + row) < 0.7 ? 0 : 1, new THREE.Matrix4().compose(new THREE.Vector3(x, gy, z), q4, new THREE.Vector3(W2, h, W2)));
      if (gy > 1) plinth.push(new THREE.Matrix4().compose(new THREE.Vector3(x, gy / 2, z), q4, new THREE.Vector3(W2 * 0.98, gy, W2 * 0.98)));
    }
    if (kind === 'city' && i % 4 === 0) {
      const ks = kSmooth(i);
      for (const side of [-1, 1]) {
        if (hash(i * 5 + side * 11) > 0.7) continue;
        let off = W + 28 + Math.pow(hash(i * 17 + side), 1.6) * 800;
        if (Math.sign(ks) === side && ks !== 0) off = Math.min(off, 0.5 / Math.abs(ks)); if (off < W + 28) continue;
        const ch = Math.cos(sg.h), sh = Math.sin(sg.h), w = 16 + hash(i * 19) * 40, d = 16 + hash(i * 23) * 40;
        if (roadNear(sg.px + ch * side * off, sg.pz + sh * side * off, i).d < W + 12 + Math.hypot(w, d) / 2) continue; // clear of every stretch
        const h = 18 + Math.pow(hash(i * 29 + side), 2.2) * (off < 120 ? 90 : 260);
        bldM.push(new THREE.Matrix4().compose(new THREE.Vector3(sg.px + ch * side * off, 0, sg.pz + sh * side * off), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sg.h), new THREE.Vector3(w, h, d)));
      }
    }
  }
  if (treeM.length) {
    const im = new THREE.InstancedMesh(new THREE.ConeGeometry(3, 12, 5).translate(0, 6, 0), new THREE.MeshBasicMaterial({ color: P.ridge.clone().multiplyScalar(0.6) }), treeM.length);
    treeM.forEach((m, k) => im.setMatrixAt(k, m)); grp.add(im);
  }
  if (palmM.length) { // a thin leaning trunk and a drooping crown, as dark silhouettes against the sky
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.55, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: P.ridge.clone().multiplyScalar(0.45) }), palmM.length);
    const crown = new THREE.InstancedMesh(PALM_CROWN, new THREE.MeshBasicMaterial({ color: P.ridge.clone().multiplyScalar(0.35), side: THREE.DoubleSide }), palmM.length);
    palmM.forEach(([x, y, z, h, a], k) => {
      const lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12 * Math.cos(a), a, 0.12 * Math.sin(a)));
      trunk.setMatrixAt(k, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), lean, new THREE.Vector3(1, h, 1)));
      const top = new THREE.Vector3(0, h, 0).applyQuaternion(lean).add(new THREE.Vector3(x, y, z));
      crown.setMatrixAt(k, new THREE.Matrix4().compose(top, lean, new THREE.Vector3(1, 1, 1)));
    });
    grp.add(trunk, crown);
  }
  if (cntM.length) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), cntM.length);
    cntM.forEach((m, k) => { im.setMatrixAt(k, m); im.setColorAt(k, cntC[k]); }); grp.add(im);
  }
  if (bldM.length) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), buildingMat, bldM.length);
    bldM.forEach((m, k) => im.setMatrixAt(k, m)); grp.add(im);
  }
  for (const { kind, v, a } of Object.values(skyB)) { const im = new THREE.InstancedMesh(SHAPES[kind][v], skyBuildMat[kind], a.length); a.forEach((m, k) => im.setMatrixAt(k, m)); grp.add(im); }
  if (plinth.length) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), facet(0x101c1e), plinth.length); plinth.forEach((m, k) => im.setMatrixAt(k, m)); grp.add(im); }
  const ptsOf = (a, c, size) => { if (!a.length) return null; const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const m = new THREE.Points(gg, glowMat(c, size)); grp.add(m); return m; };
  if (signM.length) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: signTex }), signM.length);
    signM.forEach((m, k) => { im.setMatrixAt(k, m); im.setColorAt(k, signC[k]); }); grp.add(im);
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wetP, 3)); wg.setAttribute('color', new THREE.Float32BufferAttribute(wetC, 3)); grp.add(new THREE.Mesh(wg, glowFlat()));
  }
  ptsOf(lanP, new THREE.Color('#ff9a50'), 3.2); { const m = ptsOf(topP, new THREE.Color('#ff3355'), 16); if (m) m.userData.blink = true; }
  if (sc.sky) grp.userData.y = g[(i0 + i1) >> 1].y;
  scene.add(grp);
  return grp;
}

// rocket launches (lap events): flame and exhaust trail; launchers lists the rockets set to go in built scenes
const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const smokeMat = new THREE.MeshBasicMaterial({ color: 0x8a90a8, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
let launchers = [];
// a distant low roar at ignition: brown-ish noise through a low-pass, swelling in and dying away over ~5 s
function rumble() {
  const c = Music.ctx; if (!c || !Music.noise) return;
  const t0 = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain();
  s.buffer = Music.noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 220; f.Q.value = 0.7;
  gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(1.6, t0 + 1.4); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.5);
  s.connect(f); f.connect(gn); gn.connect(Music.master); s.start(t0); s.stop(t0 + 5.6);
}
function updateLaunchers(dt) {
  launchers = launchers.filter((L) => L.grp.parent);
  for (const L of launchers) {
    if (L.t < 0) { if (mode === 'run' && st.s / SEG > L.i - 320) { L.t = 0; rumble(); } else continue; }
    L.t += dt; const ign = Math.min(1, L.t / 1.2), tt = Math.max(0, L.t - 1.2), h = 3 * tt * tt + 4 * tt; // ignition, then it climbs
    L.rk.position.y = h; L.flame.scale.set(ign, ign * (0.8 + 0.3 * Math.random()), ign); L.glow.material.opacity = ign * 0.9;
    L.trail.scale.set(1 + tt * 0.08, Math.max(0.01, h), 1 + tt * 0.08); L.trail.material.opacity = 0.22;
  }
}
// palm crown: seven fronds radiating from the top of the trunk, each rising a little and drooping to its tip
// (a single cone read as a mushroom from the road)
const PALM_CROWN = (() => {
  const pos = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + (k % 2) * 0.2, c = Math.cos(a), s = Math.sin(a), w = 0.7;
    const base = [0, 0, 0], mL = [c * 2.6 - s * w, 0.7, s * 2.6 + c * w], mR = [c * 2.6 + s * w, 0.7, s * 2.6 - c * w], tip = [c * 5.4, -1.8, s * 5.4];
    pos.push(...base, ...mL, ...mR, ...mL, ...tip, ...mR);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g;
})();
// ---------------- set pieces (built for the whole scene as soon as it is on the horizon) ----------------
// the big canyon fall: from candidate spots around the arch, the one the approach (the 800 m before the arch)
// looks at most squarely, at least 160 m + its half-width from any road; it faces the start of the approach
function bigFallPlace(o) {
  const a = o.i - 60, g = tr.segs, view = [], near = [];
  for (let i = Math.max(0, a - 160); i <= a; i += 16) view.push(g[i]);
  for (let i = Math.max(0, o.i - 2400); i < Math.min(g.length, o.i + 2400); i += 4) near.push(g[i]);
  const cands = [], m = g[o.i], f = g[a];
  for (let L = -1000; L <= 1000; L += 100) if (Math.abs(L) >= 300) cands.push([m.px + Math.cos(m.h) * L, m.pz + Math.sin(m.h) * L]);
  for (const D of [500, 800, 1100, 1400]) for (let L = -600; L <= 600; L += 150) cands.push([f.px + Math.sin(f.h) * D + Math.cos(f.h) * L, f.pz - Math.cos(f.h) * D + Math.sin(f.h) * L]);
  let best = null;
  for (const [x, z] of cands) {
    let dmin = Infinity; for (const q of near) dmin = Math.min(dmin, Math.hypot(q.px - x, q.pz - z));
    if (dmin < 160 + o.w / 2) continue;
    let sc = 0; for (const q of view) { const ang = Math.atan2(x - q.px, -(z - q.pz)) - q.h, d = Math.atan2(Math.sin(ang), Math.cos(ang)); sc += d * d; }
    if (!best || sc < best.sc) best = { sc, x, z };
  }
  if (!best) { const p = roadPoint(o.i, o.lat, 0); best = { x: p.x, z: p.z }; }
  const v0 = view[0]; return { p: new THREE.Vector3(best.x, 0, best.z), th: Math.atan2(v0.px - best.x, v0.pz - best.z) };
}
function roadPoint(i, u, up) { return new THREE.Vector3(...wpos(tr.segs[i], u, up, [0, 0, 0])); }
function buildScene(sc) {
  const grp = new THREE.Group(), P = palOf(sc);
  const lightPts = [], redPts = [];
  const lines = (pts, c) => { const gg = new THREE.BufferGeometry().setFromPoints(pts); grp.add(new THREE.LineSegments(gg, neonLine(c))); };
  const bars = []; // the sky route's bars, drawn as one instanced mesh (a bridge has some 200)
  const barAt = (a, b, w, mat = concreteMat) => { if (sc.sky) { bars.push([a.clone(), b.clone(), w]); return null; } const m = new THREE.Mesh(new THREE.BoxGeometry(w, w, a.distanceTo(b)), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); grp.add(m); return m; };
  const boxAt = (x, y, z, w, h, d, rotY, mat = darkMat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = rotY; grp.add(m); return m; };
  for (const o of sc.objs) {
    if (o.type === 'suspension') {
      const L = o.i1 - o.i0, t1 = o.i0 + Math.round(L * 0.2), t2 = o.i0 + Math.round(L * 0.8), mid = (t1 + t2) >> 1, HT = 150;
      const deckY = (i) => tr.segs[i].y;
      const seg = [];
      for (const i of [t1, t2]) { // towers
        const sg = tr.segs[i];
        for (const u of [-W - 4, W + 4]) {
          const p = roadPoint(i, u, 0), h = deckY(i) + HT + 10;
          boxAt(p.x, h / 2 - 10, p.z, 5, h, 5, -sg.h);
          const top = roadPoint(i, u, HT);
          seg.push(new THREE.Vector3(p.x, -10, p.z), top);
          redPts.push(top.x, top.y + 4, top.z);
        }
        for (const hh of [HT * 0.55, HT - 8]) { const a = roadPoint(i, -W - 4, hh), b = roadPoint(i, W + 4, hh); boxAt((a.x + b.x) / 2, a.y, (a.z + b.z) / 2, 2 * W + 12, 4, 4, -sg.h); seg.push(a, b); }
      }
      // main cables with hangers and a necklace of lights
      const cableH = (i) => i <= t1 ? lerp(2, HT, Math.pow((i - (o.i0 - 30)) / (t1 - o.i0 + 30), 1.6))
        : i >= t2 ? lerp(HT, 2, 1 - Math.pow(1 - (i - t2) / (o.i1 + 30 - t2), 1.6))
          : 12 + (HT - 12) * Math.pow((i - mid) / (mid - t1), 2);
      for (const u of [-W - 4, W + 4]) {
        let prev = null;
        for (let i = o.i0 - 30; i <= o.i1 + 30; i += 2) {
          const p = roadPoint(i, u, cableH(i));
          if (prev) seg.push(prev, p);
          if (i % 4 === 0 && i > o.i0 && i < o.i1) { seg.push(p, roadPoint(i, u, 1.1)); }
          if (i % 6 === 0) lightPts.push(p.x, p.y, p.z);
          prev = p;
        }
      }
      lines(seg, P.line);
      for (let i = o.i0 + 6; i < o.i1 - 6; i += 14) for (const u of [-W + 2, W - 2]) { const p = roadPoint(i, u, 0); boxAt(p.x, (p.y - 3) / 2 - 5, p.z, 4, p.y + 7, 4, -tr.segs[i].h); }
    }
    if (o.type === 'beam' || o.type === 'arch') {
      const seg = [];
      for (let i = o.i0; i < o.i1; i += o.type === 'beam' ? 10 : 30) for (const u of [-W + 2, W - 2]) { const p = roadPoint(i, u, 0); boxAt(p.x, (p.y - 3) / 2 - 5, p.z, 3, p.y + 7, 3, -tr.segs[i].h); }
      for (let i = o.i0; i < o.i1; i += 4) for (const u of [-W - 0.6, W + 0.6]) { const p = roadPoint(i, u, 1.4); lightPts.push(p.x, p.y, p.z); }
      if (o.type === 'arch') {
        const a0 = o.i0 - 20, a1 = o.i1 + 20;
        for (const u of [-W + 1, W - 1]) {
          let prev = null;
          for (let i = a0; i <= a1; i += 2) {
            const t = (i - a0) / (a1 - a0), drop = 3 + 85 * (1 - Math.pow(Math.sin(Math.PI * t), 0.8));
            const p = roadPoint(i, u, -drop);
            if (prev) seg.push(prev, p);
            if (i % 6 === 0) { seg.push(p, roadPoint(i, u, -2.6)); lightPts.push(p.x, p.y, p.z); }
            prev = p;
          }
        }
      }
      lines(seg, P.line);
    }
    if (o.type === 'fall') {
      // a group whose local +z faces the viewer: the road beside it, or (the big canyon fall) the road's
      // approach to the arch, so it is seen head-on before you cross (bigFallPlace)
      const sg = tr.segs[o.i], pl = o.big ? bigFallPlace(o) : null;
      const base = pl ? pl.p : roadPoint(o.i, o.lat, 0), top = sg.y + o.h;
      const s = Math.sign(o.lat), th = pl ? pl.th : Math.atan2(-s * Math.cos(sg.h), -s * Math.sin(sg.h));
      const fg = new THREE.Group(); fg.position.set(base.x, 0, base.z); fg.rotation.y = th; grp.add(fg);
      // irregular cliff silhouette: wide base, jagged crest, the fall cut into a notch at the top; as wide as it
      // can be with its foot (and the pool in front) at least 25 m from every stretch of road
      gridSync(); let reach = o.w * (o.big ? 2.2 : 2.6) * 1.3;
      for (let x = 10; x <= reach; x += 10) for (const sx of [-1, 1]) for (const zz of [-8, o.w * 0.3]) {
        const wx = base.x + Math.cos(th) * sx * x + Math.sin(th) * zz, wz = base.z - Math.sin(th) * sx * x + Math.cos(th) * zz;
        if (roadNear(wx, wz, o.i, -1).d < W + 25) reach = Math.min(reach, x - 10);
      }
      const hw = Math.max(o.w * 0.7, reach / 1.3), sh2 = new THREE.Shape(), crest = [];
      sh2.moveTo(-hw * 1.3, -10);
      const n = 18;
      for (let k = 0; k <= n; k++) {
        const t = k / n, xx = lerp(-hw, hw, t), notch = Math.abs(xx) < o.w * 0.55 ? -6 : 0;
        const yy = top * (0.55 + 0.45 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * t)), 0.6)) + notch + (hash(o.i * 31 + k) - 0.5) * 22 * (Math.abs(xx) > o.w * 0.6 ? 1 : 0.2);
        sh2.lineTo(xx, yy); crest.push(new THREE.Vector3(xx, yy, 0.5));
      }
      sh2.lineTo(hw * 1.3, -10); sh2.lineTo(-hw * 1.3, -10);
      const face = new THREE.Mesh(new THREE.ShapeGeometry(sh2), rockMat); face.position.z = -8; fg.add(face);
      const cl = []; for (let k = 1; k < crest.length; k++) cl.push(crest[k - 1], crest[k]);
      for (let k = 0; k < crest.length; k += 3) cl.push(crest[k], new THREE.Vector3(crest[k].x * 1.05, crest[k].y * 0.55, 0.5));
      const rl = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(cl), new THREE.LineBasicMaterial({ color: P.line, transparent: true, opacity: 0.45 }));
      rl.position.z = -8; fg.add(rl);
      // the water: three sheets that leave the lip and arc out (horizontal ∝ √drop, as a falling jet), bulging
      // at the middle; back sheet wide and dim, main, front veil narrower and sparse
      const H = top - 4, out = Math.min(30, H * 0.12);
      for (const [L, wk, dz] of [[0, 1.05, -2], [1, 1, 0], [2, 0.8, 3]]) {
        const w = o.w * wk, geo = new THREE.PlaneGeometry(w, H + 2, 10, 24), pos = geo.attributes.position;
        for (let v = 0; v < pos.count; v++) {
          const x = pos.getX(v), y = pos.getY(v) + (H + 2) / 2 - 2, u = Math.max(0, (H - y) / H);
          pos.setXYZ(v, x, y, dz + out * Math.sqrt(u) * (1 + 0.1 * L) + (o.w * 0.06) * Math.cos(Math.PI * x / w) * (1 - 0.5 * u));
        }
        geo.setAttribute('aL', new THREE.Float32BufferAttribute(new Float32Array(pos.count).fill(L), 1));
        fg.add(new THREE.Mesh(geo, fallMat));
      }
      // plunge pool where the water lands, and spray rising from it
      const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 40), poolMat);
      pool.rotation.x = -Math.PI / 2; pool.scale.set(o.w * 0.8, o.w * 0.45, 1); pool.position.set(0, 0.4, out + 2); fg.add(pool);
      const NS = o.big ? 90 : 40, sp = new Float32Array(NS * 3), seed = new Float32Array(NS * 3), sz = new Float32Array(NS);
      for (let k = 0; k < NS; k++) {
        sp.set([(hash(o.i * 5 + k) - 0.5) * o.w * 0.9, 1, out + (hash(o.i * 9 + k) - 0.3) * o.w * 0.3], k * 3);
        seed.set([hash(o.i * 13 + k), hash(o.i * 17 + k), hash(o.i * 19 + k)], k * 3); sz[k] = (o.big ? 34 : 20) * (0.6 + 0.8 * hash(o.i * 23 + k));
      }
      const sg2 = new THREE.BufferGeometry(); sg2.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
      sg2.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 3)); sg2.setAttribute('aSize', new THREE.Float32BufferAttribute(sz, 1));
      const spray = new THREE.Points(sg2, sprayMat); spray.frustumCulled = false; fg.add(spray);
      // a soft standing mist over the pool, seen from afar
      const mist = []; for (let k = 0; k < 10; k++) mist.push((hash(o.i + k) - 0.5) * o.w * 1.2, 6 + hash(o.i * 3 + k) * 22, out + (hash(o.i * 7 + k) - 0.5) * o.w * 0.5);
      const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(mist, 3));
      const mm = glowMat(new THREE.Color(0.55, 0.7, 0.8), o.big ? 140 : 70); mm.opacity = 0.25; fg.add(new THREE.Points(mg, mm));
    }
    // ---- mountain route set pieces ----
    // ground height beside the road at lateral offset u (as the terrain is drawn, before pull-backs)
    const groundAt = (i, u) => tr.segs[i].y + groundRel(tr.segs[i], i, Math.sign(u) || 1, Math.abs(u));
    // a strip mesh along the road: f(i) gives [a, b] points (world) for each sample, i0..i1 step k
    const strip = (i0, i1, k, f, mat) => {
      const pos = [], idx = []; let n = 0;
      for (let i = i0; i <= i1; i += k) { const [a, b] = f(i); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); if (n) { const q = (n - 1) * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } n++; }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx);
      const m = new THREE.Mesh(gg, mat); grp.add(m); return m;
    };
    if (o.type === 'reservoir') { // a lake held up at the dam: its own water surface at the reservoir level
      gridSync();
      strip(o.i0, o.i1, 2, (i) => {
        const sg = tr.segs[i], ch = Math.cos(sg.h), sh = Math.sin(sg.h); let out = 700;
        for (let k = 0; k < 14; k++) { const n = roadNear(sg.px + ch * o.side * out, sg.pz + sh * o.side * out, i); if (n.d >= out - 10) break; out *= 0.8; }
        return [new THREE.Vector3(sg.px + ch * o.side * (W + 3), o.level, sg.pz + sh * o.side * (W + 3)), new THREE.Vector3(sg.px + ch * o.side * out, o.level, sg.pz + sh * o.side * out)];
      }, water.material);
    }
    if (o.type === 'dam') { // the downstream face: a concrete wall from the crest to the valley floor, lit in bands, a spillway at the middle
      const face = (i, hgt) => { const sg = tr.segs[i], u = o.side * (W + 1 + (sg.y - hgt) * 0.12); return roadPoint(i, u, hgt - sg.y); };
      strip(o.i0 - 6, o.i1 + 6, 2, (i) => [roadPoint(i, o.side * (W + 1), 0), face(i, o.base - 5)], concreteMat);
      const seg = [];
      for (let hgt = o.base + 12; hgt < tr.segs[o.i0].y - 4; hgt += 14) for (let i = o.i0 - 6; i < o.i1 + 6; i += 2) seg.push(face(i, hgt), face(i + 2, hgt));
      for (let i = o.i0; i <= o.i1; i += 10) seg.push(face(i, tr.segs[i].y), face(i, o.base));
      lines(seg, P.line);
      // gate towers standing on the crest's downstream edge: the dam's silhouette from the approach
      for (const i of [o.i0 + 8, (o.i0 + o.i1) >> 1, o.i1 - 8]) {
        const sgT = tr.segs[i], b = roadPoint(i, o.side * (W + 6), 0), H2 = i === ((o.i0 + o.i1) >> 1) ? 34 : 24;
        boxAt(b.x, b.y - 30 + (H2 + 30) / 2, b.z, 9, H2 + 30, 9, -sgT.h, concreteMat);
        const top = roadPoint(i, o.side * (W + 6), H2); redPts.push(top.x, top.y + 2, top.z);
        for (let hh = 6; hh < H2; hh += 6) { const w = roadPoint(i, o.side * (W + 1.4), hh); lightPts.push(w.x, w.y, w.z); }
      }
      const mi = (o.i0 + o.i1) >> 1, sg = tr.segs[mi], H = sg.y - o.base, base = roadPoint(mi, o.side * (W + 2), 0);
      const fg = new THREE.Group(); fg.position.set(base.x, o.base, base.z); fg.rotation.y = Math.atan2(o.side * Math.cos(sg.h), o.side * Math.sin(sg.h)); grp.add(fg);
      for (const [L, dz] of [[0, 1], [1, 3], [2, 6]]) {
        const geo = new THREE.PlaneGeometry(36, H, 6, 12), pos = geo.attributes.position;
        for (let v = 0; v < pos.count; v++) { const y = pos.getY(v) + H / 2, u = 1 - y / H; pos.setXYZ(v, pos.getX(v), y, dz + H * 0.12 * u + 8 * u * u); }
        geo.setAttribute('aL', new THREE.Float32BufferAttribute(new Float32Array(pos.count).fill(L), 1)); fg.add(new THREE.Mesh(geo, fallMat));
      }
    }
    if (o.type === 'gallery') { // avalanche gallery: a roof over the road on pillars, a solid wall on the mountain side, lights under the roof
      const R = 8.6, s2 = o.side, roof = strip(o.i0, o.i1, 1, (i) => [roadPoint(i, -W - 2.5, R), roadPoint(i, W + 2.5, R)], concreteMat); roof.userData.overRoad = true;
      strip(o.i0, o.i1, 1, (i) => [roadPoint(i, -s2 * (W + 2), -1), roadPoint(i, -s2 * (W + 2), R)], concreteMat);
      const seg = [];
      for (let i = o.i0; i <= o.i1; i += 6) { const p = roadPoint(i, s2 * (W + 2), 0); boxAt(p.x, p.y + R / 2, p.z, 1.4, R, 1.4, -tr.segs[i].h, concreteMat); seg.push(roadPoint(i, -W - 2.5, R), roadPoint(i, W + 2.5, R)); }
      for (let i = o.i0; i < o.i1; i += 4) { const p = roadPoint(i, 0, R - 0.4); lightPts.push(p.x, p.y, p.z); }
      for (const u of [-W - 2.5, W + 2.5]) for (let i = o.i0; i < o.i1; i += 2) seg.push(roadPoint(i, u, R), roadPoint(i + 2, u, R));
      lines(seg, P.line);
    }
    if (o.type === 'dome') { // observatory: a white drum and dome with a lit slit
      const gy = groundAt(o.i, o.lat), p = roadPoint(o.i, o.lat, 0), r = o.rad * 1.5;
      const m1 = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.7, 24), domeMat); m1.position.set(p.x, gy + r * 0.35, p.z); grp.add(m1);
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat); m2.position.set(p.x, gy + r * 0.7, p.z); m2.rotation.y = hash(o.i) * 6; grp.add(m2);
      const a = hash(o.i) * 6, sl = []; for (let k = 0; k <= 8; k++) { const th = (k / 8) * Math.PI / 2; sl.push(new THREE.Vector3(p.x + Math.sin(a) * r * Math.cos(th) * 1.01, gy + r * 0.7 + r * Math.sin(th) * 1.01, p.z + Math.cos(a) * r * Math.cos(th) * 1.01)); }
      const ls = []; for (let k = 1; k < sl.length; k++) ls.push(sl[k - 1], sl[k]); lines(ls, P.line);
    }
    if (o.type === 'dish') { // a radio telescope looking up into the stars
      const gy = groundAt(o.i, o.lat), p = roadPoint(o.i, o.lat, 0), r = o.rad, prof = [];
      for (let k = 0; k <= 12; k++) { const x = (k / 12) * r; prof.push(new THREE.Vector2(x, (x * x) / (4 * r * 0.45))); }
      const d = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), domeMat); d.position.set(p.x, gy + r * 0.9, p.z); d.rotation.set(-0.7, hash(o.i) * 6, 0, 'YXZ'); grp.add(d);
      boxAt(p.x, gy + r * 0.45, p.z, r * 0.25, r * 0.9, r * 0.25, 0, concreteMat);
      d.updateMatrixWorld(); const f = new THREE.Vector3(0, r * 0.9, 0).applyMatrix4(d.matrixWorld), ls = [];
      for (let k = 0; k < 4; k++) { const e = new THREE.Vector3(Math.cos(k * 1.57) * r * 0.9, (r * 0.81) / (4 * 0.45), Math.sin(k * 1.57) * r * 0.9).applyMatrix4(d.matrixWorld); ls.push(e, f); }
      lines(ls, P.line); redPts.push(f.x, f.y + 2, f.z);
    }
    if (o.type === 'laser') { // a guide-star laser: a thin beam from the plateau into the sky, seen from far off
      const gy = groundAt(o.i, o.lat), p = roadPoint(o.i, o.lat, 0), L = 9000;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, L, 6, 1, true), laserMat); m.position.set(p.x, gy + L / 2 * Math.cos(0.35), p.z + L / 2 * Math.sin(0.35)); m.rotation.x = 0.35; grp.add(m);
      lightPts.push(p.x, gy + 3, p.z);
    }
    if (o.type === 'stayed') { // cable-stayed bridge: two tall pylons, fans of stays to both edges of the deck
      const L = o.i1 - o.i0, pyl = [o.i0 + Math.round(L * 0.3), o.i0 + Math.round(L * 0.7)], HT = 110, seg = [];
      for (const i of pyl) {
        const sg = tr.segs[i], top = roadPoint(i, 0, HT);
        for (const u of [-W - 5, W + 5]) { const b = roadPoint(i, u, 0); seg.push(new THREE.Vector3(b.x, -5, b.z), b, b, top); boxAt(b.x, (b.y - 5) / 2, b.z, 5, b.y + 5, 5, -sg.h, concreteMat); barAt(b, top, 3.2); }
        barAt(top, roadPoint(i, 0, HT + 18), 3.2);
        redPts.push(top.x, top.y + 3, top.z);
        for (let d = 8; d <= Math.round(L * 0.3); d += 6) for (const sgn of [-1, 1]) { const j = i + sgn * d; if (j < o.i0 - 30 || j > o.i1 + 30) continue;
          for (const u of [-W - 1, W + 1]) { const q = roadPoint(j, u, 1.2), a = roadPoint(i, u * 0.1, HT * (0.7 + 0.3 * (1 - d / (L * 0.3)))); seg.push(a, q); } }
        for (const hh of [HT * 0.45]) { const a = roadPoint(i, -W - 5, hh), b = roadPoint(i, W + 5, hh); seg.push(a, b); }
      }
      lines(seg, P.line);
      for (let i = o.i0; i <= o.i1; i += 6) for (const u of [-W - 1, W + 1]) { const p = roadPoint(i, u, 2.5); lightPts.push(p.x, p.y, p.z); }
      for (let i = o.i0 + 10; i < o.i1 - 10; i += 30) for (const u of [-W + 2, W - 2]) { const p = roadPoint(i, u, 0); boxAt(p.x, (p.y - 3) / 2 - 5, p.z, 3, p.y + 7, 3, -tr.segs[i].h); }
    }
    if (o.type === 'crane') { // gantry crane over the quay road: you drive between its legs; the boom reaches out over the water
      const s2 = Math.sign(o.lat) || 1, sg = tr.segs[o.i], H = 40, seg = [];
      for (const i of [o.i, o.i + 5]) for (const u of [-W - 5, W + 5]) { const b = roadPoint(i, u, 0); boxAt(b.x, b.y + H / 2 - 1, b.z, 1.8, H + 2, 1.8, -tr.segs[i].h, craneMat); seg.push(b, roadPoint(i, u, H)); }
      for (const i of [o.i, o.i + 5]) seg.push(roadPoint(i, -W - 5, H), roadPoint(i, W + 5, H));
      const mid = o.i + 2.5 | 0, b0 = roadPoint(mid, -s2 * 30, H + 4), b1 = roadPoint(mid, s2 * 85, H + 4), apex = roadPoint(mid, 0, H + 22);
      const boom = new THREE.Mesh(new THREE.BoxGeometry(115, 3, 4), craneMat); boom.position.copy(roadPoint(mid, s2 * 27.5, H + 4)); boom.rotation.y = -sg.h; boom.userData.overRoad = true; grp.add(boom);
      seg.push(b0, b1, b0, apex, apex, b1, apex, roadPoint(mid, -s2 * (W + 5), H));
      for (let u = -30; u <= 85; u += 10) seg.push(roadPoint(mid, s2 * u, H + 2.5), roadPoint(mid, s2 * (u + 5), H + 5.5));
      lines(seg, P.line); redPts.push(apex.x, apex.y + 2, apex.z, b1.x, b1.y + 2, b1.z);
      const cab = roadPoint(mid, s2 * 20, H + 1); lightPts.push(cab.x, cab.y, cab.z);
    }
    if (o.type === 'lighthouse') { // at the harbour mouth, a sweeping beam
      const p = roadPoint(o.i, o.lat, 0), H = 46;
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 6, H, 16), domeMat); tw.position.set(p.x, H / 2, p.z); grp.add(tw);
      boxAt(p.x, 2, p.z, 24, 8, 24, 0, concreteMat);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(40, 900, 24, 1, true).translate(0, 450, 0).rotateZ(-Math.PI / 2), laserMat2); beam.position.set(p.x, H + 1, p.z); beam.userData.spin = 0.9; beam.userData.overRoad = true; grp.add(beam); // light sweeping over the road, as meant
      lightPts.push(p.x, H + 1, p.z);
    }
    // ---- desert route set pieces ----
    if (o.type === 'powerline') { // a line of pylons across the salt, cables sagging between them, red lights on top
      const H = 34, seg = [], tops = [];
      for (let i = o.i0; i <= o.i1; i += 50) {
        const gy = groundAt(i, o.lat), sg = tr.segs[i], b = roadPoint(i, o.lat, 0), ch = Math.cos(sg.h), sh = Math.sin(sg.h);
        const P0 = (u, y) => new THREE.Vector3(b.x + ch * u, gy + y, b.z + sh * u);
        seg.push(P0(-4, 0), P0(-1, H), P0(4, 0), P0(1, H), P0(-1, H), P0(1, H), P0(-6, H - 6), P0(6, H - 6), P0(-3, H * 0.45), P0(3, H * 0.45), P0(-4, 0), P0(3, H * 0.45), P0(4, 0), P0(-3, H * 0.45));
        tops.push([P0(-6, H - 6), P0(6, H - 6), P0(0, H)]); const r = P0(0, H + 1); redPts.push(r.x, r.y, r.z);
      }
      for (let k = 1; k < tops.length; k++) for (let c = 0; c < 3; c++) {
        const a = tops[k - 1][c], b = tops[k][c]; let prev = a;
        for (let q = 1; q <= 8; q++) { const t = q / 8, p = a.clone().lerp(b, t); p.y -= 4 * Math.sin(Math.PI * t); seg.push(prev, p); prev = p; }
      }
      lines(seg, P.line);
    }
    if (o.type === 'rocket') { // a rocket on its pad: white body and boosters, a lattice service tower, floodlight beams
      const gy = groundAt(o.i, o.lat), p = roadPoint(o.i, o.lat, 0), H = o.h, R = H * 0.05, seg = [];
      boxAt(p.x, gy + 2, p.z, H * 0.7, 4, H * 0.7, 0, concreteMat);
      // lap events (b22): on the second lap the first rocket lifts off as you pass; from the third its pad is empty
      // and the second one goes
      const nth = sc.objs.filter((q) => q.type === 'rocket').indexOf(o), goes = (sc.lap === 1 && nth === 0) || (sc.lap >= 2 && nth === 1), gone = sc.lap >= 2 && nth === 0;
      const rk = new THREE.Group(); if (!gone) grp.add(rk);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H * 0.8, 16), domeMat); body.position.set(p.x, gy + 4 + H * 0.4, p.z); rk.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(R, H * 0.2, 16), domeMat); nose.position.set(p.x, gy + 4 + H * 0.9, p.z); rk.add(nose);
      for (const s of [-1, 1]) { const bo = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.5, R * 0.5, H * 0.5, 12), domeMat); bo.position.set(p.x + s * R * 1.5, gy + 4 + H * 0.25, p.z); rk.add(bo);
        const bn = new THREE.Mesh(new THREE.ConeGeometry(R * 0.5, H * 0.08, 12), domeMat); bn.position.set(p.x + s * R * 1.5, gy + 4 + H * 0.54, p.z); rk.add(bn); }
      if (goes) {
        const flame = new THREE.Mesh(new THREE.ConeGeometry(R * 1.6, H * 0.5, 16, 1, true).rotateX(Math.PI).translate(0, -H * 0.25, 0), flameMat); flame.position.set(p.x, gy + 4, p.z); flame.scale.setScalar(0.01); rk.add(flame);
        const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([p.x, gy + 2, p.z], 3)); const glow = new THREE.Points(fg, glowMat(new THREE.Color('#ffc070'), 260)); glow.material.opacity = 0; rk.add(glow);
        const trail = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.4, R * 2.4, 1, 16, 1, true).translate(0, 0.5, 0), smokeMat); trail.position.set(p.x, gy + 4, p.z); trail.scale.set(1, 0.01, 1); grp.add(trail);
        launchers.push({ grp, rk, flame, glow, trail, i: o.i, t: -1 });
      }
      const tx = p.x, tz = p.z + R * 3.2, TW = R * 1.6, TH = H * 1.08;
      for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) seg.push(new THREE.Vector3(tx + dx * TW, gy, tz + dz * TW), new THREE.Vector3(tx + dx * TW, gy + TH, tz + dz * TW));
      for (let y = 0; y <= TH; y += TH / 12) {
        const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dz]) => new THREE.Vector3(tx + dx * TW, gy + y, tz + dz * TW));
        for (let k = 0; k < 4; k++) seg.push(c[k], c[(k + 1) % 4]);
        if (y < TH) seg.push(c[0], new THREE.Vector3(tx + TW, gy + y + TH / 12, tz - TW));
      }
      for (const y of [H * 0.35, H * 0.7]) seg.push(new THREE.Vector3(tx, gy + y, tz - TW), new THREE.Vector3(p.x, gy + y, p.z + R));
      lines(seg, P.line); redPts.push(tx, gy + TH + 2, tz);
      for (let k = 0; k < 3; k++) { // floodlights from the apron onto the rocket
        const a = (k / 3) * Math.PI * 2 + 0.5, fx = p.x + Math.cos(a) * H * 0.55, fz = p.z + Math.sin(a) * H * 0.55, from = new THREE.Vector3(fx, gy + 3, fz), to = new THREE.Vector3(p.x, gy + H * 0.55, p.z);
        const L = from.distanceTo(to) * 1.3, beam = new THREE.Mesh(new THREE.ConeGeometry(H * 0.18, L, 16, 1, true).translate(0, -L / 2, 0), laserMat2);
        beam.position.copy(from); beam.lookAt(to); beam.rotateX(-Math.PI / 2); grp.add(beam); lightPts.push(fx, gy + 3, fz);
      }
    }
    // ---- sky route set pieces ----
    if (o.type === 'skyway') { // the elevated road's pillars, down into the cloud or to the ground, and lights along its edge
      gridSync(); const pil = [];
      for (let i = o.i0; i < o.i1; i += 24) { const p = roadPoint(i, 0, 0), sg = tr.segs[i]; if (roadNear(p.x, p.z, i).cap < sg.y || sg.y < 8) continue; pil.push([p, sg.h]); }
      const col1 = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), concreteMat, pil.length), cap1 = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), concreteMat, pil.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
      pil.forEach(([p, h], k) => { q4.setFromAxisAngle(up, -h); const H = p.y - 6 + 5;
        col1.setMatrixAt(k, m4.compose(new THREE.Vector3(p.x, H / 2 - 5, p.z), q4, new THREE.Vector3(6, H, 5))); cap1.setMatrixAt(k, m4.compose(new THREE.Vector3(p.x, p.y - 5, p.z), q4, new THREE.Vector3(2 * W - 2, 3, 5))); });
      grp.add(col1, cap1);
      if (!sc.lamps) for (let i = o.i0; i < o.i1; i += 8) for (const u of [-W - 0.6, W + 0.6]) { const p = roadPoint(i, u, 1.5); lightPts.push(p.x, p.y, p.z); }
    }
    if (o.type === 'spire' || o.type === 'station') { // the tower a sweep turns around: at the centre of the bend
      const m = tr.segs[(o.i0 + o.i1) >> 1], R = 1 / Math.max(1e-4, Math.abs(m.kappa)), s = Math.sign(m.kappa), cx = m.px + Math.cos(m.h) * s * R, cz = m.pz + Math.sin(m.h) * s * R, seg = [];
      const ring = (r, y, n = 48) => { for (let q = 0; q < n; q++) { const a0 = (q / n) * Math.PI * 2, a1 = ((q + 1) / n) * Math.PI * 2; seg.push(new THREE.Vector3(cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r), new THREE.Vector3(cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r)); } };
      // struts from the tower out to the road
      const strut = (r, k) => { for (let i = o.i0 + 30; i < o.i1 - 30; i += k) { const p = roadPoint(i, 0, -5), d = Math.hypot(p.x - cx, p.z - cz); if (d > R * 1.25) continue; const a = new THREE.Vector3(lerp(cx, p.x, r / d), p.y - 26, lerp(cz, p.z, r / d)); barAt(a, p, 3); seg.push(a, p); } };
      if (o.type === 'spire') {
        const r = R * 0.72, H = 330 + 130 * hash(o.i0), n = 10;
        for (const [ra, rb, y0, y1] of [[r * 1.1, r, 0, H * 0.62], [r * 0.72, r * 0.66, H * 0.62, H * 0.86], [r * 0.4, r * 0.2, H * 0.86, H]]) {
          const im = new THREE.InstancedMesh(part(new THREE.CylinderGeometry(rb, ra, y1 - y0, n).translate(0, (y0 + y1) / 2, 0), 0, 1), skyBuildMat.climb, 1); im.setMatrixAt(0, new THREE.Matrix4().makeTranslation(cx, 0, cz)); grp.add(im);
          ring(rb + 1, y1, n); ring(ra + 1, y0 + 2, n);
        }
        for (let y = 40; y < H * 0.6; y += 40) ring(lerp(r * 1.1, r, y / (H * 0.62)) + 1.5, y, n);
        seg.push(new THREE.Vector3(cx, H, cz), new THREE.Vector3(cx, H + 70, cz)); redPts.push(cx, H + 71, cz); strut(r, 24);
      } else {
        // the elevator's foot: a waisted tower out of the cloud, three great rings held around it, the line rising from its tip
        const k = clamp(R / 400, 1, 1.7), y = m.y, prof = [[95, -y], [58, -60], [40, 30], [52, 80], [30, 150], [9, 260], [2, 330]].map(([a, b]) => new THREE.Vector2(a * k, b < -y + 1 ? b : b * k));
        const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 12), facet(0x232c46)); body.position.set(cx, y, cz); grp.add(body);
        for (let q = 0; q < 12; q++) { const a = (q / 12) * Math.PI * 2; for (let j = 1; j < prof.length; j++) seg.push(new THREE.Vector3(cx + Math.sin(a) * prof[j - 1].x * 1.01, y + prof[j - 1].y, cz + Math.cos(a) * prof[j - 1].x * 1.01), new THREE.Vector3(cx + Math.sin(a) * prof[j].x * 1.01, y + prof[j].y, cz + Math.cos(a) * prof[j].x * 1.01)); }
        for (const [r, dy, w] of [[310, -16, 16], [225, 66, 13], [140, 146, 10]]) {
          const d = new THREE.Mesh(new THREE.CylinderGeometry(r * k, r * k * 0.97, w, 64, 1, true), facet(0x3a4668)), t = new THREE.Mesh(new THREE.RingGeometry((r - w * 2) * k, r * k, 64).rotateX(-Math.PI / 2), facet(0x2a3454));
          d.position.set(cx, y + dy * k, cz); t.position.set(cx, y + dy * k + w / 2, cz); grp.add(d, t); ring(r * k + 1, y + dy * k + w / 2, 64); ring(r * k * 0.97 + 1, y + dy * k - w / 2, 64);
          for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; barAt(new THREE.Vector3(cx + Math.cos(a) * 34 * k, y + dy * k - 8, cz + Math.sin(a) * 34 * k), new THREE.Vector3(cx + Math.cos(a) * (r - w) * k, y + dy * k, cz + Math.sin(a) * (r - w) * k), 3.4); }
          for (let q = 0; q < 40; q++) { const a = (q / 40) * Math.PI * 2; lightPts.push(cx + Math.cos(a) * (r * k + 2), y + dy * k, cz + Math.sin(a) * (r * k + 2)); }
        }
        strut(Math.min(296 * k, R * 0.8), 24);
        // hoops of light over the road, on the straight and around the turn
        for (let i = o.i0 - 200; i < o.i1; i += 40) { const c = roadPoint(i, 0, 5), h = tr.segs[i].h, HR = 33, at = (a, r) => new THREE.Vector3(c.x + Math.cos(h) * Math.cos(a) * r, c.y + Math.sin(a) * r, c.z + Math.sin(h) * Math.cos(a) * r);
          for (const r of [HR, HR + 2.5]) for (let q = 0; q < 40; q++) seg.push(at(q / 40 * Math.PI * 2, r), at((q + 1) / 40 * Math.PI * 2, r));
          for (let q = 0; q < 12; q++) { const p = at(q / 12 * Math.PI * 2, HR + 1.2); lightPts.push(p.x, p.y, p.z); } }
        // the line, in a group of its own: always drawn after the clouds, so it shines through them
        const pos = [], ax = [], idx = [], n = 80; for (let q = 0; q <= n; q++) { const yy = Math.pow(q / n, 1.6) * TETHER_H; for (const x of [-1, 1]) { pos.push(0, yy, 0); ax.push(x); } if (q) { const b = q * 2; idx.push(b - 2, b, b - 1, b - 1, b, b + 1); } }
        const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('aX', new THREE.Float32BufferAttribute(ax, 1)); tg.setIndex(idx);
        const line = new THREE.Mesh(tg, tetherMat); line.frustumCulled = false; const lgp = new THREE.Group(); lgp.renderOrder = 2; lgp.position.set(cx, y + 326 * k, cz); lgp.userData.cars = 1 + 1.5 * Math.min(2, sc.lap); lgp.add(line); grp.add(lgp);
      }
      lines(seg, P.line);
    }
    if (o.type === 'isle') { // a floating island: a rock hanging point down, a green top with a grove and lit houses, now and then a fall that ends in the air
      const sg = tr.segs[o.i], s = Math.sign(o.lat), rad = o.rad, ch = Math.cos(sg.h), sh = Math.sin(sg.h); let off = Math.max(Math.abs(o.lat), rad + W + 22), ok = false, x, z; gridSync();
      for (let t = 0; t < 10 && !ok; t++, off += 45) { x = sg.px + ch * s * off; z = sg.pz + sh * s * off; ok = roadNear(x, z, o.i, -1).d > rad * 1.12 + W + 12; }
      if (!ok) continue;
      const y = sg.y + o.dy, n = 11, seg = [], pos = [], cl = [], tone = (c, k) => { const q = c.clone().multiplyScalar(k); cl.push(q.r, q.g, q.b); }, rim = [], midr = [], R = (k, a) => rad * (0.82 + 0.3 * hash(o.i * 31 + k * 7 + a));
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; rim.push(new THREE.Vector3(x + Math.cos(a) * R(k, 0), y, z + Math.sin(a) * R(k, 0))); midr.push(new THREE.Vector3(x + Math.cos(a) * R(k, 1) * 0.6, y - rad * (0.45 + 0.25 * hash(o.i + k)), z + Math.sin(a) * R(k, 1) * 0.6)); }
      const tip = new THREE.Vector3(x + rad * 0.1, y - rad * 1.5, z), top = new THREE.Vector3(x, y + rad * 0.1, z), tri = (a, b, c, C2, k) => { pos.push(...a.toArray(), ...b.toArray(), ...c.toArray()); for (let q = 0; q < 3; q++) tone(C2, k); };
      const GR = col('#2f6a58'), RK = col('#3a4a72');
      for (let k = 0; k < n; k++) { const j = (k + 1) % n, f = 0.6 + 0.4 * hash(o.i * 3 + k); tri(top, rim[k], rim[j], GR, 0.8 + 0.4 * hash(o.i * 9 + k)); tri(rim[k], rim[j], midr[k], RK, f); tri(rim[j], midr[j], midr[k], RK, f * 0.85); tri(midr[k], midr[j], tip, RK, f * 0.6); seg.push(rim[k], rim[j], rim[k], midr[k], midr[k], tip); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); grp.add(new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
      lines(seg, P.line.clone().multiplyScalar(0.6));
      const nT = Math.round(rad / 4), trees = new THREE.InstancedMesh(new THREE.ConeGeometry(3, 12, 6).translate(0, 6, 0), facet(0x1c4a44), nT), m4 = new THREE.Matrix4();
      for (let k = 0; k < nT; k++) { const a = hash(o.i * 11 + k) * 6.28, r = Math.sqrt(hash(o.i * 13 + k)) * rad * 0.68, f = 0.7 + hash(o.i * 17 + k) * 0.9; trees.setMatrixAt(k, m4.compose(new THREE.Vector3(x + Math.cos(a) * r, y, z + Math.sin(a) * r), new THREE.Quaternion(), new THREE.Vector3(f, f, f))); }
      grp.add(trees);
      if (hash(o.i * 19) < 0.6) { const r = rad * 0.2, d = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), facet(0xd8e6c8)); d.position.set(x, y + rad * 0.06, z); grp.add(d); lightPts.push(x, y + r + 4, z); }
      if (rad > 38 && off > 190) { // the fall leaves the rim that faces the road
        const H = rad * 2.2, w = rad * 0.24, th = Math.atan2(sg.px - x, sg.pz - z), fg = new THREE.Group(); fg.position.set(x + Math.sin(th) * rad * 0.86, y - H, z + Math.cos(th) * rad * 0.86); fg.rotation.y = th; grp.add(fg);
        for (const [L, dz] of [[0, 0], [1, 1.5], [2, 3]]) { const geo = new THREE.PlaneGeometry(w, H, 4, 10), q = geo.attributes.position; for (let v = 0; v < q.count; v++) { const yy = q.getY(v) + H / 2, u = Math.max(0, 1 - yy / H); q.setXYZ(v, q.getX(v) * (1 + 0.4 * u), yy, dz + 9 * Math.sqrt(u)); }
          geo.setAttribute('aL', new THREE.Float32BufferAttribute(new Float32Array(q.count).fill(L), 1)); fg.add(new THREE.Mesh(geo, fallMat)); }
      }
    }
    if (o.type === 'halo') { // a bridge hung from high arches that span it from side to side, their feet down in the cloud
      const seg = [], HT = 105, WD = 62, NS = 20, pt = (i, t) => roadPoint(i, WD * t, HT * (1 - t * t) - 22 * t * t);
      for (let i = o.i0 + 30, q = 0; i < o.i1 - 10; i += 60, q++) {
        for (let k = 0; k < NS; k++) { const a = pt(i, -1 + 2 * k / NS), b = pt(i, -1 + 2 * (k + 1) / NS); barAt(a, b, 3.4); seg.push(a, b); lightPts.push(b.x, b.y + 2, b.z); }
        for (const t of [-1, 1]) { const a = pt(i, t); boxAt(a.x, (a.y - 5) / 2, a.z, 4, a.y + 5, 4, -tr.segs[i].h, concreteMat); }
        for (let d = 4; d <= 28; d += 4) for (const s of [-1, 1]) for (const e of [-1, 1]) seg.push(pt(i, e * (0.62 - 0.5 * d / 28)), roadPoint(i + s * d, e * (W + 0.8), 1.1));
        const top = pt(i, 0); redPts.push(top.x, top.y + 5, top.z);
      }
      for (let i = o.i0; i < o.i1; i += 4) { seg.push(roadPoint(i, -W, -3), roadPoint(i + 4, W, -3), roadPoint(i, W, -3), roadPoint(i + 4, -W, -3)); }
      lines(seg, P.line);
    }
    if (o.type === 'megatower') {
      const sg = tr.segs[o.i], p = roadPoint(o.i, o.lat, 0);
      const geo = new THREE.CylinderGeometry(16, 46, o.h, 6, 1).translate(0, o.h / 2, 0);
      const im = new THREE.InstancedMesh(geo, buildingMat, 1); im.setMatrixAt(0, new THREE.Matrix4().makeTranslation(p.x, 0, p.z)); grp.add(im);
      const bands = [];
      for (let k = 1; k < 9; k++) { const hh = (o.h * k) / 9, r = lerp(46, 16, hh / o.h) + 1; for (let q = 0; q < 6; q++) { const a0 = (q / 6) * Math.PI * 2, a1 = ((q + 1) / 6) * Math.PI * 2; bands.push(new THREE.Vector3(p.x + Math.cos(a0) * r, hh, p.z + Math.sin(a0) * r), new THREE.Vector3(p.x + Math.cos(a1) * r, hh, p.z + Math.sin(a1) * r)); } }
      bands.push(new THREE.Vector3(p.x, o.h, p.z), new THREE.Vector3(p.x, o.h + 120, p.z));
      lines(bands, CLASS_COL[2]);
      redPts.push(p.x, o.h + 120, p.z);
    }
  }
  if (lightPts.length) { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(lightPts, 3)); grp.add(new THREE.Points(gg, glowMat(P.lamp, 4))); }
  if (redPts.length) { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(redPts, 3)); const m = new THREE.Points(gg, glowMat(new THREE.Color('#ff3355'), 16)); m.userData.blink = true; grp.add(m); }
  if (bars.length) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), concreteMat, bars.length), d = new THREE.Object3D();
    bars.forEach(([a, b, w], k) => { d.position.copy(a).add(b).multiplyScalar(0.5); d.lookAt(b); d.scale.set(w, w, a.distanceTo(b)); d.updateMatrix(); im.setMatrixAt(k, d.matrix); }); grp.add(im);
  }
  if (sc.sky) grp.userData.y = tr.segs[(sc.start + sc.end) >> 1].y;
  scene.add(grp);
  return grp;
}

function disposeGroup(grp) {
  scene.remove(grp);
  grp.traverse((o) => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material && !o.material.userData.keep && o.material !== roadMat && o.material !== wallMat && o.material !== darkMat && o.material !== terrMat && o.material !== lineMat && o.material !== buildingMat && o.material !== fallMat && o.material !== poolMat && o.material !== sprayMat && o.material !== rockMat && o.material !== padMat && o.material !== padGlow && o.material !== tetherMat) o.material.dispose(); });
}
function updateWorld(s, budget) {
  const ci = Math.floor(s / SEG / CH);
  const maxC = Math.floor(Math.min(tr.segs.length - 2, (s + C.AHEAD - 600) / SEG) / CH);
  for (const [c, grp] of chunks) if (c < ci - 2 || c > maxC) { disposeGroup(grp); chunks.delete(c); }
  for (let c = Math.max(0, ci - 2); c <= maxC && budget > 0; c++) if (!chunks.has(c)) { chunks.set(c, buildChunk(c)); budget--; }
  if (isSky()) S.ensure(tr, s + 26000); // the elevator's line is seen from the start of the course
  for (const sc of tr.scenes) {
    const lift = sc.kind === 'elevator', near = sc.start * SEG < s + (lift ? 25000 : C.AHEAD) && sc.end * SEG > s - (lift ? 7000 : 1500);
    if (near && !sceneObjs.has(sc.idx)) sceneObjs.set(sc.idx, buildScene(sc));
    if (!near && sceneObjs.has(sc.idx)) { disposeGroup(sceneObjs.get(sc.idx)); sceneObjs.delete(sc.idx); }
  }
}
function resetWorld() {
  for (const grp of chunks.values()) disposeGroup(grp); chunks.clear();
  for (const grp of sceneObjs.values()) disposeGroup(grp); sceneObjs.clear();
}

// ---------------- ship, equaliser ----------------
// The camera is always behind, so the ship is designed from the back: a faceted wedge (lit side and shade side
// as flat tones), two engine pods with glowing nozzles, edges in the class colour (the road's colour), white
// wingtip lights. The engines tell the state: brighter and whiter on a pad's boost, the outer one brighter in
// a drift, red for a moment after a hit.
const ship = new THREE.Group(), SHIP = {};
{
  const V = (x, y, z) => [x, y, z];
  const N = V(0, 0.32, -3.4), S2 = V(0, 0.62, 0.55), Lt = V(-2.3, 0.06, 1.0), Rt = V(2.3, 0.06, 1.0), Lr = V(-1.0, 0.46, 1.2), Rr = V(1.0, 0.46, 1.2);
  const Bl = V(-1.35, -0.14, 1.12), Br = V(1.35, -0.14, 1.12);
  const pos = [], cols = [], cc = new THREE.Color();
  const tri = (a, b, c, hex) => { pos.push(...a, ...b, ...c); cc.set(hex); for (let k = 0; k < 3; k++) cols.push(cc.r, cc.g, cc.b); };
  tri(N, S2, Lr, 0xd6dee9); tri(N, Lr, Lt, 0xb8c3d2); // left: shade side
  tri(N, Rr, S2, 0xf7f9fc); tri(N, Rt, Rr, 0xe2e8f1); // right: lit side
  tri(S2, Rr, Lr, 0xc2ccda); tri(Lr, Bl, Lt, 0x5a6476); tri(Rr, Rt, Br, 0x5a6476); tri(Lr, Rr, Br, 0x3a4252); tri(Lr, Br, Bl, 0x3a4252); // the back: a light rear deck over darker tail faces
  tri(N, Lt, Bl, 0x10141b); tri(N, Br, Rt, 0x10141b); tri(N, Bl, Br, 0x0c0f15); // belly
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  ship.add(new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  // canopy: dark glass on the spine with a bright rim
  const c0 = V(0, 0.52, -1.9), c1 = V(-0.42, 0.56, 0.05), c2 = V(0.42, 0.56, 0.05), c3 = V(0, 0.8, -0.25), cp = [];
  for (const [a, b, c] of [[c0, c1, c3], [c0, c3, c2], [c1, c2, c3]]) cp.push(...a, ...b, ...c);
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
  ship.add(new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: 0x162438, side: THREE.DoubleSide })));
  // engine pods and nozzles
  for (const x of [-1.0, 1.0]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 1.7, 10).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a4252 })); pod.position.set(x, 0.25, 0.5); ship.add(pod);
  }
  SHIP.nozMat = new THREE.MeshBasicMaterial({ color: 0x7ff4ff, side: THREE.DoubleSide });
  for (const x of [-1.0, 1.0]) { const nz = new THREE.Mesh(new THREE.CircleGeometry(0.27, 12), SHIP.nozMat); nz.position.set(x, 0.25, 1.36); ship.add(nz); }
  // edges in the class colour
  const e = [N, Lt, N, Rt, Lt, Lr, Rt, Rr, N, S2, Lt, Bl, Rt, Br, Lr, S2, Rr, S2, c0, c3, c3, c1, c3, c2].flat();
  const eg2 = new THREE.BufferGeometry(); eg2.setAttribute('position', new THREE.Float32BufferAttribute(e, 3));
  SHIP.edgeMat = new THREE.LineBasicMaterial({ color: 0x2be0ff }); ship.add(new THREE.LineSegments(eg2, SHIP.edgeMat));
  // wingtip lights
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([...Lt, ...Rt], 3));
  ship.add(new THREE.Points(wg, glowMat(new THREE.Color('#ffffff'), 0.9)));
  // engine glows, one each so they can differ
  SHIP.eng = [-1.0, 1.0].map((x) => { const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute([x, 0.25, 1.45], 3)); const p = new THREE.Points(g2, glowMat(new THREE.Color('#7ff4ff'), 2.2)); ship.add(p); return p; });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.5), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.62; sh.scale.set(0.8, 0.8, 1); ship.add(sh);
}
// taking a pad: a white ring bursts outward on the road under the ship and fades (0.35 s)
const padBurst = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
padBurst.userData.t = 1; roadFx.add(padBurst);
function updatePadBurst(dt) {
  const b = padBurst.userData; b.t = Math.min(1, b.t + dt / 0.35);
  padBurst.visible = b.t < 1; if (!padBurst.visible) return;
  padBurst.position.set(ship.position.x, ship.position.y - 0.6, ship.position.z); const s = 2.5 + 9 * b.t; padBurst.scale.set(s, 1, s * 1.6);
  const m = ship.matrixWorld.elements; padBurst.rotation.y = Math.atan2(m[8], m[10]); // the ship's heading padBurst.material.opacity = (1 - b.t) * 0.9;
}
const ENG_COL = new THREE.Color('#7ff4ff'), ENG_HOT = new THREE.Color('#f4fbff'), ENG_HIT = new THREE.Color('#ff3355');
function updateShipLook() {
  SHIP.edgeMat.color.copy(U.colNew.value);
  const hot = Math.min(1, st.boost * 4.5), dr = st.drift || 0;
  for (let k = 0; k < 2; k++) {
    const outer = dr && (k === 0 ? dr > 0 : dr < 0) ? 1 : 0, m = SHIP.eng[k].material; // drifting right swings the tail left: the left engine is outside
    m.color.copy(ENG_COL).lerp(ENG_HOT, hot).lerp(ENG_HIT, Math.min(1, hitFlash * 1.2));
    m.size = (1.3 + hot * 1.8 + outer * 0.8 + Math.random() * 0.25) * (mode === 'dead' ? Math.max(0, coastV / coastV0 * 1.2 - 0.2) : 1);
  }
  SHIP.nozMat.color.copy(SHIP.eng[0].material.color);
}
scene.add(ship);
// drift trail: two ribbons of the engines' own light, laid while drifting and fading after
const TRAIL_N = 48, TRAIL_W = 0.28, trail = { pts: [[], []], a: 0 };
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(2 * TRAIL_N * 2 * 3), 3));
trailGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(2 * TRAIL_N * 2 * 3), 3));
{ const idx = []; for (let k = 0; k < 2; k++) for (let j = 0; j < TRAIL_N - 1; j++) { const b = (k * TRAIL_N + j) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } trailGeo.setIndex(idx); }
const trailMesh = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
trailMesh.frustumCulled = false; roadFx.add(trailMesh);
const ENG = [new THREE.Vector3(-1.0, 0.25, 1.3), new THREE.Vector3(1.0, 0.25, 1.3)], TRAIL_COL = new THREE.Color('#7ff4ff');
function updateTrail(dt) {
  trail.a += ((st.drift ? 1 : 0) - trail.a) * (1 - Math.exp(-dt * (st.drift ? 10 : 3)));
  const P = trailGeo.attributes.position.array, Cc = trailGeo.attributes.color.array; P.fill(0); Cc.fill(0);
  for (let k = 0; k < 2; k++) {
    const q = trail.pts[k];
    if (trail.a > 0.02) q.unshift(ship.localToWorld(ENG[k].clone())); else q.length = 0;
    if (q.length > TRAIL_N) q.length = TRAIL_N;
    for (let j = 0; j < q.length; j++) {
      const a = q[Math.max(0, j - 1)], b = q[Math.min(q.length - 1, j + 1)];
      let sx = -(b.z - a.z), sz = b.x - a.x; const l = Math.hypot(sx, sz) || 1; sx /= l; sz /= l; // flat, across the path
      const f = trail.a * (1 - j / TRAIL_N) * 0.8, w = TRAIL_W * (1 - 0.5 * j / TRAIL_N), o = (k * TRAIL_N + j) * 6;
      P[o] = q[j].x + sx * w; P[o + 1] = q[j].y; P[o + 2] = q[j].z + sz * w;
      P[o + 3] = q[j].x - sx * w; P[o + 4] = q[j].y; P[o + 5] = q[j].z - sz * w;
      for (let c = 0; c < 2; c++) { Cc[o + c * 3] = TRAIL_COL.r * f; Cc[o + c * 3 + 1] = TRAIL_COL.g * f; Cc[o + c * 3 + 2] = TRAIL_COL.b * f; }
    }
    // unused tail: collapse onto the last point so no stray triangles show
    for (let j = q.length; j < TRAIL_N && q.length; j++) { const o = (k * TRAIL_N + j) * 6, L = q[q.length - 1]; for (let c = 0; c < 2; c++) { P[o + c * 3] = L.x; P[o + c * 3 + 1] = L.y; P[o + c * 3 + 2] = L.z; } }
  }
  trailGeo.attributes.position.needsUpdate = trailGeo.attributes.color.needsUpdate = true;
}
// wall-slide sparks: warm white points thrown back from the side touching the wall
const SPK = 80, spk = { p: new Float32Array(SPK * 3), v: new Float32Array(SPK * 3), life: new Float32Array(SPK), n: 0 };
const spkGeo = new THREE.BufferGeometry(); spkGeo.setAttribute('position', new THREE.Float32BufferAttribute(spk.p, 3));
const spkMesh = new THREE.Points(spkGeo, new THREE.PointsMaterial({ color: new THREE.Color('#ffd9a0'), size: 0.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
spkMesh.frustumCulled = false; roadFx.add(spkMesh);
function updateSparks(dt) {
  if (st.onWall) for (let k = 0; k < 3; k++) {
    const i = spk.n++ % SPK, side = Math.sign(st.x) || 1;
    const w = ship.localToWorld(new THREE.Vector3(side * 2.1, 0.1, 0.6 + Math.random()));
    spk.p.set([w.x, w.y, w.z], i * 3); spk.life[i] = 0.25 + Math.random() * 0.25;
    spk.v.set([(Math.random() - 0.5) * 6, 2 + Math.random() * 4, (Math.random() - 0.5) * 6], i * 3);
  }
  for (let i = 0; i < SPK; i++) {
    if (spk.life[i] <= 0) { spk.p[i * 3 + 1] = -1e5; continue; }
    spk.life[i] -= dt; spk.v[i * 3 + 1] -= 20 * dt;
    for (let c = 0; c < 3; c++) spk.p[i * 3 + c] += spk.v[i * 3 + c] * dt;
  }
  spkGeo.attributes.position.needsUpdate = true;
}
const EQN = 70;
const eqMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 1, 0.5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }), EQN * 2);
eqMesh.frustumCulled = false; roadFx.add(eqMesh);

// ---------------- audio (same procedural engine, key follows the place) ----------------
const Music = {
  ctx: null, master: null, t: 0, step: -1, key: 0, env: { kick: 0, bass: 0, arp: 0, hat: 0 }, envQ: [], bands: new Float32Array(8),
  init() {
    if (this.ctx) { if (!this.held) this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      // master 0.95 (0.5 before b19, about 5.6 dB quieter) into a limiter so that stacked sounds do not clip
      this.lim = this.ctx.createDynamicsCompressor();
      this.lim.threshold.value = -3; this.lim.knee.value = 2; this.lim.ratio.value = 12; this.lim.attack.value = 0.003; this.lim.release.value = 0.15;
      this.lim.connect(this.ctx.destination);
      this.master = this.ctx.createGain(); this.master.gain.value = 0.95; this.master.connect(this.lim);
      const len = this.ctx.sampleRate * 0.5, b = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = b;
      // music bus, 6 dB under the sound effects so that events read over it (levels: tools/audio.js)
      this.mus = this.ctx.createGain(); this.mus.gain.value = 0.5; this.mus.connect(this.master);
      // echo bus (dub-style delay, darkened in its loop) for stabs and arps
      this.send = this.ctx.createGain(); this.send.gain.value = 1;
      const dl = this.ctx.createDelay(1), fb = this.ctx.createGain(), lp = this.ctx.createBiquadFilter(), wet = this.ctx.createGain();
      dl.delayTime.value = 0.375; fb.gain.value = 0.42; lp.type = 'lowpass'; lp.frequency.value = 1700; wet.gain.value = 0.55;
      this.send.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(this.mus); this.dl = dl;
    } catch (e) { this.ctx = null; }
  },
  osc(type, f, t0, dur, vol, f1, filt, send = 0, q = 6) {
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), gn = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let n = o; if (filt) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filt; fl.Q.value = q; o.connect(fl); n = fl; }
    n.connect(gn); gn.connect(this.out || this.master); if (send && this.send) { const sg = c.createGain(); sg.gain.value = send; gn.connect(sg); sg.connect(this.send); }
    o.start(t0); o.stop(t0 + dur + 0.02);
  },
  // soft pad: two detuned saws through a gentle lowpass, slow attack and release, held for a bar
  pad(freqs, t0, dur, vol, cut) {
    const c = this.ctx; if (!c) return;
    const fl = c.createBiquadFilter(), gn = c.createGain(); fl.type = 'lowpass'; fl.frequency.value = cut; fl.Q.value = 0.7;
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.linearRampToValueAtTime(vol, t0 + dur * 0.3); gn.gain.setTargetAtTime(0.0001, t0 + dur * 0.8, dur * 0.25);
    fl.connect(gn); gn.connect(this.mus || this.master);
    for (const f of freqs) for (const det of [-7, 7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; o.connect(fl); o.start(t0); o.stop(t0 + dur * 1.6); }
  },
  noiseHit(t0, dur, vol, hp) {
    const c = this.ctx; if (!c) return;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain();
    s.buffer = this.noise; f.type = 'highpass'; f.frequency.value = hp;
    gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(gn); gn.connect(this.out || this.master); s.start(t0); s.stop(t0 + dur + 0.02);
  },
  // sequencer: 16 steps a bar, four-bar chord cycle; steps are scheduled on the audio clock a little ahead
  // (frame-rate independent). A scene change takes effect at the next bar; layers come in with the class.
  style: 'coast', next: null, nextT: 0, bar: 0,
  // the equaliser bars pulse when a note sounds, not when it is scheduled (notes are scheduled up to LOOK s ahead)
  hit(k, v, t0) { this.envQ.push([t0, k, v]); },
  update(dt, zone, playing) {
    for (const k in this.env) this.env[k] *= Math.exp(-dt * (k === 'kick' ? 7 : k === 'hat' ? 14 : 5));
    const c = this.ctx;
    if (c && this.envQ.length) { const now = c.currentTime; this.envQ = this.envQ.filter(([t0, k, v]) => (t0 <= now ? (this.env[k] = Math.max(this.env[k], v), false) : true)); }
    if (playing && c) {
      // Scheduled LOOK s ahead (0.12 s before b21): a frame slower than that (a heavy stretch of scenery
      // being built at speed) made notes start late, and the bass, the longest notes, was heard off the beat.
      // Behind by more than a step, the missed steps are skipped on the same grid instead of being played late
      // or the grid restarting (b20-desert s1)
      const sd = 60 / Math.min(160, 122 + zone * 0.9) / 4, LOOK = 0.3;
      if (this.step < 0) this.nextT = c.currentTime + 0.05;
      while (this.nextT < c.currentTime) { this.step = (this.step + 1) % 64; this.nextT += sd; }
      while (this.nextT < c.currentTime + LOOK) { this.step = (this.step + 1) % 64; this.trigger(this.step, zone, this.nextT, sd); this.nextT += sd; }
    } else this.envQ.length = 0;
    const e = this.env, n = this.bands, w = (Math.sin(performance.now() / 90) + 1) * 0.05;
    const v = [e.kick, e.kick * .6 + e.bass * .4, e.bass, e.bass * .5 + e.arp * .5, e.arp, e.arp * .4 + e.hat * .6, e.hat, e.hat * .7];
    for (let i = 0; i < 8; i++) n[i] = Math.min(1, v[i] + w * (i % 3));
  },
  // a scene's style returns each lap with another harmony: lap 1 plays the chord cycle from its second half
  // and the arpeggio backwards, lap 2 a tone higher with the cycle reordered (rhythm and sound stay the scene's)
  lap: 0, nextLap: 0,
  setScene(kind, lap = 0) { this.next = kind; this.nextLap = lap; },
  progOf(style, lap) { const p = STYLES[style].prog, v = lap % 3; return v === 1 ? [p[2], p[3], p[0], p[1]] : v === 2 ? [p[0], p[3], p[2], p[1]] : p; },
  keyOf(style, lap) { return KEYS[style] + (lap % 3 === 2 ? 2 : 0); },
  trigger(st, zone, t0, sd) {
    this.out = this.mus; try { this.voices(st, zone, t0, sd); } finally { this.out = null; }
  },
  voices(st, zone, t0, sd) {
    const s16 = st % 16;
    if (s16 === 0 && this.next) { this.style = this.next; this.lap = this.nextLap; this.key = this.keyOf(this.next, this.lap); this.next = null; }
    const S = STYLES[this.style], bar = (st / 16) | 0, ch = this.progOf(this.style, this.lap)[bar], lvl = Math.min(3, (zone / 5) | 0);
    const hz = (semi, base = 55) => base * Math.pow(2, (this.key + semi) / 12), at = (pat) => pat[s16] !== '.' && pat[s16] !== undefined;
    const open = 380 + lvl * 260 + Math.min(1, zone / 60) * 900; // filters open with the class and the zone
    // drums
    const kick = lvl === 0 && S.kick0 ? S.kick0 : S.kick;
    if (at(kick)) { this.hit('kick', 1, t0); this.osc('sine', 140, t0, 0.3, 0.8, 40); }
    if (lvl >= 1 && at(S.hat)) { this.hit('hat', 1, t0); this.noiseHit(t0, 0.07, 0.1, 7500); }
    if (lvl >= 2 && (s16 === 4 || s16 === 12)) { this.hit('hat', 1, t0); this.noiseHit(t0, 0.18, 0.12, 1400); } // clap
    if (lvl >= 2 && s16 % 2 === 1) this.noiseHit(t0, 0.03, 0.035, 9000); // shaker
    if (lvl >= 3 && s16 % 4 === 2) this.noiseHit(t0, 0.22, 0.06, 6000); // open hat
    if (S.tom && at(S.tom)) this.osc('sine', 98, t0, 0.35, 0.35, 55);
    // bass: x root, o octave, f fifth, of the bar's chord root
    if (at(S.bass)) { const b = S.bass[s16], semi = ch[0] + (b === 'o' ? 12 : b === 'f' ? 7 : 0);
      this.hit('bass', 0.8, t0); this.osc(S.sub ? 'triangle' : 'sawtooth', hz(semi), t0, sd * (S.bassLen || 1.6), S.sub ? 0.4 : 0.2, 0, S.sub ? 0 : open, 0, 4); }
    // pad, held for the bar
    if (s16 === 0 && S.pad) this.pad(ch.map((x) => hz(x, 220)), t0, sd * 16, S.pad * (lvl >= 1 ? 1 : 0.8), 700 + open * 0.6);
    // chord stabs into the echo
    if (S.stab && at(S.stab)) for (const x of ch.slice(0, 4)) this.osc('sawtooth', hz(x, 220), t0, 0.16, 0.035, 0, open + 500, 0.5, 2);
    // arpeggio (from class 1; an octave up and doubled at class 3)
    const arpPat = S.arp && this.lap % 3 === 1 ? [...S.arp].reverse().join('') : S.arp;
    if (lvl >= 1 && arpPat && at(arpPat)) { const i = +arpPat[s16], f = hz(ch[i % ch.length] + 12 * ((i / ch.length) | 0), 440);
      this.hit('arp', 0.9, t0); this.osc(S.arpWave || 'triangle', f, t0, 0.12, 0.05, 0, 3000, 0.35); if (lvl >= 3) this.osc('square', f * 2, t0, 0.06, 0.018, 0, 4000, 0.3); }
  },
  // continuous drift hiss: a band-passed noise loop whose level follows the drift and pitch the speed
  drift(on, v) {
    const c = this.ctx; if (!c) return;
    if (!this.dg) {
      const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
      this.df = c.createBiquadFilter(); this.df.type = 'bandpass'; this.df.Q.value = 2.5;
      this.dg = c.createGain(); this.dg.gain.value = 0;
      s.connect(this.df); this.df.connect(this.dg); this.dg.connect(this.master); s.start();
    }
    this.dg.gain.setTargetAtTime(on * 0.07, c.currentTime, on ? 0.05 : 0.15);
    this.df.frequency.setTargetAtTime(500 + v * 2.5, c.currentTime, 0.1);
  },
  // sound effects in the music's key: tonal effects take their notes from the chord being played (or, for a
  // scene change, the coming scene's first chord) and share the echo; the hit, the scrape and the power-down at the end also use chord tones
  // and briefly ducks the music. Pads in a group climb the chord, one note per pad.
  chord(next) {
    const coming = next && this.next, st = coming ? this.next : this.style, lap = coming ? this.nextLap : this.lap, bar = this.step < 0 || coming ? 0 : ((this.step / 16) | 0);
    return { key: coming ? this.keyOf(st, lap) : this.key, ch: this.progOf(st, lap)[bar] };
  },
  tone(semi, base, key) { return base * Math.pow(2, (key + semi) / 12); },
  duck(depth, rel) {
    if (!this.mus) return; const g = this.mus.gain, t0 = this.ctx.currentTime;
    g.cancelScheduledValues(t0); g.setValueAtTime(g.value, t0); g.linearRampToValueAtTime(0.5 * depth, t0 + 0.02); g.setTargetAtTime(0.5, t0 + 0.08, rel);
  },
  // pause: the whole audio clock stops, so music and loops resume where they were
  hold(on) { this.held = on; if (this.ctx) (on ? this.ctx.suspend() : this.ctx.resume()); },
  fade(sec) { if (!this.mus) return; const g = this.mus.gain, t0 = this.ctx.currentTime; g.cancelScheduledValues(t0); g.setValueAtTime(g.value, t0); g.linearRampToValueAtTime(0, t0 + sec); },
  unfade() { if (!this.mus) return; const g = this.mus.gain, t0 = this.ctx.currentTime; g.cancelScheduledValues(t0); g.setValueAtTime(0.5, t0); },
  padN: 0, padT: -9,
  sfx(type, amt) {
    const c = this.ctx; if (!c) return; const t0 = c.currentTime;
    const { key, ch } = this.chord(type === 'scene'), f = (i, base = 440) => this.tone(ch[i % ch.length] + 12 * Math.floor(i / ch.length), base, key);
    if (type === 'hit') { // a body blow in the key: the chord's root dropping an octave, a falling minor-second pair
      // above it, and only a short low thump of noise (it used to be mostly broadband noise, off the music, b11-hits s1).
      // Louder for a squarer hit (amt = damage / 30)
      const k = 0.45 + 0.55 * Math.min(1, amt ?? 1);
      this.duck(0.35, 0.25); this.noiseHit(t0, 0.08, 0.25 * k, 150);
      this.osc('sine', f(0, 110), t0, 0.35, 0.5 * k, f(0, 55));
      this.osc('triangle', f(2, 220), t0, 0.12, 0.2 * k, 0, 0, 0.35); this.osc('triangle', f(2, 220) * Math.pow(2, -1 / 12), t0 + 0.09, 0.22, 0.18 * k, 0, 0, 0.35);
    }
    if (type === 'pad') { // whoosh up plus the next note of the chord
      this.padN = t0 - this.padT < 1.4 ? this.padN + 1 : 0; this.padT = t0;
      this.osc('sawtooth', f(0, 110), t0, 0.32, 0.1, f(0, 440), 2600, 0.15, 2);
      this.osc('triangle', f(this.padN + 1, 440), t0, 0.22, 0.16, 0, 0, 0.45);
    }
    if (type === 'zone') { this.osc('triangle', f(1), t0, 0.14, 0.16, 0, 0, 0.4); this.osc('triangle', f(2), t0 + 0.07, 0.2, 0.16, 0, 0, 0.4); }
    if (type === 'perfect') { this.osc('sine', f(0, 880), t0, 0.45, 0.16, 0, 0, 0.5); this.osc('sine', f(0, 880) * 2.76, t0, 0.18, 0.03, 0, 0, 0.3); } // bell: root plus an inharmonic partial
    if (type === 'class') { // the music's own chord swells open, with a riser
      for (let i = 0; i < 4; i++) this.osc('sawtooth', f(i, 220), t0, 1.1, 0.05, 0, 0, 0.3);
      this.osc('sawtooth', f(0, 110), t0, 1.0, 0.1, f(0, 880), 4000, 0.2, 3); this.noiseHit(t0, 0.8, 0.08, 2500);
    }
    if (type === 'scene') [0, 1, 2, 4].forEach((n, i) => this.osc('triangle', f(n, 220), t0 + i * 0.11, 0.6, 0.12, 0, 0, 0.5)); // the coming scene's chord, rolled
    if (type === 'drift') { this.noiseHit(t0, 0.22, 0.1, 1800); this.osc('triangle', f(0, 220), t0, 0.2, 0.06, f(0, 110)); } // tail swings out
    if (type === 'cleanDrift') { [0, 1, 2].forEach((n, i) => this.osc('triangle', f(n, 880), t0 + i * 0.05, 0.22, 0.24, 0, 0, 0.45)); this.osc('sawtooth', f(0, 110), t0, 0.4, 0.07, f(0, 330), 2400, 0.2); } // clean exit + boost
    if (type === 'scrape') { this.noiseHit(t0, 0.06, 0.09, 3000); this.osc('triangle', f(4, 880), t0, 0.06, 0.06); } // sliding along the wall: a soft tick on a chord tone
    if (type === 'select' || type === 'count' || type === 'go') { // UI: in the key and on the first chord of the course's opening scene (amt)
      const k = this.keyOf(amt, 0), r = this.progOf(amt, 0)[0][0], hz = (s, b) => this.tone(r + s, b, k);
      if (type === 'select') { this.osc('sine', hz(0, 440), t0, 0.5, 0.12, 0, 0, 0.55); this.osc('sine', hz(7, 440), t0 + 0.06, 0.4, 0.06, 0, 0, 0.55); }
      if (type === 'count') this.osc('triangle', hz(0, 440), t0, 0.16, 0.14, 0, 0, 0.35);
      if (type === 'go') { this.osc('triangle', hz(12, 440), t0, 0.5, 0.16, 0, 0, 0.45); this.osc('sine', hz(0, 110), t0, 0.45, 0.25, hz(0, 55)); }
    }
    if (type === 'dawn') { // the key's major chord swells in over two seconds and rings out, with a high fifth on top
      for (const [x, base, v] of [[0, 110, 0.12], [0, 220, 0.07], [4, 220, 0.06], [7, 220, 0.06], [12, 220, 0.05], [19, 440, 0.03]]) {
        const c = this.ctx, o = c.createOscillator(), gn = c.createGain(), fl = c.createBiquadFilter(); o.type = x === 19 ? 'sine' : 'triangle'; o.frequency.value = this.tone(x, base, key); // semitones over the key's root: a major chord
        fl.type = 'lowpass'; fl.frequency.setValueAtTime(600, t0); fl.frequency.linearRampToValueAtTime(3200, t0 + 3);
        gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v * 2.2, t0 + 2.2); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 9);
        o.connect(fl); fl.connect(gn); gn.connect(this.master); if (this.send) { const sg = c.createGain(); sg.gain.value = 0.4; gn.connect(sg); sg.connect(this.send); } o.start(t0); o.stop(t0 + 9.1);
      }
    }
    if (type === 'dead') { // power-down: the chord's root sinks three octaves as the ship coasts to a stop
      this.osc('sawtooth', f(0, 220), t0, 2.6, 0.16, f(0, 220) / 8, 1400, 0.3); this.osc('sine', f(0, 110), t0, 2.8, 0.3, f(0, 110) / 4); this.noiseHit(t0, 0.3, 0.12, 200);
    }
  },
};
const KEYS = { coast: 0, highland: 5, bridge: -2, city: 3, canyon: -5, lake: 2, dam: -3, pass: 5, plateau: -1, fjord: -4, harbor: 1, salt: 2, dunes: -3, mesa: -5, launch: 0, oasis: 4, rain: -2, climb: 3, garden: 5, elevator: 0, skybridge: -4, cascade: 1 };
// one style per scene: a four-bar chord cycle (semitones from the key) and 16-step patterns
const STYLES = {
  coast: { prog: [[0, 3, 7, 10, 14], [-2, 2, 5, 9], [3, 7, 10, 14], [-4, 0, 3, 7]], // dub techno: off-beat stabs in the echo
    kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: 'x.....x...x.....', stab: '...x.....x....x.', pad: 0.035, sub: true, bassLen: 3 },
  highland: { prog: [[0, 4, 7, 11, 14], [5, 9, 12, 16], [-3, 0, 4, 7], [2, 5, 9, 12]], // airy: half-time start, long pads
    kick0: 'x.......x.......', kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: 'x.......x.....x.', arp: '0.1.2.3.4.3.2.1.', pad: 0.06, sub: true, bassLen: 4 },
  bridge: { prog: [[0, 3, 7, 10], [0, 3, 7, 10], [-2, 2, 5, 9], [-5, -2, 2, 5]], // driving: rolling bass
    kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: '.xo..xo..xo..xo.', arp: '0..2..1..3..2..4', pad: 0.025, bassLen: 1 },
  city: { prog: [[0, 3, 7, 10, 14], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], // syncopated stabs, busy hats
    kick: 'x...x...x...x...', hat: '..x.x.x...x.x.xx', bass: 'x..x..x...x..x..', stab: 'x..x..x...x.....', pad: 0.03, bassLen: 1.2, arpWave: 'square' },
  canyon: { prog: [[0, 3, 7, 12], [1, 5, 8, 12], [0, 3, 7, 12], [-2, 1, 5, 8]], // deep and dark: toms, long sub
    kick: 'x.....x...x.....', hat: '....x.......x...', tom: '..x.....x..x....', bass: 'x.......x.......', arp: '0...2...1...3...', pad: 0.045, sub: true, bassLen: 6 },
  dam: { prog: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9], [-5, -2, 2, 5]], // deep and steady, a stab answering the bass
    kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: 'x...x.o.x...x.o.', stab: '......x.......x.', pad: 0.04, sub: true, bassLen: 1.5 },
  pass: { prog: [[0, 4, 7, 11], [2, 5, 9, 12], [4, 7, 11, 14], [-3, 0, 4, 7]], // airy major sevenths, half-time at first
    kick0: 'x.......x.......', kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: 'x.......x...x...', arp: '0.2.1.3.2.4.3.1.', pad: 0.06, sub: true, bassLen: 3 },
  plateau: { prog: [[0, 5, 7, 12], [-2, 3, 5, 10], [-4, 1, 3, 8], [-5, 0, 2, 7]], // open suspended chords, sparse
    kick0: 'x.......x.......', kick: 'x...x...x...x...', hat: '....x.......x...', bass: 'x.........x.....', arp: '0...1...2...4...', arpWave: 'sine', pad: 0.07, sub: true, bassLen: 5 },
  fjord: { prog: [[0, 3, 7, 10], [3, 7, 10, 14], [-4, 0, 3, 7], [-2, 2, 5, 9]], // rolling, arpeggio-led
    kick: 'x...x...x...x...', hat: '..x...x...x.x.x.', bass: 'x..x..x...x..x..', arp: '0.1.2.3.2.1.0.4.', pad: 0.035, bassLen: 1.2 },
  harbor: { prog: [[0, 4, 7, 10], [5, 9, 12, 15], [2, 5, 9, 12], [7, 11, 14, 17]], // warm, syncopated, dub stabs
    kick: 'x...x...x...x...', hat: '..x...x.x.x...x.', bass: 'x...x..xx...x...', stab: '..x.....x.x.....', pad: 0.03, bassLen: 1, arpWave: 'square' },
  salt: { prog: [[0, 7, 12, 14], [-2, 5, 10, 12], [3, 10, 15, 17], [-5, 2, 7, 9]], // wide open fifths, a slow pulse, room to breathe
    kick0: 'x.......x.......', kick: 'x...x...x...x...', hat: '......x.......x.', bass: 'x.......x.......', arp: '0.......2...1...', arpWave: 'sine', pad: 0.07, sub: true, bassLen: 6 },
  dunes: { prog: [[0, 1, 5, 8], [0, 3, 7, 10], [1, 5, 8, 12], [-2, 1, 5, 8]], // rolling, a flat second: swells of sand
    kick: 'x...x...x...x...', hat: '..x...x...x..xx.', bass: 'x..x..x.x..x..x.', arp: '0.1.2.1.0.1.3.1.', pad: 0.035, bassLen: 1.2 },
  mesa: { prog: [[0, 3, 7, 12], [-2, 1, 5, 10], [-4, 0, 3, 8], [-5, -1, 2, 7]], // dark and heavy: toms off the rock walls
    kick: 'x.....x...x.....', hat: '..x.......x.....', tom: '....x..x.....x..', bass: 'x.....x...x.....', stab: '........x.......', pad: 0.045, sub: true, bassLen: 3 },
  launch: { prog: [[0, 4, 7, 11], [2, 5, 9, 12], [4, 7, 11, 14], [5, 9, 12, 16]], // a climbing cycle, driving: countdown energy
    kick: 'x...x...x...x...', hat: '..x...x...x.x.x.', bass: '.xo..xo..xo..xo.', arp: '0.1.2.3.4.3.2.1.', pad: 0.03, bassLen: 1, arpWave: 'square' }, // off-beat bass (moved onto the beat in b27, back in b32 by the author's choice)
  oasis: { prog: [[0, 4, 7, 9, 14], [5, 9, 12, 14], [-3, 0, 4, 7], [2, 5, 9, 12]], // warm and melodic, a gentle sway
    kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: 'x..x....x..x....', arp: '0.2.4.2.3.1.2.4.', pad: 0.05, sub: true, bassLen: 2 },
  rain: { prog: [[0, 3, 7, 10, 14], [5, 8, 12, 15], [-4, 0, 3, 7, 10], [-2, 2, 5, 9]], // late and wet: minor ninths, stabs left ringing in the echo
    kick: 'x...x...x...x...', hat: '..x..x..x.x...x.', bass: 'x.....x..x......', stab: '....x.....x.....', arp: '3.....1.....2...', pad: 0.045, sub: true, bassLen: 3 },
  climb: { prog: [[0, 3, 7, 10], [2, 5, 9, 12], [3, 7, 10, 14], [5, 8, 12, 15]], // each bar's chord a step higher
    kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: 'x.xo..x.x.xo..x.', arp: '0.1.2.3.1.2.3.4.', pad: 0.03, bassLen: 1 },
  garden: { prog: [[0, 4, 7, 11, 14], [-3, 0, 4, 7, 11], [5, 9, 12, 16], [2, 7, 9, 12]], // out above the clouds: half-time, long major sevenths
    kick0: 'x.......x.......', kick: 'x...x...x...x...', hat: '....x.......x.x.', bass: 'x.........x.....', arp: '0.2.4.3.1.3.4.2.', arpWave: 'sine', pad: 0.07, sub: true, bassLen: 5 },
  elevator: { prog: [[0, 7, 12, 16], [-5, 2, 7, 11], [-3, 4, 9, 12], [-7, 0, 5, 9]], // broad open triads over a steady pulse
    kick: 'x...x...x...x...', hat: '..x...x...x.x.x.', bass: 'x.x.x.x.x.x.x.x.', arp: '0.1.2.3.4.3.2.1.', stab: 'x...............', pad: 0.055, bassLen: 0.9 },
  skybridge: { prog: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], // rolling and high
    kick: 'x...x...x...x...', hat: '..x...x...x...xx', bass: '.xo..xo..xo..xo.', arp: '4.3.2.1.0.1.2.3.', pad: 0.035, bassLen: 1 },
  cascade: { prog: [[0, 4, 7, 9, 14], [2, 5, 9, 12], [-3, 0, 4, 7], [5, 9, 12, 14]], // falling arpeggios, warm
    kick: 'x...x...x...x...', hat: '..x.x.x...x.x.x.', bass: 'x..x..x...x..x..', arp: '4.3.2.0.4.2.1.0.', stab: '......x.......x.', pad: 0.04, sub: true, bassLen: 1.5 },
  lake: { prog: [[0, 4, 7, 9, 14], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]], // melodic plucks
    kick: 'x...x...x...x...', hat: '..x...x...x...x.', bass: 'x...x.f.x...x.o.', arp: '0.2.4.2.1.3.4.3.', pad: 0.04, sub: true, bassLen: 1.5 },
};

// ---------------- input ----------------
const keys = {};
// the airbrake keys; any of them also starts a run from the title and the result screen
const BRAKE_KEYS = ['Space', 'KeyZ', 'KeyX', 'KeyQ', 'KeyE', 'ArrowDown', 'KeyS', 'ShiftLeft', 'ShiftRight'];
addEventListener('keydown', (e) => { keys[e.code] = true; Music.init(); if (keyAction(e.code, e.repeat)) e.preventDefault(); });
// a key's action outside steering and braking (also reached from gamepad buttons); true when the key is used
function keyAction(code, repeat) {
  // fullscreen: F on the title, the result screen and the pause (not mid-run, where a sudden switch would hurt)
  if (code === 'KeyF' && !repeat && (mode === 'title' || mode === 'dead' || uPause)) { toggleFullscreen(); return true; }
  // pause: Esc or P during a run; while paused, Q leaves for the course select and Esc, P or an airbrake key resumes
  if (uPause) {
    if (!repeat && code === 'KeyQ') quitRun();
    else if (!repeat && (code === 'Escape' || code === 'KeyP' || code === 'Enter' || BRAKE_KEYS.includes(code))) setPause(false);
    return true;
  }
  if ((mode === 'run' || mode === 'countdown') && !repeat && (code === 'Escape' || code === 'KeyP')) { setPause(true); return true; }
  if ((BRAKE_KEYS.includes(code) || code === 'Enter') && !repeat && (mode === 'title' || (mode === 'dead' && endT > endKey()))) { startRun(); return true; }
  if (mode === 'title' && !repeat && (code === 'ArrowLeft' || code === 'ArrowRight')) setCourse(course + (code === 'ArrowLeft' ? -1 : 1));
  if (mode === 'dead' && endT > endKey() && code === 'Escape') { mode = 'title'; newState(0); }
  return code.startsWith('Arrow') || code === 'Space';
}
// gamepad (standard mapping): left stick steers in proportion, the d-pad steers like the arrow keys; every face
// button, shoulder and trigger is the airbrake; START starts, pauses and resumes; SELECT leaves a pause or a result
// for the course select. Button presses act on the press only, as keys do
// stick and touch steering: a dead zone, then softer near the centre for small corrections at speed; 1/64 steps
const stickCurve = (x, dead) => { const r = Math.max(0, (Math.abs(x) - dead) / (1 - dead)); return Math.round(Math.sign(x) * Math.pow(Math.min(1, r), 1.5) * 64) / 64; };
const pad = { steer: 0, left: false, right: false, brake: false, prev: [], stickDir: 0 };
const PAD_BRAKE = [0, 1, 2, 3, 4, 5, 6, 7], PAD_DEAD = 0.15;
function pollPad() {
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected) : null;
  if (!gp) { pad.steer = 0; pad.left = pad.right = pad.brake = false; pad.prev = []; return; }
  const down = (i) => { const b = gp.buttons[i]; return !!b && (b.pressed || b.value > 0.4); };
  const now = gp.buttons.map((_, i) => down(i)), hit = (i) => now[i] && !pad.prev[i];
  const x = gp.axes[0] || 0;
  pad.steer = stickCurve(x, PAD_DEAD);
  pad.left = now[14]; pad.right = now[15]; pad.brake = PAD_BRAKE.some((i) => now[i]);
  const press = (code) => { Music.init(); keyAction(code, false); };
  if (PAD_BRAKE.some(hit)) press('Space');
  if (hit(9)) press(uPause ? 'Escape' : mode === 'run' || mode === 'countdown' ? 'KeyP' : 'Enter');
  if (hit(8) && (uPause || mode === 'dead')) press(uPause ? 'KeyQ' : 'Escape');
  if (hit(14)) press('ArrowLeft'); if (hit(15)) press('ArrowRight');
  const dir = x < -0.5 ? -1 : x > 0.5 ? 1 : 0; // the stick picks a course too, once per push
  if (dir && dir !== pad.stickDir && mode === 'title') press(dir < 0 ? 'ArrowLeft' : 'ArrowRight');
  pad.stickDir = dir; pad.prev = now;
}
addEventListener('keyup', (e) => { keys[e.code] = false; });
// touch (b41): a finger on the left part of the screen steers by how far it has moved sideways from where it
// came down (in proportion, the pad's curve); any finger on the right part is the airbrake. The pause button sits
// top right. Coordinates are fractions of the game frame
const touch = { steer: 0, brake: false, id: null, x0: 0, x: 0, y0: 0 };
let touchUI = TOUCH; // touch controls drawn: on a touch screen, or once the screen has been touched
const T_SPLIT = 0.6, T_RANGE = 0.1; // brake zone from 60% across; full steer 10% of the frame's width from the anchor
const T_PAUSE = { x: 0.93, y: 0.29, r: 0.07 }, T_BRAKE = { x: 0.85, y: 0.7 }, T_COURSES = { y: 0.78 };
const hudPt = (tc) => { const r = hud.getBoundingClientRect(); return { x: (tc.clientX - r.left) / r.width, y: (tc.clientY - r.top) / r.height }; };
const inPause = (p) => Math.hypot((p.x - T_PAUSE.x) * 16 / 9, p.y - T_PAUSE.y) < T_PAUSE.r * 1.4;
const onTouch = (e) => {
  Music.init(); touchUI = true; e.preventDefault();
  if (e.type === 'touchstart') {
    const p = hudPt(e.changedTouches[0]);
    if (uPause) { if (p.y > T_COURSES.y - 0.06) quitRun(); else setPause(false); return; }
    if ((mode === 'run' || mode === 'countdown') && inPause(p)) { setPause(true); touch.id = null; touch.steer = 0; touch.brake = false; return; }
    // title: the course band (SELECT COURSE to the best score) and the outer quarters change course, left half
    // back and right half on; anywhere else starts. The band never starts, so a tap on ◀ ▶ cannot begin a run
    if (mode === 'title') { const band = p.y > 0.66 && p.y < 0.87; if (band || p.x < 0.25 || p.x > 0.75) setCourse(course + (p.x < 0.5 ? -1 : 1)); else startRun(); return; }
    if (mode === 'dead') { if (endT > endKey()) { if (p.y > T_COURSES.y - 0.06) { mode = 'title'; newState(0); } else startRun(); } return; }
  }
  let brake = false, steerT = null;
  for (const tc of e.touches) {
    const p = hudPt(tc);
    if (tc.identifier === touch.id) steerT = p; else if (p.x >= T_SPLIT) brake = true;
    else if (touch.id === null && !inPause(p)) { touch.id = tc.identifier; touch.x0 = touch.x = p.x; touch.y0 = p.y; steerT = p; }
  }
  if (!steerT) { touch.id = null; touch.steer = 0; }
  else { // the anchor follows a finger that goes past full steer, so turning back answers at once
    touch.x = steerT.x;
    if (touch.x - touch.x0 > T_RANGE) touch.x0 = touch.x - T_RANGE; else if (touch.x0 - touch.x > T_RANGE) touch.x0 = touch.x + T_RANGE;
    touch.steer = stickCurve((touch.x - touch.x0) / T_RANGE, 0.08);
  }
  touch.brake = brake;
};
['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach((t) => hud.addEventListener(t, onTouch, { passive: false }));
let steerSm = 0;
function readInput(dt) {
  const L = keys.ArrowLeft || keys.KeyA || pad.left, R = keys.ArrowRight || keys.KeyD || pad.right;
  const tgt = (R ? 1 : 0) - (L ? 1 : 0);
  steerSm += Math.sign(tgt - steerSm) * Math.min(Math.abs(tgt - steerSm), dt * 7);
  // the stick is used as it is (no smoothing); with the keys at once, the larger of the two steers
  const an = Math.abs(touch.steer) > Math.abs(pad.steer) ? touch.steer : pad.steer, steer = Math.abs(an) > Math.abs(steerSm) ? an : steerSm;
  // one airbrake on several keys, so either hand can tap it
  return { steer, brake: BRAKE_KEYS.some((k) => keys[k]) || touch.brake || pad.brake };
}

// ---------------- state ----------------
let mode = 'title', st, bot = null, countdown = 0, endT = 0, best = 0, bestDawn = false; // bestDawn: the best run reached the dawn
// the end of a run (b15): out of energy, the ship coasts down along the road, the engines dim and the music fades;
// the result shows after END_SHOW s and takes a key after END_KEY s (the run's rules ended at the moment of death)
// title logo (b26): angular stroke letters drawn in code (no font, so it looks the same on every system), wide
// tracking, over a horizon line whose middle glows in dawn colours. Glyphs: [width, polylines] in a unit-high box
const LOGO_GLYPHS = {
  D: [0.62, [[[0, 0], [0.45, 0], [0.62, 0.17], [0.62, 0.83], [0.45, 1], [0, 1], [0, 0]]]],
  A: [0.62, [[[0, 1], [0, 0.17], [0.17, 0], [0.45, 0], [0.62, 0.17], [0.62, 1]], [[0, 0.56], [0.62, 0.56]]]],
  W: [0.74, [[[0, 0], [0, 1], [0.37, 0.62], [0.74, 1], [0.74, 0]]]],
  N: [0.62, [[[0, 1], [0, 0], [0.62, 1], [0.62, 0]]]],
  L: [0.52, [[[0, 0], [0, 1], [0.52, 1]]]],
  I: [0, [[[0, 0], [0, 1]]]],
  E: [0.56, [[[0.56, 0], [0, 0], [0, 1], [0.56, 1]], [[0, 0.5], [0.42, 0.5]]]],
  ' ': [0.5, []],
};
function drawLogo(cx, top, h) {
  const text = 'DAWN LINE', tr = h * 0.53; let w = -tr; for (const ch of text) w += LOGO_GLYPHS[ch][0] * h + tr;
  g.save(); g.shadowBlur = 0;
  const ly = top + h * 1.7; // the horizon line; its glow sits just above it, clear of the letters
  g.save(); g.translate(cx, ly); g.scale(1, 0.18); const rg = g.createRadialGradient(0, 0, 0, 0, 0, 190);
  rg.addColorStop(0, 'rgba(255,150,90,0.5)'); rg.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 190, Math.PI, 0); g.fill(); g.restore();
  const lg = g.createLinearGradient(cx - 380, 0, cx + 380, 0); lg.addColorStop(0, 'rgba(120,140,255,0)'); lg.addColorStop(0.5, '#ffb27a'); lg.addColorStop(1, 'rgba(120,140,255,0)');
  g.strokeStyle = lg; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 380, ly); g.lineTo(cx + 380, ly); g.stroke();
  g.strokeStyle = '#f4f6ff'; g.lineWidth = Math.max(2, h * 0.05); g.lineCap = 'square'; g.lineJoin = 'miter'; g.miterLimit = 1.6;
  let x = cx - w / 2;
  for (const ch of text) { const [gw, polys] = LOGO_GLYPHS[ch];
    for (const pl of polys) { g.beginPath(); pl.forEach(([u, v], i) => (i ? g.lineTo(x + u * h, top + v * h) : g.moveTo(x + u * h, top + v * h))); g.stroke(); }
    x += gw * h + tr; }
  g.restore();
}
let cdFirst = false, drifted = false, hintOff = false, hintAt = -1; try { drifted = localStorage.getItem('dawnline:drifted') === '1'; } catch (_) {}
function hintFeat() { // the deep corner the hint is for, or null
  if (drifted || mode !== 'run') return null;
  const i = st.s / SEG, sc = tr.scenes[S.segAt(tr, st.s).sc];
  for (const s2 of [sc, tr.scenes[sc.idx + 1]]) for (const ft of (s2 ? s2.feats : [])) {
    if (ft.type !== 'deep' || i > ft.i1) continue;
    if (ft.i0 * SEG - st.s > st.v * 3.5) return null; // the next one is not near yet
    if (hintAt !== ft.i0) { hintAt = ft.i0; hintOff = false; } // a new corner: show again
    return hintOff ? null : ft;
  }
  return null;
}
const END_SHOW = 2.6, END_KEY = 3.2;
// a dawn ending glides on longer and shows its result once the sun is up (b23)
const endShow = () => (st.dawn ? 6.5 : END_SHOW), endKey = () => (st.dawn ? 7.2 : END_KEY);
let coastV = 0, coastV0 = 1, endS = 0;
// course: chosen on the title screen (← →), kept between visits; best score per course
let course = 0;
try { course = Q.has('course') ? +Q.get('course') : +(localStorage.getItem('dawn-line.course') || 0); } catch (e) {}
course = clamp(course | 0, 0, S.COURSES.length - 1);
const bestKey = () => course ? 'dawn-line.best.' + S.COURSES[course].id : 'dawn-line.best';
function setCourse(c) {
  course = (c + S.COURSES.length) % S.COURSES.length; try { localStorage.setItem('dawn-line.course', course); } catch (e) {}
  try { best = +localStorage.getItem(bestKey()) || 0; bestDawn = localStorage.getItem(bestKey() + ':dawn') === '1'; } catch (e) { best = 0; bestDawn = false; }
  newState(0); if (Music.ctx) Music.sfx('select', S.COURSES[course].order[0]); // b25: was the zone sound, in the key of the last run's scene
}
const WAVE_START = -150; // the wavefront starts this far behind the ship (the camera is 16.5 m behind it)
let shake = 0, hitFlash = 0, padFlash = 0, notices = [], waveT = -1, clsFrom = 0, clsTo = 0;
try { best = +localStorage.getItem(bestKey()) || 0; bestDawn = localStorage.getItem(bestKey() + ':dawn') === '1'; } catch (e) {}
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), prevTarget = new THREE.Vector3(), prevLook = new THREE.Vector3(), carryP = new THREE.Vector3(), carryL = new THREE.Vector3();
const view = { s0: 0, x0: 0, p0: 0, a: 1 }; // the previous sim step's position, and how far past it to draw
let camInit = false, camRoll = 0, calm = false; // calm: test switch, no screen shake
let driftVis = 0, slideT = 0; const DRIFT_VIS = 0.38; // drawn drift angle (rad): the nose swung into the corner

// debug start zone (__dawn.debug): start where a run normally reaches that zone (the road is built for the speed expected at each
// distance; from the course start the early bends are too tight at that speed, b33-zone)
const zoneStartS = (z) => S.zoneDist(z);
function newState(startS = 0) {
  const z0 = ZONE0; if (z0 > 0) startS = Math.max(startS, zoneStartS(z0));
  st = S.create({ seed: SEED, zone: z0, startS, course });
  tr = st.track; grid.clear(); gridN = 0; resetWorld(); updateWorld(st.s, 1e9); camInit = false;
  clsFrom = clsTo = S.classOf(st.zone);
  U.colOld.value.copy(CLASS_COL[clsTo]); U.colNew.value.copy(CLASS_COL[clsTo]); U.waveS.value = -1; waveT = -1;
}
function startRun() {
  newState(st && mode === 'title' ? st.s : 0);
  bot = BOT_TAU !== null ? S.makeBot({ tau: BOT_TAU, noise: 0.08, seed: 5 }) : null;
  notices = []; Music.unfade(); mode = 'countdown'; countdown = 3; cdFirst = true; Music.step = -1; { const sc = tr.scenes[S.segAt(tr, st.s).sc]; Music.setScene(sc.kind, sc.lap); }
}
function notice(text, sub, ttl = 1.6, big = false) { if (big) notices = notices.filter((n) => !n.big); notices.push({ text, sub, ttl, max: ttl, big }); }
function handleEvents() {
  for (const e of st.events) {
    if (e.type === 'hit') { shake = Math.min(1, 0.3 + e.dmg / 20); hitFlash = 1; Music.sfx('hit', e.dmg / 30); }
    if (e.type === 'pad') { padFlash = 1; padBurst.userData.t = 0; Music.sfx('pad'); }
    if (e.type === 'drift') Music.sfx('drift');
    if (e.type === 'drift') hintOff = true;
    if (e.type === 'driftEnd' && e.clean && !drifted) { drifted = true; try { localStorage.setItem('dawnline:drifted', '1'); } catch (_) {} }
    if (e.type === 'driftEnd' && e.clean) { Music.sfx('cleanDrift'); notice('CLEAN DRIFT', '+' + e.pts.toLocaleString('en-US'), 1.2); }
    if (e.type === 'perfect') { notice('PERFECT', 'STREAK ' + st.streak, 1.4); Music.sfx('perfect'); }
    if (e.type === 'zone') { Music.sfx('zone'); notice('ZONE ' + e.zone, null, 1.2); } // no class name (b25: off the theme, and DRIFT read as an order)
    if (e.type === 'class') { clsFrom = clsTo; clsTo = e.cls; U.colOld.value.copy(CLASS_COL[clsFrom]); U.colNew.value.copy(CLASS_COL[clsTo]); U.waveS.value = st.s + WAVE_START; waveT = 0; Music.sfx('class'); }
    if (e.type === 'scene') { Music.setScene(e.scene.kind, e.scene.lap); if (mode === 'run') { Music.sfx('scene'); notice(e.scene.name, (st.s / 1000).toFixed(1) + ' KM', 3, true); } }
    if (e.type === 'dawn') { notice('DAWN', '+' + e.bonus.toLocaleString('en-US') + ' ENERGY BONUS', 6); }
    if (e.type === 'dead' || e.type === 'dawn') {
      if (e.type === 'dawn') { Music.sfx('dawn'); Music.fade(9); } else { Music.sfx('dead'); Music.fade(2.4); } mode = 'dead'; endT = 0; coastV = coastV0 = st.v; endS = st.s;
      if (st.score > best && !ZONE0) { best = Math.floor(st.score); bestDawn = !!st.dawn; try { localStorage.setItem(bestKey(), best); localStorage.setItem(bestKey() + ':dawn', bestDawn ? '1' : '0'); } catch (_) {} } // a debug run from a start zone does not set the best
    }
  }
  st.events.length = 0;
}

// ---------------- per-frame world update ----------------
const F = {}, F2 = {}, F3 = {};
const skyCur = { top: new THREE.Color(), hor: new THREE.Color(), bot: new THREE.Color(), sun: new THREE.Color(), water: new THREE.Color(), cloud: new THREE.Color() };
const DAWN_HOR = new THREE.Color('#d98a6a'), DAWN_TOP = new THREE.Color('#2c3c6e');
let dawnK = 0; const dawnAim = new THREE.Vector3(0, 0, -1), dawnTmp = {};
function blendSky(s) {
  const seg = S.segAt(tr, s), sc = tr.scenes[seg.sc], prev = tr.scenes[seg.sc - 1];
  const a = prev ? palOf(prev) : palOf(sc), b = palOf(sc);
  const t = prev ? smooth(0, 1, (s / SEG - sc.start) / 220) : 1;
  for (const k of ['top', 'hor', 'bot', 'sun', 'water']) skyCur[k].copy(a[k]).lerp(b[k], t);
  skyCur.cloud.copy(a.cloud || a.hor).lerp(b.cloud || b.hor, t);
  const el = lerp(a.el, b.el, t), az = lerp(a.az, b.az, t);
  U.sunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
  U.sunSize.value = lerp(a.size, b.size, t); U.stars.value = lerp(a.stars, b.stars, t);
  // dawn (b23): the night palette warms toward the end; dawnK is set per frame in updateEnv
  if (dawnK > 0) { skyCur.hor.lerp(DAWN_HOR, 0.55 * dawnK); skyCur.top.lerp(DAWN_TOP, 0.45 * dawnK); skyCur.bot.lerp(DAWN_TOP, 0.3 * dawnK); skyCur.water.lerp(DAWN_HOR, 0.35 * dawnK); }
  U.top.value.copy(skyCur.top); U.hor.value.copy(skyCur.hor); U.bot.value.copy(skyCur.bot); U.sunCol.value.copy(skyCur.sun); U.water.value.copy(skyCur.water); U.cloudCol.value.copy(skyCur.cloud);
  return { sc, near: lerp(a.near, b.near, t) };
}

function updateCamera(dt) {
  // drawn between the last two sim steps (accT/DT of the way): a frame ran one step or three when frame timing
  // wobbled, and at high speed (3.5 m a step) the ship then jumped back and forth against the smoothed camera,
  // which showed as a fine vertical shake (b11-hits s1)
  const a = view.a, s = view.s0 + (st.s - view.s0) * a, X = view.x0 + (st.x - view.x0) * a, PSI = view.p0 + (st.psi - view.p0) * a;
  S.frameAt(tr, s, F);
  const ch = Math.cos(F.h), sh = Math.sin(F.h), cb = Math.cos(F.bank), sb = Math.sin(F.bank);
  // ship on the banked road
  ship.position.set(F.x + ch * X * cb, F.y - X * sb + 0.75 + Math.sin((st.t - (1 - a) * DT) * 9) * 0.05, F.z + sh * X * cb);
  // the hull shows where the nose points (psi): slide and over-rotation are visible
  // tighter drift, more angle; eased both ways (the swing in is quick, the return to straight slower, so the exit
  // never snaps). The easing used to sit behind a comment on this line and was never applied.
  driftVis += ((st.drift || 0) * DRIFT_VIS * (1 + 0.4 * Math.max(-1, Math.min(1, st.steer * (st.drift || 0)))) - driftVis) * (1 - Math.exp(-dt * (st.drift ? 8 : 3.5)));
  ship.rotation.set(0, 0, 0); ship.rotateY(-F.h - PSI - driftVis); ship.rotateX(Math.atan(F.slope)); ship.rotateZ(-F.bank - st.steer * 0.22); if (st.brake) ship.rotateX(0.06); // airbrake: the nose lifts a little
  // chase camera: behind and above, looking down the road ahead — continuous because frames are interpolated
  S.frameAt(tr, s - CAM_BACK, F2); S.frameAt(tr, s + 45, F3);
  const lat = X * 0.72;
  const target = new THREE.Vector3(F2.x + Math.cos(F2.h) * lat, F2.y - lat * Math.sin(F2.bank) + 4.3, F2.z + Math.sin(F2.h) * lat);
  const look = new THREE.Vector3(F3.x + Math.cos(F3.h) * X * 0.45, F3.y + 1.0, F3.z + Math.sin(F3.h) * X * 0.45);
  // carry the camera with its target's motion, then smooth only the remaining offset:
  // a plain world-space lerp lags by ~v/rate metres, which pushed the ship up the screen at speed
  // (the carried step is itself lightly smoothed so the 5 m sample kinks of the path do not reach the view)
  if (!camInit) { camPos.copy(target); camLook.copy(look); prevTarget.copy(target); prevLook.copy(look); carryP.set(0, 0, 0); carryL.set(0, 0, 0); camInit = true; }
  const kc = 1 - Math.exp(-dt * 25);
  // smoothed as a velocity, not a per-frame step: with uneven frame times a short frame used to inherit a long
  // frame's step, which at speed shook the view (b11-hits s1)
  const idt = 1 / Math.max(dt, 1e-4);
  carryP.lerp(prevTarget.sub(target).negate().multiplyScalar(idt), kc); carryL.lerp(prevLook.sub(look).negate().multiplyScalar(idt), kc);
  camPos.addScaledVector(carryP, dt); camLook.addScaledVector(carryL, dt);
  prevTarget.copy(target); prevLook.copy(look);
  camPos.lerp(target, 1 - Math.exp(-dt * 14)); camLook.lerp(look, 1 - Math.exp(-dt * 10));
  const sk = calm ? 0 : shake; camera.position.copy(camPos).add(new THREE.Vector3((Math.random() - 0.5) * sk * 0.5, (Math.random() - 0.5) * sk * 0.3, 0));
  camRoll += (F.bank * 0.65 + st.steer * 0.02 - camRoll) * (1 - Math.exp(-dt * 4));
  const roll = camRoll;
  const fwd = new THREE.Vector3().subVectors(camLook, camPos).normalize();
  camera.up.set(0, 1, 0).applyAxisAngle(fwd, -roll);
  camera.lookAt(camLook);
  const speedT = Math.min(1, (st.v - C.V0) / 420);
  camera.fov = 66 + 24 * speedT + st.boost * 18; camera.updateProjectionMatrix();
  // keep the ship at the same screen height as the view widens with speed: the ship sits at a fixed angle
  // below the view axis, so pitch up by the difference between that angle and the one it fills at this FOV
  camera.rotateX(Math.atan(SHIP_TAN * Math.tan(camera.fov * Math.PI / 360)) - Math.atan(SHIP_TAN * Math.tan(33 * Math.PI / 180)));
}
const CAM_BACK = 16.5; // chase distance behind the ship along the road (m); matches the old look at zone 0
const SHIP_TAN = 0.26; // ship depth below the screen centre as a fraction of the half-height, at the base FOV (66°)

const fogTmp = new THREE.Color();
function updateEnv(dt) {
  // dawn: nothing before zone 70, then a glow ahead that grows with the square of the way to zone 100; after the
  // dawn the sky keeps brightening and the sun rises over 7 s. The glow sits where the road is 3 km ahead,
  // so you are always driving toward it
  const zf = st.zone + Math.min(1, st.zoneT / C.ZONE_TIME), pre = Math.pow(Math.max(0, Math.min(1, (zf - 70) / (C.DAWN_ZONE - 70))), 2);
  const rise = st.dawn ? Math.min(1, endT / 7) : 0;
  dawnK = mode === 'title' ? 0 : Math.min(1, pre * 0.75 + rise * 0.6); U.dawn.value = mode === 'title' ? 0 : Math.min(1, pre + rise * 0.3); U.sunrise.value = rise;
  if (U.dawn.value > 0) { S.frameAt(tr, st.s + 3000, dawnTmp); const a = new THREE.Vector3(dawnTmp.x - camera.position.x, 0, dawnTmp.z - camera.position.z).normalize();
    dawnAim.lerp(a, 1 - Math.exp(-dt * (st.dawn ? 0.8 : 0.3))).normalize(); U.dawnDir.value.copy(dawnAim); } // during the coast too: the sun stays ahead
  else if (mode === 'run' || mode === 'countdown') { S.frameAt(tr, st.s + 3000, dawnTmp); dawnAim.set(dawnTmp.x - camera.position.x, 0, dawnTmp.z - camera.position.z).normalize(); }
  const info = blendSky(st.s);
  sky.position.copy(camera.position); rings.forEach((r) => { r.position.set(camera.position.x, 0, camera.position.z); });
  water.position.set(camera.position.x, 0, camera.position.z);
  // cloud layer: present around the highland; inside it, visibility collapses — cresting above it reveals the view
  const sc = info.sc, nxt = tr.scenes[sc.idx + 1];
  // lap events (b22): an aurora over the plateau from its second lap; more lit windows in the city and town each lap
  const k = 1 - Math.exp(-dt * 0.5);
  U.aurora.value += ((sc.kind === 'plateau' && sc.lap >= 1 ? Math.min(1, 0.6 + 0.2 * sc.lap) : 0) - U.aurora.value) * k;
  U.lit.value += (1 + 0.6 * Math.min(2, sc.lap) - U.lit.value) * k;
  let cloudY = null, ca = 0, skyIn = 0;
  if (sc.sky) { cloudY = sc.sky; ca = 1; }
  else if (sc.cloud) { cloudY = sc.cloud; ca = smooth(0, 1, (st.s / SEG - sc.start) / 120) * (1 - smooth(sc.end - 200, sc.end, st.s / SEG)); }
  else if (nxt && nxt.cloud) { cloudY = nxt.cloud; ca = smooth(nxt.start - 300, nxt.start, st.s / SEG) * 0.6; }
  clouds.visible = cloudY !== null && ca > 0.01;
  if (clouds.visible) clouds.position.set(camera.position.x, cloudY, camera.position.z);
  U.cloudA.value = ca; U.dense.value = sc.sky ? 1 : 0;
  let far = FOG_FAR, near = info.near;
  if (sc.sky) { // the sky route: haze only inside the layer; clear above, a rainy distance below
    // near the layer its flat sheets fade out and haze takes over, on the road, the ground and the sky alike:
    // a sheet at the road's own height would cut across it
    const y = camera.position.y, dy = Math.abs(y - cloudY); skyIn = 1 - smooth(22, 48, dy); U.cloudA.value = smooth(20, 44, dy);
    far = lerp(lerp(5600, FOG_FAR * 1.25, smooth(cloudY - 10, cloudY + 10, y)), 420, skyIn); near = lerp(near, 20, skyIn);
    // draw order: what is on the camera's side of the clouds after them, the rest before (the clouds write no depth)
    const above = y > cloudY; for (const m of [chunks, sceneObjs]) for (const grp of m.values()) {
      const o = (grp.userData.y > cloudY) === above ? 2 : 0; if (grp.renderOrder === o) continue;
      grp.traverse((q) => { if (q.isGroup && !q.userData.cars) q.renderOrder = o; }); // groups inside it too (falls): each group's own order counts, not its parent's
    }
  } else if (cloudY !== null) {
    const inside = ca * smooth(cloudY + 14, cloudY - 6, camera.position.y);
    far = lerp(FOG_FAR, 260, inside); near = lerp(near, 10, inside);
  }
  U.fogNear.value = near; U.fogFar.value = far; U.fogColor.value.copy(skyCur.hor).lerp(skyCur.cloud, sc.sky ? skyIn : cloudY !== null ? ca * smooth(cloudY + 14, cloudY - 6, camera.position.y) : 0);
  U.inCloud.value = skyIn; U.layerY.value = sc.sky || 0;
  clouds.renderOrder = sc.sky ? 1 : 0; ship.renderOrder = sc.sky ? 3 : 0;
  U.rain.value += ((sc.kind === 'rain' ? 1 : sc.kind === 'climb' ? smooth(130, 70, camera.position.y) : sc.kind === 'cascade' ? 0.8 * smooth(sc.end - 500, sc.end, st.s / SEG) : 0) - U.rain.value) * (1 - Math.exp(-dt * 1.5));
  rainMesh.visible = U.rain.value > 0.01;
  if (camInit && dt > 0) { rainVel.lerp(new THREE.Vector3().subVectors(camera.position, rainPrev).divideScalar(dt).clampLength(0, 600), 0.2); } rainPrev.copy(camera.position);
  scene.fog.color.copy(U.fogColor.value); if (skyIn > 0) scene.fog.color.lerp(fogTmp.copy(U.fogColor.value).convertSRGBToLinear(), skyIn); // three converts this colour to sRGB, the game's own shaders do not: in full haze the two must meet
  scene.fog.near = near; scene.fog.far = far;
  renderer.setClearColor(U.fogColor.value);
  // equaliser bars on the rails just ahead
  const m4 = new THREE.Matrix4(), b = Music.bands, i0 = Math.floor(st.s / SEG);
  for (let k = 0; k < EQN; k++) {
    const i = i0 + 3 + k * 3, sg = tr.segs[Math.min(tr.segs.length - 1, i)], h = 0.05 + b[(i >> 1) % 8] * 4.5;
    for (let side = 0; side < 2; side++) {
      wpos(sg, side ? W : -W, 1.1, tmp);
      m4.compose(new THREE.Vector3(...tmp), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sg.h), new THREE.Vector3(1, h, 1));
      eqMesh.setMatrixAt(k * 2 + side, m4);
    }
  }
  eqMesh.instanceMatrix.needsUpdate = true;
  eqMesh.material.color.copy(U.colNew.value);
  U.eq.value = b[0];
  updateShipLook(); updatePadBurst(dt);
  for (const grp of sceneObjs.values()) grp.traverse((o) => { if (o.userData.blink) o.material.opacity = 0.4 + 0.6 * (Math.sin(st.t * 4) > 0 ? 1 : 0.2); if (o.userData.spin) o.rotation.y = st.t * o.userData.spin; if (o.userData.cars) tetherMat.uniforms.cars.value = o.userData.cars; });
}

// ---------------- HUD (2D overlay) ----------------
function bar(x, y, w, h, frac, c, bg) { g.fillStyle = bg; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, w * clamp(frac, 0, 1), h); }
const css = (c, a = 1) => `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},${a})`;
// touch controls (b41): outlines only, so they do not hide the road; the brake fills while held, and the steering
// finger shows its anchor and how far it has moved
function coursesButton() { // touch: the lower band of the pause and result screens goes to the course select
  const w = VW * 0.26, h = VH * 0.09, x = VW / 2 - w / 2, y = T_COURSES.y * VH - h / 2;
  g.save(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
  g.font = `700 14px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COURSES', VW / 2, T_COURSES.y * VH); g.restore();
}
function drawTouchControls(acc) {
  g.save(); g.shadowBlur = 0; g.lineWidth = 2; g.textAlign = 'center'; g.textBaseline = 'middle';
  const bx = T_BRAKE.x * VW, by = T_BRAKE.y * VH, br = VH * 0.13;
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.stroke();
  if (touch.brake) { g.fillStyle = css(U.colNew.value, 0.35); g.fill(); }
  g.font = `700 13px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillText('BRAKE', bx, by);
  const px = T_PAUSE.x * VW, py = T_PAUSE.y * VH, pr = T_PAUSE.r * VH;
  g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(px - pr * 0.35, py - pr * 0.4, pr * 0.22, pr * 0.8); g.fillRect(px + pr * 0.13, py - pr * 0.4, pr * 0.22, pr * 0.8);
  if (touch.id !== null) {
    const ax = touch.x0 * VW, ay = touch.y0 * VH, w = T_RANGE * VW;
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.moveTo(ax - w, ay); g.lineTo(ax + w, ay); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(ax, ay, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = acc; g.beginPath(); g.arc(ax + touch.steer * w, ay, 9, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
function drawHud() {
  g.clearRect(0, 0, VW, VH);
  const acc = css(U.colNew.value), fg = '#ffffff';
  g.textBaseline = 'top'; g.textAlign = 'left';
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 6;
  g.fillStyle = fg; g.font = `700 54px ${FONT}`; g.fillText(String(st.zone).padStart(2, '0'), 28, 20);
  g.font = `600 13px ${FONT}`; g.fillStyle = acc; // (the class name beside the zone number was removed at the author's request, b12-smooth s1; the font is kept for CLEAN)
  bar(30, 100, 150, 4, st.zoneT / C.ZONE_TIME, acc, 'rgba(255,255,255,0.18)');
  if (padFlash > 0.05) { // a pad moves the gauge on: the step it added glows white and the bar thickens
    const f = clamp(st.zoneT / C.ZONE_TIME, 0, 1), w = 150 * C.PAD_ZONE / C.ZONE_TIME;
    g.fillStyle = `rgba(255,255,255,${padFlash})`; g.fillRect(30 + 150 * f - w, 99 - 2 * padFlash, w, 6 + 4 * padFlash);
  }
  if (st.clean && mode !== 'title') g.fillText('CLEAN', 186, 95);
  g.textAlign = 'right'; g.fillStyle = fg; g.font = `700 26px ${FONT}`; g.fillText(Math.floor(st.score).toLocaleString('en-US'), VW - 28, 22);
  g.font = `600 13px ${FONT}`; g.fillStyle = acc;
  g.fillText(Math.round(st.v * 3.6) + ' KM/H', VW - 28, 54);
  g.fillStyle = 'rgba(255,255,255,0.75)'; if (!(TOUCH && mode === 'title')) g.fillText((st.s / 1000).toFixed(1) + ' KM  ·  ' + tr.scenes[S.segAt(tr, st.s).sc].name, VW - 28, 72);
  const segN = 20, ew = 300, ex = (VW - ew) / 2, ey = VH - 34, low = st.energy < 30, pulse = low ? 0.55 + 0.45 * Math.sin(st.t * 9) : 1;
  // energy is continuous (b14): the segment at the edge fills partly; it shows the trend, white while energy
  // rises (softly while it refills at full speed, bright on a boost) and red while it drains (drift, airbrake, the slowdown after a hit)
  const per = 100 / segN, sw = ew / segN - 3, rate = st.eRate || 0, edge = rate < -0.3 ? `rgba(255,70,90,${0.6 + 0.4 * Math.sin(st.t * 14)})` : rate > 1.5 ? '#ffffff' : rate > 0.3 ? `rgba(225,240,255,${0.75 + 0.25 * Math.sin(st.t * 3)})` : null;
  for (let i = 0; i < segN; i++) {
    const f = clamp((st.energy - i * per) / per, 0, 1), x = ex + i * (ew / segN) + 1;
    g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x, ey, sw, 10);
    if (f > 0) { g.fillStyle = f < 1 && edge ? edge : low ? `rgba(255,60,80,${pulse})` : acc; g.fillRect(x, ey, sw * f, 10); }
  }
  g.shadowBlur = 0;
  if (hitFlash > 0) {
    const gr = g.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VW * 0.7);
    gr.addColorStop(0, 'rgba(255,40,60,0)'); gr.addColorStop(1, `rgba(255,40,60,${0.7 * hitFlash})`); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
  }
  if (padFlash > 0) { g.fillStyle = css(U.colNew.value, 0.1 * padFlash); g.fillRect(0, 0, VW, VH); }
  g.textAlign = 'center'; g.shadowBlur = 8;
  let ny = 116;
  for (const n of notices) {
    g.globalAlpha = clamp(Math.min(n.ttl / 0.4, (n.max - n.ttl) / 0.15 + 0.2), 0, 1);
    if (n.big) { g.font = `800 38px ${FONT}`; g.fillStyle = fg; g.fillText(n.text, VW / 2, 34); if (n.sub) { g.font = `600 13px ${FONT}`; g.fillStyle = acc; g.fillText(n.sub, VW / 2, 78); } }
    else { g.textAlign = 'left'; g.font = `700 18px ${FONT}`; g.fillStyle = fg; g.fillText(n.text, 30, ny); if (n.sub) { g.font = `600 12px ${FONT}`; g.fillStyle = acc; g.fillText(n.sub, 30, ny + 22); } g.textAlign = 'center'; ny += 44; }
    g.globalAlpha = 1;
  }
  if (touchUI && (mode === 'run' || mode === 'countdown') && !uPause) drawTouchControls(acc);
  // drift hint (b24): before each deep corner, until the player's first clean drift ever (kept in localStorage);
  // shown from 3.5 s before the corner's entry until a drift starts or the corner ends
  const ft = hintFeat();
  if (ft) { const k = Math.min(1, (st.s - (ft.i0 * SEG - st.v * 3.5)) / (st.v * 0.3)); g.globalAlpha = Math.max(0, k) * (0.75 + 0.25 * Math.sin(st.t * 8));
    g.font = `800 22px ${FONT}`; g.fillStyle = '#fff'; g.fillText('TAP AIRBRAKE + STEER  →  DRIFT', VW / 2, VH * 0.3); g.globalAlpha = 1; }
  if (mode === 'countdown') { g.font = `800 64px ${FONT}`; g.fillStyle = fg; g.fillText(countdown > 0.5 ? String(Math.ceil(countdown - 0.5)) : 'GO', VW / 2, VH * 0.36); }
  g.shadowBlur = 0;
  if (mode === 'title' || (mode === 'dead' && endT > endShow())) {
    const fadeIn = mode === 'dead' ? Math.min(1, (endT - endShow()) / 0.4) : 1; g.globalAlpha = fadeIn;
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, VW, VH);
    g.fillStyle = '#fff'; g.textAlign = 'center';
    if (mode === 'title') {
      drawLogo(VW / 2, VH * 0.15, TOUCH ? 34 : 46);
      g.font = `600 15px ${FONT}`; g.fillStyle = '#cfd8e3';
      if (touchUI) g.fillText('LEFT: SLIDE TO STEER      RIGHT: AIRBRAKE      FULL SPEED = +ENERGY', VW / 2, VH * 0.34);
      else { g.fillText('← →  STEER      SPACE / Z / ↓  AIRBRAKE      FULL SPEED = +ENERGY', VW / 2, VH * 0.34);
        g.font = `600 13px ${FONT}`; g.fillStyle = '#9aa6b8'; g.fillText('ESC  PAUSE      F  FULLSCREEN', VW / 2, VH * 0.375); }
      g.font = `600 13px ${FONT}`; g.fillStyle = '#9aa6b8'; g.fillText('SELECT COURSE', VW / 2, VH * 0.69);
      g.font = `700 24px ${FONT}`; g.fillStyle = css(U.colNew.value); g.fillText('◀   ' + S.COURSES[course].name + '   ▶', VW / 2, VH * 0.745);
      g.font = `600 13px ${FONT}`; g.fillStyle = '#cfd8e3'; { const places = S.COURSES[course].order.map((k) => S.NAMES[k]).join('  ·  '), w = g.measureText(places).width; // shrunk to fit the narrower touch frame
        if (w > VW * 0.94) g.font = `600 ${Math.floor(13 * VW * 0.94 / w)}px ${FONT}`; g.fillText(places, VW / 2, VH * 0.795); }
      if (best) g.fillText('BEST ' + best.toLocaleString('en-US') + (bestDawn ? '  ·  DAWN' : ''), VW / 2, VH * 0.83);
      g.font = `600 15px ${FONT}`; g.fillStyle = '#fff'; g.fillText(touchUI ? 'TAP TO START' : 'PRESS SPACE', VW / 2, VH * 0.46);
    } else {
      g.font = `800 56px ${FONT}`; g.fillText(st.dawn ? 'DAWN' : 'ZONE ' + st.zone, VW / 2, VH * 0.2);
      g.font = `600 16px ${FONT}`; g.fillStyle = acc; g.fillText((endS / 1000).toFixed(1) + ' KM  ·  ' + tr.scenes[S.segAt(tr, endS).sc].name, VW / 2, VH * 0.34);
      g.fillStyle = '#fff'; g.fillText('SCORE ' + Math.floor(st.score).toLocaleString('en-US') + '    BEST ' + best.toLocaleString('en-US'), VW / 2, VH * 0.42);
      g.fillStyle = '#cfd8e3'; g.fillText('PERFECT ZONES ' + st.stats.perfect + '    WALL HITS ' + st.stats.hits + '    PADS ' + st.stats.pads, VW / 2, VH * 0.49);
      if (endT > endKey()) { if (touchUI) { g.fillText('TAP TO RACE AGAIN', VW / 2, VH * 0.62); coursesButton(); } else { g.fillText('PRESS SPACE', VW / 2, VH * 0.62); g.font = `600 13px ${FONT}`; g.fillText('ESC = COURSES', VW / 2, VH * 0.67); } }
    }
    g.globalAlpha = 1;
  }
  if (uPause) { // player pause
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, 0, VW, VH); g.textAlign = 'center';
    g.font = `800 48px ${FONT}`; g.fillStyle = '#fff'; g.fillText('PAUSED', VW / 2, VH * 0.36);
    g.font = `600 15px ${FONT}`; g.fillStyle = '#cfd8e3';
    if (touchUI) { g.fillText('TAP TO RESUME', VW / 2, VH * 0.46); coursesButton(); }
    else g.fillText('SPACE / ESC  RESUME      Q  COURSES      F  FULLSCREEN', VW / 2, VH * 0.46);
  }
}

// ---------------- loop ----------------
const DT = 1 / 120;
let accT = 0, last = performance.now();
function tick(dt) {
  if (mode === 'countdown') { // a tick on 3, 2, 1 and a higher note on GO, in the course's opening key (b25)
    const lab = () => (countdown > 0.5 ? Math.ceil(countdown - 0.5) : 0), was = lab(); countdown -= dt; const now = lab();
    if (now !== was || cdFirst) { cdFirst = false; Music.sfx(now ? 'count' : 'go', S.COURSES[course].order[0]); }
    if (countdown <= 0) mode = 'run'; }
  if (mode === 'run') {
    accT += dt;
    while (accT >= DT) {
      accT -= DT; view.s0 = st.s; view.x0 = st.x; view.p0 = st.psi;
      const inp = bot ? bot(st, DT) : readInput(DT);
      S.step(st, inp, DT);
      handleEvents();
      if (mode !== 'run') break;
    }
  } else if (mode === 'title') { st.s += 70 * dt; st.t += dt; } // attract: glide along the course
  if (mode === 'run') view.a = accT / DT; else { view.a = 1; view.s0 = st.s; view.x0 = st.x; view.p0 = st.psi; }
  if (mode === 'dead') {
    endT += dt; coastV *= Math.exp(-dt * (st.dawn ? 0.4 : 1.1)); st.v = coastV; st.s += coastV * dt; st.t += dt; st.psi *= Math.exp(-dt * 2); st.steer = 0; st.drift = 0; st.brake = false; st.boost = 0;
  }
  // class change: the new colour rolls in from behind the camera, sweeps under and past the ship (about
  // 0.45 s after it starts), then speeds away to the horizon. Its distance from the ship: WAVE_START + 150 t + 420 t²
  if (waveT >= 0) { waveT += dt; U.waveS.value = st.s + WAVE_START + 150 * waveT + 420 * waveT * waveT; if (waveT > 6) { waveT = -1; U.colOld.value.copy(U.colNew.value); U.waveS.value = -1; } }
  shake *= Math.exp(-dt * 6); hitFlash *= Math.exp(-dt * 5); padFlash *= Math.exp(-dt * 4);
  for (const n of notices) n.ttl -= dt; notices = notices.filter((n) => n.ttl > 0);
  if (tr.segs.length * SEG < st.s + C.AHEAD) S.ensure(tr, st.s + C.AHEAD + 2000);
  updateWorld(st.s, 3);
  Music.update(dt, st.zone, mode === 'run' || mode === 'countdown' || (mode === 'dead' && endT < (st.dawn ? 8.5 : 2.5)));
  U.time.value += dt;
  updateCamera(dt); updateEnv(dt); updateLaunchers(dt); updateTrail(dt); updateSparks(dt);
  // wall contact glow (see wallMat): follows the ship along the rail it touches
  U.scrapeA.value += ((st.onWall && mode === 'run' ? 1 : 0) - U.scrapeA.value) * (1 - Math.exp(-dt * (st.onWall ? 30 : 12)));
  if (st.onWall) U.scrapeD.value = Math.sign(st.x) || 1;
  U.scrapeS.value = st.s;
  if (st.onWall && mode === 'run') { slideT -= dt; if (slideT <= 0) { slideT = 0.11; Music.sfx('scrape'); } } else slideT = 0;
  Music.drift(st.drift && mode === 'run' ? 1 : 0, st.v);
  renderer.render(scene, camera);
  drawHud();
}
// player pause: game time stops (the sim takes no steps, so a recorded run is unaffected); leaving the window
// pauses too. Resuming runs a one-second countdown, so the run does not restart in the middle of a fast bend
let uPause = false;
function toggleFullscreen() {
  try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (_) {}
}
function setPause(on) {
  if (on === uPause) return;
  uPause = on; Music.hold(on);
  if (!on) { mode = 'countdown'; countdown = 1; cdFirst = true; }
}
function quitRun() { // from the pause: the run's score can still set the best
  setPause(false);
  if (st.score > best && !ZONE0) { best = Math.floor(st.score); bestDawn = false; try { localStorage.setItem(bestKey(), best); localStorage.setItem(bestKey() + ':dawn', '0'); } catch (_) {} }
  Music.fade(0.3); mode = 'title'; newState(0);
}
// a phone turned upright: the page asks to turn it back (index.html) and a run pauses
const rotateMsg = document.getElementById('rotate');
function upright() { const up = TOUCH && innerHeight > innerWidth; rotateMsg.style.display = up ? 'grid' : 'none'; if (up && (mode === 'run' || mode === 'countdown')) setPause(true); }
addEventListener('resize', upright); upright();
addEventListener('blur', () => { if (mode === 'run' || mode === 'countdown') setPause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && (mode === 'run' || mode === 'countdown')) setPause(true); });
let paused = false; // test hook: the frame loop only renders, so captures between manual ticks keep game time
function frame(now) { const dt = clamp((now - last) / 1000, 0, 0.1); last = now; pollPad(); if (paused || uPause) { renderer.render(scene, camera); drawHud(); } else tick(dt); requestAnimationFrame(frame); }

// test hooks
window.__dawn = {
  // tools: course seed, course, autopilot (perception delay tau) and start zone, then a fresh course; start = run at once
  debug({ seed = 3, course: c = course, bot: tau = null, zone = 0, start = false } = {}) {
    SEED = seed; BOT_TAU = tau; ZONE0 = zone; course = c; newState(0); if (start) startRun();
  },
  get st() { return st; }, get touch() { return touch; }, get mode() { return mode; }, get course() { return course; }, get endT() { return endT; }, get cam() { return camera; }, get ship() { return ship; }, tick, startRun,
  // where a waterfall object is drawn: centre of its foot and of its lip, in world space
  fallAt(o) { const sg = tr.segs[o.i], b = o.big ? bigFallPlace(o).p : roadPoint(o.i, o.lat, 0); return { foot: [b.x, 5, b.z], lip: [b.x, sg.y + o.h - 4, b.z] }; },
  get track() { return tr; }, get launchers() { return launchers; }, rumble, hintFeat,
  get world() { return { chunks, sceneObjs, roadMat, wallMat, darkMat, padMat, water }; },
  get music() { return Music; }, STYLES,
  warp(kind, frac, n = 0) { // jump to the n-th occurrence of a scene kind (frac 0..1 along it)
    let sc = null, c = 0;
    for (let k = 0; !sc; k++) { if (k >= tr.scenes.length) S.appendScene(tr); if (tr.scenes[k].kind === kind && c++ === n) sc = tr.scenes[k]; }
    this.warpTo((sc.start + frac * (sc.end - sc.start)) * SEG);
  },
  warpTo(s) { // jump to distance s (m) on the road centre, nose straight
    st.s = s; st.x = 0; st.vx = 0; st.psi = 0; st.beta = 0; st.yr = 0;
    S.ensure(tr, st.s + C.AHEAD + 2000); resetWorld(); updateWorld(st.s, 1e9); camInit = false;
  },
  set calm(v) { calm = !!v; },
  nudge(x, vx) { st.x = x; st.beta = Math.asin(Math.max(-0.9, Math.min(0.9, vx / st.v))); st.psi = st.beta; st.vx = vx; },
  setZoneTime(t) { st.zoneT = t; },
  set paused(v) { paused = !!v; }, get uPause() { return uPause; }, setPause,
  get wave() { return { s: U.waveS.value, t: waveT, ahead: U.waveS.value - st.s }; },
};
newState(0);
requestAnimationFrame(frame);
