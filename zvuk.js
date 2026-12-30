// Увесь звук синтезується тут, жодного файлу.
const NOTY = [88, 86, 84, 81, 79, 76, 74, 72, 69, 67, 64, 62, 60, 57, 55, 52];
let ac, out, wet, dest, buf = new Map(), hum = null, on = true;
const hz = m => 440 * 2 ** ((m - 69) / 12);

export function start() {
  if (ac) return ac.resume();
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone: грати й у беззвучному режимі
  ac = new (window.AudioContext || window.webkitAudioContext)();
  out = ac.createGain(); out.gain.value = .8;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 12;
  dest = ac.createMediaStreamDestination();
  const gol = ac.createGain(); gol.gain.value = 1.35; out.connect(lim); lim.connect(gol); gol.connect(ac.destination); gol.connect(dest);
  // телефон чи інша програма можуть приспати звук: будимо його за першої нагоди
  const budy = () => ac.state !== 'running' && ac.resume().catch(() => { }); for (const e of ['pointerup', 'touchend', 'keydown', 'focus']) addEventListener(e, budy); document.addEventListener('visibilitychange', budy); ac.onstatechange = budy; setInterval(budy, 2000);
  const n = ac.sampleRate * 1.8 | 0, ir = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .22; wet.connect(cv); cv.connect(out);
  return ac.resume();
}
export const stan = () => ac?.state;
export const stream = () => dest?.stream;
export const uvimk = v => { on = v; if (out) out.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .02); };
export const nota = q => NOTY[Math.max(0, Math.min(NOTY.length - 1, Math.round(q * (NOTY.length - 1))))]; // 0 коротка струна, 1 довга

function struna(m) { // Карплус-Стронг
  if (buf.has(m)) return buf.get(m);
  const sr = ac.sampleRate, N = sr * 2.6 | 0, b = ac.createBuffer(1, N, sr), x = b.getChannelData(0), P = sr / hz(m), S = .2, L = Math.floor(P - S), fr = P - S - L, r = new Float32Array(L + 2);
  let lp = 0; for (let i = 0; i < r.length; i++) { lp += ((Math.random() * 2 - 1) - lp) * .55; r[i] = lp; }
  const g = Math.pow(.001, P / sr / (m > 70 ? 2.6 : 4)); let k = 0, z = 0; const M = L + 1;
  for (let i = 0; i < N; i++) { const a = r[k], c = r[(k + 1) % M], s = a * fr + c * (1 - fr); x[i] = s; r[k] = g * ((1 - S) * s + S * z); z = s; k = (k + 1) % M; }
  let mx = 0; for (const s of x) mx = Math.max(mx, Math.abs(s)); for (let i = 0; i < N; i++) x[i] = Math.tanh(x[i] / mx * 4.5) * .75 * Math.min(1, (N - i) / 9000); // м'яке стиснення: атака не глушить довгий хвіст
  buf.set(m, b); return b;
}
export function shchyp(m, v = .6, pan = 0) {
  if (!ac) return; const s = ac.createBufferSource(); s.buffer = struna(m);
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900 + 7000 * v;
  const g = ac.createGain(); g.gain.value = .3 + .6 * v; let t = f;
  s.connect(f); if (ac.createStereoPanner) { t = ac.createStereoPanner(); t.pan.value = Math.max(-.8, Math.min(.8, pan)); f.connect(t); }
  t.connect(g); g.connect(out); g.connect(wet); s.start();
}
export function akord(i) { [[57, 64, 69, 72], [53, 60, 69, 76], [48, 64, 67, 74], [55, 62, 71, 74]][i % 4].forEach((n, k) => setTimeout(() => shchyp(n + 12, .32, k / 3 - .5), k * 38)); }
export function klats() {
  if (!ac) return; const n = ac.sampleRate * .09 | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 14);
  const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 1.4;
  const g = ac.createGain(); g.gain.value = .9; s.connect(f); f.connect(g); g.connect(out); g.connect(wet); s.start();
}
export function tik(q) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = 500 + 900 * q; g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g); g.connect(out); o.start(); o.stop(t + .06);
}
// голос струни, поки її тягнуть (як смичок): midi або null. Обертони потрібні, бо низів динамік телефона не грає
export function natyah(m, sila = 1) {
  if (!ac) return; const t = ac.currentTime;
  if (m == null) { if (hum) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, t, .05); for (const o of h.o) o.stop(t + .4); } return; }
  if (!hum) {
    const g = ac.createGain(), f = ac.createBiquadFilter(), v = ac.createOscillator(), vg = ac.createGain(); g.gain.value = 0; f.type = 'lowpass'; f.Q.value = 2; v.frequency.value = 5.6; vg.gain.value = 9; v.connect(vg);
    const o = [-5, 5].map(d => { const q = ac.createOscillator(); q.type = 'sawtooth'; q.detune.value = d; q.frequency.value = hz(m); vg.connect(q.detune); q.connect(f); q.start(); return q; });
    v.start(); f.connect(g); g.connect(out); g.connect(wet); hum = { o: [...o, v], s: o, f, g };
  }
  for (const q of hum.s) q.frequency.setTargetAtTime(hz(m), t, .035); hum.f.frequency.setTargetAtTime(900 + 1900 * sila, t, .05); hum.g.gain.setTargetAtTime(.13 + .07 * sila, t, .05);
}
