/* Le relief d'un territoire, dessiné à partir des altitudes de l'IGN : lissées, puis éclairées depuis le nord-ouest. Partagé par l'ouverture et la carte des postes.
   Z : { x0, y1, dx, dy, nx, ny, zm, z (base 64) } ; o : { ex: relief accentué, bas, haut, palettes: { nom: { teintes, ombre, lumiere } } }. Rend une toile par palette. */
const RELIEF = (Z, o) => {
  const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, KX = Math.cos((Z.y1 - Z.dy * Z.ny / 2) * Math.PI / 180) * 111.2;
  const { nx, ny } = Z, b = atob(Z.z), z = new Float32Array(nx * ny); for (let i = 0; i < z.length; i++) z[i] = (b.charCodeAt(i) / 255) ** 2 * Z.zm;
  for (let k = 0; k < 2; k++) { const u = z.slice(); for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i; z[q] = (u[q] * 4 + u[q - 1] * 2 + u[q + 1] * 2 + u[q - nx] * 2 + u[q + nx] * 2 + u[q - nx - 1] + u[q - nx + 1] + u[q + nx - 1] + u[q + nx + 1]) / 16; } }
  const F = o.fin || 6, W = (nx - 1) * F, H = (ny - 1) * F; let g = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i / F, y = j / F, a = x | 0, c = y | 0, u = x - a, v = y - c, q = c * nx + a; g[j * W + i] = mix(mix(z[q], z[q + 1], u), mix(z[q + nx], z[q + nx + 1], u), v); }
  for (let k = 0; k < 4; k++) { const u = new Float32Array(g), v = k < 2 ? 2 : 1; for (let j = v; j < H - v; j++) for (let i = v; i < W - v; i++) { const q = j * W + i; g[q] = (u[q] * 2 + u[q - v] + u[q + v] + u[q - v * W] + u[q + v * W]) / 6; } }
  const teinte = (p, k) => { let i = 0; while (i < p.length - 2 && k > p[i + 1][0]) i++; const f = borne((k - p[i][0]) / (p[i + 1][0] - p[i][0])); return [1, 2, 3].map(q => mix(p[i][q], p[i + 1][q], f)); }, P = Object.values(o.palettes), pasM = Z.dx * KX * 1000 / F;
  const T = P.map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }), G = T.map(c => c.getContext('2d')), I = G.map(x => x.createImageData(W, H));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const q = j * W + i, dx = (g[j * W + Math.min(W - 1, i + 1)] - g[j * W + Math.max(0, i - 1)]) / (2 * pasM) * o.ex, dy = (g[Math.min(H - 1, j + 1) * W + i] - g[Math.max(0, j - 1) * W + i]) / (2 * pasM) * o.ex, l = 1 / Math.hypot(dx, dy, 1), s = borne((dx * .55 + dy * .55 + .63) * l), e = borne((g[q] - o.bas) / (o.haut - o.bas)), bord = Math.min(i, j, W - i, H - j) / (F * (o.bord || 13)), k = q * 4;
    P.forEach((p, n) => { const c = teinte(p.teintes, e), f = mix(p.ombre, p.lumiere, s), D = I[n].data; for (let m = 0; m < 3; m++) D[k + m] = Math.min(255, c[m] * f); D[k + 3] = 255 * borne(bord); });
  }
  G.forEach((x, n) => x.putImageData(I[n], 0, 0)); return T;
};
RELIEF.NUIT = { teintes: [[0, 17, 25, 72], [.35, 32, 42, 106], [1, 84, 92, 178]], ombre: .18, lumiere: 1.95 };
RELIEF.JOUR = { teintes: [[0, 246, 236, 214], [.18, 226, 232, 200], [.45, 196, 214, 190], [.75, 190, 190, 220], [1, 236, 234, 246]], ombre: .5, lumiere: 1.2 };
RELIEF.PALE = { teintes: [[0, 250, 245, 233], [.18, 238, 242, 224], [.45, 217, 229, 213], [.75, 212, 212, 232], [1, 242, 240, 249]], ombre: .72, lumiere: 1.1 };
