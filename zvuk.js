// Увесь звук синтезується тут, жодного файлу.
const NOTY = [84, 81, 79, 76, 74, 72, 69, 67, 64, 62, 60, 57, 55, 52, 50, 45];
let ac, out, wet, dest, buf = new Map(), hum = null, on = true;
const hz = m => 440 * 2 ** ((m - 69) / 12);

export function start() {
  if (ac) return ac.resume();
  ac = new (window.AudioContext || window.webkitAudioContext)();
  out = ac.createGain(); out.gain.value = .8;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 12;
  dest = ac.createMediaStreamDestination();
  out.connect(lim); lim.connect(ac.destination); lim.connect(dest);
  const n = ac.sampleRate * 1.8 | 0, ir = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .22; wet.connect(cv); cv.connect(out);
  return ac.resume();
}
export const stream = () => dest?.stream;
export const uvimk = v => { on = v; if (out) out.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .02); };
export const nota = q => NOTY[Math.max(0, Math.min(NOTY.length - 1, Math.round(q * (NOTY.length - 1))))]; // 0 коротка струна, 1 довга

function struna(m) { // Карплус-Стронг
  if (buf.has(m)) return buf.get(m);
  const sr = ac.sampleRate, N = sr * 2.6 | 0, b = ac.createBuffer(1, N, sr), x = b.getChannelData(0), P = sr / hz(m), L = Math.floor(P - .5), fr = P - .5 - L, r = new Float32Array(L + 2);
  let lp = 0; for (let i = 0; i < r.length; i++) { lp += ((Math.random() * 2 - 1) - lp) * .55; r[i] = lp; }
  const g = Math.pow(.001, P / sr / (m > 70 ? 1.6 : 2.6)); let k = 0, z = 0; const M = L + 1;
  for (let i = 0; i < N; i++) { const a = r[k], c = r[(k + 1) % M], s = a * fr + c * (1 - fr); x[i] = s; r[k] = g * .5 * (s + z); z = s; k = (k + 1) % M; }
  let mx = 0; for (const s of x) mx = Math.max(mx, Math.abs(s)); for (let i = 0; i < N; i++) x[i] *= .8 / mx * Math.min(1, (N - i) / 3000);
  buf.set(m, b); return b;
}
export function shchyp(m, v = .6, pan = 0) {
  if (!ac) return; const s = ac.createBufferSource(); s.buffer = struna(m);
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900 + 7000 * v;
  const g = ac.createGain(); g.gain.value = .12 + .5 * v; let t = f;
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
// гул, поки струну тягнуть: midi або null
export function natyah(m, sila = 1) {
  if (!ac) return; const t = ac.currentTime;
  if (m == null) { if (hum) { hum.g.gain.setTargetAtTime(0, t, .03); hum.o.stop(t + .25); hum = null; } return; }
  if (!hum) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(m); g.gain.value = 0; o.connect(g); g.connect(out); o.start(); hum = { o, g }; }
  hum.o.frequency.setTargetAtTime(hz(m), t, .03); hum.g.gain.setTargetAtTime(.09 * sila, t, .04);
}
