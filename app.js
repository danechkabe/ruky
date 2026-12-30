import { Kartynka, SHARIV } from './kartynka.js?v=10';
import { Ruky } from './ruky.js?v=10';
import * as Z from './zvuk.js?v=10';
import { Oblychchia, VBUDOVANI, maskaZFoto, maliuvaty } from './masky.js?v=10';

const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search);
const FARBY = ['#ffd678', '#96ebff', '#ffbeaa', '#beffbe', '#ffaae6', '#c4b5ff'];
const TIPS = [4, 8, 12, 16, 20], KIST = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const ekran = $('ekran'), x = ekran.getContext('2d', { alpha: false }), video = document.createElement('video');
video.playsInline = true; video.muted = true;
let K, lm, W = 720, H = 1280, U = 720, ruky = new Ruky(), R = [], zaraz = 0, ef = 0, vert = false, bik = 'user', ide = false, kadrT = -1, dtS = .016;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ───────── струни ─────────
let struny = [], zhyva = null, kol = 0;
function forma(s, t) { // точки струни з коливанням
  const { a, b } = s, L = dist(a, b) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, o = [];
  if (s.hold) { const h = s.hold; return [a, h, b]; }
  const N = 40; let h = s.hits.filter(q => t - q.t < 2600); s.hits = h;
  for (let i = 0; i <= N; i++) {
    const u = i / N; let y = 0;
    for (const q of h) { const d = (t - q.t) / 1000; for (let m = 1; m < 5; m++) y += q.A * Math.exp(-d * (2.4 + (m - 1) * 2.2)) * Math.sin(m * Math.PI * q.u) / m ** 1.5 * Math.sin(m * Math.PI * u) * Math.cos(39 * m ** .93 * d); }
    if (s.trem) y += s.trem * Math.sin(Math.PI * u) * Math.sin(t * .07);
    o.push([a[0] + (b[0] - a[0]) * u + nx * y, a[1] + (b[1] - a[1]) * u + ny * y]);
  }
  return o;
}
function malStrunu(s, t, al = 1) {
  const p = forma(s, t), en = Math.min(1, s.hits.reduce((e, q) => e + Math.exp(-(t - q.t) / 260), s.hold || s.trem ? .5 : 0));
  x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = s.c;
  for (const [w, a] of [[.05, .1], [.026, .2], [.012, .45]]) { x.globalAlpha = al * a * (1 + en); x.lineWidth = U * w * (1 + en * .5); liniia(p); }
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = al; x.strokeStyle = '#fff'; x.lineWidth = U * .0045 * (1 + en * .5); liniia(p);
  x.fillStyle = s.c; for (const q of [s.a, s.b]) krug(q, U * .011); x.restore();
}
function liniia(p) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); }
function krug(p, r) { x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); }
const dovh = s => clamp((dist(s.a, s.b) / U - .18) / 1.25, 0, 1), pan = p => p[0] / W * 2 - 1;
function peretyn(a, b, p, q) { const rx = b[0] - a[0], ry = b[1] - a[1], wx = q[0] - p[0], wy = q[1] - p[1], d = rx * wy - ry * wx; if (Math.abs(d) < 1e-6) return; const ex = p[0] - a[0], ey = p[1] - a[1], t = (ex * wy - ey * wx) / d, u = (ex * ry - ey * rx) / d; return t >= 0 && t <= 1 && u >= .02 && u <= .98 ? u : undefined; }
function doStruny(p, s) { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], u = clamp(((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [Math.hypot(p[0] - s.a[0] - u * dx, p[1] - s.a[1] - u * dy), u]; }
function brenk(s, u, A, sign, v, t) { s.hits.push({ t, u, A: A * sign }); if (s.hits.length > 6) s.hits.shift(); s.tt = t; Z.shchyp(s.n, v, pan([mix(s.a[0], s.b[0], u)])); }
const STRUNA = {
  nazva: 'СТРУНА', pid: 'Зведи великий і вказівний на обох руках, розтягни в боки й відпусти. Тоді грай пальцями', skyn() { struny = []; zhyva = null; Z.natyah(null); },
  novyi(t) { // щойно прийшов новий кадр із руками
    // схопити й відтягнути ту, що вже висить
    for (const r of R) {
      if (r.pinch && !r.pull && !r.was && !zhyva) { let best; for (const s of struny) { const [d, u] = doStruny(r.tip, s); if (!s.hold && d < U * .05 && u > .08 && u < .92 && (!best || d < best.d)) best = { d, u, s }; } if (best) { r.pull = best.s; r.pu = best.u; } }
      if (r.pull) { if (r.pinch && struny.includes(r.pull)) { r.pull.hold = r.tip; r.pull.tt = t; } else pusty(r, t); }
      r.was = r.pinch;
    }
    const vilni = R.filter(r => r.pinch && !r.pull);
    if (vilni.length === 2) {
      const [a, b] = vilni;
      if (!zhyva && t - Math.max(a.pinchT, b.pinchT) > 60) zhyva = { a: a.tip, b: b.tip, c: FARBY[kol++ % 6], hits: [], n: 60, trem: 0, r: [a, b] };
      if (zhyva) { zhyva.a = a.tip; zhyva.b = b.tip; const d = dovh(zhyva); zhyva.n = Z.nota(d); zhyva.trem = U * (.002 + .005 * d); Z.natyah(zhyva.n, .4 + d); }
    } else if (zhyva) {
      const s = zhyva; zhyva = null; Z.natyah(null);
      if (dist(s.a, s.b) > U * .2) { s.trem = 0; s.r = null; struny.push(s); if (struny.length > 7) struny.shift(); brenk(s, .5, U * .035, 1, .7, t); zrobleno(); }
    }
    for (const r of R) if (r.svizha && !r.pinch) for (const s of struny) {
      if (s.hold || t - (s.tt || 0) < 130) continue; let best;
      for (const i of TIPS) { const u = peretyn(r.prev[i], r.p[i], s.a, s.b); if (u === undefined) continue; const v = Math.hypot(...r.v[i]) / U; if (v > .32 && (!best || v > best.v)) best = { u, v, i }; }
      if (best) { const nx = -(s.b[1] - s.a[1]), ny = s.b[0] - s.a[0]; brenk(s, best.u, U * Math.min(.045, .012 + best.v * .008), Math.sign(r.v[best.i][0] * nx + r.v[best.i][1] * ny) || 1, clamp(.25 + best.v / 6, 0, 1), t); iskry(r.p[best.i], s.c, 14, best.v); }
    }
  },
  mal(t) { struny = struny.filter(s => t - s.tt < 40000); for (const s of struny) malStrunu(s, t, clamp((40000 - t + s.tt) / 1500, 0, 1)); if (zhyva) malStrunu(zhyva, t); tochky(.5); }
};
function pusty(r, t) { const s = r.pull; r.pull = null; if (!s?.hold) return; const [d] = doStruny(s.hold, s), nx = -(s.b[1] - s.a[1]), ny = s.b[0] - s.a[0], z = Math.sign((s.hold[0] - s.a[0]) * nx + (s.hold[1] - s.a[1]) * ny) || 1, h = s.hold; s.hold = null; brenk(s, clamp(r.pu, .15, .85), Math.min(U * .1, d * .6), z, clamp(.4 + d / U * 2, 0, 1), t); iskry(h, s.c, 26, 2 + d / U * 6); }

// ───────── решта ефектів ─────────
const VIKNO = {
  nazva: 'ВІКНО', pid: 'Склади з пальців рамку: великі й вказівні обох рук. Зведи й розведи, буде новий світ', skyn() { this.a = 0; this.st = (this.st ?? -1) + 1; this.zak = true; },
  kadr() {
    const d = R.length === 2; let S = 0;
    if (d) { let q = [R[0].p[8], R[1].p[8], R[1].p[4], R[0].p[4]]; const c = [0, 1].map(i => q.reduce((s, p) => s + p[i], 0) / 4); q = q.map(p => [...p]).sort((m, n) => Math.atan2(m[1] - c[1], m[0] - c[0]) - Math.atan2(n[1] - c[1], n[0] - c[0])); this.q = q.flat(); for (let i = 0, j = 3; i < 4; j = i++) S += q[j][0] * q[i][1] - q[i][0] * q[j][1]; S = Math.abs(S / 2) / U / U; }
    if (S > .035 && this.zak) { this.zak = false; if (this.bulo) this.st = (this.st + 1) % 6; this.bulo = true; Z.akord(this.st); zrobleno(); }
    if (S < .016) this.zak = true;
    this.a = mix(this.a, d && S > .004 ? 1 : 0, 1 - Math.exp(-dtS * 16)); return { mode: 1, Q: this.q, styl: this.st % 6, winA: this.a > .02 ? this.a : 0 };
  }, mal() { if (R.length < 2) tochky(.6); else { x.fillStyle = '#fff'; for (const r of R) for (const i of [4, 8]) krug(r.p[i], U * .01); } }
};
const CHAS = {
  nazva: 'ЧАС', pid: 'Порухайся. Тоді зведи пальці щипком на обох руках і зближуй їх: час піде назад', skyn() { this.d = 0; this.d0 = null; this.tk = 0; },
  novyi() {
    const p = R.filter(r => r.pinch);
    if (p.length === 2) { const D = dist(p[0].tip, p[1].tip); if (this.d0 == null) { this.d0 = Math.max(D, U * .3); this.b = this.d; } else if (D > this.d0) this.d0 = D; this.c = clamp((this.d0 - D) / (this.d0 - U * .08), 0, 1) * (K.cnt - 1); if (this.c > SHARIV * .3) zrobleno(); }
    else { this.d0 = null; this.c = 0; }
  }, stii() { return this.d0 != null || this.d > .5; },
  kadr() { this.d = mix(this.d, this.c || 0, 1 - Math.exp(-dtS * (this.d0 == null ? 5 : 22))); const k = Math.round(this.d / 3); if (k !== this.tk) { this.tk = k; Z.tik(1 - this.d / SHARIV); } return { mode: 2, delay: this.d }; },
  mal() { tochky(this.d0 == null ? .6 : 1); const w = W * .5, y = H * .68, q = 1 - this.d / (SHARIV - 1); if (this.d > .3) { x.fillStyle = '#ffffff55'; x.fillRect((W - w) / 2, y, w, U * .006); x.fillStyle = '#ffe24a'; x.fillRect((W - w) / 2, y, w * q, U * .006); krug([(W - w) / 2 + w * q, y + U * .003], U * .014); } }
};
const SVITLO = {
  nazva: 'СВІТЛО', pid: 'Зведи великий і вказівний та малюй у повітрі', skyn() { this.l = []; },
  novyi(t) { for (const r of R) { if (r.pinch) { if (!r.per || !this.l.includes(r.per)) { r.per = { c: FARBY[kol++ % 6], p: [] }; this.l.push(r.per); } const z = r.per.p.at(-1); if (!z || dist(z, r.tip) > U * .006) r.per.p.push([...r.tip, t]); if (r.per.p.length > 30) zrobleno(); } else r.per = null; } },
  kadr: () => ({ dim: .38 }),
  mal(t) {
    const Zh = 9000; x.save(); x.lineCap = x.lineJoin = 'round';
    for (const l of this.l) { while (l.p.length && t - l.p[0][2] > Zh) l.p.shift(); if (l.p.length < 2) continue; const g = new Path2D(), p = l.p; g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p.at(-1)[0], p.at(-1)[1]); const f = clamp((Zh - t + p.at(-1)[2]) / 1200, 0, 1); x.globalCompositeOperation = 'lighter'; x.strokeStyle = l.c; for (const [w, a] of [[.07, .1], [.036, .22], [.018, .6]]) { x.lineWidth = U * w; x.globalAlpha = a * f; x.stroke(g); } x.strokeStyle = '#fff'; x.globalAlpha = f; x.lineWidth = U * .007; x.stroke(g); }
    x.restore(); this.l = this.l.filter(l => l.p.length || R.some(r => r.per === l)); tochky(.45);
  }
};
const LINZA = {
  nazva: 'КРАПЛЯ', pid: 'Тримай краплю скла між вказівними й розтягуй її', skyn() { this.r = 0; this.c = [W / 2, H / 2]; this.vr = 0; },
  kadr() {
    let r = 0, c = this.c; if (R.length === 2) { const a = R[0].p[8], b = R[1].p[8]; c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; r = dist(a, b) / 2 * .94; if (r > U * .2) zrobleno(); } else if (R[0]) { const a = R[0].p[4], b = R[0].p[8]; c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; r = dist(a, b) / 2; }
    this.vr += ((r - this.r) * 320 - this.vr * 20) * Math.min(dtS, .03); this.r = Math.max(0, this.r + this.vr * Math.min(dtS, .03)); const k = 1 - Math.exp(-dtS * 28); this.c = r && this.r < 4 ? c : [mix(this.c[0], c[0], k), mix(this.c[1], c[1], k)]; return { mode: 4, lenC: this.c, lenR: this.r };
  }, mal() { if (this.r < U * .03) tochky(.6); }
};
const LUNA = {
  nazva: 'ЛУНА', pid: 'Рухайся й танцюй: біля рук теперішнє, далі від них минуле', skyn() { },
  kadr() { const h = R.map(r => r.palm); if (h.length) zrobleno(4000); return { mode: 5, hn: h.length, hands: [...(h[0] || [0, 0]), ...(h[1] || h[0] || [0, 0])] }; }, mal() { }
};
const ISKRY = {
  nazva: 'РІЙ', pid: 'Долоні тягнуть світлячків до себе. Стисни пальці, збери жменю й відпусти',
  skyn() { this.p ||= Array.from({ length: 520 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, u: 0, v: 0, c: i % 6, m: .6 + Math.random() })); },
  novyi() { for (const r of R) { if (r.bulo && !r.pinch) { for (const q of this.p) { const dx = q.x - r.tip[0], dy = q.y - r.tip[1], d = Math.hypot(dx, dy); if (d < U * .4) { const s = U * (1.2 + Math.random() * 2.4) * (1 - d / U / .4); q.u += dx / (d + 1) * s; q.v += dy / (d + 1) * s; } } Z.akord(kol++); zrobleno(); } r.bulo = r.pinch; } },
  kadr: () => ({ dim: .32 }),
  mal(t) {
    const dt = Math.min(dtS, .033); x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; const P = FARBY.map(() => new Path2D());
    for (const q of this.p) {
      for (const r of R) { const c = r.pinch ? r.tip : r.palm, dx = c[0] - q.x, dy = c[1] - q.y, d = Math.hypot(dx, dy) + U * .05, s = (r.pinch ? 5.5 : 1.5) * U * U / d * q.m; q.u += (dx / d * s - dy / d * s * .55) * dt; q.v += (dy / d * s + dx / d * s * .55) * dt; }
      q.u += Math.sin(q.y / U * 5 + t * .0006 + q.c) * U * .25 * dt; q.v += Math.cos(q.x / U * 5 + t * .0005) * U * .25 * dt; const f = Math.exp(-dt * 1.7); q.u *= f; q.v *= f; const s = Math.hypot(q.u, q.v), mx = U * 2.4; if (s > mx) { q.u *= mx / s; q.v *= mx / s; }
      q.x += q.u * dt; q.y += q.v * dt; if (q.x < -20) q.x = W + 20; if (q.x > W + 20) q.x = -20; if (q.y < -20) q.y = H + 20; if (q.y > H + 20) q.y = -20;
      P[q.c].moveTo(q.x, q.y); P[q.c].lineTo(q.x - q.u * .03 + .5, q.y - q.v * .03);
    }
    P.forEach((p, i) => { x.strokeStyle = FARBY[i]; x.globalAlpha = .28; x.lineWidth = U * .015; x.stroke(p); x.globalAlpha = 1; x.lineWidth = U * .0055; x.stroke(p); }); x.restore();
  }
};
const TOCHKY = {
  nazva: 'ТОЧКИ', pid: 'Так тебе бачить компʼютер: 21 точка на кожній руці', skyn() { }, kadr: () => ({ dim: .55 }),
  mal() { tochky(1.6); x.font = `500 ${U * .026}px Teksty`; x.textBaseline = 'middle'; for (const r of R) { zrobleno(3500); for (const i of [4, 8]) { const p = r.p[i], z = p[0] < W * .85; x.fillStyle = '#fff'; x.textAlign = z ? 'left' : 'right'; x.fillText(`${Math.round(p[0] / W * 100)} : ${Math.round(p[1] / H * 100)}`, p[0] + (z ? 1 : -1) * U * .022, p[1]); } } if (R.length === 2) { const a = R[0].p[8], b = R[1].p[8]; x.strokeStyle = '#ffe24a'; x.lineWidth = U * .003; x.setLineDash([U * .012, U * .012]); liniia([a, b]); x.setLineDash([]); x.fillStyle = '#ffe24a'; x.textAlign = 'center'; x.fillText(`${(dist(a, b) / ((R[0].size + R[1].size) / 2)).toFixed(1)} долоні`, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - U * .03); } }
};
// ───────── маски: обличчя рахуємо лише тоді, коли вибрано маску ─────────
let lf = null; const obl = new Oblychchia();
const maska = m => ({ nazva: m.nazva, maska: m, pid: 'Говори, моргай, піднімай брови. Клацни, і буде інша маска', skyn() { m.hotuy?.().catch(e => console.warn('голова', e)); obl.t = -1e9; obl.vid = 0; }, stii: () => false, kadr: () => ({}), mal(t) { if (maliuvaty(x, m, obl, t, dtS)) zrobleno(5000); } });
const EF = [STRUNA, ...VBUDOVANI.map(maska), VIKNO, CHAS, SVITLO, LINZA, LUNA, ISKRY, TOCHKY];
// папка «Маски» на Mac: її бачить лише локальна адреса, у відкритий сайт фото не йдуть
const LOK = ['127.0.0.1', 'localhost'].includes(location.hostname), PAPKA = new Map();
let lfF; async function tochkyFoto(k) { // обличчя на фото маски шукаємо окремо, щоб не збивати стеження за людиною
  lfF ||= (async () => { const { FaceLandmarker } = await import('./mp/vision_bundle.mjs'); return FaceLandmarker.createFromOptions({ wasmLoaderPath: new URL('mp/vision_wasm_internal.js', location.href).href, wasmBinaryPath: new URL('mp/vision_wasm_internal.wasm', location.href).href }, { baseOptions: { modelAssetPath: 'mp/face_landmarker.task', delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 1, minFaceDetectionConfidence: .4, minFacePresenceConfidence: .4 }); })();
  // дрібне обличчя на великому фото: дивимось і ближче, частинами
  const D = await lfF, w = k.width, h = k.height, c = document.createElement('canvas'), y = c.getContext('2d'); c.width = c.height = 640; const Z = [];
  for (const [m, xs, ys] of [[1.15, [.5], [.5]], [.8, [.5], [.35, .6]], [.6, [.5, .3, .7], [.3, .5, .7]], [.42, [.5, .3, .7], [.25, .45, .65]]]) for (const b of ys) for (const a of xs) {
    const q = Math.max(w, h) * m, x0 = w * a - q / 2, y0 = h * b - q / 2; y.fillStyle = '#9aa0a6'; y.fillRect(0, 0, 640, 640); y.drawImage(k, -x0 * 640 / q, -y0 * 640 / q, w * 640 / q, h * 640 / q);
    const p = D.detect(c).faceLandmarks?.[0]; if (!p) continue;
    const o = p.map(e => ({ x: (x0 + e.x * q) / w, y: (y0 + e.y * q) / h, z: e.z })), X = i => o[i].x * w, Y = i => o[i].y * h, s = Math.hypot(X(234) - X(454), Y(234) - Y(454)), v = Math.hypot(X(10) - X(152), Y(10) - Y(152)), nah = Math.abs(Math.atan2(Y(263) - Y(33), X(263) - X(33)));
    if (nah < .7 && v > s * .75) Z.push({ o, s, x: X(1), y: Y(1), rivno: 1 - Math.min(.9, nah) - Math.min(.5, Math.abs((X(1) - (X(234) + X(454)) / 2) / s)) });
  }
  // справжнє обличчя знаходиться в більшості спроб в одному місці; випадкові збіги (змія на короні) ні
  let naik = null, bal = 0; for (const a of Z) { const g = Z.filter(b => Math.hypot(a.x - b.x, a.y - b.y) < a.s * .25 && Math.abs(a.s - b.s) < a.s * .3).length, z = (g + a.rivno) * Math.sqrt(a.s); if (z > bal) { bal = z; naik = a; } }
  if (window.T) (T.poshuk ||= []).push(Z.map(a => [a.x / w, a.y / h, a.s / w, a.rivno].map(e => +e.toFixed(2)).join(' ')));
  return naik?.o || null;
}
// пульт (pult.html): раз на 0,3 с кажемо, що ввімкнено, і забираємо вибір
let cmdN = null; async function pult() {
  try { const o = await (await fetch('/zvit', { method: 'POST', headers: { 'X-Ruky': '1' }, body: JSON.stringify({ i: ef, zaraz: EF[ef].nazva, spysok: EF.map(e => ({ nazva: e.nazva, vyd: e.zPapky ? 'papka' : e.maska ? 'maska' : 'ruky', foto: e.url })) }) })).json(); if (cmdN !== null && o.n !== cmdN && EF[o.i] && o.i !== ef) pereidy(o.i); cmdN = o.n; } catch { } setTimeout(pult, 300);
}
async function papka() {
  try {
    const L = await (await fetch('/masky.json', { cache: 'no-store' })).json(), ie = new Set(L.map(o => o.id)); let zmina = false;
    for (const [id] of PAPKA) if (!ie.has(id)) { PAPKA.delete(id); zmina = true; }
    for (const o of L) if (!PAPKA.has(o.id)) { let m = null; try { m = maska(await maskaZFoto(o, tochkyFoto)); m.url = o.url; } catch (e) { console.warn('маска', o.nazva, e); } PAPKA.set(o.id, m); zmina = true; }
    if (zmina) { const teper = EF[ef], bez = EF.filter(e => !e.zPapky), n = L.map(o => PAPKA.get(o.id)).filter(Boolean); n.forEach(e => { e.zPapky = true; }); bez.splice(1 + VBUDOVANI.length, 0, ...n); EF.splice(0, EF.length, ...bez); const i = EF.indexOf(teper); if (i >= 0) ef = i; else pereidy(0); }
  } catch { } setTimeout(papka, 4000);
}


function tochky(s) {
  x.save(); x.lineCap = 'round';
  for (const r of R) {
    x.globalAlpha = Math.min(1, .35 + s * .4); x.strokeStyle = '#ffffff'; x.lineWidth = U * .0022 * (.6 + s); x.beginPath(); for (const [a, b] of KIST) { x.moveTo(...r.p[a]); x.lineTo(...r.p[b]); } x.stroke();
    x.globalAlpha = 1; x.fillStyle = '#ffe24a'; for (const i of s > 1 ? r.p.keys() : TIPS) krug(r.p[i], U * .0065 * (.6 + s * .5));
    if (r.pinch) { x.strokeStyle = '#ffe24a'; x.lineWidth = U * .004; x.beginPath(); x.arc(...r.tip, U * .028, 0, 7); x.stroke(); }
  } x.restore();
}
let chast = [];
function iskry(p, c, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = U * (.1 + Math.random() * .22) * (1 + v * .4); chast.push({ x: p[0], y: p[1], u: Math.cos(a) * s, v: Math.sin(a) * s, t: 1, c }); } if (chast.length > 260) chast.splice(0, chast.length - 260); }
function malChast() { x.save(); x.globalCompositeOperation = 'lighter'; chast = chast.filter(q => (q.t -= dtS * 1.5) > 0); for (const q of chast) { q.v += U * .6 * dtS; q.x += q.u * dtS; q.y += q.v * dtS; x.globalAlpha = q.t; x.fillStyle = q.c; krug([q.x, q.y], U * .005 * (.4 + q.t)); } x.restore(); }

// ───────── назва, що тягнеться разом із руками ─────────
const nap = { w: 0, v: 0, t: 0, slovo: '', het: null };
function malNazvu(t) {
  const h = Math.min(H * .085, U * .17), y = H * (H > W ? .075 : .045); x.save(); x.font = `900 ${h * 1.36}px Tiah, "Arial Narrow", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  if (nap.het && nap.w < .08) { nap.het = null; nap.slovo = EF[ef].nazva; nap.v = 0; }
  const tw = x.measureText(nap.slovo).width || 1, mx = Math.min(W * .84, H > W ? 9999 : W * .6) / tw, D = R.length === 2 ? clamp(dist(R[0].p[8], R[1].p[8]) / U / .95, 0, 1) : .22, cil = nap.het ? 0 : mix(Math.min(1, mx), Math.max(1, Math.min(mx, 4.2)), D);
  const dt = Math.min(dtS, .03); if (nap.het) nap.w = Math.max(0, nap.w - dt * 16 * Math.max(.4, nap.w)); else { nap.v += ((cil - nap.w) * 210 - nap.v * 17) * dt; nap.w = Math.max(.02, nap.w + nap.v * dt); }
  const gr = x.createLinearGradient(0, 0, 0, y + h * 1.7); gr.addColorStop(0, '#0a0d2b99'); gr.addColorStop(1, '#0a0d2b00'); x.fillStyle = gr; x.fillRect(0, 0, W, y + h * 1.7);
  x.translate(W / 2, y + h); x.scale(Math.min(nap.w, mx * 1.05), 1); x.fillStyle = '#ffe24a'; x.fillText(nap.slovo, 0, 0); x.restore();
}
let spal = [];
function malKlats(t) {
  x.save(); for (const r of R) if (r.k.zvedeno && EF[ef] !== TOCHKY) { x.globalAlpha = .8; x.strokeStyle = '#fff'; x.lineWidth = U * .003; x.beginPath(); x.arc((r.p[4][0] + r.p[12][0]) / 2, (r.p[4][1] + r.p[12][1]) / 2, U * .024, 0, 7); x.stroke(); }
  spal = spal.filter(s => t - s.t < 420); for (const s of spal) { const q = (t - s.t) / 420, e = 1 - (1 - q) ** 3; x.globalAlpha = 1 - q; x.strokeStyle = '#ffe24a'; x.lineWidth = U * .008 * (1 - q); x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3; x.moveTo(s.p[0] + Math.cos(a) * U * (.03 + .09 * e), s.p[1] + Math.sin(a) * U * (.03 + .09 * e)); x.lineTo(s.p[0] + Math.cos(a) * U * (.05 + .14 * e), s.p[1] + Math.sin(a) * U * (.05 + .14 * e)); } x.stroke(); } x.restore();
}

// ───────── перемикання ─────────
let zrT = 0, bachyv = {}; try { bachyv = JSON.parse(localStorage.ruky || '{}'); } catch { }
const kliuch = () => EF[ef].maska ? 'maska' : EF[ef].nazva;
function pidkazka() { const p = $('pidkazka'); p.textContent = EF[ef].pid; p.classList.toggle('nema', (bachyv[kliuch()] || 0) > 2); zrT = 0; }
function zrobleno(zatr = 900) { if (zrT) return; zrT = 1; const e = EF[ef], q = kliuch(); setTimeout(() => { if (e !== EF[ef]) return; $('pidkazka').classList.add('nema'); bachyv[q] = (bachyv[q] || 0) + 1; try { localStorage.ruky = JSON.stringify(bachyv); } catch { } }, zatr); }
function pereidy(n, p) {
  Z.natyah(null); for (const r of R) r.pull = r.per = null; ef = (n + EF.length) % EF.length; EF[ef].skyn(); chast = []; nap.het = 1; pidkazka(); Z.klats(); if (p) spal.push({ p: [...p], t: zaraz });
}

// ───────── кадр ─────────
let kadrN = 0;
let svizhyi = false;
if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) { const f = () => { svizhyi = true; video.requestVideoFrameCallback(f); }; video.requestVideoFrameCallback(f); }
function kolo(t) {
  requestAnimationFrame(kolo); if (!ide || video.readyState < 2) return; dtS = Math.min(.1, (t - zaraz) / 1000) || .016; zaraz = t;
  if (svizhyi || (!('requestVideoFrameCallback' in video) && video.currentTime !== kadrT)) {
    if (window.T) T.k = (T.k || 0) + 1; svizhyi = false; kadrT = video.currentTime; if (K.vw !== video.videoWidth || K.vh !== video.videoHeight) { K.vw = video.videoWidth; K.vh = video.videoHeight; K.obriz(K.vw, K.vh); }
    K.kadr(video, t, !EF[ef].stii?.());
    // у масці ділимо кадри: пальці торкаються (зараз клацне) → руки щокадру; рук нема → глянути раз на три; решта часу обличчя щокадру
    const mk = EF[ef].maska && lf, tsia = !mk || R.some(r => r.m.mid < .85), nk = kadrN++, ruk = tsia || nk % (R.length ? 2 : 3) === 0, ob = mk && (!tsia || nk % 2 === 0 || t - obl.t > 90);
    let r; const z0 = performance.now(); if (ruk) try { r = lm.detectForVideo(video, t); } catch (e) { console.warn(e); }
    if (r) { R = ruky.onovyty(t, r.landmarks.map((p, i) => ({ pts: p.map(q => K.naEkran(q.x, q.y)), w: r.worldLandmarks[i] })), U); const s = R.find(q => q.klats); if (s) pereidy(ef + 1, s.p[12]); EF[ef].novyi?.(t); }
    if (ob && EF[ef].maska) { obl.syr = EF[ef].maska.foto; const z1 = performance.now(); try { obl.onovyty(t, lf.detectForVideo(video, t), (a, b) => K.naEkran(a, b), K.mir); } catch (e) { console.warn(e); } if (window.T) (T.chasy ||= []).push([z1 - z0, performance.now() - z1]); }
  }
  K.maliuy(EF[ef].kadr?.(t) || {}); x.drawImage(K.c, 0, 0); if (EF[ef].maska) malNazvu(t); EF[ef].mal(t); malChast(); malKlats(t); if (!EF[ef].maska) malNazvu(t); // голова в масці затуляє назву, а не навпаки
}
function rozmir() {
  const w = innerWidth, h = innerHeight, a = vert ? 9 / 16 : Q.has('dzvinok') ? 16 / 9 : w / h; let cw = Math.min(w, h * a), ch = cw / a; ekran.style.width = cw + 'px'; ekran.style.height = ch + 'px';
  if (zap) return; const mob = matchMedia('(pointer:coarse)').matches, mx = vert ? 1920 : mob ? 1280 : 1600, k = Math.min(mx / Math.max(cw, ch), vert ? 9 : Q.has('dzvinok') ? 1 : devicePixelRatio || 1);
  const nw = Math.round(cw * k / 2) * 2, nh = Math.round(ch * k / 2) * 2; if (nw === W && nh === H && K?.h) return; W = ekran.width = nw; H = ekran.height = nh; U = Math.min(W, H); K.rozmir(W, H); if (K.vw) K.obriz(K.vw, K.vh); R = []; ruky = new Ruky(); struny = []; zhyva = null; if (ISKRY.p) { ISKRY.p = null; } EF[ef].skyn(); ISKRY.skyn();
}
addEventListener('resize', () => ide && rozmir());

// ───────── запуск ─────────
async function modul() {
  const { HandLandmarker } = await import('./mp/vision_bundle.mjs'); const o = d => ({ baseOptions: { modelAssetPath: 'mp/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .35, minHandPresenceConfidence: .35, minTrackingConfidence: .35 });
  const f = { wasmLoaderPath: new URL('mp/vision_wasm_internal.js', location.href).href, wasmBinaryPath: new URL('mp/vision_wasm_internal.wasm', location.href).href };
  try { lm = await HandLandmarker.createFromOptions(f, o(Q.get('cpu') ? 'CPU' : 'GPU')); } catch (e) { console.warn('GPU', e); lm = await HandLandmarker.createFromOptions(f, o('CPU')); }
}
async function modulOb() {
  const { FaceLandmarker } = await import('./mp/vision_bundle.mjs'), o = d => ({ baseOptions: { modelAssetPath: 'mp/face_landmarker.task', delegate: d }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true, minFaceDetectionConfidence: .25, minFacePresenceConfidence: .25, minTrackingConfidence: .25 });
  const f = { wasmLoaderPath: new URL('mp/vision_wasm_internal.js', location.href).href, wasmBinaryPath: new URL('mp/vision_wasm_internal.wasm', location.href).href };
  try { lf = await FaceLandmarker.createFromOptions(f, o(Q.get('cpu') ? 'CPU' : 'GPU')); } catch (e) { console.warn('GPU', e); lf = await FaceLandmarker.createFromOptions(f, o('CPU')); }
}
let gotuie; const pidhotuy = () => gotuie ||= modul().catch(e => { gotuie = null; throw e; }); setTimeout(() => pidhotuy().catch(() => { }), 700);
// лише справжня камера: віртуальна (OBS тощо) у дзвінку показала б сама себе по колу
async function spravzhnia(v) {
  const md = navigator.mediaDevices, virt = n => /virtual|OBS|віртуальн/i.test(n), st = await md.getUserMedia({ audio: false, video: v });
  if (!virt(st.getVideoTracks()[0].label)) return st;
  st.getTracks().forEach(t => t.stop());
  const d = (await md.enumerateDevices()).filter(q => q.kind === 'videoinput' && !virt(q.label)), moia = d.find(q => /facetime|built-in|вбудован/i.test(q.label)) || d[0];
  if (!moia) throw { name: 'nema' };
  const { facingMode, ...r } = v; return md.getUserMedia({ audio: false, video: { ...r, deviceId: { exact: moia.deviceId } } });
}
async function kamera() {
  video.srcObject?.getTracks().forEach(t => t.stop());
  if (Q.get('video')) { video.src = Q.get('video'); video.loop = true; K.mir = 0; }
  else { video.srcObject = await spravzhnia({ facingMode: bik, width: { ideal: Q.has('dzvinok') ? 1280 : 1920 }, height: { ideal: Q.has('dzvinok') ? 720 : 1080 }, frameRate: { ideal: 30 } }); K.mir = bik === 'user' ? 1 : 0; }
  await video.play();
}
const stan = s => $('stan').textContent = s;
let vkl = false;
async function vvimk() {
  if (vkl) return; vkl = true; const b = $('go'); b.disabled = true; b.textContent = 'Дозволь камеру'; Z.start();
  try {
    if (!navigator.mediaDevices?.getUserMedia && !Q.get('video')) throw { name: 'nema' };
    K ||= new Kartynka(); await kamera(); b.textContent = 'Вчуся бачити руки…'; stan('Перший раз це близько 20 МБ, далі відкриється одразу.'); await Promise.all([pidhotuy(), document.fonts.load('900 40px Tiah', 'СТРУНА')]);
    ide = true; W = 0; rozmir(); nap.slovo = EF[ef].nazva; pidkazka(); $('start').classList.add('het'); modulOb().catch(e => console.warn(e)); if (LOK && !papka.ide) { papka.ide = 1; papka(); pult(); }
    navigator.mediaDevices?.enumerateDevices?.().then(d => { $('kamera').hidden = d.filter(q => q.kind === 'videoinput').length < 2; }); navigator.wakeLock?.request('screen').catch(() => { });
  } catch (e) {
    console.warn(e); vkl = false; if (Q.has('dzvinok')) setTimeout(vvimk, 4000); // у дзвінку пробуємо самі, доки дозволять камеру
    b.disabled = false; b.textContent = 'Спробувати ще раз';
    stan(e.name === 'NotAllowedError' ? 'Камеру заборонено. Дозволь її для цього сайту в налаштуваннях браузера.' : e.name === 'nema' ? 'Цей браузер не дає камеру. Відкрий посилання в Safari або Chrome.' : e.name === 'NotFoundError' ? 'Камеру не знайдено.' : e.name === 'NotReadableError' ? 'Камеру зараз тримає інша програма. Закрий її і спробуй знову.' : e.message === 'webgl2' ? 'Цей браузер застарий для ефектів. Спробуй свіжий Chrome або Safari.' : 'Не вийшло завантажити. Перевір інтернет і спробуй ще раз.');
  }
}
$('go').onclick = vvimk; $('dali').onclick = () => pereidy(ef + 1); $('nazad').onclick = () => pereidy(ef - 1);
$('zvuk').onclick = e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); Z.uvimk(v); };
$('kamera').onclick = async () => { bik = bik === 'user' ? 'environment' : 'user'; try { await kamera(); K.vw = 0; } catch { bik = bik === 'user' ? 'environment' : 'user'; kamera().catch(() => { }); } };
$('format').onclick = e => { vert = !vert; e.currentTarget.setAttribute('aria-pressed', vert); rozmir(); };
$('format').hidden = innerHeight > innerWidth;
// ?dzvinok: чистий кадр для Zoom і Telegram, лише людина, ефект і назва; перемикає клацання або стрілки
const DZV = Q.has('dzvinok'); if (DZV) { document.body.classList.add('dzvinok'); vvimk(); addEventListener('pointerdown', () => Z.start()); addEventListener('keydown', () => Z.start()); }
addEventListener('keydown', e => { if (!ide || $('gotovo').open) return; if (e.key === 'ArrowRight') pereidy(ef + 1); if (e.key === 'ArrowLeft') pereidy(ef - 1); });

// ───────── запис ─────────
let zap = null, fail = null; const sleep = m => new Promise(r => setTimeout(r, m));
const vyd = () => ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(m => window.MediaRecorder?.isTypeSupported(m));
$('zapys').hidden = !vyd(); let lichyt = false;
$('zapys').onclick = async () => {
  if (zap) return zap.stop(); if (lichyt) return; lichyt = true;
  for (const n of [3, 2, 1]) { $('vidlik').textContent = n; Z.tik(n / 3); await sleep(800); } $('vidlik').textContent = ''; lichyt = false;
  const s = ekran.captureStream(30); Z.stream()?.getAudioTracks().forEach(t => s.addTrack(t)); const ch = [], m = vyd(); zap = new MediaRecorder(s, { mimeType: m, videoBitsPerSecond: 12e6, audioBitsPerSecond: 192e3 });
  zap.ondataavailable = e => e.data.size && ch.push(e.data);
  zap.onstop = () => { zap = null; document.body.classList.remove('ide-zapys'); $('zapys').classList.remove('ide'); $('zapys').setAttribute('aria-label', 'Записати відео'); s.getVideoTracks().forEach(t => t.stop()); const typ = m.split(';')[0]; fail = new File(ch, `ruky-${Date.now()}.${typ.includes('mp4') ? 'mp4' : 'webm'}`, { type: typ }); const v = $('pereg'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(fail); $('gotovo').showModal(); v.play().catch(() => { }); rozmir(); };
  zap.start(1000); document.body.classList.add('ide-zapys'); $('zapys').classList.add('ide'); $('zapys').setAttribute('aria-label', 'Зупинити запис');
};
$('zber').onclick = async () => { if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [fail] })) { try { await navigator.share({ files: [fail] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = $('pereg').src; a.download = fail.name; a.click(); };
$('shche').onclick = () => $('gotovo').close(); $('gotovo').addEventListener('close', () => $('pereg').pause());

// ───────── перший екран: струна, яку треба потягнути ─────────
{
  const c = $('struna0'), g = c.getContext('2d'); let w, h, y0, hold = null, y = 0, v = 0, px = .5, min = 0;
  const roz = () => { const k = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * k; c.height = h * k; g.setTransform(k, 0, 0, k, 0, 0); y0 = h * .36; }; roz(); addEventListener('resize', roz);
  const spokii = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const liniia0 = u => { const k = u < px ? u / px : (1 - u) / (1 - px); return y * (hold ? k : Math.sin(Math.PI * u)); };
  const mal = t => {
    if ($('start').classList.contains('het')) return; requestAnimationFrame(mal);
    if (hold) y += (hold.y - y0 - y) * .5; else { v += -y * .16; v *= .955; y += v; if (!spokii && Math.abs(y) < .4 && t - min > 3800) { min = t; v = 7; } }
    g.clearRect(0, 0, w, h); g.strokeStyle = '#ffe24a'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; g[i ? 'lineTo' : 'moveTo'](u * w, y0 + liniia0(u)); } if (hold) { g.beginPath(); g.moveTo(0, y0); g.lineTo(px * w, y0 + y); g.lineTo(w, y0); } g.stroke();
    const S = 'ПОТЯГНИ', f = Math.min(h * .27, w * .42), ml = 20, kr = (w - ml * 2) / S.length; g.font = `900 ${f}px Tiah, "Arial Narrow", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    for (let i = 0; i < S.length; i++) { const u = (ml + kr * (i + .5)) / w, a = u - .01, b = u + .01, m = g.measureText(S[i]).width; g.save(); g.translate(u * w, y0 + liniia0(u) - 7); g.rotate(Math.atan2(liniia0(b) - liniia0(a), .02 * w)); g.scale(Math.min(3, kr * .93 / m), 1); g.fillText(S[i], 0, 0); g.restore(); }
  }; requestAnimationFrame(mal); document.fonts?.load('900 40px Tiah', 'ПОТЯГНИ');
  c.onpointerdown = e => { hold = { y: e.offsetY }; px = clamp(e.offsetX / w, .1, .9); c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (hold) { hold.y = clamp(e.offsetY, 0, h); px = clamp(e.offsetX / w, .1, .9); } };
  c.onpointerup = c.onpointercancel = e => { if (!hold) return; const d = Math.abs(y); hold = null; v = 0; if (e.type === 'pointerup' && d > 40) { Z.start().then(() => Z.shchyp(57, .8)); vvimk(); } };
}
requestAnimationFrame(kolo);
if (Q.get('test')) window.T = { pereidy, obl, EF, get lf() { return lf; }, set lm(v) { lm = v; }, get lm() { return lm; }, get kadriv() { return T.k || 0; }, get s() { return { ef: EF[ef].nazva, struny: struny.length, ruk: R.length, W, H, cnt: K?.cnt, pinch: R.map(r => r.pinch), zhyva: !!zhyva }; } };
