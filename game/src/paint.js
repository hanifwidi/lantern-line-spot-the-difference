// LANTERN LINE — painting the eight night-market squares.
//
// One square, re-dressed eight ways. The composition never moves: sky and
// moon, a string of lanterns, the market sign, two buildings, the scene's
// landmark on the skyline (boat, tram, ferris wheel, pagoda, fish arch,
// stage, observatory, aurora rooftops), two stalls, and a foreground of
// cat, jars, bicycle, drum and barrel. What changes is the palette, the
// landmark, the sign — and the nine prop values the scene data flips for
// the second printing.
//
// The pictures are completely still while the player searches. Every star
// and cobble comes from the scene seed, so the two printings differ ONLY
// where scenes.js says they do. Animation lives in the HUD, the markers
// and the tools — never inside the artwork being compared.

import { PANEL_W, PANEL_H } from "./config.js";
import { seeded } from "./rng.js";
import { sceneParams } from "./scenes.js";
import {
  circle, ellipse, rrect, line, poly, shade, glow, lantern, moon, bird,
  signIcon, clock, kite, bunting, awning, curtain, cat, jars, bicycle,
  drum, barrel, plant, umbrella, teapot, hat, balloon, priceTag, puddle,
  smoke, drawStar, drawEmblem, emblemFor,
} from "./primitives.js";

/** Paint one printing ("A" or "B") of a scene into a 580x500 context. */
export function paintScene(ctx, scene, variant) {
  const p = scene.palette;
  const v = sceneParams(scene, variant);
  const rng = seeded(scene.seed);

  paintSky(ctx, scene, p, rng);
  paintFarSkyline(ctx, scene, p, rng);
  paintMotif(ctx, scene, p, v);
  paintBuildings(ctx, scene, p, v);
  paintGround(ctx, scene, p, rng);
  paintStalls(ctx, scene, p, v);
  paintForeground(ctx, scene, p, v);
  paintSkyProps(ctx, scene, p, v);
  paintSign(ctx, scene, p, v);
  // A soft vignette ties the picture together and darkens the corners so
  // the brass frame and markers read clearly against the art.
  const vg = ctx.createRadialGradient(290, 250, 240, 290, 250, 430);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(4,6,20,0.34)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function paintSky(ctx, scene, p, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, 350);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(1, p.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (scene.motif === "aurora") {
    // Three translucent ribbons of green fire over the rooftops.
    const bands = [
      ["rgba(123,241,168,0.34)", 46, 30],
      ["rgba(76,201,240,0.26)", 86, 38],
      ["rgba(155,93,229,0.20)", 128, 34],
    ];
    for (const [colour, baseY, amp] of bands) {
      ctx.beginPath();
      for (let x = 0; x <= PANEL_W; x += 10) {
        const y = baseY + Math.sin(x / 95 + baseY) * amp * 0.45;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let x = PANEL_W; x >= 0; x -= 10) {
        const y = baseY + amp + Math.sin(x / 80 + baseY) * amp * 0.4;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = colour;
      ctx.fill();
    }
  }

  // Seeded stars: identical in both printings, brighter near the top.
  for (let i = 0; i < 110; i++) {
    const x = rng.range(4, PANEL_W - 4);
    const y = rng.range(4, 300);
    const r = rng.range(0.7, 2.1);
    const a = rng.range(0.25, 0.95) * (1 - y / 420);
    ctx.fillStyle = `rgba(255,246,220,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.8) drawStar(ctx, x, y, r * 3.2, r * 0.9, `rgba(255,246,220,${(a * 0.5).toFixed(3)})`, 4);
  }
}

function paintFarSkyline(ctx, scene, p, rng) {
  // A distant roofline behind the landmark, seeded per scene.
  ctx.fillStyle = p.far;
  let x = -10;
  while (x < PANEL_W + 10) {
    const w = rng.range(46, 92);
    const h = rng.range(52, 128);
    const top = 342 - h;
    ctx.fillRect(x, top, w, h);
    poly(ctx, [[x - 4, top], [x + w / 2, top - rng.range(14, 30)], [x + w + 4, top]], p.far);
    // a few far windows, warm and tiny
    for (let i = 0; i < 4; i++) {
      if (rng.chance(0.55)) {
        ctx.fillStyle = "rgba(255,202,122,0.75)";
        ctx.fillRect(x + rng.range(6, w - 12), top + rng.range(10, h - 16), 5, 7);
        ctx.fillStyle = p.far;
      }
    }
    x += w + rng.range(2, 14);
  }
}

// ---------------------------------------------------------------------------
// The eight landmarks. Each occupies the centre skyline, roughly x 175..405,
// y 150..342, behind the stalls. `stripe` is the motifStripe prop value:
// the one part of the landmark a printing error can repaint.
// ---------------------------------------------------------------------------

function paintMotif(ctx, scene, p, v) {
  const stripe = v.motifStripe;
  switch (scene.motif) {
    case "harbor": return motifHarbor(ctx, p, stripe);
    case "tram": return motifTram(ctx, p, stripe);
    case "ferris": return motifFerris(ctx, p, stripe);
    case "pagoda": return motifPagoda(ctx, p, stripe);
    case "fisharch": return motifFishArch(ctx, p, stripe);
    case "stage": return motifStage(ctx, p, stripe);
    case "observatory": return motifObservatory(ctx, p, stripe);
    case "aurora": return motifAuroraRoofs(ctx, p, stripe);
    default: return motifTram(ctx, p, stripe);
  }
}

function motifHarbor(ctx, p, stripe) {
  // Lighthouse on the left point, striped in the scene accent.
  const lx = 196;
  poly(ctx, [[lx - 17, 342], [lx - 11, 196], [lx + 11, 196], [lx + 17, 342]], "#f2e3c2");
  for (let i = 0; i < 4; i++) {
    const y = 222 + i * 32;
    const w = 13 + i * 1.6;
    ctx.fillStyle = stripe;
    ctx.fillRect(lx - w, y, w * 2, 15);
  }
  rrect(ctx, lx - 15, 176, 30, 22, 3, "#2b2d42");
  glow(ctx, lx, 187, 46, "#ffca7a", 0.55);
  circle(ctx, lx, 187, 8, "#ffe9b0");
  poly(ctx, [[lx - 18, 176], [lx, 158], [lx + 18, 176]], "#2b2d42");
  // Light beam sweeping over the water.
  ctx.save();
  ctx.globalAlpha = 0.16;
  poly(ctx, [[lx + 6, 187], [470, 150], [470, 226]], "#ffca7a");
  ctx.restore();
  // Water with lantern reflections.
  ctx.fillStyle = "#14425e";
  ctx.fillRect(150, 306, 300, 38);
  ctx.strokeStyle = "rgba(160,220,245,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 312 + i * 5;
    line(ctx, 168 + (i % 3) * 34, y, 232 + (i % 3) * 34, y, "rgba(160,220,245,0.45)", 2);
    line(ctx, 320 + (i % 2) * 40, y, 392 + (i % 2) * 40, y, "rgba(255,202,122,0.5)", 2);
  }
  // The ferry: hull, cabin, mast and a striped sail.
  const bx = 322, by = 306;
  poly(ctx, [[bx - 74, by], [bx + 78, by], [bx + 56, by + 26], [bx - 50, by + 26]], "#5b3a29");
  ctx.fillStyle = stripe;
  ctx.fillRect(bx - 74, by - 7, 152, 8);
  rrect(ctx, bx - 30, by - 38, 62, 32, 4, "#f2e3c2");
  for (let i = 0; i < 3; i++) rrect(ctx, bx - 22 + i * 20, by - 31, 13, 16, 2, "#ffca7a");
  line(ctx, bx + 46, by - 6, bx + 46, by - 104, "#3a2415", 4);
  poly(ctx, [[bx + 50, by - 102], [bx + 50, by - 14], [bx + 96, by - 14]], "#f6ead2");
  poly(ctx, [[bx + 50, by - 102], [bx + 50, by - 58], [bx + 76, by - 58]], stripe);
  lantern(ctx, bx + 46, by - 112, 10, "#ffb042", { emblem: false });
}

function motifTram(ctx, p, stripe) {
  // Overhead wire and pantograph.
  line(ctx, 150, 176, 430, 176, "rgba(246,234,210,0.65)", 2);
  line(ctx, 272, 176, 290, 204, "#2b2d42", 3.4);
  line(ctx, 308, 176, 290, 204, "#2b2d42", 3.4);
  line(ctx, 262, 176, 318, 176, "#2b2d42", 4);
  // Body: cream over the stripe colour, rounded roof.
  const x = 188, y = 204, w = 204, h = 118;
  rrect(ctx, x, y, w, h, 16, "#f2e3c2");
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.clip();
  ctx.fillStyle = stripe;
  ctx.fillRect(x, y + 66, w, h - 66);
  drawEmblem(ctx, emblemFor(stripe), x + w / 2, y + 92, 17, "rgba(255,248,230,0.92)");
  ctx.fillStyle = "rgba(0,0,0,0.14)";
  ctx.fillRect(x, y + h - 14, w, 14);
  ctx.restore();
  rrect(ctx, x + 8, y - 12, w - 16, 18, 9, shade(stripe, 0.8));
  // Windows with passengers' silhouettes.
  for (let i = 0; i < 4; i++) {
    const wx = x + 16 + i * 48;
    rrect(ctx, wx, y + 14, 38, 42, 6, "#ffe3a3");
    ctx.strokeStyle = "#5b3a29";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    circle(ctx, wx + 19, y + 40, 8, "#5b3a29");
    ellipse(ctx, wx + 19, y + 58, 11, 8, "#5b3a29");
  }
  // Destination board, headlamp, wheels on rails.
  rrect(ctx, x + 62, y - 30, 80, 17, 4, "#2b2d42");
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("NIGHT LINE", x + w / 2, y - 17);
  glow(ctx, x + w - 4, y + 84, 30, "#ffca7a", 0.5);
  circle(ctx, x + w - 6, y + 84, 7, "#ffe9b0");
  for (const wx of [x + 42, x + w - 42]) {
    circle(ctx, wx, y + h + 8, 15, "#2b2d42");
    circle(ctx, wx, y + h + 8, 6, "#8d99ae");
  }
  line(ctx, 150, y + h + 24, 430, y + h + 24, "#8d99ae", 3);
  for (let i = 0; i < 9; i++) line(ctx, 162 + i * 32, y + h + 20, 162 + i * 32, y + h + 29, "#5b3a29", 5);
}

function motifFerris(ctx, p, stripe) {
  const cx = 290, cy = 244, R = 94;
  // Supports.
  line(ctx, cx, cy, cx - 62, 344, "#3a2a5c", 8);
  line(ctx, cx, cy, cx + 62, 344, "#3a2a5c", 8);
  line(ctx, cx - 44, 312, cx + 44, 312, "#3a2a5c", 5);
  // Rim and spokes, strung with bulbs.
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = "#f6ead2";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.68, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(246,234,210,0.55)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const cabinColours = [stripe, "#ffd670", "#4cc9f0", "#7bf1a8", "#ff70a6", "#f4a261", "#b8c0ff", "#ef476f"];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    const px = cx + Math.cos(a) * R;
    const py = cy + Math.sin(a) * R;
    line(ctx, cx, cy, px, py, "rgba(246,234,210,0.6)", 2.2);
    // Cabin hanging from the rim point.
    line(ctx, px, py, px, py + 10, "#3a2a5c", 3);
    rrect(ctx, px - 16, py + 10, 32, 24, 7, cabinColours[i]);
    rrect(ctx, px - 11, py + 15, 22, 12, 3, "#fff3d6");
    poly(ctx, [[px - 18, py + 11], [px, py - 2], [px + 18, py + 11]], shade(cabinColours[i], 0.78));
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    circle(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 3, i % 2 ? "#ffd670" : "#ff70a6");
  }
  glow(ctx, cx, cy, 40, "#ffd670", 0.5);
  circle(ctx, cx, cy, 13, "#ffd670");
  drawStar(ctx, cx, cy, 10, 4.5, "#b23a1d");
}

function motifPagoda(ctx, p, stripe) {
  const cx = 290;
  // Three tiers, each roof edged in the stripe colour, lanterns at corners.
  const tiers = [
    { w: 168, y: 300, h: 44 },
    { w: 132, y: 252, h: 40 },
    { w: 96, y: 208, h: 36 },
  ];
  for (const t of tiers) {
    rrect(ctx, cx - t.w / 2 + 12, t.y, t.w - 24, t.h, 3, "#f2e3c2");
    // lit lattice windows
    for (let i = 0; i < 3; i++) {
      const wx = cx - t.w / 2 + 28 + i * ((t.w - 56) / 2);
      rrect(ctx, wx - 11, t.y + 9, 22, t.h - 16, 2, "#ffca7a");
      line(ctx, wx, t.y + 9, wx, t.y + t.h - 7, "#5b3a29", 1.8);
      line(ctx, wx - 11, t.y + t.h / 2, wx + 11, t.y + t.h / 2, "#5b3a29", 1.8);
    }
    // sweeping roof
    ctx.beginPath();
    ctx.moveTo(cx - t.w / 2 - 14, t.y + 4);
    ctx.quadraticCurveTo(cx, t.y - 30, cx + t.w / 2 + 14, t.y + 4);
    ctx.quadraticCurveTo(cx, t.y - 8, cx - t.w / 2 - 14, t.y + 4);
    ctx.closePath();
    ctx.fillStyle = "#173f35";
    ctx.fill();
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx - t.w / 2 - 14, t.y + 4);
    ctx.quadraticCurveTo(cx, t.y - 30, cx + t.w / 2 + 14, t.y + 4);
    ctx.stroke();
    lantern(ctx, cx - t.w / 2 - 10, t.y + 16, 9, "#ffb042", { emblem: false });
    lantern(ctx, cx + t.w / 2 + 10, t.y + 16, 9, "#ffb042", { emblem: false });
  }
  // Finial spire with rings.
  line(ctx, cx, 208, cx, 168, "#3a2415", 4);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(cx, 196 - i * 11, 11 - i * 2.4, 3.6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  circle(ctx, cx, 162, 5.5, stripe);
  // Stone lanterns and a pine silhouette flanking the base.
  for (const dx of [-104, 104]) {
    rrect(ctx, cx + dx - 5, 306, 10, 30, 2, "#5c6b63");
    rrect(ctx, cx + dx - 12, 288, 24, 19, 3, "#6d7f75");
    rrect(ctx, cx + dx - 7, 292, 14, 11, 2, "#ffca7a");
    poly(ctx, [[cx + dx - 16, 288], [cx + dx, 276], [cx + dx + 16, 288]], "#42524a");
  }
}

function motifFishArch(ctx, p, stripe) {
  // Two posts and a great leaping fish over the market gate.
  for (const dx of [-92, 92]) {
    rrect(ctx, 290 + dx - 9, 238, 18, 106, 4, "#5b3a29");
    lantern(ctx, 290 + dx, 228, 13, "#4cc9f0", { emblem: false });
  }
  ctx.beginPath();
  ctx.arc(290, 300, 104, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = "#5b3a29";
  ctx.lineWidth = 9;
  ctx.stroke();
  // The fish itself, arched over the gate in the stripe colour.
  ctx.save();
  ctx.translate(290, 212);
  ctx.rotate(-0.06);
  ctx.beginPath();
  ctx.moveTo(-104, 6);
  ctx.quadraticCurveTo(-40, -52, 44, -40);
  ctx.quadraticCurveTo(96, -30, 108, 2);
  ctx.quadraticCurveTo(60, 30, -6, 30);
  ctx.quadraticCurveTo(-70, 30, -104, 6);
  ctx.closePath();
  ctx.fillStyle = stripe;
  ctx.fill();
  // tail fin
  poly(ctx, [[-100, 4], [-142, -30], [-134, 6], [-142, 40]], shade(stripe, 0.8));
  // dorsal fin and scales
  poly(ctx, [[-16, -42], [16, -64], [34, -38]], shade(stripe, 0.8));
  ctx.strokeStyle = "rgba(255,248,230,0.55)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      ctx.beginPath();
      ctx.arc(-52 + col * 24 + (row % 2) * 12, -22 + row * 18, 11, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  }
  circle(ctx, 76, -12, 8, "#f6ead2");
  circle(ctx, 78, -12, 4, "#101736");
  ctx.beginPath();
  ctx.arc(94, 6, 12, Math.PI * 0.15, Math.PI * 0.75);
  ctx.strokeStyle = "rgba(16,23,54,0.6)";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // pectoral fin
  ellipse(ctx, 34, 22, 20, 9, shade(stripe, 0.82), 0.6);
  ctx.restore();
  // Bubbles rising from the fish.
  for (const [dx, dy, r] of [[392, 168, 6], [408, 146, 4.4], [382, 140, 3.4]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(189,234,255,0.8)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

function motifStage(ctx, p, stripe) {
  // Backdrop arch with a scalloped valance in the stripe colour.
  rrect(ctx, 196, 196, 188, 148, 10, "#3d1230");
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(196, 196, 188, 148, 10);
  ctx.clip();
  const g = ctx.createLinearGradient(0, 196, 0, 344);
  g.addColorStop(0, "#571c3d");
  g.addColorStop(1, "#8a3b4d");
  ctx.fillStyle = g;
  ctx.fillRect(196, 196, 188, 148);
  drawStar(ctx, 290, 262, 40, 17, "rgba(255,209,102,0.9)");
  drawStar(ctx, 290, 262, 24, 10, "rgba(255,158,79,0.95)");
  ctx.restore();
  // Valance: the stripe, scalloped, with gold drops.
  ctx.fillStyle = stripe;
  ctx.fillRect(190, 188, 200, 26);
  for (let i = 0; i < 10; i++) {
    circle(ctx, 200 + i * 20, 214, 10, stripe);
    circle(ctx, 200 + i * 20, 228, 3, "#ffd166");
  }
  drawEmblem(ctx, emblemFor(stripe), 290, 201, 12, "rgba(40,16,8,0.65)");
  // Side curtains tied back.
  for (const side of [-1, 1]) {
    const x = 290 + side * 94;
    ctx.beginPath();
    ctx.moveTo(x, 196);
    ctx.quadraticCurveTo(x - side * 34, 262, x - side * 8, 344);
    ctx.lineTo(x + side * 16, 344);
    ctx.lineTo(x + side * 16, 196);
    ctx.closePath();
    ctx.fillStyle = "#7a1f3d";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,209,102,0.7)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - side * 6, 300);
    ctx.quadraticCurveTo(x - side * 20, 316, x - side * 4, 330);
    ctx.stroke();
  }
  // Footlights and platform boards.
  for (let i = 0; i < 7; i++) {
    glow(ctx, 216 + i * 25, 336, 17, "#ffca7a", 0.5);
    circle(ctx, 216 + i * 25, 336, 4.6, "#ffe9b0");
  }
  ctx.fillStyle = "#5b3a29";
  ctx.fillRect(186, 340, 208, 8);
}

function motifObservatory(ctx, p, stripe) {
  // The dome, banded in the stripe colour, slit open to the sky.
  const cx = 290, baseY = 344;
  rrect(ctx, cx - 86, 292, 172, 52, 4, "#26356e");
  for (let i = 0; i < 4; i++) rrect(ctx, cx - 68 + i * 40, 306, 22, 26, 3, "#ffca7a");
  ctx.beginPath();
  ctx.arc(cx, 294, 88, Math.PI, 0);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - 88, 206, cx + 88, 294);
  g.addColorStop(0, "#b8c0ff");
  g.addColorStop(0.5, "#7d8ce0");
  g.addColorStop(1, "#4a5aa8");
  ctx.fillStyle = g;
  ctx.fill();
  // Dome ribs and the stripe band.
  ctx.strokeStyle = "rgba(16,23,54,0.4)";
  ctx.lineWidth = 2.2;
  for (const f of [-0.66, -0.33, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(cx, 294, Math.abs(f) * 88, 88, 0, Math.PI, 0);
    ctx.stroke();
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, 294, 88, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = stripe;
  ctx.fillRect(cx - 90, 272, 180, 13);
  drawEmblem(ctx, emblemFor(stripe), cx, 278, 8, "rgba(16,23,54,0.7)");
  ctx.restore();
  // The open slit and the great telescope reaching out of it.
  poly(ctx, [[cx + 8, 210], [cx + 40, 222], [cx + 34, 294], [cx + 2, 294]], "#0c173d");
  ctx.save();
  ctx.translate(cx + 22, 268);
  ctx.rotate(-0.72);
  rrect(ctx, -13, -96, 26, 104, 8, "#c9a24b");
  rrect(ctx, -16, -104, 32, 16, 5, "#8a6a2b");
  rrect(ctx, -9, 4, 18, 20, 4, "#8a6a2b");
  circle(ctx, 0, -96, 9, "#bdeaff");
  ctx.restore();
  circle(ctx, cx + 22, 272, 11, "#3a3f4a");
  // A smaller telescope and star charts on the terrace.
  line(ctx, 196, 344, 210, 314, "#3a3f4a", 4);
  line(ctx, 224, 344, 210, 314, "#3a3f4a", 4);
  ctx.save();
  ctx.translate(210, 312);
  ctx.rotate(-0.6);
  rrect(ctx, -6, -34, 12, 38, 4, "#8a6a2b");
  ctx.restore();
  drawStar(ctx, 386, 318, 13, 5.5, "#ffd6ff");
  drawStar(ctx, 362, 296, 8, 3.4, "#e6e9ff");
}

function motifAuroraRoofs(ctx, p, stripe) {
  // Layered rooftops with chimneys, dormers and warm windows; the stripe
  // colour paints the central roof's tiles and the weather vane.
  const roofs = [
    { x: 168, w: 118, top: 268, body: "#10473f" },
    { x: 262, w: 132, top: 238, body: "#14544a" },
    { x: 372, w: 104, top: 278, body: "#0d3d38" },
  ];
  for (const [i, r] of roofs.entries()) {
    ctx.fillStyle = r.body;
    ctx.fillRect(r.x, r.top + 26, r.w, 344 - r.top - 26);
    poly(ctx, [[r.x - 8, r.top + 28], [r.x + r.w / 2, r.top - 16], [r.x + r.w + 8, r.top + 28]],
         i === 1 ? stripe : "#08302f");
    if (i === 1) {
      // tile arcs on the striped roof
      ctx.strokeStyle = "rgba(6,36,32,0.45)";
      ctx.lineWidth = 2;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 7; col++) {
          ctx.beginPath();
          ctx.arc(r.x + 16 + col * 17, r.top + 2 + row * 11, 8, 0, Math.PI);
          ctx.stroke();
        }
      }
    }
    for (let wy = 0; wy < 2; wy++) {
      for (let wx = 0; wx < 3; wx++) {
        const lit = (wx + wy + i) % 2 === 0;
        rrect(ctx, r.x + 14 + wx * ((r.w - 28) / 3), r.top + 42 + wy * 30, 17, 21, 2,
              lit ? "#ffca7a" : "#0a2e2a");
      }
    }
  }
  // Weather vane on the central roof.
  const vx = 328, vy = 222;
  line(ctx, vx, vy + 14, vx, vy - 16, "#c9ffe0", 2.6);
  poly(ctx, [[vx, vy - 16], [vx + 20, vy - 10], [vx, vy - 4]], stripe);
  circle(ctx, vx, vy - 18, 3.4, "#ffd166");
  // Snow caps catching the aurora light.
  ctx.fillStyle = "rgba(220,255,233,0.85)";
  poly(ctx, [[262 - 8, 238 + 28], [328, 238 - 16], [346, 238 - 2], [318, 238 + 4], [282, 238 + 18]], "rgba(220,255,233,0.5)");
}

// ---------------------------------------------------------------------------
// Buildings, ground, stalls, foreground, sky props, sign.
// ---------------------------------------------------------------------------

function paintBuildings(ctx, scene, p, v) {
  // Left building with the windows prop: a 3x3 grid, lit pattern variable.
  ctx.fillStyle = p.mid;
  ctx.fillRect(0, 150, 152, 194);
  poly(ctx, [[-6, 152], [76, 116], [158, 152]], p.roof);
  const litPatterns = [
    [1, 0, 1, 0, 1, 0, 1, 1, 0],
    [0, 1, 0, 1, 1, 1, 0, 0, 1],
    [1, 1, 0, 0, 0, 1, 0, 1, 1],
    [0, 0, 1, 1, 0, 0, 1, 0, 1],
  ];
  const lit = litPatterns[v.windows % litPatterns.length];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = 22 + col * 44;
      const wy = 172 + row * 46;
      const on = lit[row * 3 + col] === 1;
      rrect(ctx, wx, wy, 30, 36, 3, on ? "#ffca7a" : "#101736");
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 2;
      ctx.stroke();
      line(ctx, wx + 15, wy, wx + 15, wy + 36, "rgba(0,0,0,0.4)", 1.8);
      line(ctx, wx, wy + 18, wx + 30, wy + 18, "rgba(0,0,0,0.4)", 1.8);
      if (on) glow(ctx, wx + 15, wy + 18, 26, "#ffca7a", 0.22);
    }
  }
  // Right building: clock tower and chimney.
  ctx.fillStyle = p.mid;
  ctx.fillRect(428, 150, 152, 194);
  poly(ctx, [[422, 152], [504, 116], [586, 152]], p.roof);
  rrect(ctx, 434, 128, 58, 92, 4, shade(p.mid, 1.18));
  poly(ctx, [[428, 130], [463, 104], [498, 130]], p.roof);
  clock(ctx, 462, 158, 27, v.clock);
  // Chimney with its countable smoke.
  rrect(ctx, 510, 196, 24, 44, 2, "#6d4c41");
  rrect(ctx, 506, 188, 32, 11, 2, "#54382e");
  smoke(ctx, 522, 178, v.chimney);
  // Two steady windows under the clock tower.
  for (const wx of [446, 512]) {
    rrect(ctx, wx, 248, 30, 38, 3, "#ffca7a");
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, wx + 15, 248, wx + 15, 286, "rgba(0,0,0,0.4)", 1.8);
  }
  // Shutters and a flower box for lived-in detail.
  for (const wx of [446, 512]) {
    ctx.fillStyle = p.accent;
    ctx.fillRect(wx - 11, 248, 9, 38);
    ctx.fillRect(wx + 32, 248, 9, 38);
  }
  rrect(ctx, 508, 288, 38, 10, 3, p.wood);
  for (let i = 0; i < 4; i++) circle(ctx, 515 + i * 9, 287, 4.4, i % 2 ? "#ff70a6" : "#ffd166");
}

function paintGround(ctx, scene, p, rng) {
  const g = ctx.createLinearGradient(0, 338, 0, PANEL_H);
  g.addColorStop(0, shade(p.ground, 1.12));
  g.addColorStop(1, shade(p.ground, 0.78));
  ctx.fillStyle = g;
  ctx.fillRect(0, 338, PANEL_W, PANEL_H - 338);
  // Cobble arcs in perspective rows, seeded so both printings match.
  ctx.strokeStyle = p.groundLine;
  ctx.lineWidth = 1.8;
  for (let row = 0; row < 6; row++) {
    const y = 356 + row * 26;
    const w = 44 + row * 7;
    const offset = (row % 2) * w * 0.5 + rng.range(-4, 4);
    for (let x = -w; x < PANEL_W + w; x += w) {
      ctx.beginPath();
      ctx.ellipse(x + offset + w / 2, y, w / 2 - 3, 9 + row * 1.6, 0, 0, Math.PI);
      ctx.stroke();
    }
  }
  // Warm pools of lantern light on the stones.
  glow(ctx, 120, 420, 130, p.glow, 0.13);
  glow(ctx, 460, 420, 130, p.glow, 0.13);
  glow(ctx, 290, 470, 150, p.glow, 0.10);
}

function paintStalls(ctx, scene, p, v) {
  // --- Left stall: striped awning (the awning prop), goods, counter. ---
  const lx = 24, lw = 216;
  for (const px of [lx + 8, lx + lw - 8]) line(ctx, px, 318, px, 448, p.wood, 7);
  // Interior shadow and shelves of glowing jars and bottles.
  ctx.fillStyle = "rgba(10,8,24,0.55)";
  ctx.fillRect(lx + 12, 330, lw - 24, 78);
  const shelfColours = [p.accent, p.accent2, "#2a9d8f", "#ff70a6", "#4cc9f0"];
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = 356 + shelf * 34;
    line(ctx, lx + 16, sy + 12, lx + lw - 16, sy + 12, p.wood, 4);
    for (let i = 0; i < 7; i++) {
      const jx = lx + 26 + i * 27;
      const c = shelfColours[(i + shelf * 2) % shelfColours.length];
      rrect(ctx, jx, sy - 12, 17, 24, 4, c);
      rrect(ctx, jx + 3, sy - 17, 11, 7, 2, shade(c, 0.72));
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(jx + 3, sy - 9, 4, 17);
    }
  }
  awning(ctx, lx + 2, 296, lw - 4, v.awning);
  // Counter with a cloth front.
  rrect(ctx, lx + 4, 408, lw - 8, 16, 3, shade(p.wood, 1.2));
  ctx.fillStyle = shade(p.accent, 0.82);
  ctx.fillRect(lx + 10, 424, lw - 20, 26);
  drawEmblem(ctx, emblemFor(p.accent), lx + lw / 2, 437, 11, "rgba(255,248,230,0.85)");
  hat(ctx, 84, 372, v.hat);
  priceTag(ctx, 196, 368, v.priceTag);
  // Crates the cat sits on, and sacks beside them.
  rrect(ctx, 92, 452, 74, 38, 3, "#8a5a33");
  ctx.strokeStyle = "rgba(40,20,8,0.55)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  line(ctx, 92, 471, 166, 471, "rgba(40,20,8,0.55)", 2.4);
  line(ctx, 92, 452, 166, 490, "rgba(40,20,8,0.35)", 2);
  line(ctx, 166, 452, 92, 490, "rgba(40,20,8,0.35)", 2);
  ellipse(ctx, 196, 472, 24, 19, "#c9a876");
  ellipse(ctx, 196, 456, 12, 7, "#b08d57");

  // --- Right stall: patterned curtain (the curtain prop) under a beam. ---
  const rx = 356, rw = 200;
  for (const px of [rx + 8, rx + rw - 8]) line(ctx, px, 300, px, 448, p.wood, 7);
  rrect(ctx, rx, 288, rw, 14, 4, p.wood);
  for (let i = 0; i < 6; i++) lantern(ctx, rx + 22 + i * 32, 316, 9, i % 2 ? p.accent2 : p.accent, { emblem: false });
  curtain(ctx, 380, 302, 136, 62, v.curtain, p.accent);
  // Counter with stacked bowls and a scale.
  rrect(ctx, rx + 4, 408, rw - 8, 16, 3, shade(p.wood, 1.2));
  ctx.fillStyle = shade(p.accent2, 0.85);
  ctx.fillRect(rx + 10, 424, rw - 20, 26);
  drawEmblem(ctx, emblemFor(p.accent2), rx + rw / 2, 437, 11, "rgba(40,16,8,0.7)");
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(398, 404 - i * 9, 17 - i * 2, 0, Math.PI);
    ctx.fillStyle = ["#4cc9f0", "#ffd166", "#ff70a6"][i];
    ctx.fill();
  }
  line(ctx, 512, 408, 512, 372, "#3a3f4a", 3.4);
  line(ctx, 486, 378, 538, 378, "#3a3f4a", 3);
  for (const dx of [-26, 26]) {
    line(ctx, 512 + dx, 378, 512 + dx - 9, 396, "#3a3f4a", 1.8);
    line(ctx, 512 + dx, 378, 512 + dx + 9, 396, "#3a3f4a", 1.8);
    ctx.beginPath();
    ctx.arc(512 + dx, 396, 12, 0, Math.PI);
    ctx.fillStyle = "#c9a24b";
    ctx.fill();
  }
  circle(ctx, 486, 392, 6, "#ffd166");
  circle(ctx, 480, 394, 5, "#f4a261");

  // Stall-post lanterns (the lanternPair prop), one at each outer post.
  line(ctx, 32, 262, 32, 282, "rgba(246,234,210,0.8)", 2);
  lantern(ctx, 32, 300, 17, v.lanternPair);
  line(ctx, 548, 262, 548, 282, "rgba(246,234,210,0.8)", 2);
  lantern(ctx, 548, 300, 17, v.lanternPair);
}

function paintForeground(ctx, scene, p, v) {
  // Centre table with the teapot, cups and a small cake stand.
  rrect(ctx, 238, 424, 104, 12, 4, shade(p.wood, 1.25));
  for (const px of [250, 330]) line(ctx, px, 436, px - 4, 472, p.wood, 6);
  ctx.fillStyle = "#f6ead2";
  ctx.fillRect(246, 412, 88, 13);
  teapot(ctx, 290, 396, v.teapot);
  for (const dx of [-38, 40]) {
    rrect(ctx, 290 + dx - 9, 404, 18, 11, 3, "#f6ead2");
    ellipse(ctx, 290 + dx, 404, 9, 3.4, "#7a4a26");
  }
  // The cast of the square, left to right.
  plant(ctx, 46, 462, v.plant);
  cat(ctx, 128, 420, v.cat);
  jars(ctx, 232, 478, v.jars, [p.accent, "#2a9d8f", p.accent2, "#ff70a6", "#4cc9f0"]);
  bicycle(ctx, 322, 440, v.bicycle, shade(p.accent, 0.9));
  drum(ctx, 424, 452, v.drum);
  barrel(ctx, 522, 452, v.barrel);
  umbrella(ctx, 466, 384, v.umbrella.color, v.umbrella.pattern);
  puddle(ctx, 290, 482, v.puddle, p.glow);
}

function paintSkyProps(ctx, scene, p, v) {
  moon(ctx, 502, 64, 30, v.moon);
  // The great lantern hanging at the left, on a cord from the frame.
  line(ctx, 66, 0, 66, 58, "rgba(246,234,210,0.75)", 2.2);
  lantern(ctx, 66, 92, 34, v.bigLantern);
  // Lantern string across the top; the count is a prop.
  const wireY = (x) => 16 + Math.sin((x / PANEL_W) * Math.PI) * 22;
  ctx.strokeStyle = "rgba(246,234,210,0.65)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let x = 0; x <= PANEL_W; x += 12) {
    if (x === 0) ctx.moveTo(x, wireY(x)); else ctx.lineTo(x, wireY(x));
  }
  ctx.stroke();
  const stringColours = [p.accent, p.accent2, "#ff70a6", "#2a9d8f", "#4cc9f0"];
  for (let i = 0; i < v.stringCount; i++) {
    const t = v.stringCount === 1 ? 0.5 : i / (v.stringCount - 1);
    const x = 120 + t * 340;
    line(ctx, x, wireY(x), x, wireY(x) + 9, "rgba(246,234,210,0.8)", 1.6);
    lantern(ctx, x, wireY(x) + 22, 12.5, stringColours[i % stringColours.length], { emblem: false });
  }
  bird(ctx, 392, wireY(392) + 2, v.bird);
  if (v.starExtra === "present") {
    glow(ctx, 196, 58, 34, "#ffe9b0", 0.55);
    drawStar(ctx, 196, 58, 19, 8, "#ffe9b0", 4);
    drawStar(ctx, 196, 58, 10, 4.4, "#fff8e6", 4);
  }
  kite(ctx, 138, 186, v.kite.color, v.kite.flip);
  bunting(ctx, 168, 412, 158, v.banner, [p.accent, p.accent2, "#ff70a6", "#2a9d8f"]);
  balloon(ctx, 540, 272, v.balloon);
}

function paintSign(ctx, scene, p, v) {
  // The market sign: board, icon (a prop), name, hanging chains, finials.
  const x = 196, y = 70, w = 188, h = 68;
  line(ctx, x + 22, y, x + 34, y - 26, "rgba(246,234,210,0.7)", 2.2);
  line(ctx, x + w - 22, y, x + w - 34, y - 26, "rgba(246,234,210,0.7)", 2.2);
  rrect(ctx, x - 5, y - 5, w + 10, h + 10, 12, "#3a2415");
  rrect(ctx, x, y, w, h, 9, p.signBg);
  ctx.strokeStyle = p.accent2;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 6);
  ctx.stroke();
  signIcon(ctx, v.signIcon, 290, y + 25, 21, p.accent2);
  ctx.fillStyle = p.signInk;
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(scene.sign, 290, y + 54);
  for (const dx of [x + 14, x + w - 14]) {
    circle(ctx, dx, y + h / 2, 4, p.accent2);
  }
  glow(ctx, 290, y + h / 2, 110, p.glow, 0.14);
}
