/* Morning Routine — app logic. All routine data lives in config.js. */
(() => {
  "use strict";

  const C = window.ROUTINE;
  const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const DAY_NAMES = { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" };

  // ?day=sat previews another day (for checking the config). Its progress is kept apart from the real day's.
  const params = new URLSearchParams(location.search);
  const DAY_OVERRIDE = DAY_KEYS.includes(params.get("day")) ? params.get("day") : null;

  const SLOT = DAY_OVERRIDE ? "-preview" : "";   // previews never touch the real day's progress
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
  const parseHM = (s) => { const [h, m] = String(s).trim().split(":").map(Number); return { h, m: m || 0 }; };
  const fmtHM = (s) => { const { h, m } = parseHM(s); return `${((h + 11) % 12) + 1}:${pad(m)}`; };
  const fmtWindow = (t) => { const [a, b] = t.split("-"); return b ? `${fmtHM(a)} – ${fmtHM(b)}` : fmtHM(a); };
  const shortDate = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const longDate = (d) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  function ctx() {
    const now = new Date();
    const dayKey = DAY_OVERRIDE || DAY_KEYS[now.getDay()];
    return { now, dayKey, dateKey: ymd(now) + (DAY_OVERRIDE ? ":" + DAY_OVERRIDE : "") };
  }
  const nextDay = (key) => DAY_KEYS[(DAY_KEYS.indexOf(key) + 1) % 7];
  const isWeekday = (key) => C.weekdays.includes(key);

  /* ---------------- settings ---------------- */

  function settings() {
    return { shave: C.shaving.default, easyWeekStart: "", ...store.get("settings", {}) };
  }
  function saveSetting(key, value) {
    store.set("settings", { ...settings(), [key]: value });
  }
  function isShaveDay(dayKey) {
    const modes = C.shaving.modes;
    const mode = modes[settings().shave] || modes[C.shaving.default];
    return mode.days.includes(dayKey);
  }

  function easyWeekInfo(date) {
    const start = settings().easyWeekStart;
    if (!start) return null;
    const n = C.easyWeek.everyNthWeek;
    const startDate = parseYMD(start);
    const week = Math.floor((dayNumber(date) - dayNumber(startDate)) / 7);
    const mod = ((week % n) + n) % n;
    const isEasy = mod === 0;
    const next = new Date(startDate);
    next.setDate(next.getDate() + (week + (isEasy ? n : n - mod)) * 7);
    return { isEasy, next };
  }

  /* ---------------- building today's steps ---------------- */

  const fill = (str, vars) => String(str || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "").trim();

  function buildSteps(dayKey) {
    const day = C.days[dayKey];
    const vars = { workout: day.workout || "", workoutNote: day.workoutNote || "" };
    const main = (C.routines[day.routine] || []).map((s, i) => ({ ...s, id: "s" + i }));
    const extras = (day.extras || []).map((k) => ({ ...C.extras[k], id: "x-" + k, extra: true }));
    return [...main, ...extras].map((s) => {
      let step = { ...s };
      if (!isWeekday(dayKey) && s.weekend) step = { ...step, ...s.weekend };
      delete step.weekend;
      step.name = fill(step.name, vars);
      step.details = fill(step.details, vars);
      return step;
    });
  }

  function groupsFor(step, dayKey) {
    return (step.checklists || []).map((g, gi) => {
      const group = typeof g === "string" ? C.checklists[g] : g;
      if (!group) return null;
      const items = group.items
        .map((it, idx) => ({ ...(typeof it === "string" ? { text: it } : it), idx }))
        .filter((it) => !it.shaveOnly || isShaveDay(dayKey));
      return { key: typeof g === "string" ? g : "g" + gi, title: group.title, items };
    }).filter(Boolean);
  }

  /* ---------------- per-day state (resets each new day) ---------------- */

  function todayState(c) {
    let st = store.get("today" + SLOT, null);
    if (!st || st.key !== c.dateKey) {
      st = { key: c.dateKey, cur: 0, status: {}, checks: {}, history: [] };
      store.set("today" + SLOT, st);
    }
    return st;
  }

  function tonightState(c) {
    let st = store.get("tonight" + SLOT, null);
    if (!st || st.key !== c.dateKey) {
      st = { key: c.dateKey, checks: {} };
      store.set("tonight" + SLOT, st);
    }
    return st;
  }

  function progressLog() {
    return store.get("progress", []).slice().sort((a, b) => a.date.localeCompare(b.date));
  }

  /* ---------------- UI state ---------------- */

  const ui = { tab: "today", listOpen: false, animating: false, lastDateKey: null };

  /* =====================================================================
     TODAY
     ===================================================================== */

  function countdownInfo(c) {
    if (!isWeekday(c.dayKey)) return null;
    const { h, m } = parseHM(C.leaveTime);
    const leave = new Date(c.now);
    leave.setHours(h, m, 0, 0);
    const mins = Math.ceil((leave - c.now) / 60000);
    if (mins > 0) {
      const H = Math.floor(mins / 60), M = mins % 60;
      return { label: `Leave ${fmtHM(C.leaveTime)} in`, value: H ? `${H}h ${M}m` : `${M} min`, cls: mins <= 15 ? "soon" : "" };
    }
    if (mins > -60) return { label: `Leave ${fmtHM(C.leaveTime)}`, value: "Now", cls: "late" };
    return null;
  }

  function countdownHTML(c) {
    const cd = countdownInfo(c);
    if (!cd) return "";
    return `<div class="countdown ${cd.cls}" id="countdown"><small>${esc(cd.label)}</small><b>${esc(cd.value)}</b></div>`;
  }

  function renderToday(c) {
    const day = C.days[c.dayKey];
    const steps = buildSteps(c.dayKey);
    const st = todayState(c);
    if (st.cur > steps.length) st.cur = steps.length;

    const finished = steps.filter((s) => st.status[s.id]).length;
    const complete = st.cur >= steps.length;
    const pct = steps.length ? Math.round((finished / steps.length) * 100) : 0;
    const ew = easyWeekInfo(c.now);

    const sub = [day.label, day.workout].filter(Boolean).map((t) => `<span class="nw">${esc(t)}</span>`).join(" · ");
    const stepLabel = complete ? `All ${steps.length} finished` : `Step ${st.cur + 1} of ${steps.length}`;

    let h = `<section class="screen today">
      <header class="top">
        <div class="top-row">
          <div><h1>${DAY_NAMES[c.dayKey]}</h1><p class="sub">${sub}</p></div>
          ${countdownHTML(c)}
        </div>
        ${ew && ew.isEasy ? `<div class="banner" role="note">${esc(C.easyWeek.banner)}</div>` : ""}
        <div class="progress">
          <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${finished}"><i style="width:${pct}%"></i></div>
          <button class="list-toggle" data-act="list" aria-expanded="${ui.listOpen}">${stepLabel}${ICON.chevron}</button>
        </div>
      </header>`;

    if (ui.listOpen) {
      h += `<div class="stage list-mode">${stepListHTML(steps, st)}</div>`;
    } else {
      h += `<div class="stage">${complete ? completeHTML(c, steps, st) : cardHTML(steps[st.cur], st, c)}</div>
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
      const time = s.time ? fmtHM(s.time.split("-")[0]) : "Extra";
      return `<li><button class="row ${cls}${current}" data-act="jump" data-i="${i}">
        <span class="row-time">${time}</span><span class="row-name">${esc(s.name)}</span><span class="row-mark">${mark}</span>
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

  function groupHTML(group, stepId, checks, stepName) {
    const title = group.title && group.title !== stepName ? `<h3>${esc(group.title)}</h3>` : "";
    const items = group.items.map((it) => {
      const id = `${stepId}|${group.key}|${it.idx}`;
      return checkItemHTML("today", id, it.text, !!checks[id]);
    }).join("");
    return `<section class="group">${title}<ul class="checks">${items}</ul></section>`;
  }

  function cardHTML(step, st, c) {
    const status = st.status[step.id];
    const listen = step.listen ? C.listen[step.listen] : null;
    let h = `<article class="card">`;
    h += step.time
      ? `<div class="time">${fmtWindow(step.time)}</div>`
      : `<div class="time extra">${DAY_NAMES[c.dayKey]} extra</div>`;
    h += `<h2 class="name">${esc(step.name)}</h2>`;
    if (status) h += `<div class="badge ${status}">${status === "done" ? "Done" : "Skipped"}</div>`;
    if (listen) h += `<p class="listen">${ICON.headphones}<span><em>Listen to:</em> ${esc(listen)}</span></p>`;
    if (step.type === "work") h += `<div class="callout">${esc(C.workBlockIntro)}</div>`;
    if (step.details) h += `<p class="details">${esc(step.details)}</p>`;
    if (step.type === "breakfast") h += breakfastHTML(c, st, step);
    if (step.type === "progress") h += progressFormHTML(ymd(c.now), "today");
    h += groupsFor(step, c.dayKey).map((g) => groupHTML(g, step.id, st.checks, step.name)).join("");
    return h + `</article>`;
  }

  function breakfastHTML(c, st, step) {
    const B = C.breakfast;
    const meal = B.meals[C.days[c.dayKey].breakfast] || { name: "Your pick", detail: "" };
    const always = { key: "always", title: "Always", items: B.always.map((text, idx) => ({ text, idx })) };
    return `<p class="rule">${esc(B.rule)}</p>
      <div class="meal">
        <div class="meal-label">Today's breakfast</div>
        <div class="meal-name">${esc(meal.name)}</div>
        ${meal.detail ? `<div class="meal-detail">${esc(meal.detail)}</div>` : ""}
      </div>
      ${groupHTML(always, step.id, st.checks, "")}
      <dl class="facts">
        <div><dt>Swap option, any day</dt>${B.swaps.map((s) => `<dd>${esc(s)}</dd>`).join("")}</div>
        <div><dt>Note</dt><dd>${esc(B.note)}</dd></div>
      </dl>`;
  }

  function completeHTML(c, steps, st) {
    const done = steps.filter((s) => st.status[s.id] === "done").length;
    const skipped = steps.filter((s) => st.status[s.id] === "skipped").length;
    const leave = isWeekday(c.dayKey) ? `<p class="details">Leave at ${fmtHM(C.leaveTime)}.</p>` : "";
    return `<article class="card complete">
      <div class="seal">${ICON.check}</div>
      <h2 class="name">Routine done</h2>
      <p class="details">${done} done${skipped ? ` · ${skipped} skipped` : ""}</p>
      ${leave}
    </article>`;
  }

  /* ---------- today actions ---------- */

  function nextPending(steps, st, from) {
    for (let i = from + 1; i < steps.length; i++) if (!st.status[steps[i].id]) return i;
    for (let i = 0; i < from; i++) if (!st.status[steps[i].id]) return i;
    return steps.length;
  }

  function finishStep(kind) {
    const c = ctx();
    const steps = buildSteps(c.dayKey);
    const st = todayState(c);
    if (st.cur >= steps.length) return;
    const step = steps[st.cur];
    st.history.push({ i: st.cur, id: step.id, prev: st.status[step.id] || null });
    if (st.history.length > 100) st.history.shift();
    st.status[step.id] = kind;
    st.cur = nextPending(steps, st, st.cur);
    store.set("today" + SLOT, st);
    slide("next");
  }

  function undoStep() {
    const c = ctx();
    const st = todayState(c);
    const last = st.history.pop();
    if (!last) return;
    if (last.prev) st.status[last.id] = last.prev;
    else delete st.status[last.id];
    st.cur = last.i;
    store.set("today" + SLOT, st);
    slide("back");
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
     TONIGHT
     ===================================================================== */

  function renderTonight(c) {
    const T = C.tonight;
    const tom = nextDay(c.dayKey);
    const tomDay = C.days[tom];
    const st = tonightState(c);
    const tomShave = isShaveDay(tom);

    const rows = [];
    (T.byNight[c.dayKey] || []).forEach((text, i) => rows.push({ id: "n" + i, text, hl: true }));
    T.items.forEach((it, i) => {
      const item = typeof it === "string" ? { text: it } : { ...it };
      const row = { id: "i" + i, text: item.text, note: item.note || "" };
      if (item.type === "tonal") {
        if (tomDay.routine === "rest" || !tomDay.workout) {
          row.note = "Tomorrow is a rest day, nothing to queue";
          row.disabled = true;
        } else {
          row.note = `Tomorrow: ${[tomDay.workout, tomDay.workoutNote].filter(Boolean).join(" · ")}`;
        }
      }
      if (item.type === "bha") {
        if (tomShave) {
          row.note = "Skip tonight: tomorrow is a shave day";
          row.disabled = true;
        } else {
          row.note = `OK tonight · ${item.note || ""}`.replace(/ · $/, "");
        }
      }
      rows.push(row);
    });

    const active = rows.filter((r) => !r.disabled);
    const doneCount = active.filter((r) => st.checks[r.id]).length;
    const tomSub = [tomDay.label, tomDay.workout].filter(Boolean).join(" · ");

    return `<section class="screen">
      <header class="top">
        <h1>Tonight</h1>
        <p class="sub">Start ${esc(T.start)} · In bed by ${esc(T.bed)}</p>
      </header>
      <div class="page">
        <div class="tomorrow">Tomorrow: <b>${DAY_NAMES[tom]}</b> · ${esc(tomSub)}</div>
        <div class="head-actions"><span class="count" id="tonight-count">${doneCount} of ${active.length} done</span></div>
        <section class="group" style="margin-top:8px"><ul class="checks">
          ${rows.map((r) => checkItemHTML("tonight", r.id, r.text, !!st.checks[r.id] && !r.disabled, r)).join("")}
        </ul></section>
      </div>
    </section>`;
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
          <div class="h-main"><b>${longDate(parseYMD(e.date))}</b> · ${fmtNum(e.weight, 1)} ${esc(unit)} · score ${fmtNum(e.score, 0)}
            ${e.note ? `<span class="h-note">${esc(e.note)}</span>` : ""}</div>
          <button class="h-del" data-act="del-entry" data-date="${esc(e.date)}" aria-label="Delete ${esc(e.date)}">${ICON.trash}</button>
        </li>`).join("")}</ul>`
      : "";

    return `<section class="screen">
      <header class="top"><h1>Progress</h1><p class="sub">Sunday log · compare trends, not single weeks</p></header>
      <div class="page">
        <h2 class="section">Last 4 weeks</h2>
        ${log.length ? `<div class="weeks">${weeks}</div>${trend}` : `<div class="empty-note">No entries yet. Log one on Sunday after the progress check.</div>`}
        <h2 class="section">Log an entry</h2>
        ${progressFormHTML(ymd(c.now), "tab")}
        ${log.length ? `<h2 class="section">All entries</h2>${history}` : ""}
      </div>
    </section>`;
  }

  function saveProgress(form) {
    const f = new FormData(form);
    const date = String(f.get("date") || "");
    const entry = {
      date,
      weight: num(String(f.get("weight")).replace(",", ".")),
      score: num(f.get("score")),
      note: String(f.get("note") || "").trim(),
    };
    if (!date || (entry.weight == null && entry.score == null && !entry.note)) {
      form.querySelector("[name=weight]").focus();
      return;
    }
    const log = store.get("progress", []).filter((e) => e.date !== date);
    log.push(entry);
    store.set("progress", log);

    if (form.dataset.where === "tab") {
      render();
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
    const ew = easyWeekInfo(c.now);
    const ewText = !s.easyWeekStart
      ? `Pick the first day of an easy week. The banner then shows every ${C.easyWeek.everyNthWeek}th week from there.`
      : ew.isEasy
        ? `This week is an easy week. Next one starts ${longDate(ew.next)}.`
        : `Next easy week starts ${longDate(ew.next)}.`;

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

        <div class="panel">
          <h2>Easy week start date</h2>
          <p id="ew-text">${esc(ewText)}</p>
          <div class="date-row">
            <input class="field" type="date" name="easyWeekStart" value="${esc(s.easyWeekStart)}" aria-label="Easy week start date">
            ${s.easyWeekStart ? `<button class="btn ghost small" style="height:52px" data-act="clear-ew">Clear</button>` : ""}
          </div>
        </div>

        <p class="fine">Everything is saved on this phone only. Today's steps reset each new day.
        To change steps, times, meals, audio, or lists, edit <b>config.js</b>.</p>
      </div>
    </section>`;
  }

  /* =====================================================================
     RENDER + EVENTS
     ===================================================================== */

  const RENDER = { today: renderToday, tonight: renderTonight, groceries: renderGroceries, progress: renderProgress, settings: renderSettings };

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
    const c = ctx();
    let on;
    if (scope === "today") {
      const st = todayState(c);
      on = !st.checks[id];
      if (on) st.checks[id] = true; else delete st.checks[id];
      store.set("today" + SLOT, st);
    } else if (scope === "tonight") {
      const st = tonightState(c);
      on = !st.checks[id];
      if (on) st.checks[id] = true; else delete st.checks[id];
      store.set("tonight" + SLOT, st);
    } else if (scope === "groceries") {
      const checks = store.get("groceries", {});
      on = !checks[id];
      if (on) checks[id] = true; else delete checks[id];
      store.set("groceries", checks);
    }
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));

    // Update counters without re-rendering (keeps scroll position).
    if (scope === "tonight") {
      const all = view.querySelectorAll('.check[data-scope="tonight"]:not(:disabled)');
      const done = view.querySelectorAll('.check[data-scope="tonight"].on:not(:disabled)');
      const el = document.getElementById("tonight-count");
      if (el) el.textContent = `${done.length} of ${all.length} done`;
    }
    if (scope === "groceries") {
      const n = view.querySelectorAll('.check[data-scope="groceries"].on').length;
      const el = document.getElementById("grocery-count");
      if (el) el.textContent = `${n} of ${C.groceries.length} checked`;
      const btnAll = view.querySelector('[data-act="uncheck-all"]');
      if (btnAll) btnAll.disabled = n === 0;
    }
  }

  view.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled || ui.animating) return;
    switch (b.dataset.act) {
      case "done": finishStep("done"); break;
      case "skip": finishStep("skipped"); break;
      case "undo": undoStep(); break;
      case "list": ui.listOpen = !ui.listOpen; render(); break;
      case "jump": {
        const st = todayState(ctx());
        st.cur = Number(b.dataset.i);
        store.set("today" + SLOT, st);
        ui.listOpen = false;
        render();
        break;
      }
      case "check": toggleCheck(b); break;
      case "uncheck-all": store.set("groceries", {}); render(); break;
      case "shave": saveSetting("shave", b.dataset.v); render({ keepScroll: true }); break;
      case "clear-ew": saveSetting("easyWeekStart", ""); render({ keepScroll: true }); break;
      case "del-entry":
        if (window.confirm(`Delete the entry for ${longDate(parseYMD(b.dataset.date))}? This can't be undone.`)) {
          store.set("progress", store.get("progress", []).filter((x) => x.date !== b.dataset.date));
          render({ keepScroll: true });
        }
        break;
    }
  });

  view.addEventListener("submit", (e) => {
    const form = e.target;
    if (form.dataset.form === "progress") { e.preventDefault(); saveProgress(form); }
  });

  // Editing the Sunday form after saving turns the button back into "Update".
  view.addEventListener("input", (e) => {
    const form = e.target.closest('form[data-where="today"]');
    const btn = form && form.querySelector("button.saved");
    if (btn) { btn.classList.remove("saved"); btn.textContent = "Update to Progress"; }
  });

  view.addEventListener("change", (e) => {
    if (e.target.name === "easyWeekStart") {
      saveSetting("easyWeekStart", e.target.value);
      render({ keepScroll: true });
    }
  });

  tabsEl.addEventListener("click", (e) => {
    const t = e.target.closest(".tab");
    if (!t || ui.animating) return;
    ui.tab = t.dataset.tab;
    ui.listOpen = false;
    render();
  });

  // Keep the countdown live and reset automatically when the day changes.
  function tick() {
    const c = ctx();
    if (c.dateKey !== ui.lastDateKey) { render(); return; }
    if (ui.tab !== "today") return;
    const el = document.getElementById("countdown");
    const cd = countdownInfo(c);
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
