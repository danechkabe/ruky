// Сіра 3D-голова (ICT-FaceKit, MIT): стоїть на місці справжньої голови й повторює її міміку. Рухи названі так само, як у стеження за обличчям.
const VS = `#version 300 es
in vec3 p;in vec3 n;in float t;in float v;in vec2 e;uniform mat3 R;uniform vec4 S;out vec3 N;out float T,Vy;out vec2 E;
void main(){vec3 q=R*p;N=R*n;T=t;Vy=v;E=e;gl_Position=vec4(q.x*S.x+S.y,q.y*S.x+S.z,-q.z*S.x*.45,1.);}`;
const FS = `#version 300 es
precision highp float;in vec3 N;in float T,Vy;in vec2 E;uniform vec3 C;out vec4 o;
float sv(vec3 n,vec3 l,float w){return max(0.,(dot(n,normalize(l))+w)/(1.+w));}
void main(){vec3 n=normalize(N);float a=T*T;float gl=.0;
if(Vy>1.5){float d=length(E)*.916;a=mix(.012,.12,smoothstep(.25,.28,d));a=mix(a,.05,smoothstep(.5,.56,d));a=mix(a,.62,smoothstep(.56,.6,d));gl=.9;}
float k=sv(n,vec3(-.6,.62,.72),.12)*1.3+sv(n,vec3(.75,.05,.6),.3)*.3+.1;float r=pow(1.-max(0.,n.z),3.)*max(0.,n.y*.4+.6)*.5;
vec3 h=normalize(vec3(-.6,.62,.72)+vec3(0,0,1));float b=pow(max(0.,dot(n,h)),Vy>1.5?160.:26.)*(Vy>1.5?gl:Vy>.5?.10:.07);
vec3 c=a*C*k+r*vec3(.55,.62,.8)*(Vy>.5?.0:.5)+b;o=vec4(pow(c,vec3(1./2.2)),1.);}`;
let g, c, U, D, B = {}, V, NR, PZ, ZR;
export async function zavantazhyty() {
  if (D) return; const b = await (await fetch('holova/holova.bin?v=10')).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, P = new Int16Array(b, o + h.p, h.v * 3);
  PZ = Float32Array.from(P, a => a / 1000); const f = {}; for (const [k, m, s, i, d] of h.formy) f[k] = { i: new Uint16Array(b, o + i, m), d: new Int8Array(b, o + d, m * 3), s: s / 127 };
  c = document.createElement('canvas'); c.width = c.height = 900; g = c.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true }); const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); g.attachShader(pr, q); }
  g.linkProgram(pr); g.useProgram(pr); U = { R: g.getUniformLocation(pr, 'R'), S: g.getUniformLocation(pr, 'S'), C: g.getUniformLocation(pr, 'C') };
  const at = (k, m, d, ty = g.FLOAT, no = false) => { const l = g.getAttribLocation(pr, k); B[k] = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, B[k]); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, m, ty, no, 0, 0); };
  V = new Float32Array(PZ); NR = new Float32Array(h.v * 3); ZR = new Float32Array(h.v * 2); const vy = new Uint8Array(b, o + h.vyd, h.v), ochi = []; vy.forEach((q, i) => { if (q === 2) ochi.push(i); });
  at('p', 3, V); at('n', 3, NR); at('t', 1, new Uint8Array(b, o + h.ton, h.v), g.UNSIGNED_BYTE, true); at('v', 1, vy, g.UNSIGNED_BYTE); at('e', 2, ZR); const T = new Uint16Array(b, o + h.i, h.t * 3); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, T, g.STATIC_DRAW); g.enable(g.DEPTH_TEST); D = { h, f, T, ochi };
}
const odyn = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); }, vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function maliuvatyHolovu(x, ob, kolir = [1, 1, 1]) {
  if (!D || !ob.p3) return; const W = ob.formy, f = ob.v; V.set(PZ);
  const dod = (k, a) => { const q = D.f[k]; if (!q || a < .012) return; const s = q.s * Math.min(1.15, a), I = q.i, d = q.d; for (let j = 0, m = I.length; j < m; j++) { const i = I[j] * 3; V[i] += d[j * 3] * s; V[i + 1] += d[j * 3 + 1] * s; V[i + 2] += d[j * 3 + 2] * s; } };
  const j = W.jawOpen || 0; for (const k in W) if (k !== 'mouthClose') dod(k, W[k]); dod('tongueLow', Math.min(.95, j * 1.6)); dod('mouthClose', Math.min(W.mouthClose || 0, j)); dod('seal', Math.max(0, Math.min(1, (.1 - j) / .08)) * .6);
  const T = D.T; NR.fill(0); for (let i = 0; i < T.length; i += 3) { const a = T[i] * 3, b = T[i + 1] * 3, d = T[i + 2] * 3, ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[d] - V[a], vy = V[d + 1] - V[a + 1], vz = V[d + 2] - V[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; NR[a] += X; NR[a + 1] += Y; NR[a + 2] += Z; NR[b] += X; NR[b + 1] += Y; NR[b + 2] += Z; NR[d] += X; NR[d + 1] += Y; NR[d + 2] += Z; }
  for (const i of D.ochi) { ZR[i * 2] = PZ[i * 3] - Math.sign(PZ[i * 3]) * 3.148 - f.zx * .75; ZR[i * 2 + 1] = PZ[i * 3 + 1] - 3.49 + f.zy * .5; }
  // поза: осі голови просто з точок обличчя на екрані (y угору, z до глядача)
  const t = i => [ob.p3[i * 3], -ob.p3[i * 3 + 1], -ob.p3[i * 3 + 2]], mi = (a, b) => a.map((q, i) => q - b[i]); let a = t(234), b = t(454); if (a[0] > b[0]) [a, b] = [b, a]; const dx = mi(b, a), ex = odyn(dx), up = mi(t(10), t(152)), k = ex[0] * up[0] + ex[1] * up[1] + ex[2] * up[2], ey = odyn(up.map((q, i) => q - ex[i] * k)), ez = vek(ex, ey), s = Math.hypot(...dx) / 15.32 * 1.13;
  // перенісся й очі: точки 33 і 263 на голові мають бути на висоті очей
  const o1 = t(33), o2 = t(263), m = o1.map((q, i) => (q + o2[i]) / 2), R = [...ex, ...ey, ...ez], c0 = [0, 3.5, 8.8], w = [0, 1, 2].map(i => ex[i] * c0[0] + ey[i] * c0[1] + ez[i] * c0[2]), px = m[0] - w[0] * s, py = m[1] - w[1] * s, r = s * 17;
  g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniformMatrix3fv(U.R, false, R); g.uniform4f(U.S, s / r, 0, 0, 0); g.uniform3f(U.C, ...kolir);
  for (const [q, d] of [['p', V], ['n', NR], ['e', ZR]]) { g.bindBuffer(g.ARRAY_BUFFER, B[q]); g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW); } g.drawElements(g.TRIANGLES, T.length, g.UNSIGNED_SHORT, 0);
  x.imageSmoothingQuality = 'high'; x.drawImage(c, px - r, -py - r, r * 2, r * 2);
}
