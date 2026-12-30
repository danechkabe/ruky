// Руки: стеження, щипок, клацання. Відстані міряємо в «долонях» (зап'ясток → основа середнього), тож байдуже, близько людина чи далеко.
const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];

export function miry(w) {
  const p = d3(w[0], w[9]) || 1e-6;
  return { mid: d3(w[4], w[12]) / p, idx: d3(w[4], w[8]) / p, m0: d3(w[12], w[0]) / p, i0: d3(w[8], w[0]) / p };
}

// Клацання: середній палець стояв на великому і за мить упав на долоню. Два кадри поспіль, щоб не ловити тремтіння моделі.
export class Klats {
  constructor() { this.h = []; this.n = 0; this.last = -1e9; this.zvedeno = false; }
  push(t, m) {
    const h = this.h; h.push({ t, ...m });
    while (h.length && t - h[0].t > 420) h.shift();
    const b = h.filter(x => t - x.t >= 60 && t - x.t <= 330);
    let hit = false;
    const povilno = (t - h[0].t) / h.length > 45; // слабкий пристрій: кадрів менше, тож і вимоги м'якші
    const tysne = b.filter(x => x.mid < .8 && x.idx < .72).length;           // пальці справді були притиснуті чверть секунди, а не майнули
    if (b.length >= (povilno ? 2 : 6) && t - b[0].t > 230 && tysne >= b.length * .84) {
      const m0 = Math.max(...b.slice(1).map((x, i) => Math.min(x.m0, b[i].m0))), mid = Math.min(...b.map(x => x.mid)), i0 = med(b.map(x => x.i0));
      const drop = m0 - m.m0;
      const a = mid < .44 && m0 > 1.18 && drop > .42 && m.m0 < 1.02 && m.mid > .62;                       // складається вся рука
      const c = med(b.map(x => x.mid)) < .74 && med(b.map(x => x.idx)) < .72 && m.idx < .8 && m0 > 1.18 && drop > .32 && m.m0 < 1.0 && m.i0 > 1.35 && i0 - m.i0 < .2; // вказівний лишився рівним
      const z = b.filter(x => t - x.t <= 210), pik = Math.max(0, ...z.map(x => x.m0));                      // різкий розрив: щойно торкались, і вже ні
      const r = z.some(x => x.mid < .36) && pik > 1.24 && pik - m.m0 > .4 && m.m0 < 1.0 && m.mid > .54;
      hit = a || c || r;
    }
    this.n = hit ? this.n + 1 : 0;
    this.zvedeno = m.mid < .5 && m.m0 > 1.12;
    if (this.n >= ((t - (h.at(-2)?.t ?? t)) > 55 ? 1 : 2) && t - this.last > 650) { this.last = t; this.n = 0; h.length = 0; return true; }
    return false;
  }
}

class Ruka {
  constructor() { this.p = null; this.v = Array.from({ length: 21 }, () => [0, 0]); this.k = new Klats(); this.pinch = false; this.pinchT = 0; this.seen = 0; this.m = null; }
  onovyty(t, pts, w, U) {
    const dt = Math.max(8, t - this.seen);
    if (!this.p || dt > 260) { this.p = pts.map(q => [...q]); this.prev = this.p.map(q => [...q]); }
    else {
      this.prev = this.p.map(q => [...q]);
      // згладжування слабшає зі швидкістю: стоїть = не тремтить, летить = не відстає
      for (let i = 0; i < 21; i++) {
        const dx = pts[i][0] - this.p[i][0], dy = pts[i][1] - this.p[i][1], s = Math.hypot(dx, dy) / U, a = Math.min(1, .28 + s * 38);
        this.p[i][0] += dx * a; this.p[i][1] += dy * a;
      }
    }
    for (let i = 0; i < 21; i++) this.v[i] = [(this.p[i][0] - this.prev[i][0]) / dt * 1000, (this.p[i][1] - this.prev[i][1]) / dt * 1000];
    this.dt = dt; this.seen = t; this.m = miry(w);
    const was = this.pinch, g = this.m.idx;
    this.pinch = was ? g < .52 : g < .33;
    if (this.pinch !== was) this.pinchT = t;
    this.klats = this.k.push(t, this.m);
    const q = this.p;
    this.tip = [(q[4][0] + q[8][0]) / 2, (q[4][1] + q[8][1]) / 2];
    this.palm = [(q[0][0] + q[5][0] + q[17][0]) / 3, (q[0][1] + q[5][1] + q[17][1]) / 3];
    this.size = Math.hypot(q[0][0] - q[9][0], q[0][1] - q[9][1]);
  }
}

export class Ruky {
  constructor() { this.r = [null, null]; }
  // hands: [{pts:[[x,y]×21] у пікселях екрана, w: світові точки}]
  onovyty(t, hands, U) {
    const r = this.r;
    for (let i = 0; i < 2; i++) if (r[i] && t - r[i].seen > 220) r[i] = null;
    const c = h => h.pts[9], D = (h, i) => r[i] ? Math.hypot(c(h)[0] - r[i].p[9][0], c(h)[1] - r[i].p[9][1]) : U * .9;
    let pl = [];
    if (hands.length === 1) pl = [[hands[0], D(hands[0], 0) <= D(hands[0], 1) ? 0 : 1]];
    else if (hands.length > 1) {
      const [a, b] = hands;
      const same = r[0] || r[1] ? D(a, 0) + D(b, 1) <= D(a, 1) + D(b, 0) : c(a)[0] < c(b)[0];
      pl = same ? [[a, 0], [b, 1]] : [[a, 1], [b, 0]];
    }
    for (const x of r) if (x) { x.svizha = false; x.klats = false; }
    for (const [h, i] of pl) { r[i] ||= new Ruka(); r[i].onovyty(t, h.pts, h.w, U); r[i].svizha = true; }
    return r.filter(Boolean);
  }
}
