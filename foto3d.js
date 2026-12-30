// Фото на 3D-обличчі: точки з фото маски = точки живого обличчя, між ними трикутники. Довкола обличчя ще два кільця, щоб вуха, роги й корона не обрізались.
import { V, F } from './sitka.js?v=10';
const N = 468, OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109], KIL = [1.45, 2.7], M = OVAL.length;
const GUBY = new Set([78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95]);
const TRY = [], ROT = []; for (let i = 0; i < F.length; i += 3) (GUBY.has(F[i]) && GUBY.has(F[i + 1]) && GUBY.has(F[i + 2]) ? ROT : TRY).push(F[i], F[i + 1], F[i + 2]);
const KRAI = []; for (let k = 0; k < KIL.length; k++) for (let i = 0; i < M; i++) { const n = (i + 1) % M, a = k ? N + (k - 1) * M + i : OVAL[i], b = k ? N + (k - 1) * M + n : OVAL[n], c = N + k * M + i, d = N + k * M + n; KRAI.push(a, c, b, b, c, d); }
const VS = N + M * KIL.length, SIDX = new Uint16Array([...KRAI, ...TRY, ...ROT]);
// кільця: ті самі промені від середини обличчя і на фото, і на людині
function kiltsia(P, z) { let cx = 0, cy = 0; for (const i of OVAL) { cx += P[i * 3]; cy += P[i * 3 + 1]; } cx /= M; cy /= M; KIL.forEach((k, r) => OVAL.forEach((o, i) => { const j = (N + r * M + i) * 3; P[j] = cx + (P[o * 3] - cx) * k; P[j + 1] = cy + (P[o * 3 + 1] - cy) * k; P[j + 2] = P[o * 3 + 2] + z * (k - 1) * .25; })); return P; }

let g, c, pr, U = {}, B = {};
function gl() {
  if (g) return; c = document.createElement('canvas'); c.width = c.height = 840; g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!g) throw Error('webgl2');
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); g.attachShader(pr, o); }; pr = g.createProgram();
  sh(g.VERTEX_SHADER, `#version 300 es
in vec3 p;in vec2 u;in vec3 n;out vec2 q;out vec3 m;void main(){q=u;m=n;gl_Position=vec4(p,1.);}`);
  sh(g.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec2 q;in vec3 m;uniform sampler2D T;out vec4 o;void main(){if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)discard;vec4 c=texture(T,q);if(c.a<.04)discard;vec3 n=normalize(m);float l=dot(n,normalize(vec3(-.35,.5,.8)));float s=.72+.36*clamp(l,0.,1.);vec3 b=c.rgb*s+c.a*.10*pow(clamp(l,0.,1.),14.);o=vec4(b,c.a);}`);
  g.linkProgram(pr); g.useProgram(pr); for (const [k, n] of [['p', 3], ['u', 2], ['n', 3]]) { const l = g.getAttribLocation(pr, k); B[k] = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, B[k]); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0); }
  B.i = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, B.i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, SIDX, g.STATIC_DRAW); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
}
function tekstura(k) { gl(); const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }

// v: вирізане фото { k, a0, b0, w, h }, lm: 468 точок на фото (0…1) або null, коли обличчя на фото не знайшлось
export function naSitku(v, lm, rozmir = 100, lysheOblychchia = false) {
  const { k } = v, P = new Float32Array(VS * 3); let rotVidkr = false;
  if (lm) for (let i = 0; i < N; i++) { P[i * 3] = lm[i].x * k.width; P[i * 3 + 1] = lm[i].y * k.height; }
  else { const m = Math.min(v.w / 18.5, v.h / 24.5), cx = v.a0 + v.w / 2, bot = v.b0 + v.h; for (let i = 0; i < N; i++) { P[i * 3] = cx + V[i * 3] * m; P[i * 3 + 1] = bot - v.h * .02 - (V[i * 3 + 1] + 9.4) * m; } }
  if (rozmir !== 100) { let cx = 0, cy = 0; for (const i of OVAL) { cx += P[i * 3] / M; cy += P[i * 3 + 1] / M; } for (let i = 0; i < N; i++) { P[i * 3] = cx + (P[i * 3] - cx) * 100 / rozmir; P[i * 3 + 1] = cy + (P[i * 3 + 1] - cy) * 100 / rozmir; } }
  kiltsia(P, 0); const uv = new Float32Array(VS * 2); for (let i = 0; i < VS; i++) { uv[i * 2] = P[i * 3] / k.width; uv[i * 2 + 1] = P[i * 3 + 1] / k.height; }
  if (lm) { const D = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1]); rotVidkr = D(13, 14) / D(78, 308) > .09; }
  // знайшли обличчя, рот на фото закритий: між губами лишаємо отвір, крізь нього видно справжній рот. Краї: з прозорим тлом малюємо все, зі строкатим лише обличчя
  const od = lysheOblychchia ? KRAI.length : 0; return { uv, t: tekstura(k), od, n: KRAI.length + TRY.length + (lm && !rotVidkr ? 0 : ROT.length) - od };
}
export function zabuty(m) { if (g && m) g.deleteTexture(m.t); }

const P = new Float32Array(VS * 3), n = new Float32Array(VS * 3), p = new Float32Array(VS * 3);
// t3: Float32Array 468×3 у пікселях екрана (z до камери від'ємна), f: обличчя з Oblychchia
export function maliuvaty3d(x, m, t3, s, W, H) {
  gl(); P.set(t3.subarray(0, N * 3)); kiltsia(P, s * 1.6); let cx = 0, cy = 0; for (const i of OVAL) { cx += P[i * 3] / M; cy += P[i * 3 + 1] / M; } const r = s * 1.75;
  n.fill(0); for (let i = 0; i < SIDX.length; i += 3) { const a = SIDX[i] * 3, b = SIDX[i + 1] * 3, d = SIDX[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2]; let A = uy * vz - uz * vy, C = uz * vx - ux * vz, E = ux * vy - uy * vx; if (E > 0) { A = -A; C = -C; E = -E; } for (const q of [a, b, d]) { n[q] += A; n[q + 1] -= C; n[q + 2] -= E; } }
  for (let i = 0; i < VS; i++) { p[i * 3] = (P[i * 3] - cx) / r; p[i * 3 + 1] = -(P[i * 3 + 1] - cy) / r; p[i * 3 + 2] = Math.max(-.99, Math.min(.99, P[i * 3 + 2] / r / 2.2)); }
  g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.bindTexture(g.TEXTURE_2D, m.t);
  for (const [k, d] of [['p', p], ['u', m.uv], ['n', n]]) { g.bindBuffer(g.ARRAY_BUFFER, B[k]); g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW); }
  g.drawElements(g.TRIANGLES, m.n, g.UNSIGNED_SHORT, m.od * 2); x.imageSmoothingQuality = 'high'; x.drawImage(c, cx - r, cy - r, r * 2, r * 2);
}
