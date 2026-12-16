/* THE ALMOST ATLAS — synthesized sound, no audio files.
   A soft pad chord per plate, paper-and-glass UI sounds, and a small
   ascending chime ladder as differences are found. */
"use strict";
const AtlasAudio = (() => {
  let ctx = null, master = null, padNodes = [], enabled = true, started = false;
  const PLATE_ROOTS = [220, 196, 174.61, 261.63, 146.83, 246.94, 164.81, 130.81];

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = enabled ? 0.9 : 0;
    master.connect(ctx.destination);
    return true;
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (when || 0);
    const o = ctx.createOscillator(), gn = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gn.gain.setValueAtTime(0, t0);
    gn.gain.linearRampToValueAtTime(vol || 0.16, t0 + 0.015);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn); gn.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(dur, vol, freq, when) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (when || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 1800; f.Q.value = 0.8;
    const gn = ctx.createGain(); gn.gain.value = vol || 0.1;
    src.connect(f); f.connect(gn); gn.connect(master);
    src.start(t0);
  }
  function startPad(plateIdx) {
    if (!ensure()) return;
    stopPad();
    const root = PLATE_ROOTS[plateIdx % PLATE_ROOTS.length];
    const ratios = [1, 1.5, 2, 2.52];
    const padGain = ctx.createGain(); padGain.gain.value = 0;
    padGain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 2.2);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    padGain.connect(lp); lp.connect(master);
    padNodes = [padGain];
    ratios.forEach((r, i) => {
      const o = ctx.createOscillator();
      o.type = i < 2 ? "triangle" : "sine";
      o.frequency.value = root * r;
      o.detune.value = (i - 1.5) * 4;
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.07 + i * 0.031; lg.gain.value = 0.012;
      lfo.connect(lg); lg.connect(padGain.gain);
      o.connect(padGain); o.start(); lfo.start();
      padNodes.push(o, lfo);
    });
    started = true;
  }
  function stopPad() {
    for (const n of padNodes) { try { n.stop ? n.stop() : n.disconnect(); } catch (e) { /* already stopped */ } }
    padNodes = [];
  }
  return {
    unlock(plateIdx) { if (ensure() && !started) startPad(plateIdx || 0); },
    setPlate(i) { if (ctx) startPad(i); },
    setEnabled(on) {
      enabled = on;
      if (master) master.gain.linearRampToValueAtTime(on ? 0.9 : 0, ctx.currentTime + 0.15);
    },
    isEnabled() { return enabled; },
    found(combo) {
      const base = 523.25 * Math.pow(2, Math.min(combo - 1, 9) / 12);
      tone(base, 0.34, "sine", 0.2);
      tone(base * 1.5, 0.42, "sine", 0.14, 0.07);
      tone(base * 2, 0.5, "triangle", 0.1, 0.14);
      noise(0.08, 0.05, 3200);
    },
    wrong() { tone(196, 0.22, "triangle", 0.14, 0, 147); noise(0.1, 0.06, 500); },
    hint() { tone(880, 0.3, "sine", 0.12); tone(1174.66, 0.4, "sine", 0.1, 0.12); },
    click() { noise(0.045, 0.07, 2400); tone(660, 0.07, "triangle", 0.05); },
    page() { noise(0.22, 0.09, 1100); },
    complete() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.7, "sine", 0.16, i * 0.13));
      tone(261.63, 1.4, "triangle", 0.12, 0.1);
      noise(0.5, 0.04, 4200, 0.2);
    },
    tick() { tone(1046.5, 0.06, "square", 0.035); },
    ghost() { tone(392, 0.3, "sine", 0.07, 0, 330); },
  };
})();
