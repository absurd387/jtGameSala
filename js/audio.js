// Audio: tiny synth, no files.
(() => {
const LV = [0, .3, .65, 1];
let ac, master, sfx, mus, bus, noise, next = 0, step = 0;
const init = () => { if (ac) { if (ac.state !== 'running') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(master); mus.connect(master); bus = sfx; window.Snd.volume(); noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
const tone = (f, f2, t, type, v, at = 0) => { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(bus); o.start(n); o.stop(n + t); };
const hiss = (f, t, v, q = 1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime; s.buffer = noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, n); b.frequency.exponentialRampToValueAtTime(f * .35, n + t); b.Q.value = q; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); s.connect(b).connect(g).connect(bus); s.start(n); s.stop(n + t); };
const S = {
  swing: () => hiss(1800, .12, .22), hit: () => { hiss(700, .1, .5); tone(170, 60, .11, 'square', .13); }, kill: () => { tone(220, 45, .28, 'sawtooth', .12); hiss(400, .2, .4); },
  hurt: () => { tone(300, 90, .22, 'sawtooth', .2); }, dash: () => hiss(900, .2, .25, .6), spin: () => { hiss(2200, .35, .35, .6); tone(240, 620, .3, 'triangle', .16); },
  coin: () => { tone(980, 980, .06, 'square', .05); tone(1470, 1470, .1, 'square', .05, .05); }, buy: () => [523, 659, 784].forEach((f, i) => tone(f, f, .14, 'triangle', .18, i * .07)),
  flower: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, f, .26, 'sine', .16, i * .07)), kid: () => [784, 1047].forEach((f, i) => tone(f, f * 1.1, .14, 'sine', .2, i * .12)),
  rescue: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .3, 'triangle', .2, i * .09)), level: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, .22, 'square', .07, i * .08)),
  bark: () => [0, .17].forEach(a => { tone(330, 120, .11, 'sawtooth', .2, a); tone(170, 80, .12, 'square', .12, a); }),
  groan: () => tone(95 + Math.random() * 40, 60, .5, 'sawtooth', .05), boss: () => { tone(90, 40, .8, 'sawtooth', .3); hiss(300, .6, .5); }, wave: () => { tone(130, 420, .35, 'square', .12); }, no: () => tone(180, 140, .16, 'square', .09),
};
// Slow pentatonic plucks with a bass pulse. Tension raises the tempo.
const SC = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], PH = [0, 3, 5, 4, 2, 3, 1, 0, 2, 4, 6, 5, 3, 2, 1, 2];
window.Snd = {
  init, hold(on) { if (!ac) return; const p = on ? ac.suspend() : ac.resume(); if (p) p.catch(() => {}); }, play(n) { if (ac && UI.set.sfx && ac.state === 'running') try { bus = sfx; S[n](); } catch (e) { console.warn(e); } },
  volume() { if (ac) { sfx.gain.value = LV[UI.set.sfx]; mus.gain.value = LV[window.UI?.set.music]; } },
  music(tension) { if (!ac || !window.UI?.set.music || ac.state !== 'running') return; bus = mus; const n = ac.currentTime; if (next < n) next = n + .05; if (next - n > .1) return; const d = tension > 1 ? .17 : tension > .4 ? .23 : .32, at = next - n; if (step % 2 === 0 || Math.random() < .35) { const f = SC[PH[(step >> 1) % 16]]; tone(f, f * .995, .55, 'triangle', .055, at); } if (step % 8 === 0) tone([110, 82.4, 98, 73.4][(step >> 4) % 4], 55, .7, 'sine', .15, at); if (tension > .4 && step % 4 === 0) tone(70, 38, .12, 'sine', .22, at); step++; next += d; },
};
})();
