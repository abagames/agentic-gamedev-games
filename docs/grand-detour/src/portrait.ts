/** A car's picture for a flat page: its own model turned to an angle, lit from one side, drawn with hard edges. */
import type { BufferGeometry } from 'three';

/** Fills a canvas; the car stands a little below its middle, which leaves room for tall ones. `scale`: pixels per metre. `shade`: one colour for the whole body, of a car not won yet. */
export function portrait(m: HTMLCanvasElement, geo: BufferGeometry, yaw: number, scale: number, shade?: [number, number, number]) {
  const w = m.width, h = m.height, c = m.getContext('2d')!, img = c.createImageData(w, h), D = img.data, Z = new Float32Array(w * h).fill(-1e9), P = geo.attributes.position, C = geo.attributes.color, I = geo.index, n = I ? I.count : P.count;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), tilt = 0.3, ct = Math.cos(tilt), st = Math.sin(tilt), X = [0, 0, 0], Y = [0, 0, 0], Q = [0, 0, 0];
  for (let i = 0; i < n; i += 3) {
    for (let k = 0; k < 3; k++) { const v = I ? I.getX(i + k) : i + k, x = P.getX(v), y = P.getY(v) - 0.75, z = P.getZ(v), a = x * cy + z * sy, b = -x * sy + z * cy; X[k] = w / 2 + a * scale; Y[k] = h * 0.65 - (y * ct - b * st) * scale; Q[k] = (y * st + b * ct) * scale; }
    const area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]); if (Math.abs(area) < 1e-3) continue;
    // the face's own direction, turned towards the eye: light falls from above on the left
    let nx = (Y[1] - Y[0]) * (Q[2] - Q[0]) - (Q[1] - Q[0]) * (Y[2] - Y[0]), ny = (Q[1] - Q[0]) * (X[2] - X[0]) - (X[1] - X[0]) * (Q[2] - Q[0]), nz = area; const l = (nz < 0 ? -1 : 1) / Math.hypot(nx, ny, nz); nx *= l; ny *= l; nz *= l;
    const lit = 0.5 + 0.6 * Math.max(0, -nx * 0.35 - ny * 0.75 + nz * 0.55), v = I ? I.getX(i) : i, rgb = [0, 1, 2].map((k) => Math.min(255, (shade ? shade[k] : 255 * (k ? (k === 1 ? C.getY(v) : C.getZ(v)) : C.getX(v)) ** (1 / 2.2)) * lit));
    for (let y = Math.max(0, Math.floor(Math.min(...Y))); y <= Math.min(h - 1, Math.ceil(Math.max(...Y))); y++) for (let x = Math.max(0, Math.floor(Math.min(...X))); x <= Math.min(w - 1, Math.ceil(Math.max(...X))); x++) {
      const px = x + 0.5, py = y + 0.5, e1 = ((px - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (py - Y[0])) / area, e2 = ((X[1] - X[0]) * (py - Y[0]) - (px - X[0]) * (Y[1] - Y[0])) / area; if (e1 < 0 || e2 < 0 || e1 + e2 > 1) continue;
      const z = Q[0] + e1 * (Q[1] - Q[0]) + e2 * (Q[2] - Q[0]), o = y * w + x; if (z <= Z[o]) continue; Z[o] = z; D[o * 4] = rgb[0]; D[o * 4 + 1] = rgb[1]; D[o * 4 + 2] = rgb[2]; D[o * 4 + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
}
