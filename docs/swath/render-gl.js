// SWATH — the WebGL2 renderer of a frame description (see render.js for the description). The default renderer
// since backlog R1; Canvas 2D is the fallback (?r=2d forces it). The field's light is drawn as instanced line
// segments and a few triangles under additive blending into a texture, a blurred copy of it is added back as
// bloom (V1; ?bloom=0 draws the old two-stroke glow instead), and text, menus and what lies over the field come
// from the Canvas 2D renderer, drawn on a canvas of its own and laid over as one texture. Shaders are inline so
// the page still opens as a file.
(function () {
  'use strict';
  const V = window.SWATH_VIEW, COL = V.COL, VW = V.VW, VH = V.VH, OY = V.OY, TAU = V.TAU;
  const VS_LINE = `#version 300 es
    layout(location=0) in vec2 q; layout(location=1) in vec4 seg0; layout(location=2) in vec2 wc; layout(location=3) in vec4 col;
    uniform vec3 off; out vec4 c; out float d; out float hw;   // off: enlargement, then where the field's origin lands on screen
    void main() {
      vec4 seg = seg0 * off.x + off.yzyz; vec2 t = seg.zw - seg.xy; float L = length(t); t = L > 0.0001 ? t / L : vec2(1.0, 0.0);
      float w = wc.x * off.x, h = w * 0.5 + 1.0, cap = w * 0.5 * wc.y;
      vec2 p = mix(seg.xy - t * cap, seg.zw + t * cap, q.x) + vec2(-t.y, t.x) * q.y * h;
      d = q.y * h; hw = w * 0.5; c = col;
      gl_Position = vec4(p.x / ${VW / 2}.0 - 1.0, 1.0 - p.y / ${VH / 2}.0, 0.0, 1.0);
    }`;
  // light has two outputs: what is seen, and the share of it that blooms (the colour's fourth number is that share)
  const FS_LINE = `#version 300 es
    precision mediump float; in vec4 c; in float d; in float hw; layout(location=0) out vec4 o; layout(location=1) out vec4 b;
    void main() { vec3 v = c.rgb * clamp(hw + 0.5 - abs(d), 0.0, 1.0); o = vec4(v, 1.0); b = vec4(v * c.a, 1.0); }`;
  // the top pass is ordinary paint, not light: colour over what is there, by the coverage of the stroke
  const FS_LINE1 = `#version 300 es
    precision mediump float; in vec4 c; in float d; in float hw; out vec4 o;
    void main() { o = c * clamp(hw + 0.5 - abs(d), 0.0, 1.0); }`;
  const VS_TRI = `#version 300 es
    layout(location=0) in vec2 p; layout(location=1) in vec4 col; uniform vec3 off; out vec4 c;
    void main() { c = col; vec2 x = p * off.x + off.yz; gl_Position = vec4(x.x / ${VW / 2}.0 - 1.0, 1.0 - x.y / ${VH / 2}.0, 0.0, 1.0); }`;
  const FS_TRI = `#version 300 es
    precision mediump float; in vec4 c; out vec4 o; void main() { o = c; }`;
  const FS_TRI2 = `#version 300 es
    precision mediump float; in vec4 c; layout(location=0) out vec4 o; layout(location=1) out vec4 b; void main() { o = vec4(c.rgb, 1.0); b = vec4(c.rgb * c.a, 1.0); }`;
  const FS_BLUR = `#version 300 es
    precision mediump float; in vec2 uv; uniform sampler2D t; uniform vec3 d; out vec4 o;
    void main() { o = d.z * (texture(t, uv) * 0.227027 + (texture(t, uv + d.xy * 1.3846) + texture(t, uv - d.xy * 1.3846)) * 0.316216 + (texture(t, uv + d.xy * 3.2308) + texture(t, uv - d.xy * 3.2308)) * 0.070270); }`;
  const FS_MIX = `#version 300 es
    precision mediump float; in vec2 uv; uniform sampler2D t0; uniform sampler2D t1; uniform sampler2D t2; uniform vec2 k; out vec4 o;
    void main() { o = vec4(texture(t0, uv).rgb + k.x * texture(t1, uv).rgb + k.y * texture(t2, uv).rgb, 1.0); }`;
  const VS_TEX = `#version 300 es
    layout(location=0) in vec2 q; out vec2 uv; void main() { uv = vec2(q.x, q.y * 0.5 + 0.5); gl_Position = vec4(q.x * 2.0 - 1.0, q.y, 0.0, 1.0); }`;
  const FS_TEX = `#version 300 es
    precision mediump float; in vec2 uv; uniform sampler2D t; out vec4 o; void main() { o = texture(t, uv); }`;

  function webgl2(cv, opt) {
    const probe = document.createElement('canvas').getContext('webgl2'); if (!probe) return null;
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false }); if (!gl) return null;
    const mark = (opt && opt.mark) || function () { };
    function program(vs, fs) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    }
    const pLine = program(VS_LINE, FS_LINE), pLine1 = program(VS_LINE, FS_LINE1), uLine1 = gl.getUniformLocation(pLine1, 'off'), pTri = program(VS_TRI, FS_TRI), pTri2 = program(VS_TRI, FS_TRI2), pTex = program(VS_TEX, FS_TEX), pBlur = program(VS_TEX, FS_BLUR), pMix = program(VS_TEX, FS_MIX);
    const uTri2 = gl.getUniformLocation(pTri2, 'off'), uBlurD = gl.getUniformLocation(pBlur, 'd'), uMixK = gl.getUniformLocation(pMix, 'k');
    gl.useProgram(pMix); ['t0', 't1', 't2'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(pMix, n), i));
    const bloom = !opt || opt.bloom !== false;
    function target(w, h, n) {
      const fb = gl.createFramebuffer(), tx = []; gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      for (let i = 0; i < n; i++) {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); tx.push(t);
      }
      gl.drawBuffers(tx.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer');
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fb, tx, w, h };
    }
    // (H2) the targets follow the canvas's pixel size (the view is drawn in VW x VH units at K pixels each)
    let K = 0, light = null, half = null, quarter = null;
    function drop(t) { gl.deleteFramebuffer(t.fb); t.tx.forEach(x => gl.deleteTexture(x)); }
    function size() {
      const k = cv.width / VW; if (k === K) return;
      if (light) [light, ...half, ...quarter].forEach(drop);
      K = k; const w = Math.round(VW * k), h = Math.round(VH * k);
      light = target(w, h, 2); half = [target(w >> 1, h >> 1, 1), target(w >> 1, h >> 1, 1)]; quarter = [target(w >> 2, h >> 2, 1), target(w >> 2, h >> 2, 1)];
      layer.width = w; layer.height = h;
    }
    const scissor = (x, y, w, h) => gl.scissor(Math.round(x * K), Math.round(y * K), Math.round(w * K), Math.round(h * K));
    function blur(src, dst, dx, dy, gain) { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, dst.w, dst.h); gl.uniform3f(uBlurD, dx, dy, gain || 1); gl.bindTexture(gl.TEXTURE_2D, src); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const uLine = gl.getUniformLocation(pLine, 'off'), uTri = gl.getUniformLocation(pTri, 'off');
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    // lines: one instance per segment (x0, y0, x1, y1, width, cap, r, g, b, a), colour already multiplied by alpha.
    // cap 1 lengthens the segment by half its width at each end (corners of a polygon close); 0 for the pieces of a curve,
    // which would otherwise overlap and show as bright beads
    const vaoLine = gl.createVertexArray(), bufLine = gl.createBuffer(); gl.bindVertexArray(vaoLine);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufLine);
    [[1, 4, 0], [2, 2, 16], [3, 4, 24]].forEach(([loc, n, o]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(loc, 1); });
    // triangles: x, y, r, g, b, a per corner
    const vaoTri = gl.createVertexArray(), bufTri = gl.createBuffer(); gl.bindVertexArray(vaoTri); gl.bindBuffer(gl.ARRAY_BUFFER, bufTri);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
    const vaoTex = gl.createVertexArray(); gl.bindVertexArray(vaoTex); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    // the 2D layer
    const layer = document.createElement('canvas'); layer.width = VW; layer.height = VH;
    const flat = V.canvas2d(layer, {}), tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    let cap = 1, gw = 1, T = new Float32Array(6 * 3 * 2048), tn = 0;
    const rgb = {};
    function hex(c) { let v = rgb[c]; if (!v) { const s = c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1); v = rgb[c] = [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255]; } return v; }
    // Two batches. The light (additive, blooms; the last number of a colour is its bloom share), and the top: threats
    // and the ship drawn again over the finished light, on dark casings (all casings first, so none cuts a
    // neighbour's stroke), so no glare can hide them (F7).
    let top = false;
    const LL = { a: new Float32Array(10 * 4096), n: 0 }, LT = { a: new Float32Array(10 * 1024), n: 0 }, LC = { a: new Float32Array(10 * 1024), n: 0 }, TT = { a: new Float32Array(6 * 3 * 256), n: 0 };
    function seg(B, x0, y0, x1, y1, w, r, g, b, k) {
      if (B.n * 10 + 10 > B.a.length) { const n = new Float32Array(B.a.length * 2); n.set(B.a); B.a = n; }
      const i = B.n++ * 10, A = B.a; A[i] = x0; A[i + 1] = y0; A[i + 2] = x1; A[i + 3] = y1; A[i + 4] = w; A[i + 5] = cap; A[i + 6] = r; A[i + 7] = g; A[i + 8] = b; A[i + 9] = k;
    }
    function line(x0, y0, x1, y1, w, c, a) {
      if (!top) return seg(LL, x0, y0, x1, y1, w, c[0] * a, c[1] * a, c[2] * a, gw);
      const o = 0.9 * a; seg(LC, x0, y0, x1, y1, w + 3.5, BG[0] * o, BG[1] * o, BG[2] * o, o); seg(LT, x0, y0, x1, y1, w, c[0] * a, c[1] * a, c[2] * a, a);
    }
    // with bloom a stroke is one line and the blur is its glow; without, the Canvas renderer's wide faint line under a thin one
    function glow(x0, y0, x1, y1, w, c, a) { if (!bloom && !top) line(x0, y0, x1, y1, w + 4, c, a * 0.28); line(x0, y0, x1, y1, w, c, a); }
    let lit = false;   // triangles of the light carry the bloom share where the lattice's carry alpha
    function tri(x0, y0, x1, y1, x2, y2, c, a) {
      if (top) { if (TT.n * 6 + 18 > TT.a.length) { const n = new Float32Array(TT.a.length * 2); n.set(TT.a); TT.a = n; } for (const [x, y] of [[x0, y0], [x1, y1], [x2, y2]]) { const i = TT.n++ * 6, A = TT.a; A[i] = x; A[i + 1] = y; A[i + 2] = c[0] * a; A[i + 3] = c[1] * a; A[i + 4] = c[2] * a; A[i + 5] = a; } return; }
      if (tn * 6 + 18 > T.length) { const b = new Float32Array(T.length * 2); b.set(T); T = b; }
      for (const [x, y] of [[x0, y0], [x1, y1], [x2, y2]]) { const i = tn++ * 6; T[i] = x; T[i + 1] = y; T[i + 2] = c[0] * a; T[i + 3] = c[1] * a; T[i + 4] = c[2] * a; T[i + 5] = lit ? gw : a; }
    }
    // points in a body's own frame, placed at (x, y) facing (c, s)
    function stroke(pts, close, x, y, c, s, w, col, a) {
      const n = pts.length >> 1, m = close ? n : n - 1;
      for (let i = 0; i < m; i++) { const j = (i + 1) % n, ax = pts[i * 2], ay = pts[i * 2 + 1], bx = pts[j * 2], by = pts[j * 2 + 1]; glow(x + ax * c - ay * s, y + ax * s + ay * c, x + bx * c - by * s, y + bx * s + by * c, w, col, a); }
    }
    function fill(pts, x, y, c, s, col, a) {
      const n = pts.length >> 1, X = (i) => x + pts[i * 2] * c - pts[i * 2 + 1] * s, Y = (i) => y + pts[i * 2] * s + pts[i * 2 + 1] * c;
      for (let i = 1; i < n - 1; i++) tri(X(0), Y(0), X(i), Y(i), X(i + 1), Y(i + 1), col, a);
    }
    function arcPts(r, a0, a1) { const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * r / 5)), p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(Math.cos(a) * r, Math.sin(a) * r); } return p; }
    function curve(pts, close, x, y, c, s, w, col, a) { cap = 0; stroke(pts, close, x, y, c, s, w, col, a); cap = 1; }
    function ring(x, y, r, w, col, a) { curve(arcPts(r, 0, TAU), false, x, y, 1, 0, w, col, a); }
    function dashed(x, y, r, on, gap, w, col, a) { const n = Math.max(1, Math.round(TAU * r / (on + gap))), k = on / (on + gap); cap = 0; for (let i = 0; i < n; i++) { const a0 = i * TAU / n, a1 = a0 + k * TAU / n; line(x + Math.cos(a0) * r, y + Math.sin(a0) * r, x + Math.cos(a1) * r, y + Math.sin(a1) * r, w, col, a); } cap = 1; }
    function disc(x, y, r, col, a) { const n = Math.max(8, Math.ceil(r * 1.2)); for (let i = 0; i < n; i++) { const a0 = i * TAU / n, a1 = a0 + TAU / n; tri(x, y, x + Math.cos(a0) * r, y + Math.sin(a0) * r, x + Math.cos(a1) * r, y + Math.sin(a1) * r, col, a); } }

    const WHITE = hex('#ffffff'), FLASH = hex(COL.flash), BG = hex(COL.bg), SHOT = hex(COL.shot), GOLD = hex(COL.gold), DART = hex(COL.dart), CHASER = hex(COL.chaser), HULL = hex(COL.hull), SHIELD = hex(COL.shield), SHIP = hex(COL.ship), FAM = COL.fam.map(hex);
    const CROSS = [-3, 0, 3, 0], DIAMOND9 = [0, -9, 9, 0, 0, 9, -9, 0];
    function tough(e, t) {
      const r = e.r, col = hex(e.col), a = e.a, L2 = Math.hypot(e.fx, e.fy) || 1, c = e.fx / L2, s = e.fy / L2, x = e.x + e.jx * c - e.jy * s, y = e.y + e.jx * s + e.jy * c;
      if (e.w) curve(arcPts(r * 1.25 + 7, 0, TAU), true, x, y, c, s, 1.1, col, a * 0.5);   // S11-1: warded on arrival, shut in a closed ring (s20: thin and dim, so a stack of warded bodies reads by their shapes, not as one rosette of rings)
      if (e.kind === 'charger') {
        stroke([r * 1.7, 0, -r, r * 0.75, -r * 0.3, 0, -r, -r * 0.75], true, x, y, c, s, 2, col, a);
        if (e.s === 'tail') stroke([-r * 1.2, 0, -r * 3.4, 0], false, x, y, c, s, 2, col, a);
      } else if (e.kind === 'launcher') {
        stroke([r * 0.85, r * 0.85, -r * 0.85, r * 0.85, -r * 0.85, -r * 0.85, r * 0.85, -r * 0.85], true, x, y, c, s, 2, col, a);
        stroke([0, 0, r * 1.5, 0], false, x, y, c, s, 2.5, col, a);
        if (e.p > 0) { const k = e.p; fill([r * 1.5 + 9 * k, 0, r * 1.5 - 4 * k, 5 * k, r * 1.5 - 4 * k, -5 * k], x, y, c, s, DART, a); }
      } else if (e.kind === 'splitter') {
        stroke(V.ngon(6, r, 0), true, x, y, c, s, 2.2, col, a);
        for (let i = 0; i < 3; i++) { const g = i * 2.0944; stroke([0, 0, Math.cos(g) * r, Math.sin(g) * r], false, x, y, c, s, 1.2, col, a); }
      } else if (e.kind === 'leech') {
        curve(arcPts(r, 0.6, TAU - 0.6), false, x, y, c, s, 2.4, col, a);
        if (e.p > 0) disc(x, y, e.p, GOLD, a);
      } else if (e.kind === 'dome') {
        if (e.q) { const P = arcPts(e.q, 0, TAU); for (let i = 0; i + 3 < P.length; i += 4) stroke([P[i], P[i + 1], P[i + 2], P[i + 3]], false, x, y, c, s, 1.2, col, a * 0.35); }   // the reach within which it opens (dashed)
        const o = e.p ? 5 : 0; curve(arcPts(r * 0.45, 0, TAU), true, x, y, c, s, e.p ? 2.6 : 1.4, col, a);
        curve(arcPts(r, Math.PI + 0.25, TAU - 0.25), false, x - s * -o, y + c * -o, c, s, 2.4, col, a); curve(arcPts(r, 0.25, Math.PI - 0.25), false, x - s * o, y + c * o, c, s, 2.4, col, a);
      } else if (e.kind === 'hound') {
        stroke([r * 1.4, 0, -r * 0.2, r * 0.85, r * 0.3, 0, -r * 0.2, -r * 0.85], true, x, y, c, s, 2, col, a);
        stroke([-r * 0.5, r * 0.75, -r * 1.5, r * 0.75 * 0.9, -r * 1.0, 0, -r * 1.5, -r * 0.75 * 0.9, -r * 0.5, -r * 0.75], false, x, y, c, s, 1.4, col, a);
      } else if (e.kind === 'borer') {
        curve(arcPts(r * 0.45, 0, TAU), true, x, y, c, s, 1.8, col, a);
        const P = []; for (let i = 0; i < 8; i++) { const g = i * TAU / 8 + t * 0.2, rr = i % 2 ? r * 0.7 : r * 1.35; P.push(Math.cos(g) * rr, Math.sin(g) * rr); } stroke(P, true, x, y, c, s, 2.2, col, a);
      } else if (e.kind === 'sapper') {
        stroke([r * 1.3, -r * 0.35, r * 0.4, -r * 0.95, -r * 0.8, -r * 0.6, -r * 0.8, r * 0.6, r * 0.4, r * 0.95, r * 1.3, r * 0.35], false, x, y, c, s, 2.2, col, a);
        stroke([-r * 0.8, 0, r * 0.1, 0], false, x, y, c, s, 1.4, col, a);
        if (e.q > 0) { const W = hex(COL.shield); for (let i = 0; i < 6; i++) curve(arcPts(r * 1.55, i * 1.0472 + 0.15, i * 1.0472 + 0.9), false, x, y, c, s, 2, W, a * (0.35 + 0.65 * e.q)); }   // S13-3: its shield, six plates
      } else if (e.kind === 'loom') {
        const P = []; for (let i = 0; i < 8; i++) { const g = i * TAU / 8 + t * 0.05, rr = i % 2 ? r * 0.38 : r * 1.25; P.push(Math.cos(g) * rr, Math.sin(g) * rr); } stroke(P, true, x, y, c, s, 2, col, a);
        curve(arcPts(r * 1.55, 0.7, TAU - 0.7), false, x, y, c, s, 1.2, col, a);
      } else if (e.kind === 'urchin') {
        curve(arcPts(r * 0.62, 0, TAU), true, x, y, c, s, 2.2, col, a);
        for (let i = 0; i < 8; i++) { const g = i * TAU / 8; stroke([Math.cos(g) * r * 0.62, Math.sin(g) * r * 0.62, Math.cos(g) * r * 1.35, Math.sin(g) * r * 1.35], false, x, y, c, s, 1.6, col, a); }
      } else if (e.kind === 'phalanx') {
        stroke([r * 0.45, -r * 1.15, r * 0.45, r * 1.15, -r * 0.45, r * 1.15, -r * 0.45, -r * 1.15], true, x, y, c, s, 2, col, a);
        stroke([r * 0.9, -r * 0.95, r * 0.9, r * 0.95], false, x, y, c, s, 2.6, col, a);
      } else if (e.kind === 'hive') {
        stroke(V.ngon(5, r, t * 0.01), true, x, y, c, s, 3, col, a);
        stroke(V.ngon(5, r * (0.25 + 0.5 * e.p), -t * 0.02), true, x, y, c, s, 1.4, col, a);
      } else if (e.kind === 'bulwark') {
        curve(arcPts(r, 1.2217, TAU - 1.2217), true, x, y, c, s, 1.6, col, a);
        curve(arcPts(r + 3, -1.2217, 1.2217), false, x, y, c, s, 4, SHIELD, a);
      } else if (e.kind === 'boss') {
        stroke(V.ngon(8, r, 0.3927), true, x, y, c, s, 3, col, a);
        stroke(V.ngon(8, r * 0.55, 0), true, x, y, c, s, 1.5, hex(e.base), a);
        if (e.s !== 'stun') curve(arcPts(r + 6, -1.369, 1.369), false, x, y, c, s, 5, SHIELD, a);
      }
    }
    function fodder(F, key) {
      gw = key === 'd' ? G.dart : G.body;
      const P = F.fodder[key], a = P.a, col = key === 'h' ? FLASH : key === 'd' ? DART : CHASER;
      for (let i = 0, j = 0; i < P.n; i++, j += 5) {
        const x = a[j], y = a[j + 1], c = a[j + 2], s = a[j + 3], r = a[j + 4], ax = r * 1.25, bx = -r * 0.8, by = r * 0.85;
        const x0 = x + c * ax, y0 = y + s * ax, x1 = x + c * bx - s * by, y1 = y + s * bx + c * by, x2 = x + c * bx + s * by, y2 = y + s * bx - c * by;
        if (key === 'd') tri(x0, y0, x1, y1, x2, y2, DART, top ? 0.8 : 0.55);
        glow(x0, y0, x1, y1, 1.8, col, 1); glow(x1, y1, x2, y2, 1.8, col, 1); glow(x2, y2, x0, y0, 1.8, col, 1);
      }
    }
    function lunges(F) {
      for (const l of F.lunges) {
        const col = hex(l.col); gw = l.locked ? G.lock : G.warn;
        if (l.locked) line(l.x1, l.y1, l.x2, l.y2, l.w, col, l.a !== undefined ? l.a : 0.9);
        else { const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1), ux = (l.x2 - l.x1) / len, uy = (l.y2 - l.y1) / len; for (let d = 0; d < len; d += 16) { const e = Math.min(len, d + 8); line(l.x1 + ux * d, l.y1 + uy * d, l.x1 + ux * e, l.y1 + uy * e, l.w, col, top ? 0.8 : 0.4); } }
      }
    }
    function ship(sh) { const n = Math.hypot(sh.fx, sh.fy) || 1, pts = V.shipLean(sh.id, sh.lean); gw = G.ship; fill(pts, sh.x, sh.y, sh.fx / n, sh.fy / n, HULL, 1); stroke(pts, true, sh.x, sh.y, sh.fx / n, sh.fy / n, top ? 2.6 : 2, top ? WHITE : SHIP, 1); }   // on top the outline is white and a little heavier: the one white outline on the field
    function field(F) {
      // the lattice is not light: it goes down first
      const k = F.pulse, sz = 2.5 + 2 * k, dot = k > 0.05 ? [(43 + 50 * k | 0) / 255, (55 + 60 * k | 0) / 255, (99 + 100 * k | 0) / 255] : hex(COL.dot), h = sz / 2, GR = F.od > 0.01 ? V.gridRgb(F.od).map(v => v / 255) : hex(COL.grid),   /* (V2) amber in overdrive */ e = 0.5 / F.cam.z + 0.25;
      for (let y = 20; y < F.h; y += 40) { tri(0, y - e, F.w, y - e, F.w, y + e, GR, 1); tri(0, y - e, F.w, y + e, 0, y + e, GR, 1); }
      for (let x = 20; x < F.w; x += 40) { tri(x - e, 0, x + e, 0, x + e, F.h, GR, 1); tri(x - e, 0, x + e, F.h, x - e, F.h, GR, 1); }
      for (let y = 20; y < F.h; y += 40) for (let x = 20; x < F.w; x += 40) { tri(x - h, y - h, x + h, y - h, x + h, y + h, dot, 1); tri(x - h, y - h, x + h, y + h, x - h, y + h, dot, 1); }
      const under = tn; lit = true;
      // the walls; beyond them there is no lattice
      gw = 0.3; { const E = hex(COL.wall); line(0, 0, F.w, 0, 3, E, 1); line(F.w, 0, F.w, F.h, 3, E, 1); line(F.w, F.h, 0, F.h, 3, E, 1); line(0, F.h, 0, 0, 3, E, 1); }
      // how much of each thing blooms: the ship, its fire and what must be seen most; enemy bodies least (V1)
      gw = G.warn; for (const w of F.warns) dashed(w.x, w.y, w.r, 4, 5, 1.5, hex(w.col), w.a);
      gw = G.shard; { const P = F.shards, a = P.a; for (let i = 0, j = 0; i < P.n; i++, j += 3) { const x = a[j], y = a[j + 1], al = a[j + 2]; tri(x, y - 5, x + 4, y, x, y + 5, GOLD, al); tri(x, y - 5, x, y + 5, x - 4, y, GOLD, al); } }
      for (const c of F.cache || []) { tri(c.x, c.y - 10, c.x + 8, c.y, c.x, c.y + 10, GOLD, c.a); tri(c.x, c.y - 10, c.x, c.y + 10, c.x - 8, c.y, GOLD, c.a); ring(c.x, c.y, 14, 1.5, GOLD, c.a); }   // the bell's cache
      gw = G.fire; for (const q of F.thorns || []) { const c = FAM[q.f]; dashed(q.x, q.y, q.r, 3, 5, 1.2, c, q.a); for (let i = 0; i < 8; i++) { const an = i * 0.785 + 0.3, co = Math.cos(an), si = Math.sin(an); line(q.x + co * (q.r - 7), q.y + si * (q.r - 7), q.x + co * (q.r + 2) - si * 3, q.y + si * (q.r + 2) + co * 3, 1.2, c, q.a); } }   // BRAMBLE
      gw = G.body; { for (const q of F.traps || []) { const T = hex(q.col || COL.sapper); for (let i = 0; i < 4; i++) { const an = i * 1.5708 + 0.785, co = Math.cos(an), si = Math.sin(an); line(q.x + co * 3, q.y + si * 3, q.x + co * 10, q.y + si * 10, 2, T, q.a); } ring(q.x, q.y, 4, 2, T, q.a);
        if (q.fly) ring(q.tx, q.ty, 12 + 24 * q.fly, 2, T, 0.85); else if (q.k > 0) ring(q.x, q.y, 9 + 20 * q.k, 1, T, 0.7);
        if (q.w > 0) { ring(q.x, q.y, q.R - (q.R - 10) * q.w, 1.5, T, 0.5 + 0.5 * q.w); dashed(q.x, q.y, q.R, 3, 4, 1, T, 0.25); } } }   // SAPPER's traps (S13-1: about to go off, its reach dashed and a ring closing)
      gw = G.fire; for (const q of F.stakes || []) { const c = FAM[q.f]; line(q.x, q.y - 6, q.x + 5, q.y, 2, c, q.a); line(q.x + 5, q.y, q.x, q.y + 6, 2, c, q.a); line(q.x, q.y + 6, q.x - 5, q.y, 2, c, q.a); line(q.x - 5, q.y, q.x, q.y - 6, 2, c, q.a); line(q.x - 2, q.y, q.x + 2, q.y, 3, c, q.a); }   // (milestone 4) LEASH's stakes
      gw = G.fire; for (const m of F.mines) { const c = FAM[m.f]; ring(m.x, m.y, 6, 1.5, c, m.a); line(m.x - 3, m.y, m.x + 3, m.y, 1.5, c, m.a); line(m.x, m.y - 3, m.x, m.y + 3, 1.5, c, m.a); }
      fodder(F, 'n'); fodder(F, 'h'); fodder(F, 'd');
      for (const e of F.tough) { gw = G.body; tough(e, F.t); }
      lunges(F);
      gw = G.fire; for (const q of F.posts) { const c = FAM[q.f]; dashed(q.x, q.y, q.range, 2, 8, 1, c, 0.14); fill(DIAMOND9, q.x, q.y, 1, 0, HULL, 1); stroke(DIAMOND9, true, q.x, q.y, 1, 0, 2, c, 1); disc(q.x, q.y, 3, c, 1); if (q.p) dashed(q.x, q.y, 14, 4, 0.01, 2, c, 0.85); }   // (s26) in GARRISON's patrol: a ring
      { const P = F.bullets, a = P.a; for (let i = 0, j = 0; i < P.n; i++, j += 6) { if (a[j + 4] === 2) { const q = F.t * 0.45 + i, c = Math.cos(q) * 8, s = Math.sin(q) * 8; glow(a[j] - c, a[j + 1] - s, a[j] + c, a[j + 1] + s, 2.4, WHITE, 1); glow(a[j] + s, a[j + 1] - c, a[j] - s, a[j + 1] + c, 2.4, WHITE, 1); continue; } const lance = a[j + 4] > 0, k2 = lance ? 2.2 : 1.2; glow(a[j], a[j + 1], a[j] - a[j + 2] * k2, a[j + 1] - a[j + 3] * k2, lance ? 2.5 : 1.8, lance ? WHITE : FAM[a[j + 5]], 1); } }
      for (const q of F.flares || []) { const a = 0.25 + 0.45 * q.k; ring(q.x, q.y, q.R, 1, FAM[q.f], a); line(q.x - 6, q.y, q.x + 6, q.y, 2, FAM[q.f], a); line(q.x, q.y - 6, q.x, q.y + 6, 2, FAM[q.f], a); }   // FLARE (s18): where each bolt bursts
      for (const s of F.shells) { dashed(s.tx, s.ty, s.rad, 3, 6, 1, FAM[s.f], 0.5); disc(s.x, s.y, 4, FAM[s.f], 1); }
      gw = G.ring; for (const r of F.rings) { const col = hex(r.col); if (r.fill) disc(r.x, r.y, r.rad, col, r.a * 0.25); ring(r.x, r.y, r.rad, 2, col, r.a); }
      gw = G.part; for (const pt of F.parts) line(pt.x, pt.y, pt.x - pt.vx * 2.5, pt.y - pt.vy * 2.5, 1.6, hex(pt.color), pt.life);
      const sh = F.ship;
      if (sh) {
        gw = G.warn; dashed(sh.x, sh.y, sh.reach, 2, 6, 1, GOLD, 0.22); gw = G.ship;
        gw = G.fire; for (const a of sh.blades) curve(arcPts(sh.orbit, a - 0.28, a + 0.28), false, sh.x, sh.y, 1, 0, 3.5, FAM[sh.bf], 1);
        gw = G.ship; if (sh.od > 0) ring(sh.x, sh.y, 17, 2, GOLD, sh.od);
        if (sh.aim) { const n = Math.hypot(sh.fx, sh.fy) || 1; gw = G.warn; cap = 0; for (let d = 18; d < sh.aim; d += 14) stroke([d, 0, Math.min(sh.aim, d + 6), 0], false, sh.x, sh.y, sh.fx / n, sh.fy / n, 1.2, FAM[3], 0.35); cap = 1; gw = G.ship; }   // (M3) BOWSPRIT: where the guns fire
        if (sh.show) ship(sh);
      }
      lit = false;
      // again, on top: what can hurt and the ship itself
      top = true; fodder(F, 'd'); for (const e of F.tough) tough(e, F.t); lunges(F); if (sh && sh.show) ship(sh); top = false;
      return under;
    }
    const GAIN = 2.0, NEAR = 0.9, FAR = 1.3;   // bloom: lift before blurring; weight of the tight and the wide halo
    const G = { ship: 0.55, fire: 0.9, shard: 0.6, lock: 1, dart: 0.7, body: 0.45, part: 0.5, ring: 0.5, warn: 0.4 };   // the ship's own outline blooms little: a halo fills its silhouette
    return {
      name: bloom ? 'webgl2' : 'webgl2-nobloom', gl,
      draw(frame) {
        size(); LL.n = 0; LT.n = 0; LC.n = 0; TT.n = 0; tn = 0;
        const F = frame.arena, under = F ? field(F) : 0, Z = F ? F.cam.z : 1, OX = F ? F.sx - F.cam.x * Z : 0, OYS = F ? OY + F.sy - F.cam.y * Z : 0;
        mark('batch');
        gl.activeTexture(gl.TEXTURE0);
        if (F) {
          // the light, into its own texture
          gl.bindFramebuffer(gl.FRAMEBUFFER, light.fb); gl.viewport(0, 0, light.w, light.h); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.enable(gl.SCISSOR_TEST); scissor(0, VH - OY - F.h, F.w, F.h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
          gl.bindBuffer(gl.ARRAY_BUFFER, bufTri); gl.bufferData(gl.ARRAY_BUFFER, T.subarray(0, tn * 6), gl.DYNAMIC_DRAW);
          gl.useProgram(pTri2); gl.uniform3f(uTri2, Z, OX, OYS); gl.bindVertexArray(vaoTri); gl.drawArrays(gl.TRIANGLES, under, tn - under);
          gl.useProgram(pLine); gl.uniform3f(uLine, Z, OX, OYS); gl.bindVertexArray(vaoLine); gl.bindBuffer(gl.ARRAY_BUFFER, bufLine); gl.bufferData(gl.ARRAY_BUFFER, LL.a.subarray(0, LL.n * 10), gl.DYNAMIC_DRAW);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, LL.n);
          gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
          if (bloom) {
            gl.useProgram(pBlur); gl.bindVertexArray(vaoTex);
            blur(light.tx[1], half[0], 2 / VW, 0, GAIN);   // a thin line spread wide is faint: lifted here, before 8 bits lose it
             blur(half[0].tx[0], half[1], 0, 2 / VH);
            blur(half[1].tx[0], quarter[0], 4 / VW, 0); blur(quarter[0].tx[0], quarter[1], 0, 4 / VH);
            blur(quarter[1].tx[0], quarter[0], 8 / VW, 0); blur(quarter[0].tx[0], quarter[1], 0, 8 / VH);
          }
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(BG[0], BG[1], BG[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
        if (F) {
          gl.enable(gl.SCISSOR_TEST); scissor(0, VH - OY - F.h, F.w, F.h); gl.enable(gl.BLEND);
          gl.useProgram(pTri); gl.uniform3f(uTri, Z, OX, OYS); gl.bindVertexArray(vaoTri);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, under);
          gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(pMix); gl.uniform2f(uMixK, bloom ? NEAR : 0, bloom ? FAR : 0); gl.bindVertexArray(vaoTex);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, half[1].tx[0]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, quarter[1].tx[0]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, light.tx[0]);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          // the top pass
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          const lines = (B) => { if (!B.n) return; gl.useProgram(pLine1); gl.uniform3f(uLine1, Z, OX, OYS); gl.bindVertexArray(vaoLine); gl.bindBuffer(gl.ARRAY_BUFFER, bufLine); gl.bufferData(gl.ARRAY_BUFFER, B.a.subarray(0, B.n * 10), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, B.n); };
          lines(LC);
          if (TT.n) { gl.useProgram(pTri); gl.uniform3f(uTri, Z, OX, OYS); gl.bindVertexArray(vaoTri); gl.bindBuffer(gl.ARRAY_BUFFER, bufTri); gl.bufferData(gl.ARRAY_BUFFER, TT.a.subarray(0, TT.n * 6), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, TT.n); }
          lines(LT);
          gl.disable(gl.SCISSOR_TEST);
        }
        mark('submit');
        flat.overlay(frame);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(pTex); gl.bindVertexArray(vaoTex); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.bindVertexArray(null);
        mark('overlay');
        this.count = { lines: LL.n + LT.n + LC.n, triangles: tn / 3 + TT.n / 3 };
      },
    };
  }
  V.webgl2 = webgl2;
})();
