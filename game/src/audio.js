// LANTERN LINE — synthesized sound, no audio files.
//
// Every sound is built from oscillators and filtered noise at play time:
// a glass chime that climbs with the streak, a wooden knock for a miss,
// a paper stamp thump, hint bells, a ticking clock under ten seconds and
// a small festival fanfare when a scene is cleared. The AudioContext is
// created lazily on the first user gesture, as browsers require, and the
// whole module is safe to call before that (it simply stays silent).

let ctx = null;
let master = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
  if (master) master.gain.value = muted ? 0 : 0.9;
}
export function isMuted() { return muted; }

/** Create/resume the context. Call from any click or key handler. */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
}

function tone(freq, { type = "sine", dur = 0.25, gain = 0.22, delay = 0, slideTo = null } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.12, gain = 0.2, delay = 0, freq = 900, q = 1.2 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// A pentatonic ladder for finds: the chime climbs as the streak grows, so a
// long clean run literally sounds better than a scrappy one.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];

export const sfx = {
  /** Stamp thump + glass chime; pitch rises with the streak. */
  found(streak = 1) {
    noiseBurst({ dur: 0.09, gain: 0.28, freq: 420, q: 0.8 });
    const note = LADDER[Math.min(streak - 1, LADDER.length - 1)];
    tone(note, { type: "sine", dur: 0.42, gain: 0.24 });
    tone(note * 2, { type: "sine", dur: 0.3, gain: 0.08, delay: 0.02 });
    if (streak >= 3) tone(note * 1.5, { type: "triangle", dur: 0.36, gain: 0.12, delay: 0.05 });
    if (streak >= 5) tone(note * 2.5, { type: "sine", dur: 0.4, gain: 0.07, delay: 0.09 });
  },
  /** A duller, lower chime for a hint-assisted find. */
  assisted() {
    noiseBurst({ dur: 0.09, gain: 0.22, freq: 380, q: 0.8 });
    tone(440, { type: "triangle", dur: 0.34, gain: 0.18 });
    tone(660, { type: "sine", dur: 0.3, gain: 0.08, delay: 0.04 });
  },
  /** Wooden knock and a falling buzz for a wrong stamp. */
  miss() {
    noiseBurst({ dur: 0.1, gain: 0.3, freq: 240, q: 2.2 });
    tone(196, { type: "square", dur: 0.22, gain: 0.07, slideTo: 147 });
  },
  /** Hint bells: one, two, three notes for the three hint steps. */
  hint(step) {
    for (let i = 0; i < step; i++) {
      tone(1046.5 * Math.pow(1.122, i), { type: "sine", dur: 0.34, gain: 0.15, delay: i * 0.09 });
    }
  },
  /** UI click, soft as a paper lantern being tapped. */
  click() {
    tone(740, { type: "triangle", dur: 0.09, gain: 0.1 });
  },
  /** The last-ten-seconds tick. */
  tick() {
    tone(1180, { type: "square", dur: 0.045, gain: 0.05 });
  },
  /** Scene cleared: a three-note festival flourish over a drum roll. */
  sceneClear() {
    noiseBurst({ dur: 0.4, gain: 0.1, freq: 300, q: 0.7 });
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, { type: "triangle", dur: 0.5, gain: 0.2, delay: i * 0.11 });
    });
    tone(261.63, { type: "sine", dur: 0.8, gain: 0.16, delay: 0.33 });
  },
  /** Time up: two descending notes, no drama. */
  timeUp() {
    tone(392, { type: "triangle", dur: 0.34, gain: 0.18 });
    tone(311, { type: "triangle", dur: 0.5, gain: 0.18, delay: 0.2 });
  },
  /** Campaign victory: the full fanfare with a shimmering top. */
  victory() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      tone(f, { type: "triangle", dur: 0.55, gain: 0.2, delay: i * 0.13 });
    });
    for (let i = 0; i < 10; i++) {
      tone(1567.98 * Math.pow(1.059, i % 5), { type: "sine", dur: 0.3, gain: 0.05, delay: 0.7 + i * 0.07 });
    }
    noiseBurst({ dur: 0.7, gain: 0.07, freq: 5200, q: 0.5, delay: 0.65 });
  },
};
