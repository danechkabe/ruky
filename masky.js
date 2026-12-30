// Маски й намальований герой. Усе малюється в системі обличчя: 0,0 = середина обличчя, 1 = його ширина, вісь y униз. Поворот голови вдаємо зсувом шарів за глибиною.
import { zavantazhyty, maliuvatyHolovu } from './holova.js?v=10';
import { naSitku, maliuvaty3d } from './foto3d.js?v=10';
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;

// ───────── обличчя з 478 точок ─────────
export class Oblychchia {
  constructor() { this.t = -1e9; this.b = {}; this.s = 0; this.vid = 0; }
  onovyty(t, r, naEkran, mir) {
    const p = r?.faceLandmarks?.[0]; if (!p) return;
    // усі 468 точок для фото-маски; стоїть = не тремтить, рухається = не відстає
    if (this.syr) { const o = this.p3 ||= new Float32Array(1404), sv = t - this.t > 500, [zx0] = naEkran(0, 0), [zx1] = naEkran(1, 0), kz = Math.abs(zx1 - zx0), ss = this.v?.s || 200; for (let i = 0; i < 468; i++) { const e = naEkran(p[i].x, p[i].y), j = i * 3, a = sv ? 1 : Math.min(1, .38 + Math.hypot(e[0] - o[j], e[1] - o[j + 1]) / ss * 14); o[j] += (e[0] - o[j]) * a; o[j + 1] += (e[1] - o[j + 1]) * a; o[j + 2] += (p[i].z * kz - o[j + 2]) * a; } }
    const q = i => naEkran(p[i].x, p[i].y), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const top = q(10), bot = q(152); let L = q(234), P = q(454), eL = [33, 133, 468], eP = [263, 362, 473]; if (L[0] > P[0]) { [L, P] = [P, L]; [eL, eP] = [eP, eL]; }
    const a1 = q(eL[0]), a2 = q(eP[0]), rol = Math.atan2(a2[1] - a1[1], a2[0] - a1[0]), c0 = mid(L, P), c1 = mid(top, bot), c = [(c0[0] + c1[0]) / 2, c1[1]], s = Math.max(D(L, P), D(top, bot) * .8);
    const ux = [Math.cos(rol), Math.sin(rol)], uy = [-ux[1], ux[0]], n = q(1), dx = n[0] - c0[0], dy = n[1] - c1[1];
    const yaw = clamp((dx * ux[0] + dy * ux[1] * 0) / s * 2.1, -1, 1), pit = clamp(((n[0] - c1[0]) * uy[0] + dy * uy[1]) / s * 2.4 - .22, -1, 1);
    const zir = e => { const u = q(e[0]), v = q(e[1]), i = q(e[2]), m = mid(u, v), w = D(u, v) || 1; return [((i[0] - m[0]) * ux[0] + (i[1] - m[1]) * ux[1]) / w * 3.2, ((i[0] - m[0]) * uy[0] + (i[1] - m[1]) * uy[1]) / w * 3.2]; }, z1 = zir(eL), z2 = zir(eP);
    const B = {}; for (const k of r.faceBlendshapes?.[0]?.categories || []) B[k.categoryName] = k.score; const g = k => B[k] || 0, x2 = k => (g(k + 'Left') + g(k + 'Right')) / 2;
    // ті самі рухи для 3D-голови; у дзеркалі ліве й праве міняються
    if (this.syr) { const W = this.formy ||= {}, L = mir ? '_R' : '_L', R = mir ? '_L' : '_R', put = (k, v) => { W[k] = (W[k] || 0) + (v - (W[k] || 0)) * (/Blink|jaw|Close/.test(k) ? .75 : .5); }; for (const k in B) { if (k[0] === '_' || k.startsWith('eyeLook')) continue; const v = k.startsWith('eyeBlink') ? clamp((B[k] - .12) / .5, 0, 1) : B[k]; if (k === 'jawLeft' || k === 'mouthLeft') put(k.slice(0, -4) + (mir ? 'Right' : 'Left'), v); else if (k === 'jawRight' || k === 'mouthRight') put(k.slice(0, -5) + (mir ? 'Left' : 'Right'), v); else if (k.endsWith('Left')) put(k.slice(0, -4) + L, v); else if (k.endsWith('Right')) put(k.slice(0, -5) + R, v); else if (k === 'browInnerUp' || k === 'cheekPuff') { put(k + '_L', v); put(k + '_R', v); } else put(k, k === 'jawOpen' ? Math.min(1, v * 1.15) : v); } }
    const lv = mir ? 'Left' : 'Right', pr = mir ? 'Right' : 'Left', kl = v => clamp((v - .18) / .42, 0, 1); // ліве око на екрані
    const n0 = { x: c[0], y: c[1], s, rol, yaw, pit, zx: clamp((z1[0] + z2[0]) / 2, -1, 1), zy: clamp((z1[1] + z2[1]) / 2 + .1, -1, 1), kL: kl(g('eyeBlink' + lv)), kP: kl(g('eyeBlink' + pr)), rot: clamp(g('jawOpen') * 1.55 - .04, 0, 1), usm: clamp(x2('mouthSmile') * 1.3 - .08, 0, 1), dud: clamp(g('mouthPucker') * 1.1 - .25, 0, 1), sum: clamp(x2('mouthFrown') * 1.6, 0, 1), brU: clamp(g('browInnerUp') * .7 + x2('browOuterUp') * .9 - .05, 0, 1), brD: clamp(x2('browDown') * 1.3 - .1, 0, 1), shi: clamp(x2('eyeWide') * 1.8, 0, 1) };
    const o = this.v, nove = !o || t - this.t > 500; this.dt = Math.max(8, t - this.t); this.t = t;
    if (nove) { this.v = n0; return; }
    const sh = Math.hypot(n0.x - o.x, n0.y - o.y) / s, k = Math.min(1, .35 + sh * 16), kr = Math.min(1, .3 + Math.abs(n0.rol - o.rol) * 7);
    for (const i in n0) o[i] += (n0[i] - o[i]) * (i === 'x' || i === 'y' ? k : i === 's' ? .3 : i === 'rol' ? kr : i === 'yaw' || i === 'pit' ? .45 : i[0] === 'k' || i === 'rot' ? .72 : .4);
  }
  // чи показувати маску: тримаємо останнє місце секунду, поки обличчя закрила рука, потім маска стискається й зникає
  stan(t, dt) { const ie = this.v && t - this.t < 1000; this.vid += ((ie ? 1 : 0) - this.vid) * Math.min(1, dt * 14); return this.vid > .03 && this.v; }
}

// ───────── спільне ─────────
const kolo = (x, a, b, r, r2 = r, rot = 0) => { x.beginPath(); x.ellipse(a, b, Math.abs(r), Math.abs(r2), rot, 0, TAU); };
const krug = (x, c, a, b, r, r2, rot) => { x.fillStyle = c; kolo(x, a, b, r, r2, rot); x.fill(); };
const liniia = (x, c, w, d) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(d); };
const pruzh = {}; // хвіст рухів: антена, гулька
function hyt(k, cil, dt, zh = 150, g = 9) { const o = pruzh[k] ||= { a: cil, v: 0 }; dt = Math.min(dt, .033); o.v += ((cil - o.a) * zh - o.v * g) * dt; o.a += o.v * dt; return o.a; }

// ───────── чувачок ─────────
const H = { sk: '#fbd0aa', skT: '#eaa57c', skS: '#ffe3c6', vol: '#a98659', volT: '#7f6140', volS: '#caa676', bor: '#d2742f', borT: '#ad5520', lav: '#cabaf0', lavT: '#a08bd2', lavS: '#eee6ff', pod: '#5c5074' };
function chuvachok(x, f, t, dt) {
  const Y = f.yaw, V = f.pit, z = (a, b, g) => [a + Y * g, b + V * g * .8], j = f.rot, ch = .7 + j * .13; let d;
  // гулька відстає від голови
  const gx = hyt('gx', -Y * .55 + Math.sin(f.rol) * -.5, dt), gy = hyt('gy', -1.04 - V * .25, dt); krug(x, H.volT, gx, gy + .02, .235, .2); krug(x, H.vol, gx, gy, .215, .185); x.save(); kolo(x, gx, gy, .215, .185); x.clip(); d = new Path2D(); for (let i = -2; i < 4; i++) { d.moveTo(gx - .26, gy + i * .075); d.quadraticCurveTo(gx + .02, gy - .13 + i * .085, gx + .26, gy + i * .06); } liniia(x, H.volT, .014, d); krug(x, '#caa67688', gx - .06, gy - .09, .1, .05, -.3); x.restore();
  krug(x, '#2c2030', mix(gx, 0, .35), -.9 - V * .1, .15, .05);
  // голова
  const hol = new Path2D(); hol.moveTo(0, -.96); hol.bezierCurveTo(.4, -.98, .66, -.66, .645, -.22); hol.bezierCurveTo(.64, .12, .58, .34, .44 + Y * .03, .5 + j * .05); hol.bezierCurveTo(.3 + Y * .05, ch - .02, .16 + Y * .08, ch + .06, Y * .08, ch + .06); hol.bezierCurveTo(-.16 + Y * .08, ch + .06, -.3 + Y * .05, ch - .02, -.44 + Y * .03, .5 + j * .05); hol.bezierCurveTo(-.58, .34, -.64, .12, -.645, -.22); hol.bezierCurveTo(-.66, -.66, -.4, -.98, 0, -.96);
  let g = x.createRadialGradient(-.14 + Y * .2, -.22, .08, 0, -.05, .86); g.addColorStop(0, H.skS); g.addColorStop(.45, H.sk); g.addColorStop(1, H.skT); x.fillStyle = g; x.fill(hol);
  x.save(); x.clip(hol);
  // поголені боки й зачесане волосся з мисиком
  for (const s of [-1, 1]) { g = x.createLinearGradient(s * .66, 0, s * (.5 - Y * s * .12), 0); g.addColorStop(0, '#8b7257'); g.addColorStop(1, '#b08f6e'); x.fillStyle = g; const e = .47 + Y * s * .14; d = new Path2D(); d.moveTo(s * .75, -.95); d.lineTo(s * (e - .06), -.72); d.quadraticCurveTo(s * (e + .02), -.42, s * (e + .05), -.12); d.lineTo(s * (e + .08), .12); d.lineTo(s * .8, .12); x.fill(d); }
  const my = -.5 + V * .1, mxx = Y * .2; d = new Path2D(); d.moveTo(-.7, -.6); d.bezierCurveTo(-.5 + mxx * .4, -.7, -.42 + mxx, -.66, -.37 + mxx, -.67); d.bezierCurveTo(-.2 + mxx, -.71, -.1 + mxx, -.6, mxx, my); d.bezierCurveTo(.1 + mxx, -.6, .2 + mxx, -.71, .37 + mxx, -.67); d.bezierCurveTo(.42 + mxx, -.66, .5 + mxx * .4, -.7, .7, -.6); d.lineTo(.8, -1.2); d.lineTo(-.8, -1.2); d.closePath();
  x.save(); x.translate(0, .022); x.fillStyle = '#c98a5e88'; x.fill(d); x.restore(); g = x.createLinearGradient(-.4, -1, .5, -.5); g.addColorStop(0, H.volS); g.addColorStop(.5, H.vol); g.addColorStop(1, H.volT); x.fillStyle = g; x.fill(d); x.save(); x.clip(d); const pas = new Path2D(); for (let i = -5; i <= 5; i++) { pas.moveTo(i * .072 + mxx, -.52 - Math.abs(i) * .022 + V * .08); pas.quadraticCurveTo(i * .085 + mxx * .7, -.78, i * .035 + gx * .3, -1.02); } x.globalAlpha = .55; liniia(x, H.volT, .011, pas); x.restore();
  // борода
  const [rx, ry0] = z(0, .345, .17), ry = ry0 + j * .035, rw = clamp(.17 + f.usm * .075 - f.dud * .085, .07, .26), rh = j * .21 + .002, kut = -f.usm * .06 + f.sum * .05;
  d = new Path2D(); d.moveTo(-.75, -.02); d.lineTo(-.53 + Y * .06, .02); d.bezierCurveTo(-.5 + Y * .08, .2, -.42 + Y * .1, .26, -.33 + rx * .6, .27 + V * .08); d.bezierCurveTo(-.22 + rx, .2 + V * .1, -.1 + rx, ry - .16, rx, ry - .135); d.bezierCurveTo(.1 + rx, ry - .16, .22 + rx, .2 + V * .1, .33 + rx * .6, .27 + V * .08); d.bezierCurveTo(.42 + Y * .1, .26, .5 + Y * .08, .2, .53 + Y * .06, .02); d.lineTo(.75, -.02); d.lineTo(.8, 1.1); d.lineTo(-.8, 1.1); d.closePath();
  g = x.createLinearGradient(0, .1, 0, .9); g.addColorStop(0, '#dd8440'); g.addColorStop(.5, H.bor); g.addColorStop(1, H.borT); x.fillStyle = g; x.fill(d); x.save(); x.clip(d); const vs = new Path2D(); for (let i = -9; i <= 9; i++) { const a = i * .062; vs.moveTo(a + Y * .08, .5 + (Math.abs(i * 7) % 5) * .02); vs.lineTo(a * .93 + Y * .08, .62 + (Math.abs(i * 5) % 4) * .025 + j * .08); } x.globalAlpha = .35; liniia(x, H.borT, .012, vs); x.restore();
  // шкіра довкола рота й під губою
  krug(x, H.sk, rx, ry + rh * .45 + .005, rw + .055, .062 + rh * .56); krug(x, H.bor, rx, ry + rh + .12, .075, .05);
  // рум'янець
  for (const s of [-1, 1]) { const [a, b] = z(s * .35, .11 - f.usm * .025, .1); g = x.createRadialGradient(a, b, 0, a, b, .15); g.addColorStop(0, `rgba(245,120,95,${.2 + f.usm * .22})`); g.addColorStop(1, 'rgba(245,120,95,0)'); x.fillStyle = g; x.fillRect(a - .16, b - .16, .32, .32); }
  x.restore();
  rotyk(x, rx, ry, rw, rh, kut, f.usm, { hub: '#c65a4e', temno: '#5a1721', yaz: '#ea7b78' });
  // ніс
  const [nx, ny] = z(0, .13, .27); g = x.createRadialGradient(nx - .025, ny - .03, .01, nx, ny, .1); g.addColorStop(0, '#ffdcbf'); g.addColorStop(1, '#f0ab84'); krug(x, '#d98d6555', nx + .008, ny + .03, .088, .055); x.fillStyle = g; kolo(x, nx, ny, .084, .064); x.fill(); d = new Path2D(); d.moveTo(nx - .03 + (Y > 0 ? 0 : .06), ny - .07); d.quadraticCurveTo(nx - Y * .05, ny - .2, nx - Y * .15, ny - .26); x.globalAlpha = .35; liniia(x, '#d98d65', .014, d); x.globalAlpha = 1;
  // очі й брови
  for (const s of [-1, 1]) {
    const [ex, ey] = z(s * .235, -.115, .15), k = s < 0 ? f.kL : f.kP, sq = 1 - Math.max(0, Y * s) * .22, w = .125 * sq, h = (.118 + f.shi * .03 - f.usm * .018) * (1 - k * .97);
    krug(x, '#d8926a44', ex, ey + .012, w + .022, .135);
    if (k < .82) { x.save(); kolo(x, ex, ey, w, h); x.fillStyle = '#fffdf8'; x.fill(); x.clip(); const ix = ex + f.zx * .06 + Y * .015, iy = ey + f.zy * .05; krug(x, '#5f3214', ix, iy, .072, .076); krug(x, '#a4622a', ix, iy + .008, .058, .06); krug(x, '#180c08', ix, iy, .034); krug(x, '#fff', ix - .024, iy - .028, .019); krug(x, '#ffffffaa', ix + .022, iy + .026, .009); x.fillStyle = '#7a4a3322'; x.fillRect(ex - .2, ey - h, .4, h * .5); x.restore(); }
    const pov = new Path2D(), yb = mix(ey - h, ey + .035, k); pov.moveTo(ex - w * 1.06, mix(ey - h * .2, ey + .012, k)); pov.quadraticCurveTo(ex, yb - h * .72 + k * (.05 - f.usm * .09), ex + w * 1.06, mix(ey - h * .2, ey + .012, k)); liniia(x, '#4d2d1c', .021, pov);
    const [bx, b0] = z(s * .245, -.33, .15), by = b0 - f.brU * .085 + f.brD * .055, tilt = -f.brD * .055 + f.sum * .03 + f.brU * .012, br = new Path2D(), X = q => bx + s * q * sq; br.moveTo(X(-.13), by - tilt + .005); br.quadraticCurveTo(X(0), by - .062 + f.brD * .03, X(.15), by + .02 + tilt * .3); br.quadraticCurveTo(X(0), by - .005 + f.brD * .02, X(-.125), by - tilt + .05); br.closePath(); x.fillStyle = '#7d5530'; x.fill(br); liniia(x, '#7d5530', .02, br);
  }
  navushnyky(x, f);
}
// рот: закритий = лінія, відкритий = зуби, язик, темрява
function rotyk(x, rx, ry, w, h, kut, usm, c) {
  const d = new Path2D(), y0 = ry + kut; d.moveTo(rx - w, y0); d.quadraticCurveTo(rx, ry - .012 + usm * .045 * (h > .05 ? .3 : 1) - h * .1, rx + w, y0); if (h < .022) { liniia(x, '#8e3b33', .02, d); return; }
  d.bezierCurveTo(rx + w * .92, ry + h * 1.2, rx + w * .4, ry + h * 1.42, rx, ry + h * 1.42); d.bezierCurveTo(rx - w * .4, ry + h * 1.42, rx - w * .92, ry + h * 1.2, rx - w, y0); d.closePath();
  x.fillStyle = c.temno; x.fill(d); x.save(); x.clip(d); krug(x, c.yaz, rx, ry + h * 1.5, w * .62, h * .62); x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(rx - w * .84, ry - .08, w * 1.68, .08 + Math.min(.055, h * .42), .02); x.fill(); x.restore(); liniia(x, c.hub, .019, d);
}
function navushnyky(x, f) {
  const Y = f.yaw, d = new Path2D(); d.moveTo(-.69, -.2); d.bezierCurveTo(-.74, -1.32, .74, -1.32, .69, -.2); liniia(x, '#8f79c4', .085, d); liniia(x, H.lavS, .056, d); const s0 = new Path2D(); s0.moveTo(-.45, -.93); s0.bezierCurveTo(-.2, -1.06, .2, -1.06, .45, -.93); liniia(x, '#ffffffaa', .018, s0);
  for (const s of [-1, 1]) {
    const w = .15 - Y * s * .07, cx = s * (.7 - Math.max(0, Y * s) * .03) , cy = -.03 + f.pit * -.04; x.save(); x.translate(cx, cy); x.rotate(s * -.05);
    x.fillStyle = H.pod; x.beginPath(); x.roundRect(-w * .75 - s * .055, -.225, w * 1.5, .45, .09); x.fill();
    const g = x.createLinearGradient(-w, -.25, w, .28); g.addColorStop(0, H.lavS); g.addColorStop(.4, H.lav); g.addColorStop(1, H.lavT); x.fillStyle = g; x.beginPath(); x.roundRect(-w + s * .03, -.26, w * 2, .52, Math.min(w, .15)); x.fill(); x.fillStyle = '#ffffff55'; x.beginPath(); x.roundRect(-w * .6 + s * .03, -.205, w * .42, .2, .04); x.fill(); x.restore();
  }
}

// ───────── робот ─────────
function robot(x, f, t, dt) {
  const Y = f.yaw, V = f.pit, z = (a, b, g) => [a + Y * g, b + V * g * .8], S = '#1c2bd9', Z = '#ffe24a', j = f.rot; let g;
  const ax = hyt('ax', -Y * .2 - Math.sin(f.rol) * .6, dt, 190, 6), d = new Path2D(); d.moveTo(0, -.9); d.quadraticCurveTo(0, -1.15, ax, -1.32); liniia(x, '#8d97b8', .045, d); krug(x, f.brU > .35 || j > .35 ? '#fff6b8' : Z, ax, -1.35, .085 + f.brU * .03); krug(x, '#ffffffcc', ax - .025, -1.38, .022);
  for (const s of [-1, 1]) { x.fillStyle = '#6f7aa0'; x.beginPath(); x.roundRect(s * .7 - .11 - Y * .06, -.24, .22, .44, .06); x.fill(); x.fillStyle = Z; x.beginPath(); x.roundRect(s * .77 - .045 - Y * .06, -.15, .09, .26, .04); x.fill(); }
  g = x.createLinearGradient(-.6, -.9, .6, .9); g.addColorStop(0, '#f4f6ff'); g.addColorStop(.5, '#c9d1ea'); g.addColorStop(1, '#8b95ba'); x.fillStyle = g; x.beginPath(); x.roundRect(-.69, -.92, 1.38, 1.62, .26); x.fill(); // лоб і щоки
  // щелепа їде вниз окремо
  const jy = .2 + j * .17; x.fillStyle = '#3b4266'; x.fillRect(-.5, .5, 1, .2 + j * .16); g = x.createLinearGradient(0, .5, 0, 1); g.addColorStop(0, '#dfe4f6'); g.addColorStop(1, '#8790b5'); x.fillStyle = g; x.beginPath(); x.roundRect(-.56, .4 + jy, 1.12, .3, .12); x.fill(); for (const s of [-1, 1]) krug(x, '#737da3', s * .45, .55 + jy, .032);
  const [ex, ey] = z(0, -.08, .12); x.fillStyle = '#080c2e'; x.beginPath(); x.roundRect(ex - .55, ey - .44, 1.1, 1.0, .2); x.fill(); x.save(); x.clip(); g = x.createRadialGradient(ex, ey, .1, ex, ey, .8); g.addColorStop(0, S); g.addColorStop(1, '#080c2e'); x.globalAlpha = .75; x.fillStyle = g; x.fillRect(ex - .6, ey - .5, 1.2, 1.1); x.globalAlpha = 1;
  const [px, py] = z(0, -.08, .2);
  for (const s of [-1, 1]) { const k = s < 0 ? f.kL : f.kP, h = Math.max(.028, .27 * (1 - k) * (1 + f.shi * .35)), w = .2, cx = px + s * .25 + f.zx * .07, cy = py - .1 + f.zy * .05; x.save(); x.translate(cx, cy); x.rotate(s * (f.brD * .32 - f.sum * .25)); x.fillStyle = Z; x.shadowColor = Z; x.shadowBlur = 14; x.beginPath(); if (f.usm > .55 && k < .7) { x.lineWidth = .06; x.strokeStyle = Z; x.lineCap = 'round'; x.arc(0, .05, .1, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); } else { x.roundRect(-w / 2, -h / 2, w, h, Math.min(.07, h / 2)); x.fill(); } x.restore(); }
  x.fillStyle = Z; const n = 9; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), a = .03 + j * .23 * (1 - u * u * .75) * (.65 + .35 * Math.sin(t * .021 + i * 2.1)), yy = py + .33 - f.usm * .07 * (u * u * 2 - .6) + f.sum * .06 * u * u; x.beginPath(); x.roundRect(px + u * (.27 - f.dud * .13) - .021, yy - a / 2, .042, a, .02); x.fill(); }
  x.fillStyle = '#ffffff12'; x.beginPath(); x.moveTo(ex - .6, ey - .1); x.lineTo(ex + .1, ey - .6); x.lineTo(ex + .32, ey - .6); x.lineTo(ex - .6, ey + .2); x.fill(); x.restore();
}

// ───────── крейда ─────────
let vizer; function kreida(x, c) { if (!vizer) { const k = document.createElement('canvas'); k.width = k.height = 128; const y = k.getContext('2d'), i = y.createImageData(128, 128); for (let n = 0; n < i.data.length; n += 4) i.data[n + 3] = Math.random() < .2 ? 0 : 150 + Math.random() * 105; y.putImageData(i, 0, 0); vizer = { k, c: {} }; } return vizer.c[c] ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 128; const y = k.getContext('2d'); y.fillStyle = c; y.fillRect(0, 0, 128, 128); y.globalCompositeOperation = 'destination-in'; y.drawImage(vizer.k, 0, 0); const p = x.createPattern(k, 'repeat'); p.setTransform(new DOMMatrix().scale(.0045)); return p; })(); }
function kreidiana(x, f, t) {
  const Y = f.yaw, V = f.pit, z = (a, b, g) => [a + Y * g, b + V * g * .8], j = f.rot, k = Math.floor(t / 130) % 1000, r = (i, a = .012) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453 % 1) * a, C = kreida(x, '#15161a'), B = kreida(x, '#1c2bd9'), R = kreida(x, '#ff5a3c'); let i = 1;
  // лінія від руки: щотакту трохи інша
  const l = (p, w, c = C) => { for (let q = 0; q < 2; q++) { const d = new Path2D(); d.moveTo(p[0][0] + r(i++), p[0][1] + r(i++)); for (let n = 1; n < p.length - 1; n++) { const a = p[n], b = p[n + 1]; d.quadraticCurveTo(a[0] + r(i++), a[1] + r(i++), n === p.length - 2 ? b[0] + r(i++) : (a[0] + b[0]) / 2, n === p.length - 2 ? b[1] + r(i++) : (a[1] + b[1]) / 2); } liniia(x, c, w * (q ? .55 : 1), d); } };
  const kr = (a, b, rx, ry, n = 11) => Array.from({ length: n + 2 }, (_, q) => [a + Math.cos(q / n * TAU - 1.5) * rx, b + Math.sin(q / n * TAU - 1.5) * ry]);
  const ch = .74 + j * .15, hol = [[0, -1.0], [.5, -.98], [.7, -.5], [.68, .1], [.55, .52], [.22, ch], [0, ch + .02], [-.22, ch], [-.55, .52], [-.68, .1], [-.7, -.5], [-.5, -.98], [0, -1.0], [.2, -1.02]];
  const p = new Path2D(); p.moveTo(...hol[0]); for (let n = 1; n < 13; n++) p.quadraticCurveTo(...hol[n], (hol[n][0] + hol[n + 1][0]) / 2, (hol[n][1] + hol[n + 1][1]) / 2); x.fillStyle = '#fbfaf5'; x.fill(p); l(hol, .04);
  const gx = -Y * .3; for (let n = 0; n < 3; n++) l(kr(gx + r(n, .02), -1.13, .2 - n * .05, .15 - n * .035), .026); for (let n = -3; n <= 3; n++) l([[n * .15 + Y * .15, -.66 - Math.abs(n) * .02], [n * .12, -.84], [n * .05 + gx * .3, -.99]], .024);
  for (const s of [-1, 1]) { const [ex, ey] = z(s * .25, -.13, .16), q = s < 0 ? f.kL : f.kP, h = .15 * (1 + f.shi * .3) * (1 - q); if (h > .035) { l(kr(ex, ey, .125, h), .026); krug(x, C, ex + f.zx * .055, ey + f.zy * .045, .045, Math.min(.05, h * .8)); } else l([[ex - .13, ey], [ex, ey + .05 - f.usm * .1], [ex + .13, ey]], .034); const [bx, by] = z(s * .25, -.39 - f.brU * .1 + f.brD * .06, .16); l([[bx - s * .14, by + f.brD * .07 - f.sum * .03], [bx, by - .05], [bx + s * .15, by + .02]], .045, B); const [cx, cy] = z(s * .42, .14, .08); for (let n = 0; n < 3; n++) l([[cx - .07 + n * .045, cy + .045], [cx - .05 + n * .045, cy], [cx - .03 + n * .045, cy - .045]], .02, R); }
  const [nx, ny] = z(0, .1, .28); l([[nx - .02, ny - .16], [nx + (Y < 0 ? -.09 : .09), ny + .03], [nx - .02, ny + .05]], .03);
  const [mx, my] = z(0, .38, .17), w = .2 + f.usm * .09 - f.dud * .1, h = j * .3; if (h > .035) { const o = kr(mx, my + h * .45, w * .85, h * .62); const q = new Path2D(); o.forEach((e, n) => n ? q.lineTo(...e) : q.moveTo(...e)); x.fillStyle = C; x.fill(q); krug(x, R, mx, my + h * .85, w * .42, h * .2); l(o, .03); } else l([[mx - w, my - f.usm * .07 + f.sum * .06], [mx, my + f.usm * .06 - f.sum * .03], [mx + w, my - f.usm * .07 + f.sum * .06]], .036);
}

// ───────── маска з папки: одне фото, або два (друге з «рот» у назві = відкритий рот) ─────────
function vyrizaty(im) { // фото без прозорості: прибираємо рівне тло від країв
  const m = Math.min(1, 900 / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height)), w = Math.max(1, Math.round((im.naturalWidth || im.width) * m)), h = Math.max(1, Math.round((im.naturalHeight || im.height) * m)), k = document.createElement('canvas'); k.width = w; k.height = h; const y = k.getContext('2d', { willReadFrequently: true }); y.drawImage(im, 0, 0, w, h);
  const I = y.getImageData(0, 0, w, h), D = I.data; let proz = 0, stroka = false; for (let i = 3; i < D.length; i += 4) if (D[i] < 128) proz++;
  if (proz < w * h * .01) {
    const kr = []; for (let a = 0; a < w; a++) kr.push(a, (h - 1) * w + a); for (let b = 0; b < h; b++) kr.push(b * w, b * w + w - 1);
    const med = c => kr.map(i => D[i * 4 + c]).sort((a, b) => a - b)[kr.length >> 1], T = [med(0), med(1), med(2)], rizn = i => Math.hypot(D[i * 4] - T[0], D[i * 4 + 1] - T[1], D[i * 4 + 2] - T[2]);
    if (kr.filter(i => rizn(i) < 42).length > kr.length * .6) { const b = new Uint8Array(w * h), s = kr.filter(i => rizn(i) < 48); while (s.length) { const i = s.pop(); if (b[i]) continue; b[i] = 1; const a = i % w; for (const n of [a ? i - 1 : -1, a < w - 1 ? i + 1 : -1, i - w, i + w]) if (n >= 0 && n < w * h && !b[n] && rizn(n) < 48) s.push(n); } { const g = new Int32Array(w * h), R = [0]; for (let i = 0; i < w * h; i++) if (!b[i] && !g[i]) { const c = R.length, q = [i]; let z = 0; g[i] = c; while (q.length) { const e = q.pop(), a = e % w; z++; for (const n of [a ? e - 1 : -1, a < w - 1 ? e + 1 : -1, e - w, e + w]) if (n >= 0 && n < w * h && !b[n] && !g[n]) { g[n] = c; q.push(n); } } R.push(z); } const mx = Math.max(...R); for (let i = 0; i < w * h; i++) if (g[i] && R[g[i]] < mx * .03) b[i] = 1; } // дрібні клапті тла геть
      for (let i = 0; i < w * h; i++) { if (b[i]) D[i * 4 + 3] = 0; else if (b[i - 1] || b[i + 1] || b[i - w] || b[i + w]) D[i * 4 + 3] = 120; } y.putImageData(I, 0, 0); }
    else { stroka = true; y.globalCompositeOperation = 'destination-in'; kolo(y, w / 2, h / 2, w / 2, h / 2); y.fill(); } // строкате тло: лишаємо овал
  }
  const E = y.getImageData(0, 0, w, h).data; let a0 = w, a1 = 0, b0 = h, b1 = 0; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (E[(b * w + a) * 4 + 3] > 40) { if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; }
  if (a1 <= a0) return { k, a0: 0, b0: 0, w, h, stroka }; return { k, a0, b0, stroka, w: a1 - a0 + 1, h: b1 - b0 + 1 };
}
const foto = u => new Promise((g, n) => { const i = new Image(); i.onload = () => g(i); i.onerror = n; i.src = u; });
export async function maskaZFoto(o, tochky) {
  const pryhot = async u => { const im = await foto(u), v = vyrizaty(im), k = document.createElement('canvas'); k.width = v.k.width; k.height = v.k.height; const y = k.getContext('2d'); y.fillStyle = '#9aa0a6'; y.fillRect(0, 0, k.width, k.height); y.drawImage(im, 0, 0, k.width, k.height); let lm = null; try { lm = await tochky(k); } catch (e) { console.warn(e); } return { m: naSitku(v, lm, o.rozmir, !!lm && v.stroka), lm: !!lm }; };
  const a = await pryhot(o.url), b = o.rot ? await pryhot(o.rot) : null; let vid = false;
  return { nazva: o.nazva, foto: true, znaishly: a.lm, maliuy3(x, ob, W, H) { const j = ob.v.rot; vid = vid ? j > .12 : j > .24; maliuvaty3d(x, vid && b ? b.m : a.m, ob.p3, ob.v.s, W, H); } };
}

export const VBUDOVANI = [{ nazva: 'ГОЛОВА', foto: true, hotuy: zavantazhyty, maliuy3: (x, ob) => maliuvatyHolovu(x, ob) }, { nazva: 'ЧУВАЧОК', maliuy: chuvachok }, { nazva: 'РОБОТ', maliuy: robot }, { nazva: 'КРЕЙДА', maliuy: kreidiana }];
export function maliuvaty(x, m, o, t, dt) { const f = o.stan(t, dt); if (!f) return false; if (m.foto) { if (!o.p3) return false; x.save(); x.globalAlpha = Math.min(1, o.vid * 1.1); m.maliuy3(x, o, x.canvas.width, x.canvas.height); x.restore(); return true; } x.save(); x.translate(f.x, f.y); x.rotate(f.rol); const s = f.s * o.vid * 1.1; x.scale(s, s); m.maliuy(x, f, t, dt); x.restore(); return true; }
