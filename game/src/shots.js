// LANTERN LINE — screenshot staging (?shot=cover|hint|pressure|victory).
//
// Each staged frame is a real game state reached through the real rules:
// the staging code starts a campaign, stamps actual differences through
// stamp(), buys actual hints through buyHint() and sets the clock the way
// a long search would leave it. Nothing is drawn specially for the camera;
// render.js cannot tell a staged frame from a played one. The four frames
// each sell a different part of the game at thumbnail size:
//
//   cover    Tea Garden mid-search: 4/9 found, 5 LEFT, streak burning,
//            twin lens open, "8 SCENES · 72 DIFFERENCES" in the header.
//   hint     Ferris Fair with a FOCUS hint: amber arrows in both pictures
//            plus the synchronised 2.2x lens on the target.
//   pressure Festival Stage at 0:09: red clock, flicker compare ON with
//            its cyan frame, 7/9 found, 2 LEFT.
//   victory  The exhibition cabinet: all eight paintings with brass
//            seals, 72/72 DIFFERENCES, final score and grade.

import { SCREEN, startCampaign, startScene, stamp, buyHint, nextScene } from "./state.js";
import { SCENES } from "./scenes.js";

export const SHOT_NAMES = ["cover", "hint", "pressure", "victory"];

/** Stamp differences by index through the real rules, oldest first. */
function stampIndexes(game, indexes, now) {
  const list = SCENES[game.sceneIndex].diffs;
  indexes.forEach((index, i) => {
    const slot = list[index].slot;
    // Stamp at the slot centre via the same geometry the click test uses.
    const { SLOTS } = stampIndexes.cache;
    const pt = SLOTS[slot];
    stamp(game, i % 2, pt.x, pt.y, now + i * 500);
  });
}
import { SLOTS } from "./scenes.js";
stampIndexes.cache = { SLOTS };

/** Play whole scenes cleanly, for campaign totals that add up. */
function clearScene(game, now) {
  const indexes = SCENES[game.sceneIndex].diffs.map((_, i) => i);
  stampIndexes(game, indexes, now);
}

export function stageShot(game, name, now = performance.now()) {
  if (!SHOT_NAMES.includes(name)) return false;
  // All staging stamps run on a clock that ends just before `now`, in
  // order, so the anti-double-click cooldown never eats a staged stamp
  // and no feedback animation is scheduled in the future.
  const base = now - 90000;
  startCampaign(game, "classic", base);

  if (name === "cover") {
    // Three scenes cleared cleanly, then Tea Garden (scene 4) mid-search.
    for (let s = 0; s < 3; s++) {
      game.timeLeft = 62 - s * 9;
      clearScene(game, base + s * 6000);
      nextScene(game, base + s * 6000 + 5000);
    }
    game.timeLeft = 62;
    stampIndexes(game, [0, 2, 4, 6], now - 4000);
    game.mouse.panel = 1;
    game.mouse.sx = 215;
    game.mouse.sy = 355;
    game.mouse.x = 606 + 215;
    game.mouse.y = 104 + 355;
    game.toast = null;
    game.lastFind = { index: 6, at: now - 700, points: 160 };
    game.flicker = true;
    return true;
  }

  if (name === "hint") {
    for (let s = 0; s < 2; s++) {
      game.timeLeft = 58 - s * 7;
      clearScene(game, base + s * 6000);
      nextScene(game, base + s * 6000 + 5000);
    }
    // Ferris Fair: three found, then two hint steps on the next target
    // (the chimney smoke, farthest from the last stamp).
    stampIndexes(game, [0, 3, 6], now - 4000);
    game.timeLeft = 54;
    buyHint(game, now - 1000);
    buyHint(game, now - 500);
    game.hintUntil = now + 60000;
    const target = SCENES[game.sceneIndex].diffs[game.hintTarget];
    const pt = SLOTS[target.slot];
    game.mouse.panel = 0;
    game.mouse.sx = pt.x;
    game.mouse.sy = pt.y;
    game.mouse.x = 14 + pt.x;
    game.mouse.y = 104 + pt.y;
    game.toast = null;
    return true;
  }

  if (name === "pressure") {
    for (let s = 0; s < 5; s++) {
      game.timeLeft = 55 - s * 6;
      clearScene(game, base + s * 6000);
      nextScene(game, base + s * 6000 + 5000);
    }
    // Festival Stage: seven stamped, clock bleeding, flicker running.
    // Lens off here: this frame sells flicker, the cover sells the lens.
    stampIndexes(game, [0, 1, 2, 3, 4, 5, 6], now - 6000);
    game.timeLeft = 9;
    game.flicker = true;
    game.lensOn = true;
    game.mouse.panel = 1; game.mouse.sx = 330; game.mouse.sy = 300; game.mouse.x = 606+330; game.mouse.y = 104+300;
    game.cursor.visible = true;
    game.cursor.panel = 1;
    game.cursor.x = 330;
    game.cursor.y = 300;
    game.toast = null;
    game.lastFind = { index: 6, at: now - 900, points: 220 };
    return true;
  }

  // victory: a full clean-ish campaign through all eight scenes.
  for (let s = 0; s < SCENES.length; s++) {
    game.timeLeft = 48 - s * 3;
    if (s === 4) {
      // One scrappy scene for honest stats: a miss and a hint on the way.
      stamp(game, 0, 290, 250, base + s * 6000);
      buyHint(game, base + s * 6000 + 600);
    }
    clearScene(game, base + s * 6000 + 1200);
    nextScene(game, base + s * 6000 + 5200);
  }
  game.screen = SCREEN.VICTORY;
  return true;
}

/**
 * Download one staged frame as a JPEG (?export=cover|hint|pressure|victory).
 * This is how the maker's screenshots/ files are produced: the same staged
 * state, rendered by the same draw(), saved straight from the canvas.
 */
export function exportShot(canvas, drawFrame, name) {
  const filenames = {
    cover: "1-cover-v2.jpg",
    hint: "2-hint-v2.jpg",
    pressure: "3-pressure-v2.jpg",
    victory: "4-victory-v2.jpg",
  };
  drawFrame();
  canvas.toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filenames[name] || `${name}.jpg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, "image/jpeg", 0.88);
}

/** Jump straight to a scene for inspection (?scene=1..8). */
export function stageScene(game, index, now = performance.now()) {
  startCampaign(game, "classic", now);
  game.scoreAtSceneStart = 0;
  startScene(game, index, now);
  return true;
}
