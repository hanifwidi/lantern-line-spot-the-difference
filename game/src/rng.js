// Deterministic pseudo-random helpers.
//
// Both printings of a scene must be identical except for the nine authored
// differences, so every "random" star, roof tile and cobble comes from a
// seeded generator: same seed, same picture, every frame, both panels.
// Nothing in the game uses Math.random for anything the player can see.

/** Mulberry32: tiny, fast, good enough for stars and cobbles. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A generator bound to one scene seed, with the helpers painters want. */
export function seeded(seed) {
  const next = mulberry32(seed);
  return {
    next,
    range(lo, hi) { return lo + next() * (hi - lo); },
    int(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(next() * list.length) % list.length]; },
    chance(p) { return next() < p; },
  };
}

/** Stable string hash, for deriving per-scene seeds from scene names. */
export function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Clamp helper shared by painters and input. */
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Linear interpolation, for animations that must land exactly. */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Ease-out cubic: marker rings and toasts settle instead of stopping dead. */
export function easeOut(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}
