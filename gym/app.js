// Rep Roulette: screens, state and the slot machine.
(function () {
  "use strict";
  const RR = window.RR;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const KEY = "repRoulette.v1";
  const LB_PER_KG = 2.20462;
  const KM_PER_MI = 1.60934;
  const GI = {};
  RR.GROUPS.forEach((g) => (GI[g.id] = g));

  const KINDS = {
    lift: { a: { label: "Reps", step: 1, def: 10, min: 1 }, b: { label: "Weight", unit: "w", def: 0 } },
    bw: { a: { label: "Reps", step: 1, def: 10, min: 1 }, b: { label: "Added weight", unit: "w", def: 0 } },
    hold: { a: { label: "Seconds", step: 5, def: 30, min: 5 }, b: { label: "Weight", unit: "w", def: 0 } },
    cardio: { a: { label: "Minutes", step: 1, def: 20, min: 1 }, b: { label: "Distance", unit: "d", def: 0 } },
    timed: { a: { label: "Minutes", step: 1, def: 10, min: 1 } },
  };

  const ICON = {
    dice: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    flip: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',
    body: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="2"/><path d="M5 9l7 1 7-1M12 10v5M9 22l3-7 3 7"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z"/></svg>',
  };

  // ---- state --------------------------------------------------------------
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) return s;
    } catch (e) {}
    return { v: 1, units: "lb", sound: true, sel: [], cur: null, hist: [] };
  }
  let S = load();
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  let tab = "train";
  let view = S.cur ? "workout" : "home";
  let face = "front";
  let logTab = "w";
  let sh = null; // the open spin/exercise sheet
  let anim = null;

  const screen = $("#screen");
  const sheet = $("#sheet");

  // ---- helpers ------------------------------------------------------------
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const num = (n) => String(Math.round(n * 100) / 100);
  const wU = (u) => (u === "kg" ? "kg" : "lb");
  const dU = (u) => (u === "kg" ? "km" : "mi");
  const stepFor = (f, u) => (f.unit === "w" ? (u === "kg" ? 2.5 : 5) : f.unit === "d" ? (u === "kg" ? 0.5 : 0.25) : f.step);

  function fmtSet(kind, s, u) {
    const [a, b] = s;
    if (kind === "lift") return b ? `${num(a)} × ${num(b)} ${wU(u)}` : `${num(a)} reps`;
    if (kind === "bw") return b ? `${num(a)} × +${num(b)} ${wU(u)}` : `${num(a)} reps`;
    if (kind === "hold") return `${num(a)}s` + (b ? ` · ${num(b)} ${wU(u)}` : "");
    if (kind === "cardio") return `${num(a)} min` + (b ? ` · ${num(b)} ${dU(u)}` : "");
    return `${num(a)} min`;
  }
  // The number a personal record is judged on, in lb / mi so units can mix.
  function metric(kind, s, u) {
    if (kind === "lift") return s[1] * (u === "kg" ? LB_PER_KG : 1);
    if (kind === "cardio") return s[1] * (u === "kg" ? 1 / KM_PER_MI : 1);
    return s[0];
  }
  function fmtDur(ms) {
    const t = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    const p = (x) => String(x).padStart(2, "0");
    return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
  }
  const fmtMin = (ms) => {
    const m = Math.round(ms / 60000);
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`;
  };
  const dayKey = (t) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  };
  const fmtDate = (t, opts) => new Date(t).toLocaleDateString(undefined, opts || { weekday: "short", month: "short", day: "numeric" });
  function convW(x, from, to) {
    if (from === to) return x;
    return to === "kg" ? Math.round(x / LB_PER_KG / 2.5) * 2.5 : Math.round((x * LB_PER_KG) / 5) * 5;
  }
  function convD(x, from, to) {
    if (from === to) return x;
    return Math.round((to === "kg" ? x * KM_PER_MI : x / KM_PER_MI) * 10) / 10;
  }
  function volume(e, toUnit) {
    if (e.kind !== "lift" && e.kind !== "bw") return 0;
    const f = e.unit === toUnit ? 1 : toUnit === "kg" ? 1 / LB_PER_KG : LB_PER_KG;
    return e.sets.reduce((t, s) => t + s[0] * s[1], 0) * f;
  }
  const shortNum = (n) => (n >= 10000 ? `${num(Math.round(n / 100) / 10)}k` : Math.round(n).toLocaleString());

  function bestMap() {
    const m = {};
    for (const w of S.hist)
      for (const e of w.entries)
        for (const s of e.sets) {
          const v = metric(e.kind, s, e.unit);
          if (v > 0 && (!m[e.ex] || v > m[e.ex].v)) m[e.ex] = { v, s, unit: e.unit, kind: e.kind, g: e.g, t: w.start };
        }
    return m;
  }
  function lastEntry(name) {
    if (S.cur) for (let i = S.cur.entries.length - 1; i >= 0; i--) if (S.cur.entries[i].ex === name) return { e: S.cur.entries[i], t: S.cur.start };
    for (const w of S.hist) for (let i = w.entries.length - 1; i >= 0; i--) if (w.entries[i].ex === name) return { e: w.entries[i], t: w.start };
    return null;
  }
  function curGroups() {
    const s = new Set(S.cur.groups);
    S.cur.entries.forEach((e) => s.add(e.g));
    return [...s];
  }

  // ---- sound & feel --------------------------------------------------------
  let AC = null;
  function ac() {
    if (!S.sound) return null;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      return AC;
    } catch (e) {
      return null;
    }
  }
  function beep(f, d, g, type, when) {
    const a = ac();
    if (!a) return;
    const t = a.currentTime + (when || 0);
    const o = a.createOscillator();
    const gn = a.createGain();
    o.type = type || "square";
    o.frequency.value = f;
    gn.gain.setValueAtTime(g || 0.04, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(a.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  const buzz = (p) => {
    try {
      navigator.vibrate && navigator.vibrate(p);
    } catch (e) {}
  };
  const sTick = () => {
    beep(1500, 0.018, 0.025, "square");
    buzz(3);
  };
  const sWin = () => {
    [660, 880, 1320].forEach((f, i) => beep(f, 0.14, 0.05, "triangle", i * 0.08));
    buzz([12, 40, 24]);
  };
  const sLog = () => {
    beep(880, 0.08, 0.04, "triangle");
    buzz(10);
  };
  const sPR = () => {
    [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.16, 0.05, "triangle", i * 0.07));
    buzz([20, 50, 20, 50, 40]);
  };

  function toast(html) {
    const t = $("#toast");
    t.innerHTML = html;
    t.classList.remove("show");
    void t.offsetWidth;
    t.classList.add("show");
    clearTimeout(toast.h);
    toast.h = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function ask(msg, ok, danger) {
    return new Promise((res) => {
      const m = document.createElement("div");
      m.className = "modal";
      m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="row2"><button class="btn ghost" data-r="0">Cancel</button><button class="btn ${danger ? "danger" : "primary"}" data-r="1">${esc(ok)}</button></div></div>`;
      m.addEventListener("click", (e) => {
        const b = e.target.closest("[data-r]");
        if (!b && e.target !== m) return;
        e.stopPropagation();
        m.remove();
        res(!!b && b.dataset.r === "1");
      });
      document.body.appendChild(m);
    });
  }

  function confetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.createElement("canvas");
    c.className = "confetti";
    document.body.appendChild(c);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = innerWidth * dpr;
    c.height = innerHeight * dpr;
    const x = c.getContext("2d");
    x.scale(dpr, dpr);
    const cols = ["#ff2d3f", "#ff7a45", "#ffd166", "#ffffff", "#ff4d6d"];
    const ps = Array.from({ length: 140 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 80,
      y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 13 - 4,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      w: 5 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      c: pick(cols),
    }));
    const t0 = performance.now();
    (function f(now) {
      const el = now - t0;
      x.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) {
        p.vy += 0.35;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        x.save();
        x.globalAlpha = Math.max(0, 1 - el / 2600);
        x.translate(p.x, p.y);
        x.rotate(p.r);
        x.fillStyle = p.c;
        x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        x.restore();
      }
      if (el < 2600) requestAnimationFrame(f);
      else c.remove();
    })(t0);
  }

  // ---- render: train / home ------------------------------------------------
  function render() {
    $$(".tabs [data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === tab));
    if (tab === "log") renderLog();
    else if (S.cur && view === "workout") renderWorkout();
    else renderHome();
    screen.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function renderHome() {
    const btn = (g) =>
      `<button class="mg${S.sel.includes(g.id) ? " on" : ""}" data-a="mus" data-m="${g.id}" aria-pressed="${S.sel.includes(g.id)}"><span class="mg-dot"></span>${g.name}</button>`;
    screen.innerHTML = `
      <header class="top"><div class="brand">Rep<b>Roulette</b></div>
      <p class="sub">${S.cur ? "Add or drop muscle groups" : "What are we hitting today?"}</p></header>
      <section class="picker">
        <div class="col">${RR.GROUPS.filter((g) => g.col === "L").map(btn).join("")}</div>
        <div class="fig face-${face}" id="fig">${RR.body.svg()}
          <button class="flip" data-a="flip">${ICON.flip}<span>${face === "front" ? "Front" : "Back"}</span></button></div>
        <div class="col">${RR.GROUPS.filter((g) => g.col === "R").map(btn).join("")}</div>
      </section>
      <div class="cta" id="cta"></div>`;
    syncHome();
  }
  function syncHome() {
    $$("#fig .mus[data-m]").forEach((m) => m.classList.toggle("on", S.sel.includes(m.dataset.m)));
    $$(".mg").forEach((b) => {
      const on = S.sel.includes(b.dataset.m);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
    const n = S.sel.length;
    const cta = $("#cta");
    if (!cta) return;
    if (S.cur) cta.innerHTML = `<button class="btn primary big" data-a="start">Back to workout ${ICON.arrow}</button>`;
    else
      cta.innerHTML = `<button class="btn primary big" data-a="start"${n ? "" : " disabled"}>${n ? `Start workout <span class="badge">${n}</span>` : "Tap the muscles you want to train"}</button>`;
  }
  function setFace(f) {
    if (f === face) return;
    const fig = $("#fig");
    if (!fig) {
      face = f;
      return;
    }
    fig.classList.add("flipping");
    setTimeout(() => {
      face = f;
      fig.classList.remove("face-front", "face-back");
      fig.classList.add("face-" + f);
      $(".flip span", fig).textContent = f === "front" ? "Front" : "Back";
      fig.classList.remove("flipping");
    }, 160);
  }

  // ---- render: workout -------------------------------------------------------
  function renderWorkout() {
    const c = S.cur;
    const gs = curGroups();
    const cards = gs
      .map((id) => {
        const g = GI[id];
        const es = c.entries.map((e, i) => [e, i]).filter(([e]) => e.g === id);
        const sets = es.reduce((t, [e]) => t + e.sets.length, 0);
        return `<div class="gcard${es.length ? " has" : ""}">
          <button class="gmain" data-a="spin" data-g="${id}">
            <span class="gfig">${RR.body.mini(id)}</span>
            <span class="gtxt"><span class="gname">${g.name}</span>
            <span class="gmeta">${es.length ? `${es.length} exercise${es.length > 1 ? "s" : ""} · ${sets} set${sets > 1 ? "s" : ""}` : "Not started"}</span></span>
            <span class="gspin">${ICON.dice}<span>${es.length ? "Spin again" : "Spin"}</span></span>
          </button>
          ${
            es.length
              ? `<ul class="glog">${es
                  .map(
                    ([e, i]) =>
                      `<li><div><b>${esc(e.ex)}</b><span>${e.sets.map((s) => fmtSet(e.kind, s, e.unit)).join(", ")}</span></div><button class="iconbtn sm" data-a="delentry" data-i="${i}" aria-label="Remove ${esc(e.ex)}">${ICON.x}</button></li>`,
                  )
                  .join("")}</ul>`
              : ""
          }
        </div>`;
      })
      .join("");
    const total = c.entries.reduce((t, e) => t + e.sets.length, 0);
    screen.innerHTML = `
      <header class="top row">
        <button class="pill" data-a="editm">${ICON.body} Muscles</button>
        <div class="timer"><span class="dot"></span><span id="timer">${fmtDur(Date.now() - c.start)}</span></div>
        <button class="iconbtn" data-a="discard" aria-label="Discard workout">${ICON.trash}</button>
      </header>
      <h1 class="h1">Today's workout</h1>
      <p class="sub">${total ? `${c.entries.length} exercise${c.entries.length > 1 ? "s" : ""} · ${total} set${total > 1 ? "s" : ""} logged. Keep it rolling.` : "Tap a muscle group to spin for an exercise."}</p>
      <div class="glist">${cards || `<p class="empty">No muscle groups picked yet. Tap <b>Muscles</b> to add some.</p>`}</div>
      <div class="cta"><button class="btn primary big" data-a="finish"${c.entries.length ? "" : " disabled"}>${ICON.check} Finish workout</button></div>`;
  }

  // ---- the slot machine sheet ----------------------------------------------
  function openSheet(html) {
    sheet.innerHTML = `<div class="sheet-in">${html}</div>`;
    sheet.scrollTop = 0;
    sheet.classList.add("open");
    document.body.classList.add("locked");
  }
  function closeSheetUI() {
    sheet.classList.remove("open");
    document.body.classList.remove("locked");
    if (anim) anim.stop();
    anim = null;
    setTimeout(() => {
      if (!sheet.classList.contains("open")) sheet.innerHTML = "";
    }, 300);
  }

  function openSpin(g) {
    const all = RR.EX[g];
    sh = { g, ex: null, sets: [], accepted: false, spinning: false, items: [pick(all), pick(all), pick(all)], vals: null };
    openSheet(`
      <header class="top row"><button class="iconbtn" data-a="close" aria-label="Close">${ICON.x}</button>
        <div class="ttl"><span class="gdot"></span>${GI[g].name}</div><span class="iconbtn ghost"></span></header>
      <div class="slot" id="slot">
        <div class="slot-frame">
          <div class="bulbs">${"<i></i>".repeat(11)}</div>
          <div class="reel" id="reel"><div class="strip" id="strip">${sh.items.map((e) => `<div class="it">${esc(e.name)}</div>`).join("")}</div><div class="payline"></div></div>
          <div class="bulbs">${"<i></i>".repeat(11)}</div>
        </div>
        <button class="lever" data-a="respin" aria-label="Pull the lever to spin"><span class="arm"></span><span class="knob"></span><span class="base"></span></button>
      </div>
      <div class="spin-actions" id="spinActs">
        <button class="btn ghost" data-a="respin">${ICON.dice} Spin again</button>
        <button class="btn primary" data-a="accept">Let's go ${ICON.arrow}</button>
      </div>
      <div class="ex" id="ex"></div>`);
    setTimeout(spin, 350);
  }

  function pool() {
    const all = RR.EX[sh.g];
    const used = new Set(S.cur.entries.map((e) => e.ex));
    let p = all.filter((e) => !used.has(e.name) && e !== sh.ex);
    if (!p.length) p = all.filter((e) => e !== sh.ex);
    return p.length ? p : all;
  }

  function spin() {
    if (!sh || sh.spinning || sh.accepted) return;
    const strip = $("#strip");
    const slot = $("#slot");
    if (!strip) return;
    sh.spinning = true;
    slot.classList.add("spinning");
    slot.classList.remove("landed");
    const lever = $(".lever", slot);
    lever.classList.remove("pull");
    void lever.offsetWidth;
    lever.classList.add("pull");

    const all = RR.EX[sh.g];
    const target = pick(pool());
    const centre = sh.items.length - 2;
    const items = [sh.items[centre - 1], sh.items[centre]];
    const n = 22 + Math.floor(Math.random() * 6);
    for (let i = 0; i < n; i++) items.push(pick(all));
    items.push(target, pick(all));
    sh.items = items;
    strip.innerHTML = items.map((e) => `<div class="it">${esc(e.name)}</div>`).join("");
    strip.style.transform = "translate3d(0,0,0)";
    const H = strip.firstElementChild.offsetHeight;
    const to = -(items.length - 3) * H;
    const dur = 2300 + Math.random() * 600;
    const t0 = performance.now();
    let lastI = 0;
    let lastY = 0;
    const ease = (x) => 1 - Math.pow(1 - x, 4);
    function step(now) {
      if (!sh || $("#strip") !== strip) return;
      const x = Math.min(1, (now - t0) / dur);
      const y = to * ease(x);
      strip.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      const vel = Math.abs(y - lastY);
      strip.style.filter = vel > 8 ? `blur(${Math.min(2.4, vel / 14).toFixed(1)}px)` : "none";
      lastY = y;
      const i = Math.round(-y / H);
      if (i !== lastI) {
        lastI = i;
        sTick();
      }
      if (x < 1) requestAnimationFrame(step);
      else land(target);
    }
    requestAnimationFrame(step);
  }

  function land(target) {
    sh.ex = target;
    sh.spinning = false;
    const slot = $("#slot");
    slot.classList.remove("spinning");
    slot.classList.add("landed");
    const its = $$("#strip .it");
    its[its.length - 2].classList.add("win");
    $("#spinActs").classList.add("show");
    sWin();
  }

  function accept() {
    if (!sh || !sh.ex || sh.spinning) return;
    sh.accepted = true;
    $("#slot").classList.add("locked");
    $("#spinActs").classList.remove("show");
    renderEx();
  }

  function swap() {
    if (!sh || sh.sets.length) return;
    if (anim) anim.stop();
    anim = null;
    sh.accepted = false;
    sh.vals = null;
    $("#ex").innerHTML = "";
    $("#slot").classList.remove("locked");
    sheet.scrollTop = 0;
    spin();
  }

  function prefill(e) {
    const k = KINDS[e.kind];
    const last = lastEntry(e.name);
    const vals = { a: k.a.def, b: k.b ? k.b.def : 0 };
    if (last && last.e.sets.length) {
      const s = last.e.sets[last.e.sets.length - 1];
      vals.a = s[0];
      if (k.b) vals.b = k.b.unit === "w" ? convW(s[1], last.e.unit, S.units) : convD(s[1], last.e.unit, S.units);
    }
    return vals;
  }

  function stepper(f, key) {
    const unit = f.unit === "w" ? ` (${wU(S.units)})` : f.unit === "d" ? ` (${dU(S.units)})` : "";
    return `<div class="stepper">
      <div class="st-label">${f.label}${unit}</div>
      <div class="st-ctl">
        <button class="st-btn" data-a="dec" data-f="${key}" aria-label="Less ${f.label}">−</button>
        <input id="in-${key}" data-f="${key}" inputmode="decimal" autocomplete="off" value="${num(sh.vals[key])}" aria-label="${f.label}">
        <button class="st-btn" data-a="inc" data-f="${key}" aria-label="More ${f.label}">+</button>
      </div></div>`;
  }

  function renderEx() {
    const e = sh.ex;
    const k = KINDS[e.kind];
    if (!sh.vals) sh.vals = prefill(e);
    const last = lastEntry(e.name);
    const lastTxt = last
      ? `<p class="last"><b>Last time</b> (${fmtDate(last.t, { month: "short", day: "numeric" })}): ${last.e.sets.map((s) => fmtSet(last.e.kind, s, last.e.unit)).join(", ")}</p>`
      : `<p class="last new">${ICON.flame} First time doing this one. Start light and find your groove.</p>`;
    $("#ex").innerHTML = `
      <div class="ex-head">
        <div><h2>${esc(e.name)}</h2>
          <div class="chips"><span class="chip red">${GI[e.g].name}</span><span class="chip">${RR.GEAR[e.gear]}</span></div></div>
        <button class="pill" id="swapBtn" data-a="swap">${ICON.dice} Swap</button>
      </div>
      <div class="anim" id="anim"></div>
      <p class="cue">${esc(e.cue)}</p>
      ${lastTxt}
      <div class="steps${k.b ? "" : " one"}">${stepper(k.a, "a")}${k.b ? stepper(k.b, "b") : ""}</div>
      <button class="btn primary big" id="logBtn" data-a="logset"></button>
      <div class="sets" id="sets"></div>
      <button class="btn next" id="nextBtn" data-a="next"></button>`;
    if (anim) anim.stop();
    anim = RR.anim.mount($("#anim"), e);
    updateSets();
  }

  function updateSets() {
    const e = sh.ex;
    $("#sets").innerHTML = sh.sets
      .map(
        (s, i) =>
          `<button class="setchip${s.pr ? " pr" : ""}" data-a="delset" data-i="${i}" aria-label="Remove set ${i + 1}"><b>${i + 1}</b>${fmtSet(e.kind, s, S.units)}${s.pr ? ` <em>PR</em>` : ""}<span class="x">×</span></button>`,
      )
      .join("");
    $("#logBtn").innerHTML = `${ICON.check} Log set ${sh.sets.length + 1}`;
    $("#nextBtn").innerHTML = sh.sets.length ? `Done, next exercise ${ICON.arrow}` : `Skip this one ${ICON.arrow}`;
    $("#nextBtn").classList.toggle("ready", !!sh.sets.length);
    $("#swapBtn").hidden = !!sh.sets.length;
  }

  function readVal(key) {
    const inp = $("#in-" + key);
    if (!inp) return 0;
    const v = parseFloat(String(inp.value).replace(",", "."));
    return isFinite(v) && v >= 0 ? v : 0;
  }

  function bump(key, dir) {
    if (!sh || !sh.ex) return;
    const f = KINDS[sh.ex.kind][key];
    const st = stepFor(f, S.units);
    let v = readVal(key) + dir * st;
    v = Math.round(v / st) * st;
    v = Math.max(f.min || 0, Math.round(v * 100) / 100);
    sh.vals[key] = v;
    $("#in-" + key).value = num(v);
    buzz(4);
  }

  function logSet() {
    const e = sh.ex;
    const k = KINDS[e.kind];
    const a = readVal("a");
    const b = k.b ? readVal("b") : 0;
    if (!(a > 0)) {
      toast(`Enter how many ${k.a.label.toLowerCase()} first`);
      return;
    }
    sh.vals = { a, b };
    const s = [a, b];
    const m = metric(e.kind, s, S.units);
    const best = bestMap()[e.name];
    let prev = best ? best.v : 0;
    S.cur.entries.forEach((x) => x.ex === e.name && x.sets.forEach((y) => (prev = Math.max(prev, metric(x.kind, y, x.unit)))));
    sh.sets.forEach((y) => (prev = Math.max(prev, metric(e.kind, y, S.units))));
    const isPR = best && m > prev;
    if (isPR) s.pr = true;
    sh.sets.push(s);
    updateSets();
    if (isPR) {
      sPR();
      toast(`${ICON.flame} New personal record!`);
      confetti();
    } else {
      sLog();
      toast(`Set ${sh.sets.length} logged`);
    }
  }

  function commitSheet() {
    if (sh && sh.ex && sh.sets.length && S.cur) {
      S.cur.entries.push({ ex: sh.ex.name, g: sh.g, kind: sh.ex.kind, unit: S.units, sets: sh.sets.map((s) => [s[0], s[1]]), t: Date.now() });
      save();
      return true;
    }
    return false;
  }

  function closeSpin() {
    const name = sh && sh.ex && sh.ex.name;
    const n = sh ? sh.sets.length : 0;
    const saved = commitSheet();
    sh = null;
    closeSheetUI();
    view = "workout";
    render();
    if (saved) toast(`${ICON.check} ${esc(name)} · ${n} set${n > 1 ? "s" : ""}`);
  }

  // ---- finish ----------------------------------------------------------------
  async function finish() {
    const c = S.cur;
    if (!c) return;
    if (!c.entries.length) {
      if (await ask("Nothing logged yet. End this workout without saving it?", "End workout", true)) discardNow();
      return;
    }
    const before = bestMap();
    let prs = 0;
    const counted = new Set();
    for (const e of c.entries) {
      const b = before[e.ex];
      if (!b || counted.has(e.ex)) continue;
      if (e.sets.some((s) => metric(e.kind, s, e.unit) > b.v)) {
        prs++;
        counted.add(e.ex);
      }
    }
    const end = Date.now();
    const w = { id: c.start.toString(36), start: c.start, end, groups: curGroups(), entries: c.entries };
    S.hist.unshift(w);
    S.cur = null;
    S.sel = [];
    save();
    view = "home";
    const sets = w.entries.reduce((t, e) => t + e.sets.length, 0);
    const vol = w.entries.reduce((t, e) => t + volume(e, S.units), 0);
    const weekN = S.hist.filter((h) => h.start >= weekStart(Date.now())).length;
    openSheet(`
      <div class="done">
        <div class="done-badge">${ICON.check}</div>
        <h1 class="h1">Workout done!</h1>
        <p class="sub">${weekN === 1 ? "First one this week. That's how it starts." : `That's ${weekN} this week. Nice work showing up.`}</p>
        <div class="statgrid">
          <div><b>${fmtMin(end - c.start)}</b><span>Time</span></div>
          <div><b>${w.entries.length}</b><span>Exercises</span></div>
          <div><b>${sets}</b><span>Sets</span></div>
          <div><b>${vol ? shortNum(vol) : "–"}</b><span>${wU(S.units)} lifted</span></div>
        </div>
        ${prs ? `<p class="prline">${ICON.flame} ${prs} new personal record${prs > 1 ? "s" : ""}</p>` : ""}
        <div class="chips center">${w.groups.map((g) => `<span class="chip red">${GI[g].name}</span>`).join("")}</div>
        <button class="btn primary big" data-a="closedone">Nice</button>
        <button class="btn ghost big" data-a="seelog">See my log</button>
      </div>`);
    sWin();
    confetti();
  }
  function discardNow() {
    S.cur = null;
    S.sel = [];
    save();
    view = "home";
    render();
  }

  // ---- log ---------------------------------------------------------------------
  function weekStart(t) {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  }
  function renderLog() {
    const now = Date.now();
    const ws = weekStart(now);
    const ms = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    const week = S.hist.filter((w) => w.start >= ws).length;
    const month = S.hist.filter((w) => w.start >= ms);
    const vol = month.reduce((t, w) => t + w.entries.reduce((a, e) => a + volume(e, S.units), 0), 0);

    // 12-week heat map, Monday to Sunday columns
    const days = {};
    S.hist.forEach((w) => (days[dayKey(w.start)] = (days[dayKey(w.start)] || 0) + 1));
    const startDay = ws - 11 * 7 * 864e5;
    let cells = "";
    for (let i = 0; i < 84; i++) {
      const t = startDay + i * 864e5 + 36e5 * 2;
      const n = days[dayKey(t)] || 0;
      cells += `<i class="${n ? "on" : ""}${t > now ? " fut" : ""}" title="${fmtDate(t)}"></i>`;
    }

    let list = "";
    if (logTab === "w") {
      list = S.hist.length
        ? S.hist
            .map((w) => {
              const sets = w.entries.reduce((t, e) => t + e.sets.length, 0);
              return `<details class="wcard"><summary>
                <div class="wtop"><b>${fmtDate(w.start)}</b><span>${fmtMin(w.end - w.start)}</span></div>
                <div class="wmeta">${w.entries.length} exercise${w.entries.length > 1 ? "s" : ""} · ${sets} set${sets > 1 ? "s" : ""}</div>
                <div class="chips">${w.groups.map((g) => `<span class="chip">${GI[g] ? GI[g].name : g}</span>`).join("")}</div></summary>
                <div class="wbody">${w.entries
                  .map(
                    (e) =>
                      `<div class="went"><b>${esc(e.ex)}</b><div class="wsets">${e.sets.map((s, i) => `<span><em>${i + 1}</em>${fmtSet(e.kind, s, e.unit)}</span>`).join("")}</div></div>`,
                  )
                  .join("")}
                <button class="btn ghost sm" data-a="delw" data-id="${w.id}">${ICON.trash} Delete workout</button></div></details>`;
            })
            .join("")
        : `<div class="empty"><p><b>No workouts yet.</b></p><p>Finish your first one and it shows up here.</p></div>`;
    } else {
      const bm = bestMap();
      const names = Object.keys(bm);
      list = names.length
        ? RR.GROUPS.map((g) => {
            const rows = names.filter((n) => bm[n].g === g.id).sort();
            if (!rows.length) return "";
            return `<div class="recgrp"><h3>${g.name}</h3>${rows
              .map((n) => {
                const b = bm[n];
                return `<div class="rec"><span>${esc(n)}</span><b>${fmtSet(b.kind, b.s, b.unit)}</b><small>${fmtDate(b.t, { month: "short", day: "numeric" })}</small></div>`;
              })
              .join("")}</div>`;
          }).join("")
        : `<div class="empty"><p><b>No records yet.</b></p><p>Your best set for every exercise lands here.</p></div>`;
    }

    screen.innerHTML = `
      <header class="top row"><div class="brand">Your <b>Log</b></div><button class="iconbtn" data-a="settings" aria-label="Settings">${ICON.gear}</button></header>
      <div class="stats">
        <div><b>${week}</b><span>This week</span></div>
        <div><b>${month.length}</b><span>This month</span></div>
        <div><b>${vol ? shortNum(vol) : "0"}</b><span>${wU(S.units)} this month</span></div>
      </div>
      <div class="heat-wrap"><div class="heat">${cells}</div><p class="tiny">Last 12 weeks. Every red square is a day you showed up.</p></div>
      <div class="seg"><button data-a="logtab" data-v="w" class="${logTab === "w" ? "on" : ""}">Workouts</button><button data-a="logtab" data-v="r" class="${logTab === "r" ? "on" : ""}">Records</button></div>
      <div class="list">${list}</div>`;
  }

  function openSettings() {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    openSheet(`
      <header class="top row"><button class="iconbtn" data-a="closeset" aria-label="Close">${ICON.x}</button><div class="ttl">Settings</div><span class="iconbtn ghost"></span></header>
      <div class="setlist">
        <div class="setrow"><div><b>Units</b><small>For new sets. Old sets keep their units.</small></div>
          <div class="seg sm"><button data-a="units" data-v="lb" class="${S.units === "lb" ? "on" : ""}">lb / mi</button><button data-a="units" data-v="kg" class="${S.units === "kg" ? "on" : ""}">kg / km</button></div></div>
        <div class="setrow"><div><b>Sounds</b><small>Slot machine clicks and dings</small></div>
          <div class="seg sm"><button data-a="sound" data-v="1" class="${S.sound ? "on" : ""}">On</button><button data-a="sound" data-v="0" class="${S.sound ? "" : "on"}">Off</button></div></div>
        ${
          standalone
            ? ""
            : `<div class="setrow col"><b>Put it on your home screen</b>
          <small><b>iPhone:</b> open this page in Safari, tap the Share button, then <b>Add to Home Screen</b>.<br><b>Android:</b> in Chrome, tap the ⋮ menu, then <b>Add to Home screen</b> or <b>Install app</b>.</small></div>`
        }
        <div class="setrow col"><b>Your data</b><small>Everything is stored on this phone only. Export a backup now and then.</small>
          <div class="row2"><button class="btn ghost" data-a="export">Export backup</button><label class="btn ghost">Import backup<input type="file" accept="application/json" id="importFile" hidden></label></div></div>
        <div class="setrow col"><button class="btn danger" data-a="reset">${ICON.trash} Erase all data</button></div>
        <p class="tiny center">Rep Roulette · ${RR.GROUPS.length} muscle groups · ${Object.keys(RR.EXI).length} exercises</p>
      </div>`);
  }

  // ---- actions -----------------------------------------------------------------
  const A = {
    tab(b) {
      if (sh) return;
      tab = b.dataset.v;
      if (tab === "train") view = S.cur ? "workout" : "home";
      render();
    },
    mus(b) {
      const m = b.dataset.m;
      const i = S.sel.indexOf(m);
      if (i >= 0) S.sel.splice(i, 1);
      else {
        S.sel.push(m);
        const v = GI[m].view;
        if (v !== "both" && v !== face) setFace(v);
        buzz(8);
      }
      save();
      syncHome();
    },
    flip() {
      setFace(face === "front" ? "back" : "front");
    },
    start() {
      if (S.cur) {
        S.cur.groups = S.sel.slice();
      } else {
        if (!S.sel.length) return;
        S.cur = { start: Date.now(), groups: S.sel.slice(), entries: [] };
      }
      save();
      view = "workout";
      render();
    },
    editm() {
      S.sel = S.cur ? curGroups() : S.sel;
      view = "home";
      render();
    },
    async discard() {
      if (await ask("Throw away this workout? Anything you logged today is lost.", "Discard", true)) discardNow();
    },
    async delentry(b) {
      const e = S.cur && S.cur.entries[+b.dataset.i];
      if (!e) return;
      if (await ask(`Remove ${e.ex} from today's workout?`, "Remove", true)) {
        S.cur.entries.splice(+b.dataset.i, 1);
        save();
        render();
      }
    },
    spin(b) {
      openSpin(b.dataset.g);
    },
    respin() {
      if (sh && !sh.accepted) spin();
    },
    accept,
    swap,
    close() {
      closeSpin();
    },
    next() {
      closeSpin();
    },
    logset: logSet,
    delset(b) {
      sh.sets.splice(+b.dataset.i, 1);
      updateSets();
    },
    finish,
    closedone() {
      closeSheetUI();
      tab = "train";
      render();
    },
    seelog() {
      closeSheetUI();
      tab = "log";
      logTab = "w";
      render();
    },
    logtab(b) {
      logTab = b.dataset.v;
      render();
    },
    async delw(b) {
      if (!(await ask("Delete this workout from your log?", "Delete", true))) return;
      S.hist = S.hist.filter((w) => w.id !== b.dataset.id);
      save();
      render();
    },
    settings: openSettings,
    closeset() {
      closeSheetUI();
      render();
    },
    units(b) {
      S.units = b.dataset.v;
      save();
      openSettings();
    },
    sound(b) {
      S.sound = b.dataset.v === "1";
      save();
      openSettings();
      if (S.sound) sLog();
    },
    export() {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `rep-roulette-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 500);
    },
    async reset() {
      if (!(await ask("Erase every workout and setting on this phone? This can't be undone.", "Erase everything", true))) return;
      S = { v: 1, units: S.units, sound: S.sound, sel: [], cur: null, hist: [] };
      save();
      closeSheetUI();
      view = "home";
      tab = "train";
      render();
    },
  };

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === "inc" || a === "dec") {
      if (e.detail === 0) bump(b.dataset.f, a === "inc" ? 1 : -1); // keyboard
      return;
    }
    if (A[a]) A[a](b, e);
  });

  // Steppers: tap to step once, hold to keep going.
  let holdT = 0;
  let holdI = 0;
  const stopHold = () => {
    clearTimeout(holdT);
    clearInterval(holdI);
  };
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest('[data-a="inc"],[data-a="dec"]');
    if (!b) return;
    e.preventDefault();
    const dir = b.dataset.a === "inc" ? 1 : -1;
    bump(b.dataset.f, dir);
    stopHold();
    holdT = setTimeout(() => (holdI = setInterval(() => bump(b.dataset.f, dir), 90)), 420);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => document.addEventListener(t, stopHold));

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.f && sh && sh.vals) sh.vals[t.dataset.f] = readVal(t.dataset.f);
  });
  document.addEventListener("focusin", (e) => {
    if (e.target.matches && e.target.matches(".st-ctl input")) setTimeout(() => e.target.select(), 0);
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "importFile") return;
    const f = e.target.files[0];
    if (!f) return;
    f.text().then(async (txt) => {
      try {
        const d = JSON.parse(txt);
        if (!d || d.v !== 1 || !Array.isArray(d.hist)) throw new Error("bad");
        if (!(await ask(`Replace what's on this phone with the backup (${d.hist.length} workouts)?`, "Import", true))) return;
        S = d;
        save();
        closeSheetUI();
        tab = "log";
        render();
        toast("Backup imported");
      } catch (err) {
        toast("That file isn't a Rep Roulette backup");
      }
    });
  });

  setInterval(() => {
    const t = $("#timer");
    if (t && S.cur) t.textContent = fmtDur(Date.now() - S.cur.start);
  }, 1000);

  render();

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
