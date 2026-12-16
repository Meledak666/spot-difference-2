/* THE ALMOST ATLAS — game logic.
   Eight plates, eighty named differences, six ways to hunt them.
   Both panels are painted fresh every frame from art.js; the copy carries
   the active errors, the original never does. */
"use strict";
const $ = (id) => document.getElementById(id);
const cvL = $("cvL"), cvR = $("cvR");
const offL = document.createElement("canvas"), offR = document.createElement("canvas");
offL.width = offR.width = PW; offL.height = offR.height = PH;

const MODES = {
  expedition: { name: "EXPEDITION", desc: "Walk the atlas plate by plate. Finish one to unlock the next; earn up to three stars.", diffs: 10, timer: "up" },
  blitz: { name: "BLITZ", desc: "One plate, 100 seconds, ten errors. A wrong click costs five seconds.", diffs: 10, timer: "down", seconds: 100 },
  zen: { name: "ZEN", desc: "No clock, no penalties, free hints. Just you and the paintings.", diffs: 10, timer: "none" },
  daily: { name: "DAILY PLATE", desc: "Today's seeded plate and its eight chosen errors. Same for every cartographer.", diffs: 8, timer: "up" },
  shuffle: { name: "SHUFFLE ATLAS", desc: "A random plate, eight random errors. The atlas reshuffles itself.", diffs: 8, timer: "up" },
  ghost: { name: "GHOST RACE", desc: "Race the Ghost Cartographer, who finds an error every few breaths. Finish first.", diffs: 10, timer: "up" },
};
const ACHIEVEMENTS = [
  { id: "first", name: "First Error", desc: "Find your first difference." },
  { id: "plate1", name: "Plate Cleared", desc: "Finish any plate completely." },
  { id: "flawless", name: "Flawless Eye", desc: "Clear a plate with no wrong clicks and no hints." },
  { id: "combo5", name: "Hot Streak", desc: "Reach a combo of five." },
  { id: "combo10", name: "Cartographer's Trance", desc: "Reach a combo of ten." },
  { id: "blitzwin", name: "Against the Clock", desc: "Clear a Blitz plate before time runs out." },
  { id: "ghostwin", name: "Outran the Ghost", desc: "Beat the Ghost Cartographer." },
  { id: "atlas", name: "The Whole Atlas", desc: "Clear all eight plates in Expedition." },
  { id: "journal40", name: "Half the Journal", desc: "Record 40 named differences in the journal." },
  { id: "journal80", name: "Keeper of Almosts", desc: "Record all 80 named differences." },
];

const SAVE_KEY = "almost-atlas-v1";
let save = loadSave();
function loadSave() {
  const base = { unlocked: 1, stars: {}, best: {}, journal: {}, achievements: [], sound: true, lens: true, totalFound: 0, platesCleared: 0 };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return Object.assign(base, JSON.parse(raw));
  } catch (e) { /* storage unavailable: play unsaved */ }
  return base;
}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

const S = {
  plateIdx: 0, mode: "expedition", active: [], found: new Set(), foundAt: {},
  score: 0, combo: 0, bestCombo: 0, mistakes: 0, hints: 0,
  elapsed: 0, timeLeft: 0, running: false, paused: false, over: false,
  hintId: null, hintUntil: 0, wrongMarks: [], reticle: { x: 320, y: 240, show: false },
  hover: null, ghostFound: 0, ghostNext: 0, lastTickSec: -1, startedAt: 0,
};

function plate() { return PLATES[S.plateIdx]; }
function activeDiffs() { return plate().diffs.filter((df) => S.active.includes(df.id)); }
function remain() { return S.active.length - S.found.size; }
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
}
function seededPick(seed, arr, n) {
  const r = rng(seed), copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy.slice(0, n);
}
function dailySeed() {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

function startRun(mode, plateIdx) {
  S.mode = mode;
  if (mode === "daily") {
    const seed = dailySeed();
    S.plateIdx = seed % PLATES.length;
    S.active = seededPick(seed * 7 + 3, plate().diffs.map((df) => df.id), MODES.daily.diffs);
  } else if (mode === "shuffle") {
    S.plateIdx = Math.floor(Math.random() * PLATES.length);
    S.active = seededPick((Math.random() * 1e9) | 0, plate().diffs.map((df) => df.id), MODES.shuffle.diffs);
  } else {
    S.plateIdx = Math.max(0, Math.min(PLATES.length - 1, plateIdx || 0));
    S.active = plate().diffs.map((df) => df.id);
  }
  S.found = new Set(); S.foundAt = {};
  S.score = 0; S.combo = 0; S.bestCombo = 0; S.mistakes = 0; S.hints = 0;
  S.elapsed = 0; S.timeLeft = MODES[mode].seconds || 0;
  S.running = true; S.paused = false; S.over = false;
  S.hintId = null; S.wrongMarks = []; S.ghostFound = 0;
  S.ghostNext = 13 + Math.random() * 7; S.lastTickSec = -1;
  AtlasAudio.setPlate(S.plateIdx);
  $("ghostBar").hidden = mode !== "ghost";
  updateHud();
  setTicker("Plate " + plate().num + " — <b>" + plate().name + "</b>, " + plate().sub + ". " +
    S.active.length + " quiet errors hide in the copy. Click either picture where they disagree.");
  closeSheet();
}

function updateHud() {
  $("plateLine").textContent = "Plate " + plate().num + " · " + plate().name;
  $("remainNum").textContent = remain();
  $("scoreVal").textContent = S.score;
  const comboEl = $("comboVal");
  comboEl.textContent = "×" + Math.max(1, S.combo);
  comboEl.classList.toggle("hot", S.combo >= 4);
  $("modeVal").textContent = MODES[S.mode].name;
  const pips = $("pips");
  pips.innerHTML = "";
  for (let i = 0; i < S.active.length; i++) {
    const pip = document.createElement("i");
    if (i < S.found.size) pip.className = "on";
    pips.appendChild(pip);
  }
  updateClock();
  if (S.mode === "ghost") {
    $("ghostFill").style.width = (S.ghostFound / S.active.length * 100) + "%";
    $("youFill").style.width = (S.found.size / S.active.length * 100) + "%";
    $("ghostCount").textContent = S.ghostFound + " / " + S.active.length;
  }
}
function updateClock() {
  const el = $("timeVal");
  if (MODES[S.mode].timer === "down") {
    el.textContent = fmtTime(S.timeLeft);
    el.classList.toggle("low", S.timeLeft <= 15 && S.running);
  } else if (MODES[S.mode].timer === "none") {
    el.textContent = "—";
    el.classList.remove("low");
  } else {
    el.textContent = fmtTime(S.elapsed);
    el.classList.remove("low");
  }
}
function setTicker(html) { $("tickerText").innerHTML = html; }
let toastTimer = 0;
function toast(text) {
  const el = $("toast");
  el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
}
function award(id) {
  if (save.achievements.includes(id)) return;
  save.achievements.push(id); persist();
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (ach) toast("✦ Achievement — " + ach.name);
}
function journalCount() {
  return Object.values(save.journal).reduce((n, ids) => n + ids.length, 0);
}

function markAt(x, y) {
  if (!S.running || S.paused || S.over) return;
  AtlasAudio.unlock(S.plateIdx);
  const hit = activeDiffs().find((df) => !S.found.has(df.id) &&
    Math.hypot(df.x - x, df.y - y) <= Math.max(df.r, 30));
  if (hit) {
    S.found.add(hit.id);
    S.foundAt[hit.id] = performance.now();
    S.combo += 1; S.bestCombo = Math.max(S.bestCombo, S.combo);
    const pts = 100 + (S.combo - 1) * 25;
    S.score += pts;
    save.totalFound += 1;
    const key = String(S.plateIdx);
    save.journal[key] = save.journal[key] || [];
    if (!save.journal[key].includes(hit.id)) save.journal[key].push(hit.id);
    persist();
    AtlasAudio.found(S.combo);
    award("first");
    if (S.combo >= 5) award("combo5");
    if (S.combo >= 10) award("combo10");
    if (journalCount() >= 40) award("journal40");
    if (journalCount() >= 80) award("journal80");
    if (S.hintId === hit.id) S.hintId = null;
    setTicker("<span class=\"foundName\">◎ " + hit.name + "</span> — " + hit.lore +
      " <b>+" + pts + "</b>" + (remain() > 0 ? " · " + remain() + " remain." : ""));
    updateHud();
    if (remain() === 0) finishRun(true);
  } else {
    const already = activeDiffs().some((df) => S.found.has(df.id) && Math.hypot(df.x - x, df.y - y) <= Math.max(df.r, 30));
    if (already) { setTicker("That error is already circled in gold. " + remain() + " remain."); return; }
    S.mistakes += 1; S.combo = 0;
    S.wrongMarks.push({ x, y, at: performance.now() });
    AtlasAudio.wrong();
    if (S.mode !== "zen") S.score = Math.max(0, S.score - 50);
    if (S.mode === "blitz") S.timeLeft = Math.max(0, S.timeLeft - 5);
    setTicker(S.mode === "zen"
      ? "Not there — but Zen keeps no score of your wandering. " + remain() + " remain."
      : "The plates agree there. <b>−50</b>" + (S.mode === "blitz" ? " and <b>−5s</b>" : "") + " · " + remain() + " remain.");
    updateHud();
  }
}

function useHint() {
  if (!S.running || S.paused || S.over || remain() === 0) return;
  const pool = activeDiffs().filter((df) => !S.found.has(df.id));
  const pick = pool[Math.floor(Math.random() * pool.length)];
  S.hintId = pick.id;
  S.hintUntil = performance.now() + 2400;
  S.hints += 1;
  if (S.mode !== "zen") S.score = Math.max(0, S.score - 100);
  AtlasAudio.hint();
  setTicker("The atlas whispers: look for <b>" + pick.name + "</b> — the ring will show you where." +
    (S.mode === "zen" ? "" : " <b>−100</b>"));
  updateHud();
}

function starsFor() {
  if (S.mistakes === 0 && S.hints === 0) return 3;
  if (S.mistakes + S.hints <= 3) return 2;
  return 1;
}
function finishRun(won) {
  S.over = true; S.running = false;
  const key = S.mode + ":" + S.plateIdx;
  let bonus = 0;
  if (won) {
    bonus = S.mode === "blitz" ? Math.ceil(S.timeLeft) * 10 : Math.max(0, 600 - Math.floor(S.elapsed) * 2);
    if (S.mode === "zen") bonus = 0;
    S.score += bonus;
    save.platesCleared += 1;
    award("plate1");
    if (S.mistakes === 0 && S.hints === 0) award("flawless");
    if (S.mode === "blitz") award("blitzwin");
    if (S.mode === "ghost") award("ghostwin");
    if (S.mode === "expedition") {
      const st = starsFor();
      save.stars[S.plateIdx] = Math.max(save.stars[S.plateIdx] || 0, st);
      save.unlocked = Math.min(PLATES.length, Math.max(save.unlocked, S.plateIdx + 2));
      if (Object.keys(save.stars).length >= PLATES.length) award("atlas");
    }
    if (!save.best[key] || S.score > save.best[key]) save.best[key] = S.score;
    persist();
    AtlasAudio.complete();
  }
  updateHud();
  showComplete(won, bonus);
}

/* ---------- rendering ---------- */
let simT = 0, lastFrame = performance.now();
function drawMarkers(g, now) {
  let n = 0;
  for (const df of activeDiffs()) {
    if (!S.found.has(df.id)) continue;
    n += 1;
    const age = (now - (S.foundAt[df.id] || 0)) / 1000;
    const pop = age < 0.45 ? 1 + Math.sin(age / 0.45 * Math.PI) * 0.35 : 1;
    const rr = (df.r * 0.92 + 6) * pop;
    g.beginPath(); g.arc(df.x, df.y, rr, 0, 7);
    g.strokeStyle = "rgba(10,20,18,.65)"; g.lineWidth = 6.5; g.stroke();
    g.beginPath(); g.arc(df.x, df.y, rr, 0, 7);
    g.strokeStyle = "#39d0c4"; g.lineWidth = 3.6; g.stroke();
    g.beginPath(); g.arc(df.x, df.y, rr + 5, 0, 7);
    g.strokeStyle = "rgba(255,217,122,.85)"; g.lineWidth = 1.8; g.stroke();
    circ(g, df.x + rr * 0.72, df.y - rr * 0.72, 11, "#173a36");
    g.strokeStyle = "#ffd97a"; g.lineWidth = 1.8;
    g.beginPath(); g.arc(df.x + rr * 0.72, df.y - rr * 0.72, 11, 0, 7); g.stroke();
    g.fillStyle = "#ffd97a"; g.font = "700 12px Georgia, serif"; g.textAlign = "center";
    g.fillText(String(n), df.x + rr * 0.72, df.y - rr * 0.72 + 4.4);
  }
  if (S.hintId && now < S.hintUntil) {
    const df = plate().diffs.find((x) => x.id === S.hintId);
    if (df) {
      const pulse = 1 + Math.sin(now / 160) * 0.16;
      for (const [rr, col, w] of [[df.r * 1.5 * pulse, "rgba(255,217,122,.95)", 3.4], [df.r * 1.9 * pulse, "rgba(255,217,122,.4)", 2.2]]) {
        g.beginPath(); g.arc(df.x, df.y, rr, 0, 7);
        g.strokeStyle = col; g.lineWidth = w; g.setLineDash([9, 7]); g.stroke(); g.setLineDash([]);
      }
    }
  }
  S.wrongMarks = S.wrongMarks.filter((m) => now - m.at < 650);
  for (const m of S.wrongMarks) {
    const a = 1 - (now - m.at) / 650, s = 13;
    g.globalAlpha = a;
    stroke(g, [[m.x - s, m.y - s], [m.x + s, m.y + s]], "#ff6b81", 4.4);
    stroke(g, [[m.x + s, m.y - s], [m.x - s, m.y + s]], "#ff6b81", 4.4);
    g.globalAlpha = 1;
  }
  if (S.reticle.show && S.running && !S.paused) {
    const { x, y } = S.reticle;
    g.beginPath(); g.arc(x, y, 17, 0, 7);
    g.strokeStyle = "rgba(255,243,214,.95)"; g.lineWidth = 2.4; g.stroke();
    stroke(g, [[x - 26, y], [x - 10, y]], "rgba(255,243,214,.8)", 2.2);
    stroke(g, [[x + 10, y], [x + 26, y]], "rgba(255,243,214,.8)", 2.2);
    stroke(g, [[x, y - 26], [x, y - 10]], "rgba(255,243,214,.8)", 2.2);
    stroke(g, [[x, y + 10], [x, y + 26]], "rgba(255,243,214,.8)", 2.2);
    circ(g, x, y, 2.2, "#ffd97a");
  }
}
function drawLens(g, source, x, y) {
  const R = 74, zoom = 1.9;
  g.save();
  g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
  g.drawImage(source, x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom, x - R, y - R, R * 2, R * 2);
  g.restore();
  g.beginPath(); g.arc(x, y, R, 0, 7);
  g.strokeStyle = "rgba(12,16,20,.7)"; g.lineWidth = 7; g.stroke();
  g.beginPath(); g.arc(x, y, R, 0, 7);
  g.strokeStyle = "#e8b34b"; g.lineWidth = 3.2; g.stroke();
  g.beginPath(); g.arc(x, y, R - 5, 0, 7);
  g.strokeStyle = "rgba(255,243,214,.5)"; g.lineWidth = 1.4; g.stroke();
  stroke(g, [[x - 11, y], [x + 11, y]], "rgba(255,107,129,.85)", 1.8);
  stroke(g, [[x, y - 11], [x, y + 11]], "rgba(255,107,129,.85)", 1.8);
}
function render(now) {
  const activeSet = new Set(S.active);
  plate().paint(offL.getContext("2d"), new Set(), simT);
  plate().paint(offR.getContext("2d"), activeSet, simT);
  for (const [cv, off] of [[cvL, offL], [cvR, offR]]) {
    const g = cv.getContext("2d");
    g.drawImage(off, 0, 0);
    drawMarkers(g, now);
    if (S.hover && save.lens && S.running && !S.paused && !$("chkLens").disabled) {
      drawLens(g, off, S.hover.x, S.hover.y);
    }
    if (S.paused) {
      g.fillStyle = "rgba(10,8,14,.55)"; g.fillRect(0, 0, PW, PH);
      g.fillStyle = "#ffd97a"; g.font = "700 34px Georgia, serif"; g.textAlign = "center";
      g.fillText("❚❚ PAUSED", PW / 2, PH / 2);
    }
  }
}
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (S.running && !S.paused && !S.over) {
    simT += dt;
    S.elapsed += dt;
    if (MODES[S.mode].timer === "down") {
      S.timeLeft -= dt;
      const sec = Math.ceil(S.timeLeft);
      if (sec <= 10 && sec !== S.lastTickSec && sec > 0) { S.lastTickSec = sec; AtlasAudio.tick(); }
      if (S.timeLeft <= 0) { S.timeLeft = 0; updateClock(); finishRun(false); }
    }
    if (S.mode === "ghost" && !S.over) {
      S.ghostNext -= dt;
      if (S.ghostNext <= 0) {
        S.ghostFound += 1;
        S.ghostNext = 12 + Math.random() * 9;
        AtlasAudio.ghost();
        updateHud();
        if (S.ghostFound >= S.active.length) { finishRun(false); }
        else setTicker("The Ghost Cartographer circles another error — <b>" + S.ghostFound + " of " + S.active.length + "</b>. You have " + S.found.size + ".");
      }
    }
    updateClock();
  } else if (!S.paused) {
    simT += dt * 0.35;
  }
  render(now);
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
function canvasPos(ev, cv) {
  const rect = cv.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * PW,
    y: (ev.clientY - rect.top) / rect.height * PH,
  };
}
for (const cv of [cvL, cvR]) {
  cv.addEventListener("pointermove", (ev) => { S.hover = canvasPos(ev, cv); S.reticle.show = false; });
  cv.addEventListener("pointerleave", () => { S.hover = null; });
  cv.addEventListener("pointerdown", (ev) => {
    const p = canvasPos(ev, cv);
    S.reticle.x = p.x; S.reticle.y = p.y;
    markAt(p.x, p.y);
  });
  cv.addEventListener("keydown", (ev) => {
    const step = ev.shiftKey ? 26 : 9;
    const k = ev.key;
    if (k.startsWith("Arrow")) {
      ev.preventDefault();
      S.reticle.show = true; S.hover = null;
      if (k === "ArrowLeft") S.reticle.x = Math.max(8, S.reticle.x - step);
      if (k === "ArrowRight") S.reticle.x = Math.min(PW - 8, S.reticle.x + step);
      if (k === "ArrowUp") S.reticle.y = Math.max(8, S.reticle.y - step);
      if (k === "ArrowDown") S.reticle.y = Math.min(PH - 8, S.reticle.y + step);
    } else if (k === "Enter" || k === " ") {
      ev.preventDefault();
      S.reticle.show = true;
      markAt(S.reticle.x, S.reticle.y);
    }
  });
}
document.addEventListener("keydown", (ev) => {
  if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA")) return;
  const k = ev.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "m") showMap();
  else if (k === "j") showJournal();
  else if (k === "p" || k === "escape") togglePause();
});

/* ---------- overlay sheets ---------- */
function openSheet(html) {
  $("sheetBody").innerHTML = html;
  $("overlay").hidden = false;
  AtlasAudio.page();
}
function closeSheet() { $("overlay").hidden = true; }
$("sheetClose").addEventListener("click", () => { AtlasAudio.click(); closeSheet(); });
$("overlay").addEventListener("pointerdown", (ev) => { if (ev.target === $("overlay")) closeSheet(); });

function starsHtml(n) {
  let out = "";
  for (let i = 0; i < 3; i++) out += i < n ? "★" : "<span class=\"off\">★</span>";
  return out;
}
function showMenu() {
  const modeCards = Object.entries(MODES).map(([id, m]) => {
    const best = Math.max(0, ...PLATES.map((_, i) => save.best[id + ":" + i] || 0));
    return "<button type=\"button\" class=\"modeCard\" data-mode=\"" + id + "\">" +
      "<span class=\"mName\">" + m.name + "</span>" +
      "<span class=\"mDesc\">" + m.desc + "</span>" +
      (best ? "<span class=\"mBest\">BEST " + best + "</span>" : "") + "</button>";
  }).join("");
  openSheet(
    "<div class=\"sheetKicker\">EIGHT PLATES · EIGHTY QUIET ERRORS</div>" +
    "<h2 class=\"sheetTitle\" id=\"sheetTitle\">THE ALMOST ATLAS</h2>" +
    "<p class=\"sheetSub\">Every plate in this atlas was copied by a cartographer with ten small secrets.<br>" +
    "Find where the copy disagrees with the original — click either painting.</p>" +
    "<div class=\"modeGrid\">" + modeCards + "</div>" +
    "<div class=\"rowBtns\">" +
    "<button type=\"button\" id=\"menuMap\">▦ Atlas of Plates</button>" +
    "<button type=\"button\" id=\"menuJournal\">✎ Journal (" + journalCount() + "/80)</button>" +
    "<button type=\"button\" id=\"menuHelp\">? How to Play</button></div>"
  );
  $("sheetBody").querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      AtlasAudio.unlock(S.plateIdx); AtlasAudio.click();
      const mode = btn.dataset.mode;
      startRun(mode, mode === "expedition" ? Math.min(save.unlocked - 1, PLATES.length - 1) : S.plateIdx);
    });
  });
  $("menuMap").addEventListener("click", showMap);
  $("menuJournal").addEventListener("click", showJournal);
  $("menuHelp").addEventListener("click", showHelp);
}
function showMap() {
  const cards = PLATES.map((p, i) => {
    const locked = i >= save.unlocked;
    const found = (save.journal[String(i)] || []).length;
    return "<button type=\"button\" class=\"plateCard" + (locked ? " locked" : "") + (i === S.plateIdx ? " current" : "") +
      "\" data-plate=\"" + i + "\"" + (locked ? " disabled" : "") + ">" +
      "<span class=\"pNum\">PLATE " + p.num + "</span>" +
      "<span class=\"pName\">" + (locked ? "Uncharted" : p.name) + "</span>" +
      "<span class=\"pStars\">" + starsHtml(save.stars[i] || 0) + "</span>" +
      "<span class=\"mDesc\" style=\"display:block;font-size:12px;color:var(--ink-dim);font-style:italic;margin-top:4px\">" +
      (locked ? "Clear the plate before it." : found + "/10 errors journaled") + "</span></button>";
  }).join("");
  openSheet(
    "<div class=\"sheetKicker\">EXPEDITION</div>" +
    "<h2 class=\"sheetTitle\" id=\"sheetTitle\">ATLAS OF PLATES</h2>" +
    "<p class=\"sheetSub\">Choose a plate. Stars reward a clean eye: no wrong clicks, no hints.</p>" +
    "<div class=\"plateGrid\">" + cards + "</div>" +
    "<div class=\"rowBtns\"><button type=\"button\" id=\"mapMenu\">← All Modes</button></div>"
  );
  $("sheetBody").querySelectorAll("[data-plate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      AtlasAudio.unlock(S.plateIdx); AtlasAudio.click();
      startRun("expedition", Number(btn.dataset.plate));
    });
  });
  $("mapMenu").addEventListener("click", showMenu);
}
function showJournal() {
  let html = "<div class=\"sheetKicker\">FIELD NOTES</div>" +
    "<h2 class=\"sheetTitle\" id=\"sheetTitle\">THE JOURNAL</h2>" +
    "<p class=\"sheetSub\">" + journalCount() + " of 80 errors recorded. Every one has a name; most have an excuse.</p>" +
    "<div class=\"journalGrid\">";
  PLATES.forEach((p, i) => {
    html += "<div class=\"jPlate\">PLATE " + p.num + " · " + p.name.toUpperCase() + "</div>";
    const got = save.journal[String(i)] || [];
    for (const df of p.diffs) {
      const has = got.includes(df.id);
      html += "<div class=\"jItem" + (has ? " found" : "") + "\">" + (has ? df.name : "— not yet found —") + "</div>";
    }
  });
  html += "</div><div class=\"achGrid\">" + ACHIEVEMENTS.map((a) =>
    "<div class=\"ach" + (save.achievements.includes(a.id) ? " got" : "") + "\"><b>" +
    (save.achievements.includes(a.id) ? "✦ " : "○ ") + a.name + "</b>" + a.desc + "</div>").join("") + "</div>" +
    "<div class=\"rowBtns\"><button type=\"button\" id=\"journalBack\">← Back</button></div>";
  openSheet(html);
  $("journalBack").addEventListener("click", showMenu);
}
function showHelp() {
  openSheet(
    "<div class=\"sheetKicker\">CARTOGRAPHER'S HANDBOOK</div>" +
    "<h2 class=\"sheetTitle\" id=\"sheetTitle\">HOW TO PLAY</h2>" +
    "<p class=\"sheetSub\">Two paintings, side by side. The right one — the cartographer's copy — hides quiet errors.</p>" +
    "<div class=\"helpCols\">" +
    "<div><b>Click</b> either painting where they disagree. Found errors are circled in teal and numbered on both plates.</div>" +
    "<div>The big counter shows how many <b>remain</b>. The pips fill as you find them.</div>" +
    "<div><b>Echo Lens:</b> hover to magnify the same spot on both plates at once. Toggle it under the paintings.</div>" +
    "<div><b>Keyboard:</b> click a painting, move the reticle with <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> (hold <kbd>Shift</kbd> to hurry), mark with <kbd>Enter</kbd>.</div>" +
    "<div><kbd>H</kbd> hint (−100) · <kbd>M</kbd> atlas · <kbd>J</kbd> journal · <kbd>P</kbd> pause.</div>" +
    "<div><b>Combos:</b> consecutive finds pay more (+25 each step). A wrong click breaks the combo and costs 50.</div>" +
    "<div><b>Stars:</b> three for a flawless plate — no wrong clicks, no hints.</div>" +
    "<div><b>Journal:</b> every error you find is named and recorded. There are 80.</div>" +
    "</div>" +
    "<div class=\"rowBtns\">" +
    "<button type=\"button\" id=\"helpSound\">♪ Sound: " + (save.sound ? "on" : "off") + "</button>" +
    "<button type=\"button\" id=\"helpLens\">◎ Echo Lens: " + (save.lens ? "on" : "off") + "</button>" +
    "<button type=\"button\" id=\"helpMenu\">← All Modes</button></div>"
  );
  $("helpSound").addEventListener("click", () => { setSound(!save.sound); showHelp(); });
  $("helpLens").addEventListener("click", () => { setLens(!save.lens); showHelp(); });
  $("helpMenu").addEventListener("click", showMenu);
}
function togglePause() {
  if (!S.running || S.over) return;
  S.paused = !S.paused;
  AtlasAudio.click();
  if (S.paused) {
    openSheet(
      "<div class=\"sheetKicker\">PLATE " + plate().num + " · " + MODES[S.mode].name + "</div>" +
      "<h2 class=\"sheetTitle\" id=\"sheetTitle\">PAUSED</h2>" +
      "<p class=\"sheetSub\">" + S.found.size + " found · " + remain() + " remain · score " + S.score + "</p>" +
      "<button type=\"button\" class=\"bigBtn\" id=\"pauseResume\">▶ Resume</button>" +
      "<div class=\"rowBtns\"><button type=\"button\" id=\"pauseRestart\">↺ Restart plate</button>" +
      "<button type=\"button\" id=\"pauseMenu\">▦ All modes</button></div>"
    );
    $("pauseResume").addEventListener("click", togglePause);
    $("pauseRestart").addEventListener("click", () => { S.paused = false; startRun(S.mode, S.plateIdx); });
    $("pauseMenu").addEventListener("click", () => { S.paused = false; showMenu(); });
  } else {
    closeSheet();
  }
}
function showComplete(won, bonus) {
  const st = won ? starsFor() : 0;
  const title = won ? "PLATE COMPLETE" : (S.mode === "ghost" ? "THE GHOST WINS" : "TIME'S UP");
  const sub = won
    ? "Every quiet error on Plate " + plate().num + " is circled in gold. The atlas approves."
    : "You found " + S.found.size + " of " + S.active.length + ". The remaining " + remain() + " errors keep their secrets — this time.";
  openSheet(
    "<div class=\"sheetKicker\">PLATE " + plate().num + " · " + plate().name.toUpperCase() + " · " + MODES[S.mode].name + "</div>" +
    "<h2 class=\"sheetTitle\" id=\"sheetTitle\">" + title + "</h2>" +
    (won && S.mode === "expedition" ? "<div class=\"starsBig\">" + starsHtml(st) + "</div>" : "") +
    "<p class=\"sheetSub\">" + sub + "</p>" +
    "<table class=\"scoreTable\">" +
    "<tr><td>Errors found</td><td>" + S.found.size + " / " + S.active.length + "</td></tr>" +
    "<tr><td>Best combo</td><td>×" + Math.max(1, S.bestCombo) + "</td></tr>" +
    "<tr><td>Wrong clicks</td><td>" + S.mistakes + "</td></tr>" +
    "<tr><td>Hints used</td><td>" + S.hints + "</td></tr>" +
    "<tr><td>Time</td><td>" + fmtTime(S.elapsed) + "</td></tr>" +
    (won && bonus ? "<tr><td>Completion bonus</td><td>+" + bonus + "</td></tr>" : "") +
    "<tr class=\"total\"><td>Score</td><td>" + S.score + "</td></tr></table>" +
    "<div class=\"rowBtns\">" +
    (won && S.mode === "expedition" && S.plateIdx < PLATES.length - 1
      ? "<button type=\"button\" class=\"bigBtn\" id=\"compNext\" style=\"margin:0\">Next Plate →</button>" : "") +
    "<button type=\"button\" id=\"compRetry\">↺ Play again</button>" +
    "<button type=\"button\" id=\"compMap\">▦ Atlas</button>" +
    "<button type=\"button\" id=\"compMenu\">All modes</button></div>"
  );
  const next = $("compNext");
  if (next) next.addEventListener("click", () => { AtlasAudio.click(); startRun("expedition", S.plateIdx + 1); });
  $("compRetry").addEventListener("click", () => { AtlasAudio.click(); startRun(S.mode, S.plateIdx); });
  $("compMap").addEventListener("click", showMap);
  $("compMenu").addEventListener("click", showMenu);
}

/* ---------- chrome wiring ---------- */
function setSound(on) {
  save.sound = on; persist();
  AtlasAudio.setEnabled(on);
  $("btnSound").textContent = on ? "♪ Sound on" : "♪ Sound off";
}
function setLens(on) {
  save.lens = on; persist();
  $("chkLens").checked = on;
  if (!on) S.hover = null;
}
$("btnHint").addEventListener("click", useHint);
$("btnMap").addEventListener("click", showMap);
$("btnJournal").addEventListener("click", showJournal);
$("btnHelp").addEventListener("click", showHelp);
$("btnPause").addEventListener("click", togglePause);
$("btnRestart").addEventListener("click", () => { AtlasAudio.click(); startRun(S.mode, S.plateIdx); });
$("btnSound").addEventListener("click", () => { AtlasAudio.unlock(S.plateIdx); setSound(!save.sound); });
$("chkLens").addEventListener("change", (ev) => setLens(ev.target.checked));
document.addEventListener("pointerdown", () => AtlasAudio.unlock(S.plateIdx), { once: true });

/* ---------- boot ---------- */
(function boot() {
  const params = new URLSearchParams(location.search);
  const plateParam = Number(params.get("plate"));
  const modeParam = params.get("mode");
  setSound(save.sound);
  setLens(save.lens);
  startRun(MODES[modeParam] ? modeParam : "expedition",
    Number.isInteger(plateParam) && plateParam >= 0 && plateParam < PLATES.length ? plateParam : 0);
  if (!params.has("plate") && !params.has("mode")) showMenu();
  requestAnimationFrame(frame);
})();
