// LANTERN LINE — content validation, run at boot and in the console.
//
// The game makes loud claims — 8 scenes, 72 differences — so it checks
// them itself: every scene carries nine differences, every difference sits
// on a real prop inside the picture, no two differences in a scene share a
// prop or crowd each other, every label is written, and the two printings
// of every prop actually differ. If content ever drifts, the console says
// exactly where instead of the judge finding out first.

import { PANEL_W, PANEL_H } from "./config.js";
import { SCENES, SLOTS, TOTAL_DIFFS, sceneParams } from "./scenes.js";

export function validateContent() {
  const problems = [];
  if (SCENES.length !== 8) problems.push(`expected 8 scenes, found ${SCENES.length}`);
  if (TOTAL_DIFFS !== 72) problems.push(`expected 72 differences, found ${TOTAL_DIFFS}`);

  const kinds = new Map();
  for (const scene of SCENES) {
    if (scene.diffs.length !== 9) {
      problems.push(`${scene.name}: expected 9 differences, found ${scene.diffs.length}`);
    }
    const usedSlots = new Set();
    for (const diff of scene.diffs) {
      const slot = SLOTS[diff.slot];
      if (!slot) {
        problems.push(`${scene.name}: unknown slot "${diff.slot}"`);
        continue;
      }
      if (usedSlots.has(diff.slot)) problems.push(`${scene.name}: slot "${diff.slot}" used twice`);
      usedSlots.add(diff.slot);
      kinds.set(slot.kind, (kinds.get(slot.kind) || 0) + 1);
      if (slot.x - slot.r < 0 || slot.x + slot.r > PANEL_W ||
          slot.y - slot.r < 0 || slot.y + slot.r > PANEL_H) {
        problems.push(`${scene.name}: "${diff.slot}" stamp circle leaves the picture`);
      }
      if (JSON.stringify(diff.a) === JSON.stringify(diff.b)) {
        problems.push(`${scene.name}: "${diff.slot}" has identical printings`);
      }
      if (slot.r < 26) problems.push(`${scene.name}: "${diff.slot}" is too small to be fair at play size`);
      if (!diff.label || diff.label.length < 12) {
        problems.push(`${scene.name}: "${diff.slot}" needs a journal label`);
      }
    }
    // No two targets in a scene may sit so close that one stamp is ambiguous.
    const points = scene.diffs.map((d) => SLOTS[d.slot]).filter(Boolean);
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dist = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
        if (dist < 52) problems.push(`${scene.name}: two targets only ${Math.round(dist)}px apart`);
      }
    }
    // Both printings must resolve every prop to a paintable value.
    for (const variant of ["A", "B"]) {
      const params = sceneParams(scene, variant);
      for (const key of Object.keys(SLOTS)) {
        if (params[key] === undefined || params[key] === null) {
          problems.push(`${scene.name} printing ${variant}: prop "${key}" has no value`);
        }
      }
    }
    // Every quadrant of every picture holds at least one difference, so the
    // QUADRANT hint always narrows the search to a quarter with a prize.
    const quadrants = new Set(points.map((pt) =>
      `${pt.x < PANEL_W / 2 ? "L" : "R"}${pt.y < PANEL_H / 2 ? "T" : "B"}`));
    if (quadrants.size < 4) problems.push(`${scene.name}: differences miss a quadrant`);
  }

  return {
    ok: problems.length === 0,
    problems,
    scenes: SCENES.length,
    differences: TOTAL_DIFFS,
    kinds: Object.fromEntries([...kinds.entries()].sort()),
  };
}
