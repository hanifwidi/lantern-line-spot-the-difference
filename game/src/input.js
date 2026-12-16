// LANTERN LINE — input: mouse, keyboard and the bottom control strip.
//
// Mouse: hover drives the synchronised twin lens; a click stamps whichever
// picture was clicked (a difference can be stamped from either printing,
// including the empty spot where a missing prop should be).
// Keyboard: arrows move a twin cursor shown in both pictures at once,
// Shift makes fine steps, Enter/Space stamps, A/B jump the cursor between
// panels. H/F/L/P/M/R/Esc mirror the on-screen buttons exactly, because
// both routes call the same handlers here.

import { PANELS, PANEL_W, PANEL_H, BUTTONS } from "./config.js";
import { SCREEN, stamp, buyHint, startScene, startCampaign, jumpToScene, nextScene } from "./state.js";
import { LAYOUT } from "./render.js";
import { sfx, unlockAudio, setMuted, isMuted } from "./audio.js";
import { clamp } from "./rng.js";

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function panelAt(game, x, y) {
  for (const [i, panel] of PANELS.entries()) {
    if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
      return { panel: i, sx: x - panel.x, sy: y - panel.y };
    }
  }
  return { panel: -1, sx: 0, sy: 0 };
}

export function attachInput(canvas, game) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener("pointermove", (event) => {
    const { x, y } = toCanvas(event);
    game.mouse.x = x;
    game.mouse.y = y;
    const hit = panelAt(game, x, y);
    game.mouse.panel = hit.panel;
    game.mouse.sx = hit.sx;
    game.mouse.sy = hit.sy;
    if (hit.panel >= 0) {
      game.cursor.panel = hit.panel;
      game.cursor.x = hit.sx;
      game.cursor.y = hit.sy;
    }
  });

  canvas.addEventListener("pointerleave", () => {
    game.mouse.panel = -1;
    game.mouse.x = -100;
    game.mouse.y = -100;
  });

  canvas.addEventListener("pointerdown", (event) => {
    unlockAudio();
    canvas.focus();
    const { x, y } = toCanvas(event);
    handleClick(game, x, y);
  });

  canvas.addEventListener("keydown", (event) => {
    unlockAudio();
    if (handleKey(game, event)) event.preventDefault();
  });
}

export function handleClick(game, x, y, now = performance.now()) {
  // Menu: start, mode cards, scene grid.
  if (game.screen === SCREEN.MENU) {
    if (inRect(x, y, LAYOUT.menuStart)) {
      sfx.click();
      if (game.totalFound > 0 && game.cleared.some((c) => !c)) {
        const next = game.cleared.findIndex((c) => !c);
        game.scoreAtSceneStart = game.score;
        startScene(game, next, now);
      } else {
        startCampaign(game, game.modeId, now);
      }
      return;
    }
    for (const card of LAYOUT.menuModes) {
      if (inRect(x, y, card)) {
        game.modeId = card.id;
        sfx.click();
        return;
      }
    }
    for (const card of LAYOUT.menuScenes) {
      if (inRect(x, y, card)) {
        sfx.click();
        jumpToScene(game, card.index, now);
        return;
      }
    }
    return;
  }

  if (game.screen === SCREEN.VICTORY) {
    if (inRect(x, y, LAYOUT.victoryAgain)) { sfx.click(); startCampaign(game, game.modeId, now); }
    if (inRect(x, y, LAYOUT.victoryMenu)) { sfx.click(); game.screen = SCREEN.MENU; }
    return;
  }

  if (game.screen === SCREEN.PAUSED) {
    if (inRect(x, y, LAYOUT.pauseResume)) { sfx.click(); game.screen = SCREEN.PLAY; }
    else if (inRect(x, y, LAYOUT.pauseRetry)) { sfx.click(); startScene(game, game.sceneIndex, now); }
    else if (inRect(x, y, LAYOUT.pauseMenu)) { sfx.click(); game.screen = SCREEN.MENU; }
    return;
  }

  if (game.screen === SCREEN.SCENE_CLEAR) {
    if (inRect(x, y, LAYOUT.clearNext)) {
      sfx.click();
      const result = nextScene(game, now);
      if (result.type === "victory") sfx.victory();
    } else if (inRect(x, y, LAYOUT.clearMenu)) {
      sfx.click();
      game.screen = SCREEN.MENU;
    }
    return;
  }

  if (game.screen === SCREEN.TIME_UP) {
    if (inRect(x, y, LAYOUT.timeUpRetry)) { sfx.click(); startScene(game, game.sceneIndex, now); }
    else if (inRect(x, y, LAYOUT.timeUpMenu)) { sfx.click(); game.screen = SCREEN.MENU; }
    return;
  }

  for (const stop of LAYOUT.routeRibbon) {
    if (inRect(x, y, stop)) { sfx.click(); jumpToScene(game, stop.index, now); return; }
  }
  // Play: control strip first, then the pictures.
  for (const btn of BUTTONS) {
    if (inRect(x, y, btn)) {
      pressButton(game, btn.id, now);
      return;
    }
  }
  const hit = panelAt(game, x, y);
  if (hit.panel >= 0) doStamp(game, hit.panel, hit.sx, hit.sy, now);
}

export function pressButton(game, id, now = performance.now()) {
  switch (id) {
    case "hint": {
      const result = buyHint(game, now);
      if (result.type === "hint") sfx.hint(result.step);
      break;
    }
    case "flicker":
      game.flicker = !game.flicker;
      game.toast = { text: game.flicker ? "Shutter Pulse ON — loupe alternates A/B locally" : "Shutter Pulse OFF", until: now + 1800 };
      sfx.click();
      break;
    case "lens":
      game.lensOn = !game.lensOn;
      game.toast = { text: game.lensOn ? "Twin magnifier lens ON (2.2x, both pictures)" : "Magnifier lens OFF", until: now + 1800 };
      sfx.click();
      break;
    case "pause":
      if (game.screen === SCREEN.PLAY) { game.screen = SCREEN.PAUSED; sfx.click(); }
      break;
    case "sound":
      setMuted(!isMuted());
      game.muted = isMuted();
      if (!game.muted) sfx.click();
      break;
    case "retry":
      sfx.click();
      startScene(game, game.sceneIndex, now);
      break;
    case "menu":
      sfx.click();
      game.screen = SCREEN.MENU;
      break;
  }
}

function doStamp(game, panel, sx, sy, now) {
  const result = stamp(game, panel, sx, sy, now);
  if (result.type === "found") {
    if (result.assisted) sfx.assisted();
    else sfx.found(result.streak);
    if (result.cleared) sfx.sceneClear();
  } else if (result.type === "miss") {
    sfx.miss();
  }
  return result;
}

export function handleKey(game, event, now = performance.now()) {
  const key = event.key;
  const step = event.shiftKey ? 4 : 18;

  if (game.screen === SCREEN.MENU) {
    if (key === "Enter" || key === " ") { startCampaign(game, game.modeId, now); return true; }
    if (key >= "1" && key <= "8") { jumpToScene(game, Number(key) - 1, now); return true; }
    return false;
  }
  if (game.screen === SCREEN.VICTORY) {
    if (key === "Enter" || key === " ") { startCampaign(game, game.modeId, now); return true; }
    if (key === "Escape") { game.screen = SCREEN.MENU; return true; }
    return false;
  }
  if (game.screen === SCREEN.SCENE_CLEAR) {
    if (key === "Enter" || key === " " || key.toLowerCase() === "n") {
      const result = nextScene(game, now);
      if (result.type === "victory") sfx.victory();
      return true;
    }
    if (key === "Escape") { game.screen = SCREEN.MENU; return true; }
    return false;
  }
  if (game.screen === SCREEN.TIME_UP) {
    if (key === "Enter" || key.toLowerCase() === "r") { startScene(game, game.sceneIndex, now); return true; }
    if (key === "Escape") { game.screen = SCREEN.MENU; return true; }
    return false;
  }
  if (game.screen === SCREEN.PAUSED) {
    if (key.toLowerCase() === "p" || key === "Escape" || key === "Enter") {
      game.screen = SCREEN.PLAY;
      return true;
    }
    return false;
  }

  // Play.
  switch (key) {
    case "ArrowLeft":  game.cursor.x = clamp(game.cursor.x - step, 0, PANEL_W); game.cursor.visible = true; return true;
    case "ArrowRight": game.cursor.x = clamp(game.cursor.x + step, 0, PANEL_W); game.cursor.visible = true; return true;
    case "ArrowUp":    game.cursor.y = clamp(game.cursor.y - step, 0, PANEL_H); game.cursor.visible = true; return true;
    case "ArrowDown":  game.cursor.y = clamp(game.cursor.y + step, 0, PANEL_H); game.cursor.visible = true; return true;
    case "Enter":
    case " ":
      game.cursor.visible = true;
      doStamp(game, game.cursor.panel, game.cursor.x, game.cursor.y, now);
      return true;
    case "a": case "A": game.cursor.panel = 0; game.cursor.visible = true; return true;
    case "b": case "B": game.cursor.panel = 1; game.cursor.visible = true; return true;
    case "h": case "H": pressButton(game, "hint", now); return true;
    case "f": case "F": pressButton(game, "flicker", now); return true;
    case "l": case "L": pressButton(game, "lens", now); return true;
    case "p": case "P": pressButton(game, "pause", now); return true;
    case "m": case "M": pressButton(game, "sound", now); return true;
    case "r": case "R": pressButton(game, "retry", now); return true;
    case "Escape": pressButton(game, "menu", now); return true;
    default: return false;
  }
}
