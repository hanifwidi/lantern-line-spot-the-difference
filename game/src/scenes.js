// LANTERN LINE — the eight night-market scenes and their 72 differences.
//
// Every scene is the same beloved market square re-dressed: a different sky,
// a different landmark on the skyline (harbour boat, tram, ferris wheel,
// pagoda, fish arch, festival stage, observatory, aurora rooftops), a
// different sign over the square, and nine printing errors hiding in the
// second picture. 8 scenes x 9 differences = 72 authored differences.
//
// A difference is data, not code: { slot, a, b, label }.
//   slot  — which prop in the square it lives on (see SLOTS for position)
//   a / b — the prop's value in the left / right printing
//   label — the journal line the player earns when they stamp it
// The painter reads the same slot values, so what the player sees and what
// the click test accepts are the same fact stated once.
//
// Difference kinds are deliberately mixed in every scene so no single trick
// solves a picture: colour swaps, missing props, extra props, count changes,
// pattern changes, flipped shapes, changed numbers and moved clock hands.

// Slot positions are in panel coordinates (580x500). r is the stamp radius.
export const SLOTS = {
  moon:        { x: 502, y: 64,  r: 36, kind: "sky" },
  bigLantern:  { x: 66,  y: 92,  r: 38, kind: "colour" },
  stringCount: { x: 290, y: 34,  r: 32, kind: "count" },
  bird:        { x: 392, y: 46,  r: 28, kind: "missing" },
  starExtra:   { x: 196, y: 58,  r: 26, kind: "extra" },
  signIcon:    { x: 290, y: 104, r: 40, kind: "icon" },
  clock:       { x: 462, y: 158, r: 36, kind: "hands" },
  kite:        { x: 138, y: 186, r: 36, kind: "flip" },
  banner:      { x: 290, y: 176, r: 36, kind: "pattern" },
  windows:     { x: 84,  y: 214, r: 42, kind: "count" },
  chimney:     { x: 522, y: 196, r: 32, kind: "count" },
  motifStripe: { x: 290, y: 268, r: 46, kind: "colour" },
  awning:      { x: 132, y: 318, r: 44, kind: "colour" },
  curtain:     { x: 448, y: 318, r: 44, kind: "pattern" },
  priceTag:    { x: 196, y: 368, r: 28, kind: "number" },
  teapot:      { x: 290, y: 398, r: 34, kind: "colour" },
  umbrella:    { x: 466, y: 384, r: 42, kind: "pattern" },
  hat:         { x: 84,  y: 384, r: 30, kind: "colour" },
  cat:         { x: 128, y: 452, r: 38, kind: "missing" },
  jars:        { x: 232, y: 466, r: 32, kind: "count" },
  bicycle:     { x: 338, y: 452, r: 40, kind: "extra" },
  drum:        { x: 424, y: 462, r: 34, kind: "count" },
  barrel:      { x: 522, y: 458, r: 36, kind: "pattern" },
  plant:       { x: 46,  y: 470, r: 28, kind: "count" },
  balloon:     { x: 540, y: 272, r: 30, kind: "missing" },
  puddle:      { x: 290, y: 480, r: 20, kind: "shape" },
  lanternPair: { x: 32,  y: 300, r: 28, kind: "colour" },
};

// What every prop looks like when it is NOT one of this scene's nine errors.
// Scene palettes re-tint a few of these (awning, motif stripe) at paint time.
export const SLOT_DEFAULTS = {
  moon: "gold",
  bigLantern: "#e4572e",
  stringCount: 7,
  bird: "present",
  starExtra: "absent",
  signIcon: "star",
  clock: 0,
  kite: { color: "#e4572e", flip: false },
  banner: "tri",
  windows: 0,
  chimney: 3,
  motifStripe: null, // scene accent
  awning: null,      // scene accent
  curtain: "stripes",
  priceTag: "5",
  teapot: "#2a9d8f",
  umbrella: { color: "#e9c46a", pattern: "plain" },
  hat: "#9b5de5",
  cat: "ginger",
  jars: 4,
  bicycle: "flowers",
  drum: 5,
  barrel: 3,
  plant: 5,
  balloon: "#ef476f",
  puddle: "oval",
  lanternPair: "#ffb042",
};

const d = (slot, a, b, label) => ({ slot, a, b, label });

export const SCENES = [
  {
    id: "aurora",
    name: "Aurora Rooftops",
    sign: "AURORA",
    motif: "aurora",
    seed: 8808,
    seconds: 150,
    intro: "Green fire dances over the rooftops. Nine big, fair errors await your stamp — start with the glowing anchor.",
    palette: {
      skyTop: "#041e26", skyMid: "#0a3d3a", skyBot: "#17685c",
      far: "#08302f", mid: "#10473f", ground: "#1a4d45", groundLine: "#2f7a6b",
      accent: "#7bf1a8", accent2: "#ffd166", signBg: "#08302f", signInk: "#dcffe9",
      roof: "#062420", wood: "#4a3220", glow: "#c9ffe0",
    },
    diffs: [
      d("bigLantern", "#7bf1a8", "#ffd166", "The rooftop lantern turned gold"),
      d("stringCount", 5, 9, "Four lanterns joined the rooftop string"),
      d("cat", "ginger", "absent", "The rooftop cat slipped away"),
      d("moon", "gold", "crescent", "The moon slimmed to a crescent over the roofs"),
      d("awning", "#7bf1a8", "#ff70a6", "The left awning turned festival pink"),
      d("bicycle", "lanterns", "flowers", "The bicycle basket traded lanterns for flowers"),
      d("clock", 3, 0, "The rooftop clock wound back to seven"),
      d("balloon", "absent", "#7bf1a8", "A mint balloon rose over the rooftops"),
      d("umbrella", { color: "#7bf1a8", pattern: "plain" }, { color: "#7bf1a8", pattern: "striped" }, "The parasol grew stripes"),
    ],
  },
  {
    id: "harbor",
    name: "Lantern Harbor",
    sign: "HARBOR",
    motif: "harbor",
    seed: 1101,
    seconds: 150,
    intro: "The ferry lamps are lit and the tide is in. Nine printing errors drifted into the second harbour picture.",
    palette: {
      skyTop: "#0d1b3e", skyMid: "#173a5e", skyBot: "#1d6a7a",
      far: "#12294d", mid: "#1b3a63", ground: "#274b5c", groundLine: "#3d7a8c",
      accent: "#ff7a59", accent2: "#ffd166", signBg: "#10294a", signInk: "#ffe8b3",
      roof: "#0e2440", wood: "#5b3a29", glow: "#ffca7a",
    },
    diffs: [
      d("bigLantern", "#e4572e", "#2a9d8f", "The great harbour lantern turned teal"),
      d("moon", "gold", "crescent", "The moon slimmed to a crescent"),
      d("stringCount", 7, 5, "Two lanterns vanished from the string"),
      d("signIcon", "fish", "wave", "The harbour sign traded its fish for a wave"),
      d("cat", "ginger", "absent", "The dock cat slipped away"),
      d("umbrella", { color: "#ffd166", pattern: "plain" }, { color: "#ffd166", pattern: "striped" }, "The harbour parasol grew stripes"),
      d("kite", { color: "#ffd166", flip: false }, { color: "#ffd166", flip: true }, "The kite flipped to face the other way"),
      d("priceTag", "5", "8", "The fish price quietly rose from 5 to 8"),
      d("balloon", "#ef476f", "absent", "The pink balloon floated off"),
    ],
  },
  {
    id: "tram",
    name: "Tram Crossing",
    sign: "TRAM LINE",
    motif: "tram",
    seed: 2202,
    seconds: 150,
    intro: "The last tram rattles through the market. Count the windows, mind the clock, stamp nine errors.",
    palette: {
      skyTop: "#1d1033", skyMid: "#3a1c5c", skyBot: "#7a3b69",
      far: "#2a1847", mid: "#3d2563", ground: "#453058", groundLine: "#6d4c7d",
      accent: "#ffb042", accent2: "#ff7a59", signBg: "#2a1847", signInk: "#ffe8b3",
      roof: "#22123d", wood: "#5b3a29", glow: "#ffca7a",
    },
    diffs: [
      d("clock", 0, 2, "The station clock jumped two hours"),
      d("motifStripe", "#ffb042", "#2a9d8f", "The tram stripe turned teal"),
      d("banner", "tri", "round", "Triangle bunting became round lanterns"),
      d("bird", "present", "absent", "The wire bird flew off"),
      d("awning", "#ffb042", "#ef476f", "The left awning blushed pink"),
      d("teapot", "#2a9d8f", "#e4572e", "The tea stall pot turned ember red"),
      d("windows", 0, 2, "Different windows are lit upstairs"),
      d("bicycle", "flowers", "bread", "The bicycle basket traded flowers for bread"),
      d("balloon", "absent", "#ef476f", "A pink balloon rose over the tram line"),
    ],
  },
  {
    id: "ferris",
    name: "Ferris Fair",
    sign: "THE FAIR",
    motif: "ferris",
    seed: 3303,
    seconds: 150,
    intro: "The great wheel turns over the fairground stalls. Nine errors are riding somewhere in the second picture.",
    palette: {
      skyTop: "#160b36", skyMid: "#33206e", skyBot: "#6d3b8a",
      far: "#241254", mid: "#37206e", ground: "#3d2a5c", groundLine: "#5f4785",
      accent: "#ff70a6", accent2: "#ffd670", signBg: "#241254", signInk: "#ffe8b3",
      roof: "#1c0f45", wood: "#5b3a29", glow: "#ffc2d4",
    },
    diffs: [
      d("starExtra", "absent", "present", "An extra star appeared over the fair"),
      d("umbrella", { color: "#e9c46a", pattern: "plain" }, { color: "#e9c46a", pattern: "striped" }, "The parasol grew stripes"),
      d("drum", 5, 7, "The fair drum gained two brass studs"),
      d("hat", "#9b5de5", "#2a9d8f", "The prize hat turned teal"),
      d("curtain", "stripes", "dots", "The stall curtain swapped stripes for dots"),
      d("cat", "ginger", "absent", "The fairground cat slipped away"),
      d("lanternPair", "#ffb042", "#ff70a6", "The stall-post lanterns turned pink"),
      d("moon", "gold", "crescent", "The moon slimmed to a crescent over the fair"),
      d("signIcon", "star", "bell", "The fair sign traded its star for a bell"),
    ],
  },
  {
    id: "tea",
    name: "Tea Garden",
    sign: "TEA GARDEN",
    motif: "pagoda",
    seed: 4404,
    seconds: 150,
    intro: "Steam curls over the tea garden pagoda. Pour carefully — nine errors steep in the second picture.",
    palette: {
      skyTop: "#06231f", skyMid: "#0d4038", skyBot: "#1d6a5c",
      far: "#0a332c", mid: "#12473d", ground: "#1d4d3f", groundLine: "#2f7a63",
      accent: "#e9c46a", accent2: "#f4a261", signBg: "#0a332c", signInk: "#ffeec2",
      roof: "#07271f", wood: "#4a3220", glow: "#ffe3a3",
    },
    diffs: [
      d("moon", "pale", "ringed", "A ring appeared around the pale moon"),
      d("teapot", "#2a9d8f", "#9b5de5", "The garden teapot turned violet"),
      d("cat", "grey", "ginger", "The garden cat changed its coat"),
      d("banner", "diamond", "swallow", "Diamond flags became swallowtails"),
      d("umbrella", { color: "#e9c46a", pattern: "plain" }, { color: "#e9c46a", pattern: "striped" }, "The garden parasol grew stripes"),
      d("kite", { color: "#2a9d8f", flip: true }, { color: "#e4572e", flip: true }, "The kite changed from teal to ember"),
      d("priceTag", "3", "9", "The tea price tripled from 3 to 9"),
      d("bigLantern", "#e9c46a", "#e4572e", "The garden lantern warmed to ember"),
      d("balloon", "#e9c46a", "absent", "The gold balloon floated off over the garden"),
    ],
  },
  {
    id: "fish",
    name: "Fish Market",
    sign: "FISH MARKET",
    motif: "fisharch",
    seed: 5505,
    seconds: 150,
    intro: "Silver fish, brass scales and a giant arch over the market. Nine errors are hiding among the stalls.",
    palette: {
      skyTop: "#081a38", skyMid: "#10315e", skyBot: "#17557a",
      far: "#0d2650", mid: "#173a6b", ground: "#1f4560", groundLine: "#35708f",
      accent: "#4cc9f0", accent2: "#ffd166", signBg: "#0d2650", signInk: "#d9f4ff",
      roof: "#0a1f42", wood: "#5b3a29", glow: "#bdeaff",
    },
    diffs: [
      d("signIcon", "fish", "moon", "The market sign traded its fish for a moon"),
      d("stringCount", 9, 7, "Two lanterns left the market string"),
      d("cat", "ginger", "absent", "The market cat slipped away"),
      d("kite", { color: "#4cc9f0", flip: false }, { color: "#4cc9f0", flip: true }, "The market kite flipped to face the other way"),
      d("awning", "#4cc9f0", "#ffd166", "The left awning turned market gold"),
      d("bicycle", "bread", "empty", "The bicycle basket emptied"),
      d("clock", 1, 3, "The market clock leapt ahead"),
      d("umbrella", { color: "#4cc9f0", pattern: "striped" }, { color: "#ef476f", pattern: "striped" }, "The parasol turned pink"),
      d("bigLantern", "#4cc9f0", "#ffd166", "The great market lantern turned gold"),
    ],
  },
  {
    id: "stage",
    name: "Festival Stage",
    sign: "FESTIVAL",
    motif: "stage",
    seed: 6606,
    seconds: 150,
    intro: "Drums, banners and a stage strung with light. Nine errors are performing in the second picture.",
    palette: {
      skyTop: "#2b0a1e", skyMid: "#571c3d", skyBot: "#8a3b4d",
      far: "#42122e", mid: "#5c1f42", ground: "#55283d", groundLine: "#7d4358",
      accent: "#ff9e4f", accent2: "#ffd166", signBg: "#42122e", signInk: "#ffe8b3",
      roof: "#330d24", wood: "#5b3a29", glow: "#ffca7a",
    },
    diffs: [
      d("drum", 7, 3, "The festival drum lost four brass studs"),
      d("motifStripe", "#ff9e4f", "#4cc9f0", "The stage valance turned sky blue"),
      d("balloon", "#ffd166", "#ef476f", "The gold balloon turned pink"),
      d("curtain", "dots", "checks", "The stall curtain traded dots for checks"),
      d("hat", "#e4572e", "#ffd166", "The performer's hat turned gold"),
      d("cat", "black", "absent", "The stage cat vanished into the wings"),
      d("lanternPair", "#ff9e4f", "#2a9d8f", "The stall-post lanterns turned teal"),
      d("moon", "gold", "blush", "The moon blushed pink over the festival"),
      d("kite", { color: "#ff70a6", flip: false }, { color: "#ff70a6", flip: true }, "The festival kite flipped around"),
    ],
  },
  {
    id: "observatory",
    name: "Observatory Hill",
    sign: "OBSERVATORY",
    motif: "observatory",
    seed: 7707,
    seconds: 150,
    intro: "The dome is open and the telescope is aimed at the moon. Nine errors orbit the second picture.",
    palette: {
      skyTop: "#050a24", skyMid: "#101d4d", skyBot: "#26356e",
      far: "#0c173d", mid: "#18265c", ground: "#22305c", groundLine: "#3a4a85",
      accent: "#b8c0ff", accent2: "#ffd6ff", signBg: "#0c173d", signInk: "#e6e9ff",
      roof: "#081233", wood: "#4a3a52", glow: "#dfe6ff",
    },
    diffs: [
      d("moon", "gold", "blush", "The moon blushed pink"),
      d("chimney", 2, 4, "The chimney smoke doubled its curls"),
      d("signIcon", "moon", "key", "The observatory sign traded its moon for a key"),
      d("cat", "black", "absent", "The observatory cat vanished into the night"),
      d("teapot", "#b8c0ff", "#ffd166", "The night-watch teapot turned gold"),
      d("banner", "swallow", "tri", "Swallowtail flags became triangles"),
      d("priceTag", "12", "7", "The star-chart price fell from 12 to 7"),
      d("windows", 2, 0, "Different windows are lit on the hill"),
      d("balloon", "absent", "#b8c0ff", "A pale balloon rose over the hill"),
    ],
  },
];

export const SCENE_COUNT = SCENES.length;
export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);

/** The full prop values for one printing of a scene: defaults + its errors. */
export function sceneParams(scene, variant) {
  const params = { ...SLOT_DEFAULTS };
  if (params.motifStripe === null) params.motifStripe = scene.palette.accent;
  if (params.awning === null) params.awning = scene.palette.accent;
  for (const diff of scene.diffs) {
    params[diff.slot] = variant === "B" ? diff.b : diff.a;
  }
  return params;
}

/** Difference records with slot geometry merged in, ready for hit-testing. */
export function sceneDiffs(scene) {
  return scene.diffs.map((diff, i) => ({
    ...diff,
    index: i,
    x: SLOTS[diff.slot].x,
    y: SLOTS[diff.slot].y,
    r: SLOTS[diff.slot].r,
    kind: SLOTS[diff.slot].kind,
  }));
}
