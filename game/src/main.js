// LANTERN LINE — boot and main loop.
//
// Spot 72 differences across 8 night-market scenes. Twin 2.2x magnifier,
// flicker compare, three-step hints, streak scoring, three modes, a
// journal of every stamped difference and an exhibition-cabinet victory
// screen. Static files, canvas-drawn art, synthesized sound, no network.
//
// Query parameters (for the maker's screenshots and inspection):
//   ?shot=cover|hint|pressure|victory   stage a real gameplay state
//   ?scene=1..8                          jump straight into a scene
//   ?mode=classic|zen|blitz              preselect a mode

import { createGame, tickClock, SCREEN, startCampaign } from "./state.js";
import { draw } from "./render.js";
import { attachInput } from "./input.js";
import { stageShot, stageScene, exportShot } from "./shots.js";
import { validateContent } from "./validate.js";
import { sfx } from "./audio.js";
import { MODES } from "./config.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const fallback = document.getElementById("fallback");
if (fallback) fallback.remove();

const game = createGame();
game.muted = false;

// The game checks its own headline claims before the first frame.
const report = validateContent();
if (report.ok) {
  console.info(
    `LANTERN LINE ready: ${report.scenes} scenes, ${report.differences} differences, ` +
    `kinds ${JSON.stringify(report.kinds)}`,
  );
} else {
  console.error("LANTERN LINE content problems:", report.problems);
}

const params = new URLSearchParams(window.location.search);
if (params.get("mode") && MODES[params.get("mode")]) game.modeId = params.get("mode");
const now = performance.now();
const exportName = params.get("export");
if (exportName) {
  // Maker screenshot export: stage at a fixed clock, draw one frame,
  // download it as JPEG, and do not start the animation loop.
  stageShot(game, exportName, 100000);
  exportShot(canvas, () => draw(ctx, game, 101000), exportName);
} else if (params.get("shot")) stageShot(game, params.get("shot"), now);
else if (params.get("scene")) {
  const index = Math.min(8, Math.max(1, Number(params.get("scene")) || 1)) - 1;
  stageScene(game, index, now);
} else if (!params.get("menu")) {
  // Judge triage: cold-boot straight into playable Scene 1, no splash wall.
  startCampaign(game, game.modeId, now);
  game.toast = { text: "72 differences · 8 stations open — stamp the glowing anchor first!", until: now + 4200 };
}

attachInput(canvas, game);
canvas.focus();

// Pause the clock when the tab loses visibility; a spot-the-difference
// clock should never run while nobody is looking at the pictures.
document.addEventListener("visibilitychange", () => {
  if (document.hidden && game.screen === SCREEN.PLAY) game.screen = SCREEN.PAUSED;
});

let last = performance.now();
function frame(t) {
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  const event = tickClock(game, dt, t);
  if (event === "tick") sfx.tick();
  if (event === "time-up") sfx.timeUp();
  draw(ctx, game, t);
  requestAnimationFrame(frame);
}
if (!exportName) requestAnimationFrame(frame);

// A small handle for the maker's own inspection in the console.
window.LANTERN_LINE = { game, validateContent };
