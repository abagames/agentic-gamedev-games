/** Hand-made 5x7 capitals, fattened by one pixel to 6x7, plus hard-edged drawing at the machine's own resolution. */
const G: Record<string, string> = {
  A: '0E1111111F1111', B: '1E11111E11111E', C: '0E11101010110E', D: '1C12111111121C', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101713110F', H: '1111111F111111', I: '1F04040404041F', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11191915131311', O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', W: '1111111515150A', X: '11110A040A1111', Y: '11110A04040404', Z: '1F01020408101F',
  0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C',
  '.': '00000000000404', ',': '00000000040408', '!': '04040404040004', '?': '0E110102040004', ':': '00040400040400', "'": '04040000000000', '-': '0000000E000000', '+': '0004041F040400', '/': '01010204081010', '(': '02040808080402', ')': '08040202020408', '%': '18190204081303', '=': '00001F001F0000', '*': '000A041F040A00', '<': '02040810080402', '>': '08040201020408', _: '0000000000001F', '#': '0A0A1F0A1F0A0A', '&': '0C12140815120D',
};
const runs = new Map<string, [number, number, number][]>();
for (const [k, h] of Object.entries(G)) {
  const r: [number, number, number][] = [];
  for (let y = 0; y < 7; y++) { const b = parseInt(h.slice(y * 2, y * 2 + 2), 16), f = (b << 1) | b; for (let x = 0; x < 6; x++) if (f & (32 >> x)) { let w = 1; while (x + w < 6 && f & (32 >> (x + w))) w++; r.push([x, y, w]); x += w; } }
  runs.set(k, r);
}
export type Align = 'l' | 'c' | 'r';
export const width = (s: string, k = 1) => (s.length * 7 - 1) * k;
export function text(c: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, k = 1, al: Align = 'l', shadow = '') {
  s = s.toUpperCase(); x = Math.round(al === 'c' ? x - width(s, k) / 2 : al === 'r' ? x - width(s, k) : x); y = Math.round(y);
  for (const [d, q] of shadow ? [[k, shadow], [0, col]] as const : [[0, col]] as const) { c.fillStyle = q; for (let i = 0; i < s.length; i++) for (const [a, b, w] of runs.get(s[i]) ?? []) c.fillRect(x + (i * 7 + a) * k + d, y + b * k + d, w * k, k); }
}
/** Aliased line: one square stamp per step. */
export function line(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, col: string, t = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); c.fillStyle = col;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - (t - 1) / 2), Math.round(y0 + ((y1 - y0) * i) / n - (t - 1) / 2), t, t);
}
/** Aliased polygon fill by scanline. */
export function poly(c: CanvasRenderingContext2D, p: number[], col: string) {
  c.fillStyle = col; const n = p.length / 2; let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { lo = Math.min(lo, p[i * 2 + 1]); hi = Math.max(hi, p[i * 2 + 1]); }
  for (let y = Math.floor(lo); y < hi; y++) {
    const xs: number[] = [], m = y + 0.5;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ya = p[i * 2 + 1], yb = p[j * 2 + 1]; if (ya <= m !== yb <= m) xs.push(p[i * 2] + ((m - ya) / (yb - ya)) * (p[j * 2] - p[i * 2])); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]); c.fillRect(a, y, Math.round(xs[i + 1]) - a, 1); }
  }
}
export const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) => { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)); c.fillRect(x - w, y + j, w * 2 + 1, 1); } };
