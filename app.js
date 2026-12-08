/* Python Forge: daily Python challenges. No build step, no dependencies.
 * Python runs in worker.js (Pyodide). Progress lives in this device's localStorage;
 * Settings → Your data exports/imports it to move between devices. */
(() => {
"use strict";

const APP_VERSION = "1.5.0";
const REPO = "https://github.com/KrellEmfinger/python-forge";
const STORE = "python-forge.v1";
const REPEAT_DAYS = [3, 7, 21, 60, 120];
const RUN_TIMEOUT = 10000, TEST_TIMEOUT = 20000;
const LEVELS = [
  ["Recall", "Use one basic thing correctly: a variable, an f-string, simple math, one string method."],
  ["Combine", "Put a few basics together in a small function: a loop with a condition, a dict with a loop."],
  ["Apply", "Pick the right standard tool and handle edge cases: comprehensions, sort keys, exceptions, files, collections."],
  ["Design", "Shape the code yourself: classes, generators, decorators, several parts that must fit together."],
  ["Engineer", "A small system from a spec: structure, error handling and parts working together, your call."],
];

// [id, name, note, page bg, hero bg, hero text, accent, spark, code bg, text, keyword, string]
const THEMES = [
  ["auto", "Match my device", "Daylight or Midnight", "", "", "", "", "", "", "", "", ""],
  ["light", "Daylight", "Light · Python blue", "#ffffff", "#2b66a6", "#ffffff", "#2b66a6", "#ffd43b", "#f7f9fc", "#132033", "#8a2fa8", "#1f7a3d"],
  ["paper", "Paper", "Light · warm", "#fbf7ef", "#1f6f78", "#ffffff", "#1f6f78", "#e0a800", "#f6f0e4", "#2b2620", "#8b3fa0", "#3c7a2e"],
  ["dark", "Midnight", "Dark · neutral greys", "#202020", "#2e2e2e", "#e6e6e6", "#6aa8ec", "#ffd43b", "#3c3c3c", "#dcdcdc", "#c792ea", "#c3e88d"],
  ["crimson", "Crimson", "Dark · black and red", "#0b0b0b", "#c8202f", "#ffffff", "#e5484d", "#f5c542", "#121212", "#ececec", "#ff6b6b", "#e6c88f"],
  ["violet", "Violet", "Dark · deep purple", "#14101f", "#7c5cdb", "#ffffff", "#a78bfa", "#ffd43b", "#100c19", "#ece8f7", "#f0abfc", "#a7f3d0"],
  ["forest", "Forest", "Dark · pine and moss", "#08110b", "#1f5a36", "#e3f1e6", "#2f8a52", "#d9b54a", "#060d08", "#d5e6da", "#b79be0", "#8fd18a"],
  ["contrast", "High contrast", "Dark · burnt orange", "#000000", "#cc5500", "#000000", "#e0661a", "#ff8c3a", "#000000", "#ffffff", "#ff9df5", "#7dff9d"],
];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const ENV = {
  desktop: !!window.__TAURI__,
  standalone: matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
  ios: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
  installPrompt: null,
};

/* ---------------------------------------------------------------- dates */
const pad = (n) => String(n).padStart(2, "0");
function dayKey(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function parseDay(k) { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); }
function addDays(k, n) { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); }
function daysBetween(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 864e5); }
function fmtDay(k) { return parseDay(k).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
function fmtTime(ms) {
  const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}
function fmtLong(ms) {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

/* ---------------------------------------------------------------- state */
function freshState() {
  return {
    v: 1, created: dayKey(),
    settings: { theme: "auto", fontSize: 15, idleMin: 10, glossary: true, reminder: { on: false, time: "19:00" }, notify: false,
      llm: { url: "http://localhost:11434/v1", model: "", key: "" } },
    today: { date: "", id: "" }, p: {}, days: {}, play: { code: 'name = "Forge"\nprint(f"Hello, {name}!")\n', stdin: "" }, notified: "",
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const s = JSON.parse(raw), base = freshState();
      return { ...base, ...s, settings: { ...base.settings, ...s.settings, reminder: { ...base.settings.reminder, ...(s.settings || {}).reminder }, llm: { ...base.settings.llm, ...(s.settings || {}).llm } } };
    }
  } catch (e) { /* storage unavailable or corrupt: start fresh */ }
  return freshState();
}
let S = load();
let saveTimer = 0;
function save(now = false) {
  clearTimeout(saveTimer);
  const write = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { toast("Couldn't save progress on this device."); } };
  if (now) write(); else saveTimer = setTimeout(write, 400);
}
function P(id) { return (S.p[id] ||= { done: false, attempts: [], reps: 0, due: "", draft: null, rdraft: null, cur: null, quiz: null }); }
const doneToday = () => (S.days[dayKey()]?.count || 0) > 0;

/* ---------------------------------------------------------------- curriculum */
let C = null, BY = {};
async function loadCurriculum() {
  const res = await fetch("curriculum.json", { cache: "no-cache" });
  if (!res.ok) throw new Error("curriculum.json " + res.status);
  C = await res.json();
  BY = Object.fromEntries(C.challenges.map((c) => [c.id, c]));
}
const firstOpen = () => C.challenges.find((c) => !P(c.id).done);

/* ---------------------------------------------------------------- glossary */
const G = { list: [], prose: null, code: null, byWord: new Map(), byCode: new Map() };
function buildGlossary() {
  G.list = C.glossary || [];
  const reEsc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prose = [], code = [];
  G.list.forEach((g, i) => {
    for (const w of g.match) { G.byWord.set(w.toLowerCase(), i); prose.push(w); }
    for (const w of g.code) { G.byCode.set(w, i); code.push(w); }
  });
  const longest = (a, b) => b.length - a.length;
  if (prose.length) G.prose = new RegExp(`(?<![\\w-])(${prose.sort(longest).map(reEsc).join("|")})(?![\\w-])`, "gi");
  if (code.length) G.code = new RegExp(`(?<![\\w.])(${code.sort(longest).map(reEsc).join("|")})(?!\\w)`, "g");
}
const SKIP = new Set(["PRE", "A", "BUTTON", "H1", "H2", "H3", "H4", "SCRIPT", "STYLE", "TEXTAREA", "INPUT", "SELECT", "SUMMARY"]);
/* Underline the first use of each glossary term inside root (once per term per root). */
function gloss(root) {
  if (!root || !S.settings.glossary || !G.list.length) return;
  const seen = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      for (let el = node.parentElement; el && el !== root.parentElement; el = el.parentElement) {
        if (SKIP.has(el.tagName) || el.classList.contains("term") || el.classList.contains("opt")) return NodeFilter.FILTER_REJECT;
      }
      return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const inCode = !!node.parentElement.closest("code");
    const re = inCode ? G.code : G.prose;
    if (!re) continue;
    const text = node.nodeValue;
    let last = 0, frag = null;
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      const idx = inCode ? G.byCode.get(m[1]) : G.byWord.get(m[1].toLowerCase());
      if (idx === undefined || seen.has(idx)) continue;
      seen.add(idx);
      frag ||= document.createDocumentFragment();
      frag.append(text.slice(last, m.index));
      const span = document.createElement("span");
      span.className = "term"; span.tabIndex = 0; span.dataset.g = idx;
      span.setAttribute("role", "button"); span.setAttribute("aria-label", `${m[1]}: show definition`);
      span.textContent = m[1];
      frag.append(span);
      last = m.index + m[1].length;
    }
    if (frag) { frag.append(text.slice(last)); node.replaceWith(frag); }
  }
}
const Tip = {
  el: null, cur: null, pinned: false,
  show(term, pin) {
    const g = G.list[+term.dataset.g];
    if (!g) return;
    if (!this.el) {
      this.el = Object.assign(document.createElement("div"), { id: "tip", className: "tip", role: "tooltip" });
      document.body.append(this.el);
      this.el.addEventListener("mouseleave", () => !this.pinned && this.hide());
    }
    this.cur = term; this.pinned = !!pin;
    this.el.innerHTML = `<div class="tip-h"><b>${esc(g.t)}</b><span>${esc(g.cat)}</span></div><p>${g.def}</p>${g.eg ? `<pre class="code"><code>${highlight(g.eg)}</code></pre>` : ""}<a href="#glossary/${encodeURIComponent(g.t)}">All terms</a>`;
    this.el.hidden = false;
    term.setAttribute("aria-describedby", "tip");
    const r = term.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
    this.el.style.width = w + "px";
    const left = Math.max(12, Math.min(r.left + window.scrollX, window.scrollX + innerWidth - w - 12));
    this.el.style.left = left + "px";
    const h = this.el.offsetHeight, below = r.bottom + 8, above = r.top - h - 8;
    this.el.style.top = (below + h < innerHeight || above < 0 ? below : above) + window.scrollY + "px";
  },
  hide() { if (this.el) this.el.hidden = true; this.cur?.removeAttribute("aria-describedby"); this.cur = null; this.pinned = false; },
};
document.addEventListener("mouseover", (e) => {
  const t = e.target.closest?.(".term");
  if (t && !Tip.pinned) Tip.show(t);
  else if (!t && !Tip.pinned && Tip.cur && !e.target.closest?.("#tip")) Tip.hide();
});
document.addEventListener("click", (e) => {
  const t = e.target.closest?.(".term");
  if (t) { e.preventDefault(); if (Tip.cur === t && Tip.pinned) Tip.hide(); else Tip.show(t, true); return; }
  if (!e.target.closest?.("#tip")) Tip.hide();
});
document.addEventListener("focusin", (e) => { if (e.target.classList?.contains("term")) Tip.show(e.target); });
document.addEventListener("focusout", (e) => { if (e.target.classList?.contains("term") && !Tip.pinned) Tip.hide(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && Tip.cur) { Tip.cur.focus?.(); Tip.hide(); }
  if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("term")) { e.preventDefault(); Tip.show(e.target, true); }
});
addEventListener("scroll", () => { if (Tip.cur) { if (Tip.cur.isConnected) Tip.show(Tip.cur, Tip.pinned); else Tip.hide(); } }, { passive: true, capture: true });

function viewGlossary(focus) {
  const cats = [...new Set(G.list.map((g) => g.cat))];
  const sorted = (list) => [...list].sort((a, b) => a.t.localeCompare(b.t, undefined, { sensitivity: "base" }));
  return `<section class="band"><h1>Glossary</h1><p class="muted" style="max-width:64ch">${G.list.length} Python terms in plain English. In lessons, terms with a dotted underline show their definition when you hover over or tap them.</p>
    <input type="search" id="gq" placeholder="Search terms, like tuple or decorator" aria-label="Search the glossary" value="${esc(focus || "")}" autocomplete="off">
    <div class="row" style="margin:12px 0 0;gap:6px">${cats.map((c) => `<a class="btn ghost sm" href="#glossary" data-cat="${esc(c)}">${esc(c)}</a>`).join("")}</div>
    <p class="muted small" id="gcount" style="margin:12px 0 0"></p>
    <div id="glist">${cats.map((c) => `<section class="gcat" data-cat="${esc(c)}"><h2>${esc(c)}</h2><dl>${sorted(G.list.filter((g) => g.cat === c)).map((g) => `<div class="gterm" id="g-${esc(g.t.replace(/\W+/g, "-"))}" data-q="${esc((g.t + " " + g.match.join(" ") + " " + g.code.join(" ")).toLowerCase())}"><dt>${esc(g.t)}</dt><dd>${g.def}${g.eg ? `<pre class="code" data-lang="python"><code>${esc(g.eg)}</code></pre>` : ""}</dd></div>`).join("")}</dl></section>`).join("")}</div></section>`;
}
function bindGlossary(focus) {
  const q = $("#gq");
  for (const pre of $$("#glist pre.code code")) pre.innerHTML = highlight(pre.textContent);
  const filter = () => {
    const v = q.value.trim().toLowerCase();
    let n = 0;
    for (const el of $$(".gterm")) { const hit = !v || el.dataset.q.includes(v); el.hidden = !hit; n += hit; }
    for (const sec of $$(".gcat")) sec.hidden = !$$(".gterm", sec).some((el) => !el.hidden);
    $("#gcount").textContent = v ? `${n} matching term${n === 1 ? "" : "s"}` : "";
  };
  q.addEventListener("input", filter);
  $$("[data-cat]", $("#view")).forEach((a) => a.tagName === "A" && a.addEventListener("click", (e) => {
    e.preventDefault(); q.value = ""; filter();
    $(`.gcat[data-cat="${CSS.escape(a.dataset.cat)}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  filter();
  if (focus) {
    const el = document.getElementById("g-" + focus.replace(/\W+/g, "-"));
    if (el) { q.value = ""; filter(); el.classList.add("flash"); setTimeout(() => el.scrollIntoView({ block: "center" }), 50); }
  }
}
function todayPick() {
  const k = dayKey();
  if (S.today.date !== k || !BY[S.today.id]) {
    const next = firstOpen();
    S.today = { date: k, id: next ? next.id : "" };
    save();
  }
  return BY[S.today.id] || null;
}
function dueRepeats() {
  const k = dayKey();
  return C.challenges.filter((c) => c.kind !== "read" && P(c.id).done && P(c.id).due && P(c.id).due <= k)
    .sort((a, b) => P(a.id).due.localeCompare(P(b.id).due));
}
function streaks() {
  const days = Object.keys(S.days).filter((k) => S.days[k].count > 0).sort();
  const set = new Set(days);
  let cur = 0, k = set.has(dayKey()) ? dayKey() : addDays(dayKey(), -1);
  while (set.has(k)) { cur++; k = addDays(k, -1); }
  let best = 0, run = 0, prev = "";
  for (const d of days) { run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { cur, best };
}

/* ---------------------------------------------------------------- python engine */
const Py = {
  worker: null, seq: 0, pending: new Map(), ready: false, status: "", version: "", fatal: "",
  start() {
    if (this.worker) return;
    this.ready = false;
    try { this.worker = new Worker("worker.js", { type: "module" }); }
    catch (e) { this.fatal = "This browser can't run module workers. Try an up-to-date Chrome, Edge, Firefox or Safari."; return; }
    this.worker.onmessage = ({ data }) => {
      if (data.type === "status") { this.status = data.text; refreshEngineStatus(); return; }
      if (data.type === "ready") { this.ready = true; this.version = data.version; this.status = ""; refreshEngineStatus(); return; }
      if (data.type === "fatal") { this.fatal = data.text; refreshEngineStatus(); for (const p of this.pending.values()) p.reject(new Error(data.text)); this.pending.clear(); return; }
      const p = this.pending.get(data.id);
      if (!p) return;
      this.pending.delete(data.id); clearTimeout(p.timer);
      data.ok ? p.resolve(data.result) : p.reject(new Error(data.error));
    };
    this.worker.onerror = (e) => { this.fatal = e.message || "Python worker failed to start."; refreshEngineStatus(); };
  },
  restart() {
    this.worker?.terminate(); this.worker = null;
    for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(Object.assign(new Error("timeout"), { timeout: true })); }
    this.pending.clear(); this.start();
  },
  call(op, payload, timeout) {
    this.start();
    if (!this.worker) return Promise.reject(new Error(this.fatal || "Python isn't available."));
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      // The clock only starts once Python has loaded, so a slow first load isn't a "timeout".
      const arm = () => setTimeout(() => this.restart(), timeout);
      const entry = { resolve, reject, timer: this.ready ? arm() : 0 };
      if (!this.ready) {
        const wait = setInterval(() => { if (this.ready && this.pending.has(id)) { clearInterval(wait); entry.timer = arm(); } else if (!this.pending.has(id)) clearInterval(wait); }, 200);
      }
      this.pending.set(id, entry);
      this.worker.postMessage({ id, op, ...payload });
    });
  },
};
function refreshEngineStatus() {
  for (const el of $$("[data-engine]")) {
    el.textContent = Py.fatal ? `Python couldn't load: ${Py.fatal}` : Py.status || (Py.ready ? "" : "Loading Python…");
    el.classList.toggle("err", !!Py.fatal);
  }
}

/* ---------------------------------------------------------------- highlighting */
const KW = "and|as|assert|async|await|break|case|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|match|nonlocal|not|or|pass|raise|return|try|while|with|yield|True|False|None";
const BI = "print|len|range|enumerate|zip|sorted|sum|min|max|abs|int|float|str|list|dict|set|tuple|bool|isinstance|issubclass|type|open|input|map|filter|any|all|round|super|iter|next|repr|reversed|divmod|hasattr|getattr|setattr|self|cls|object";
const TOKEN = new RegExp([
  /(#[^\n]*)/.source,
  /((?:\b[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))/.source,
  /(@[A-Za-z_][\w.]*)/.source,
  /\b(0[xXoObB][\da-fA-F_]+|\d[\d_]*\.?[\d_]*(?:[eE][+-]?\d+)?j?)\b/.source,
  /\b(def|class)(\s+)([A-Za-z_]\w*)/.source,
  `\\b(${KW})\\b`,
  `\\b(${BI})\\b`,
].join("|"), "g");
function highlight(code) {
  let out = "", last = 0;
  for (const m of code.matchAll(TOKEN)) {
    out += esc(code.slice(last, m.index));
    if (m[1]) out += `<span class="tk-c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="tk-s">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="tk-d">${esc(m[3])}</span>`;
    else if (m[4]) out += `<span class="tk-n">${esc(m[4])}</span>`;
    else if (m[5]) out += `<span class="tk-k">${m[5]}</span>${m[6]}<span class="tk-f">${esc(m[7])}</span>`;
    else if (m[8]) out += `<span class="tk-k">${m[8]}</span>`;
    else if (m[9]) out += `<span class="tk-b">${m[9]}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}

/* ---------------------------------------------------------------- editor */
function makeEditor(host, { value = "", onChange, onRun, onCheck, label = "Python code", minHeight = 260 } = {}) {
  host.innerHTML = `<div class="editor" style="--fs:${S.settings.fontSize}px"><div class="gutter" aria-hidden="true"></div><div class="area"><pre aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(label)}"></textarea></div></div>
  <div class="keys" aria-label="Code keys">${["⇥", "⇤", ":", "(", ")", "[", "]", "{", "}", '"', "'", "=", "_", "#", ".", ",", "+", "-", "*", "<", ">"].map((k) => `<button type="button" data-k="${esc(k)}">${esc(k)}</button>`).join("")}</div>`;
  const ta = $("textarea", host), code = $("pre code", host), pre = $("pre", host), gutter = $(".gutter", host);
  let errLine = 0;
  ta.value = value;
  function paint() {
    code.innerHTML = highlight(ta.value) + "\n";
    const n = ta.value.split("\n").length;
    gutter.innerHTML = Array.from({ length: n }, (_, i) => (i + 1 === errLine ? `<b>${i + 1}</b>` : i + 1)).join("\n");
    ta.style.height = "auto"; ta.style.width = "100%";
    ta.style.height = Math.max(minHeight, ta.scrollHeight) + "px";
    if (ta.scrollWidth > ta.clientWidth) ta.style.width = ta.scrollWidth + 2 + "px";
  }
  function reveal() {
    // keep the caret visible inside the scrolling editor box
    const box = $(".editor", host), line = ta.value.slice(0, ta.selectionStart).split("\n").length;
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22, y = 12 + (line - 1) * lh;
    if (y < box.scrollTop) box.scrollTop = y - lh;
    else if (y + lh * 2 > box.scrollTop + box.clientHeight) box.scrollTop = y + lh * 2 - box.clientHeight;
  }
  function insert(text, selStart, selEnd) {
    ta.focus();
    if (selStart !== undefined) ta.setSelectionRange(selStart, selEnd);
    if (!document.execCommand || !document.execCommand("insertText", false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
      ta.dispatchEvent(new Event("input"));
    }
  }
  function lineBounds() {
    const v = ta.value, a = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
    let b = v.indexOf("\n", Math.max(ta.selectionEnd - (ta.selectionEnd > ta.selectionStart && v[ta.selectionEnd - 1] === "\n" ? 1 : 0), a));
    if (b < 0) b = v.length;
    return [a, b];
  }
  function indentLines(dedent) {
    const [a, b] = lineBounds();
    const block = ta.value.slice(a, b);
    const next = block.split("\n").map((l) => (dedent ? l.replace(/^ {1,4}/, "") : "    " + l)).join("\n");
    insert(next, a, b);
    ta.setSelectionRange(a, a + next.length);
  }
  function toggleComment() {
    const [a, b] = lineBounds();
    const lines = ta.value.slice(a, b).split("\n");
    const all = lines.filter((l) => l.trim()).every((l) => /^\s*#/.test(l));
    const next = lines.map((l) => (!l.trim() ? l : all ? l.replace(/^(\s*)# ?/, "$1") : l.replace(/^(\s*)/, "$1# "))).join("\n");
    insert(next, a, b);
    ta.setSelectionRange(a, a + next.length);
  }
  ta.addEventListener("input", () => { errLine = 0; paint(); reveal(); onChange?.(ta.value); });
  ta.addEventListener("keyup", (e) => { if (e.key.startsWith("Arrow") || e.key === "PageUp" || e.key === "PageDown") reveal(); });
  ta.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === "Enter") { e.preventDefault(); (e.shiftKey ? onCheck : onRun)?.(); return; }
    if (mod && e.key === "/") { e.preventDefault(); toggleComment(); return; }
    if (e.key === "Escape") { ta.blur(); return; }
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey || ta.selectionStart !== ta.selectionEnd && ta.value.slice(ta.selectionStart, ta.selectionEnd).includes("\n")) indentLines(e.shiftKey);
      else insert("    ");
      return;
    }
    if (e.key === "Enter" && !mod && !e.altKey) {
      e.preventDefault();
      const before = ta.value.slice(0, ta.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      let indent = line.match(/^\s*/)[0];
      if (/:\s*(#.*)?$/.test(line)) indent += "    ";
      else if (/^\s*(return|pass|break|continue|raise)\b/.test(line)) indent = indent.slice(0, Math.max(0, indent.length - 4));
      insert("\n" + indent);
      return;
    }
    if (e.key === "Backspace" && ta.selectionStart === ta.selectionEnd) {
      const before = ta.value.slice(0, ta.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      if (line.length && /^ +$/.test(line)) {
        e.preventDefault();
        const cut = line.length % 4 || 4;
        insert("", ta.selectionStart - cut, ta.selectionStart);
      }
    }
  });
  $(".keys", host).addEventListener("click", (e) => {
    const k = e.target.closest("button")?.dataset.k;
    if (!k) return;
    if (k === "⇥") insert("    ");
    else if (k === "⇤") indentLines(true);
    else insert(k);
  });
  paint();
  return {
    get: () => ta.value,
    set(v) { ta.value = v; errLine = 0; paint(); onChange?.(v); },
    mark(line) { errLine = line || 0; paint(); },
    focus: () => ta.focus(),
    repaint: paint,
  };
}

/* ---------------------------------------------------------------- small UI helpers */
function toast(msg, ms = 2600) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), ms);
}
const pips = (n) => `<span class="pips" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
const levelTag = (n) => `<span class="level" title="${esc(LEVELS[n - 1][1])}">${pips(n)} Level ${n} · ${LEVELS[n - 1][0]}</span>`;
const kindTag = (k) => `<span class="kind ${k}">${{ read: "Read", practice: "Practice", build: "Build" }[k]}</span>`;
const chips = (list) => `<ul class="chips">${list.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
function htmlToText(html) { const d = document.createElement("div"); d.innerHTML = html; return d.innerText || d.textContent || ""; }
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall back below */ }
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.append(ta); ta.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  ta.remove(); return ok;
}
async function saveFile(name, text, mime) {
  const T = window.__TAURI__;
  if (ENV.desktop && T?.dialog && T?.fs) {
    try {
      const path = await T.dialog.save({ defaultPath: name });
      if (path) { await T.fs.writeTextFile(path, text); toast(`Saved ${name}`); }
      return;
    } catch (e) { toast("Couldn't save the file."); return; }
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function openLink(url) {
  const op = window.__TAURI__?.opener;
  if (ENV.desktop && op?.openUrl) op.openUrl(url); else window.open(url, "_blank", "noopener");
}
function mdLite(text) {
  const parts = String(text).split(/```[\w-]*\n?/);
  return parts.map((p, i) => (i % 2 ? `<pre class="code"><code>${highlight(p.replace(/\n$/, ""))}</code></pre>` :
    esc(p).replace(/`([^`\n]+)`/g, "<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
      .split(/\n{2,}/).map((b) => b.trim() ? (/^\s*[-*] /m.test(b) ? `<ul>${b.split(/\n/).map((l) => `<li>${l.replace(/^\s*[-*] /, "")}</li>`).join("")}</ul>` : `<p>${b.replace(/\n/g, "<br>")}</p>`) : "").join(""))).join("");
}
function enhanceCode(root) {
  for (const pre of $$("pre.code", root)) {
    const codeEl = $("code", pre);
    const raw = codeEl.textContent;
    if (pre.dataset.lang !== "python" && pre.dataset.lang !== "py") continue;
    codeEl.innerHTML = highlight(raw);
    const btn = Object.assign(document.createElement("button"), { className: "btn ghost sm try", type: "button", textContent: "Try it" });
    btn.addEventListener("click", () => openTryIt(pre, raw));
    pre.prepend(btn);
  }
}
/* Turn an example into a small editor you can change and run. */
function openTryIt(pre, raw) {
  const box = Object.assign(document.createElement("div"), { className: "tryit" });
  box.innerHTML = `<div class="tryit-head"><b>Try it</b><span class="muted small">Change anything, then Run (<kbd>Ctrl</kbd>+<kbd>Enter</kbd>).</span></div>
    <div class="tryit-ed"></div>
    <div class="toolbar"><button class="btn sm" type="button" data-a="run">Run ▶</button><button class="btn ghost sm" type="button" data-a="reset">Reset</button><button class="btn ghost sm" type="button" data-a="play">Open in Playground</button><span class="sp"></span><button class="btn ghost sm" type="button" data-a="close">Close</button></div>
    <div class="out"><div class="out-body"><pre class="term"></pre></div></div>`;
  pre.replaceWith(box);
  const term = $("pre.term", box);
  const go = async () => {
    term.innerHTML = `<span class="muted">${Py.ready ? "Running…" : "Loading Python… (first time only)"}</span>`;
    try {
      const r = await Py.call("run", { code: ed.get(), stdin: "" }, RUN_TIMEOUT);
      term.innerHTML = esc(r.stdout) + (r.error ? `<span class="err">${esc(r.error.text)}${r.error.line ? ` (line ${r.error.line})` : ""}</span>` : "") +
        (!r.stdout && !r.error ? `<span class="muted">(Nothing was printed. Wrap a value in print(...) to see it.)</span>` : "");
      ed.mark(r.error?.line);
    } catch (e) { term.innerHTML = `<span class="err">${esc(e.timeout ? "Stopped after 10 seconds. Is there an infinite loop?" : e.message)}</span>`; }
  };
  const ed = makeEditor($(".tryit-ed", box), { value: raw, onRun: go, label: "Example code", minHeight: 0 });
  box.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "run") go();
    else if (a === "reset") { ed.set(raw); go(); }
    else if (a === "play") { S.play.code = ed.get() + "\n"; save(); location.hash = "#play"; }
    else if (a === "close") { box.replaceWith(pre); }
  });
  go();
  ed.focus();
}

/* ---------------------------------------------------------------- timer */
const Timer = {
  id: "", last: 0, tick: 0, paused: false, idle: false, lastInput: 0,
  start(id) {
    this.stop();
    this.id = id; this.paused = false; this.idle = false; this.last = performance.now(); this.lastInput = Date.now();
    this.tick = setInterval(() => this.step(), 1000);
    this.paint();
  },
  step() {
    const now = performance.now(), cur = P(this.id).cur;
    if (!cur) return this.stop();
    const idleFor = (Date.now() - this.lastInput) / 60000;
    if (!this.idle && S.settings.idleMin && idleFor >= S.settings.idleMin) { this.idle = true; }
    if (!this.paused && !this.idle && !document.hidden) cur.ms += now - this.last;
    this.last = now;
    if (Math.round(cur.ms / 1000) % 10 === 0) save();
    this.paint();
  },
  poke() { this.lastInput = Date.now(); if (this.idle) { this.idle = false; this.last = performance.now(); this.paint(); } },
  toggle() { this.paused = !this.paused; this.last = performance.now(); this.paint(); },
  stop() { clearInterval(this.tick); this.tick = 0; if (this.id) save(); this.id = ""; },
  paint() {
    const el = $("#timer"); if (!el) return;
    const cur = P(this.id).cur;
    const stopped = this.paused || this.idle || document.hidden;
    el.className = "timer " + (stopped ? "paused" : "running");
    $("b", el).textContent = fmtTime(cur ? cur.ms : 0);
    $("small", el).textContent = this.paused ? "paused" : this.idle ? "idle, type to resume" : "";
    el.setAttribute("aria-label", `Time on this attempt ${fmtTime(cur ? cur.ms : 0)}${stopped ? ", paused" : ""}`);
  },
};
for (const ev of ["keydown", "pointerdown", "wheel", "touchstart"]) addEventListener(ev, () => Timer.id && Timer.poke(), { passive: true });
document.addEventListener("visibilitychange", () => { Timer.last = performance.now(); Timer.paint(); if (document.hidden) save(true); else checkReminder(); });

/* ---------------------------------------------------------------- views: today */
const SPARKS = `<svg class="sparks" viewBox="0 0 200 200" aria-hidden="true"><g fill="currentColor"><path d="M20 120h120c0 20-18 32-40 34v14h20l12 24H48l12-24h20v-14c-30-3-54-16-60-34z"/><path d="M140 120h30c0 14-10 22-30 22z" opacity=".6"/></g><g fill="var(--spark)"><circle cx="120" cy="70" r="8"/><circle cx="150" cy="86" r="5"/><circle cx="104" cy="44" r="4"/><circle cx="160" cy="52" r="3"/><circle cx="132" cy="30" r="2.5"/></g></svg>`;
const FLAME = (lit) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4c2 7 12 11 12 23a12 12 0 0 1-24 0c0-5 2-8 5-10 0 5 2 7 5 7 0-7-3-13 2-20z" fill="${lit ? "var(--spark)" : "var(--bg3)"}"/><path d="M24 26c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 2 2 0-3-1-5 1-7z" fill="${lit ? "#ff8a1f" : "var(--line)"}"/></svg>`;

function viewToday() {
  const pick = todayPick(), k = dayKey(), did = doneToday(), st = streaks(), reps = dueRepeats();
  const total = C.challenges.length, done = C.challenges.filter((c) => P(c.id).done).length;
  const hour = new Date().getHours();
  const greet = hour < 5 ? "Burning the midnight oil" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  let hero;
  if (!pick) {
    hero = `<div class="anvil">${SPARKS}<span class="eyebrow">Path complete</span><h2>You've forged all ${total} challenges</h2><p>Keep the edge sharp with timed repeats, or build something of your own in the Playground.</p><div class="actions"><a class="btn" href="#play">Open Playground</a><a class="btn ghost" href="#progress">See your progress</a></div></div>`;
  } else {
    const pickDone = P(pick.id).done, next = firstOpen();
    const cur = P(pick.id).cur;
    hero = `<div class="anvil ${pickDone ? "done" : ""}">${SPARKS}
      <span class="eyebrow">${pickDone ? "Today's challenge: done" : `Today's challenge · #${pick.order} of ${total}`}</span>
      <div class="row">${kindTag(pick.kind)}${levelTag(pick.level)}</div>
      <h2>${esc(pick.title)}</h2>
      <p>${esc(pick.summary)}</p>
      ${chips(pick.skills)}
      <div class="actions">${pickDone
        ? (next ? `<a class="btn" href="#c/${next.id}">Keep going: ${esc(next.title)}</a>` : "") + `<a class="btn ghost" href="#c/${pick.id}">Review it</a>`
        : `<a class="btn" href="#c/${pick.id}">${cur && cur.ms > 2000 ? `Continue (${fmtTime(cur.ms)} so far)` : "Start"}</a><a class="btn ghost" href="#path">See the path</a>`}</div></div>`;
  }
  const heat = heatGrid();
  const phases = C.phases.map((ph) => {
    const list = C.challenges.filter((c) => c.phase === ph.id), d = list.filter((c) => P(c.id).done).length;
    return `<div><div class="lbl"><span>${esc(ph.title)}</span><span class="muted">${d}/${list.length}</span></div><div class="bar"><i style="width:${(100 * d / list.length).toFixed(1)}%"></i></div></div>`;
  }).join("");
  const repHtml = reps.length ? reps.slice(0, 3).map((c) => {
    const p = P(c.id), lastMs = p.attempts.at(-1)?.ms;
    return `<div class="repeat"><div><b>${esc(c.title)}</b><div class="muted small">Level ${c.level} · last time ${lastMs ? fmtTime(lastMs) : "n/a"} · due ${daysBetween(p.due, k) ? fmtDay(p.due) : "today"}</div></div><a class="btn sm" href="#r/${c.id}">Repeat</a></div>`;
  }).join("") + (reps.length > 3 ? `<p class="muted small" style="margin:8px 0 0">+${reps.length - 3} more due</p>` : "")
    : `<p class="muted small" style="margin:0">Practice and build challenges come back here a few days after you finish them (then 7, 21, 60 days). Each repeat is timed so you can see yourself get faster.</p>`;
  return `<section class="band">
    <div class="hello"><div><p class="muted" style="margin:0 0 4px">${esc(greet)} · ${parseDay(k).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p><h1>${did ? "Today's heat is in." : "Time to strike."}</h1></div><p class="muted" style="margin:0">${done} of ${total} forged</p></div>
    <div class="today">
      <div class="main">${hero}<div class="card phasebar"><h3 style="margin:0">Your path</h3>${phases}</div></div>
      <div class="side">
        <div class="card"><div class="streak">${FLAME(did)}<div><b>${st.cur}</b> day${st.cur === 1 ? "" : "s"} streak<div class="muted small">${did ? "Done for today." : st.cur ? "Finish one challenge today to keep it." : "Finish one challenge to start a streak."} Best: ${st.best}</div></div></div>${heat}</div>
        <div class="card"><h3>Due for a repeat</h3>${repHtml}</div>
      </div>
    </div></section>`;
}
function heatGrid() {
  const k = dayKey(), today = parseDay(k), dow = (today.getDay() + 6) % 7; // Monday = 0
  const start = addDays(k, -(11 * 7 + dow));
  let cells = "";
  for (let i = 0; i < 84; i++) {
    const d = addDays(start, i);
    if (d > k) { cells += `<i style="visibility:hidden"></i>`; continue; }
    const n = S.days[d]?.count || 0;
    cells += `<i class="${n ? "l" + Math.min(n, 3) : ""}${d === k ? " today" : ""}" title="${fmtDay(d)}: ${n} completed"></i>`;
  }
  return `<div class="heat" aria-label="Activity over the last 12 weeks">${cells}</div>`;
}

/* ---------------------------------------------------------------- views: path */
function legendHtml() {
  return `<details class="card" ${S.seenLegend ? "" : "open"} id="legend"><summary>What the levels mean</summary>
    <div class="legend">${LEVELS.map(([name, text], i) => `<div>${pips(i + 1)}<b>${i + 1} · ${name}</b><p>${esc(text)}</p></div>`).join("")}</div>
    <p class="muted small" style="margin:12px 0 0">There's no time limit. The level is how much you put together yourself, not how long it takes. A timer runs while you work so later repeats can show how much faster you've become.</p></details>`;
}
function viewPath() {
  const next = firstOpen();
  const body = C.phases.map((ph) => {
    const list = C.challenges.filter((c) => c.phase === ph.id);
    const d = list.filter((c) => P(c.id).done).length;
    return `<section class="phase"><div class="phase-head"><h2>${esc(ph.title)}</h2><p class="muted">${d}/${list.length} · ${esc(ph.blurb)}</p></div>
      ${list.map((c) => {
        const p = P(c.id), best = p.attempts.length ? Math.min(...p.attempts.map((a) => a.ms)) : 0;
        const right = p.done ? `<span class="tick">✓</span> ${best ? "best " + fmtTime(best) : ""}${p.due ? `<div class="small">repeat ${p.due <= dayKey() ? "due now" : fmtDay(p.due)}</div>` : ""}` : p.cur?.ms > 2000 ? `in progress · ${fmtTime(p.cur.ms)}` : "";
        return `<a class="ch ${p.done ? "done" : next && next.id === c.id ? "next" : ""}" href="#c/${c.id}"><span class="n">${p.done ? "✓" : c.order}</span>
          <div><div class="t">${esc(c.title)}</div><div class="meta">${kindTag(c.kind)}${levelTag(c.level)}<span>${esc(c.skills.slice(0, 4).join(" · "))}</span></div></div>
          <div class="right">${right}</div></a>`;
      }).join("")}</section>`;
  }).join("");
  return `<section class="band"><h1>The path</h1><p class="muted" style="max-width:64ch">${C.challenges.length} challenges in four stages. Today's pick is always the next unfinished one, but you can open any challenge whenever you like.</p>${legendHtml()}${body}</section>`;
}

/* ---------------------------------------------------------------- views: challenge */
let CV = null; // current challenge view state
function viewChallenge(id, repeat) {
  const c = BY[id];
  if (!c) return `<section class="band"><h1>Not found</h1><p><a href="#path">Back to the path</a></p></section>`;
  const p = P(id);
  if (repeat && c.kind === "read") repeat = false;
  const timed = repeat || !p.done;
  if (timed && (!p.cur || !!p.cur.repeat !== !!repeat)) p.cur = { ms: 0, hints: 0, revealed: false, repeat: !!repeat, misses: 0, started: dayKey() };
  if (repeat && p.rdraft == null) p.rdraft = c.starter || "";
  save();
  CV = { c, repeat, timed, editor: null, scratch: null, last: null, review: null, tab: "out", won: false };
  const pane = matchMedia("(max-width: 960px)").matches ? "learn" : "both";
  const left = `<div class="lesson">${c.lesson || ""}</div>
    ${c.kind === "read" ? "" : `<div class="task lesson"><h2>${c.kind === "build" ? "The build" : "Your task"}</h2>${c.task}</div>
    ${c.toolbox ? `<div class="toolbox lesson"><h2>Toolbox</h2><p class="muted small">New things this task uses, explained. Press Try it on any example to run it.</p>${c.toolbox}</div>` : ""}
    <div class="hints card" style="margin-top:16px"><h3 style="margin:0 0 4px">Hints</h3><p class="muted small" style="margin:0" id="hintNote"></p><div id="hintList"></div></div>
    <details class="card" style="margin-top:12px"><summary>Read the tests (${c.test_count})</summary><pre class="code" data-lang="python"><code>${esc(c.tests)}</code></pre></details>
    <div class="card" style="margin-top:12px" id="solBox"></div>`}`;
  const right = c.kind === "read" ? `<div id="quiz"></div><div class="card"><h3>Scratchpad</h3><p class="muted small">Try anything from the lesson. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> runs it.</p><div id="scratch"></div><div class="toolbar" style="margin-top:10px"><button class="btn" id="runScratch" type="button">Run ▶</button><span class="muted small" data-engine></span></div><div class="out" style="margin-top:10px"><div class="out-body"><pre class="term" id="scratchOut"></pre></div></div></div>`
    : `<div id="won"></div><div id="ed"></div>
      <div class="toolbar"><button class="btn" id="runBtn" type="button" title="Ctrl+Enter">Run ▶</button><button class="btn ok" id="checkBtn" type="button" title="Ctrl+Shift+Enter">Check ✓</button><button class="btn ghost" id="reviewBtn" type="button">Review</button><span class="sp"></span><button class="btn ghost sm" id="resetBtn" type="button">Reset</button></div>
      <div id="resetConfirm"></div>
      <form class="callbox" id="callForm" autocomplete="off"><label for="callIn"><b>Try a call</b> <span class="muted small">run one of your functions and see what it returns</span></label>
        <div class="callrow"><span class="prompt">&gt;&gt;&gt;</span><input id="callIn" type="text" spellcheck="false" autocapitalize="off"><button class="btn sm" type="submit">Call</button></div></form>
      <details class="stdin"><summary class="small">Input for <code>input()</code> (one line per call)</summary><textarea class="plain" id="stdin" spellcheck="false"></textarea></details>
      <div class="out"><div class="out-tabs" role="group" aria-label="Results"><button type="button" data-tab="out">Output</button><button type="button" data-tab="tests">Tests</button><button type="button" data-tab="review">Review</button></div><div class="out-body" id="outBody" aria-live="polite"></div></div>`;
  return `<div class="cv"><div class="chead"><a class="btn ghost sm" href="#path" aria-label="Back to the path">←</a>${kindTag(c.kind)}<div class="grow"><h1>${esc(c.title)}</h1><div class="row small" style="margin-top:4px">${levelTag(c.level)}${chips(c.skills)}</div></div>
    ${timed ? `<button class="timer" id="timer" type="button" title="Pause or resume the timer"><i></i><b>0:00</b><small class="muted"></small></button>` : `<span class="muted small">${p.done ? "Completed: practice freely (untimed). " : ""}${c.kind !== "read" && p.done ? `<a href="#r/${c.id}">Start a timed repeat</a>` : ""}</span>`}
    ${repeat ? `<span class="kind build">Repeat #${p.reps + 1}</span>` : ""}</div>
    <div class="seg" role="group" aria-label="Show"><button type="button" data-pane="learn" aria-pressed="${pane !== "code"}">${c.kind === "read" ? "Read" : "Learn"}</button><button type="button" data-pane="code" aria-pressed="false">${c.kind === "read" ? "Quiz" : "Code"}</button></div>
    <div class="split" data-pane="${pane}"><div class="left">${left}</div><div class="right">${right}</div></div></div>`;
}
function bindChallenge() {
  const { c, repeat, timed } = CV, p = P(c.id), view = $("#view");
  enhanceCode(view);
  $$(".left .lesson", view).forEach(gloss);
  $$(".seg button", view).forEach((b) => b.addEventListener("click", () => {
    $(".split", view).dataset.pane = b.dataset.pane;
    $$(".seg button", view).forEach((x) => x.setAttribute("aria-pressed", x === b));
    window.scrollTo({ top: 0 });
  }));
  if (timed) { Timer.start(c.id); $("#timer").addEventListener("click", () => Timer.toggle()); }
  Py.start(); refreshEngineStatus();
  if (c.kind === "read") return bindRead();
  const draftKey = repeat ? "rdraft" : "draft";
  CV.editor = makeEditor($("#ed"), {
    value: p[draftKey] ?? c.starter, label: `Code for ${c.title}`,
    onChange: (v) => { p[draftKey] = v; save(); }, onRun: run, onCheck: check,
  });
  $("#stdin").value = p.stdin || "";
  $("#stdin").addEventListener("input", (e) => { p.stdin = e.target.value; save(); });
  $("#runBtn").addEventListener("click", run);
  const example = exampleCall(c);
  $("#callIn").placeholder = example;
  CV.calls = [];
  CV.callHist = []; CV.callPos = 0;
  $("#callForm").addEventListener("submit", (e) => { e.preventDefault(); tryCall(); });
  $("#callIn").addEventListener("keydown", (e) => {
    if (e.key === "Tab" && !e.target.value) { e.preventDefault(); e.target.value = example; }
    if (e.key === "ArrowUp" && CV.callHist.length) { e.preventDefault(); CV.callPos = Math.max(0, CV.callPos - 1); e.target.value = CV.callHist[CV.callPos]; }
    if (e.key === "ArrowDown" && CV.callHist.length) { e.preventDefault(); CV.callPos = Math.min(CV.callHist.length, CV.callPos + 1); e.target.value = CV.callHist[CV.callPos] || ""; }
  });
  $("#checkBtn").addEventListener("click", check);
  $("#reviewBtn").addEventListener("click", review);
  $("#resetBtn").addEventListener("click", () => {
    $("#resetConfirm").innerHTML = `<div class="confirm"><span>Replace your code with the starter?</span><button class="btn danger sm" type="button" id="yesReset">Reset code</button><button class="btn ghost sm" type="button" id="noReset">Keep mine</button></div>`;
    $("#yesReset").onclick = () => { CV.editor.set(c.starter); $("#resetConfirm").innerHTML = ""; };
    $("#noReset").onclick = () => { $("#resetConfirm").innerHTML = ""; };
  });
  $$(".out-tabs button").forEach((b) => b.addEventListener("click", () => { CV.tab = b.dataset.tab; paintOut(); }));
  paintHints(); paintSolution(); paintOut();
  if (p.done && !repeat) paintWon(p.attempts.at(-1), true);
}
function paintHints() {
  const { c } = CV, p = P(c.id), all = p.done && !CV.repeat;
  const groups = Array.isArray(c.hints[0]?.items) ? c.hints : [{ part: "", items: c.hints }];
  const used = p.cur?.hb || {};
  $("#hintNote").textContent = all ? "All hints shown." : "Stuck? Each hint goes one step further than the last, so take one at a time. Hints are noted with your time.";
  $("#hintList").innerHTML = groups.map((g, gi) => {
    const shown = all ? g.items.length : Math.min(used[gi] || 0, g.items.length);
    return `<div class="hgroup">${groups.length > 1 || g.part ? `<div class="hhead"><b>${g.part ? `<code>${esc(g.part)}</code>` : "Hints"}</b>` : `<div class="hhead"><span></span>`}
      ${shown < g.items.length ? `<button class="btn ghost sm" type="button" data-hg="${gi}">${shown ? "Next hint" : "Show a hint"} (${shown}/${g.items.length})</button>` : ""}</div>
      ${shown ? `<ol>${g.items.slice(0, shown).map((h, i) => `<li><span class="hstep">${["Nudge", "Clue", "Closer", "Almost there", "Last step"][Math.min(i, 4)]}</span> ${h}</li>`).join("")}</ol>` : ""}</div>`;
  }).join("");
  $$("[data-hg]", $("#hintList")).forEach((b) => b.addEventListener("click", () => {
    if (p.cur) { p.cur.hb ||= {}; p.cur.hb[b.dataset.hg] = (p.cur.hb[b.dataset.hg] || 0) + 1; p.cur.hints = (p.cur.hints || 0) + 1; }
    save(); paintHints();
  }));
  gloss($("#hintList"));
}
function paintSolution() {
  const { c } = CV, p = P(c.id), box = $("#solBox");
  const open = CV.won || (p.done && !CV.repeat) || p.cur?.revealed;
  if (open) {
    box.innerHTML = `<h3>Reference solution</h3><pre class="code" data-lang="python"><code>${esc(c.solution)}</code></pre><h3>Why it's written this way</h3><div class="lesson">${c.notes}</div>`;
    enhanceCode(box);
    gloss($(".lesson", box));
    return;
  }
  box.innerHTML = `<div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Reference solution</h3><p class="muted small" style="margin:4px 0 0">Unlocks when you pass. Peeking early is allowed, and it's noted on this attempt.</p></div><button class="btn ghost sm" type="button" id="peek">Show it now</button></div>`;
  $("#peek").onclick = () => {
    box.innerHTML = `<div class="confirm"><span>Reveal the solution for this attempt?</span><button class="btn danger sm" id="peekYes" type="button">Reveal</button><button class="btn ghost sm" id="peekNo" type="button">Keep trying</button></div>`;
    $("#peekYes").onclick = () => { if (p.cur) p.cur.revealed = true; save(); paintSolution(); };
    $("#peekNo").onclick = paintSolution;
  };
}
function setBusy(on, label) {
  for (const id of ["runBtn", "checkBtn", "reviewBtn"]) { const b = $("#" + id); if (b) b.disabled = on; }
  if (on) { CV.tab = label === "Running" ? "out" : label === "Checking" ? "tests" : "review"; paintOut(`${Py.ready ? label + "…" : "Loading Python… (first time only, about 10 MB, then it's cached for offline use)"}`); }
}
async function run() {
  if (!CV?.editor) return;
  setBusy(true, "Running");
  try {
    const r = await Py.call("run", { code: CV.editor.get(), stdin: P(CV.c.id).stdin || "" }, RUN_TIMEOUT);
    CV.last = { ...CV.last, run: r };
    CV.editor.mark(r.error?.line);
  } catch (e) { CV.last = { ...CV.last, run: { stdout: "", error: { text: e.timeout ? "Stopped after 10 seconds. Is there an infinite loop?" : e.message } } }; }
  setBusy(false); CV.tab = "out"; paintOut();
}
/* A sample call from the task text, like initials("grace brewster hopper"). */
function exampleCall(c) {
  const names = c.returns.length ? c.returns : [...(c.starter || "").matchAll(/^def (\w+)\(/gm)].map((m) => m[1]);
  const decode = (h) => { const t = document.createElement("textarea"); t.innerHTML = h; return t.value; };
  const codes = [...(c.task || "").matchAll(/<code>(.*?)<\/code>/g)].map((m) => decode(m[1]).trim());
  for (const name of names) {
    const hit = codes.find((t) => t.startsWith(name + "(") && t.endsWith(")") && /["'\d\[]/.test(t));
    if (hit) return hit;
  }
  return names[0] ? `${names[0]}(...)` : "";
}
async function tryCall() {
  const input = $("#callIn"), expr = input.value.trim() || input.placeholder;
  if (!expr || expr.endsWith("(...)")) { input.focus(); return; }
  CV.callHist.push(expr); CV.callPos = CV.callHist.length; input.value = "";
  CV.calls.push({ expr, pending: true });
  CV.tab = "out"; paintOut();
  const entry = CV.calls.at(-1);
  try {
    const r = await Py.call("call", { code: CV.editor.get(), expr, stdin: P(CV.c.id).stdin || "" }, RUN_TIMEOUT);
    Object.assign(entry, { pending: false, ...r });
    CV.editor.mark(r.error?.line);
  } catch (e) { Object.assign(entry, { pending: false, error: { text: e.timeout ? "Stopped after 10 seconds. Is there an infinite loop?" : e.message } }); }
  paintOut();
  input.focus();
}
async function check() {
  if (!CV?.editor) return;
  const { c } = CV, code = CV.editor.get();
  setBusy(true, "Checking");
  let r;
  try { r = await Py.call("test", { code, tests: c.tests }, TEST_TIMEOUT); }
  catch (e) { r = { error: { text: e.timeout ? "Stopped after 20 seconds. Is there an infinite loop or a very slow function?" : e.message }, tests: [], passed: 0, total: c.test_count }; }
  CV.last = { ...CV.last, test: r };
  CV.editor.mark(r.error?.line);
  setBusy(false); CV.tab = "tests"; paintOut();
  if (!r.error && r.total && r.passed === r.total) {
    try { CV.review = await Py.call("review", { code, returns: c.returns }, RUN_TIMEOUT); } catch (e) { CV.review = null; }
    complete();
  }
}
async function review() {
  if (!CV?.editor) return;
  setBusy(true, "Reviewing");
  try { CV.review = await Py.call("review", { code: CV.editor.get(), returns: CV.c.returns }, RUN_TIMEOUT); }
  catch (e) { CV.review = [{ level: "warn", line: null, msg: e.message }]; }
  setBusy(false); CV.tab = "review"; paintOut();
}
function paintOut(loading) {
  $$(".out-tabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === CV.tab));
  const body = $("#outBody");
  if (!body) return;
  if (loading) { body.innerHTML = `<p class="muted">${esc(loading)}</p><p class="muted small" data-engine></p>`; refreshEngineStatus(); return; }
  const L = CV.last || {};
  if (CV.tab === "out") {
    const r = L.run, example = exampleCall(CV.c);
    const runHtml = !r ? "" : (r.stdout || r.error)
      ? `<pre class="term">${esc(r.stdout)}${r.error ? `<span class="err">${esc(r.error.text)}${r.error.line ? ` (line ${r.error.line})` : ""}</span>` : ""}</pre>`
      : `<div class="explain"><p><b>Your code ran without errors, but it didn't print anything.</b></p>
         <p>That's normal here: <code>def</code> only <em>teaches</em> Python a function. Nothing inside it runs until something <em>calls</em> it, and a returned value is only shown if you print it.</p>
         <p>To see your function work, use <b>Try a call</b> above${example ? `, for example <code>${esc(example)}</code>` : ""}, or add a line like <code>print(${esc(example || "my_function(...)")})</code> at the bottom of your code. Press <b>Check</b> to run the tests.</p></div>`;
    const calls = (CV.calls || []).map((k) => `<div class="call"><div class="call-in">&gt;&gt;&gt; ${esc(k.expr)}</div>${k.pending ? `<div class="muted">${Py.ready ? "Running…" : "Loading Python…"}</div>` : `${k.stdout ? `<pre class="term">${esc(k.stdout)}</pre>` : ""}${k.error ? `<div class="err">${esc(k.error.text)}${k.error.type === "NameError" ? `<div class="muted small">That name doesn't exist in your code yet. Write the function in the editor first, or check the spelling.</div>` : ""}</div>` : k.value !== null && k.value !== undefined ? `<div class="call-out">${esc(k.value)}</div>` : ""}`}</div>`).join("");
    body.innerHTML = r || calls ? runHtml + (calls ? `<div class="calls">${calls}</div>` : "")
      : `<p class="muted"><b>Run</b> runs your whole file as a program and shows what it prints. <b>Try a call</b> runs one of your functions and shows what it returns. <b>Check</b> runs the tests.</p><p class="muted small" data-engine></p>`;
    body.scrollTop = body.scrollHeight;
  } else if (CV.tab === "tests") {
    const r = L.test;
    if (!r) body.innerHTML = `<p class="muted">Press <b>Check</b> (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd>) to run the ${CV.c.test_count} tests.</p>`;
    else {
      const pct = r.total ? (100 * r.passed / r.total) : 0;
      body.innerHTML = `${r.error ? `<p class="err">${esc(r.error.text)}${r.error.line ? ` (line ${r.error.line})` : ""}</p>` : ""}
        ${r.total ? `<div class="score"><span>${r.passed}/${r.total} passing</span><div class="meter"><i style="width:${pct}%"></i></div></div>` : ""}
        ${r.tests.map((t) => `<div class="test ${t.ok ? "pass" : "fail"}"><span class="mark">${t.ok ? "✓" : "✗"}</span><div>${esc(t.doc)}${t.msg ? `<pre>${esc(t.msg)}</pre>` : ""}</div></div>`).join("")}
        ${r.stdout ? `<details><summary class="small">Printed while loading your code</summary><pre class="term">${esc(r.stdout)}</pre></details>` : ""}`;
    }
  } else {
    const notes = CV.review;
    body.innerHTML = !notes ? `<p class="muted">Press <b>Review</b> for an offline code review: likely bugs, more idiomatic Python, and style. It runs automatically when you pass.</p>`
      : !notes.length ? `<p><b class="tick">✓ Clean.</b> The reviewer found nothing to flag.</p>`
      : notes.map((n) => `<div class="note"><span class="lv ${n.level}">${{ warn: "Fix", tip: "Tip", info: "Style" }[n.level]}</span><div>${n.line ? `<span class="muted small">line ${n.line} · </span>` : ""}${mdLite(n.msg).replace(/^<p>|<\/p>$/g, "")}</div></div>`).join("");
  }
  refreshEngineStatus();
}
function complete() {
  const { c, repeat } = CV, p = P(c.id), k = dayKey();
  if (!p.cur) { CV.won = true; paintWon(p.attempts.at(-1), true); return; }
  const attempt = { date: k, ms: Math.round(p.cur.ms), hints: p.cur.hints || 0, revealed: !!p.cur.revealed, repeat: !!repeat, misses: p.cur.misses || 0 };
  p.attempts.push(attempt);
  const first = !p.done;
  p.done = true;
  if (c.kind !== "read") {
    if (repeat) p.reps++;
    p.due = addDays(k, REPEAT_DAYS[Math.min(p.reps, REPEAT_DAYS.length - 1)]);
  }
  if (repeat) p.rdraft = null;
  p.cur = null;
  const day = (S.days[k] ||= { count: 0, ms: 0 });
  day.count++; day.ms += attempt.ms;
  Timer.stop();
  save(true); setBadge(); hideBanner(); TitleFlash.stop(); syncBackgroundReminder();
  CV.won = true;
  const t = $("#timer"); if (t) { t.className = "timer paused"; $("small", t).textContent = "done"; }
  if (c.kind !== "read") {
    paintWon(attempt, false, first); paintSolution(); paintHints();
    $(".split > .right")?.scrollTo({ top: 0, behavior: "smooth" });
    if ($(".split")?.dataset.pane !== "both") $("#won")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  toast(first ? "Challenge forged! 🔨" : "Repeat complete!");
}
function paintWon(attempt, revisit, first) {
  const { c } = CV, p = P(c.id), box = $("#won");
  if (!box || !attempt) return;
  const firstA = p.attempts[0], prev = p.attempts.length > 1 ? p.attempts.at(-2) : null;
  const best = Math.min(...p.attempts.map((a) => a.ms));
  const delta = (a, b) => { if (!b || !a) return ""; const pct = Math.round(100 * (a - b) / b); return `<span class="delta ${pct <= 0 ? "up" : "down"}">${pct <= 0 ? "" : "+"}${pct}% vs first</span>`; };
  box.innerHTML = `<div class="won"><h2>${revisit ? "Completed" : first ? "Forged!" : "Repeat complete"}</h2>
    <p class="muted" style="margin:0">${revisit ? `First finished ${fmtDay(firstA.date)}.` : "All tests pass."} ${p.due ? `Next timed repeat: ${fmtDay(p.due)}.` : ""}</p>
    <div class="times"><div><b>${fmtTime(attempt.ms)}</b><span>${revisit ? "last attempt" : "this attempt"}${attempt.hints ? ` · ${attempt.hints} hint${attempt.hints > 1 ? "s" : ""}` : ""}${attempt.revealed ? " · peeked" : ""}</span></div>
    ${p.attempts.length > 1 ? `<div><b>${fmtTime(firstA.ms)}</b><span>first try</span></div><div><b>${fmtTime(best)}</b><span>best ${delta(best, firstA.ms)}</span></div>` : ""}
    ${prev && !revisit ? `<div><b>${fmtTime(prev.ms)}</b><span>previous ${delta(attempt.ms, firstA.ms)}</span></div>` : ""}</div>
    <div class="row"><button class="btn spark" id="claudeBtn" type="button">Copy for Claude review</button>${S.settings.llm.model ? `<button class="btn ghost" id="llmBtn" type="button">Ask local model</button>` : `<a class="btn ghost sm" href="#settings">Set up a local model</a>`}
    ${(() => { const n = firstOpen(); return n ? `<a class="btn" href="#c/${n.id}">Next: ${esc(n.title)}</a>` : ""; })()}</div>
    <div id="claudeHelp"></div><div id="llmOut"></div></div>`;
  $("#claudeBtn").onclick = async () => {
    const ok = await copyText(reviewPrompt());
    $("#claudeHelp").innerHTML = ok ? `<p class="small" style="margin:10px 0 0">Copied. Paste it into a new Claude chat; your Claude plan covers it, no API key needed. <a href="https://claude.ai/new" target="_blank" rel="noopener" id="openClaude">Open claude.ai</a></p>`
      : `<p class="small">Copy this prompt into a Claude chat:</p><textarea class="plain" rows="8" readonly>${esc(reviewPrompt())}</textarea>`;
    const oc = $("#openClaude"); if (oc && ENV.desktop) oc.onclick = (e) => { e.preventDefault(); openLink("https://claude.ai/new"); };
  };
  const lb = $("#llmBtn");
  if (lb) lb.onclick = askLocalModel;
}
function reviewPrompt() {
  const { c } = CV, code = CV.editor?.get() || "", notes = CV.review || [], t = CV.last?.test;
  return [
    `I'm learning Python with daily challenges. Please review my solution like a senior Python developer mentoring me.`,
    ``, `Challenge: ${c.title} (level ${c.level}/5: ${LEVELS[c.level - 1][0]}; skills: ${c.skills.join(", ")})`,
    ``, `Task:`, htmlToText(c.task).trim(),
    ``, `My code:`, "```python", code.trim(), "```",
    ``, t ? `Automated tests: ${t.passed}/${t.total} passing.` : "",
    notes.length ? `An offline linter flagged:\n${notes.map((n) => `- ${n.line ? `line ${n.line}: ` : ""}${n.msg}`).join("\n")}` : "An offline linter flagged nothing.",
    ``, `Please cover:`,
    `1. Correctness and edge cases the tests might miss.`,
    `2. Idiomatic Python I could use instead (show small snippets, not a full rewrite).`,
    `3. Naming, readability and structure.`,
    `4. One stretch idea to deepen this skill.`,
    `Keep it concise and explain the "why" behind each point.`,
  ].filter((l) => l !== null).join("\n");
}
async function askLocalModel() {
  const { url, model, key } = S.settings.llm, out = $("#llmOut");
  out.innerHTML = `<p class="muted small" style="margin-top:10px">Asking ${esc(model)}…</p>`;
  try {
    const res = await fetch(url.replace(/\/+$/, "") + "/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ model, temperature: 0.2, stream: false, messages: [
        { role: "system", content: "You are a friendly, precise senior Python reviewer. Be concise. Use short code snippets." },
        { role: "user", content: reviewPrompt() }] }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text().catch(() => "")}`.slice(0, 300));
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "(empty reply)";
    out.innerHTML = `<div class="card llm" style="margin-top:12px"><h3>Review from ${esc(model)}</h3><div class="lesson">${mdLite(text)}</div></div>`;
  } catch (e) {
    out.innerHTML = `<p class="err small" style="margin-top:10px">Couldn't reach the local model: ${esc(e.message)}. Is it running, and does it allow this page's origin? See Settings → Local model.</p>`;
  }
}

/* read challenges: quiz + scratchpad */
function bindRead() {
  const { c } = CV, p = P(c.id);
  p.quiz ||= { solved: [] };
  CV.scratch = makeEditor($("#scratch"), { value: p.scratch ?? "# try things here\n", onChange: (v) => { p.scratch = v; save(); }, onRun: runScratch, label: "Scratchpad" });
  $("#runScratch").onclick = runScratch;
  paintQuiz();
}
async function runScratch() {
  const out = $("#scratchOut");
  out.textContent = Py.ready ? "Running…" : "Loading Python…";
  try {
    const r = await Py.call("run", { code: CV.scratch.get(), stdin: "" }, RUN_TIMEOUT);
    out.innerHTML = esc(r.stdout) + (r.error ? `<span class="err">${esc(r.error.text)}${r.error.line ? ` (line ${r.error.line})` : ""}</span>` : "") + (!r.stdout && !r.error ? '<span class="muted">(no output)</span>' : "");
    CV.scratch.mark(r.error?.line);
  } catch (e) { out.innerHTML = `<span class="err">${esc(e.timeout ? "Stopped after 10 seconds." : e.message)}</span>`; }
}
function paintQuiz() {
  const { c } = CV, p = P(c.id), solved = new Set(p.done && !p.cur ? c.quiz.map((_, i) => i) : p.quiz.solved);
  const host = $("#quiz");
  host.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Check yourself</h2><span class="muted">${solved.size}/${c.quiz.length}</span></div>` +
    c.quiz.map((q, i) => `<div class="q" data-q="${i}"><div class="qn">Question ${i + 1}</div><div class="lesson">${q.q}</div>
      <div class="opts">${q.options.map((o, j) => `<button class="opt ${solved.has(i) && j === q.answer ? "right" : ""}" type="button" data-o="${j}" ${solved.has(i) ? "disabled" : ""}>${o}</button>`).join("")}</div>
      <div class="why" ${solved.has(i) ? "" : "hidden"}>${q.why}</div></div>`).join("") +
    (p.done ? `<div class="won"><h2>Read and understood</h2>${(() => { const n = firstOpen(); return n
      ? `<p class="muted" style="margin:0 0 12px">Next up: ${esc(n.title)} · ${{ read: "Read", practice: "Practice", build: "Build" }[n.kind]}, level ${n.level}</p><div class="row"><a class="btn" href="#c/${n.id}">Continue →</a><a class="btn ghost" href="#today">Back to Today</a></div>`
      : `<p style="margin:0 0 12px">That's the whole path!</p><div class="row"><a class="btn" href="#today">Back to Today</a></div>`; })()}</div>` : "");
  enhanceCode(host);
  $$(".q", host).forEach((qEl) => { gloss($(".lesson", qEl)); gloss($(".why", qEl)); });
  $$(".q", host).forEach((qEl) => {
    const i = +qEl.dataset.q, q = c.quiz[i];
    $$(".opt", qEl).forEach((b) => b.addEventListener("click", () => {
      const j = +b.dataset.o;
      if (j === q.answer) {
        b.classList.add("right");
        $$(".opt", qEl).forEach((x) => (x.disabled = true));
        $(".why", qEl).hidden = false;
        if (!p.quiz.solved.includes(i)) p.quiz.solved.push(i);
        save();
        if (p.quiz.solved.length === c.quiz.length && !p.done) { complete(); setTimeout(paintQuiz, 50); }
        else $(".muted", host).textContent = `${p.quiz.solved.length}/${c.quiz.length}`;
      } else {
        b.classList.add("wrong"); b.disabled = true;
        $(".why", qEl).hidden = false;
        if (p.cur) p.cur.misses = (p.cur.misses || 0) + 1;
        save();
      }
    }));
  });
}

/* ---------------------------------------------------------------- views: playground */
function viewPlay() {
  return `<section class="band"><h1>Playground</h1><p class="muted" style="max-width:64ch">A free Python 3 workspace that runs on this device, offline too. Your code is kept here between visits. Files you write live in a temporary in-app folder.</p>
    <div class="today" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><div><div id="ped"></div>
      <div class="toolbar" style="margin-top:10px"><button class="btn" id="prun" type="button">Run ▶</button><button class="btn ghost" id="previewBtn" type="button">Review</button><span class="sp"></span><span class="muted small" data-engine></span></div>
      <details class="stdin" style="margin-top:8px"><summary class="small">Input for <code>input()</code></summary><textarea class="plain" id="pstdin" spellcheck="false"></textarea></details></div>
      <div class="out"><div class="out-tabs"><button type="button" aria-pressed="true">Output</button></div><div class="out-body" id="pout" style="max-height:none;min-height:300px"><p class="muted">Press Run or <kbd>Ctrl</kbd>+<kbd>Enter</kbd>.</p></div></div></div></section>`;
}
function bindPlay() {
  Py.start(); refreshEngineStatus();
  const ed = makeEditor($("#ped"), { value: S.play.code, onChange: (v) => { S.play.code = v; save(); }, onRun: go, label: "Playground code" });
  $("#pstdin").value = S.play.stdin || "";
  $("#pstdin").oninput = (e) => { S.play.stdin = e.target.value; save(); };
  async function go() {
    const out = $("#pout");
    out.innerHTML = `<p class="muted">${Py.ready ? "Running…" : "Loading Python… (first time only)"}</p>`;
    try {
      const r = await Py.call("run", { code: ed.get(), stdin: S.play.stdin || "" }, RUN_TIMEOUT);
      out.innerHTML = `<pre class="term">${esc(r.stdout)}${r.error ? `<span class="err">${esc(r.error.text)}${r.error.line ? ` (line ${r.error.line})` : ""}</span>` : ""}${!r.stdout && !r.error ? '<span class="muted">(no output)</span>' : ""}</pre>`;
      ed.mark(r.error?.line);
    } catch (e) { out.innerHTML = `<p class="err">${esc(e.timeout ? "Stopped after 10 seconds. Is there an infinite loop?" : e.message)}</p>`; }
  }
  $("#prun").onclick = go;
  $("#previewBtn").onclick = async () => {
    const out = $("#pout");
    out.innerHTML = `<p class="muted">Reviewing…</p>`;
    try {
      const notes = await Py.call("review", { code: ed.get(), returns: [] }, RUN_TIMEOUT);
      out.innerHTML = notes.length ? notes.map((n) => `<div class="note"><span class="lv ${n.level}">${{ warn: "Fix", tip: "Tip", info: "Style" }[n.level]}</span><div>${n.line ? `<span class="muted small">line ${n.line} · </span>` : ""}${mdLite(n.msg).replace(/^<p>|<\/p>$/g, "")}</div></div>`).join("") : `<p><b class="tick">✓ Clean.</b> Nothing to flag.</p>`;
    } catch (e) { out.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  };
}

/* ---------------------------------------------------------------- views: progress */
function viewProgress() {
  const all = C.challenges, done = all.filter((c) => P(c.id).done), st = streaks();
  const attempts = all.flatMap((c) => P(c.id).attempts.map((a) => ({ ...a, c })));
  const totalMs = attempts.reduce((s, a) => s + a.ms, 0);
  const skills = {};
  for (const c of all) for (const s of c.skills) { const e = (skills[s] ||= { total: 0, done: 0, ms: 0, n: 0 }); e.total++; if (P(c.id).done) { e.done++; const f = P(c.id).attempts[0]; if (f) { e.ms += f.ms; e.n++; } } }
  const skillRows = Object.entries(skills).filter(([, e]) => e.done).sort((a, b) => b[1].done - a[1].done || a[0].localeCompare(b[0])).slice(0, 24)
    .map(([s, e]) => `<div class="skillbar"><span>${esc(s)}</span><div class="bar"><i style="width:${(100 * e.done / e.total).toFixed(0)}%"></i></div><span class="muted num">${e.done}/${e.total}</span></div>`).join("");
  const reps = all.filter((c) => P(c.id).attempts.length > 1).map((c) => {
    const a = P(c.id).attempts, f = a[0].ms, l = a.at(-1).ms;
    return `<tr><td>${esc(c.title)}</td><td class="num">${a.length - 1}</td><td class="num">${fmtTime(f)}</td><td class="num">${fmtTime(Math.min(...a.map((x) => x.ms)))}</td><td class="num">${fmtTime(l)}</td><td class="num"><span class="delta ${l <= f ? "up" : "down"}">${l <= f ? "" : "+"}${Math.round(100 * (l - f) / (f || 1))}%</span></td></tr>`;
  }).join("");
  const recent = attempts.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30).map((a) => `<tr><td class="num" style="text-align:left">${fmtDay(a.date)}</td><td><a href="#c/${a.c.id}">${esc(a.c.title)}</a></td><td>${a.repeat ? "Repeat" : "First"}</td><td class="num">${fmtTime(a.ms)}</td><td class="num">${a.c.kind === "read" ? (a.misses ? a.misses + " missed" : "—") : a.hints || "—"}${a.revealed ? " · peeked" : ""}</td></tr>`).join("");
  return `<section class="band"><h1>Progress</h1>
    <div class="stats"><div><b>${done.length}/${all.length}</b><span>challenges forged</span></div><div><b>${st.cur}</b><span>day streak (best ${st.best})</span></div><div><b>${fmtLong(totalMs)}</b><span>time at the anvil</span></div><div><b>${attempts.filter((a) => a.repeat).length}</b><span>timed repeats</span></div></div>
    <div class="today" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="card"><h2>Skills</h2>${skillRows || '<p class="muted">Finish a challenge to see your skills fill in.</p>'}</div>
    <div class="card"><h2>Getting faster</h2><p class="muted small">First attempt vs repeats of the same challenge.</p>${reps ? `<div class="scroll"><table><thead><tr><th>Challenge</th><th class="num">Repeats</th><th class="num">First</th><th class="num">Best</th><th class="num">Latest</th><th class="num">Change</th></tr></thead><tbody>${reps}</tbody></table></div>` : '<p class="muted">Your first repeats show up on Today a few days after you finish a practice or build challenge.</p>'}</div></div>
    <h2 style="margin-top:28px">Recent attempts</h2>${recent ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Challenge</th><th>Type</th><th class="num">Time</th><th class="num">Hints</th></tr></thead><tbody>${recent}</tbody></table></div>` : '<p class="muted">Nothing yet. Today\'s challenge is waiting.</p>'}
    <div style="margin-top:28px">${legendHtml()}</div></section>`;
}

/* ---------------------------------------------------------------- views: settings */
function viewSettings() {
  const s = S.settings, perm = "Notification" in window ? Notification.permission : "unsupported";
  return `<section class="band"><h1>Settings</h1><div class="settings">
    <div class="card"><h2>Look</h2><div class="themes" role="radiogroup" aria-label="Theme">${THEMES.map(themeCard).join("")}</div><div class="grid2">
      <label class="field">Editor text size<select id="fs">${[13, 14, 15, 16, 17, 18, 20].map((n) => `<option ${n === s.fontSize ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
      <label class="check"><input type="checkbox" id="glossOn" ${s.glossary ? "checked" : ""}> Underline glossary terms in lessons (hover or tap for a definition)</label>
      <label class="field">Pause the timer after this many idle minutes<select id="idle">${[0, 5, 10, 15, 30].map((n) => `<option value="${n}" ${n === s.idleMin ? "selected" : ""}>${n ? n + " minutes" : "Never"}</option>`).join("")}</select></label></div>
    <div class="card"><h2>Daily reminder</h2>
      <div class="grid2"><label class="check"><input type="checkbox" id="remOn" ${s.reminder.on ? "checked" : ""}> Remind me each day</label><label class="field">At<input type="time" id="remTime" value="${esc(s.reminder.time)}"></label></div>
      <p class="muted small" style="margin:0">From your reminder time until you finish a challenge that day, Python Forge shows a banner, badges its app icon and ${ENV.desktop ? "flashes its taskbar button" : "blinks its tab or window title"} while it's open (minimized counts). With notifications on, you also get a pop-up. The calendar event is the one reminder that works even when Python Forge is closed.</p>
      <div class="row"><button class="btn" id="ics" type="button">Add daily reminder to my calendar</button><button class="btn ghost" id="notif" type="button">${s.notify ? "Notifications on ✓" : "Turn on notifications"}</button></div>
      <p class="muted small" id="bgStatus" style="margin:0"></p>
      ${ENV.ios && !ENV.standalone ? `<p class="muted small" style="margin:0">On iPhone and iPad, notifications and badges only work after you add Python Forge to your Home Screen (Share → Add to Home Screen).</p>` : ""}</div>
    <div class="card"><h2>Local model review (optional, free)</h2>
      <p class="muted small" style="margin:0">Point Python Forge at a model running on your own computer with <a href="https://ollama.com" target="_blank" rel="noopener">Ollama</a> or <a href="https://lmstudio.ai" target="_blank" rel="noopener">LM Studio</a> (any OpenAI-compatible server). Your code goes only to that server. The built-in offline reviewer and "Copy for Claude review" work without any of this.</p>
      <div class="grid2"><label class="field">Server URL<input type="url" id="llmUrl" value="${esc(s.llm.url)}" placeholder="http://localhost:11434/v1"></label><label class="field">Model name<input type="text" id="llmModel" value="${esc(s.llm.model)}" placeholder="qwen2.5-coder:7b"></label></div>
      <label class="field">API key (only if your server needs one)<input type="password" id="llmKey" value="${esc(s.llm.key)}" autocomplete="off"></label>
      <div class="row"><button class="btn ghost" id="llmTest" type="button">Test connection</button><span class="small" id="llmMsg"></span></div>
      <details><summary class="small">Setting up Ollama</summary><div class="lesson small"><ol><li>Install Ollama and pull a coding model, e.g. <code>ollama pull qwen2.5-coder:7b</code>.</li><li>Allow this app's address: set the environment variable <code>OLLAMA_ORIGINS</code> to <code>${esc(location.origin === "null" ? "*" : location.origin)}</code> (or <code>*</code>) and restart Ollama.</li><li>Use <code>http://localhost:11434/v1</code> as the server URL. From your phone, use your PC's LAN address instead, e.g. <code>http://192.168.1.20:11434/v1</code>. Phones and https pages may block plain-http servers, so the desktop app is the easiest place for this.</li></ol></div></details></div>
    <div class="card"><h2>Your data</h2><p class="muted small" style="margin:0">Progress is saved on this device only. To move it to another computer or phone, export it here and import it there.</p>
      <div class="row"><button class="btn ghost" id="exp" type="button">Export progress</button><button class="btn ghost" id="copyExp" type="button">Copy progress as text</button><label class="btn ghost">Import progress<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
      <details><summary class="small">Paste progress text instead</summary><textarea class="plain" id="impText" rows="4" placeholder="Paste exported progress here"></textarea><div class="row" style="margin-top:8px"><button class="btn ghost sm" id="impGo" type="button">Import pasted text</button></div></details>
      <div id="resetBox"><button class="btn danger" id="resetAll" type="button">Reset all progress…</button></div></div>
    <div class="card"><h2>Install</h2>
      <ul class="lesson small" style="margin:0"><li><b>Computer (Chrome or Edge):</b> the <b>Install app</b> button at the top, or the install icon in the address bar.</li><li><b>iPhone/iPad (Safari):</b> Share → <b>Add to Home Screen</b>.</li><li><b>Android (Chrome):</b> menu → <b>Install app</b>.</li><li><b>Desktop installers</b> for Windows, Mac and Linux: <a href="${REPO}/releases" target="_blank" rel="noopener">GitHub Releases</a>.</li></ul></div>
    <div class="card"><h2>About</h2><p class="small" style="margin:0">Python Forge ${APP_VERSION} · ${C.challenges.length} challenges · Python engine: ${Py.version ? "Pyodide " + esc(Py.version) : "not loaded yet"} · <a href="${REPO}" target="_blank" rel="noopener">Source on GitHub</a></p></div>
  </div></section>`;
}
function themeCard([id, name, note, bg, hero, heroInk, accent, spark, code, ink, kw, str]) {
  const on = S.settings.theme === id;
  const pv = id === "auto"
    ? `<div class="pv" style="background:linear-gradient(135deg,#ffffff 50%,#202020 50%)"><div class="hb" style="background:#2b66a6"><i style="background:#ffd43b"></i></div><div class="cl" style="background:#3c3c3c;color:#dcdcdc;margin-left:40%"><span style="color:#c792ea">def</span> f():</div></div>`
    : `<div class="pv" style="background:${bg}"><div class="hb" style="background:${hero}"><i style="background:${heroInk};opacity:.85;width:40px"></i><i style="background:${spark}"></i></div><div class="cl" style="background:${code};color:${ink};outline:1px solid ${accent}33"><span style="color:${kw}">def</span> f(): <span style="color:${kw}">return</span> <span style="color:${str}">"hi"</span></div></div>`;
  return `<button type="button" class="theme" role="radio" aria-checked="${on}" data-theme-id="${id}">${pv}<span class="nm">${esc(name)}<small>${esc(note)}</small></span></button>`;
}
function bindSettings() {
  const s = S.settings;
  $$(".theme").forEach((b) => b.addEventListener("click", () => {
    s.theme = b.dataset.themeId; applyTheme(); save();
    $$(".theme").forEach((x) => x.setAttribute("aria-checked", x === b));
  }));
  $("#fs").onchange = (e) => { s.fontSize = +e.target.value; save(); };
  $("#glossOn").onchange = (e) => { s.glossary = e.target.checked; save(); };
  $("#idle").onchange = (e) => { s.idleMin = +e.target.value; save(); };
  $("#remOn").onchange = (e) => { s.reminder.on = e.target.checked; save(); checkReminder(); paintNotif(); };
  $("#remTime").onchange = (e) => { s.reminder.time = e.target.value || "19:00"; S.notified = ""; save(); checkReminder(); };
  $("#ics").onclick = () => saveFile("python-forge-reminder.ics", icsText(), "text/calendar");
  const paintNotif = async () => {
    const perm = await Notify.permission(), b = $("#notif");
    if (!b) return;
    b.disabled = perm === "unsupported" || perm === "denied";
    b.textContent = perm === "unsupported" ? "Notifications not supported here" : perm === "denied" ? "Notifications blocked in your settings" : s.notify && perm === "granted" ? "Notifications on ✓ (tap to turn off)" : "Turn on notifications";
    const bg = await backgroundStatus(); if ($("#bgStatus")) $("#bgStatus").textContent = bg;
  };
  paintNotif();
  $("#notif").onclick = async () => {
    let perm = await Notify.permission();
    if (perm !== "granted") perm = await Notify.request();
    s.notify = perm === "granted" ? !s.notify : false;
    if (s.notify && !s.reminder.on) { s.reminder.on = true; $("#remOn").checked = true; }
    save(); await syncBackgroundReminder(); paintNotif();
    toast(s.notify ? "Notifications on" : perm === "granted" ? "Notifications off" : "Notifications weren't allowed");
    if (s.notify) Notify.send("Python Forge", "Notifications are on. You'll get a nudge at your reminder time.");
  };
  for (const [id, key] of [["llmUrl", "url"], ["llmModel", "model"], ["llmKey", "key"]]) $("#" + id).oninput = (e) => { s.llm[key] = e.target.value.trim(); save(); };
  $("#llmTest").onclick = async () => {
    const msg = $("#llmMsg"); msg.textContent = "Testing…"; msg.className = "small";
    try {
      const res = await fetch(s.llm.url.replace(/\/+$/, "") + "/models", { headers: s.llm.key ? { Authorization: `Bearer ${s.llm.key}` } : {} });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json(), names = (data.data || []).map((m) => m.id);
      msg.textContent = names.length ? `Connected. Models: ${names.slice(0, 6).join(", ")}${names.length > 6 ? "…" : ""}` : "Connected.";
      msg.className = "small tick";
      if (!s.llm.model && names[0]) { s.llm.model = names[0]; $("#llmModel").value = names[0]; save(); }
    } catch (e) { msg.textContent = `No connection (${e.message}). Check the URL, that the server is running, and its allowed origins.`; msg.className = "small err"; }
  };
  const exportText = () => JSON.stringify({ app: "python-forge", exported: new Date().toISOString(), state: S }, null, 1);
  $("#exp").onclick = () => saveFile(`python-forge-progress-${dayKey()}.json`, exportText(), "application/json");
  $("#copyExp").onclick = async () => toast((await copyText(exportText())) ? "Progress copied" : "Couldn't copy");
  const importText = (text) => {
    try {
      const data = JSON.parse(text), st = data.state || data;
      if (!st || typeof st.p !== "object" || !st.settings) throw new Error("not a Python Forge export");
      S = { ...freshState(), ...st }; save(true); applyTheme(); toast("Progress imported"); render();
    } catch (e) { toast("Couldn't import: " + e.message, 4000); }
  };
  $("#imp").onchange = async (e) => { const f = e.target.files[0]; if (f) importText(await f.text()); };
  $("#impGo").onclick = () => importText($("#impText").value);
  $("#resetAll").onclick = () => {
    $("#resetBox").innerHTML = `<div class="confirm"><span>Erase all progress, times and code on this device? Export first if you want a copy.</span><button class="btn danger sm" id="resetYes" type="button">Erase everything</button><button class="btn ghost sm" id="resetNo" type="button">Cancel</button></div>`;
    $("#resetYes").onclick = () => { const keep = S.settings; S = freshState(); S.settings = keep; save(true); toast("Progress reset"); location.hash = "#today"; render(); };
    $("#resetNo").onclick = render;
  };
}
function icsText() {
  const [h, m] = (S.settings.reminder.time || "19:00").split(":");
  const d = new Date(), stamp = d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const start = `${dayKey().replace(/-/g, "")}T${h}${m}00`;
  const url = ENV.desktop ? REPO : location.href.split("#")[0];
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Python Forge//Daily reminder//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:python-forge-daily-${Date.now()}@python-forge`, `DTSTAMP:${stamp}`, `DTSTART:${start}`, "DURATION:PT20M", "RRULE:FREQ=DAILY",
    "SUMMARY:Python Forge: today's challenge", `DESCRIPTION:Strike while the iron is hot: ${url}`, `URL:${url}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Python Forge: today's challenge", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}

/* ---------------------------------------------------------------- reminders */
function reminderDue() {
  const r = S.settings.reminder;
  if (!r.on || doneToday()) return false;
  const [h, m] = r.time.split(":").map(Number), now = new Date();
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
}
function hideBanner() { $("#banner").hidden = true; }
/* Notifications: the desktop app uses Tauri's native ones, browsers use the Web Notification API. */
const Notify = {
  tauri: () => (ENV.desktop ? window.__TAURI__?.notification : null),
  async permission() {
    const t = this.tauri();
    if (t) { try { return (await t.isPermissionGranted()) ? "granted" : "default"; } catch (e) { return "unsupported"; } }
    return "Notification" in window ? Notification.permission : "unsupported";
  },
  async request() {
    const t = this.tauri();
    if (t) { try { return await t.requestPermission(); } catch (e) { return "denied"; } }
    return "Notification" in window ? Notification.requestPermission() : "unsupported";
  },
  async send(title, body) {
    const t = this.tauri();
    if (t) { try { t.sendNotification({ title, body }); } catch (e) { /* ignore */ } return; }
    const opts = { body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "forge-daily" };
    try {
      const reg = await navigator.serviceWorker?.getRegistration?.();
      if (reg) await reg.showNotification(title, opts); else new Notification(title, opts);
    } catch (e) { try { new Notification(title, opts); } catch (e2) { /* ignore */ } }
  },
};
/* Desktop app: flash the taskbar button until the window is focused. */
function demandAttention() {
  const w = ENV.desktop ? window.__TAURI__?.window?.getCurrentWindow?.() : null;
  if (!w?.requestUserAttention) return;
  const critical = window.__TAURI__.window.UserAttentionType?.Critical ?? 1;
  w.requestUserAttention(critical).catch(() => { /* not allowed or unsupported */ });
}
/* Website: blink the tab / window title while the reminder is due and you're looking elsewhere. */
const TitleFlash = {
  timer: 0, alt: false, base: "Python Forge",
  start() {
    if (this.timer) return;
    this.timer = setInterval(() => { this.alt = !this.alt; document.title = this.alt ? "⚠ Today's challenge" : this.base; }, 1200);
  },
  stop() { if (!this.timer) return; clearInterval(this.timer); this.timer = 0; this.alt = false; document.title = this.base; },
};
/* Android (installed app in Chrome): let the service worker check in the background. It reads this small state file. */
async function syncBackgroundReminder() {
  if (ENV.desktop || !("serviceWorker" in navigator) || !("caches" in window) || !C) return;
  try {
    const pick = todayPick();
    const lastDone = Object.keys(S.days).filter((k) => S.days[k].count > 0).sort().at(-1) || "";
    const state = { on: !!(S.settings.reminder.on && S.settings.notify), time: S.settings.reminder.time, lastDone, title: pick ? pick.title : "", notified: S.notified };
    const cache = await caches.open("pf-state");
    const old = await cache.match("state.json").then((r) => (r ? r.json() : {})).catch(() => ({}));
    if (old.notified && old.notified > (state.notified || "")) state.notified = S.notified = old.notified; // the worker already notified today
    await cache.put("state.json", new Response(JSON.stringify(state), { headers: { "Content-Type": "application/json" } }));
    const reg = await navigator.serviceWorker.ready;
    if (!reg.periodicSync) return;
    if (state.on) {
      const st = await navigator.permissions.query({ name: "periodic-background-sync" }).catch(() => null);
      if (st?.state === "granted") await reg.periodicSync.register("forge-daily", { minInterval: 4 * 3600 * 1000 });
    } else await reg.periodicSync.unregister("forge-daily");
  } catch (e) { /* background reminders are best-effort */ }
}
async function backgroundStatus() {
  if (ENV.desktop) return "";
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (!reg?.periodicSync) return "Background check-ins aren't supported in this browser (they work in Chrome on Android, after installing the app).";
    const st = await navigator.permissions.query({ name: "periodic-background-sync" });
    if (st.state !== "granted") return "Background check-ins need the app installed (menu → Install app) and used for a little while; Chrome decides when to allow them.";
    const tags = await reg.periodicSync.getTags();
    return tags.includes("forge-daily") ? "Background check-ins are on. Android wakes the app about once or twice a day and notifies you if today's challenge isn't done (timing is up to Android)." : "Background check-ins are available. Turn on the reminder and notifications to use them.";
  } catch (e) { return ""; }
}
function checkReminder() {
  setBadge();
  if (!C) return;
  const due = reminderDue(), b = $("#banner");
  if (due && !location.hash.startsWith("#c/") && !location.hash.startsWith("#r/")) {
    const pick = todayPick();
    b.innerHTML = `<span>Your daily challenge is waiting${pick ? `: ${esc(pick.title)}` : ""}.</span>${pick ? `<a class="btn sm" href="#c/${pick.id}">Start</a>` : ""}`;
    b.hidden = false;
  } else hideBanner();
  if (due && (document.hidden || !document.hasFocus())) TitleFlash.start(); else TitleFlash.stop();
  if (due && S.flashed !== dayKey()) { S.flashed = dayKey(); save(); demandAttention(); }
  syncBackgroundReminder().then(async () => {
    if (!due || !S.settings.notify || S.notified === dayKey() || (await Notify.permission()) !== "granted") return;
    S.notified = dayKey(); save();
    const pick = todayPick();
    Notify.send("Python Forge", pick ? `Today's challenge: ${pick.title}` : "Time for a quick repeat.");
    syncBackgroundReminder();
  });
}
addEventListener("focus", () => checkReminder());
addEventListener("blur", () => checkReminder());
function setBadge() {
  try { if (navigator.setAppBadge) (doneToday() ? navigator.clearAppBadge() : navigator.setAppBadge(1)).catch(() => {}); } catch (e) { /* unsupported */ }
}

/* ---------------------------------------------------------------- router */
function applyTheme() {
  let t = S.settings.theme;
  if (!THEMES.some((x) => x[0] === t)) t = S.settings.theme = "auto";
  if (t === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.dataset.theme = t;
  const auto = matchMedia("(prefers-color-scheme: dark)").matches ? "#202020" : "#ffffff";
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = t === "auto" ? auto : THEMES.find((x) => x[0] === t)[3];
}
function render() {
  const h = decodeURIComponent(location.hash.slice(1)) || "today";
  const [name, arg] = h.split("/");
  if (!(name === "c" || name === "r")) { Timer.stop(); CV = null; }
  const view = $("#view");
  const nav = { today: "today", path: "path", c: "path", r: "today", play: "play", glossary: "glossary", progress: "progress", settings: "settings" }[name] || "today";
  Tip.hide();
  $$("#nav a").forEach((a) => (a.dataset.nav === nav ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  if (name === "c" || name === "r") { Timer.stop(); view.innerHTML = viewChallenge(arg, name === "r"); if (CV) bindChallenge(); }
  else if (name === "path") { view.innerHTML = viewPath(); $("#legend").addEventListener("toggle", (e) => { S.seenLegend = !e.target.open; save(); }); }
  else if (name === "play") { view.innerHTML = viewPlay(); bindPlay(); }
  else if (name === "progress") { view.innerHTML = viewProgress(); }
  else if (name === "glossary") { view.innerHTML = viewGlossary(arg); bindGlossary(arg); }
  else if (name === "settings") { view.innerHTML = viewSettings(); bindSettings(); }
  else view.innerHTML = viewToday();
  if ($("#installBtn")) $("#installBtn").hidden = !ENV.installPrompt;
  document.title = TitleFlash.base = (name === "c" || name === "r") && BY[arg] ? `${BY[arg].title} · Python Forge` : "Python Forge";
  checkReminder();
}
let lastRoute = "";
window.addEventListener("hashchange", () => {
  const h = location.hash;
  render();
  if (h !== lastRoute) { window.scrollTo({ top: 0 }); $("#view").focus({ preventScroll: true }); }
  lastRoute = h;
});
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ENV.installPrompt = e; const b = $("#installBtn"); if (b) b.hidden = false; });
window.addEventListener("appinstalled", () => { ENV.installPrompt = null; $("#installBtn").hidden = true; toast("Installed!"); });
$("#installBtn").addEventListener("click", async () => { const p = ENV.installPrompt; if (!p) return; p.prompt(); await p.userChoice.catch(() => {}); ENV.installPrompt = null; $("#installBtn").hidden = true; });
window.addEventListener("pagehide", () => save(true));

async function boot() {
  applyTheme();
  const top = $(".top");
  const setTop = () => document.documentElement.style.setProperty("--top", top.offsetHeight + "px");
  if (window.ResizeObserver) new ResizeObserver(setTop).observe(top); else setTop();
  try { await loadCurriculum(); buildGlossary(); }
  catch (e) {
    $("#view").innerHTML = `<section class="band"><h1>Couldn't load the challenges</h1><p class="muted">${esc(e.message)}. If you opened index.html straight from disk, serve the folder instead: <code>python3 -m http.server</code>, then open <code>http://localhost:8000</code>.</p></section>`;
    return;
  }
  lastRoute = location.hash;
  render();
  setInterval(checkReminder, 60000);
  setTimeout(() => Py.start(), 1500); // warm up Python in the background
}
if ("serviceWorker" in navigator && !ENV.desktop && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { /* offline mode unavailable */ }));
  // When an updated version installs, reload once so the new app replaces the old one right away.
  let reloaded = false;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloaded) return;
    reloaded = true; save(true); location.reload();
  });
}
boot();
})();
