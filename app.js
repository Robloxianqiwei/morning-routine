/* Morning Routine — app logic. All routine data lives in config.js. */
(() => {
  "use strict";

  const C = window.ROUTINE;
  const T = C.training || null;
  const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const DAY_NAMES = { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" };

  // ?day=sat previews another day of this week; ?date=2027-01-11 previews a date (for checking
  // the config and the deload weeks). Previews never touch the real day's checkmarks.
  const params = new URLSearchParams(location.search);
  const DAY_OVERRIDE = DAY_KEYS.includes(params.get("day")) ? params.get("day") : null;
  const DATE_OVERRIDE = /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "") ? params.get("date") : null;
  const SLOT = DAY_OVERRIDE || DATE_OVERRIDE ? "-preview" : "";

  const view = document.getElementById("view");
  const tabsEl = document.getElementById("tabs");

  const ICON = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7.5L4.5 12 9 16.5"/><path d="M5 12h9.5a5 5 0 0 1 0 10H12"/></svg>',
    skip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6l7 6-7 6"/><path d="M13 6l7 6-7 6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>',
    headphones: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.6"/></svg>',
    skipped: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12.5h8L17 7"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z"/></svg>',
  };

  /* ---------------- storage ---------------- */

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem("mr:" + key);
        return v == null ? fallback : JSON.parse(v);
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("mr:" + key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
    },
  };

  /* ---------------- time helpers ---------------- */

  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYMD = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const dayNumber = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  const isClock = (t) => /^\d{1,2}:\d{2}/.test(String(t || "").trim());
  function parseHM(s) {
    const str = String(s).trim();
    let [h, m] = str.split(":").map((x) => parseInt(x, 10));
    if (/pm/i.test(str) && h < 12) h += 12;
    if (/am/i.test(str) && h === 12) h = 0;
    return { h, m: m || 0 };
  }
  const fmtHM = (s) => { const { h, m } = parseHM(s); return `${((h + 11) % 12) + 1}:${pad(m)}`; };
  const fmtWindow = (t) => { const [a, b] = t.split("-"); return b ? `${fmtHM(a)} – ${fmtHM(b)}` : fmtHM(a); };
  const shortDate = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const longDate = (d) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const mondayOf = (d) => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -((d.getDay() + 6) % 7));
  const fmtSecs = (s) => (s == null ? "–" : `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}`);

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  function ctx() {
    const real = new Date();
    let now = real;
    if (DATE_OVERRIDE) {
      now = parseYMD(DATE_OVERRIDE);
      now.setHours(real.getHours(), real.getMinutes(), real.getSeconds());
    }
    if (DAY_OVERRIDE) {
      // That weekday in the same Monday–Sunday week, so the training week matches.
      now = addDays(now, (DAY_KEYS.indexOf(DAY_OVERRIDE) + 6) % 7 - (now.getDay() + 6) % 7);
    }
    const dayKey = DAY_KEYS[now.getDay()];
    return { now, dayKey, dateKey: ymd(now) + (SLOT ? ":preview" : "") };
  }
  const nextDay = (key) => DAY_KEYS[(DAY_KEYS.indexOf(key) + 1) % 7];
  const nightFor = (dayKey) => C.tonight.nights[C.tonight.byDay[dayKey]];

  /* ---------------- settings ---------------- */

  function settings() {
    return { shave: C.shaving.default, cycleStart: "", ...store.get("settings", {}) };
  }
  function saveSetting(key, value) {
    store.set("settings", { ...settings(), [key]: value });
  }
  function isShaveDay(dayKey) {
    const modes = C.shaving.modes;
    const mode = modes[settings().shave] || modes[C.shaving.default];
    return mode.days.includes(dayKey);
  }

  /* ---------------- training cycle (Week 1 → 4 deload → 1) ----------------
     Moves on every Monday from config's cycleStart, or from the week Stephen
     picked in Settings (saved as settings.cycleStart).                        */

  function cycleInfo(date) {
    if (!T) return null;
    const n = T.cycleWeeks || 4;
    const start = mondayOf(parseYMD(settings().cycleStart || T.cycleStart));
    const weekStart = mondayOf(date);
    const weeks = Math.floor((dayNumber(weekStart) - dayNumber(start)) / 7);
    if (weeks < 0) return { before: true, start, n };
    const week = (weeks % n) + 1;
    const isDeload = week === n;
    return { week, n, isDeload, weekStart, nextDeload: addDays(weekStart, (isDeload ? n : n - week) * 7) };
  }

  const weekText = (ci) => (ci.before
    ? `Week 1 starts ${shortDate(ci.start)}`
    : `Week ${ci.week} of ${ci.n}${ci.isDeload ? " · deload" : ""}`);

  // Four pills: W1 W2 W3 W4 deload, the current one lit.
  function cycleStripHTML(ci) {
    if (!ci) return "";
    let pills = "";
    for (let w = 1; w <= ci.n; w++) {
      const state = ci.before ? "" : w < ci.week ? " past" : w === ci.week ? " now" : "";
      pills += `<li class="cy${state}${w === ci.n ? " deload" : ""}"><b>W${w}</b>${w === ci.n ? "<small>Deload</small>" : ""}</li>`;
    }
    return `<ol class="cycle" aria-label="${esc(weekText(ci))}">${pills}</ol>`;
  }

  /* ---------------- building steps ---------------- */

  const fill = (str, vars) => String(str || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "").trim();

  // mode: "today" (the day's morning) or "tonight" (that evening's night plan)
  function buildSteps(mode, dayKey) {
    const day = C.days[dayKey];
    const vars = { tonal: day.tonal || "", tonalNote: day.tonalNote || "" };
    const raw = mode === "today"
      ? (day.steps || (C.days[day.sameAs] || {}).steps || [])
      : nightFor(dayKey).steps;
    return raw
      .filter((s) => !(s.skipOn || []).includes(dayKey))
      .map((s, i) => ({ ...s, id: (mode === "today" ? "s" : "n") + i, name: fill(s.name, vars), details: fill(s.details, vars),
        hair: s.shower ? hairFor(mode, dayKey) : "" }));
  }

  // "Hair: Shampoo + conditioner" etc. for a shower, from config.hair.
  function hairFor(mode, dayKey) {
    const h = C.hair;
    if (!h) return "";
    const pick = (h[mode === "today" ? "morning" : "night"] || {})[dayKey];
    return pick ? (h.labels[pick] || pick) : "";
  }

  function resolveItem(item, tomorrowKey, tomorrowDate) {
    const tom = C.days[tomorrowKey];
    if (item.type === "tonal") {
      const ci = cycleInfo(tomorrowDate);
      const deload = ci && ci.isDeload ? `deload: 1 set less, ${T.deloadOff.join(", ")} off` : "";
      return tom.tonal
        ? { ...item, note: `Tomorrow: ${[tom.tonal, tom.tonalNote, deload].filter(Boolean).join(" · ")}` }
        : { ...item, note: "Nothing to queue: no Tonal tomorrow", disabled: true };
    }
    if (item.type === "alarm") {
      const first = buildSteps("today", tomorrowKey).find((s) => isClock(s.time));
      return first ? { ...item, note: `Tomorrow: wake ${fmtHM(first.time.split("-")[0])}` } : item;
    }
    if (item.type === "bha") {
      return isShaveDay(tomorrowKey)
        ? { ...item, note: "Skip tonight: tomorrow is a shave day", disabled: true }
        : { ...item, note: item.note ? `OK tonight · ${item.note}` : "OK tonight" };
    }
    return item;
  }

  // Night-before line on Sunday nights: which training week starts tomorrow.
  function cycleExtra(date) {
    const tomorrow = addDays(date, 1);
    if (tomorrow.getDay() !== 1) return null;
    const now = cycleInfo(date), next = cycleInfo(tomorrow);
    if (!next || next.before) return null;
    if (next.isDeload) {
      return `Tomorrow starts Week ${next.week}: deload. Build each Tonal workout with 1 set less per exercise, ${T.deloadOff.join(", ")} off.`;
    }
    if (next.week === 1 && now && now.isDeload) return "Deload's done. Tomorrow is Week 1 again: full sets, modes back on.";
    return `Tomorrow starts Week ${next.week} of ${next.n}.`;
  }

  function groupsFor(step, dayKey, date) {
    const day = C.days[dayKey];
    const tomorrowKey = nextDay(dayKey);
    const tomorrowDate = addDays(date, 1);
    const groups = (step.checklists || []).map((g, gi) => {
      const group = typeof g === "string" ? C.checklists[g] : g;
      if (!group) return null;
      let items = group.items
        .map((it, idx) => ({ ...(typeof it === "string" ? { text: it } : it), idx: String(idx) }))
        .filter((it) => !it.shaveOnly || isShaveDay(dayKey))
        .filter((it) => !it.tonalOnly || day.tonal);
      if (group.nightExtras) {
        const extras = (C.tonight.extrasByNight[dayKey] || []).map((text, i) => ({ text, idx: "x" + i, hl: true }));
        const cy = cycleExtra(date);
        if (cy) extras.unshift({ text: cy, idx: "cy", hl: true });
        items = [...extras, ...items];
      }
      items = items.map((it) => resolveItem(it, tomorrowKey, tomorrowDate));
      return { key: typeof g === "string" ? g : "g" + gi, title: group.title, items };
    }).filter(Boolean);
    if (step.hair && groups.length) {
      // Right after a "Shower…" item if there is one, else at the top of the first list.
      const hairItem = { text: `Hair: ${step.hair}`, idx: "h", hl: true };
      let gi = groups.findIndex((g) => g.items.some((it) => /^shower/i.test(it.text)));
      const at = gi < 0 ? 0 : groups[gi].items.findIndex((it) => /^shower/i.test(it.text)) + 1;
      if (gi < 0) gi = 0;
      groups[gi].items.splice(at, 0, hairItem);
    }
    return groups;
  }

  /* ---------------- per-day state (resets each new day) ---------------- */

  function stepState(mode, c, steps) {
    const key = mode + SLOT;
    const sig = steps.map((s) => s.name).join("|");
    let st = store.get(key, null);
    if (!st || st.key !== c.dateKey || st.sig !== sig || !st.status) {
      st = { key: c.dateKey, sig, cur: 0, status: {}, checks: {}, history: [] };
      store.set(key, st);
    }
    return st;
  }
  const saveState = (mode, st) => store.set(mode + SLOT, st);

  function load(mode) {
    const c = ctx();
    const steps = buildSteps(mode, c.dayKey);
    return { c, steps, st: stepState(mode, c, steps) };
  }

  function progressLog() {
    return store.get("progress", []).slice().sort((a, b) => a.date.localeCompare(b.date));
  }

  // 2-mile runs: { date, kind: "steady" | "tempo", secs, pace (secs per mile), rpe }
  function runLog() {
    return store.get("runs", []).slice().sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind));
  }

  /* ---------------- UI state ---------------- */

  const ui = { tab: "today", listOpen: { today: false, tonight: false }, animating: false, lastDateKey: null, backupMsg: "" };

  /* =====================================================================
     STEP SCREENS (Today + Tonight)
     ===================================================================== */

  function countdownTarget(mode, c) {
    if (mode === "today") {
      const t = C.days[c.dayKey].leave;
      return t ? { t, word: "Leave" } : null;
    }
    return { t: nightFor(c.dayKey).lightsOut, word: "Lights out" };
  }

  function countdownInfo(mode, c) {
    const tg = countdownTarget(mode, c);
    if (!tg) return null;
    const { h, m } = parseHM(tg.t);
    const at = new Date(c.now);
    at.setHours(h, m, 0, 0);
    const mins = Math.ceil((at - c.now) / 60000);
    if (mins > 0) {
      const H = Math.floor(mins / 60), M = mins % 60;
      return { label: `${tg.word} ${fmtHM(tg.t)} in`, value: H ? `${H}h ${M}m` : `${M} min`, cls: mins <= 15 ? "soon" : "" };
    }
    if (mins > -60) return { label: `${tg.word} ${fmtHM(tg.t)}`, value: "Now", cls: "late" };
    return null;
  }

  function countdownHTML(mode, c) {
    const cd = countdownInfo(mode, c);
    if (!cd) return "";
    return `<div class="countdown ${cd.cls}" id="countdown"><small>${esc(cd.label)}</small><b>${esc(cd.value)}</b></div>`;
  }

  const splitNowrap = (text) => String(text || "").split(" · ").filter(Boolean).map((t) => `<span class="nw">${esc(t)}</span>`).join(" · ");

  function renderSteps(mode, c) {
    const steps = buildSteps(mode, c.dayKey);
    const st = stepState(mode, c, steps);
    if (st.cur > steps.length) st.cur = steps.length;

    const finished = steps.filter((s) => st.status[s.id]).length;
    const complete = st.cur >= steps.length;
    const pct = steps.length ? Math.round((finished / steps.length) * 100) : 0;
    const stepLabel = complete ? `All ${steps.length} finished` : `Step ${st.cur + 1} of ${steps.length}`;
    const listOpen = ui.listOpen[mode];

    let title, sub, extra = "";
    if (mode === "today") {
      title = DAY_NAMES[c.dayKey];
      const ci = cycleInfo(c.now);
      sub = splitNowrap([C.days[c.dayKey].label, ci && !ci.isDeload ? weekText(ci) : ""].filter(Boolean).join(" · "));
      if (ci && ci.isDeload) {
        const rest = T.deloadBanner.replace(/^Deload week:\s*/, "");
        extra = `<div class="banner" role="note"><b>Week ${ci.week} of ${ci.n} · Deload.</b> ${esc(rest.charAt(0).toUpperCase() + rest.slice(1))}</div>`;
      }
    } else {
      title = "Tonight";
      sub = `<span class="nw">${esc(nightFor(c.dayKey).label)}</span>`;
      extra = `<ul class="reminders" aria-label="All-day reminders">${C.tonight.reminders.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`;
    }

    let h = `<section class="screen steps-screen" data-mode="${mode}">
      <header class="top">
        <div class="top-row">
          <div><h1>${esc(title)}</h1><p class="sub">${sub}</p></div>
          ${countdownHTML(mode, c)}
        </div>
        ${extra}
        <div class="progress">
          <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${finished}"><i style="width:${pct}%"></i></div>
          <button class="list-toggle" data-act="list" aria-expanded="${listOpen}">${stepLabel}${ICON.chevron}</button>
        </div>
      </header>`;

    if (listOpen) {
      h += `<div class="stage list-mode">${stepListHTML(steps, st)}</div>`;
    } else {
      h += `<div class="stage">${complete ? completeHTML(mode, c, steps, st) : cardHTML(mode, steps[st.cur], st, c)}</div>
      <div class="actions">
        <button class="act side" data-act="undo" ${st.history.length ? "" : "disabled"} aria-label="Back: undo the last step">${ICON.back}<span>Back</span></button>
        <button class="act done" data-act="done" ${complete ? "disabled" : ""}>Done</button>
        <button class="act side" data-act="skip" ${complete ? "disabled" : ""} aria-label="Skip this step">${ICON.skip}<span>Skip</span></button>
      </div>`;
    }
    return h + `</section>`;
  }

  function stepListHTML(steps, st) {
    return `<ol class="steplist">${steps.map((s, i) => {
      const status = st.status[s.id];
      const cls = status === "done" ? "is-done" : status === "skipped" ? "is-skipped" : "";
      const current = i === st.cur ? " is-current" : "";
      const mark = status === "done" ? ICON.check : status === "skipped" ? ICON.skipped : i === st.cur ? '<span class="dot"></span>' : "";
      const clock = isClock(s.time);
      const time = clock ? fmtHM(s.time.split("-")[0]) : esc(s.time || "");
      return `<li><button class="row ${cls}${current}" data-act="jump" data-i="${i}">
        <span class="row-time${clock ? "" : " label"}">${time}</span><span class="row-name">${esc(s.name)}</span><span class="row-mark">${mark}</span>
      </button></li>`;
    }).join("")}</ol>`;
  }

  function checkItemHTML(scope, id, text, on, opts = {}) {
    const cls = ["check", on ? "on" : "", opts.hl ? "hl" : ""].filter(Boolean).join(" ");
    return `<li><button class="${cls}" data-act="check" data-scope="${scope}" data-id="${esc(id)}" aria-pressed="${on}" ${opts.disabled ? "disabled" : ""}>
      <span class="box">${ICON.check}</span>
      <span class="txt">${esc(text)}${opts.note ? `<span class="note">${esc(opts.note)}</span>` : ""}</span>
    </button></li>`;
  }

  function groupHTML(mode, group, stepId, checks, stepName) {
    const title = group.title && group.title !== stepName ? `<h3>${esc(group.title)}</h3>` : "";
    const items = group.items.map((it) => {
      const id = `${stepId}|${group.key}|${it.idx}`;
      return checkItemHTML(mode, id, it.text, !!checks[id] && !it.disabled, it);
    }).join("");
    return `<section class="group">${title}<ul class="checks">${items}</ul></section>`;
  }

  function cardHTML(mode, step, st, c) {
    const status = st.status[step.id];
    const listen = step.listen ? C.listen[step.listen] : null;
    let h = `<article class="card">`;
    h += isClock(step.time)
      ? `<div class="time">${fmtWindow(step.time)}</div>`
      : `<div class="time extra">${esc(step.time || "")}</div>`;
    h += `<h2 class="name">${esc(step.name)}</h2>`;
    if (status) h += `<div class="badge ${status}">${status === "done" ? "Done" : "Skipped"}</div>`;
    if (listen) h += `<p class="listen">${ICON.headphones}<span><em>Listen to:</em> ${esc(listen)}</span></p>`;
    if (step.type === "work") h += `<div class="callout">${esc(C.workBlockIntro)}</div>`;
    if (step.details) h += `<p class="details">${esc(step.details)}</p>`;
    if (step.brief) {
      h += `<div class="brief-wrap"><button class="brief-help" data-act="brief-help" aria-expanded="false">Brief didn't show up?</button>
        <p class="brief-tip" hidden>${esc(C.briefHelp)}</p></div>`;
    }
    if (step.type === "breakfast") h += breakfastHTML(mode, c, st, step);
    if (step.type === "tonal") h += workoutHTML(mode, step, st, c);
    if (step.type === "run") h += runStepHTML(step, c);
    if (step.type === "progress") h += checkinCycleHTML(c.now) + progressFormHTML(ymd(c.now), "today");
    h += groupsFor(step, c.dayKey, c.now).map((g) => groupHTML(mode, g, step.id, st.checks, step.name)).join("");
    return h + `</article>`;
  }

  /* ---------- Tonal workout (inside a type: "tonal" step) ---------- */

  const repsText = (r) => (/sec/.test(r) ? r : /\/side/.test(r) ? r.replace("/side", " reps/side") : `${r} reps`);

  function workoutHTML(mode, step, st, c) {
    const w = T && T.workouts[c.dayKey];
    if (!w) return "";
    const ci = cycleInfo(c.now);
    const deload = !!(ci && ci.isDeload);
    const items = w.blocks.map((b, i) => blockHTML(mode, `${step.id}|w|${i}`, b, i, deload, !!st.checks[`${step.id}|w|${i}`])).join("");
    const label = ci ? (ci.before ? "Blocks" : `Blocks · ${weekText(ci)}`) : "Blocks";
    // (In a deload week the header banner says so; the blocks below show the cut sets and modes.)
    return `${w.focus ? `<p class="details">${esc(w.focus)}</p>` : ""}
      <section class="group"><h3>${esc(label)}</h3><ul class="checks blocks">${items}</ul></section>
      <details class="howto"><summary>How to progress</summary>
        <ul>${T.progression.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <p>Equipment: ${esc(T.equipment)}</p>
      </details>`;
  }

  function chip(text, cls = "") {
    return `<span class="chip${cls ? " " + cls : ""}">${text}</span>`;
  }

  // Mode / assistance chip; in a deload week Chains, Eccentric and Burnout show as off.
  function modeChip(name, deload) {
    if (!name) return "";
    if (deload && T.deloadOff.includes(name)) return chip(`<s>${esc(name)}</s> off`, "off");
    return chip(esc(name));
  }

  function blockHTML(mode, id, b, i, deload, on) {
    const rest = b.compound ? T.rest.compound : T.rest.other;
    let count, body;
    if (b.circuit) {
      const rounds = deload ? Math.max(1, b.rounds - 1) : b.rounds;
      count = `${rounds} rounds${deload ? ` <s>${b.rounds}</s>` : ""}`;
      body = `<span class="b-name">${esc(b.circuit)}</span>
        <span class="b-moves">${b.moves.map((m) => `<span class="b-move"><b>${esc(m.move)}</b>
          <span class="b-detail">${esc([m.gear, repsText(m.reps), m.mode].filter(Boolean).join(" · "))}</span></span>`).join("")}</span>
        <span class="chips">${chip(esc(rest), "faint")}</span>`;
    } else {
      const sets = deload ? Math.max(1, b.sets - 1) : b.sets;
      count = `${sets} sets${deload ? ` <s>${b.sets}</s>` : ""}`;
      body = `<span class="b-name">${esc(b.move)}</span>
        <span class="b-detail">${esc(b.gear)}</span>
        <span class="chips">${chip(esc(repsText(b.reps)), "reps")}${modeChip(b.mode, deload)}${modeChip(b.assist, deload)}${chip(esc(rest), "faint")}</span>`;
    }
    return `<li><button class="check block${on ? " on" : ""}" data-act="check" data-scope="${mode}" data-id="${esc(id)}" aria-pressed="${on}">
      <span class="box">${ICON.check}</span>
      <span class="txt"><span class="b-top">Block ${i + 1} · ${count}</span>${body}</span>
    </button></li>`;
  }

  /* ---------- 2-mile run log (inside a type: "run" step, and on Progress) ---------- */

  function runStepHTML(step, c) {
    const R = T && T.runs[step.run];
    if (!R) return "";
    return `<p class="details">${esc(R.how)}</p>${runFormHTML(ymd(c.now), step.run, "today")}`;
  }

  function runFormHTML(date, kind, where) {
    const entry = runLog().find((e) => e.date === date && e.kind === kind) || {};
    const miles = (T.runs[kind] || {}).miles || 2;
    const head = where === "tab"
      ? `<label class="wide"><span>Date</span><input class="field" type="date" name="date" value="${esc(date)}" required></label>
         <div class="wide"><span class="lbl">Which run</span><div class="seg" role="radiogroup" aria-label="Which run">
           ${Object.entries(T.runs).map(([k, r]) => `<label class="seg-opt"><input type="radio" name="kind" value="${esc(k)}" ${k === kind ? "checked" : ""}><span>${esc(r.label)}</span></label>`).join("")}
         </div></div>`
      : `<input type="hidden" name="date" value="${esc(date)}"><input type="hidden" name="kind" value="${esc(kind)}">`;
    const min = entry.secs != null ? Math.floor(entry.secs / 60) : "";
    const sec = entry.secs != null ? pad(entry.secs % 60) : "";
    let rpe = "";
    for (let n = 1; n <= 10; n++) {
      rpe += `<label class="rpe-opt"><input type="radio" name="rpe" value="${n}" ${entry.rpe === n ? "checked" : ""}><span>${n}</span></label>`;
    }
    return `<form class="pform" data-form="run" data-where="${where}" data-miles="${miles}" autocomplete="off">
      ${head}
      <div><span class="lbl">Finish time (${miles} mi)</span>
        <div class="mmss"><input class="field" name="min" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="min" aria-label="Minutes" value="${esc(min)}"><b>:</b><input class="field" name="sec" inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="sec" aria-label="Seconds" value="${esc(sec)}"></div>
      </div>
      <div><span class="lbl">Pace per mile</span><output class="field out" name="pace">${entry.pace != null ? fmtSecs(entry.pace) : "–"}</output></div>
      <fieldset class="wide rpe"><legend class="lbl">Effort (RPE 1–10)</legend><div class="rpe-grid">${rpe}</div></fieldset>
      <button class="btn" type="submit">${entry.date ? "Update" : "Save"} run</button>
    </form>`;
  }

  function runFormSecs(form) {
    const min = parseInt(form.elements.min.value || "0", 10) || 0;
    const sec = parseInt(form.elements.sec.value || "0", 10) || 0;
    return { min, sec, secs: min * 60 + sec };
  }

  function updatePace(form) {
    const { sec, secs } = runFormSecs(form);
    const out = form.elements.pace;
    const miles = Number(form.dataset.miles) || 2;
    out.value = secs > 0 && sec < 60 ? fmtSecs(Math.round(secs / miles)) : "–";
  }

  function saveRun(form) {
    const f = new FormData(form);
    const date = String(f.get("date") || "");
    const kind = String(f.get("kind") || "");
    const { sec, secs } = runFormSecs(form);
    if (!date || !T.runs[kind]) return;
    if (secs <= 0 || sec >= 60) { form.elements[sec >= 60 ? "sec" : "min"].focus(); return; }
    const miles = T.runs[kind].miles || 2;
    const entry = { date, kind, secs, pace: Math.round(secs / miles), rpe: num(f.get("rpe")) };
    const log = store.get("runs", []).filter((e) => !(e.date === date && e.kind === kind));
    log.push(entry);
    store.set("runs", log);
    if (form.dataset.where === "tab") {
      render({ keepScroll: true });
    } else {
      const btn = form.querySelector("button[type=submit]");
      btn.textContent = "Run saved ✓";
      btn.classList.add("saved");
      document.activeElement && document.activeElement.blur();
    }
  }

  // On Sunday's check-in: where the 4-week counter stands and what tomorrow is.
  function checkinCycleHTML(date) {
    const ci = cycleInfo(date);
    if (!ci) return "";
    const next = cycleInfo(addDays(date, 1));
    let text;
    if (ci.before) {
      text = next.before ? `Week 1 of the 4-week cycle starts ${longDate(ci.start)}.` : "Week 1 of the 4-week cycle starts tomorrow.";
    } else if (date.getDay() === 0) {
      text = `Week ${ci.week} of ${ci.n} done. Tomorrow: Week ${next.week}${next.isDeload ? ", deload week" : next.week === 1 ? ", back to full sets" : ""}.`;
    } else {
      text = `${weekText(ci)}.`;
    }
    return `<div class="cycle-box">${cycleStripHTML(ci)}<p>${esc(text)}</p></div>`;
  }

  function breakfastHTML(mode, c, st, step) {
    const B = C.breakfast;
    const meal = B.meals[C.days[c.dayKey].breakfast] || { name: "Your pick", detail: "" };
    const always = { key: "always", title: "Always", items: B.always.map((text, idx) => ({ text, idx: String(idx) })) };
    return `<p class="rule">${esc(B.rule)}</p>
      <div class="meal">
        <div class="meal-label">Today's breakfast</div>
        <div class="meal-name">${esc(meal.name)}</div>
        ${meal.detail ? `<div class="meal-detail">${esc(meal.detail)}</div>` : ""}
      </div>
      ${groupHTML(mode, always, step.id, st.checks, "")}
      <dl class="facts">
        <div><dt>Swap option, any day</dt>${B.swaps.map((s) => `<dd>${esc(s)}</dd>`).join("")}</div>
        <div><dt>Note</dt><dd>${esc(B.note)}</dd></div>
      </dl>`;
  }

  function completeHTML(mode, c, steps, st) {
    const done = steps.filter((s) => st.status[s.id] === "done").length;
    const skipped = steps.filter((s) => st.status[s.id] === "skipped").length;
    const counts = `<p class="details">${done} done${skipped ? ` · ${skipped} skipped` : ""}</p>`;
    if (mode === "tonight") {
      return `<article class="card complete">
        <div class="seal">${ICON.moon}</div>
        <h2 class="name">Good night</h2>
        ${counts}
      </article>`;
    }
    const leave = C.days[c.dayKey].leave;
    return `<article class="card complete">
      <div class="seal">${ICON.check}</div>
      <h2 class="name">Routine done</h2>
      ${counts}
      ${leave ? `<p class="details">Leave at ${fmtHM(leave)}.</p>` : ""}
    </article>`;
  }

  /* ---------- step actions ---------- */

  function nextPending(steps, st, from) {
    for (let i = from + 1; i < steps.length; i++) if (!st.status[steps[i].id]) return i;
    for (let i = 0; i < from; i++) if (!st.status[steps[i].id]) return i;
    return steps.length;
  }

  function finishStep(mode, kind) {
    const { steps, st } = load(mode);
    if (st.cur >= steps.length) return;
    const step = steps[st.cur];
    st.history.push({ i: st.cur, id: step.id, prev: st.status[step.id] || null });
    if (st.history.length > 100) st.history.shift();
    st.status[step.id] = kind;
    st.cur = nextPending(steps, st, st.cur);
    saveState(mode, st);
    slide("next");
  }

  function undoStep(mode) {
    const { st } = load(mode);
    const last = st.history.pop();
    if (!last) return;
    if (last.prev) st.status[last.id] = last.prev;
    else delete st.status[last.id];
    st.cur = last.i;
    saveState(mode, st);
    slide("back");
  }

  function jumpTo(mode, i) {
    const { st } = load(mode);
    st.cur = i;
    saveState(mode, st);
    ui.listOpen[mode] = false;
    render();
  }

  function slide(dir) {
    const card = view.querySelector(".card");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!card || reduce) { render(); return; }
    ui.animating = true;
    card.classList.add(dir === "next" ? "out-left" : "out-right");
    setTimeout(() => {
      render();
      const fresh = view.querySelector(".card");
      if (fresh) fresh.classList.add(dir === "next" ? "in-right" : "in-left");
      ui.animating = false;
    }, 170);
  }

  /* =====================================================================
     GROCERIES
     ===================================================================== */

  function renderGroceries() {
    const checks = store.get("groceries", {});
    const n = C.groceries.filter((g) => checks[g]).length;
    return `<section class="screen">
      <header class="top">
        <h1>Groceries</h1>
        <div class="head-actions">
          <span class="count" id="grocery-count">${n} of ${C.groceries.length} checked</span>
          <button class="btn ghost small" data-act="uncheck-all" ${n ? "" : "disabled"}>Uncheck all</button>
        </div>
      </header>
      <div class="page">
        <section class="group" style="margin-top:8px"><ul class="checks">
          ${C.groceries.map((g) => checkItemHTML("groceries", g, g, !!checks[g])).join("")}
        </ul></section>
      </div>
    </section>`;
  }

  /* =====================================================================
     PROGRESS
     ===================================================================== */

  const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));
  const fmtNum = (v, digits) => (v == null ? "–" : Number(v).toFixed(digits).replace(/\.0+$/, ""));
  const fmtDelta = (a, b, digits) => {
    if (a == null || b == null) return "";
    const d = Number((b - a).toFixed(digits));
    if (d === 0) return "±0";
    return (d > 0 ? "+" : "−") + Math.abs(d).toFixed(digits).replace(/\.0+$/, "");
  };

  function progressFormHTML(date, where) {
    const entry = progressLog().find((e) => e.date === date) || {};
    const dateField = where === "tab"
      ? `<label class="wide"><span>Date</span><input class="field" type="date" name="date" value="${esc(date)}" required></label>`
      : `<input type="hidden" name="date" value="${esc(date)}">`;
    return `<form class="pform" data-form="progress" data-where="${where}" autocomplete="off">
      ${dateField}
      <label><span>Bodyweight (${esc(C.weightUnit)})</span><input class="field" name="weight" inputmode="decimal" placeholder="0.0" value="${esc(entry.weight ?? "")}"></label>
      <label><span>Strength Score</span><input class="field" name="score" inputmode="numeric" placeholder="0" value="${esc(entry.score ?? "")}"></label>
      <label class="wide"><span>Sleep / energy (one line)</span><input class="field" name="note" maxlength="140" placeholder="Slept 7h, felt strong" value="${esc(entry.note ?? "")}"></label>
      <button class="btn" type="submit">${entry.date ? "Update" : "Save"} to Progress</button>
    </form>`;
  }

  function renderProgress(c) {
    const log = progressLog();
    const last4 = log.slice(-4);
    const offset = log.length - last4.length;
    const unit = C.weightUnit;

    let weeks = "";
    for (let i = 0; i < 4; i++) {
      const e = last4[i];
      if (!e) { weeks += `<div class="week empty"><div class="wk-date">—</div></div>`; continue; }
      const prev = log[offset + i - 1];
      weeks += `<div class="week${i === last4.length - 1 ? " latest" : ""}">
        <div class="wk-date">${shortDate(parseYMD(e.date))}</div>
        <div class="wk-label">${esc(unit)}</div>
        <div class="wk-val">${fmtNum(e.weight, 1)}</div>
        <div class="wk-delta">${prev ? fmtDelta(num(prev.weight), num(e.weight), 1) : ""}</div>
        <div class="wk-label">Score</div>
        <div class="wk-val">${fmtNum(e.score, 0)}</div>
        <div class="wk-delta">${prev ? fmtDelta(num(prev.score), num(e.score), 0) : ""}</div>
        ${e.note ? `<div class="wk-note">${esc(e.note)}</div>` : ""}
      </div>`;
    }

    let trend = "";
    if (last4.length >= 2) {
      const a = last4[0], b = last4[last4.length - 1];
      const wd = fmtDelta(num(a.weight), num(b.weight), 1);
      const sd = fmtDelta(num(a.score), num(b.score), 0);
      const parts = [];
      if (wd) parts.push(`weight <b>${wd} ${esc(unit)}</b>`);
      if (sd) parts.push(`Strength Score <b>${sd}</b>`);
      if (parts.length) trend = `<div class="trend">Across these ${last4.length} weeks: ${parts.join(", ")}.</div>`;
    }

    const history = log.length
      ? `<ul class="history">${log.slice().reverse().map((e) => `<li>
          <div class="h-main"><b>${longDate(parseYMD(e.date))}</b>${e.week ? ` · W${e.week}` : ""} · ${fmtNum(e.weight, 1)} ${esc(unit)} · score ${fmtNum(e.score, 0)}
            ${e.note ? `<span class="h-note">${esc(e.note)}</span>` : ""}</div>
          <button class="h-del" data-act="del-entry" data-date="${esc(e.date)}" aria-label="Delete ${esc(e.date)}">${ICON.trash}</button>
        </li>`).join("")}</ul>`
      : "";

    const runs = runLog();
    const runHistory = runs.length
      ? `<ul class="history">${runs.slice().reverse().map((r) => `<li>
          <div class="h-main"><b>${longDate(parseYMD(r.date))}</b> · ${esc((T.runs[r.kind] || {}).label || r.kind)}
            <span class="h-note">${fmtSecs(r.secs)} · ${fmtSecs(r.pace)}/mi${r.rpe ? ` · RPE ${r.rpe}` : ""}</span></div>
          <button class="h-del" data-act="del-run" data-date="${esc(r.date)}" data-kind="${esc(r.kind)}" aria-label="Delete ${esc(r.date)} ${esc(r.kind)} run">${ICON.trash}</button>
        </li>`).join("")}</ul>`
      : "";

    const ci = cycleInfo(c.now);
    const cycleText = !ci ? "" : ci.before
      ? `Week 1 starts ${longDate(ci.start)}. Every 4th week is a deload.`
      : ci.isDeload
        ? `Deload week: 1 set less per exercise, ${T.deloadOff.join(", ")} off. Week 1 starts ${longDate(addDays(ci.weekStart, 7))}.`
        : `Week ${ci.week} of ${ci.n}. Next deload week starts ${longDate(ci.nextDeload)}.`;
    const todayDay = C.days[c.dayKey] || {};
    const defaultRun = (todayDay.steps || (C.days[todayDay.sameAs] || {}).steps || []).find((s) => s.type === "run");

    return `<section class="screen">
      <header class="top"><h1>Progress</h1><p class="sub">Sunday check-in + runs · compare trends, not single weeks</p></header>
      <div class="page">
        ${ci ? `<h2 class="section">Training cycle</h2><div class="cycle-box">${cycleStripHTML(ci)}<p>${esc(cycleText)}</p></div>` : ""}
        <h2 class="section">Last 4 weeks</h2>
        ${log.length ? `<div class="weeks">${weeks}</div>${trend}` : `<div class="empty-note">No entries yet. Log one on Sunday at the check-in.</div>`}
        ${T ? `<h2 class="section">Run pace + Strength Score</h2>${paceTrendHTML(runs, log)}` : ""}
        <h2 class="section">Log a Sunday check-in</h2>
        ${progressFormHTML(ymd(c.now), "tab")}
        ${T ? `<h2 class="section">Log a run</h2>${runFormHTML(ymd(c.now), defaultRun ? defaultRun.run : "steady", "tab")}` : ""}
        ${runs.length ? `<h2 class="section">All runs</h2>${runHistory}` : ""}
        ${log.length ? `<h2 class="section">All check-ins</h2>${history}` : ""}
      </div>
    </section>`;
  }

  // One row per Monday–Sunday week: steady pace, tempo pace, Strength Score, each vs the week before.
  function paceTrendHTML(runs, log) {
    const weeks = new Map();
    const row = (dateStr) => {
      const k = ymd(mondayOf(parseYMD(dateStr)));
      if (!weeks.has(k)) weeks.set(k, {});
      return weeks.get(k);
    };
    runs.forEach((r) => { row(r.date)[r.kind] = r.pace; });
    log.forEach((e) => { if (e.score != null) row(e.date).score = e.score; });
    const rows = [...weeks.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6)
      .map(([k, w]) => ({ monday: parseYMD(k), ...w }));
    if (!rows.length) return `<div class="empty-note">Log the Thursday and Saturday runs and your pace trend shows up here, next to your Strength Score.</div>`;

    const kinds = Object.keys(T.runs);
    const last = {};
    const fmtPaceDelta = (a, b) => {
      const d = b - a;
      return d === 0 ? "±0" : `${d < 0 ? "−" : "+"}${fmtSecs(Math.abs(d))}`;
    };
    const cell = (key, v) => {
      if (v == null) return `<td class="na">–</td>`;
      const prev = last[key];
      last[key] = v;
      if (prev == null) return `<td><b>${key === "score" ? fmtNum(v, 0) : fmtSecs(v)}</b></td>`;
      const better = key === "score" ? v > prev : v < prev;
      const delta = key === "score" ? fmtDelta(prev, v, 0) : fmtPaceDelta(prev, v);
      return `<td><b>${key === "score" ? fmtNum(v, 0) : fmtSecs(v)}</b><small class="${better ? "up" : ""}">${delta}</small></td>`;
    };
    const body = rows.map((r) => {
      const ci = cycleInfo(r.monday);
      const tag = ci && !ci.before ? `W${ci.week}${ci.isDeload ? " · deload" : ""}` : "";
      return `<tr><th scope="row">${esc(shortDate(r.monday))}${tag ? `<small>${esc(tag)}</small>` : ""}</th>
        ${kinds.map((k) => cell(k, r[k])).join("")}${cell("score", r.score)}</tr>`;
    }).join("");

    // First vs latest week that has each number.
    const parts = [];
    const span = (key) => {
      const have = rows.filter((r) => r[key] != null);
      return have.length >= 2 ? [have[0][key], have[have.length - 1][key]] : null;
    };
    kinds.forEach((k) => {
      const s = span(k);
      if (!s) return;
      const d = s[1] - s[0];
      parts.push(`${esc(T.runs[k].label.toLowerCase())} pace <b>${d === 0 ? "unchanged" : `${fmtSecs(Math.abs(d))}/mi ${d < 0 ? "faster" : "slower"}`}</b>`);
    });
    const s = span("score");
    if (s) parts.push(`Strength Score <b>${fmtDelta(s[0], s[1], 0)}</b>`);

    return `<table class="ptable">
        <thead><tr><th scope="col">Week of</th>${kinds.map((k) => `<th scope="col">${esc(T.runs[k].label)}<small>per mi</small></th>`).join("")}<th scope="col">Score</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
      ${parts.length ? `<div class="trend">Across these ${rows.length} weeks: ${parts.join(", ")}.</div>` : ""}`;
  }

  function saveProgress(form) {
    const f = new FormData(form);
    const date = String(f.get("date") || "");
    const ci = date ? cycleInfo(parseYMD(date)) : null;
    const entry = {
      date,
      weight: num(String(f.get("weight")).replace(",", ".")),
      score: num(f.get("score")),
      note: String(f.get("note") || "").trim(),
      week: ci && !ci.before ? ci.week : null,
    };
    if (!date || (entry.weight == null && entry.score == null && !entry.note)) {
      form.querySelector("[name=weight]").focus();
      return;
    }
    const log = store.get("progress", []).filter((e) => e.date !== date);
    log.push(entry);
    store.set("progress", log);

    if (form.dataset.where === "tab") {
      render({ keepScroll: true });
    } else {
      const btn = form.querySelector("button[type=submit]");
      btn.textContent = "Saved to Progress ✓";
      btn.classList.add("saved");
      document.activeElement && document.activeElement.blur();
    }
  }

  /* =====================================================================
     SETTINGS
     ===================================================================== */

  function renderSettings(c) {
    const s = settings();
    const ci = cycleInfo(c.now);
    const cyText = !ci ? "" : ci.before
      ? `Week 1 starts ${longDate(ci.start)}.`
      : ci.isDeload
        ? `This is Week ${ci.week} of ${ci.n}: deload. Week 1 starts ${longDate(addDays(ci.weekStart, 7))}.`
        : `This is Week ${ci.week} of ${ci.n}. Next deload week starts ${longDate(ci.nextDeload)}.`;
    let weekButtons = "";
    if (ci) {
      for (let w = 1; w <= ci.n; w++) {
        weekButtons += `<button data-act="set-week" data-v="${w}" aria-pressed="${!ci.before && ci.week === w}">${w === ci.n ? `${w} · deload` : `Week ${w}`}</button>`;
      }
    }

    return `<section class="screen">
      <header class="top"><h1>Settings</h1></header>
      <div class="page">
        <div class="panel">
          <h2>Shaving</h2>
          <p>The shave step only shows on shave days.</p>
          <div class="seg" role="group" aria-label="Shaving days">
            ${Object.entries(C.shaving.modes).map(([k, m]) =>
              `<button data-act="shave" data-v="${esc(k)}" aria-pressed="${s.shave === k}">${esc(m.label)}</button>`).join("")}
          </div>
        </div>

        ${ci ? `<div class="panel">
          <h2>Training week</h2>
          <p>${esc(cyText)}</p>
          <p>It moves up by itself every Monday. Missed time or off track? Tap the week you're really on this week.</p>
          <div class="seg four" role="group" aria-label="This week is">${weekButtons}</div>
          ${s.cycleStart ? `<div class="row-actions"><button class="btn ghost small" data-act="reset-week">Reset to plan dates</button></div>` : ""}
        </div>` : ""}

        ${backupPanelHTML()}

        <p class="fine">Everything is saved on this phone only. Today and Tonight reset each new day.
        To change steps, times, meals, workouts, audio, or lists, edit <b>config.js</b>.</p>
      </div>
    </section>`;
  }

  /* ---------- backup: runs, Sunday check-ins and settings in one file ---------- */

  const BACKUP_APP = "morning-routine";
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  function backupPanelHTML() {
    const runs = store.get("runs", []).length;
    const checkins = store.get("progress", []).length;
    const last = store.get("lastBackup", "");
    const lastText = last ? `Last backup: ${longDate(new Date(last))}.` : "No backup yet.";
    return `<div class="panel">
      <h2>Backup</h2>
      <p>On this phone: ${plural(runs, "run")} and ${plural(checkins, "Sunday check-in")}. ${esc(lastText)}</p>
      <p>Save a backup now and then (Sunday after the check-in is a good time). On a phone it opens the share sheet (Save to Files); on a computer it goes to Downloads. Restore it here, or on another device to move your logs over.</p>
      ${ui.backupMsg ? `<p class="backup-msg" role="status">${esc(ui.backupMsg)}</p>` : ""}
      <div class="row-actions backup-actions">
        <button class="btn" data-act="backup">Save a backup</button>
        <label class="btn ghost file-btn">Restore from a backup<input type="file" name="restore" accept="application/json,.json"></label>
      </div>
    </div>`;
  }

  async function saveBackup() {
    const now = new Date();
    const data = {
      app: BACKUP_APP, version: 1, saved: now.toISOString(),
      runs: store.get("runs", []), progress: store.get("progress", []), settings: store.get("settings", {}),
    };
    const name = `morning-backup-${ymd(now)}.json`;
    const file = new File([JSON.stringify(data, null, 2)], name, { type: "application/json" });
    let shared = false;
    // Phones get the share sheet (Save to Files). Computers download to Downloads:
    // the Mac share menu has no "save as a file" option.
    const touchPhone = window.matchMedia("(pointer: coarse)").matches;
    if (touchPhone && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Morning app backup" });   // iPhone: Save to Files, AirDrop, Messages…
        shared = true;
      } catch (err) {
        if (err && err.name === "AbortError") return;   // closed the share sheet: nothing saved
      }
    }
    if (!shared) {
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
    store.set("lastBackup", now.toISOString());
    ui.backupMsg = `Backup made: ${name}.`;
    render({ keepScroll: true });
  }

  async function restoreBackup(input) {
    const file = input.files && input.files[0];
    input.value = "";
    if (!file) return;
    let data;
    try { data = JSON.parse(await file.text()); } catch { data = null; }
    if (!data || data.app !== BACKUP_APP || !Array.isArray(data.runs) || !Array.isArray(data.progress)) {
      window.alert("That file isn't a Morning app backup. Pick a file named morning-backup-….json.");
      return;
    }
    const from = data.saved ? ` from ${longDate(new Date(data.saved))}` : "";
    const ok = window.confirm(`Restore the backup${from}? It has ${plural(data.runs.length, "run")} and ${plural(data.progress.length, "Sunday check-in")}.\n\n`
      + "They're added to what's on this phone. Where both have the same day, the backup's numbers win.");
    if (!ok) return;

    // Merge: keep everything on the phone, backup wins on the same date (and run type).
    const runs = new Map(store.get("runs", []).map((r) => [`${r.date}|${r.kind}`, r]));
    data.runs.filter((r) => r && r.date && r.kind).forEach((r) => runs.set(`${r.date}|${r.kind}`, r));
    const progress = new Map(store.get("progress", []).map((e) => [e.date, e]));
    data.progress.filter((e) => e && e.date).forEach((e) => progress.set(e.date, e));
    store.set("runs", [...runs.values()]);
    store.set("progress", [...progress.values()]);
    if (data.settings && typeof data.settings === "object") store.set("settings", { ...settings(), ...data.settings });

    ui.backupMsg = `Restored${from}: ${plural(data.runs.length, "run")} and ${plural(data.progress.length, "check-in")}.`;
    render({ keepScroll: true });
  }

  /* =====================================================================
     RENDER + EVENTS
     ===================================================================== */

  const RENDER = {
    today: (c) => renderSteps("today", c),
    tonight: (c) => renderSteps("tonight", c),
    groceries: renderGroceries,
    progress: renderProgress,
    settings: renderSettings,
  };
  const isStepTab = () => ui.tab === "today" || ui.tab === "tonight";

  function render(opts = {}) {
    const c = ctx();
    ui.lastDateKey = c.dateKey;
    const scroller = view.querySelector(".page");
    const keep = opts.keepScroll && scroller ? scroller.scrollTop : 0;
    view.innerHTML = RENDER[ui.tab](c);
    if (keep) { const p = view.querySelector(".page"); if (p) p.scrollTop = keep; }
    tabsEl.querySelectorAll(".tab").forEach((t) => {
      if (t.dataset.tab === ui.tab) t.setAttribute("aria-current", "page");
      else t.removeAttribute("aria-current");
    });
  }

  function toggleCheck(btn) {
    const { scope, id } = btn.dataset;
    let on;
    if (scope === "today" || scope === "tonight") {
      const { st } = load(scope);
      on = !st.checks[id];
      if (on) st.checks[id] = true; else delete st.checks[id];
      saveState(scope, st);
    } else if (scope === "groceries") {
      const checks = store.get("groceries", {});
      on = !checks[id];
      if (on) checks[id] = true; else delete checks[id];
      store.set("groceries", checks);
      const n = Object.keys(checks).filter((k) => C.groceries.includes(k)).length;
      const el = document.getElementById("grocery-count");
      if (el) el.textContent = `${n} of ${C.groceries.length} checked`;
      const all = view.querySelector('[data-act="uncheck-all"]');
      if (all) all.disabled = n === 0;
    }
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
  }

  view.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled || ui.animating) return;
    const mode = ui.tab;
    switch (b.dataset.act) {
      case "done": finishStep(mode, "done"); break;
      case "skip": finishStep(mode, "skipped"); break;
      case "undo": undoStep(mode); break;
      case "list": ui.listOpen[mode] = !ui.listOpen[mode]; render(); break;
      case "jump": jumpTo(mode, Number(b.dataset.i)); break;
      case "check": toggleCheck(b); break;
      case "brief-help": {
        const tip = b.parentElement.querySelector(".brief-tip");
        tip.hidden = !tip.hidden;
        b.setAttribute("aria-expanded", String(!tip.hidden));
        break;
      }
      case "uncheck-all": store.set("groceries", {}); render(); break;
      case "shave": saveSetting("shave", b.dataset.v); render({ keepScroll: true }); break;
      case "set-week": {
        // This week becomes the picked week: Week 1 started (picked − 1) weeks before this Monday.
        const start = addDays(mondayOf(ctx().now), -(Number(b.dataset.v) - 1) * 7);
        saveSetting("cycleStart", ymd(start));
        render({ keepScroll: true });
        break;
      }
      case "reset-week": saveSetting("cycleStart", ""); render({ keepScroll: true }); break;
      case "backup": saveBackup(); break;
      case "del-entry":
        if (window.confirm(`Delete the entry for ${longDate(parseYMD(b.dataset.date))}? This can't be undone.`)) {
          store.set("progress", store.get("progress", []).filter((x) => x.date !== b.dataset.date));
          render({ keepScroll: true });
        }
        break;
      case "del-run": {
        const label = (T.runs[b.dataset.kind] || {}).label || b.dataset.kind;
        if (window.confirm(`Delete the ${label.toLowerCase()} run from ${longDate(parseYMD(b.dataset.date))}? This can't be undone.`)) {
          store.set("runs", store.get("runs", []).filter((x) => !(x.date === b.dataset.date && x.kind === b.dataset.kind)));
          render({ keepScroll: true });
        }
        break;
      }
    }
  });

  view.addEventListener("submit", (e) => {
    const form = e.target;
    if (form.dataset.form === "progress") { e.preventDefault(); saveProgress(form); }
    if (form.dataset.form === "run") { e.preventDefault(); saveRun(form); }
  });

  view.addEventListener("input", (e) => {
    const runForm = e.target.closest('form[data-form="run"]');
    if (runForm) updatePace(runForm);
    // Editing a form on Today after saving turns the button back into "Update".
    const form = e.target.closest('form[data-where="today"]');
    const btn = form && form.querySelector("button.saved");
    if (btn) {
      btn.classList.remove("saved");
      btn.textContent = form.dataset.form === "run" ? "Update run" : "Update to Progress";
    }
  });

  // Picking a run on the Progress tab loads that run's saved numbers for the date.
  view.addEventListener("change", (e) => {
    if (e.target.name === "restore") { restoreBackup(e.target); return; }
    const form = e.target.closest('form[data-form="run"][data-where="tab"]');
    if (!form || (e.target.name !== "kind" && e.target.name !== "date")) return;
    const f = new FormData(form);
    const wrap = document.createElement("div");
    wrap.innerHTML = runFormHTML(String(f.get("date") || ymd(ctx().now)), String(f.get("kind") || "steady"), "tab");
    form.replaceWith(wrap.firstElementChild);
  });

  tabsEl.addEventListener("click", (e) => {
    const t = e.target.closest(".tab");
    if (!t || ui.animating) return;
    ui.tab = t.dataset.tab;
    ui.backupMsg = "";
    ui.listOpen.today = ui.listOpen.tonight = false;
    render();
  });

  // Keep the countdown live and reset automatically when the day changes.
  function tick() {
    const c = ctx();
    if (c.dateKey !== ui.lastDateKey) { render(); return; }
    if (!isStepTab()) return;
    const el = document.getElementById("countdown");
    const cd = countdownInfo(ui.tab, c);
    if (!cd) { if (el) el.remove(); return; }
    if (el) {
      el.className = `countdown ${cd.cls}`;
      el.innerHTML = `<small>${esc(cd.label)}</small><b>${esc(cd.value)}</b>`;
    }
  }
  setInterval(tick, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });

  render();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
