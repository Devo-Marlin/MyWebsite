// Rep Roulette: a side-view stick figure that acts out each exercise.
// A pose is a hip position, a torso angle and a spec for each limb; patterns tween between poses.
// Angles: 0 points down, 90 points forward (right, the way the figure faces), 180 up, -90 back.
// A limb spec is {u, l} (upper and lower segment angles), {t: [x, y]} (reach an absolute point)
// or {r: [dx, dy]} (reach a point relative to the shoulder); b sets which way the joint bends.
window.RR = window.RR || {};

(function () {
  const L = { t: 44, n: 5, hd: 9, ua: 23, fa: 22, th: 31, sh: 31, ft: 9 };
  const R = Math.PI / 180;
  const NS = "http://www.w3.org/2000/svg";
  const v = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
  const ad = (p, q) => [p[0] + q[0], p[1] + q[1]];

  function ik(root, tg, a, b, bend) {
    const dx = tg[0] - root[0];
    const dy = tg[1] - root[1];
    const phi = Math.atan2(dx, dy) / R;
    const d = Math.max(Math.abs(a - b) + 0.01, Math.min(a + b - 0.01, Math.hypot(dx, dy)));
    const c = (a * a + d * d - b * b) / (2 * a * d);
    const al = Math.acos(Math.max(-1, Math.min(1, c))) / R;
    return [ad(root, v(phi + bend * al, a)), ad(root, v(phi, d))];
  }

  function limb(root, s, a, b, bend) {
    if (s.t) return ik(root, s.t, a, b, s.b != null ? s.b : bend);
    if (s.r) return ik(root, ad(root, s.r), a, b, s.b != null ? s.b : bend);
    const j = ad(root, v(s.u, a));
    return [j, ad(j, v(s.l, b))];
  }

  function solve(p) {
    const hip = p.hip;
    const sg = p.sg || 0;
    const sh = ad(hip, v(p.t, L.t + sg));
    const nk = ad(sh, v(p.t, L.n - sg));
    const hd = ad(nk, v(p.t, L.hd));
    const arm = (s) => {
      const [e, h] = limb(sh, s, L.ua, L.fa, -1);
      return { e, h };
    };
    const leg = (s, fa) => {
      const [k, an] = limb(hip, s, L.th, L.sh, 1);
      return { k, an, toe: ad(an, v(fa, L.ft)) };
    };
    return { hip, sh, nk, hd, A1: arm(p.a1), A2: arm(p.a2), L1: leg(p.l1, p.f1), L2: leg(p.l2, p.f2) };
  }

  function lerp(a, b, t) {
    if (typeof a === "number") return typeof b === "number" ? a + (b - a) * t : a;
    if (Array.isArray(a)) return a.map((x, i) => lerp(x, b && b[i], t));
    if (a && typeof a === "object") {
      const o = {};
      for (const k in a) o[k] = b && k in b ? lerp(a[k], b[k], t) : a[k];
      return o;
    }
    return a;
  }

  // ---- props -------------------------------------------------------------
  const bench = (x, y, w) => ({ k: "bench", x, y, w });
  const ln = (x1, y1, x2, y2) => ({ k: "line", x1, y1, x2, y2 });
  const box = (x, y, w, h) => ({ k: "box", x, y, w, h });
  const circ = (cx, cy, r) => ({ k: "circ", cx, cy, r });

  // ---- poses -------------------------------------------------------------
  const ST = {
    hip: [100, 85],
    t: 180,
    sg: 0,
    a1: { u: -4, l: 4 },
    a2: { u: 6, l: 10 },
    l1: { t: [102, 147] },
    l2: { t: [96, 147] },
    f1: 90,
    f2: 90,
  };
  const S = (o) => {
    const r = Object.assign({}, ST, o);
    if (o.a1 && !o.a2) r.a2 = o.a1;
    if (o.l1 && !o.l2) r.l2 = o.l1;
    return r;
  };
  const LYING = { t: -90, f1: 90, f2: 90 };
  const SEATB = [bench(70, 111, 34), ln(86, 110, 80, 64)];
  const LYB = [bench(46, 112, 86)];
  const PULLBAR = [ln(66, 8, 140, 8), ln(136, 8, 136, 150)];

  const P = {
    stand: { f: [S({ a1: { u: 0, l: 0 } }), { hip: [100, 84] }], d: 3000 },
    squat: { f: [S({ a1: { r: [-6, 3] } }), { hip: [80, 116], t: 140, a1: { r: [-4, 4] } }], d: 2600 },
    gsquat: { f: [S({ a1: { r: [12, 16] } }), { hip: [82, 116], t: 150, a1: { r: [14, 16] } }], d: 2600 },
    lunge: {
      f: [S({ hip: [100, 88], l1: { t: [118, 147] }, l2: { t: [80, 147] } }), { hip: [99, 114], l1: { t: [120, 147] }, l2: { t: [72, 146] } }],
      d: 2600,
    },
    bss: {
      f: [S({ hip: [104, 90], l1: { t: [122, 147] }, l2: { t: [64, 112] } }), { hip: [100, 114] }],
      d: 2600,
      pr: [bench(40, 115, 30)],
    },
    stepup: {
      f: [S({ hip: [104, 92], l1: { t: [122, 131] }, l2: { t: [98, 147] } }), { hip: [120, 70], l1: { t: [122, 131] }, l2: { t: [114, 122] } }],
      d: 2600,
      pr: [box(108, 134, 40, 16)],
    },
    hinge: { f: [S({ a1: { u: 0, l: 0 } }), { hip: [86, 90], t: 100, a1: { u: 0, l: 0 } }], d: 2800 },
    slrdl: {
      f: [S({ a1: { u: 0, l: 0 }, l2: { u: 0, l: 0 } }), { hip: [90, 88], t: 100, l2: { u: -82, l: -86 } }],
      d: 2800,
    },
    swing: { f: [S({ hip: [88, 90], t: 110, a1: { u: -25, l: -25 } }), { hip: [100, 85], t: 180, a1: { u: 92, l: 92 } }], d: 1300 },
    hipthrust: {
      f: [
        { hip: [95, 132], t: -118, a1: { t: [95, 126] }, l1: { t: [128, 147] }, l2: { t: [124, 147] }, f1: 90, f2: 90 },
        { hip: [95, 110], t: -92, a1: { t: [95, 104] } },
      ],
      d: 2200,
      pr: [bench(22, 113, 34)],
      at: "hip",
    },
    bridge: {
      f: [{ hip: [95, 141], t: -90, a1: { u: 78, l: 86 }, l1: { t: [124, 147] }, l2: { t: [120, 147] }, f1: 90, f2: 90 }, { hip: [95, 124], t: -68 }],
      d: 2200,
    },
    legext: { f: [{ hip: [94, 108], t: 188, a1: { u: 20, l: 40 }, l1: { u: 88, l: 2 }, f1: 90, f2: 90 }, { l1: { u: 88, l: 80 } }], d: 2200, pr: SEATB },
    seatcurl: { f: [{ hip: [94, 108], t: 188, a1: { u: 20, l: 40 }, l1: { u: 88, l: 80 }, f1: 90, f2: 90 }, { l1: { u: 88, l: -20 } }], d: 2200, pr: SEATB },
    abduct: { f: [{ hip: [94, 108], t: 186, a1: { u: 20, l: 50 }, l1: { u: 86, l: 0 }, f1: 90, f2: 90 }, { l1: { u: 96, l: 6 } }], d: 1800, pr: SEATB },
    legcurl: {
      f: [Object.assign({}, LYING, { hip: [106, 108], a1: { u: 12, l: -8 }, l1: { u: 90, l: 90 } }), { l1: { u: 90, l: 188 } }],
      d: 2200,
      pr: [bench(40, 112, 104)],
    },
    revhyper: {
      f: [Object.assign({}, LYING, { hip: [118, 108], a1: { u: 12, l: 0 }, l1: { u: 4, l: 4 } }), { l1: { u: 86, l: 88 } }],
      d: 2200,
      pr: [bench(56, 112, 64)],
    },
    calf: { f: [S({}), { hip: [100, 78], l1: { t: [102, 140] }, l2: { t: [96, 140] }, f1: 40, f2: 40 }], d: 1800 },
    seatcalf: {
      f: [{ hip: [90, 110], t: 182, a1: { u: 20, l: 60 }, l1: { t: [116, 147] }, f1: 90, f2: 90 }, { l1: { t: [116, 140] }, f1: 40, f2: 40 }],
      d: 1800,
      pr: [bench(66, 113, 34)],
    },
    donkeycalf: {
      f: [S({ hip: [90, 90], t: 100, a1: { t: [140, 108] } }), { hip: [90, 83], l1: { t: [102, 140] }, l2: { t: [96, 140] }, f1: 40, f2: 40 }],
      d: 1800,
      pr: [box(132, 108, 20, 42)],
    },
    tib: { f: [S({ hip: [90, 85], t: 184, l1: { t: [104, 147] }, l2: { t: [100, 147] } }), { f1: 130, f2: 130 }], d: 1600, pr: [ln(82, 10, 82, 150)] },
    legpress: {
      f: [{ hip: [80, 120], t: -125, a1: { u: 60, l: 80 }, l1: { t: [112, 94] }, f1: 150, f2: 150 }, { l1: { t: [134, 76] } }],
      d: 2400,
      pr: [ln(86, 126, 46, 98), ln(84, 126, 84, 150)],
      plate: true,
    },
    lpcalf: {
      f: [{ hip: [80, 120], t: -125, a1: { u: 60, l: 80 }, l1: { t: [132, 78] }, f1: 150, f2: 150 }, { l1: { t: [134, 76] }, f1: 185, f2: 185 }],
      d: 1600,
      pr: [ln(86, 126, 46, 98), ln(84, 126, 84, 150)],
      plate: true,
    },
    bench: {
      f: [Object.assign({}, LYING, { hip: [120, 108], a1: { t: [78, 62] }, l1: { t: [150, 147] }, l2: { t: [146, 147] } }), { a1: { t: [82, 96] } }],
      d: 2400,
      pr: LYB,
    },
    incline: {
      f: [{ hip: [118, 112], t: -118, a1: { t: [86, 48] }, l1: { t: [148, 147] }, f1: 90, f2: 90 }, { a1: { t: [90, 82] } }],
      d: 2400,
      pr: [bench(100, 116, 30), ln(112, 114, 66, 88), ln(90, 101, 94, 150)],
    },
    fly: {
      f: [Object.assign({}, LYING, { hip: [120, 108], a1: { u: 178, l: 178 }, l1: { t: [150, 147] } }), { a1: { u: 100, l: 110 } }],
      d: 2600,
      pr: LYB,
    },
    pullover: {
      f: [Object.assign({}, LYING, { hip: [120, 108], a1: { u: 178, l: 176 }, l1: { t: [150, 147] } }), { a1: { u: 248, l: 242 } }],
      d: 2800,
      pr: LYB,
    },
    skull: {
      f: [Object.assign({}, LYING, { hip: [120, 108], a1: { u: 172, l: 176 }, l1: { t: [150, 147] } }), { a1: { u: 172, l: 300 } }],
      d: 2400,
      pr: LYB,
    },
    pushup: {
      f: [{ hip: [95, 122], t: 113, a1: { t: [137, 147] }, l1: { t: [35, 147] }, f1: 90, f2: 90 }, { hip: [96, 137], t: 98 }],
      d: 2200,
    },
    plank: { f: [{ hip: [95, 136], t: 106, a1: { u: 0, l: 90 }, l1: { t: [35, 147] }, f1: 90, f2: 90 }, { hip: [95, 134] }], d: 3000 },
    climber: {
      f: [{ hip: [95, 122], t: 113, a1: { t: [137, 147] }, l1: { u: 30, l: -60 }, l2: { u: -68, l: -68 }, f1: 90, f2: 90 }, { l1: { u: -68, l: -68 }, l2: { u: 30, l: -60 } }],
      d: 700,
    },
    dip: {
      f: [{ hip: [100, 98], t: 178, a1: { t: [102, 99] }, l1: { u: 10, l: -60 }, f1: 90, f2: 90 }, { hip: [99, 116], t: 160 }],
      d: 2200,
      pr: [ln(84, 101, 124, 101), ln(120, 101, 120, 150)],
    },
    benchdip: {
      f: [{ hip: [88, 104], t: 178, a1: { t: [74, 104] }, l1: { t: [142, 147] }, f1: 90, f2: 90 }, { hip: [88, 122] }],
      d: 2200,
      pr: [bench(46, 106, 34)],
    },
    ohp: { f: [S({ a1: { r: [12, -2] } }), { a1: { r: [3, -44] } }], d: 2200 },
    raise: { f: [S({ a1: { u: 6, l: 6 } }), { a1: { u: 92, l: 94 } }], d: 2200 },
    uprow: { f: [S({ a1: { r: [4, 44], b: 1 } }), { a1: { r: [8, 0], b: 1 } }], d: 2200 },
    shrug: { f: [S({ a1: { u: 0, l: 0 } }), { sg: 6 }], d: 1600 },
    curl: { f: [S({ a1: { u: -4, l: 2 } }), { a1: { u: 12, l: 165 } }], d: 2200 },
    preacher: {
      f: [{ hip: [90, 112], t: 168, a1: { u: 48, l: 52 }, l1: { u: 86, l: 0 }, f1: 90, f2: 90 }, { a1: { u: 48, l: 168 } }],
      d: 2200,
      pr: [bench(68, 115, 32), ln(102, 80, 122, 98)],
    },
    triext: { f: [S({ a1: { u: 172, l: -15 } }), { a1: { u: 172, l: -184 } }], d: 2200 },
    pushdown: { f: [S({ a1: { u: -4, l: 118 } }), { a1: { u: -4, l: 2 } }], d: 2000, cab: [124, 8] },
    straightpull: { f: [S({ t: 172, a1: { u: 140, l: 140 } }), { a1: { u: -8, l: -8 } }], d: 2400, cab: [160, 6] },
    trikick: { f: [S({ hip: [90, 90], t: 105, a1: { u: -86, l: 2 } }), { a1: { u: -86, l: -84 } }], d: 2000 },
    row: { f: [S({ hip: [90, 90], t: 112, a1: { u: 0, l: 0 } }), { a1: { u: -100, l: 6 } }], d: 2000 },
    revfly: { f: [S({ hip: [90, 90], t: 105, a1: { u: 2, l: 2 } }), { a1: { u: -70, l: -74 } }], d: 2200 },
    cablerow: {
      f: [{ hip: [86, 126], t: 182, a1: { r: [42, 10] }, l1: { t: [140, 132] }, f1: 90, f2: 90 }, { t: 188, a1: { r: [8, 24] } }],
      d: 2200,
      cab: [178, 128],
      pr: [bench(66, 129, 34), ln(144, 118, 146, 150)],
    },
    pulldown: {
      f: [{ hip: [94, 122], t: 181, a1: { r: [4, -44] }, l1: { u: 88, l: 0 }, f1: 90, f2: 90 }, { a1: { r: [10, -4] } }],
      d: 2200,
      cab: [null, 2],
      pr: [bench(72, 125, 34), box(118, 112, 14, 6)],
    },
    pull: { f: [S({ a1: { r: [42, 2], b: 1 } }), { a1: { r: [6, -6], b: 1 } }], d: 2000, cab: [184, 40] },
    press: { f: [S({ a1: { r: [8, 8] } }), { a1: { r: [44, 6] } }], d: 2200, cab: [30, 30] },
    seatpress: {
      f: [{ hip: [88, 110], t: 182, a1: { r: [8, 8] }, l1: { u: 85, l: 0 }, f1: 90, f2: 90 }, { a1: { r: [42, 6] } }],
      d: 2200,
      pr: [bench(64, 113, 34), ln(80, 112, 76, 60)],
    },
    pullup: { f: [{ hip: [100, 96], t: 180, a1: { t: [104, 8] }, l1: { u: 4, l: -30 }, f1: 90, f2: 90 }, { hip: [100, 74] }], d: 2400, pr: PULLBAR },
    hang: { f: [{ hip: [100, 96], t: 180, a1: { t: [104, 8] }, l1: { u: 4, l: -10 }, f1: 90, f2: 90 }, { hip: [102, 96] }], d: 3000, pr: PULLBAR },
    hangraise: {
      f: [{ hip: [100, 96], t: 180, a1: { t: [104, 8] }, l1: { u: 2, l: 2 }, f1: 90, f2: 90 }, { l1: { u: 88, l: 90 } }],
      d: 2400,
      pr: PULLBAR,
    },
    crunch: { f: [Object.assign({}, LYING, { hip: [100, 141], a1: { r: [12, -4], b: 1 }, l1: { t: [126, 147] } }), { t: -122 }], d: 2000 },
    situp: { f: [Object.assign({}, LYING, { hip: [100, 141], a1: { r: [12, -4], b: 1 }, l1: { t: [126, 147] } }), { t: -162 }], d: 2400 },
    legraise: { f: [Object.assign({}, LYING, { hip: [100, 141], a1: { u: 80, l: 88 }, l1: { u: 92, l: 92 } }), { l1: { u: 176, l: 176 } }], d: 2400 },
    flutter: {
      f: [Object.assign({}, LYING, { hip: [100, 141], t: -96, a1: { u: 80, l: 88 }, l1: { u: 104, l: 104 }, l2: { u: 84, l: 84 } }), { l1: { u: 84, l: 84 }, l2: { u: 104, l: 104 } }],
      d: 900,
    },
    hollow: { f: [Object.assign({}, LYING, { hip: [100, 141], t: -102, a1: { u: -104, l: -104 }, l1: { u: 104, l: 104 } }), { t: -100 }], d: 3000 },
    vup: {
      f: [Object.assign({}, LYING, { hip: [100, 141], a1: { u: 270, l: 270 }, l1: { u: 92, l: 92 } }), { t: -140, a1: { u: 140, l: 140 }, l1: { u: 140, l: 140 } }],
      d: 2200,
    },
    bicycle: {
      f: [Object.assign({}, LYING, { hip: [100, 141], t: -115, a1: { r: [-4, -12] }, l1: { u: 150, l: 40 }, l2: { u: 100, l: 100 } }), { l1: { u: 100, l: 100 }, l2: { u: 150, l: 40 } }],
      d: 1200,
    },
    deadbug: {
      f: [Object.assign({}, LYING, { hip: [100, 141], a1: { u: 180, l: 180 }, l1: { u: 180, l: 92 } }), { a1: { u: 250, l: 250 }, l1: { u: 100, l: 100 } }],
      d: 2000,
    },
    superman: {
      f: [{ hip: [100, 141], t: -95, a1: { u: -97, l: -97 }, l1: { u: 96, l: 96 }, f1: 90, f2: 90 }, { t: -97, a1: { u: -100, l: -100 }, l1: { u: 98, l: 98 } }],
      d: 2600,
    },
    twist: {
      f: [{ hip: [100, 140], t: 200, a1: { r: [16, 20] }, a2: { r: [8, 26] }, l1: { u: 128, l: 70 }, f1: 90, f2: 90 }, { a1: { r: [6, 26] }, a2: { r: [16, 20] } }],
      d: 1400,
    },
    cablecrunch: { f: [{ hip: [100, 116], t: 178, a1: { r: [6, 4] }, l1: { u: 0, l: -90 }, f1: 180, f2: 180 }, { t: 118 }], d: 2200, cab: [112, 4] },
    rollout: {
      f: [{ hip: [96, 116], t: 150, a1: { t: [112, 147] }, l1: { u: 0, l: -90 }, f1: 180, f2: 180 }, { hip: [114, 123], t: 100, a1: { t: [166, 147] }, l1: { u: -34, l: -90 } }],
      d: 2600,
      wheel: true,
    },
    chop: { f: [S({ t: 184, a1: { u: 150, l: 150 } }), { t: 166, a1: { u: 30, l: 30 } }], d: 1800, cab: [40, 8] },
    kickback: {
      f: [{ hip: [86, 116], t: 92, a1: { t: [130, 147] }, l1: { u: 0, l: -90 }, l2: { u: 0, l: -90 }, f1: 180, f2: 180 }, { l1: { u: -96, l: -178 } }],
      d: 1800,
    },
    legswing: { f: [S({ a1: { u: 30, l: 40 }, l1: { u: 0, l: 0 }, l2: { t: [96, 147] } }), { l1: { u: -36, l: -36 } }], d: 1800, cab: [182, 140], at: "foot" },
    nordic: {
      f: [{ hip: [100, 116], t: 180, a1: { u: 30, l: 60 }, l1: { u: 0, l: -90 }, f1: 180, f2: 180 }, { hip: [124, 127], t: 130, a1: { u: 70, l: 70 }, l1: { u: -50, l: -90 } }],
      d: 3000,
      pr: [box(60, 138, 10, 7)],
    },
    walk: {
      f: [
        { hip: [100, 86], t: 178, a1: { u: -20, l: -10 }, a2: { u: 20, l: 34 }, l1: { u: 22, l: 8 }, l2: { u: -20, l: -30 }, f1: 90, f2: 90 },
        { a1: { u: 20, l: 34 }, a2: { u: -20, l: -10 }, l1: { u: -20, l: -30 }, l2: { u: 22, l: 8 } },
      ],
      d: 1200,
    },
    run: {
      f: [
        { hip: [100, 90], t: 168, a1: { u: -40, l: 60 }, a2: { u: 40, l: 120 }, l1: { u: 50, l: -5 }, l2: { u: -25, l: -85 }, f1: 90, f2: 90 },
        { a1: { u: 40, l: 120 }, a2: { u: -40, l: 60 }, l1: { u: -25, l: -85 }, l2: { u: 50, l: -5 } },
      ],
      d: 700,
    },
    highknee: {
      f: [
        { hip: [100, 86], t: 180, a1: { u: -30, l: 70 }, a2: { u: 30, l: 120 }, l1: { u: 85, l: 0 }, l2: { u: 0, l: 0 }, f1: 90, f2: 90 },
        { a1: { u: 30, l: 120 }, a2: { u: -30, l: 70 }, l1: { u: 0, l: 0 }, l2: { u: 85, l: 0 } },
      ],
      d: 600,
    },
    step: {
      f: [{ hip: [100, 88], t: 174, a1: { t: [128, 84] }, l1: { u: 55, l: -8 }, l2: { u: 2, l: 2 }, f1: 90, f2: 90 }, { l1: { u: 2, l: 2 }, l2: { u: 55, l: -8 } }],
      d: 1600,
      pr: [ln(132, 84, 140, 150)],
    },
    sled: {
      f: [{ hip: [96, 96], t: 128, a1: { r: [26, 16] }, l1: { u: 40, l: -10 }, l2: { u: -30, l: -70 }, f1: 90, f2: 90 }, { l1: { u: -30, l: -70 }, l2: { u: 40, l: -10 } }],
      d: 1000,
      pr: [ln(156, 85, 162, 140), box(140, 138, 46, 9)],
    },
    rowerg: {
      f: [{ hip: [98, 130], t: 152, a1: { t: [152, 120] }, l1: { t: [142, 132] }, f1: 160, f2: 160 }, { hip: [70, 130], t: 204, a1: { r: [12, 22] } }],
      d: 2000,
      pr: [ln(30, 138, 160, 138), ln(148, 118, 150, 140), circ(170, 124, 12)],
    },
    hop: { f: [S({ a1: { u: 22, l: 70 } }), { hip: [100, 77], l1: { t: [102, 139] }, l2: { t: [96, 139] } }], d: 500 },
    jump: {
      f: [
        S({ hip: [96, 102], t: 158, a1: { u: -40, l: -40 }, l1: { t: [102, 147] } }),
        { hip: [100, 68], t: 180, a1: { u: 178, l: 178 }, l1: { t: [102, 128] }, l2: { t: [96, 128] } },
      ],
      d: 1100,
    },
    jack: { f: [S({ a1: { u: 6, l: 6 } }), { hip: [100, 78], a1: { u: 176, l: 176 }, l1: { t: [102, 140] }, l2: { t: [96, 140] } }], d: 700 },
    burpee: {
      loop: true,
      f: [
        { hip: [100, 85], t: 180, a1: { t: [102, 130] }, l1: { t: [102, 147] }, l2: { t: [96, 147] }, f1: 90, f2: 90 },
        { hip: [92, 120], t: 120, a1: { t: [126, 147] } },
        { hip: [82, 122], t: 113, a1: { t: [126, 147] }, l1: { t: [22, 147] }, l2: { t: [20, 147] } },
        { hip: [92, 120], t: 120, a1: { t: [126, 147] }, l1: { t: [102, 147] }, l2: { t: [96, 147] } },
        { hip: [100, 66], t: 180, a1: { t: [104, -4] }, l1: { t: [102, 128] }, l2: { t: [96, 128] } },
      ],
      d: 3000,
    },
    punch: {
      f: [S({ t: 174, a1: { r: [40, 6] }, a2: { r: [10, 8] }, l1: { t: [112, 147] }, l2: { t: [88, 147] } }), { a1: { r: [10, 8] }, a2: { r: [40, 6] } }],
      d: 700,
    },
    ropes: {
      f: [
        S({ hip: [94, 100], t: 162, a1: { u: 60, l: 70 }, a2: { u: 110, l: 100 }, l1: { t: [106, 147] }, l2: { t: [90, 147] } }),
        { a1: { u: 110, l: 100 }, a2: { u: 60, l: 70 } },
      ],
      d: 600,
      cab: [194, 146],
    },
    wallsit: {
      f: [S({ hip: [80, 116], a1: { u: 4, l: 4 }, l1: { t: [110, 147] }, l2: { t: [106, 147] } }), { hip: [80, 115] }],
      d: 3000,
      pr: [ln(72, 10, 72, 150)],
    },
    wrist: { f: [{ hip: [92, 110], t: 172, a1: { u: 40, l: 88 }, l1: { u: 88, l: 2 }, f1: 90, f2: 90, w: 40 }, { w: 150 }], d: 1600, pr: [bench(66, 113, 34)] },
    roller: { f: [S({ a1: { u: 90, l: 90 }, w: 30 }), { w: 150 }], d: 1400 },
    cycle: {
      fn(ph) {
        const c = [106, 128];
        const a = ph * 2 * Math.PI;
        const r = 11;
        return {
          hip: [86, 90],
          t: 158,
          sg: 0,
          a1: { t: [130, 80] },
          a2: { t: [130, 80] },
          l1: { t: [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r] },
          l2: { t: [c[0] - Math.cos(a) * r, c[1] - Math.sin(a) * r] },
          f1: 95,
          f2: 95,
        };
      },
      d: 1100,
      pr: [circ(106, 128, 13), ln(78, 92, 94, 92), ln(88, 93, 102, 126), ln(106, 128, 128, 84), ln(124, 80, 136, 80), ln(106, 128, 92, 150), ln(106, 128, 124, 150)],
    },
  };

  // Normalize: every frame inherits what it leaves out from the first; a lone a1/l1 also sets a2/l2.
  for (const k in P) {
    const p = P[k];
    if (!p.f) continue;
    const f0 = Object.assign({ sg: 0, f1: 90, f2: 90 }, p.f[0]);
    if (!f0.a2) f0.a2 = f0.a1;
    if (!f0.l2) f0.l2 = f0.l1;
    p.f = p.f.map((fr, i) => {
      if (i === 0) return f0;
      const o = Object.assign({}, f0, fr);
      if (fr.a1 && !fr.a2) o.a2 = fr.a1;
      if (fr.l1 && !fr.l2) o.l2 = fr.l1;
      return o;
    });
  }

  const smooth = (x) => x * x * (3 - 2 * x);

  function poseAt(p, ms) {
    const ph = (ms / p.d) % 1;
    if (p.fn) return p.fn(ph);
    if (p.loop) {
      const n = p.f.length;
      const x = ph * n;
      const i = Math.floor(x);
      return lerp(p.f[i], p.f[(i + 1) % n], smooth(x - i));
    }
    return lerp(p.f[0], p.f[1], (1 - Math.cos(ph * 2 * Math.PI)) / 2);
  }

  // Which stick segments glow for each muscle group.
  const HL = {
    chest: ["torso"],
    back: ["torso"],
    abs: ["torso"],
    cardio: ["torso", "head"],
    shoulders: ["ua1", "ua2"],
    biceps: ["ua1", "ua2"],
    triceps: ["ua1", "ua2"],
    forearms: ["fa1", "fa2"],
    legs: ["th1", "th2"],
    glutes: ["glute"],
    calves: ["sh1", "sh2"],
  };

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function drawProp(g, p) {
    if (p.k === "bench") {
      el("line", { x1: p.x + 6, y1: p.y + 4, x2: p.x + 6, y2: 150, class: "prl" }, g);
      el("line", { x1: p.x + p.w - 6, y1: p.y + 4, x2: p.x + p.w - 6, y2: 150, class: "prl" }, g);
      el("rect", { x: p.x, y: p.y, width: p.w, height: 5, rx: 2.5, class: "pr" }, g);
    } else if (p.k === "line") {
      el("line", { x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, class: "prl" }, g);
    } else if (p.k === "box") {
      el("rect", { x: p.x, y: p.y, width: p.w, height: p.h, rx: 2, class: "pr" }, g);
    } else if (p.k === "circ") {
      el("circle", { cx: p.cx, cy: p.cy, r: p.r, class: "pr" }, g);
    }
  }

  // Mount an animation in `host` and return a stop() handle.
  function mount(host, ex, opts) {
    const p = P[ex.pat] || P.stand;
    const svg = el("svg", { viewBox: "0 -18 200 178", class: "stk", role: "img", "aria-label": `Animation: ${ex.name}` });
    host.innerHTML = "";
    host.appendChild(svg);
    el("line", { x1: 8, y1: 150, x2: 192, y2: 150, class: "ground" }, svg);
    const props = el("g", {}, svg);
    (p.pr || []).forEach((pr) => drawProp(props, pr));

    const gear = ex.gear;
    const cable = (gear === "cable" || gear === "rope") && el("line", { class: gear === "rope" ? "rope" : "cable" }, svg);
    const pulley = gear === "cable" && el("circle", { r: 3, class: "pr" }, svg);
    const plate = p.plate && el("line", { class: "prl thick" }, svg);

    const hl = new Set(HL[ex.g] || []);
    const seg = (name, cls) => el("line", { class: `${cls}${hl.has(name) ? " hl" : ""}` }, svg);
    const far = {
      ua: seg("ua2", "far"),
      fa: seg("fa2", "far"),
      th: seg("th2", "far"),
      sh: seg("sh2", "far"),
      ft: seg("ft2", "far"),
    };
    const farGear = gear === "db" && el("g", { class: "gear far" }, svg);
    const torso = seg("torso", "torso");
    const glute = el("circle", { r: 6.5, class: `glute${hl.has("glute") ? " hl" : ""}` }, svg);
    const head = el("circle", { r: L.hd, class: `head${hl.has("head") ? " hl" : ""}` }, svg);
    const near = {
      th: seg("th1", "near"),
      sh: seg("sh1", "near"),
      ft: seg("ft1", "near"),
      ua: seg("ua1", "near"),
      fa: seg("fa1", "near"),
    };
    const gearG = el("g", { class: "gear" }, svg);
    const drawGear = (g) => {
      if (gear === "bar") {
        el("circle", { r: 11, class: "plate" }, g);
        el("circle", { r: 2.5, class: "hub" }, g);
      } else if (gear === "db") {
        el("circle", { r: 5.5, class: "plate" }, g);
        el("circle", { r: 1.6, class: "hub" }, g);
      } else if (gear === "kb") {
        el("path", { d: "M-4 -2 Q0 -9 4 -2", class: "kbh" }, g);
        el("circle", { cy: 4, r: 6.5, class: "plate" }, g);
      }
    };
    drawGear(gearG);
    if (farGear) drawGear(farGear);
    const wheel = p.wheel && el("circle", { r: 6, class: "plate" }, svg);

    const setL = (e, a, b) => {
      e.setAttribute("x1", a[0].toFixed(1));
      e.setAttribute("y1", a[1].toFixed(1));
      e.setAttribute("x2", b[0].toFixed(1));
      e.setAttribute("y2", b[1].toFixed(1));
    };

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let raf = 0;

    const still = opts && opts.phase != null ? opts.phase * p.d : reduce ? p.d * 0.25 : null;
    function frame(now) {
      const pose = poseAt(p, still != null ? still : now - t0);
      const s = solve(pose);
      setL(far.ua, s.sh, s.A2.e);
      setL(far.fa, s.A2.e, s.A2.h);
      setL(far.th, s.hip, s.L2.k);
      setL(far.sh, s.L2.k, s.L2.an);
      setL(far.ft, s.L2.an, s.L2.toe);
      setL(torso, s.hip, s.nk);
      glute.setAttribute("cx", s.hip[0].toFixed(1));
      glute.setAttribute("cy", s.hip[1].toFixed(1));
      head.setAttribute("cx", s.hd[0].toFixed(1));
      head.setAttribute("cy", s.hd[1].toFixed(1));
      setL(near.th, s.hip, s.L1.k);
      setL(near.sh, s.L1.k, s.L1.an);
      setL(near.ft, s.L1.an, s.L1.toe);
      setL(near.ua, s.sh, s.A1.e);
      setL(near.fa, s.A1.e, s.A1.h);

      let gp = s.A1.h;
      if (p.at === "hip") gp = [s.hip[0], s.hip[1] - 9];
      else if (p.at === "foot") gp = s.L1.an;
      else if (pose.w != null) gp = ad(gp, v(pose.w, 6));
      gearG.setAttribute("transform", `translate(${gp[0].toFixed(1)} ${gp[1].toFixed(1)})`);
      if (farGear) farGear.setAttribute("transform", `translate(${s.A2.h[0].toFixed(1)} ${s.A2.h[1].toFixed(1)})`);
      if (wheel) {
        wheel.setAttribute("cx", s.A1.h[0].toFixed(1));
        wheel.setAttribute("cy", (s.A1.h[1] - 3).toFixed(1));
      }
      if (cable) {
        const c = p.cab || [176, 24];
        const ax = c[0] == null ? gp[0] : c[0];
        setL(cable, gp, [ax, c[1]]);
        if (pulley) {
          pulley.setAttribute("cx", ax.toFixed(1));
          pulley.setAttribute("cy", c[1]);
        }
      }
      if (plate) {
        const an = s.L1.an;
        setL(plate, ad(an, v(140, 14)), ad(an, v(-40, 8)));
      }
      if (still == null) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return {
      stop() {
        cancelAnimationFrame(raf);
      },
    };
  }

  RR.anim = { mount, patterns: P };
})();
