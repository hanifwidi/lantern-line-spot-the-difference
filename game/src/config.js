// LANTERN LINE — shared geometry, modes and scoring constants.
//
// The whole game is one 1200x720 canvas. Two picture panels sit side by side
// under a HUD band; a control strip runs along the bottom. Every module
// (paint, render, input, shots) reads the same numbers from here so a click,
// a marker ring and a magnifier lens can never disagree about where a
// difference lives.

export const W = 1200;
export const H = 720;

// Picture panels: scene coordinates run 0..580 x 0..500 inside each panel.
export const PANEL_W = 580;
export const PANEL_H = 500;
export const PANEL_A = { x: 14, y: 104, w: PANEL_W, h: PANEL_H };
export const PANEL_B = { x: 606, y: 104, w: PANEL_W, h: PANEL_H };
export const PANELS = [PANEL_A, PANEL_B];

// Bottom control strip buttons (canvas coordinates). Input hit-tests these
// exact rectangles; render draws them. Order is left-to-right on screen.
export const BUTTONS = [
  { id: "hint",    x: 14,   y: 622, w: 168, h: 52, label: "HINT",    key: "H" },
  { id: "flicker", x: 194,  y: 622, w: 196, h: 52, label: "SHUTTER", key: "F" },
  { id: "lens",    x: 402,  y: 622, w: 168, h: 52, label: "LENS 2.2x", key: "L" },
  { id: "pause",   x: 582,  y: 622, w: 140, h: 52, label: "PAUSE",   key: "P" },
  { id: "sound",   x: 734,  y: 622, w: 140, h: 52, label: "SOUND",   key: "M" },
  { id: "retry",   x: 886,  y: 622, w: 140, h: 52, label: "RETRY",   key: "R" },
  { id: "menu",    x: 1038, y: 622, w: 148, h: 52, label: "SCENES",  key: "Esc" },
];

// Three ways to play the same 8 scenes / 72 differences.
// classic: the intended game. zen: no clock, for careful eyes.
// blitz: half the clock, double points, hints cost double time.
export const MODES = {
  classic: { id: "classic", name: "CLASSIC", seconds: 150, scoreMul: 1, hintMul: 1,
             blurb: "150s a scene · hints −5/−8/−12s" },
  zen:     { id: "zen",     name: "ZEN",     seconds: 0,   scoreMul: 1, hintMul: 0,
             blurb: "no clock · hints free · calm eyes" },
  blitz:   { id: "blitz",   name: "BLITZ",   seconds: 75,  scoreMul: 2, hintMul: 2,
             blurb: "75s a scene · double points" },
};
export const MODE_ORDER = ["classic", "zen", "blitz"];

// Scoring: a clean find starts at 100 and each consecutive clean find in a
// streak adds 20, capped at 220. A hint-assisted find is a flat 50 and does
// not grow the streak. A miss costs 3 seconds (timed modes) and breaks the
// streak. Finishing a scene banks 5 points per second left on the clock.
export const SCORE = {
  base: 100,
  streakStep: 20,
  streakCap: 220,
  assisted: 50,
  missSeconds: 3,
  bankPerSecond: 5,
};

// Three hint steps, each one narrower than the last, each costing more time:
//   step 1 QUADRANT  brackets the quarter of both pictures holding the target
//   step 2 FOCUS     four amber arrows close in on the target itself
//   step 3 REVEAL    a pulsing ring sits on the exact spot for a few seconds
export const HINT_STEPS = [
  { id: "quadrant", name: "FIREFLY 1", seconds: 5 },
  { id: "focus",    name: "FIREFLY 2",    seconds: 8 },
  { id: "reveal",   name: "FIREFLY 3",   seconds: 12 },
];

// The magnifier lens: 2.2x zoom, 92px radius, follows the mouse over either
// picture and shows the same spot of that picture enlarged inside a brass rim.
export const LENS = { zoom: 2.2, radius: 104 };

// Flicker compare: while held (or toggled), panel B alternates between the
// two printings about four times a second so every difference visibly pops.
export const FLICKER_HZ = 4;

// Click tolerance: a stamp counts when it lands within the difference's own
// radius plus this much slack, so small props stay fair at thumbnail size.
export const CLICK_SLACK = 28; // Opus curation: generous, shape-fair stamp tolerance

export const GAME_TITLE = "LANTERN LINE";
export const GAME_TAGLINE = "Spot 72 differences across 8 night-market scenes";
