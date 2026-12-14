// Rep Roulette: the muscular figure on the home screen. Paths are drawn for the figure's left half
// (viewer's left, x <= 100) and mirrored across x = 100.
window.RR = window.RR || {};

(function () {
  const MIRROR = "matrix(-1 0 0 1 200 0)";

  const SIL =
    "M100 56 L91 57 C91 63 90 67 88 70 C80 73 70 74 62 78 C52 82 46 92 46 106 C45 118 45 128 44 138 " +
    "C43 150 41 160 40 170 C37 186 36 202 37 218 C37 228 36 236 37 244 C38 254 46 256 48 248 " +
    "C49 240 50 232 50 224 C53 206 57 190 58 172 C60 160 63 148 66 136 C67 130 68 124 69 120 " +
    "C71 140 74 160 76 178 C77 188 74 196 72 204 C68 222 66 244 67 264 C68 282 70 292 70 302 " +
    "C66 318 65 336 68 352 C70 362 73 370 74 376 C70 382 68 388 72 392 L90 392 C92 386 90 380 89 374 " +
    "C90 360 92 340 91 320 C91 310 92 304 93 300 C95 280 97 250 98 232 C99 222 100 214 100 212 Z";

  const rr = (x, y, w, h, r) =>
    `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} ` +
    `H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

  const DELT = "M63 80 C53 84 47 93 47 106 C47 113 48 119 50 123 C55 115 61 107 65 99 C68 92 70 86 72 82 C69 80 66 79 63 80 Z";
  const FORE = "M41 173 C39 188 38 203 40 218 C43 222 47 222 49 218 C52 205 55 191 57 177 C53 170 46 168 41 173 Z";
  const UPPER_ARM = "M51 126 C48 137 47 149 49 160 C52 166 57 165 59 158 C62 147 65 136 66 126 C64 117 56 118 51 126 Z";

  const FRONT = [
    ["shoulders", [DELT]],
    ["chest", ["M74 83 C69 89 67 98 68 107 C71 115 80 119 90 119 C95 119 98 117 99 115 L99 85 C93 81 83 80 74 83 Z"]],
    ["biceps", [UPPER_ARM]],
    ["forearms", [FORE]],
    [
      "abs",
      [
        rr(88.5, 122, 10, 16, 4),
        rr(88.5, 141, 10, 16, 4),
        rr(88.5, 160, 10, 16, 4),
        "M89 179 L99 179 L99 204 C95 200 91 192 89 186 Z",
        "M73 122 C78 128 84 132 86 138 L86 178 C82 186 78 192 75 196 C76 184 76 168 75 152 C74 140 73 130 73 122 Z",
      ],
    ],
    ["legs", ["M74 207 C69 226 68 250 70 272 C72 287 77 296 84 298 C90 296 94 288 95 276 C97 256 97 236 95 220 C90 213 82 209 74 207 Z"]],
    [
      "calves",
      [
        "M71 312 C67 326 67 342 70 354 C72 359 76 357 78 350 C80 336 79 322 76 311 C74 306 72 307 71 312 Z",
        "M87 312 C91 326 90 344 88 355 C85 351 83 340 83 326 C83 318 85 313 87 312 Z",
      ],
    ],
  ];

  const BACK = [
    [
      "back",
      [
        "M100 60 L92 60 C91 66 89 70 86 72 C79 74 71 76 66 78 C76 82 86 90 93 103 C97 112 99 124 100 132 Z",
        "M70 97 C68 108 69 120 70 128 C72 146 76 164 82 176 C88 168 92 156 93 140 C93 127 90 114 85 105 C81 99 76 97 70 97 Z",
        "M93 150 C92 162 92 176 94 190 L100 192 L100 148 Z",
      ],
    ],
    ["shoulders", [DELT]],
    ["triceps", ["M51 124 C47 136 46 150 48 162 C52 168 57 166 59 158 C62 146 65 134 66 124 C63 114 56 115 51 124 Z"]],
    ["forearms", [FORE]],
    ["glutes", ["M75 199 C70 210 70 222 74 232 C80 240 92 240 99 236 L99 201 C92 195 83 195 75 199 Z"]],
    ["legs", ["M72 239 C68 255 68 272 71 290 C74 298 80 300 84 298 C90 290 94 276 95 260 C96 252 96 246 96 240 C88 244 80 244 72 239 Z"]],
    [
      "calves",
      [
        "M70 306 C64 318 64 334 69 346 C72 352 78 350 82 342 C83 330 81 316 78 306 C76 302 72 302 70 306 Z",
        "M84 306 C90 316 92 330 90 344 C87 350 84 344 83 334 C82 322 82 312 84 306 Z",
      ],
    ],
  ];

  const LUNG = "M91 88 C81 88 75 97 74 108 C73 117 77 123 84 123 C89 123 92 120 92 114 L92 92 Z";
  const HEART = "M104 104 C104 99.5 98.5 97.5 96.8 102 C95 107 99 113 104 118 C109 113 113 107 111.2 102 C109.5 97.5 104 99.5 104 104 Z";

  const sym = (d) => `<path d="${d}"/><path d="${d}" transform="${MIRROR}"/>`;

  function figure(list, viewName, opts) {
    const only = opts && opts.only;
    let s = `<g class="view ${viewName}">`;
    s += `<ellipse class="sil" cx="100" cy="36" rx="15" ry="19"/>`;
    s += `<g class="sil">${sym(SIL)}</g>`;
    for (const [m, paths] of list) {
      if (only && m !== only) {
        s += `<g class="mus off">${paths.map(sym).join("")}</g>`;
        continue;
      }
      s += `<g class="mus${only ? " on" : ""}" data-m="${m}"${only ? "" : ` data-a="mus"`}>${paths.map(sym).join("")}</g>`;
    }
    if (viewName === "front" && (!only || only === "cardio")) {
      const cls = only === "cardio" ? "mus organ on" : "mus organ";
      s += `<g class="${cls}" data-m="cardio"${only ? "" : ` data-a="mus"`}>${sym(LUNG)}<path class="heart" d="${HEART}"/></g>`;
    }
    return s + "</g>";
  }

  RR.body = {
    // Full figure with both views; the container's class picks which one shows.
    svg() {
      return (
        `<svg class="body" viewBox="0 0 200 400" role="img" aria-label="Body figure: tap a muscle to select it">` +
        figure(FRONT, "front") +
        figure(BACK, "back") +
        `</svg>`
      );
    },
    // Small figure with one muscle group lit, for the workout list.
    mini(group) {
      const g = RR.GROUPS.find((x) => x.id === group);
      const back = g && g.view === "back";
      return (
        `<svg class="body mini" viewBox="28 14 144 382" aria-hidden="true">` +
        figure(back ? BACK : FRONT, back ? "back" : "front", { only: group }) +
        `</svg>`
      );
    },
  };
})();
