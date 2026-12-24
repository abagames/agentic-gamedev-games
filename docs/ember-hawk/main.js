'use strict';
(() => {
const W = 240, H = 320, PXU = 4;
const ELEV = 62 * Math.PI / 180, CE = Math.cos(ELEV), SE = Math.sin(ELEV);
const AIR_Y = 13, PLAYER_Y = 16, SCROLL = 8;
// all gameplay and effect randomness comes from one seeded generator, so a run can be replayed exactly
let rngState = 1;
function rnd() {
  rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const R = (a, b) => a + (b - a) * rnd();
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- palette (bullet pinks are reserved: not in this list) ---------- */
const PAL_HEX = [
  // neutrals
  '#08090d','#14161d','#22242c','#33343b','#46474f','#5e6068','#7a7c84','#a4a6ac','#e6e8ea',
  // background: muted greens, earth, teal water (kept dark and low-saturation)
  '#172417','#1f301d','#283c24','#32482c','#3d5534','#4b633e',
  '#2c241c','#3a3024','#4a3e2c','#5e5038','#7a6a4c',
  '#12262e','#1a343e','#24444e','#345a66','#4e7a84',
  // characters: red markings, player white/orange, enemy tan, steel, olive, glass, player thruster blue
  '#6a1410','#b02418','#e8402a','#ff8a6a',
  '#6e727c','#cfd3da','#f6f6f2','#ff7414',
  '#3e3424','#6a5a3a','#9a8458','#c8b07c','#ece0b8',
  '#3e4c66','#6a7c9a','#a8b8d0',
  '#3a4226','#5c6838','#8a9658',
  '#3a8aff','#a8e0ff','#38c8ff','#c8f4ff','#1c2c50',
  // fire
  '#fffef0','#fff0a0','#ffd23c','#ffa21e','#f2681a','#c8401a','#86200f','#4a120c',
  // light smoke (lavender greys) and scorch
  '#c8c0d0','#9a94a8','#6e6a7a','#2a2220','#3a2a26'
];
const PAL = new Float32Array(64 * 3);
PAL_HEX.forEach((h, i) => PAL.set(hex(h), i * 3));
// haze mode swaps the 16 background colours (greens, earth, water) for pale, low-saturation versions
const PAL_HAZE = PAL.slice();
['#4c5a48','#56664f','#617058','#6c7b62','#7a876e','#88947a',
 '#5c5648','#686050','#766d5a','#847a66','#958a74',
 '#4a5c60','#53676c','#5e7378','#6c8186','#7e9296'].forEach((h, i) => PAL_HAZE.set(hex(h), (9 + i) * 3));
let haze = false;
// dither: 1 = 4x4 (default); the modes were cycled by a development key until 90 (the tools: __proto.setDith)
let dith = 1;
const FIRE = ['#fffef0','#fff0a0','#ffd23c','#ffa21e','#f2681a','#c8401a','#86200f','#4a120c'].map(hex);
const CHAR = hex('#22242c');
const C = {
  bg0: hex('#3e3424'), bg1: hex('#6a5a3a'), bg2: hex('#9a8458'), bg3: hex('#c8b07c'), bg4: hex('#ece0b8'),
  red: hex('#b02418'), red0: hex('#6a1410'), dk: hex('#33343b'), glass: hex('#3a8aff'),
  ol0: hex('#3a4226'), ol1: hex('#5c6838'), ol2: hex('#8a9658'), ol3: hex('#b4be80'),
  // player's ship: white with orange trim and a blue exhaust (after 09; the red and white before it was too close to Raiden II).
  // p0 is a little darker than the candidate shown (#80848e) to keep the outline on the light runway
  p0: hex('#6e727c'), p1: hex('#cfd3da'), p2: hex('#f6f6f2'), p3: hex('#ff7414'), eng: hex('#38c8ff'), eng2: hex('#c8f4ff'), pglass: hex('#1c2c50'),
};
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* ---------- math ---------- */
function hash(x, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => vnoise(x, z) * 0.6 + vnoise(x * 2.1 + 17, z * 2.1 + 5) * 0.3 + vnoise(x * 4.3 + 3, z * 4.3 + 11) * 0.1;
function qmul(a, b) {
  return [a[3]*b[0] + a[0]*b[3] + a[1]*b[2] - a[2]*b[1], a[3]*b[1] - a[0]*b[2] + a[1]*b[3] + a[2]*b[0],
          a[3]*b[2] + a[0]*b[1] - a[1]*b[0] + a[2]*b[3], a[3]*b[3] - a[0]*b[0] - a[1]*b[1] - a[2]*b[2]];
}
const qaxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
function qnorm(q) { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; q[0] /= l; q[1] /= l; q[2] /= l; q[3] /= l; return q; }
const qinv = q => [-q[0], -q[1], -q[2], q[3]];
function qrot(q, v) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const cx = y * v[2] - z * v[1] + w * v[0], cy = z * v[0] - x * v[2] + w * v[1], cz = x * v[1] - y * v[0] + w * v[2];
  return [v[0] + 2 * (y * cz - z * cy), v[1] + 2 * (z * cx - x * cz), v[2] + 2 * (x * cy - y * cx)];
}
const eulerQ = (yaw, pitch, roll) => qmul(qaxis(0, 1, 0, yaw), qmul(qaxis(1, 0, 0, pitch), qaxis(0, 0, 1, roll)));
function qFromVec(w, dt) { const l = Math.hypot(w[0], w[1], w[2]); if (l < 1e-6) return [0, 0, 0, 1]; return qaxis(w[0] / l, w[1] / l, w[2] / l, l * dt); }

/* ---------- WebGL2 setup ---------- */
const cv = document.getElementById('cv');
const gl = cv.getContext('webgl2', { antialias: false, depth: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) {
  document.getElementById('stage').innerHTML = '<p class="err">このブラウザでは WebGL2 が使えないため、試作を表示できません。Chrome、Edge、Firefox、Safari 15 以降で開いてください。</p>';
  return;
}
function sh(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function prog(vs, fs) {
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[name] = gl.getUniformLocation(p, name); }
  return { p, u };
}
const SCENE_VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
layout(location=2) in vec3 iP; layout(location=3) in vec3 iS; layout(location=4) in vec4 iQ; layout(location=5) in vec4 iC;
uniform vec3 uT, uLT, uR, uU, uD, lR, lU, lD; uniform vec2 uHalf, lS; uniform int uPass;
out vec3 vN; out vec3 vC; out float vM; out vec3 vW; out vec3 vL;
vec3 qrot(vec4 q, vec3 v){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
void main(){
  vec3 wp = iP + qrot(iQ, aP*iS);
  vec3 ql = wp - uLT;
  vec3 lc = vec3(dot(ql,lR)/lS.x, dot(ql,lU)/lS.x, dot(ql,lD)/lS.y);
  if(uPass==1){
    if((iC.w>0.5 && iC.w<2.5) || iC.w>3.5){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
    gl_Position = vec4(lc,1.0); return;
  }
  vN = qrot(iQ, aN); vC = iC.rgb; vM = iC.w; vW = wp; vL = lc*0.5+0.5;
  vec3 q = wp - uT;
  gl_Position = vec4(dot(q,uR)/uHalf.x, dot(q,uU)/uHalf.y, dot(q,uD)/150.0, 1.0);
}`;
const SCENE_FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN; in vec3 vC; in float vM; in vec3 vW; in vec3 vL;
uniform sampler2DShadow uSh; uniform vec3 uLdir; uniform vec4 uPL[8]; uniform int uNPL; uniform highp int uPass;
out vec4 o;
void main(){
  if(uPass==1){ o=vec4(1.0); return; }
  if(vM>0.5 && vM<1.5){ o=vec4(vC,0.5); return; }   // alpha: 0 background, 0.5 light/fx, 1 character
  vec3 n = normalize(vN);
  float s = 1.0;
  if(vL.x>0.0 && vL.x<1.0 && vL.y>0.0 && vL.y<1.0) s = texture(uSh, vec3(vL.xy, vL.z-0.0018));
  float diff = max(dot(n,-uLdir),0.0);
  vec3 col;
  if(vM>3.5) col = vC*(0.62 + 0.1*n.y + 0.45*diff);          // characters: bright, no ground shadow
  else if(vM>1.5) col = vC*(0.7 + 0.3*diff);                 // smoke
  else col = vC*(0.8 + 0.05*n.y + 0.42*diff)*(0.62 + 0.38*s); // background: low contrast, but cast shadows read clearly
  vec3 glow = vec3(1.0,0.55,0.2);
  for(int i=0;i<8;i++){
    if(i>=uNPL) break;
    vec3 d = uPL[i].xyz - vW; float dist = length(d); float rad = 3.0 + uPL[i].w*5.0;
    float f = max(0.0, 1.0 - dist/rad); f *= f;
    float nd = 0.45 + 0.55*max(dot(n, d/max(dist,0.001)),0.0);
    col += (vC*1.4 + 0.08)*glow*uPL[i].w*f*nd;
  }
  o = vec4(col, vM>3.5 ? 1.0 : 0.0);
}`;
const POST_VS = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.0-1.0,0.0,1.0); }`;
const POST_FS = `#version 300 es
precision highp float;
uniform sampler2D uC; uniform sampler2D uZ; uniform vec3 uPal[64]; uniform int uNP; uniform int uQ; uniform int uOL; uniform int uHaze; uniform int uDith; uniform vec3 uGB, uGC; uniform vec4 uSpot[6]; uniform vec4 uSrc[6]; uniform int uNS;
out vec4 o;
const float B[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy);
  ivec2 mx = textureSize(uC,0)-1;
  vec4 c4 = texelFetch(uC,p,0); vec3 c = c4.rgb; float a = c4.a;
  // haze mode: background only (not characters, fire or shadows) is pulled toward a pale grey-green and slightly dimmed
  if(uHaze==1 && a<0.25) c = mix(c, vec3(0.66,0.68,0.64), 0.4)*0.85;
  // the level's light: the background takes uGB, characters (alpha 1) the weaker uGC; fire keeps its own colour where it is bright
  { float lit = smoothstep(0.75, 1.0, max(c.r, max(c.g, c.b))) * step(c.b + 0.15, c.r); c = mix(c * mix(uGB, uGC, step(0.75, a)), c, lit); }
  // lights: uSpot = x, y, radius, state (0 white .. 1 red); uSrc = the lamp's x, y, kind (0 a tower: a narrow beam to a round spot; 1 a blimp: a fan), angle
  { vec2 sp2 = vec2(float(p.x), 319.0-float(p.y)); float ch = step(0.75, a);
    for(int i=0;i<6;i++){ if(i>=uNS) break; vec4 S = uSpot[i], L = uSrc[i]; vec2 q = sp2 - S.xy; float red = S.w;
      if(L.z < 0.5){
        vec3 lc = mix(vec3(1.0,0.90,0.55), vec3(1.0,0.22,0.10), red); float d0 = length(q);
        if(d0 < S.z){ c = mix(c*1.4 + lc*0.22*(1.0-ch), c*1.12, ch*0.8); if(d0 > S.z-2.0 && ch<0.5) c = mix(c, lc, 0.8); }
        else { vec2 ax = S.xy - L.xy; float len = length(ax); ax /= max(len, 1.0); vec2 v = sp2 - L.xy; float t = dot(v, ax), w = abs(v.x*ax.y - v.y*ax.x), hw = mix(2.0, S.z*0.96, clamp(t/max(len,1.0),0.0,1.0)); if(t > 0.0 && t < len && w < hw && ch<0.5) c += lc*(0.045 + 0.075*red) + (w > hw-1.2 ? lc*0.10 : vec3(0.0)); }
      } else {
        vec3 lc = mix(vec3(0.45,0.78,1.0), vec3(1.0,0.22,0.10), red); vec2 v = sp2 - L.xy; float ang = atan(v.y, v.x), da = abs(ang - L.w), dist = length(v);
        if(dist > 10.0 && da < S.z && ch<0.5){ c = c*1.2 + lc*(0.12 + 0.08*red); if((S.z - da)*dist < 2.0) c = mix(c, lc, 0.65); if(red < 0.5 && mod(dist, 26.0) < 2.0) c += lc*0.12; }
      } }
}
  float d = texelFetch(uZ,p,0).r;
  if(uOL==1){
    // alpha = character mask. Dark 1px outline outside characters, light rim on their upper-left edge.
    float aL = texelFetch(uC, clamp(p+ivec2(-1,0),ivec2(0),mx),0).a;
    float aR = texelFetch(uC, clamp(p+ivec2(1,0),ivec2(0),mx),0).a;
    float aU = texelFetch(uC, clamp(p+ivec2(0,1),ivec2(0),mx),0).a;
    float aD = texelFetch(uC, clamp(p+ivec2(0,-1),ivec2(0),mx),0).a;
    if(a<0.75){
      if(max(max(aL,aR),max(aU,aD))>0.75 && dot(c,vec3(0.3,0.59,0.11))<0.75) c = vec3(0.03,0.035,0.05);
    } else if(aL<0.75 || aU<0.75) c = mix(c, vec3(1.0,0.97,0.9), 0.5);
  }
  if(uQ==1){
    // dither modes (for comparison): 0 none, 1 4x4, 2 4x4 weak, 3 4x4 strong, 4 2x2, 5 4x4 on the background only
    float b = B[(p.x&3)+(p.y&3)*4]/16.0 - 0.47, amp = 0.055;
    if(uDith==0 || (uDith==5 && a>=0.75)) amp = 0.0;
    else if(uDith==2) amp = 0.0275;
    else if(uDith==3) amp = 0.11;
    else if(uDith==4){ int i2 = (p.x&1)+(p.y&1)*2; b = (float(i2==0?0:i2==1?2:i2==2?3:1)+0.5)/4.0 - 0.5; amp = 0.055*0.47/0.375; }
    vec3 cc = c + b*amp;
    float best = 1e9; vec3 bc = c;
    for(int i=0;i<64;i++){
      if(i>=uNP) break;
      vec3 e = uPal[i]-cc; float dd = dot(e*e, vec3(2.0,4.0,3.0));
      if(dd<best){ best=dd; bc=uPal[i]; }
    }
    c = bc;
  }
  o = vec4(c,1.0);
}`;
const BUL_VS = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec3 c;
uniform vec2 uRes; flat out float vK; flat out float vS; flat out float vA; flat out float vL; flat out float vR;
void main(){ gl_Position = vec4(a.x/uRes.x*2.0-1.0, 1.0-a.y/uRes.y*2.0, 0.0, 1.0); gl_PointSize = a.z; vK=a.w; vS=a.z; vA=c.x; vL=c.y; vR=c.z; }`;
const BUL_FS = `#version 300 es
precision highp float; flat in float vK; flat in float vS; flat in float vA; flat in float vL; flat in float vR; out vec4 o;
void main(){
  vec2 pc = (gl_PointCoord-0.5)*vS;
  if(vK<0.5){
    // enemy shell: a capsule along its velocity. white core, pink body, magenta rim, then a 1px dark edge
    float cs = cos(vA), sn = sin(vA);
    vec2 q = vec2(cs*pc.x + sn*pc.y, -sn*pc.x + cs*pc.y);
    float d = length(vec2(max(abs(q.x) - vL*0.5, 0.0), q.y));
    if(d > vR + 1.0) discard;
    // vK 0.4: a fast shell, red-orange (since 83; violet before, red-orange was the leading shell's); 0.2: violet, unused since 83
    vec3 rim = vec3(0.30,0.02,0.24), body = vec3(1.0,0.31,0.85), edge = vec3(0.80,0.08,0.45);
    if(vK > 0.3){ rim = vec3(0.30,0.04,0.02); body = vec3(1.0,0.38,0.16); edge = vec3(0.80,0.12,0.06); }
    else if(vK > 0.1){ rim = vec3(0.10,0.03,0.30); body = vec3(0.68,0.52,1.0); edge = vec3(0.42,0.22,0.92); }
    if(d > vR) o = vec4(rim,1.0);
    else if(d < vR*0.45) o = vec4(1.0,0.97,1.0,1.0);
    else if(d < vR*0.8) o = vec4(body,1.0);
    else o = vec4(edge,1.0);
  } else if(vK>2.5){
    // muzzle flash, under the enemy bullets and over everything else. vL: 0 the moment of firing, 1 fading; 2 / 3 the same for an all-round shot
    float ph = mod(vL, 2.0), cs = cos(vA), sn = sin(vA), r0 = length(pc);
    vec2 q = vec2(cs*pc.x + sn*pc.y, -sn*pc.x + cs*pc.y);
    float reach;
    if(vL > 1.5){ float a8 = abs(fract(atan(pc.y, pc.x)/0.7853982) - 0.5)*2.0; reach = vR*mix(0.55, 1.5, a8*a8*a8); }
    else { float an = abs(atan(q.y, q.x)); reach = vR*(0.55 + 1.35*pow(max(0.0, 1.0 - an/0.5), 1.5) + 0.75*pow(max(0.0, 1.0 - abs(an - 1.15)/0.35), 1.5)); }
    if(r0 > reach) discard;
    float f = r0/reach;
    o = ph < 0.5 ? (f < 0.62 ? vec4(1.0,1.0,0.92,1.0) : vec4(1.0,0.84,0.30,1.0)) : (f < 0.45 ? vec4(1.0,0.86,0.40,1.0) : vec4(0.95,0.48,0.10,1.0));
  } else if(vK>1.5){
    // warning chevron pointing up: amber with a dark edge
    float h = pc.y + 4.0, w = h*0.75;
    if(pc.y < -4.5 || pc.y > 4.5 || abs(pc.x) > w + 1.0) discard;
    o = (abs(pc.x) > w || pc.y > 3.5 || pc.y < -3.5) ? vec4(0.22,0.1,0.0,1.0) : vec4(1.0,0.72,0.12,1.0);
  } else {
    // the ship's shots. vL 0: the fan's; 1: a needle (longer); 2: heavy (twice as wide)
    if(abs(pc.x)>(vL>1.5?2.0:1.0)) discard;
    o = abs(pc.y)<vS*0.3 ? vec4(0.92,1.0,1.0,1.0) : vec4(0.45,0.85,1.0,1.0);
  }
}`;
const scene = prog(SCENE_VS, SCENE_FS), post = prog(POST_VS, POST_FS), bul = prog(BUL_VS, BUL_FS);

// cube geometry
const cube = [];
const faces = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
for (const n of faces) {
  const a = n.findIndex(v => v !== 0), s = n[a];
  const u = (a + 1) % 3, v = (a + 2) % 3;
  const corner = (cu, cv2) => { const p = [0, 0, 0]; p[a] = 0.5 * s; p[u] = cu * 0.5; p[v] = cv2 * 0.5; return [...p, ...n]; };
  const q = [corner(-1,-1), corner(1,-1), corner(1,1), corner(-1,1)];
  for (const i of [0, 1, 2, 0, 2, 3]) cube.push(...q[i]);
}
const IF = 14, MAXI = 64000;
const inst = new Float32Array(MAXI * IF);
const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
const cubeBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
const instBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
[[2,3,0],[3,3,12],[4,4,24],[5,4,40]].forEach(([loc, n, off]) => {
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, IF * 4, off); gl.vertexAttribDivisor(loc, 1);
});
const bulVao = gl.createVertexArray(); gl.bindVertexArray(bulVao);
const BF = 7; // x, y, point size, kind, angle, length, radius
const bulData = new Float32Array(BF * 2000);
const bulBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bulBuf); gl.bufferData(gl.ARRAY_BUFFER, bulData.byteLength, gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, BF * 4, 0);
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, BF * 4, 16);
const emptyVao = gl.createVertexArray();
gl.bindVertexArray(null);

function depthTex(w, h, compare) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (compare) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
  return t;
}
const SHS = 2048;
const shTex = depthTex(SHS, SHS, true);
const shFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0);
gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
const colTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, colTex);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
const zTex = depthTex(W, H, false);
const mainFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, mainFbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colTex, 0);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, zTex, 0);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);

const LDIR = (() => { const v = [0.75, -1, -0.4], l = Math.hypot(...v); return v.map(x => x / l); })();
const LR = (() => { const v = [LDIR[1], -LDIR[0], 0], l = Math.hypot(...v); return v.map(x => x / l); })();
const LU = [LR[1] * LDIR[2] - LR[2] * LDIR[1], LR[2] * LDIR[0] - LR[0] * LDIR[2], LR[0] * LDIR[1] - LR[1] * LDIR[0]];

/* ---------- instance writer ---------- */
let ni = 0;
function pushI(x, y, z, sx, sy, sz, qx, qy, qz, qw, r, g, b, m) {
  if (ni >= MAXI) return;
  const o = ni * IF;
  inst[o] = x; inst[o+1] = y; inst[o+2] = z; inst[o+3] = sx; inst[o+4] = sy; inst[o+5] = sz;
  inst[o+6] = qx; inst[o+7] = qy; inst[o+8] = qz; inst[o+9] = qw;
  inst[o+10] = r; inst[o+11] = g; inst[o+12] = b; inst[o+13] = m; ni++;
}

/* ---------- terrain ---------- */
const SEG = 32;
// The field is wider than the screen by SIDE px on either side (0: as wide as the screen). Positions called "screen" (scr, sx, bullets) are places of the
// field; the part of it that shows begins at camX and goes with the ship. The ground is made PAD cells wider on either side
let SIDE = 0, PAD = 0, TW = 64, X0 = -32, camX = 0, camR = 0;
function setSide(px) { SIDE = px; PAD = Math.ceil(px / PXU); TW = 64 + 2 * PAD; X0 = -32 - PAD; camX = camR = 0; segs.clear(); looseSegs.clear(); buildings = []; }
const inX = (x, m = 0) => x > camX + m && x < camX + W - m; // on the part that shows, m px inside its edges
const outX = v => v + Math.sign(v) * SIDE / PXU; // a place beyond the side of the field
const segs = new Map();
const BVS = 0.5;
let buildings = [];
/* ---------- authored layout: roads, river, compounds, landmarks ---------- */
// A smooth curve through [z, x] control points (cosine interpolation).
function curve(pts) {
  return z => {
    if (z <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const [z0, x0] = pts[i], [z1, x1] = pts[i + 1];
      if (z <= z1) { const f = (1 - Math.cos((z - z0) / (z1 - z0) * Math.PI)) / 2; return x0 + (x1 - x0) * f; }
    }
    return pts[pts.length - 1][1];
  };
}
// The main road is man-made: only straight north-south and east-west runs, laid out independently of the river.
// It keeps clear of the river along its long runs and crosses it only at right angles, on bridges (z 205 and z 975).
// The paved road only arrives with the town: it enters from the west edge at z 150. The farmland before it has dirt field tracks.
let LV = null, ROAD, ROAD_SEGS, riverX, riverW, GROUND, YARDS, RUNWAY, BRANCHES, BUILDINGS; // the level in play (levels.js), set by loadLevel
const ROAD_HALF = 1.6;
function roadNearest(x, z) {
  let best = 1e9, seg = null;
  for (const g of ROAD_SEGS) { const d = distSeg(x, z, g.a, g.b); if (d < best) { best = d; seg = g; } }
  return { d: best, seg };
}
function roadPoint(s) { // position and travel direction (toward larger s) at arc length s
  const g = ROAD_SEGS.find(g => s <= g.s0 + g.len) || ROAD_SEGS[ROAD_SEGS.length - 1];
  const f = clamp((s - g.s0) / g.len, 0, 1), dx = Math.sign(g.b[0] - g.a[0]), dz = Math.sign(g.b[1] - g.a[1]);
  return { x: g.a[0] + (g.b[0] - g.a[0]) * f, z: g.a[1] + (g.b[1] - g.a[1]) * f, dx, dz };
}
function roadSAtZ(z) { // first point of the road at depth z
  for (const g of ROAD_SEGS) if (g.vert && z >= Math.min(g.a[1], g.b[1]) && z <= Math.max(g.a[1], g.b[1])) return g.s0 + Math.abs(z - g.a[1]);
  return 0;
}
// layout rule check: long road runs stay at least this far from the water's edge; only east-west runs may cross (bridges)
function roadRiverViolations() {
  const out = [];
  for (const g of ROAD_SEGS) {
    if (!g.vert) continue;
    for (let z = Math.min(g.a[1], g.b[1]); z <= Math.max(g.a[1], g.b[1]); z += 1) {
      const gap = Math.abs(g.a[0] - riverX(z)) - riverW(z) - 1.4 - ROAD_HALF;
      if (gap < 1) out.push([g.a[0], z, +gap.toFixed(2)]);
    }
  }
  return out;
}
const BCOL = [null, hex('#5e6068'), hex('#4c4e55'), hex('#22242c'), hex('#5a3028'), hex('#46474f'), hex('#3a3024'), hex('#454c38'), hex('#7a7c84'), hex('#7c6438'),
  // 10.. the city: lit windows (warm, cool, red lamp), container colours, dark concrete, pale concrete
  hex('#ffc860'), hex('#f0e0b0'), hex('#e8402a'), hex('#5c3830'), hex('#31465c'), hex('#3c4e40'), hex('#34363e'), hex('#565a66'),
  // 18.. the frozen land: snow on a roof, its shaded edge
  hex('#8b95a4'), hex('#6c7686'),
  // 20.. the desert: mud brick, its shaded edge
  hex('#6f6049'), hex('#544834')];
// sections of ground (z where each starts). Peaks sit on plain ground (fields, lake, runway); rests sit on landmarks.
function groundAt(x, z) {
  const zz = z + (fbm(x * 0.05 + 3, z * 0.05) - 0.5) * 16;
  let g = 'field'; for (const [z0, name] of GROUND) if (zz >= z0) g = name; return g;
}
// colours and plants of a level; a level's own `look` replaces some of them
const LOOK0 = { water: '#1a343e', bank: ['#5e5038', '#7a6a4c'], ripple: [[0.2, 0.35, 0.4], [0.07, 0.15, 0.18]], crown: ['#1f301d', '#283c24', '#32482c', '#3d5534'], palms: 0, giants: 0, light: [1, 1, 1], lightChar: [1, 1, 1] };
let LOOK = LOOK0;
const CLEAR = []; // [x, z, radius]: ground enemies stand here, so no tree grows and no building is put over them (levels with `clear`)
const NESTS = []; // guns hidden in the forest, filled in by the level script: the terrain grows thick trees over them
const PADS = []; // concrete pads under every fixed gun, filled in by the level script
const inRect = (x, z, r) => x >= r[0] && x < r[2] && z >= r[1] && z < r[3];
function distSeg(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
  const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1);
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
function makeBuilding(spec) {
  const [x, z, wu, du, hh, kind] = spec;
  const w = Math.max(2, Math.round(wu / BVS)), d = Math.max(2, Math.round(du / BVS));
  const vox = new Uint8Array(w * d * hh), burn = new Uint8Array(w * d * hh);
  const hv = hash(Math.round(x * 7), Math.round(z * 3));
  const wallC = hv > 0.5 ? 1 : 2, roofC = kind === 'barn' ? 4 : kind === 'warehouse' || kind === 'shed' ? 5 : hv > 0.35 ? 4 : 5;
  for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
    let top = hh;
    if (kind === 'tank' && (i + 0.5 - w / 2) ** 2 + (k + 0.5 - d / 2) ** 2 > (w / 2) ** 2) continue;
    if (kind === 'pyramid') top = Math.min(hh, 2 * (1 + Math.floor(Math.min(i, k, w - 1 - i, d - 1 - k) / 2)));
    if (kind === 'cooling') { const q = (i + 0.5 - w / 2) ** 2 + (k + 0.5 - d / 2) ** 2, ro = w / 2; if (q > ro * ro || q < (ro - 2.2) ** 2) continue; }
    if (kind === 'tent') top = Math.max(1, Math.round(hh * (1 - Math.abs(i + 0.5 - w / 2) / (w / 2))));
    if (kind === 'hangar') top = Math.max(2, Math.round(hh * Math.sin(Math.PI * (i + 0.5) / w)));
    for (let j = 0; j < top; j++) {
      const edge = i === 0 || k === 0 || i === w - 1 || k === d - 1;
      let c = wallC;
      if (kind === 'crane' && j < hh - 2 && !((i < 2 || i >= w - 2) && (k < 2 || k >= d - 2))) continue;
      if (kind === 'pyramid') c = j === top - 1 ? (((i + k) % 5) ? 8 : 7) : (j & 1) ? 1 : 2;
      else if (kind === 'pillar') c = j === top - 1 ? 8 : 1;
      else if (kind === 'hut') c = j === top - 1 ? ((i + k) & 1 ? 6 : 9) : j < 2 ? 3 : 6;
      else if (kind === 'block') { const hw = hash(i * 5 + j * 91 + Math.round(x * 3), k * 7 + j * 13 + Math.round(z)); c = j === top - 1 ? (edge ? 17 : (i > 2 && i < 6 && k > 2 && k < 6) ? 5 : 16) : edge && j % 3 === 1 && (i + k) % 2 === 0 ? (hw < 0.3 ? 10 : hw < 0.36 ? 11 : 3) : hv > 0.5 ? 16 : 5; if (j === top - 1 && (i === 0 && k === 0 || i === w - 1 && k === d - 1) && hh > 14) c = 12; }
      else if (kind === 'row') { const hw = hash(i * 5 + Math.round(x * 3), k * 7 + j * 13 + Math.round(z)); c = j === top - 1 ? (hv > 0.6 ? 4 : hv > 0.3 ? 16 : 6) : edge && j === 1 && (i + k) % 3 === 0 ? (hw < 0.5 ? 10 : 3) : 5; }
      else if (kind === 'snowhouse') { const hw = hash(i * 5 + Math.round(x * 3), k * 7 + j * 13 + Math.round(z)); c = j === top - 1 ? (edge ? 19 : 18) : edge && j === 1 && (i + k) % 3 === 0 && hw < 0.4 ? 10 : 6; }
      else if (kind === 'mud') c = j === top - 1 ? (edge ? 21 : 20) : edge && j === 1 && (i + k) % 4 === 1 ? 3 : 21;
      else if (kind === 'cont') c = j === top - 1 && (k & 1) ? 13 + Math.floor(hv * 3) : 13 + Math.floor(hv * 3);
      else if (kind === 'crane') c = j >= hh - 2 ? (i === 0 && k === 0 ? 12 : 9) : 5;
      else if (kind === 'cooling') c = j === top - 1 ? (((i + k) & 3) === 0 ? 12 : 17) : j > top - 4 ? 4 : 2;
      else if (kind === 'mill') c = j === top - 1 ? ((k % 6) === 0 ? 3 : (i % 8 === 3 && k % 6 > 1 && k % 6 < 5) ? 10 : 16) : edge && j === 2 && (i + k) % 2 ? 10 : 5;
      else if (kind === 'tent') c = j === top - 1 ? 7 : 5;
      else if (kind === 'chimney') c = j >= hh - 2 ? 3 : j === Math.floor(hh * 0.7) ? 4 : 2;
      else if (kind === 'tank') c = j === top - 1 ? 5 : 8;
      else if (kind === 'hangar') c = j === top - 1 ? 7 : (k === 0 && j < top - 2 && i > 1 && i < w - 2) ? 3 : 2;
      else if (j === top - 1) c = roofC;
      else if ((kind === 'house' || kind === 'tower' || kind === 'ruin') && edge && j % 2 === 1 && (i + k) % 2 === 0) c = 3;
      vox[(j * d + k) * w + i] = c;
    }
  }
  const b = { x, z, y: 1, w, d, hh, vox, burn };
  if (kind === 'ruin') { // knock holes, scorch, then let what is left settle
    for (let j = 0; j < hh; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
      const idx = (j * d + k) * w + i, r = hash(i * 31 + j * 7 + Math.round(x), k * 13 + j + Math.round(z));
      if (r < 0.25 + j * 0.1) vox[idx] = 0; else if (r > 0.75) burn[idx] = 1;
    }
    settleColumns(b);
  }
  return b;
}
function settleColumns(b) {
  for (let k = 0; k < b.d; k++) for (let i = 0; i < b.w; i++) {
    const col = [];
    for (let j = 0; j < b.hh; j++) { const idx = (j * b.d + k) * b.w + i; if (b.vox[idx]) col.push([b.vox[idx], b.burn[idx]]); b.vox[idx] = 0; b.burn[idx] = 0; }
    col.forEach(([c, bn], j) => { const idx = (j * b.d + k) * b.w + i; b.vox[idx] = c; b.burn[idx] = bn; });
  }
}
// grounds with cells of their own: (x, z, ix, iz, hv, distance from the river's middle, its half width) -> [type, height, colour, trees] or null (the ordinary cell)
const HX = {}; const hx6 = k => HX[k] || (HX[k] = hex(k));
const NIGHT = [10, 0.1, [0.06, 0.08, 0.12], 0], DECK = ['#2b3140', '#363d4e', '#414a5d', '#57627a', '#8b97ad'].map(hex); // a cell of the night (nothing there: the land far below is drawn by nightPlane), the colours of decks
// plates of a deck, with seams and a few darker ones
function plate(ix, iz, a, b) { const x = ((ix % a) + a) % a, z = ((iz % b) + b) % b; return x === 0 || z === 0 ? DECK[0] : hash(Math.floor(ix / a) * 5 + 1, Math.floor(iz / b) * 3) < 0.3 ? DECK[1] : DECK[2]; }
const deckEdge = (iz, lamp = 9) => [6, 3.3, (iz % lamp) === 0 ? hex('#e8402a') : DECK[4], 0, (iz % lamp) === 0 ? 1 : 0];
const SPECIAL = {
  // estuary: open shallow water with mangrove islets and sandbars, the boats' channel kept clear
  delta(x, z, ix, iz, hv, dr, rw) {
    const f = fbm(x * 0.07 + 9, z * 0.07 + 4) + Math.min(0, (dr - rw - 1) * 0.09);
    if (f > 0.60) return [5, 1, hx6(hv < 0.5 ? '#192620' : '#1f2d23'), 0.7];
    if (f > 0.55) return [4, 0.8, hx6(hv < 0.5 ? '#625842' : '#70654d'), 0];
    if (f > 0.49) return [3, 0.5, hx6('#385552'), 0];
    return [3, 0.45, hx6('#28454d'), 0];
  },
  // unbroken canopy: no water, no clearing; clay paths wind between the trees
  canopy(x, z, ix, iz, hv) {
    const p = Math.abs(x - 10 * Math.sin(z * 0.045) - 4 * Math.sin(z * 0.13 + 1)), q = Math.abs(x + 12 - 9 * Math.sin(z * 0.06 + 2));
    if (p < 1.3 || q < 0.9) return [8, 1, hx6(hv < 0.5 ? '#6a4630' : '#74503a'), 0];
    return [5, 1 + Math.round(fbm(x * 0.1, z * 0.1) * 4) / 2, hx6(hv < 0.5 ? '#16301c' : '#1c3a20'), 0.4];
  },
  // a great river crossed at its full width: open water from edge to edge, sandbanks here and there
  great(x, z) {
    const f = fbm(x * 0.045 + 31, z * 0.06 + 7);
    if (f > 0.72) return [4, 0.7, hx6('#7f7252'), 0];
    return [3, 0.45, hx6(f > 0.66 ? '#55533d' : '#444435'), 0];
  },
  // stone city: paved courts in a grid of causeways and basins
  ruins(x, z, ix, iz, hv) {
    const gx = ((x + 60) % 20 + 20) % 20, gz = ((z) % 26 + 26) % 26;
    if (gx < 2.2 || gz < 2.2) return [6, 1.2, hx6(((ix ^ iz) & 1) ? '#5c5a52' : '#636158'), 0];
    if (gx > 14 && gz > 18) return [3, 0.4, hx6('#253f3c'), 0];
    const m = fbm(x * 0.16 + 3, z * 0.16 + 8);
    if (m > 0.58) return [0, 1, hx6(hv < 0.5 ? '#333f29' : '#3b4731'), 0.12];
    return [6, 1, hx6((((ix >> 1) + (iz >> 1)) & 1) ? '#47463f' : '#413f39'), 0];
  },
  // rice terraces: steps of water between earth dikes, following the lie of the land
  terrace(x, z, ix, iz, hv) {
    const e = fbm(x * 0.028 + 12, z * 0.03 + 2) * 11 + x * 0.06, lv = Math.floor(e), fr = e - lv;
    if (fr < 0.13) return [8, 1 + lv * 0.35, hx6(hv < 0.5 ? '#4a412a' : '#423925'), 0.02];
    const k = (lv * 7 + 3) % 5;
    if (k < 3) return [4, 0.8 + lv * 0.35, hx6(k === 0 ? '#3c4c51' : k === 1 ? '#35454a' : '#425253'), 0]; // flooded: a pale mirror
    return [1, 0.9 + lv * 0.35, hx6((iz & 1) ? (k === 3 ? '#53582e' : '#424d28') : (k === 3 ? '#4b5128' : '#3a4524')), 0];
  },
  // lotus swamp: dark still water, pads in clumps, dead trees
  swamp(x, z, ix, iz, hv) {
    const f = fbm(x * 0.09 + 5, z * 0.09 + 20);
    if (f > 0.52 && hash(ix * 3 + 1, iz * 5 + 2) > 0.42) return [3, 0.55, hx6(hv < 0.12 ? '#b8a0a8' : hv < 0.55 ? '#4e6e3a' : '#3e5c34'), 0];
    return [3, 0.45, hx6('#1e2c2c'), 0];
  },
  // ---- the city at night ----
  // docks: piers of concrete between basins of black water, a crane track along each edge
  dock(x, z, ix, iz, hv) {
    const pz = ((z % 44) + 44) % 44, pier = pz < 24, inner = Math.abs(x) < 25 - ((Math.floor(z / 44) & 1) ? 0 : 6);
    if (!pier && x > -22) return [3, 0.45, hx6('#1d2e38'), 0];
    if (pier && (pz < 1 || pz > 23)) return [6, 1.3, hx6((ix & 3) < 2 ? '#8a7434' : '#33343b'), 0];
    if (pier && (pz > 3 && pz < 3.9 || pz > 19 && pz < 19.9)) return [6, 1, hx6((ix & 1) ? '#22242c' : '#4c4e55'), 0];
    if (pier && ix % 12 === 5 && pz > 1.5 && pz < 2.6) return [6, 1, hx6('#ffd890'), 0, 1];
    return [6, 1, hx6((((ix >> 2) + (iz >> 2)) & 1) ? '#43464e' : '#3c3f47'), 0];
  },
  // tank farm: round bunds in a grid, pipes between them
  farm(x, z, ix, iz, hv) {
    const gx = ((x + 60) % 15 + 15) % 15, gz = ((z) % 17 + 17) % 17, q = Math.hypot(gx - 7.5, gz - 8.5);
    if (q < 5.8 && q > 4.9) return [6, 1.5, hx6('#63656e'), 0];
    if (q <= 4.9) return [8, 0.8, hx6(hv < 0.5 ? '#3a3230' : '#342d2c'), 0];
    if (gx < 1.9 && gx > 0.1) return [6, 1.25, hx6(gx < 0.8 ? '#7c6438' : gx < 1.3 ? '#5e6068' : '#4a5c50'), 0];
    if (gz < 1) return [6, 1.25, hx6('#5a5c64'), 0];
    if (ix % 15 === 14 && iz % 17 === 1) return [6, 1, hx6('#ffd890'), 0, 1];
    return [6, 1, hx6(hv < 0.3 ? '#42444a' : hv < 0.7 ? '#3c3e45' : '#47494f'), 0];
  },
  // marshalling yard: parallel rails from edge to edge of the screen, sleepers, a few signal lamps
  rails(x, z, ix, iz, hv) {
    const g = ((ix % 7) + 7) % 7;
    if (g === 1 || g === 4) return [6, 1.2, hx6((iz & 1) ? '#6a6c76' : '#62646e'), 0];
    if (g >= 1 && g <= 4) return [8, 1, hx6((iz % 3) === 0 ? '#3c2f26' : hv < 0.5 ? '#3a3937' : '#33322f'), 0];
    if (g === 6 && (iz % 23) === 4) return [6, 1.4, hx6((ix & 2) ? '#58d090' : '#e85030'), 0, 1];
    return [8, 1, hx6(hv < 0.5 ? '#3f3d3b' : '#383634'), 0];
  },
  // old quarter: crooked lanes between small roofs (the roofs are buildings), lamps at the corners
  quarter(x, z, ix, iz, hv) {
    const a = Math.abs(x - 7 * Math.sin(z * 0.07) - 5), b = Math.abs(x + 14 - 5 * Math.sin(z * 0.1 + 2)), c = Math.abs(((z + 4 * Math.sin(x * 0.15)) % 19 + 19) % 19 - 9);
    if (a < 1.4 || b < 1.1 || c < 0.9) { if (hash(ix, iz) < 0.012) return [2, 1, hx6('#ffc860'), 0, 1]; return [2, 1, hx6(((ix + iz) & 1) ? '#4f463e' : '#463e37'), 0]; }
    const m = fbm(x * 0.2 + 4, z * 0.2);
    if (m > 0.62) return [0, 1, hx6('#263028'), 0.25];
    return [6, 1, hx6(hv < 0.5 ? '#38343a' : '#322e34'), 0];
  },
  // steelworks: black floors cut by channels of molten metal
  steel(x, z, ix, iz, hv) {
    const gx = ((x + 60) % 22 + 22) % 22, gz = ((z) % 30 + 30) % 30, chan = gx > 10 && gx < 11.2 || gz > 14 && gz < 15.1 && gx > 10 || Math.abs(gx - 16) < 3 && Math.abs(gz - 24) < 2.4;
    if (chan) return [6, 0.7, hx6(hv < 0.4 ? '#f2901e' : hv < 0.8 ? '#e0661a' : '#ffb83c'), 0, 2];
    const near = gx > 9 && gx < 12.2 || gz > 13 && gz < 16.1 && gx > 9 || Math.abs(gx - 16) < 4 && Math.abs(gz - 24) < 3.4;
    if (near) return [6, 1.1, hx6('#4e2c20'), 0];
    if (gx < 1) return [6, 1, hx6((iz & 3) < 2 ? '#8a7434' : '#2a2a30'), 0];
    return [6, 1, hx6((((ix >> 1) ^ (iz >> 1)) & 1) ? '#34323a' : '#2e2c34'), 0];
  },
  // interchange: wide asphalt, curved lanes over it
  inter(x, z, ix, iz, hv) {
    const m = ((z % 88) + 88) % 88, r1 = Math.abs(Math.hypot(x - 30, m - 44) - 24), r2 = Math.abs(Math.hypot(x + 30, m - 44) - 24), mid = Math.abs(x);
    const rd = Math.min(r1, r2, mid < 5 ? mid : 99);
    if (mid < 5 || r1 < 3.4 || r2 < 3.4) {
      if (mid < 0.5 || Math.abs(rd - 0) < 0.4 && mid >= 5) return [2, 1.2, hx6((iz & 3) < 2 ? '#b09850' : '#3c3d44'), 0];
      if (mid >= 4.4 && mid < 5 || r1 > 2.9 && r1 < 3.4 || r2 > 2.9 && r2 < 3.4) return [2, 1.5, hx6('#777a84'), 0];
      return [2, 1.2, hx6(hv < 0.5 ? '#3c3d44' : '#38393f'), 0];
    }
    if ((ix % 11) === 3 && (iz % 11) === 5) return [0, 1.4, hx6('#ffd890'), 0, 1];
    const g = fbm(x * 0.12 + 7, z * 0.12 + 3); return [0, 1, hx6(g < 0.5 ? '#26322a' : '#2d3a30'), g > 0.6 ? 0.3 : 0.02];
  },
  // towers: a grid of streets under tall blocks (the blocks are buildings)
  grid(x, z, ix, iz, hv) {
    const gx = ((x + 60) % 20 + 20) % 20, gz = ((z) % 22 + 22) % 22;
    if (gx < 5 || gz < 5) {
      if ((gx < 5 && Math.abs(gx - 2.5) < 0.5 && (iz & 3) < 2 && gz >= 5) || (gz < 5 && Math.abs(gz - 2.5) < 0.5 && (ix & 3) < 2 && gx >= 5)) return [2, 1, hx6('#9a9aa0'), 0];
      if (hash(ix * 3, iz * 7) < 0.01) return [2, 1, hx6(hv < 0.5 ? '#ffe8b0' : '#e8402a'), 0, 1];
      return [2, 1, hx6(hv < 0.5 ? '#34353c' : '#303138'), 0];
    }
    return [6, 1.2, hx6((ix + iz) & 1 ? '#4b4d58' : '#454752'), 0];
  },
  // power plant: cooling ponds, gravel, rows of plinths
  plant(x, z, ix, iz, hv) {
    const gz = ((z) % 48 + 48) % 48;
    if (gz > 30 && gz < 44 && (x < -8 || x > 6)) return gz > 31 && gz < 43 && (x < -9 || x > 7) ? [3, 0.45, hx6('#25424a'), 0] : [6, 1.2, hx6('#6a6c74'), 0];
    if (gz < 1.2) return [6, 1.2, hx6((ix & 3) < 2 ? '#8a7434' : '#33343b'), 0];
    const px = ((x + 60) % 9 + 9) % 9, pz = gz % 9; if (gz < 28 && px < 3.4 && pz < 3.4) return [6, 1.3, hx6('#565a62'), 0];
    if (hash(ix * 5, iz * 3) < 0.004) return [6, 1, hx6('#ffd890'), 0, 1];
    return [8, 1, hx6(hv < 0.35 ? '#44464a' : hv < 0.7 ? '#3d4044' : '#4a4b4e'), 0];
  },
  // the elevated road of the last stretch: a wide deck, and far below it the streets
  viaduct(x, z, ix, iz, hv) {
    const a = Math.abs(x);
    if (a < 16) {
      if (a > 15) return [2, 4, hx6('#7c7f8a'), 0];
      if (a > 14.2) return [2, 3.2, hx6((iz % 9) === 0 ? '#ffd890' : '#4a4b52'), 0, (iz % 9) === 0 ? 1 : 0];
      if ((Math.abs(a - 5) < 0.6) && (iz % 8) < 4) return [2, 3.2, hx6('#8e9098'), 0];
      if ((iz % 24) === 0) return [2, 3.2, hx6('#2a2b30'), 0];
      return [2, 3.2, hx6(hv < 0.5 ? '#3d3e45' : '#393a40'), 0];
    }
    const gx = ((x + 60) % 8 + 8) % 8, gz = ((z) % 10 + 10) % 10; if (gx < 2 || gz < 2) return hash(ix * 3, iz * 7) < 0.06 ? [2, 0.3, hx6('#ffc860'), 0, 1] : [2, 0.3, hx6('#23242b'), 0];
    return [6, 0.5 + Math.floor(hash(Math.floor((x + 60) / 8), Math.floor(z / 10)) * 4) * 0.4, hx6(hash(ix * 7, iz * 9) < 0.05 ? '#ffc860' : hv < 0.5 ? '#2b2d36' : '#272932'), 0, hash(ix * 7, iz * 9) < 0.05 ? 1 : 0];
  },
  // ---- the frozen land ---- (type 9: ice, which breaks)
  // pack ice: floes between leads of black water
  pack(x, z, ix, iz, hv) {
    const f = fbm(x * 0.075 + 3, z * 0.075 + 11), g = Math.abs(vnoise(x * 0.11 + 40, z * 0.11) - 0.5);
    if (f < 0.4 || g < 0.035) return [3, 0.45, hx6('#14242e'), 0];
    if (f < 0.43 || g < 0.06) return [9, 0.75, hx6('#6f8593'), 0];
    return [9, 0.95, hx6(hv < 0.5 ? '#57646f' : '#525f6b'), 0];
  },
  // conifers under snow, sledge tracks between them
  taiga(x, z, ix, iz, hv) {
    const p = Math.abs(x - 9 * Math.sin(z * 0.05) - 3), q = Math.abs(x + 15 - 6 * Math.sin(z * 0.07 + 1));
    if (p < 1.6 || q < 1.3) return [8, 1, hx6(Math.abs(p - 0.8) < 0.35 || Math.abs(q - 0.7) < 0.3 ? '#434b59' : '#565e6c'), 0];
    const f = fbm(x * 0.06 + 22, z * 0.06 + 2);
    return f > 0.46 ? [5, 1 + Math.round((f - 0.46) * 6) / 2, hx6(hv < 0.5 ? '#3d4753' : '#444e5a'), 0.4] : [0, 1, hx6(hv < 0.5 ? '#59616f' : '#535b69'), 0.02];
  },
  // a frozen lake: one sheet, dark ice swept by the wind, pale cracks
  icelake(x, z, ix, iz, hv) {
    const g = Math.abs(vnoise(x * 0.08 + 9, z * 0.08 + 4) - 0.5), w = fbm(x * 0.05 + 2, z * 0.11 + 7);
    if (g < 0.018) return [9, 0.9, hx6('#7e97a3'), 0];
    return [9, 0.9, hx6(w > 0.56 ? (hv < 0.5 ? '#5a6773' : '#54616d') : w > 0.5 ? '#4a5b66' : (hv < 0.5 ? '#3c4f5b' : '#39505c')), 0];
  },
  // the station: tracks along the line, platforms, trodden snow
  station(x, z, ix, iz, hv) {
    const a = x - 7;
    if (Math.abs(a) < 7) {
      const m = ((ix - 1) % 5 + 5) % 5;
      if (m === 1 || m === 3) return [6, 1.2, hx6('#767c88'), 0];
      if (m >= 1 && m <= 3) return [8, 1, hx6((iz % 3) === 0 ? '#3b3129' : '#4c525d'), 0];
      return [6, 1.4, hx6((iz % 12) === 3 ? '#ffd890' : '#5b616d'), 0, (iz % 12) === 3 ? 1 : 0];
    }
    if (Math.abs(a) < 9) return [6, 1.8, hx6(Math.abs(a) < 7.6 ? '#8a7434' : '#4c505a'), 0];
    const p = Math.abs(((z + 3 * Math.sin(x * 0.2)) % 24 + 24) % 24 - 12); if (p < 1.2) return [8, 1, hx6('#484f5b'), 0];
    return [0, 1.1, hx6(hv < 0.5 ? '#596270' : '#535c6a'), hash(ix * 3, iz) < 0.02 ? 1 : 0];
  },
  // a glacier: steps of blue ice too thick to break, black crevasses across them
  glacier(x, z, ix, iz, hv) {
    const e = fbm(x * 0.03 + 5, z * 0.045 + 8) * 9 + z * 0.05, lv = Math.floor(e), fr = e - lv, c = Math.abs(vnoise(x * 0.06 + 70, z * 0.14 + 3) - 0.5);
    if (c < 0.022) return [6, 0.3, hx6('#101b26'), 0];
    if (c < 0.05) return [6, 1 + (lv & 3) * 0.3, hx6('#6d8da0'), 0];
    const k = lv & 3; return [6, 1 + k * 0.4, hx6(fr < 0.16 ? '#647c8d' : k === 0 ? '#385466' : k === 1 ? '#405d70' : k === 2 ? '#4a6577' : '#334c5c'), 0];
  },
  // a braided river, frozen: ribbons of ice between bars of gravel and snow
  braids(x, z, ix, iz, hv) {
    const a = Math.abs(x - 12 * Math.sin(z * 0.035) - 6), b = Math.abs(x + 11 - 10 * Math.sin(z * 0.045 + 2)), c = Math.abs(x - 2 + 15 * Math.sin(z * 0.03 + 4)), d = Math.min(a - 6.2, b - 5.4, c - 4.2);
    if (d < 0) return [9, 0.85, hx6(d > -0.8 ? '#6c828e' : hv < 0.5 ? '#40545f' : '#3c505b'), 0];
    if (d < 1) return [4, 1, hx6('#4b463f'), 0];
    return [0, 1.2, hx6(hv < 0.5 ? '#565e6b' : '#4f5764'), 0.03];
  },
  // a quarry: grey terraces down into pits, snow on the ledges
  quarry(x, z, ix, iz, hv) {
    const q = Math.min(Math.hypot(x + 13, ((z % 46) + 46) % 46 - 23), Math.hypot(x - 15, (((z + 23) % 46) + 46) % 46 - 23)) / 3.2, k = Math.floor(q), fr = q - k;
    if (q > 5) return [0, 1.6, hx6(hv < 0.5 ? '#565d69' : '#4f5662'), 0];
    if (fr > 0.82) return [8, 0.4 + k * 0.25, hx6('#737c89'), 0];
    return [8, 0.4 + k * 0.25, hx6(((ix + iz) & 1) ? (k & 1 ? '#3f3f44' : '#37373c') : (k & 1 ? '#3b3b40' : '#333338')), 0];
  },
  // an air base: runways cleared to dark concrete, banks of snow
  snowbase(x, z, ix, iz, hv) {
    const a = Math.abs(x - 3), cross = Math.abs(((z % 70) + 70) % 70 - 35);
    if (a < 8.5 || cross < 5) {
      if (a < 8.5 && (a < 0.5 && (iz & 7) < 4) || cross < 0.5 && (ix & 7) < 4 && a >= 8.5) return [7, 1, hx6('#9a9ca4'), 0];
      if (a > 7.6 && a < 8.5 && cross >= 5) return [7, 1, hx6((iz % 7) === 0 ? '#8fd0ff' : '#585c66'), 0, (iz % 7) === 0 ? 1 : 0];
      return [7, 1, hx6(hv < 0.5 ? '#3e4149' : '#3a3d45'), 0];
    }
    if (a < 9.8 || cross < 6.3) return [0, 1.9, hx6('#6b7583'), 0];
    return [0, 1.1, hx6(hv < 0.5 ? '#57606d' : '#515a67'), 0];
  },
  // a frozen bay: ice to the horizon, ridges where it was pushed together
  bay(x, z, ix, iz, hv) {
    const g = Math.abs(vnoise(x * 0.06 + 31, z * 0.06 + 17) - 0.5), w = fbm(x * 0.04 + 12, z * 0.07);
    if (g < 0.02) return [9, 1.35, hx6('#788e9b'), 0];
    return [9, 0.95, hx6(w > 0.55 ? '#566370' : (hv < 0.5 ? '#435863' : '#3f545f')), 0];
  },
  // ---- the desert ----
  // crescent dunes: a lit windward face, a dark slip face
  dunes(x, z, ix, iz, hv) {
    const w = vnoise(x * 0.04 + 3, z * 0.03 + 8) * 3.2, p = ((z * 0.06 + w + Math.sin(x * 0.11 + w * 2) * 0.35) % 1 + 1) % 1;
    return [8, 1 + (p > 0.45 ? 0.5 : 0) + (p > 0.75 && p < 0.9 ? 0.5 : 0), hx6(p > 0.86 ? '#362c22' : p > 0.7 ? '#75654c' : p > 0.35 ? (hv < 0.5 ? '#635541' : '#5e513d') : (hv < 0.5 ? '#574a38' : '#524635')), 0];
  },
  // red mesas: stepped rock, gullies of dark gravel between
  mesa(x, z, ix, iz, hv) {
    const f = vnoise(x * 0.055 + 60, z * 0.045 + 21) * 0.75 + vnoise(x * 0.13 + 5, z * 0.13) * 0.25, k = Math.floor(f * 8) + 1, fr = f * 8 + 1 - k;
    if (f < 0.43) return [8, 0.8, hx6(hv < 0.5 ? '#40352d' : '#3a3029'), 0];
    return [8, 1 + (k - 4) * 0.55, hx6(fr < 0.22 ? '#30221e' : fr > 0.8 ? '#76594a' : (k & 1) ? (hv < 0.5 ? '#5f463c' : '#594137') : (hv < 0.5 ? '#543d34' : '#4e3930')), 0];
  },
  // a salt flat: polygons with raised pale rims
  salt(x, z, ix, iz, hv) {
    const c = 7, gx = Math.floor(x / c), gz = Math.floor(z / c); let a = 1e9, b = 1e9;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const px = (gx + i + 0.15 + hash(gx + i, gz + j) * 0.7) * c, pz = (gz + j + 0.15 + hash(gz + j, gx + i + 9) * 0.7) * c, d = (x - px) * (x - px) + (z - pz) * (z - pz); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const e = Math.sqrt(b) - Math.sqrt(a);
    return [8, e < 0.8 ? 1.15 : 1, hx6(e < 0.8 ? '#746d60' : fbm(x * 0.06, z * 0.06 + 4) > 0.52 ? (hv < 0.5 ? '#564f45' : '#524b41') : (hv < 0.5 ? '#4c453c' : '#484138')), 0];
  },
  // an oasis: a pool, a ring of reeds and palms, plots, trodden paths
  oasis(x, z, ix, iz, hv) {
    const q = Math.hypot((x + 4) / 13, (((z - 440) % 58 + 58) % 58 - 30) / 17) + (fbm(x * 0.12, z * 0.12) - 0.5) * 0.35;
    if (q < 0.82) return [3, 0.45, hx6('#24464c'), 0];
    if (q < 0.95) return [4, 0.8, hx6('#5d553f'), 0];
    if (q < 1.3) return [5, 1, hx6(hv < 0.5 ? '#2c3a24' : '#33432a'), 0.28];
    const p = Math.abs(x - 14 - 5 * Math.sin(z * 0.06)); if (p < 1.4) return [8, 1, hx6('#6c5f4a'), 0];
    if (q < 1.75 && (ix % 7 + 7) % 7 && (iz % 9 + 9) % 9) return [1, 1, hx6((Math.floor(ix / 7) + Math.floor(iz / 9)) & 1 ? '#384630' : '#43492f'), 0];
    return [8, 1, hx6(hv < 0.5 ? '#5d503c' : '#564a37'), hash(ix, iz * 3) < 0.012 ? 1 : 0];
  },
  // an oil field: black-stained pads, bundles of pipes running straight, tracks
  oilfield(x, z, ix, iz, hv) {
    const a = ((x - 10) % 26 + 26) % 26, b = ((z % 44) + 44) % 44;
    if (a < 4.2) return (Math.floor(a) === 0 || Math.floor(a) === 2) ? [6, 1.6, hx6((iz % 11) === 0 ? '#86331f' : '#676a70'), 0] : [8, 0.9, hx6('#2e2822'), 0];
    if (b < 3.2) return (Math.floor(b) === 1) ? [6, 1.5, hx6((ix % 11) === 0 ? '#86331f' : '#5b5e64'), 0] : [8, 0.95, hx6('#332c25'), 0];
    const px = ((x - 25) % 26 + 26) % 26 - 13 + 4, pz = b - 24, st = fbm(x * 0.14 + 2, z * 0.14 + 9);
    if (Math.abs(px) < 6 && Math.abs(pz) < 8) return [6, 1, hx6(st > 0.55 ? '#25211d' : (Math.abs(px) > 5 || Math.abs(pz) > 7) ? '#6b6252' : '#4c463c'), 0];
    return [8, 1, hx6(st > 0.64 ? '#322a22' : hv < 0.5 ? '#5a4d3b' : '#534736'), 0];
  },
  // evaporation ponds: rectangles of brine in many colours, pale dykes between
  ponds(x, z, ix, iz, hv) {
    const row = Math.floor(z / 15), off = hash(row, 5) * 9, gx = Math.floor((x + off) / 14), lx = (x + off) - gx * 14, lz = z - row * 15;
    if (lx < 1.3 || lz < 1.3) return [8, 1.4, hx6(hv < 0.5 ? '#6a6254' : '#645c4f'), 0];
    const c = ['#2d4c4b', '#38534a', '#5a4435', '#465038', '#2d434d', '#655644'][Math.floor(hash(gx * 3, row * 7) * 6)], edge = lx < 2.2 || lz < 2.2;
    return [4, 0.6, hx6(edge ? '#675f51' : c), 0];
  },
  // rows of solar panels, dark blue, on raked sand
  solar(x, z, ix, iz, hv) {
    const a = ((z % 8) + 8) % 8, road = Math.abs(((x + 2) % 30 + 30) % 30 - 15); if (road < 1.8) return [8, 1, hx6('#695d49'), 0];
    if (a < 4) return [6, 1.3 + (a < 2 ? 0.4 : 0), hx6(Math.floor(a) === 0 ? '#7d8ca0' : (ix % 5 + 5) % 5 === 0 ? '#1a2636' : '#2a3e58'), 0];
    return [8, 1, hx6(a < 5 ? '#39322a' : hv < 0.5 ? '#5a4e3c' : '#544937'), 0];
  },
  // a launch site: concrete slabs, crawler rails, burnt rings on the pads
  launch(x, z, ix, iz, hv) {
    const zz = ((z % 62) + 62) % 62 - 31, r = Math.hypot(x - (Math.floor(z / 62) & 1 ? 12 : -12), zz);
    if (r < 11) return [7, 1, hx6(r < 3 ? '#1b1a1a' : r < 6 ? '#2a2826' : r > 10 ? '#8a7434' : (Math.floor(r) & 1) ? '#3e3b38' : '#43403c'), 0];
    const a = Math.abs(x - 1); if (a > 2 && a < 3.2) return [6, 1.15, hx6((iz % 3) ? '#70717a' : '#3a3b42'), 0];
    if (a < 5) return [7, 1, hx6((iz % 4) ? '#4a4843' : '#3d3b37'), 0];
    if (Math.abs(x) > 27) return [8, 1, hx6(hv < 0.5 ? '#5b4e3b' : '#554937'), 0];
    return [7, 1, hx6((ix % 9 + 9) % 9 === 0 || (iz % 9 + 9) % 9 === 0 ? '#393732' : ((Math.floor(ix / 9) + Math.floor(iz / 9)) & 1) ? '#4e4b45' : '#484640'), 0];
  },
  // a sand sea: long parallel ripples across the way
  erg(x, z, ix, iz, hv) {
    const p = ((x * 0.05 + z * 0.16 + Math.sin(x * 0.07 + z * 0.02) * 0.7) % 1 + 1) % 1;
    return [8, 1 + (p > 0.55 && p < 0.85 ? 0.4 : 0), hx6(p > 0.85 ? '#3e3428' : p > 0.55 ? '#5f523f' : (hv < 0.5 ? '#524737' : '#4d4233')), 0];
  },
  // ---- the harbour ---- (type 3: water)
  // a container port: quays along both sides, rows of stacks, a basin down the middle
  port(x, z, ix, iz, hv) {
    const q = Math.floor(z / 50) & 1, w = q ? 9 : 14;
    if (Math.abs(x + (q ? 5 : -3)) < w) return [3, 0.45, hx6('#213c44'), 0];
    if (Math.abs(x + (q ? 5 : -3)) < w + 1.2) return [6, 1.4, hx6((iz & 3) < 2 ? '#8a7434' : '#33343b'), 0];
    const gx = ((ix % 9) + 9) % 9, gz = ((iz % 14) + 14) % 14;
    if (gx > 1 && gx < 8 && gz > 2 && gz < 12 && Math.abs(x) > 19) { const c = ['#5c3830', '#2f4a5c', '#3c4e40', '#6a5a38'][Math.floor(hash(Math.floor(ix / 9) * 7, Math.floor(iz / 14) * 5 + (gz >> 2)) * 4)]; return [6, 2 + ((gz >> 2) & 1) * 0.5, hx6(gx === 2 || gx === 7 ? '#23262c' : c), 0]; }
    return [6, 1, hx6((iz % 25) === 0 ? '#8a7434' : (((ix >> 2) + (iz >> 2)) & 1) ? '#494c52' : '#43464c'), 0];
  },
  // a shipyard: slipways running into water, dry docks with keels
  yard(x, z, ix, iz, hv) {
    const zz = ((z % 56) + 56) % 56, side = x < 0 ? -1 : 1, ax = Math.abs(x);
    if (ax < 7) return [3, 0.45, hx6('#203a41'), 0];
    if (ax < 8) return [6, 1.3, hx6('#6b6d74'), 0];
    if (zz > 8 && zz < 34 && ax < 26) { const c = Math.abs(zz - 21); if (c > 10.5) return [6, 1.6, hx6('#5e6068'), 0]; if (c < 1.2) return [6, 1.5, hx6('#8a4a32'), 0]; if (c < 8 - Math.abs(ax - 17) * 0.4 && (ix % 3 + 3) % 3 === 0) return [6, 1.3, hx6('#74432f'), 0]; return [6, 0.4, hx6(hv < 0.5 ? '#34383c' : '#303438'), 0]; }
    if (zz > 40 && zz < 43) return [6, 1.1, hx6((ix & 1) ? '#2a2c30' : '#6a6c72'), 0];
    return [6, 1, hx6(fbm(x * 0.1, z * 0.1) > 0.55 ? '#4b443d' : hv < 0.5 ? '#484b4e' : '#434649'), 0];
  },
  // the roads: deep open water, slicks of current
  roads(x, z) { const f = fbm(x * 0.05 + 12, z * 0.03 + 4); return [3, 0.45, hx6(f > 0.62 ? '#2a4850' : f > 0.4 ? '#233f47' : '#1e373f'), 0]; },
  // a fishing village: a breakwater arm, jetties, sandy shore, plots
  fishing(x, z, ix, iz, hv) {
    const e = x - 4 + 5 * Math.sin(z * 0.05), p = ((z % 26) + 26) % 26;
    if (Math.abs(x + 17 + 4 * Math.sin(z * 0.04)) < 1.6) return [6, 1.2 + hv * 0.6, hx6(hv < 0.4 ? '#4c4f52' : hv < 0.7 ? '#5c5f62' : '#3e4144'), 0];
    if (e < 0) return (p < 1.3 && e > -11) ? [6, 1.2, hx6((ix & 1) ? '#5c4830' : '#6b5538'), 0] : [3, 0.45, hx6(e > -3 ? '#3a5b5c' : '#28474f'), 0];
    if (e < 3) return [4, 0.9, hx6(hv < 0.5 ? '#75694f' : '#6c6049'), 0];
    const rd = Math.abs(e - 9); if (rd < 1.1) return [8, 1, hx6('#5c5546'), 0];
    return [1, 1, hx6(hash(Math.floor(ix / 6), Math.floor(iz / 7)) < 0.5 ? '#3a4a34' : '#444a36'), hash(ix, iz) < 0.03 ? 1 : 0];
  },
  // oil jetties: decks on piles over the water, round loading platforms
  jetty(x, z, ix, iz, hv) {
    const a = ((x + 8) % 32 + 32) % 32, b = ((z % 40) + 40) % 40, r = Math.hypot(a - 1.5, b - 20);
    if (r < 5.5) return [6, 1.3, hx6(r > 4.6 ? '#8a7434' : r < 1.6 ? '#7a3526' : '#4b4d52'), 0];
    if (a < 3) return [6, 1.2, hx6(a < 1 ? '#86331f' : a < 2 ? '#5e6168' : '#44474c'), 0];
    if (b < 2.2) return [6, 1.15, hx6((ix & 3) ? '#4b4e53' : '#3b3e43'), 0];
    return [3, 0.45, hx6(fbm(x * 0.08, z * 0.08 + 6) > 0.58 ? '#26383e' : '#233d45'), 0];
  },
  // a reef: pale shallows, sand, dark channels
  reef(x, z, ix, iz, hv) {
    const f = fbm(x * 0.055 + 7, z * 0.045 + 13), g = Math.abs(vnoise(x * 0.07 + 30, z * 0.05) - 0.5);
    if (f > 0.68) return [4, 0.8, hx6(hv < 0.5 ? '#827758' : '#796f53'), hv < 0.02 ? 1 : 0];
    if (f > 0.56 && g > 0.06) return [3, 0.45, hx6(hv < 0.5 ? '#40696a' : '#3c6465'), 0];
    if (f > 0.44) return [3, 0.45, hx6(hash(ix >> 1, iz >> 1) < 0.1 ? '#465044' : '#2c5055'), 0];
    return [3, 0.45, hx6('#1f3c44'), 0];
  },
  // a naval base: long piers, painted berths, concrete aprons
  naval(x, z, ix, iz, hv) {
    const p = ((z % 34) + 34) % 34, e = Math.abs(x) - 22;
    if (e > 0) return [6, 1.1, hx6(e < 1 ? '#8a8c92' : (((ix >> 2) + (iz >> 3)) & 1) ? '#4a4c51' : '#44464b'), 0];
    if (p < 6 && (x < -2 || (Math.floor(z / 34) & 1) && x > 4)) return [6, 1.2, hx6(p < 0.9 || p > 5.1 ? '#5e6068' : (ix % 6 === 0) ? '#8f9198' : '#3f4247'), 0];
    return [3, 0.45, hx6('#203a42'), 0];
  },
  // a stormy sea: long slanting swells, broken foam
  storm(x, z, ix, iz, hv) {
    const p = ((x * 0.035 + z * 0.085 + vnoise(x * 0.05, z * 0.04) * 1.4) % 1 + 1) % 1, f = hash(ix, iz) ;
    return [3, 0.45, hx6(p > 0.9 ? (f < 0.45 ? '#7f97a0' : '#38545f') : p > 0.74 ? '#304b57' : p > 0.4 ? '#263e4a' : '#1f343f'), 0];
  },
  // a sound: kelp in long streaks along the current, pale bars between
  kelp(x, z) { const k = fbm(x * 0.16 + Math.sin(z * 0.03) * 1.2, z * 0.022 + 5), f = vnoise(x * 0.3, z * 0.08 + 3); return [3, 0.45, hx6(k > 0.58 ? (f > 0.5 ? '#2b3c2e' : '#26352c') : k > 0.52 ? '#2c4844' : k < 0.36 ? '#3c5a5a' : '#264148')]; },
  // ---- the air fleet ---- (type 10: nothing but the night far below)
  nightland() { return NIGHT; }, nightcity() { return NIGHT; }, nightcoast() { return NIGHT; },
  // floating docks: slabs by turns on one side and the other, joined by a walk
  docks(x, z, ix, iz) {
    const row = Math.floor(z / 34), zz = z - row * 34, sd = row & 1 ? 1 : -1, a = x - sd * 14; if (Math.abs(a) < 15 && zz > 3 && zz < 27) { const e = Math.min(15 - Math.abs(a), zz - 3, 27 - zz); if (e < 1) return deckEdge(ix + iz, 7); if (Math.abs(a) < 5 && zz > 8 && zz < 22 && (zz < 9 || zz > 21 || Math.abs(a) > 4)) return [6, 3, hx6('#8a7434'), 0]; return [6, 3, plate(ix, iz, 7, 6), 0]; }
    if (Math.abs(x) < 3 || zz > 12 && zz < 16 && Math.abs(x - sd * -20) < 20) { const w = Math.abs(x) < 3 ? 3 - Math.abs(x) : Math.min(zz - 12, 16 - zz); return [6, 2.8, w < 0.8 ? DECK[3] : (iz & 1) ? DECK[1] : DECK[0], 0]; } return NIGHT;
  },
  // the deck of a tanker: round tanks, pipes along it
  tanker(x, z, ix, iz) {
    const a = Math.abs(x + 2 * Math.sin(z * 0.02)), gz = ((z % 30) + 30) % 30; if (a > 24) return NIGHT; if (a > 22.8) return deckEdge(iz);
    const r = Math.hypot(a - 12, gz - 15); if (r < 8) return [6, 3 + (r < 7 ? 0.8 : 0.4), r > 7 ? DECK[0] : r < 1.5 ? hx6('#86331f') : ((x < 0 ? 12 - a : a - 12) < -2 ? DECK[3] : (Math.floor(r) & 1) ? DECK[2] : hx6('#4b5468')), 0];
    if (a < 3) return [6, a < 1 ? 3.4 : 3, a < 0.8 ? hx6('#8a7434') : (iz % 6) ? DECK[2] : DECK[3], 0]; if (gz < 1) return [6, 3, DECK[0], 0]; return [6, 3, plate(ix, iz, 5, 8), 0];
  },
  // girders: two long beams, cross beams and struts, a walk with lamps
  girders(x, z, ix, iz) {
    const a = Math.abs(x), zz = ((z % 28) + 28) % 28, st = Math.abs(a - 18 + Math.abs(zz - 14) * 0.75); if (Math.abs(a - 20) < 2.4) return Math.abs(a - 20) > 1.5 ? [6, 3.3, DECK[4], 0] : [6, 3, (iz % 7) === 0 ? DECK[0] : DECK[2], 0]; if (zz < 3 && a < 20) return [6, 2.8, zz < 0.9 || zz > 2.1 ? DECK[3] : DECK[1], 0]; if (a < 2.2) return a > 1.4 ? deckEdge(iz, 14) : [6, 2.8, (iz & 1) ? DECK[1] : DECK[0], 0]; if (a < 18 && st < 0.9) return [6, 2.4, DECK[1], 0]; return NIGHT;
  },
  // the deck of a carrier: a slanting runway, lifts
  flat(x, z, ix, iz, hv) {
    const a = Math.abs(x); if (a > 26) return NIGHT; if (a > 24.8) return deckEdge(iz);
    const r = x - 3 + (((z % 120) + 120) % 120 - 60) * 0.06; if (Math.abs(r) < 7.5) { const m = Math.abs(r) > 6.9 || Math.abs(r) < 0.5 && (iz & 7) < 4; return [7, 3, Math.abs(r) > 6.9 ? ((iz % 8) === 0 ? hx6('#ffd890') : hx6('#8d929c')) : m ? hx6('#b8a860') : hv < 0.5 ? DECK[1] : hx6('#333a4a'), 0, Math.abs(r) > 6.9 && (iz % 8) === 0 ? 1 : 0]; }
    const lz = ((z % 46) + 46) % 46; if (Math.abs(Math.abs(x - 2) - 16) < 5 && lz > 12 && lz < 24) return [6, 2.4, lz < 13 || lz > 23 ? hx6('#8a7434') : DECK[0], 0]; return [6, 3, plate(ix, iz, 8, 6), 0];
  },
  // a sky port: a deck from edge to edge, taxiways, rings
  skyport(x, z, ix, iz, hv) {
    const a = Math.abs(x), c = ((z % 64) + 64) % 64, r = Math.hypot(x - (Math.floor(z / 64) & 1 ? 14 : -14), c - 32); if (a > 31) return NIGHT; if (a > 29.8) return deckEdge(iz); if (r > 8.4 && r < 9.3) return [7, 3, hx6('#b8a860'), 0]; if (r < 8.4) return [7, 3, r < 1.2 ? hx6('#8d929c') : (Math.floor(r) & 1) ? DECK[1] : hx6('#333a4a'), 0]; if (Math.abs(a - 24) < 0.6) return [7, 3, (iz % 8) === 0 ? hx6('#7fb4ff') : DECK[3], 0, (iz % 8) === 0 ? 1 : 0]; if (a < 0.5 && (iz & 7) < 4) return [7, 3, hx6('#8d929c'), 0]; return [6, 3, plate(ix, iz, 9, 9), 0];
  },
  // the flagship's own hull, stern to bow
  ark(x, z, ix, iz) {
    const d = z - 1300, w = d < 0 ? -1 : d < 24 ? 14 + d * 0.5 : d > 330 ? 26 - (d - 330) * 0.4 : 26 + (Math.abs(((d % 90) + 90) % 90 - 45) < 9 ? 3 : 0), a = Math.abs(x); if (a > w) return NIGHT; if (a > w - 1.2) return deckEdge(iz, 11); if (a > w - 3) return [6, 3.1, (iz % 7) === 0 ? hx6('#86331f') : DECK[1], 0];
    if (a < 4) return [6, 3.3, a < 0.7 ? hx6('#8a7434') : (iz % 9) === 0 ? DECK[0] : DECK[3], 0]; const gx = ((ix % 11) + 11) % 11, gz = ((iz % 17) + 17) % 17; if (gx > 3 && gx < 8 && gz > 5 && gz < 12 && hash(Math.floor(ix / 11) * 5, Math.floor(iz / 17)) < 0.35) return [6, 3.5, gx === 4 || gz === 11 ? DECK[4] : DECK[3], 0]; return [6, 3, plate(ix, iz, 11, 17), 0];
  },
  // the enemy's camp: the forest cut down to red earth, stumps
  camp(x, z, ix, iz, hv) {
    const m = fbm(x * 0.06 + 2, z * 0.06 + 5);
    if (m > 0.64) return [5, 1, hx6('#192a1b'), 0.5];
    return [8, 1, hx6(m < 0.4 ? (hv < 0.5 ? '#4f3227' : '#56382c') : (hv < 0.5 ? '#593b2f' : '#4c3025')), hv < 0.03 ? 0.2 : 0];
  },
};
function genSeg(si, loose = false) {
  const z0 = si * SEG, N = SEG * TW;
  const s = { si, z0, h: new Float32Array(N), col: new Float32Array(N * 3), type: new Uint8Array(N), sc: new Float32Array(N), em: new Float32Array(N), gl: new Uint8Array(N), trees: [], blds: [] };
  const yards = YARDS.filter(y => y[3] > z0 - 2 && y[1] < z0 + SEG + 2);
  const pads = PADS.filter(p => Math.abs(p[1] - z0 - SEG / 2) < SEG);
  const clears = CLEAR.filter(p => Math.abs(p[1] - z0 - SEG / 2) < SEG + (p[3] || 0));
  const nests = NESTS.filter(p => Math.abs(p[1] - z0 - SEG / 2) < SEG);
  for (let r = 0; r < SEG; r++) {
    const iz = z0 + r, z = iz + 0.5, rx = riverX(z), rw = riverW(z);
    for (let c0 = 0; c0 < TW; c0++) {
      const ix = c0 - PAD, x = ix - 32 + 0.5, i = r * TW + c0;
      const n = fbm(x * 0.055, z * 0.055), hv = hash(ix * 7 + 3, iz * 13 + 1);
      const g = groundAt(x, z);
      let h = 1 + Math.round(Math.max(0, n - 0.4) * 4) / 2, t = 0, c, tree = 0, low = false;
      const dr = Math.abs(x - rx), rn = roadNearest(x, z), dd = rn.d;
      const yard = yards.find(y => inRect(x, z, y));
      const pad = pads.find(p => Math.abs(x - p[0]) < 2.4 && Math.abs(z - p[1]) < 2.4);
      const nest = nests.length && nests.some(p => (x - p[0]) * (x - p[0]) + (z - p[1]) * (z - p[1]) < 7.5);
      const sp = SPECIAL[g] ? SPECIAL[g](x, z, ix, iz, hv, dr, rw) : null;
      let branch = false; for (const br of BRANCHES) if (distSeg(x, z, br[0], br[1]) < 0.9) branch = true;
      if (sp && !nest && !(LV.roadOver && dd < ROAD_HALF)) { t = sp[0]; h = sp[1]; c = sp[2]; tree = sp[3] || 0; s.gl[i] = sp[4] || 0; }
      else if (inRect(x, z, RUNWAY)) {
        t = 7; h = 1;
        const ex = x - RUNWAY[0], ez = z - RUNWAY[1];
        const edgeLine = ex < 1 || ex > RUNWAY[2] - RUNWAY[0] - 1, centre = Math.abs(x - (RUNWAY[0] + RUNWAY[2]) / 2) < 0.6 && Math.floor(ez / 3) % 2 === 0;
        const thresh = (ez < 4 || ez > RUNWAY[3] - RUNWAY[1] - 4) && Math.floor(ex) % 2 === 1;
        c = edgeLine || thresh ? hex('#7a7c84') : centre ? hex('#a4a6ac') : hex('#3e3f46');
      } else if (dd < ROAD_HALF) {
        t = 2; h = 1;
        const along = rn.seg.vert ? iz : ix, onBridge = dr < rw + 0.8;
        c = (dd < 0.5 && (along & 3) < 2) ? hex('#5e6068') : dd > 1.1 ? hex('#2c2d33') : hex('#33343b');
        if (onBridge) { h = 1.25; if (dd > 1.1) { h = 1.6; c = hex('#7a7c84'); } } // deck and railings
      }
      else if (dr < rw) { t = 3; h = 0.45; c = LOOK.waterC; }
      else if (dr < rw + 1.4) { t = 4; h = Math.min(h, 1); c = LOOK.bankC[hv < 0.5 ? 0 : 1]; }
      else if (nest) { t = 5; h = 1; c = hv < 0.5 ? LOOK.crownC[0] : hex('#172417'); tree = 1.1; }
      else if (pad) { t = 6; h = 1; c = (Math.abs(x - pad[0]) > 1.2 || Math.abs(z - pad[1]) > 1.2) ? hex('#2c2d33') : hex('#5e6068'); }
      else if (branch) { t = 8; h = 1; c = hv < 0.5 ? hex('#5e5038') : hex('#4a3e2c'); }
      else if (yard) {
        t = 6; h = 1;
        const k = yard[4];
        if (k === 'dirt') c = hv < 0.6 ? hex('#4a3e2c') : hex('#3a3024');
        else if (k === 'clearing') { t = 0; c = fbm(x * 0.2, z * 0.2) < 0.5 ? hex('#3a3024') : hex('#32482c'); }
        else if (k === 'apron') c = ((ix >> 2) + (iz >> 2)) & 1 ? hex('#46474f') : hex('#414249');
        else {
          let near = false;
          for (const bs of BUILDINGS) if (x > bs[0] - 1.5 && x < bs[0] + bs[2] + 1.5 && z > bs[1] - 1.5 && z < bs[1] + bs[3] + 1.5) { near = true; break; }
          if (near || k === 'paved' && Math.abs(x - (yard[0] + yard[2]) / 2) < 1) c = ((ix >> 1) + (iz >> 1)) & 1 ? hex('#46474f') : hex('#3e3f46');
          else { t = 0; c = (Math.floor(x) - yard[0] < 1 || yard[2] - x < 1) ? hex('#1f301d') : hex('#32482c'); }
        }
      } else if ((g === 'field' || (g === 'town' && n < 0.5)) && dr < rw + 1.4 + 3) {
        // farmland stops short of the river: a strip of rough grass along the bank, so no plot or track runs into the water
        t = 0; const gg = fbm(x * 0.3, z * 0.3); c = gg < 0.5 ? hex('#283c24') : hex('#32482c'); tree = 0.08;
      } else if (g === 'field' || (g === 'town' && n < 0.5)) {
        // fields: bordered plots, each one a crop, bare soil or fallow
        t = 1;
        const px = Math.floor((x + 40) / 13), pz = Math.floor(z / 10), lx = (x + 40) - px * 13, lz = z - pz * 10, kind = Math.floor(hash(px, pz) * 4);
        if (lx < 1 && hash(px, 7) > 0.45) { t = 8; c = hv < 0.5 ? hex('#4a3e2c') : hex('#413628'); } // field track between plots
        else if (lx < 1 || lz < 1) { t = 0; c = hex('#1f301d'); tree = 0.06; }
        else if (kind === 0) c = iz & 1 ? hex('#3a3024') : hex('#413628');
        else if (kind === 1) c = (Math.floor(lx) & 1) ? hex('#32482c') : hex('#2d4228');
        else if (kind === 2) c = hex('#32482c');
        else c = hex('#36301f');
      } else if (g === 'base') { t = 0; c = fbm(x * 0.08, z * 0.08) < 0.5 ? hex('#383d2c') : hex('#34362f'); tree = 0.01; }
      else {
        const fo = fbm(x * 0.045 + 40, z * 0.045 + 40), thr = g === 'jungle' ? 0.36 : g === 'forest' ? 0.42 : g === 'lake' ? 0.6 : g === 'industrial' ? 0.62 : 0.72;
        if (fo > thr) { t = 5; c = hv < 0.5 ? hex('#172417') : LOOK.crownC[0]; tree = g === 'jungle' ? 0.42 : 0.52; }
        else { const gg = fbm(x * 0.12 + 7, z * 0.12 + 3); c = gg < 0.45 ? hex('#283c24') : gg < 0.6 ? hex('#32482c') : hex('#3d5534'); tree = 0.04; if (g === 'industrial' && gg < 0.4) c = hex('#3a3024'); }
      }
      if (clears.length && !nest) for (const k of clears) { const q = (x - k[0]) * (x - k[0]) + (z + 1 - k[1]) * (z + 1 - k[1]); if (q < k[2] * k[2]) { tree = 0; if (t === 5) { t = 8; c = LV.ice ? (hv < 0.5 ? hex('#565e6c') : hex('#4f5765')) : hv < 0.5 ? hex('#4a3e2c') : hex('#413628'); } } if (q < (k[2] + 3.2) * (k[2] + 3.2)) low = true;
        if (k[3] && t !== 9) { const e = k[3] + (fbm(x * 0.16 + 5, z * 0.16) - 0.5) * 9, d2 = (x - k[0]) * (x - k[0]) + (z - k[1]) * (z - k[1]); if (d2 < e * e) { t = 9; h = 0.92; tree = 0; s.gl[i] = 0; c = d2 > (e - 1) * (e - 1) ? hx6('#6c828e') : vnoise(x * 0.12, z * 0.12) > 0.5 ? hx6('#40545f') : hx6('#3c4f5b'); } else if (d2 < (e + 1.5) * (e + 1.5) && t === 5) { t = 0; c = hx6('#59616f'); tree = 0; } } }
      if (dd < 3 && t !== 2 && t !== 3) h = Math.min(h, 1.25);
      const j = 0.96 + hash(ix * 5, iz * 11) * 0.08;
      s.h[i] = h; s.type[i] = t; s.col[i*3] = c[0] * j; s.col[i*3+1] = c[1] * j; s.col[i*3+2] = c[2] * j;
      if (tree && hash(ix * 11 + 5, iz * 3 + 7) < tree && !yard)
        s.trees.push({ x: x + (hash(ix, iz) - 0.5) * 0.3, z: z + (hash(iz, ix) - 0.5) * 0.3, s: 0, t: 0, gen: 0, v: hash(ix * 3, iz * 5), cd: 0, low: low || (nests.length > 0 && nests.some(p => (x - p[0]) ** 2 + (z - p[1]) ** 2 < 36)) });
    }
  }
  for (const spec of BUILDINGS) if (spec[1] >= z0 && spec[1] < z0 + SEG && !CLEAR.some(k => k[0] > spec[0] - 3 && k[0] < spec[0] + spec[2] + 3 && k[1] > spec[1] - 3 - spec[4] * BVS && k[1] < spec[1] + spec[3] + 3 || k[3] && Math.hypot(spec[0] + spec[2] / 2 - k[0], spec[1] + spec[3] / 2 - k[1]) < k[3] + 6)) { const b = makeBuilding(spec); s.blds.push(b); if (!loose) buildings.push(b); }
  return s;
}
// Only the rules make segments. Drawing and the effects (outside the rules) that ask for one the rules have not made, or have already
// dropped behind the camera, get a copy of their own, kept apart: before 53 they made it for the rules, and a recording made with the
// screen on could part from its replay (52-ships s1, run 1, at 117 s: a dropped segment made again by the drawing).
let outside = 0; const looseSegs = new Map();
function getSeg(si) {
  let s = segs.get(si); if (s) return s;
  if (outside) { s = looseSegs.get(si); if (!s) { if (looseSegs.size > 16) looseSegs.clear(); s = genSeg(si, true); looseSegs.set(si, s); } return s; }
  s = genSeg(si); segs.set(si, s); return s;
}
function cellRef(x, z) {
  const ix = Math.floor(x) - X0; if (ix < 0 || ix >= TW) return -1;
  const iz = Math.floor(z); const s = getSeg(Math.floor(iz / SEG)); cellRef.s = s; return (iz - s.z0) * TW + ix;
}
function groundH(x, z) { const i = cellRef(x, z); return i < 0 ? 1 : cellRef.s.h[i]; }
function typeAt(x, z) { const i = cellRef(x, z); return i < 0 ? 0 : cellRef.s.type[i]; }
function bldColTop(b, x, z) {
  const ii = Math.floor((x - b.x) / BVS), k = Math.floor((z - b.z) / BVS);
  if (ii < 0 || k < 0 || ii >= b.w || k >= b.d) return -1;
  for (let j = b.hh - 1; j >= 0; j--) if (b.vox[(j * b.d + k) * b.w + ii]) return b.y + (j + 1) * BVS;
  return -1;
}
function topAt(x, z) {
  let h = groundH(x, z);
  for (const b of buildings) { if (z < b.z - 1 || z > b.z + b.d * BVS + 1) continue; const t = bldColTop(b, x, z); if (t > h) h = t; }
  return h;
}

/* ---------- particles ---------- */
const MAXP = 14000;
const px = new Float32Array(MAXP), py = new Float32Array(MAXP), pz = new Float32Array(MAXP);
const pvx = new Float32Array(MAXP), pvy = new Float32Array(MAXP), pvz = new Float32Array(MAXP);
const pl = new Float32Array(MAXP), pm = new Float32Array(MAXP), ps = new Float32Array(MAXP);
const pr = new Float32Array(MAXP), pg = new Float32Array(MAXP), pb = new Float32Array(MAXP);
const pa = new Float32Array(MAXP), pw = new Float32Array(MAXP);
const pk = new Uint8Array(MAXP), pst = new Uint8Array(MAXP);
const PARR = [px, py, pz, pvx, pvy, pvz, pl, pm, ps, pr, pg, pb, pa, pw, pk, pst];
let np = 0;
const K_FLASH = 0, K_FIRE = 1, K_SPARK = 2, K_SMOKE = 3, K_DEB = 4, K_EMBER = 5, K_SPLASH = 6;
function addP(k, x, y, z, vx, vy, vz, life, size, c) {
  if (np >= MAXP) return;
  const i = np++;
  pk[i] = k; px[i] = x; py[i] = y; pz[i] = z; pvx[i] = vx; pvy[i] = vy; pvz[i] = vz;
  pl[i] = life; pm[i] = life; ps[i] = size; pa[i] = rnd() * 6.28; pw[i] = R(-14, 14); pst[i] = 0;
  if (c) { pr[i] = c[0]; pg[i] = c[1]; pb[i] = c[2]; } else { pr[i] = pg[i] = pb[i] = 1; }
}
function killP(i) { np--; if (i !== np) for (const a of PARR) a[i] = a[np]; }
function randDir() { const u = rnd() * 2 - 1, t = rnd() * 6.283, s = Math.sqrt(1 - u * u); return [s * Math.cos(t), u, s * Math.sin(t)]; }
// light smoke belongs to explosions and falling wrecks; smoke from fires on the ground stays at background brightness
const SMOKE_LIGHT = [0.78, 0.75, 0.82], SMOKE_DIM = [0.36, 0.35, 0.4];
// one wind for the whole screen: every plume leans the same way (screen left and slightly up)
const WIND = [-1.6, 0, 0.6];
const smoke = (x, y, z, s = 1, light = false) => addP(K_SMOKE, x + R(-0.3, 0.3), y, z + R(-0.3, 0.3), WIND[0] * 0.5 + R(-0.3, 0.3), R(0.8, 2.0), WIND[2] * 0.5 + R(-0.3, 0.3),
  (light ? R(0.6, 1.2) : R(1.4, 2.4)) * (0.7 + s * 0.3), R(0.6, 1.1) * s, light ? SMOKE_LIGHT : SMOKE_DIM);
const fire = (x, y, z, s = 1) => addP(K_FIRE, x + R(-0.25, 0.25) * s, y, z + R(-0.25, 0.25) * s, R(-0.5, 0.5), R(1.0, 2.6), R(-0.5, 0.5), R(0.25, 0.55), R(0.35, 0.7) * s);

/* ---------- world state ---------- */
let camZ = 0, camZs = 0, time = 0, scrollV = SCROLL; // scrollV: the speed of the scroll now (it stops only for a walker that cannot walk any more)
const warnings = [];
const enemies = [], chunks = [], wrecks = [], emitters = [], explosions = [], pshots = [], ebullets = [], timers = [];
const player = { sx: W / 2, sy: 262, vx: 0, roll: 0, fireCd: 0, hits: 0, inv: 0, dead: 0 };
let shakeT = 0, shakeA = 0;
const lights = [];

function toScreen(x, y, z) { return [x * PXU + W / 2, H / 2 - (y * CE + (z - camZs) * SE) * PXU]; }
function fromScreen(sx, sy, y) { return [(sx - W / 2) / PXU, camZs + ((H / 2 - sy) / PXU - y * CE) / SE]; }
function shake(t, a) { if (reduceMotion) return; shakeT = Math.max(shakeT, t); shakeA = Math.max(shakeA, a); }

/* ---------- sound ----------
   Sound sits outside the rules: it must never touch the rules' random generator rnd() and never change rules state
   (turning sound on would change the game and break replays). The rules only name what happened, sfx('explodeLarge');
   sfx.js owns what each sound is, how many play at once and which give way (SOUND_DESIGN.md).
   While the rules fast-forward (a jump into the level, a replay check) nothing is emitted. */
const KIT = window.SFXKIT;
let AC = null, master = null, soundOn = true, eraOn = true, sfxSilent = 0; // sound on from the start (author)
const sfxBufs = { era: {}, raw: {} };
const mixer = new KIT.Mixer((name, o) => {
  if (!soundOn || !AC) return null;
  const set = sfxBufs[eraOn ? 'era' : 'raw'][name]; if (!set) return null; // still baking
  const src = AC.createBufferSource(), g = AC.createGain();
  const v = KIT.pickVar(name, o);
  if (set[v] instanceof Float32Array) { const b = AC.createBuffer(1, set[v].length, KIT.SYN); b.copyToChannel(set[v], 0); set[v] = b; } // baked before there was an AudioContext
  src.buffer = set[v];
  g.gain.value = KIT.PROG[name].gain * (o.vol === undefined ? 1 : o.vol);
  src.connect(g).connect(master); src.start();
  if (KIT.PROG[name].duck && bgm) bgm.duck(AC.currentTime, ...KIT.PROG[name].duck); // the music steps back for the heaviest moments
  return src;
}, node => { try { node.stop(); } catch (e) { /* already ended */ } });
// bake every sound for one mode, one variation at a time so the page does not stall. The short ones come first (the choice's, the shots, the
// hits: under 0.1 s of work in all), so that they are there for the first keys; the great explosions take the most and are needed last
function bakeAll(mode) {
  const out = sfxBufs[mode]; if (out.started) return; out.started = true;
  const jobs = KIT.names().sort((a, b) => KIT.PROG[a].len - KIT.PROG[b].len); let set = [];
  const next = () => {
    const n = jobs[0]; if (!n) return;
    set.push(KIT.bake(n, set.length, mode === 'era'));
    if (set.length >= KIT.PROG[n].vars) { out[n] = set; set = []; jobs.shift(); }
    setTimeout(next, 0);
  };
  next();
}
function audioOn() {
  if (AC) return;
  AC = new (window.AudioContext || window.webkitAudioContext)();
  // master: level, then a soft clipper that only rounds the peaks of many sounds at once (a compressor would duck short sounds)
  master = AC.createGain(); master.gain.value = KIT.MASTER;
  const clip = AC.createWaveShaper(), cv = new Float32Array(1025);
  for (let i = 0; i < cv.length; i++) { const x = i / 512 - 1; cv[i] = Math.abs(x) < 0.7 ? x : Math.sign(x) * (0.7 + 0.3 * Math.tanh((Math.abs(x) - 0.7) / 0.3)); }
  clip.curve = cv; master.connect(clip).connect(AC.destination);
  const mode = eraOn ? 'era' : 'raw';
  BGM.finishSong(mode, LV.music); // usually done already (prebaked below); if the first key came at once, wait here so that the run starts with its music
  bakeAll(mode); bgm = new BGM.Player(AC, master); bgm.bake(mode, false, [LV.music, LV.bossMusic || 'boss']);
}
/* the music (bgm.js): it reads the game time and state each frame, never the other way round, and stays out of the rules.
   Each section of the level picks which parts of the piece play (A, B, chorus…); they switch at the next bar. The boss has its own piece. */
// the level opened with the page: ?level=N is the Nth stage of the normal order (the STAGE of a normal run), ?level=snow by its name,
//   ?lv=N the Nth of levels.js (for the tools: a level on its own; until 66-lead ?level=N meant this). Without them, the first.
// ?level=N and/or ?order=reverse start a run there (URL_RUN): in that order, from that level, on to the end (see startRun's from)
const SIDE_URL = (m => m ? clamp(+m[1], 0, 40) : null)(/[?&]side=(\d+)/.exec(location.search)); // for comparing widths of the field
const STAGE_IDS = ['farmland', 'snow', 'jungle', 'city', 'desert', 'harbour', 'fleet']; // the normal order of a run (ORDER_IDS)
const LEVEL0 = (() => {
  const L = window.LEVELS, q = location.search, n = (/[?&]lv=(\d+)/.exec(q) || [])[1], m = (/[?&]level=(\w+)/.exec(q) || [])[1];
  if (n) return clamp((+n || 1) - 1, 0, L.length - 1);
  if (!m) return 0;
  const id = /^\d+$/.test(m) ? STAGE_IDS[clamp(+m, 1, STAGE_IDS.length) - 1] : m, i = L.findIndex(l => l.id === id);
  return i < 0 ? 0 : i;
})();
const BGM = window.BGMKIT;
let bgm = null, bgmOn = true, rewindOn = true;
BGM.prebake('era', [window.LEVELS[LEVEL0].music, window.LEVELS.find(l => l.id === 'fleet').music, window.LEVELS[LEVEL0].bossMusic || 'boss', ...(/[?&]trueboss=1/.test(location.search) ? ['final'] : [])]); // the first pieces of both orders first (REVERSE starts with the fleet's: on 73-quiet a REVERSE run waited about 9 s for it in silence); the boss's is wanted only minutes later bakeAll('era'); // baking needs no AudioContext, so it starts as the page opens: the music is ready at the first key
function bgmWant() {
  if (!soundOn || !bgmOn) return { song: null, chain: [], sec: '曲なし' };
  if (attractNow() || menu) return { song: null, chain: [], sec: 'デモ' }; // the author: no music in the demo (the title, the records and the choice lie over it)
  const b = game.boss;
  if (game.trueAt) { if (time < game.trueAt) return { song: null, chain: [], sec: '真のボスの前', gen: bgmGen }; const c = b && b.truef && !b.dead ? b : null; return Object.assign(BGM.arrange(time, { song: LV.music, bossSong: 'final', state: game.state, sections: SECTIONS, bossT: game.trueAt, bossPhase: c ? Math.max(1, c.phase) : 0, bossResult: game.bossResult }), { gen: bgmGen }); }
  return Object.assign(BGM.arrange(time, { song: LV.music, bossSong: trueComes() ? 'final' : LV.id === 'fleet' && posNow().order === 'reverse' ? 'boss' : LV.bossMusic, state: game.state, sections: SECTIONS, bossT: BOSS_T, bossPhase: b && !b.dead ? b.phase : 0, bossResult: game.bossResult }), { gen: bgmGen });
}
function bgmTick() {
  if (!bgm) return;
  const now = AC.currentTime;
  bgm.setMute(!soundOn || !bgmOn || paused || !!rew || document.hidden, now);
  bgm.update(now, rew ? rew.want : bgmWant(), eraOn ? 'era' : 'raw', rew ? rew.t0 : time); // rewinding: silent, and as it was before
}
// a hidden tab goes quiet at once (sound and music); it comes back only if sound is on
document.addEventListener('visibilitychange', () => { if (document.hidden && typeof inPlay === 'function' && inPlay()) paused = true; /* a tab switched, a notification, a locked screen: the run waits (78-touch) */ if (!AC) return; if (document.hidden) AC.suspend(); else if (soundOn) AC.resume(); });
const sfxClock = () => (soundOn && AC ? AC.currentTime : time);
function sfx(name, o) {
  if (sfxSilent) return;
  mixer.emit(name, sfxClock(), o, +time.toFixed(3));
}
function sfxClear() { mixer.reset(); }
/* ---------- drawing-only effects (water, muzzle flashes, propulsion) ----------
   Like the sound, these sit outside the rules: the rules only name what happened (vfx.water, vfx.muzzle ...). They keep their own lists, use
   Math.random and never rnd(), take no room in the particle pool and are not in the state hash, so recordings replay with or without them.
   F turns them on and off. Nothing is emitted while the rules fast-forward. */
let vfxOn = true;
const vfx = {
  rings: [], cols: [], oils: [], wakes: [], drops: [], flashes: [], dust: [], zaps: [], plates: [], hits: [], bits: [], fumes: [], sand: [], last: new WeakMap(), sites: new WeakMap(), err: 0,
  clear() { for (const k of ['rings', 'cols', 'oils', 'wakes', 'drops', 'flashes', 'dust', 'zaps', 'plates', 'hits', 'bits', 'fumes', 'sand']) this[k].length = 0; },
  add(list, o, cap) { if (!vfxOn || sfxSilent) return; o.t = 0; list.push(o); if (list.length > cap) list.shift(); },
  rand(a, b) { return a + Math.random() * (b - a); },
  // a ring close to a young one of its size or larger is left out: pieces falling together make one set of rings, not a cloud of dots
  ring(x, z, r, life, w = 0, delay = 0) { if (!delay) for (const o of this.rings) if (o.r >= r * 0.7 && o.t < 0.4 && Math.abs(o.x - x) < 0.6 + r * 1.05 && Math.abs(o.z - z) < 0.6 + r * 1.05) return false; this.add(this.rings, { x, z, r, life, w, delay }, 48); return true; },
  // something falls into water: three sizes by its mass
  water(x, z, m, oil) {
    const big = m >= 48, mid = m >= 12;
    const ok = this.ring(x, z, big ? Math.min(6.5, 3.2 + m * 0.03) : mid ? 2.4 : 1.3, big ? 1.3 : mid ? 0.9 : 0.6, big ? 1 : 0);
    if (ok && mid) this.ring(x, z, big ? 3.6 : 1.5, big ? 1.1 : 0.8, 0, 0.18);
    if (big && !this.cols.some(o => o.t < 0.4 && Math.hypot(o.x - x, o.z - z) < 4)) { const jets = [], foam = [], n = 11 + Math.min(7, m >> 4); for (let i = 0; i < n; i++) jets.push([i / n * 6.283 + this.rand(0, 0.4), this.rand(1.6, 3.4), this.rand(7, 11)]); for (let i = 0; i < 4; i++) jets.push([this.rand(0, 6.283), this.rand(0, 0.7), this.rand(12, 16)]); for (let i = 0; i < 12; i++) { const a = this.rand(0, 6.283), d = Math.sqrt(Math.random()) * 1.7; foam.push([Math.cos(a) * d, Math.sin(a) * d, this.rand(0.25, 0.5)]); } this.add(this.cols, { x, z, jets, foam, k: Math.min(1.25, 0.8 + m * 0.003) }, 8); }
    const n = !ok ? 0 : big ? 8 : mid ? 3 : 0; for (let i = 0; i < n; i++) { const a = this.rand(0, 6.283), v = this.rand(2, big ? 6 : 4); this.add(this.drops, { x, y: 0.7, z, vx: Math.cos(a) * v, vy: this.rand(5, big ? 11 : 8), vz: Math.sin(a) * v, s: this.rand(0.2, 0.4) }, 90); }
    if (oil && this.oils.some(o => Math.hypot(o.x - x, o.z - z) < 5)) oil = false;
    if (oil) { const f = []; for (let i = 0; i < 7; i++) f.push([this.rand(-2, 2), this.rand(-2.4, 2.4), this.rand(0.3, 0.75), this.rand(0, 3)]); this.add(this.oils, { x, z, f, life: this.rand(4, 6) }, 10); }
  },
  // a gun fires: one flash for a source every 0.1 s, at the muzzle, pointing the way of the shot; the size goes by the shell
  muzzle(src, sx, sy, ang, c, n) {
    if (!vfxOn || sfxSilent || !src) return; const l = this.last.get(src); if (l === time) { const f = this.flashes[this.flashes.length - 1]; if (f && f.src === src && f.t === 0) f.a = f.a0 + (ang - f.a0) / 2; return; } // the rest of a fan: turn the flash to its middle
    if (l !== undefined && time - l < 0.1 && time >= l) return; this.last.set(src, time);
    const q = src.scr || [sx, sy]; if (src.kind === 'tilt') sx = clamp(sx, q[0] - src.hb[0] * 0.7, q[0] + src.hb[0] * 0.7); /* its row starts beyond its wing, even off the screen */ this.add(this.flashes, { src, ox: sx - q[0], oy: sy - q[1], x: sx, y: sy, z: camZ, a: ang, a0: ang, s: [6.5, 7.5, 10, 9, 14][c] * clamp(src.hb ? src.hb[0] / 15 : 1, 1, 1.7), round: c === 3 }, 60);
  },
  // a shot strikes: a burst where it struck and sparks thrown back; one that glances off (hard) gives a few pale sparks that skid past, and no burst
  hit(e, sx, sy, hard) {
    if (!vfxOn || sfxSilent) return; const Y = e.y + 8, w = fromScreen(sx, sy - 4, Y), hurt = clamp(1 - e.hp / (e.max || e.hp0 || e.hp || 1), 0, 1);
    if (!hard) this.add(this.hits, { x: w[0], y: Y, z: w[1], vx: e.wvx || 0, vz: e.wvz || 0, s: this.rand(0.85, 1.25), a: this.rand(0, 1.57), life: 0.07 }, 60);
    const n = hard ? 2 : 3; for (let i = 0; i < n; i++) { const a = hard ? (Math.random() < 0.5 ? this.rand(-0.35, 0.25) : Math.PI - this.rand(-0.35, 0.25)) : -Math.PI / 2 + this.rand(-1.15, 1.15), v = this.rand(14, hard ? 26 : 30); this.add(this.bits, { x: w[0], y: Y, z: w[1], vx: Math.cos(a) * v + (e.wvx || 0), vz: Math.sin(a) * v + (e.wvz || 0), hard, hot: hurt, life: this.rand(0.1, 0.24) }, 200); }
  },
  // something burning has gone far down into the night: a small glow
  far(x, z) { for (let k = 0; k < 5; k++) this.add(this.bits, { x: x + this.rand(-0.5, 0.5), y: -28, z: z + this.rand(-0.5, 0.5), vx: this.rand(-5, 5), vz: this.rand(-5, 5), hot: 1, life: this.rand(0.2, 0.35) }, 200); },
  // a shell eaten by a burning well
  eaten(sx, sy) { const w = fromScreen(sx, sy, 20); for (let i = 0; i < 3; i++) { const a = this.rand(0, 6.283), v = this.rand(5, 14); this.add(this.bits, { x: w[0], y: 20, z: w[1], vx: Math.cos(a) * v, vz: Math.sin(a) * v, hot: 0, life: this.rand(0.12, 0.25) }, 200); } },
  // wounds of what takes many shots: from 65% of its health it smokes, from 45% it burns, from 25% it burns hard and throws sparks. A place on its hull stays the place
  woundsOf(e) {
    if (e.state !== 0 || e.dead || e.hidden || e.sunkT !== undefined || e.capT !== undefined || !e.scr) return []; let W0 = this.sites.get(e); if (!W0) this.sites.set(e, W0 = { list: {} });
    const out = [], put = (key, f, max, want, ok) => { if (f > 0.65) return; const lv = f > 0.45 ? 1 : f > 0.25 ? 2 : 3, n = lv === 1 ? 1 : Math.min(want, lv === 2 ? Math.ceil(want / 2) : want), l = W0.list[key] = W0.list[key] || [];
      for (let i = 0; i < n; i++) { if (!l[i] || !l[i].alive) { const c = e.model.filter(v => v.alive && ok(v)); if (!c.length) break; let b = null, bs = -1; for (let k = 0; k < 8; k++) { const v = c[Math.floor(Math.random() * c.length)]; let d = 9; for (let j = 0; j < i; j++) if (l[j]) d = Math.min(d, Math.hypot(v.x - l[j].x, v.z - l[j].z)); const sc = d + v.y * 0.5 + Math.random(); if (sc > bs) { bs = sc; b = v; } } l[i] = b; } out.push([l[i], lv, max]); } };
    if (e.type === 'B') { if (e.parts) for (const t in e.parts) { const p = e.parts[t]; if (!p.dead && !p.hid) put(t, p.hp / p.hp0, 60, p.hp0 > 100 ? 3 : 2, v => v.tag === +t); } if (!e.train && !e.ark && !(e.segs && e.segs[0].hid)) put('b', e.hp / e.max, 120, e.segs ? 3 : 4, v => v.tag < 3 || v.tag === 9 || v.tag === 20); }
    else if (e.max >= hpOf(20)) put('b', e.hp / e.max, e.max, clamp(Math.round(e.max / 30), 1, 4), v => v.tag !== 4);
    return out;
  },
  // plates of ice along the edge of a break: thrown up, tipping, then afloat for a while and gone
  slabs(x, z, r) { const n = Math.round(4 + r * 1.3); for (let i = 0; i < n; i++) { const a = this.rand(0, 6.283), d = r * this.rand(0.8, 1), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (typeAt(px, pz) !== 3) continue; this.add(this.plates, { x: px, y: 0.9, z: pz, vx: Math.cos(a) * this.rand(-1, 2), vy: this.rand(3, 8), vz: Math.sin(a) * this.rand(-1, 2), w: [this.rand(-4, 4), this.rand(-4, 4)], q: [0, 0], s: this.rand(0.9, 2), life: this.rand(1.6, 2.8) }, 150); } if (r > 4) this.ring(x, z, r + 1.5, 0.9, 1); },
  // electric sparks: they fly off and fall
  zap(x, y, z, n, v) { for (let k = 0; k < n; k++) { const a = this.rand(0, 6.283), h = this.rand(0.3, 1); this.add(this.zaps, { x, y, z, vx: Math.cos(a) * v * h, vy: this.rand(2, 9), vz: Math.sin(a) * v * h, life: this.rand(0.14, 0.4) }, 160); } },
  shortOut(e) { this.zap(e.x, e.y + 4, e.z, 22, 9); for (let k = 0; k < 5; k++) this.add(this.dust, { x: e.x, y: e.y + 4.5, z: e.z, vx: this.rand(-2, 2), vz: this.rand(-2, 2), c: [0.34, 0.33, 0.36], s: this.rand(0.7, 1.2) }, 140); },
  wake(x, z, dx, dz, w, s) { const l = Math.hypot(dx, dz) || 1; this.add(this.wakes, { x, z, px: -dz / l, pz: dx / l, w, s }, 260); },
  puff(x, z, r, n) { if (typeAt(x, z) === 10) return; const wet = typeAt(x, z) === 3; if (wet) { this.ring(x, z, r, 0.7); return; } const i = cellRef(x, z); if (i < 0) return; const c = [0, 1, 2].map(k => cellRef.s.col[i * 3 + k] * 1.25 + 0.08), y = groundH(x, z) + 0.3; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + this.rand(0, 0.5); this.add(this.dust, { x, y, z, vx: Math.cos(a) * r * 1.5, vz: Math.sin(a) * r * 1.5, c, s: this.rand(0.3, 0.55) }, 140); } },
  // once a tick: age everything, and let what moves leave its marks
  tick(dt) {
    if (!vfxOn) return;
    const age = (l, life) => { for (let i = l.length - 1; i >= 0; i--) { const o = l[i]; if (o.delay > 0) { o.delay -= dt; continue; } o.t += dt; if (o.t > (o.life || life) || o.z < camZ - 60) l.splice(i, 1); } };
    age(this.rings, 1); age(this.cols, 1.0); age(this.oils, 5); age(this.wakes, 1.7); age(this.flashes, 0.1); age(this.dust, 0.5); age(this.zaps, 0.4); age(this.plates, 2.5); age(this.hits, 0.07); age(this.bits, 0.3); age(this.fumes, 1); age(this.sand, 1);
    if (windV && !sfxSilent) { const n = Math.abs(windV) / 22; for (let k = 0; k < 2; k++) if (Math.random() < n * 0.8) { const d = Math.sign(windV), z = camZ + this.rand(-48, 48), x = this.rand(-38, 30) * d; const ci = cellRef(clamp(x, -31, 31), z), c = [0, 1, 2].map(q => cellRef.s.col[ci * 3 + q] * 1.12 + [0.1, 0.085, 0.065][q]); /* a little paler than the ground it blows over */ this.add(this.sand, { c, x, y: groundH(clamp(x, -31, 31), z) + this.rand(0.3, 1.4), z, vx: windV * this.rand(1.1, 1.9) + d * 8, l: this.rand(1.4, 3.6), life: this.rand(0.4, 0.9) }, 170); } for (const o of this.sand) o.x += o.vx * dt; }
    for (const l of [this.hits, this.bits]) for (const o of l) { o.x += o.vx * dt; o.z += o.vz * dt; }
    for (const o of this.fumes) { o.x += o.vx * dt; o.z += o.vz * dt; o.y += 1.6 * dt; }
    for (const o of this.plates) { o.vy -= 22 * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt; if (o.y < 0.5) { o.y = 0.5; o.vy = Math.abs(o.vy) > 3 ? 1.2 : 0; o.vx *= 0.9; o.vz *= 0.9; o.q[0] *= 0.9; o.q[1] *= 0.9; } else { o.q[0] += o.w[0] * dt; o.q[1] += o.w[1] * dt; } }
    for (const o of this.zaps) { o.vy -= 30 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; }
    for (const o of this.drops) { o.vy -= 26 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < 0.5) { o.t = 9; } } age(this.drops, 3);
    for (const o of this.dust) { o.x += o.vx * dt; o.z += o.vz * dt; o.vx *= 1 - 4 * dt; o.vz *= 1 - 4 * dt; }
    if (sfxSilent) return;
    for (const e of enemies) if (e.cutT !== undefined && !e.dead && !e.off) { const [x, z] = cableAt(e, (time - e.cutT) * SHORT_SPEED); this.zap(x, topAt(x, z) + 0.5, z, 3, 6); }
    for (const e of enemies) {
      if (e.dead || !e.scr || e.scr[1] < -20 || e.scr[1] > H + 20) continue; const ws = this.woundsOf(e); if (!ws.length) continue; const q = entQ(e), qt = turretQ(e, q);
      for (const [v, lv] of ws) { const p = voxWorld(e, v, q, qt); if (Math.random() < dt * [0, 7, 9, 15][lv]) { const g = lv === 1 ? this.rand(0.5, 0.6) : this.rand(0.3, 0.42), air = e.type === 'a' || e.type === 'b' || e.type === 'B' && !e.water, back = lv === 1 ? 0.4 : 2.2, sp = Math.max(8, Math.hypot(e.wvx || 0, e.wvz || 0)), bx = air ? -(e.wvx || 0) / sp * back : 0, bz = air ? -(e.wvz || 0) / sp * back : back; this.add(this.fumes, { x: p[0] + bx + this.rand(-0.4, 0.4), y: p[1] + 0.8, z: p[2] + bz + this.rand(-0.4, 0.4), vx: (e.wvx || 0) * 0.35 + this.rand(-0.8, 0.8), vz: (e.wvz || 0) * 0.35 + this.rand(-0.8, 0.8), c: g, s: this.rand(0.55, 0.85) * (lv === 3 ? 1.25 : 1), life: this.rand(0.55, 0.95) }, 160); }
        if (lv === 3 && Math.random() < dt * 4) for (let i = 0; i < 4; i++) { const a = this.rand(0, 6.283), sp = this.rand(8, 20); this.add(this.bits, { x: p[0], y: p[1] + 4, z: p[2], vx: Math.cos(a) * sp + (e.wvx || 0), vz: Math.sin(a) * sp + (e.wvz || 0), hot: 1, life: this.rand(0.14, 0.3) }, 200); } }
    }
    for (const e of enemies) {
      if (e.dead || e.hidden || !e.scr || e.scr[1] < -30 || e.scr[1] > H + 30) continue;
      const k = Math.floor(time * 60) % 60, tickAt = n => k % n === 0;
      if (e.kind === 'boat' && e.state === 0 && tickAt(6)) { const f = [-Math.sin(e.yaw), -Math.cos(e.yaw)]; this.wake(e.x - f[0] * 4, e.z - f[1] * 4, f[0], f[1], 1.1, 1); if (tickAt(12)) this.wake(e.x + f[0] * 4.5, e.z + f[1] * 4.5, f[0], f[1], 0.5, 0.7); }
      else if (e.boat && e.state === 0 && tickAt(4)) { const f = [-Math.sin(e.yaw), -Math.cos(e.yaw)]; this.wake(e.x - f[0] * 14, e.z - f[1] * 14, f[0], f[1], 4.6, 1.8); if (tickAt(8)) this.wake(e.x + f[0] * 16, e.z + f[1] * 16, f[0], f[1], 1.4, 1.4); }
      else if (e.kind === 'sea' && e.low && tickAt(10)) for (const x of [-2.5, 2.5]) this.wake(e.x + x, e.z + 2.5, 0, -1, 0.35, 0.6);
      else if ((e.kind === 'sea' || e.kind === 'pop') && !e.low && e.lift < 1.0 && tickAt(5)) this.puff(e.x, e.z, 2.2 + e.lift * 1.5, 8);
      else if (e.kind === 'missile' && tickAt(3)) { this.add(this.dust, { x: e.x, y: e.y, z: e.z, vx: 0, vz: 0, c: [0.5, 0.48, 0.5], s: 0.55 }, 140); }
      else if (e.kind === 'pt' && tickAt(5)) { const f = [-Math.sin(e.yaw), -Math.cos(e.yaw)]; this.wake(e.x - f[0] * 3.5, e.z - f[1] * 3.5, f[0], f[1], 0.9, 1); }
      else if (e.kind === 'dest' && e.capT === undefined && tickAt(6)) { for (const x of [-2.5, 2.5]) this.wake(e.x + x, e.z - 13, 0, 1, 1.2, 1.1); this.wake(e.x, e.z + 15, 0, 1, 0.8, 1.2); }
      else if (e.bship && e.state === 0 && tickAt(5)) { for (const x of [-40, -20, 0, 20, 40]) this.wake(e.x + x, e.z - 9, Math.sign(e.vx || 1), 0.15, 0.8, 0.9); }
      else if (e.kind === 'buggy' && tickAt(4)) { const i = cellRef(e.x, e.z); if (i >= 0) { const c = [0, 1, 2].map(k => cellRef.s.col[i * 3 + k] * 1.25 + 0.06); this.add(this.dust, { x: e.x - e.dir * 3.5, y: e.y + 0.4, z: e.z, vx: -e.dir * 2 + windV * 0.2, vz: this.rand(-1, 1), c, s: this.rand(0.5, 0.9) }, 140); } }
      else if (e.kind === 'heli' && tickAt(30)) this.puff(e.x, e.z, 2.6, 7);
      else if (e.kind === 'tandem' && tickAt(30)) for (const dz of [-5, 5]) this.puff(e.x, e.z + dz, 3, 8);
    }
  },
  // on the ground and the water, under everything that stands there
  drawLow() {
    if (!vfxOn) return; const wet = (x, z) => typeAt(x, z) === 3, hi = LOOK.ringC, lo = LOOK.ringC2;
    for (const o of this.rings) { if (o.delay > 0 || o.z > camZs + 50) continue; const f = o.t / o.life, rr = 0.25 + (o.r - 0.25) * (1 - (1 - f) * (1 - f)), n = Math.max(8, Math.min(22, Math.round(rr * 4))), len = 6.283 * rr / n * 1.08, th = (o.w ? 0.34 : 0.26) * (f > 0.6 ? (1 - f) / 0.4 : 1) + 0.06, c = f < 0.45 ? hi : lo; for (let k = 0; k < n; k++) { const a = k / n * 6.283, x = o.x + Math.cos(a) * rr, z = o.z + Math.sin(a) * rr; if (wet(x, z)) pushI(x, 0.56, z, th, 0.08, len, ...qaxis(0, 1, 0, -a), c[0], c[1], c[2], 0); } }
    for (const o of this.sand) { const f = o.t / o.life, k = f < 0.2 ? f * 5 : f > 0.7 ? (1 - f) / 0.3 : 1; pushI(o.x, o.y, o.z, o.l * k, 0.18, 0.22, 0, 0, 0, 1, o.c[0], o.c[1], o.c[2], 0); }
    for (const o of this.wakes) { const f = o.t / 1.7, d = o.w + o.t * 1.7 * o.s, s = 0.5 * (1 - f * 0.6) * (o.s > 1.5 ? 1.3 : 1), c = f < 0.35 ? hi : lo; for (const g of [-1, 1]) { const x = o.x + o.px * d * g, z = o.z + o.pz * d * g; if (wet(x, z)) pushI(x, 0.56, z, s, 0.08, s, 0, 0, 0, 1, c[0], c[1], c[2], 0); } if (f < 0.3 && o.w > 0.8 && wet(o.x, o.z)) pushI(o.x, 0.57, o.z, s * 1.5, 0.08, s, 0, 0, 0, 1, hi[0], hi[1], hi[2], 0); }
    for (const o of this.cols) { const g = 1 + o.t * 1.1, f = o.t > 0.6 ? Math.max(0, 1 - (o.t - 0.6) / 0.4) : 1; for (const [x, z, s] of o.foam) if (wet(o.x + x * g, o.z + z * g)) pushI(o.x + x * g, 0.57, o.z + z * g, s * f, 0.08, s * f, 0, 0, 0, 1, hi[0], hi[1], hi[2], 0); }
    for (const o of this.oils) { const f = o.t / o.life, a = Math.min(1, o.t * 3) * (f > 0.75 ? (1 - f) / 0.25 : 1); for (const [x, z, s, v] of o.f) { const px = o.x + x * (1 + f * 0.6), pz = o.z + z * (1 + f * 0.6); if (!wet(px, pz)) continue; pushI(px, 0.55, pz, s * 2.6 * a, 0.06, s * 2 * a, 0, 0, 0, 1, 0.07, 0.07, 0.08, 0); if (v > 1.6) pushI(px + 0.3, 0.66, pz, s * 0.9 * a, 0.22, s * 0.5 * a, 0, Math.sin(v) * 0.4, 0, 0.92, 0.2, 0.19, 0.2, 0); } }
  },
  // in the air, with the particles
  drawHigh(onStand) {
    if (!vfxOn) return;
    // a column of water: thin jets thrown up and out from one point, each a string of beads that thins towards its tip, falling back in arcs
    for (const o of this.cols) for (const [a, out, up] of o.jets) for (let b = 0; b < 5; b++) {
      const t = o.t - b * 0.035; if (t < 0) continue; const v = up * o.k, y = 0.5 + v * t - 13 * t * t; if (y < 0.45) continue; const d = out * o.k * t * 1.5 + 0.25, sz = (0.44 - b * 0.055) * (1 - o.t * 0.35), c = b < 2 ? [0.9, 0.95, 0.97] : [0.68, 0.82, 0.88];
      pushI(o.x + Math.cos(a) * d, y, o.z + Math.sin(a) * d, sz, sz * 1.5, sz, 0, 0, 0, 1, c[0], c[1], c[2], 0);
    }
    for (const o of this.plates) { const f = o.t / o.life, k = f > 0.75 ? (1 - f) / 0.25 : 1, q = eulerQ(o.x, o.q[0], o.q[1]); pushI(o.x, o.y, o.z, o.s * k, 0.3, o.s * 0.75 * k, q[0], q[1], q[2], q[3], 0.6, 0.69, 0.75, 0); }
    for (const o of this.zaps) { const f = o.t / o.life, c = f < 0.35 ? [0.85, 0.97, 1] : f < 0.7 ? [0.45, 0.8, 1] : FIRE[2], l = Math.hypot(o.vx, o.vz) || 1; pushI(o.x, o.y, o.z, 0.34, 0.34, 0.95, ...qaxis(0, 1, 0, Math.atan2(o.vx / l, o.vz / l)), c[0], c[1], c[2], 1); }
    for (const e of enemies) if (e.cutT !== undefined && !e.dead && !e.off) { const [x, z] = cableAt(e, (time - e.cutT) * SHORT_SPEED), g = 1.5 + Math.sin(time * 90) * 0.4; pushI(x, topAt(x, z) + 0.6, z, g, g, g, ...QFLASH, 0.8, 0.95, 1, 1); pushI(x, topAt(x, z) + 0.6, z, g * 0.6, g * 1.5, g * 0.6, 0, 0, 0, 1, 1, 1, 1, 1); } // the head of the short circuit
    // flames of the blown wells, along the wind
    for (const p of plumes) { if (!p.s || p.len < 4) continue; const n = Math.ceil(p.len / 2.6); for (let k = 0; k < n; k++) { const ph = ((k * 0.618 + time * 1.9) % 1 + 1) % 1, u = ph, r = plumeW(u), o = (hash(k * 7, 3) * 2 - 1) * r * 0.8 + Math.sin(time * 17 + k) * 2 * u, d = p.len * u; const y = 4 + 12 * u, w = fromScreen(p.s[0] + Math.cos(p.a) * d - Math.sin(p.a) * o, p.s[1] + Math.sin(p.a) * d + Math.cos(p.a) * o, y), edge = Math.abs(o) / r, c = FIRE[clamp(Math.floor(u * 3.6 + edge * 1.8), 0, 6)], sz = (0.85 + u * 1.1) * (u > 0.8 ? (1 - u) / 0.2 * 0.7 + 0.3 : 1) * (1.15 - edge * 0.45), q = qaxis(0, 1, 0, -p.a); pushI(w[0], y + (1 - edge) * 1.5, w[1], sz * 1.9, 0.5, sz * 0.8, ...q, c[0], c[1], c[2], 1); } }
    for (const o of this.fumes) { if (onStand(o.x, o.y, o.z)) continue; const f = o.t / o.life, s = o.s * (0.5 + f * 1.1) * (f > 0.75 ? (1 - f) / 0.25 : 1); pushI(o.x, o.y, o.z, s, s, s, 0, 0, 0, 1, o.c, o.c * 0.98, o.c * 1.04, 2); pushI(o.x + s * 0.3, o.y + s * 0.2, o.z - s * 0.2, s * 0.65, s * 0.65, s * 0.65, 0, 0, 0, 1, o.c * 1.15, o.c * 1.13, o.c * 1.2, 2); }
    // flames from the wounds, blown back along the way the craft goes
    for (const e of enemies) { if (e.dead || !e.scr || e.scr[1] < -20 || e.scr[1] > H + 20) continue; const ws = this.woundsOf(e); if (!ws.length) continue; const q = entQ(e), qt = turretQ(e, q), air = e.type !== 't' && !(e.type === 'B' && e.water) && !e.low, ux = air ? clamp(-(e.wvx || 0) / 22, -0.8, 0.8) : 0, uz = air ? clamp(-(e.wvz || 0) / 18, -1, 1) : 0.25;
      ws.forEach(([v, lv], k) => { if (lv < 2) return; const p = voxWorld(e, v, q, qt), b = lv === 3 ? 1.5 : 1.1; p[1] += 3.5; p[2] -= 3.5 * CE / SE; const fl = 0.75 + 0.25 * Math.sin(time * 47 + k * 2.1 + e.x) + Math.random() * 0.2; for (let i = 0; i < 4; i++) { const d = i * 0.8 * b * fl, w = [0.8, 0.85, 0.6, 0.36][i] * b, c = FIRE[[1, 2, 3, 5][i]], j = Math.sin(time * 38 + i * 1.9 + k) * 0.2 * i; pushI(p[0] + ux * d + j, p[1] + 1.1 + d * 0.45 + i * 0.05, p[2] + uz * d * 0.9 + d * 0.4, w, w * 0.6, w * 1.2, 0, 0, 0, 1, c[0], c[1], c[2], 1); } }); }
    for (const o of this.bits) { const f = o.t / o.life, v = Math.hypot(o.vx, o.vz) || 1, L = 0.9 * (1 - f * 0.5), c = o.hard ? (f < 0.5 ? [0.92, 0.95, 1] : [0.5, 0.56, 0.66]) : FIRE[f < 0.3 ? 0 : f < 0.65 ? (o.hot > 0.6 ? 3 : 2) : (o.hot > 0.6 ? 4 : 3)]; pushI(o.x, o.y, o.z, 0.3, 0.3, L, ...qaxis(0, 1, 0, Math.atan2(o.vx / v, o.vz / v)), c[0], c[1], c[2], 1); }
    for (const o of this.hits) { const f = o.t / 0.07, s = o.s * (f < 0.5 ? 1.5 : 0.95); for (let k = 0; k < 2; k++) pushI(o.x, o.y, o.z, s * 1.9, 0.3, 0.4, ...qaxis(0, 1, 0, o.a + k * 1.571), ...FIRE[f < 0.5 ? 1 : 2], 1); pushI(o.x, o.y + 0.2, o.z, s * 0.8, 0.3, s * 0.8, ...qaxis(0, 1, 0, o.a), ...FIRE[f < 0.5 ? 0 : 1], 1); }
    for (const o of this.drops) pushI(o.x, o.y, o.z, o.s, o.s, o.s, 0, 0, 0, 1, 0.78, 0.88, 0.92, 0);
    for (const o of this.dust) if (!onStand(o.x, o.y, o.z)) { const s = o.s * (1 + o.t) * (o.t > 0.35 ? (0.5 - o.t) / 0.15 : 1); pushI(o.x, o.y, o.z, s, s * 0.6, s, 0, 0, 0, 1, o.c[0], o.c[1], o.c[2], 0); }
    for (const o of this.oils) for (const [x, z, s, v] of o.f) { const f = o.t / o.life; if (v < 0.9 || f > 0.8 || (Math.floor(time * 12 + v * 9) % 3) === 0) continue; const px = o.x + x * (1 + f * 0.6), pz = o.z + z * (1 + f * 0.6); if (typeAt(px, pz) !== 3 || onStand(px, 0.8, pz)) continue; const c = FIRE[2 + (Math.floor(time * 10 + v * 5) % 3)], h = 0.5 + Math.abs(Math.sin(time * 9 + v * 7)) * 0.7; pushI(px, 0.6 + h / 2, pz, s * 0.7, h, s * 0.7, 0, 0, 0, 1, c[0], c[1], c[2], 1); }
    // exhaust: fighters while they accelerate, the engines of the big aircraft, the drones and seaplanes taking off
    for (const e of enemies) {
      if (e.dead || e.state !== 0 || !e.scr) continue; const fl = 0.7 + 0.3 * Math.sin(time * 61 + e.x * 7), q = e.kind === 'f' || e.kind === 'b' || e.kind === 'gun' || e.kind === 'cargo' || e.kind === 'missile' || e.kind === 'jet' || e.kind === 'wing' || e.kind === 'lance' || e.kind === 'truef' || e.low === false && (e.kind === 'sea' || e.kind === 'pop') ? entQ(e) : null; if (!q) continue;
      const jet = (x, y, z, l, w, c) => { const p = qrot(q, [x * e.vs, y * e.vs, z * e.vs + l / 2]); pushI(e.x + p[0], e.y + p[1], e.z + p[2], w, w, l, q[0], q[1], q[2], q[3], c[0], c[1], c[2], 1); };
      if (e.kind === 'truef') { // the fortress in earnest: every flame is its thrust (truefJets), so the flames and the motion are one
        const J = truefJets(e), vs = e.vs, jt = (x, y, z, dx, dz, L, w0, cs) => { const n = cs.length; for (let i = 0; i < n; i++) { const f = i / n, p = qrot(q, [x * vs + dx * L * (f + 0.06), y * vs, z * vs + dz * L * (f + 0.06)]), w = w0 * (1 - f * 0.65), c = cs[i]; pushI(e.x + p[0], e.y + p[1], e.z + p[2], dx ? L / n * 1.15 : w, w, dz ? L / n * 1.15 : w, q[0], q[1], q[2], q[3], c[0], c[1], c[2], 1); } };
        // the main engines: two nozzles each at the back; a low blue-white idle, a long orange flame at full thrust
        for (const [tag, xs] of [[7, [-15.5, -13.5]], [8, [13.5, 15.5]]]) { if (e.parts[tag].dead) continue; const t = J.main, L = (0.6 + 9 * t * t + 1.5 * t) * fl; for (const x of xs) jt(x, 1, 6.5, 0, 1, L, 0.8 + t * 0.6, t > 0.3 ? [FIRE[0], FIRE[1], FIRE[2], FIRE[3], FIRE[4], FIRE[5]] : [[0.85, 0.95, 1], [0.5, 0.78, 1], [0.3, 0.5, 0.9]]); }
        // the nose jets (they push it back up the screen), the wing-tip jets (they push it sideways): white, short and hard
        const wj = [[0.95, 0.98, 1], [0.75, 0.9, 1], [0.5, 0.75, 1]];
        if (J.nose > 0.04) for (const x of [-2, 2]) jt(x, 1, -23.5, 0, -1, (0.5 + 5 * J.nose) * fl, 0.5 + J.nose * 0.5, wj);
        if (J.left > 0.04) for (const z of [-0.5, 5.5]) jt(-30.5, 0.5, z, -1, 0, (0.5 + 4.5 * J.left) * fl, 0.45 + J.left * 0.45, wj);
        if (J.right > 0.04) for (const z of [-0.5, 5.5]) jt(30.5, 0.5, z, 1, 0, (0.5 + 4.5 * J.right) * fl, 0.45 + J.right * 0.45, wj);
      }
      else if (e.kind === 'f' && (e.pat === 'dive' || e.pat === 'behind' && e.phase !== 1 || e.pat === 'line' && e.phase === 2)) { jet(0, 0.5, 6, 1.7 * fl, 0.55, FIRE[3]); jet(0, 0.5, 6, 0.9 * fl, 0.4, FIRE[1]); }
      else if (e.kind === 'lance') { if (e.phase !== 1) { const k = e.phase === 2 ? 1.8 : 1; jet(0, 1, 8, 2 * k * fl, 0.7, FIRE[3]); jet(0, 1, 8, 1.1 * k * fl, 0.5, FIRE[1]); } }
      else if (e.kind === 'missile') { jet(0, 0.5, 5, 2.4 * fl, 0.6, FIRE[3]); jet(0, 0.5, 5, 1.2 * fl, 0.45, FIRE[1]); }
      else if (e.kind === 'jet') { if (!e.hang) for (const x of [-4, 4]) { jet(x, 1, 5, 1.5 * fl, 0.5, FIRE[3]); jet(x, 1, 5, 0.8 * fl, 0.35, FIRE[1]); } }
      else if (e.kind === 'b' || e.kind === 'gun' || e.kind === 'cargo' || e.kind === 'wing') { const E = e.engs || (e.engs = (() => { const g = {}; for (const v of e.model) if (v.tag === 1) { const k = Math.round(v.x / 5); (g[k] = g[k] || []).push(v); } return Object.values(g).map(a => [a.reduce((t, v) => t + v.x, 0) / a.length, a[0].y, Math.max(...a.map(v => v.z)), a]); })()); for (const [x, y, z, a] of E) if (a.some(v => v.alive)) jet(x, y, z + 1, 1.5 * fl, 0.24, [0.62, 0.6, 0.56]); }
      else if (e.kind === 'pop' && e.lift < 1.1) for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { const p = qrot(q, [x * e.vs, -0.6, z * e.vs]); pushI(e.x + p[0], e.y + p[1], e.z + p[2], 0.4, 1.1 * fl, 0.4, 0, 0, 0, 1, FIRE[2][0], FIRE[2][1], FIRE[2][2], 1); }
      else if (e.kind === 'sea' && e.lift < 1.4) jet(0, 2, 9, 1.3 * fl, 0.4, FIRE[3]);
    }
  },
};
/* ---------- models ---------- */
function buildModel(fn) {
  const m = new Map();
  const box = (x0, x1, y0, y1, z0, z1, c, tag = 0) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) m.set(x + ',' + y + ',' + z, { x, y, z, c, tag }); };
  fn(box); return [...m.values()];
}
// ---- parts shared by the models: shaded as a sprite lit from the upper left ----
const FL = ['#222a3c', '#3d4860', '#62708c', '#94a3bd', '#d2dbe9'].map(hex), GO = hex('#e0b23c'), GO0 = hex('#8a6a20');
const TAN5 = [C.bg0, C.bg1, C.bg2, C.bg3, C.bg4], OLV5 = [hex('#262b1a'), C.ol0, C.ol1, C.ol2, C.ol3], STL5 = ['#222a3c', '#3e4c66', '#6a7c9a', '#a2b2cc', '#cfdaec'].map(hex), TEAL5 = ['#0f2a31', '#1b4650', '#2f6b76', '#5a9fa6', '#a2d4d6'].map(hex), KHA5 = ['#2a2313', '#554621', '#8a7236', '#b89c58', '#e6d498'].map(hex), SHP5 = ['#22262d', '#3c424b', '#5f6771', '#8d959e', '#c6ccd2'].map(hex), NVY5 = ['#141c2a', '#22304a', '#3a516f', '#5f7f9f', '#9ab8d2'].map(hex);
let P5 = FL, FS = 1; // the paint in use, and which side is lit: 1 the model's -x, -1 its +x (models that fly with yaw pi)
// voxels with a neighbour on every side of them are never seen: leave them out
const hollow = m => { const k = new Set(m.map(v => v.tag + ',' + v.x + ',' + v.y + ',' + v.z)), has = (v, x, y, z) => k.has(v.tag + ',' + (v.x + x) + ',' + (v.y + y) + ',' + (v.z + z)); return m.filter(v => !(has(v, 1, 0, 0) && has(v, -1, 0, 0) && has(v, 0, 0, 1) && has(v, 0, 0, -1) && has(v, 0, 1, 0))); };
function model(pal, fn, flip = false) { P5 = pal; FS = flip ? -1 : 1; const m = hollow(buildModel(fn)); P5 = FL; FS = 1; return m; }
// a hull along z: w(z) half width, h(z) height over y0; lit on one side, dark on the other, a bright spine, a seam every n
function hull(box, z0, z1, w, h, y0, o = {}) { const t = o.tag || 0, cx = o.x || 0, n = o.seam || 6, p = P5; for (let z = z0; z <= z1; z++) { const W0 = w(z), H0 = h(z); if (W0 < 0) continue; for (let x = -W0; x <= W0; x++) { const u = W0 ? x / W0 * FS : 0, e = x * FS, top = Math.max(0, Math.round(H0 * Math.sqrt(Math.max(0, 1 - u * u * 0.85)))), sm = ((z % n) + n) % n === 0; let c = e === -W0 && W0 > 1 ? p[4] : e === W0 && W0 > 0 ? p[0] : u < -0.45 ? p[3] : u > 0.4 ? p[1] : p[2]; if (sm && e !== -W0) c = u < 0 ? p[1] : p[0]; box(cx + x, cx + x, y0, y0 + top, z, z, p[1], t); box(cx + x, cx + x, y0 + top, y0 + top, z, z, c, t); } if (o.spine && W0 > 1) box(cx, cx, y0 + H0 + 1, y0 + H0 + 1, z, z, ((z % n) + n) % n === 0 ? p[2] : p[4], t); } }
// wings on both sides: from xa to xb, leading edge le(k), trailing edge te(k) (k counted from the root); the trailing edge is lit, the leading one dark
function wings2(box, xa, xb, le, te, y, o = {}) { const t = o.tag, one = o.side, p = P5; for (const g of one ? [one] : [-1, 1]) for (let x = xa; x <= xb; x++) { const k = x - xa, a = le(k), b = te(k), l = g * FS < 0; for (let z = a; z <= b; z++) { let c = z === a ? p[0] : z === b ? (l ? p[4] : p[3]) : z === b - 1 && b - a > 3 ? p[1] : l ? p[3] : p[2]; if (b - a > 2 && k % (o.rib || 4) === (o.rib || 4) - 1 && z > a && z < b) c = l ? p[2] : p[1]; if (o.tip && xb - x < o.tip) c = z === a ? C.red0 : C.red; if (o.band && x >= o.band && x < o.band + 2 && z > a && z < b) c = C.red; box(g * x, g * x, y, y, z, z, c, typeof t === 'function' ? t(g, x) : t || 0); } } }
// an engine pod: dark mouth in front, a pale cowl, an exhaust at the back
function pod(box, x, y, z0, z1, r, tag = 1) { const p = P5; for (let z = z0; z <= z1; z++) { box(x - r, x + r, y - 1, y, z, z, p[1], tag); box(x - r * FS, x - r * FS, y, y + 1, z, z, p[3], tag); if (r) box(x, x, y + 1, y + 1, z, z, z === z0 + 1 ? p[4] : p[2], tag); box(x + r * FS, x + r * FS, y, y, z, z, p[0], tag); } box(x - r, x + r, y - 1, y, z0 - 1, z0 - 1, C.dk, tag); box(x - r, x + r, y, y, z1 + 1, z1 + 1, C.red0, tag); }
const canopy = (box, y, z0, z1, w = 1) => { box(-w, w, y, y, z0, z1, C.glass); box(-w * FS, -w * FS, y, y, z0, z1, hex('#a8e0ff')); box(-w, w, y, y, z1 + 1, z1 + 1, P5[1]); };
// a block: lit side, dark side, lit far edge, seams across the top
function block(box, x0, x1, y0, y1, z0, z1, o = {}) { const p = P5, t = o.tag || 0, n = o.seam || 5; box(x0, x1, y0, y1 - 1, z0, z1, p[1], t); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const lit = FS > 0 ? x === x0 : x === x1, dark = FS > 0 ? x === x1 : x === x0; box(x, x, y1, y1, z, z, lit ? p[4] : dark ? p[0] : z === (FS > 0 ? z1 : z0) ? p[3] : z === (FS > 0 ? z0 : z1) ? p[0] : ((z - z0) % n) === n - 1 ? p[1] : (x - x0) / Math.max(1, x1 - x0) < 0.5 === FS > 0 ? p[3] : p[2], t); } }
// a drum: lit rim, ribs, and whatever colour it is given inside
function drum5(box, cx, cz, r, y0, y1, o = {}) { const p = P5, t = o.tag || 0; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d > r + 0.3) continue; const l = (-x * FS + z * FS) / (d + 0.5), e = d > r - 1.1, a = Math.atan2(z, x), rib = !e && r > 4 && d > r * 0.5 && Math.abs(((a / 0.7854) % 1 + 1) % 1 - 0.5) > 0.43; box(cx + x, cx + x, y0, y1, cz + z, cz + z, e ? (l > 0.2 ? p[4] : l < -0.4 ? p[0] : p[2]) : o.c && d < r * (o.f || 0.5) ? o.c : rib ? p[1] : l > 0.35 ? p[3] : l < -0.5 ? p[1] : p[2], t); } }
// fighter, drawn at 2 px per voxel (vs 0.5) with the detail of a sprite, lit from the upper left of the screen as in pixel art
// (it flies down the screen, so the trailing edge of the wing is the lit one and the leading edge the shadowed one), a highlight ridge along the fuselage, panel lines, red wing tips, a framed canopy (after 09, replaces the 9-voxel model drawn at 2.8 px)
const T_FIGHTER = buildModel(box => {
  // wings: z -1 trailing edge (top of the screen, lit), -2 middle, -3 leading edge (shadow); tips rounded, red
  for (let x = -5; x <= 5; x++) { box(x, x, 0, 0, -1, -1, C.bg3); box(x, x, 0, 0, -2, -2, C.bg2); box(x, x, 0, 0, -3, -3, C.bg1); }
  box(-6, -6, 0, 0, -2, -2, C.red); box(6, 6, 0, 0, -2, -2, C.red);
  for (const sx of [-1, 1]) { box(5 * sx, 5 * sx, 0, 0, -1, -1, C.red); box(5 * sx, 5 * sx, 0, 0, -2, -2, C.red); box(5 * sx, 5 * sx, 0, 0, -3, -3, C.red0);
    box(3 * sx, 3 * sx, 0, 0, -3, -2, C.bg0); }                                  // aileron panel line
  // fuselage: sides mid tone, a lit ridge on top, darker towards the tail
  box(-1, -1, 0, 0, -5, 4, C.bg3); box(1, 1, 0, 0, -5, 4, C.bg1); box(0, 0, 0, 0, -5, 4, C.bg2); box(0, 0, 1, 1, -4, 3, C.bg4); box(0, 0, 1, 1, 4, 4, C.bg3);
  box(-1, 1, 0, 0, -5, -5, C.bg1);                                               // engine cowling ring
  box(0, 0, 0, 0, -6, -6, C.bg4, 4);                                             // tag 4: spinner / nose gun
  box(-2, -2, 0, 0, -4, -4, C.dk); box(2, 2, 0, 0, -4, -4, C.dk);                // exhaust stubs
  box(0, 0, 2, 2, -2, -1, C.glass); box(0, 0, 2, 2, 0, 0, C.bg1);                // canopy and its rear frame
  // tail: stabiliser with red tips, fin with a red top
  box(-3, 3, 0, 0, 5, 5, C.bg3); box(-3, 3, 0, 0, 4, 4, C.bg1); box(-3, -3, 0, 0, 4, 5, C.red); box(3, 3, 0, 0, 4, 5, C.red);
  box(0, 0, 1, 2, 4, 5, C.bg3); box(0, 0, 3, 3, 5, 5, C.red);
});
const T_BOMBER = model(TAN5, box => {
  hull(box, -9, 8, z => z < -7 || z > 5 ? 1 : 2, z => z < -7 || z > 5 ? 2 : 3, 0, { spine: true, seam: 4 }); box(0, 0, 0, 1, -10, -10, C.bg3); box(-1, 1, 3, 3, -7, -6, C.glass); box(-1, -1, 3, 3, -7, -6, hex('#a8e0ff')); wings2(box, 3, 11, k => -2 + (k >> 2), k => 2 - (k >> 3), 1, { tip: 1, rib: 3 }); for (const g of [-1, 1]) box(g * 6, g * 6, 1, 1, -1, 1, C.red);
  for (const ex of [-4, 4]) { box(ex, ex, 0, 1, -3, 2, C.bg1, 1); box(ex, ex, 2, 2, -3, 2, C.bg3, 1); box(ex, ex, 0, 1, -4, -4, C.dk, 1); box(ex, ex, 1, 1, 3, 3, C.red0, 1); } for (const ex of [-9, 9]) { box(ex, ex, 0, 1, -2, 1, C.bg1, 1); box(ex, ex, 2, 2, -2, 1, C.bg3, 1); box(ex, ex, 0, 1, -3, -3, C.dk, 1); }
  wings2(box, 1, 5, () => 5, () => 7, 2, { tip: 1 }); box(0, 0, 3, 5, 5, 8, C.bg2); box(0, 0, 5, 5, 6, 8, C.red); box(0, 0, 4, 4, 2, 3, C.glass); box(-1, 1, 4, 4, -2, -1, C.bg1);
});
// tank, 2 px per voxel (vs 0.5), shaded like a sprite lit from the upper left while it drives down the screen:
// tracks with tread marks, a deck lit on its left and rear edges, an engine grille, a turret (tag 2) with a lit top and a long barrel
const T_TANK = buildModel(box => {
  box(-5, -5, 0, 1, -6, 5, C.dk); box(5, 5, 0, 1, -6, 5, C.dk);                                       // tracks
  for (let z = -6; z <= 5; z += 2) { box(-5, -5, 1, 1, z, z, C.ol0); box(5, 5, 1, 1, z, z, C.ol0); } // tread marks
  box(-4, 4, 0, 1, -6, 5, C.ol1);                                                                     // hull
  box(-4, 4, 2, 2, -5, 5, C.ol1); box(-4, -4, 2, 2, -5, 5, C.ol2); box(4, 4, 2, 2, -5, 5, C.ol0);    // deck, lit left edge, shadowed right edge
  box(-4, 4, 2, 2, 5, 5, C.ol2); box(-3, 3, 1, 1, -7, -7, C.ol0);                                    // lit rear edge, glacis
  for (const x of [-2, 0, 2]) box(x, x, 2, 2, 3, 4, C.dk);                                            // engine grille
  box(-2, 2, 3, 3, -2, 2, C.ol2, 2); box(-2, -2, 3, 3, -2, 2, C.ol3, 2); box(2, 2, 3, 3, -2, 2, C.ol1, 2); // turret ring
  box(-1, 1, 4, 4, -1, 2, C.ol3, 2); box(1, 1, 4, 4, 1, 1, C.ol1, 2);                                // turret top and hatch
  box(-1, 1, 3, 3, -3, -3, C.ol0, 2); box(0, 0, 3, 3, -8, -4, C.dk, 2);                              // mantlet and barrel
});
// fixed gun, 2 px per voxel (vs 0.5): an eight-sided emplacement with a lit rim, a turret (tag 2) with a lit top and a barrel
const T_TURRET = buildModel(box => {
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { if (Math.abs(x) + Math.abs(z) > 6) continue;
    const rim = Math.abs(x) === 4 || Math.abs(z) === 4 || Math.abs(x) + Math.abs(z) === 6;
    box(x, x, 0, 0, z, z, C.dk); box(x, x, 1, 1, z, z, rim ? (x < 0 || z > 0 ? C.ol2 : C.ol0) : C.ol1); }
  box(-2, 2, 2, 2, -2, 2, C.ol2, 2); box(-2, -2, 2, 2, -2, 2, C.ol3, 2); box(2, 2, 2, 2, -2, 2, C.ol1, 2);
  box(-1, 1, 3, 3, -1, 1, C.ol3, 2); box(0, 0, 3, 3, 1, 1, C.ol2, 2);
  box(-1, 1, 2, 2, -3, -3, C.ol0, 2); box(0, 0, 2, 2, -7, -4, C.dk, 2);
});
const STEEL0 = ['#2a3448', '#3e4c66', '#6a7c9a', '#a2b2cc'].map(hex);
// gunboat, 2 px per voxel: bow towards -z, a deck gun (tag 2), a wheelhouse, engine at the stern (tag 1)
const T_BOAT = buildModel(box => {
  for (let z = -11; z <= 9; z++) { const w = z < -9 ? 1 : z < -7 ? 2 : z < -4 ? 3 : 4; box(-w, w, 0, 0, z, z, C.dk); box(-w, w, 1, 1, z, z, C.ol1); box(-w, -w, 2, 2, z, z, C.ol2); box(w, w, 2, 2, z, z, C.ol0); }
  box(-3, 3, 2, 2, 8, 9, C.ol0); box(-3, 3, 1, 1, -3, 7, C.bg1);                      // planked deck
  box(-2, 2, 2, 4, 1, 4, C.ol2); box(-2, 2, 5, 5, 1, 4, C.ol3); box(2, 2, 2, 4, 1, 4, C.ol1); box(-2, 2, 3, 3, 0, 0, C.glass); // wheelhouse
  box(-1, 1, 2, 3, 6, 8, C.dk, 1); box(0, 0, 4, 4, 7, 7, C.red);                      // engine, a red can
  box(-1, 1, 2, 3, -5, -3, C.ol2, 2); box(-1, 1, 4, 4, -5, -4, C.ol3, 2); box(0, 0, 3, 3, -9, -6, C.dk, 2); // deck gun
});
// hidden gun: a camouflaged pit with a long barrel (tag 2)
const T_NEST = buildModel(box => {
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (x * x + z * z <= 20) { box(x, x, 0, 0, z, z, C.bg0); if (x * x + z * z >= 11) box(x, x, 1, 1, z, z, (x + z) & 1 ? C.bg1 : C.ol0); }
  box(-2, 2, 2, 2, -2, 2, C.ol1, 2); box(-2, -2, 2, 2, -2, 2, C.ol3, 2); box(-1, 1, 3, 3, -1, 1, C.ol3, 2); box(-1, -1, 2, 2, -8, -3, C.dk, 2); box(1, 1, 2, 2, -8, -3, C.dk, 2);
});
// fuel dump: drums and a tank with a red band, on planks
const T_FUEL = buildModel(box => {
  box(-5, 5, 0, 0, -4, 4, C.bg0);
  for (const [x, z] of [[-4, -3], [-4, 1], [-1, 3]]) { box(x, x + 1, 1, 3, z, z + 1, C.red0); box(x, x + 1, 2, 2, z, z + 1, C.red); box(x, x + 1, 4, 4, z, z + 1, C.bg3); }
  for (let x = 0; x <= 4; x++) for (let z = -4; z <= 1; z++) if ((x - 2) ** 2 + (z + 1.5) ** 2 < 8.5) { box(x, x, 1, 5, z, z, C.bg3); box(x, x, 3, 3, z, z, C.red); box(x, x, 6, 6, z, z, x < 2 ? C.bg4 : C.bg2); }
});
// ---- the jungle's air enemies (kind names as in SPAWN), 2 px per voxel, nose at -z ----
// pod of a chain: a small round craft with a red eye
const T_SNAKE = buildModel(box => {
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = x * x + z * z; if (d > 18) continue; box(x, x, 0, d < 8 ? 2 : 1, z, z, d > 12 ? C.bg0 : x < 0 || z > 1 ? C.bg3 : C.bg1); }
  box(-1, 1, 3, 3, -1, 1, C.red); box(-1, -1, 3, 3, 1, 1, C.bg4); box(-6, -5, 0, 0, -1, 1, C.bg2); box(5, 6, 0, 0, -1, 1, C.bg1); box(0, 0, 0, 0, -6, -5, C.dk);
});
// attack helicopter (its blades are drawn turning, see ROTORS)
const T_HELI = buildModel(box => {
  box(-2, 2, 0, 2, -6, 4, C.ol1); box(-2, -2, 1, 3, -5, 4, C.ol3); box(2, 2, 0, 2, -5, 4, C.ol0); box(-1, 1, 3, 3, -4, 3, C.ol2);
  box(-1, 1, 2, 3, -7, -5, C.glass); box(0, 0, 0, 1, -9, -8, C.dk, 4);
  box(-6, 6, 1, 1, -1, 1, C.ol0); box(-7, -6, 0, 1, -3, 2, C.dk); box(6, 7, 0, 1, -3, 2, C.dk); box(-6, -6, 1, 1, 1, 1, C.red); box(6, 6, 1, 1, 1, 1, C.red);
  box(0, 0, 1, 2, 5, 13, C.ol2); box(-3, 3, 2, 2, 12, 13, C.ol1); box(0, 0, 3, 4, 12, 13, C.red0);
});
// seaplane on two floats
const T_SEA = buildModel(box => {
  box(-1, 1, 2, 3, -7, 8, C.bg2); box(0, 0, 4, 4, -6, 6, C.bg4); box(-9, 9, 4, 4, -3, -1, C.bg3); box(-9, 9, 4, 4, 0, 0, C.bg1); box(-10, -9, 4, 4, -2, -1, C.red); box(9, 10, 4, 4, -2, -1, C.red);
  for (const x of [-5, 5]) { box(x - 1, x + 1, 0, 0, -8, 5, C.ol0); box(x, x, 1, 1, -7, 4, C.ol2); box(x, x, 2, 3, -1, -1, C.dk); }
  box(-4, 4, 3, 3, 7, 8, C.bg2); box(0, 0, 4, 6, 7, 8, C.red0); box(-2, 2, 3, 3, -8, -8, C.dk, 4); box(0, 0, 4, 4, -3, -2, C.glass);
});
// drone that stands on a pad in the forest and lifts off: four arms
const T_POP = buildModel(box => {
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { for (let k = 2; k <= 5; k++) box(sx * k, sx * k, 1, 1, sz * k, sz * k, C.dk); for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (x * x + z * z <= 5 && x * x + z * z >= 2) box(sx * 5 + x, sx * 5 + x, 1, 1, sz * 5 + z, sz * 5 + z, C.ol3); }
  box(-2, 2, 0, 2, -3, 3, C.ol1); box(-2, -2, 1, 2, -3, 3, C.ol3); box(-1, 1, 3, 3, -1, 2, C.ol2); box(-1, 1, 1, 2, -4, -4, C.red); box(0, 0, 0, 0, -6, -5, C.dk, 4);
});
// cargo plane: high wing, four engines, twin tail
const T_CARGO = model(TAN5, box => {
  hull(box, -14, 13, z => z < -11 ? 2 : z > 8 ? 2 : 3, z => z < -12 ? 3 : z > 9 ? 4 : 5, 0, { spine: true, seam: 5 }); box(-2, 2, 3, 4, -13, -12, C.glass); box(-2, -2, 4, 4, -13, -12, hex('#a8e0ff')); wings2(box, 3, 22, k => -5 + (k >> 3), k => 2 - (k >> 4), 6, { tip: 2, rib: 4, band: 18 }); for (const x of [-15, -8, 8, 15]) { pod(box, x, 6, -9, -1, 1); box(x - 3, x + 3, 6, 6, -11, -11, C.bg0); }
  wings2(box, 1, 10, k => 9 + (k >> 3), () => 13, 5, { tip: 1, rib: 3 }); for (const x of [-9, 9]) { box(x, x, 5, 9, 9, 13, P5[2]); box(x, x, 9, 9, 9, 13, C.red); box(x, x, 6, 8, 13, 13, P5[4]); } box(-1, 1, 7, 7, -4, -2, C.red); for (const z of [-7, 4]) box(-2, 2, 6, 6, z, z, C.bg0); for (const g of [-3, 3]) for (let z = -8; z <= 6; z += 3) box(g, g, 3, 3, z, z, C.glass);
});
const T_MINE = buildModel(box => {
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = x * x + z * z; if (d <= 20) box(x, x, 5 + (d < 10 ? 1 : 0), 5 + (d < 10 ? 1 : 0), z, z, ((x + 8) >> 1) & 1 ? C.bg4 : C.red); }
  box(-1, 1, 0, 2, -1, 1, C.dk); box(0, 0, 3, 4, 0, 0, C.bg0); box(0, 0, 3, 3, 0, 0, C.red, 4);
});
// tandem-rotor heavy helicopter
const T_TANDEM = model(STL5, box => {
  hull(box, -18, 15, z => z < -14 ? 3 : z > 12 ? 4 : 5, z => z < -16 ? 3 : 5, 0, { seam: 5 }); canopy(box, 5, -17, -14, 2); box(-2, 2, 3, 4, -18, -18, C.glass); box(-2, 2, 1, 2, -19, -17, C.dk); block(box, -3, 3, 6, 8, -14, -8, { seam: 3, tag: 1 }); block(box, -3, 3, 6, 10, 8, 15, { seam: 3, tag: 1 }); box(-1, 1, 11, 11, 10, 13, C.red0, 1); drum5(box, 0, -11, 2, 9, 9, { tag: 1 }); box(-1, 1, 6, 6, -6, 6, P5[4]); for (let z = -5; z <= 5; z += 5) box(-4, 4, 6, 6, z, z, P5[1]);
  box(-4, 4, 6, 6, -2, 2, C.red0); box(-2, 2, 7, 7, -1, 1, C.red); box(-1, -1, 8, 8, 0, 0, hex('#ff8a6a')); for (const g of [-1, 1]) { wings2(box, 6, 11, k => -5, k => 5 - (k >> 1), 2, { side: g, rib: 2 }); hull(box, -9, 4, z => z < -7 ? 0 : 1, () => 2, 0, { x: g * 11, seam: 3 }); box(g * 11, g * 11, 1, 2, -11, -10, C.dk); box(g * 11, g * 11, 3, 3, -2, 0, C.red); for (let z = -12; z <= 8; z += 4) box(g * 5, g * 5, 3, 4, z, z + 1, C.glass); box(g * 7, g * 8, 0, 1, 8, 11, C.dk); }
});
// ---- the city's enemies ----
const NV = ['#1e2838', '#34455e', '#54708e', '#8eaac4'].map(hex);
// autogyro: a small pod, a ring for a tail
const T_GYRO = buildModel(box => {
  box(-2, 2, 0, 2, -5, 3, C.bg1); box(-2, -2, 1, 3, -5, 3, C.bg3); box(2, 2, 0, 2, -5, 3, C.bg0); box(-1, 1, 3, 3, -4, 2, C.bg2); box(-1, 1, 2, 3, -6, -5, C.glass); box(0, 0, 0, 0, -7, -6, C.dk, 4);
  box(0, 0, 1, 1, 4, 8, C.bg2); box(-3, 3, 1, 1, 8, 9, C.bg3); box(-3, -3, 1, 3, 8, 9, C.red); box(3, 3, 1, 3, 8, 9, C.red0); box(-5, -3, 0, 0, -1, 0, C.dk); box(3, 5, 0, 0, -1, 0, C.dk);
});
// drone of a cloud: a dart
const T_BAT = buildModel(box => { for (let k = 0; k <= 4; k++) { box(k, k, 0, 0, -1 + k, 1 + (k >> 1), k > 3 ? C.red : C.bg1); box(-k, -k, 0, 0, -1 + k, 1 + (k >> 1), k > 3 ? C.red : C.bg3); } box(0, 0, 0, 1, -3, 2, C.bg4); });
// the leader of a cloud: a black disc with a ring of lamps
const T_BATL = buildModel(box => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = x * x + z * z; if (d > 40) continue; box(x, x, 0, d < 18 ? 2 : 1, z, z, d > 28 ? C.bg1 : x < 0 ? C.bg3 : C.bg2); if (d > 20 && d < 28 && (x + z) % 3 === 0) box(x, x, 2, 2, z, z, C.red); } box(-2, 2, 3, 4, -2, 2, C.red); box(-1, 0, 5, 5, 0, 1, C.bg4); });
// trooper on a jet pack
const T_JET = buildModel(box => {
  box(-2, 2, 0, 2, -3, 3, C.ol1); box(-2, -2, 1, 3, -3, 3, C.ol3); box(-1, 1, 3, 4, -2, 0, C.bg4); box(0, 0, 3, 3, -3, -3, C.glass); box(-5, -3, 0, 2, 0, 4, C.dk); box(3, 5, 0, 2, 0, 4, C.dk); box(-5, -3, 3, 3, 0, 3, C.bg3); box(3, 5, 3, 3, 0, 3, C.bg1); box(0, 0, 1, 1, -7, -4, C.dk, 4); box(-5, -3, 0, 2, 4, 4, C.red); box(3, 5, 0, 2, 4, 4, C.red0);
});
const T_MISSILE = buildModel(box => { box(-1, 1, 0, 1, -4, 4, C.bg3); box(1, 1, 0, 0, -4, 4, C.bg1); box(0, 0, 0, 1, -6, -5, C.red); box(-3, 3, 0, 0, 3, 5, C.red0); box(0, 0, 2, 3, 3, 5, C.red); });
// launcher: a truck bed with two tubes (tag 4: their mouths)
const T_SAM = model(OLV5, box => { for (const x of [-5, 5]) { box(x, x, 0, 1, -7, 7, C.dk); for (let z = -7; z <= 7; z += 2) box(x, x, 1, 1, z, z, x < 0 ? P5[2] : P5[0]); } hull(box, -8, 7, () => 4, () => 2, 0, { seam: 4 }); block(box, -4, 4, 3, 4, 4, 7, { seam: 3 }); box(-2, 2, 4, 4, 3, 3, C.glass); const sv = P5; P5 = TAN5; for (const x of [-4, 1]) { block(box, x, x + 3, 3, 5, -7, 3, { seam: 4 }); box(x + 1, x + 2, 4, 5, -8, -8, C.dk); box(x + 1, x + 1, 4, 4, -9, -9, C.red, 4); } P5 = sv; box(0, 0, 4, 4, -6, 2, C.dk); box(-1, 1, 5, 5, 5, 6, C.red0); });
// searchlight tower: four legs, a drum with a bright face
const LAMP_FACE = hex('#fff0a0');
const T_LAMP = buildModel(box => {
  for (const x of [-4, 4]) for (const z of [-4, 4]) box(x, x, 0, 3, z, z, C.dk); box(-4, 4, 4, 4, -4, 4, C.bg1); box(-4, -4, 4, 4, -4, 4, C.bg3);
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (x * x + z * z <= 11) box(x, x, 5, 7, z, z, C.bg2, 2); box(-2, 2, 8, 8, -2, 2, C.bg4, 2); box(-2, 2, 5, 7, -4, -4, LAMP_FACE, 2); box(-1, 1, 8, 8, -1, 1, LAMP_FACE, 2);
});
// flak: a round mount, twin long barrels (tag 2)
const T_FLAK = buildModel(box => {
  for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { const d = x * x + z * z; if (d > 28) continue; box(x, x, 0, 1, z, z, d > 18 ? (x < 0 ? NV[2] : NV[0]) : NV[1]); }
  box(-2, 2, 2, 3, -2, 3, NV[2], 2); box(-2, -2, 2, 3, -2, 3, NV[3], 2); box(-1, 1, 4, 4, -1, 2, NV[3], 2); for (const x of [-1, 1]) { box(x, x, 3, 3, -8, -3, C.dk, 2); box(x, x, 3, 3, -9, -9, C.red, 2); }
});
// transformer: a finned box, three insulators
const T_XFMR = buildModel(box => {
  box(-6, 6, 0, 0, -5, 5, C.dk); box(-5, 5, 1, 5, -4, 4, NV[1]); for (let x = -5; x <= 5; x += 2) { box(x, x, 1, 5, -5, -5, NV[2]); box(x, x, 1, 5, 5, 5, NV[2]); } box(-5, -5, 1, 5, -4, 4, NV[3]); box(-4, 4, 6, 6, -3, 3, NV[2]);
  for (const x of [-3, 0, 3]) { box(x, x, 7, 9, 0, 0, C.bg4); box(x, x, 10, 10, 0, 0, C.red); } box(-2, 2, 6, 6, -4, -4, hex('#ffd23c'));
});
// flying wing
const T_WING = buildModel(box => {
  for (let x = -24; x <= 24; x++) { const a = Math.abs(x), z0 = -8 + Math.floor(a * 0.55), z1 = z0 + 9 - Math.floor(a / 6); box(x, x, 0, 0, z0, z1, NV[1]); box(x, x, 1, 1, z0 + 1, z1 - 1, NV[2]); box(x, x, 1, 1, z1 - 1, z1 - 1, NV[3]); box(x, x, 0, 0, z0, z0, NV[0]); if (a > 21) box(x, x, 1, 1, z0, z1, C.red); if (a === 12 || a === 6) box(x, x, 1, 1, z0, z1, NV[0]); }
  box(-4, 4, 2, 3, -9, 0, NV[2]); box(-4, -4, 2, 3, -9, 0, NV[3]); box(-2, 2, 3, 4, -10, -6, C.glass); box(-1, 1, 4, 4, -5, 0, C.red); for (const x of [-9, 9]) { box(x - 1, x + 1, 1, 3, -3, 4, NV[1], 1); box(x - 1, x - 1, 3, 3, -3, 4, NV[3], 1); }
});
// searchlight blimp: a long hull (a shell only), fins, a gondola with a lamp
const T_BLIMP = buildModel(box => {
  for (let x = -12; x <= 12; x++) for (let z = -27; z <= 27; z++) { const q = (x / 12.5) ** 2 + (z / 27.5) ** 2; if (q > 1) continue; const h = Math.round(Math.sqrt(1 - q) * 10); const seam = x === 0 || x === -7 || x === 7; box(x, x, h, h, z, z, seam ? C.bg1 : x < -5 ? C.bg4 : x > 5 ? C.bg1 : z % 9 === 0 ? C.bg2 : C.bg3); if (h > 1) box(x, x, h - 2 < 0 ? 0 : h - 2, h - 1, z, z, C.bg1); }
  box(-12, 12, 4, 4, 20, 27, C.red0); box(-13, -12, 4, 4, 20, 27, C.red); box(12, 13, 4, 4, 20, 27, C.red); box(0, 0, 9, 13, 19, 27, C.red); for (let z = -12; z <= 12; z += 6) box(-2, 2, 10, 11, z, z + 2, C.dk); box(-3, 3, 10, 11, -22, -18, hex('#a8e0ff'));
  for (const x of [-14, 14]) { box(x - 1, x + 1, 1, 3, 2, 9, C.dk, 1); box(x - 1, x - 1, 3, 3, 2, 9, C.bg3, 1); }
});
// the boss: a road train of three cars, seen from behind (nose at -z; it drives up the screen, so its yaw is pi). Tags: 5 the last car, 6 the middle one, 7 the tractor, 2 is not used
const TRAIN = { 5: { z: 36, l: 16, w: 13 }, 6: { z: 0, l: 16, w: 13 }, 7: { z: -36, l: 17, w: 12 } }; // middle, half length and half width of each car, in voxels
const T_TRAIN = model(NVY5, box => {
  const car = (tag, zc, l, w, h) => {
    for (let z = zc - l; z <= zc + l; z++) { box(w, w, 1, h, z, z, P5[4], tag); box(-w, -w, 1, h, z, z, P5[0], tag); for (let x = -w + 1; x < w; x++) { const pl = ((z - zc + 80) % 8) === 0 || ((x + 40) % 6) === 4; box(x, x, h, h, z, z, P5[1], tag); box(x, x, h + 1, h + 1, z, z, x === w - 1 ? P5[3] : x === -w + 1 ? P5[0] : z === zc - l ? P5[4] : z === zc + l ? P5[0] : pl ? P5[0] : hash(Math.floor((x + 40) / 6) + tag, Math.floor((z - zc + 80) / 8)) < 0.4 ? P5[1] : x > 0 ? P5[3] : P5[2], tag); } }
    for (let x = -w; x <= w; x++) { box(x, x, 1, h, zc - l, zc - l, P5[2], tag); box(x, x, 1, h, zc + l, zc + l, P5[1], tag); } for (let z = zc - l + 2; z < zc + l - 2; z += 7) for (const x of [-w - 1, w + 1]) { box(x, x, 0, 2, z, z + 4, C.dk, tag); box(x, x, 2, 2, z + 1, z + 3, x > 0 ? hex('#5e6068') : hex('#22242c'), tag); } box(-w, w, 2, 3, zc + l + 1, zc + l + 1, C.red0, tag); for (const x of [-w + 1, w - 3]) { box(x, x + 2, 4, 5, zc + l + 1, zc + l + 1, C.red, tag); box(x + 1, x + 1, 5, 5, zc + l + 1, zc + l + 1, hex('#ff8a6a'), tag); } for (const x of [-w + 2, w - 2]) for (const z of [zc - l + 3, zc + l - 3]) box(x, x, h + 2, h + 2, z, z, P5[4], tag);
  };
  car(5, 36, 16, 13, 7); car(6, 0, 16, 13, 7); car(7, -36, 17, 12, 6); for (const [z, t] of [[18, 5], [-18, 6]]) { box(-2, 2, 2, 4, z - 1, z + 1, C.dk, t); box(-3, 3, 3, 3, z, z, P5[2], t); }
  // the last car: a block of launching tubes
  for (const x of [-10, -5, 1, 6]) for (const z of [26, 34]) { block(box, x, x + 3, 9, 11, z, z + 6, { tag: 5, seam: 3 }); box(x + 1, x + 2, 10, 11, z + 7, z + 7, C.dk, 5); box(x + 1, x + 2, 12, 12, z + 5, z + 6, C.red, 5); } block(box, -10, 10, 9, 10, 44, 49, { tag: 5, seam: 4 }); drum5(box, 0, 46, 2, 11, 12, { tag: 5, c: C.red, f: 0.8 }); for (const x of [-8, 8]) box(x, x, 11, 11, 45, 48, P5[0], 5); for (let z = 24; z <= 42; z += 3) box(0, 0, 9, 9, z, z + 1, P5[4], 5);
  // the middle car: a row of mortars along each side
  for (let z = -13; z <= 11; z += 6) for (const x of [-8, 8]) { drum5(box, x, z + 1, 2, 9, 11, { tag: 6, c: C.dk, f: 0.75 }); box(x, x, 12, 12, z + 1, z + 1, C.red0, 6); } block(box, -4, 4, 9, 10, -13, 12, { tag: 6, seam: 4 }); block(box, -2, 2, 11, 11, -10, 9, { tag: 6, seam: 3 }); for (const z of [-7, 0, 6]) box(-1, 1, 12, 12, z, z + 1, C.red, 6);
  // the tractor: cab in front, a great turret facing back
  block(box, -9, 9, 8, 11, -52, -44, { tag: 7, seam: 4 }); box(-7, 7, 10, 11, -53, -53, C.glass, 7); box(5, 7, 11, 11, -53, -53, hex('#a8e0ff'), 7); box(-6, 6, 12, 12, -50, -46, P5[1], 7); box(-2, 2, 13, 13, -49, -47, C.red0, 7); drum5(box, 0, -31, 9, 8, 9, { tag: 7 }); drum5(box, 0, -31, 7, 10, 11, { tag: 7 }); drum5(box, 0, -31, 4, 12, 12, { tag: 7, c: C.red, f: 0.6 }); for (const x of [-4, 3]) { box(x, x + 1, 10, 11, -25, -17, C.dk, 7); box(x + 1, x + 1, 12, 12, -25, -18, P5[2], 7); box(x, x + 1, 10, 11, -16, -16, C.red0, 7); } for (const x of [-9, 9]) { box(x, x, 8, 9, -40, -24, P5[0], 7); box(x, x, 10, 10, -39, -36, C.red0, 7); }
}, true);
// ---- the frozen land's enemies ----
// ski plane
const T_SKI = model(TAN5, box => { hull(box, -8, 8, z => z < -5 || z > 5 ? 1 : 2, z => z < -6 || z > 5 ? 2 : 3, 1, { spine: true, seam: 4 }); wings2(box, 2, 11, () => -4, k => 0 - (k > 7 ? 1 : 0), 3, { tip: 2, rib: 3 }); for (const x of [-4, 4]) { box(x, x, 0, 0, -9, 5, C.red0); box(x, x, 1, 1, -9, 4, C.red); box(x, x, 0, 1, -10, -10, C.bg4); for (const z of [-4, 1]) box(x, x, 1, 3, z, z, C.dk); } wings2(box, 1, 5, () => 6, () => 8, 3, { tip: 1 }); box(0, 0, 4, 6, 5, 8, P5[2]); box(0, 0, 6, 6, 6, 8, C.red); box(-1, 1, 1, 2, -10, -9, C.dk, 4); canopy(box, 5, -3, -2); });
// assault glider: long thin wings, no engine; landed, its nose opens on a gun (tag 2)
const T_GLIDE = model(OLV5, box => { hull(box, -8, 7, z => z < -6 ? 1 : 2, z => z < -6 ? 2 : 3, 0, { spine: true, seam: 4 }); wings2(box, 3, 15, k => -3 + (k >> 4), k => 1 - (k >> 3), 2, { tip: 2, rib: 3, band: 9 }); hull(box, 7, 12, () => 0, () => 2, 1, { seam: 3 }); wings2(box, 1, 5, () => 10, () => 12, 3, { tip: 1 }); box(0, 0, 3, 6, 9, 12, P5[2]); box(0, 0, 6, 6, 10, 12, C.red); canopy(box, 4, -6, -5); box(-1, 1, 4, 4, -2, 0, C.red0); box(-1, 1, 5, 5, -2, -1, P5[4]); box(-2, 2, 1, 1, -9, -9, C.dk); });
// disc of a pair, joined by a wire
const T_LINK = buildModel(box => { for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { const d = x * x + z * z; if (d > 27) continue; box(x, x, 0, d < 12 ? 2 : 1, z, z, d > 18 ? STEEL0[0] : x < 0 ? STEEL0[3] : STEEL0[2]); } box(-1, 1, 3, 3, -1, 1, hex('#ffd23c')); for (const [x, z] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) box(x, x, 0, 1, z, z, C.red); });
// rocket interceptor: a dart with a red nose
const T_LANCE = model(TAN5, box => { hull(box, -9, 8, z => z < -6 ? 0 : 1, z => z < -7 ? 1 : 2, 0, { spine: true, seam: 4 }); box(0, 0, 0, 2, -12, -10, C.red); box(0, 0, 2, 2, -12, -11, hex('#ff8a6a')); wings2(box, 2, 7, k => 1 + k, () => 7, 0, { tip: 1, rib: 2 }); wings2(box, 2, 4, k => -6 + k, () => -3, 1, {}); box(0, 0, 3, 6, 3, 8, P5[3]); box(0, 0, 6, 6, 4, 8, C.red); box(0, 0, 4, 4, -4, -2, C.glass); for (const x of [-2, 2]) { box(x, x, 1, 2, 5, 9, P5[1]); box(x, x, 1, 2, 9, 9, FIRE[3]); } box(-1, 1, 0, 2, 9, 9, C.red0); });
// delta glider
const T_SWIFT = model(TAN5, box => { wings2(box, 1, 7, k => -5 + Math.round(k * 1.15), k => 4 - (k > 4 ? 1 : 0), 0, { tip: 1, rib: 3 }); hull(box, -8, 5, z => z < -5 ? 0 : 1, z => z < -6 ? 1 : 2, 0, { spine: true, seam: 3 }); box(0, 0, 3, 3, -3, -2, C.glass); box(0, 0, 0, 1, -9, -9, C.red); box(0, 0, 3, 5, 2, 5, P5[3]); box(0, 0, 5, 5, 3, 5, C.red); for (const x of [-3, 3]) box(x, x, 1, 1, 3, 5, P5[0]); });
// tilt-rotor: two great rotors at the wing tips (see ROTORS)
const T_TILT = model(STL5, box => {
  hull(box, -16, 12, z => z < -12 ? 3 : z > 9 ? 3 : 4, z => z < -13 ? 3 : 5, 0, { spine: true, seam: 5 }); wings2(box, 4, 21, k => -4 + (k >> 4), () => 2, 6, { rib: 4, band: 10 }); for (const x of [-20, 20]) { for (let z = -6; z <= 5; z++) { box(x - 3, x + 3, 3, 6, z, z, P5[1], 1); box(x - 3, x - 3, 4, 7, z, z, P5[4], 1); box(x + 3, x + 3, 4, 6, z, z, P5[0], 1); box(x - 2, x + 2, 7, 7, z, z, (z + 12) % 4 === 0 ? P5[1] : z === 5 ? P5[4] : P5[2], 1); } box(x - 2, x + 2, 4, 6, -7, -7, C.dk, 1); drum5(box, x, 0, 2, 8, 8, { c: C.red, f: 0.7 }); box(x - 3, x + 3, 7, 7, 3, 3, C.red, 1); }
  wings2(box, 1, 10, () => 9, () => 12, 5, { rib: 4 }); for (const x of [-9, 9]) { box(x, x, 4, 9, 8, 12, P5[2]); box(x, x, 9, 9, 8, 12, C.red); box(x, x, 5, 8, 12, 12, P5[4]); } for (const g of [-1, 1]) { block(box, Math.min(g * 5, g * 8), Math.max(g * 5, g * 8), 1, 3, -8, 3, { seam: 4 }); box(g * 7, g * 7, 2, 2, -11, -9, C.dk); box(g * 7, g * 7, 4, 4, -4, -2, C.red0); } canopy(box, 6, -14, -11, 2); box(-2, 2, 4, 5, -17, -15, C.glass); box(-1, 1, 0, 2, -18, -16, C.dk); box(-1, 1, 7, 7, 1, 3, C.red);
});
// ---- the air fleet's enemies: one service, one paint: pale steel with red markings and blue glass; only a commander carries gold ----
const SG = ['#33383f', '#565d66', '#7f8790', '#b4bac0'].map(hex); // the harbour's ships
// commander: a broad flying wing, two fins, gold chevrons on the wings
const T_CMDR = hollow(buildModel(box => {
  wings2(box, 3, 19, k => -8 + Math.round(k * 0.72), k => 7 - (k > 9 ? Math.round((k - 9) * 0.35) : 0), 1, { rib: 4, tip: 2 }); for (const g of [-1, 1]) { for (let k = 0; k <= 5; k++) box(g * (8 + k), g * (9 + k), 2, 2, 1 + (k >> 1), 2 + (k >> 1), GO); for (let k = 0; k <= 3; k++) box(g * (8 + k), g * (9 + k), 2, 2, 4 + (k >> 1), 4 + (k >> 1), GO0); box(g * 13, g * 13, 2, 5, 3, 7, FL[2]); box(g * 13, g * 13, 5, 5, 3, 7, C.red); pod(box, g * 7, 2, -2, 8, 1); }
  hull(box, -13, 9, z => z < -9 ? Math.max(0, z + 13) >> 1 : z > 6 ? 2 : 3, z => z < -10 ? 2 : 4, 1, { spine: true, seam: 5 }); canopy(box, 6, -7, -4); box(-1, 1, 6, 6, 2, 4, C.red); box(0, 0, 7, 7, 3, 3, GO); box(-1, -1, 2, 2, -15, -13, C.dk); box(1, 1, 2, 2, -15, -13, C.dk);
}));
// escort disc: a saucer with ribs, a red hub
const T_DISC = buildModel(box => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, z); if (d > 6.2) continue; const a = Math.atan2(z, x), rib = Math.abs(((a / 0.7854) % 1 + 1) % 1 - 0.5) > 0.42, lit = (-x + z) / (d + 0.5); const c = d > 5.2 ? (lit > 0.2 ? FL[4] : lit < -0.4 ? FL[0] : FL[2]) : d > 2.6 ? (rib ? FL[1] : lit > 0.3 ? FL[3] : lit < -0.5 ? FL[1] : FL[2]) : d > 1.6 ? FL[0] : C.red; box(x, x, 0, d > 5.2 ? 0 : d > 2.6 ? 1 : 2, z, z, c); } box(0, 0, 3, 3, 0, 0, C.glass); box(-1, -1, 3, 3, 1, 1, hex('#a8e0ff')); for (const [x, z] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) box(x, x, 1, 1, z, z, C.red0); });
// shield bearer: a small straight-winged craft behind a bowed plate (tag 5) with hazard bars
const T_TORT = hollow(buildModel(box => {
  hull(box, -3, 9, z => z > 6 ? 1 : 2, z => z > 6 ? 2 : 3, 0, { spine: true, seam: 4 }); wings2(box, 3, 8, k => 1 + (k >> 1), k => 5, 1, { tip: 1, rib: 3 }); wings2(box, 1, 4, k => 8, k => 10, 2, { tip: 1 }); box(0, 0, 3, 5, 7, 10, FL[2]); box(0, 0, 5, 5, 8, 10, C.red); canopy(box, 4, 0, 2); pod(box, -4, 1, 2, 6, 0); pod(box, 4, 1, 2, 6, 0);
  for (let x = -10; x <= 10; x++) { const z = -5 - Math.round(2.6 - x * x * 0.026), e = Math.abs(x) >= 9; box(x, x, 0, 4, z, z, FL[0], 5); box(x, x, 0, 4, z + 1, z + 1, e ? C.red0 : FL[1], 5); box(x, x, 5, 5, z, z, e ? C.red0 : FL[1], 5); box(x, x, 5, 5, z + 1, z + 1, e ? C.red : (x + 20) % 5 === 0 ? FL[2] : x < -3 ? FL[4] : FL[3], 5); if ((x + 21) % 5 === 2) box(x, x, 6, 6, z + 1, z + 1, FL[4], 5); } box(-4, -4, 2, 2, -5, -3, FL[1], 5); box(4, 4, 2, 2, -5, -3, FL[1], 5);
}));
// splitter: three darts on a common beam
const T_SPLIT = hollow(buildModel(box => { wings2(box, 1, 10, k => 0 + (k >> 2), k => 4, 0, { tip: 1, rib: 3, band: 4 }); for (const dx of [-6, 0, 6]) { const a = dx ? 0 : -2; hull(box, -8 + a, 8 + a, z => z < -5 + a ? 0 : 1, z => z < -4 + a ? 1 : 2, 1, { x: dx, spine: true, seam: 4 }); box(dx, dx, 1, 2, -10 + a, -9 + a, C.red); box(dx, dx, 4, 4, -3 + a, -2 + a, C.glass); box(dx, dx, 3, 5, 6 + a, 8 + a, FL[2]); box(dx, dx, 5, 5, 7 + a, 8 + a, C.red); box(dx - 1, dx + 1, 1, 2, 9 + a, 9 + a, C.red0); } }));
const T_DART = buildModel(box => { hull(box, -7, 6, z => z < -4 ? 0 : 1, z => z < -3 ? 1 : 2, 0, { spine: true, seam: 4 }); box(0, 0, 0, 1, -9, -8, C.red); wings2(box, 2, 5, k => 1 + k, k => 5, 0, { tip: 1 }); box(0, 0, 3, 4, 4, 6, C.red); box(0, 0, 3, 3, -2, -1, C.glass); });
// mirror: a swept crescent, twin booms
const T_MIMIC = hollow(buildModel(box => { wings2(box, 2, 13, k => -7 + Math.round(k * k * 0.085), k => -2 + Math.round(k * k * 0.07), 1, { tip: 2, rib: 4, band: 7 }); hull(box, -8, 5, z => z < -5 ? 1 : 2, z => z < -4 ? 2 : 4, 0, { spine: true, seam: 4 }); canopy(box, 5, -4, -2); for (const g of [-1, 1]) { hull(box, -1, 8, () => 0, () => 2, 1, { x: g * 5, seam: 3 }); box(g * 5, g * 5, 3, 5, 6, 8, FL[2]); box(g * 5, g * 5, 5, 5, 6, 8, C.red); } wings2(box, 1, 5, () => 6, () => 8, 2, {}); box(-1, 1, 1, 2, -10, -9, C.dk, 4); }));
// stair craft: a four-armed gun platform
const T_BEAT = hollow(buildModel(box => { hull(box, -6, 6, z => Math.abs(z) > 4 ? 2 : 4, () => 3, 0, { spine: true, seam: 4 }); for (const g of [-1, 1]) for (const [z, u] of [[-5, -1], [5, 1]]) { for (let k = 0; k <= 4; k++) { const x = g * (3 + k), zz = z + u * (k >> 1); box(x, x, 1, 2, zz - 1, zz + 1, g < 0 ? FL[3] : FL[1]); box(x, x, 2, 2, zz + 1, zz + 1, FL[4]); } const X = g * 8, Z = z + u * 2; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b <= 5) box(X + a, X + a, 1, 3, Z + b, Z + b, a * a + b * b > 2 ? (a < 0 ? FL[4] : a > 0 ? FL[0] : FL[2]) : C.dk); } box(-1, 1, 5, 5, -1, 2, C.red); canopy(box, 4, -4, -3); box(-1, 1, 1, 2, -10, -7, C.dk); box(0, 0, 2, 2, -11, -10, C.red, 4); }));
// sky carrier: a long ribbed hull, a bridge, two hangar sponsons (tags 5 left, 6 right) with striped doors
const T_CARR = hollow(buildModel(box => {
  hull(box, -29, 27, z => z < -20 ? Math.max(2, Math.floor((z + 32) * 0.65)) : z > 20 ? 8 - ((z - 20) >> 1) : 8, z => z < -24 ? 3 : 6, 0, { seam: 5 }); box(-1, 1, 7, 7, -24, -6, FL[3]); box(-1, -1, 7, 7, -24, -6, FL[4]); box(-3, 3, 7, 7, -16, -12, C.red); box(-1, 1, 8, 8, -15, -13, hex('#ff8a6a'));
  box(-3, 3, 7, 10, 6, 15, FL[1]); box(-3, -3, 8, 11, 6, 15, FL[4]); box(3, 3, 7, 10, 6, 15, FL[0]); box(-2, 2, 11, 11, 6, 14, FL[2]); box(-2, 2, 9, 10, 5, 5, C.glass); box(0, 0, 12, 14, 11, 11, FL[3]); box(-2, 2, 14, 14, 11, 11, C.red);
  wings2(box, 8, 24, k => 15 + (k >> 3), k => 22 - (k >> 2), 3, { tip: 2, rib: 4, band: 16 }); for (const g of [-1, 1]) { pod(box, g * 12, 4, 13, 23, 2); pod(box, g * 19, 4, 14, 22, 1); box(g * 4, g * 4, 6, 10, 22, 27, FL[2]); box(g * 4, g * 4, 10, 10, 22, 27, C.red); box(g * 5, g * 5, 7, 8, -20, -16, C.dk); }
  for (const [g, t] of [[-1, 5], [1, 6]]) { for (let x = 9; x <= 19; x++) for (let z = -15; z <= 8; z++) { const e = x === 19 || z === -15 || z === 8, sm = ((z + 40) % 6) === 0; box(g * x, g * x, 1, 4, z, z, FL[1], t); box(g * x, g * x, 5, 5, z, z, x === 19 ? (g < 0 ? FL[4] : FL[0]) : x === 9 ? FL[0] : sm ? FL[1] : g < 0 ? FL[3] : FL[2], t); if (e && z === 8) box(g * x, g * x, 5, 5, z, z, FL[4], t); } for (let x = 11; x <= 17; x++) { box(g * x, g * x, 1, 4, -16, -16, (x & 1) ? C.dk : hex('#e0b23c'), t); box(g * x, g * x, 6, 6, -9, 2, x === 11 || x === 17 ? FL[0] : (x % 3) === 0 ? FL[1] : FL[2], t); } box(Math.min(g * 12, g * 16), Math.max(g * 12, g * 16), 6, 6, 5, 6, C.red, t); for (const z of [-12, 4]) box(Math.min(g * 14, g * 14), Math.max(g * 14, g * 14), 6, 7, z, z, FL[4], t); }
}));
// deck gun: a ring, a shielded twin mount
const T_AA = hollow(buildModel(box => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = x * x + z * z; if (d <= 38) box(x, x, 0, 1, z, z, d > 26 ? (x < 0 ? FL[4] : x > 2 ? FL[0] : FL[2]) : FL[0]); } for (let x = -4; x <= 4; x++) for (let z = -2; z <= 5; z++) { const e = Math.abs(x) === 4; box(x, x, 2, 4, z, z, FL[1], 2); box(x, x, 5, 5, z, z, x === -4 ? FL[4] : e ? FL[0] : z === 5 ? FL[4] : x < 0 ? FL[3] : FL[2], 2); } box(-1, 1, 6, 6, 1, 3, C.red, 2); for (const x of [-2, 2]) { box(x, x, 3, 4, -10, -3, C.dk, 2); box(x, x, 4, 4, -9, -3, FL[2], 2); box(x, x, 3, 4, -11, -11, C.red, 2); } }));
// the flagship's parts, each about its own middle (see voxWorld): 20, 21 engines; 22 left, 23 middle, 24 right battery; 25, 26 command towers; 27 the core. Each a model of its own
const arkParts = only => buildModel(box0 => { const box = (...a) => { if (a[7] === only) box0(...a); };
  const drum = (t, r, y, h, c = null) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d > r + 0.3) continue; const l = (-x + z) / (d + 0.5), edge = d > r - 1.2, a = Math.atan2(z, x), rib = !edge && d > r * 0.55 && Math.abs(((a / 0.5236) % 1 + 1) % 1 - 0.5) > 0.44; box(x, x, y, y + h, z, z, c ? c(d / r, l) : edge ? (l > 0.2 ? FL[4] : l < -0.4 ? FL[0] : FL[2]) : rib ? FL[0] : l > 0.35 ? FL[3] : l < -0.5 ? FL[1] : FL[2], t); } };
  for (const t of [20, 21]) { hull(box, -17, 15, z => z > 9 ? 9 - ((z - 9) >> 1) : z < -13 ? 8 : 9, z => z > 11 ? 6 : 8, 0, { tag: t, seam: 5 }); for (let x = -7; x <= 7; x++) for (let y = 0; y <= 7; y++) { const d = (x / 7.2) ** 2 + ((y - 3.5) / 4) ** 2; if (d <= 1) box(x, x, y, y, -19, -18, d > 0.7 ? FL[1] : d > 0.35 ? C.red : FIRE[2], t); } box(-4, 4, 9, 9, -10, 8, FL[1], t); for (let z = -9; z <= 7; z += 2) box(-3, 3, 10, 10, z, z, FL[3], t); box(-4, -4, 9, 10, -10, 8, FL[4], t); box(-2, 2, 11, 11, 3, 6, C.red, t); for (const x of [-9, 9]) box(x, x, 2, 5, -12, -6, C.red0, t); }
  for (const t of [22, 24]) { drum(t, 11, 0, 4); for (let x = -7; x <= 7; x++) for (let z = -6; z <= 8; z++) { if (Math.abs(x) + Math.max(0, z - 4) > 8) continue; const e = Math.abs(x) >= 7 || z === 8; box(x, x, 5, 8, z, z, FL[1], t); box(x, x, 9, 9, z, z, x <= -6 ? FL[4] : x >= 6 ? FL[0] : e ? FL[3] : ((z + 12) % 5) === 0 ? FL[1] : x < 0 ? FL[3] : FL[2], t); } for (const x of [-4, 0, 4]) { box(x - 1, x, 6, 7, -19, -7, C.dk, t); box(x - 1, x - 1, 8, 8, -18, -7, FL[2], t); box(x - 1, x, 6, 8, -20, -20, C.red, t); } box(-2, 2, 10, 10, 1, 4, C.red, t); box(-1, 1, 11, 11, 2, 3, hex('#ff8a6a'), t); }
  drum(23, 13, 0, 4); drum(23, 9, 5, 2); drum(23, 5, 8, 2, (d) => d > 0.8 ? FL[0] : d > 0.45 ? C.red : hex('#ff8a6a')); for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.5, x = Math.round(Math.cos(a) * 11), z = Math.round(Math.sin(a) * 11); box(x - 1, x + 1, 5, 7, z - 1, z + 1, FL[1], 23); box(x - 1, x + 1, 8, 8, z - 1, z + 1, FL[4], 23); box(x, x, 9, 9, z, z, C.red, 23); }
  for (const t of [25, 26]) { box(-8, 8, 0, 4, -8, 8, FL[1], t); for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) box(x, x, 5, 5, z, z, x === -8 || z === 8 ? FL[4] : x === 8 || z === -8 ? FL[0] : (x + 8) % 4 === 0 ? FL[1] : x < 0 ? FL[3] : FL[2], t); box(-5, 5, 6, 11, -5, 5, FL[1], t); box(-5, -5, 7, 12, -5, 5, FL[4], t); box(5, 5, 6, 11, -5, 5, FL[0], t); box(-4, 4, 12, 12, -4, 5, FL[2], t); box(-4, 4, 9, 10, -6, -6, C.glass, t); box(-4, -2, 10, 10, -6, -6, hex('#a8e0ff'), t); box(-1, 1, 13, 16, 0, 2, FL[3], t); for (let k = -5; k <= 5; k++) box(k, k, 16 + Math.round(Math.abs(k) * 0.4), 17 + Math.round(Math.abs(k) * 0.4), 1, 1, GO, t); box(0, 0, 18, 20, 1, 1, GO, t); box(-3, 3, 13, 13, -3, -2, C.red, t); }
  drum(27, 16, 0, 3); drum(27, 12, 4, 3); for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39, x = Math.round(Math.cos(a) * 13), z = Math.round(Math.sin(a) * 13); box(x - 1, x + 1, 4, 7, z - 1, z + 1, FL[1], 27); box(x - 1, x + 1, 8, 8, z - 1, z + 1, x < 0 ? FL[4] : FL[3], 27); } drum(27, 8, 8, 2, d => d > 0.85 ? FL[0] : d > 0.55 ? C.red0 : d > 0.3 ? C.red : FIRE[2]); drum(27, 3, 11, 1, d => d > 0.6 ? FIRE[3] : FIRE[1]);
});
const T_ARK = [20, 21, 22, 23, 24, 25, 26, 27].flatMap(t => hollow(arkParts(t)));
// ---- the harbour's enemies: mustard and black, which the sea has not; the ships pale grey ----
const MU = ['#33290f', '#6b5518', '#a98a2c', '#e0c668'].map(hex);
// catapult fighter: straight wings with black tips, two floats' worth of struts
const T_CATA = model(KHA5, box => { hull(box, -8, 8, z => z < -5 ? 1 : z > 5 ? 1 : 2, z => z < -6 || z > 5 ? 2 : 3, 0, { spine: true, seam: 5 }); wings2(box, 3, 11, () => -5, k => 0 - (k > 6 ? 1 : 0), 1, { tip: 2, rib: 3 }); wings2(box, 1, 5, () => 6, () => 8, 2, { tip: 1 }); box(0, 0, 3, 5, 5, 8, P5[2]); box(0, 0, 5, 5, 6, 8, C.red); canopy(box, 4, -3, -1); box(-1, 1, 1, 2, -9, -9, C.dk); for (const g of [-4, 4]) { box(g, g, 0, 0, -6, 3, P5[1]); box(g, g, 0, 0, -7, -7, C.red0); box(g, g, 2, 2, -6, -6, C.dk); } });
// bomber with a round bomb under it, and the bomb
const T_HOP = model(KHA5, box => { hull(box, -11, 10, z => z < -8 ? 2 : z > 7 ? 1 : 3, z => z < -9 || z > 7 ? 2 : 4, 0, { spine: true, seam: 5 }); wings2(box, 3, 16, k => -4 + (k >> 3), k => 2 - (k >> 4), 2, { tip: 2, rib: 4 }); for (const g of [-1, 1]) { pod(box, g * 7, 3, -7, 2, 1); box(g * 7 - 2, g * 7 + 2, 3, 3, -9, -9, P5[0]); box(g * 6, g * 6, 2, 6, 8, 11, P5[2]); box(g * 6, g * 6, 6, 6, 9, 11, C.red); } wings2(box, 1, 6, () => 8, () => 10, 2, {}); canopy(box, 5, -8, -5); box(-1, 1, 5, 5, 0, 4, C.red0); box(0, 0, 6, 6, 1, 3, C.red); box(-1, 1, 4, 5, 6, 7, C.glass); });
const T_BALL = model(SHP5, box => { for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) { const d = x * x + y * y + z * z; if (d <= 18 && d > 8) box(x, x, y, y, z, z, Math.abs(y) < 1 ? hex('#ffd23c') : Math.abs(z) === 2 ? C.red0 : x < -1 ? P5[3] : x > 1 ? P5[0] : P5[1]); } });
// broadside gunship: long, guns along both sides
const T_BROAD = model(KHA5, box => { hull(box, -18, 14, z => z < -14 ? 2 : z > 10 ? 2 : 3, z => z < -15 || z > 11 ? 3 : 5, 0, { spine: true, seam: 5 }); canopy(box, 5, -16, -13); for (const z of [-10, -2, 6]) for (const g of [-1, 1]) { box(Math.min(g * 4, g * 6), Math.max(g * 4, g * 6), 1, 4, z - 1, z + 2, P5[1]); box(Math.min(g * 4, g * 6), Math.max(g * 4, g * 6), 4, 4, z - 1, z + 2, g * FS < 0 ? P5[3] : P5[2]); box(g * 6, g * 6, 4, 4, z - 1, z + 2, g * FS < 0 ? P5[4] : P5[0]); box(Math.min(g * 7, g * 9), Math.max(g * 7, g * 9), 2, 2, z, z + 1, C.dk); box(g * 9, g * 9, 2, 2, z, z + 1, C.red); } wings2(box, 4, 14, k => -1 + (k >> 3), () => 4, 5, { tip: 2, rib: 3, band: 10 }); for (const g of [-9, 9]) pod(box, g, 5, -4, 3, 1); wings2(box, 2, 8, () => 12, () => 15, 4, { tip: 1 }); box(0, 0, 5, 9, 10, 15, P5[2]); box(0, 0, 9, 9, 11, 15, C.red); box(-1, 1, 6, 6, -6, -4, C.red); }, true);
// zigzag racer: an arrowhead with a square tail
const T_ZIG = model(KHA5, box => { wings2(box, 1, 7, k => -6 + k * 2 - (k >> 2), k => 5 - (k > 4 ? 1 : 0), 0, { tip: 1, rib: 3 }); hull(box, -10, 7, z => z < -6 ? 0 : 1, z => z < -7 ? 1 : 3, 0, { spine: true, seam: 4 }); box(0, 0, 4, 4, -3, -1, C.glass); box(0, 0, 0, 1, -11, -11, C.red); for (const g of [-5, 5]) { box(g, g, 1, 5, 4, 8, P5[2]); box(g, g, 5, 5, 4, 8, C.red); box(g, g, 1, 3, 8, 8, P5[4]); } box(-1, 1, 1, 2, 8, 8, C.red0); wings2(box, 1, 4, () => 6, () => 8, 1, {}); });
// tug and its mines
const T_TOW = model(KHA5, box => { hull(box, -8, 8, z => z < -6 ? 2 : z > 5 ? 2 : 4, z => z < -6 ? 2 : 4, 0, { seam: 4 }); box(-1, 1, 5, 5, -2, 5, P5[3]); wings2(box, 4, 12, k => -5 + (k >> 3), () => 0, 3, { tip: 2, rib: 3 }); pod(box, -7, 4, -7, -1, 1); pod(box, 7, 4, -7, -1, 1); wings2(box, 1, 6, () => 5, () => 7, 4, { tip: 1 }); canopy(box, 5, -6, -4); box(-2, 2, 2, 4, 8, 10, P5[0]); box(-2, 2, 4, 4, 9, 9, C.dk); box(0, 0, 3, 3, 11, 11, C.red); box(-2, 2, 5, 5, 2, 3, C.red0); });
const T_TMINE = model(SHP5, box => { drum5(box, 0, 0, 4, 0, 3); box(-1, 1, 4, 4, -1, 1, hex('#ffd23c'), 4); box(0, 0, 5, 5, 0, 0, C.red); for (const [x, z] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) box(x, x, 1, 2, z, z, C.red); for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) box(x, x, 3, 4, z, z, P5[4]); });
// great flying boat
const T_FERRY = model(KHA5, box => {
  hull(box, -23, 20, z => z < -16 ? 2 + ((z + 23) >> 1) : z > 12 ? Math.max(1, 5 - ((z - 12) >> 1)) : 5, z => z < -18 || z > 15 ? 4 : 5, 0, { spine: true, seam: 6 }); wings2(box, 1, 30, k => -8 + (k >> 4), k => 3 - (k >> 4), 8, { tip: 3, rib: 5, band: 24 }); box(-2, 2, 5, 8, -5, 1, P5[1]); box(-2 * FS, -2 * FS, 6, 8, -5, 1, P5[4]);
  for (const g of [-1, 1]) { for (const k of [8, 16]) { pod(box, g * k, 9, -12, -1, 2); box(g * k - 4, g * k + 4, 9, 9, -14, -14, P5[0]); } box(g * 22, g * 22, 3, 7, -4, -1, P5[0]); hull(box, -9, 4, z => z < -7 ? 1 : 2, () => 2, 1, { x: g * 22, seam: 4 }); box(g * 4, g * 4, 4, 5, -13, -11, C.glass); } wings2(box, 1, 12, k => 14 + (k >> 3), () => 20, 7, { tip: 2, rib: 4 }); box(0, 0, 6, 12, 13, 20, P5[2]); box(0, 0, 12, 12, 14, 20, C.red); for (const g of [-11, 11]) { box(g, g, 7, 10, 15, 20, P5[2]); box(g, g, 10, 10, 15, 20, C.red); }
  canopy(box, 6, -19, -16, 2); box(-1, 1, 9, 9, -4, -2, C.red); drum5(box, 0, 10, 2, 5, 7, { c: C.red, f: 0.6 }); drum5(box, 0, -10, 2, 6, 7, { c: C.red, f: 0.6 });
});
// destroyer, seen bow down (-z): guns port fore 5, port aft 7, starboard fore 6, starboard aft 8
const T_DEST = model(SHP5, box => {
  const PL = ['#453c31', '#5b5142', '#665b4b', '#716553'].map(hex);
  for (let z = -33; z <= 30; z++) { const w = z < -20 ? Math.max(0, Math.round((z + 34) * 0.8)) : z > 26 ? 11 - (z - 26) : 11; if (w < 0) continue; box(-w, w, 0, 0, z, z, P5[0]); box(-w, w, 1, 2, z, z, P5[1]); box(-w, -w, 2, 3, z, z, P5[4]); box(w, w, 2, 3, z, z, P5[0]); if ((z & 3) === 0) { box(-w, -w, 4, 4, z, z, P5[4]); box(w, w, 4, 4, z, z, P5[2]); } if (w > 1) for (let x = -w + 1; x < w; x++) box(x, x, 3, 3, z, z, z % 9 === 0 ? PL[0] : ((x + 40) % 3) === 0 ? PL[1] : PL[2 + (hash(x * 3, z >> 3) < 0.5 ? 0 : 1)]); if (w > 4) box(-w + 1, -w + 1, 3, 3, z, z, P5[2]); }
  block(box, -4, 4, 4, 6, -6, 11); block(box, -3, 3, 7, 9, -8, -2, { seam: 4 }); box(-3, 3, 8, 8, -9, -9, C.glass); box(-3, -2, 8, 8, -9, -9, hex('#a8e0ff')); box(-5, 5, 7, 7, -5, -4, P5[2]); box(-5, -5, 7, 8, -5, -4, P5[4]); for (const z of [1, 7]) { drum5(box, 0, z + 1, 2, 7, 11, { c: C.dk, f: 0.7 }); box(-2, 2, 11, 11, z + 2, z + 2, C.red0); } box(0, 0, 10, 15, -3, -3, P5[4]); box(-3, 3, 13, 13, -3, -3, P5[3]); box(0, 0, 15, 15, -3, -3, C.red);
  for (const g of [-1, 1]) { block(box, Math.min(g * 7, g * 9), Math.max(g * 7, g * 9), 4, 5, -2, 5, { seam: 3 }); box(g * 8, g * 8, 6, 6, 0, 3, C.red0); box(g * 6, g * 6, 4, 4, 22, 25, P5[3]); } block(box, -2, 2, 4, 5, -27, -23, { seam: 3 }); box(0, 0, 4, 5, -30, -28, P5[0]); block(box, -4, 4, 4, 5, 20, 25, { seam: 3 }); for (const x of [-2, 0, 2]) box(x, x, 6, 6, 18, 23, C.dk);
  for (const [t, x, z] of [[5, -8, -14], [6, 8, -14], [7, -8, 15], [8, 8, 15]]) { drum5(box, x, z, 4, 4, 5, { tag: t }); block(box, x - 3, x + 3, 6, 7, z - 2, z + 3, { tag: t, seam: 3 }); box(x - 1, x + 1, 8, 8, z, z + 2, C.red, t); for (const q of [-1, 1]) { box(x + q, x + q, 6, 6, z - 9, z - 3, C.dk, t); box(x + q, x + q, 7, 7, z - 8, z - 3, P5[2], t); box(x + q, x + q, 6, 7, z - 9, z - 9, C.red0, t); } }
});
// carrier barge: a flat deck with a catapult track
const T_BARGE = model(SHP5, box => { for (let z = -20; z <= 20; z++) { const w = Math.abs(z) > 18 ? 8 : 9; box(-w, w, 0, 1, z, z, P5[0]); box(w, w, 1, 2, z, z, P5[4]); box(-w, -w, 1, 2, z, z, P5[0]); for (let x = -w + 1; x < w; x++) box(x, x, 2, 2, z, z, Math.abs(z) === 17 ? hex('#c8a850') : (z + 40) % 6 === 0 || (x + 40) % 5 === 0 ? hex('#2d3239') : hash(Math.floor((x + 40) / 5), Math.floor((z + 40) / 6)) < 0.4 ? hex('#3c434c') : hex('#474e58')); if ((z & 3) === 0) { box(w, w, 3, 3, z, z, P5[3]); box(-w, -w, 3, 3, z, z, P5[1]); } } for (let z = -18; z <= 14; z++) { box(-1, -1, 3, 3, z, z, P5[4]); box(1, 1, 3, 3, z, z, P5[3]); if ((z & 1) === 0) box(0, 0, 3, 3, z, z, P5[0]); } for (const x of [-5, 5]) for (let z = -12; z <= 12; z += 6) box(x, x, 3, 3, z, z, hex('#ffd890')); block(box, -8, -6, 3, 8, 7, 16, { seam: 3 }); box(-8, -6, 6, 6, 6, 6, C.glass); box(-7, -7, 9, 13, 12, 12, P5[3]); box(-8, -6, 12, 12, 12, 12, C.red); block(box, 5, 8, 3, 4, 14, 18, { seam: 3 }); box(6, 7, 5, 5, 15, 17, C.red0); }, true);
// torpedo boat
const T_PT = buildModel(box => { for (let z = -9; z <= 8; z++) { const w = z < -6 ? Math.max(0, z + 9) : 3; box(-w, w, 0, 1, z, z, SG[1]); box(-w, -w, 2, 2, z, z, SG[3]); } box(-2, 2, 2, 2, -5, 7, hex('#6a604e')); box(-1, 1, 3, 4, -1, 3, SG[2]); box(-1, 1, 4, 4, -2, -2, C.glass); box(-1, 1, 3, 3, 5, 7, C.red0, 2); box(0, 0, 4, 4, 1, 5, C.dk, 2); for (const x of [-3, 3]) box(x, x, 2, 2, -4, 3, C.red0); });
// the boss: a battleship lying across (its length along x). Casemates 10 to 15 along the near side, turrets 16 to 18 on deck
const SHIP_GUNS = [-75, -45, -15, 15, 45, 75], SHIP_TURRETS = [-55, 0, 55];
const T_BSHIP = model(SHP5, box => {
  const PL = ['#443b30', '#5a5041', '#655a4a', '#706452'].map(hex);
  for (let x = -112; x <= 108; x++) { const e = x < -88 ? (x + 112) / 24 : x > 92 ? (108 - x) / 16 : 1, w = Math.round(17 * Math.sqrt(Math.max(0, e))); box(x, x, 0, 1, -w, w, P5[0]); box(x, x, 2, 4, -w, -w + 1, x % 12 === 0 ? P5[0] : P5[1]); box(x, x, 5, 5, -w, -w, P5[3]); box(x, x, 2, 5, w, w, P5[4]); if (w > 2) for (let z = -w + 2; z < w; z++) box(x, x, 6, 6, z, z, (x + 220) % 22 === 0 ? PL[0] : ((z + 40) % 4) === 0 ? PL[1] : PL[2 + (hash(Math.floor((x + 220) / 22), z >> 2) < 0.5 ? 0 : 1)]); box(x, x, 6, 6, -w + 1, -w + 1, P5[3]); if (w > 4) box(x, x, 6, 6, w - 1, w - 1, P5[2]); if (x % 5 === 0 && w > 5) { box(x, x, 7, 7, -w + 1, -w + 1, P5[4]); box(x, x, 7, 7, w - 1, w - 1, P5[3]); } if (x % 12 === 6 && w > 10) box(x, x, 3, 3, -w - 1, -w - 1, hex('#ffd890')); }
  block(box, -35, -18, 7, 10, -9, 11, { seam: 6 }); block(box, -32, -21, 11, 14, -6, 8, { seam: 5 }); block(box, -30, -23, 15, 18, -3, 5, { seam: 4 }); box(-29, -24, 16, 17, -4, -4, C.glass); box(-29, -28, 17, 17, -4, -4, hex('#a8e0ff')); box(-32, -21, 13, 13, -7, -7, C.glass); for (const x of [-34, -19]) { drum5(box, x, 8, 2, 11, 13); drum5(box, x, -6, 2, 11, 13, { c: C.red0, f: 0.6 }); } box(-27, -26, 19, 26, 1, 2, P5[3]); box(-31, -22, 23, 23, 1, 1, P5[4]); box(-27, -26, 27, 27, 1, 2, C.red);
  block(box, 16, 38, 7, 9, -9, 11, { seam: 6 }); for (const x of [23, 31]) { drum5(box, x, 1, 4, 10, 17, { c: C.dk, f: 0.72 }); drum5(box, x, 1, 4, 14, 14, { c: C.dk, f: 0.72 }); } box(19, 19, 10, 13, -6, 8, P5[2]); for (const x of [-92, -82, 84, 92]) block(box, x - 3, x + 3, 7, 8, -4, 4, { seam: 3 }); for (const x of [-64, -38, 8, 46, 66]) for (const z of [-10, 13]) { block(box, x - 3, x + 3, 7, 8, z - 1, z + 1, { seam: 3 }); } for (const x of [-98, 98]) box(x - 1, x + 1, 7, 8, -1, 1, C.red0);
  SHIP_GUNS.forEach((gx, i) => { const t = 10 + i; block(box, gx - 6, gx + 6, 4, 8, -20, -13, { tag: t, seam: 4 }); box(gx - 5, gx + 5, 9, 9, -14, -13, P5[2], t); for (const q of [-5, 5]) box(gx + q, gx + q, 9, 9, -18, -15, P5[4], t); box(gx - 2, gx + 2, 9, 9, -18, -16, C.red, t); box(gx - 1, gx + 1, 10, 10, -18, -17, hex('#ff8a6a'), t); for (const q of [-3, 3]) { box(gx + q - 1, gx + q + 1, 5, 8, -21, -21, P5[0], t); box(gx + q, gx + q, 6, 7, -26, -21, C.dk, t); box(gx + q - 1, gx + q - 1, 7, 7, -25, -21, P5[2], t); box(gx + q, gx + q, 6, 7, -27, -27, C.red0, t); } });
  SHIP_TURRETS.forEach((gx, i) => { const t = 16 + i; drum5(box, gx, 3, 9, 7, 8, { tag: t }); for (let a = -8; a <= 8; a++) for (let b = -6; b <= 8; b++) { if (Math.abs(a) + Math.max(0, b - 4) > 8 || Math.abs(a) + Math.max(0, -b - 3) > 9) continue; box(gx + a, gx + a, 9, 10, 3 + b, 3 + b, P5[1], t); box(gx + a, gx + a, 11, 11, 3 + b, 3 + b, a <= -7 ? P5[4] : a >= 7 ? P5[0] : b === 8 ? P5[4] : (b + 12) % 5 === 0 ? P5[1] : a === 0 ? P5[1] : a < 0 ? P5[3] : P5[2], t); } box(gx - 9, gx + 9, 12, 12, 7, 8, P5[2], t); box(gx - 9, gx - 9, 12, 12, 7, 8, P5[4], t); box(gx + 9, gx + 9, 12, 12, 7, 8, C.glass, t); box(gx - 2, gx + 2, 12, 12, 0, 3, C.red, t); for (const q of [-5, 0, 5]) { box(gx + q - 1, gx + q, 9, 10, -14, -4, C.dk, t); box(gx + q - 1, gx + q - 1, 10, 10, -13, -4, P5[2], t); box(gx + q - 1, gx + q, 9, 10, -15, -15, C.red0, t); box(gx + q - 1, gx + q, 11, 11, -5, -4, P5[0], t); } });
});
// ---- the desert's enemies: dark teal, which the sand has not ----
const TL = ['#12333c', '#1f505a', '#347884', '#74b0b4'].map(hex);
// ornithopter: wings in two parts that beat (tags 5 inner, 6 outer)
const T_ORNI = model(TEAL5, box => { hull(box, -8, 8, z => z < -5 || z > 5 ? 1 : 2, z => z < -6 || z > 4 ? 2 : 3, 1, { spine: true, seam: 4 }); canopy(box, 5, -5, -3); box(-1, 1, 1, 2, -9, -9, C.red); wings2(box, 1, 4, () => 7, () => 10, 2, { tip: 1 }); box(0, 0, 3, 5, 6, 9, P5[2]); box(0, 0, 5, 5, 7, 9, C.red); wings2(box, 3, 12, k => -4 + (k >> 2), k => 4 - Math.round(k * k * 0.035), 2, { tip: 1, rib: 3, tag: (g, x) => x < 7 ? 5 : 6 }); for (const g of [-1, 1]) { box(Math.min(g * 3, g * 6), Math.max(g * 3, g * 6), 3, 3, -3, -3, P5[4], 5); box(Math.min(g * 7, g * 11), Math.max(g * 7, g * 11), 3, 3, -2, -2, P5[3], 6); } });
// hang glider (kind 'sail'): a wide shallow wing of striped cloth, the pilot slung under it, seen behind its trailing edge
const CLOTH = ['#b8b2a0', '#e4dece', '#8e887a'].map(hex);
const T_SAIL = buildModel(box => {
  for (let k = 0; k <= 9; k++) for (const g of [-1, 1]) { const z0 = -5 + Math.round(k * 0.66), z1 = 2 + Math.round(k * 0.2) - ((k % 3) === 1 ? 1 : 0), st = Math.floor(k / 2) % 3, c = k >= 9 ? C.red : st === 1 ? TL[2] : g < 0 ? CLOTH[1] : CLOTH[0]; if (z1 < z0) continue; box(g * k, g * k, 4, 4, z0, z1, c); box(g * k, g * k, 4, 4, z0, z0, C.dk); }
  box(0, 0, 5, 5, -5, 2, C.red); box(-2, 2, 2, 2, -3, -3, C.dk); box(-1, 1, 1, 2, 0, 5, C.red0); box(-1, -1, 2, 2, 2, 5, C.red); box(-1, -1, 1, 1, 6, 8, C.ol2); box(1, 1, 1, 1, 6, 8, C.ol1);
});
// whirligig: a drum with three arms
const T_SPIN = buildModel(box => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = x * x + z * z; if (d <= 38) box(x, x, 0, d < 14 ? 4 : 2, z, z, d > 27 ? TL[0] : d < 5 ? C.red : x < 0 ? TL[3] : TL[1]); } for (let k = 0; k < 3; k++) { const a = k * 2.0944; for (let r = 6; r <= 12; r++) { const x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r); box(x, x + 1, 1, 2, z, z + 1, r > 10 ? C.red : TL[2]); } const x = Math.round(Math.cos(a) * 11), z = Math.round(Math.sin(a) * 11); box(x, x + 1, 3, 3, z, z + 1, hex('#ffd23c'), 4); } });
// scissors: a narrow dart with one long forward-swept wing pair
const T_SCIS = model(TEAL5, box => { hull(box, -9, 8, z => z < -5 ? 0 : 1, z => z < -6 ? 1 : 3, 0, { spine: true, seam: 4 }); box(0, 0, 0, 2, -11, -10, C.red); wings2(box, 2, 9, k => 4 - Math.round(k * 1.3), k => 7 - Math.round(k * 1.1), 1, { tip: 2, rib: 3 }); wings2(box, 1, 4, () => 6, () => 9, 2, {}); box(0, 0, 3, 6, 5, 9, P5[2]); box(0, 0, 6, 6, 6, 9, C.red); box(0, 0, 4, 4, -5, -3, C.glass); box(0, 0, 5, 5, -5, -5, hex('#a8e0ff')); for (const x of [-2, 2]) { box(x, x, 0, 1, 3, 8, P5[1]); box(x, x, 1, 1, 9, 9, C.red0); } });
// armoured pod: two lids (tags 5 front, 6 rear) over a red core
const T_CLAM = model(TEAL5, box => {
  for (let x = -8; x <= 8; x++) for (let z = -7; z <= 7; z++) { const q = (x / 8.5) ** 2 + (z / 7.5) ** 2; if (q > 1) continue; const l = (-x + z) / 11, t = z < 0 ? 5 : 6, rim = q > 0.74, rib = !rim && (Math.abs(((x + 24) % 5) - 2) > 1.9), h = rim ? 4 : q > 0.4 ? 5 : 6; box(x, x, 0, 1, z, z, P5[0]); box(x, x, 3, h, z, z, rim ? (l > 0.2 ? P5[4] : l < -0.4 ? P5[0] : P5[2]) : (z === -1 || z === 0) ? P5[0] : rib ? P5[1] : l > 0.3 ? P5[4] : l > 0 ? P5[3] : l > -0.4 ? P5[2] : P5[1], t); if (rim && (Math.abs(x) === 6 || Math.abs(z) === 5)) box(x, x, 5, 5, z, z, P5[3], t); }
  box(-4, 4, 2, 2, -4, 4, C.red0); box(-3, 3, 2, 2, -3, 3, C.red); box(-1, 1, 2, 2, -1, 1, hex('#ffd23c')); for (const x of [-6, 6]) box(x, x, 1, 2, -2, 2, C.dk); for (const g of [-1, 1]) { block(box, Math.min(g * 9, g * 11), Math.max(g * 9, g * 11), 1, 3, -3, 3, { seam: 3 }); box(g * 11, g * 11, 3, 3, -1, 1, C.red); box(g * 10, g * 10, 1, 2, 4, 5, C.dk); }
});
// great ornithopter: wings tags 5 (screen left) and 6
const T_MOTH = model(TEAL5, box => {
  hull(box, -18, 14, z => z < -14 ? 3 : z > 10 ? 3 : 4, z => z < -15 ? 4 : 6, 0, { spine: true, seam: 5 }); canopy(box, 7, -17, -14, 2); box(-2, 2, 2, 4, -20, -18, P5[1]); box(-1, 1, 1, 3, -21, -21, C.dk); for (const z of [-8, 6]) { box(-1, 1, 8, 8, z, z + 2, C.red); } wings2(box, 1, 9, k => 11 + (k >> 2), () => 17, 4, { tip: 2, rib: 3 }); box(0, 0, 7, 10, 11, 17, P5[2]); box(0, 0, 10, 10, 12, 17, C.red);
  wings2(box, 5, 26, k => -9 + Math.round(k * 0.22), k => 8 - Math.round(k * 0.28) + (k % 7 === 6 ? 2 : 0), 4, { tip: 2, rib: 7, tag: g => g < 0 ? 5 : 6 }); for (const [g, t] of [[-1, 5], [1, 6]]) { for (let k = 5; k <= 24; k++) { const z0 = -9 + Math.round((k - 5) * 0.22); box(g * k, g * k, 5, 5, z0, z0 + 1, g < 0 ? P5[4] : P5[3], t); if ((k - 5) % 7 === 6) box(g * k, g * k, 5, 5, z0 + 2, 8 - Math.round((k - 5) * 0.28) + 1, P5[1], t); if (k > 9 && k < 13) box(g * k, g * k, 5, 5, 0, 2, C.red, t); } }
});
// wellhead: a pump on a pad, with a pilot light
const T_WELL = model(SHP5, box => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) box(x, x, 0, 0, z, z, x === -6 || z === 6 ? P5[3] : x === 6 || z === -6 ? P5[0] : (x + 6) % 4 === 0 || (z + 6) % 4 === 0 ? P5[1] : P5[2]); for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { box(x, x, 1, 8, z, z, C.red0); box(x, x, 8, 8, z, z, C.red); } for (let k = -3; k <= 3; k++) { box(k, k, 8, 8, -4, -4, C.red0); box(k, k, 8, 8, 4, 4, C.red); box(-4, -4, 8, 8, k, k, hex('#ff8a6a')); box(4, 4, 8, 8, k, k, C.red0); if (Math.abs(k) < 3) { box(k, k, 5, 5, k, k, C.red0); box(k, k, 5, 5, -k, -k, C.red0); } } drum5(box, 0, 0, 2, 1, 6, { c: hex('#ffd23c'), f: 0.8 }); box(0, 0, 7, 11, 0, 0, P5[4]); box(0, 0, 12, 12, 0, 0, hex('#ffa21e')); box(3, 6, 1, 3, -1, 1, P5[2]); box(3, 6, 3, 3, 1, 1, P5[4]); drum5(box, -5, 0, 1, 1, 3); box(5, 5, 4, 4, 0, 0, C.red); });
// raider buggy
const T_BUGGY = model(TEAL5, box => { hull(box, -7, 6, z => z < -5 ? 2 : 3, z => z < -4 ? 1 : 2, 1, { seam: 4 }); for (const x of [-5, 4]) for (const z of [-6, 3]) { box(x, x + 1, 0, 2, z, z + 3, C.dk); box(x, x, 3, 3, z, z + 3, x < 0 ? hex('#5e6068') : hex('#22242c')); box(x, x + 1, 3, 3, z + 1, z + 2, hex('#46474f')); } for (const x of [-2, 2]) { box(x, x, 4, 5, -1, -1, P5[4]); box(x, x, 4, 5, 4, 4, P5[3]); } box(-2, 2, 5, 5, 4, 4, P5[4]); box(-2, 2, 4, 4, -4, -3, C.glass); box(-2, -2, 4, 4, -4, -3, hex('#a8e0ff')); box(-1, 1, 4, 5, -1, 2, P5[1], 2); box(-1, -1, 5, 5, -1, 2, P5[4], 2); box(0, 0, 6, 6, 0, 1, C.red, 2); box(0, 0, 5, 5, -7, -2, C.dk, 2); box(-1, 1, 3, 3, 5, 6, C.dk); box(-2, -1, 3, 3, -7, -7, hex('#ffd890')); box(1, 2, 3, 3, -7, -7, hex('#ffd890')); });
// the boss: the sand drill. Tag 20 the head, 21 to 27 its cars, each built about its own middle (see voxWorld)
const DRILL_N = 7, DRILL_GAP = 6.6;
const T_DRILL = buildModel(box => {
  // the head: a cone of cutting rings at -z, an armoured body
  for (let z = -13; z <= -4; z++) { const r = Math.round((z + 14) * 0.8); for (let x = -r; x <= r; x++) { const h = Math.round(Math.sqrt(Math.max(0, r * r - x * x)) * 0.8); box(x, x, 0, h, z, z, (z & 1) ? hex('#4c4f58') : x < -r * 0.3 ? hex('#c8ccd4') : hex('#8a8f9a'), 20); } }
  for (let x = -8; x <= 8; x++) for (let z = -3; z <= 8; z++) { const h = Math.round(Math.sqrt(Math.max(0, 81 - x * x)) * 0.85); box(x, x, 0, h, z, z, z === -3 || z === 8 ? NV[0] : (x + 20) % 5 === 0 ? NV[0] : x < -3 ? NV[3] : x > 4 ? NV[1] : NV[2], 20); }
  box(-2, 2, 8, 9, -1, 5, C.red0, 20); box(-1, 1, 10, 10, 0, 4, C.red, 20); for (const x of [-6, 5]) box(x, x + 1, 6, 7, -5, -2, C.red, 20);
});
// the cars share one shape
for (let i = 1; i <= DRILL_N; i++) { const t = 20 + i; T_DRILL.push(...buildModel(box => { for (let x = -7; x <= 7; x++) for (let z = -5; z <= 5; z++) { const h = Math.round(Math.sqrt(Math.max(0, 64 - x * x)) * 0.75), e = Math.abs(z) === 5; box(x, x, 0, e ? h - 1 : h, z, z, e ? NV[0] : x < -3 ? NV[3] : x > 4 ? NV[1] : z === 0 ? NV[1] : NV[2], t); } box(-1, 1, 6, 7, -2, 2, i === 1 ? C.red : C.red0, t); for (const x of [-9, 8]) { box(x, x + 1, 2, 4, -2, 2, C.ol1, t); box(x, x + 1, 4, 4, -2, 2, C.ol3, t); } box(-1, 1, 2, 3, 6, 6, C.dk, t); })); }
// tank on runners, and the ammunition sledge with its red drums
const T_SLED = buildModel(box => {
  for (const x of [-5, 5]) { box(x - 1, x + 1, 0, 0, -8, 6, C.bg1); box(x, x, 1, 1, -8, -8, C.bg4); } box(-4, 4, 1, 2, -6, 5, C.ol1); box(-4, -4, 2, 3, -6, 5, C.ol3); box(4, 4, 1, 2, -6, 5, C.ol0); box(-2, 2, 3, 4, -2, 2, C.ol2, 2); box(-2, -2, 4, 4, -2, 2, C.ol3, 2); box(0, 0, 4, 4, -9, -3, C.dk, 2); box(-2, 2, 3, 3, 3, 4, C.dk);
});
const T_AMMO = buildModel(box => {
  for (const x of [-5, 5]) box(x, x, 0, 0, -8, 7, C.bg1); box(-5, 5, 1, 1, -6, 6, C.bg0); for (const [x, z] of [[-4, -5], [1, -5], [-4, 0], [1, 0], [-2, 4]]) { box(x, x + 3, 2, 5, z, z + 3, C.red0); box(x, x + 3, 3, 3, z, z + 3, C.red); box(x, x + 3, 6, 6, z, z + 3, C.red); box(x + 1, x + 1, 6, 6, z + 1, z + 1, C.bg4); }
});
// submarine: a black hull, a sail, a deck gun (tag 2)
const T_SUB = model(NVY5, box => { for (let z = -20; z <= 20; z++) { const w = Math.round(5 * Math.sqrt(1 - (z / 21) ** 2)); box(-w, w, 0, 1, z, z, P5[0]); box(-w, -w, 1, 1, z, z, P5[3]); if (w > 1) for (let x = -w + 1; x < w; x++) box(x, x, 2, 2, z, z, (z + 40) % 6 === 0 ? P5[0] : Math.abs(x) === w - 1 ? (x < 0 ? P5[3] : P5[0]) : (x + z * 2 + 80) % 5 === 0 ? P5[1] : P5[2]); } block(box, -2, 2, 3, 7, 0, 7, { seam: 3 }); box(0, 0, 8, 11, 3, 3, C.dk); box(0, 0, 8, 10, 5, 5, P5[3]); box(-1, 1, 8, 8, 1, 2, C.red); box(-3, -3, 5, 5, 2, 4, P5[3]); box(3, 3, 5, 5, 2, 4, P5[1]); drum5(box, 0, -8, 2, 3, 4, { tag: 2 }); box(0, 0, 4, 5, -14, -10, C.dk, 2); box(0, 0, 5, 5, -8, -7, C.red, 2); for (const z of [-16, 12, 16]) box(-1, 1, 3, 3, z, z, P5[1]); });
// the boss: the walker. Body at the middle, four legs with boots (tags 5 front left, 6 front right, 7 rear left, 8 rear right; -z is down the screen), core 9
const WALK = { 5: [-24, -20], 6: [24, -20], 7: [-24, 18], 8: [24, 18] };
const T_WALKER = model(NVY5, box => {
  for (let x = -17; x <= 17; x++) for (let z = -18; z <= 17; z++) { const m = Math.abs(x) + Math.abs(z); if (m > 27) continue; const rim = Math.abs(x) > 15 || Math.abs(z) > 15 || m > 25, inr = Math.abs(x) > 13 || Math.abs(z) > 13 || m > 22; box(x, x, 11, 11, z, z, P5[0]); box(x, x, 12, rim ? 12 : inr ? 13 : 14, z, z, rim ? (x > 0 && z < 4 || z < -10 ? P5[4] : P5[0]) : inr ? (x > 0 ? P5[3] : P5[1]) : (x + 40) % 7 === 0 || (z + 40) % 7 === 0 ? P5[0] : hash(Math.floor((x + 40) / 7), Math.floor((z + 40) / 7)) < 0.4 ? P5[1] : x > 4 ? P5[3] : P5[2]); }
  drum5(box, 0, 0, 11, 14, 15); drum5(box, 0, 0, 9, 16, 16); for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = x * x + z * z; if (d <= 38) box(x, x, 14, d < 12 ? 18 : 17, z, z, d > 28 ? P5[0] : d < 6 ? hex('#ff8a6a') : d < 14 ? C.red : C.red0, 9); } for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39, x = Math.round(Math.cos(a) * 12), z = Math.round(Math.sin(a) * 12); box(x - 1, x + 1, 14, 16, z - 1, z + 1, P5[2]); box(x, x, 17, 17, z, z, x > 0 ? P5[4] : P5[3]); }
  block(box, -4, 4, 14, 16, -17, -12, { seam: 3 }); box(-3, 3, 15, 16, -19, -18, C.glass); box(2, 3, 16, 16, -19, -18, hex('#a8e0ff')); for (const x of [-10, 8]) { block(box, x, x + 3, 14, 16, -17, -10, { seam: 3 }); box(x + 1, x + 2, 15, 15, -21, -18, C.dk); box(x + 1, x + 2, 15, 15, -22, -22, C.red0); } for (const x of [-12, 10]) { drum5(box, x + 1, 11, 2, 14, 19, { c: C.dk, f: 0.7 }); } block(box, -5, 5, 14, 15, 12, 16, { seam: 3 }); box(-3, 3, 16, 16, 14, 14, C.red0);
  for (const t of [5, 6, 7, 8]) { const [lx, lz] = WALK[t], sx = Math.sign(lx);
    for (let k = 0; k <= 8; k++) { const x = sx * (13 + k), z = Math.round(lz * (0.6 + k * 0.045)), y = 11 - (k >> 1), x0 = Math.min(x, x + sx * 2), x1 = Math.max(x, x + sx * 2); box(x0, x1, y, y + 2, z - 2, z + 2, P5[1], t); for (let q = -2; q <= 2; q++) box(x0, x1, y + 3, y + 3, z + q, z + q, q === -2 ? P5[4] : q === 2 ? P5[0] : k % 3 === 0 ? P5[0] : q < 0 ? P5[3] : P5[2], t); }
    box(lx - 2, lx + 2, 1, 10, lz - 2, lz + 2, P5[1], t); box(lx + 2, lx + 2, 1, 10, lz - 2, lz + 2, P5[4], t); box(lx - 2, lx - 2, 1, 10, lz - 2, lz + 2, P5[0], t); box(lx - 5, lx + 5, 0, 2, lz - 6, lz + 5, P5[0], t); block(box, lx - 4, lx + 4, 3, 4, lz - 5, lz + 4, { tag: t, seam: 3 }); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d > 4.4) continue; box(lx + a, lx + a, 11, d < 3 ? 12 : 11, lz + b, lz + b, d > 3.4 ? (a - b > 0 ? P5[4] : P5[0]) : d > 2.2 ? P5[2] : d > 1.2 ? C.red : hex('#ff8a6a'), t); } for (const c of [-4, 0, 4]) box(lx + c, lx + c, 1, 2, lz - 7, lz - 7, C.bg4, t); }
}, true);
// turning blades: [x, y, z in voxels, length in world units]
const ROTORS = { tilt: [[-20, 9, 0, 9], [20, 9, 0, 9]], gyro: [[0, 5, -1, 5]], heli: [[0, 5, 0, 5.4]], tandem: [[0, 10, -11, 8.4], [0, 12, 11, 8.4]] };
// heavy tank: a ground mid-size enemy, about twice a tank, twin-barrelled turret (tag 2), engine deck (tag 1)
const T_HEAVY = buildModel(box => {
  box(-4, 4, 0, 2, -6, 6, C.ol1); box(-5, -5, 0, 1, -6, 6, C.dk); box(5, 5, 0, 1, -6, 6, C.dk);
  box(-4, 4, 2, 2, -6, -6, C.ol0); box(-4, 4, 0, 1, -7, -7, C.ol0); box(-3, 3, 2, 2, 4, 6, C.dk, 1); box(-2, 2, 2, 2, 5, 5, C.ol0, 1);
  box(-2, 2, 3, 4, -2, 2, C.ol2, 2); box(-2, 2, 4, 4, -2, 2, C.ol3, 2); box(-1, 1, 5, 5, 0, 1, C.ol2, 2);
  box(-1, -1, 3, 3, -9, -3, C.dk, 2); box(1, 1, 3, 3, -9, -3, C.dk, 2);
});
// gunship: the bomber airframe in steel instead of tan
const STEEL = [hex('#3e4c66'), hex('#3e4c66'), hex('#6a7c9a'), hex('#a8b8d0'), hex('#a8b8d0')];
const T_GUNSHIP = T_BOMBER.map(v => { const k = [C.bg0, C.bg1, C.bg2, C.bg3, C.bg4].indexOf(v.c); return k < 0 ? v : { ...v, c: STEEL[k] }; });
// player's ship, 2 px per voxel (vs 0.5). It is drawn turned half round (yaw pi), so the nose is at local -z (top of the screen) and
// local +x is the left of the screen. Shaded like a sprite lit from the upper left: the nose-side edges and the screen-left side are lit.
// (Before 10 the model's nose was at local +z, so the ship was drawn flying down the screen.)
const T_PLAYER = buildModel(box => {
  box(-1, 1, 0, 0, -5, 5, C.p1); box(1, 1, 0, 0, -5, 5, C.p2); box(-1, -1, 0, 0, -5, 5, C.p0);   // fuselage, lit on the screen-left
  box(0, 0, 0, 0, -7, -6, C.p2); box(0, 0, 0, 0, -7, -7, C.p3);                                   // nose and its orange tip
  box(0, 0, 1, 1, -5, 3, C.p1); box(0, 0, 1, 1, -5, -4, C.p2);                                    // spine
  box(0, 0, 2, 2, -3, -1, C.pglass); box(0, 0, 2, 2, -3, -3, C.p2);                               // canopy with a glint
  for (let x = 2; x <= 6; x++) { const w = 7 - x; const z0 = -1 + Math.floor((x - 2) / 2);       // swept main wings
    for (const sx of [-1, 1]) { const X = x * sx;
      box(X, X, 0, 0, z0, z0, C.p2); box(X, X, 0, 0, z0 + 1, z0 + Math.max(1, Math.min(2, w - 2)), C.p1); box(X, X, 0, 0, z0 + Math.max(2, Math.min(3, w - 1)), z0 + Math.max(2, Math.min(3, w - 1)), C.p0); } }
  box(6, 6, 0, 0, 1, 3, C.p3); box(-6, -6, 0, 0, 1, 3, C.p3);                                     // orange wing tips
  box(-3, 3, 0, 0, 4, 4, C.p1); box(-3, 3, 0, 0, 5, 5, C.p0); box(3, 3, 0, 0, 4, 5, C.p3); box(-3, -3, 0, 0, 4, 5, C.p3); // tailplane
  box(0, 0, 1, 2, 4, 5, C.p1); box(0, 0, 2, 2, 4, 4, C.p3);                                       // fin
  box(-1, 1, 0, 0, 6, 6, C.eng, 3);                                                               // tag 3: engine glow at the tail
});
// GALE FALCON: long and narrow, small wings set far back, twin nozzles. IRON CONDOR: broad, straight wings with a pod on each, a blunt nose
const T_FALCON = buildModel(box => {
  box(-1, 1, 0, 0, -6, 5, C.p1); box(1, 1, 0, 0, -6, 5, C.p2); box(-1, -1, 0, 0, -6, 5, C.p0);
  box(0, 0, 0, 0, -9, -7, C.p2); box(0, 0, 0, 0, -9, -9, C.p3); box(0, 0, 1, 1, -6, 3, C.p1); box(0, 0, 1, 1, -6, -5, C.p2);
  box(0, 0, 2, 2, -4, -2, C.pglass); box(0, 0, 2, 2, -4, -4, C.p2);
  box(-2, -2, 0, 0, -2, 4, C.p0); box(2, 2, 0, 0, -2, 4, C.p2); box(-2, -2, 0, 0, -2, -2, C.p3); box(2, 2, 0, 0, -2, -2, C.p3); // intakes
  for (const sx of [-1, 1]) for (let x = 3; x <= 4; x++) { const X = x * sx, z0 = x - 1; box(X, X, 0, 0, z0, z0, C.p2); box(X, X, 0, 0, z0 + 1, 5, C.p1); box(X, X, 0, 0, 6, 6, C.p0); }
  box(4, 4, 0, 0, 5, 6, C.p3); box(-4, -4, 0, 0, 5, 6, C.p3); box(2, 2, 1, 2, 4, 5, C.p1); box(-2, -2, 1, 2, 4, 5, C.p1); box(2, 2, 2, 2, 4, 4, C.p3); box(-2, -2, 2, 2, 4, 4, C.p3);
  box(-2, -1, 0, 0, 7, 7, C.eng, 3); box(1, 2, 0, 0, 7, 7, C.eng, 3);
});
const T_CONDOR = buildModel(box => {
  box(-2, 2, 0, 0, -4, 5, C.p1); box(2, 2, 0, 0, -4, 5, C.p2); box(-2, -2, 0, 0, -4, 5, C.p0); box(-1, 1, 0, 0, -6, -5, C.p2); box(0, 0, 0, 1, -7, -5, C.p3); // the straight gun
  box(-1, 1, 1, 1, -4, 3, C.p1); box(0, 0, 1, 1, -4, 3, C.p2); box(0, 0, 2, 2, -3, -1, C.pglass); box(0, 0, 2, 2, -3, -3, C.p2);
  for (const sx of [-1, 1]) for (let x = 3; x <= 8; x++) { const X = x * sx, z0 = -2 + (x > 5 ? 1 : 0); box(X, X, 0, 0, z0, z0, C.p2); box(X, X, 0, 0, z0 + 1, z0 + (x > 6 ? 2 : 3), C.p1); box(X, X, 0, 0, z0 + (x > 6 ? 3 : 4), z0 + (x > 6 ? 3 : 4), C.p0); }
  for (const X of [-5, 5]) { box(X, X, 1, 1, -4, 3, C.p2); box(X, X, 1, 1, -4, -4, C.p3); box(X, X, 0, 0, -4, -3, C.p0); }
  box(8, 8, 0, 0, -1, 2, C.p3); box(-8, -8, 0, 0, -1, 2, C.p3); box(-4, 4, 0, 0, 5, 5, C.p1); box(-4, 4, 0, 0, 6, 6, C.p0); box(0, 0, 1, 2, 4, 6, C.p1); box(0, 0, 2, 2, 4, 4, C.p3);
  box(-2, -1, 0, 0, 7, 7, C.eng, 3); box(1, 2, 0, 0, 7, 7, C.eng, 3);
});
let playerModel = null;
const makeModel = t => t.map(v => ({ x: v.x, y: v.y, z: v.z, c: v.c, tag: v.tag, alive: true, dmg: 0 }));

/* ---------- spawning ---------- */
// fighter patterns: 'sine' weaving dive, 'line' straight row, 'cross' side to side, 'behind' overtakes from the bottom, 'dive' aimed at the player's column
// small enemies (fighter, tank, fixed gun) are 1.4x their first size, about as big as the player's ship (after 09); their hit areas grew
// by the same ratio. They got there with finer models drawn at 2 px per voxel (vs 0.5), not by scaling the voxels up
function fighter(x0, rel, pat, o = {}) {
  game.spawned++;
  const e = { type: 'f', kind: 'f', x: x0, y: AIR_Y, z: camZ + rel, rel, x0, pat, amp: o.amp ?? 0, ph: o.ph ?? 0, vrel: o.vrel ?? -38, vx: o.vx ?? 0,
    hp: hpOf(4), vs: 0.5, model: makeModel(T_FIGHTER), yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: o.fire ?? R(0.3, 1.0), state: 0, hb: [15, 13], wvx: 0, wvz: 0 };
  e.c = x0; e.side = 0; e.phase = 0; e.pt = 0;
  e.hp0 = e.hp; enemies.push(e); return e;
}
// fighters come in larger groups than the script's base numbers
const FIGHTER_DENSITY = 1.4;
const more = n => Math.round(n * FIGHTER_DENSITY);
function spawnFighters(n, form, base = R(-14, 14)) {
  n = more(n);
  for (let i = 0; i < n; i++) {
    const off = i - (n - 1) / 2;
    if (form === 'line') { const f = fighter(-22 + i * (44 / Math.max(1, n - 1)), 60 + (i % 2) * 2.5, 'line', { vrel: -30, fire: 99 }); f.ripple = i * 0.06; }
    else fighter(base + off * 6.5, 58 + Math.abs(off) * 5, 'sine', { amp: 8, ph: i * 0.5 });
  }
}
function spawnCross(n, side) { // side -1: enters from the left
  n = more(n);
  for (let i = 0; i < n; i++) timers.push({ t: i * 0.35, fn: () => fighter(side < 0 ? outX(-46) : outX(38), 44 - i * 2, 'cross', { vx: -side * 20, vrel: -5, fire: 99 }) });
}
// fighters from behind are announced: an amber chevron blinks at the bottom edge where each one will enter, 0.8 s ahead.
// Each chevron appears on its own, in the order the fighters come (all at once, the order could not be read)
const WARN_LEAD = 0.8;
function warnBehind(x, first) { warnings.push({ x, t: WARN_LEAD }); sfx(first ? 'warnBehind' : 'warnNext'); }
function spawnBehind(n) {
  n = more(n);
  for (let i = 0; i < n; i++) {
    const x = R(-22, 22), delay = WARN_LEAD + i * 0.45;
    if (i === 0) warnBehind(x, true); else timers.push({ t: i * 0.45, fn: () => warnBehind(x, false) });
    timers.push({ t: delay, fn: () => fighter(x, -62, 'behind', { vrel: 34, fire: 99 }) });
  }
}
function spawnDive(n) {
  n = more(n);
  for (let i = 0; i < n; i++) timers.push({ t: i * 0.3, fn: () => {
    const px0 = (player.sx - W / 2) / PXU; fighter(clamp(px0 + R(-4, 4), -26, 26), 60, 'dive', { vrel: -48, fire: R(0.3, 0.7) });
  } });
}
function spawnBomber(x0, kind = 'b') {
  if (enemies.filter(e => e.type === 'b' && !e.dead).length >= 3) return;
  game.spawned++;
  const gun = kind === 'gun';
  enemies.push({ type: 'b', kind, x: x0, y: AIR_Y, z: camZ + 64, rel: 64, x0, vrel: -24, hp: hpOf(gun ? 120 : 60), max: hpOf(gun ? 120 : 60), vs: gun ? 0.72 : 0.65,
    model: makeModel(gun ? T_GUNSHIP : T_BOMBER), yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: gun ? 0.4 : 0.5, fmode: 0, state: 0,
    hb: gun ? [34, 22] : [30, 20], wvx: 0, wvz: 0, smT: 0, rs: rnd() < 0.5 ? -1 : 1, dwell: gun ? 11 : 7 });
}
function spawnTanks(n, fieldOne = false) {
  for (let i = 0; i < n; i++) {
    const field = fieldOne && i === n - 1;
    const z = camZ + 52 + i * 8;
    game.spawned++;
    const t = { type: 't', kind: 't', z, y: 0, vs: 0.5, model: makeModel(T_TANK), yaw: 0, roll: 0, pitch: 0, tyaw: 0, flash: 0, t: 0, fireCd: R(0.8, 1.6), state: 0,
      hp: hpOf(9), hb: [13, 14], road: !field, lane: (i % 2 ? 0.7 : -0.7), wvx: 0, wvz: 0 };
    if (field) { const rx = riverX(z); t.x = rx + (rx > 0 ? -R(12, 20) : R(12, 20)); t.dir = [R(-0.35, 0.35), -1]; }
    else { t.s = roadSAtZ(z); const p = roadPoint(t.s); t.x = p.x + p.dz * t.lane; t.z = p.z - p.dx * t.lane; t.yaw = Math.atan2(p.dx, p.dz); }
    enemies.push(t);
  }
}
// Tracked vehicles turn toward their target at a limited rate and only move once roughly facing it,
// so they pivot at corners. The turret keeps its aim while the hull turns.
function driveToward(e, tx, tz, speed, turnRate, dt) {
  const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz);
  if (d < 0.05) return true;
  const dy = Math.atan2(Math.sin(Math.atan2(-dx, -dz) - e.yaw), Math.cos(Math.atan2(-dx, -dz) - e.yaw));
  const turn = clamp(dy, -turnRate * dt, turnRate * dt);
  e.yaw += turn; e.tyaw -= turn;
  if (Math.abs(dy) < 0.35) { const st = Math.min(d, speed * dt * Math.cos(dy)); e.x += dx / d * st; e.z += dz / d * st; }
  return Math.hypot(tx - e.x, tz - e.z) < 0.05;
}
// Fighter behaviours. Each pattern reacts to the player and forces a decision.
// new attacks start gentle and grow: 1 until the first peak, 2 in the middle of the level, 3 in the final peak
const tier = () => curveAt(LV.curve.tier);
// world and screen position of a fighter's nose gun: [sx, sy, x, y, z]
function noseScreen(e) {
  const v = e.model.find(v => v.tag === 4 && v.alive) || { x: 0, y: 0, z: -4 }, q = entQ(e), p = voxWorld(e, v, q, q), s = toScreen(p[0], p[1], p[2]);
  return [s[0], s[1], p[0], p[1], p[2]];
}
const relOfScreenY = sy => ((H / 2 - sy) / PXU - AIR_Y * CE) / SE; // depth (relative to the camera) at which an air unit shows at screen y
function fighterBrain(e, dt, px) {
  e.pt += dt;
  if (e.pat === 'sine') {
    // weave: start swinging toward the player's side; the centre of the weave drifts toward the player
    if (!e.side) e.side = px >= e.x0 ? 1 : -1;
    e.c += clamp(px - e.c, -3 * dt, 3 * dt);
  } else if (e.pat === 'line') {
    // row: ease off the throttle near the top of the screen (never hover), dip the nose while the nose gun glows,
    // fire a curtain straight down from left to right, then push over into a dive
    if (e.phase === 0) {
      if (e.scr && e.scr[1] > 30) e.vrel += (-6 - e.vrel) * Math.min(1, dt * 2.5);
      if (e.scr && e.scr[1] >= 78) { e.phase = 1; e.pt = 0; e.warn = true; }
    } else if (e.phase === 1) {
      e.vrel += (-6 - e.vrel) * Math.min(1, dt * 2.5);
      e.pitch = -0.3 * clamp(e.pt / 0.5, 0, 1);
      if (e.pt > 0.6 + (e.ripple || 0)) {
        e.phase = 2; e.pt = 0; e.warn = false; fireSrc = e;
        const nose = noseScreen(e);
        addP(K_FLASH, nose[2], nose[3], nose[4], 0, 0, 0, 0.06, 0.9);
        for (const sp of (tier() === 1 ? [115, 145] : [150, 185, 220])) eFire(nose[0], nose[1] + 3, Math.PI / 2, sp, 0);
      }
    } else if (e.phase === 2) { e.vrel = Math.max(-46, e.vrel - 60 * dt); e.pitch = Math.max(-0.6, e.pitch - dt); }
  } else if (e.pat === 'cross') {
    // crossing: fly well above the player and, while still off to the side and closing in, fire an aimed burst of three.
    // Dodge the burst first, then shoot the plane as it passes overhead.
    const target = clamp(relOfScreenY(player.sy - 100), relOfScreenY(150), relOfScreenY(55));
    e.vrel = clamp((target - e.rel) * 1.5, -8, 8);
    const ahead = (px - e.x) * Math.sign(e.vx);
    if (!e.strafed && e.scr && inX(e.scr[0], 4) && ahead > 10 && ahead < 14) {
      e.strafed = true; fireSrc = e;
      const ang = Math.atan2(player.sy - e.scr[1], player.sx - e.scr[0]);
      for (let k = 0; k < tier(); k++) eFire(e.scr[0], e.scr[1] + 4, ang, (tier() === 1 ? 115 : 140) + k * 18, 0);
    }
  } else if (e.pat === 'behind') {
    // from behind: overtake the player, brake and turn around near the top, fire a fan back down, then dive past
    if (e.phase === 0 && e.scr && e.scr[1] < 75) { e.phase = 1; e.pt = 0; }
    if (e.phase === 1) {
      e.vrel = Math.max(0, e.vrel - 70 * dt);
      e.turnYaw = Math.PI * (1 - clamp(e.pt / 0.6, 0, 1));
      if (e.pt > 0.6) {
        e.phase = 2; e.turnYaw = 0; fireSrc = e;
        const ang = Math.atan2(player.sy - e.scr[1], player.sx - e.scr[0]);
        for (const o of fanK(1, 0.22)) eFire(e.scr[0], e.scr[1] + 6, ang + o, curveAt(LV.curve.behindShot), 0);
      }
    } else if (e.phase === 2) e.vrel = Math.max(-40, e.vrel - 50 * dt);
  }
}
/* ---------- boss: a flying fortress with breakable parts ---------- */
// 2 px per voxel (vs 0.5) at 1.5x the old voxel grid, so it is the same size on screen (after 09, replaces 1470 voxels at 3 px).
// It flies down the screen (nose at local -z) and is shaded like a sprite lit from the upper left: the screen-left (-x) sides and the
// trailing (+z, top of the screen) edges are lit, the right sides and leading edges shadowed. Part tags: 5/6 wing guns, 7/8 engines, 9 core.
// The engines' centres stay at world x +-7 (the smoke in bossUpdate comes out there), and each part spans what it did before, so its
// hit box (from the voxel centres) keeps its size: guns 14x24 px, engines 18x36 px (a first try 2 px larger broke more parts).
const T_BOSS = buildModel(box => {
  const S4 = hex('#1c2333'), S0 = hex('#2a3448'), S1 = hex('#3e4c66'), S2 = hex('#6a7c9a'), S3 = hex('#a2b2cc'), HOT = hex('#ff7a4a');
  // main wing: a lower plate and a thinner upper plate; the span tapers towards the tips
  for (let x = -30; x <= 30; x++) {
    const ax = Math.abs(x), t = ax > 20 ? Math.floor((ax - 20) / 4) : 0, z0 = -3 + t, z1 = 8 - t;
    box(x, x, 0, 0, z0, z1, S1); box(x, x, 0, 0, z0, z0, S0); box(x, x, 0, 0, z1, z1, S2);
    if (ax <= 26) { box(x, x, 1, 1, z0 + 1, z1 - 2, S2); box(x, x, 1, 1, z0 + 1, z0 + 1, S1); box(x, x, 1, 1, z1 - 2, z1 - 2, S3); }
  }
  for (const px of [-20, -7, 7, 20]) box(px, px, 1, 1, -1, 5, S1);                        // panel lines across the wing
  for (const sx of [-1, 1]) {                                                              // wing tips: dark red with a red band
    box(Math.min(27 * sx, 30 * sx), Math.max(27 * sx, 30 * sx), 0, 0, -1, 6, C.red0);
    box(25 * sx, 25 * sx, 1, 1, -1, 4, C.red); box(26 * sx, 26 * sx, 0, 1, -1, 5, C.red);
  }
  // fuselage: a long hull with a lit left side and a shadowed right side, a deck and a raised spine
  box(-4, 4, 0, 3, -18, 15, S1); box(-4, -4, 1, 3, -18, 15, S2); box(4, 4, 1, 3, -18, 15, S0);
  box(-3, 3, 4, 4, -16, 13, S2); box(-3, -3, 4, 4, -16, 13, S3); box(3, 3, 4, 4, -16, 13, S1); box(-3, 3, 4, 4, 13, 13, S3);
  for (const z of [-12, 5, 10]) box(-2, 3, 4, 4, z, z, S1);                               // deck panel lines
  for (let z = -15; z <= 12; z += 3) { box(-4, -4, 2, 2, z, z, S4); box(4, 4, 2, 2, z, z, S4); } // portholes along both sides
  box(-1, 1, 5, 5, 0, 11, S2); box(-1, -1, 5, 5, 0, 11, S3); box(1, 1, 5, 5, 0, 11, S1);   // spine behind the core
  box(0, 0, 6, 6, 3, 9, S3); box(0, 0, 6, 6, 9, 9, S2);                                    // antenna ridge
  // nose: tapers in two steps, a framed canopy with a glint
  box(-3, 3, 0, 2, -20, -19, S1); box(-3, -3, 1, 2, -20, -19, S2); box(3, 3, 1, 2, -20, -19, S0);
  box(-2, 2, 0, 1, -22, -21, S1); box(-2, -2, 1, 1, -22, -21, S2); box(-1, 1, 0, 0, -23, -23, S0);
  box(-2, 2, 3, 3, -20, -17, C.glass); box(-2, 2, 4, 4, -16, -16, S0); box(-2, -2, 3, 3, -20, -19, S3);
  box(-3, 3, 3, 3, -21, -21, S0);
  // engines (tags 7, 8): a nacelle under and over the wing, an intake ring at the front, two nozzles behind
  for (const [sx, tag] of [[-1, 7], [1, 8]]) {
    const xa = 12 * sx, xb = 17 * sx, x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
    box(x0, x1, -1, 3, -8, 5, S1, tag); box(x0, x0, 0, 3, -8, 5, S2, tag); box(x1, x1, 0, 3, -8, 5, S0, tag);
    box(x0 + 1, x1 - 1, 4, 4, -7, 4, S2, tag); box(x0 + 1, x0 + 1, 4, 4, -7, 4, S3, tag); box(x1 - 1, x1 - 1, 4, 4, -7, 4, S1, tag);
    box(x0 + 1, x1 - 1, 4, 4, 4, 4, S3, tag); box(x0 + 1, x1 - 1, 4, 4, -2, -2, S1, tag);   // lit rear rim, panel line
    box(x0, x1, 0, 3, -9, -9, S0, tag); box(x0 + 1, x1 - 1, 0, 2, -9, -9, C.dk, tag); box(x0 + 2, x1 - 2, 1, 1, -9, -9, S4, tag); // intake
    box(x0 + 1, x0 + 2, 0, 2, 6, 6, C.dk, tag); box(x1 - 2, x1 - 1, 0, 2, 6, 6, C.dk, tag);  // nozzles
    box(x0 + 1, x0 + 1, 1, 1, 6, 6, HOT, tag); box(x1 - 1, x1 - 1, 1, 1, 6, 6, HOT, tag);
  }
  // wing guns (tags 5, 6): an olive turret on a ring with a lit top, twin barrels pointing down the screen
  for (const [sx, tag] of [[-1, 5], [1, 6]]) {
    const xa = 21 * sx, xb = 24 * sx, x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
    box(x0, x1, 2, 2, -2, 2, S0, tag);
    box(x0, x1, 3, 3, -2, 2, C.ol1, tag); box(x0, x0, 3, 3, -2, 2, C.ol2, tag); box(x1, x1, 3, 3, -2, 2, C.ol0, tag);
    box(x0 + 1, x1 - 1, 4, 4, -1, 1, C.ol2, tag); box(x0 + 1, x0 + 1, 4, 4, -1, 1, C.ol3, tag); box(x0 + 1, x1 - 1, 4, 4, 1, 1, C.ol3, tag);
    box(x0 + 1, x1 - 1, 3, 3, -3, -3, C.ol0, tag);                                         // mantlet
    box(x0 + 1, x0 + 1, 3, 3, -7, -4, C.dk, tag); box(x1 - 1, x1 - 1, 3, 3, -7, -4, C.dk, tag); // barrels
  }
  // tail: stabilisers with a lit trailing edge and red tips, a fin with a red top
  box(-10, 10, 1, 1, 13, 16, S1); box(-10, 10, 1, 1, 16, 16, S3); box(-10, 10, 1, 1, 13, 13, S0);
  box(-10, -9, 1, 1, 13, 16, C.red0); box(9, 10, 1, 1, 13, 16, C.red0);
  box(0, 0, 2, 7, 12, 16, S2); box(-1, -1, 2, 5, 13, 16, S3); box(1, 1, 2, 5, 13, 16, S0); box(0, 0, 6, 7, 14, 16, C.red);
  // core (tag 9): a red reactor in an armoured frame on top of the hull, lit on the upper left
  box(-3, 3, 5, 5, -10, -1, S0); box(-3, -3, 5, 5, -10, -1, S2); box(-3, 3, 5, 5, -1, -1, S2);
  box(-2, 2, 6, 6, -8, -3, C.red, 9); box(-2, 2, 5, 5, -9, -2, C.red0, 9); box(2, 2, 6, 6, -8, -3, C.red0, 9);
  box(-1, 0, 7, 7, -7, -4, C.red, 9); box(-1, -1, 7, 7, -6, -5, HOT, 9);
});
let BOSS_T, BOSS_FLEE;
// the river gunboat, the boss of the jungle: bow at -z of the model; it runs up the river with the player behind it, so its yaw is pi. 2 px per voxel.
// Part tags: 5 bow turret, 6 stern turret, 7 / 8 the side anti-air mounts, 9 the bridge
const T_GUNBOAT = model(OLV5, box => {
  const PL = ['#372a1b', '#533f27', '#664f33', '#75603f'].map(hex);
  for (let z = -34; z <= 30; z++) { const w = z < -30 ? 2 + (z + 34) : z < -20 ? 6 + Math.floor((z + 30) / 3) : z > 24 ? 11 - Math.floor((z - 24) / 2) : 11; box(-w, w, 0, 0, z, z, C.dk); box(-w, w, 1, 1, z, z, P5[1]); box(w, w, 2, 3, z, z, P5[4]); box(-w, -w, 2, 3, z, z, P5[0]); if ((z + 40) % 4 === 0) { box(w, w, 4, 4, z, z, P5[4]); box(-w, -w, 4, 4, z, z, P5[2]); } if (w > 2) for (let x = -w + 1; x < w; x++) box(x, x, 2, 2, z, z, (z + 40) % 10 === 0 ? PL[0] : ((x + 40) % 3) === 0 ? PL[1] : PL[2 + (hash(x * 5, (z + 40) >> 3) < 0.5 ? 0 : 1)]); }
  block(box, -5, 5, 3, 5, -2, 18, { seam: 5 }); block(box, -4, 4, 6, 8, -1, 5, { seam: 4, tag: 9 }); box(-3, 3, 7, 7, -2, -2, C.glass, 9); box(2, 3, 7, 7, -2, -2, hex('#a8e0ff'), 9); box(-2, 2, 9, 9, 0, 3, P5[1], 9); box(-1, 1, 10, 11, 1, 3, C.red, 9); box(0, 0, 12, 12, 2, 2, hex('#ff8a6a'), 9); for (const z of [10, 15]) { drum5(box, 0, z, 2, 6, 10, { c: C.dk, f: 0.7 }); box(-2, 2, 10, 10, z - 2, z - 2, C.red0); } box(0, 0, 9, 13, 7, 7, P5[4]); box(-2, 2, 12, 12, 7, 7, P5[3]); box(0, 0, 13, 13, 7, 7, C.red);
  for (const x of [-9, 9]) for (const z of [-14, -6, 22]) { block(box, x - 1, x + 1, 3, 4, z, z + 3, { seam: 3 }); } for (const z of [-28, 26]) { box(-2, 2, 3, 3, z, z + 1, P5[1]); box(0, 0, 4, 4, z, z, P5[4]); }
  const turret = (zc, tag, xc) => { drum5(box, xc, zc, 5, 3, 4, { tag }); block(box, xc - 3, xc + 3, 5, 6, zc - 3, zc + 3, { tag, seam: 3 }); for (const q of [-2, 2]) { box(xc + q, xc + q, 4, 5, zc + 4, zc + 11, C.dk, tag); box(xc + q, xc + q, 6, 6, zc + 4, zc + 10, P5[2], tag); box(xc + q, xc + q, 4, 5, zc + 12, zc + 12, C.red0, tag); } box(xc - 1, xc + 1, 7, 7, zc - 1, zc + 1, C.red, tag); };
  turret(-17, 5, -5); turret(19, 6, 5); // in echelon, so that a column of fire can reach each one
  for (const [x, tag] of [[-9, 7], [9, 8]]) { drum5(box, x, 6, 2, 3, 3, { tag }); block(box, x - 1, x + 1, 4, 5, 5, 7, { tag, seam: 2 }); for (const q of [-1, 1]) box(x + q, x + q, 5, 5, 8, 12, C.dk, tag); box(x, x, 6, 6, 6, 6, C.red, tag); }
}, true);
const PART_NAME = { 5: '左砲塔', 6: '右砲塔', 7: '左エンジン', 8: '右エンジン' };
function spawnBoss() { bossMaking++; try { return spawnBossNow(); } finally { bossMaking--; } }
function spawnBossNow() {
  if (LV.boss === 'fortress' && trueComes()) return spawnTrueFortress(); // REVERSE's farmland: the fortress in earnest
  if (LV.boss === 'gunboat') return spawnGunboat();
  if (LV.boss === 'train') return spawnTrain();
  if (LV.boss === 'walker') return spawnWalker();
  if (LV.boss === 'drill') return spawnDrill();
  if (LV.boss === 'battleship') return spawnBattleship();
  if (LV.boss === 'ark') return spawnArk();
  game.spawned++;
  const e = { type: 'B', kind: 'B', x: 0, y: AIR_Y, z: camZ + 72, rel: 72, vrel: -14, hp: hpOf(900), max: hpOf(900), vs: 0.5, model: makeModel(T_BOSS),
    yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [26, 30], wvx: 0, wvz: 0, smT: 0, rs: 1,
    parts: { 5: { hp: hpOf(40), hp0: hpOf(40) }, 6: { hp: hpOf(40), hp0: hpOf(40) }, 7: { hp: hpOf(55), hp0: hpOf(55) }, 8: { hp: hpOf(55), hp0: hpOf(55) } }, phase: 1, gunCd: 1.2, coreCd: 2.0, spin: 0, spinT: 0, exposed: false, osc: 0, amp: 9 };
  enemies.push(e); game.boss = e;
  sfx('bossAppear');
}
function spawnGunboat() {
  game.spawned++;
  const e = { type: 'B', kind: 'B', water: true, boat: true, x: riverX(camZ + 74), y: 0.5, z: camZ + 74, rel: 74, vrel: -14, hp: hpOf(600), max: hpOf(600), vs: 0.5, model: makeModel(T_GUNBOAT),
    yaw: Math.PI, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [25, 46], wvx: 0, wvz: 0, smT: 0, rs: 1,
    parts: { 5: { hp: hpOf(40), hp0: hpOf(40) }, 6: { hp: hpOf(40), hp0: hpOf(40) }, 7: { hp: hpOf(30), hp0: hpOf(30) }, 8: { hp: hpOf(30), hp0: hpOf(30) } }, phase: 1, gunCd: 1.0, coreCd: 2.2, aaCd: 1.6, osc: 0, amp: 3, sink: 0 };
  enemies.push(e); game.boss = e;
  sfx('bossAppear');
}
const relOfScreenYAt = (sy, y) => ((H / 2 - sy) / PXU - y * CE) / SE;
function gunboatUpdate(e, dt) {
  const target = relOfScreenYAt(e.phase >= 2 ? 112 : 100, 1);
  if (e.state === 0) {
    if (e.t > BOSS_FLEE) { e.vrel = Math.min(26, e.vrel + 16 * dt); e.fleeing = true; } else e.vrel = clamp((target - e.rel) * 1.2, -14, 14);
    e.osc += (e.phase >= 2 ? 0.4 : 0.36) * dt; e.amp += ((e.phase >= 3 ? 10 : e.phase >= 2 ? 9 : 6) - e.amp) * Math.min(1, dt);
    const amp = Math.min(e.amp, Math.max(2, riverW(e.z) - 7)), x1 = riverX(e.z) + Math.sin(e.osc) * amp;
    e.x += clamp((x1 - e.x) / Math.max(dt, 1e-4), -14, 14) * dt;
    // bow up the river, the way it runs; its guns are trained aft, at the player behind it
    e.yaw = Math.PI + Math.cos(e.osc) * 0.1; e.roll = Math.sin(e.t * 1.7) * 0.02;
    if (rnd() < dt * 22) addP(K_SPLASH, e.x + R(-4, 4), 0.7, e.z - 17 + R(-1, 1), R(-1.5, 1.5), R(0.8, 2.4), R(-1, 1), R(0.3, 0.7), R(0.25, 0.45), hex('#8a9a8a'));
  } else { e.vrel += (-6 - e.vrel) * Math.min(1, dt); e.sink += dt; e.roll += dt * 0.16; e.y -= dt * 0.35; }
  e.rel += e.vrel * dt; e.z = camZ + e.rel;
  e.boxes = bossPartBoxes(e);
  const P = e.parts;
  if (e.phase === 1 && (e.hp < e.max * 0.62 || e.t > 16)) { e.phase = 2; e.exposed = true; }
  if (e.phase === 2 && e.hp < e.max * 0.28) e.phase = 3;
  e.smT -= dt;
  if (e.smT <= 0) { // funnel smoke, thicker and burning as it is hurt
    e.smT = 0.12; const p = qrot(entQ(e), [0, 5, 6]); smoke(e.x + p[0], e.y + p[1], e.z + p[2], 0.6);
    if (e.hp < e.max * 0.6) { const b = qrot(entQ(e), [R(-4, 4), 2, R(-4, 10)]); smoke(e.x + b[0], e.y + b[1], e.z + b[2], 0.9, true); if (e.hp < e.max * 0.35) fire(e.x + b[0], e.y + b[1], e.z + b[2], 1); }
  }
  if (e.state === 1) { // dying: blasts along the hull while it lists, then it breaks up and goes down
    e.dieT += dt; e.popT -= dt;
    if (e.popT <= 0) {
      e.popT = R(0.05, 0.1); const alive = e.model.filter(v => v.alive);
      if (alive.length) { const q = entQ(e), v = alive[Math.floor(rnd() * alive.length)], p = voxWorld(e, v, q, q); explode(p[0], p[1], p[2], R(0.6, 1.0)); sfx('bossChain'); chip(e, p[0], p[1] - e.vs, p[2], 2); }
    }
    if (e.dieT > 2.4) {
      e.dead = true; explode(e.x, e.y + 1, e.z, 3.5); fracture(e, 12, 7, true); shake(0.6, 5); sfx('bossKill');
      for (const dz of [-12, -4, 4, 12]) { splash(e.x, 0.6, e.z + dz, 40, true); emitters.push({ x: e.x + R(-3, 3), y: 0.8, z: e.z + dz, t: R(5, 8), fire: true, s: 1.3 }); }
      igniteNear(e.x, e.z, 16);
    }
    return;
  }
  if (!e.scr || e.scr[1] < 10 || e.fleeing) return;
  const ang = (sx, sy) => Math.atan2(player.sy - sy, player.sx - sx), mid = tag => { const b = e.boxes[tag]; return b ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : null; };
  fireSrc = e;
  // the two turrets in turn: three heavy shells in a line, at growing speed
  e.gunCd -= dt * DIFF.rate;
  if (e.gunCd <= 0) {
    e.gunCd = 1.0; e.turn = e.turn === 5 ? 6 : 5; const tag = !P[e.turn].dead ? e.turn : !P[11 - e.turn].dead ? 11 - e.turn : 0, m = tag && mid(tag);
    if (m) { sfx('enemyFire'); const a = ang(m[0], m[1]); for (const sp of [115, 140, 165]) eFire(m[0], m[1], a, sp, 2); }
  }
  // side mounts: a slow sweep of single shots on either side of the player, closing in
  e.aaCd -= dt * DIFF.rate;
  if (e.aaCd <= 0) { e.aaCd = 0.8; e.aaK = ((e.aaK || 0) + 1) % 6; for (const [tag, sg] of [[7, 1], [8, -1]]) { const m = !P[tag].dead && mid(tag); if (m) eFire(m[0], m[1], ang(m[0], m[1]) + sg * (0.62 - e.aaK * 0.09), 130, 1); } }
  const m9 = mid(9) || e.scr;
  e.coreCd -= dt * DIFF.rate;
  if (e.coreCd <= 0) {
    if (e.phase === 1) { e.coreCd = 2.8; sfx('ringFire'); const ph = rnd() * 6.283; for (let i = 0; i < 12; i++) eFire(m9[0], m9[1], ph + i * 6.283 / 12, 95, 3); }
    else if (e.phase === 2) { // a fan with a gap where the player was, then an aimed pair through it
      e.coreCd = 2.0; sfx('enemyFire'); const a = ang(m9[0], m9[1]);
      if ((e.fm = (e.fm || 0) + 1) % 2) { for (const o of fanK(5, 0.17, true)) eFire(m9[0], m9[1], a + o, 125, 1); timers.push({ t: 0.5, fn: () => { if (e.state === 0 && !e.dead) { const b = ang(m9[0], m9[1]); for (const sp of [165, 190]) eFire(m9[0], m9[1], b, sp, 2); } } }); }
      else { const ph = rnd() * 6.283; for (let i = 0; i < 16; i++) eFire(m9[0], m9[1], ph + i * 6.283 / 16, 105, 3); }
    } else { e.coreCd = 1.5; sfx('ringFire'); const ph = rnd() * 6.283; for (let i = 0; i < 18; i++) eFire(m9[0], m9[1], ph + i * 6.283 / 18, 112, 3); const a = ang(m9[0], m9[1]); for (const o of fan([-0.16, 0, 0.16])) eFire(m9[0], m9[1], a + o, 170, 2); }
  }
}
// screen box of each part (and the core) from its live voxels
function bossPartBoxes(e) {
  const q = entQ(e), box = {};
  for (const v of e.model) {
    if (!v.alive || !(v.tag >= 5 && v.tag <= 9)) continue;
    const p = voxWorld(e, v, q, q), s = toScreen(p[0], p[1], p[2]), b = box[v.tag] = box[v.tag] || [1e9, 1e9, -1e9, -1e9, 0, 0, 0, 0];
    b[0] = Math.min(b[0], s[0]); b[1] = Math.min(b[1], s[1]); b[2] = Math.max(b[2], s[0]); b[3] = Math.max(b[3], s[1]);
    b[4] += p[0]; b[5] += p[1]; b[6] += p[2]; b[7]++;
  }
  for (const k in box) { const b = box[k]; b[4] /= b[7]; b[5] /= b[7]; b[6] /= b[7]; b[0] -= 4; b[1] -= 4; b[2] += 4; b[3] += 4; }
  return box;
}
/* ---------- the true boss: the fortress in earnest (TRUE_BOSS_DESIGN.md) ----------
   REVERSE's farmland brings it in place of the fortress (and ?trueboss=1 alone): the same craft, the same parts and the same way of breaking,
   with far more strength, its own moves and its attacks made stronger. It is heavy: it moves by thrust, with an acceleration that has a limit
   and grows and falls off gradually, and every flame it shows is that thrust (the main engines push it forward, down the screen; the nose
   jets push it back; the wing-tip jets push it sideways). Moves: a shift across, and from phase 2 a lunge at the ship's column. */
const TRUEF = { surge: 1.0, flee: 95, amax: 110, vmax: 115, jerkT: 0.35, hold: 1.0, top: [82, 100], lungeY: 172, deep: 28, tip: 64, idle: 0.15 };
let trueOnly = /[?&]trueboss=1/.test(location.search); // the true boss alone (development and review)
// REVERSE's farmland: the fortress in earnest in place of the fortress; ?trueboss=1: it alone
const trueComes = () => !RUN && trueOnly || LV.id === 'farmland' && posNow().order === 'reverse';
const truefK = e => e.phase >= 3 ? 1.3 : 1;
function truefPlace(e) { e.x = (e.px - W / 2) / PXU; e.rel = relOfScreenY(e.py); e.z = camZ + e.rel; }
function spawnTrueFortress() {
  game.spawned++; game.trueSpawned = true;
  const P = n => ({ hp: hpOf(n), hp0: hpOf(n) });
  const e = { type: 'B', kind: 'truef', truef: true, x: 0, y: AIR_Y, z: 0, rel: 0, vrel: 0, hp: hpOf(1800), max: hpOf(1800), vs: 0.5, model: makeModel(T_BOSS),
    yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [26, 30], shotW: 40, wvx: 0, wvz: 0, smT: 0, rs: 1, // shots on the inner wing count on the hull too (its body box is the fortress's)
    parts: { 5: P(100), 6: P(100), 7: P(140), 8: P(140) }, phase: 1, gunCd: 1.4, coreCd: 2.2, spin: 0, spinT: 0, exposed: false,
    px: W / 2, py: -40, vx: 0, vy: 120, ax: 0, ay: 0, tx: W / 2, ty: 90, mv: { k: 'enter' }, moves: 0, in: false };
  truefPlace(e); enemies.push(e); game.boss = e;
  sfx('bossAppear');
}
// thrust towards (tx, ty): the wanted velocity is what can still be braked from; the acceleration follows the wanted one at a limited rate
function truefFly(e, dt) {
  const k = truefK(e), am = TRUEF.amax * k, vm = TRUEF.vmax * k, jr = am / TRUEF.jerkT;
  const axis = (d, v) => { const vd = Math.sign(d) * Math.min(vm, Math.sqrt(2 * am * 0.75 * Math.abs(d))); return clamp((vd - v) * 3, -am, am); };
  const wx = axis(e.tx - e.px, e.vx), wy = axis(e.ty - e.py, e.vy);
  e.ax += clamp(wx - e.ax, -jr * dt, jr * dt); e.ay += clamp(wy - e.ay, -jr * dt, jr * dt);
  e.vx += e.ax * dt; e.vy += e.ay * dt; e.px += e.vx * dt; e.py += e.vy * dt;
  // it leans with its thrust, not with its speed: a bank into a sideways push, the nose dipping as it drives forward
  e.roll += (clamp(-e.ax / am * 0.14, -0.14, 0.14) - e.roll) * Math.min(1, dt * 5);
  e.pitch += (clamp(e.ay / am * 0.06, -0.06, 0.06) - e.pitch) * Math.min(1, dt * 5);
  return Math.abs(e.tx - e.px) < 2.5 && Math.abs(e.ty - e.py) < 2.5 && Math.hypot(e.vx, e.vy) < 10;
}
// the jets as the thrust shows them (0..1 each); drawing reads only this, so the flames are the motion
function truefJets(e) {
  const am = TRUEF.amax * truefK(e), f = v => clamp(v / am, 0, 1);
  const J = { main: TRUEF.idle + (1 - TRUEF.idle) * f(e.ay), nose: f(-e.ay), left: f(e.ax), right: f(-e.ax) };
  if (e.surge > 0) { const k = Math.min(1, e.surge / 0.25, (TRUEF.surge - e.surge) / 0.15 + 0.2); for (const n in J) J[n] = Math.max(J[n], k); } // a change of phase: every jet at once, against each other: it does not move
  return J;
}
function truefNext(e) {
  e.moves++;
  const lunge = e.phase >= 2 && e.moves % (e.phase >= 3 ? 2 : 3) === 0;
  if (lunge) { const cx = clamp(player.sx, TRUEF.tip, W - TRUEF.tip); e.tx = cx; e.ty = Math.max(60, e.py - 18); return { k: 'lunge', st: 0, cx, t: 0 }; }
  const tx = e.px < W / 2 ? R(W / 2 + 16, W - TRUEF.tip) : R(TRUEF.tip, W / 2 - 16);
  e.tx = tx; e.ty = R(TRUEF.top[0], TRUEF.top[1]); return { k: 'shift', t: 0 };
}
function truefUpdate(e, dt) {
  const P = e.parts;
  if (e.state === 1) { // dying as the fortress does: blasts for 2.4 s, then it breaks apart and falls; its last thrust dies away
    { const jr = TRUEF.amax * truefK(e) / TRUEF.jerkT * dt; e.ax -= clamp(e.ax, -jr, jr); e.ay -= clamp(e.ay, -jr, jr); } // its thrust dies away as fast as it may change e.vx *= 1 - dt; e.vy += (8 - e.vy) * Math.min(1, dt); e.px += e.vx * dt; e.py += e.vy * dt; truefPlace(e);
    e.roll += dt * 0.5; e.pitch -= dt * 0.15; e.boxes = bossPartBoxes(e);
    e.dieT += dt; e.popT -= dt;
    if (e.popT <= 0) { e.popT = R(0.05, 0.1); const alive = e.model.filter(v => v.alive); if (alive.length) { const q = entQ(e), v = alive[Math.floor(rnd() * alive.length)], p = voxWorld(e, v, q, q); explode(p[0], p[1], p[2], R(0.6, 1.0)); sfx('bossChain'); chip(e, p[0], p[1] - e.vs, p[2], 2); } }
    if (e.dieT > 2.4) { e.dead = true; explode(e.x, e.y, e.z, 3.5); fracture(e, 10, 6, true); shake(0.6, 5); sfx('bossKill'); }
    return;
  }
  if (e.t > TRUEF.flee && !e.fleeing) { e.fleeing = true; e.tx = e.px; e.ty = -200; }
  const ph0 = e.phase;
  if (e.phase === 1 && (e.hp < e.max * 0.7 || P[5].dead && P[6].dead || e.t > 22)) { e.phase = 2; e.exposed = true; }
  if (e.phase === 2 && e.hp < e.max * 0.28) e.phase = 3;
  if (e.phase !== ph0 && e.in && !e.fleeing) { e.mv = { k: 'change', t: 0 }; e.tx = e.px; e.ty = Math.min(e.py, 110); e.surge = 0; }
  const m = e.mv, at = truefFly(e, dt);
  if (e.fleeing) { if (e.py < -120) e.dead = true; }
  else if (m.k === 'enter') { if (at) { e.in = true; e.mv = { k: 'hold', t: 0, hold: 0.8 }; } }
  else if (m.k === 'change') { // brake to a stop, then the surge; nothing is fired until it ends
    m.t += dt; if (!e.surge && (at && Math.hypot(e.vx, e.vy) < 3 || m.t > 3)) { e.surge = TRUEF.surge; shake(0.5, 3); sfx('bossRumble'); }
    else if (e.surge > 0) { e.surge -= dt; if (e.surge <= 0) { e.surge = 0; e.mv = { k: 'hold', t: 0, hold: 0.3 }; e.gunCd = Math.max(e.gunCd, 0.6); e.coreCd = 0.4; } }
  }
  else if (m.k === 'hold') { m.t += dt; if (m.t >= m.hold) e.mv = truefNext(e); }
  else if (m.k === 'shift') { m.t += dt; if (at || m.t > 4) e.mv = { k: 'hold', t: 0, hold: e.phase >= 3 ? 0.45 : TRUEF.hold }; }
  else if (m.k === 'lunge') { // back a little over the column, drive down at the ship, hang, and climb back
    m.t += dt;
    if (m.st === 0) { if (at && m.t > 0.1 || m.t > 2.2) { m.st = 1; m.t = 0; e.ty = TRUEF.lungeY + (e.phase >= 3 ? TRUEF.deep : 0); m.fan = 0.25; } }
    else if (m.st === 1) { m.fan -= dt; if (m.fan <= 0 && e.vy > 20) { m.fan = 0.45; truefFan(e); } if (at || m.t > 3) { m.st = 2; m.t = 0; } }
    else if (m.st === 2) { if (m.t > 0.4) { m.st = 3; e.ty = R(TRUEF.top[0], TRUEF.top[1]); } }
    else if (at) e.mv = { k: 'hold', t: 0, hold: TRUEF.hold * 0.6 / truefK(e) };
  }
  truefPlace(e); e.boxes = bossPartBoxes(e);
  e.smT -= dt;
  if (e.smT <= 0) { e.smT = 0.05; for (const tag of [7, 8]) if (P[tag].dead || P[tag].hp < 40) { const p = qrot(entQ(e), [tag === 7 ? -7 : 7, 0.5, 1]); smoke(e.x + p[0], e.y + p[1], e.z + p[2], 0.9, true); if (P[tag].dead) fire(e.x + p[0], e.y + p[1], e.z + p[2], 0.8); } }
  if (!e.in || !e.scr || e.scr[1] < 10 || e.fleeing || e.mv.k === 'change') return;
  const ang = (sx, sy) => Math.atan2(player.sy - sy, player.sx - sx), k = truefK(e);
  fireSrc = e;
  // wing guns: the fortress's aimed three-way, twice
  e.gunCd -= dt * DIFF.rate;
  if (e.gunCd <= 0) {
    e.gunCd = SHIP.id === 'fast' ? 1.4 : 2.0; // GALE FALCON meets the three-ways as single fast shells: they come more often
    if (!P[5].dead || !P[6].dead) sfx('enemyFire');
    for (const d of [0, 0.2]) timers.push({ t: d, fn: () => { if (e.dead || e.state !== 0) return; const f0 = fireSrc; fireSrc = e; for (const tag of [5, 6]) { const b = e.boxes[tag]; if (!b || P[tag].dead) continue; const cx = (b[0] + b[2]) / 2, cy = b[3] - 2, a = ang(cx, cy); for (const o of fanK(1, 0.18)) eFire(cx, cy, a + o, 150, 1); } fireSrc = f0; } });
  }
  // the core
  const cb = e.boxes[9], cx = cb ? (cb[0] + cb[2]) / 2 : e.scr[0], cy = cb ? (cb[1] + cb[3]) / 2 : e.scr[1];
  e.coreCd -= dt * DIFF.rate;
  if (e.phase === 1) {
    if (e.coreCd <= 0) { e.coreCd = 2.6; sfx('ringFire'); const ph = rnd() * 6.283; for (let i = 0; i < 18; i++) { eFire(cx, cy, ph + i * 6.283 / 18, 100, 3); eFire(cx, cy, ph + (i + 0.5) * 6.283 / 18, 76, 3); } }
  } else if (e.phase === 2) {
    // a curtain: while it shifts, each live engine drops shells straight down, so its path becomes a wall; stopped, an aimed seven-way
    truefCurtain(e, dt);
    if (e.coreCd <= 0 && e.mv.k === 'hold') { e.coreCd = 1.3; sfx('enemyFire'); const a = ang(cx, cy); for (const o of fanK(3, 0.13, false, true)) eFire(cx, cy, a + o, 150, 1); }
  } else { // phase 3: the curtain goes on as it shifts and lunges; three closing waves (seven, five, five), the last aimed where the ship is going
    truefCurtain(e, dt);
    if (e.coreCd <= 0) {
      e.coreCd = SHIP.id === 'fast' ? 1.45 : 1.15; sfx('enemyFire');
      [[0, 0.36, 120, 0, 3], [0.22, 0.2, 145, 0, 2], [0.44, 0.1, 170, 0.4, 2]].forEach(([d, w, v, lead, n]) => timers.push({ t: d, fn: () => { if (e.dead || e.state !== 0 || e.fleeing) return; const f0 = fireSrc; fireSrc = e; const b = e.boxes[9], x = b ? (b[0] + b[2]) / 2 : e.scr[0], y = b ? (b[1] + b[3]) / 2 : e.scr[1], tx = player.sx + clamp(player.vx, -SHIP.speed, SHIP.speed) * lead; for (const o of fanK(n, w / n * 2, false, true)) eFire(x, y, Math.atan2(player.sy - y, tx - x) + o, v, 1); fireSrc = f0; } }));
    }
  }
}
// the curtain: while it moves across (a shift, or a lunge that crosses), each live engine drops shells straight down; its path becomes a wall
function truefCurtain(e, dt) {
  if (Math.abs(e.vx) <= 30 || e.mv.k === 'change') return;
  e.curT = (e.curT || 0) - dt; if (e.curT > 0) return; e.curT = 0.08;
  for (const tag of [7, 8]) { const b = e.boxes[tag]; if (!b || e.parts[tag].dead) continue; const x = (b[0] + b[2]) / 2; if (inX(x, 4)) eFire(x, b[3], Math.PI / 2, 118, 1); }
}
// in a lunge: an aimed fan from the core as it drives down
function truefFan(e) {
  const cb = e.boxes[9], cx = cb ? (cb[0] + cb[2]) / 2 : e.scr[0], cy = cb ? cb[3] : e.scr[1];
  if (!inX(cx, 4)) return; fireSrc = e; sfx('enemyFire');
  const a = Math.atan2(player.sy - cy, player.sx - cx); for (const o of fanK(1, 0.22)) eFire(cx, cy, a + o, 140, 1);
}
function bossPartBreak(e, tag) {
  if (e.train) return tag < 7 ? trainBreak(e, tag) : undefined;
  const p = e.parts[tag]; if (!p || p.dead) return;
  p.dead = true;
  const q = entQ(e), vs = e.vs, vox = e.model.filter(v => v.alive && v.tag === tag);
  if (!vox.length) return;
  const cl = [0, 0, 0]; for (const v of vox) { cl[0] += v.x * vs; cl[1] += v.y * vs; cl[2] += v.z * vs; }
  cl[0] /= vox.length; cl[1] /= vox.length; cl[2] /= vox.length;
  const cw = qrot(q, cl);
  chunks.push({ o: vox.map(v => [v.x * vs - cl[0], v.y * vs - cl[1], v.z * vs - cl[2], darken(v.c, v.dmg)]), x: e.x + cw[0], y: e.y + cw[1], z: e.z + cw[2], q: [...q], vs,
    mass: Math.max(16, vox.length), vx: e.wvx + Math.sign(cw[0]) * R(2, 4), vy: R(1, 3), vz: e.wvz, w: [R(-3, 3), R(-2, 2), R(-3, 3)], g: 26, smoke: true, fire: true, sm: 0 });
  for (const v of vox) v.alive = false;
  explode(e.x + cw[0], e.y + cw[1], e.z + cw[2], 1.6); sfx('bossPart'); shake(0.2, 2);
  const mul = quickMul(time - e.onT, FAST.part + p.hp0 * FAST_PART_HP); addScore(PTS_PART * mul);
  { const b = (e.boxes || {})[tag]; if (b) popScore({ scr: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }, PTS_PART * mul, mul); }
  game.log.bossParts.push([+time.toFixed(2), tag]);
  // breaking a part also tears into the hull
  e.hp -= e.legDmg || 90; e.flash = 0.1; if (e.hp <= 0 && e.state === 0) killEnemy(e);
}
// a player shot against the boss: parts first, then the hull
function bossShot(e, s) {
  if (e.train) return trainShot(e, s);
  if (e.walker) return walkerShot(e, s);
  if (e.ark) return arkShot(e, s);
  if (e.segs) return drillShot(e, s);
  if (e.bship) return bshipShot(e, s);
  const boxes = e.boxes || {};
  for (const tag of [5, 6, 7, 8]) {
    const b = boxes[tag], p = e.parts[tag];
    if (!b || !p || p.dead) continue;
    if (s.x > b[0] && s.x < b[2] && s.y > b[1] && s.y < b[3]) {
      p.hp--; e.flash = 0.04; vfx.hit(e, s.x, s.y); sfx('shotHit'); addP(K_SPARK, b[4], b[5] + 0.5, b[6], R(-4, 4), R(2, 6), R(-4, 4) + e.wvz, 0.2, 0.25);
      if (p.hp <= 0) bossPartBreak(e, tag);
      return true;
    }
  }
  // the gunboat is long: shots pass over its deck, and count on the hull only at the bridge
  const bb = e.boat ? boxes[9] : null;
  if (bb ? s.x > bb[0] - 3 && s.x < bb[2] + 3 && s.y > bb[1] && s.y < bb[3] : Math.abs(s.x - e.scr[0]) < (e.shotW || e.hb[0]) && Math.abs(s.y - e.scr[1]) < e.hb[1]) {
    const w = fromScreen(s.x, s.y, e.y + 1);
    hitEnemy(e, s.x, s.y, 1); // the hull takes damage from the start (no armour phase); the wing guns are worth breaking for points and to stop their fire
    return true;
  }
  return false;
}
function bossUpdate(e, dt) {
  if (e.truef) return truefUpdate(e, dt);
  if (e.boat) return gunboatUpdate(e, dt);
  if (e.train) return trainUpdate(e, dt);
  if (e.walker) return walkerUpdate(e, dt);
  if (e.ark) return arkUpdate(e, dt);
  if (e.segs) return drillUpdate(e, dt);
  if (e.bship) return bshipUpdate(e, dt);
  const target = relOfScreenY(e.phase >= 2 ? 95 : 85);
  if (e.state === 0) {
    if (e.t > BOSS_FLEE) { e.vrel = Math.min(30, e.vrel + 20 * dt); e.fleeing = true; }
    else e.vrel = clamp((target - e.rel) * 1.2, -14, 14);
    // sway: the angle and the width change gradually, so the switch to phase 2 does not make the boss jump sideways
    e.osc += (e.phase >= 2 ? 0.8 : 0.5) * dt; e.amp += ((e.phase >= 2 ? 15 : 9) - e.amp) * Math.min(1, dt * 1.5);
    e.x = Math.sin(e.osc) * e.amp;
    e.roll = Math.cos(e.osc) * -0.08;
  } else { e.vrel -= dt * 6; e.roll += dt * 0.5; e.pitch -= dt * 0.15; }
  e.rel += e.vrel * dt; e.z = camZ + e.rel;
  e.boxes = bossPartBoxes(e);
  const P = e.parts;
  if (e.phase === 1 && ((P[5].dead && P[6].dead) || e.t > 25)) { e.phase = 2; e.exposed = true; }
  if (e.phase === 2 && e.hp < e.max * 0.35) e.phase = 3;
  // smoke from broken engines
  e.smT -= dt;
  if (e.smT <= 0) { e.smT = 0.05; for (const tag of [7, 8]) if (P[tag].dead || P[tag].hp < 25) { const b = e.boxes[tag] || null; const sx = tag === 7 ? -7 : 7; const p = qrot(entQ(e), [sx, 0.5, 1]); smoke(e.x + p[0], e.y + p[1], e.z + p[2], 0.9, true); if (P[tag].dead) fire(e.x + p[0], e.y + p[1], e.z + p[2], 0.8); } }
  if (e.state === 1) { // dying: chain of blasts for 2.4 s, then it breaks apart and falls
    e.dieT += dt; e.popT -= dt;
    if (e.popT <= 0) {
      e.popT = R(0.05, 0.1);
      const alive = e.model.filter(v => v.alive);
      if (alive.length) { const q = entQ(e), v = alive[Math.floor(rnd() * alive.length)], p = voxWorld(e, v, q, q); explode(p[0], p[1], p[2], R(0.6, 1.0)); sfx('bossChain'); chip(e, p[0], p[1] - e.vs, p[2], 2); }
    }
    if (e.dieT > 2.4) { e.dead = true; explode(e.x, e.y, e.z, 3.5); fracture(e, 10, 6, true); shake(0.6, 5); sfx('bossKill'); }
    return;
  }
  if (!e.scr || e.scr[1] < 10 || e.fleeing) return;
  const ang = (sx, sy) => Math.atan2(player.sy - sy, player.sx - sx);
  fireSrc = e;
  // wing guns: aimed three-way while they live
  e.gunCd -= dt * DIFF.rate;
  if (e.gunCd <= 0) {
    e.gunCd = 1.4;
    if (!P[5].dead || !P[6].dead) sfx('enemyFire');
    for (const tag of [5, 6]) { const b = e.boxes[tag]; if (!b || P[tag].dead) continue; const cx = (b[0] + b[2]) / 2, cy = b[3] - 2, a = ang(cx, cy); for (const o of fanK(1, 0.18)) eFire(cx, cy, a + o, 150, 1); }
  }
  // core
  const cb = e.boxes[9], cx = cb ? (cb[0] + cb[2]) / 2 : e.scr[0], cy = cb ? (cb[1] + cb[3]) / 2 : e.scr[1];
  e.coreCd -= dt * DIFF.rate;
  if (e.phase === 1) {
    if (e.coreCd <= 0) { e.coreCd = 2.2; sfx('ringFire'); const ph = rnd() * 6.283; for (let i = 0; i < 18; i++) eFire(cx, cy, ph + i * 6.283 / 18, 100, 3); }
  } else if (e.phase === 2) {
    if (e.spinT > 0) { e.spinT -= dt; e.spin += dt * 4.2; if ((e.spinT * 8 | 0) !== ((e.spinT + dt) * 8 | 0)) for (const o of [0, Math.PI]) eFire(cx, cy, e.spin + o, 115, 3); }
    else if (e.coreCd <= 0) {
      sfx('enemyFire');
      if ((e.fm = (e.fm || 0) + 1) % 2) { e.spinT = 1.6; e.coreCd = 2.4; }
      else { e.coreCd = 1.4; const a = ang(cx, cy); for (const o of fanK(3, 0.15)) eFire(cx, cy, a + o, 150, 1); }
    }
  } else {
    if (e.coreCd <= 0) {
      e.coreCd = 1.3; sfx('ringFire');
      const ph = rnd() * 6.283; for (let i = 0; i < 24; i++) eFire(cx, cy, ph + i * 6.283 / 24, 115, 3);
      const a = ang(cx, cy); for (const sp of [160, 185, 210]) eFire(cx, cy, a, sp, 2);
    }
  }
}

// Invariant (telemetry, outside the rules): a living enemy on screen never moves more than JUMP_PX in one tick.
// A jump means a motion formula switched discontinuously (the boss sway at its phase change did ~57 px).
const JUMP_PX = 8, onScr = s => inX(s[0], -20) && s[1] > -20 && s[1] < H + 20;
function stepCheck(e, a, b) {
  if (e.state !== 0 || e.dead || e.ark || !onScr(a) || !onScr(b)) return;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = e.kind + (e.pat ? ':' + e.pat : ''), m = game.log.maxStep;
  if (!(m[k] >= d)) m[k] = +d.toFixed(2);
  if (d > JUMP_PX) game.log.jumps.push([+time.toFixed(2), k, +d.toFixed(1)]);
}
function spawnHeavy(path) { // path: world points to drive along, or null to drive back along the main road
  game.spawned++;
  const e = { type: 't', kind: 'h', z: 0, x: 0, y: 0, vs: 0.55, model: makeModel(T_HEAVY), yaw: 0, roll: 0, pitch: 0, tyaw: 0, flash: 0, t: 0,
    fireCd: 0.5, fmode: 0, state: 0, hp: hpOf(50), max: hpOf(50), hb: [17, 17], wvx: 0, wvz: 0, smT: 0, road: !path, lane: 0, path, pi: 0 };
  if (path) { e.x = path[0][0]; e.z = path[0][1]; e.yaw = Math.atan2(-(path[1][0] - path[0][0]), -(path[1][1] - path[0][1])); }
  else { e.s = roadSAtZ(camZ + 54); const p = roadPoint(e.s); e.x = p.x; e.z = p.z; e.yaw = Math.atan2(p.dx, p.dz); }
  enemies.push(e);
}
function spawnTurrets(xs) { // fixed ground guns: slow, tough, worth hunting in quiet sections
  xs.forEach((x, i) => {
    const z = camZ + 50 + i * 3;
    const gx = x;
    game.spawned++;
    enemies.push({ type: 't', kind: 'g', static: true, x: gx, z, y: 0, vs: 0.5, model: makeModel(T_TURRET), yaw: 0, roll: 0, pitch: 0, tyaw: 0, flash: 0, t: 0,
      fireCd: R(0.6, 1.2), state: 0, hp: hpOf(9), hb: [14, 14], wvx: 0, wvz: 0 });
  });
}
// ---- air enemies of the jungle: type 'a'. Each has its own brain (airUpdate) and fires for itself ----
function airEnemy(kind, model, o) {
  game.spawned++;
  const e = Object.assign({ type: 'a', kind, y: AIR_Y, rel: 60, vrel: 0, vx: 0, vs: 0.5, model: makeModel(model), yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, cd: 1, state: 0, wvx: 0, wvz: 0, rs: 1, hb: [12, 12] }, o);
  e.z = camZ + e.rel; e.hp = e.max = hpOf(e.hp); enemies.push(e); return e;
}
// a chain of pods on one winding path, down to the middle of the screen and back up. side: where it starts to swing
function spawnSnake(n, side = 1, x0 = 0) {
  for (let i = 0; i < n; i++) timers.push({ t: i * 0.17, fn: () => airEnemy('snake', T_SNAKE, { hp: 3, x: x0, x0, rel: 60, side, idx: i, hb: [10, 10], cd: i % 2 ? R(0.75, 1.5) : 99 }) });
}
// attack helicopters: come in from the side, hang well ahead of the player and slide along with them
function spawnHeli(side, y = 70) { airEnemy('heli', T_HELI, { hp: 22, x: outX(side * 50), rel: relOfScreenY(y - 30), hy: y, side, hb: [13, 15], cd: R(0.3, 0.6), off: R(-9, 9) }); }
// seaplanes wait on the water ahead and drones on pads in the forest; as the player nears they take off and come down at them
function spawnSea(xs) { for (const x of xs) airEnemy('sea', T_SEA, { hp: 10, x: nearWater(riverX(camZ + 58) + x, camZ + 58), rel: 58, y: 0.9, low: true, hb: [15, 14] }); }
function spawnPop(list) { for (const [x, dz] of list) airEnemy('pop', T_POP, { hp: 6, x, rel: 56 + dz, y: groundH(x, camZ + 56 + dz) + 0.6, low: true, hb: [12, 12] }); }
function spawnCargo(side, y = 48) { airEnemy('cargo', T_CARGO, { hp: 56, x: outX(side * 54), rel: relOfScreenY(y), hy: y, vx: -side * 12, hb: [30, 22], cd: 0.9 }); }
function spawnTandem(x0) { airEnemy('tandem', T_TANDEM, { hp: 125, x: x0, x0, rel: 64, hb: [22, 34], cd: 1.4, vrel: -20 }); }
// ---- the city at night ----
// not at a ship closer than HEAVY_NEAR: at point-blank there is no time to see it coming
const HEAVY_NEAR = 60, farOff = s => Math.hypot(player.sx - s[0], player.sy - s[1]) > HEAVY_NEAR;
const HEAVY = () => [220, 245, 265][tier() - 1];
// Light: a searchlight tower throws a spot ahead of it that hunts the ship: quick, but it has weight, so it overshoots when the ship turns
// back. The ship is found at once near the middle of the spot, after LIT_T at its rim, and in that instant the tower itself fires large fast shells, one at the ship and one at
// where it is going; again every LAMP_CD while it holds the ship. Being found is told by this attack, not by signs on the screen (the author).
// Flak guns, blind otherwise, fire the same shell while any light holds the ship (and FOUND_T after).
// A blimp is another thing: a cold blue fan of light swings under it like a pendulum, whoever it is; see cityAir.
const LIT_R = 24, LIT_CORE = 0.45, LIT_T = 0.3, HOLD = 14, FOUND_T = 1.5, FLAK_TELL = 0.4, LAMP_CD = 1.3;
let lampsOn = true; // tests turn the light off
const foundNow = () => game.found > time, aliveShip = () => !(player.dead > 0) && game.state === 'play';
function lockOn() { if (!foundNow()) game.log.found.push(+time.toFixed(2)); game.found = time + FOUND_T; }
function lampUpdate(e, dt) {
  const sc = e.scr; if (!sc) return;
  if (e.offAt && !e.off && time >= e.offAt) { e.off = true; if (bonusOn && e.scr && e.scr[1] > -10 && e.scr[1] < H) { e.paid = true; addScore(PTS.lamp); popScore(e, PTS.lamp, 1, 1); bonusLog('lamp', PTS.lamp); } sfx('explodeSmall', { vol: 0.5 }); vfx.shortOut(e); }
  const l = e.spot || (e.spot = { x: sc[0], y: -24, vx: 0, vy: 150, t: 0, on: false, red: 0 });
  l.on = lampsOn && !e.off && e.state === 0 && inX(sc[0], -20) && sc[1] < H * 0.85;
  if (!l.on) { l.t = 0; l.red = 0; return; }
  const seek = aliveShip() && sc[1] < player.sy + 30, gx = seek ? player.sx : sc[0] + Math.sin(e.t * 1.1 + e.ph) * 70, gy = seek ? player.sy : sc[1] + 90;
  const dx = gx - l.x, dy = gy - l.y, d = Math.hypot(dx, dy) || 1, top = l.red > 0 ? 150 : [100, 125, 140][tier() - 1], sp = Math.min(top, d * 5), ax = dx / d * sp - l.vx, ay = dy / d * sp - l.vy, a = Math.hypot(ax, ay) || 1, m = Math.min(a, 360 * dt);
  l.vx += ax / a * m; l.vy += ay / a * m; l.x += l.vx * dt; l.y += l.vy * dt;
  const ds = Math.hypot(player.sx - l.x, player.sy - l.y), inside = aliveShip() && ds < (l.red > 0 ? LIT_R + HOLD : LIT_R);
  // the nearer its middle the sooner: at once within LIT_CORE of the radius, LIT_T at the rim
  l.t = !inside ? Math.max(0, l.t - dt * 0.6) : Math.min(LIT_T, ds < LIT_R * LIT_CORE ? LIT_T : l.t + dt / Math.max(0.1, (ds / LIT_R - LIT_CORE) / (1 - LIT_CORE)));
  if (inside && (l.red > 0 || l.t >= LIT_T)) { lockOn(); l.red = 0.4; } else l.red -= dt;
  // the gun under the lamp
  e.gt = (e.gt || 0) - dt * DIFF.rate;
  if (l.red > 0 && inside && e.gt <= 0 && farOff(sc) && sc[1] > 4 && sc[1] < H * 0.78) {
    e.gt = LAMP_CD; fireSrc = e; sfx('heavyShot'); const v = HEAVY(), T = Math.hypot(player.sx - sc[0], player.sy - sc[1]) / v, lead = clamp(player.vx, -SHIP.speed, SHIP.speed) * T * 0.75;
    eFire(sc[0], sc[1], Math.atan2(player.sy - sc[1], player.sx - sc[0]), v, 4);
    if (Math.abs(lead) > 8) eFire(sc[0], sc[1], Math.atan2(player.sy - sc[1], clamp(player.sx + lead, 10 - SIDE, W - 10 + SIDE) - sc[0]), v, 4);
  }
}
function fixedGun(kind, model, x, z, o) {
  game.spawned++;
  const e = Object.assign({ type: 't', kind, static: true, x, z, y: 0, vs: 0.5, model: makeModel(model), yaw: 0, roll: 0, pitch: 0, tyaw: 0, flash: 0, t: 0, fireCd: 1e9, state: 0, hb: [14, 14], wvx: 0, wvz: 0, ph: rnd() * 6.283 }, o);
  e.hp = e.max = hpOf(e.hp); enemies.push(e); return e;
}
// every lamp hangs on the transformer of its group, by a cable over the ground: with the transformer gone they are out for good
// the short circuit runs along the cable (drawn in vfx) and puts each lamp out as it gets there
const SHORT_SPEED = 46, cableLen = e => Math.abs(e.x - e.src.x) + Math.abs(e.z - e.src.z);
function cableAt(e, d) { const a = e.src, dx = e.x - a.x, dz = e.z - a.z, ax = Math.abs(dx), k = Math.min(ax, d); return [a.x + Math.sign(dx) * k, a.z + Math.sign(dz) * Math.max(0, d - ax)]; }
function spawnLamps(list, [tx, tdz]) { const src = fixedGun('xfmr', T_XFMR, tx, camZ + 50 + tdz, { hp: 22, hb: [14, 13] }); for (const [x, dz] of list) fixedGun('lamp', T_LAMP, x, camZ + 50 + dz, { hp: 30, src }); }
const spawnFlak = list => list.forEach(([x, dz]) => fixedGun('flak', T_FLAK, x, camZ + 50 + dz, { hp: 16, cd: 0 }));
const spawnSam = list => list.forEach(([x, dz]) => fixedGun('sam', T_SAM, x, camZ + 50 + dz, { hp: 14, cd: 0.5, left: 3, hb: [13, 15] }));
// flak: blind unless the ship is found; then the barrels light for FLAK_TELL, and one large fast shell follows
function flakUpdate(e, dt) {
  e.cd -= dt * DIFF.rate; const s = e.scr; if (!s || s[1] < 8 || s[1] > H * 0.72 || !inX(s[0])) { e.warn = false; return; }
  if (e.warn) { e.wt -= dt; if (e.wt <= 0) { e.warn = false; if (foundNow() && farOff(s)) { fireSrc = e; sfx('heavyShot'); eFire(s[0], s[1], Math.atan2(player.sy - s[1], player.sx - s[0]), HEAVY() * 0.92, 4); e.cd = 2.2; } } } // if the light is lost before the shot, it does not come
  else if (foundNow() && e.cd <= 0) { e.warn = true; e.wt = FLAK_TELL; }
}
function samUpdate(e, dt) {
  e.cd -= dt * DIFF.rate; const s = e.scr; if (!s || s[1] < 12 || s[1] > H * 0.6 || !inX(s[0], 6)) { e.warn = false; return; }
  if (e.warn) { e.wt -= dt; if (e.wt <= 0) { e.warn = false; e.left--; e.cd = 1.7; fireMissile(e.x, e.y + 2, e.z - camZ, Math.PI / 2, e); } }
  else if (e.left > 0 && e.cd <= 0) { e.warn = true; e.wt = 0.7; }
}
// a missile climbs, turns after the ship for MISSILE_T at a limited rate, then flies straight. h: its heading, in (x, depth), 0 = to the right
const MISSILE_T = 2.0, BEAM_HALF = 0.15;
function fireMissile(x, y, rel, h, src) { fireSrc = src; sfx('missileFire'); airEnemy('missile', T_MISSILE, { hp: 2, x, rel, y, y0: y, h, hb: [8, 9], src }); game.log.missiles++; }
function spawnGyro(n, side, y = 80) { for (let i = 0; i < n; i++) airEnemy('gyro', T_GYRO, { hp: 7, x: side * 60, rel: relOfScreenY(y), hy: y, cx: side * 60, cr: relOfScreenY(y), side, a: i * 6.283 / n, hb: [11, 11], cd: 1.6 + i * 0.55 }); }
function spawnBats(n, side) {
  const lead = airEnemy('batl', T_BATL, { hp: 12, x: side * 22, rel: 70, vx: -side * 7.5, vrel: -15, side, hb: [13, 12] });
  for (let i = 0; i < n; i++) airEnemy('bat', T_BAT, { hp: 2, x: lead.x, rel: 70, lead, cx: lead.x, cr: 70, a: i * 2.4, peel: 2.7 + i * 0.32, rr: 4.5 + (i % 3) * 1.9, w: (i % 2 ? 1 : -1) * (2.4 + (i % 4) * 0.3), hb: [8, 8], side });
}
function spawnJets(xs) { xs.forEach((x, i) => airEnemy('jet', T_JET, { hp: 5, x, rel: 62 + (i % 3) * 5, hb: [11, 11], step: 0, st: 1.0, hang: false })); }
function spawnWing(x) { warnBehind(x, true); timers.push({ t: WARN_LEAD, fn: () => airEnemy('wing', T_WING, { hp: 62, x, rel: -66, vrel: 34, side: x > 0 ? 1 : -1, hb: [27, 15], cd: 99, phase: 0 }) }); }
function spawnBlimp(side, y = 62) { airEnemy('blimp', T_BLIMP, { hp: 110, x: outX(side * 56), rel: relOfScreenY(y), hy: y, vx: -side * 4.2, side, hb: [28, 15], cd: 0.6, ph: 0, vs: 0.5 }); }
function cityAir(e, dt, pw, shot, ang) {
  const scr = e.scr;
  if (e.kind === 'gyro') { // a ring that turns around a point ahead of the player and drifts with them; they fire in turn
    const out = e.t > 9, tx = out ? -e.side * 80 : clamp(pw[0], -17, 17);
    e.cvx = (e.cvx || 0) + (clamp((tx - e.cx) * 1.2, -15, 15) - (e.cvx || 0)) * Math.min(1, dt * 2.5); e.cx += e.cvx * dt; e.a += dt * 1.5;
    const ox = e.x, orr = e.rel; e.x = e.cx + Math.cos(e.a) * 9; e.rel = e.cr + Math.sin(e.a) * 7; e.yaw = Math.atan2(-(e.x - ox), -(e.rel - orr)); e.roll = 0.3;
    if (shot(e.cd <= 0 && !out)) { e.cd = tier() === 1 ? 3.2 : 2.7; for (const o of fan(tier() === 3 ? [-0.1, 0.1] : [0])) eFire(scr[0], scr[1] + 5, ang() + o, tier() === 1 ? 118 : 150, 0); }
    return true;
  }
  if (e.kind === 'batl') { e.x += e.vx * dt; e.rel += e.vrel * dt; e.yaw += dt * 1.5; if (e.rel < 8) e.vrel += (-24 - e.vrel) * Math.min(1, dt); return true; }
  if (e.kind === 'bat') { // whirls round the leader; with the leader shot down they scatter, and each fires once
    const L0 = e.lead;
    if (e.sc === undefined && e.t > e.peel && shot(true)) { e.sc = 0.35; e.gx = clamp((pw[0] - e.x) * 1.1, -14, 14); e.gr = -30; } // one after another they also leave the cloud and dive at the ship
    if (e.sc === undefined && (!L0.dead || !L0.scored)) {
      if (!L0.dead) { e.cx = L0.x; e.cr = L0.rel; } else { e.cx += L0.vx * dt; e.cr += L0.vrel * dt; }
      const k = Math.min(1, e.t * 2); e.a += e.w * dt; const ox = e.x, orr = e.rel; e.x = e.cx + Math.cos(e.a) * e.rr * k; e.rel = e.cr + Math.sin(e.a) * e.rr * k; e.vx = (e.x - ox) / Math.max(dt, 1e-4); e.vrel = (e.rel - orr) / Math.max(dt, 1e-4);
    } else {
      if (e.sc === undefined) { e.sc = 0.45 + (e.rr % 1) * 0.4; const a = e.a; e.gx = Math.cos(a) * 22; e.gr = Math.sin(a) * 14 - 8; }
      e.sc -= dt; e.vx += (e.gx - e.vx) * Math.min(1, dt * 3); e.vrel += (e.gr - e.vrel) * Math.min(1, dt * 3); e.x += e.vx * dt; e.rel += e.vrel * dt;
      if (e.sc <= 0 && !e.shot1) { e.shot1 = true; if (shot(true)) one(), eFire(scr[0], scr[1], ang(), 145, 0); }
    }
    e.yaw = Math.atan2(-e.vx, -e.vrel); return true;
  }
  if (e.kind === 'jet') { // a glide, a stop, a glide: it fires at the end of each stop
    e.st -= dt; const out = e.step >= 5;
    if (e.hang) { e.vrel += (0 - e.vrel) * Math.min(1, dt * 5); e.vx += (0 - e.vx) * Math.min(1, dt * 5); if (e.st < 0.35 && shot(true)) e.warn = true;
      if (e.st <= 0) { e.hang = false; e.st = 0.62; e.step++; if (e.warn && shot(true)) for (const o of fan(tier() === 3 ? [-0.12, 0.12] : [0])) eFire(scr[0], scr[1] + 4, ang() + o, 150, 0); e.warn = false; e.dir = clamp((pw[0] - e.x) * 1.2, -13, 13); } }
    else { e.vrel += ((out ? -34 : -19) - e.vrel) * Math.min(1, dt * 6); e.vx += ((e.dir || 0) - e.vx) * Math.min(1, dt * 5); if (e.st <= 0 && !out) { e.hang = true; e.st = 0.85; } }
    e.x += e.vx * dt; e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.05, -0.5, 0.5); return true;
  }
  if (e.kind === 'missile') {
    e.y = e.y0 + (AIR_Y - e.y0) * clamp(e.t / 0.5, 0, 1); const sp = e.t < 0.5 ? 14 + e.t * 24 : Math.min(40, 26 + (e.t - 0.5) * 7);
    if (e.t > 0.35 && e.t < MISSILE_T + 0.35) { const want = Math.atan2(pw[1] - camZ - e.rel, pw[0] - e.x), d = Math.atan2(Math.sin(want - e.h), Math.cos(want - e.h)); e.h += clamp(d, -2.5 * dt, 2.5 * dt); }
    e.x += Math.cos(e.h) * sp * dt; e.rel += Math.sin(e.h) * sp * dt; e.yaw = Math.atan2(-Math.cos(e.h), -Math.sin(e.h));
    return true;
  }
  if (e.kind === 'wing') { // overtakes in its lane, then banks and sweeps across the top, a curtain of shells falling under it
    if (e.phase === 0) { e.yaw = Math.PI; if (scr && scr[1] < 92) { e.phase = 1; e.pt = 0; } }
    else { e.pt += dt; e.vrel += (clamp((relOfScreenY(58) - e.rel) * 1.5, -8, 34) - e.vrel) * Math.min(1, dt * 3); const want = e.pt > 0.5 ? -e.side * 17 : 0; e.vx += (want - e.vx) * Math.min(1, dt * 1.8); e.roll = clamp(-e.vx * 0.03, -0.5, 0.5); e.yaw = Math.PI - e.side * 0.6 * clamp(e.pt / 0.9, 0, 1);
      e.warn = e.pt > 0.5 && e.pt < 0.95;
      if (e.pt > 0.95) { e.ct = (e.ct || 0) - dt * DIFF.rate; if (shot(e.ct <= 0)) { e.ct = 0.17; eFire(scr[0], scr[1] + 10, Math.PI / 2, 140, 1); if ((e.ck = (e.ck || 0) + 1) % 8 === 0) { sfx('enemyFire'); for (const o of fan([-0.22, 0.22])) eFire(scr[0], scr[1] + 10, ang() + o, 150, 1); } } } }
    e.x += e.vx * dt; e.rel += e.vrel * dt; if (e.hp < e.max * 0.5 && rnd() < dt * 12) smoke(e.x + R(-4, 4), e.y + 1, e.z, 0.7); return true;
  }
  if (e.kind === 'blimp') { // it only fires while its own light has found the ship
    e.x += e.vx * dt; e.rel += clamp((relOfScreenY(e.hy + Math.sin(e.t * 0.7) * 6) - e.rel) * 1.2, -8, 8) * dt; e.yaw = e.vx > 0 ? -Math.PI / 2 : Math.PI / 2; e.roll = 0;
    // the fan of light: swings on its own; touching the ship it stops and stays on it (turning slowly), and at once three large fast shells come down it, one after another
    const bm = e.beam || (e.beam = { a: Math.PI / 2, on: false, red: 0, t: 0 }); bm.on = lampsOn && !!scr && inX(scr[0], 6); bm.t += dt;
    if (scr) {
      const want = bm.red > 0 ? ang() : Math.PI / 2 + Math.sin(bm.t * 1.15) * 1.0; bm.a += clamp(want - bm.a, -(bm.red > 0 ? 0.75 : 1.5) * dt, (bm.red > 0 ? 0.75 : 1.5) * dt);
      const lit = bm.on && aliveShip() && player.sy > scr[1] && Math.abs(ang() - bm.a) < BEAM_HALF + (bm.red > 0 ? 0.05 : 0);
      if (lit) { lockOn(); bm.red = 0.8; } else bm.red -= dt;
      e.gt = (e.gt || 0) - dt * DIFF.rate; if (lit && e.gt <= 0 && farOff(scr) && shot(true)) { e.gt = 1.3; e.burst = 3; e.bt = 0; }
      if (e.burst > 0) { e.bt -= dt; if (e.bt <= 0) { e.bt = 0.14; e.burst--; sfx('heavyShot', { vol: 0.85 }); eFire(scr[0], scr[1] + 10, bm.a, HEAVY(), 4); } }
      if (!(bm.red > 0) && shot(e.cd <= 0)) { e.cd = tier() === 3 ? 1.5 : 1.8; sfx('enemyFire'); for (const o of fan([-0.22, 0, 0.22])) eFire(scr[0], scr[1] + 10, ang() + o, 135, 1); }
    }
    if (e.hp < e.max * 0.5 && rnd() < dt * 14) { smoke(e.x + R(-5, 5), e.y + 3, e.z, 0.8); if (e.hp < e.max * 0.25) fire(e.x + R(-4, 4), e.y + 4, e.z, 0.9); }
    return true;
  }
  return false;
}
// ---- the road train ----
function spawnTrain() {
  game.spawned++;
  const c = n => ({ hp: hpOf(n), hp0: hpOf(n) });
  const e = { type: 'B', kind: 'B', water: true, train: true, x: 0, y: 3.4, z: camZ + 92, rel: 92, vrel: -14, hp: hpOf(160) + hpOf(165) + hpOf(210), max: hpOf(160) + hpOf(165) + hpOf(210), vs: 0.5, model: makeModel(T_TRAIN), yaw: Math.PI, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [26, 60], wvx: 0, wvz: 0, smT: 0, rs: 1,
    parts: { 5: c(160), 6: c(165), 7: c(210) }, phase: 1, car: 5, gunCd: 1.4, coreCd: 1.6, osc: 0, amp: 2, ta: 0 };
  enemies.push(e); game.boss = e; sfx('bossAppear');
}
function trainBoxes(e) {
  const out = {}, q = entQ(e);
  for (const tag of [5, 6, 7]) { if (e.parts[tag].dead) continue; const c = TRAIN[tag], m = qrot(q, [0, 4 * e.vs, c.z * e.vs]), s = toScreen(e.x + m[0], e.y + m[1], e.z + m[2]), hw = (c.w + 1) * e.vs * PXU, hh = c.l * e.vs * PXU * SE + 5; out[tag] = [s[0] - hw, s[1] - hh, s[0] + hw, s[1] + hh, e.x + m[0], e.y + m[1], e.z + m[2], 1]; }
  return out;
}
// a car breaks loose: it is thrown off the side of the road, and its guns go with it
function trainBreak(e, tag) {
  const p = e.parts[tag]; if (!p || p.dead) return;
  const b = (e.boxes || trainBoxes(e))[tag]; p.dead = true; const vox = e.model.filter(v => v.alive && v.tag === tag), q = entQ(e), vs = e.vs, c = TRAIN[tag], side = e.x > 0 ? 1 : -1;
  if (b) { for (let k = 0; k < 3; k++) explode(b[4] + R(-4, 4), b[5] + 1, b[6] + R(-5, 5), 1.8); shake(0.35, 4); sfx('bossPart');
    const cl = [0, 4 * vs, c.z * vs];
    chunks.push({ o: vox.map(v => [v.x * vs - cl[0], v.y * vs - cl[1], v.z * vs - cl[2], darken(v.c, v.dmg)]), x: b[4], y: b[5], z: b[6], q: [...q], vs, mass: 120, vx: side * 13, vy: 7, vz: e.wvz - 9, w: [R(-1.5, 1.5), R(-1, 1), -side * R(2.2, 3)], g: 20, smoke: true, fire: true, sm: 0, core: true });
    const mul = quickMul(time - (e.carT || e.onT || time), FAST.part + p.hp0 * 0.03); addScore(PTS_PART * 2 * mul); popScore({ scr: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }, PTS_PART * 2 * mul, mul); }
  for (const v of vox) v.alive = false;
  game.log.bossParts.push([+time.toFixed(2), tag]); e.flash = 0.1; e.carT = time; e.hp -= Math.max(0, p.hp); p.hp = 0;
  e.hp = Math.max(1, [5, 6, 7].reduce((n, t) => n + (e.parts[t].dead ? 0 : e.parts[t].hp), 0));
  e.car = tag + 1; e.phase = e.car - 4; e.gunCd = 1.1; e.coreCd = 1.5;
}
function trainUpdate(e, dt) {
  if (e.state === 0) {
    // it keeps its present last car at the same place on the screen, so it drops back a car's length as one comes off
    const cz = TRAIN[Math.min(7, e.car)].z * e.vs, target = relOfScreenYAt(e.car === 5 ? 104 : e.car === 6 ? 92 : 78, e.y) + cz;
    if (e.t > BOSS_FLEE) { e.vrel = Math.min(26, e.vrel + 16 * dt); e.fleeing = true; } else e.vrel = clamp((target - e.rel) * 1.2, -14, 14);
    e.osc += (e.phase >= 3 ? 0.75 : e.phase === 2 ? 0.55 : 0.42) * dt; e.amp += ((e.phase >= 3 ? 8 : 6) - e.amp) * Math.min(1, dt);
    const x1 = Math.sin(e.osc) * e.amp; e.x += clamp((x1 - e.x) / Math.max(dt, 1e-4), -12, 12) * dt; e.yaw = Math.PI - Math.cos(e.osc) * 0.05 * (e.phase >= 3 ? 2 : 1);
  } else { e.vrel += (-5 - e.vrel) * Math.min(1, dt); e.yaw += dt * 0.25; }
  e.rel += e.vrel * dt; e.z = camZ + e.rel; e.boxes = trainBoxes(e);
  e.smT -= dt;
  if (e.smT <= 0) { e.smT = 0.1; const p = e.parts[Math.min(7, e.car)], b = e.boxes[Math.min(7, e.car)]; if (b) { const f = p.hp / p.hp0; if (f < 0.6) smoke(b[4] + R(-5, 5), b[5] + 2, b[6] + R(-6, 6), 0.9, true); if (f < 0.3) fire(b[4] + R(-5, 5), b[5] + 2, b[6] + R(-6, 6), 1); } }
  if (e.state === 1) {
    e.dieT += dt; e.popT -= dt;
    if (e.popT <= 0) { e.popT = R(0.05, 0.1); const alive = e.model.filter(v => v.alive); if (alive.length) { const q = entQ(e), v = alive[Math.floor(rnd() * alive.length)], p = voxWorld(e, v, q, q); explode(p[0], p[1], p[2], R(0.6, 1.0)); sfx('bossChain'); chip(e, p[0], p[1] - e.vs, p[2], 2); } }
    if (e.dieT > 2.4) { const b = e.boxes[7]; e.dead = true; explode(b ? b[4] : e.x, e.y + 2, b ? b[6] : e.z, 3.5); fracture(e, 10, 8, true); shake(0.6, 5); sfx('bossKill'); }
    return;
  }
  const last = e.boxes[e.car]; if (!last || e.fleeing) return;
  const mx = (last[0] + last[2]) / 2, my = (last[1] + last[3]) / 2; if (my < 14) return;
  const ang = (x, y) => Math.atan2(player.sy - y, player.sx - x); fireSrc = e;
  e.gunCd -= dt * DIFF.rate; e.coreCd -= dt * DIFF.rate;
  if (e.phase === 1) { // missiles from the tubes, a pair at a time; between them a three-way from the stern
    if (e.coreCd <= 0) { e.coreCd = 2.4; for (const g of [-1, 1]) fireMissile(last[4] + g * 4, e.y + 5, last[6] - camZ, Math.PI / 2 + g * -0.9, e); fireSrc = e; }
    if (e.gunCd <= 0) { e.gunCd = 1.2; const a = ang(mx, last[3] - 4); for (const o of fan([-0.2, 0, 0.2])) eFire(mx, last[3] - 4, a + o, 150, 1); }
  } else if (e.phase === 2) { // rows of shells across the road, with a gap that steps to one side; aimed shells through the gap
    if (e.coreCd <= 0) {
      e.coreCd = 1.15; sfx('ringFire'); const N = 9; if (e.gap === undefined) { e.gap = 4; e.gd = 1; } e.gap += e.gd; if (e.gap >= 7 || e.gap <= 1) e.gd = -e.gd; else if (rnd() < 0.25) e.gd = -e.gd;
      for (let k = 0; k < N; k++) { if (k === e.gap || k === e.gap + (e.gap < 4 ? 1 : -1)) continue; const gx = 16 + k * 26, vx = (gx - mx) / 1.9, vy = 108; eFire(mx, last[3] - 6, Math.atan2(vy, vx), Math.hypot(vx, vy), 2); }
    }
    if (e.gunCd <= 0) { e.gunCd = 1.9; for (const sp of [140, 165]) eFire(mx, my, ang(mx, my), sp, 1); }
  } else { // the turret turns: streams that sweep over the player and back; a ring now and then
    if (e.gunCd <= 0) { e.gunCd = 0.13; e.ta += 0.13; const a = ang(mx, my) + Math.sin(e.ta * 1.5) * 0.95; for (const o of [-0.5, 0.5]) eFire(mx, my + 8, a + o, 150, 1); if (e.ta > 3.4) { e.ta = 0; e.gunCd = 1.0; } }
    if (e.coreCd <= 0) { e.coreCd = 2.6; sfx('ringFire'); const ph = rnd() * 6.283; for (let i = 0; i < 16; i++) eFire(mx, my, ph + i * 6.283 / 16, 105, 3); }
  }
}
// a shot against the train: only the last car can be hurt; on the others it glances off
function trainShot(e, s) {
  for (const tag of [5, 6, 7]) {
    const b = (e.boxes || {})[tag]; if (!b || !(s.x > b[0] && s.x < b[2] && s.y > b[1] && s.y < b[3])) continue;
    const p = e.parts[tag], w = fromScreen(s.x, s.y, e.y + 5);
    addP(K_SPARK, w[0], e.y + 5, w[1], R(-4, 4), R(2, 6), R(-4, 4) + e.wvz, 0.2, 0.25); sfx(tag !== e.car ? 'shotBlock' : 'shotHit');
    vfx.hit(e, s.x, s.y, tag !== e.car); if (tag !== e.car) return true;
    p.hp--; e.hp--; e.flash = 0.04; if (rnd() < 0.28) chip(e, w[0], e.y + 4, w[1], 2);
    if (p.hp <= 0) { if (tag < 7) trainBreak(e, tag); else if (e.state === 0) { e.hp = 0; game.log.bossParts.push([+time.toFixed(2), tag]); killEnemy(e); } }
    return true;
  }
  return false;
}
// ---- the frozen land ----
// Ice (terrain type 9) breaks under what falls and blows up; what stands on a hole sinks, at full points. The player's shots do not break it
let iceOn = true; // tests leave the ice whole
function breakIce(x, z, r, quiet) {
  if (!iceOn) return 0; let n = 0;
  for (let iz = Math.floor(z - r - 1); iz <= Math.ceil(z + r + 1); iz++) for (let ix = Math.floor(x - r - 1); ix <= Math.ceil(x + r + 1); ix++) {
    const cx = ix + 0.5, cz = iz + 0.5, d = Math.hypot(cx - x, cz - z); if (d > r + 1) continue;
    const i = cellRef(cx, cz); if (i < 0) continue; const q = cellRef.s; if (q.type[i] !== 9) continue;
    if (d < r * 0.8 || d < r && hash(ix * 7, iz * 5) > 0.3) { q.type[i] = 3; q.h[i] = 0.45; q.sc[i] = 0; q.em[i] = 0; q.col[i * 3] = LOOK.waterC[0]; q.col[i * 3 + 1] = LOOK.waterC[1]; q.col[i * 3 + 2] = LOOK.waterC[2]; n++; }
    else { q.h[i] = 1.15; q.sc[i] *= 0.4; q.col[i * 3] = 0.55; q.col[i * 3 + 1] = 0.64; q.col[i * 3 + 2] = 0.7; } // the pushed-up rim
  }
  if (n > 8 && !quiet) { vfx.water(x, z, Math.min(80, n), false); sfx('splash'); }
  return n;
}
// a large break runs out from its middle, so that the eye can follow it: cracks first (drawn), then the ice falls in, ring after ring
const iceWaves = [], WAVE_CRACK = 0.3, WAVE_SPEED = 20, AMMO_R = 20;
const sinkBy = []; // the breaks of the last seconds: what sinks in one counts with it
function iceWave(x, z, r, chain = { n: 0 }) { if (iceOn) { iceWaves.push({ x, z, r, t: 0, at: 0 }); sinkBy.push({ x, z, r, t: time, chain }); if (sinkBy.length > 12) sinkBy.shift(); } }
function updateIce(dt) {
  for (let i = iceWaves.length - 1; i >= 0; i--) {
    const w = iceWaves[i]; w.t += dt; const now = Math.min(w.r, (w.t - WAVE_CRACK) * WAVE_SPEED);
    if (now > 1.5 && now - w.at > 0.75 || now >= w.r && w.at < w.r) { const n = breakIce(w.x, w.z, now, true); w.at = now; if (n) { sfx('chunkLand', { vol: 0.45 }); vfx.slabs(w.x, w.z, now); } }
    if (w.at >= w.r) { breakIce(w.x, w.z, w.r * 1.02, true); sfx('splash'); iceWaves.splice(i, 1); }
  }
}
function sinkEnemy(e) { // the ice has gone from under it: it tips over and goes down; it is out of the fight, and scored, from the first moment
  const by = sinkBy.find(b => time - b.t < 3.5 && Math.hypot(e.x - b.x, e.z - b.z) < b.r + 2.5); if (by) e.bonus = CHAIN[Math.min(3, by.chain.n++)];
  e.scored = true; scoreKill(e); e.sunkT = 0; e.warn = false; e.sdir = [R(-1, 1), R(0.5, 1) * (rnd() < 0.5 ? -1 : 1)]; game.log.sunk.push([+time.toFixed(2), e.kind]); splash(e.x, 0.5, e.z, 10, false); sfx('explodeSmall', { vol: 0.5 });
  if (e.kind === 'ammo') { explode(e.x, e.y + 1, e.z, 2.2); sfx('explodeLarge'); shake(0.25, 3); iceWave(e.x, e.z, AMMO_R, by ? by.chain : undefined); } // caught by another break, its ammunition goes up too
}
const SINK_T = 1.25;
function sinkUpdate(e, dt) {
  const a = e.sunkT; e.sunkT += dt; e.y -= dt * (0.5 + e.sunkT * 2.4); e.pitch += e.sdir[1] * dt * 0.75; e.roll += e.sdir[0] * dt * 0.6; if (e.type === 'a') { e.rel -= scrollV * dt; e.z = camZ + e.rel; }
  if (Math.floor(a / 0.22) !== Math.floor(e.sunkT / 0.22)) vfx.ring(e.x, e.z, 3.2, 0.9, 1);
  if (rnd() < dt * 16) addP(K_SPLASH, e.x + R(-2.5, 2.5), 0.6, e.z + R(-3, 3), R(-1, 1), R(1.5, 4), R(-1, 1), R(0.3, 0.6), R(0.25, 0.45), hex('#b8c8d0'));
  if (e.sunkT >= SINK_T) { e.dead = true; splash(e.x, 0.5, e.z, 50, e.kind === 'ammo'); }
  e.scr = toScreen(e.x, e.y + 0.4, e.z);
}
const wetUnder = e => LV.ice && e.state === 0 && !e.dead && e.sunkT === undefined && typeAt(e.x, e.z) === 3;
// sledges in front of an ammunition sledge: straight from below it is behind them; they drift after the player's column together
// the nearest x to a wanted one with no open water around it
function dryX(x, z) { for (let d = 0; d < 30; d++) for (const sg of [1, -1]) { const q = x + sg * d; if (Math.abs(q) < 26 && [[-4, -5], [4, -5], [-4, 5], [4, 5], [0, 0]].every(([a, b]) => typeAt(q + a, z + b) !== 3) && !enemies.some(o => !o.dead && o.type === 't' && Math.abs(o.x - q) < 8 && Math.abs(o.z - z) < 8.6)) return q; } return null; }
function spawnSleds(list, ammo) {
  const z = camZ + 52, ax = dryX(ammo[0], z + ammo[1]); if (ax === null) return;
  const A = fixedGun('ammo', T_AMMO, ax, z + ammo[1], { hp: 9, hb: [13, 13], static: false });
  for (const [x0, dz] of list) { const x = dryX(x0 + ax, z + dz); if (x === null) continue; const e = fixedGun('sled', T_SLED, x, z + dz, { hp: 30, hb: [13, 14], static: false, fireCd: R(1.0, 1.7), lead: A }); e.ox = x - ax; e.oz = dz - ammo[1]; }
}
function sledUpdate(e, dt, pw) {
  e.x0 = e.x0 === undefined ? e.x : e.x0; let gx, gz;
  const L0 = e.lead && !e.lead.dead ? e.lead : null;
  if (L0) { const k = 1 - 0.1 * clamp(e.t / 5, 0, 1); gx = L0.x + e.ox * k; gz = L0.z + e.oz * k; } else { gx = clamp(pw[0], e.x0 - 8, e.x0 + 8); gz = e.z - 3; }
  const sp = L0 ? 4 : 2.2; let vx = clamp((gx - e.x) * 1.2, -sp, sp), vz = L0 ? clamp((gz - e.z) * 1.5, -5, 4) : -1.6;
  if (typeAt(e.x + Math.sign(vx) * 4, e.z) === 3 || Math.abs(e.x + vx * dt) > 27) vx = 0; if (typeAt(e.x, e.z + Math.sign(vz) * 5) === 3) vz = 0;
  for (const o of enemies) if (o !== e && !o.dead && o.type === 't' && !o.hidden && Math.abs(o.x - e.x) < 7.4 && Math.abs(o.z - e.z) < 8.2) { const ax = Math.abs(o.x - e.x) / 7.4 > Math.abs(o.z - e.z) / 8.2; if (ax) { if ((o.x - e.x) * vx > 0) vx = 0; } else if ((o.z - e.z) * vz > 0) vz = 0; }
  if (typeAt(e.x + vx * dt, e.z + vz * dt - 3) === 3 && vz < 0) vz = 0;
  if (iceWaves.some(w => Math.hypot(e.x - w.x, e.z - w.z) < w.r + 1)) { vx = vz = 0; e.svx2 = (e.svx2 || 0) * 0.8; } // the ice is going under it: it stops where it is
  e.svx2 = (e.svx2 || 0) + (vx - (e.svx2 || 0)) * Math.min(1, dt * 3); if (typeAt(e.x + e.svx2 * dt, e.z) === 3 && typeAt(e.x, e.z) !== 3) e.svx2 = 0; e.x += e.svx2 * dt; if (!(typeAt(e.x, e.z + vz * dt) === 3 && typeAt(e.x, e.z) !== 3)) e.z += vz * dt; const want = Math.atan2(-e.svx2, 4); const dy = clamp(want - e.yaw, -1.5 * dt, 1.5 * dt); e.yaw += dy; e.tyaw -= dy;
}
// a submarine: its ring of cracks shows for SUB_TELL (nothing is hidden any more from then on), then it breaks up through the ice; it goes down again after a while
const SUB_TELL = 1.1;
const spawnSub = list => list.forEach(([x, dz]) => fixedGun('sub', T_SUB, x, camZ + 50 + dz, { hp: 44, hb: [12, 24], hidden: true, cd: 0.7, yaw: 0.2 }));
function subUpdate(e, dt) {
  const s = e.scr; if (!s) return;
  if (e.hidden) { if (s[1] > 58) { e.crack = (e.crack || 0) + dt; if (e.crack >= SUB_TELL) { e.hidden = false; e.up = 0; e.onT = time; breakIce(e.x, e.z, 6.2); splash(e.x, 0.5, e.z, 60, false); shake(0.15, 2); } } return; }
  e.up += dt; e.cd -= dt * DIFF.rate; if (e.up > 7) { e.sink = (e.sink || 0) + dt; if (e.sink > 1.2) { e.dead = true; e.escaped = true; } return; }
  if (e.up > 0.5 && e.cd <= 0 && s[1] < H * 0.75 && inX(s[0])) { e.cd = 1.9; fireSrc = e; sfx('enemyFire'); const a = Math.atan2(player.sy - s[1], player.sx - s[0]); const n = tier() === 1 ? 1 : 2; if ((e.fm = (e.fm || 0) + 1) % 2) for (const o of fanK(n, 0.2)) eFire(s[0], s[1], a + o, n === 1 ? 120 : 145, 1); else for (const sp of n === 1 ? [125] : [130, 155, 180]) eFire(s[0], s[1], a, sp, 2); }
}
// the ammunition goes up: the ice within AMMO_R breaks, ring after ring; on land what is near is hurt
function ammoDeath(e) {
  explode(e.x, e.y + 1, e.z, 2.4); sfx('explodeLarge'); shake(0.3, 3); emitters.push({ x: e.x, y: e.y + 0.8, z: e.z, t: R(4, 6), fire: true, s: 1 });
  const ice = typeAt(e.x, e.z) === 9; if (ice) { breakIce(e.x, e.z, 2.6); iceWave(e.x, e.z, AMMO_R); return; } { crater(e.x, e.z, 3, 0.35); igniteNear(e.x, e.z, 5); }
  for (const o of enemies) if (o !== e && !o.dead && o.state === 0 && o.type === 't' && !o.hidden && Math.hypot(o.x - e.x, o.z - e.z) < 10 && !(wetUnder(o) && o.kind !== 'sub')) { o.hp -= 22; o.flash = 0.1; if (o.hp <= 0) killEnemy(o); }
}
function spawnSki(xs) { xs.forEach((x, i) => airEnemy('ski', T_SKI, { hp: 9, x, rel: 64 + (i % 2) * 5, vrel: -16, hb: [14, 13], phase: 0 })); }
function spawnGlide(list) { for (const [x, y] of list) airEnemy('glide', T_GLIDE, { hp: 10, x: clamp(x * 0.6, -22, 22), gx: x, hy: y, rel: 64, vrel: -14, hb: [15, 13], phase: 0 }); }
function spawnLink(x, w = 11) { const o = s => ({ hp: 11, x: x + s * w, rel: 64, vrel: -13, cx: x, w, sg: s, hb: [11, 11], cd: 1.4 + (s > 0 ? 0.9 : 0) }), a = airEnemy('link', T_LINK, o(-1)), b = airEnemy('link', T_LINK, o(1)); a.mate = b; b.mate = a; }
function spawnLance(xs) { xs.forEach((x, i) => timers.push({ t: i * 0.45, fn: () => airEnemy('lance', T_LANCE, { hp: 8, x, rel: 64, vrel: -26, hb: [9, 13], phase: 0 }) })); }
function spawnSwift(n, side, y = 150) { for (let i = 0; i < n; i++) timers.push({ t: i * 0.28, fn: () => airEnemy('swift', T_SWIFT, { hp: 4, x: side < 0 ? outX(-46) : outX(40), rel: relOfScreenY(y), vx: -side * 30, vrel: -3, side, hb: [9, 9], cd: 99 }) }); }
function spawnTilt(side) { airEnemy('tilt', T_TILT, { hp: 125, x: outX(side * 54), rel: relOfScreenY(40), hy: 60, side, hb: [33, 20], cd: 1.2 }); }
// shots and bodies of the pairs' wires: the wire between two living discs
const wires = () => enemies.filter(e => e.kind === 'link' && e.sg < 0 && !e.dead && e.mate && !e.mate.dead && e.scr && e.mate.scr).map(e => [e.scr[0], e.scr[1], e.mate.scr[0], e.mate.scr[1], e]);
function segDist(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - x0 - dx * t, py - y0 - dy * t); }
function snowAir(e, dt, pw, shot, ang) {
  const scr = e.scr, sink = () => { if (e.low && wetUnder(e)) { sinkEnemy(e); return true; } return false; };
  if (e.kind === 'ski') {
    if (e.phase === 0) { // comes down
      const sy = scr ? scr[1] : -20, f = clamp((sy + 5) / 60, 0, 1); e.y = AIR_Y + (groundH(e.x, e.z) + 0.6 - AIR_Y) * f * f * (3 - 2 * f); e.vrel += (-17 - e.vrel) * Math.min(1, dt); e.vx += (clamp((pw[0] - e.x) * 0.5, -7, 7) - e.vx) * Math.min(1, dt * 2); e.low = false;
      const clear = typeAt(e.x, e.z - 7) !== 3 && typeAt(e.x, e.z - 13) !== 3 && !enemies.some(o => o !== e && !o.dead && (o.type === 't' || o.low) && Math.abs(o.x - e.x) < 8.5 && o.z < e.z + 8 && o.z > e.z - 26);
      if (f > 0.55 && !clear) { e.phase = 2; e.pt = 0; } else if (f >= 1) { { e.phase = 1; e.pt = 0; e.low = true; e.k = 0; } } }
    else if (e.phase === 1) { // slides, firing straight ahead
      e.pt += dt; e.y = groundH(e.x, e.z) + 0.6; e.vrel += (-15 - e.vrel) * Math.min(1, dt * 2); e.vx += (0 - e.vx) * Math.min(1, dt * 1.5); if (sink()) return true;
      if (rnd() < dt * 10) addP(K_SPLASH, e.x + R(-2, 2), e.y, e.z + 3, R(-1, 1), R(0.6, 1.8), R(0, 2), R(0.3, 0.5), R(0.25, 0.4), [0.75, 0.8, 0.86]);
      if (e.pt > 0.35 && e.k < 4 && shot(e.pt > 0.35 + e.k * 0.34)) { e.k++; for (const o of [-9, 9]) eFire(scr[0] + o, scr[1] + 8, Math.PI / 2, 150, 0); }
      if (e.pt > 2.1 || typeAt(e.x, e.z - 5) === 3 || enemies.some(o => o !== e && !o.dead && (o.type === 't' || o.low) && Math.abs(o.x - e.x) < 8 && Math.abs(o.z - e.z + 3) < 9)) { e.phase = 2; e.y0 = e.y; e.pt = 0; } }
    else { e.pt = (e.pt || 0) + dt; const f = clamp(e.pt / 1.0, 0, 1), y0 = e.y0 === undefined ? (e.y0 = e.y) : e.y0; e.y = y0 + (AIR_Y - y0) * f * f * (3 - 2 * f); e.low = false; e.vrel += (-34 - e.vrel) * Math.min(1, dt * 1.6); e.vx += (clamp((pw[0] - e.x) * 0.5, -8, 8) - e.vx) * Math.min(1, dt * 2); }
    e.x += e.vx * dt; e.rel += e.vrel * dt; e.roll = e.phase === 1 ? 0 : clamp(-e.vx * 0.05, -0.5, 0.5); return true;
  }
  if (e.kind === 'glide') {
    if (e.phase === 0) { const sy = scr ? scr[1] : -20, f = clamp((sy + 5) / (e.hy + 5), 0, 1); e.y = AIR_Y + (groundH(e.x, e.z) + 0.6 - AIR_Y) * f * f; e.low = false; e.vrel += (-19 + 8 * f - e.vrel) * Math.min(1, dt * 1.5); if (f > 0.85 && typeAt(e.x, e.z) === 3) e.hy += 70 * dt; e.vx += (clamp((e.gx - e.x) * 0.9, -9, 9) - e.vx) * Math.min(1, dt * 1.6); e.x += e.vx * dt; e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.05, -0.5, 0.5); if (f >= 1) { e.phase = 1; e.pt = 0; e.cd = 0.9; e.low = true; } }
    else { e.pt += dt; e.low = true; e.vrel += (-scrollV - e.vrel) * Math.min(1, dt * 4); e.rel += e.vrel * dt; e.y = groundH(e.x, e.z) + 0.6; e.roll *= 1 - Math.min(1, dt * 4); if (sink()) return true; e.warn = e.cd < 0.45; if (shot(e.cd <= 0 && e.pt > 0.9)) { e.cd = tier() === 1 ? 2.0 : 1.6; for (const o of fan([-0.22, 0, 0.22])) eFire(scr[0], scr[1] + 6, ang() + o, 145, 1); } }
    return true;
  }
  if (e.kind === 'link') {
    const m = e.mate && !e.mate.dead;
    if (m) { // the pair: the wire widens and narrows, tilts, and drifts after the player
      e.cx += clamp(pw[0] - e.cx, -4 * dt, 4 * dt); const k = e.w * (1 + 0.28 * Math.sin(e.t * 0.9)), tl = Math.sin(e.t * 1.25) * 0.5; const gx = clamp(e.cx, -18, 18) + e.sg * k * Math.cos(tl); e.x += clamp((gx - e.x) * 3, -16, 16) * dt; const sw = e.sg * k * Math.sin(tl); e.vrel = -11.5 + (sw - (e.sw || 0)) / Math.max(dt, 1e-4); e.sw = sw; }
    else { e.vrel += (-30 - e.vrel) * Math.min(1, dt * 2); e.vx += (clamp((pw[0] - e.x) * 0.8, -10, 10) - e.vx) * Math.min(1, dt * 2); e.x += e.vx * dt; }
    e.yaw += dt * 3; e.rel += e.vrel * dt; if (shot(e.cd <= 0)) { e.cd = 2.6; one(), eFire(scr[0], scr[1], ang(), 140, 0); } return true;
  }
  if (e.kind === 'lance') {
    if (e.phase === 0) { if (scr && scr[1] > 4) e.vrel += (clamp((relOfScreenY(40) - e.rel) * 2.2, -26, 4) - e.vrel) * Math.min(1, dt * 4); if (scr && scr[1] > 26) { e.x += clamp(pw[0] - e.x, -9 * dt, 9 * dt); e.ht = (e.ht || 0) + dt; if (e.ht > 0.35) { e.phase = 1; e.pt = 0; } } }
    else if (e.phase === 1) { e.pt += dt; e.warn = true; e.vrel += (0 - e.vrel) * Math.min(1, dt * 5); if (e.pt > 0.7) { e.phase = 2; e.warn = false; e.vrel = -10; e.k = 0; sfx('enemyFire', { vol: 0.6 }); } }
    else { e.vrel = Math.max(-100, e.vrel - 230 * dt); if (scr && e.k < (tier() === 1 ? 2 : 3) && scr[1] > 90 + e.k * 55 && shot(true)) { e.k++; for (const a of [0.35, Math.PI - 0.35]) eFire(scr[0], scr[1], a, 110, 0); } }
    e.rel += e.vrel * dt; return true;
  }
  if (e.kind === 'swift') {
    e.vx += (0 - e.vx) * Math.min(1, dt * 1.3); e.vrel += ((e.t < 1.5 ? 12 : 34) - e.vrel) * Math.min(1, dt * 1.2); e.x += e.vx * dt; e.rel += e.vrel * dt; e.yaw = Math.atan2(-e.vx, -e.vrel); e.roll = -e.side * 0.5 * clamp(1 - e.t, 0, 1);
    if (!e.shot1 && e.t > 0.8 && scr && scr[1] < player.sy - 24 && shot(true)) { e.shot1 = true; one(), eFire(scr[0], scr[1] + 4, ang(), 140, 0); } return true;
  }
  if (e.kind === 'tilt') { // from one side to the other, twice: rows of shells straight down with a gap, and aimed pairs
    const out = e.t > 13, leg = Math.floor(e.t / 3.4), tx = out ? e.side * 80 : e.side * (leg % 2 ? -13 : 13), ty = relOfScreenY(out ? 30 : e.hy + Math.sin(e.t * 1.4) * 5);
    e.vx += (clamp((tx - e.x) * 1.1, -15, 15) - e.vx) * Math.min(1, dt * 2.2); e.x += e.vx * dt; e.rel += clamp((ty - e.rel) * 1.2, -12, 12) * dt; e.roll = clamp(-e.vx * 0.025, -0.35, 0.35);
    if (e.row > 0) { e.rt -= dt; if (e.rt <= 0 && scr) { e.warn = false; e.row = 0; sfx('ringFire'); const n = 8, g = e.gap; for (let k = 0; k < n; k++) if (k !== g && k !== g + 1 && (!SIDE || inX(scr[0] - 66 + k * 19, 2))) eFire(scr[0] - 66 + k * 19, scr[1] + 12, Math.PI / 2, 125, 1); e.cd = 0.9; } }
    else if (shot(e.cd <= 0 && !out)) { if ((e.fm = (e.fm || 0) + 1) % 2) { e.row = 1; e.rt = 0.5; e.warn = true; e.gap = clamp(Math.round((player.sx - scr[0] + 66) / 19) + (rnd() < 0.5 ? -2 : 1), 0, 6); } else { e.cd = 1.25; for (const o of [-26, 26]) for (const sp of tier() === 3 ? [145, 168] : [150]) eFire(scr[0] + o, scr[1] + 8, Math.atan2(player.sy - scr[1] - 8, player.sx - scr[0] - o), sp, 0); } }
    if (e.hp < e.max * 0.5 && rnd() < dt * 14) smoke(e.x + R(-3, 3), e.y + 2, e.z + R(-4, 4), 0.7); return true;
  }
  return false;
}
// ---- the walker ----
const GAIT = 2.4, LEG_PH = { 5: 0, 8: 0.25, 6: 0.5, 7: 0.75 };
function spawnWalker() {
  game.spawned++; const P = () => ({ hp: hpOf(75), hp0: hpOf(75) });
  const e = { type: 'B', kind: 'B', water: true, walker: true, x: 0, y: 1.0, z: camZ + 84, rel: 84, vrel: -14, hp: hpOf(400), max: hpOf(400), vs: 0.5, model: makeModel(T_WALKER), yaw: Math.PI, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [36, 30], wvx: 0, wvz: 0, smT: 0, rs: 1,
    parts: { 5: P(), 6: P(), 7: P(), 8: P() }, leg: { 5: { y: 0, z: 0 }, 6: { y: 0, z: 0 }, 7: { y: 0, z: 0 }, 8: { y: 0, z: 0 } }, phase: 1, gunCd: 1.5, coreCd: 2, osc: 0, open: false, legDmg: hpOf(60), gait: 0, wx: 0, stuck: false };
  enemies.push(e); game.boss = e; sfx('bossAppear');
}
function walkerUpdate(e, dt) {
  const P = e.parts, broken = [5, 6, 7, 8].filter(t => P[t].dead), n = broken.length;
  if (e.state === 0) {
    // on three legs it still walks, limping; on two it cannot: it stays where it is on the ice, and the scroll stops with it (left behind when the time is up)
    if (n >= 2 && e.scr && e.scr[1] > 60) e.stuck = true;
    if (e.t > BOSS_FLEE) e.fleeing = true;
    if (e.stuck) { e.vrel = e.fleeing ? -scrollV : e.vrel * (1 - Math.min(1, dt * 3)); e.wx *= 1 - Math.min(1, dt * 3); }
    else { e.vrel = e.fleeing ? Math.min(26, e.vrel + 16 * dt) : clamp((relOfScreenYAt(98, e.y + 6) - e.rel) * 1.2, -14, 14); e.osc += dt * (n ? 0.4 : 0.5); e.wx = clamp((Math.sin(e.osc) * 15 - e.x) / dt, -8, 8); }
    e.x += e.wx * dt;
    // it leans towards the legs that are gone, and kneels when two are
    let lx = 0, lz = 0; for (const t of broken) { lx += Math.sign(WALK[t][0]); lz += Math.sign(WALK[t][1]); } const k = Math.min(1, dt * 2.5);
    e.roll += (-lx * 0.11 - e.roll) * k; e.pitch += (lz * 0.1 - e.pitch) * k; e.y += ((n >= 2 ? -1.2 : 1.0) - e.y) * k; e.open = n >= 2; e.phase = n >= 2 ? (e.hp < e.max * 0.35 ? 3 : 2) : 1;
    // the gait: each foot lifts, swings forward and comes down; down, it stays on the ice while the body passes over it
    // on two legs the rest only beat at the ice where they stand: it tries to get up
    const g0 = e.gait; e.gait += dt / GAIT * (e.stuck ? 0.75 : n ? 0.85 : 1);
    for (const t of [5, 6, 7, 8]) { const f = ((e.gait + LEG_PH[t]) % 1 + 1) % 1, f0 = ((g0 + LEG_PH[t]) % 1 + 1) % 1, L0 = e.leg[t]; if (e.stuck) { L0.z *= 1 - k; L0.y = f < 0.35 ? Math.sin(f / 0.35 * Math.PI) * 1.8 : 0; } else if (f < 0.35) { const q = f / 0.35; L0.y = Math.sin(q * Math.PI) * 2.2; L0.z = (3 - 6 * q); } else { L0.y = 0; L0.z = -3 + 6 * (f - 0.35) / 0.65; } if (f0 < 0.35 && f >= 0.35 && !P[t].dead) e.stomp = t; }
  } else { e.vrel = -scrollV; e.roll += dt * 0.12; e.y -= dt * 0.5; }
  e.rel += e.vrel * dt; e.z = camZ + e.rel; e.boxes = bossPartBoxes(e);
  e.smT -= dt; if (e.smT <= 0) { e.smT = 0.09; for (const t of broken) { const c = WALK[t], p = qrot(entQ(e), [c[0] * 0.3, 5, c[1] * 0.3]); smoke(e.x + p[0], e.y + p[1], e.z + p[2], 0.7, true); if (n > 2) fire(e.x + p[0], e.y + p[1], e.z + p[2], 0.8); } }
  if (e.state === 1) {
    e.dieT += dt; e.popT -= dt;
    if (e.popT <= 0) { e.popT = R(0.05, 0.1); const alive = e.model.filter(v => v.alive); if (alive.length) { const q = entQ(e), v = alive[Math.floor(rnd() * alive.length)], p = voxWorld(e, v, q, q); explode(p[0], p[1], p[2], R(0.6, 1.0)); sfx('bossChain'); chip(e, p[0], p[1] - e.vs, p[2], 2); } }
    if (e.dieT > 2.4) { e.dead = true; explode(e.x, e.y + 5, e.z, 3.5); fracture(e, 12, 8, true); breakIce(e.x, e.z, 15); for (const a of [0, 2, 4]) splash(e.x + Math.cos(a) * 7, 0.6, e.z + Math.sin(a) * 7, 50, true); shake(0.6, 5); sfx('bossKill'); }
    return;
  }
  if (!e.scr || e.scr[1] < 10 || e.fleeing && (!e.stuck || e.scr[1] > H * 0.7)) return;
  const ang = (x, y) => Math.atan2(player.sy - y, player.sx - x), mid = t => { const b = e.boxes[t]; return b ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : null; }; fireSrc = e;
  if (e.stomp) { const t = e.stomp, m = mid(t), q = qrot(entQ(e), [WALK[t][0] * 0.5, 0, WALK[t][1] * 0.5]); e.stomp = 0; if (m && m[1] > 0) { sfx('chunkLand', { vol: 0.6 }); shake(0.08, 1); vfx.puff(e.x + q[0], e.z + q[2], 3, 10); crackFrom(e, e.x + q[0], e.z + q[2], m[0] < (mid(9) || e.scr)[0] ? -1 : 1); } }
  const m9 = mid(9) || e.scr; e.gunCd -= dt * DIFF.rate; e.coreCd -= dt * DIFF.rate;
  // walking: the two bow guns fire straight down, a fence under the body between its left legs and its right ones
  if (!e.open) { if (e.gunCd <= 0) { if (!(e.gk > 0)) { e.gk = 9; sfx('burstFire'); } e.gk--; e.gunCd = e.gk ? 0.1 : 1.1; for (const o of [-18, 18]) eFire(m9[0] + o, m9[1] + 14, Math.PI / 2, 170, 1); } return; }
  // kneeling: the open core throws its fire up; it rains down from one side of the screen to the other, then back
  if (e.coreCd <= 0) {
    if (!(e.fk > 0)) { e.fk = 9; e.fs = -(e.fs || 1); e.fo = R(0, 26); sfx('burstFire'); } e.fk--; const i = 8 - e.fk, two = e.phase === 3;
    const toss = (tx, up, g) => { const vy = -Math.sqrt(2 * g * up), T = 2.15, n = ebullets.length; eFire(m9[0], m9[1], Math.atan2(vy, (tx - m9[0]) / T), Math.hypot(vy, (tx - m9[0]) / T), 1); ebullets[n].g = g; };
    const at = k => (e.fs > 0 ? 4 : 236) + e.fs * (k * 26 + e.fo * 0.5); toss(at(i), 74, 130); if (two) toss(240 - at(i), 92, 130);
    e.coreCd = e.fk ? 0.11 : two ? 0.9 : 1.1;
  }
}
// a stamp sends a crack through the ice, past the ship on one side; a moment later it bursts, and throws shards level to both sides.
// One of the rows is at the height the ship was. Nothing comes out of open water, nor right beside the ship
const cracks = [], CRACK_RUN = 0.35, CRACK_T = 0.8;
function crackFrom(e, x, z, side) {
  const p = []; let k0 = 0;
  for (let sy = player.sy; sy > 0; sy -= 56) k0++;
  const foot = toScreen(x, 1, z), vs = scrollV * SE * PXU, to = [clamp(player.sx + side * R(40, 62), 10 - SIDE, W - 10 + SIDE), player.sy];
  for (let sy = player.sy - (k0 + 1) * 56; sy < H - 6; sy += 56) { if (sy < foot[1] + 22) continue; const u = clamp((sy - foot[1]) / Math.max(40, to[1] - foot[1]), 0, 1.3), sx = foot[0] + (to[0] - foot[0]) * Math.min(1, u); const w = fromScreen(sx, sy - vs * CRACK_T, 1); p.push(w); }
  cracks.push({ e, x, z, p, t: 0 }); if (cracks.length > 8) cracks.shift();
}
function updateCracks(dt) {
  for (let i = cracks.length - 1; i >= 0; i--) {
    const c = cracks[i]; c.t += dt; if (c.e.state !== 0 || c.e.dead) { cracks.splice(i, 1); continue; } if (c.t < CRACK_T) continue;
    cracks.splice(i, 1); sfx('splash'); fireSrc = c.e;
    for (const [x, z] of c.p) { const q = toScreen(x, 1, z); if (typeAt(x, z) !== 9 || !inX(q[0], 4) || q[1] < 20 || q[1] > H - 4 || Math.hypot(q[0] - player.sx, q[1] - player.sy) < 28) continue; breakIce(x, z, 1.6, true); splash(x, 0.8, z, 14, false); vfx.slabs(x, z, 1.5); for (const a of [0, Math.PI]) eFire(q[0] + (a ? -4 : 4), q[1], a, 98, 3); }
  }
}
// a shot against the walker: its legs; the core once it kneels; on the rest of the hull it glances off
function walkerShot(e, s) {
  const bx = e.boxes || {};
  for (const tag of [5, 6, 7, 8]) { const b = bx[tag], p = e.parts[tag]; if (!b || p.dead || !(s.x > b[0] && s.x < b[2] && s.y > b[1] && s.y < b[3])) continue; p.hp--; e.flash = 0.04; vfx.hit(e, s.x, s.y); sfx('shotHit'); addP(K_SPARK, b[4], b[5] + 2, b[6], R(-4, 4), R(2, 6), R(-4, 4) + e.wvz, 0.2, 0.25); if (p.hp <= 0) bossPartBreak(e, tag); return true; }
  const b = bx[9]; if (b && s.x > b[0] - 4 && s.x < b[2] + 4 && s.y > b[1] && s.y < b[3]) { if (e.open) hitEnemy(e, s.x, s.y, 1); else { vfx.hit(e, s.x, s.y, true); const w = fromScreen(s.x, s.y, e.y + 7); addP(K_SPARK, w[0], e.y + 7, w[1], R(-4, 4), R(2, 6), R(-4, 4) + e.wvz, 0.2, 0.25); sfx('shotBlock'); } return true; }
  return false;
}
// ---- the desert ----
// Wind: LV.wind = [[time, strength], ...], strength in px/s2 sideways on shells (right is positive), W_RAMP from one to the next
let windV = 0, windOn = true; // tests turn the wind off
const W_RAMP = 1.5;
function windAt(t) { const w = LV.wind; let i = 0; while (i + 1 < w.length && t >= w[i + 1][0]) i++; const a = i ? w[i - 1][1] : 0, f = clamp((t - w[i][0]) / W_RAMP, 0, 1); return a + (w[i][1] - a) * f * f * (3 - 2 * f); }
// A blown well: a flame that lies downwind. It eats the enemy's shells and burns the enemy's craft in it; the ship it leaves alone
const plumes = [], PLUME_T = 5.5; let plumesOn = true;
function wellDeath(e) {
  explode(e.x, e.y + 2, e.z, 2.2); sfx('explodeLarge'); shake(0.3, 3); crater(e.x, e.z, 2.4, 0.3); emitters.push({ x: e.x, y: e.y + 0.8, z: e.z, t: PLUME_T, fire: true, s: 1.2 });
  for (const v of e.model) if (v.alive && v.y < 4) { const p = voxWorld(e, v, entQ(e), entQ(e)); wrecks.push({ x: p[0], y: p[1], z: p[2], s: e.vs, q: entQ(e), c: mix(v.c, CHAR, 0.62) }); }
  if (plumesOn) { plumes.push({ x: e.x, z: e.z, t: 0, a: windV ? plumeAim() : -Math.PI / 2, len: 0, ate: 0 }); game.log.wells = (game.log.wells || 0) + 1; }
}
const plumeAim = () => { const w = clamp(windV / 18, -1, 1); return Math.atan2(-(1 - Math.abs(w) * 0.82), w); };
const plumeW = u => 8 + 9 * u;
function updatePlumes(dt) {
  for (let i = plumes.length - 1; i >= 0; i--) {
    const p = plumes[i]; p.t += dt; const s = p.s = toScreen(p.x, 2, p.z); if (p.t > PLUME_T || s[1] > H + 30) { plumes.splice(i, 1); continue; }
    const w = clamp(Math.abs(windV) / 18, 0, 1), da = plumeAim() - p.a; p.a += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 2.2); p.len = (58 + 66 * w) * Math.min(1, p.t / 0.5) * Math.min(1, (PLUME_T - p.t) / 0.8);
    const ux = Math.cos(p.a), uy = Math.sin(p.a), near = (x, y) => { const d = clamp((x - s[0]) * ux + (y - s[1]) * uy, 0, p.len); return [Math.hypot(x - s[0] - ux * d, y - s[1] - uy * d), d / (p.len || 1)]; };
    for (let k = ebullets.length - 1; k >= 0; k--) { const b = ebullets[k], [d, u] = near(b.x, b.y); if (d < plumeW(u)) { vfx.eaten(b.x, b.y); ebullets.splice(k, 1); p.ate++; game.log.eaten = (game.log.eaten || 0) + 1; } }
    for (const e of enemies) { if (e.dead || e.state !== 0 || e.type === 'B' || e.kind === 'well' || e.hidden || !e.scr) continue; const [d, u] = near(e.scr[0], e.scr[1]); if (d > plumeW(u) + Math.min(e.hb[0], e.hb[1]) * 0.45) continue; e.hp -= 26 * dt; if ((e.sgT = (e.sgT || 0) + dt) > 0.12) { e.sgT = 0; e.flash = 0.04; } if (e.hp <= 0) { e.bonus = WELL_BONUS; killEnemy(e); game.log.burnt = (game.log.burnt || 0) + 1; } }
  }
}
function spawnWells(list) { for (const [x, dz] of list) fixedGun('well', T_WELL, x, camZ + 50 + dz, { hp: 26, hb: [14, 14] }); }
// raiders: across the screen from one side to the other
function spawnBuggies(n, dz, dir) { const z = camZ + dz; for (let i = 0; i < n; i++) timers.push({ t: i * 0.75, fn: () => fixedGun('buggy', T_BUGGY, -dir * 37, z, { hp: 12, hb: [14, 12], static: false, dir, z0: z, fireCd: R(0.7, 1.2), yaw: -dir * Math.PI / 2 }) }); }
function buggyUpdate(e, dt) {
  let v = 10.5 + Math.sin(e.t * 1.3 + e.ph) * 1.5, gz = Math.cos(e.t * 1.7 + e.ph) * 2.2 + (e.z0 - e.z) * 0.25;
  for (const o of enemies) if (o !== e && !o.dead && o.type === 't') { const ax = (o.x - e.x) * e.dir, az = e.z - o.z; if (o.kind === 'buggy') { if (ax > 0 && ax < 11 && Math.abs(az) < 8) v = Math.min(v, 8.2); } else if (ax > -8 && ax < 18 && Math.abs(az) < 10) gz = (az >= 0 ? 1 : -1) * 11; } // round what stands in the way, behind the one ahead
  e.vz = (e.vz || 0) + (clamp(gz, -11, 11) - (e.vz || 0)) * Math.min(1, dt * 5); const dz = e.vz; e.x += e.dir * v * dt; e.z += dz * dt; const y = Math.atan2(-e.dir * v, -dz), d = Math.atan2(Math.sin(y - e.yaw), Math.cos(y - e.yaw)); e.yaw += d * Math.min(1, dt * 4); e.tyaw -= d * Math.min(1, dt * 4);
  if (e.x * e.dir > 38) { e.dead = true; e.escaped = true; }
}
const upwind = side => { const w = LV.wind ? windAt(time + 2.5) : 0; return w > 2 ? -1 : w < -2 ? 1 : side; }; // -1: from the left; by the wind they will fly in
function wings(e, k, amp) { const a = Math.sin(e.t * k + (e.idx || 0)); e.leg[5].y = a * amp * 0.5; e.leg[6].y = a * amp; }
function spawnOrnis(n, y = 80, x0 = 0) { for (let i = 0; i < n; i++) { const off = i - (n - 1) / 2; airEnemy('orni', T_ORNI, { hp: 9, x: x0 + off * 8.5, gx: x0 + off * 8.5, rel: 64 + Math.abs(off) * 5, hy: y - Math.abs(off) * 9, vrel: -22, hb: [13, 11], phase: 0, idx: i, k: 0, leg: { 5: { y: 0, z: 0 }, 6: { y: 0, z: 0 } } }); } }
function spawnSails(n, y = 90, side = 1) { const sd = upwind(side); for (let i = 0; i < n; i++) timers.push({ t: i * 0.34, fn: () => airEnemy('sail', T_SAIL, { hp: 5, x: sd < 0 ? outX(-46) : outX(40), side: sd, hy: y + (i % 4) * 20, rel: relOfScreenY(y + (i % 4) * 20), hb: [11, 13], cd: R(0.6, 1.0), yaw: sd * Math.PI / 2 }) }); }
function spawnSpin(x, y = 76) { airEnemy('spin', T_SPIN, { hp: 34, x, rel: 64, hy: y, vrel: -16, hb: [14, 14], cd: 0.6, sa: R(0, 6.28), phase: 0 }); }
function spawnScis(n, y = 90) { for (let i = 0; i < n; i++) timers.push({ t: i * 0.7, fn: () => { for (const sd of [-1, 1]) airEnemy('scis', T_SCIS, { hp: 6, x: sd < 0 ? outX(-46) : outX(40), side: sd, rel: relOfScreenY(y + i * 14), hb: [12, 11], phase: 0, yaw: sd * Math.PI / 2 }); } }); }
function spawnClam(xs, y = 84) { xs.forEach((x, i) => airEnemy('clam', T_CLAM, { hp: 13, x, gx: x, rel: 64 + i * 3, hy: y + (i % 2) * 22, vrel: -18, hb: [17, 15], op: 0, ot: 1.0 + i * 0.5, vol: 0, leg: { 5: { y: 0, z: 0 }, 6: { y: 0, z: 0 } } })); }
function spawnMoth(x) { airEnemy('moth', T_MOTH, { hp: 115, x, rel: 68, vrel: -14, hb: [34, 22], cd: 1.0, beat: 0, side: 1, leg: { 5: { y: 0, z: 0 }, 6: { y: 0, z: 0 } } }); }
function desertAir(e, dt, pw, shot, ang) {
  const scr = e.scr;
  if (e.kind === 'orni') {
    wings(e, e.phase === 2 ? 5 : 11, e.phase === 2 ? 0.5 : 1.5); const ty = relOfScreenY(e.hy);
    if (e.phase === 0) { e.vrel += (clamp((ty - e.rel) * 1.6, -22, 8) - e.vrel) * Math.min(1, dt * 4); if (Math.abs(ty - e.rel) < 1.5) { e.phase = 1; e.wait = 0.25 + e.idx * 0.4; } }
    else if (e.phase === 1) { e.vrel += (clamp((ty - e.rel) * 1.6, -14, 14) - e.vrel) * Math.min(1, dt * 4); e.vx += (clamp((e.gx + Math.sin(e.t * 1.3) * 5 - e.x) * 1.2, -8, 8) - e.vx) * Math.min(1, dt * 3); e.wait -= dt * DIFF.rate; if (e.wait <= 0 && shot(true)) { e.phase = 2; e.tx = pw[0]; } }
    else if (e.phase === 2) { e.vrel += (-60 - e.vrel) * Math.min(1, dt * 2.6); e.vx += (clamp((e.tx - e.x) * 2, -16, 16) - e.vx) * Math.min(1, dt * 4); if (scr && scr[1] > Math.min(player.sy - 34, 196)) { e.phase = 3; e.k++; if (shot(true)) for (const o of fan(tier() === 1 ? [0] : [-0.2, 0.2])) eFire(scr[0], scr[1] + 6, ang() + o, 140, 0); } }
    else if (e.phase === 3) { e.vrel += (34 - e.vrel) * Math.min(1, dt * 3.2); e.vx += (clamp((e.gx - e.x) * 0.8, -10, 10) - e.vx) * Math.min(1, dt * 2); if (e.k < 2 && e.rel > ty - 4) { e.phase = 1; e.wait = 1.6; } }
    e.x += e.vx * dt; e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.05, -0.5, 0.5); e.pitch = e.phase === 2 ? 0.35 : 0; return true;
  }
  if (e.kind === 'sail') {
    e.x += -e.side * (17 + Math.abs(windV) * 0.25) * dt; e.rel = relOfScreenY(e.hy) + Math.sin(e.t * 2.2) * 1.5; e.roll = Math.sin(e.t * 3) * 0.15;
    if (shot(e.cd <= 0)) { e.cd = tier() === 1 ? 1.1 : 0.8; eFire(scr[0], scr[1] + 5, Math.PI / 2, 130, 0); } return true;
  }
  if (e.kind === 'spin') {
    const out = e.t > 12, ty = relOfScreenY(out ? -60 : e.hy); e.vrel += (clamp((ty - e.rel) * 1.3, -16, 16) - e.vrel) * Math.min(1, dt * 3); e.rel += e.vrel * dt; e.vx += (clamp(windV * 0.16 + clamp(-e.x * 0.12, -4, 4), -5, 5) - e.vx) * Math.min(1, dt); e.x += e.vx * dt; e.yaw += dt * (e.phase === 2 ? 5 : 2);
    if (e.phase === 0) { if (shot(e.cd <= 0 && !out)) { e.phase = 1; e.warn = true; e.st = 0.5; } } else if (e.phase === 1) { e.st -= dt; if (e.st <= 0) { e.phase = 2; e.warn = false; e.st = 2.6; e.k = 0; } }
    else { e.st -= dt; e.k -= dt * DIFF.rate; if (e.k <= 0 && shot(true)) { e.k = tier() === 1 ? 0.26 : 0.2; e.sa += 0.26; for (let i = 0; i < 3; i++) eFire(scr[0], scr[1], e.sa + i * 2.0944, 88, 3); } if (e.st <= 0) { e.phase = 0; e.cd = 1.4; } }
    return true;
  }
  if (e.kind === 'scis') {
    if (e.phase === 0) { const dir = -e.side, d = (pw[0] - e.x) * dir; e.vx += (dir * 24 - e.vx) * Math.min(1, dt * 4); e.vrel = -1; if (d < 2.5 || e.t > 3) { e.phase = 1; if (shot(scr[1] < player.sy - 30)) for (const o of tier() === 1 ? [0.5] : [0.36, 0.75]) eFire(scr[0], scr[1] + 5, Math.PI / 2 - dir * o, 130, 0); } }
    else { e.vx *= 1 - Math.min(1, dt * 0.6); e.vrel += (36 - e.vrel) * Math.min(1, dt * 1.8); }
    e.x += e.vx * dt; e.rel += e.vrel * dt; e.yaw = Math.atan2(-e.vx, -e.vrel); e.roll = e.phase ? e.side * 0.4 : 0; return true;
  }
  if (e.kind === 'clam') {
    const out = e.t > 13, ty = relOfScreenY(out ? -60 : e.hy); e.vrel += (clamp((ty - e.rel) * 1.3, -18, 16) - e.vrel) * Math.min(1, dt * 3); e.rel += e.vrel * dt; e.vx += (clamp((e.gx + Math.sin(e.t * 0.9) * 6 - e.x), -6, 6) - e.vx) * Math.min(1, dt * 2); e.x += e.vx * dt; e.yaw = Math.sin(e.t * 0.7) * 0.15;
    if (e.ot > 0) { if (shot(true)) e.ot -= dt * DIFF.rate; e.op = Math.max(0, e.op - dt * 3); if (e.ot <= 0) { if (out) e.ot = 9; else { e.vol = 2; e.ct = 0.5; e.hold = 1.9; } } }
    else { e.hold -= dt; e.op = Math.min(1, e.op + dt / 0.45); e.ct -= dt; if (e.vol > 0 && e.ct <= 0 && shot(true)) { e.vol--; e.ct = 0.5; for (const o of fan(tier() === 1 ? [-0.22, 0.22] : [-0.26, 0, 0.26])) eFire(scr[0], scr[1], ang() + o, 145, 1); } if (e.hold <= 0) e.ot = 1.5; }
    e.leg[5].z = -2.4 * e.op; e.leg[6].z = 2.4 * e.op; e.leg[5].y = e.leg[6].y = 0.6 * e.op; return true;
  }
  if (e.kind === 'moth') {
    const out = e.t > 11.5, tx = Math.sin(e.t * 0.62) * 14, ty = relOfScreenY(out ? -80 : 62 + Math.sin(e.t * 1.24) * 14); e.vx += (clamp((tx - e.x) * 1.2, -12, 12) - e.vx) * Math.min(1, dt * 2); e.x += e.vx * dt; e.vrel += (clamp((ty - e.rel) * 1.2, -14, 12) - e.vrel) * Math.min(1, dt * 2); e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.02, -0.25, 0.25);
    // a beat: both wings rise (0.4 s), one comes down with a crescent of shells
    e.cd -= 0; const up = e.beat > 0 ? Math.sin(clamp(1 - e.beat / 0.55, 0, 1) * Math.PI) : 0, idle = Math.sin(e.t * 4) * 0.5; for (const t of [5, 6]) e.leg[t].y = idle + up * 3;
    if (e.beat > 0) { const b0 = e.beat; e.beat -= dt; if (b0 > 0.14 && e.beat <= 0.14 && shot(!out)) { sfx('ringFire'); e.side = -e.side; for (const sd of tier() === 3 && (e.bn = (e.bn || 0) + 1) % 3 === 0 ? [-1, 1] : [e.side]) { const x = scr[0] + sd * 34; for (let k = 0; k < 8; k++) eFire(x, scr[1] + 4, Math.PI / 2 - sd * (-0.28 + k * 0.17), 112, 1); } } }
    else if (shot(e.cd <= 0 && !out)) { e.beat = 0.55; e.cd = 1.25; if ((e.fm = (e.fm || 0) + 1) % 2 === 0) for (const sp of [150, 175]) eFire(scr[0], scr[1] + 20, ang(), sp, 0); }
    return true;
  }
  return false;
}
// ---- the sand drill ----
const DRILL_UP = 92, DRILL_DOWN = 36; // units of way over and under the sand, by turns
function spawnDrill() {
  game.spawned++; const z = camZ + 84, segs = []; for (let i = 0; i <= DRILL_N; i++) segs.push({ x: 0, y: 0.6, z, rel: 84, q: [0, 0, 0, 1], h: 0, hp: hpOf(i ? 62 - i * 5 : 30), hp0: hpOf(i ? 62 - i * 5 : 30), dead: false, hid: false, loose: false, gone: false, flash: 0 });
  const e = { type: 'B', kind: 'B', water: true, drill: true, x: 0, y: 0.6, z, rel: 84, vrel: -14, hp: hpOf(330), max: hpOf(330), vs: 0.5, model: makeModel(T_DRILL), yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [16, 16], wvx: 0, wvz: 0, smT: 0, rs: 1, segs, parts: {}, hist: [], s: 0, h: -Math.PI / 2, tau: 0.4, phase: 1, rip: -1, ripT: 2.0, gunCd: 2.4 };
  for (let i = 1; i <= DRILL_N; i++) e.parts[20 + i] = segs[i]; for (let k = 0; k < 220; k++) e.hist.push([0, 84 + k * 0.25, -k * 0.25]);
  enemies.push(e); game.boss = e; sfx('bossAppear');
}
const drillDepth = s => { if (s < 70) return 0; const p = (s - 20) % (DRILL_UP + DRILL_DOWN); return clamp((p - DRILL_UP) / 5, 0, 1) * clamp((DRILL_UP + DRILL_DOWN - p) / 5, 0, 1); };
function drillUpdate(e, dt) {
  const S = e.segs; e.flash -= 0;
  if (e.state === 0) {
    if (e.t > BOSS_FLEE) e.fleeing = true;
    e.tau += dt * 0.62; const tx = e.fleeing ? 0 : 20 * Math.sin(e.tau), tr = e.fleeing ? 160 : relOfScreenYAt(112, 1) + 13 * Math.sin(2 * e.tau + 0.6), dx = tx - e.x, dr = tr - e.rel, want = Math.atan2(dr, dx); let dh = Math.atan2(Math.sin(want - e.h), Math.cos(want - e.h)); const far = Math.abs(e.x) > 24 || Math.abs(dr) > 18 ? 1.6 : 1, tr2 = (S.every((g, i) => !i || g.dead) ? 2.7 : 2.1) * far * dt; e.h += clamp(dh, -tr2, tr2);
    const bare = S.every((g, i) => !i || g.dead), v = e.fleeing ? 24 : (bare ? 17 : 14) + clamp(Math.hypot(dx, dr) * 0.35, 0, 6); e.x += Math.cos(e.h) * v * dt; e.rel += Math.sin(e.h) * v * dt; e.s += v * dt; e.hist.unshift([e.x, e.rel, e.s]); while (e.hist.length > 2 && e.hist[e.hist.length - 1][2] < e.s - DRILL_N * DRILL_GAP - 8) e.hist.pop();
    let j = 0; for (let i = 0; i <= DRILL_N; i++) {
      const g = S[i]; g.flash -= dt; if (g.gone) continue; if (g.loose) { g.rel -= scrollV * dt; g.z = camZ + g.rel; continue; }
      const want = e.s - i * DRILL_GAP; while (j < e.hist.length - 2 && e.hist[j + 1][2] > want) j++; const a = e.hist[j], b = e.hist[j + 1] || a, f = a[2] > b[2] ? clamp((a[2] - want) / (a[2] - b[2]), 0, 1) : 0; g.x = a[0] + (b[0] - a[0]) * f; g.rel = a[1] + (b[1] - a[1]) * f; g.z = camZ + g.rel;
      const dep = e.fleeing && e.t > BOSS_FLEE + 1 + i * 0.35 ? 1 : drillDepth(want), was = g.hid; g.y = 0.6 - (g.dp = (g.dp || 0) + clamp(dep - (g.dp || 0), -3 * dt, 3 * dt)) * 5.5; g.hid = g.dp > 0.5; const hx = a[0] - b[0], hr = a[1] - b[1]; if (hx || hr) g.h = Math.atan2(hr, hx); g.q = eulerQ(Math.atan2(-Math.cos(g.h), -Math.sin(g.h)), 0, 0);
      if (g.hid !== was) { vfx.puff(g.x, g.z, 3.4, 10); if (i === 0) { shake(0.2, 2); sfx('chunkLand', { vol: 0.8 }); if (was && !g.hid) e.breach = true; if (was && !g.hid) e.gunCd = Math.min(e.gunCd, 0.5); } }
      else if (g.hid && i === 0 && Math.floor(e.t * 60) % 5 === 0) vfx.puff(g.x, g.z, 2.6, 7);
    }
    e.z = camZ + e.rel; e.burrowed = false; const n = S.filter((g, i) => i && !g.dead).length; e.phase = e.hp < e.max * 0.4 ? 3 : n <= 4 ? 2 : 1;
  } else {
    for (const g of S) { if (g.gone) continue; g.rel -= scrollV * dt; g.z = camZ + g.rel; } e.rel -= scrollV * dt; e.z = camZ + e.rel; e.dieT += dt; e.popT -= dt;
    if (e.popT <= 0) { e.popT = R(0.06, 0.12); const l = S.filter(g => !g.gone); if (l.length) { const g = l[Math.floor(rnd() * l.length)]; explode(g.x + R(-2, 2), g.y + 2, g.z + R(-2, 2), R(0.6, 1.0)); sfx('bossChain'); } }
    for (let i = DRILL_N; i > 0; i--) if (!S[i].gone && e.dieT > 0.35 + (DRILL_N - i) * 0.24) segBlow(e, i, 1.6);
    if (e.dieT > 2.4) { segBlow(e, 0, 3.4); e.dead = true; shake(0.6, 5); sfx('bossKill'); igniteNear(e.x, e.z, 8); } return;
  }
  for (const g of S) g.scr = toScreen(g.x, g.y + 2, g.z);
  const b0 = S[0], q = b0.scr, on = g => !g.dead && !g.hid && !g.gone && g.scr[1] > 10 && g.scr[1] < H * 0.72 && inX(g.scr[0]); fireSrc = e; if (e.fleeing) return;
  // up through the sand: boulders that stop, hang, and go with the wind
  if (e.breach) { e.breach = false; if (q[1] > 0) { explode(b0.x, b0.y + 1, b0.z, 1.2); const n = e.phase === 3 ? 12 : 9, ph = R(0, 6.28); for (let i = 0; i < n; i++) { const k = ebullets.length, a = ph + i * 6.283 / n; eFire(q[0], q[1], a, 120 + (i % 3) * 40, 3); const b = ebullets[k]; b.c = 2; b.drag = 2.0; b.light = 3.2; b.life = 4.2; } } }
  // broadsides: each car in turn, to both sides of the way it faces
  e.ripT -= dt * DIFF.rate; if (e.ripT <= 0) { if (e.rip < 0) { e.rip = 1; sfx('burstFire'); } while (e.rip <= DRILL_N && S[e.rip].dead) e.rip++; if (e.rip <= DRILL_N) { const g = S[e.rip]; if (on(g)) for (const sd of [-1, 1]) { const a = Math.atan2(-Math.sin(g.h), Math.cos(g.h)) + sd * Math.PI / 2; eFire(g.scr[0] + Math.cos(a) * 12, g.scr[1] + Math.sin(a) * 12, a, 112, 1); } e.rip++; e.ripT = 0.13; } if (e.rip > DRILL_N) { e.rip = -1; e.ripT = 0.9; } }
  // the head: shells that start slow in its aim and gather speed
  e.gunCd -= dt * DIFF.rate; if (e.gunCd <= 0 && on(b0) && q[1] < player.sy - 50) { e.gunCd = S.every((g, i) => !i || g.dead) ? 0.8 : e.phase === 3 ? 1.1 : e.phase === 2 ? 1.3 : 1.5; sfx('enemyFire'); const a = Math.atan2(player.sy - q[1], player.sx - q[0]); for (const o of fanPlain(e.phase === 1 ? [-0.3, 0, 0.3] : e.phase === 2 ? [-0.28, 0, 0.28] : [-0.42, -0.14, 0.14, 0.42])) { const k = ebullets.length; eFire(q[0], q[1], a + o, 48, 2); const b = ebullets[k]; b.vx = Math.cos(a + o) * 48; b.vy = Math.sin(a + o) * 48; b.acc = 150; b.top = 245; } }
}
// a car goes up where it is; its pieces fly
function segBlow(e, i, sc) {
  const g = e.segs[i]; if (g.gone) return; g.gone = g.dead = true; explode(g.x, g.y + 1.5, g.z, sc); sfx(i ? 'explodeLarge' : 'bossPart'); crater(g.x, g.z, 2.2, 0.25); emitters.push({ x: g.x, y: 1.4, z: g.z, t: R(4, 6), fire: true, s: 0.9 });
  const vox = e.model.filter(v => v.alive && v.tag === 20 + i); for (const half of [-1, 1]) { const part = vox.filter(v => (v.x * half >= 0) && (half > 0 || v.x !== 0)); if (!part.length) continue; const cl = [0, 0, 0]; for (const v of part) { cl[0] += v.x * e.vs; cl[1] += v.y * e.vs; cl[2] += v.z * e.vs; } for (let k = 0; k < 3; k++) cl[k] /= part.length; const cw = qrot(g.q, cl); chunks.push({ o: part.map(v => [v.x * e.vs - cl[0], v.y * e.vs - cl[1], v.z * e.vs - cl[2], darken(v.c, 0.3)]), x: g.x + cw[0], y: g.y + cw[1], z: g.z + cw[2], q: [...g.q], vs: e.vs, mass: part.length, vx: half * R(4, 8), vy: R(6, 10), vz: R(-4, 4), w: [R(-3, 3), R(-2, 2), R(-3, 3)], g: 28, smoke: true, fire: true, sm: 0 }); }
  for (const v of vox) v.alive = false;
}
function segCut(e, i) { // a car is destroyed: what is behind it comes loose, and blows up car after car
  const S = e.segs, mul = quickMul(time - e.onT, FAST.part + S[i].hp0 * FAST_PART_HP + 6); addScore(PTS_PART * mul); popScore({ scr: S[i].scr }, PTS_PART * mul, mul); game.log.bossParts.push([+time.toFixed(2), 20 + i]); segBlow(e, i, 2.0); shake(0.2, 2); let hurt = 16, d = 0;
  for (let k = i + 1; k <= DRILL_N; k++) { const g = S[k]; if (g.dead) continue; g.dead = g.loose = true; d += 0.2; hurt += 12; timers.push({ t: d, fn: () => { if (!g.gone) { segBlow(e, k, 1.5); addScore(400); game.log.bossParts.push([+time.toFixed(2), 20 + k, 1]); } } }); }
  e.hp -= hurt; e.flash = 0.1; if (e.hp <= 0 && e.state === 0) killEnemy(e);
}
function drillShot(e, s) {
  for (let i = 0; i <= DRILL_N; i++) { const g = e.segs[i]; if (g.dead || g.gone || g.hid || !g.scr) continue; const r = i ? 14 : 16; if (Math.abs(s.x - g.scr[0]) > r || Math.abs(s.y - g.scr[1]) > r) continue;
    g.flash = 0.04; if (i === 0) hitEnemy(e, s.x, s.y, 1); else { g.hp--; vfx.hit(e, s.x, s.y); sfx('shotHit'); if (g.hp <= 0) segCut(e, i); } return true; }
  return false;
}
// ---- the harbour ----
const onWater = (x, z) => typeAt(x, z) === 3;
// the nearest x to a wanted one with water all around a hull of half width a and half length b
function seaX(x, z, a, b, self) { for (let d = 0; d < 28; d++) for (const sg of [1, -1]) { const q = x + sg * d; if (Math.abs(q) > 27 - a * 0.5) continue; let ok = true; for (const u of [-1, -0.5, 0, 0.5, 1]) for (let v = -b; v <= b; v += 1) if (!onWater(q + u * a, z + v)) ok = false; if (ok && !enemies.some(o => o !== self && !o.dead && (o.kind === 'dest' || o.kind === 'barge' || o.kind === 'pt') && Math.abs(o.x - q) < a + 7.5 && Math.abs(o.z - z) < b + 17)) return q; } return null; }
// A destroyer: four guns, 5 and 7 on one side, 6 and 8 on the other. One more gone on one side: it lists that way more and more, the guns of the high side
// look at the sky, and in LIST_T it capsizes; a gun gone on the other side rights it. Two more: it capsizes at once. All four gone, it goes down upright. In the world its bow points down the screen, so the model's -x is at the left of the screen
const DEST_HALF = 16, LIST_T = 4.5;
function spawnDest(xs) { for (const [x0, dz] of xs) { let z = camZ + 66 + dz, x = seaX(x0, z, 6.5, DEST_HALF); for (let k = 0; x === null && k < 6; k++) { z += 5; x = seaX(x0, z, 6.5, DEST_HALF); } if (x === null) continue; const P = () => ({ hp: hpOf(26), hp0: hpOf(26) }); const e = fixedGun('dest', T_DEST, x, z, { hp: 120, hb: [24, 60], static: false, cd: R(0.4, 0.9), list: 0, gi: 0 }); e.parts = { 5: P(), 6: P(), 7: P(), 8: P() }; } }
const destDiff = e => { const d = t => e.parts[t].dead ? 1 : 0; return d(6) + d(8) - d(5) - d(7); };
function destUpdate(e, dt) {
  if (e.capT !== undefined) { // over it goes
    e.capT += dt; e.list += Math.sign(e.capDir) * dt * (0.25 + e.capT * 0.75); e.roll = -e.list; e.sinkY = Math.max(0, e.capT - 0.6) * 1.7; if (Math.floor(e.capT / 0.3) !== Math.floor((e.capT - dt) / 0.3)) { vfx.ring(e.x + R(-2, 2), e.z + R(-12, 12), 4, 1.0, 1); splash(e.x + Math.sign(e.capDir) * 4, 0.6, e.z + R(-12, 12), 18, false); }
    if (e.capT > 2.4) { e.dead = true; for (const d of [-10, 0, 10]) splash(e.x, 0.6, e.z + d, 50, true); sfx('splash'); } return;
  }
  const dif = destDiff(e); e.flood = clamp((e.flood || 0) + (dif ? Math.sign(dif) / LIST_T : -Math.sign(e.flood || 0) * Math.min(Math.abs(e.flood || 0) / dt, 0.5)) * dt, -1, 1); const want = dif ? Math.sign(dif) * 0.1 + e.flood * 0.42 : e.flood * 0.4; e.list += (want - e.list) * Math.min(1, dt * 2); e.roll = -e.list + Math.sin(e.t * 1.3) * 0.015; e.z -= 1.2 * dt * ([-6.5, -3, 0, 3, 6.5].every(a => onWater(e.x + a, e.z - 10) && onWater(e.x + a, e.z - 18)) ? 1 : 0); if (!e.scr) return; e.boxes = bossPartBoxes(e);
  const all = [5, 6, 7, 8].every(t => e.parts[t].dead); // with all four gone it goes down too
  if (Math.abs(dif) >= 2 || Math.abs(e.flood) >= 0.999 || all) { e.capT = 0; e.capDir = dif || Math.sign(e.flood) || (rnd() < 0.5 ? -1 : 1); if (!e.scored) { e.scored = true; scoreKill(e); if (!all && bonusOn) { const left = [5, 6, 7, 8].filter(t => !e.parts[t].dead).length, n = left * SPARED * (e.gmul || 1); if (n) { addScore(n); popScore({ scr: [e.scr[0], e.scr[1] + 18] }, left * SPARED, 4, e.gmul > 1 ? e.gmul : 1); /* "1350 X4": the guns left x 450, and the quickness of the first gun broken (since 69-fire2 s1; the product before) */ bonusLog('dest', n); } } game.log[all ? 'sunkUp' : 'capsized'] = (game.log[all ? 'sunkUp' : 'capsized'] || 0) + 1; } sfx('explodeLarge'); shake(0.3, 3); return; }
  e.cd -= dt * DIFF.rate; if (e.cd <= 0) { // the guns in turn; those of the high side look at the sky
    e.cd = tier() === 1 ? 1.15 : 0.95; fireSrc = e; for (let k = 0; k < 4; k++) { const t = 5 + e.gi; e.gi = (e.gi + 1) % 4; const p = e.parts[t], b = e.boxes[t], side = t === 5 || t === 7 ? -1 : 1; if (p.dead || !b) continue; if (dif && side !== Math.sign(dif)) continue; const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; if (y < 8 || y > H * 0.7) continue; sfx('enemyFire', { vol: 0.5 }); const a = Math.atan2(player.sy - y, player.sx - x); one(), eFire(x, y, a, 140, 2); break; } }
}
function destShot(e, s) {
  const bx = e.boxes || {}; for (const t of [5, 6, 7, 8]) { const b = bx[t], p = e.parts[t]; if (!b || p.dead || s.x < b[0] || s.x > b[2] || s.y < b[1] || s.y > b[3]) continue; p.hp--; vfx.hit(e, s.x, s.y); sfx('shotHit'); if (p.hp <= 0) destBreak(e, t); return true; }
  if (Math.abs(s.x - e.scr[0]) > 8 || Math.abs(s.y - e.scr[1]) > 24) return false; hitEnemy(e, s.x, s.y, 1); return true; // over the deck shots pass; the hull counts at its bridge
}
function destBreak(e, t) {
  const p = e.parts[t]; p.dead = true; const q = entQ(e), vox = e.model.filter(v => v.alive && v.tag === t), b = e.boxes[t]; if (b) { explode(b[4], b[5] + 0.6, b[6], 1.5); emitters.push({ x: b[4], y: b[5], z: b[6], t: R(3, 5), fire: true, s: 0.8 }); splash(b[4] + (t === 5 || t === 7 ? -2 : 2), 0.6, b[6], 20, true); } sfx('explodeMedium'); shake(0.15, 2);
  if (vox.length && b) chunks.push({ o: vox.map(v => [v.x * e.vs - vox[0].x * e.vs, (v.y - 4) * e.vs, v.z * e.vs - vox[0].z * e.vs, darken(v.c, 0.3)]), x: b[4], y: b[5] + 1, z: b[6], q: [...q], vs: e.vs, mass: vox.length, vx: (t === 5 || t === 7 ? -1 : 1) * R(5, 8), vy: R(8, 11), vz: R(-3, 3), w: [R(-5, 5), R(-2, 2), R(-5, 5)], g: 30, smoke: true, fire: true, sm: 0 });
  for (const v of vox) v.alive = false; const mul = quickMul(time - e.onT, 2.2); if (e.gmul === undefined) e.gmul = mul; addScore(300 * mul); popScore({ scr: b ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : e.scr }, 300 * mul, mul); game.log.guns = (game.log.guns || 0) + 1;
}
function shipDeath(e) { explode(e.x, e.y + 1, e.z, 2.2); for (const d of [-9, 9]) timers.push({ t: 0.15 + R(0, 0.2), fn: () => explode(e.x, 1, e.z + d, 1.8) }); sfx('explodeLarge'); shake(0.35, 4); e.rs = 1; fracture(e, 7, 5, false); for (const d of [-10, 0, 10]) { splash(e.x, 0.6, e.z + d, 44, true); emitters.push({ x: e.x + R(-2, 2), y: 0.8, z: e.z + d, t: R(4, 6), fire: true, s: 1 }); } if (e.kind === 'barge') for (const o of enemies) if (o.kind === 'cata' && o.ship === e && o.phase === 0 && !o.dead) killEnemy(o); }
// torpedo boats weave down the water
function spawnPt(xs) { for (const [x0, dz] of xs) { const z = camZ + 52 + dz, x = seaX(x0, z, 3, 5); if (x !== null) fixedGun('pt', T_PT, x, z, { hp: 14, hb: [13, 15], static: false, fireCd: R(0.8, 1.4), x0: x, yaw: 0, vx: 0, sg: rnd() < 0.5 ? -1 : 1 }); } }
function ptUpdate(e, dt, pw) {
  const gx = clamp(e.x0 + Math.sin(e.t * 1.1 + e.ph) * 7 + clamp(pw[0] - e.x0, -6, 6), -26, 26); let vx = clamp((gx - e.x) * 1.4, -7, 7), vz = -3.5;
  for (const o of enemies) if (o !== e && !o.dead && (o.kind === 'pt' || o.kind === 'dest' || o.kind === 'barge')) { const w = o.kind === 'dest' ? 10 : o.kind === 'barge' ? 10 : 8.5, h = o.kind === 'dest' ? 22 : o.kind === 'barge' ? 17 : 10; if (Math.abs(o.x - e.x) < w && Math.abs(o.z - e.z) < h) { if (Math.abs(o.x - e.x) / w > Math.abs(o.z - e.z) / h) vx = Math.sign(e.x - o.x || 1) * 4; else if ((o.z - e.z) * vz > 0) vz = 0; } }
  if (!onWater(e.x + Math.sign(vx) * 4, e.z) || !onWater(e.x + Math.sign(vx) * 4, e.z - 4)) vx = 0; if (!onWater(e.x, e.z - 7) || !onWater(e.x - 2, e.z - 6) || !onWater(e.x + 2, e.z - 6)) vz = 0;
  e.vx += (vx - e.vx) * Math.min(1, dt * 3); if (!onWater(e.x + e.vx * dt + Math.sign(e.vx) * 2.4, e.z)) e.vx = 0; e.x += e.vx * dt; e.z += vz * dt; const want = Math.atan2(-e.vx, 5), d = clamp(want - e.yaw, -2 * dt, 2 * dt); e.yaw += d; e.tyaw -= d; e.roll = -e.vx * 0.02;
}
// a carrier barge with fighters on its deck, thrown off one by one
function spawnBarge(x0, n = 4, dz = 0) { let z = camZ + 70 + dz, x = seaX(x0, z, 5, 11); for (let k = 0; x === null && k < 6; k++) { z += 5; x = seaX(x0, z, 5, 11); } if (x === null) return; const B = fixedGun('barge', T_BARGE, x, z, { hp: 60, hb: [18, 40], static: false, yaw: Math.PI }); for (let i = 0; i < n; i++) airEnemy('cata', T_CATA, { hp: 5, x, rel: z - camZ + 6.5 - i * 5.4, y: 2.4, ship: B, slot: 6.5 - i * 5.4, hb: [12, 12], phase: 0, idx: i, low: true, yaw: Math.PI, go: 0.5 + i * 0.55, cd: 1 }); }
function spawnHop(xs) { xs.forEach((x, i) => airEnemy('hop', T_HOP, { hp: 18, x, rel: 64 + i * 6, vrel: -22, hb: [20, 14], phase: 0 })); }
function spawnBroad(side, n = 1) { const x = side * 23; warnBehind(x, true); timers.push({ t: WARN_LEAD, fn: () => airEnemy('broad', T_BROAD, { hp: 30, x, rel: -68, vrel: 13, side, hb: [17, 24], cd: 0.3, yaw: Math.PI, k: 0 }) }); }
function spawnZig(n, x0, dir) { for (let i = 0; i < n; i++) timers.push({ t: i * 0.3, fn: () => airEnemy('zig', T_ZIG, { hp: 4, x: x0, rel: 62, vrel: -30, dir, leg: null, hb: [11, 12], pt: 0.75, k: 0, mv: 0 }) }); }
function spawnTow(side, y = 64) { const T = airEnemy('tow', T_TOW, { hp: 16, x: side < 0 ? outX(-46) : outX(42), rel: relOfScreenY(y), hy: y, side, hb: [15, 13], mines: [], trail: [] }); for (let i = 0; i < 4; i++) T.mines.push(airEnemy('tmine', T_TMINE, { hp: 4, x: T.x + side * (6 + i * 5.5), rel: T.rel, tug: T, idx: i, hb: [9, 9], fuse: 1.2, free: false })); }
function spawnFerry(side) { airEnemy('ferry', T_FERRY, { hp: 125, x: outX(side * 54), rel: relOfScreenY(52), side, hb: [38, 24], cd: 1.0, u: 0 }); }
function harbourAir(e, dt, pw, shot, ang) {
  const scr = e.scr;
  if (e.kind === 'cata') {
    if (e.phase === 0) { const B = e.ship; e.x = B.x; e.rel = B.z - camZ + e.slot; e.y = 2.4; const next = !enemies.some(o => o.kind === 'cata' && o.ship === B && !o.dead && o.phase === 0 && o.idx < e.idx); if (scr && next && scr[1] > 46 && scr[1] < H * 0.62) { if (B.go === undefined) B.go = time + 0.5; if (time >= B.go) { B.go = time + 0.85; e.phase = 1; e.vrel = 2; e.pt = 0; } } else if (B.dead) { e.dead = true; e.escaped = true; } return true; }
    if (e.phase === 1) { e.pt += dt; e.low = e.pt < 0.3; e.vrel += (44 - e.vrel) * Math.min(1, dt * 2.6); e.y += (AIR_Y - e.y) * Math.min(1, dt * 1.6); if (e.pt > 0.95 || scr && scr[1] < 26) { e.phase = 2; e.pt = 0; e.sg = e.idx & 1 ? -1 : 1; if (Math.abs(e.x + e.sg * 14) > 26) e.sg = -e.sg; } }
    else if (e.phase === 2) { e.pt += dt; const a = clamp(e.pt / 0.9, 0, 1) * Math.PI; e.vrel += (40 * Math.cos(a) - e.vrel) * Math.min(1, dt * 6); e.vx += (Math.sin(a) * 24 * e.sg - e.vx) * Math.min(1, dt * 6); e.y += (AIR_Y - e.y) * Math.min(1, dt * 3); if (e.pt > 0.9) { e.phase = 3; if (shot(true)) for (const o of fan(tier() === 1 ? [0] : [-0.12, 0.12])) eFire(scr[0], scr[1] + 5, ang() + o, 150, 0); } }
    else { e.vrel += (-40 - e.vrel) * Math.min(1, dt * 3); let gx = pw[0] + e.sg * (5 + (e.idx >> 1) * 12); for (const o of enemies) if (o !== e && o.kind === 'cata' && !o.dead && o.phase >= 1 && Math.abs(o.rel - e.rel) < 9 && Math.abs(o.x - e.x) < 8) gx += (e.x >= o.x && (e.x > o.x || e.idx > o.idx) ? 1 : -1) * 14; e.vx += (clamp((gx - e.x) * 0.8, -11, 11) - e.vx) * Math.min(1, dt * 2.5); }
    e.x += e.vx * dt; e.rel += e.vrel * dt; e.yaw = Math.atan2(-e.vx, -(e.vrel || 1)); e.roll = e.phase === 2 ? -e.sg * 0.6 : clamp(-e.vx * 0.04, -0.4, 0.4); return true;
  }
  if (e.kind === 'hop') {
    if (e.phase === 0) { e.vrel += (-16 - e.vrel) * Math.min(1, dt * 2); e.vx += (clamp((pw[0] - e.x) * 0.9, -9, 9) - e.vx) * Math.min(1, dt * 2); if (shot(scr && scr[1] > 46)) { e.phase = 1; fireSrc = e; airEnemy('ball', T_BALL, { hp: 4, x: e.x, rel: e.rel - 3, y: e.y - 1, vrel: -27, vy: 0, hb: [10, 10], n: 0, src: e }); } }
    else { e.vrel += (22 - e.vrel) * Math.min(1, dt * 1.2); e.vx += ((e.x > 0 ? 16 : -16) - e.vx) * Math.min(1, dt * 1.2); }
    e.x += e.vx * dt; e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.04, -0.5, 0.5); e.yaw = e.phase ? e.yaw + (Math.atan2(-e.vx, -e.vrel) - e.yaw) * Math.min(1, dt * 2) : 0; return true;
  }
  if (e.kind === 'ball') { // it bounces: each bounce a spray of shells forwards
    e.vy -= 42 * dt; e.y += e.vy * dt; e.rel += e.vrel * dt; e.pitch -= dt * 6; if (e.y < 3 && e.vy < 0) { e.n++; e.vy = 17; e.y = 3; fireSrc = e; if (onWater(e.x, e.z)) splash(e.x, 0.6, e.z, 50, false); else crater(e.x, e.z, 1.4, 0.2); sfx('chunkLand', { vol: 0.6 }); if (scr && scr[1] > 8 && scr[1] < player.sy - 24) for (let k = -2; k <= 2; k++) eFire(scr[0], scr[1], Math.PI / 2 + k * 0.34, tier() === 1 ? 100 : 118, 1); if (e.n >= 4) { e.dead = true; explode(e.x, 2, e.z, 1.0); } } return true;
  }
  if (e.kind === 'broad') {
    e.vrel += ((e.t > 9 ? 30 : 13) - e.vrel) * Math.min(1, dt); e.rel += e.vrel * dt; e.x += (e.side * (22 + Math.sin(e.t * 1.2) * 1.5) - e.x) * Math.min(1, dt * 2); e.roll = Math.sin(e.t * 1.2) * 0.08;
    if (scr && scr[1] > 20 && scr[1] < H - 20) { e.warn = e.cd < 0.4; if (e.cd <= 0) { e.k = (e.k + 1) % 4; e.cd = e.k ? 0.12 : 1.4; if (e.k) { if (e.k === 1) sfx('burstFire'); const d = e.side > 0 ? Math.PI : 0; for (const o of [-14, 0, 14]) if (Math.hypot(scr[0] - player.sx, scr[1] + o - player.sy) > 50) eFire(scr[0] - e.side * 12, scr[1] + o, d, tier() === 3 ? 150 : 130, 1); } } } return true;
  }
  if (e.kind === 'zig') { // square corners: down, across, down
    e.pt -= dt; if (e.pt <= 0) { e.mv = 1 - e.mv; if (!e.mv) e.dir = -e.dir; e.pt = e.mv ? 0.62 : 0.5; e.k++; if (shot(e.k < 6 && (e.k & 1))) eFire(scr[0], scr[1], e.mv ? (e.dir > 0 ? 0.5 : Math.PI - 0.5) : ang(), 135, 0); }
    const vx = e.mv ? e.dir * 34 : 0, vr = e.mv ? -4 : -32; e.vx += (vx - e.vx) * Math.min(1, dt * 16); e.vrel += (vr - e.vrel) * Math.min(1, dt * 16); e.x = clamp(e.x + e.vx * dt, -60, 60); e.rel += e.vrel * dt; e.yaw = Math.atan2(-e.vx, -e.vrel); e.roll = clamp(-e.vx * 0.02, -0.6, 0.6); return true;
  }
  if (e.kind === 'tow') {
    const x1 = -e.side * Math.min(1, e.t / 9); e.vx += (-e.side * 13 - e.vx) * Math.min(1, dt * 2); e.x += e.vx * dt; e.rel = relOfScreenY(e.hy + e.t * 11 + Math.sin(e.t * 1.6) * 12); e.yaw = Math.atan2(-e.vx, 6); e.trail.unshift([e.x, e.rel]); if (e.trail.length > 260) e.trail.pop();
    let j = 0, d = 0, want = 6; for (const m of e.mines) { while (j + 1 < e.trail.length && d < want) { d += Math.hypot(e.trail[j][0] - e.trail[j + 1][0], e.trail[j][1] - e.trail[j + 1][1]); j++; } const back = want - d; m.lx = e.trail[j][0] + (back > 0 ? e.side * back : 0); m.lr = e.trail[j][1]; want += 5.5; } return true;
  }
  if (e.kind === 'tmine') {
    const T = e.tug; let held = T && !T.dead && !e.free; if (held) for (let k = 0; k < e.idx; k++) if (T.mines[k].dead) held = false;
    if (held) { if (T.mines && e.lx !== undefined) { e.x = e.lx; e.rel = e.lr; } e.yaw += dt * 2; return true; }
    if (!e.free) { e.free = true; e.vrel = -8; e.warn = true; } e.vrel += (-17 - e.vrel) * Math.min(1, dt * 2); e.rel += e.vrel * dt; e.yaw += dt * 5; e.fuse -= dt; if (e.fuse <= 0 && scr) { e.dead = true; explode(e.x, e.y, e.z, 0.9); sfx('explodeSmall'); fireSrc = e; if (inX(scr[0], 6) && scr[1] > 8 && scr[1] < H * 0.75 && Math.hypot(scr[0] - player.sx, scr[1] - player.sy) > 30) for (const o of fan([-0.4, 0, 0.4])) eFire(scr[0], scr[1], ang() + o, 125, 1); } return true;
  }
  if (e.kind === 'ferry') { // round the edge of the screen, always firing inwards
    const out = e.t > 11.5; e.u += dt * 0.5; const a = (e.side < 0 ? Math.PI : 0) + e.side * e.u * -1 - 0.3 * e.side, tx = out ? e.side * 80 : Math.cos(a) * 21, ty = out ? 40 : 108 + Math.sin(a) * 62, tr = relOfScreenY(ty);
    e.vx += (clamp((tx - e.x) * 1.6, -15, 15) - e.vx) * Math.min(1, dt * 2.5); e.vrel += (clamp((tr - e.rel) * 1.6, -15, 15) - e.vrel) * Math.min(1, dt * 2.5); e.x += e.vx * dt; e.rel += e.vrel * dt; const y = Math.atan2(-e.vx, -e.vrel), d = Math.atan2(Math.sin(y - e.yaw), Math.cos(y - e.yaw)); e.yaw += clamp(d, -1.4 * dt, 1.4 * dt); e.roll = clamp(d * 0.4, -0.3, 0.3);
    if (shot(e.cd <= 0 && !out)) { e.cd = tier() === 3 ? 1.35 : 1.5; sfx('enemyFire'); const b = Math.atan2(150 - scr[1], 120 - scr[0]), n = [-Math.sin(b), Math.cos(b)]; e.fm = (e.fm || 0) + 1; for (let k = -2; k <= 2; k++) if (inX(scr[0] + n[0] * k * 17, 2) && scr[1] + n[1] * k * 17 > 2 && Math.hypot(scr[0] + n[0] * k * 17 - player.sx, scr[1] + n[1] * k * 17 - player.sy) > 46) eFire(scr[0] + n[0] * k * 17, scr[1] + n[1] * k * 17, b + (e.fm % 3 === 0 ? k * 0.08 : 0), 118, 1); if (e.fm % 3 === 0) one(), eFire(scr[0], scr[1], ang(), 155, 2); } return true;
  }
  return false;
}
// ---- the battleship ----
// an airburst shell goes off short of where the ship was, and its pieces go on in a cone
// a heavy shell bursts into seven where it is; off the screen it only goes out (nothing fires from off the screen)
function airburst(b) { const a = Math.atan2(b.vy, b.vx); sfx('explodeSmall'); vfx.eaten(b.x, b.y); if (Math.hypot(b.x - player.sx, b.y - player.sy) < 24 || !inX(b.x, 4) || b.y < 4) return; for (let k = -3; k <= 3; k++) eFire(b.x, b.y, a + k * 0.2, 112 + (k & 1) * 18, 1); }
function spawnBattleship() {
  game.spawned++; const e = { type: 'B', kind: 'B', water: true, bship: true, x: 46, y: 0.6, z: camZ + 92, rel: 92, vrel: -14, vx: 0, hp: hpOf(480), max: hpOf(480), vs: 0.5, model: makeModel(T_BSHIP), yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [80, 30], wvx: 0, wvz: 0, smT: 0, rs: 1, parts: {}, tq: [0, 1, 2].map(() => [0, 0, 0, 1]), ty: [0, 0, 0], list: 0, phase: 1, gunCd: 1.6, coreCd: 3.0, wallCd: 5, cookCd: 2, cook: 0, osc: 0 };
  for (let i = 0; i < 6; i++) e.parts[10 + i] = { hp: hpOf(52), hp0: hpOf(52) }; enemies.push(e); game.boss = e; sfx('bossAppear');
}
function bshipBox(e, t, hw, hh) { const gx = t < 16 ? SHIP_GUNS[t - 10] : SHIP_TURRETS[t - 16], q = entQ(e), p = qrot(q, [gx * e.vs, 6 * e.vs, (t < 16 ? -16 : 3) * e.vs]), s = toScreen(e.x + p[0], e.y + p[1], e.z + p[2]); return [s[0] - hw, s[1] - hh, s[0] + hw, s[1] + hh, e.x + p[0], e.y + p[1], e.z + p[2]]; }
function bshipUpdate(e, dt) {
  const P = e.parts, holes = [10, 11, 12, 13, 14, 15].filter(t => P[t].dead), n = holes.length;
  if (e.state === 0) {
    if (e.t > BOSS_FLEE) { e.fleeing = true; e.vrel = Math.min(24, e.vrel + 14 * dt); } else e.vrel = clamp((relOfScreenYAt(88, 2) - e.rel) * 1.1, -14, 14);
    e.osc += dt * 0.34; const tx = Math.cos(e.osc) * 32; e.vx += (clamp((tx - e.x) * 1.2, -13, 13) - e.vx) * Math.min(1, dt * 1.5); e.x += e.vx * dt;
    e.list += (Math.min(5, n) * 0.075 - e.list) * Math.min(1, dt * 1.2); e.pitch = -e.list; e.phase = n >= 4 || e.hp < e.max * 0.4 ? 3 : n >= 2 ? 2 : 1;
  } else { e.vrel = -scrollV; e.pitch -= dt * 0.22; e.y -= dt * 1.1; }
  e.rel += e.vrel * dt; e.z = camZ + e.rel; e.boxes = {}; for (let t = 10; t < 16; t++) e.boxes[t] = bshipBox(e, t, 14, 13); for (let t = 16; t < 19; t++) e.boxes[t] = bshipBox(e, t, 18, 18);
  for (let i = 0; i < 3; i++) { const b = e.boxes[16 + i], x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, want = clamp(Math.atan2(-(player.sx - x), Math.max(20, player.sy - y)) * 1, -1, 1) * -1; e.ty[i] += clamp(want - e.ty[i], -0.9 * dt, 0.9 * dt); e.tq[i] = qaxis(0, 1, 0, -e.ty[i]); }
  e.smT -= dt; if (e.smT <= 0) { e.smT = 0.1; for (const t of holes) { const b = e.boxes[t]; if (b[0] > -40 && b[2] < W + 40) { smoke(b[4], b[5], b[6], 0.8, true); if (rnd() < 0.5) fire(b[4], b[5], b[6], 0.9); } } }
  if (e.state === 1) {
    e.dieT += dt; e.popT -= dt; if (e.popT <= 0) { e.popT = R(0.05, 0.1); const x = e.x + R(-40, 40), z = e.z + R(-7, 7); if (Math.abs(x) < 32) { explode(x, e.y + 4, z, R(0.7, 1.2)); sfx('bossChain'); if (rnd() < 0.4) splash(x, 0.6, z - 8, 30, true); } }
    if (e.dieT > 2.6) { e.dead = true; explode(e.x, e.y + 5, e.z, 3.5); e.rs = 1; fracture(e, 14, 7, true); for (const d of [-36, -22, -8, 8, 22, 36]) { splash(e.x + d, 0.6, e.z, 60, true); emitters.push({ x: e.x + d, y: 0.8, z: e.z, t: R(4, 6), fire: true, s: 1.3 }); } shake(0.7, 6); sfx('bossKill'); } return;
  }
  if (!e.scr || e.scr[1] < 10 || e.fleeing) return; const mid = t => { const b = e.boxes[t]; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }, on = m => inX(m[0], 6); fireSrc = e;
  e.gunCd -= dt * DIFF.rate; e.coreCd -= dt * DIFF.rate; e.wallCd -= dt * DIFF.rate;
  // casemates in sight, in turn: weaving tracers
  if (e.gunCd <= 0) { e.gunCd = e.phase === 1 ? 0.6 : 0.46; for (let k = 0; k < 6; k++) { e.gi = ((e.gi || 0) + 1) % 6; const t = 10 + e.gi, m = mid(t); if (P[t].dead || !on(m)) continue; const a = Math.atan2(player.sy - m[1], player.sx - m[0]), i = ebullets.length; eFire(m[0], m[1] + 10, a, 108, 1); const b = ebullets[i]; b.wv = 105 * (e.gi & 1 ? 1 : -1); b.wt = 0; b.wn = [Math.cos(a), Math.sin(a)]; break; } }
  // the turrets: airbursts short of the ship. The further it lists towards the ship, the better they bear: oftener, and from five holes on two at a time
  if (e.coreCd <= 0) { e.coreCd = n >= 5 ? 1.5 : n >= 3 ? 1.8 : 2.1; e.two = n >= 5 && !e.two; if (e.two) e.coreCd = 0.4; for (let k = 0; k < 3; k++) { e.ti = ((e.ti || 0) + 1) % 3; const m = mid(16 + e.ti); if (!on(m)) continue; sfx('heavyShot'); const dx = player.sx - m[0], dy = player.sy - m[1], d = Math.hypot(dx, dy), g = Math.max(50, d - 78), a = Math.atan2(dy, dx), i = ebullets.length; eFire(m[0] + Math.cos(a) * 24, m[1] + Math.sin(a) * 24, a, 120, 4); const b = ebullets[i]; b.fuse = b.fuse0 = Math.max(0.35, (g - 24) / 120); b.mark = [b.x + Math.cos(a) * 120 * b.fuse, b.y + Math.sin(a) * 120 * b.fuse]; break; } }
  // ammunition burning in a hole goes off: the hole flares for half a second, then throws shells down in a ragged cone
  if (e.cook) { e.cookT -= dt; const m = mid(e.cook); if (e.cookT <= 0) { if (on(m)) { explode(e.boxes[e.cook][4], e.boxes[e.cook][5], e.boxes[e.cook][6], 1.0); sfx('explodeMedium'); for (let k = 0; k < 5; k++) eFire(m[0], m[1] + 8, Math.PI / 2 + (k - 2) * 0.24 + R(-0.06, 0.06), 88 + ((k * 2) % 5) * 13, 1); } e.cook = 0; e.cookCd = n >= 5 ? 1.2 : n >= 3 ? 2.0 : 3.2; } }
  else { e.cookCd -= dt * DIFF.rate; if (e.cookCd <= 0) { const l = holes.filter(t => on(mid(t))); if (l.length) { e.cook = l[Math.floor(rnd() * l.length)]; e.cookT = 0.5; } } }
  // a wall along the side: straight down, one after another; nothing from a hole
  if (e.wallCd <= 0) { e.wallCd = e.phase === 3 ? 3.2 : 4.4; e.wd = -(e.wd || 1); sfx('burstFire'); for (let q = 0; q < 18; q++) { const k = e.wd > 0 ? q : 17 - q; timers.push({ t: q * 0.07, fn: () => { if (e.dead || e.state || P[10 + Math.floor(k / 3)].dead) return; const b = e.boxes[10 + Math.floor(k / 3)], x = (b[0] + b[2]) / 2 + ((k % 3) - 1) * 20; if (!inX(x, 2)) return; fireSrc = e; eFire(x, b[3] - 4, Math.PI / 2, 128, 2); } }); } }
}
function bshipShot(e, s) {
  for (let t = 10; t < 16; t++) { const b = e.boxes[t], p = e.parts[t]; if (s.x < b[0] || s.x > b[2] || s.y < b[1] || s.y > b[3]) continue; if (p.dead) { hitEnemy(e, s.x, s.y, 1); e.flash = 0; return true; } p.hp--; vfx.hit(e, s.x, s.y); sfx('shotHit'); if (p.hp <= 0) bshipBreak(e, t); return true; }
  const y0 = e.boxes[10][1] - 6; if (s.y < y0 && s.y > y0 - 34 && s.x > e.scr[0] - 200 && s.x < e.scr[0] + 200) { vfx.hit(e, s.x, s.y, true); sfx('shotBlock'); return true; } return false;
}
function bshipBreak(e, t) {
  const p = e.parts[t], b = e.boxes[t]; p.dead = true; const vox = e.model.filter(v => v.alive && v.tag === t), q = entQ(e), gx = SHIP_GUNS[t - 10]; explode(b[4], b[5] + 1, b[6], 2.0); sfx('bossPart'); shake(0.25, 3); splash(b[4], 0.6, b[6] - 4, 50, true);
  if (vox.length) chunks.push({ o: vox.map(v => [(v.x - gx) * e.vs, (v.y - 6) * e.vs, (v.z + 16) * e.vs, darken(v.c, 0.3)]), x: b[4], y: b[5], z: b[6], q: [...q], vs: e.vs, mass: vox.length, vx: R(-4, 4), vy: R(8, 11), vz: -R(4, 8), w: [R(-3, 3), R(-2, 2), R(-3, 3)], g: 28, smoke: true, fire: true, sm: 0 });
  for (const v of vox) v.alive = false; const mul = quickMul(time - e.onT, FAST.part + p.hp0 * FAST_PART_HP + 8); addScore(PTS_PART * mul); popScore({ scr: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }, PTS_PART * mul, mul); game.log.bossParts.push([+time.toFixed(2), t]); bossMaking++; e.hp -= hpOf(20); bossMaking--; e.flash = 0.1; if (e.hp <= 0 && e.state === 0) killEnemy(e);
}
// ---- the air fleet ----
// A squadron under a commander: with the commander gone its craft stop firing and break away (until 83 every shell of the squadron went out too:
//   removed in 84, the author: it lowers the difficulty more than needed)
let commandOn = true; // tests leave the squadron without its tie
function commandLost(c) {
  if (!commandOn) return; let m = 0;
  for (const e of enemies) if (e.cmd === c && !e.dead) { e.flee = true; e.warn = false; m++; } game.log.command = (game.log.command || 0) + 1; game.log.fled = (game.log.fled || 0) + m; sfx('bossPart', { vol: 0.6 });
}
function cmdr(x) { return airEnemy('cmdr', T_CMDR, { hp: 46, x, rel: 80, vrel: -20, hb: [20, 15], cd: 1.4 }); }
function spawnSquad(kind, n, x = 0, o = 1) { const c = cmdr(x); if (kind === 'disc') for (let i = 0; i < n; i++) airEnemy('disc', T_DISC, { hp: 4, x: x, rel: 68, cmd: c, a: i / n * 6.283, hb: [11, 11], ph: -1 }); else if (kind === 'tort') spawnTort(n, x, c); else if (kind === 'beat') spawnBeat(n, o, c); else if (kind === 'mimic') spawnMimic(n, c); else if (kind === 'split') spawnSplit([x - 12, x + 12], c); }
function spawnTort(n, x = 0, cmd = null) { for (let i = 0; i < n; i++) airEnemy('tort', T_TORT, { hp: 4, plate: hpOf(16), x: x + (i - (n - 1) / 2) * 10, rel: 64, vrel: -20, hb: [18, 12], cd: 0.9 + (i % 2) * 0.5, phase: 0, cmd }); }
function spawnSplit(xs, cmd = null) { xs.forEach((x, i) => airEnemy('split', T_SPLIT, { hp: 22, x, rel: 64 + i * 4, vrel: -12, hb: [16, 13], cmd })); }
function spawnMimic(n, cmd = null) { for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1; airEnemy('mimic', T_MIMIC, { hp: 8, x: outX(sd < 0 ? -46 : 40), rel: relOfScreenY(50 + i * 24), hy: 50 + i * 24, off: (i - (n - 1) / 2) * 9, hb: [16, 11], cd: 1.0, k: 0, cmd }); } }
function spawnBeat(n, dir = 1, cmd = null) { for (let i = 0; i < n; i++) airEnemy('beat', T_BEAT, { hp: 6, x: -dir * 22 + dir * i * 10, gx: -dir * 22 + dir * i * 10, rel: 64 + i * 4, hy: 46 + i * 15, vrel: -20, dir, hb: [13, 13], step: 0, cmd }); }
function spawnCarr(x) { const e = airEnemy('carr', T_CARR, { hp: 130, x, rel: 76, vrel: -14, hb: [38, 28], cd: 2.4, dc: 1.5, gx: x }); e.parts = { 5: { hp: hpOf(28), hp0: hpOf(28) }, 6: { hp: hpOf(28), hp0: hpOf(28) } }; }
function spawnAa(list) { for (const [x, dz] of list) fixedGun('aa', T_AA, x, camZ + 50 + dz, { hp: 14, hb: [14, 14], cd: R(0.3, 0.9), k: 0 }); }
function aaUpdate(e, dt) {
  const s = e.scr; if (!s) return; e.cd -= dt * DIFF.rate; const can = s[1] > 16 && s[1] < H * 0.66 && inX(s[0], 6);
  if (e.k > 0) { e.ct -= dt; if (e.ct <= 0 && can) { e.ct = 0.075; e.k--; fireSrc = e; eFire(s[0], s[1], e.aim, 175, 0); if (!e.k) e.cd = 2.0; } if (!can) e.k = 0; }
  else if (e.warn) { e.wt -= dt; if (!can || !farOff(s)) { e.warn = false; e.cd = 0.4; } else if (e.wt <= 0) { e.warn = false; e.aim = Math.atan2(player.sy - s[1], player.sx - s[0]); e.k = tier() === 1 ? 3 : 5; e.ct = 0; sfx('burstFire', { vol: 0.5 }); } }
  else if (e.cd <= 0 && can && farOff(s)) { e.warn = true; e.wt = 0.5; }
}
function plateOff(e) { const q = entQ(e), vox = e.model.filter(v => v.alive && v.tag === 5); if (!vox.length) return; chunks.push({ o: vox.map(v => [v.x * e.vs, v.y * e.vs, (v.z + 6) * e.vs, v.c]), x: e.x, y: e.y, z: e.z - 3, q: [...q], vs: e.vs, mass: 10, vx: R(-5, 5), vy: R(3, 6), vz: -R(2, 6), w: [R(-5, 5), R(-3, 3), R(-5, 5)], g: 30, smoke: true, fire: false, sm: 0 }); for (const v of vox) v.alive = false; explode(e.x, e.y, e.z - 3, 0.6); sfx('explodeSmall'); addScore(60); e.hb = [10, 11]; }
function carrShot(e, s) {
  const bx = e.boxes || {}; for (const t of [5, 6]) { const b = bx[t], p = e.parts[t]; if (!b || p.dead || s.x < b[0] || s.x > b[2] || s.y < b[1] || s.y > b[3]) continue; p.hp--; vfx.hit(e, s.x, s.y); sfx('shotHit'); if (p.hp <= 0) { p.dead = true; const q = entQ(e), vox = e.model.filter(v => v.alive && v.tag === t), c = (t === 5 ? -1 : 1) * 14; explode(b[4], b[5], b[6], 1.8); sfx('explodeMedium'); chunks.push({ o: vox.map(v => [(v.x - c) * e.vs, (v.y - 3) * e.vs, (v.z + 3) * e.vs, darken(v.c, 0.3)]), x: b[4], y: b[5], z: b[6], q: [...q], vs: e.vs, mass: vox.length, vx: (t === 5 ? -1 : 1) * R(5, 9), vy: R(2, 5), vz: -R(1, 5), w: [R(-2, 2), R(-1, 1), R(-3, 3)], g: 26, smoke: true, fire: true, sm: 0 }); for (const v of vox) v.alive = false; addScore(800); popScore({ scr: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }, 800, 2); e.hp -= 14; if (e.hp <= 0) killEnemy(e); } return true; }
  if (Math.abs(s.x - e.scr[0]) > 17) return false; hitEnemy(e, s.x, s.y, 1); return true;
}
function fleetAir(e, dt, pw, shot, ang) {
  const scr = e.scr;
  if (e.flee) { if (e.fl === undefined) e.fl = e.x > 0 ? 1 : -1; e.vx += (e.fl * 30 - e.vx) * Math.min(1, dt * 2); e.vrel += (26 - e.vrel) * Math.min(1, dt * 2); e.x += e.vx * dt; e.rel += e.vrel * dt; const y = Math.atan2(-e.vx, -e.vrel), d = Math.atan2(Math.sin(y - e.yaw), Math.cos(y - e.yaw)); e.yaw += d * Math.min(1, dt * 4); e.roll = -e.fl * 0.4; return true; } // the squadron breaks away
  if (e.kind === 'cmdr') {
    const out = e.t > 13, ty = relOfScreenY(out ? -60 : 48 + Math.sin(e.t * 0.9) * 6), tx = clamp(-pw[0] * 0.2, -16, 16); e.vx += (clamp((tx - e.x) * 0.7, -8, 8) - e.vx) * Math.min(1, dt * 1.5); e.x += e.vx * dt; e.vrel += (clamp((ty - e.rel) * 1.2, -20, 18) - e.vrel) * Math.min(1, dt * 2.5); e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.04, -0.4, 0.4);
    if (shot(e.cd <= 0 && !out)) { e.cd = tier() === 1 ? 2.1 : 1.8; sfx('enemyFire', { vol: 0.5 }); for (const o of [-10, 10]) eFire(scr[0] + o, scr[1] + 8, ang(), 150, 1); } return true;
  }
  if (e.kind === 'disc') {
    const c = e.cmd; e.a += dt * 1.6; const r = 10.5 + 4.5 * Math.sin(e.t * 1.0), x = c.x + Math.cos(e.a) * r, rel = c.rel - 2 + Math.sin(e.a) * r, k = Math.min(1, dt * 6); if (e.t < 0.1) { e.x = x; e.rel = rel; } e.vx = (x - e.x) * k / dt; e.x += (x - e.x) * k; e.vrel = (rel - e.rel) * k / dt; e.rel += (rel - e.rel) * k; e.yaw = e.t * 3;
    e.cd2 = (e.cd2 === undefined ? 1 + (e.a % 1) : e.cd2) - dt * DIFF.rate; if (e.cd2 <= 0 && shot(Math.sin(e.a) < 0.2)) { e.cd2 = tier() === 1 ? 1.5 : 1.25; eFire(scr[0], scr[1] + 4, Math.atan2(scr[1] - c.scr[1] + 4, scr[0] - c.scr[0]), 112, 0); } return true;
  }
  if (e.kind === 'tort') {
    const back = e.t > 6; e.vrel += ((back ? 26 : scr && scr[1] > 118 ? 0 : scr && scr[1] > 60 ? -7 : -19) - e.vrel) * Math.min(1, dt * 2); e.rel += e.vrel * dt; e.vx += (clamp((pw[0] * 0.2 - e.x * 0.02), -2, 2) - e.vx) * Math.min(1, dt); e.x += e.vx * dt;
    if (shot(e.cd <= 0 && !back)) { e.cd = tier() === 1 ? 1.8 : 1.6; for (const o of [-0.16, 0.16]) eFire(scr[0], scr[1] + 8, Math.PI / 2 + o, 125, 1); } return true;
  }
  if (e.kind === 'split') { e.vrel = -13; e.rel += e.vrel * dt; e.vx += (clamp((pw[0] - e.x) * 0.3, -5, 5) - e.vx) * Math.min(1, dt); e.x += e.vx * dt; e.roll = Math.sin(e.t * 2) * 0.15; return true; }
  if (e.kind === 'dart') { if (!e.free) { e.vx += (clamp((pw[0] - e.x) * 0.9, -11, 11) - e.vx) * Math.min(1, dt * 1.6); e.vrel += (-34 - e.vrel) * Math.min(1, dt * 1.6); } e.x += e.vx * dt; e.rel += e.vrel * dt; e.yaw = Math.atan2(-e.vx, -e.vrel); return true; }
  if (e.kind === 'mimic') {
    const out = e.t > 11.5, tx = out ? Math.sign(e.x || 1) * 80 : clamp(-pw[0] + e.off, -30, 30); e.vx += (clamp((tx - e.x) * 2.2, -24, 24) - e.vx) * Math.min(1, dt * 4); e.x += e.vx * dt; e.rel = relOfScreenY(e.hy + Math.sin(e.t * 1.2) * 6); e.roll = clamp(-e.vx * 0.03, -0.6, 0.6);
    if (e.k > 0) { e.ct -= dt; if (e.ct <= 0) { e.ct = 0.11; e.k--; if (shot(true)) eFire(scr[0], scr[1] + 7, Math.PI / 2, 165, 0); if (!e.k) { e.warn = false; e.cd = 1.0; } } } else if (shot(e.cd <= 0 && !out && Math.abs(player.sx - scr[0]) < 20)) { e.k = tier() === 1 ? 2 : 3; e.ct = 0.14; e.warn = true; } return true;
  }
  if (e.kind === 'beat') { // everything on one beat, for all of them
    const out = e.t > 12.5, B = 0.75, n = Math.floor(time / B), u = time / B - n; if (e.bn === undefined) e.bn = n; if (n !== e.bn) { e.bn = n; if (n % 2 === 0) { e.gx += [1, 1, -1, -1][(n >> 1) % 4] * e.dir * 8; } else if (shot(!out)) { for (const o of tier() === 3 ? [-5, 5] : [0]) eFire(scr[0] + o, scr[1] + 8, Math.PI / 2, 135, 1); } }
    e.warn = n % 2 === 0 && u > 1 - 0.3 / B; e.wt = (1 - u) * B; const ty = relOfScreenY(out ? -60 : e.hy); e.vx += (clamp((e.gx - e.x) * 9, -40, 40) - e.vx) * Math.min(1, dt * 14); e.x += e.vx * dt; e.vrel += (clamp((ty - e.rel) * 1.4, -20, 18) - e.vrel) * Math.min(1, dt * 3); e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.02, -0.4, 0.4); return true;
  }
  if (e.kind === 'carr') {
    const out = e.t > 17, ty = relOfScreenY(out ? -90 : 72 + Math.sin(e.t * 0.7) * 5); e.vx += (clamp((e.gx + Math.sin(e.t * 0.5) * 12 - e.x) * 0.8, -7, 7) - e.vx) * Math.min(1, dt); e.x += e.vx * dt; e.vrel += (clamp((ty - e.rel) * 0.8, -14, 12) - e.vrel) * Math.min(1, dt * 1.5); e.rel += e.vrel * dt; e.roll = clamp(-e.vx * 0.02, -0.15, 0.15); e.z = camZ + e.rel; e.boxes = bossPartBoxes(e);
    e.dc -= dt * DIFF.rate; if (shot(e.dc <= 0 && !out)) { e.dc = tier() === 1 ? 1.2 : 0.95; e.ds = -(e.ds || 1); const t = e.ds < 0 ? 5 : 6; if (!e.parts[t].dead) airEnemy('dart', T_DART, { hp: 2, x: e.x + e.ds * 7, rel: e.rel - 8, vx: e.ds * 12, vrel: -10, hb: [9, 10] }); }
    if (shot(e.cd <= 0 && !out)) { e.cd = 2.2; sfx('enemyFire'); for (const o of fan([-0.22, 0, 0.22])) eFire(scr[0], scr[1] + 26, ang() + o, 140, 2); } return true;
  }
  return false;
}
// ---- the flagship: the ground itself, and what stands on it at three places ----
const ARK_Z = [1348, 1438, 1528], ARK_PARTS = [[0, -13, 0, 125], [0, 13, 0, 125], [1, -17, -2, 85], [1, 0, 10, 85], [1, 17, -2, 85], [2, -18, 2, 95], [2, 18, 2, 95], [2, 0, 12, 280]], ARK_T = [30, 30, 50];
function spawnArk() {
  game.spawned++; const segs = ARK_PARTS.map(([st, x, dz, hp], i) => ({ st, i, x, y: 3.2, z: ARK_Z[st] + dz, q: st === 0 ? [0, 0, 0, 1] : [0, 0, 0, 1], h: 0, hp: hpOf(hp), hp0: hpOf(hp), dead: false, hid: true, loose: false, gone: false, flash: 0, cd: 1.2 + i * 0.4, k: 0 })), sum = segs.reduce((a, g) => a + g.hp, 0);
  const e = { type: 'B', kind: 'B', water: true, ark: true, x: 0, y: 3.2, z: camZ + 70, rel: 70, vrel: 0, hp: sum, max: sum, vs: 0.5, model: makeModel(T_ARK), yaw: 0, roll: 0, pitch: 0, flash: 0, t: 0, fireCd: 99, state: 0, hb: [20, 20], wvx: 0, wvz: 0, smT: 0, rs: 1, segs, parts: {}, st: 0, stT: 0, phase: 1, stuck: false, orbCd: 2, latCd: 1 };
  segs.forEach((g, i) => { e.parts[20 + i] = g; }); enemies.push(e); game.boss = e; sfx('bossAppear');
}
function arkClear(e) { let n = 0; for (let i = ebullets.length - 1; i >= 0; i--) if (ebullets[i].src === e) { vfx.eaten(ebullets[i].x, ebullets[i].y); ebullets.splice(i, 1); n++; } game.log.cleared = (game.log.cleared || 0) + n; } // 88: the shells go out with no points (40 each until 87, added with nothing shown)
function arkUpdate(e, dt) {
  const S = e.segs; for (const g of S) { g.flash -= dt; g.hid = g.gone || g.z > camZ + 52 || g.z < camZ - 50; g.scr = toScreen(g.x, g.y + 3, g.z); }
  if (e.state === 1) { e.dieT += dt; e.popT -= dt; if (e.popT <= 0) { e.popT = R(0.04, 0.09); const x = R(-24, 24), z = camZ + R(-38, 44); explode(x, 4, z, R(0.7, 1.4)); sfx('bossChain'); if (rnd() < 0.25) { crater(x, z, 2.5, 0.3); emitters.push({ x, y: 4, z, t: R(3, 5), fire: true, s: 1 }); } } if (e.dieT > 3.6) { for (let i = 0; i < 9; i++) explode(R(-22, 22), 4, camZ + R(-30, 40), 3); e.dead = true; shake(0.9, 7); sfx('bossKill'); } return; }
  const alive = S.filter(g => g.st === e.st && !g.dead); let core = S[7], open = S[5].dead || S[6].dead;
  // at its place the scroll stops; with the parts there gone, or their time up, it goes on
  const at = ARK_Z[Math.min(2, e.st)] - 23; if (e.st <= 2) { if (camZ >= at - 1 && !e.stuck && alive.length) { e.stuck = true; e.stT = 0; } if (e.stuck) { e.stT += dt; if (!alive.length || e.stT > ARK_T[e.st]) { if (alive.length) { for (const g of alive) { g.dead = g.passed = true; e.hp = Math.max(1, e.hp - g.hp); } game.log.passed = (game.log.passed || 0) + 1; } e.stuck = false; e.st++; if (e.st > 2) e.fleeing = true; } } }
  if (e.fleeing) { e.rel -= 0; if (S[7].z < camZ - 46) { e.dead = true; } return; }
  e.phase = e.st + 1;
  const near = alive.slice().sort((a, b) => Math.abs(a.scr[0] - player.sx) - Math.abs(b.scr[0] - player.sx)).filter(g => g !== core || open)[0] || alive[0]; if (near) { e.x = near.x; e.z = near.z; e.y = near.y; e.rel = e.z - camZ; }
  if (!e.stuck || scrollV > 5) return; fireSrc = e; const ang = g => Math.atan2(player.sy - g.scr[1], player.sx - g.scr[0]);
  for (const g of alive) {
    g.cd -= dt * DIFF.rate; const q = g.scr;
    if (g.i < 2) { // engines: arcs that breathe
      if (g.cd <= 0) { g.cd = alive.length === 1 ? 1.7 : 2.4; sfx('enemyFire'); const a = ang(g); for (const o of fanK(5, 0.27, false, true)) { const i = ebullets.length, t = a + o; eFire(q[0], q[1] + 18, t, 100, 3); const b = ebullets[i]; b.pv = 104; b.pt = 0; b.ux = Math.cos(t); b.uy = Math.sin(t); } g.k++; if (g.k % 2 === 0 && alive.length === 1) for (const sp of [150, 180]) eFire(q[0], q[1] + 18, a, sp, 2); }
    } else if (g.i === 2 || g.i === 4) { // side batteries: slanting lines, the two sides half a beat apart
      if (g.cd <= 0) { g.cd = alive.length <= 2 ? 0.46 : 0.56; const sd = g.i === 2 ? 1 : -1; g.k++; if (g.k % 9 < 7) for (const a of [0.62, 1.0, 1.38]) eFire(q[0], q[1] + 12, sd > 0 ? a : Math.PI - a, 102, 1); if (g.k % 9 === 0) sfx('burstFire'); }
    } else if (g.i === 3 || g.i === 5 || g.i === 6) { // middle battery and towers: shells that stop and turn
      if (g.cd <= 0) { const n = g.i === 3 ? 6 : 4; g.cd = g.i === 3 ? (alive.length === 1 ? 1.2 : 2.2) : 2.0; sfx('ringFire'); for (let k = 0; k < n; k++) { const i = ebullets.length, t = Math.PI * (0.06 + 0.88 * k / (n - 1)); eFire(q[0], q[1], t, 175, 2); const b = ebullets[i]; b.vx = Math.cos(t) * 175; b.vy = Math.sin(t) * 175; b.turn = 1.0 + k * 0.1; b.tv = g.i === 3 ? 135 : 150; } }
    } else if (open) { // the core: orbits, one way and then the other; hurt, lines as well
      e.orbCd -= dt * DIFF.rate; if (e.orbCd <= 0) { e.orbCd = core.hp < core.hp0 * 0.4 ? 0.15 : 0.19; g.k++; const way = Math.floor(g.k / 22) % 2 ? -1 : 1; if (g.k % 22 < 17) { e.oa = (e.oa || 0) + way * 0.42; for (const o of [0, Math.PI]) { const i = ebullets.length, a = e.oa + o; eFire(q[0] + Math.cos(a) * 12, q[1] + Math.sin(a) * 12, a + way * Math.PI / 2, 60, 3); ebullets[i].orb = { x: q[0], y: q[1], r: 12, a, w: way * 0.85, vr: 40 }; } if (g.k % 22 === 0) sfx('burstFire'); } }
      e.latCd -= dt * DIFF.rate; if (core.hp < core.hp0 * 0.45 && e.latCd <= 0) { e.latCd = 1.5; sfx('enemyFire'); const a = ang(g); for (const sp of [140, 165, 190]) eFire(q[0], q[1] + 10, a, sp, 2); }
    }
  }
}
function arkShot(e, s) {
  const open = e.segs[5].dead || e.segs[6].dead;
  for (const g of e.segs) { if (g.dead || g.gone || g.hid || !g.scr) continue; const r = g.i < 2 ? [19, 34] : g.i === 7 ? [29, 27] : g.i === 3 ? [24, 23] : g.i > 4 ? [17, 19] : [21, 22]; if (Math.abs(s.x - g.scr[0]) > r[0] || Math.abs(s.y - g.scr[1]) > r[1]) continue;
    if (g.i === 7 && !open || g.st !== e.st || !e.stuck) { vfx.hit(e, s.x, s.y, true); sfx('shotBlock'); return true; }
    g.hp--; e.hp--; g.flash = 0.04; vfx.hit(e, s.x, s.y); sfx(g.i === 7 && g.hp < g.hp0 * 0.2 ? 'shotCrit' : 'shotHit'); if (g.hp <= 0) { g.dead = true; e.hp = Math.max(1, e.segs.reduce((n, z) => n + (z.dead ? 0 : z.hp), 0)); const mul = quickMul(e.stT, 8 + g.hp0 * FAST_PART_HP); addScore(PTS_PART * 2 * mul); popScore({ scr: g.scr }, PTS_PART * 2 * mul, mul); game.log.bossParts.push([+time.toFixed(2), 20 + g.i]); if (g.i === 7) arkClear(e); /* its shells go out only when it goes down (84: at every part until 83; the author: it lowers the difficulty more than needed) */ shake(0.35, 4); segBlow(e, g.i, 2.6); sfx('bossPart'); if (g.i === 7) { e.hp = 0; for (const z of e.segs) if (!z.gone && !z.passed) { z.dead = true; segBlow(e, z.i, 2); } killEnemy(e); } }
    return true; }
  return false;
}
const MINE_FUSE = 2.5, MINE_TELL = 1.3;
function airUpdate(e, dt, pw) {
  const ox = e.x, scr = e.scr, shot = cond => cond && scr && inX(scr[0]) && scr[1] > 8 && scr[1] < H * 0.72, ang = () => Math.atan2(player.sy - scr[1], player.sx - scr[0]);
  e.cd -= dt * DIFF.rate; fireSrc = e;
  if (cityAir(e, dt, pw, shot, ang) || snowAir(e, dt, pw, shot, ang) || desertAir(e, dt, pw, shot, ang) || harbourAir(e, dt, pw, shot, ang) || fleetAir(e, dt, pw, shot, ang)) {
    e.z = camZ + e.rel; if (e.rel < -74 || e.rel > 120 || Math.abs(e.x) > 78) { e.dead = true; e.escaped = e.kind !== 'missile'; } return;
  }
  if (e.kind === 'snake') {
    const target = e.t < 2.6 ? -21 : 17; e.vrel += (target - e.vrel) * Math.min(1, dt * (e.t < 2.6 ? 6 : 1.6));
    const nx = e.x0 + e.side * Math.sin(e.t * 1.55) * (8 + Math.min(14, e.t * 7)); e.x = nx; e.yaw = e.t * 2;
    if (shot(e.cd <= 0)) { e.cd = tier() === 3 ? R(1.2, 1.8) : 99; one(), eFire(scr[0], scr[1], ang(), 150, 0); }
    if (e.t > 8) e.vrel = Math.max(e.vrel, 17);
  } else if (e.kind === 'heli') {
    // it keeps clear of the other middle-sized craft: it slides off to the side, and gives way in height
    let sx = 0, sr = 0; for (const o of enemies) if (o !== e && !o.dead && o.state === 0 && (o.kind === 'heli' || o.kind === 'tandem' || o.kind === 'cargo' || o.type === 'b')) { const w = (e.hb[0] + o.hb[0]) / PXU * 1.05, h = (e.hb[1] + o.hb[1]) / PXU * 1.25, dx = e.x - o.x, dr = e.rel - o.rel; if (Math.abs(dx) < w && Math.abs(dr) < h) { sx += (dx || (e.side || 1)) >= 0 ? w - Math.abs(dx) : Math.abs(dx) - w; sr += (dr || e.off) >= 0 ? h - Math.abs(dr) : Math.abs(dr) - h; } }
    const out = e.t > 7.5, tx = out ? e.side * 64 : clamp(pw[0] + e.off + sx * 3, -27, 27), ty = clamp(relOfScreenY(out ? -60 : e.hy) + sr * 2.2, relOfScreenY(150), 90);
    e.vx += (clamp((tx - e.x) * 1.3, -15, 15) - e.vx) * Math.min(1, dt * 3); e.x += e.vx * dt; e.vrel += (clamp((ty - e.rel) * 1.1, -14, 14) - e.vrel) * Math.min(1, dt * 2.5);
    e.roll = clamp(-e.vx * 0.03, -0.45, 0.45); e.pitch = -0.1; e.yaw += (clamp((pw[0] - e.x) * -0.02, -0.4, 0.4) - e.yaw) * Math.min(1, dt * 3);
    if (e.burst > 0) { e.bt -= dt; if (e.bt <= 0) { e.bt = 0.13; e.burst--; if (scr) for (const o of fan(tier() === 1 ? [0] : [-0.13, 0.13])) eFire(scr[0], scr[1] + 8, e.aim + o, 165, 0); if (!e.burst) { e.warn = false; e.cd = R(0.9, 1.3); } } }
    else if (shot(e.cd <= 0 && !out)) { if (!e.warn) { e.warn = true; e.wt = 0.4; } e.wt -= dt; if (e.wt <= 0) { e.aim = ang(); e.burst = tier() === 1 ? 2 : 3; e.bt = 0; } }
  } else if (e.kind === 'sea' || e.kind === 'pop') {
    const sea = e.kind === 'sea';
    if (e.low) {
      e.vrel = -SCROLL + (sea ? -1 : 0);
      if (sea && rnd() < dt * 7) addP(K_SPLASH, e.x + R(-2.5, 2.5), 0.7, e.z + 3, R(-0.5, 0.5), R(0.6, 1.4), R(0, 1), R(0.3, 0.6), R(0.25, 0.4), hex('#8a9a8a'));
      if (scr && scr[1] > 34) { e.low = false; e.lift = 0; e.y0 = e.y; e.warn = true; }
    } else {
      e.lift += dt; const f = clamp(e.lift / 1.1, 0, 1), k = f * f * (3 - 2 * f); e.y = e.y0 + (AIR_Y - e.y0) * k;
      e.vrel += ((f < 1 ? (sea ? 2 : -2) : sea ? -34 : -44) - e.vrel) * Math.min(1, dt * (f < 1 ? 3 : 1.8));
      const hx = clamp((pw[0] - e.x) * (f < 1 ? 0.5 : 0.8), sea ? -9 : -13, sea ? 9 : 13); e.vx += (hx - e.vx) * Math.min(1, dt * 2); e.x += e.vx * dt; e.roll = clamp(-e.vx * 0.05, -0.6, 0.6);
      if (!e.shot1 && f > 0.35 && shot(true)) { e.shot1 = true; one(), eFire(scr[0], scr[1] + 6, ang(), sea ? 125 : 135, 0); }
      if (f >= 1 && e.warn) { e.warn = false; if (shot(true)) { if (sea) for (const o of fan(tier() === 1 ? [0] : [-0.2, 0, 0.2])) eFire(scr[0], scr[1] + 6, ang() + o, 140, 0); else one(), eFire(scr[0], scr[1] + 6, ang(), 150, 0); } }
    }
  } else if (e.kind === 'cargo') {
    e.x += e.vx * dt; e.vrel = clamp((relOfScreenY(e.hy) - e.rel) * 1.2, -8, 8); e.yaw = e.vx > 0 ? -Math.PI / 2 : Math.PI / 2; e.roll = Math.sin(e.t * 1.3) * 0.06;
    // a row of three thrown apart, so that one column of fire cannot take them all
    if (shot(e.cd <= 0 && scr && inX(scr[0], 22))) { e.cd = tier() === 3 ? 1.0 : 1.15; for (const k of [-1, 0, 1]) airEnemy('mine', T_MINE, { hp: 8, x: e.x + k * 1.5, rel: e.rel - 2, vrel: -12 - (k ? 0 : 5), vx: k * 11, x0: e.x + k * 1.5, hb: [10, 11] }); }
  } else if (e.kind === 'mine') {
    // One condition only, the same wherever the player is: MINE_FUSE seconds after it is dropped it splits into a ring, unless shot before.
    // The fuse shows: the warhead blinks, faster and faster through the last MINE_TELL seconds (a ring of light closes on it, drawn in buildScene)
    e.vrel += (-9.5 - e.vrel) * Math.min(1, dt); e.vx += (0 - e.vx) * Math.min(1, dt * 1.2); e.x0 += e.vx * dt; e.x = e.x0 + Math.sin(e.t * 1.6) * 1.2; e.roll = Math.cos(e.t * 1.6) * 0.15;
    e.fuse = MINE_FUSE - e.t; e.warn = e.fuse < MINE_TELL && Math.sin(Math.pow(1 - e.fuse / MINE_TELL, 2) * 40) > 0;
    if (e.fuse <= 0 && scr) { e.dead = true; game.log.mines.push(+time.toFixed(2)); const n = tier() === 3 ? 8 : 7, ph = ang(); if (!SIDE || inX(scr[0])) for (let i = 0; i < n; i++) eFire(scr[0], scr[1], ph + (i + 0.5) * 6.283 / n, 100, 3); explode(e.x, e.y, e.z, 0.7); sfx('explodeSmall', { vol: 0.7 }); }
  } else if (e.kind === 'tandem') {
    const out = e.t > 10; e.osc = (e.osc || 0) + dt * 0.9;
    const tx = e.x0 + Math.sin(e.osc) * 10, ty = relOfScreenY(out ? -90 : 66 + Math.sin(e.osc * 2) * 10);
    e.vx = clamp((tx - e.x) * 2, -10, 10); e.x += e.vx * dt; e.vrel += (clamp((ty - e.rel) * 0.9, -16, 16) - e.vrel) * Math.min(1, dt * 2); e.roll = clamp(-e.vx * 0.02, -0.2, 0.2);
    if (e.spinT > 0) { e.spinT -= dt; e.spin += dt * 2.6 * e.rs; e.st -= dt; if (e.st <= 0 && scr) { e.st = 0.14; for (const o of [0, 3.1416]) eFire(scr[0], scr[1], e.spin + o, 112, 3); } if (e.spinT <= 0) { e.cd = 1.0; e.rs = -e.rs; } }
    else if (shot(e.cd <= 0 && !out)) { sfx('enemyFire'); if ((e.fm = (e.fm || 0) + 1) % 2) { for (const o of fanK(2, 0.2)) eFire(scr[0], scr[1] + 14, ang() + o, 160, 1); e.cd = 1.2; } else { e.spinT = 1.5; e.st = 0; e.spin = rnd() * 6.283; } }
    if (e.hp < e.max * 0.5 && rnd() < dt * 14) smoke(e.x + R(-2, 2), e.y + 2, e.z + R(-5, 5), 0.7);
  }
  if (e.kind === 'snake') e.x = clamp(e.x, -60, 60);
  e.rel += e.vrel * dt; e.z = camZ + e.rel;
  if (e.rel < -70 || e.rel > 112 || Math.abs(e.x) > 72) { e.dead = true; e.escaped = e.kind !== 'mine'; }
}
function airDeath(e) {
  const big = e.kind === 'cargo' || e.kind === 'tandem' || e.kind === 'wing' || e.kind === 'blimp' || e.kind === 'tilt' || e.kind === 'moth' || e.kind === 'ferry' || e.kind === 'carr', mid = e.kind === 'heli' || e.kind === 'sea' || e.kind === 'batl' || e.kind === 'ski' || e.kind === 'glide' || e.kind === 'spin' || e.kind === 'clam' || e.kind === 'hop' || e.kind === 'broad' || e.kind === 'tow' || e.kind === 'cmdr' || e.kind === 'split';
  if (e.kind === 'split') for (const a of [-0.6, 0, 0.6]) airEnemy('dart', T_DART, { hp: 2, x: e.x, rel: e.rel, vx: Math.sin(a) * 26, vrel: -Math.cos(a) * 26, hb: [9, 10], free: true });
  if (e.kind === 'cmdr') commandLost(e);
  if (e.low && LV.ice) { e.rs = 1; crater(e.x, e.z, 2, 0.15); }
  explode(e.x, e.y, e.z, big ? 2.5 : mid ? 1.4 : 0.9); if (e.kind !== 'mine' && e.kind !== 'missile' && e.kind !== 'bat' && e.kind !== 'ball' && e.kind !== 'tmine') fracture(e, big ? 8 : mid ? 4 : 2, big ? 7 : 6, big);
  sfx(big ? 'explodeLarge' : mid ? 'explodeMedium' : 'explodeSmall'); if (big) shake(0.35, 3);
  if (big) for (let k = 0; k < 4; k++) timers.push({ t: 0.08 + k * 0.1, fn: () => explode(e.x + R(-3, 3), e.y, e.z + R(-4, 4), 1.1) });
}
// gunboats: along the river. dir 1 goes up the river with the player (stays on screen longer), -1 comes down it
// the nearest x to a wanted one where a boat or a seaplane has water around it
function nearWater(x, z) { for (let d = 0; d < 26; d++) for (const sg of [1, -1]) { const q = x + sg * d; if (Math.abs(q) < 26 && [[-3, -5], [3, -5], [-3, 5], [3, 5], [0, 0]].every(([a, b]) => typeAt(q + a, z + b) === 3) && !enemies.some(o => !o.dead && (o.kind === 'boat' || o.kind === 'sea' && o.low) && Math.abs(o.z - z) < 10 && Math.abs(o.x - q) < 9)) return q; } return x; }
function spawnBoats(n, dir = 1) {
  for (let i = 0; i < n; i++) {
    const z = camZ + 54 + i * 9, lane = n === 1 ? 0 : (i % 2 ? 0.5 : -0.5);
    game.spawned++;
    const x = nearWater(riverX(z) + lane * riverW(z), z);
    enemies.push({ type: 't', kind: 'boat', z, x, x0: x, y: 0.45, dir, vs: 0.5, model: makeModel(T_BOAT), yaw: dir > 0 ? Math.PI : 0, roll: 0, pitch: 0, tyaw: 0, flash: 0, t: 0,
      fireCd: R(0.7, 1.3), state: 0, hp: hpOf(16), max: hpOf(16), hb: [12, 17], wvx: 0, wvz: 0 });
  }
}
// hidden guns and fuel dumps: [side, off from the bank, dz] each
function spawnNests(list) {
  for (const [side, off, dz] of list) {
    const z = camZ + 50 + dz, n = NESTS.reduce((b, p) => Math.abs(p[1] - z) + Math.abs(p[0] - bankX(z, side, off)) < Math.abs(b[1] - z) + Math.abs(b[0] - bankX(z, side, off)) ? p : b);
    game.spawned++;
    enemies.push({ type: 't', kind: 'n', static: true, hidden: true, x: n[0], z: n[1], y: 0, vs: 0.5, model: makeModel(T_NEST), yaw: 0, roll: 0, pitch: 0, tyaw: 0, flash: 0, t: 0,
      fireCd: R(1.0, 1.8), state: 0, hp: hpOf(12), max: hpOf(12), hb: [14, 14], wvx: 0, wvz: 0, chk: 0 });
  }
}
function spawnFuel(list) {
  for (const [side, off, dz] of list) {
    const z = camZ + 50 + dz;
    game.spawned++;
    enemies.push({ type: 't', kind: 'fuel', static: true, x: bankX(z, side, off), z, y: 0, vs: 0.5, model: makeModel(T_FUEL), yaw: 0, roll: 0, pitch: 0, tyaw: 0, flash: 0, t: 0,
      fireCd: 1e9, state: 0, hp: hpOf(20), max: hpOf(20), hb: [12, 12], wvx: 0, wvz: 0 });
  }
}
// A hidden gun never attacks while it is hidden (the author's rule), and cannot be shot. It comes out in one of two ways:
// the trees over it burn (then it cannot fire while the flames last, and they hurt it), or, as the player comes near, it throws
// the trees off itself; either way it is in plain sight for NEST_TELL before its first shot, and its time for points starts there.
// A glint among the leaves now and then tells where it is
// 83: a gun the fire reaches (uncovered by it, or out and a tree within NEST_FIRE_R burning) catches fire: it cannot fire and burns up in NEST_BURN s
//   (FOREST_BONUS), however it came out. Until 82 only a gun the fire uncovered was hurt, 2.2 s at 2 a second (4.4 of its 12): the fire alone never
//   killed one, and a gun out first stood unhurt in the flames (the author: "sometimes caught by the fire and sometimes not")
const NEST_TELL = 1.1, NEST_Y = 88, NEST_BURN = 2.5, NEST_FIRE_R = 3;
function nestOut(e) { e.hidden = false; e.onT = e.scr && e.scr[1] > 0 ? time : undefined; e.flash = 0.2; e.fireCd = NEST_TELL; game.log.uncovered.push([+time.toFixed(2), e.burning ? 1 : 0]); }
function nestUpdate(e, dt) {
  e.chk -= dt;
  if (e.chk <= 0) {
    e.chk = 0.1; let up = 0, burn = 0, all = 0;
    forTreesNear(e.x, e.z, 2.3, t => { all++; if (t.s === 0) up++; else if (t.s === 1) burn++; });
    e.burning = burn;
    if (e.hidden && (!all || up / all < 0.5)) { e.burning = burn || 1; nestOut(e); e.burnT = NEST_BURN + 0.1; }
    else if (!e.hidden && !(e.burnT > 0)) { let near = 0; forTreesNear(e.x, e.z, NEST_FIRE_R, t => { if (t.s === 1) near++; }); if (near) { e.burning = near; e.burnT = NEST_BURN + 0.1; } } // out, and the fire reaches it
  }
  if (e.hidden) {
    e.glint = (e.glint === undefined ? 0.4 : e.glint) - dt;
    if (e.glint <= 0) { e.glint = 1.1; addP(K_EMBER, e.x, e.y + 3, e.z, 0, 0.1, 0, 0.45, 0.3); }
    if (e.scr && e.scr[1] > NEST_Y) { // out by itself: the trees over it are thrown down
      forTreesNear(e.x, e.z - 0.8, 4.2, t => { if (t.s === 0) { t.s = 3; for (let k = 0; k < 2; k++) addP(K_DEB, t.x, groundH(t.x, t.z) + 1.8, t.z, (t.x - e.x) * R(2, 4) + R(-1, 1), R(3, 7), (t.z - e.z) * R(2, 4) + R(-1, 1), R(8, 14), R(0.4, 0.8), LOOK.crownC[2 + (k & 1)]); } });
      e.burning = 0; nestOut(e); sfx('chunkLand', { vol: 0.4 });
    }
  } else if (e.burnT > 0) { e.burnT -= dt; e.hp -= e.max / NEST_BURN * dt; e.fireCd = Math.max(e.fireCd, 0.5); if (e.hp <= 0) { e.bonus = FOREST_BONUS; killEnemy(e); } }
}
let LEVEL_LEN, LEVEL_CAP, L, SECTIONS; // the progress bar's length, the cap, the appearance table, the sections of the level in play
const SPAWN = { fighters: spawnFighters, cross: spawnCross, tanks: spawnTanks, bomber: spawnBomber, behind: spawnBehind, dive: spawnDive, heavy: spawnHeavy, turrets: spawnTurrets, snake: spawnSnake, heli: spawnHeli, sea: spawnSea, pop: spawnPop, cargo: spawnCargo, tandem: spawnTandem, boats: spawnBoats, nests: spawnNests, fuel: spawnFuel, lamps: spawnLamps, flak: spawnFlak, sam: spawnSam, sleds: spawnSleds, sub: spawnSub, ski: spawnSki, glide: spawnGlide, link: spawnLink, lance: spawnLance, swift: spawnSwift, tilt: spawnTilt, orni: spawnOrnis, sails: spawnSails, spin: spawnSpin, scis: spawnScis, clam: spawnClam, moth: spawnMoth, wells: spawnWells, buggies: spawnBuggies, dest: spawnDest, barge: spawnBarge, pt: spawnPt, hop: spawnHop, broad: spawnBroad, zig: spawnZig, tow: spawnTow, ferry: spawnFerry, squad: spawnSquad, tort: spawnTort, split: spawnSplit, mimic: spawnMimic, beat: spawnBeat, carr: spawnCarr, aa: spawnAa, gyro: spawnGyro, bats: spawnBats, jets: spawnJets, wing: spawnWing, blimp: spawnBlimp, boss: spawnBoss };
// Strength has two parts: the level's own curve over its time (LV.curve) and DIFF, one set of numbers for the whole level.
// DIFF is the level's own `difficulty` (1 on all levels) times three factors (META_DESIGN.md §2): the position in the run
// (POS_DIFF, one table for each order), the ship (SHIPS[i].diff) and the level's evening-out (LV.even), each capped (DIFF_CAP).
// Levers: rate (of fire, multiplies), speed (of shells, multiplies), fan (adds 2 shells per step to the fans marked by fan()/fanK()).
// Health is not a lever (§2): DIFF.hp is the level's own only. A factor of {} leaves all as it is.
const DIFF = { speed: 1, rate: 1, hp: 1, fan: 0 };
const diffOf = d => ({ speed: d, rate: d, hp: d });
const ORDER_IDS = STAGE_IDS;
// the normal order's table aims at ships lost a level of 1.0, 1.2, 1.4, 1.7, 2.1, 2.5, 3.0 (the mean of you_s2 and you_s3, META_DESIGN.md §2);
// REVERSE's is set in step 6 (§7) and is all 1 until then
const POS_DIFF = {
  normal: [{ rate: 0.55, fan: -1 }, { rate: 0.6, fan: -1 }, { rate: 0.65 }, { rate: 0.7 }, { rate: 0.8 }, { rate: 0.9 }, { rate: 1 }],
  // REVERSE (step 6): fleet, harbour, desert, city, jungle, snow, farmland. Rate only: a fan +1 more than doubled city's and snow's losses
  // 82-revcurve: REVERSE rises: its first three (the normal order's last, where the author lost 7 and 10 ships in 81-diff s1) eased, the shells'
  // speed climbing from the city (1.3) to the farmland (1.55) (the author: "the later levels of REVERSE do not rise enough in difficulty and shell speed")
  reverse: [{ rate: 0.58 } /* 84: 0.65 until the flagship's shells stayed; 0.5 left the fleet at 0.4 to 0.8 ships */, { rate: 0.55, fan: -1 }, { rate: 0.6, speed: 1.05 }, { rate: 1.2, speed: 1.3 }, { rate: 1.15, speed: 1.4 }, { rate: 1.35, speed: 1.5 }, { rate: 0.87, speed: 1.55 }],
};
// The boss's own factor, while a boss (not the true boss) is on: by position (BOSS_DIFF, one table for each order), the ship's (SHIPS[i].bossDiff)
// and a ship's at one boss (LV.bossShip: where that boss's shape meets one ship's shot much harder or softer than the others').
// Without it a boss is thinned with its level by POS_DIFF and LV.even, and at the early positions fired at half its rate (you_boss lost 0 to 0.6 ships to it)
// Set with you_boss (boss-probe) so that a boss costs, in the mean of the three ships, 0.3 ships at position 1 rising to 1.0 at 7 (normal),
// and 0.8 rising to 1.5 at 6 (REVERSE; its 7th is the true boss, set apart). Fan +1 at the normal 1st and 2nd undoes POS_DIFF's fan -1 there
const BOSS_DIFF = {
  normal: [{ rate: 1.5, fan: 1 }, { rate: 1.0, fan: 1 }, { rate: 1.35 }, { rate: 1.0 }, { rate: 2.2, fan: 1, speed: 1.3 }, { rate: 1.0 }, { rate: 1.4 }],
  reverse: [{ rate: 1.3 } /* 84: 1.7 until its shells stayed at a part's break */, { rate: 1.0 }, { rate: 1.6, fan: 1, speed: 1.15 }, { rate: 0.8 }, { rate: 1.25 }, { rate: 1.6, fan: 1 }, { speed: 0.77 }], // 82: the harbour's and the desert's bosses eased (the author lost 3 and 2 to them); the true boss kept at 81-diff's shell speed (1.55 x 0.77 = 1.2)
};
let diffBoss = false; // a boss is on: BOSS_DIFF and LV.bossEven count (set each tick in update)
const DIFF_CAP = { rate: [0.35, 2.0], speed: [0.75, 1.6], fan: [-2, 2] }; // raised in 81-diff (REVERSE's speed and the ships' factors met the old caps)
// a run from the address: ?order=reverse (REVERSE from its first stage), ?level=N (from that level), both (that level in REVERSE: level=7 is its first).
//   Until 67-stages ?pos=N set a level's position on its own; a recording with one still replays (posOver)
const ORDER_URL = /[?&]order=reverse/.test(location.search) ? 'reverse' : 'normal';
const URL_RUN = !/[?&](lv=\d|trueboss=1)/.test(location.search) && /[?&](level=\w|order=reverse)/.test(location.search)
  ? { order: ORDER_URL, from: /[?&]level=\w/.test(location.search) ? Math.max(0, (ORDER_URL === 'reverse' ? ORDER_IDS.slice().reverse() : ORDER_IDS).indexOf(window.LEVELS[LEVEL0].id)) : 0 } : null;
// ?flat=1: the level as it was made, without the three factors and with every marked row (the level's own tests)
let flat = /[?&]flat=1/.test(location.search);
let posOver = null; // a recording of a level on its own that carried a position (tests and replays)
const posSet = () => { if (trueOnly) return { trueboss: 1 }; if (flat) return { flat: 1 }; const p = posOver; return p ? p.order === 'reverse' ? { pos: p.pos, order: 'reverse' } : { pos: p.pos } : null; }; // kept in a recording of a level on its own
function posNow() {
  if (RUN) return { order: RUN.order, pos: RUN.pos };
  if (posOver) return posOver;
  if (trueOnly) return { order: 'reverse', pos: 6 };
  const i = ORDER_IDS.indexOf(LV.id); return { order: 'normal', pos: i < 0 ? 0 : i };
}
function setDiff() {
  if (!LV || !SHIP) return;
  const base = typeof LV.difficulty === 'object' ? LV.difficulty : diffOf(LV.difficulty), p = posNow();
  const fs = flat && !RUN ? [] : [POS_DIFF[p.order][p.pos] || {}, SHIP.diff || {}, p.order === 'reverse' && SHIP.diffRev || {}, LV.even || {}];
  if (diffBoss && fs.length) fs.push(BOSS_DIFF[p.order][p.pos] || {}, (LV.bossShip || {})[SHIP.id] || {}, SHIP.bossDiff || {});
  const mul = k => clamp(base[k] * fs.reduce((v, f) => v * (f[k] ?? 1), 1), DIFF_CAP[k][0], DIFF_CAP[k][1]);
  DIFF.rate = mul('rate'); DIFF.speed = mul('speed'); DIFF.hp = base.hp;
  DIFF.fan = clamp(fs.reduce((v, f) => v + (f.fan || 0), 0), DIFF_CAP.fan[0], DIFF_CAP.fan[1]) | 0;
}
// fans aimed at or spread about the ship (META_DESIGN.md §2, rule 1): o is the list of angles about the aim.
// Each step of DIFF.fan adds one shell at either end at the outer spacing, or takes the two outer ones away (an odd fan keeps 1, an even one 2)
function fan(o) {
  o = fanN(o);
  if (SHIP.id === 'standard') return o;
  if (SHIP.id === 'fast' && o.length > 1) { volley = { k: 'fan', n: o.length, left: 1, src: fireSrc }; return [0]; } // GALE FALCON: along the aim only (see eFire)
  volley = o.length === 1 ? { k: 'one', n: 1, left: 1, src: fireSrc } : { k: 'fan', n: o.length, left: o.length, src: fireSrc };
  return o;
}
// the fan as DIFF.fan makes it, the same for every ship (fans whose shells are changed after firing use this: fanPlain)
const fanPlain = o => fanN(o);
function fanN(o) {
  if (!DIFF.fan) return o;
  o = o.slice();
  for (let k = DIFF.fan; k > 0; k--) { const d = o.length > 1 ? o[o.length - 1] - o[o.length - 2] : 0.2; o.unshift(o[0] - d); o.push(o[o.length - 1] + d); }
  for (let k = DIFF.fan; k < 0 && o.length > 2; k++) { o.shift(); o.pop(); }
  return o;
}
// a fan written as k = -h..h at a spacing d (skip0: no shell in the middle); the angles are k * d, the same numbers as before
function fanK(h, d, skip0 = false, plain = false) { const o = []; for (let k = -h; k <= h; k++) if (!skip0 || k) o.push(k * d); return plain ? fanPlain(o) : fan(o); }
// marks in the appearance table: a row may end in { from: position (1-7) from which it comes, only: [ship ids], alt: { ship id: [the arguments for that ship] } }.
// Never on a carrier of the level's mechanism (CARRIERS); checked by tools/diff-test.cjs
const CARRIERS = { jungle: ['fuel', 'nests'], city: ['lamps'], snow: ['sleds'], desert: ['wells'], harbour: ['dest'], fleet: ['squad'] };
const isMark = x => x && typeof x === 'object' && !Array.isArray(x);
function buildScript() {
  if (!LV || !SHIP) return;
  const pos = flat && !RUN ? 99 : posNow().pos + 1;
  L = [];
  for (const row of LV.script) {
    const m = isMark(row[row.length - 1]) ? row[row.length - 1] : null, [t, kind, ...a] = m ? row.slice(0, -1) : row;
    if (m && m.from && pos < m.from) continue;
    if (m && m.only && !m.only.includes(SHIP.id)) continue;
    const args = m && m.alt && m.alt[SHIP.id] ? m.alt[SHIP.id] : a;
    L.push([t, () => SPAWN[kind](...args)]);
  }
  L.push([LV.bossT, () => SPAWN.boss()]);
  L.sort((a, b) => a[0] - b[0]);
}
function curveAt(c) { let v = c[0][1]; for (const [t, x] of c) if (time >= t) v = x; return v; }
const bankX = (z, side, off) => side === 0 ? off : clamp(riverX(z) + side * (riverW(z) + 1.4 + off), -27, 27); // a place on the bank: side -1 left or 1 right, off units from the bank's edge; side 0: off is x itself
let bossMaking = 0; // the boss's parts are being made: LV.bossHp (the level's own, the same at every position and with every ship) sets how long it lasts
const bossK = () => (LV.bossHp || 1) * ((LV.bossHpShip || {})[SHIP.id] || 1); // LV.bossHpShip: a ship's own (a narrow shot reaches less of a long boss)
const hpOf = n => Math.max(1, Math.round(n * DIFF.hp * (bossMaking ? bossK() : 1)));
function loadLevel(i) {
  LV = window.LEVELS[i]; LV.index = i; setSide(SIDE_URL !== null ? SIDE_URL : LV.side || 0);
  setDiff();
  ROAD = LV.road; GROUND = LV.ground; YARDS = LV.yards; RUNWAY = LV.runway; BRANCHES = LV.branches; BUILDINGS = LV.buildings;
  ROAD_SEGS = ROAD.slice(1).map((b, k) => { const a = ROAD[k]; return { a, b, len: Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), vert: a[0] === b[0] }; });
  { let s0 = 0; for (const g of ROAD_SEGS) { g.s0 = s0; s0 += g.len; } }
  riverX = curve(LV.river);
  LOOK = Object.assign({}, LOOK0, LV.look); LOOK.waterC = hex(LOOK.water); LOOK.bankC = LOOK.bank.map(hex); LOOK.crownC = LOOK.crown.map(hex); LOOK.ringC = mix(LOOK.waterC, [0.82, 0.92, 0.95], 0.62); LOOK.ringC2 = mix(LOOK.waterC, [0.7, 0.82, 0.86], 0.32); // ripples and wakes
  riverW = LV.width ? curve(LV.width) : z => LV.lake ? LV.riverHalf + LV.lake[3] * clamp(Math.min((z - LV.lake[0]) / LV.lake[2], (LV.lake[1] - z) / LV.lake[2]), 0, 1) : LV.riverHalf; // the river may open into a lake: open water keeps the busiest bullets readable
  BOSS_T = LV.bossT; BOSS_FLEE = LV.bossFlee; LEVEL_LEN = LV.len; LEVEL_CAP = LV.cap; SECTIONS = LV.sections;
  // fixed guns stand on concrete pads that the terrain lays out in advance
  PADS.length = 0; NESTS.length = 0; CLEAR.length = 0;
  if (LV.clear) for (const [t, kind, xs, xf] of LV.script) {
    if (kind === 'turrets') xs.forEach((x, k) => CLEAR.push([x, SCROLL * t + 50 + k * 3, 4]));
    if (kind === 'fuel') for (const [side, off, dz] of xs) { const z = SCROLL * t + 50 + dz; CLEAR.push([bankX(z, side, off), z, 4]); }
    if (kind === 'lamps') CLEAR.push([xf[0], SCROLL * t + 50 + xf[1], 4]);
    if (kind === 'sleds') for (const [x, dz] of [...xs, ...(xf ? [xf] : [])]) for (const q of [0, -8, -16]) CLEAR.push([x, SCROLL * t + 52 + dz + q, 6]);
    if (kind === 'sleds') CLEAR.push([xf[0], SCROLL * t + 52 + xf[1] - 8, 6, 22]); // a sheet of ice under the whole group, whatever the ground is
    if (kind === 'glide') for (const [x, y] of xs) CLEAR.push([x, SCROLL * t + 88, 9]);
    if (kind === 'buggies') for (let x = -30; x <= 30; x += 5) CLEAR.push([x, SCROLL * t + xs[1], 4]);
    if (kind === 'aa') for (const [x, dz] of xs) CLEAR.push([x, SCROLL * t + 50 + dz, 4]);
    if (kind === 'lamps' || kind === 'flak' || kind === 'sam' || kind === 'wells') for (const [x, dz] of xs) CLEAR.push([x, SCROLL * t + 50 + dz, 4]);
    if (kind === 'pop') for (const [x, dz] of xs) CLEAR.push([x, SCROLL * t + 56 + dz, 4]);
  }
  for (const [t, kind, xs] of LV.script) if (kind === 'nests') for (const [side, off, dz] of xs) { const z = SCROLL * t + 50 + dz; NESTS.push([bankX(z, side, off), z]); }
  for (const [t, kind, xs] of LV.script) if (kind === 'turrets') xs.forEach((x, k) => PADS.push([x, SCROLL * t + 50 + k * 3]));
  buildScript(); // the terrain (pads, clearings) is laid for every row, marked or not
  segs.clear(); looseSegs.clear(); buildings = [];
  if (progBuild) progBuild();
}
const sectionAt = t => (SECTIONS.find(s => t >= s[1] && t < s[2]) || SECTIONS[SECTIONS.length - 1])[0];
let levelI = 0;

/* ---------- score ---------- */
// Points: the base of the kind times 1 to 4, by how soon after it came on screen the enemy is destroyed (the author's rule).
// A quick kill is judged against the enemy's own time T = FAST[pattern or kind] + health * FAST_HP: up to T x4, then x3, x2, x1.
// FAST is what it takes to reach it (a fighter from behind has to overtake first), FAST_HP the shooting; taken from the
// times measured over bots and a recording (SCORE in LEVEL_AUTHORING.md). Tougher enemies (DIFF.hp) get more time by themselves.
const PTS = { truef: 30000, f: 100, g: 200, t: 300, boat: 500, n: 400, fuel: 100, snake: 80, heli: 500, sea: 300, pop: 200, cargo: 1500, mine: 50, tandem: 3000, gyro: 200, bat: 60, batl: 500, jet: 200, missile: 80, sam: 400, wing: 2000, blimp: 2500, ski: 300, glide: 300, link: 250, lance: 250, swift: 120, tilt: 3000, cmdr: 1500, disc: 150, tort: 250, split: 500, dart: 80, mimic: 350, beat: 250, carr: 4000, aa: 350, cata: 200, hop: 600, ball: 100, broad: 900, zig: 180, tow: 400, tmine: 60, ferry: 3000, dest: 2500, barge: 600, pt: 400, orni: 250, sail: 150, spin: 800, scis: 200, clam: 500, moth: 3000, buggy: 300, well: 150, sled: 300, ammo: 200, sub: 1200, lamp: 400, flak: 300, xfmr: 300, h: 2000, b: 1500, gun: 3000, B: 10000 }, PTS_PART = 1000;
const FAST = { truef: 8, sine: 0.25, line: 0.25, cross: 0.3, behind: 1.35, dive: 0.15, t: 0.6, g: 0.55, boat: 0.7, n: 0.5, fuel: 0.6, snake: 0.3, heli: 0.9, sea: 0.7, pop: 0.7, cargo: 1.2, mine: 0.5, tandem: 1.8, gyro: 0.9, bat: 0.6, batl: 0.8, jet: 0.6, missile: 0.6, sam: 0.55, wing: 2.2, blimp: 1.3, ski: 0.9, glide: 0.8, link: 0.8, lance: 0.7, swift: 0.5, tilt: 1.5, cmdr: 1.6, disc: 1.0, tort: 1.0, split: 0.8, dart: 0.4, mimic: 0.9, beat: 0.8, carr: 2.2, aa: 0.6, cata: 0.9, hop: 0.7, ball: 0.5, broad: 1.3, zig: 0.5, tow: 0.9, tmine: 0.8, ferry: 1.8, dest: 2.0, barge: 1.0, pt: 0.7, orni: 1.0, sail: 0.6, spin: 1.2, scis: 0.8, clam: 1.8, moth: 1.6, buggy: 0.7, well: 0.8, sled: 0.7, ammo: 0.8, sub: 0.9, lamp: 0.55, flak: 0.55, xfmr: 0.6, h: 1.7, b: 1.1, gun: 1.7, B: 6, part: 4 }, FAST_HP = 0.015, FAST_PART_HP = 0.05;
const QUICK = [[1, 4], [1.6, 3], [2.4, 2]];
// t is NaN for a part broken before its enemy counts as on screen (no onT yet): that is the quickest, as in scoreKill (until 69-fire2 it gave x1)
function quickMul(t, T) { if (t !== t) return QUICK[0][1]; for (const [k, m] of QUICK) if (t <= T * k) return m; return 1; }
const fastTime = e => FAST[e.kind === 'f' ? e.pat : e.kind] + (e.hp0 || e.max || 0) * FAST_HP;
// extends: at these scores, then every EXTEND_EVERY
// a run of levels (below, "a run of levels"): null while a level is played on its own
let RUN = null;
const RUN_EXTENDS = [150000, 400000, 800000, 1150000, 1750000], // in levels 1, 2, 4, 5 and 7 of a run without continues (§5; 57-shots: a level scores 210k to 330k)
  CONT_T = 10, MAX_CREDITS = 8;
const START_LIVES = 3, EXTENDS = [30000, 80000], EXTEND_EVERY = 80000, DEAD_T = 1.0, SAFE_T = 2.5;
function addScore(n) {
  if (game.state !== 'play') return;
  game.score += n;
  while (game.score >= game.nextExtend) {
    game.lives++; game.extends++; game.log.extends.push(+time.toFixed(2)); sfx('extend');
    game.nextExtend = RUN ? RUN_EXTENDS.find(x => x > game.nextExtend) ?? Infinity : EXTENDS.find(x => x > game.nextExtend) || game.nextExtend + EXTEND_EVERY;
  }
}
// the points float up from the kill (display only): shown for x2 and up, brightest for x4
// big: what the place did (sunk, burnt, capsized, put out), shown 1.4 times the size and for longer, with what it was multiplied by
function popScore(e, n, mul, big = 0) { if ((mul > 1 || big) && e.scr && !sfxSilent) { pops.push({ x: e.scr[0], y: e.scr[1], s: String(n) + (big > 1 ? ' X' + big : ''), mul: big ? 4 : mul, t: time, big: big > 0 }); if (pops.length > 8) pops.shift(); } }
const pops = [], POP_T = 0.5;
let game;
function newGame() {
  return { score: 0, kills: 0, spawned: 0, escaped: 0, hits: 0, state: 'play', resultT: 0,
    secT: 0, log: { sec: [], kills: [], hits: [], escapes: [], popIn: [], popOut: [], jumps: [], maxStep: {}, enemies: [], contacts: [], hitSrc: [], bossParts: [], extends: [], uncovered: [], mines: [], found: [], missiles: 0, sunk: [], mul: [0, 0, 0, 0, 0] }, boss: null, bossDone: 0, bossResult: '', found: 0, lives: START_LIVES, extends: 0, nextExtend: RUN ? RUN_EXTENDS[0] : EXTENDS[0], over: false, contT: 0 };
}
game = newGame();
// what the place does to the enemy (ice, fire, a list, a dark lamp) gives more the better it is used
let bonusOn = true; // tests leave it out
const bonusLog = (k, n) => { const b = game.log.bonus = game.log.bonus || {}; b[k] = (b[k] || 0) + n; };
const CHAIN = [1, 2, 3, 4], WELL_BONUS = 2, FOREST_BONUS = 3, SPARED = 450; // sinkings of one break; burnt by a well, by the forest's fire; a gun left on a capsized ship (a broken one gives 300)
function scoreKill(e) {
  const mul = e.onT === undefined ? 4 : quickMul(time - e.onT, fastTime(e)), k = bonusOn ? e.bonus || 1 : 1, n = Math.round((e.paid ? 100 : PTS[e.kind]) * mul * k / 10) * 10;
  // a bonus is shown as the points before it and what they are multiplied by ("400 X3" for 1,200); it showed the points after it ("1200 X3") until 58-rev s1
  game.log.mul[mul]++; addScore(n); popScore(e, k > 1 ? Math.round((e.paid ? 100 : PTS[e.kind]) * mul / 10) * 10 : n, mul, k > 1 ? k : e.type === 'B' ? 1 : 0); /* a boss's points are shown big even at x1 (88) */ if (k > 1) bonusLog(e.kind, n - PTS[e.kind] * mul);
  game.kills++;
  game.log.kills.push([+time.toFixed(2), e.kind, e.pat || '', e.onT !== undefined ? +(time - e.onT).toFixed(2) : null, e.scr ? Math.round(player.sy - e.scr[1]) : null]);
}

/* ---------- entity helpers ---------- */
const entQ = e => eulerQ(e.yaw, e.pitch, e.roll);
function voxWorld(e, v, q, qt) {
  const vs = e.vs;
  if (e.leg && v.tag >= 5 && v.tag <= 8) { const o = e.leg[v.tag], p = qrot(q, [v.x * vs, v.y * vs + o.y, v.z * vs + o.z]); return [e.x + p[0], e.y + p[1], e.z + p[2]]; } // the walker's legs
  if (e.tq && v.tag >= 16 && v.tag <= 18) { const gx = SHIP_TURRETS[v.tag - 16], l = qrot(e.tq[v.tag - 16], [(v.x - gx) * vs, v.y * vs, (v.z - 3) * vs]), p = qrot(q, [gx * vs + l[0], l[1], 3 * vs + l[2]]); return [e.x + p[0], e.y + p[1], e.z + p[2]]; } // the battleship's turrets
  if (e.segs && v.tag >= 20) { const g = e.segs[v.tag - 20], p = qrot(g.q, [v.x * vs, v.y * vs, v.z * vs]); return [g.x + p[0], g.y + p[1], g.z + p[2]]; } // the sand drill's cars
  if (v.tag === 2) {
    const piv = qrot(q, [0, 2 * vs, 0]), l = qrot(qt, [v.x * vs, (v.y - 2) * vs, v.z * vs]);
    return [e.x + piv[0] + l[0], e.y + piv[1] + l[1], e.z + piv[2] + l[2]];
  }
  const p = qrot(q, [v.x * vs, v.y * vs, v.z * vs]);
  return [e.x + p[0], e.y + p[1], e.z + p[2]];
}
const turretQ = (e, q) => e.type === 't' ? qmul(q, qaxis(0, 1, 0, e.tyaw)) : q;
function darken(c, dmg) { return dmg > 0 ? mix(c, CHAR, Math.min(0.85, dmg)) : c; }

function chip(e, wx, wy, wz, n = 1) {
  const q = entQ(e), l = qrot(qinv(q), [wx - e.x, wy - e.y, wz - e.z]);
  const lx = l[0] / e.vs, ly = l[1] / e.vs, lz = l[2] / e.vs;
  for (let k = 0; k < n; k++) {
    let best = null, bd = 1e9;
    for (const v of e.model) { if (!v.alive || e.segs && v.tag !== 20) continue; const d = (v.x - lx) ** 2 + (v.y - ly - 1) ** 2 + (v.z - lz) ** 2; if (d < bd) { bd = d; best = v; } }
    if (!best) return;
    if (e.model.filter(v => v.alive).length < 8) return;
    best.alive = false;
    const qt = turretQ(e, q), p = voxWorld(e, best, q, qt);
    addP(K_DEB, p[0], p[1], p[2], e.wvx + R(-3, 3), R(1, 5), e.wvz + R(-3, 3), R(14, 22), e.vs * 0.9, darken(best.c, best.dmg));
    for (const v of e.model) if (v.alive && (v.x - best.x) ** 2 + (v.y - best.y) ** 2 + (v.z - best.z) ** 2 < 3.5) v.dmg += 0.3;
  }
}
function hitEnemy(e, sx, sy, dmg) {
  if (e.state === 1) { e.flash = 0.04; return; }
  e.hp -= dmg; e.flash = 0.04; vfx.hit(e, sx, sy);
  const w = fromScreen(sx, sy, e.y + 0.5);
  for (let i = 0; i < 2; i++) addP(K_SPARK, w[0], e.y + 0.8, w[1], R(-5, 5), R(2, 7), R(-5, 5) + e.wvz, R(0.1, 0.25), 0.25);
  // the boss's voxels are 2/3 the size they were (after 09), so a hull hit chips two of them: about the same area as one before, and the
  // part boxes wear away at the old rate (with one, parts broke more: sweep 2.6 -> 3.0 per run over 10 seeds)
  if (rnd() < 0.28) chip(e, w[0], e.y, w[1], e.type === 'B' ? 2 : 1);
  rnd(); // this draw once picked whether a hit ticked; kept so the rules' random sequence (and recorded runs) stay the same
  sfx(e.type === 'B' && e.hp < (e.max || e.hp0) * 0.2 ? 'shotCrit' : 'shotHit'); // a boss with under a fifth left sounds as if it were breaking
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  if (!e.scored) { e.scored = true; scoreKill(e); }
  if (e.type === 'b' || e.kind === 'h' || e.type === 'B') { if (e.state === 0) { e.state = 1; e.dieT = 0; e.popT = 0; if (e.type === 'B') sfx('bossRumble'); } return; }
  e.dead = true;
  if (e.type === 'f') { explode(e.x, e.y, e.z, 1.0); fracture(e, 3, 6, false); sfx('explodeSmall'); }
  else if (e.type === 'a') airDeath(e);
  else if (e.kind === 'boat') boatDeath(e);
  else if (e.kind === 'fuel') fuelDeath(e);
  else if (e.kind === 'ammo') ammoDeath(e);
  else if (e.kind === 'well') wellDeath(e);
  else if (e.kind === 'pt') boatDeath(e);
  else if (e.kind === 'barge' || e.kind === 'dest') shipDeath(e);
  else if (e.kind === 'xfmr') { tankDeath(e); explode(e.x, e.y + 1.5, e.z, 1.8); for (const o of enemies) if (o.kind === 'lamp' && o.src === e && !o.dead) { o.cutT = time; o.offAt = time + cableLen(o) / SHORT_SPEED; } game.log.dark = (game.log.dark || 0) + 1; }
  else tankDeath(e);
}
function fracture(e, K, power, core) {
  const q = entQ(e), vs = e.vs;
  const alive = e.model.filter(v => v.alive); if (!alive.length) return;
  const seeds = []; for (let i = 0; i < K; i++) seeds.push(alive[Math.floor(rnd() * alive.length)]);
  const groups = seeds.map(() => []);
  for (const v of alive) {
    let b = 0, bd = 1e9;
    seeds.forEach((s, i) => { const d = (v.x - s.x) ** 2 + (v.y - s.y) ** 2 * 2 + (v.z - s.z) ** 2 + rnd() * 3; if (d < bd) { bd = d; b = i; } });
    groups[b].push(v);
  }
  let big = 0; groups.forEach((g, i) => { if (g.length > groups[big].length) big = i; });
  groups.forEach((g, gi) => {
    if (!g.length) return;
    const cl = [0, 0, 0]; for (const v of g) { cl[0] += v.x * vs; cl[1] += v.y * vs; cl[2] += v.z * vs; }
    cl[0] /= g.length; cl[1] /= g.length; cl[2] /= g.length;
    const cw = qrot(q, cl), l = Math.hypot(...cw) || 1, dir = l > 0.01 ? cw.map(a => a / l) : randDir();
    const isCore = core && gi === big;
    const c = {
      o: g.map(v => [v.x * vs - cl[0], v.y * vs - cl[1], v.z * vs - cl[2], darken(v.c, v.dmg)]),
      x: e.x + cw[0], y: e.y + cw[1], z: e.z + cw[2], q: [...q], vs, mass: g.length, core: isCore,
      vx: e.wvx + dir[0] * R(0.4, 1) * power, vy: R(1, 4) + dir[1] * power * 0.5, vz: e.wvz + dir[2] * R(0.4, 1) * power,
      w: [R(-6, 6), R(-6, 6), R(-6, 6)], g: 40, smoke: g.length > 10, fire: false, sm: 0,
    };
    if (isCore) {
      c.vx = e.wvx * 0.6 + R(-1, 1); c.vy = 0; c.vz = e.wvz * 0.9 + 1.5; c.g = 24;
      c.w = qrot(q, [0, R(-0.4, 0.4), e.rs * R(3.0, 4.5)]); c.smoke = true; c.fire = true;
    }
    chunks.push(c);
  });
}
// a sunk gunboat: burning oil drifts where it went down, and sets fire to trees on a near bank
function boatDeath(e) {
  explode(e.x, e.y + 0.8, e.z, 1.7); sfx('explodeMedium'); shake(0.15, 2);
  e.rs = 1; fracture(e, 5, 5, false); splash(e.x, 0.6, e.z, 24, true);
  for (let k = 0; k < 2; k++) emitters.push({ x: e.x + R(-1.2, 1.2), y: 0.8, z: e.z + R(-2, 2), t: R(4, 6), fire: true, s: 0.8 });
  igniteNear(e.x, e.z, 7.5);
}
// a fuel dump: everything within 6.5 units burns at once, the trees out to 9 catch fire, and guns and vehicles within 7.5 are hurt
function fuelDeath(e) {
  explode(e.x, e.y + 0.8, e.z, 2.3); sfx('explodeLarge'); shake(0.25, 3);
  for (let k = 0; k < 3; k++) emitters.push({ x: e.x + R(-1.5, 1.5), y: e.y + 0.8, z: e.z + R(-1.5, 1.5), t: R(5, 7), fire: true, s: 1.1 });
  crater(e.x, e.z, 3, 0.35); hitBuildings(e.x, e.y, e.z, 3); igniteNear(e.x, e.z, 9); forTreesNear(e.x, e.z, 6.5, t => { if (t.s < 2) { t.s = 2; if (rnd() < 0.5) fire(t.x, groundH(t.x, t.z) + 1.5, t.z); } });
  for (const o of enemies) if (o !== e && !o.dead && o.state === 0 && o.type === 't' && o.kind !== 'h' && Math.hypot(o.x - e.x, o.z - e.z) < 7.5) { if (o.hidden) { o.burning = 1; nestOut(o); o.burnT = 2.2; } o.hp -= 6; o.flash = 0.1; if (o.hp <= 0) { o.bonus = FOREST_BONUS; killEnemy(o); } }
}
function tankDeath(e) {
  const q = entQ(e), qt = turretQ(e, q), vs = e.vs, big = e.kind === 'h';
  explode(e.x, e.y + 0.6, e.z, big ? 2.2 : 1.3); sfx(big ? 'explodeLarge' : 'explodeMedium'); shake(big ? 0.3 : 0.12, big ? 3 : 1);
  const tur = e.model.filter(v => v.alive && v.tag === 2);
  if (tur.length) {
    const piv = qrot(q, [0, 2.5 * vs, 0]);
    chunks.push({ o: tur.map(v => [v.x * vs, (v.y - 2.5) * vs, v.z * vs, darken(v.c, v.dmg)]), x: e.x + piv[0], y: e.y + piv[1], z: e.z + piv[2],
      q: [...qt], vs, mass: tur.length, soft: true, vx: R(-3, 3), vy: R(14, 18), vz: R(-3, 3), w: [R(-9, 9), R(-3, 3), R(-9, 9)], g: 40, smoke: true, fire: true, sm: 0 });
  }
  if (LV.ice && typeAt(e.x, e.z) === 9) splash(e.x, 0.6, e.z, 24, true);
  else for (const v of e.model) if (v.alive && v.tag !== 2) { const p = voxWorld(e, v, q, qt); if (typeAt(p[0], p[2]) !== 10) wrecks.push({ x: p[0], y: p[1], z: p[2], s: vs, q, c: mix(v.c, CHAR, 0.62) }); }
  emitters.push({ x: e.x, y: e.y + 1, z: e.z, t: R(5, 7), fire: true, s: 0.9 });
  crater(e.x, e.z, big ? 3.2 : 1.7, big ? 0.4 : 0.15); igniteNear(e.x, e.z, big ? 4 : 2.4); if (big) hitBuildings(e.x, e.y, e.z, 2.5);
}

/* ---------- explosions & world damage ---------- */
function burst(x, y, z, s) {
  addP(K_FLASH, x, y, z, 0, 0, 0, 0.07, s * 2.6);
  const nf = Math.floor(8 + s * s * 14);
  for (let i = 0; i < nf; i++) {
    const d = randDir(), sp = R(2, 7) * s;
    addP(K_FIRE, x + d[0] * 0.2 * s, y + d[1] * 0.2 * s, z + d[2] * 0.2 * s, d[0] * sp, d[1] * sp + R(0, 2), d[2] * sp,
      R(0.22, 0.5) * (0.7 + s * 0.25), R(0.6, 1.2) * (0.6 + s * 0.4));
  }
  const nsp = Math.floor(6 + s * 12);
  for (let i = 0; i < nsp; i++) { const d = randDir(), sp = R(8, 20) * (0.6 + 0.4 * s); addP(K_SPARK, x, y, z, d[0] * sp, d[1] * sp + 3, d[2] * sp, R(0.15, 0.45), 0.25); }
  const nem = Math.floor(s * 2.5);
  for (let i = 0; i < nem; i++) { const d = randDir(), sp = R(2, 6) * s; addP(K_EMBER, x, y, z, d[0] * sp, Math.abs(d[1]) * sp + 1, d[2] * sp, R(0.8, 1.8), 0.25); }
  const nsm = Math.floor(3 + s * 5);
  for (let i = 0; i < nsm; i++) { const d = randDir(); addP(K_SMOKE, x + d[0] * s * 0.6, y + d[1] * s * 0.4, z + d[2] * s * 0.6, d[0], R(0.5, 2), d[2], R(0.5, 1.1) * (0.6 + s * 0.3), R(0.7, 1.3) * (0.6 + s * 0.3), SMOKE_LIGHT); }
  const nd = Math.floor(s * 6);
  for (let i = 0; i < nd; i++) { const d = randDir(); addP(K_DEB, x, y, z, d[0] * R(4, 10), R(3, 9), d[2] * R(4, 10), R(10, 18), R(0.2, 0.35), rnd() < 0.5 ? CHAR : hex('#33343b')); }
}
function explode(x, y, z, s) {
  explosions.push({ x, y, z, s, t: 0, dur: 0.25 + s * 0.35, pops: s > 1.6 ? Math.floor(s * 2) : 0, popT: 0.08 });
  burst(x, y, z, s);
}
function crater(x, z, r, depth) {
  if (typeAt(x, z) === 10) return;
  const R2 = r * 1.35;
  for (let iz = Math.floor(z - R2); iz <= Math.ceil(z + R2); iz++) for (let ix = Math.floor(x - R2); ix <= Math.ceil(x + R2); ix++) {
    const cx = ix + 0.5, cz = iz + 0.5, d = Math.hypot(cx - x, cz - z); if (d > R2) continue;
    const i = cellRef(cx, cz); if (i < 0) continue; const s = cellRef.s;
    const jit = hash(ix * 31 + Math.floor(x * 7), iz * 17 + Math.floor(z * 3)) - 0.5;
    s.sc[i] = Math.max(s.sc[i], clamp(1.2 - d / R2 + jit * 0.5, 0, 1));
    const k = 1 - d / r;
    if (s.type[i] !== 3) {
      if (k > 0) s.h[i] = Math.max(0.3, s.h[i] - depth * k * k);
      else if (d < r * 1.2) s.h[i] += depth * 0.12;
      if (k > 0.2) s.em[i] = Math.max(s.em[i], k * R(2, 5));
    }
  }
  if (LV.ice && r > 1.5) breakIce(x, z, r * 1.5);
  const n = Math.floor(r * 7);
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, sp = R(3, 9);
    const ci = cellRef(x, z), c = ci >= 0 ? [cellRef.s.col[ci*3], cellRef.s.col[ci*3+1], cellRef.s.col[ci*3+2]] : hex('#6b4a2e');
    addP(K_DEB, x + Math.cos(a) * r * 0.4, groundH(x, z) + 0.3, z + Math.sin(a) * r * 0.4, Math.cos(a) * sp, R(4, 11), Math.sin(a) * sp, R(10, 18), R(0.25, 0.45), mix(c, hex('#4a3324'), 0.5));
  }
}
function forTreesNear(x, z, r, fn) {
  for (let si = Math.floor((z - r) / SEG); si <= Math.floor((z + r) / SEG); si++) {
    const s = segs.get(si); if (!s) continue;
    for (const t of s.trees) { const d = Math.hypot(t.x - x, t.z - z); if (d < r) fn(t, d); }
  }
}
function igniteNear(x, z, r, gen = 0) {
  forTreesNear(x, z, r, (t, d) => {
    if (d < r * 0.4 && t.s < 2) { t.s = 2; for (let i = 0; i < 3; i++) fire(t.x, groundH(t.x, t.z) + 1.5, t.z); }
    else if (t.s === 0) { t.s = 1; t.t = R(0, 0.6); t.gen = gen; t.cd = R(0.2, 0.6); }
  });
}
function hitBuildings(x, y, z, r) {
  for (const b of buildings) {
    if (x < b.x - r || x > b.x + b.w * BVS + r || z < b.z - r || z > b.z + b.d * BVS + r) continue;
    const rv = r / BVS, cx = (x - b.x) / BVS, cy = (y - b.y) / BVS, cz = (z - b.z) / BVS;
    let removed = 0;
    for (let j = 0; j < b.hh; j++) for (let k = 0; k < b.d; k++) for (let i = 0; i < b.w; i++) {
      const idx = (j * b.d + k) * b.w + i; if (!b.vox[idx]) continue;
      const d = Math.hypot(i + 0.5 - cx, (j + 0.5 - cy) * 0.7, k + 0.5 - cz) + (hash(i * 13 + j, k * 7 + j) - 0.5) * 1.4;
      if (d < rv) {
        if (rnd() < 0.3) addP(K_DEB, b.x + (i + 0.5) * BVS, b.y + (j + 0.5) * BVS, b.z + (k + 0.5) * BVS, R(-6, 6), R(3, 10), R(-6, 6), R(10, 18), BVS * 0.8, mix(BCOL[b.vox[idx]], CHAR, 0.3));
        b.vox[idx] = 0; removed++;
      } else if (d < rv * 1.7) b.burn[idx] = 1;
    }
    if (!removed) continue;
    for (let k = 0; k < b.d; k++) for (let i = 0; i < b.w; i++) {
      const col = [];
      for (let j = 0; j < b.hh; j++) { const idx = (j * b.d + k) * b.w + i; if (b.vox[idx]) col.push([b.vox[idx], b.burn[idx]]); }
      const full = b.hh;
      for (let j = 0; j < full; j++) { const idx = (j * b.d + k) * b.w + i; b.vox[idx] = 0; b.burn[idx] = 0; }
      let j = 0;
      for (const [c, bn] of col) { const idx = (j * b.d + k) * b.w + i; b.vox[idx] = c; b.burn[idx] = bn; j++; }
      if (col.length < full && col.length > 0 && rnd() < 0.5) { const idx = (j * b.d + k) * b.w + i; if (j < full) { b.vox[idx] = 6; b.burn[idx] = 1; } }
    }
    emitters.push({ x, y: Math.max(b.y + 0.5, y), z, t: R(5, 8), fire: true, s: 1.0 });
  }
}
function splash(x, y, z, m, oil) {
  vfx.water(x, z, m, oil);
  const n = Math.floor(8 + Math.min(40, m));
  for (let i = 0; i < n; i++) addP(K_SPLASH, x + R(-0.6, 0.6), y + 0.2, z + R(-0.6, 0.6), R(-2, 2), R(6, 14), R(-2, 2), R(0.5, 1.0), R(0.25, 0.5), rnd() < 0.5 ? hex('#e6e8ea') : hex('#9ccede'));
  sfx('splash');
}
function toWreck(c, burn) {
  const gh0 = topAt(c.x, c.z);
  const pts = c.o.map(o => { const p = qrot(c.q, o); return [c.x + p[0], c.y + p[1], c.z + p[2], o[3]]; });
  let minY = 1e9; for (const p of pts) minY = Math.min(minY, p[1]);
  const shift = gh0 + c.vs * 0.5 - minY;
  for (const p of pts) if (typeAt(p[0], p[2]) !== 10) wrecks.push({ x: p[0], y: p[1] + shift, z: p[2], s: c.vs, q: c.q, c: mix(p[3], CHAR, 0.55) });
  if (burn) emitters.push({ x: c.x, y: gh0 + 0.6, z: c.z, t: R(4, 7), fire: true, s: 0.8 });
}
function landChunk(c, gh) {
  if (typeAt(c.x, c.z) === 10) return; // nothing to land on
  if (typeAt(c.x, c.z) === 3) { splash(c.x, gh, c.z, c.mass, c.core || c.mass > 110); return; }
  if (LV.ice && typeAt(c.x, c.z) === 9 && c.mass >= 6 && c.mass < 14) { explode(c.x, gh + 0.3, c.z, 0.5); breakIce(c.x, c.z, 2.1); splash(c.x, gh, c.z, c.mass, false); return; }
  if (LV.ice && typeAt(c.x, c.z) === 9 && c.mass >= 14) { const size = 0.8 + Math.min(2.0, c.mass / 45); explode(c.x, gh + 0.5, c.z, size); sfx('chunkLand', { vol: 0.7 }); crater(c.x, c.z, 1.2 + Math.sqrt(c.mass) * 0.3, 0.3); splash(c.x, gh, c.z, c.mass, c.core); return; }
  if (c.soft) { sfx('chunkLand', { vol: 0.5 }); crater(c.x, c.z, 0.9, 0.05); for (let i = 0; i < 6; i++) smoke(c.x, gh + 0.4, c.z, 0.7); toWreck(c, true); return; }
  if (c.mass >= 14) {
    const size = 0.8 + Math.min(2.0, c.mass / 45);
    explode(c.x, gh + 0.5, c.z, size); sfx('chunkLand', { vol: 0.6 + 0.4 * Math.min(1, (size - 0.8) / 2) });
    crater(c.x, c.z, 1.0 + Math.sqrt(c.mass) * 0.32, 0.5 + size * 0.3);
    igniteNear(c.x, c.z, 1.5 + size * 1.3);
    hitBuildings(c.x, gh, c.z, 0.8 + size * 0.9);
    if (size > 1.4) shake(0.22, 2);
    toWreck(c, true);
  } else if (c.mass >= 4) { explode(c.x, gh + 0.3, c.z, 0.5); sfx('explodeSmall', { vol: 0.6 }); crater(c.x, c.z, 0.9, 0.12); toWreck(c, c.mass > 8); }
  else toWreck(c, false);
}
// shell classes by shooter: [length, radius] in pixels. 0 fighter MG, 1 tank / turret / bomber, 2 heavy tank, 3 gunship ring (round)
const SHELL = [[4, 1.5], [6, 2], [8, 2.4], [0, 2.6], [11, 3.6], [10, 1.6], [5, 2.5]]; // 5: the fast shell GALE FALCON meets (red-orange, long; violet until 82), 6: the leading shell's, unused since 81 // 4: the large fast shell of those who found the ship (searchlight, flak, blimp)
let fireSrc = null; // the enemy currently firing, for telemetry
let firedCount = 0; // telemetry
// Each ship meets its own shots (META_DESIGN.md §3, step 5): fans (fan/fanK) and single aimed shells (one()) are fired as STANDARD's, or
//   GALE FALCON: a fan of up to 3 becomes one fast shell (1.4 times), a wider one a burst of 3 fast shells along the aim (1.25 times, 0.08 s apart);
//     fast shells red-orange (c 5; violet until 82, the author: the leading shells' red for the fast ones). (Until 80 every 5th single aimed shell led the ship, red-orange, c 6: removed, the author found it did not work.)
//   IRON CONDOR: each shell of a fan or a single shell has a second one behind it along the same line, slower (0.75 / 0.7 times).
// Heavy shells (c 4), walls, rings, sprays and the bosses' set pieces are the same for all. STANDARD sets no volley: its rules are as they were.
let volley = null; // { k: 'fan' | 'one', n: shells of the volley as STANDARD's, left: calls of eFire it still covers }
function one() { if (SHIP.id !== 'standard') volley = { k: 'one', n: 1, left: 1, src: fireSrc }; }
function eFire(sx, sy, ang, spd, c = 1) {
  let v = volley; if (v && v.src !== fireSrc) v = volley = null; // a volley left over (a loop that fired fewer) does not pass to another enemy
  if (v && --v.left <= 0) volley = null;
  if (!v || c === 4) return eFireNow(sx, sy, ang, spd, c);
  if (SHIP.id === 'fast') {
    if (v.k === 'fan' && v.n <= 3) return eFireNow(sx, sy, ang, spd * 1.4, 5);
    if (v.k === 'fan') {
      const src = fireSrc, o = src && src.scr ? [sx - src.scr[0], sy - src.scr[1]] : null;
      for (const t of [0.08, 0.16]) timers.push({ t, fn: () => { if (!src || src.dead || !src.scr || !o) return; const x = src.scr[0] + o[0], y = src.scr[1] + o[1]; if (!inX(x, 2) || y < 2) return; const f0 = fireSrc; fireSrc = src; eFireNow(x, y, ang, spd * 1.25, 5); fireSrc = f0; } });
      return eFireNow(sx, sy, ang, spd * 1.25, 5);
    }
    return eFireNow(sx, sy, ang, spd, c); // single aimed shells as STANDARD's (the leading shells of 54 to 80 removed in 81: the author found they did not work)
  }
  if (SHIP.id === 'power' && v.k === 'one') { eFireNow(sx, sy, ang, spd, c); return eFireNow(sx, sy, ang, spd * 0.7, c); }
  return eFireNow(sx, sy, ang, spd, c);
}
function eFireNow(sx, sy, ang, spd, c = 1) { spd *= DIFF.speed; firedCount++; vfx.muzzle(fireSrc, sx, sy, ang, c); const b = { x: sx, y: sy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, c, src: fireSrc }; if (windV && c !== 3) b.vx -= 0.5 * windV * Math.min(1.9, Math.hypot(player.sx - sx, player.sy - sy) / spd); /* gunners allow for the wind */ ebullets.push(b); if (fireSrc) fireSrc.shots = (fireSrc.shots || 0) + 1; }

/* ---------- input ---------- */
const keys = {};
let lastInput = -1e9, drag = null, paused = false, slow = false, quant = false, outline = false; // defaults: no palette quantize, no outline (author)
const nowMs = () => performance.now();
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter')) return;
  if (e.target.id === 'prog' && e.code !== 'KeyV') return;
  const k = e.code;
  if (menu && !e.repeat) { if (!/^Key[PN]$/.test(k)) { e.preventDefault(); menuKey(k); } return; }
  if (isRewKey(k) && (rew || canRewind())) { e.preventDefault(); if (!e.repeat) rewHold(); return; }
  if (rew) { e.preventDefault(); keys[k] = true; return; } // rewinding: only the keys held at its end count, for play going on from there
  if (game.state === 'cont') { // YES / NO chosen with ←→ (YES first), decided; Esc or X says NO at once; nothing in the first second (an arrow held from play does not move it)
    e.preventDefault(); if (e.repeat || game.contT > CONT_T - 1) return;
    if (/^(ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(k)) { contSel ^= 1; sfx('uiMove'); } else if (isGo(k)) { pendingCont = contSel ? 2 : 3; sfx(contSel ? 'uiOk' : 'uiBack'); } else if (isBack(k)) { pendingCont = 3; sfx('uiBack'); }
    return;
  }
  if (!SINGLE && game.state === 'result' && !attractNow() && !e.repeat && isGo(k)) { e.preventDefault(); endGo(); return; }
  if (attractNow() && !SINGLE && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && startsRun(k)) { e.preventDefault(); if (URL_RUN) beginUrlRun(); else pressStart(); return; }
  if (attractNow() && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && startsRun(k)) {
    e.preventDefault(); keys[k] = true; paused = false; restartRun(); return;
  }
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k)) e.preventDefault();
  keys[k] = true;
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(k)) lastInput = nowMs();
  if (k === 'KeyR' && SINGLE) restartRun(); // a level on its own (a development page); a run is left by P, then Esc
  if (isBack(k) && paused && RUN && game.state === 'play') quitRun();
  if (isGo(k) && !e.repeat && paused && RUN && game.state === 'play' && !attractNow()) { paused = false; return; } // a decide key resumes (88), as P does
  if (k === 'KeyP') togglePause();
  // the development keys (Shift with Q L O T G H K V F) were removed in 90; the tools set the look through __proto
});
addEventListener('keyup', e => { keys[e.code] = false; if (isRewKey(e.code)) rewRelease(); });
addEventListener('blur', () => rewRelease()); // the key's release would not be heard
/* a gamepad (91-gamepad): read each frame and turned into the keys above, so every screen answers it as it answers the keys and the rules
   see only [dx, dy, a] as before. Standard mapping: the D-pad or the left stick are the arrows; A (bottom) decides (Space), B (right) backs (Esc);
   Start pauses in a run (P) and decides elsewhere (Enter). A direction held is sent again as a repeat while its key is off (the keys are cleared
   when a run begins), as a held key's repeats do; the choice and CONTINUE ignore repeats */
const PAD_DIRS = [['ArrowUp', 12, 1, -1], ['ArrowDown', 13, 1, 1], ['ArrowLeft', 14, 0, -1], ['ArrowRight', 15, 0, 1]]; // key, button, axis, sign
const padHeld = {};
const padKey = (type, code, repeat = false) => dispatchEvent(new KeyboardEvent(type, { code, repeat, bubbles: true, cancelable: true }));
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [], down = {};
  for (const gp of pads) {
    if (!gp || !gp.connected) continue;
    const btn = i => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = i => gp.axes[i] || 0;
    for (const [k, bi, ai, sg] of PAD_DIRS) if (btn(bi) || ax(ai) * sg > (padHeld[k] ? 0.35 : 0.5)) down[k] = true; // a little hysteresis on the stick
    if (btn(0)) down.Space = true;
    if (btn(1)) down.Escape = true;
    if (btn(9)) down.Start = true;
    if (btn(7)) down.KeyR = true; // the right trigger, held: rewind
  }
  for (const k of new Set([...Object.keys(down), ...Object.keys(padHeld)])) {
    const code = k === 'Start' ? padHeld.Start || (inPlay() ? 'KeyP' : 'Enter') : k; // Start keeps the key it pressed until it is let go
    if (down[k] && !padHeld[k]) { padHeld[k] = code; padKey('keydown', code); }
    else if (!down[k] && padHeld[k]) { delete padHeld[k]; padKey('keyup', code); }
    else if (down[k] && k.startsWith('Arrow') && !keys[k] && !menu && game.state === 'play') padKey('keydown', k, true);
  }
}
cv.addEventListener('pointerdown', e => { if (menu) { menuClick(e); return; }
  { const r = cv.getBoundingClientRect(), hx0 = (e.clientX - r.left) * W / r.width, hy0 = (e.clientY - r.top) * H / r.height;
    if (rew && !rew.hold && onRewBtn(hx0, hy0) || TOUCH && !paused && canRewind() && onRewBtn(hx0, hy0)) { rewPtr = e.pointerId; cv.setPointerCapture(e.pointerId); rewHold(); return; } // the rewind button, held
    if (rew) return;
    if (!SINGLE && game.state === 'result' && !attractNow()) { endGo(); return; } // a tap goes on, as a decide key
    if (TOUCH && inPlay() && paused) { if (Math.abs(hy0 - PZ_TTL - 3) < 10) quitRun(); else if (Math.abs(hy0 - PZ_RES - 3) < 10) paused = false; return; } // PAUSE: RESUME or TITLE (a mouse: P resumes, as before)
    if (TOUCH && inPlay() && hx0 > W - PZ_BTN - 6 && hy0 > H - PZ_BTN - 6) { paused = true; return; } // the pause button
  } if (game.state === 'cont') { const r = cv.getBoundingClientRect(); pendingCont = e.clientX - r.left < r.width / 2 ? 2 : 3; return; } if (attractNow()) { paused = false; if (SINGLE) restartRun(); else { pressStart(); return; } } cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, sx: player.sx, sy: player.sy }; lastInput = nowMs(); });
cv.addEventListener('pointermove', e => {
  if (!drag) return;
  const k = W / cv.clientWidth;
  dragTarget = { x: clamp(drag.sx + (e.clientX - drag.x) * k * 1.15, 10 - SIDE, W - 10 + SIDE), y: clamp(drag.sy + (e.clientY - drag.y) * k * 1.15, 40, H - 14) };
  lastInput = nowMs();
});
const endDrag = () => { drag = null; dragTarget = null; };
const ptrEnd = e => { if (e.pointerId === rewPtr) { rewPtr = null; rewRelease(); } else endDrag(); };
cv.addEventListener('pointerup', ptrEnd); cv.addEventListener('pointercancel', ptrEnd);
/* P pauses. The development keys of the look and sound (Shift with T Q L O G H K F V) were removed in 90: the defaults stay, and the tools set
   what they need through __proto (setHaze, setDith, setVfx, toggleEra, toggleProg) */
function togglePause() { paused = !paused; }
// a decide key or a tap at the end of a run: the next part of the end; on the records, the choice
function endGo() {
  lastInput = nowMs();
  if (RUN && endPhase().k !== 'records') { if (endT() > 0.5) endSkip += endPhase().t1 - endT(); return; }
  if (RUN ? endT() > endPhase().t0 + 0.5 : game.resultT > 1.5) { if (URL_RUN) beginUrlRun(); else openMenu(); }
}
/* a screen that is touched, not typed on (or ?touch=1): prompts say TAP, a pause button II in the lower right corner during a run,
   PAUSE offers RESUME and TITLE to tap (78-touch) */
const TOUCH = /[?&]touch=1/.test(location.search) || matchMedia('(pointer: coarse)').matches;
const tapPrompt = () => TOUCH ? 'TAP TO START' : 'PRESS SPACE';
const PZ_BTN = 26, PZ_RES = 182, PZ_TTL = 204; // the button's size from the corner; the rows RESUME and TITLE under PAUSE
const inPlay = () => !!RUN && game.state === 'play' && !attractNow();
// paused in a run, Esc or X: the run is given up, back to the title (the run's end is recorded as a quit)
function quitRun() { closeRun('quit=1'); paused = false; lastInput = nowMs(); toDemo(); att = { k: 'title', t: nowMs() }; bgmTick(); }
function toggleSound() { soundOn = !soundOn; sfxClear(); if (soundOn) audioStart(); }
// sound texture for comparison (tools only since 90): the era chain (about 7.75 kHz, OKI ADPCM) or the clean synthesis
function toggleEra() { eraOn = !eraOn; sfxClear(); if (AC) { bakeAll(eraOn ? 'era' : 'raw'); bgm.bake(eraOn ? 'era' : 'raw', false, [LV.music, LV.bossMusic || 'boss']); } } // the music keeps the old texture until the new one is baked
// sound is on from the start, but a browser lets a page make sound only after the first key or click: start it then
function audioStart() { if (!soundOn) return; audioOn(); if (AC.state !== 'running' && !document.hidden) AC.resume(); }
for (const ev of ['keydown', 'pointerdown', 'touchstart']) addEventListener(ev, () => audioStart(), { capture: true, passive: true });

/* ---------- update ---------- */
let hInput = null;
// The ships (META_DESIGN.md 3). speed: px/s on each axis, for every input. guns: streams as [place beside the nose, angle], and how many of that
// gun's shots may be on screen; look: how a gun's shots are drawn (0 fan, 1 needle, 2 heavy).
const fanOf = as => as.map(a => [a * 30, a]);
const SHIPS = [
  { id: 'standard', name: 'EMBER HAWK', speed: 170, guns: [{ s: fanOf([-0.2, -0.1, 0, 0.1, 0.2]), max: 10, look: 0 }], model: () => T_PLAYER },
  { id: 'fast', name: 'GALE FALCON', speed: 215, diff: { rate: 1.25, speed: 1.1 }, diffRev: { fan: 1, rate: 1.15, speed: 1.1 } /* 82: 1.1 left it level with EMBER HAWK once REVERSE's speed met the cap; 1.25 put it above CONDOR */, bossDiff: { rate: 1.3 }, /* 81-diff: harder than EMBER HAWK in both orders (the author: STANDARD easiest, then FALCON, then CONDOR); its speed dodges fast shells, so the rate does most */ /* bosses: its fans come as single shells, and it lost about 0.6 times EMBER HAWK's ships to them */ /* REVERSE: its fans turned into fast shells left it far easier than the others there (step 6) */ guns: [{ s: [[-6, 0], [0, 0], [6, 0]], max: 12, look: 1 }], model: () => T_FALCON },
  { id: 'power', name: 'IRON CONDOR', speed: 130, diff: { rate: 1.1 }, diffRev: { rate: 1.08 }, /* 82: 1.05 left it level with FALCON, 1.15 gave 9.6 continues */ bossDiff: { rate: 1.35 }, /* 81-diff: the hardest of the three; slow, it is hurt most by REVERSE's faster shells (rate 1.3 more there gave 12.7 continues) */ /* bosses: it lost about 0.55 times EMBER HAWK's ships to them */ guns: [{ s: fanOf([-0.2, -0.1, 0, 0.1, 0.2]), max: 10, look: 0 }, { s: [[0, 0]], max: 5, look: 2 }], model: () => T_CONDOR }
];
const SHOT_CD = 1 / 18, SHOT_V = 620;
const SHOT_SFX = { standard: 'shot', fast: 'shotFast', power: 'shotPower' }; // each ship's own shot sound
const SHIP0 = Math.max(0, Math.min(SHIPS.length - 1, (parseInt((/[?&]ship=(\d+)/.exec(location.search) || [])[1], 10) || 1) - 1));
let shipI = 0, SHIP = SHIPS[0];
function loadShip(i) { shipI = clamp(i | 0, 0, SHIPS.length - 1); SHIP = SHIPS[shipI]; playerModel = makeModel(SHIP.model()); setDiff(); buildScript(); }
/* ---------- input ----------
   Everything the player does in one tick is reduced to [dx, dy, a]: the ship's move in screen pixels
   (in steps of 1/16 px) and the answer to CONTINUE (2 yes, 3 no; 0 otherwise. The slot held a bomb until the bombs were removed,
   so recordings keep their form). The rules only ever see this, so a recorded run
   replays exactly, whatever the input came from (keys, drag, the demo autopilot, a test bot). */
const TICK = 1 / 60;
let contSel = 1, pendingCont = 0, dragTarget = null, curInput = [0, 0, 0];
// attract: nobody has started a run; the autopilot flies and any key (but the development keys) or a click starts a run from the beginning.
// A run the person started stays theirs to its end, however long they give no input.
let attract = true;
const attractNow = () => attract && hInput === null; // in review mode too: the autopilot before the first run is not recorded
// one set of keys on every screen (75-keys): choose with the arrows or WASD, decide with Space, Enter or Z, back / no with Esc or X
const isGo = k => k === 'Space' || k === 'Enter' || k === 'NumpadEnter' || k === 'KeyZ', isBack = k => k === 'Escape' || k === 'KeyX';
const startsRun = k => /^(Arrow(Up|Down|Left|Right)|Space|Enter|NumpadEnter|Digit\d|Numpad\d)$/.test(k) || (/^Key[A-Z]$/.test(k) && !/^Key[PN]$/.test(k)); // P pauses, N downloads the review's recordings
let demo = false, demoRun = false; // the autopilot is flying now / has flown in this run (display only, never read by the rules)
const q16 = v => Math.round(v * 16) / 16;
function gatherInput() {
  const dt = TICK;
  let dx = 0, dy = 0, b = 0;
  const manual = !attractNow();
  demo = !manual; if (demo) demoRun = true;
  if (hInput) {
    const sp = SHIP.speed * dt, l = Math.hypot(hInput.x, hInput.y) || 1;
    dx = hInput.x / l * sp; dy = hInput.y / l * sp;
    if (hInput.ans) { b = hInput.ans; hInput.ans = 0; }
  } else if (manual) {
    const sp = SHIP.speed * dt; // on each axis, keys and drag alike
    if (dragTarget) { dx = clamp(dragTarget.x - player.sx, -sp, sp); dy = clamp(dragTarget.y - player.sy, -sp, sp); }
    else {
      if (keys.ArrowLeft || keys.KeyA) dx -= sp;
      if (keys.ArrowRight || keys.KeyD) dx += sp;
      if (keys.ArrowUp || keys.KeyW) dy -= sp;
      if (keys.ArrowDown || keys.KeyS) dy += sp;
    }
  } else { // demo autopilot (input side: it uses its own randomness, never the rules')
    let tgt = null, best = -1e9;
    for (const e of enemies) {
      if (e.dead || e.state === 1 || !e.scr || e.scr[1] < 12 || e.scr[1] > player.sy - 24) continue;
      if (e.hidden) continue; const pri = e.type === 'b' || e.kind === 'h' || e.type === 'B' ? 3 : e.type === 't' ? 2 : 1, sc = pri * 1000 - Math.abs(e.scr[0] - player.sx);
      if (sc > best) { best = sc; tgt = e; }
    }
    let tx = tgt ? tgt.scr[0] : W / 2 + Math.sin(time * 0.5) * 50, ty = tgt ? clamp(tgt.scr[1] + 80, 150, 280) : 258 + Math.sin(time * 0.7) * 14;
    for (const bl of ebullets) { const ddx = bl.x - player.sx, ddy = bl.y - player.sy; if (ddy > -75 && ddy < 10 && Math.abs(ddx) < 16) tx = player.sx + (ddx > 0 ? -34 : 34); }
    for (const e of enemies) { if (e.dead || e.state || e.type === 't' || e.water || !e.scr) continue; const ddx = e.scr[0] - player.sx, ddy = e.scr[1] - player.sy; if (ddy > -60 && ddy < 50 && Math.abs(ddx) < e.hb[0] + 14) tx = player.sx + (ddx > 0 ? -40 : 40); }
    const sp = SHIP.speed * (165 / 170) * dt;
    dx = clamp(tx - player.sx, -sp, sp); dy = clamp(ty - player.sy, -sp * 0.6, sp * 0.6);
  }
  if (game.state === 'cont') { dx = dy = 0; b = pendingCont || b; } else contSel = 1; pendingCont = 0; // asked to CONTINUE: only the answer counts (2 yes, 3 no)
  return [q16(dx), q16(dy), b];
}
// one rules step with a given input
function tickOnce(inp) { curInput = inp; update(TICK); outside++; try { vfx.tick(TICK); } finally { outside--; } }
function updatePlayer(dt) {
  player.fireCd -= dt; player.inv -= dt;
  if (player.dead > 0 || game.over) { // destroyed: no ship for a moment, then a new one at the bottom centre, invincible for SAFE_T
    player.dead -= dt;
    if (player.dead <= 0 && game.state === 'play') { player.dead = 0; Object.assign(player, { sx: W / 2, sy: 262, vx: 0, roll: 0, inv: SAFE_T, fireCd: 0 }); dragTarget = null; drag = null; }
    return;
  }
  const ox = player.sx;
  player.sx += curInput[0]; player.sy += curInput[1];
  player.sx = clamp(player.sx, 10 - SIDE, W - 10 + SIDE); player.sy = clamp(player.sy, 40, H - 14);
  player.vx = (player.sx - ox) / Math.max(dt, 1e-4);
  player.roll += (clamp(player.vx * 0.006, -0.6, 0.6) - player.roll) * Math.min(1, dt * 8);
  // the shot: only so many of a gun's shots on screen at once. They vanish when they hit, so the closer you fly to a target
  // the faster you can fire and the more streams connect.
  if (player.fireCd <= 0) {
    let fired = false;
    for (let g = 0; g < SHIP.guns.length; g++) {
      const G = SHIP.guns[g]; let n = 0; for (const q of pshots) if (q.g === g) n++;
      if (n + G.s.length > G.max) continue;
      for (const [o, a] of G.s) pshots.push({ x: player.sx + o, y: player.sy - 12, vx: Math.sin(a) * SHOT_V, vy: -Math.cos(a) * SHOT_V, g });
      fired = true;
    }
    if (fired) { player.fireCd = SHOT_CD; if (!endFlying()) sfx(SHOT_SFX[SHIP.id] || 'shot'); } // the rules fire on after a run's end; once the ship has left nothing is heard (80-noland)
  }
}
function updateEnemies(dt) {
  const pw = fromScreen(player.sx, player.sy, PLAYER_Y);
  for (const e of enemies) {
    if (e.dead) continue;
    if (e.hp0 === undefined) e.hp0 = e.max || e.hp;
    e.t += dt; e.flash -= dt;
    if (e.sunkT !== undefined) { sinkUpdate(e, dt); continue; }
    const ox = e.x, oz = e.z;
    if (e.type === 'f') {
      fighterBrain(e, dt, pw[0]);
      e.rel += e.vrel * dt;
      let nx;
      if (e.pat === 'cross') nx = e.x0 + e.vx * e.t;
      else if (e.pat === 'sine') nx = e.c + Math.sin(e.t * 2.6 + e.ph) * e.amp * e.side;
      else nx = e.x;
      const dx = (nx - e.x) / Math.max(dt, 1e-4); e.x = nx; e.z = camZ + e.rel;
      if (e.pat === 'behind') e.yaw = e.turnYaw ?? Math.PI;
      else e.yaw = Math.atan2(-dx, -e.vrel) * (e.pat === 'cross' ? 1 : 0.6);
      e.roll = clamp(-dx * 0.09, -0.8, 0.8);
      if (e.rel < -95 || e.rel > 110 || Math.abs(e.x) > 70) { e.dead = true; e.escaped = true; }
    } else if (e.type === 'a') {
      airUpdate(e, dt, pw);
    } else if (e.type === 'B') {
      bossUpdate(e, dt);
    } else if (e.type === 'b') {
      const tgt = 24 - Math.max(0, e.t - e.dwell) * 5;
      if (e.state === 0) { e.vrel += ((tgt - e.rel) * 0.7 - e.vrel) * Math.min(1, dt * 3); e.x = e.x0 + Math.sin(e.t * 0.9) * 6; e.roll = Math.cos(e.t * 0.9) * -0.15; }
      else { e.vrel -= dt * 10; e.roll += dt * 2.5 * e.rs; e.pitch += dt * 0.4; }
      e.rel += e.vrel * dt; e.z = camZ + e.rel;
      if (e.rel < -100) { e.dead = true; e.escaped = e.state === 0; }
      e.smT -= dt;
      if (e.smT <= 0) {
        e.smT = 0.04;
        const hpF = e.hp / e.max;
        if (hpF < 0.6 || e.state === 1) {
          const q = entQ(e);
          const engs = e.model.filter(v => v.alive && v.tag === 1);
          if (engs.length) {
            const v = engs[(Math.floor(e.t * 3) * 7) % engs.length], p = voxWorld(e, v, q, q);
            smoke(p[0], p[1], p[2], 0.7);
            if (hpF < 0.3 || e.state === 1) fire(p[0], p[1], p[2], 0.8);
          }
        }
      }
      if (e.state === 1) {
        e.dieT += dt; e.popT -= dt;
        if (e.popT <= 0) {
          e.popT = R(0.045, 0.08);
          const alive = e.model.filter(v => v.alive);
          if (alive.length) {
            const q = entQ(e), v = alive[Math.floor(rnd() * alive.length)], p = voxWorld(e, v, q, q);
            explode(p[0], p[1], p[2], R(0.5, 0.7)); sfx('dyingPop');
            chip(e, p[0], p[1] - e.vs, p[2], 3);
          }
        }
        if (e.dieT > 0.6) {
          e.dead = true; explode(e.x, e.y, e.z, 2.4); fracture(e, 7, 7, true); shake(0.35, 3); sfx('explodeLarge');
        }
      }
    } else {
      if (e.kind === 'h' && e.state === 1) { // heavy tank dying: stops, small blasts, then the big one
        e.dieT += dt; e.popT -= dt;
        if (e.popT <= 0) {
          e.popT = R(0.06, 0.1);
          const alive = e.model.filter(v => v.alive);
          if (alive.length) { const q = entQ(e), v = alive[Math.floor(rnd() * alive.length)], p = voxWorld(e, v, q, turretQ(e, q)); explode(p[0], p[1], p[2], R(0.5, 0.7)); sfx('dyingPop'); }
        }
        if (e.dieT > 0.5) { e.dead = true; tankDeath(e); }
      }
      else if (e.kind === 'boat') { // along the river, easing towards the player's column within the water
        // it keeps to the water: it stops short of land ahead, and does not follow the river where that leaves the screen
        const wet = (x, z) => typeAt(x, z) === 3, sz = e.dir * (e.dir > 0 ? 2.4 : 1.5) * dt;
        if (wet(e.x, e.z + e.dir * 7) && wet(e.x - 1.6, e.z + e.dir * 5) && wet(e.x + 1.6, e.z + e.dir * 5)) e.z += sz;
        const goal = clamp(pw[0], e.x0 - 11, e.x0 + 11); e.vx = (e.vx || 0) + (clamp((goal - e.x) * 0.8, -2.6, 2.6) - (e.vx || 0)) * Math.min(1, dt * 1.5);
        for (const o of enemies) if (o !== e && !o.dead && o.state === 0 && (o.kind === 'boat' || o.kind === 'sea' && o.low) && Math.abs(o.z - e.z) < 11 && Math.abs(o.x - e.x) < 8) e.vx += (o.x > e.x || o.x === e.x && o.t > e.t ? -1 : 1) * (8 - Math.abs(o.x - e.x)) * 1.6 * dt;
        e.vx = clamp(e.vx, -3.2, 3.2);
        const side = Math.sign(e.vx) * 4; if (!wet(e.x + side, e.z - 4) || !wet(e.x + side, e.z + 4)) e.vx = 0;
        const dxv = e.vx; e.x += dxv * dt;
        /* the bow turns the way it moves */ const ty = e.dir > 0 ? Math.PI + dxv * 0.08 : -dxv * 0.08; e.yaw += clamp(ty - e.yaw, -1.2 * dt, 1.2 * dt); e.roll = Math.sin(e.t * 2.1) * 0.04;
        if (rnd() < dt * 8) addP(K_SPLASH, e.x + R(-0.8, 0.8), 0.6, e.z - e.dir * 4.5, R(-0.6, 0.6), R(0.6, 1.6), -e.dir * R(0, 1.5), R(0.3, 0.6), R(0.25, 0.4), hex('#8a9a8a'));
      }
      else if (e.kind === 'n') nestUpdate(e, dt);
      else if (e.kind === 'lamp') { lampUpdate(e, dt); }
      else if (e.kind === 'flak') flakUpdate(e, dt);
      else if (e.kind === 'sled' || e.kind === 'ammo') sledUpdate(e, dt, pw);
      else if (e.kind === 'sub') subUpdate(e, dt);
      else if (e.kind === 'sam') samUpdate(e, dt);
      else if (e.kind === 'well') { /* a wellhead does nothing */ }
      else if (e.kind === 'buggy') buggyUpdate(e, dt);
      else if (e.kind === 'dest') destUpdate(e, dt);
      else if (e.kind === 'aa') aaUpdate(e, dt);
      else if (e.kind === 'barge') { /* at anchor */ }
      else if (e.kind === 'pt') ptUpdate(e, dt, pw);
      else if (e.static) { /* fixed gun */ }
      else if (e.path) { // drive along an authored path, then hold position
        const nx = e.path[e.pi + 1];
        if (nx && driveToward(e, nx[0], nx[1], 2.6, 1.2, dt)) e.pi++;
      }
      else if (e.road) { // follow a point that runs back along the road (toward smaller s); the hull turns at corners instead of snapping
        const heavy = e.kind === 'h', p = roadPoint(e.s), cx = p.x + p.dz * e.lane, cz = p.z - p.dx * e.lane;
        if (Math.hypot(cx - e.x, cz - e.z) < 1.2) e.s -= (heavy ? 2.6 : 4) * dt;
        driveToward(e, cx, cz, heavy ? 2.6 : 4, heavy ? 1.2 : 2.5, dt);
      }
      else { e.x += e.dir[0] * 3.5 * dt; e.z += e.dir[1] * 3.5 * dt; e.yaw = Math.atan2(-e.dir[0], -e.dir[1]); }
      if (e.kind !== 'sub' && e.kind !== 'boat' && e.kind !== 'pt' && e.kind !== 'dest' && e.kind !== 'barge' && wetUnder(e)) { sinkEnemy(e); continue; }
      e.y = e.kind === 'sub' ? 0.3 - (e.sink || 0) * 2 - Math.max(0, 0.5 - (e.up || 0)) * 4 : e.kind === 'boat' || e.kind === 'pt' ? 0.55 : e.kind === 'dest' ? 0.5 - (e.sinkY || 0) : e.kind === 'barge' ? 0.5 : groundH(e.x, e.z) + e.vs * 0.5;
      if (e.dead && e.kind === 'n') continue; // burnt out just now
      if (e.kind === 'h' && (e.hp < e.max * 0.6 || e.state === 1)) { // damaged heavy tank smokes from the engine deck
        e.smT -= dt;
        if (e.smT <= 0) { e.smT = 0.06; const q = entQ(e), p = qrot(q, [0, 2.5 * e.vs, 5 * e.vs]); smoke(e.x + p[0], e.y + p[1], e.z + p[2], 0.8); if (e.hp < e.max * 0.3 || e.state === 1) fire(e.x + p[0], e.y + p[1], e.z + p[2], 0.8); }
      }
      const aw = Math.atan2(-(pw[0] - e.x), -(pw[1] - e.z));
      let dy = aw - e.yaw - e.tyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      e.tyaw += clamp(dy, -4 * dt, 4 * dt);
      if (e.z < camZ - 52) { e.dead = true; e.escaped = true; }
    }
    e.wvx = (e.x - ox) / Math.max(dt, 1e-4); e.wvz = (e.z - oz) / Math.max(dt, 1e-4);
    if (Math.abs(e.wvz) > 60) e.wvz = SCROLL;
    { const ps0 = e.scr; e.scr = toScreen(e.x, e.y + 0.4, e.z); if (ps0) { e.svx = (e.scr[0] - ps0[0]) / Math.max(dt, 1e-4); e.svy = (e.scr[1] - ps0[1]) / Math.max(dt, 1e-4); stepCheck(e, ps0, e.scr); } }
    if (e.onT === undefined && !e.hidden && inX(e.scr[0]) && e.scr[1] > 0 && e.scr[1] < H) e.onT = time;
    if (e.type !== 't') { // air units: visibility counts the plane and its shadow together
      // "seen" once the plane itself has been on screen; it leaves only after plane and shadow have both
      // stayed off screen for 0.3 s (a shadow grazing the edge must not make it vanish on the way in)
      const vis = e.ark || airVisible(e);
      if (!e.ark && !e.truef && e.t <= dt + 1e-6 && vis && e.kind !== 'mine' && e.kind !== 'missile' && e.kind !== 'ball' && e.kind !== 'tmine' && e.kind !== 'dart') game.log.popIn.push([+time.toFixed(2), e.kind, e.pat || '']);
      if (bodyVisible(e)) e.seen = true;
      e.offT = vis ? 0 : (e.offT || 0) + dt;
      if (e.seen && e.offT > 0.3 && !e.dead && !(e.segs && !e.fleeing && e.state === 0)) { e.dead = true; e.escaped = e.state === 0; e.leftClean = true; }
    }
    // firing
    if (e.state === 0 && !e.hidden && e.scr[1] > 8 && e.scr[1] < H * 0.72 && inX(e.scr[0])) {
      e.fireCd -= dt * DIFF.rate;
      if (e.fireCd <= 0) {
        fireSrc = e;
        const ang = Math.atan2(player.sy - e.scr[1], player.sx - e.scr[0]);
        if (e.type === 'b' || e.kind === 'h') sfx('enemyFire'); // only the big ones are heard firing
        if (e.kind === 'gun') {
          if (e.fmode++ % 2 === 0) { e.fireCd = 0.8; const ph = rnd() * 6.283; for (let i = 0; i < 16; i++) eFire(e.scr[0], e.scr[1], ph + i * 6.283 / 16, 105, 3); }
          else { e.fireCd = 0.9; for (const o of fanK(1, 0.16)) eFire(e.scr[0], e.scr[1] + 8, ang + o, 175); }
        }
        else if (e.type === 'b') { e.fireCd = 1.3; for (const o of fanK(3, 0.17)) eFire(e.scr[0], e.scr[1] + 8, ang + o, 165); }
        else if (e.kind === 'h') {
          if (e.fmode++ % 2 === 0) { e.fireCd = 0.8; for (const o of fanK(2, 0.22)) eFire(e.scr[0], e.scr[1], ang + o, 120, 2); }
          else { e.fireCd = 1.3; for (const sp of [125, 145, 165]) eFire(e.scr[0], e.scr[1], ang, sp, 2); }
        }
        else if (e.kind === 'boat') { e.fireCd = R(1.7, 2.3); for (const sp of tier() === 1 ? [130] : [130, 155]) eFire(e.scr[0], e.scr[1], ang, sp, 1); }
        else if (e.kind === 'ammo' || e.kind === 'sub' || e.kind === 'well' || e.kind === 'aa' || e.kind === 'dest' || e.kind === 'barge') e.fireCd = 1e9;
        else if (e.kind === 'pt') { e.fireCd = R(1.8, 2.4); one(), eFire(e.scr[0], e.scr[1], ang, 140, 1); }
        else if (e.kind === 'buggy' && !farOff(e.scr)) e.fireCd = 0.2; // not at point-blank
        else if (e.kind === 'buggy') { e.fireCd = R(2.0, 2.6); one(), eFire(e.scr[0], e.scr[1], ang, 150, 0); }
        else if (e.kind === 'sled') { e.fireCd = R(1.9, 2.5); for (const o of fan(tier() < 3 ? [0] : [-0.14, 0.14])) eFire(e.scr[0], e.scr[1], ang + o, 140, 1); }
        else if (e.kind === 'n') { e.fireCd = R(1.8, 2.4); for (const o of fan(tier() < 3 ? [0] : [-0.1, 0.1])) eFire(e.scr[0], e.scr[1], ang + o, 120); }
        else if (e.static) { e.fireCd = R(2.4, 3.0); one(), eFire(e.scr[0], e.scr[1], ang, 115); }
        else if (e.type === 't') { e.fireCd = R(1.6, 2.2); one(), eFire(e.scr[0], e.scr[1], ang, 150); }
        else if (e.pat === 'sine' || e.pat === 'dive') { e.fireCd = R(1.4, 2.2); one(), eFire(e.scr[0], e.scr[1], ang, 190, 0); }
        else e.fireCd = 99;
      }
    }
  }
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].dead) { const e = enemies[i];
    if (e.type === 'B') { game.bossDone = time; game.bossResult = e.scored ? 'down' : 'fled'; game.log.boss = [e.scored ? 1 : 0, +(time - (game.trueAt || BOSS_T)).toFixed(1)]; if (e.truef) game.log.trueBoss = game.log.boss; }
    game.log.enemies.push([e.kind === 'f' ? e.pat : e.kind, e.scored ? 1 : 0, e.shots || 0, e.hitsCaused || 0, e.onT !== undefined ? +(time - e.onT).toFixed(2) : 0]);
    if (e.type !== 't' && e.kind !== 'mine' && e.kind !== 'missile' && e.kind !== 'ball' && e.kind !== 'tmine' && e.kind !== 'dart' && !e.scored && e.state === 0 && !e.leftClean && !e.ark && airVisible(e)) game.log.popOut.push([+time.toFixed(2), e.kind, e.pat || '']); if (e.escaped && !e.scored) { game.escaped++; game.log.escapes.push([+time.toFixed(2), e.kind]); } enemies.splice(i, 1); }
}
function updateShots(dt) {
  for (let i = pshots.length - 1; i >= 0; i--) {
    const s = pshots[i]; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.y < -10) { pshots.splice(i, 1); continue; }
    for (const e of enemies) {
      if (e.dead || !e.scr || e.state === 1 || e.hidden || e.sunkT !== undefined || e.kind === 'ammo' && e.scr[1] < 10 || e.burrowed || e.capT !== undefined) continue; // ammunition only once it and what stands before it can be seen
      if (e.type === 'B') { if (bossShot(e, s)) { pshots.splice(i, 1); break; } continue; }
      if (Math.abs(s.x - e.scr[0]) < e.hb[0] && Math.abs(s.y - e.scr[1]) < e.hb[1]) { if (e.kind === 'dest') { if (!destShot(e, s)) continue; } else if (e.kind === 'tort' && e.plate > 0) { e.plate--; vfx.hit(e, s.x, s.y); sfx('shotHit'); if (e.plate <= 0) plateOff(e); } else if (e.kind === 'carr') { if (!carrShot(e, s)) continue; } else if (e.kind === 'clam' && e.op < 0.4) { vfx.hit(e, s.x, s.y, true); sfx('shotBlock'); } else hitEnemy(e, s.x, s.y, 1); pshots.splice(i, 1); break; }
    }
  }
  for (let i = ebullets.length - 1; i >= 0; i--) {
    const b = ebullets[i]; if (b.g) b.vy = Math.min(190, b.vy + b.g * dt); if (windV) b.vx += windV * (b.light || 1) * dt; if (b.drag) { const f = Math.max(0, 1 - b.drag * dt); b.vx *= f; b.vy *= f; b.life -= dt; if (b.life <= 0) { ebullets.splice(i, 1); continue; } } if (b.pv) { b.pt += dt; const v = b.pv * (0.34 + 1.2 * Math.cos(b.pt * 2.7)); b.vx = b.ux * v; b.vy = b.uy * v; } if (b.turn !== undefined) { b.turn -= dt; if (b.turn > 0) { const f = Math.max(0, 1 - 2.6 * dt); b.vx *= f; b.vy *= f; } else { const a = Math.atan2(player.sy - b.y, player.sx - b.x); b.vx = Math.cos(a) * b.tv; b.vy = Math.sin(a) * b.tv; delete b.turn; } } if (b.orb) { const o = b.orb; o.r += o.vr * dt; o.a += o.w * dt; const x = o.x + Math.cos(o.a) * o.r, y = o.y + Math.sin(o.a) * o.r; b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt; if (o.r > 190) { delete b.orb; const v = Math.hypot(b.vx, b.vy) || 1; b.vx *= 130 / v; b.vy *= 130 / v; } } if (b.wv) { b.wt += dt * 7; const k = Math.cos(b.wt) * b.wv * dt; b.x += -b.wn[1] * k; b.y += b.wn[0] * k; } if (b.fuse !== undefined && (b.fuse -= dt) <= 0) { ebullets.splice(i, 1); fireSrc = b.src; airburst(b); continue; } if (b.acc) { const v = Math.hypot(b.vx, b.vy) || 1, n = Math.min(b.top, v + b.acc * dt); b.vx *= n / v; b.vy *= n / v; } b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < -10 - SIDE || b.x > W + 10 + SIDE || b.y < (b.g || b.orb || b.pv ? -90 : -10) || b.y > H + 10) { ebullets.splice(i, 1); continue; }
    if (canHit() && Math.hypot(b.x - player.sx, b.y - player.sy) < 4) { ebullets.splice(i, 1); playerHit(b.src, 'bullet'); }
  }
  if (canHit()) for (const [x0, y0, x1, y1, e] of wires()) if (segDist(player.sx, player.sy, x0, y0, x1, y1) < 5) { playerHit(e, 'body'); break; }
  // air-enemy bodies collide with the player (same penalty as a bullet)
  if (canHit()) for (const e of enemies) {
    if (e.dead || e.state !== 0 || e.type === 't' || e.water || e.y < 9 && e.type === 'a' || !e.scr) continue;
    if (Math.abs(e.scr[0] - player.sx) < e.hb[0] * 0.6 + 3 && Math.abs(e.scr[1] - player.sy) < e.hb[1] * 0.6 + 3) { playerHit(e, 'body'); break; }
  }
}
// the ship is safe from the moment the boss is beaten (its health gone), through its breaking up, to the result; or once it has fled
const canHit = () => player.inv <= 0 && !(player.dead > 0) && game.state === 'play' && !game.bossDone && !(game.boss && game.boss.state === 1);
// a bullet or a body destroys the ship: one life; with none left the game is over
function playerHit(src, how) {
  player.hits++; game.hits++; if (src) src.hitsCaused = (src.hitsCaused || 0) + 1;
  game.log.hits.push(+time.toFixed(2)); if (how === 'body') game.log.contacts.push(+time.toFixed(2)); game.log.hitSrc.push([+time.toFixed(2), src ? (src.kind === 'f' ? src.pat : src.kind) : '?', how]);
  game.lives--; player.dead = DEAD_T;
  const w = fromScreen(player.sx, player.sy, PLAYER_Y);
  explode(w[0], PLAYER_Y, w[1], 1.6);
  fracture({ x: w[0], y: PLAYER_Y, z: w[1], vs: 0.5, model: playerModel, yaw: Math.PI, pitch: 0, roll: player.roll, wvx: player.vx / PXU * 0.4, wvz: SCROLL, rs: 1 }, 6, 8, false);
  shake(0.3, 3); sfx('playerDown');
  if (game.lives <= 0) { if (RUN && RUN.credits > 0) { game.state = 'cont'; game.contT = CONT_T; pops.length = 0; /* the clock stops here: a pop left from the last kills stood on CONTINUE (87) */ } else { game.over = true; game.state = 'result'; game.resultT = 0; showResult(); } }
}
function updateChunks(dt) {
  for (let i = chunks.length - 1; i >= 0; i--) {
    const c = chunks[i];
    c.vy -= c.g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
    c.vx *= 1 - 0.2 * dt; c.vz *= 1 - 0.2 * dt;
    c.q = qnorm(qmul(qFromVec(c.w, dt), c.q));
    c.sm -= dt;
    if (c.smoke && c.sm <= 0) { c.sm = c.core ? 0.02 : 0.05; smoke(c.x, c.y, c.z, c.core ? 1.0 : 0.6, true); if (c.fire) fire(c.x, c.y, c.z, c.core ? 1.0 : 0.6); }
    const gh = topAt(c.x, c.z);
    if (LV.sky && c.y - c.vs < gh && typeAt(c.x, c.z) === 10) { c.deep = true; } if (c.deep) { if (c.y < -30) { if (c.mass >= 30) vfx.far(c.x, c.z); chunks.splice(i, 1); } continue; }
    if (c.y - c.vs < gh) { landChunk(c, gh); chunks.splice(i, 1); continue; }
    if (c.z < camZ - 70) chunks.splice(i, 1);
  }
}
function updateParticles(dt) {
  for (let i = np - 1; i >= 0; i--) {
    pl[i] -= dt;
    if (pl[i] <= 0 || pz[i] < camZ - 60) { killP(i); continue; }
    const k = pk[i];
    if (k === K_FIRE) { const d = 1 - 5 * dt; pvx[i] *= d; pvy[i] = pvy[i] * d + 4 * dt; pvz[i] *= d; }
    else if (k === K_SPARK) { pvy[i] -= 25 * dt; }
    else if (k === K_SMOKE) { pvx[i] += (WIND[0] - pvx[i]) * 0.9 * dt; pvy[i] = pvy[i] * (1 - 1.5 * dt) + 1.2 * dt; pvz[i] += (WIND[2] - pvz[i]) * 0.9 * dt; }
    else if (k === K_EMBER) { const d = 1 - 1.2 * dt; pvx[i] = pvx[i] * d + WIND[0] * 0.5 * dt; pvy[i] = pvy[i] * d + 0.4 * dt; pvz[i] = pvz[i] * d + WIND[2] * 0.5 * dt; }
    else if (k === K_DEB || k === K_SPLASH) {
      if (pst[i]) continue;
      pvy[i] -= 48 * dt;
      px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; pz[i] += pvz[i] * dt; pa[i] += pw[i] * dt;
      const gh = groundH(px[i], pz[i]);
      if (py[i] - ps[i] * 0.5 < gh) {
        if (k === K_SPLASH || typeAt(px[i], pz[i]) === 3 || typeAt(px[i], pz[i]) === 10) { if (k === K_DEB && Math.random() < 0.15) vfx.ring(px[i], pz[i], 0.9, 0.45); killP(i); continue; }
        py[i] = gh + ps[i] * 0.5;
        if (pvy[i] < -5) { pvy[i] *= -0.3; pvx[i] *= 0.5; pvz[i] *= 0.5; }
        else { pst[i] = 1; pvx[i] = pvy[i] = pvz[i] = 0; pl[i] = Math.min(pl[i], R(14, 22)); pm[i] = Math.max(pm[i], pl[i]); }
      }
      continue;
    }
    px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; pz[i] += pvz[i] * dt;
  }
}
function updateWorld(dt) {
  if (LV.ice) { updateIce(dt); updateCracks(dt); }
  if (plumes.length) updatePlumes(dt);
  for (let i = explosions.length - 1; i >= 0; i--) {
    const e = explosions[i]; e.t += dt;
    if (e.pops > 0 && e.t >= e.popT) { e.popT += R(0.04, 0.09); e.pops--; burst(e.x + R(-1, 1) * e.s * 1.2, e.y + R(0, 1) * e.s * 0.5, e.z + R(-1, 1) * e.s * 1.2, e.s * R(0.35, 0.55)); } // the large-explosion sound carries its own after-blasts
    if (e.t < e.dur) lights.push([e.x, e.y + 0.5, e.z, Math.min(1.6, e.s * 0.8) * (1 - e.t / e.dur)]);
    if (e.t > e.dur && e.pops <= 0) explosions.splice(i, 1);
  }
  for (let i = emitters.length - 1; i >= 0; i--) {
    const m = emitters[i]; m.t -= dt;
    if (rnd() < dt * 9) smoke(m.x, m.y, m.z, m.s);
    if (m.fire && m.t > 1.2 && rnd() < dt * 16) fire(m.x, m.y, m.z, m.s * 0.8);
    if (rnd() < dt * 1.5) addP(K_EMBER, m.x + R(-0.5, 0.5), m.y, m.z + R(-0.5, 0.5), R(-0.5, 0.5), R(1, 3), R(-0.5, 0.5), R(0.8, 1.6), 0.18);
    if (m.fire && m.t > 1.2) lights.push([m.x, m.y + 0.6, m.z, 0.28 + 0.08 * Math.sin(time * 20 + i)]);
    if (m.t <= 0 || m.z < camZ - 60) emitters.splice(i, 1);
  }
  for (let i = warnings.length - 1; i >= 0; i--) { warnings[i].t -= dt; if (warnings[i].t <= 0) warnings.splice(i, 1); }
  if (game.trueAt && !game.trueSpawned && time >= game.trueAt) spawnBoss(); // ?trueboss=1: the true boss alone
  for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
  // trees: burning & spread
  for (let si = Math.floor((camZ - 50) / SEG); si <= Math.floor((camZ + 50) / SEG); si++) {
    const s = segs.get(si); if (!s) continue;
    for (const t of s.trees) {
      if (t.s !== 1) continue;
      t.t += dt; const gy = groundH(t.x, t.z);
      const life = 4.5 + t.v * 2;
      if (t.t < life - 0.8 && rnd() < dt * 18) fire(t.x + R(-0.5, 0.5), gy + R(1.2, 2.3), t.z + R(-0.5, 0.5), 0.8);
      if (rnd() < dt * 3) smoke(t.x, gy + 2.4, t.z, 0.8);
      if (rnd() < dt * 1.5) addP(K_EMBER, t.x, gy + 2, t.z, R(-0.6, 0.6), R(1, 3), R(-0.6, 0.6), R(0.8, 1.5), 0.18);
      if (t.t < life - 0.8 && rnd() < 0.35) lights.push([t.x, gy + 2, t.z, 0.3 + 0.1 * Math.sin(time * 17 + t.v * 50)]);
      t.cd -= dt;
      if (t.cd <= 0 && t.gen < 3 && t.t > 0.6) {
        t.cd = 0.35;
        forTreesNear(t.x, t.z, 2.5, n => { if (n.s === 0 && rnd() < 0.13) { n.s = 1; n.t = 0; n.gen = t.gen + 1; n.cd = R(0.3, 0.6); } });
      }
      if (t.t > life) { t.s = 2; const ci = cellRef(t.x, t.z); if (ci >= 0) cellRef.s.sc[ci] = Math.max(cellRef.s.sc[ci], 0.7); }
    }
  }
  // wreck culling
  if (wrecks.length && wrecks[0].z < camZ - 60) { for (let i = wrecks.length - 1; i >= 0; i--) if (wrecks[i].z < camZ - 60) wrecks.splice(i, 1); }
  // segment management
  const keep0 = Math.floor((camZ - 64) / SEG), keep1 = Math.floor((camZ + 70) / SEG);
  for (let si = keep0; si <= keep1; si++) getSeg(si);
  for (const [si, s] of segs) if (si < keep0) { segs.delete(si); buildings = buildings.filter(b => !s.blds.includes(b)); }
}
function update(dt) {
  if (game.state === 'cont') { shakeT = 0; contUpdate(dt); return; } // the game stands still: the shake of the loss stops with it (it went on all through CONTINUE: 56-ships2 s1)
  { const B = game.boss, stop = B && B.stuck && B.state === 0 && !B.fleeing && !B.dead, top = B && B.ark && B.state === 0 ? 15 : SCROLL; scrollV = stop ? Math.max(0, scrollV - (B.ark ? 18 : 6) * dt) : scrollV > top ? Math.max(top, scrollV - 8 * dt) : Math.min(top, scrollV + 5 * dt); }
  { const B = game.boss, on = !!(B && !B.dead && B.state === 0 && !B.truef); if (on !== diffBoss) { diffBoss = on; setDiff(); } } // the boss's own factor while it is on
  time += dt; camZ += scrollV * dt; windV = LV.wind && windOn ? windAt(time) : 0;
  camZs = Math.round(camZ * SE * PXU) / (SE * PXU);
  lights.length = 0;
  while (levelI < L.length && time >= L[levelI][0]) { L[levelI][1](); levelI++; }
  game.secT += dt;
  if (game.secT >= 1) {
    game.secT -= 1;
    let on = 0; for (const e of enemies) if (!e.dead && e.state === 0 && e.scr && inX(e.scr[0]) && e.scr[1] > 0 && e.scr[1] < H) on++;
    game.log.sec.push([Math.round(time), on, ebullets.length, game.score]);
  }
  if (RUN && game.bossDone && !RUN.marked) runMark();
  if (game.state === 'play' && (game.bossDone ? time >= game.bossDone + 4 : time >= LEVEL_CAP && !game.trueAt && !(game.boss && game.boss.truef && !game.boss.dead))) { if (RUN) { runLevelDone(); return; } game.state = 'result'; game.resultT = 0; showResult(); }
  if (game.state === 'result') game.resultT += dt;
  updatePlayer(dt);
  if (SIDE) { camX += clamp((clamp((player.sx - W / 2) / (W / 2 - 10 + SIDE), -1, 1) * SIDE - camX) * Math.min(1, dt * 8), -1, 1); camR = Math.round(camX); }
  updateEnemies(dt); updateShots(dt); updateChunks(dt); updateWorld(dt); updateParticles(dt);
  shakeT -= dt;
}

/* ---------- run control ---------- */
let seed = 1;
const nextSeed = () => (seed = (seed * 48271) % 2147483647 || 1);
// a run ends when its result shows, or is quit when another starts; then a new one is recorded
function closeRun(tag) {
  if (window.REVIEW && game && game.runOpen && !game.runClosed) { game.runClosed = true; REVIEW.runEnd(summaryLine(tag)); }
}
function restartRun() { lastInput = nowMs(); attract = false; closeRun('quit=1'); if (URL_RUN) { beginUrlRun(); return; } if (!SINGLE) { openMenu(); return; } resetGame(nextSeed()); bgmTick(); }
/* ---------- the choice before a run (outside the rules; META_DESIGN.md 10): the demo flies on behind it ---------- */
const SINGLE = /[?&](lv=\d|trueboss=1)/.test(location.search); // a level on its own, for development and the tools: no choice, no run, no credits
let menu = null;
function openMenu() {
  const fresh = reverseOpen() && !store.get('reverseSeen', false); if (fresh) store.set('reverseSeen', true); // the first choice after REVERSE opened: REVERSE chosen, NEW by it
  closeRun('quit=1'); RUN = null; menu = { newRev: fresh, ship: clamp(store.get('ship', SHIP0) | 0, 0, SHIPS.length - 1), order: fresh || store.get('order', 'normal') === 'reverse' && reverseOpen() ? 'reverse' : 'normal', t: nowMs(), page: 'ship', row: 0, srow: 0, sure: null, shots: [], shotT: 0, last: nowMs() };
  if (!attract || game.state === 'result') toDemo();
}
const closeMenu = () => { menu = null; toTitle(); };
// a key or a click in the attract loop: the start sound; on the title PRESS SPACE blinks fast for GO_MS first
function pressStart() { if (att.go) return; sfx('start'); if (LOOP && att.k === 'title') att.go = nowMs(); else openMenu(); }
/* ---------- the attract loop (outside the rules; SCREENS_DESIGN.md 1, 2, 7, 8): TITLE, DEMO, RECORDS, round again ----------
   The demo flies on behind the title, the records and the choice, darkened. Each DEMO starts a level from its beginning: the levels the
   player has reached (farmland, every level cleared, and the one after each in the normal order), the ships taking turns. Any key or click opens the choice. */
const LOOP = !SINGLE && !URL_RUN; // a level on its own and a run from the address keep the plain demo
const TITLE_MS = 8000, DEMO_MS = 30000, PAGE_MS = 3000;
let att = { k: 'title', t: nowMs() }, attHold = false, attFreeze = null, demoN = -1, demoShip = 0, demoLevel = LEVEL0;
const attScreen = () => LOOP && attractNow() && !menu && att.k !== 'demo'; // the title or the records stand over the demo
function toTitle() { att = { k: 'title', t: nowMs() }; if (attract && game.state === 'result') toDemo(); }
function toDemo() { RUN = null; posOver = null; attract = true; loadShip(demoShip); loadLevel(demoLevel); resetGame(nextSeed(), true); }
function nextDemo() {
  const c = clearedIds(), cl = i => c.includes(window.LEVELS[ORDER[i]].id), list = ORDER.filter((li, i) => i === 0 || cl(i) || cl(i - 1)), n = ++demoN;
  const L = list.length; // the ship changes every time; where the counts share a factor (3 or 6 levels) the levels step on one a round, so every pair comes
  demoShip = n % SHIPS.length; demoLevel = list[(L % SHIPS.length ? n : n + Math.floor(n / L)) % L]; toDemo();
}
// the records' pages: each ship's NORMAL table, then (once open) each ship's REVERSE
const recordPages = () => [...SHIPS.map(sh => [sh, 'normal']), ...(reverseOpen() ? SHIPS.map(sh => [sh, 'reverse']) : [])];
function attractStep() {
  if (!LOOP || !attractNow() || menu || attHold) return;
  const el = nowMs() - att.t;
  if (att.go) { if (nowMs() - att.go > GO_MS) { att.go = 0; openMenu(); } return; } // PRESS SPACE blinks fast, then the choice
  if (paused) { att.t += nowMs() - (att.p || nowMs()); att.p = nowMs(); return; } else att.p = 0; // paused: the screens wait (a test drives the rules then)
  if (att.k === 'title' && !att.hit && el >= T_DROP[1]) { att.hit = true; sfx('titleHit'); }
  if (att.k === 'title' && el > TITLE_MS) { att = { k: 'demo', t: nowMs() }; nextDemo(); }
  else if (att.k === 'demo' && (el > DEMO_MS || game.state === 'result' && game.resultT > 2)) att = { k: 'records', t: nowMs() };
  else if (att.k === 'records' && el > PAGE_MS * recordPages().length) toTitle();
}
// the music of the run's levels is baked a little each frame (3 ms), this level's and the next one's: a whole piece takes 0.4 to 3 s
const songsOf = i => [window.LEVELS[i].music, window.LEVELS[i].bossMusic || 'boss'];
function bakeAhead() {
  const list = RUN ? RUN.list : menu ? (menu.order === 'reverse' ? ORDER.slice().reverse() : ORDER) : null; if (!list) return;
  const at = RUN ? RUN.pos : 0, want = [...songsOf(list[at]), ...(at + 1 < list.length ? songsOf(list[at + 1]) : [])];
  if ((RUN ? RUN.order : menu.order) === 'reverse' && at >= list.length - 2) want.push('final'); // the true boss's music, after REVERSE's farmland
  BGM.bakeSlice(eraOn ? 'era' : 'raw', want, 3);
}
// a run from the address: no choice; the ship from &ship=; kept nowhere (no tables, no first clears, no REVERSE opened)
function beginUrlRun() {
  menu = null; lastInput = nowMs(); attract = false; paused = false; for (const k in keys) keys[k] = false;
  startRun({ seed: nextSeed(), ship: SHIP0, order: URL_RUN.order, credits: creditsNow(), from: URL_RUN.from }, false, false);
  BGM.finishSong(eraOn ? 'era' : 'raw', LV.music); bgmTick(); // the run's first piece: usually baked already; if not, finished here so the run starts with it
}
function beginRun() {
  const m = menu; menu = null; lastInput = nowMs(); attract = false; paused = false; for (const k in keys) keys[k] = false;
  store.set('ship', m.ship); store.set('order', m.order);
  startRun({ seed: nextSeed(), ship: m.ship, order: m.order, credits: creditsNow() });
  BGM.finishSong(eraOn ? 'era' : 'raw', LV.music); bgmTick(); // the run's first piece: usually baked already; if not, finished here so the run starts with it
}
// the choice (SCREENS_DESIGN.md 3): rows SHIP, ORDER (once REVERSE is open), SETTINGS; up and down move, left and right change,
// Space or Enter starts (or opens the settings on their row), Esc back to the title. The settings (4): SOUND, MUSIC, ERASE RECORDS, EXIT
const menuRows = () => ['ship', ...(reverseOpen() ? ['order'] : []), 'set'];
// FULL SCREEN (86): enters or leaves the browser's full screen at once; not stored (a browser allows it only right after a key or a tap);
//   left out where the page cannot go full screen (an iPhone's browser). In full screen Esc is the browser's (it leaves full screen): X still goes back
const FS_OK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFull() {
  const d = document, el = d.documentElement;
  try { const r = isFull() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (r && r.catch) r.catch(() => {}); } catch (_) {}
}
const SET_ROWS = FS_OK ? ['sound', 'music', 'full', 'rewind', 'erase', 'exit'] : ['sound', 'music', 'rewind', 'erase', 'exit'];
// the sounds of the choice and the settings: what changed decides which (nothing changed, nothing heard)
const menuSig = () => menu && { page: menu.page, sure: menu.sure === undefined ? null : menu.sure, rest: [menu.row, menu.ship, menu.order, menu.srow, soundOn, bgmOn, rewindOn].join() };
function menuSound(a, yes) {
  const b = menuSig(); if (!a) return;
  if (!b) sfx(attract ? 'uiBack' : 'uiOk'); // left for the title, or a run began
  else if (a.page !== b.page) sfx(b.page === 'set' ? 'uiOk' : 'uiBack');
  else if (a.sure !== b.sure) sfx(b.sure === null && !yes ? 'uiBack' : a.sure === null || b.sure === null ? 'uiOk' : 'uiMove');
  else if (a.rest !== b.rest) sfx('uiMove');
}
function menuKey(k) { const a = menuSig(), yes = a && a.sure === 1 && isGo(k); menuKeyDo(k); menuSound(a, yes); }
function menuKeyDo(k) {
  const m = menu; m.t = nowMs();
  const L = k === 'ArrowLeft' || k === 'KeyA', Rt = k === 'ArrowRight' || k === 'KeyD', U = k === 'ArrowUp' || k === 'KeyW', D = k === 'ArrowDown' || k === 'KeyS', go = isGo(k), back = isBack(k);
  if (m.page === 'set') {
    if (m.sure !== null) { if (L || Rt) m.sure ^= 1; else if (go) { if (m.sure) eraseRecords(); m.sure = null; } else if (back) m.sure = null; return; }
    if (U || D) m.srow = (m.srow + (D ? 1 : SET_ROWS.length - 1)) % SET_ROWS.length;
    else if (L || Rt || go) setAct(SET_ROWS[m.srow], go);
    else if (back) m.page = 'ship';
    return;
  }
  const rows = menuRows(), row = rows[Math.min(m.row, rows.length - 1)];
  if (U || D) m.row = (rows.indexOf(row) + (D ? 1 : rows.length - 1)) % rows.length;
  else if ((L || Rt) && row === 'ship') { m.ship = (m.ship + (Rt ? 1 : SHIPS.length - 1)) % SHIPS.length; m.shots = []; }
  else if ((L || Rt) && row === 'order') m.order = m.order === 'normal' ? 'reverse' : 'normal';
  else if (go) { if (row === 'set') { m.page = 'set'; m.srow = 0; m.sure = null; } else beginRun(); }
  else if (back) closeMenu();
}
function setAct(r, go) {
  const m = menu;
  if (r === 'sound') setSound(!soundOn);
  else if (r === 'music') setMusic(!bgmOn);
  else if (r === 'full') toggleFull();
  else if (r === 'rewind') setRewind(!rewindOn);
  else if (r === 'erase' && go) m.sure = 0;
  else if (r === 'exit' && go) m.page = 'ship';
}
function setSound(v) { if (v !== soundOn) toggleSound(); store.set('sound', soundOn); }
function setMusic(v) { bgmOn = !!v; store.set('music', bgmOn); }
function setRewind(v) { rewindOn = !!v; store.set('rewind', rewindOn); if (!rewindOn) histClear(); }
// everything a player has earned: the tables, the first clears (credits), REVERSE opened; not the settings or the last choice
function eraseRecords() {
  const keep = ['ship', 'order', 'sound', 'music', 'rewind'].map(k => 'ember-hawk-' + k), gone = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('ember-hawk-') && !keep.includes(k)) gone.push(k); } gone.forEach(k => localStorage.removeItem(k)); } catch (e) { /* storage off */ }
  hi = 0; menu.order = 'normal'; menu.row = 0;
}
// a click on the choice: by the row it falls on (HUD dots)
function menuClick(e) { const a = menuSig(), n = hi; menuClickDo(e); menuSound(a, a && a.sure !== null && hi !== n); }
function menuClickDo(e) {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height, m = menu; m.t = nowMs();
  if (m.page === 'set') {
    if (m.sure !== null) { if (y > 150 && y < 190) { if (x < W / 2) eraseRecords(); m.sure = null; } return; }
    const i = Math.floor((y - SET_Y + 7) / SET_DY); if (i >= 0 && i < SET_ROWS.length) { m.srow = i; setAct(SET_ROWS[i], true); }
    return;
  }
  if (y < 180) { m.row = 0; if (x < W / 3) menuKeyDo('ArrowLeft'); else if (x > W * 2 / 3) menuKeyDo('ArrowRight'); return; } // the ship's middle does nothing (a look at the ship started the run)
  if (reverseOpen() && y > ORDER_Y - 5 && y < ORDER_Y + 20) { m.row = 1; menuKeyDo('ArrowRight'); return; }
  if (Math.abs(y - (SETS_Y + 3)) < 9) { m.row = menuRows().length - 1; menuKeyDo('Space'); return; }
  if (y > 286) beginRun(); // the prompt's row (PRESS SPACE / TAP TO START) starts
}
const runSeed = (sd, more) => RUN ? Object.assign({ seed: RUN.seed0, run: RUN.order, ship: RUN.ship, credits: RUN.credits0 }, RUN.from ? { from: RUN.from } : {}) : LV.index || SIDE || shipI || more || posSet() ? Object.assign({ seed: sd }, more, LV.index ? { level: LV.index } : {}, SIDE ? { side: SIDE } : {}, shipI ? { ship: shipI } : {}, posSet() || {}) : sd; // what a recording keeps: the seed, the level unless it is the first, the width of the field unless it is the screen's, the ship unless STANDARD
let bgmGen = 0; // a new run (or a new demo) starts the music from its beginning, however little time had passed
function resetGame(sd, noRun = false) {
  if (!RUN || RUN.pos === RUN.from) bgmGen++;
  seed = sd; rngState = sd; if (diffBoss) { diffBoss = false; setDiff(); }
  iceWaves.length = 0; sinkBy.length = 0; cracks.length = 0; plumes.length = 0; windV = 0;
  for (const a of [enemies, chunks, wrecks, emitters, explosions, pshots, ebullets, timers, warnings]) a.length = 0;
  volley = null; np = 0; segs.clear(); looseSegs.clear(); buildings = []; lights.length = 0;
  camX = camR = 0; camZ = 0; camZs = 0; time = 0; scrollV = SCROLL; levelI = 0; shakeT = 0;
  Object.assign(player, { sx: W / 2, sy: 262, vx: 0, roll: 0, fireCd: 0, hits: 0, inv: 0, dead: 0 }); pops.length = 0; vfx.clear();
  game = newGame(); demoRun = false;
  if (trueOnly && !RUN) { game.trueAt = 2.5; levelI = 1e9; } // the true boss alone: no script
  for (let i = 0; i < 4; i++) getSeg(i - 2);
  sfxClear(); histClear();
  if (!noRun) { game.runOpen = true; window.REVIEW && REVIEW.runStart({ seed: runSeed(sd) }); }
}
// the one-line run summary (printed at the end of a run and kept with the recording)
function summaryLine(tag) {
  return `RUN v1 build=${BUILD}${LV.index ? ' level=' + LV.id : ''}${shipI ? ' ship=' + SHIP.id : ''}${RUN ? ' run=' + RUN.order + ' stage=' + (RUN.pos + 1) + ' cont=' + RUN.cont + ' credits=' + RUN.credits + (RUN.rewinds ? ' rewinds=' + RUN.rewinds : '') + (game.allClear ? ' all=1' : '') : ''} progress=${Math.floor(Math.min(time, LEVEL_CAP))} score=${game.score} time=${time.toFixed(1)} kills=${game.kills}/${game.spawned} hits=${game.hits} lives=${game.lives} extends=${game.extends} contacts=${game.log.contacts.length} boss=${game.bossResult || 'none'}${game.over ? ' over=1' : ''}${game.practice ? ' warp=' + game.practice : ''}${tag ? ' ' + tag : ''}`;
}
// hash of the rules state: what a replay must reproduce exactly (FNV-1a over the numbers' full text)
function rulesHash() {
  let h = 2166136261;
  const add = v => { const t = String(v); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= 124; h = Math.imul(h, 16777619); };
  if (SIDE) add(camX); add(time); add(camZ); add(player.sx); add(player.sy); add(player.inv); add(player.dead); add(game.lives); add(game.score); add(game.hits); add(game.kills); add(rngState);
  add(enemies.length); for (const e of enemies) { add(e.x); add(e.z); add(e.hp); add(e.state); }
  add(ebullets.length); for (const b of ebullets) { add(b.x); add(b.y); }
  add(pshots.length); add(chunks.length); add(np);
  if (RUN) { add(RUN.pos); add(RUN.credits); add(game.state); add(game.contT); }
  return (h >>> 0).toString(16);
}
/* ---------- HUD: drawn on its own 240x320 canvas over the game, on the same dot grid ---------- */
// 5x7 dot font (only the glyphs the HUD uses). Each row is 5 bits, left = 16.
const FONT = {
  '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[31,2,4,2,1,17,14],'4':[2,6,10,18,31,2,2],
  '5':[31,16,30,1,1,17,14],'6':[6,8,16,30,17,17,14],'7':[31,1,2,4,8,8,8],'8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,2,12],
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],
  G:[14,17,16,23,17,17,15],L:[16,16,16,16,16,16,31],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],' ':[0,0,0,0,0,0,0],
  F:[31,16,16,30,16,16,16],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],
  M:[17,27,21,21,17,17,17],N:[17,17,25,21,19,17,17],Q:[14,17,17,17,21,18,13],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],
  W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  '.':[0,0,0,0,0,12,12],':':[0,12,12,0,12,12,0],'/':[1,1,2,4,8,16,16],'%':[24,25,2,4,8,19,3],'+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0],"'":[4,4,8,0,0,0,0],'?':[14,17,1,2,4,0,4],'<':[2,4,8,16,8,4,2],'>':[8,4,2,1,2,4,8]
};
const HUD_FG = '#e6e8ea', HUD_FIRE = '#ffa21e', HUD_EMBER = '#f2681a', HUD_DARK = '#08090d', HUD_TRACK = '#33343b', HUD_STEEL = '#8496b4';
const hudcv = document.getElementById('hudcv'), hx = hudcv.getContext('2d');
// text with a 1-dot dark outline all round, so it reads over explosions; s = dot size (1 or 2).
// 1.4 times: 7 x 10 whole dots from the 5 x 7 letters, the outer strokes doubled on both sides alike
const BIG = 1.4, BIG_C = [0, 0, 1, 2, 3, 4, 4], BIG_R = [0, 0, 1, 2, 3, 3, 4, 5, 6, 6];
// hudRec: the tools' record of what the HUD drew (tools/hud-test.cjs: rectangles in draw order, from the drawing itself); null in play
let hudRec = null;
const hudMark = (kind, id, x, y, w, h, col, glyphH) => { if (hudRec) hudRec.push({ kind, id, rect: [x, y, w, h], col, glyphH, z: hudRec.length }); };
function hudText(str, x, y, col, s = 1) {
  hudMark('text', str, x, y, hudW(str, s), s === BIG ? 10 : 7 * s, col, s === BIG ? 10 : 7 * s);
  const dots = [], big = s === BIG;
  if (big) { s = 1; for (let i = 0; i < str.length; i++) { const g = FONT[str[i]] || FONT[' ']; BIG_R.forEach((r, j) => BIG_C.forEach((c, k) => { if (g[r] & (16 >> c)) dots.push(x + i * 8 + k, y + j); })); } } else
  for (let i = 0; i < str.length; i++) {
    const g = FONT[str[i]] || FONT[' '];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r] & (16 >> c)) dots.push(x + (i * 6 + c) * s, y + r * s);
  }
  hx.fillStyle = HUD_DARK; for (let k = 0; k < dots.length; k += 2) hx.fillRect(dots[k] - 1, dots[k + 1] - 1, s + 2, s + 2);
  hx.fillStyle = col;
  for (let k = 0; k < dots.length; k += 2) hx.fillRect(dots[k], dots[k + 1], s, s);
}
// the ship in reserve, 7x7 dots (each row 7 bits, left = 64): the ship's white with its orange tips
const ICON = [[8, 0], [8, 0], [28, 0], [28, 0], [62, 65], [42, 65], [20, 8]];
function hudIcon(x, y) { hudMark('indicator', 'ship', x, y, 7, 7, HUD_FG, 7); ICON.forEach(([a, b], j) => { for (let i = 0; i < 7; i++) { const bit = 64 >> i; if ((a | b) & bit) { hx.fillStyle = b & bit ? HUD_FIRE : HUD_FG; hx.fillRect(x + i, y + j, 1, 1); } } }); }
const hudW = (str, s = 1) => s === BIG ? str.length * 8 - 1 : (str.length * 6 - 1) * s;
const hud = { prog: document.getElementById('hProg') };
let hudKey = '';
// the high score: kept in the browser, from whole runs the person flew (not the autopilot, not a start partway)
const HI_KEY = 'ember-hawk-hi' + (LEVEL0 ? '-' + window.LEVELS[LEVEL0].id : '') + (SHIP0 ? '-' + SHIPS[SHIP0].id : '');
let hi = loadHi(), hiNew = false;
function loadHi() { try { return Math.max(0, Number(localStorage.getItem(HI_KEY)) || 0); } catch (e) { return 0; } }
const hiCounts = () => !demoRun && !game.practice && !(RUN && RUN.rewinds);
function keepHi() { hiNew = hiCounts() && game.score > hi; if (hiNew) { hi = game.score; try { localStorage.setItem(HI_KEY, String(hi)); } catch (e) { /* storage off */ } } }
const center = (str, y, col, s = 1) => hudText(str, (W - hudW(str, s)) >> 1, y, col, s);
// a 1-dot checker; deep: 3 dots in 4 (one open in each 2x2), for a screen of rows. Made once, then copied (the choice redraws every frame)
const SHADES = [false, true].map(deep => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d'); x2.fillStyle = HUD_DARK; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (deep ? (x | y) & 1 : !((x + y) & 1)) x2.fillRect(x, y, 1, 1); return c; });
const hudShade = (deep = false) => hx.drawImage(SHADES[deep ? 1 : 0], 0, 0);
// in s: the level's card at a level's start, 1UP after an extend
const CARD_T = 3, UP_T = 2;
/* the end of a run (SCREENS_DESIGN.md 7, 9), by game.resultT (+ endSkip: a key goes on to the next part). Outside the rules: drawn only.
   over: GAME OVER alone, the records. normal (the fleet's flagship down or gone): the ship climbs off the screen, the list of the levels
   (REVERSE OPEN the first time), the records. true (REVERSE, the true boss destroyed): its fall, the ship climbs off, THE END, the list,
   the records. gone (REVERSE, the true boss gone): the ship climbs off, the list, the records. After the records, the title.
   Once the ship has left, its shots (which the rules go on firing) are neither drawn nor heard. */
const END_PHASES = {
  over: [['head', 0, 3], ['records', 3, 12]],
  normal: [['quiet', 0, 0.5], ['fly', 0.5, 1.9], ['list', 1.9, 12], ['records', 12, 21]],
  gone: [['quiet', 0, 1], ['fly', 1, 2.4], ['list', 2.4, 12], ['records', 12, 21]],
  true: [['quiet', 0, 2.6], ['fly', 2.6, 4], ['theend', 4, 9], ['list', 9, 19], ['records', 19, 28]]
};
const endKind = () => !RUN || !game.allClear ? 'over' : RUN.order === 'reverse' ? (game.bossResult === 'down' ? 'true' : 'gone') : 'normal';
function endPhase() { const ph = END_PHASES[endKind()], t = endT(), p = ph.find(x => t < x[2]) || ph[ph.length - 1]; return { k: p[0], t0: p[1], t1: p[2], t: t - p[1], end: ph[ph.length - 1][2] }; }
const endFlying = () => !!RUN && game.state === 'result' && game.allClear && endT() >= END_PHASES[endKind()].find(x => x[0] === 'fly')[1]; // the ship has left (drawn by the HUD, not the scene)
let endSkip = 0; // a key during GAME OVER goes on to the records (outside the rules: game.resultT is the rules')
const endT = () => game.resultT + endSkip;
const SHIP_WORDS = [['STANDARD', 'FIVE-WAY FAN'], ['HIGH SPEED', 'THREE STRAIGHT'], ['POWERFUL', 'FAN AND HEAVY']];
const ORDER_Y = 222, SETS_Y = 252, SET_Y = 112, SET_DY = 24;
// the ships seen from above, for the choice: the top voxel of each column, 3 dots a voxel (nose up: local -z; screen-left: -x)
const SHIP_SPRITES = SHIPS.map(sh => { const top = new Map(); for (const v of sh.model()) { const k = v.x + ',' + v.z, o = top.get(k); if (!o || v.y > o.y) top.set(k, v); } return [...top.values()].map(v => [v.x, v.z, 'rgb(' + v.c.map(c => Math.round(c * 255)).join(',') + ')']); });
const SPR_K = 3, SPR_X = W / 2, SPR_Y = 140, SHOT_TOP = 52;
// the chosen ship fires its own shot up the screen (real time; nothing of it is in the rules)
function menuShots(m) {
  const now = nowMs(), dt = Math.min(0.1, (now - m.last) / 1000); m.last = now; m.shotT -= dt;
  if (m.shotT <= 0) { m.shotT += 1 / 9; m.n = (m.n || 0) + 1; SHIPS[m.ship].guns.forEach((g, gi) => { if (g.look === 2 && m.n % 3) return; for (const [o, a] of g.s) m.shots.push({ x: SPR_X + o * 1.5, y: SPR_Y - 26, vx: Math.sin(a) * 300, vy: -Math.cos(a) * 300, look: g.look }); }); }
  for (const b of m.shots) { b.x += b.vx * dt; b.y += b.vy * dt; }
  m.shots = m.shots.filter(b => b.y > SHOT_TOP);
  for (const b of m.shots) {
    const x = Math.round(b.x), y = Math.round(b.y);
    if (b.look === 1) { hx.fillStyle = HUD_STEEL; hx.fillRect(x, y, 1, 10); hx.fillStyle = HUD_FG; hx.fillRect(x, y, 1, 5); }
    else if (b.look === 2) { hx.fillStyle = HUD_EMBER; hx.fillRect(x - 2, y, 5, 9); hx.fillStyle = HUD_FIRE; hx.fillRect(x - 1, y + 1, 3, 6); }
    else { hx.fillStyle = HUD_FIRE; hx.fillRect(x - 1, y, 2, 6); hx.fillStyle = HUD_FG; hx.fillRect(x - 1, y, 2, 2); }
  }
  for (const [vx, vz, c] of SHIP_SPRITES[m.ship]) { hx.fillStyle = c; hx.fillRect(SPR_X + (vx - 0.5) * SPR_K, SPR_Y + vz * SPR_K, SPR_K, SPR_K); }
}
// a table's rows: rank, score, stage reached (ALL: every one), continues; a row without continues in fire colour, the new row blinking
function drawTable(t, y0, mark, blink) {
  for (let i = 0; i < 5; i++) {
    const row = t[i], y = y0 + i * 14;
    if (!row) { hudText((i + 1) + '  -------', 44, y, HUD_STEEL); continue; }
    if (i === mark && blink) continue;
    hudText((i + 1) + '  ' + String(row[0]).padStart(7, '0') + '  ' + (row[1] > 7 ? 'ALL' : 'ST' + row[1]).padEnd(3) + '  C' + row[2], 44, y, row[2] ? HUD_FG : HUD_FIRE);
  }
}
// HI outside a run: the best of the table of the ship and order last chosen (on the choice, of those being chosen) (the author, 76-keys)
function bestHi() {
  const sh = SHIPS[clamp((menu ? menu.ship : store.get('ship', SHIP0)) | 0, 0, SHIPS.length - 1)], o = menu ? menu.order : store.get('order', 'normal') === 'reverse' && reverseOpen() ? 'reverse' : 'normal';
  return (store.get('table-' + sh.id + '-' + o, [])[0] || [0])[0];
}
/* ---------- the title's logo (SCREENS_DESIGN.md 2; plan 1 of reports/logos/): EMBER in steel, HAWK in bands of fire, slanted, outlined, shadowed.
   Drawn once into canvases at load, dot by dot, in the HUD's colours; a flash version (white) for its landing ---------- */
const LOGO_G = {
  E: ['#######', '#######', '##.....', '######.', '######.', '##.....', '##.....', '#######', '#######'],
  M: ['##...##', '###.###', '#######', '##.#.##', '##...##', '##...##', '##...##', '##...##', '##...##'],
  B: ['######.', '#######', '##...##', '######.', '######.', '##...##', '##...##', '#######', '######.'],
  R: ['######.', '#######', '##...##', '##...##', '######.', '#####..', '##.###.', '##..###', '##...##'],
  H: ['##...##', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##', '##...##'],
  A: ['..###..', '.#####.', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##'],
  W: ['##...##', '##...##', '##...##', '##.#.##', '##.#.##', '#######', '#######', '###.###', '##...##'],
  K: ['##...##', '##..###', '##.###.', '#####..', '####...', '#####..', '##.###.', '##..###', '##...##']
};
const LOGO_FIRE = ['#fff2a8', '#ffd84a', '#ffa21e', '#f2681a', '#c8361a', '#7a1a14'], LOGO_STEEL = ['#ffffff', '#e6e8ea', '#b8c4d8', '#8496b4'];
const LOGO_Y = 78, LOGO_H = 112 + 45 + 6 - LOGO_Y; // from EMBER's top to HAWK's shadow
// a word's mask: s dots a cell, a cell between letters, slant: dots to the right per dot up
function logoMask(word, s, slant) {
  const cw = 7 * s, ch = 9 * s, w = word.length * (cw + s) + Math.ceil(ch * slant), m = new Uint8Array(w * ch);
  [...word].forEach((c, i) => LOGO_G[c].forEach((row, r) => [...row].forEach((d, k) => { if (d !== '#') return; for (let y = r * s; y < r * s + s; y++) for (let x = 0; x < s; x++) m[y * w + i * (cw + s) + k * s + x + Math.round((ch - 1 - y) * slant)] = 1; })));
  return { m, w, h: ch };
}
// paint a mask into px (W x H colours) at x0, y0: fill by height, a lit top edge, outlines (innermost first), a shadow
function logoPaint(px, mk, x0, y0, cols, outlines, shadow, flash) {
  const { m, w, h } = mk, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x], R = outlines.length;
  const set = (x, y, c) => { x += x0; y += y0; if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c; };
  const ring = (x, y) => { let d = 99; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (at(x + dx, y + dy)) d = Math.min(d, Math.max(Math.abs(dx), Math.abs(dy))); return d; };
  for (let y = -R; y < h + R; y++) for (let x = -R; x < w + R; x++) if (at(x, y) || ring(x, y) <= R) set(x + shadow, y + shadow, HUD_DARK);
  for (let y = -R; y < h + R; y++) for (let x = -R; x < w + R; x++) { if (at(x, y)) continue; const d = ring(x, y); if (d <= R) set(x, y, outlines[d - 1]); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) set(x, y, flash ? '#ffffff' : !at(x, y - 1) ? '#ffffff' : cols[Math.min(cols.length - 1, Math.floor(y / h * cols.length))]);
}
const LOGO = [false, true].map(flash => {
  const px = new Array(W * H).fill(null), e = logoMask('EMBER', 3, 0.25), hk = logoMask('HAWK', 5, 0.25);
  logoPaint(px, e, ((W - e.w) >> 1) - 14, LOGO_Y, LOGO_STEEL, [HUD_DARK], 2, flash);
  logoPaint(px, hk, (W - hk.w) >> 1, 112, LOGO_FIRE, ['#5a1010', HUD_DARK], 3, flash);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d'), img = x2.createImageData(W, H);
  px.forEach((col, i) => { if (!col) return; const n = parseInt(col.slice(1), 16); img.data.set([n >> 16, (n >> 8) & 255, n & 255, 255], i * 4); });
  x2.putImageData(img, 0, 0); return c;
});
// the glint: a slanted band of light crossing the letters (the logo's own dots only), made on a scratch canvas
const glintCv = document.createElement('canvas'); glintCv.width = W; glintCv.height = H; const gx = glintCv.getContext('2d');
// the title's entrance (ms from the title's start): the ship flies up through it, the logo drops and lands (flash, shake, TITLE_HIT), the rest appears
const T_SHIP = [0, 600], T_DROP = [450, 760], T_FLASH = 90, T_SHAKE = 260, T_REST = 1000, GLINT_EVERY = 3000, GLINT_MS = 420, GO_MS = 500;
function drawTitle(el) {
  if (el < T_SHIP[1]) { // the ship, from below the screen to above it, with its exhaust
    const f = (el - T_SHIP[0]) / (T_SHIP[1] - T_SHIP[0]), y = Math.round(H + 50 - f * (H + 110));
    for (const [vx, vz, c] of SHIP_SPRITES[0]) { hx.fillStyle = c; hx.fillRect(W / 2 + (vx - 0.5) * SPR_K, y + vz * SPR_K, SPR_K, SPR_K); }
    for (let k = 0; k < 4; k++) { hx.fillStyle = k < 2 ? HUD_FIRE : HUD_EMBER; hx.fillRect(W / 2 - 2 + (k & 1) * 2, y + 24 + k * 6 + (Math.floor(el / 40) & 1) * 2, 2, 5); }
  }
  if (el >= T_DROP[0]) {
    const f = Math.min(1, (el - T_DROP[0]) / (T_DROP[1] - T_DROP[0])), dy = Math.round(-(LOGO_Y + LOGO_H) * (1 - f * f)), after = el - T_DROP[1];
    const sx = after >= 0 && after < T_SHAKE ? (Math.floor(after / 40) & 1 ? 2 : -2) * (1 - after / T_SHAKE) : 0;
    hx.drawImage(LOGO[after >= 0 && after < T_FLASH ? 1 : 0], Math.round(sx), dy);
    const g = (el - T_REST) % GLINT_EVERY; // the glint, after the rest has appeared
    if (el > T_REST + 600 && g < GLINT_MS) {
      gx.clearRect(0, 0, W, H); gx.globalCompositeOperation = 'source-over'; gx.drawImage(LOGO[0], 0, 0); gx.globalCompositeOperation = 'source-atop';
      const x0 = -60 + g / GLINT_MS * (W + 120);
      for (let y = LOGO_Y - 4; y < LOGO_Y + LOGO_H; y++) { const x = Math.round(x0 - (y - LOGO_Y) * 0.5); gx.fillStyle = '#fff2a8'; gx.fillRect(x, y, 6, 1); gx.fillStyle = '#ffffff'; gx.fillRect(x + 2, y, 2, 1); }
      // only the letters take the light, not their outlines: the outlines are dark, so the light is put back where the logo was dark
      hx.drawImage(glintCv, 0, 0); hx.drawImage(LOGO_LINES, 0, 0);
    }
  }
  if (el < T_REST) return;
  const blink = att.go ? Math.floor(nowMs() / 60) & 1 : Math.floor(el / 500) & 1;
  hudText('1UP ' + String(game.score && !demoRun ? game.score : 0).padStart(7, '0'), 6, 6, HUD_FG);
  const hs = 'HI ' + String(bestHi()).padStart(7, '0'); hudText(hs, W - 6 - hudW(hs), 6, HUD_STEEL);
  if (!blink) center(tapPrompt(), 214, HUD_FG);
  center('CREDITS ' + creditsNow(), H - 26, HUD_STEEL);
}
// the logo's dark dots alone (outlines and shadow), laid over the glint so that the light stays on the letters
const LOGO_LINES = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d'); x2.drawImage(LOGO[0], 0, 0); const img = x2.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 3 * 40 && !(d[i] === 0x5a && d[i + 1] === 0x10)) d[i + 3] = 0; x2.putImageData(img, 0, 0); return c; })();
function drawAttract() {
  hudShade(true); const blink = Math.floor(nowMs() / 500) & 1;
  if (att.k === 'title') { drawTitle(attFreeze !== null ? attFreeze : nowMs() - att.t); return; }
  const pages = recordPages(), [sh, o] = pages[Math.min(pages.length - 1, Math.floor((nowMs() - att.t) / PAGE_MS))];
  center('RECORDS', 56, HUD_FIRE, 2);
  center(sh.name, 92, HUD_FG); center(o === 'reverse' ? 'REVERSE' : 'NORMAL', 104, HUD_STEEL);
  drawTable(store.get('table-' + sh.id + '-' + o, []), 130, -1, false);
  if (!blink) center(tapPrompt(), 232, HUD_FG);
}
function drawMenu() {
  const m = menu, blink = Math.floor(nowMs() / 400) & 1;
  hudShade(true);
  if (m.page === 'set') {
    center('SETTINGS', 56, HUD_FIRE, 2);
    const val = { sound: soundOn ? 'ON' : 'OFF', music: bgmOn ? 'ON' : 'OFF', full: isFull() ? 'ON' : 'OFF', rewind: rewindOn ? 'ON' : 'OFF' }, name = { rewind: 'REWIND', sound: 'SOUND', music: 'MUSIC', full: 'FULL SCREEN', erase: 'ERASE RECORDS', exit: 'EXIT' };
    if (m.sure !== null) {
      center('ERASE ALL RECORDS?', 140, HUD_FG);
      hudText((m.sure ? '>' : ' ') + 'YES', 66, 168, m.sure ? HUD_FIRE : HUD_STEEL); hudText((m.sure ? ' ' : '>') + 'NO', 150, 168, m.sure ? HUD_STEEL : HUD_FIRE);
      return;
    }
    SET_ROWS.forEach((r, i) => { const on = i === m.srow, y = SET_Y + i * SET_DY; hudText((on ? '> ' : '  ') + name[r], 44, y, on ? HUD_FIRE : HUD_FG); if (val[r]) hudText(val[r], 172, y, on ? HUD_FIRE : HUD_FG); });
    if (SET_ROWS[m.srow] === 'rewind') { center(TOUCH ? 'HOLD << IN PLAY' : 'HOLD R IN PLAY', 268, HUD_FG); center('REWOUND RUNS ARE NOT RANKED', 282, HUD_FG); }
    return;
  }
  const rows = menuRows(), row = rows[Math.min(m.row, rows.length - 1)], sh = SHIPS[m.ship], on = r => r === row ? HUD_FIRE : HUD_FG;
  menuShots(m);
  center('<  ' + sh.name + '  >', 30, on('ship'));
  center(SHIP_WORDS[m.ship][0], 172, HUD_STEEL);
  const bars = Math.round((sh.speed - 85) / 26); hudText('SPEED', 56, 188, HUD_FG);
  for (let i = 0; i < 5; i++) { hx.fillStyle = HUD_DARK; hx.fillRect(97 + i * 9, 187, 9, 9); hx.fillStyle = i < bars ? HUD_FIRE : HUD_TRACK; hx.fillRect(98 + i * 9, 188, 7, 7); }
  hudText('SHOT', 56, 202, HUD_FG); hudText(SHIP_WORDS[m.ship][1], 86, 202, HUD_FG);
  if (rows.includes('order')) { // STAGE ORDER, its value on the line below; NEW blinks on the first choice after REVERSE opened
    hudText((row === 'order' ? '> ' : '  ') + 'STAGE ORDER', 44, ORDER_Y, on('order')); hudText('< ' + (m.order === 'reverse' ? 'REVERSE' : 'NORMAL') + ' >', 62, ORDER_Y + 12, on('order'));
    if (m.newRev && !blink) hudText('NEW', 134, ORDER_Y, HUD_FIRE);
  }
  hudText((row === 'set' ? '> ' : '  ') + 'SETTINGS', 44, SETS_Y, on('set'));
  center('CREDITS ' + creditsNow(), 276, HUD_STEEL);
  if (!blink) center(tapPrompt(), 296, HUD_FG);
}
// in a run: STAGE CLEAR or BOSS ESCAPED and what comes next; CONTINUE
function drawRun(res) {
  hudText('STAGE ' + (RUN.pos + 1), W - 6 - hudW('STAGE ' + (RUN.pos + 1)), 16, HUD_STEEL);
  if (game.state === 'cont') {
    hudShade(); const n = Math.max(0, Math.ceil(game.contT) - 1);
    center('CONTINUE', 112, HUD_FIRE, 2); center(String(n), 140, HUD_FG, 3);
    center('CREDITS ' + RUN.credits, 176, HUD_STEEL);
    if (game.contT <= CONT_T - 1) { hudText((contSel ? '>' : ' ') + 'YES', 54, 200, contSel ? HUD_FIRE : HUD_STEEL); hudText((contSel ? ' ' : '>') + 'NO', W - 60 - hudW('NO') - 6, 200, contSel ? HUD_STEEL : HUD_FIRE); } // as ERASE RECORDS' SURE?
    return;
  }
  if (!res && game.bossDone && time > game.bossDone + 1) {
    center(game.bossResult === 'down' ? 'STAGE CLEAR' : 'BOSS ESCAPED', 118, HUD_FIRE, 2);
    if (RUN.pos < RUN.list.length - 1) center('NEXT  STAGE ' + (RUN.pos + 2), 146, HUD_FG);
    if (RUN.firsts.includes(LV.id)) center('CREDIT +1', 160, HUD_FIRE);
  }
}
// the end of a run: see END_PHASES
function drawRunEnd(blink, att) {
  const ph = endPhase();
  if (ph.k === 'head') { center('GAME OVER', 140, HUD_FIRE, 2); return; }
  if (ph.k === 'quiet') return;
  if (ph.k === 'fly') { drawFlyOff(ph.t); return; }
  if (ph.k === 'theend') { center('THE END', 140, HUD_FIRE, 2); return; }
  if (ph.k === 'list') { drawLevelList(ph.t); return; }
  center('RECORDS', 56, HUD_FIRE, 2);
  center(SHIP.name, 92, HUD_FG); center(RUN.order === 'reverse' ? 'REVERSE' : 'NORMAL', 104, HUD_STEEL);
  drawTable(store.get(tableKey(), []), 130, tableRow, blink);
  if (tableRow < 0) center('SCORE ' + String(game.score).padStart(7, '0'), 206, HUD_FG);
  if (RUN.rewinds) center('REWOUND - NOT RANKED', 218, HUD_FG);
  if (!blink && ph.t > 1) center(TOUCH ? 'TAP' : 'PRESS SPACE', 232, HUD_FG);
}
// the ship (as in play: 2 dots a voxel) climbs off the top of the screen, faster and faster, its exhaust long
function drawShipAt(x, y, k, flame) {
  for (const [vx, vz, c] of SHIP_SPRITES[shipI]) { const a = Math.round(x + (vx - 0.5) * k), b = Math.round(y + vz * k), d = Math.max(1, Math.round(k)); hx.fillStyle = c; hx.fillRect(a, b, d, d); }
  for (let i = 0; i < flame; i++) { hx.fillStyle = i < flame / 2 ? HUD_FIRE : HUD_EMBER; hx.fillRect(Math.round(x - Math.max(1, k / 2)), Math.round(y + 8 * k + i * 3 * k / 2), Math.max(1, Math.round(k)), Math.max(1, Math.round(k * 1.4))); }
}
function drawFlyOff(t) {
  const f = Math.min(1, t / 1.2), x = player.sx - camR, y = player.sy - (player.sy + 60) * f * f;
  drawShipAt(x, y, 2, 3 + Math.round(f * 6));
}
// the list of the levels flown: each with the points it gave (a continue's lost points counted where they were made), the continues, the score
const LEVEL_NAME = id => id.toUpperCase();
function drawLevelList(t) {
  hudShade(true);
  center('ALL CLEAR', 34, HUD_FIRE, 2);
  const L = RUN.levels, shown = Math.floor(t / 0.3);
  L.forEach((r, i) => {
    if (i >= shown) return;
    const prev = i ? L[i - 1][1] + (L[i - 1][5] || 0) : 0, got = r[1] + (r[5] || 0) - prev, y = 68 + i * 14;
    hudText(String(i + 1), 40, y, HUD_STEEL); hudText(LEVEL_NAME(r[0]), 54, y, HUD_FG); /* one colour (85: grey for a boss that got away, unexplained, until 84) */ hudText(String(got).padStart(7, '0'), 158, y, HUD_FG);
  });
  if (shown <= L.length) return;
  hudText('CONTINUES', 54, 176, HUD_STEEL); hudText(String(RUN.cont), 194, 176, HUD_FG);
  hudText('SCORE', 54, 190, HUD_STEEL); hudText(String(game.score).padStart(7, '0'), 158, 190, HUD_FIRE);
  if (RUN.revNew && shown > L.length + 2) { if (Math.floor(t * 3) & 1) center('REVERSE OPEN', 222, HUD_FIRE, 2); center('THE FORTRESS WAITS', 248, HUD_STEEL); }
}
function updateHud() {
  const bo = game.boss, showBoss = !!(bo && !bo.dead && bo.state === 0 && (time > BOSS_T + 1.5 || bo.truef));
  const res = game.state === 'result', blink = res && (Math.floor(game.resultT * 2) & 1);
  const att = attractNow(), demoBlink = att && (Math.floor(nowMs() / 500) & 1);
  for (let i = pops.length - 1; i >= 0; i--) if (time - pops[i].t > (pops[i].big ? POP_T * 2 : POP_T) || time < pops[i].t) pops.splice(i, 1);
  const ext = game.log.extends[game.log.extends.length - 1], oneUp = ext !== undefined && time >= ext && time - ext < UP_T, card = RUN && !res && game.state === 'play' && time < CARD_T && !rew && !(paused && !attractNow()), /* PAUSE alone while paused */ pz = paused && !attractNow() && !menu && game.state === 'play';
  const as = attScreen(), canRew = canRewind(), key = (rew ? 'w' + rew.p + rew.hold : canRew ? 'W' : '') + (game.state === 'result' && RUN && game.allClear ? 'e' + Math.round(endT() * 30) : '') + (as && att.k === 'title' ? 't' + nowMs() : '') + (oneUp ? 'u' : '') + (card ? 'c' : '') + (pz ? 'p' : '') + (menu && menu.page === 'ship' ? 'm' + nowMs() : '') + (as ? att.k + Math.floor((nowMs() - att.t) / PAGE_MS) + (Math.floor(nowMs() / 500) & 1) : '') + (menu ? JSON.stringify(menu) + (Math.floor(nowMs() / 400) & 1) + (isFull() ? 'F' : '') : '') + (RUN ? RUN.pos + '|' + RUN.credits + '|' + Math.ceil(game.contT) + '|' + contSel + '|' + tableRow + '|' + (game.bossDone && time > game.bossDone + 1) : '') + '|' + hi + '|' + hiNew + '|' + demoRun + '|' + att + demoBlink + '|' + game.score + '|' + Math.floor(time) + '|' + (showBoss ? Math.round(bo.hp / bo.max * 200) : '') + '|' + res + blink + game.bossResult + '|' + game.lives + '|' + (pops.length ? Math.round(time * 60) : '');
  if (key === hudKey) return; hudKey = key;
  hx.clearRect(0, 0, W, H);
  if (as) { drawAttract(); return; }
  if (menu) { drawMenu(); return; } // the choice stands over the demo in place of its score
  const eph = res && RUN ? endPhase().k : '';
  if (res && eph !== 'quiet' && eph !== 'fly') hudShade(eph === 'records' || eph === 'list' || eph === 'theend'); // a 1-dot checker (no translucency); the screens of rows darker; the ship's climb over the scene as it is
  // the points come first on this canvas, then enemy bullets and the middle of the ship are cut out of them: this canvas lies over the game,
  // and nothing may hide a bullet. The cut follows the bullets, so the canvas is drawn again every tick while points show
  // 87: kept clear of the boss's bar (it was drawn over a pop at the top) and of the touch pause button
  const popTop = showBoss ? 38 : 28, popBtn = TOUCH && inPlay();
  if (!res) for (const p of pops) { const k = p.big ? BIG : 1, w = hudW(p.s, k), x = Math.round(clamp(p.x - camR - w / 2, 2, W - w - 2)); let y = Math.round(clamp(p.y - 4 * k - (time - p.t) * 16, popTop, H - 10 * k));
    if (popBtn && x + w > W - PZ_BTN + 2 && y + 10 * k > H - PZ_BTN + 2) y = H - PZ_BTN - 10 * k; if (TOUCH && canRew && x < PZ_BTN - 2 && y + 10 * k > H - PZ_BTN + 2) y = H - PZ_BTN - 10 * k; hudText(p.s, x, y, p.mul === 4 ? HUD_FIRE : p.mul === 3 ? HUD_FG : HUD_STEEL, k); }
  if (!res && pops.length) {
    for (const b of ebullets) { const sh = SHELL[b.c], h = Math.ceil(sh[0] / 2 + sh[1] + 1); hx.clearRect(Math.round(b.x) - camR - h, Math.round(b.y) - h, 2 * h + 1, 2 * h + 1); }
    if (!(player.dead > 0)) hx.clearRect(Math.round(player.sx) - camR - 5, Math.round(player.sy) - 8, 11, 17);
  }
  hudText(String(game.score).padStart(7, '0'), 6, 6, HUD_FG);
  const hs = 'HI ' + String(Math.max(RUN ? runHi() : LOOP && attractNow() ? bestHi() : hi, hiCounts() ? game.score : 0)).padStart(7, '0'); // the demo: the best of all tables, as on the title
  hudText(hs, W - 6 - hudW(hs), 6, HUD_STEEL);
  for (let i = 0; i < Math.min(8, game.lives - 1); i++) hudIcon(6 + i * 9, 16); // ships in reserve
  if (oneUp) hudText('1UP', 9 + Math.min(8, game.lives - 1) * 9, 16, HUD_FIRE); // an extend: beside the ships, for UP_T
  if (card) { center('STAGE ' + (RUN.pos + 1), 112, HUD_FG); center(LV.id.toUpperCase(), 126, HUD_FIRE, 2); } // the level's card (SCREENS_DESIGN.md 5)
  if (pz) { center('PAUSE', 150, HUD_FG, 2); if (RUN && game.state === 'play') { if (TOUCH) { center('RESUME', PZ_RES, HUD_FG); center('TITLE', PZ_TTL, HUD_STEEL); } else { center('SPACE  RESUME', 172, HUD_FG); center('ESC  TITLE', 186, HUD_STEEL); if (canRew) center('HOLD R  REWIND', 200, HUD_STEEL); } } }
  if (TOUCH && inPlay() && !pz) { const x0 = W - PZ_BTN, y0 = H - PZ_BTN; hudMark('indicator', 'pause-button', x0 + 4, y0 + 4, 14, 16, HUD_STEEL, 12); hx.fillStyle = HUD_DARK; hx.fillRect(x0 + 4, y0 + 4, 14, 16); hx.fillStyle = HUD_STEEL; hx.fillRect(x0 + 6, y0 + 6, 3, 12); hx.fillRect(x0 + 13, y0 + 6, 3, 12); } // the pause button
  if (RUN) drawRun(res);
  if (att && !res) {
    hudText('DEMO', (W - hudW('DEMO')) >> 1, H - 40, HUD_FIRE);
    if (demoBlink) center(tapPrompt(), H - 26, HUD_FG);
  }
  if (showBoss) {
    hudText('BOSS', 6, 27, HUD_FIRE);
    const x0 = 33, x1 = W - 6, w = x1 - x0, f = Math.round(w * clamp(bo.hp / bo.max, 0, 1)); hudMark('indicator', 'boss-bar', x0 - 1, 28, w + 2, 5, HUD_EMBER, 3);
    hx.fillStyle = HUD_DARK; hx.fillRect(x0 - 1, 28, w + 2, 5);
    hx.fillStyle = HUD_TRACK; hx.fillRect(x0, 29, w, 3);
    hx.fillStyle = HUD_EMBER; hx.fillRect(x0, 29, f, 3);
  }
  if (res && RUN) { drawRunEnd(blink, att); }
  else if (res) {
    // the result in dot letters (the screen is darkened above, before the score)
    const head = game.over ? 'GAME OVER' : game.bossResult === 'down' ? 'STAGE CLEAR' : 'BOSS ESCAPED';
    hudText(head, (W - hudW(head, 2)) >> 1, 128, HUD_FIRE, 2);
    const sc = 'SCORE ' + String(game.score).padStart(7, '0');
    hudText(sc, (W - hudW(sc)) >> 1, 156, HUD_FG);
    if (hiNew) hudText('NEW RECORD', (W - hudW('NEW RECORD')) >> 1, 168, HUD_FIRE);
    const go = att ? tapPrompt() : 'PRESS R';
    if (!blink) hudText(go, (W - hudW(go)) >> 1, 190, HUD_FG);
  }
  if (rew) drawRewind();
  else if (canRew && !pz) drawRewindHint();
  hud.prog.style.width = (Math.min(1, time / LEVEL_LEN) * 100).toFixed(1) + '%';
  progEl.setAttribute('aria-valuenow', String(Math.floor(time)));
  progEl.setAttribute('aria-valuetext', `${fmtTime(time)} ${sectionAt(time)}`);
}

// Jump to any point of the level: start 4 s earlier and fast-forward, so enemies already on screen at that moment exist.
const WARP_LEAD = 4;
function warpTo(T, noRun = false) {
  T = clamp(T, 0, LEVEL_LEN - 1);
  if (!noRun) closeRun('quit=1');
  RUN = null; // a jump is practice: a level on its own
  resetGame(seed, true);
  if (T <= 0) { if (!noRun) { game.runOpen = true; window.REVIEW && REVIEW.runStart({ seed: runSeed(seed) }); } return; }
  game.practice = Math.round(T * 10) / 10; T = game.practice;
  const t0 = Math.max(0, T - WARP_LEAD);
  time = t0; camZ = SCROLL * t0; camZs = Math.round(camZ * SE * PXU) / (SE * PXU);
  levelI = L.findIndex(e => e[0] >= t0); if (levelI < 0) levelI = L.length;
  if (t0 > BOSS_T) spawnBoss(); // jumping into the boss section brings the boss in at once
  scrollV = SCROLL; segs.clear(); looseSegs.clear(); buildings = [];
  sfxSilent++; while (time < T) tickOnce([0, 0, 0]); sfxSilent--; // fast-forward with no input, so a replay can repeat it (silently)
  if (!noRun) { game.runOpen = true; window.REVIEW && REVIEW.runStart({ seed: runSeed(seed, { warp: T }) }); }
}
// replay a recorded run (review kit format) on this build and check its hashes
function replayRun(rep) {
  sfxSilent++;
  try { return replayRunQuiet(rep); } finally { sfxSilent--; }
}
function replayRunQuiet(rep) {
  const s0 = rep.seed, sd = s0 && typeof s0 === 'object' ? s0.seed : s0, warp = s0 && typeof s0 === 'object' ? s0.warp : 0, lv = s0 && typeof s0 === 'object' && s0.level || 0;
  if (s0 && s0.run) startRun({ seed: sd, ship: s0.ship, order: s0.run, credits: s0.credits, from: s0.from || 0 }, true);
  else {
    RUN = null; trueOnly = !!(s0 && typeof s0 === 'object' && s0.trueboss);
    posOver = s0 && typeof s0 === 'object' && s0.pos !== undefined ? { order: s0.order || 'normal', pos: s0.pos } : null;
    const fl = !!(s0 && typeof s0 === 'object' && s0.flat); if (fl !== flat) { flat = fl; if (lv === LV.index && !posOver) loadLevel(lv); }
    if (lv !== LV.index || posOver || trueOnly) loadLevel(lv);
    setSide(s0 && typeof s0 === 'object' && s0.side || 0);
    loadShip(s0 && typeof s0 === 'object' && s0.ship || 0);
    if (warp) { seed = sd; warpTo(warp, true); } else resetGame(sd, true);
  }
  const hashes = new Map((rep.hashes || []).map(h => [h[0], h[1]]));
  let k = 0, cur = [0, 0, 0], mismatch = null, checked = 0;
  for (let t = 0; t < rep.ticks; t++) {
    while (k < rep.inputs.length && rep.inputs[k][0] <= t) { cur = rep.inputs[k][1]; k++; }
    tickOnce(cur);
    const h = hashes.get(t + 1);
    if (h !== undefined) { checked++; if (h !== rulesHash()) { mismatch = t + 1; break; } }
  }
  const runLog = RUN ? { levels: RUN.levels.slice(), pos: RUN.pos, cont: RUN.cont, credits: RUN.credits, done: !!game.allClear } : null;
  if (mismatch === null && rep.end && rep.end.hash) { checked++; if (rep.end.hash !== rulesHash()) mismatch = 'end'; }
  return { mismatch, checked, ticks: rep.ticks, summary: summaryLine(), state: game.state, log: game.log, run: runLog, game: { score: game.score, kills: game.kills, spawned: game.spawned, hits: game.hits, bossResult: game.bossResult } };
}
function showResult() { endSkip = 0; tableUndo = { hi, key: RUN && tableKey(), t: RUN && store.get(tableKey(), null) }; keepHi(); if (RUN) runTable(); } // the result itself is drawn by the HUD

/* ---------- a run of levels (META_DESIGN.md 1, 4, 5, 10) ----------
   A run is the seven levels in one order with one ship. All of it happens inside the rules, by ticks and the recorded input, so one recording
   replays a whole run: the end of a level, the next one, CONTINUE and its answer. What the browser remembers (levels cleared, REVERSE open,
   the tables) is read only when a run starts (its credits go into the recording) and written only by a live run, never by a replay. */
const ORDER = ORDER_IDS.map(id => window.LEVELS.findIndex(l => l.id === id));
const store = {
  get(k, d) { try { const v = localStorage.getItem('ember-hawk-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ember-hawk-' + k, JSON.stringify(v)); } catch (e) { /* storage off */ } }
};
soundOn = store.get('sound', true); bgmOn = store.get('music', true); rewindOn = store.get('rewind', true); // the settings (SCREENS_DESIGN.md 4)
const clearedIds = () => store.get('cleared', []);
const creditsNow = () => Math.min(MAX_CREDITS, 1 + clearedIds().length); // one, and one for every level ever cleared (from the next run on)
const reverseOpen = () => !!store.get('reverse', false);
const levelSeed = (s0, pos) => pos ? ((Math.imul(s0 ^ 0x5bd1e995, 2654435761) + pos * 40503) >>> 0) % 2147483646 + 1 : s0;
// o: { seed, ship, order 'normal' | 'reverse', credits, from }; quiet: a replay or a test, which keeps nothing in the browser;
//   keep false: a run that keeps nothing either (one from the address). from: the stage it starts at (0 the first); each stage has the seed
//   it would have in a whole run (levelSeed), so a run from the address meets a stage as a whole run with the same seed would
function startRun(o, quiet = false, keep = true) {
  const order = o.order === 'reverse' ? 'reverse' : 'normal', list = order === 'reverse' ? ORDER.slice().reverse() : ORDER.slice(), from = clamp(o.from | 0, 0, list.length - 1);
  RUN = { seed0: o.seed, ship: o.ship | 0, order, list, pos: from, from, credits: Math.max(0, o.credits - 1), credits0: o.credits, cont: 0, levels: [], firsts: [], marked: false, live: !quiet && keep, lost: 0, revNew: false, rewinds: 0 }; // lost: points a continue took (for the ending's list; not in the hash) // credits: what is left for continues (the run spends one)
  loadShip(RUN.ship); loadLevel(list[from]); resetGame(levelSeed(o.seed, from), quiet);
}
// the boss is down or gone: the level counts as cleared (META_DESIGN.md 1); a first clear is kept at once and counts from the next run
function runMark() {
  RUN.marked = true;
  if (!RUN.live || demoRun) return;
  const ids = clearedIds(); if (!ids.includes(LV.id)) { ids.push(LV.id); store.set('cleared', ids); RUN.firsts.push(LV.id); }
}
function runLevelDone() {
  RUN.levels.push([LV.id, game.score, game.hits, game.bossResult || 'none', +time.toFixed(1), RUN.lost]);
  if (RUN.pos === RUN.list.length - 1) { // the end of the run
    game.allClear = true; game.state = 'result'; game.resultT = 0;
    if (RUN.live && !demoRun && RUN.order === 'normal') { RUN.revNew = !reverseOpen(); store.set('reverse', true); } // the ending says so the first time
    showResult(); return;
  }
  const keep = { score: game.score, lives: game.lives, extends: game.extends, nextExtend: game.nextExtend, runOpen: game.runOpen, runClosed: game.runClosed }, dr = demoRun;
  RUN.pos++; RUN.marked = false;
  loadLevel(RUN.list[RUN.pos]); resetGame(levelSeed(RUN.seed0, RUN.pos), true);
  Object.assign(game, keep); demoRun = dr;
}
// asked to CONTINUE: the game stands still; the first second takes no answer
function contUpdate(dt) {
  const a = game.contT <= CONT_T - 1 ? curInput[2] : 0;
  game.contT -= dt;
  if (a === 2) { RUN.lost += game.score; RUN.credits--; RUN.cont++; Object.assign(game, { state: 'play', lives: START_LIVES, score: 0, nextExtend: RUN_EXTENDS[0], contT: 0 }); return; }
  if (a === 3 || game.contT <= 0) { game.contT = 0; game.over = true; game.state = 'result'; game.resultT = 0; showResult(); }
}
// the tables: one for each ship and order, 5 rows of [score, stage reached (8: all cleared), continues]
const tableKey = () => 'table-' + SHIP.id + '-' + RUN.order;
let tableRow = -1;
function runTable() {
  tableRow = -1; if (!RUN.live || demoRun || RUN.rewinds) return; // a run that was rewound is not ranked
  const t = store.get(tableKey(), []), row = [game.score, game.allClear ? 8 : RUN.pos + 1, RUN.cont];
  t.push(row); t.sort((a, b) => b[0] - a[0] || b[1] - a[1] || a[2] - b[2]); if (t.length > 5) t.length = 5;
  tableRow = t.indexOf(row); store.set(tableKey(), t);
}
const runHi = () => { const t = store.get(tableKey(), []); return t.length ? t[0][0] : 0; };

/* ---------- REWIND (92-rewind; SCREENS_DESIGN.md, "Rewind") ----------
   Held R (Backspace, a pad's right trigger, the << button on a touch screen) takes a run back up to REW_T seconds; let go, and play goes on from
   there. Also from CONTINUE and from GAME OVER. A run that was rewound is not ranked. Not over a level's start, nor after a whole run's end.
   Outside the rules: they only see a state they have been in and inputs. The state is kept every REW_EVERY ticks (remember) with the inputs since;
   a tick between is reached by playing the inputs again from the state before it, which the rules repeat exactly. A recording of the run is cut
   back to the same tick (REVIEW.rewind), so it replays as the run that was played in the end.
   A state is kept by the identity of its objects: each object's fields are copied and later written back into the same object, so whatever holds
   an object (a timer's function, a shell's gunner) still holds the right one. */
const REW_T = 10, REW_EVERY = 30, REW_SPEED = 3, REW_GRAB = 0.15, REW_READY = 0.5; // seconds back; ticks between states; times as fast; seconds held before it moves; seconds still after it
let rew = null, rewPtr = null, tableUndo = null;
const hist = { keys: [], ticks: [], base: 0 }; // keys: { i, p, s }: the state after tick i; ticks: { inp, p, play, rt } from tick base on. p counts the ticks in play only (CONTINUE's count is not time to go back over)
function histClear() { hist.keys.length = 0; hist.ticks.length = 0; hist.base = 0; }
const isRewKey = k => k === 'KeyR' || k === 'Backspace';
const canRewind = () => rewindOn && !!RUN && !menu && !attractNow() && hist.ticks.length > 0 && (game.state === 'play' || game.state === 'cont' || game.state === 'result' && game.over && endPhase().k === 'head');
const histP = i => i === hist.base ? hist.keys[0].p : hist.ticks[i - hist.base - 1].p, histPlay = i => i === hist.base || hist.ticks[i - hist.base - 1].play;
function histBefore() {
  if (!rewindOn || !RUN || attractNow()) { if (hist.keys.length) histClear(); return; }
  if (game.state !== 'play') return;
  const i = hist.base + hist.ticks.length, k = hist.keys[hist.keys.length - 1];
  if (!k || i - k.i >= REW_EVERY) hist.keys.push({ i, p: k ? histP(i) : 0, s: remember() });
}
function histAfter(inp) {
  if (!hist.keys.length) return; // no run, or this tick went on to the next level
  const play = game.state === 'play', p = histP(hist.base + hist.ticks.length) + (play ? 1 : 0);
  hist.ticks.push({ inp, p, play, rt: window.REVIEW ? REVIEW.ticks : 0 });
  while (hist.keys.length > 1 && p - hist.keys[1].p >= REW_T * 60) { hist.keys.shift(); hist.ticks.splice(0, hist.keys[0].i - hist.base); hist.base = hist.keys[0].i; }
}
// the lists whose objects change; what never changes once made is kept as a list only (wreckage, a piece's voxels), a model by its voxels' two changing fields
const REW_SKIP = new Set(['model', 'engs', 'o', 'log', 'firsts', 'rewinds']); // engs: the drawing's own; firsts, rewinds: of the run as played, not of the state
function remember() {
  const recs = [], models = [], seen = new Set(), todo = [enemies, chunks, emitters, explosions, pshots, ebullets, timers, warnings, iceWaves, sinkBy, cracks, plumes, pops, player, game, RUN, segs, buildings, volley, fireSrc,
    vfx.rings, vfx.cols, vfx.oils, vfx.wakes, vfx.drops, vfx.flashes, vfx.dust, vfx.zaps, vfx.plates, vfx.hits, vfx.bits, vfx.fumes, vfx.sand];
  const want = v => { if (v !== null && typeof v === 'object' && !seen.has(v)) { seen.add(v); todo.push(v); } };
  for (const o of todo) seen.add(o);
  while (todo.length) {
    const o = todo.pop(); if (!o) continue;
    if (Array.isArray(o)) { recs.push([o, o.slice()]); for (const v of o) want(v); }
    else if (ArrayBuffer.isView(o)) recs.push([o, o.slice()]);
    else if (o instanceof Map) { recs.push([o, [...o]]); for (const v of o.values()) want(v); }
    else {
      const c = {}; for (const k in o) { const v = o[k]; if (REW_SKIP.has(k)) { if (k === 'model' && !seen.has(v)) { seen.add(v); const al = new Uint8Array(v.length), dm = new Float64Array(v.length); for (let i = 0; i < v.length; i++) { al[i] = v[i].alive ? 1 : 0; dm[i] = v[i].dmg; } models.push([v, al, dm]); } if (k !== 'model') continue; } c[k] = v; want(v); }
      recs.push([o, c]);
    }
  }
  const log = {}; for (const k in game.log) { const v = game.log[k]; log[k] = Array.isArray(v) ? v.slice() : v && typeof v === 'object' ? Object.assign({}, v) : v; }
  return { recs, models, log, wrecks: wrecks.slice(), lights: lights.slice(), parts: PARR.map(a => a.slice(0, np)), run: RUN, game, buildings, volley, fireSrc,
    n: [rngState, camX, camR, camZ, camZs, time, scrollV, levelI, shakeT, shakeA, windV, np, firedCount, diffBoss, demoRun] };
}
function putBack(o, c) {
  if (Array.isArray(o)) { o.length = c.length; for (let i = 0; i < c.length; i++) o[i] = c[i]; }
  else if (ArrayBuffer.isView(o)) o.set(c);
  else if (o instanceof Map) { o.clear(); for (const [k, v] of c) o.set(k, v); }
  else { for (const k in o) if (!(k in c) && !REW_SKIP.has(k)) o[k] = undefined; Object.assign(o, c); }
}
function restore(s) {
  RUN = s.run; game = s.game; buildings = s.buildings; volley = s.volley; fireSrc = s.fireSrc;
  for (const [o, c] of s.recs) putBack(o, c);
  for (const [m, al, dm] of s.models) for (let i = 0; i < m.length; i++) { m[i].alive = al[i] === 1; m[i].dmg = dm[i]; }
  for (const k in game.log) if (!(k in s.log)) delete game.log[k];
  for (const k in s.log) { const v = s.log[k]; game.log[k] = Array.isArray(v) ? v.slice() : v && typeof v === 'object' ? Object.assign({}, v) : v; }
  putBack(wrecks, s.wrecks); putBack(lights, s.lights); PARR.forEach((a, i) => a.set(s.parts[i]));
  [rngState, camX, camR, camZ, camZs, time, scrollV, levelI, shakeT, shakeA, windV, np, firedCount, diffBoss, demoRun] = s.n;
  setDiff();
}
function rewSeek(i) {
  let k = hist.keys[0]; for (const q of hist.keys) if (q.i <= i) k = q;
  restore(k.s);
  sfxSilent++; try { for (let j = k.i; j < i; j++) tickOnce(hist.ticks[j - hist.base].inp); } finally { sfxSilent--; }
  rew.i = i;
}
function rewHold() {
  if (rew) { rew.hold = true; return; }
  if (!canRewind()) return;
  const end = hist.base + hist.ticks.length, p = histP(end);
  rew = { hold: true, t: 0, end, i: end, f: p, p, p0: p, min: Math.max(hist.keys[0].p, p - REW_T * 60), ready: 0, result: game.state === 'result', want: bgmWant(), t0: time };
  paused = false; endDrag(); sfxClear(); sfx('uiBack');
}
function rewRelease() { if (rew && rew.hold) { rew.hold = false; rew.ready = REW_READY; } }
function rewFrame(dt) {
  if (!rew) return; lastInput = nowMs();
  if (rew.hold) {
    rew.t += dt; if (rew.t < REW_GRAB) return;
    rew.f = Math.max(rew.min, rew.f - dt * 60 * REW_SPEED); rew.p = Math.ceil(rew.f);
    let i = rew.i; while (i > hist.base && (histP(i) > rew.p || !histPlay(i))) i--;
    if (i !== rew.i) rewSeek(i);
  } else if (rew.i === rew.end) rew = null; // let go before it moved: nothing was rewound
  else if ((rew.ready -= dt) <= 0) rewCommit();
}
// play goes on from here: what came after is gone, from the recording and (after GAME OVER) from the table too
function rewCommit() {
  const { i, result } = rew, rt = i > hist.base ? hist.ticks[i - hist.base - 1].rt : null, at = rt === null ? hist.ticks[0].rt - 1 : rt;
  hist.ticks.length = i - hist.base; hist.keys = hist.keys.filter(k => k.i <= i);
  if (window.REVIEW && REVIEW.rewind) REVIEW.rewind(at);
  if (result && tableUndo) {
    if (RUN.live && !demoRun && !RUN.rewinds) store.set(tableUndo.key, tableUndo.t || []);
    if (hi !== tableUndo.hi) { hi = tableUndo.hi; try { localStorage.setItem(HI_KEY, String(hi)); } catch (e) { /* storage off */ } }
    tableRow = -1; hiNew = false;
  }
  RUN.rewinds++; endSkip = 0; contSel = 1; pendingCont = 0; acc = 0; rew = null;
  if (bgm) bgm.lastT = null; // the clock went back, but this is no new run: the music goes on
}
const onRewBtn = (x, y) => x < PZ_BTN + 6 && y > H - PZ_BTN - 6;
function drawRewArrows(x, y, col) { hx.fillStyle = col; for (const d of [0, 6]) for (let k = 0; k < 5; k++) hx.fillRect(x + d + k, y + 4 - k, 1, 2 * k + 1); }
function drawRewind() {
  const w = 100, x0 = (W - w) >> 1, f = Math.round(w * (rew.p - rew.min) / Math.max(1, rew.p0 - rew.min)), s = ((rew.p0 - rew.p) / 60).toFixed(1);
  center(rew.hold ? 'REWIND' : 'READY', 52, HUD_FIRE, 2);
  hudMark('indicator', 'rewind-bar', x0 - 1, 71, w + 2, 5, HUD_FIRE, 3);
  hx.fillStyle = HUD_DARK; hx.fillRect(x0 - 1, 71, w + 2, 5); hx.fillStyle = HUD_TRACK; hx.fillRect(x0, 72, w, 3); hx.fillStyle = HUD_FIRE; hx.fillRect(x0, 72, f, 3);
  center('-' + s, 80, HUD_FG);
  if (!RUN.rewinds) center('RUN WILL NOT BE RANKED', 92, HUD_FG);
}
function drawRewindHint() { // the button on a touch screen; on a keyboard only where the run stands or ends
  if (TOUCH) { const y0 = H - PZ_BTN; hudMark('indicator', 'rewind-button', 5, y0 + 4, 16, 16, HUD_STEEL, 12); hx.fillStyle = HUD_DARK; hx.fillRect(5, y0 + 4, 16, 16); drawRewArrows(7, y0 + 7, HUD_STEEL); }
  else if (game.state === 'cont') center('HOLD R  REWIND', 224, HUD_FG);
  else if (game.state === 'result') center('HOLD R  REWIND', 170, HUD_FG);
}

/* ---------- progress bar (development, V shows it): the sections, click or drag to jump ---------- */
const progEl = document.getElementById('prog'), progTrack = document.getElementById('progTrack'), progTip = document.getElementById('progTip');
const fmtTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function progBuild() {
  for (const el of [...progTrack.querySelectorAll('.sec')]) el.remove();
  for (const [name, t0, t1, kind] of SECTIONS) {
  const el = document.createElement('span');
  el.className = 'sec ' + kind; el.style.left = (t0 / LEVEL_LEN * 100) + '%'; el.style.width = ((t1 - t0) / LEVEL_LEN * 100) + '%'; el.title = name;
  progTrack.appendChild(el);
  }
}
const progMark = document.createElement('b'); progMark.className = 'mark'; progMark.hidden = true; progTrack.appendChild(progMark);
function progTimeAt(clientX) { const r = progTrack.getBoundingClientRect(); return clamp((clientX - r.left) / r.width, 0, 1) * LEVEL_LEN; }
function progShow(t) {
  progTip.hidden = false; progTip.textContent = `${fmtTime(t)} ${sectionAt(t)}`;
  progTip.style.left = (t / LEVEL_LEN * 100) + '%'; progMark.hidden = false; progMark.style.left = (t / LEVEL_LEN * 100) + '%';
}
function toggleProg() { progEl.hidden = !progEl.hidden; progEl.blur(); fit(); } // the progress bar (a development aid; tools only since 90)
let progDrag = false;
progEl.addEventListener('pointerdown', e => { progDrag = true; progEl.setPointerCapture(e.pointerId); progShow(progTimeAt(e.clientX)); e.preventDefault(); });
progEl.addEventListener('pointermove', e => progShow(progTimeAt(e.clientX)));
progEl.addEventListener('pointerup', e => { if (progDrag) { progDrag = false; attract = false; lastInput = nowMs(); warpTo(progTimeAt(e.clientX)); } });
progEl.addEventListener('pointercancel', () => { progDrag = false; });
progEl.addEventListener('pointerleave', () => { if (!progDrag) { progTip.hidden = true; progMark.hidden = true; } });
progEl.addEventListener('keydown', e => {
  const k = e.key; let t = null;
  if (k === 'ArrowRight' || k === 'ArrowUp') t = time + 5; else if (k === 'ArrowLeft' || k === 'ArrowDown') t = time - 5;
  else if (k === 'PageUp') t = time + 20; else if (k === 'PageDown') t = time - 20; else if (k === 'Home') t = 0; else if (k === 'End') t = LEVEL_LEN - 6;
  if (t === null) return;
  e.preventDefault(); e.stopPropagation(); attract = false; lastInput = nowMs(); warpTo(t);
});

/* ---------- render ---------- */
const Q0 = [0, 0, 0, 1];
const NIGHT_K = 0.4, NIGHT_Y = -36, nightRows = new Map(); // its speed against the decks', its height
const nightStyle = (x, z) => { const g = groundAt(0, clamp((z + (vnoise(x * 0.07 + 5, z * 0.07 + 1) - 0.5) * 34) / NIGHT_K, -60, 1700)); return g === 'nightcity' || g === 'girders' ? 'city' : g === 'nightcoast' || g === 'flat' ? 'coast' : g === 'skyport' || g === 'ark' ? 'metro' : 'land'; }; // the edges between them wander
// one block row, 8 deep: [x, z, size x, size z, colour, blink]; ground patches first, then lamps
function nightRow(k) {
  let r = nightRows.get(k); if (r) return r; r = []; const z0 = k * 8, H2 = (a, b) => hash(a * 7 + k * 31, b * 13 + 5), shore = z => -4 + 10 * Math.sin(z * 0.035) + 5 * Math.sin(z * 0.11 + 1), road = z => 12 * Math.sin(z * 0.024 + 1) + 3 * Math.sin(z * 0.07), road2 = z => -20 + 6 * Math.sin(z * 0.04 + 2);
  const AM = [1, 0.68, 0.28], AM2 = [0.8, 0.5, 0.2], WH = [0.95, 0.9, 0.78], CY = [0.55, 0.75, 1], RD = [1, 0.28, 0.2], lamp = (x, z, w, c, f = 0) => r.push([x, z, w, w, c, f]), town = (x, z) => vnoise(x * 0.07 + 2, z * 0.07 + 7);
  for (let a = -18; a < 18; a++) for (let b = 0; b < 4; b++) { const x = a * 2 + 1, z = z0 + b * 2 + 1, st = nightStyle(x, z), sea = st === 'coast' && x < shore(z), n = vnoise(x * 0.06 + 9, z * 0.06 + 2), m = town(x, z), c = sea ? mix([0.1, 0.14, 0.23], [0.13, 0.18, 0.28], n) : st === 'land' ? mix(mix([0.12, 0.16, 0.18], [0.17, 0.21, 0.21], n), [0.12, 0.14, 0.2], vnoise(x * 0.16, z * 0.16) > 0.6 ? 0.8 : 0) : mix(mix([0.14, 0.15, 0.21], [0.19, 0.18, 0.22], n), [0.27, 0.22, 0.19], clamp((m - 0.4) * 2, 0, 0.7)); r.push([x, z, 2, 2, c, -1]); }
  for (let z = z0; z < z0 + 8; z += 1.3) { for (const x of [road(z), road2(z)]) { const st = nightStyle(x, z); if (st === 'land' || st === 'coast' && x > shore(z) + 2) lamp(x, z, 0.4, AM); } if (nightStyle(shore(z) + 3, z) === 'coast') lamp(shore(z) + 2.5, z, 0.38, AM); for (const x of [-15 + 3 * Math.sin(z * 0.03), 17 + 4 * Math.sin(z * 0.025 + 2)]) if (nightStyle(x, z) === 'metro') { lamp(x, z, 0.44, AM); lamp(x + 1.2, z + 0.6, 0.3, WH); } }
  for (let q = 0; q < 6; q++) { const cx = -34 + H2(q, 1) * 68, cz = z0 + H2(q, 2) * 8, big = H2(q, 3) < 0.4; if (nightStyle(cx, cz) !== 'land' || vnoise(cx * 0.05 + 4, cz * 0.05) < 0.36) continue; for (let p = 0; p < (big ? 22 : 8); p++) lamp(cx + (H2(q * 20 + p, 4) - 0.5) * (big ? 9 : 4), cz + (H2(q * 20 + p, 5) - 0.5) * (big ? 7 : 4), 0.3 + H2(p, 6) * 0.16, H2(q * 20 + p, 7) < 0.6 ? AM : WH); }
  for (let a = -6; a <= 6; a++) { const x = a * 6; for (let z = z0; z < z0 + 8; z += 1.6) { const st = nightStyle(x, z); if ((st === 'city' || st === 'metro') && town(x, z) > 0.28) lamp(x, z, 0.3, a % 3 ? AM2 : AM); } } for (let x = -36; x < 36; x += 1.6) { const st = nightStyle(x, z0 + 2); if ((st === 'city' || st === 'metro') && town(x, z0 + 2) > 0.28) lamp(x, z0 + 2, 0.3, AM2); }
  for (let q = 0; q < 72; q++) { const x = -36 + H2(q, 11) * 72, z = z0 + H2(q, 12) * 8, st = nightStyle(x, z), t = H2(q, 13), w = 0.28 + H2(q, 14) * 0.24; if (st === 'city' && q < 56 || st === 'metro') { if (town(x, z) > 0.34) lamp(x, z, w, t < 0.5 ? WH : t < 0.8 ? AM : t < 0.95 ? CY : RD, t > 0.95 ? 1 : 0); } else if (st === 'coast' && q < 40) { const d = x - shore(z); if (d > 3 && t < 1.1 - d * 0.03) lamp(x, z, w, H2(q, 15) < 0.6 ? AM : WH); else if (d < -6 && t < 0.06) { lamp(x, z, 0.38, WH); lamp(x + 0.9, z, 0.32, RD, 1); } else if (d < -0.5 && d > -4) lamp(x, z, 0.26, [0.5, 0.36, 0.18]); } }
  nightRows.set(k, r); if (nightRows.size > 60) nightRows.delete(nightRows.keys().next().value); return r;
}
function nightPlane() {
  const deck = (x, z) => { const t = typeAt(clamp(x, -33, 33), z); return t !== 10; }, under = (x, zz) => { const z = zz - up; return deck(x, z) && deck(x - 1, z) && deck(x + 1, z) && deck(x, z - 3) && deck(x, z + 3); }; // nothing of it shows behind a deck
  const px = v => Math.round(v * SE * PXU) / (SE * PXU), off = px(camZ * (1 - NIGHT_K)), cz = camZ * NIGHT_K, ox = Math.round(camR * (1 - NIGHT_K)) / PXU, up = -NIGHT_Y * CE / SE; // so far below that it is drawn further up the screen: "up" puts it under the same place
  for (let k = Math.floor((cz - 56) / 8); k <= Math.floor((cz + 54) / 8); k++) for (const [x, z, sx, sz, c, f] of nightRow(k)) { const zz = z + off + up; if (under(x + ox, zz)) continue; if (f < 0) pushI(x + ox, NIGHT_Y, zz, sx, 0.2, sz, 0, 0, 0, 1, c[0], c[1], c[2], 1); else { if (f && Math.sin(time * 3 + x) < 0) continue; pushI(x + ox, NIGHT_Y + 0.4, zz, sx, 0.2, sz, 0, 0, 0, 1, c[0], c[1], c[2], 1); } }
}
function drawTerrain() {
  if (LV.sky) nightPlane();
  const z0 = Math.floor(camZs - 49), z1 = Math.floor(camZs + 47);
  const emb = hex('#e0603a'), dt = frameDt;
  for (let iz = z0; iz <= z1; iz++) {
    const s = getSeg(Math.floor(iz / SEG)), r = iz - s.z0;
    for (let ix = 0; ix < TW; ix++) {
      const i = r * TW + ix, h = s.h[i], x = ix + X0;
      let cr = s.col[i*3], cg = s.col[i*3+1], cb = s.col[i*3+2], m = 0;
      if (s.type[i] === 3) {
        const w = Math.sin(time * 1.6 + x * 0.7 + iz * 0.45) + Math.sin(time * 1.1 - x * 0.3 + iz * 0.8);
        const rp = w > 1.45 ? LOOK.ripple[0] : w < -1.2 ? LOOK.ripple[1] : null; if (rp) { cr = rp[0]; cg = rp[1]; cb = rp[2]; }
      }
      const sc = s.sc[i]; if (s.gl[i] && sc < 0.3) { m = 1; if (s.gl[i] === 2) { const f = 0.82 + 0.18 * Math.sin(time * 2.2 + x * 0.9 + iz * 0.6); cr *= f; cg *= f; cb *= f; } } // lamps, and molten metal (2), which moves
      if (sc > 0) { const k = sc * 0.88; cr += (CHAR[0] - cr) * k; cg += (CHAR[1] - cg) * k; cb += (CHAR[2] - cb) * k; }
      if (s.em[i] > 0) {
        s.em[i] = Math.max(0, s.em[i] - dt);
        const f = Math.min(1, s.em[i] / 3) * (0.65 + 0.35 * Math.sin(time * 6 + i * 1.7));
        if (f > 0.3 && hash(ix * 3, iz * 5) > 0.35) { cr = CHAR[0] + (emb[0] - CHAR[0]) * f; cg = CHAR[1] + (emb[1] - CHAR[1]) * f; cb = CHAR[2] + (emb[2] - CHAR[2]) * f; m = 1; }
      }
      if (s.type[i] === 10) continue;
      pushI(x + 0.5, h / 2, iz + 0.5, 1, h, 1, 0, 0, 0, 1, cr, cg, cb, m);
    }
    if (SHOW.plants) for (const t of s.trees) {
      if (t.z < iz || t.z >= iz + 1) continue;
      const gy = groundH(t.x, t.z), v = t.v;
      if (t.s === 3) { // thrown down: a stump and a fallen trunk
        pushI(t.x, gy + 0.25, t.z, 0.35, 0.5, 0.35, 0, 0, 0, 1, 0.2, 0.16, 0.11, 0); pushI(t.x + 0.6, gy + 0.2, t.z + v - 0.5, 1.3, 0.3, 0.4, 0, 0, 0, 1, ...LOOK.crownC[0], 0); continue;
      }
      if (t.s === 0) {
        pushI(t.x, gy + 0.5, t.z, 0.35, 1.0, 0.35, 0, 0, 0, 1, 0.17, 0.14, 0.11, 0);
        const g1 = LOOK.crownC[v < 0.5 ? 0 : 1], g2 = LOOK.crownC[v < 0.5 ? 2 : 3];
        if (LOOK.giants && v < LOOK.giants && !t.low) { // a giant: a broad layered crown standing out of the canopy
          pushI(t.x, gy + 1.2, t.z, 0.6, 2.4, 0.6, 0, 0, 0, 1, 0.2, 0.16, 0.12, 0);
          pushI(t.x, gy + 2.6, t.z, 4.4, 0.7, 3.4, 0, 0, 0, 1, ...LOOK.crownC[0], 0); pushI(t.x, gy + 2.6, t.z, 3.4, 0.75, 4.4, 0, 0, 0, 1, ...LOOK.crownC[1], 0);
          pushI(t.x - 0.2, gy + 3.2, t.z + 0.2, 2.9, 0.6, 2.9, 0, 0, 0, 1, ...LOOK.crownC[2], 0); pushI(t.x - 0.4, gy + 3.65, t.z + 0.4, 1.5, 0.45, 1.5, 0, 0, 0, 1, ...LOOK.crownC[3], 0); continue;
        }
        if (LOOK.palms && v > 1 - LOOK.palms && !t.low) { // a palm: a bare trunk and two crossed fronds
          pushI(t.x, gy + 1.1, t.z, 0.28, 2.2, 0.28, 0, 0, 0, 1, 0.24, 0.2, 0.15, 0);
          pushI(t.x, gy + 2.3, t.z, 2.1, 0.22, 0.5, 0, 0, 0, 1, ...g2, 0); pushI(t.x, gy + 2.35, t.z, 0.5, 0.22, 2.1, 0, 0, 0, 1, ...g1, 0); continue;
        }
        pushI(t.x, gy + 1.5, t.z, 1.4 + v * 0.3, 0.9, 1.4 + v * 0.3, 0, 0, 0, 1, ...g1, 0);
        pushI(t.x, gy + 2.2, t.z, 0.9, 0.7, 0.9, 0, 0, 0, 1, ...g2, 0);
      } else if (t.s === 1) {
        const k = Math.min(1, t.t / (4.5 + v * 2));
        pushI(t.x, gy + 0.5, t.z, 0.35, 1.0, 0.35, 0, 0, 0, 1, ...mix([0.17, 0.14, 0.11], CHAR, k), 0);
        const cs = 1.4 * (1 - k * 0.6);
        pushI(t.x, gy + 1.5, t.z, cs, 0.9 * (1 - k * 0.4), cs, 0, 0, 0, 1, ...mix([0.35, 0.16, 0.08], CHAR, k), 0);
      } else {
        pushI(t.x, gy + 0.45, t.z, 0.3, 0.9, 0.3, 0, 0, 0, 1, ...CHAR, 0);
        pushI(t.x + 0.15, gy + 0.85, t.z, 0.5, 0.15, 0.15, 0, 0, 0, 1, 0.08, 0.09, 0.11, 0);
      }
    }
  }
  if (SHOW.plants) for (const b of buildings) {
    if (b.z > camZs + 50 || b.z + b.d * BVS < camZs - 52) continue;
    const { w, d, hh, vox, burn } = b;
    for (let j = 0; j < hh; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
      const idx = (j * d + k) * w + i, c = vox[idx]; if (!c) continue;
      if (i > 0 && i < w - 1 && k > 0 && k < d - 1 && j < hh - 1 && vox[idx - 1] && vox[idx + 1] && vox[idx - w] && vox[idx + w] && vox[idx + w * d]) continue;
      let col = BCOL[c]; if (burn[idx]) col = mix(col, CHAR, 0.72);
      pushI(b.x + (i + 0.5) * BVS, b.y + (j + 0.5) * BVS, b.z + (k + 0.5) * BVS, BVS, BVS, BVS, 0, 0, 0, 1, col[0], col[1], col[2], c >= 10 && c <= 12 && !burn[idx] ? 1 : 0);
    }
  }
}
function drawEnt(e, q, white) {
  const qt = turretQ(e, q), vs = e.vs, fl = e.flash > 0;
  for (const v of e.model) {
    if (!v.alive) continue;
    const g = e.segs && v.tag >= 20 ? e.segs[v.tag - 20] : null; if (g && g.gone) continue; const p = voxWorld(e, v, q, qt), qq = g ? g.q : v.tag === 2 ? qt : q;
    let c = darken(v.c, v.dmg), m = 4;
    // a destroyed enemy drops to background brightness at once: dark, no outline, no rim light
    if (e.state === 1) { c = deadColor(c); m = 0; }
    else if (e.off && e.kind === 'lamp') c = v.c === LAMP_FACE ? CHAR : mix(c, CHAR, 0.35); // out: its power is gone
    else if (g ? g.flash > 0 : fl || white) c = mix(c, [1, 1, 1], 0.35);
    if (g && g.loose) { c = deadColor(c); m = 0; }
    if (v.tag === 4 && e.warn && e.state === 0) {
      // the warning before a shot is dim and steady: an amber dot that grows at the gun. White and bright is for the moment of firing only (vfx.muzzle)
      if (e.kind === 'mine') { m = 1; c = FIRE[1]; } // a mine's fuse blinks
      else if (e.kind === 'f' || e.kind === 'heli' && !(e.burst > 0) || e.kind === 'sam' || e.kind === 'jet' || e.kind === 'spin' || e.kind === 'beat' || e.kind === 'mimic') {
        const f = clamp(e.kind === 'f' ? e.pt / 0.6 : e.kind === 'sam' ? 1 - e.wt / 0.7 : e.kind === 'jet' ? 1 - e.st / 0.35 : e.kind === 'spin' ? 1 - e.st / 0.5 : e.kind === 'beat' ? 1 - e.wt / 0.3 : e.kind === 'mimic' ? 0.8 : 1 - e.wt / 0.4, 0, 1), g = vs * (0.5 + 0.9 * f); m = 1; c = FIRE[5];
        pushI(p[0], p[1] + SE * 0.3, p[2] - CE * 0.3 - vs * 0.6, g, g, g, 0, 0, 0, 1, FIRE[4][0], FIRE[4][1], FIRE[4][2], 1);
      }
    }
    if (v.tag === 3) { m = 1; c = (Math.floor(time * 30) & 1) ? C.eng2 : C.eng; }
    pushI(p[0], p[1], p[2], vs, vs, vs, qq[0], qq[1], qq[2], qq[3], c[0], c[1], c[2], m);
  }
}
let frameDt = 0, nBg = 0, nSh = 0;
// How a destroyed enemy loses its "character" look: 'dark' lowers value, 'gray' removes saturation.
let deadMode = 'dark';
function deadColor(c) {
  if (deadMode === 'dark') return mix(c, CHAR, LOOK.dead || 0.55);
  const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  const g = mix(c, [l, l, l], 0.9);
  return [g[0] * 0.85, g[1] * 0.85, g[2] * 0.85];
}
// Air units drop solid dark silhouettes along the light direction, like Raiden II's sprite shadows.
// They are drawn after the background without depth testing, so terrain never hides them.
function shadowVox(x, y, z, s, gh) {
  const t = Math.max(0, y - gh) / -LDIR[1];
  if (LV.sky && typeAt(x + LDIR[0] * t, z + LDIR[2] * t) === 10) return; // nothing there to fall on
  pushI(x + LDIR[0] * t, gh + 0.05, z + LDIR[2] * t, s, 0.05, s, 0, 0, 0, 1, 0.035, 0.04, 0.05, 1);
}
// screen rectangles of an air unit and of its shadow; true if either overlaps the screen
function bodyVisible(e) { const s = e.scr; return s[0] + e.hb[0] > camX && s[0] - e.hb[0] < camX + W && s[1] + e.hb[1] > 0 && s[1] - e.hb[1] < H; }
function airVisible(e) {
  const hw = e.hb[0] + 2, hh = e.hb[1] + 2, s = e.scr;
  const on = (x, y) => x + hw > camX && x - hw < camX + W && y + hh > 0 && y - hh < H;
  if (on(s[0], s[1])) return true;
  const gh = groundUnder(e.x, e.y, e.z), t = Math.max(0, e.y - gh) / -LDIR[1], ss = toScreen(e.x + LDIR[0] * t, gh, e.z + LDIR[2] * t);
  return on(ss[0], ss[1]);
}
function groundUnder(x, y, z) { const t = Math.max(0, y - 1) / -LDIR[1]; return groundH(x + LDIR[0] * t, z + LDIR[2] * t); }
function pushAirShadows() {
  for (const e of enemies) {
    if (e.type === 't' || e.water) continue;
    const q = entQ(e), gh = groundUnder(e.x, e.y, e.z);
    for (const v of e.model) if (v.alive) { const p = voxWorld(e, v, q, q); shadowVox(p[0], p[1], p[2], e.vs, gh); }
  }
  for (const c of chunks) {
    const gh = groundUnder(c.x, c.y, c.z);
    for (const o of c.o) { const p = qrot(c.q, o); shadowVox(c.x + p[0], c.y + p[1], c.z + p[2], c.vs, gh); }
  }
  const pw = fromScreen(player.sx, player.sy, PLAYER_Y), pe = { x: pw[0], y: PLAYER_Y, z: pw[1], vs: 0.5, type: 'p' };
  const pq = eulerQ(Math.PI, 0, player.roll), gh = groundUnder(pe.x, pe.y, pe.z);
  if (!endFlying()) for (const v of playerModel) { const p = voxWorld(pe, v, pq, pq); shadowVox(p[0], p[1], p[2], 0.5, gh); }
}
const SHOW = { wrecks: true, fx: true, plants: true }; // tests leave parts out of the picture (tools/cover.cjs)
function buildScene() {
  ni = 0;
  drawTerrain();
  // a living ground enemy must not be hidden by what others left: over its place no wreckage is drawn, no smoke, and little fire (drawing only)
  const stand = enemies.filter(e => !e.dead && e.state === 0 && !e.hidden && e.scr && (e.type === 't' || e.low)).map(e => { const s = toScreen(e.x, e.y + 0.6, e.z); return [s[0], s[1], e.hb[0] + 3, e.hb[1] + 4]; });
  const onStand = (x, y, z) => { if (!stand.length) return false; const s = toScreen(x, y, z); for (const b of stand) if (Math.abs(s[0] - b[0]) < b[2] && Math.abs(s[1] - b[1]) < b[3]) return true; return false; };
  if (SHOW.wrecks) for (const w of wrecks) if (w.z < camZs + 52 && !onStand(w.x, w.y, w.z)) pushI(w.x, w.y, w.z, w.s, w.s, w.s, w.q[0], w.q[1], w.q[2], w.q[3], w.c[0], w.c[1], w.c[2], 0);
  if (SHOW.fx) vfx.drawLow();
  // the cables from each transformer to its lamps: dark, with amber beads running to the lamp while there is power
  for (const e of enemies) if (e.kind === 'lamp' && !e.dead && e.src) {
    const len = cableLen(e), live = !e.off;
    const burnt = e.cutT === undefined ? -1 : (time - e.cutT) * SHORT_SPEED;
    for (let d = 0; d < len; d += 0.6) { const [x, z] = cableAt(e, d); if (Math.abs(x) > 34 || z > camZs + 50) continue; const y = topAt(x, z), on = live && d > burnt, bead = on && ((d - time * 7) % 4 + 4) % 4 < 1.3; pushI(x, y + 0.2, z, 0.85, 0.4, 0.85, 0, 0, 0, 1, ...(bead ? FIRE[2] : on ? [0.72, 0.5, 0.16] : [0.13, 0.13, 0.15]), bead ? 1 : 0); }
  }
  nBg = ni;
  pushAirShadows();
  nSh = ni;
  for (const e of enemies) if (!e.hidden) drawEnt(e, entQ(e), false);
  for (const e of enemies) if (e.kind === 'mine' && !e.dead && e.fuse < MINE_TELL) { // the closing ring of a mine's fuse
    const f = clamp(e.fuse / MINE_TELL, 0, 1), rr = 1.2 + 3.4 * f;
    for (let k = 0; k < 10; k++) { const a = k * 0.628 + time * 2, c = FIRE[f > 0.4 ? 3 : 1]; pushI(e.x + Math.cos(a) * rr, e.y + 1.5, e.z + Math.sin(a) * rr, 0.45, 0.45, 0.45, 0, 0, 0, 1, c[0], c[1], c[2], 1); }
  }
  for (const e of enemies) if (e.warn && !e.dead && e.state === 0 && e.scr && (e.kind === 'flak' || e.kind === 'wing')) { // the warning before a shot: an amber dot that grows at the muzzle
    const f = clamp(e.kind === 'flak' ? 1 - e.wt / FLAK_TELL : (e.pt - 0.5) / 0.45, 0, 1), g = 0.5 + 0.9 * f, y = e.y + (e.kind === 'flak' ? 3 : 6);
    pushI(e.x, y, e.z - (e.kind === 'wing' ? 3 : 1.5), g, g, g, 0, 0, 0, 1, FIRE[4][0], FIRE[4][1], FIRE[4][2], 1);
  }
  for (const e of enemies) if (e.kind === 'link' && e.sg < 0 && !e.dead && e.mate && !e.mate.dead) { // the wire between a pair of discs: bright beads that run along it
    const m = e.mate, n = 22; for (let k = 1; k < n; k++) { const f = k / n, c = (k + Math.floor(time * 16)) % 4 === 0 ? FIRE[0] : FIRE[2], j = (Math.floor(time * 20) + k) % 3 - 1; pushI(e.x + (m.x - e.x) * f, e.y + 0.8 + j * 0.15, e.z + (m.z - e.z) * f + j * 0.25, 0.55, 0.4, 0.55, 0, 0, 0, 1, c[0], c[1], c[2], 1); }
  }
  for (const e of enemies) if (e.kind === 'lance' && e.phase === 1 && !e.dead) { // the line down the column it is about to dash through, dim and steady
    for (let k = 1; k < 24; k++) if ((k + Math.floor(time * 12)) % 3) pushI(e.x, e.y, e.z - 3 - k * 3.2, 0.28, 0.2, 2.2, 0, 0, 0, 1, FIRE[5][0], FIRE[5][1], FIRE[5][2], 1);
  }
  for (const e of enemies) if (e.warn && !e.dead && e.state === 0 && e.scr && (e.kind === 'glide' || e.kind === 'tilt')) { const f = e.kind === 'glide' ? clamp(1 - e.cd / 0.45, 0, 1) : clamp(1 - e.rt / 0.5, 0, 1), g = 0.5 + 0.9 * f, at = e.kind === 'glide' ? [0] : [-10, -5, 0, 5, 10]; for (const x of at) pushI(e.x + x, e.y + 3, e.z - 3.5, g, g, g, 0, 0, 0, 1, FIRE[4][0], FIRE[4][1], FIRE[4][2], 1); }
  for (const w of iceWaves) { // the cracks that run out from a blast, ahead of the ice that falls in
    const reach = Math.min(w.r * 1.05, w.t / WAVE_CRACK * w.r); for (let k = 0; k < 13; k++) { const a = k * 0.4833 + w.x; for (let d = 1.5; d < reach; d += 0.6) { const v = Math.sin(d * 1.9 + k * 2.1) * 0.55, x = w.x + Math.cos(a) * d - Math.sin(a) * v, z = w.z + Math.sin(a) * d + Math.cos(a) * v; if (typeAt(x, z) !== 9) continue; const y = groundH(x, z); pushI(x, y + 0.09, z, 0.62, 0.16, 0.62, 0, 0, 0, 1, 0.04, 0.08, 0.12, 1); pushI(x + 0.4, y + 0.06, z + 0.4, 0.4, 0.14, 0.4, 0, 0, 0, 1, 0.82, 0.9, 0.95, 1); } }
  }
  for (const e of enemies) if (e.cook && e.state === 0 && e.boxes) { const b = e.boxes[e.cook], g = 0.8 + (0.5 - e.cookT) * 4.4; pushI(b[4], b[5] + 4, b[6] - 4 * CE / SE, g, g, g, ...QFLASH, FIRE[4][0], FIRE[4][1], FIRE[4][2], 1); pushI(b[4], b[5] + 4.5, b[6] - 4.5 * CE / SE, g * 0.55, g * 0.55, g * 0.55, 0, 0, 0, 1, FIRE[3][0], FIRE[3][1], FIRE[3][2], 1); } // a hole about to go off
  for (const e of enemies) if (e.cmd && !e.cmd.dead && !e.dead && e.scr && e.cmd.scr && e.scr[1] > -10) { const c = e.cmd, n = Math.ceil(Math.hypot(c.x - e.x, c.z - e.z) / 1.5); for (let k = 1; k < n; k++) { const u = k / n; if (((k - time * 9) % 4 + 4) % 4 > 1.6) continue; pushI(c.x + (e.x - c.x) * u, c.y + (e.y - c.y) * u - 1, c.z + (e.z - c.z) * u, 0.45, 0.2, 0.45, 0, 0, 0, 1, 0.75, 0.58, 0.2, 1); } } // orders, from a commander to its squadron
  for (const e of enemies) if (e.kind === 'aa' && e.warn && !e.dead && e.scr) { const a = e.yaw + e.tyaw, g = 0.6 + (0.5 - e.wt) * 2; pushI(e.x - Math.sin(a) * 5, e.y + 4, e.z - Math.cos(a) * 5 - 1.5, g, g, g, 0, 0, 0, 1, FIRE[4][0], FIRE[4][1], FIRE[4][2], 1); }
  for (const b of ebullets) if (b.mark) { const w = fromScreen(b.mark[0], b.mark[1], 1), r = 1.2 + 2.4 * clamp(b.fuse / b.fuse0, 0, 1); for (let k = 0; k < 14; k++) { const a = k * 0.449; pushI(w[0] + Math.cos(a) * r, 1.6, w[1] + Math.sin(a) * r / SE, 0.45, 0.2, 0.45, 0, 0, 0, 1, FIRE[4][0], FIRE[4][1], FIRE[4][2], 1); } } // where an airburst will go off
  for (const e of enemies) if (e.kind === 'tow' && !e.dead && e.scr) { let p = [e.x, e.y, e.z]; for (const m of e.mines) { if (m.dead || m.free) break; const n = Math.ceil(Math.hypot(m.x - p[0], m.z - p[2]) / 1.1); for (let k = 1; k < n; k++) pushI(p[0] + (m.x - p[0]) * k / n, e.y + 0.6, p[2] + (m.z - p[2]) * k / n, 0.4, 0.2, 0.4, 0, 0, 0, 1, 0.75, 0.72, 0.6, 0); p = [m.x, m.y, m.z]; } } // the line from a tug to its mines
  for (const c of cracks) { // the cracks of the walker's stamps: dark, white where they are about to burst
    const f = clamp(c.t / CRACK_RUN, 0, 1), hot = c.t > CRACK_T - 0.4; let px = c.x, pz = c.z, done = 0; const n = c.p.length * f;
    for (const [x, z] of c.p) { const g = clamp(n - done, 0, 1); done++; if (g <= 0) break; const L = Math.hypot(x - px, z - pz), ux = (x - px) / (L || 1), uz = (z - pz) / (L || 1);
      for (let d = 0; d < L * g; d += 0.6) { const w = Math.sin((px + pz + d) * 1.7) * 0.6, qx = px + ux * d - uz * w, qz = pz + uz * d + ux * w; if (typeAt(qx, qz) === 3) continue; pushI(qx, 1.1, qz, 0.8, 0.2, 0.8, 0, 0, 0, 1, 0.04, 0.07, 0.11, 0); }
      if (g >= 1 && typeAt(x, z) === 9) for (let a = 0; a < 6; a++) pushI(x + Math.cos(a * 1.047) * 1.6, 1.2, z + Math.sin(a * 1.047) * 1.6, 0.8, 0.25, 0.8, 0, 0, 0, 1, ...(hot ? [0.85, 0.95, 1] : [0.04, 0.07, 0.11]), hot ? 1 : 0);
      px = x; pz = z; }
  }
  for (const e of enemies) if (e.kind === 'sub' && e.hidden && e.crack > 0) { // the cracks that run out where a submarine is about to come up
    const f = clamp(e.crack / SUB_TELL, 0, 1); for (let k = 0; k < 9; k++) { const a = k * 0.698 + 0.3; for (let d = 0.8; d < 6.5 * f; d += 0.7) { const w = Math.sin(d * 2.3 + k * 1.7) * 0.5; pushI(e.x + Math.cos(a) * d - Math.sin(a) * w, 1.05, e.z + Math.sin(a) * d + Math.cos(a) * w, 0.5, 0.14, 0.5, 0, 0, 0, 1, 0.05, 0.09, 0.13, 0); } }
  }
  for (const e of enemies) { // turning blades
    const R0 = ROTORS[e.kind]; if (!R0 || e.state === 1) continue; const q = entQ(e);
    R0.forEach(([x, y, z, len], k) => { const c = qrot(q, [x * e.vs, y * e.vs, z * e.vs]); for (const o of [0, Math.PI / 2]) { const b = qmul(q, qaxis(0, 1, 0, time * 17 * (k ? -1 : 1) + o)); pushI(e.x + c[0], e.y + c[1], e.z + c[2], len, 0.14, 0.34, b[0], b[1], b[2], b[3], 0.62, 0.62, 0.6, 4); } });
  }
  if (SHOW.fx) for (const c of chunks) for (const o of c.o) { const p = qrot(c.q, o), k = deadColor(o[3]); pushI(c.x + p[0], c.y + p[1], c.z + p[2], c.vs, c.vs, c.vs, c.q[0], c.q[1], c.q[2], c.q[3], k[0], k[1], k[2], 0); }
  const pwp = fromScreen(player.sx, player.sy, PLAYER_Y);
  if (!(player.dead > 0) && !game.over && !endFlying() && !(player.inv > 0 && (Math.floor(time * 20) & 1))) drawEnt({ x: pwp[0], y: PLAYER_Y, z: pwp[1], vs: 0.5, model: playerModel, type: 'p', flash: 0 }, eulerQ(Math.PI, 0, player.roll), false);
  if (SHOW.fx) vfx.drawHigh(onStand);
  if (SHOW.fx) for (let i = 0; i < np; i++) {
    const k = pk[i], a = 1 - pl[i] / pm[i];
    if ((k === K_SMOKE || k === K_FIRE && i % 4 || k === K_EMBER) && onStand(px[i], py[i], pz[i])) continue;
    if (k === K_FLASH) { pushI(px[i], py[i], pz[i], ps[i], ps[i], ps[i], 0, 0, 0, 1, 1, 1, 1, 1); pushI(px[i], py[i], pz[i], ps[i], ps[i], ps[i], ...QFLASH, 1, 1, 1, 1); }
    else if (k === K_FIRE) {
      const c = FIRE[clamp(Math.floor(a * a * 8 + (i % 3) * 0.3), 0, 7)];
      const s = ps[i] * (a < 0.15 ? 0.5 + a / 0.15 * 0.5 : 1 - (a - 0.15) * 0.75);
      pushI(px[i], py[i], pz[i], s, s, s, 0, 0, 0, 1, c[0], c[1], c[2], 1);
    } else if (k === K_SPARK) {
      // a streak along the velocity: bright head, darker tail
      const vx = pvx[i], vy = pvy[i], vz = pvz[i], v = Math.hypot(vx, vy, vz) || 1, ux = vx / v, uy = vy / v, uz = vz / v;
      const L = clamp(v * 0.035, 0.35, 1.3);
      let qx = -uy, qy = ux, qz = 0, qw = 1 + uz; const ql = Math.hypot(qx, qy, qz, qw);
      if (ql < 1e-4) { qx = 0; qy = 1; qz = 0; qw = 0; } else { qx /= ql; qy /= ql; qz /= ql; qw /= ql; }
      const h = a < 0.35 ? FIRE[0] : a < 0.7 ? FIRE[1] : FIRE[3], tl = a < 0.35 ? FIRE[2] : a < 0.7 ? FIRE[3] : FIRE[5];
      pushI(px[i] - ux * L * 0.25, py[i] - uy * L * 0.25, pz[i] - uz * L * 0.25, 0.25, 0.25, L * 0.5, qx, qy, qz, qw, h[0], h[1], h[2], 1);
      pushI(px[i] - ux * L * 0.75, py[i] - uy * L * 0.75, pz[i] - uz * L * 0.75, 0.25, 0.25, L * 0.5, qx, qy, qz, qw, tl[0], tl[1], tl[2], 1);
    } else if (k === K_SMOKE) {
      // a clump of three boxes of slightly different shade reads as a billowing puff
      const s = ps[i] * (0.4 + a * 1.1) * (a > 0.8 ? (1 - a) / 0.2 : 1);
      const f = 1 - a * 0.45, o1 = hash(i, 3) - 0.5, o2 = hash(i, 5) - 0.5, o3 = hash(i, 9) - 0.5;
      pushI(px[i], py[i], pz[i], s, s, s, 0, 0, 0, 1, pr[i] * f, pg[i] * f, pb[i] * f, 2);
      pushI(px[i] + o1 * s, py[i] + s * 0.25, pz[i] + o2 * s, s * 0.65, s * 0.65, s * 0.65, 0, 0, 0, 1, pr[i] * f * 1.1, pg[i] * f * 1.1, pb[i] * f * 1.1, 2);
      pushI(px[i] + o3 * s, py[i] - s * 0.2, pz[i] - o1 * s, s * 0.55, s * 0.55, s * 0.55, 0, 0, 0, 1, pr[i] * f * 0.85, pg[i] * f * 0.85, pb[i] * f * 0.85, 2);
    } else if (k === K_EMBER) {
      // glowing ember: a dim orange halo with a bright core drawn just in front of it
      const fl = (Math.floor(time * 12 + i) & 1), c = fl ? FIRE[1] : FIRE[2], g = FIRE[5], f = a > 0.8 ? (1 - a) / 0.2 : 1;
      pushI(px[i], py[i], pz[i], 0.5 * f, 0.5 * f, 0.5 * f, 0, 0, 0, 1, g[0], g[1], g[2], 1);
      pushI(px[i], py[i] + SE * 0.35, pz[i] - CE * 0.35, 0.26, 0.26, 0.26, 0, 0, 0, 1, c[0], c[1], c[2], 1);
    } else {
      const ax = hash(i, 7) - 0.5, ay = hash(i, 13) - 0.5, az = hash(i, 29) - 0.5, l = Math.hypot(ax, ay, az) || 1, sn = Math.sin(pa[i] / 2) / l;
      pushI(px[i], py[i], pz[i], ps[i], ps[i], ps[i], ax * sn, ay * sn, az * sn, Math.cos(pa[i] / 2), pr[i], pg[i], pb[i], 0);
    }
  }
}
// a second flash cube turned 45 deg around the view axis, so the flash reads as an octagon, not a square
const QFLASH = qaxis(0, -SE, CE, Math.PI / 4);
function drawRange(a, b) {
  if (b <= a) return;
  const off = a * IF * 4;
  for (const [loc, n, o] of [[2, 3, 0], [3, 3, 12], [4, 4, 24], [5, 4, 40]]) gl.vertexAttribPointer(loc, n, gl.FLOAT, false, IF * 4, off + o);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, b - a);
}
const plArr = new Float32Array(32), spArr = new Float32Array(24), srArr = new Float32Array(24);
function render() { outside++; try { renderIn(); } finally { outside--; } }
function renderIn() {
  buildScene();
  gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, ni * IF);
  let sx = 0, sy = 0;
  if (shakeT > 0 && !paused && !rew) { sx = Math.round((Math.random() * 2 - 1) * shakeA); sy = Math.round((Math.random() * 2 - 1) * shakeA); } else if (!(shakeT > 0)) shakeA = 0; // paused: still (the shake's time runs only in the tick, so it shook all through PAUSE until 88); the rest of it after
  const T = [(sx + camR) / PXU, (sy / PXU) * CE, camZs + (sy / PXU) * SE];
  gl.useProgram(scene.p);
  const u = scene.u;
  gl.uniform3fv(u.uT, T); gl.uniform3fv(u.uLT, [0, 0, camZs]);
  gl.uniform3fv(u.uR, [1, 0, 0]); gl.uniform3fv(u.uU, [0, CE, SE]); gl.uniform3fv(u.uD, [0, -SE, CE]);
  gl.uniform3fv(u.lR, LR); gl.uniform3fv(u.lU, LU); gl.uniform3fv(u.lD, LDIR); gl.uniform2f(u.lS, 75, 150);
  gl.uniform2f(u.uHalf, W / PXU / 2, H / PXU / 2); gl.uniform3fv(u.uLdir, LDIR);
  lights.sort((a, b) => b[3] - a[3]);
  const nl = Math.min(8, lights.length);
  for (let i = 0; i < nl; i++) plArr.set(lights[i], i * 4);
  gl.uniform4fv(u.uPL, plArr); gl.uniform1i(u.uNPL, nl);
  gl.bindVertexArray(vao);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE);
  for (const unit of [0, 1, 2]) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, null); }
  // shadow pass
  gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo); gl.viewport(0, 0, SHS, SHS);
  gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1i(u.uPass, 1);
  drawRange(0, ni);
  // main pass
  gl.bindFramebuffer(gl.FRAMEBUFFER, mainFbo); gl.viewport(0, 0, W, H);
  gl.clearColor(0.03, 0.035, 0.05, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform1i(u.uPass, 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.uniform1i(u.uSh, 0);
  drawRange(0, nBg);
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
  drawRange(nBg, nSh);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  drawRange(nSh, ni);
  // post: outline + palette quantize
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST);
  gl.useProgram(post.p);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, colTex); gl.uniform1i(post.u.uC, 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, zTex); gl.uniform1i(post.u.uZ, 2);
  gl.uniform3fv(post.u.uPal, haze ? PAL_HAZE : PAL); gl.uniform1i(post.u.uHaze, haze ? 1 : 0); gl.uniform3fv(post.u.uGB, LOOK.light); gl.uniform3fv(post.u.uGC, LOOK.lightChar); { let n = 0; for (const e of enemies) { if (e.dead || n >= 6 || !e.scr) continue; const l = e.spot, bm = e.beam;
    if (l && l.on) { spArr.set([l.x - camR, l.y, LIT_R, l.red > 0 ? 0.6 : l.t / LIT_T * 0.3], n * 4); srArr.set([e.scr[0] - camR, e.scr[1] - 6, 0, 0], n++ * 4); }
    else if (bm && bm.on && e.state === 0) { spArr.set([0, 0, BEAM_HALF, bm.red > 0 ? 0.55 : 0], n * 4); srArr.set([e.scr[0] - camR, e.scr[1], 1, bm.a], n++ * 4); } }
    gl.uniform4fv(post.u.uSpot, spArr); gl.uniform4fv(post.u.uSrc, srArr); gl.uniform1i(post.u.uNS, n); } gl.uniform1i(post.u.uNP, PAL_HEX.length);
  gl.uniform1i(post.u.uQ, quant ? 1 : 0); gl.uniform1i(post.u.uDith, dith); gl.uniform1i(post.u.uOL, outline ? 1 : 0);
  gl.bindVertexArray(emptyVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  // bullets on top, reserved colors
  let nb = 0;
  if (!endFlying()) for (const s of pshots) { if (nb >= 2000) break; /* nor seen */ const k = SHIP.guns[s.g].look; bulData.set([Math.round(s.x) - camR, Math.round(s.y), k ? 12 : 8, 1, 0, k, 0], nb * BF); nb++; }
  if (Math.floor(time * 8) & 1) for (const w of warnings) { if (nb >= 2000) break; bulData.set([clamp(Math.round(w.x * PXU + W / 2) - camR, 6, W - 7) + 0.5, H - 7.5, 11, 2, 0, 0, 0], nb * BF); nb++; }
  if (vfxOn && SHOW.fx) for (const o of vfx.flashes) {
    if (nb >= 2000) break;
    const late = o.t > 0.05, R0 = o.s * (late ? 1 - (o.t - 0.05) / 0.05 * 0.5 : 1), live = o.src && !o.src.dead && o.src.scr, x = live ? o.src.scr[0] + o.ox : o.x, y = live ? o.src.scr[1] + o.oy : o.y;
    bulData.set([Math.round(x) - camR + 0.5, Math.round(y) + 0.5, Math.ceil(R0 * 2) * 2 + 1, 3, o.a, (o.round ? 2 : 0) + (late ? 1 : 0), R0], nb * BF); nb++;
  }
  for (const b of ebullets) {
    if (nb >= 2000) break;
    const sh = SHELL[b.c], size = 2 * Math.ceil(sh[0] / 2 + sh[1] + 1) + 1;
    bulData.set([Math.round(b.x) - camR + 0.5, Math.round(b.y) + 0.5, size, b.c === 5 ? 0.4 : 0, Math.atan2(b.vy, b.vx), sh[0], sh[1]], nb * BF); nb++;
  }
  if (nb) {
    gl.useProgram(bul.p); gl.uniform2f(bul.u.uRes, W, H);
    gl.bindVertexArray(bulVao); gl.bindBuffer(gl.ARRAY_BUFFER, bulBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bulData, 0, nb * BF);
    gl.drawArrays(gl.POINTS, 0, nb);
  }
  gl.bindVertexArray(null);
}

/* ---------- sizing & loop ---------- */
function fit() {
  const availW = innerWidth - 16, availH = innerHeight - 16 - (progEl.hidden ? 0 : 26) - (window.REVIEW ? 60 : 0); // room for the progress bar and the review note
  const dpr = devicePixelRatio || 1;
  const s = Math.max(0.5, Math.min(availW / W, availH / H)) * dpr;
  const k = (Math.floor(s) >= 1 && Math.floor(s) / s > 0.8) ? Math.floor(s) / dpr : s / dpr;
  for (const c of [cv, hudcv]) { c.style.width = Math.round(W * k) + 'px'; c.style.height = Math.round(H * k) + 'px'; }
}
addEventListener('resize', fit); fit();

// warm up: generate terrain and run a few seconds so the first frame already shows a scene
const BUILD = '92-rewind', SLUG = 'ember-hawk';
const REVIEW_MODE = !!window.REVIEW;
if (window.REVIEW) {
  REVIEW.attach({ slug: SLUG, build: BUILD, level: 'no-adapter', key: 'KeyN',
    used: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'Enter', 'KeyZ', 'Escape', 'KeyX', 'KeyR', 'KeyP', 'Backspace'],
    hash: rulesHash });
  document.getElementById('reviewNote').hidden = false;
}
loadLevel(LEVEL0); loadShip(SHIP0);
// a review starts with the autopilot, not recorded; the first key starts the first recorded run. Its seed differs each time the page is opened (it is kept in the recording)
resetGame(REVIEW_MODE ? 1 + Date.now() % 2147483645 : 1, REVIEW_MODE);
let last = nowMs(), fpsAcc = 0, fpsN = 0, fpsT = 0;
let fpsNow = 0;
let acc = 0;
function liveTick() {
  const inp = gatherInput();
  histBefore();
  tickOnce(inp);
  if (window.REVIEW) REVIEW.step(inp);
  histAfter(inp);
  if (game.state === 'result' && game.runOpen && !game.runClosed) { const line = summaryLine(); console.log(line); closeRun(); }
  // attract mode: after a result with nobody playing, start again (never while recording a review)
  if (!REVIEW_MODE && game.state === 'result' && !attractNow() && hInput === null && nowMs() - lastInput > 5000 && (RUN ? endT() > endPhase().end : game.resultT > 7)) { if (SINGLE) { attract = true; resetGame(nextSeed()); } else { toDemo(); toTitle(); } }
  else if (!REVIEW_MODE && !LOOP && attractNow() && game.state === 'result' && game.resultT > 7) { if (SINGLE) resetGame(nextSeed()); else toDemo(); }
  if (menu && nowMs() - menu.t > 30000) closeMenu(); // nobody chose: back to the title
}
function frame() {
  const now = nowMs(), raw = (now - last) / 1000; let dt = Math.min(0.05, raw); last = now;
  fpsAcc += raw; fpsN++; fpsT += raw;
  if (rew) rewFrame(Math.min(raw, 0.1));
  else if (!paused) acc += Math.min(raw, 0.1) * (slow ? 0.25 : 1);
  let n = 0; frameDt = 0;
  pollPad(); // input side: only turns into key events (91-gamepad)
  while (acc >= TICK && n < 4) { liveTick(); acc -= TICK; n++; frameDt += TICK; }
  attractStep(); // the attract loop goes by real time, paused or not (outside the rules)
  if (n === 4) acc = Math.min(acc, TICK);
  render();
  updateHud();
  bgmTick();
  bakeAhead();
  if (fpsT > 0.5) { fpsNow = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; fpsT = 0; }
  requestAnimationFrame(frame);
}
window.__proto = {
  bgm: { get log() { return bgm ? bgm.log : []; }, get want() { return bgmWant(); }, get on() { return bgmOn; }, get cur() { return bgm ? bgm.song : null; }, get ready() { return bgm ? Object.keys(bgm.data[eraOn ? 'era' : 'raw']) : []; }, tick: () => bgmTick() },
  sfx: { get log() { return mixer.log; }, get stats() { return mixer.stats; }, get voices() { return mixer.voices.length; }, get era() { return eraOn; }, get baked() { return Object.keys(sfxBufs[eraOn ? 'era' : 'raw']).filter(k => k !== 'started').length; }, names: KIT.names() },
  get hi() { return hi; }, get demoRun() { return demoRun; }, get attract() { return attract; }, get att() { return att; }, bestHi, get touch() { return TOUCH; }, toggleProg, toggleEra, hudRec(on) { hudRec = on ? [] : null; hudKey = ''; }, get hudRecs() { return hudRec; }, get ebullets() { return ebullets; }, endAt(t) { endSkip = t - game.resultT; }, get endPhase() { return RUN && game.state === 'result' ? endPhase() : null; }, holdAtt(v, el = null) { attHold = !!v; attFreeze = v ? el : null; att.t = nowMs(); }, /* tests: hold the loop (el: draw the title as at el ms) */ get demoPick() { return [demoLevel, demoShip]; }, get menu() { return menu; }, setSound, setMusic, menuKey: k => menuKey(k),
  setRewind, rewindOf: { hold: () => rewHold(), release: () => rewRelease(), frame: dt => rewFrame(dt), can: () => canRewind(), get on() { return rewindOn; }, get now() { return rew; }, get hist() { return hist; }, remember, restore },
  setPaused(v) { paused = !!v; }, get paused() { return paused; }, audioStart, get audio() { return AC ? AC.state : 'none'; }, get fps() { return fpsNow; },
  kill(e) { killEnemy(e); }, breakPart(e, tag) { bossPartBreak(e, tag); }, hitPlayer(how) { playerHit(null, how); }, get chunks() { return chunks; },
  loadLevel(i) { loadLevel(i); }, loadShip(i) { loadShip(i); }, get ship() { return SHIP; }, get shipI() { return shipI; }, SHIPS, get level() { return LV; }, get sections() { return SECTIONS; }, diff: DIFF,
  // how many pixels of characters (enemies, the ship) show in each box [x0, y0, x1, y1] of the screen, with parts of the picture left out
  charPixels(boxes, show) {
    Object.assign(SHOW, { wrecks: true, fx: true, plants: true }, show); const st = shakeT; shakeT = 0; render(); shakeT = st; Object.assign(SHOW, { wrecks: true, fx: true, plants: true });
    gl.bindFramebuffer(gl.FRAMEBUFFER, mainFbo); const px8 = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px8); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return boxes.map(([x0, y0, x1, y1]) => { let n = 0; for (let y = Math.max(0, Math.round(y0)); y < Math.min(H, y1); y++) for (let x = Math.max(0, Math.round(x0)); x < Math.min(W, x1); x++) if (px8[((H - 1 - y) * W + x) * 4 + 3] > 190) n++; return n; });
  },
  setLamps(v) { lampsOn = !!v; }, setIce(v) { iceOn = !!v; }, setWind(v) { windOn = !!v; }, setPlumes(v) { plumesOn = !!v; }, get wind() { return windV; }, commandLost(e) { commandLost(e); }, setBonus(v) { bonusOn = !!v; }, get side() { return SIDE; }, get camX() { return camX; }, get xr() { return [10 - SIDE, W - 10 + SIDE]; }, setSide(v) { setSide(v); }, get plumes() { return plumes; }, breakIce, get found() { return foundNow(); }, get fired() { return firedCount; }, get shakeT() { return shakeT; }, PTS, TRUEF, truefJets, bgmWant() { return bgmWant(); },  get player() { return player; }, get iceWaves() { return iceWaves; }, get cracks() { return cracks; }, get wrecks0() { return wrecks; }, get scrollV() { return scrollV; }, shadows() { buildScene(); const o = []; for (let i = nBg; i < nSh; i++) o.push([inst[i * IF], inst[i * IF + 2]]); return o; }, get bulletsRaw() { return ebullets; }, get shots() { return pshots; }, get vfx() { return vfx; }, setVfx(v) { vfxOn = !!v; vfx.clear(); },
  typeAt(x, z) { return typeAt(x, z); }, replayTick(inp) { tickOnce(inp); }, setLives(n) { game.lives = n; }, get playerState() { return { dead: player.dead, inv: player.inv, sx: player.sx, sy: player.sy }; }, score: { fastTime, quickMul, FAST, QUICK, EXTENDS, EXTEND_EVERY, START_LIVES, DEAD_T, SAFE_T, add: addScore }, get pops() { return pops; },
  reset(sd) { RUN = null; resetGame(sd); }, startRun(o) { startRun(o, true); }, reviewRun(o) { menu = null; attract = false; startRun(o); }, /* a run as the choice starts it: recorded, ranked */ setPos(o) { posOver = o; setDiff(); buildScript(); }, BOSS_DIFF, setDiff, get diffBoss() { return diffBoss; }, setFlat(v) { flat = !!v; setDiff(); buildScript(); }, get fired() { return firedCount; }, get shakeT() { return shakeT; }, get script() { return L.map(e => e[0]); }, runSeed: sd => runSeed(sd), get diff() { return Object.assign({}, DIFF); }, fanOf: o => fan(o), CARRIERS, POS_DIFF, DIFF_CAP, bakeAhead, baked: n => BGM.baked(eraOn ? 'era' : 'raw', n), get run() { return RUN; }, answer(c) { hInput = Object.assign(hInput || { x: 0, y: 0 }, { ans: c }); }, setPlayer(x, y) { player.sx = x; player.sy = y; }, setInput(x, y) { hInput = { x, y }; }, clearInput() { hInput = null; },
  get game() { return game; }, get levelLen() { return LEVEL_LEN; }, get levelCap() { return LEVEL_CAP; }, warpTo,
  sceneCount() { buildScene(); return ni; }, limits: { maxp: MAXP, maxi: MAXI },
  // what a player can read off the screen: own position, enemy positions and kinds, enemy bullets
  vis() {
    return { t: time, sp: SHIP.speed, p: [player.sx, player.sy], inv: player.dead > 0 ? -1 : Math.max(0, player.inv), lives: game.lives,
      en: enemies.filter(e => !e.dead && e.state === 0 && e.scr && !e.hidden && e.sunkT === undefined).map(e => [e.scr[0], e.scr[1], e.kind, e.wvx * PXU, e.hb[0], e.svx || 0, e.svy || 0, e.hb[1], e.type !== 't' && !e.water ? 1 : 0]),
      warn: warnings.map(w => [w.x * PXU + W / 2, w.t]),
      li: enemies.filter(e => !e.dead && e.spot && e.spot.on).map(e => [e.spot.x, e.spot.y, e.spot.vx, e.spot.vy, LIT_R]), fan: enemies.filter(e => !e.dead && e.state === 0 && e.beam && e.beam.on && e.scr).map(e => [e.scr[0], e.scr[1], e.beam.a, BEAM_HALF]),
      wire: wires().map(w => [w[0], w[1], w[2], w[3], w[4].svy || 0]), lane: enemies.filter(e => e.kind === 'lance' && !e.dead && e.phase >= 1 && e.scr).map(e => [e.scr[0], e.scr[1]]),
      eb: ebullets.map(b => [b.x, b.y, b.vx, b.vy]) };
  },
  roadRiverViolations,
  get enemies() { return enemies; }, get cam() { return [camZ, camZs, time]; }, step(n) { for (let i = 0; i < n; i++) tickOnce(gatherInput()); }, liveTicks(n) { for (let i = 0; i < n; i++) liveTick(); }, replayRun, rulesHash, draw() { render(); updateHud(); }, summaryLine, bench() { let t = performance.now(); for (let i = 0; i < 30; i++) tickOnce([0, 0, 0]); const u = (performance.now() - t) / 30; t = performance.now(); for (let i = 0; i < 30; i++) buildScene(); return [u, (performance.now() - t) / 30]; }, get wrecks() { return wrecks.length; }, setDead(m) { deadMode = m; }, setHaze(v) { haze = v; }, setDith(m) { dith = m; }, get np() { return np; }, get ni() { return ni; } };
requestAnimationFrame(frame);
})();
