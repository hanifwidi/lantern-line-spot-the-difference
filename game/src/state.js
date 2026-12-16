// LANTERN LINE — game state and rules.
//
// One object holds the whole campaign: which screen we are on, the mode,
// the scene in play, what has been found, the clock, the streak, the hint
// in progress and the journal of stamped differences. Input mutates it
// through the functions here; render only reads it. Keeping the rules in
// one place is what makes the screenshot staging honest — a staged frame
// is just this state, set up the way real play would set it.

import { MODES, SCORE, HINT_STEPS, CLICK_SLACK } from "./config.js";
import { SCENES, TOTAL_DIFFS, sceneDiffs } from "./scenes.js";

export const SCREEN = {
  MENU: "menu",
  PLAY: "play",
  PAUSED: "paused",
  SCENE_CLEAR: "scene-clear",
  TIME_UP: "time-up",
  VICTORY: "victory",
};

export function createGame() {
  return {
    screen: SCREEN.MENU,
    modeId: "classic",
    sceneIndex: 0,
    // Per-scene play state, reset by startScene.
    found: new Set(),
    assisted: new Set(),
    timeLeft: 0,
    elapsed: 0,
    streak: 0,
    bestStreak: 0,
    misses: 0,
    hintsUsed: 0,
    hintTarget: -1,     // difference index the current hint chain points at
    hintStep: 0,         // 0 none, 1 quadrant, 2 focus, 3 reveal
    hintUntil: 0,        // timestamp the hint overlay fades
    flicker: false,
    lensOn: true,
    // Campaign totals.
    score: 0,
    scoreAtSceneStart: 0,
    totalFound: 0,
    totalMisses: 0,
    totalHints: 0,
    playSeconds: 0,
    cleared: new Array(SCENES.length).fill(null), // {stars, score, timeLeft}
    journal: [],         // {scene, label} in the order stamped
    // Transient feedback for render.
    toast: null,         // {text, until}
    lastFind: null,      // {index, at, points}
    lastMiss: null,      // {panel, x, y, at}
    floaters: [],        // {x, y, text, at, colour}
    cursor: { panel: 0, x: 290, y: 250, visible: false },
    mouse: { x: -100, y: -100, panel: -1, sx: 0, sy: 0 },
    lastStampAt: -Infinity,
    missTimes: [],
    lastTickSecond: -1,
    startedAt: 0,
  };
}

export const mode = (game) => MODES[game.modeId];
export const scene = (game) => SCENES[game.sceneIndex];
export const diffs = (game) => sceneDiffs(scene(game));
export const remaining = (game) => diffs(game).length - game.found.size;
export const isTimed = (game) => mode(game).seconds > 0;

/** Begin (or retry) a scene. Score rolls back to the scene-start value. */
export function startScene(game, index, now = performance.now()) {
  game.sceneIndex = index;
  game.screen = SCREEN.PLAY;
  game.found = new Set();
  game.assisted = new Set();
  game.timeLeft = mode(game).seconds;
  game.elapsed = 0;
  game.streak = 0;
  game.misses = 0;
  game.hintsUsed = 0;
  game.hintTarget = -1;
  game.hintStep = 0;
  game.hintUntil = 0;
  game.flicker = false;
  game.toast = null;
  game.lastFind = null;
  game.lastMiss = null;
  game.floaters = [];
  game.score = game.scoreAtSceneStart;
  game.lastTickSecond = -1;
  game.startedAt = now;
  return game;
}

/** Start a fresh campaign in a mode, from the menu or the victory screen. */
export function startCampaign(game, modeId, now = performance.now()) {
  game.modeId = modeId;
  game.score = 0;
  game.scoreAtSceneStart = 0;
  game.totalFound = 0;
  game.totalMisses = 0;
  game.totalHints = 0;
  game.playSeconds = 0;
  game.bestStreak = 0;
  game.cleared = new Array(SCENES.length).fill(null);
  game.journal = [];
  return startScene(game, 0, now);
}

/**
 * Stamp a point in scene coordinates. Returns an event describing what
 * happened: {type:"found", diff, points, assisted, streak},
 * {type:"miss"}, {type:"already"}, {type:"cooldown"} or {type:"ignored"}.
 * A 400ms cooldown after any stamp stops a double-click from double-punishing.
 */
export function stamp(game, panel, x, y, now = performance.now()) {
  if (game.screen !== SCREEN.PLAY) return { type: "ignored" };
  if (now - game.lastStampAt < 400) return { type: "cooldown" };
  game.lastStampAt = now;

  const list = diffs(game);
  // Nearest unfound difference within its radius + slack wins; an already
  // found difference under the stamp is a free pass, never a penalty.
  let best = null;
  let bestDist = Infinity;
  let onFound = false;
  for (const diff of list) {
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (game.found.has(diff.index)) {
      if (dist <= diff.r + CLICK_SLACK) onFound = true;
      continue;
    }
    if (dist <= diff.r + CLICK_SLACK && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  if (!best) {
    if (onFound) return { type: "already" };
    game.misses += 1;
    game.totalMisses += 1;
    game.missTimes = [...(game.missTimes||[]).filter(t=>now-t<2500), now];
    const spam = game.missTimes.length >= 3;
    if (spam) game.streak = 0;
    if (isTimed(game) && spam) game.timeLeft = Math.max(0, game.timeLeft - SCORE.missSeconds);
    game.lastMiss = { panel, x, y, at: now };
    game.toast = { text: spam ? "Spam guard — streak reset" : "Grace miss — streak kept, look again", until: now + 1600 };
    return { type: "miss" };
  }

  const assisted = game.hintTarget === best.index && game.hintStep > 0;
  game.found.add(best.index);
  game.totalFound += 1;
  if (assisted) game.assisted.add(best.index);
  let points;
  if (assisted) {
    points = SCORE.assisted;
    game.hintTarget = -1;
    game.hintStep = 0;
  } else {
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    points = Math.min(SCORE.base + (game.streak - 1) * SCORE.streakStep, SCORE.streakCap);
  }
  points *= mode(game).scoreMul;
  game.score += points;
  game.journal.push({ scene: scene(game).name, label: best.label });
  game.lastFind = { index: best.index, at: now, points };
  game.toast = { text: best.label, until: now + 2400 };
  game.floaters.push({ x: best.x, y: best.y - best.r, text: `+${points}`, at: now, colour: assisted ? "#b8c0ff" : "#ffd166" });

  const cleared = game.found.size === list.length;
  if (cleared) finishScene(game, now);
  return { type: "found", diff: best, points, assisted, streak: game.streak, cleared };
}

/**
 * Buy the next hint step. The chain sticks to one target difference until
 * it is found: QUADRANT brackets its quarter, FOCUS arrows close in,
 * REVEAL rings the exact spot. Each step costs time in timed modes.
 */
export function buyHint(game, now = performance.now()) {
  if (game.screen !== SCREEN.PLAY) return { type: "ignored" };
  const list = diffs(game);
  if (game.hintTarget < 0 || game.found.has(game.hintTarget)) {
    // Pick the unfound difference the player is least likely to have
    // noticed: the one farthest from their last find, ties broken by order.
    const last = game.lastFind ? list[game.lastFind.index] : null;
    let pick = -1;
    let pickScore = -Infinity;
    for (const diff of list) {
      if (game.found.has(diff.index)) continue;
      const score = last ? Math.hypot(diff.x - last.x, diff.y - last.y) : -diff.index;
      if (score > pickScore) { pickScore = score; pick = diff.index; }
    }
    if (pick < 0) return { type: "ignored" };
    game.hintTarget = pick;
    game.hintStep = 0;
  }
  if (game.hintStep >= HINT_STEPS.length) return { type: "maxed" };
  const step = HINT_STEPS[game.hintStep];
  const cost = Math.round(step.seconds * mode(game).hintMul);
  if (isTimed(game) && game.timeLeft <= cost) {
    game.toast = { text: "Not enough time left for that hint", until: now + 1600 };
    return { type: "unaffordable" };
  }
  if (isTimed(game)) game.timeLeft -= cost;
  game.hintStep += 1;
  game.hintsUsed += 1;
  game.totalHints += 1;
  game.streak = 0;
  game.hintUntil = now + 6000;
  const names = ["", "FIREFLY 1/3 — whisper: check the glowing quarter", "FIREFLY 2/3 — follow the fireflies closing in", "FIREFLY 3/3 — stamp the pulsing ring"];
  game.toast = { text: cost > 0 ? `${names[game.hintStep]} (−${cost}s)` : names[game.hintStep], until: now + 2400 };
  return { type: "hint", step: game.hintStep, target: game.hintTarget, cost };
}

/** Scene complete: bank leftover time, award stars, move to the clear screen. */
export function finishScene(game, now = performance.now()) {
  const bank = isTimed(game) ? Math.floor(game.timeLeft) * SCORE.bankPerSecond * mode(game).scoreMul : 0;
  game.score += bank;
  game.playSeconds += game.elapsed;
  const clean = game.misses === 0 && game.hintsUsed === 0;
  const stars = clean ? 3 : game.misses + game.hintsUsed <= 3 ? 2 : 1;
  game.cleared[game.sceneIndex] = {
    stars,
    score: game.score - game.scoreAtSceneStart,
    bank,
    timeLeft: Math.floor(game.timeLeft),
    misses: game.misses,
    hints: game.hintsUsed,
  };
  game.screen = SCREEN.SCENE_CLEAR;
  game.toast = null;
  return { bank, stars };
}

/** Advance after the clear screen: next scene, or victory after the eighth. */
export function nextScene(game, now = performance.now()) {
  if (game.sceneIndex >= SCENES.length - 1) {
    game.screen = SCREEN.VICTORY;
    return { type: "victory" };
  }
  game.scoreAtSceneStart = game.score;
  startScene(game, game.sceneIndex + 1, now);
  return { type: "scene", index: game.sceneIndex };
}

/** Jump to any scene from the menu grid (all scenes are open to practise). */
export function jumpToScene(game, index, now = performance.now()) {
  game.scoreAtSceneStart = game.score;
  return startScene(game, index, now);
}

/**
 * Advance the clock. Returns "tick" once per second under ten seconds,
 * "time-up" when the clock runs out, otherwise null.
 */
export function tickClock(game, dtSeconds, now = performance.now()) {
  if (game.screen !== SCREEN.PLAY) return null;
  game.elapsed += dtSeconds;
  if (!isTimed(game)) return null;
  game.timeLeft -= dtSeconds;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.screen = SCREEN.TIME_UP;
    return "time-up";
  }
  const whole = Math.ceil(game.timeLeft);
  if (whole <= 10 && whole !== game.lastTickSecond) {
    game.lastTickSecond = whole;
    return "tick";
  }
  void now;
  return null;
}

/** Campaign grade for the victory screen, from score against a par line. */
export function campaignGrade(game) {
  const par = TOTAL_DIFFS * 150;
  const ratio = game.score / par;
  if (game.totalFound < TOTAL_DIFFS) return "—";
  if (ratio >= 1.25) return "S";
  if (ratio >= 1.05) return "A";
  if (ratio >= 0.85) return "B";
  if (ratio >= 0.65) return "C";
  return "D";
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
