// LANTERN LINE — drawing primitives for the night-market square.
//
// Every prop in every scene is built from these small painters: lanterns with
// ribs and tassels, striped awnings, a cat with a curled tail, jars, a
// bicycle with a basket, bunting, a parasol, a drum. They take explicit
// colours and variants so the scene data (scenes.js) can re-dress the same
// prop eight ways and hide one printing error inside it.
//
// Colour differences always carry a second cue — a lantern that changes
// colour also changes the emblem painted on its belly — so no difference
// relies on colour vision alone.

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

/** Darken/lighten a #rrggbb colour by a factor (0.7 darker, 1.2 lighter). */
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}

/** Soft radial glow behind lamps and lanterns. */
export function glow(ctx, x, y, r, colour, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The emblem painted on a coloured prop, chosen from its colour so a colour
// swap visibly changes the symbol too: circle, diamond, cross, wave, star.
const EMBLEMS = ["circle", "diamond", "cross", "wave", "star", "bars"];
export function emblemFor(colour) {
  let h = 0;
  for (const ch of String(colour)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return EMBLEMS[h % EMBLEMS.length];
}

export function drawEmblem(ctx, kind, x, y, s, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(1.6, s * 0.16);
  ctx.lineCap = "round";
  if (kind === "circle") {
    ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x, y, s * 0.18, colour);
  } else if (kind === "diamond") {
    poly(ctx, [[x, y - s * 0.7], [x + s * 0.55, y], [x, y + s * 0.7], [x - s * 0.55, y]], colour);
  } else if (kind === "cross") {
    line(ctx, x - s * 0.5, y, x + s * 0.5, y, colour, s * 0.22);
    line(ctx, x, y - s * 0.5, x, y + s * 0.5, colour, s * 0.22);
  } else if (kind === "wave") {
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const px = x - s * 0.7 + (i / 20) * s * 1.4;
      const py = y + Math.sin(i / 20 * Math.PI * 2) * s * 0.3;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (kind === "star") {
    drawStar(ctx, x, y, s * 0.75, s * 0.34, colour);
  } else {
    for (const dx of [-0.4, 0, 0.4]) line(ctx, x + dx * s, y - s * 0.55, x + dx * s, y + s * 0.55, colour, s * 0.2);
  }
  ctx.restore();
}

export function drawStar(ctx, x, y, rOuter, rInner, fill, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

/** A ribbed paper lantern with cap, tassel and a painted emblem. */
export function lantern(ctx, x, y, r, colour, opts = {}) {
  const squash = opts.squash ?? 0.86;
  glow(ctx, x, y, r * 2.1, colour, 0.28);
  ellipse(ctx, x, y, r, r * squash, colour);
  // ribs
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * squash, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = shade(colour, 0.72);
  ctx.lineWidth = 1.6;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * Math.abs(f) + r * 0.12), r * squash, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // warm core
  ellipse(ctx, x, y, r * 0.42, r * squash * 0.55, "rgba(255,240,200,0.55)");
  ctx.restore();
  if (opts.emblem !== false) {
    drawEmblem(ctx, emblemFor(colour), x, y, r * 0.42, "rgba(40,16,8,0.72)");
  }
  // caps and tassel
  rrect(ctx, x - r * 0.34, y - r * squash - 5, r * 0.68, 7, 2, "#3a2415");
  rrect(ctx, x - r * 0.34, y + r * squash - 2, r * 0.68, 7, 2, "#3a2415");
  line(ctx, x, y + r * squash + 5, x, y + r * squash + r * 0.55, "#e9c46a", 2.4);
  for (const dx of [-4, 0, 4]) {
    line(ctx, x + dx, y + r * squash + r * 0.5, x + dx * 1.6, y + r * squash + r * 0.85, "#e9c46a", 1.6);
  }
}

/** The moon in four moods: gold disc, pale disc, crescent, ringed, blush. */
export function moon(ctx, x, y, r, mood) {
  const body = { gold: "#ffd98a", pale: "#e8ecf5", crescent: "#ffe9b0", ringed: "#f2e3c2", blush: "#ffb3c8" }[mood] || "#ffd98a";
  glow(ctx, x, y, r * 2.4, body, 0.4);
  if (mood === "crescent") {
    circle(ctx, x, y, r, body);
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    circle(ctx, x + r * 0.55, y - r * 0.25, r * 0.88, "#000");
    ctx.restore();
    drawStar(ctx, x + r * 0.75, y + r * 0.55, 7, 3, "#ffe9b0");
    return;
  }
  circle(ctx, x, y, r, body);
  // craters, identical in every mood so only the mood itself differs
  for (const [dx, dy, cr] of [[-0.35, -0.2, 0.16], [0.25, 0.3, 0.2], [0.45, -0.35, 0.12], [-0.1, 0.55, 0.1]]) {
    circle(ctx, x + dx * r, y + dy * r, cr * r, "rgba(120,90,40,0.20)");
  }
  if (mood === "ringed") {
    ctx.save();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.15, r * 1.55, r * 0.42, -0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (mood === "blush") {
    ellipse(ctx, x - r * 0.4, y + r * 0.25, r * 0.22, r * 0.13, "rgba(239,71,111,0.55)");
    ellipse(ctx, x + r * 0.45, y + r * 0.25, r * 0.22, r * 0.13, "rgba(239,71,111,0.55)");
  }
}

/** A small bird on a wire; colour names map to body/wing pairs. */
export function bird(ctx, x, y, colourName) {
  if (colourName === "absent") return;
  const coats = {
    present: ["#2a9d8f", "#1d6a5c"],
    red: ["#e4572e", "#b23a1d"],
    blue: ["#4cc9f0", "#2a7ab8"],
  };
  const [body, wing] = coats[colourName] || coats.present;
  ellipse(ctx, x, y, 15, 11, body, -0.25);
  circle(ctx, x + 13, y - 8, 8, body);
  poly(ctx, [[x + 20, y - 9], [x + 29, y - 6], [x + 20, y - 3]], "#ffb042");
  circle(ctx, x + 15, y - 10, 2.2, "#101736");
  ellipse(ctx, x - 2, y - 1, 10, 6, wing, -0.5);
  poly(ctx, [[x - 13, y + 2], [x - 26, y + 10], [x - 12, y + 10]], wing);
  line(ctx, x - 2, y + 10, x - 2, y + 16, "#3a2415", 2);
  line(ctx, x + 5, y + 10, x + 5, y + 16, "#3a2415", 2);
}

/** Sign icons: fish, star, moon, flower, wave, bell, key, sun. */
export function signIcon(ctx, kind, x, y, s, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, s * 0.09);
  ctx.lineCap = "round";
  if (kind === "fish") {
    ellipse(ctx, x - s * 0.1, y, s * 0.62, s * 0.34, colour);
    poly(ctx, [[x + s * 0.42, y], [x + s * 0.85, y - s * 0.42], [x + s * 0.85, y + s * 0.42]], colour);
    circle(ctx, x - s * 0.42, y - s * 0.08, s * 0.08, "#101736");
  } else if (kind === "star") {
    drawStar(ctx, x, y, s * 0.8, s * 0.36, colour);
  } else if (kind === "moon") {
    circle(ctx, x, y, s * 0.62, colour);
    ctx.globalCompositeOperation = "destination-out";
    circle(ctx, x + s * 0.34, y - s * 0.2, s * 0.54, "#000");
    ctx.globalCompositeOperation = "source-over";
    drawStar(ctx, x + s * 0.55, y + s * 0.45, s * 0.22, s * 0.1, colour);
  } else if (kind === "flower") {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42, s * 0.3, s * 0.18, colour, a);
    }
    circle(ctx, x, y, s * 0.24, "#101736");
    circle(ctx, x, y, s * 0.15, colour);
  } else if (kind === "wave") {
    for (const dy of [-0.32, 0.05, 0.42]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - s * 0.8 + (i / 24) * s * 1.6;
        const py = y + dy * s + Math.sin(i / 24 * Math.PI * 2.4) * s * 0.14;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (kind === "bell") {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y + s * 0.45);
    ctx.quadraticCurveTo(x - s * 0.55, y - s * 0.5, x, y - s * 0.62);
    ctx.quadraticCurveTo(x + s * 0.55, y - s * 0.5, x + s * 0.55, y + s * 0.45);
    ctx.closePath();
    ctx.fill();
    rrect(ctx, x - s * 0.68, y + s * 0.45, s * 1.36, s * 0.16, s * 0.08, colour);
    circle(ctx, x, y + s * 0.78, s * 0.16, colour);
  } else if (kind === "key") {
    ctx.beginPath(); ctx.arc(x - s * 0.38, y, s * 0.36, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x - s * 0.05, y, x + s * 0.8, y, colour, s * 0.14);
    line(ctx, x + s * 0.55, y, x + s * 0.55, y + s * 0.34, colour, s * 0.14);
    line(ctx, x + s * 0.8, y, x + s * 0.8, y + s * 0.44, colour, s * 0.14);
  } else { // sun
    circle(ctx, x, y, s * 0.42, colour);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55,
               x + Math.cos(a) * s * 0.85, y + Math.sin(a) * s * 0.85, colour, s * 0.11);
    }
  }
  ctx.restore();
}

/** A tower clock; `hands` 0..3 picks one of four clearly different times. */
export function clock(ctx, x, y, r, hands, face = "#f6ead2", rim = "#3a2415") {
  const times = [[7, 0], [7, 30], [9, 5], [4, 45]];
  const [hh, mm] = times[hands % times.length];
  circle(ctx, x, y, r + 4, rim);
  circle(ctx, x, y, r, face);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const long = i % 3 === 0;
    line(ctx, x + Math.cos(a) * r * (long ? 0.78 : 0.86), y + Math.sin(a) * r * (long ? 0.78 : 0.86),
             x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94, "#3a2415", long ? 3 : 1.6);
  }
  const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const ma = mm / 60 * Math.PI * 2 - Math.PI / 2;
  line(ctx, x, y, x + Math.cos(ha) * r * 0.52, y + Math.sin(ha) * r * 0.52, "#3a2415", 4.5);
  line(ctx, x, y, x + Math.cos(ma) * r * 0.78, y + Math.sin(ma) * r * 0.78, "#b23a1d", 3);
  circle(ctx, x, y, 3.4, "#3a2415");
}

/** A diamond kite with a bow tail; flip mirrors it around its string. */
export function kite(ctx, x, y, colour, flip) {
  const dir = flip ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  poly(ctx, [[0, -34], [26, -6], [0, 38], [-26, -6]], colour);
  poly(ctx, [[0, -34], [26, -6], [0, -6]], shade(colour, 1.25));
  poly(ctx, [[0, -6], [26, -6], [0, 38]], shade(colour, 0.78));
  line(ctx, 0, -34, 0, 38, "rgba(20,12,6,0.5)", 1.6);
  line(ctx, -26, -6, 26, -6, "rgba(20,12,6,0.5)", 1.6);
  drawEmblem(ctx, emblemFor(colour), 0, -14, 11, "rgba(255,248,230,0.9)");
  // tail with bows, curving away from the kite's nose side
  ctx.strokeStyle = "rgba(246,234,210,0.85)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.quadraticCurveTo(14, 62, 4, 88);
  ctx.stroke();
  for (const [bx, by] of [[8, 56], [7, 74]]) {
    poly(ctx, [[bx, by], [bx - 9, by - 5], [bx - 9, by + 5]], "#ffd166");
    poly(ctx, [[bx, by], [bx + 9, by - 5], [bx + 9, by + 5]], "#ffd166");
  }
  ctx.restore();
}

/** Bunting across a sagging wire: triangles, rounds, diamonds, swallowtails. */
export function bunting(ctx, x1, x2, y, pattern, colours) {
  const sag = 16;
  ctx.save();
  ctx.strokeStyle = "rgba(246,234,210,0.7)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.quadraticCurveTo((x1 + x2) / 2, y + sag * 2, x2, y);
  ctx.stroke();
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = x1 + (x2 - x1) * t;
    const py = y + sag * 2 * 2 * t * (1 - t) + 2;
    const c = colours[i % colours.length];
    if (pattern === "tri") {
      poly(ctx, [[px - 13, py], [px + 13, py], [px, py + 26]], c);
    } else if (pattern === "round") {
      ellipse(ctx, px, py + 13, 12, 14, c);
      drawEmblem(ctx, emblemFor(c), px, py + 13, 7, "rgba(40,16,8,0.6)");
    } else if (pattern === "diamond") {
      poly(ctx, [[px, py], [px + 12, py + 14], [px, py + 30], [px - 12, py + 14]], c);
    } else { // swallowtail
      poly(ctx, [[px - 12, py], [px + 12, py], [px + 12, py + 28], [px, py + 18], [px - 12, py + 28]], c);
    }
  }
  ctx.restore();
}

/** A striped stall awning with a scalloped edge. */
export function awning(ctx, x, y, w, colour, cream = "#f6ead2") {
  const h = 34;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + 14, y);
  ctx.lineTo(x + w - 14, y);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const stripe = w / 8;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? colour : cream;
    ctx.fillRect(x + i * stripe, y - 2, stripe + 1, h + 4);
  }
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(x, y + h - 9, w, 9);
  ctx.restore();
  // scallops
  for (let i = 0; i < 8; i++) {
    const cx = x + (i + 0.5) * (w / 8);
    ctx.beginPath();
    ctx.arc(cx, y + h, w / 16, 0, Math.PI);
    ctx.fillStyle = i % 2 === 0 ? shade(colour, 0.85) : shade(cream, 0.9);
    ctx.fill();
  }
  line(ctx, x, y + h, x + w, y + h, "rgba(30,16,8,0.55)", 2);
}

/** Stall curtain in four patterns: stripes, dots, checks, plain. */
export function curtain(ctx, x, y, w, h, pattern, colour, cream = "#f6ead2") {
  ctx.save();
  rrect(ctx, x, y, w, h, 4, cream);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.clip();
  if (pattern === "stripes") {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = colour;
      ctx.fillRect(x + i * (w / 6) + 3, y, w / 12, h);
    }
  } else if (pattern === "dots") {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        circle(ctx, x + (col + 0.5) * (w / 5), y + (row + 0.5) * (h / 4), 7, colour);
      }
    }
  } else if (pattern === "checks") {
    const cw = w / 5, ch = h / 4;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillStyle = colour;
          ctx.fillRect(x + col * cw, y + row * ch, cw, ch);
        }
      }
    }
  } else {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
    drawEmblem(ctx, emblemFor(colour), x + w / 2, y + h / 2, 20, "rgba(255,248,230,0.85)");
  }
  // hanging folds
  ctx.fillStyle = "rgba(0,0,0,0.10)";
  for (let i = 1; i < 6; i++) ctx.fillRect(x + i * (w / 6) - 2, y, 4, h);
  ctx.restore();
  rrect(ctx, x, y, w, h, 4, null);
  ctx.strokeStyle = "rgba(30,16,8,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** The market cat, sitting with its tail curled round its paws. */
export function cat(ctx, x, y, coatName) {
  if (coatName === "absent") return;
  const coats = {
    ginger: ["#e8913a", "#c96f22", "#f6d9b8"],
    grey: ["#8d99ae", "#6b7686", "#e8ecf5"],
    black: ["#2b2d42", "#1a1b2e", "#8d99ae"],
  };
  const [body, dark, cream] = coats[coatName] || coats.ginger;
  // tail curled around the front
  ctx.save();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x + 4, y + 16, 26, Math.PI * 0.15, Math.PI * 0.95);
  ctx.stroke();
  ctx.restore();
  ellipse(ctx, x, y + 8, 24, 22, body);            // haunches
  ellipse(ctx, x, y - 12, 17, 20, body);           // chest
  ellipse(ctx, x, y - 4, 9, 14, cream);            // bib
  circle(ctx, x, y - 38, 15, body);                // head
  poly(ctx, [[x - 13, y - 46], [x - 15, y - 62], [x - 3, y - 52]], body); // ears
  poly(ctx, [[x + 13, y - 46], [x + 15, y - 62], [x + 3, y - 52]], body);
  poly(ctx, [[x - 11, y - 49], [x - 12, y - 58], [x - 5, y - 52]], "#ffb3c8");
  poly(ctx, [[x + 11, y - 49], [x + 12, y - 58], [x + 5, y - 52]], "#ffb3c8");
  // stripes on the back
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  for (const dy of [-22, -14, -6]) {
    ctx.beginPath();
    ctx.arc(x, y + dy + 8, 15, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // closed, contented eyes and a tiny nose
  ctx.strokeStyle = "#241407";
  ctx.lineWidth = 2;
  for (const dx of [-6, 6]) {
    ctx.beginPath();
    ctx.arc(x + dx, y - 40, 3.4, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
  }
  poly(ctx, [[x - 2.4, y - 33], [x + 2.4, y - 33], [x, y - 30]], "#ef476f");
  // front paws
  ellipse(ctx, x - 8, y + 28, 7, 4.5, cream);
  ellipse(ctx, x + 8, y + 28, 7, 4.5, cream);
}

/** A row of lidded market jars; the count is the point. */
export function jars(ctx, x, y, count, colours) {
  const w = 30, gap = 8;
  const total = count * w + (count - 1) * gap;
  for (let i = 0; i < count; i++) {
    const jx = x - total / 2 + i * (w + gap);
    const c = colours[i % colours.length];
    rrect(ctx, jx, y - 34, w, 40, 7, c);
    rrect(ctx, jx + 3, y - 42, w - 6, 10, 4, shade(c, 0.72));
    ellipse(ctx, jx + w / 2, y - 14, 9, 11, "rgba(255,248,230,0.85)");
    drawEmblem(ctx, emblemFor(c), jx + w / 2, y - 14, 6.5, shade(c, 0.8));
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(jx + 4, y - 30, 5, 30);
  }
}

/** A bicycle leaning at the square's centre, basket contents variable. */
export function bicycle(ctx, x, y, basket, frame = "#b23a1d") {
  const wheel = (wx) => {
    ctx.beginPath();
    ctx.arc(wx, y + 18, 24, 0, Math.PI * 2);
    ctx.strokeStyle = "#241407";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "rgba(246,234,210,0.75)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      line(ctx, wx, y + 18, wx + Math.cos(a) * 22, y + 18 + Math.sin(a) * 22, "rgba(246,234,210,0.75)", 1.4);
    }
    circle(ctx, wx, y + 18, 4, "#3a2415");
  };
  wheel(x - 42);
  wheel(x + 42);
  // frame
  line(ctx, x - 42, y + 18, x - 8, y - 16, frame, 4.5);
  line(ctx, x - 8, y - 16, x + 30, y - 12, frame, 4.5);
  line(ctx, x + 30, y - 12, x + 42, y + 18, frame, 4.5);
  line(ctx, x - 8, y - 16, x + 2, y + 18, frame, 4.5);
  line(ctx, x + 2, y + 18, x - 42, y + 18, frame, 4);
  line(ctx, x + 2, y + 18, x + 30, y - 12, frame, 4);
  // saddle and handlebar
  ellipse(ctx, x - 12, y - 20, 13, 4.5, "#3a2415");
  line(ctx, x + 30, y - 12, x + 36, y - 26, "#3a2415", 3.5);
  ctx.beginPath();
  ctx.arc(x + 38, y - 28, 8, Math.PI * 0.9, Math.PI * 2.1);
  ctx.strokeStyle = "#3a2415";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // basket on the front
  const bx = x + 44, by = y - 22;
  poly(ctx, [[bx - 16, by], [bx + 18, by], [bx + 13, by + 24], [bx - 11, by + 24]], "#a9743f");
  ctx.strokeStyle = "rgba(58,36,21,0.6)";
  ctx.lineWidth = 1.6;
  for (const f of [0.33, 0.66]) line(ctx, bx - 16 + f * 34, by, bx - 11 + f * 24, by + 24, "rgba(58,36,21,0.6)", 1.6);
  line(ctx, bx - 14, by + 12, bx + 16, by + 12, "rgba(58,36,21,0.6)", 1.6);
  if (basket === "flowers") {
    for (const [dx, dy, c] of [[-9, -8, "#ff70a6"], [0, -13, "#ffd166"], [10, -8, "#ef476f"], [-3, -5, "#f6ead2"]]) {
      circle(ctx, bx + dx, by + dy, 6.5, c);
      circle(ctx, bx + dx, by + dy, 2.4, "#7a4a12");
    }
  } else if (basket === "bread") {
    for (const dx of [-8, 4]) {
      ellipse(ctx, bx + dx, by - 7, 11, 6.5, "#e0aa6e", -0.35);
      line(ctx, bx + dx - 5, by - 10, bx + dx - 1, by - 6, "#a9743f", 1.8);
      line(ctx, bx + dx + 1, by - 12, bx + dx + 5, by - 8, "#a9743f", 1.8);
    }
  } else if (basket === "lanterns") {
    lantern(ctx, bx - 7, by - 9, 9, "#ffb042", { emblem: false });
    lantern(ctx, bx + 9, by - 11, 8, "#ff70a6", { emblem: false });
  }
  // "empty" deliberately draws nothing above the basket rim
}

/** A festival drum with a countable ring of brass studs. */
export function drum(ctx, x, y, studs, body = "#b23a1d") {
  ellipse(ctx, x, y + 26, 34, 8, "rgba(0,0,0,0.3)");
  rrect(ctx, x - 32, y - 24, 64, 50, 8, body);
  ellipse(ctx, x, y - 24, 32, 9, "#f6ead2");
  ellipse(ctx, x, y - 24, 32, 9, null);
  ctx.strokeStyle = shade(body, 0.7);
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y - 24, 32, 9, 0, 0, Math.PI * 2); ctx.stroke();
  // rope lacing
  ctx.strokeStyle = "rgba(246,234,210,0.8)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const lx = x - 27 + i * 11;
    line(ctx, lx, y - 16, lx + 6, y + 18, "rgba(246,234,210,0.8)", 2);
    line(ctx, lx + 6, y - 16, lx, y + 18, "rgba(246,234,210,0.55)", 2);
  }
  // the studs themselves, in a neat arc across the belly
  for (let i = 0; i < studs; i++) {
    const t = studs === 1 ? 0.5 : i / (studs - 1);
    const sx = x - 24 + t * 48;
    const sy = y + 2 + Math.sin(t * Math.PI) * 5;
    circle(ctx, sx, sy, 4.6, "#ffd166");
    circle(ctx, sx - 1.2, sy - 1.2, 1.6, "#fff3d6");
  }
  // drumsticks resting on top
  line(ctx, x - 22, y - 34, x + 2, y - 26, "#a9743f", 3.4);
  circle(ctx, x - 24, y - 35, 4.4, "#e0aa6e");
  line(ctx, x + 24, y - 36, x + 4, y - 27, "#a9743f", 3.4);
  circle(ctx, x + 26, y - 37, 4.4, "#e0aa6e");
}

/** A banded barrel; the number of iron bands is the difference. */
export function barrel(ctx, x, y, bands, wood = "#7a4a26") {
  ellipse(ctx, x, y + 34, 32, 7, "rgba(0,0,0,0.3)");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 34);
  ctx.quadraticCurveTo(x - 36, y, x - 26, y + 34);
  ctx.lineTo(x + 26, y + 34);
  ctx.quadraticCurveTo(x + 36, y, x + 26, y - 34);
  ctx.closePath();
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = "rgba(40,20,8,0.45)";
  ctx.lineWidth = 2;
  for (const dx of [-17, -8, 0, 8, 17]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 36);
    ctx.quadraticCurveTo(x + dx * 1.35, y, x + dx, y + 36);
    ctx.stroke();
  }
  ctx.fillStyle = "#3a3f4a";
  const ys = bands === 2 ? [-22, 22] : bands === 4 ? [-26, -9, 9, 26] : [-24, 0, 24];
  for (const by of ys) ctx.fillRect(x - 38, y + by - 4, 76, 8);
  ctx.restore();
  ellipse(ctx, x, y - 34, 26, 7, shade(wood, 1.25));
  ellipse(ctx, x, y - 34, 17, 4.4, shade(wood, 0.9));
}

/** A potted plant; leaf count is the difference. */
export function plant(ctx, x, y, leaves) {
  poly(ctx, [[x - 18, y - 6], [x + 18, y - 6], [x + 13, y + 24], [x - 13, y + 24]], "#b2592e");
  rrect(ctx, x - 20, y - 13, 40, 10, 3, "#8f4423");
  for (let i = 0; i < leaves; i++) {
    const t = leaves === 1 ? 0.5 : i / (leaves - 1);
    const a = -Math.PI / 2 + (t - 0.5) * 1.9;
    const len = 34 - Math.abs(t - 0.5) * 16;
    const tipX = x + Math.cos(a) * len;
    const tipY = y - 12 + Math.sin(a) * len;
    ctx.save();
    ctx.translate(x, y - 12);
    ctx.rotate(a + Math.PI / 2);
    ellipse(ctx, 0, -len / 2, 7.5, len / 2, i % 2 ? "#2a9d8f" : "#1d7a5c");
    line(ctx, 0, 0, 0, -len + 4, "rgba(220,255,235,0.5)", 1.6);
    ctx.restore();
    void tipX; void tipY;
  }
  circle(ctx, x, y - 44, 6, "#ff70a6");
  circle(ctx, x, y - 44, 2.4, "#ffd166");
}

/** A parasol; plain or striped, in the scene's colours. */
export function umbrella(ctx, x, y, colour, pattern) {
  line(ctx, x, y - 6, x, y + 52, "#3a2415", 4);
  ctx.beginPath();
  ctx.arc(x, y + 52, 9, Math.PI, Math.PI * 1.9);
  ctx.strokeStyle = "#3a2415";
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // canopy: eight gores from the crown
  const R = 52;
  for (let i = 0; i < 8; i++) {
    const a1 = Math.PI + (i / 8) * Math.PI;
    const a2 = Math.PI + ((i + 1) / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y - 34);
    ctx.arc(x, y + 2, R, a1, a2);
    ctx.closePath();
    ctx.fillStyle = pattern === "striped" && i % 2 === 1 ? "#f6ead2" : colour;
    if (pattern === "plain" && i % 2 === 1) ctx.fillStyle = shade(colour, 0.88);
    ctx.fill();
  }
  // scalloped rim and finial
  for (let i = 0; i < 8; i++) {
    const a = Math.PI + ((i + 0.5) / 8) * Math.PI;
    circle(ctx, x + Math.cos(a) * R, y + 2 + Math.sin(a) * R, 4, shade(colour, 0.8));
  }
  line(ctx, x, y - 34, x, y - 46, "#3a2415", 3);
  circle(ctx, x, y - 49, 4.4, "#ffd166");
  drawEmblem(ctx, emblemFor(colour), x, y - 18, 12, "rgba(40,16,8,0.55)");
}

/** A teapot with steam curls, on the centre table. */
export function teapot(ctx, x, y, colour) {
  // steam
  ctx.save();
  ctx.strokeStyle = "rgba(240,248,255,0.75)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (const dx of [-6, 6]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 30);
    ctx.bezierCurveTo(x + dx - 7, y - 42, x + dx + 7, y - 50, x + dx, y - 62);
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, x, y + 4, 30, 24, colour);
  ellipse(ctx, x, y - 16, 15, 7, shade(colour, 0.82));
  circle(ctx, x, y - 24, 5.5, "#3a2415");
  // spout and handle
  poly(ctx, [[x - 24, y - 6], [x - 44, y - 20], [x - 40, y - 4], [x - 26, y + 8]], shade(colour, 0.9));
  ctx.beginPath();
  ctx.arc(x + 32, y + 2, 15, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.strokeStyle = shade(colour, 0.82);
  ctx.lineWidth = 6;
  ctx.stroke();
  drawEmblem(ctx, emblemFor(colour), x, y + 6, 13, "rgba(255,248,230,0.9)");
  ellipse(ctx, x - 11, y - 6, 8, 12, "rgba(255,255,255,0.25)", 0.4);
}

/** A market hat on a stand. */
export function hat(ctx, x, y, colour) {
  line(ctx, x, y + 8, x, y + 34, "#3a2415", 4);
  ellipse(ctx, x, y + 36, 15, 4.5, "#3a2415");
  ellipse(ctx, x, y + 6, 34, 9, colour);                 // brim
  ctx.beginPath();
  ctx.arc(x, y + 6, 21, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.fillStyle = shade(colour, 0.7);
  ctx.fillRect(x - 21, y - 3, 42, 8);                   // band
  drawEmblem(ctx, emblemFor(colour), x, y - 12, 9, "rgba(255,248,230,0.9)");
  // feather
  ctx.save();
  ctx.translate(x + 17, y - 8);
  ctx.rotate(0.6);
  ellipse(ctx, 0, -15, 5, 17, "#ffd166");
  ctx.restore();
}

/** A balloon on a string; absent draws nothing at all. */
export function balloon(ctx, x, y, colour) {
  if (colour === "absent") return;
  ctx.save();
  ctx.strokeStyle = "rgba(246,234,210,0.8)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.quadraticCurveTo(x - 9, y + 52, x + 3, y + 74);
  ctx.stroke();
  ctx.restore();
  glow(ctx, x, y, 52, colour, 0.22);
  ellipse(ctx, x, y, 25, 30, colour);
  poly(ctx, [[x - 5, y + 29], [x + 5, y + 29], [x, y + 38]], shade(colour, 0.8));
  ellipse(ctx, x - 9, y - 12, 7, 12, "rgba(255,255,255,0.45)", 0.35);
  drawEmblem(ctx, emblemFor(colour), x + 3, y + 6, 11, "rgba(255,248,230,0.85)");
}

/** A price tag with a big hand-painted number. */
export function priceTag(ctx, x, y, text) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.14);
  rrect(ctx, -21, -16, 42, 32, 5, "#f6ead2");
  ctx.strokeStyle = "#8a6a3b";
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, -14, -9, 3.4, "#fff");
  ctx.strokeStyle = "#8a6a3b";
  ctx.beginPath(); ctx.arc(-14, -9, 3.4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#b23a1d";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 3, 2);
  ctx.restore();
  line(ctx, x - 15, y - 12, x - 26, y - 30, "rgba(246,234,210,0.8)", 1.6);
}

/** A puddle in three shapes, reflecting the lantern light. */
export function puddle(ctx, x, y, shape, reflect = "#ffca7a") {
  if (shape === "absent") return;
  if (shape === "crescent") {
    ellipse(ctx, x, y, 52, 13, "rgba(120,190,230,0.5)");
    ellipse(ctx, x + 16, y - 6, 46, 12, "rgba(0,0,0,0)");
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ellipse(ctx, x + 18, y - 7, 44, 11, "#000");
    ctx.restore();
  } else {
    ellipse(ctx, x, y, 56, 14, "rgba(120,190,230,0.5)");
    ellipse(ctx, x, y, 56, 14, null);
    ctx.strokeStyle = "rgba(200,235,255,0.55)";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(x, y, 56, 14, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // lantern reflections: short warm dashes
  ctx.save();
  ctx.strokeStyle = reflect;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const [dx, len] of [[-34, 16], [-12, 22], [12, 18], [34, 13]]) {
    line(ctx, x + dx - len / 2, y + (dx % 7), x + dx + len / 2, y + (dx % 7), reflect, 3);
  }
  ctx.restore();
  if (shape === "star") drawStar(ctx, x, y - 2, 11, 5, "#ffe9b0");
}

/** Chimney smoke: a countable stack of curls. */
export function smoke(ctx, x, y, curls) {
  for (let i = 0; i < curls; i++) {
    const cy = y - i * 17;
    const cx = x + Math.sin(i * 1.4) * 7 + i * 3;
    const r = 8 + i * 3.4;
    circle(ctx, cx, cy, r, `rgba(226,232,245,${0.75 - i * 0.13})`);
    circle(ctx, cx + r * 0.55, cy + 2, r * 0.7, `rgba(226,232,245,${0.6 - i * 0.11})`);
  }
}
