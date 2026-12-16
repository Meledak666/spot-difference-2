/* THE ALMOST ATLAS — procedural plate painters.
   Every plate is painted twice from the same code: the original, and the
   cartographer's copy, whose ten quiet errors are switched on by id.
   Animation uses one shared clock for both panels, so nothing that moves
   can ever look like a difference. */
"use strict";
const PW = 640, PH = 480;

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}
function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } }
function ell(g, x, y, rx, ry, fill, rot) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function rrect(g, x, y, w, h, r, fill) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function poly(g, pts, fill) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); }
}
function stroke(g, pts, color, w) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
}
function glow(g, x, y, r, color) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function stars(g, seed, n, yMax, t, tint) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * PW, y = r() * yMax, s = 0.6 + r() * 1.7, ph = r() * 7;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + ph));
    g.globalAlpha = a; circ(g, x, y, s, tint || "#fff6dd");
    if (s > 1.9) { g.globalAlpha = a * 0.5; stroke(g, [[x - 5, y], [x + 5, y]], tint || "#fff6dd", 1); stroke(g, [[x, y - 5], [x, y + 5]], tint || "#fff6dd", 1); }
  }
  g.globalAlpha = 1;
}
function speckle(g, seed, n, x0, y0, x1, y1, color, maxR) {
  const r = rng(seed); g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.12 + r() * 0.3;
    g.beginPath(); g.arc(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 0.6 + r() * (maxR || 2), 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function pine(g, x, y, s, dark, snow) {
  g.fillStyle = "#3a2a1a"; g.fillRect(x - 2.4 * s, y - 12 * s, 4.8 * s, 13 * s);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, top = y - (30 + i * 20) * s, bot = y - (8 + i * 18) * s;
    poly(g, [[x - w / 2, bot], [x + w / 2, bot], [x, top]], dark);
    if (snow) poly(g, [[x - w * 0.26, bot - 9 * s], [x + w * 0.26, bot - 9 * s], [x, top]], "rgba(240,248,255,.85)");
  }
}
function cloudPuff(g, x, y, s, color, alpha) {
  g.globalAlpha = alpha; g.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-26, 6, 19], [27, 7, 20], [-8, -11, 20], [14, -9, 17]]) {
    g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * 0.62 * s, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function birdMark(g, x, y, s, color, flap) {
  const f = Math.sin(flap) * 3 * s;
  stroke(g, [[x - 9 * s, y + f], [x - 2 * s, y - 2 * s], [x + 2 * s, y - 2 * s], [x + 9 * s, y + f]], color, 1.8 * s);
}
function windowLit(g, x, y, w, h, lit) {
  rrect(g, x, y, w, h, 2, lit ? "#ffd97a" : "#1c2733");
  if (lit) glow(g, x + w / 2, y + h / 2, w * 1.5, "rgba(255,200,90,.28)");
  g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 1.4; g.strokeRect(x, y, w, h);
  stroke(g, [[x + w / 2, y], [x + w / 2, y + h]], "rgba(0,0,0,.4)", 1.2);
}
function vignette(g) {
  const gr = g.createRadialGradient(320, 235, 250, 320, 240, 470);
  gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(5,3,10,.42)");
  g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  g.strokeStyle = "rgba(255,240,200,.14)"; g.lineWidth = 2; g.strokeRect(5, 5, PW - 10, PH - 10);
}
function ridge(g, seed, base, amp, color, snowLine) {
  const r = rng(seed), pts = [[-10, PH]];
  let x = -10;
  while (x < PW + 10) { pts.push([x, base - r() * amp]); x += 46 + r() * 70; }
  pts.push([PW + 10, PH]); poly(g, pts, color);
  if (snowLine) {
    g.fillStyle = "rgba(242,248,255,.9)";
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i];
      if (py < snowLine) poly(g, [[px - 17, py + 19], [px + 17, py + 19], [px, py]], "rgba(242,248,255,.88)");
    }
  }
  return pts;
}

/* ================= PLATE I — AURORA OBSERVATORY ================= */
const plateAurora = {
  num: "I", name: "Aurora Observatory", sub: "where the sky keeps its green ledger",
  diffs: [
    { id: "moon", x: 558, y: 68, r: 34, name: "The Moon, Whole or Bitten", lore: "The copyist bit the moon. The original keeps it whole." },
    { id: "scope", x: 166, y: 230, r: 36, name: "The Telescope's Ambition", lore: "One telescope hunts comets; the other has given up and points at the roof." },
    { id: "flag", x: 188, y: 186, r: 28, name: "The Dome Flag", lore: "Gold for a clear night, rose for a warning. Someone changed the forecast." },
    { id: "shoot", x: 352, y: 92, r: 36, name: "The Vanishing Wish", lore: "A shooting star, present in one sky, already spent in the other." },
    { id: "owl", x: 92, y: 292, r: 32, name: "The Night Watchman", lore: "The owl audits both plates. In the copy, it has clocked out." },
    { id: "cabinwin", x: 486, y: 366, r: 28, name: "The Cabin Window", lore: "Somebody is awake in the original. In the copy, they never were." },
    { id: "bulbs", x: 336, y: 326, r: 34, name: "The Fifth Bulb", lore: "Festoon lights between cabin and pole — count the warm ones." },
    { id: "pine", x: 602, y: 356, r: 32, name: "The Missing Pine", lore: "A young pine at the plate's edge, quietly felled by the copyist." },
    { id: "sled", x: 516, y: 424, r: 34, name: "The Sled's New Coat", lore: "Red paint in one winter, teal in the other. The sled has opinions." },
    { id: "fox", x: 296, y: 438, r: 34, name: "The Fox in the Snow", lore: "It crosses only the original. The copy's snow is undisturbed." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#060b24"], [0.45, "#0d1d3d"], [0.75, "#173a4d"], [1, "#1d4a52"]]);
    g.fillRect(0, 0, PW, PH);
    stars(g, 11, 110, 300, t);
    // aurora ribbons
    for (let band = 0; band < 3; band++) {
      g.beginPath();
      for (let x = -20; x <= PW + 20; x += 16) {
        const y = 58 + band * 30 + Math.sin(x * 0.011 + t * 0.5 + band * 1.7) * 22 + Math.sin(x * 0.004 - t * 0.23) * 14;
        x === -20 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      for (let x = PW + 20; x >= -20; x -= 16) {
        const y = 118 + band * 30 + Math.sin(x * 0.011 + t * 0.5 + band * 1.7) * 22;
        g.lineTo(x, y);
      }
      g.closePath();
      g.fillStyle = grad(g, 0, 30 + band * 30, 0, 150 + band * 30,
        [[0, "rgba(64,255,190,0)"], [0.4, band === 1 ? "rgba(120,90,255,.20)" : "rgba(64,255,190,.30)"], [1, "rgba(64,255,190,0)"]]);
      g.fill();
    }
    if (!d("shoot")) {
      const sx = 330 + (t * 14) % 60, sy = 78 + ((t * 14) % 60) * 0.35;
      stroke(g, [[sx - 44, sy - 15], [sx, sy]], "rgba(255,246,220,.9)", 2.4);
      glow(g, sx, sy, 16, "rgba(255,240,200,.7)");
    }
    // moon
    glow(g, 558, 68, 62, "rgba(220,232,255,.30)");
    circ(g, 558, 68, 27, "#eef3ff");
    speckle(g, 5, 9, 538, 48, 578, 88, "#b9c6de", 4);
    if (d("moon")) circ(g, 574, 58, 23, "#0a1730");
    ridge(g, 21, 330, 120, "#16283f", 268);
    ridge(g, 33, 372, 84, "#1d3550", 318);
    // snow field
    g.fillStyle = grad(g, 0, 356, 0, PH, [[0, "#cfe2f2"], [1, "#8fb2cf"]]);
    g.beginPath(); g.moveTo(0, 386);
    for (let x = 0; x <= PW; x += 32) g.lineTo(x, 382 + Math.sin(x * 0.02) * 7);
    g.lineTo(PW, PH); g.lineTo(0, PH); g.closePath(); g.fill();
    speckle(g, 8, 130, 0, 392, PW, PH, "#ffffff", 1.6);
    // observatory
    const ox = 176;
    g.fillStyle = "#2c3e55"; g.fillRect(ox - 58, 300, 116, 92);
    g.fillStyle = "#22334a"; g.fillRect(ox - 58, 300, 116, 12);
    speckle(g, 14, 40, ox - 56, 314, ox + 56, 390, "#8fb2cf", 2);
    windowLit(g, ox - 40, 330, 22, 30, true);
    windowLit(g, ox + 18, 330, 22, 30, false);
    rrect(g, ox - 11, 348, 22, 44, 8, "#182636");
    circ(g, ox, 356, 3, "#e8b34b");
    // dome
    g.beginPath(); g.arc(ox, 302, 62, Math.PI, 0); g.closePath();
    g.fillStyle = grad(g, ox - 62, 240, ox + 62, 302, [[0, "#7d97b5"], [0.5, "#a9c2da"], [1, "#5d7896"]]); g.fill();
    g.strokeStyle = "rgba(20,35,55,.5)"; g.lineWidth = 2;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      g.beginPath(); g.moveTo(ox + Math.sin(a) * 62, 302 - Math.cos(a) * 62);
      g.quadraticCurveTo(ox + Math.sin(a) * 30, 262, ox, 242); g.stroke();
    }
    poly(g, [[ox - 8, 302], [ox + 30, 302], [ox + 16, 244], [ox - 2, 244]], "#0d1626");
    // telescope
    g.save(); g.translate(ox + 14, 268); g.rotate(d("scope") ? 0.5 : -0.72);
    rrect(g, -6, -52, 15, 58, 6, "#c8a24a"); rrect(g, -8, -58, 19, 12, 4, "#8a6420");
    circ(g, 1, -52, 5, "#bfe8ff"); g.restore();
    stroke(g, [[ox + 14, 268], [ox + 2, 300]], "#101c2c", 5);
    stroke(g, [[ox + 14, 268], [ox + 28, 300]], "#101c2c", 5);
    // flag
    stroke(g, [[ox, 242], [ox, 176]], "#dfe9f5", 2.6);
    poly(g, [[ox, 176], [ox + 27, 183 + Math.sin(t * 3) * 2], [ox, 192]], d("flag") ? "#ff6b81" : "#e8b34b");
    // cabin
    const cx = 462;
    g.fillStyle = "#4a3220"; g.fillRect(cx - 52, 338, 104, 58);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#543a24" : "#45301e"; g.fillRect(cx - 52, 338 + i * 15, 104, 7); }
    poly(g, [[cx - 62, 342], [cx + 62, 342], [cx, 300]], "#5d4028");
    poly(g, [[cx - 62, 342], [cx + 62, 342], [cx, 300]], "rgba(0,0,0,0)");
    poly(g, [[cx - 40, 322], [cx + 40, 322], [cx, 300]], "#e8f2fb");
    g.fillStyle = "#6a4a2c"; g.fillRect(cx + 30, 306, 13, 30);
    for (let i = 0; i < 4; i++) {
      const sy = 300 - ((t * 16 + i * 17) % 64);
      g.globalAlpha = 0.35 - i * 0.06; circ(g, cx + 37 + Math.sin(t + i) * 5 + (300 - sy) * 0.18, sy, 6 + (300 - sy) * 0.14, "#dfe9f5");
    }
    g.globalAlpha = 1;
    windowLit(g, cx - 38, 354, 24, 26, true);
    windowLit(g, cx + 14, 354, 24, 26, !d("cabinwin"));
    rrect(g, cx - 9, 356, 18, 40, 4, "#33241a");
    // festoon bulbs cabin -> pole
    stroke(g, [[cx - 52, 330], [336, 318], [268, 334]], "rgba(10,16,26,.8)", 1.8);
    const bulbCols = ["#ffd97a", "#ff6b81", "#39d0c4", "#ffd97a", "#ff9d5c", "#ffd97a", "#39d0c4"];
    for (let i = 0; i < 7; i++) {
      const bx = 404 - i * 21, by = 326 + Math.sin(i * 0.9) * 5 + (i === 3 ? 6 : 0);
      const col = d("bulbs") && i === 3 ? "#3a4a5a" : bulbCols[i];
      glow(g, bx, by, 13, col === "#3a4a5a" ? "rgba(0,0,0,0)" : "rgba(255,210,110,.35)");
      circ(g, bx, by, 4.4, col);
    }
    stroke(g, [[268, 334], [268, 398]], "#2a1e12", 5);
    // pines + owl
    pine(g, 52, 402, 1.5, "#12283a", true); pine(g, 92, 398, 1.9, "#0f2233", true);
    pine(g, 560, 404, 1.35, "#12283a", true);
    if (!d("pine")) pine(g, 604, 400, 1.15, "#0f2233", true);
    pine(g, 330, 396, 0.9, "#16304a", true);
    if (!d("owl")) {
      ell(g, 92, 296, 11, 14, "#8a6a44"); circ(g, 92, 284, 9.5, "#a07a4e");
      circ(g, 88.5, 283, 3.4, "#fff3d6"); circ(g, 95.5, 283, 3.4, "#fff3d6");
      circ(g, 88.5, 283, 1.7, "#10131c"); circ(g, 95.5, 283, 1.7, "#10131c");
      poly(g, [[89, 288], [95, 288], [92, 292]], "#e8b34b");
      poly(g, [[84, 276], [88, 282], [82, 282]], "#8a6a44"); poly(g, [[100, 276], [96, 282], [102, 282]], "#8a6a44");
    }
    // sled
    const sledCol = d("sled") ? "#1f8a80" : "#c73e4e";
    stroke(g, [[478, 440], [552, 440]], "#5d4028", 4);
    stroke(g, [[552, 440], [562, 428]], "#5d4028", 4);
    rrect(g, 486, 418, 58, 13, 5, sledCol);
    for (let i = 0; i < 4; i++) stroke(g, [[494 + i * 14, 431], [494 + i * 14, 440]], "#5d4028", 3.4);
    rrect(g, 500, 402, 30, 17, 4, "#7a5a34"); stroke(g, [[500, 410], [530, 410]], "#e8b34b", 2.4);
    // fox
    if (!d("fox")) {
      const fx = 296, fy = 440;
      ell(g, fx, fy, 21, 10, "#d97a3a");
      poly(g, [[fx + 14, fy - 6], [fx + 30, fy - 13], [fx + 27, fy + 2]], "#d97a3a");
      poly(g, [[fx + 18, fy - 11], [fx + 20, fy - 19], [fx + 24, fy - 12]], "#b85c28");
      poly(g, [[fx - 18, fy - 4], [fx - 38, fy - 12], [fx - 34, fy + 4]], "#c96a30");
      poly(g, [[fx - 38, fy - 12], [fx - 30, fy - 9], [fx - 34, fy + 4]], "#fff3e2");
      for (const lx of [-12, 10]) stroke(g, [[fx + lx, fy + 8], [fx + lx, fy + 17]], "#8a4a20", 4);
      circ(g, fx + 26, fy - 8, 1.8, "#10131c");
      speckle(g, 19, 12, fx - 60, fy + 14, fx + 40, fy + 20, "#ffffff", 2);
    }
    // falling snow
    const r = rng(77);
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 46; i++) {
      const x = (r() * PW + t * 12) % PW, y = (r() * PH + t * (16 + r() * 20)) % PH;
      g.globalAlpha = 0.25 + r() * 0.5; g.beginPath(); g.arc(x, y, 1 + r() * 1.8, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    vignette(g);
  },
};

/* ================= PLATE II — SKY HARBOR AT DUSK ================= */
const plateHarbor = {
  num: "II", name: "Sky Harbor at Dusk", sub: "where the airships come home to roost",
  diffs: [
    { id: "stripe", x: 196, y: 128, r: 38, name: "The Airship's Stripe", lore: "Crimson livery or teal — the harbor master insists it matters." },
    { id: "clock", x: 452, y: 238, r: 32, name: "The Clock That Lies", lore: "One tower says six, the other says nine. The ships believe neither." },
    { id: "balloon", x: 540, y: 118, r: 32, name: "The Third Balloon", lore: "A small balloon, present at dusk in one sky only." },
    { id: "birds", x: 356, y: 92, r: 36, name: "The Fifth Bird", lore: "The flock crosses in formation. Count them twice." },
    { id: "sign", x: 320, y: 392, r: 38, name: "The Harbor Sign", lore: "SKY HARBOR, or SKY HARBOUR. Two nations claim this dock." },
    { id: "gondola", x: 196, y: 196, r: 32, name: "The Captain's Lamp", lore: "Lit means coming home. Dark means still deciding." },
    { id: "beam", x: 84, y: 300, r: 36, name: "The Lighthouse Beam", lore: "The beam sweeps one plate and sleeps through the other." },
    { id: "banner", x: 452, y: 330, r: 34, name: "The Festival Banner", lore: "Gold banner for the regatta, violet for the regatta's rival." },
    { id: "kite", x: 566, y: 262, r: 32, name: "The Rooftop Kite", lore: "Someone flies a kite from the east roof. In the copy, the string is cut." },
    { id: "ship2", x: 500, y: 168, r: 34, name: "The Distant Ship's Sail", lore: "The far airship flies a sail-fin — or it doesn't. Distance is no excuse." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#2b2350"], [0.38, "#6a3560"], [0.66, "#c95d4e"], [0.85, "#e89a52"], [1, "#7a4a3a"]]);
    g.fillRect(0, 0, PW, PH);
    stars(g, 41, 46, 150, t, "#ffe9c9");
    glow(g, 320, 356, 190, "rgba(255,170,80,.5)");
    circ(g, 320, 362, 44, "#ffd9a0"); circ(g, 320, 362, 36, "#ffe9c0");
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 137 + t * (4 + i)) % 760) - 60, cy = 60 + i * 44;
      cloudPuff(g, cx, cy, 0.9 + (i % 3) * 0.35, i % 2 ? "#4a3060" : "#8a4a62", 0.75);
    }
    cloudPuff(g, 120, 300, 1.5, "#5d3a5a", 0.8); cloudPuff(g, 540, 316, 1.4, "#5d3a5a", 0.8);
    // birds
    const nb = d("birds") ? 4 : 5;
    for (let i = 0; i < nb; i++) birdMark(g, 316 + i * 22, 84 + Math.abs(i - 2) * 9, 1, "#241a33", t * 6 + i);
    // main airship
    const ax = 196, ay = 128 + Math.sin(t * 0.7) * 4;
    ell(g, ax, ay, 104, 40, grad(g, ax, ay - 40, ax, ay + 40, [[0, "#f2d8a8"], [0.55, "#d9a86a"], [1, "#a8763e"]]));
    g.save(); g.beginPath(); g.ellipse(ax, ay, 104, 40, 0, 0, 7); g.clip();
    g.fillStyle = d("stripe") ? "#1f8a80" : "#b83a4a";
    g.fillRect(ax - 104, ay - 13, 208, 24);
    g.fillStyle = "rgba(255,240,210,.85)"; g.fillRect(ax - 104, ay - 17, 208, 4); g.fillRect(ax - 104, ay + 11, 208, 4);
    for (let i = -3; i <= 3; i++) stroke(g, [[ax + i * 26, ay - 40], [ax + i * 26, ay + 40]], "rgba(90,55,25,.35)", 2);
    g.restore();
    poly(g, [[ax - 98, ay - 6], [ax - 128, ay - 30], [ax - 124, ay + 4]], "#8a5a30");
    poly(g, [[ax - 98, ay + 8], [ax - 126, ay + 30], [ax - 122, ay - 2]], "#75502a");
    circ(g, ax + 96, ay, 7, "#6a4520");
    stroke(g, [[ax - 40, ay + 34], [ax - 30, ay + 58]], "#4a3220", 2.4);
    stroke(g, [[ax + 40, ay + 34], [ax + 30, ay + 58]], "#4a3220", 2.4);
    rrect(g, ax - 42, ay + 56, 84, 26, 9, "#5d3d22");
    rrect(g, ax - 42, ay + 56, 84, 8, 4, "#7a5230");
    for (let i = 0; i < 4; i++) windowLit(g, ax - 34 + i * 19, ay + 64, 12, 12, i === 1 ? !d("gondola") : i !== 2);
    circ(g, ax + 48, ay + 69, 6, "#3a2a18");
    stroke(g, [[ax + 48, ay + 56], [ax + 48, ay + 82]], "#d9c9a8", 2.6);
    // distant airship
    const bx = 500, by = 168 + Math.sin(t * 0.55 + 2) * 3;
    ell(g, bx, by, 58, 23, grad(g, bx, by - 23, bx, by + 23, [[0, "#c9a8d9"], [1, "#7a5a9a"]]));
    g.save(); g.beginPath(); g.ellipse(bx, by, 58, 23, 0, 0, 7); g.clip();
    g.fillStyle = "#4a3570"; g.fillRect(bx - 58, by - 6, 116, 11); g.restore();
    if (!d("ship2")) poly(g, [[bx - 52, by - 4], [bx - 78, by - 26], [bx - 74, by + 6]], "#5d4480");
    rrect(g, bx - 24, by + 30, 48, 15, 6, "#4a3570");
    stroke(g, [[bx - 18, by + 20], [bx - 14, by + 30]], "#33244d", 2);
    stroke(g, [[bx + 18, by + 20], [bx + 14, by + 30]], "#33244d", 2);
    // balloons
    const balloon = (x, y, s, c1, c2) => {
      ell(g, x, y, 17 * s, 21 * s, c1);
      g.save(); g.beginPath(); g.ellipse(x, y, 17 * s, 21 * s, 0, 0, 7); g.clip();
      g.fillStyle = c2; g.fillRect(x - 6 * s, y - 22 * s, 12 * s, 44 * s); g.restore();
      stroke(g, [[x - 8 * s, y + 18 * s], [x - 6 * s, y + 30 * s]], "#33241a", 1.6);
      stroke(g, [[x + 8 * s, y + 18 * s], [x + 6 * s, y + 30 * s]], "#33241a", 1.6);
      rrect(g, x - 7 * s, y + 30 * s, 14 * s, 10 * s, 2, "#6a4a2c");
    };
    balloon(84, 150 + Math.sin(t * 0.8) * 4, 1, "#c73e4e", "#f2d8a8");
    balloon(596, 96 + Math.cos(t * 0.6) * 4, 0.8, "#1f8a80", "#ffd97a");
    if (!d("balloon")) balloon(540, 118 + Math.sin(t * 0.9 + 1) * 3, 0.62, "#7a5fd0", "#f2d8a8");
    // rooftops silhouette
    g.fillStyle = "#2e2138";
    const roofs = [[0, 392, 90], [78, 368, 74], [146, 400, 96], [238, 378, 70], [520, 386, 120], [420, 404, 104]];
    for (const [x, y, w] of roofs) { g.fillRect(x, y, w, PH - y); poly(g, [[x - 4, y], [x + w + 4, y], [x + w / 2, y - 26]], "#241a30"); }
    const r = rng(9);
    for (let i = 0; i < 42; i++) {
      const x = r() * PW, y = 392 + r() * 76;
      if (r() > 0.35) { g.globalAlpha = 0.55 + r() * 0.45; g.fillStyle = "#ffd97a"; g.fillRect(x, y, 5, 7); }
    }
    g.globalAlpha = 1;
    // clock tower
    const tx = 452;
    g.fillStyle = "#3a2a44"; g.fillRect(tx - 26, 252, 52, 228);
    poly(g, [[tx - 34, 254], [tx + 34, 254], [tx, 196]], "#241a30");
    circ(g, tx, 192, 5, "#e8b34b");
    glow(g, tx, 238, 40, "rgba(255,217,122,.30)");
    circ(g, tx, 238, 24, "#f7ead0"); circ(g, tx, 238, 24, null);
    g.strokeStyle = "#8a6420"; g.lineWidth = 3; g.beginPath(); g.arc(tx, 238, 24, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      stroke(g, [[tx + Math.sin(a) * 19, 238 - Math.cos(a) * 19], [tx + Math.sin(a) * 22, 238 - Math.cos(a) * 22]], "#5d4028", 2);
    }
    const hourA = (d("clock") ? 9 : 6) * Math.PI / 6;
    stroke(g, [[tx, 238], [tx + Math.sin(hourA) * 13, 238 - Math.cos(hourA) * 13]], "#33241a", 4);
    stroke(g, [[tx, 238], [tx, 238 - 18]], "#33241a", 3);
    circ(g, tx, 238, 3, "#b83a4a");
    windowLit(g, tx - 9, 300, 18, 24, true);
    // lighthouse left
    const lx = 84;
    poly(g, [[lx - 17, 392], [lx + 17, 392], [lx + 11, 292], [lx - 11, 292]], "#e8ddc9");
    poly(g, [[lx - 15, 362], [lx + 15, 362], [lx + 13, 332], [lx - 13, 332]], "#b83a4a");
    rrect(g, lx - 13, 272, 26, 22, 3, "#33241a");
    circ(g, lx, 283, 8, "#ffd97a"); glow(g, lx, 283, 34, "rgba(255,217,122,.55)");
    poly(g, [[lx - 16, 274], [lx + 16, 274], [lx, 254]], "#241a30");
    if (!d("beam")) {
      const ba = Math.sin(t * 0.45) * 0.16;
      g.save(); g.translate(lx, 283); g.rotate(ba);
      const bg = grad(g, 0, 0, 300, 0, [[0, "rgba(255,230,160,.5)"], [1, "rgba(255,230,160,0)"]]);
      g.fillStyle = bg; poly(g, [[8, -7], [300, -44], [300, 40], [8, 7]], bg);
      g.restore();
    }
    // harbor sign
    rrect(g, 238, 376, 164, 34, 7, "#241a30");
    g.strokeStyle = "#e8b34b"; g.lineWidth = 2; g.strokeRect(242, 380, 156, 26);
    g.fillStyle = "#ffd97a"; g.font = "700 19px Georgia, serif"; g.textAlign = "center";
    g.fillText(d("sign") ? "SKY HARBOUR" : "SKY HARBOR", 320, 399);
    stroke(g, [[262, 410], [262, 440]], "#241a30", 6); stroke(g, [[378, 410], [378, 440]], "#241a30", 6);
    // banner strings
    const bannerCols = d("banner") ? ["#7a5fd0", "#cdbcf5", "#7a5fd0", "#cdbcf5", "#7a5fd0"] : ["#e8b34b", "#ff6b81", "#39d0c4", "#ff9d5c", "#e8b34b"];
    stroke(g, [[404, 318], [452, 338], [500, 318]], "rgba(20,14,28,.85)", 2);
    for (let i = 0; i < 5; i++) {
      const bx2 = 414 + i * 19, by2 = 324 + Math.sin(i * 0.8) * 4 + (i === 2 ? 5 : 0);
      poly(g, [[bx2, by2], [bx2 + 15, by2], [bx2 + 7.5, by2 + 19]], bannerCols[i]);
    }
    // kite
    if (!d("kite")) {
      const kx = 566 + Math.sin(t * 1.3) * 5, ky = 252 + Math.cos(t * 1.1) * 5;
      poly(g, [[kx, ky - 20], [kx + 15, ky], [kx, ky + 24], [kx - 15, ky]], "#ff6b81");
      poly(g, [[kx, ky - 20], [kx + 15, ky], [kx, ky]], "#ffd97a");
      stroke(g, [[kx, ky + 24], [kx - 8, ky + 52], [kx + 4, ky + 78]], "rgba(255,240,210,.75)", 1.6);
      for (let i = 0; i < 3; i++) circ(g, kx - 4 + i * 3, ky + 40 + i * 16, 3, i % 2 ? "#39d0c4" : "#ffd97a");
      stroke(g, [[kx + 2, ky + 78], [588, 392]], "rgba(255,240,210,.4)", 1.2);
    }
    vignette(g);
  },
};

/* ================= PLATE III — CORAL TRAMWAY ================= */
const plateCoral = {
  num: "III", name: "Coral Tramway", sub: "the 7:15 to the reef, mind the gap",
  diffs: [
    { id: "tramnum", x: 320, y: 252, r: 32, name: "The Tram's Number", lore: "The 7 goes to the reef. The 9 goes somewhere the map won't say." },
    { id: "passenger", x: 292, y: 300, r: 34, name: "The Quiet Passenger", lore: "Someone rides in the second window — or the seat was always empty." },
    { id: "turtle", x: 512, y: 150, r: 36, name: "The Turtle Commuter", lore: "She swims this route daily. In the copy, she took the day off." },
    { id: "fish", x: 116, y: 132, r: 36, name: "The Odd Fish Out", lore: "One fish in the school wears gold. Or is it rose? Look again." },
    { id: "coralcol", x: 84, y: 392, r: 36, name: "The Coral's Mood", lore: "Branch coral blushes pink in one plate, violet in the other." },
    { id: "diver", x: 556, y: 330, r: 34, name: "The Diver's Lamp", lore: "A lamp lit means 'all well'. Dark means the diver is reading the atlas." },
    { id: "arrow", x: 452, y: 398, r: 32, name: "The Signpost Arrow", lore: "REEF THIS WAY — but which way? The arrow has been turned." },
    { id: "starfish", x: 196, y: 438, r: 32, name: "The Third Starfish", lore: "Two starfish on the sand, or three. They move when unobserved." },
    { id: "jelly", x: 428, y: 96, r: 34, name: "The Jellyfish Lantern", lore: "It drifts above the tram line in one plate, gone in the other." },
    { id: "bubbles", x: 150, y: 300, r: 34, name: "The Bubble Column", lore: "A vent breathes bubbles beside the track — in one plate it holds its breath." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#7fd4d9"], [0.35, "#2e8fa8"], [0.75, "#155e7d"], [1, "#0d4258"]]);
    g.fillRect(0, 0, PW, PH);
    // god rays
    for (let i = 0; i < 5; i++) {
      const x = 60 + i * 130 + Math.sin(t * 0.4 + i) * 12;
      const rg = grad(g, x, 0, x + 60, 380, [[0, "rgba(255,255,230,.20)"], [1, "rgba(255,255,230,0)"]]);
      poly(g, [[x, 0], [x + 44, 0], [x + 110, 400], [x + 30, 400]], rg);
    }
    speckle(g, 23, 90, 0, 0, PW, 420, "#dffaff", 1.6);
    // far reef silhouettes
    ridge(g, 55, 430, 130, "rgba(13,66,88,.55)");
    // sand
    g.fillStyle = grad(g, 0, 404, 0, PH, [[0, "#e8d9a8"], [1, "#c9ae72"]]);
    g.beginPath(); g.moveTo(0, 424);
    for (let x = 0; x <= PW; x += 32) g.lineTo(x, 420 + Math.sin(x * 0.018 + 2) * 6);
    g.lineTo(PW, PH); g.lineTo(0, PH); g.closePath(); g.fill();
    speckle(g, 31, 110, 0, 424, PW, PH, "#fff3d0", 2);
    // track
    stroke(g, [[0, 398], [PW, 398]], "#5d4a30", 5);
    stroke(g, [[0, 410], [PW, 410]], "#5d4a30", 5);
    for (let x = 8; x < PW; x += 34) stroke(g, [[x, 392], [x, 416]], "#7a6238", 6);
    // kelp
    const kelp = (x, h, col) => {
      for (let s = -1; s <= 1; s++) {
        g.beginPath(); g.moveTo(x + s * 7, 430);
        for (let y = 0; y <= h; y += 14) g.lineTo(x + s * 7 + Math.sin(y * 0.05 + t * 1.2 + x) * 7, 430 - y);
        g.strokeStyle = col; g.lineWidth = 5; g.lineCap = "round"; g.stroke();
      }
    };
    kelp(40, 150, "#1e7a5a"); kelp(606, 170, "#17634a"); kelp(118, 90, "#238a66");
    // coral branches
    const coral = (x, y, s, col) => {
      const branch = (bx, by, ang, len, w) => {
        if (len < 9) { circ(g, bx, by, 4.4 * s, col); return; }
        const nx = bx + Math.cos(ang) * len, ny = by + Math.sin(ang) * len;
        stroke(g, [[bx, by], [nx, ny]], col, w);
        branch(nx, ny, ang - 0.5, len * 0.72, w * 0.75);
        branch(nx, ny, ang + 0.42, len * 0.72, w * 0.75);
      };
      branch(x, y, -Math.PI / 2, 34 * s, 7 * s);
    };
    coral(84, 438, 1.15, d("coralcol") ? "#9a6ad9" : "#ff7a9a");
    coral(150, 446, 0.8, "#ff9d5c");
    coral(560, 442, 0.95, "#ff7a9a");
    // anemone + shells
    for (const [x, y, c] of [[238, 446, "#39d0c4"], [492, 450, "#ff6b81"], [52, 458, "#ffd97a"]]) {
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.32;
        stroke(g, [[x, y], [x + Math.cos(a) * 15, y + Math.sin(a) * 15]], c, 3.4);
        circ(g, x + Math.cos(a) * 15, y + Math.sin(a) * 15, 2.6, c);
      }
    }
    // starfish
    const starfish = (x, y, s, col) => {
      g.save(); g.translate(x, y); g.rotate(0.4);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5 - Math.PI / 2;
        ell(g, Math.cos(a) * 9 * s, Math.sin(a) * 9 * s, 10 * s, 4.6 * s, col, a);
      }
      circ(g, 0, 0, 5.4 * s, col); g.restore();
    };
    starfish(168, 448, 1, "#ff9d5c"); starfish(224, 456, 0.8, "#ff6b81");
    if (!d("starfish")) starfish(196, 436, 0.9, "#e8b34b");
    // signpost
    stroke(g, [[452, 446], [452, 384]], "#6a4a2c", 7);
    g.save(); g.translate(452, 398); if (d("arrow")) g.scale(-1, 1);
    poly(g, [[-30, -11], [22, -11], [38, 0], [22, 11], [-30, 11]], "#8a6238");
    g.fillStyle = "#fff3d6"; g.font = "700 12px Georgia, serif"; g.textAlign = "center";
    g.fillText("REEF", 0, 4); g.restore();
    // tram
    const ty = 268 + Math.sin(t * 1.6) * 2;
    glow(g, 320, ty + 40, 150, "rgba(255,220,150,.18)");
    rrect(g, 196, ty, 248, 104, 26, grad(g, 0, ty, 0, ty + 104, [[0, "#f2c14e"], [0.6, "#e09a3a"], [1, "#b8762a"]]));
    rrect(g, 196, ty + 74, 248, 30, 14, "#8a4a3a");
    rrect(g, 214, ty - 20, 212, 26, 12, "#a85a3a");
    circ(g, 320, ty - 26, 10, "#ffd97a"); glow(g, 320, ty - 26, 30, "rgba(255,217,122,.6)");
    // number disc
    circ(g, 320, ty - 14, 17, "#fff3d6");
    g.strokeStyle = "#8a4a3a"; g.lineWidth = 3; g.beginPath(); g.arc(320, ty - 14, 17, 0, 7); g.stroke();
    g.fillStyle = "#8a4a3a"; g.font = "700 22px Georgia, serif"; g.textAlign = "center";
    g.fillText(d("tramnum") ? "9" : "7", 320, ty - 6);
    // windows with passengers
    for (let i = 0; i < 4; i++) {
      const wx = 218 + i * 56;
      rrect(g, wx, ty + 16, 44, 44, 10, "#bfeef2");
      g.strokeStyle = "#7a4a24"; g.lineWidth = 3; g.strokeRect(wx, ty + 16, 44, 44);
      const hasP = i === 0 || i === 2 || (i === 1 && !d("passenger"));
      if (hasP) {
        circ(g, wx + 22, ty + 38, 10, i === 2 ? "#7a4a6a" : "#3a5a7a");
        ell(g, wx + 22, ty + 58, 13, 9, i === 2 ? "#9a6a8a" : "#5a7a9a");
        if (i === 0) { poly(g, [[wx + 12, ty + 32], [wx + 32, ty + 32], [wx + 22, ty + 22]], "#c73e4e"); }
      }
      g.globalAlpha = 0.35; poly(g, [[wx + 4, ty + 56], [wx + 20, ty + 20], [wx + 30, ty + 20], [wx + 14, ty + 56]], "#ffffff"); g.globalAlpha = 1;
    }
    circ(g, 210, ty + 88, 9, "#ffd97a"); glow(g, 210, ty + 88, 26, "rgba(255,217,122,.5)");
    circ(g, 430, ty + 88, 9, "#ffd97a"); glow(g, 430, ty + 88, 26, "rgba(255,217,122,.5)");
    for (const wx of [240, 400]) { circ(g, wx, ty + 116, 17, "#33241a"); circ(g, wx, ty + 116, 7, "#8a6238"); }
    // fish school
    const fish = (x, y, s, col, dir) => {
      ell(g, x, y, 13 * s, 6.4 * s, col);
      poly(g, [[x - dir * 11 * s, y], [x - dir * 20 * s, y - 7 * s], [x - dir * 20 * s, y + 7 * s]], col);
      circ(g, x + dir * 7 * s, y - 1.6 * s, 1.7 * s, "#0d2a3a");
    };
    for (let i = 0; i < 7; i++) {
      const fx = 78 + (i % 4) * 34 + Math.sin(t * 1.4 + i) * 4, fy = 104 + Math.floor(i / 4) * 30 + Math.cos(t * 1.7 + i * 2) * 4;
      fish(fx, fy, 0.9, i === 5 ? (d("fish") ? "#ff6b81" : "#ffd97a") : "#7fd4e8", 1);
    }
    fish(556, 216, 1.15, "#ff9d5c", -1); fish(516, 240, 0.85, "#ffd97a", -1);
    // turtle
    if (!d("turtle")) {
      const ux = 512 + Math.sin(t * 0.5) * 8, uy = 148 + Math.cos(t * 0.7) * 5;
      ell(g, ux - 34, uy + 12, 15, 6, "#3a8a6a", 0.6); ell(g, ux + 30, uy + 14, 15, 6, "#3a8a6a", -0.5);
      ell(g, ux, uy, 40, 25, "#2e7a5a");
      ell(g, ux, uy - 3, 31, 18, "#3f9a72");
      for (const [hx, hy] of [[-16, -8], [2, -12], [18, -6], [-8, 4], [12, 5]]) {
        poly(g, [[ux + hx - 8, uy + hy], [ux + hx, uy + hy - 7], [ux + hx + 8, uy + hy], [ux + hx, uy + hy + 7]], "#2e7a5a");
      }
      circ(g, ux + 46, uy - 2, 10, "#4aa87e"); circ(g, ux + 50, uy - 5, 2, "#0d2a3a");
      ell(g, ux + 26, uy - 18, 14, 5.6, "#3a8a6a", -0.7);
    }
    // jellyfish
    if (!d("jelly")) {
      const jx = 428 + Math.sin(t * 0.6) * 6, jy = 92 + Math.sin(t * 0.9) * 6;
      glow(g, jx, jy, 44, "rgba(255,150,200,.35)");
      g.beginPath(); g.arc(jx, jy, 24, Math.PI, 0); g.closePath();
      g.fillStyle = "rgba(255,170,210,.75)"; g.fill();
      g.beginPath(); g.arc(jx, jy, 15, Math.PI, 0); g.closePath();
      g.fillStyle = "rgba(255,210,235,.8)"; g.fill();
      for (let i = -2; i <= 2; i++) {
        g.beginPath(); g.moveTo(jx + i * 9, jy + 2);
        for (let s = 0; s <= 34; s += 8) g.lineTo(jx + i * 9 + Math.sin(s * 0.22 + t * 2.4 + i) * 4, jy + 2 + s);
        g.strokeStyle = "rgba(255,170,210,.8)"; g.lineWidth = 2.6; g.stroke();
      }
    }
    // bubble vent
    if (!d("bubbles")) {
      for (let i = 0; i < 9; i++) {
        const by = 392 - ((t * 34 + i * 26) % 190);
        const bx = 150 + Math.sin(t * 2 + i * 1.7) * 7;
        g.globalAlpha = 0.75; g.strokeStyle = "#dffaff"; g.lineWidth = 1.6;
        g.beginPath(); g.arc(bx, by, 3 + (i % 3) * 1.8, 0, 7); g.stroke();
        circ(g, bx - 2, by - 2, 1.3, "#ffffff");
      }
      g.globalAlpha = 1;
    }
    // diver
    const dx = 556, dy = 330 + Math.sin(t * 1.1) * 4;
    ell(g, dx, dy, 24, 10, "#24344a", 0.25);
    circ(g, dx - 26, dy - 8, 10, "#d9a878");
    g.beginPath(); g.arc(dx - 28, dy - 9, 10.5, Math.PI * 0.7, Math.PI * 1.9);
    g.strokeStyle = "#bfeef2"; g.lineWidth = 3.4; g.stroke();
    rrect(g, dx - 6, dy - 20, 26, 11, 5, "#c9d4de");
    stroke(g, [[dx + 20, dy + 4], [dx + 40, dy + 14]], "#24344a", 7);
    poly(g, [[dx + 40, dy + 14], [dx + 56, dy + 6], [dx + 54, dy + 22]], "#e8b34b");
    stroke(g, [[dx - 14, dy + 6], [dx - 30, dy + 20]], "#24344a", 6.4);
    if (!d("diver")) {
      circ(g, dx - 38, dy + 24, 5, "#ffd97a"); glow(g, dx - 38, dy + 24, 30, "rgba(255,217,122,.55)");
      const bg = grad(g, dx - 38, dy + 24, dx - 130, dy + 60, [[0, "rgba(255,230,160,.4)"], [1, "rgba(255,230,160,0)"]]);
      poly(g, [[dx - 38, dy + 20], [dx - 140, dy + 34], [dx - 140, dy + 84], [dx - 38, dy + 30]], bg);
    } else circ(g, dx - 38, dy + 24, 5, "#5a6a7a");
    for (let i = 0; i < 4; i++) {
      const by = dy - 24 - ((t * 26 + i * 15) % 56);
      g.globalAlpha = 0.7; g.strokeStyle = "#dffaff"; g.lineWidth = 1.4;
      g.beginPath(); g.arc(dx - 30 + Math.sin(t * 3 + i) * 4, by, 2.6 + i * 0.5, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
    vignette(g);
  },
};

/* ================= PLATE IV — OASIS CARAVAN ================= */
const plateOasis = {
  num: "IV", name: "Oasis Caravan", sub: "rest here; the desert is counting too",
  diffs: [
    { id: "saddle", x: 300, y: 318, r: 36, name: "The Saddle Blanket", lore: "Crimson weave or teal — the camel pretends not to care." },
    { id: "tentstripe", x: 118, y: 350, r: 36, name: "The Tent Stripe", lore: "One stripe on the big tent changed its mind about color." },
    { id: "coconuts", x: 478, y: 288, r: 34, name: "The Palm's Harvest", lore: "Three dates cluster under the fronds — or only two made the copy." },
    { id: "bucket", x: 430, y: 392, r: 32, name: "The Well Bucket", lore: "Raised full, or lowered empty. The rope remembers." },
    { id: "flagtent", x: 118, y: 258, r: 30, name: "The Camp Flag", lore: "A gold pennant means guests welcome. Rose means keep walking." },
    { id: "jars", x: 196, y: 424, r: 32, name: "The Water Jars", lore: "Three jars by the rug, or two. Thirst is a strict accountant." },
    { id: "smoke", x: 356, y: 392, r: 34, name: "The Cookfire Smoke", lore: "Smoke rises from the cookfire in one plate; in the other, lunch is cancelled." },
    { id: "rug", x: 256, y: 440, r: 34, name: "The Rug's Border", lore: "The woven border runs gold in one camp, violet in the other." },
    { id: "birdpalm", x: 556, y: 240, r: 30, name: "The Palm Bird", lore: "A hoopoe watches from the fronds — when the copyist allows it." },
    { id: "cloud", x: 168, y: 92, r: 38, name: "The Only Cloud", lore: "The desert's single cloud, present or politely absent." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#8ec9e8"], [0.4, "#cfe3d9"], [0.68, "#f2d9a0"], [1, "#e8b878"]]);
    g.fillRect(0, 0, PW, PH);
    glow(g, 96, 78, 110, "rgba(255,240,190,.75)");
    circ(g, 96, 78, 34, "#fff3c9"); circ(g, 96, 78, 27, "#ffedb5");
    if (!d("cloud")) cloudPuff(g, 168, 92, 1.05, "#ffffff", 0.92);
    cloudPuff(g, 470, 66, 0.8, "#ffffff", 0.8);
    birdMark(g, 330, 84, 1, "#5a4a3a", t * 5); birdMark(g, 362, 98, 0.8, "#5a4a3a", t * 5 + 2);
    // dunes
    const dune = (base, amp, col, seed) => {
      g.beginPath(); g.moveTo(0, PH);
      for (let x = 0; x <= PW; x += 20) g.lineTo(x, base + Math.sin(x * 0.008 + seed) * amp + Math.sin(x * 0.02 + seed * 2) * amp * 0.3);
      g.lineTo(PW, PH); g.closePath(); g.fillStyle = col; g.fill();
    };
    dune(268, 26, "#e3c188", 1); dune(322, 22, "#d9ad6e", 4); dune(392, 16, "#cfa15e", 8);
    speckle(g, 43, 120, 0, 330, PW, PH, "#fff0d0", 1.8);
    for (let i = 0; i < 7; i++) {
      stroke(g, [[30 + i * 88, 356 + (i % 3) * 26], [92 + i * 88, 348 + (i % 3) * 26]], "rgba(160,110,55,.35)", 2.4);
    }
    // oasis pool
    ell(g, 492, 446, 128, 26, "#2e8fa8");
    ell(g, 492, 442, 112, 20, "#4ab8cc");
    for (let i = 0; i < 5; i++) {
      const rx = 420 + i * 36 + Math.sin(t * 1.6 + i * 2) * 5;
      stroke(g, [[rx, 440 + (i % 2) * 9], [rx + 22, 440 + (i % 2) * 9]], "rgba(255,255,255,.65)", 2.2);
    }
    // palms
    const palm = (x, y, s, lean) => {
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + lean * 22 * s, y - 70 * s, x + lean * 44 * s, y - 128 * s);
      g.strokeStyle = "#7a5a38"; g.lineWidth = 9 * s; g.lineCap = "round"; g.stroke();
      for (let i = 0; i < 5; i++) stroke(g, [[x + lean * (10 + i * 8) * s - 5 * s, y - (26 + i * 24) * s], [x + lean * (10 + i * 8) * s + 5 * s, y - (26 + i * 24) * s]], "rgba(60,40,20,.4)", 2);
      const tx = x + lean * 44 * s, ty = y - 128 * s;
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (0.08 + i * 0.13);
        g.beginPath(); g.moveTo(tx, ty);
        g.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 40 * s,
          tx + Math.cos(a) * 78 * s, ty - Math.sin(a) * 40 * s + 34 * s);
        g.strokeStyle = i % 2 ? "#2e8a5a" : "#37a068"; g.lineWidth = 5.4 * s; g.stroke();
      }
      return [tx, ty];
    };
    const [p1x, p1y] = palm(512, 436, 1.28, -0.55);
    palm(586, 442, 1.05, 0.5);
    palm(64, 430, 0.9, 0.45);
    // date clusters
    const dates = (x, y, n) => { for (let i = 0; i < n; i++) circ(g, x + (i % 2) * 9 - 4, y + Math.floor(i / 2) * 9, 5, "#e07a2e"); };
    dates(p1x - 16, p1y + 14, d("coconuts") ? 4 : 7);
    dates(p1x + 14, p1y + 12, 6);
    if (!d("birdpalm")) {
      const bx = 556, by = 240;
      ell(g, bx, by, 11, 7, "#e09a4e", -0.3); circ(g, bx + 10, by - 6, 5.6, "#e09a4e");
      for (let i = 0; i < 4; i++) stroke(g, [[bx + 8, by - 10], [bx + 3 + i * 3.4, by - 19]], "#c73e4e", 2.4);
      stroke(g, [[bx + 15, by - 6], [bx + 24, by - 3]], "#33241a", 2);
      poly(g, [[bx - 9, by], [bx - 22, by + 8], [bx - 8, by + 7]], "#8a5a30");
      circ(g, bx + 11, by - 7, 1.5, "#10131c");
    }
    // big tent
    const tx = 118;
    poly(g, [[tx - 78, 396], [tx + 78, 396], [tx, 282]], grad(g, tx, 282, tx, 396, [[0, "#a8543a"], [1, "#7a3a28"]]));
    poly(g, [[tx - 78, 396], [tx - 26, 396], [tx, 282]], "rgba(255,220,180,.16)");
    for (let i = 0; i < 3; i++) {
      const y0 = 330 + i * 22, w0 = 44 + i * 15;
      stroke(g, [[tx - w0, y0], [tx + w0, y0]], i === 1 ? (d("tentstripe") ? "#1f8a80" : "#e8b34b") : "#e8d9b8", 6);
    }
    poly(g, [[tx - 20, 396], [tx + 20, 396], [tx, 336]], "#2e1a12");
    poly(g, [[tx - 20, 396], [tx, 336], [tx - 2, 396]], "#4a2c1c");
    stroke(g, [[tx, 282], [tx, 248]], "#5d4028", 3.4);
    poly(g, [[tx, 248], [tx + 30, 255 + Math.sin(t * 3.4) * 2], [tx, 264]], d("flagtent") ? "#ff6b81" : "#e8b34b");
    // small tent
    poly(g, [[540, 400], [626, 400], [583, 330]], "#8a6238");
    poly(g, [[566, 400], [600, 400], [583, 356]], "#33241a");
    stroke(g, [[540, 400], [626, 400]], "#6a4a2c", 4);
    // camels
    const camel = (x, y, s, blanket, flip) => {
      g.save(); g.translate(x, y); g.scale(flip * s, s);
      ell(g, 0, 0, 44, 21, "#c99a5e");
      ell(g, -6, -20, 19, 15, "#d4a868"); ell(g, 20, -17, 15, 12, "#c99a5e");
      g.beginPath(); g.moveTo(36, -8); g.quadraticCurveTo(52, -30, 50, -52);
      g.strokeStyle = "#c99a5e"; g.lineWidth = 13; g.lineCap = "round"; g.stroke();
      ell(g, 56, -56, 13, 8, "#d4a868", 0.35);
      circ(g, 60, -60, 2.2, "#33241a");
      poly(g, [[44, -62], [48, -70], [52, -62]], "#b8894e");
      for (const [lx, bend] of [[-30, 4], [-16, -3], [24, -4], [36, 5]]) {
        stroke(g, [[lx, 14], [lx + bend, 40], [lx + bend - 2, 64]], "#b8894e", 8);
        ell(g, lx + bend - 1, 66, 7, 3.4, "#a87a44");
      }
      stroke(g, [[-42, -6], [-52, 22]], "#b8894e", 5);
      circ(g, -53, 26, 4.4, "#8a6238");
      rrect(g, -24, -34, 40, 24, 5, blanket);
      for (let i = 0; i < 4; i++) stroke(g, [[-24, -28 + i * 6], [16, -28 + i * 6]], "rgba(255,240,210,.55)", 2.2);
      rrect(g, -14, -46, 22, 13, 4, "#7a4a2c");
      g.restore();
    };
    camel(300, 330, 1, d("saddle") ? "#1f8a80" : "#b83a4a", 1);
    camel(408, 356, 0.72, "#7a5fd0", -1);
    ell(g, 300, 402, 62, 8, "rgba(120,80,40,.35)");
    ell(g, 408, 410, 44, 6, "rgba(120,80,40,.3)");
    // cookfire
    const fx = 356, fy = 424;
    for (let i = 0; i < 6; i++) circ(g, fx - 20 + i * 8, fy + 8, 5.4, "#8a7a68");
    stroke(g, [[fx - 14, fy + 6], [fx + 14, fy - 2]], "#5d4028", 5);
    stroke(g, [[fx + 14, fy + 6], [fx - 14, fy - 2]], "#4a3220", 5);
    const fl = 1 + Math.sin(t * 9) * 0.14;
    poly(g, [[fx - 11, fy], [fx, fy - 30 * fl], [fx + 11, fy]], "#e07a2e");
    poly(g, [[fx - 6, fy], [fx, fy - 19 * fl], [fx + 6, fy]], "#ffd97a");
    glow(g, fx, fy - 8, 42, "rgba(255,160,70,.45)");
    rrect(g, fx - 13, fy - 44, 26, 17, 5, "#3a3f4a");
    stroke(g, [[fx - 18, fy - 44], [fx, fy - 58], [fx + 18, fy - 44]], "#33241a", 3);
    if (!d("smoke")) {
      for (let i = 0; i < 4; i++) {
        const sy = fy - 52 - ((t * 15 + i * 16) % 58);
        g.globalAlpha = 0.32 - i * 0.05;
        circ(g, fx + Math.sin(t * 1.6 + i * 2) * 6 + (fy - 52 - sy) * 0.22, sy, 6 + (fy - 52 - sy) * 0.16, "#f2ead9");
      }
      g.globalAlpha = 1;
    }
    // rug + jars
    g.save(); g.translate(256, 442); g.transform(1, 0, -0.24, 0.42, 0, 0);
    rrect(g, -52, -30, 104, 60, 4, d("rug") ? "#5d4480" : "#b8862e");
    rrect(g, -44, -23, 88, 46, 3, "#8a3a44");
    for (let i = 0; i < 5; i++) poly(g, [[-36 + i * 18, 0], [-27 + i * 18, -11], [-18 + i * 18, 0], [-27 + i * 18, 11]], "#e8d9b8");
    g.restore();
    const jar = (x, y, s, col) => {
      ell(g, x, y, 11 * s, 14 * s, col);
      rrect(g, x - 5 * s, y - 19 * s, 10 * s, 8 * s, 3, col);
      stroke(g, [[x - 10 * s, y - 4 * s], [x + 10 * s, y - 4 * s]], "rgba(255,240,210,.6)", 2.4);
    };
    jar(178, 432, 1, "#a85a3a"); jar(214, 436, 0.85, "#8a4a6a");
    if (!d("jars")) jar(196, 422, 0.92, "#b8762a");
    // well
    const wx = 430;
    rrect(g, wx - 30, 404, 60, 34, 6, "#9a8a76");
    for (let i = 0; i < 3; i++) stroke(g, [[wx - 30, 414 + i * 10], [wx + 30, 414 + i * 10]], "rgba(60,48,36,.45)", 2.4);
    ell(g, wx, 406, 26, 7, "#2e4a5a");
    stroke(g, [[wx - 34, 404], [wx - 34, 348]], "#6a4a2c", 6);
    stroke(g, [[wx + 34, 404], [wx + 34, 348]], "#6a4a2c", 6);
    stroke(g, [[wx - 38, 352], [wx + 38, 352]], "#7a5636", 6);
    poly(g, [[wx - 44, 350], [wx + 44, 350], [wx, 322]], "#a8543a");
    const bucketY = d("bucket") ? 398 : 372;
    stroke(g, [[wx, 352], [wx, bucketY]], "#e8d9b8", 2.4);
    poly(g, [[wx - 11, bucketY], [wx + 11, bucketY], [wx + 8, bucketY + 17], [wx - 8, bucketY + 17]], "#7a5636");
    ell(g, wx, bucketY + 1, 10, 3.4, "#4ab8cc");
    vignette(g);
  },
};

/* ================= PLATE V — RAIN ALLEY, NEON ================= */
const plateAlley = {
  num: "V", name: "Rain Alley, Neon", sub: "the city signs its name in light",
  diffs: [
    { id: "ramen", x: 128, y: 150, r: 38, name: "The Ramen Sign", lore: "RAMEN in rose, or RAMEN in teal. The chef denies everything." },
    { id: "bar", x: 516, y: 196, r: 34, name: "The Bar Sign's Last Letter", lore: "BAR, or BAK. One letter decides what kind of night this is." },
    { id: "cat", x: 452, y: 362, r: 36, name: "The Crate Cat", lore: "The alley cat supervises from the crates — when it feels like it." },
    { id: "umbrella", x: 262, y: 352, r: 36, name: "The Umbrella", lore: "Gold umbrella or violet: the rain treats both the same." },
    { id: "winlit", x: 556, y: 104, r: 30, name: "The Third-Floor Window", lore: "Someone watches the rain from above. Or the room is empty." },
    { id: "poster", x: 84, y: 330, r: 34, name: "The Concert Poster", lore: "The poster's star is gold in one alley, rose in the other." },
    { id: "scooter", x: 168, y: 418, r: 38, name: "The Scooter Lamp", lore: "Headlamp on, ready to leave. Off, staying for noodles." },
    { id: "steam", x: 356, y: 420, r: 34, name: "The Steam Vent", lore: "The street breathes steam in one plate and holds it in the other." },
    { id: "awning", x: 128, y: 262, r: 36, name: "The Awning Stripe", lore: "Striped awning over the noodle stall — one stripe changed sides." },
    { id: "puddle", x: 330, y: 452, r: 36, name: "The Puddle's Reflection", lore: "The puddle reflects rose neon, or teal. Even water takes sides." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#0d1226"], [0.55, "#1a2340"], [1, "#141c30"]]);
    g.fillRect(0, 0, PW, PH);
    stars(g, 61, 26, 110, t, "#cfe0ff");
    // far skyline + moon sliver
    circ(g, 596, 52, 19, "#e8eef8"); circ(g, 606, 46, 16, "#0d1226");
    g.fillStyle = "#131c33";
    for (const [x, y, w] of [[196, 120, 52], [262, 92, 44], [318, 132, 58], [388, 104, 46]]) {
      g.fillRect(x, y, w, 300);
      const r = rng(x);
      for (let i = 0; i < 16; i++) if (r() > 0.45) { g.fillStyle = "#ffd97a"; g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(x + 6 + r() * (w - 14), y + 12 + r() * 180, 5, 7); }
      g.globalAlpha = 1; g.fillStyle = "#131c33";
    }
    // left building
    g.fillStyle = grad(g, 0, 0, 210, 0, [[0, "#2a2440"], [1, "#1d1830"]]);
    g.fillRect(0, 40, 208, 440);
    g.fillStyle = "#171228"; g.fillRect(0, 40, 208, 14);
    for (let f = 0; f < 3; f++) for (let i = 0; i < 2; i++) {
      if (f === 0 && i === 0) continue;
      windowLit(g, 26 + i * 92, 72 + f * 74, 44, 52, (f + i) % 2 === 0);
    }
    // right building
    g.fillStyle = grad(g, 432, 0, PW, 0, [[0, "#241c38"], [1, "#322a4c"]]);
    g.fillRect(432, 24, 208, 456);
    g.fillStyle = "#171228"; g.fillRect(432, 24, 208, 14);
    windowLit(g, 532, 78, 48, 54, !d("winlit"));
    windowLit(g, 458, 78, 44, 54, true);
    windowLit(g, 532, 262, 48, 54, false);
    windowLit(g, 458, 330, 44, 54, true);
    // fire escape
    for (let f = 0; f < 3; f++) {
      const y = 158 + f * 86;
      stroke(g, [[440, y], [540, y]], "#0f0c1c", 5);
      for (let i = 0; i < 7; i++) stroke(g, [[446 + i * 15, y], [446 + i * 15, y - 26]], "#0f0c1c", 3);
      stroke(g, [[440, y - 26], [540, y - 26]], "#0f0c1c", 3.4);
      if (f < 2) stroke(g, [[532, y], [448, y + 86]], "#0f0c1c", 4);
    }
    // neon signs
    const neon = (x, y, w, h, text, col, vertical) => {
      glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.85, col + "55");
      rrect(g, x, y, w, h, 9, "#120e22");
      g.strokeStyle = col; g.lineWidth = 2.6; g.strokeRect(x + 3, y + 3, w - 6, h - 6);
      g.fillStyle = col; g.textAlign = "center";
      if (vertical) {
        g.font = "700 25px Georgia, serif";
        [...text].forEach((ch, i) => g.fillText(ch, x + w / 2, y + 34 + i * 30));
      } else {
        g.font = "700 27px Georgia, serif";
        g.fillText(text, x + w / 2, y + h / 2 + 10);
      }
    };
    neon(56, 122, 144, 56, "RAMEN", d("ramen") ? "#39d0c4" : "#ff6b9a", false);
    neon(486, 158, 92, 76, d("bar") ? "BAK" : "BAR", "#ffb84d", false);
    neon(226, 168, 44, 128, "HOTEL", "#7fd4ff", true);
    neon(382, 206, 40, 100, "JAZZ", "#c99aff", true);
    // noodle stall + awning
    for (let i = 0; i < 6; i++) {
      const col = i % 2 ? "#f2ead9" : (d("awning") && i === 4 ? "#1f8a80" : "#c73e4e");
      poly(g, [[52 + i * 26, 238], [78 + i * 26, 238], [84 + i * 26, 268], [46 + i * 26, 268]], col);
    }
    rrect(g, 58, 268, 140, 66, 5, "#3a2a1e");
    rrect(g, 58, 268, 140, 12, 5, "#5d4028");
    for (let i = 0; i < 3; i++) {
      circ(g, 86 + i * 42, 306, 13, "#f2ead9");
      ell(g, 86 + i * 42, 303, 11, 5, "#e8a84e");
      stroke(g, [[80 + i * 42, 296], [92 + i * 42, 282]], "#8a6238", 2.4);
      for (let s = 0; s < 2; s++) {
        g.beginPath(); g.moveTo(82 + i * 42 + s * 8, 292);
        g.quadraticCurveTo(78 + i * 42 + s * 8, 280, 84 + i * 42 + s * 8, 272);
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2; g.stroke();
      }
    }
    // poster
    rrect(g, 56, 296, 56, 72, 3, "#e8ddc9");
    g.strokeStyle = "#8a7a5a"; g.lineWidth = 2; g.strokeRect(59, 299, 50, 66);
    const starCol = d("poster") ? "#ff6b81" : "#e8b34b";
    g.save(); g.translate(84, 326);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 8 : 19;
      i === 0 ? g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.closePath(); g.fillStyle = starCol; g.fill(); g.restore();
    g.fillStyle = "#33241a"; g.font = "700 10px Georgia, serif"; g.textAlign = "center";
    g.fillText("LIVE", 84, 356); g.fillText("FRIDAY", 84, 367);
    // wet street
    g.fillStyle = grad(g, 0, 396, 0, PH, [[0, "#232c48"], [1, "#10162a"]]);
    g.fillRect(0, 396, PW, PH - 396);
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 72;
      stroke(g, [[x, 404], [x - 14, PH]], "rgba(160,190,235,.14)", 3);
    }
    // neon reflections
    const refl = (x, col, w) => {
      for (let i = 0; i < 6; i++) {
        g.globalAlpha = 0.34 - i * 0.045;
        rrect(g, x + Math.sin(t * 3 + i * 2.2) * 3, 404 + i * 12, w, 5, 3, col);
      }
      g.globalAlpha = 1;
    };
    refl(84, d("ramen") ? "#39d0c4" : "#ff6b9a", 62);
    refl(496, "#ffb84d", 52);
    refl(232, "#7fd4ff", 30);
    // puddle
    ell(g, 330, 452, 74, 15, "#2c3a5e");
    ell(g, 330, 450, 62, 11, d("puddle") ? "rgba(57,208,196,.5)" : "rgba(255,107,154,.5)");
    for (let i = 0; i < 4; i++) {
      const px = 288 + i * 28;
      g.strokeStyle = "rgba(220,235,255,.55)"; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(px, 450 + (i % 2) * 5, 4 + ((t * 9 + i * 3) % 7), 2 + ((t * 9 + i * 3) % 7) * 0.4, 0, 0, 7); g.stroke();
    }
    // pedestrian with umbrella
    const ux = 262, uy = 386;
    ell(g, ux, uy + 44, 30, 6, "rgba(0,0,0,.4)");
    poly(g, [[ux - 13, uy + 42], [ux - 8, uy - 6], [ux + 9, uy - 6], [ux + 14, uy + 42]], "#1c2438");
    circ(g, ux, uy - 16, 10, "#d9a878");
    poly(g, [[ux - 11, uy - 20], [ux + 11, uy - 20], [ux + 7, uy - 29], [ux - 7, uy - 29]], "#c73e4e");
    g.beginPath(); g.arc(ux, uy - 26, 46, Math.PI, 0); g.closePath();
    g.fillStyle = d("umbrella") ? "#7a5fd0" : "#e8b34b"; g.fill();
    for (let i = -2; i <= 2; i++) stroke(g, [[ux, uy - 72], [ux + i * 22, uy - 27]], "rgba(0,0,0,.3)", 2);
    stroke(g, [[ux + 12, uy - 26], [ux + 12, uy + 8]], "#8a6238", 3.4);
    rrect(g, ux + 16, uy + 2, 20, 26, 4, "#39d0c4");
    // second pedestrian
    const vx = 388, vy = 396;
    poly(g, [[vx - 11, vy + 38], [vx - 7, vy - 4], [vx + 8, vy - 4], [vx + 12, vy + 38]], "#2c2038");
    circ(g, vx, vy - 13, 9, "#b8895e");
    g.beginPath(); g.arc(vx, vy - 20, 38, Math.PI, 0); g.closePath();
    g.fillStyle = "#c73e4e"; g.fill();
    stroke(g, [[vx - 10, vy - 20], [vx - 10, vy + 10]], "#5d4028", 3);
    // scooter
    const sx = 150, sy = 434;
    ell(g, sx, sy + 24, 56, 7, "rgba(0,0,0,.45)");
    circ(g, sx - 38, sy + 13, 15, "#141824"); circ(g, sx - 38, sy + 13, 8.5, "#3a4358"); circ(g, sx - 38, sy + 13, 3.6, "#c9d4de");
    circ(g, sx + 40, sy + 13, 15, "#141824"); circ(g, sx + 40, sy + 13, 8.5, "#3a4358"); circ(g, sx + 40, sy + 13, 3.6, "#c9d4de");
    // rear body + floorboard + front shield, classic step-through silhouette
    g.beginPath(); g.moveTo(sx - 44, sy + 8);
    g.quadraticCurveTo(sx - 48, sy - 18, sx - 26, sy - 22);
    g.quadraticCurveTo(sx - 8, sy - 24, sx - 4, sy - 8);
    g.lineTo(sx + 16, sy - 6);
    g.quadraticCurveTo(sx + 30, sy - 20, sx + 38, sy - 34);
    g.quadraticCurveTo(sx + 50, sy - 12, sx + 46, sy + 8);
    g.lineTo(sx + 26, sy + 10); g.lineTo(sx + 12, sy + 2);
    g.lineTo(sx - 14, sy + 4); g.lineTo(sx - 24, sy + 10);
    g.closePath(); g.fillStyle = "#25a89c"; g.fill();
    g.beginPath(); g.moveTo(sx - 44, sy + 8);
    g.quadraticCurveTo(sx - 48, sy - 18, sx - 26, sy - 22);
    g.quadraticCurveTo(sx - 40, sy - 6, sx - 38, sy + 8);
    g.closePath(); g.fillStyle = "rgba(255,255,255,.20)"; g.fill();
    rrect(g, sx - 30, sy - 36, 44, 13, 6.5, "#4a3220");
    rrect(g, sx - 30, sy - 36, 44, 5, 2.5, "#6a4a2c");
    stroke(g, [[sx + 36, sy - 32], [sx + 44, sy - 48]], "#c9d4de", 4.6);
    stroke(g, [[sx + 32, sy - 50], [sx + 56, sy - 50]], "#c9d4de", 4.2);
    circ(g, sx + 30, sy - 56, 5, "#8ab8e8");
    stroke(g, [[sx + 36, sy - 50], [sx + 31, sy - 54]], "#c9d4de", 2.6);
    rrect(g, sx - 52, sy - 30, 20, 17, 4, "#c73e4e");
    stroke(g, [[sx - 52, sy - 22], [sx - 32, sy - 22]], "#ffd97a", 2.6);
    circ(g, sx + 46, sy - 30, 8, d("scooter") ? "#5a6a7a" : "#ffd97a");
    if (!d("scooter")) {
      glow(g, sx + 46, sy - 30, 34, "rgba(255,217,122,.6)");
      const bg = grad(g, sx + 46, sy - 30, sx + 150, sy + 6, [[0, "rgba(255,230,160,.42)"], [1, "rgba(255,230,160,0)"]]);
      poly(g, [[sx + 50, sy - 36], [sx + 156, sy - 8], [sx + 156, sy + 26], [sx + 50, sy - 24]], bg);
    }
    // crates + cat
    rrect(g, 420, 404, 56, 44, 4, "#6a4a2c");
    rrect(g, 428, 366, 48, 40, 4, "#7a5636");
    for (const [x, y, w, h] of [[420, 404, 56, 44], [428, 366, 48, 40]]) {
      stroke(g, [[x, y], [x + w, y + h]], "rgba(40,26,14,.6)", 3);
      stroke(g, [[x + w, y], [x, y + h]], "rgba(40,26,14,.6)", 3);
      g.strokeStyle = "rgba(40,26,14,.7)"; g.lineWidth = 3; g.strokeRect(x, y, w, h);
    }
    if (!d("cat")) {
      const cx2 = 452, cy2 = 366;
      ell(g, cx2, cy2 - 12, 15, 13, "#565668");
      ell(g, cx2 + 2, cy2 - 8, 8, 9, "#8a8aa0");
      circ(g, cx2 + 4, cy2 - 30, 10.5, "#626276");
      poly(g, [[cx2 - 4, cy2 - 38], [cx2 - 2, cy2 - 48], [cx2 + 3, cy2 - 39]], "#626276");
      poly(g, [[cx2 + 8, cy2 - 39], [cx2 + 13, cy2 - 48], [cx2 + 14, cy2 - 37]], "#626276");
      poly(g, [[cx2 - 2, cy2 - 39], [cx2 - 1, cy2 - 45], [cx2 + 2, cy2 - 40]], "#ff9ac4");
      poly(g, [[cx2 + 10, cy2 - 40], [cx2 + 12, cy2 - 45], [cx2 + 13, cy2 - 38]], "#ff9ac4");
      circ(g, cx2 + 1, cy2 - 31, 2, "#ffd97a"); circ(g, cx2 + 8, cy2 - 31, 2, "#ffd97a");
      g.beginPath(); g.moveTo(cx2 - 13, cy2 - 6);
      g.quadraticCurveTo(cx2 - 30, cy2 - 2, cx2 - 26, cy2 - 20 + Math.sin(t * 2.2) * 4);
      g.strokeStyle = "#565668"; g.lineWidth = 6; g.lineCap = "round"; g.stroke();
      stroke(g, [[cx2 - 6, cy2 - 2], [cx2 - 6, cy2 + 1]], "#626276", 5);
      stroke(g, [[cx2 + 8, cy2 - 2], [cx2 + 8, cy2 + 1]], "#626276", 5);
    }
    // steam vent
    rrect(g, 330, 428, 52, 10, 4, "#2c3448");
    for (let i = 0; i < 5; i++) stroke(g, [[338 + i * 9, 430], [338 + i * 9, 436]], "#141a2c", 3.4);
    if (!d("steam")) {
      for (let i = 0; i < 5; i++) {
        const sy2 = 424 - ((t * 22 + i * 18) % 84);
        g.globalAlpha = 0.30 - i * 0.04;
        circ(g, 356 + Math.sin(t * 1.8 + i * 2.4) * 9, sy2, 9 + (424 - sy2) * 0.22, "#dfe9f5");
      }
      g.globalAlpha = 1;
    }
    // rain
    const r = rng(99);
    g.strokeStyle = "rgba(190,215,255,.5)"; g.lineWidth = 1.4; g.lineCap = "round";
    for (let i = 0; i < 80; i++) {
      const x = (r() * (PW + 80) + t * 130) % (PW + 80) - 40;
      const y = (r() * PH + t * 430) % PH;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 13); g.stroke();
    }
    vignette(g);
  },
};

/* ================= PLATE VI — ALPINE CLOCK VILLAGE ================= */
const plateAlpine = {
  num: "VI", name: "Alpine Clock Village", sub: "the train is never late; the clock sometimes is",
  diffs: [
    { id: "clocktime", x: 320, y: 196, r: 34, name: "The Tower Clock", lore: "Four o'clock for tea, or seven for the last train. Choose wisely." },
    { id: "carriage", x: 480, y: 328, r: 34, name: "The Third Carriage", lore: "The little train pulls three carriages — or two, and an apology." },
    { id: "skier", x: 128, y: 392, r: 34, name: "The Skier's Jacket", lore: "Rose jacket or teal: the slope's fashion report depends on it." },
    { id: "chaletwin", x: 142, y: 329, r: 26, name: "The Chalet Window", lore: "Cocoa is being made in one village. In the other, the stove is cold." },
    { id: "scarf", x: 540, y: 400, r: 30, name: "The Snowman's Scarf", lore: "He wears crimson, or he wears gold. He will not say which he prefers." },
    { id: "smokechim", x: 240, y: 286, r: 34, name: "The Chimney Smoke", lore: "Smoke curls from the bakery chimney — unless the baker slept in." },
    { id: "ornaments", x: 584, y: 320, r: 34, name: "The Decorated Pine", lore: "Someone hung baubles on the village pine. In the copy, they forgot." },
    { id: "skater", x: 356, y: 438, r: 34, name: "The Pond Skater", lore: "A skater crosses the frozen pond in one plate, absent in the other." },
    { id: "flagvil", x: 320, y: 116, r: 30, name: "The Tower Pennant", lore: "Gold pennant for market day, violet for the quiet season." },
    { id: "bell", x: 320, y: 262, r: 30, name: "The Chapel Bell", lore: "The bell hangs in the arch — or the arch is empty and the hour is silent." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#a8cdea"], [0.45, "#d9e9f2"], [0.75, "#f2e3c9"], [1, "#e8d9b8"]]);
    g.fillRect(0, 0, PW, PH);
    glow(g, 556, 70, 96, "rgba(255,240,190,.8)");
    circ(g, 556, 70, 29, "#fff3c9");
    cloudPuff(g, 130, 76, 1, "#ffffff", 0.9);
    cloudPuff(g, 420, 52, 0.75, "#ffffff", 0.85);
    ridge(g, 71, 300, 170, "#7a9ab8", 196);
    ridge(g, 83, 344, 120, "#5d84a8", 262);
    // snow ground
    g.fillStyle = grad(g, 0, 356, 0, PH, [[0, "#f4f8fc"], [1, "#c9dcee"]]);
    g.beginPath(); g.moveTo(0, 392);
    for (let x = 0; x <= PW; x += 32) g.lineTo(x, 388 + Math.sin(x * 0.016 + 1) * 8);
    g.lineTo(PW, PH); g.lineTo(0, PH); g.closePath(); g.fill();
    speckle(g, 87, 110, 0, 398, PW, PH, "#ffffff", 1.7);
    // viaduct + train
    g.fillStyle = "#8a7a68";
    g.fillRect(356, 348, 284, 12);
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.arc(392 + i * 72, 396, 27, Math.PI, 0);
      g.lineTo(419 + i * 72, 430); g.lineTo(365 + i * 72, 430); g.closePath();
      g.fillStyle = "#9a8a76"; g.fill();
      g.beginPath(); g.arc(392 + i * 72, 398, 18, Math.PI, 0);
      g.lineTo(410 + i * 72, 430); g.lineTo(374 + i * 72, 430); g.closePath();
      g.fillStyle = "#dfeaf4"; g.fill();
    }
    stroke(g, [[356, 346], [PW, 346]], "#5d4a30", 4);
    const trainX = 392 + Math.sin(t * 0.35) * 10;
    const carriage = (x, col) => {
      rrect(g, x, 312, 56, 30, 7, col);
      rrect(g, x, 312, 56, 9, 4, "#f4f8fc");
      for (let i = 0; i < 3; i++) windowLit(g, x + 7 + i * 17, 322, 12, 13, true);
      circ(g, x + 13, 346, 7, "#33241a"); circ(g, x + 43, 346, 7, "#33241a");
    };
    carriage(trainX + 118, "#1f8a80");
    if (!d("carriage")) carriage(trainX + 60, "#b83a4a");
    // locomotive
    const lx = trainX;
    rrect(g, lx, 306, 54, 36, 8, "#2c3e55");
    rrect(g, lx + 34, 288, 22, 26, 5, "#22334a");
    windowLit(g, lx + 39, 293, 13, 13, true);
    rrect(g, lx + 4, 288, 13, 20, 3, "#182636");
    for (let i = 0; i < 4; i++) {
      const sy = 282 - ((t * 20 + i * 15) % 54);
      g.globalAlpha = 0.4 - i * 0.07;
      circ(g, lx + 10 - (282 - sy) * 0.5, sy, 6 + (282 - sy) * 0.18, "#ffffff");
    }
    g.globalAlpha = 1;
    circ(g, lx + 14, 346, 9, "#33241a"); circ(g, lx + 40, 346, 9, "#33241a");
    circ(g, lx + 4, 322, 6, "#ffd97a"); glow(g, lx + 4, 322, 22, "rgba(255,217,122,.55)");
    // clock tower
    const tx = 320;
    g.fillStyle = "#e8ddc9"; g.fillRect(tx - 34, 216, 68, 176);
    g.fillStyle = "#d9c9a8"; g.fillRect(tx - 34, 216, 14, 176);
    speckle(g, 91, 36, tx - 32, 222, tx + 32, 388, "#b8a888", 2.4);
    poly(g, [[tx - 44, 220], [tx + 44, 220], [tx, 138]], "#7a3a44");
    poly(g, [[tx - 44, 220], [tx, 138], [tx - 8, 220]], "rgba(255,255,255,.22)");
    stroke(g, [[tx, 138], [tx, 104]], "#5d4028", 3.4);
    poly(g, [[tx, 104], [tx + 32, 111 + Math.sin(t * 3) * 2], [tx, 120]], d("flagvil") ? "#7a5fd0" : "#e8b34b");
    glow(g, tx, 196, 46, "rgba(255,217,122,.35)");
    circ(g, tx, 196, 27, "#fff8e8");
    g.strokeStyle = "#8a6420"; g.lineWidth = 3.4; g.beginPath(); g.arc(tx, 196, 27, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      stroke(g, [[tx + Math.sin(a) * 21, 196 - Math.cos(a) * 21], [tx + Math.sin(a) * 24, 196 - Math.cos(a) * 24]], "#5d4028", 2.2);
    }
    const hourA = (d("clocktime") ? 7 : 4) * Math.PI / 6;
    stroke(g, [[tx, 196], [tx + Math.sin(hourA) * 15, 196 - Math.cos(hourA) * 15]], "#33241a", 4.4);
    stroke(g, [[tx, 196], [tx, 196 - 20]], "#33241a", 3.2);
    circ(g, tx, 196, 3.4, "#b83a4a");
    // bell arch
    rrect(g, tx - 16, 240, 32, 44, 14, "#3a2c20");
    if (!d("bell")) {
      poly(g, [[tx - 10, 268], [tx + 10, 268], [tx + 6, 248], [tx - 6, 248]], "#c9a24a");
      circ(g, tx, 272, 4, "#8a6420");
      stroke(g, [[tx, 240], [tx, 248]], "#5d4028", 3);
    }
    rrect(g, tx - 13, 344, 26, 48, 11, "#5d4028");
    windowLit(g, tx - 24, 306, 15, 19, true);
    windowLit(g, tx + 10, 306, 15, 19, false);
    // chalets
    const chalet = (x, y, s, wall, roof) => {
      g.fillStyle = wall; g.fillRect(x - 46 * s, y - 52 * s, 92 * s, 52 * s);
      poly(g, [[x - 58 * s, y - 50 * s], [x + 58 * s, y - 50 * s], [x, y - 96 * s]], roof);
      poly(g, [[x - 40 * s, y - 68 * s], [x + 40 * s, y - 68 * s], [x, y - 96 * s]], "#f4f8fc");
      g.fillStyle = "#6a4a2c"; g.fillRect(x + 24 * s, y - 92 * s, 12 * s, 26 * s);
      rrect(g, x - 10 * s, y - 34 * s, 20 * s, 34 * s, 4, "#4a3220");
      return y;
    };
    chalet(112, 392, 1, "#8a6238", "#5d3d22");
    windowLit(g, 72, 318, 20, 22, true);
    windowLit(g, 132, 318, 20, 22, !d("chaletwin"));
    chalet(216, 400, 0.82, "#a87a4e", "#6a4a2c");
    windowLit(g, 188, 348, 17, 19, true);
    windowLit(g, 232, 348, 17, 19, true);
    if (!d("smokechim")) {
      for (let i = 0; i < 4; i++) {
        const sy = 318 - ((t * 14 + i * 15) % 56);
        g.globalAlpha = 0.36 - i * 0.06;
        circ(g, 240 + Math.sin(t * 1.4 + i * 2) * 5 + (318 - sy) * 0.2, sy, 5.6 + (318 - sy) * 0.15, "#ffffff");
      }
      g.globalAlpha = 1;
    }
    // pines, one decorated
    pine(g, 44, 404, 1.25, "#1e4a3e", true);
    pine(g, 272, 398, 1.05, "#1e4a3e", true);
    pine(g, 584, 396, 1.5, "#17402f", true);
    if (!d("ornaments")) {
      const cols = ["#ff6b81", "#ffd97a", "#39d0c4", "#ff9d5c"];
      const r = rng(17);
      for (let i = 0; i < 13; i++) {
        const oy = 396 - 18 - r() * 62, spread = (396 - oy) * 0.34;
        const ox = 584 + (r() * 2 - 1) * spread;
        circ(g, ox, oy, 3.6, cols[i % 4]);
        glow(g, ox, oy, 10, "rgba(255,217,122,.35)");
      }
      poly(g, [[584, 306], [588, 316], [596, 316], [590, 322], [592, 331], [584, 325], [576, 331], [578, 322], [572, 316], [580, 316]], "#ffd97a");
    }
    // skier
    const kx = 128, ky = 404;
    stroke(g, [[kx - 26, ky + 22], [kx + 30, ky + 14]], "rgba(140,175,210,.8)", 3);
    stroke(g, [[kx - 24, ky + 27], [kx + 32, ky + 19]], "rgba(140,175,210,.8)", 3);
    stroke(g, [[kx - 4, ky + 18], [kx - 10, ky - 2]], "#2c3e55", 7);
    stroke(g, [[kx + 8, ky + 17], [kx + 6, ky - 3]], "#2c3e55", 7);
    poly(g, [[kx - 13, ky - 4], [kx + 13, ky - 6], [kx + 9, ky - 34], [kx - 9, ky - 32]], d("skier") ? "#1f8a80" : "#ff6b81");
    circ(g, kx, ky - 42, 9.5, "#d9a878");
    poly(g, [[kx - 10, ky - 46], [kx + 10, ky - 46], [kx + 6, ky - 56], [kx - 6, ky - 56]], "#e8b34b");
    circ(g, kx, ky - 58, 4, "#fff3d6");
    stroke(g, [[kx + 10, ky - 26], [kx + 26, ky - 8]], d("skier") ? "#17634a" : "#c94a62", 6);
    stroke(g, [[kx + 26, ky - 8], [kx + 30, ky + 16]], "#8a94a8", 2.6);
    stroke(g, [[kx - 11, ky - 24], [kx - 24, ky - 10]], d("skier") ? "#17634a" : "#c94a62", 6);
    stroke(g, [[kx - 24, ky - 10], [kx - 28, ky + 14]], "#8a94a8", 2.6);
    // frozen pond + skater
    ell(g, 356, 446, 104, 24, "#a8cdea");
    ell(g, 356, 443, 92, 19, "#c9e4f6");
    for (let i = 0; i < 5; i++) stroke(g, [[288 + i * 34, 438 + (i % 2) * 10], [314 + i * 34, 438 + (i % 2) * 10]], "rgba(255,255,255,.75)", 2.4);
    if (!d("skater")) {
      const px = 356 + Math.sin(t * 0.8) * 22, py = 438;
      stroke(g, [[px, py], [px - 3, py - 22]], "#7a5fd0", 7);
      stroke(g, [[px - 3, py - 22], [px + 16, py - 34]], "#7a5fd0", 6);
      stroke(g, [[px - 3, py - 20], [px - 20, py - 30]], "#7a5fd0", 6);
      stroke(g, [[px, py], [px + 3, py + 12]], "#2c3e55", 6);
      stroke(g, [[px, py], [px - 18, py + 8]], "#2c3e55", 6);
      circ(g, px + 1, py - 32, 8, "#d9a878");
      poly(g, [[px - 8, py - 36], [px + 10, py - 36], [px + 5, py - 45], [px - 4, py - 45]], "#ff6b81");
      stroke(g, [[px - 26, py + 14], [px + 12, py + 14]], "rgba(255,255,255,.85)", 2.2);
    }
    // snowman
    const mx = 540, my = 448;
    ell(g, mx, my, 30, 24, "#ffffff"); ell(g, mx, my - 34, 21, 19, "#f7fbff"); circ(g, mx, my - 62, 15, "#ffffff");
    circ(g, mx - 5, my - 66, 2.2, "#20242e"); circ(g, mx + 5, my - 66, 2.2, "#20242e");
    poly(g, [[mx, my - 62], [mx + 17, my - 58], [mx, my - 56]], "#e07a2e");
    for (let i = 0; i < 3; i++) circ(g, mx, my - 40 + i * 11, 2.6, "#20242e");
    const scarfCol = d("scarf") ? "#e8b34b" : "#c73e4e";
    rrect(g, mx - 15, my - 52, 30, 9, 4, scarfCol);
    poly(g, [[mx + 8, my - 44], [mx + 20, my - 44], [mx + 17, my - 20], [mx + 7, my - 22]], scarfCol);
    stroke(g, [[mx - 18, my - 38], [mx - 40, my - 52]], "#6a4a2c", 4);
    stroke(g, [[mx + 18, my - 38], [mx + 40, my - 56]], "#6a4a2c", 4);
    rrect(g, mx - 13, my - 82, 26, 7, 3, "#2c2c38");
    rrect(g, mx - 9, my - 98, 18, 17, 3, "#343442");
    // falling snow
    const r = rng(101);
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 40; i++) {
      const x = (r() * PW + t * 10) % PW, y = (r() * PH + t * (14 + r() * 18)) % PH;
      g.globalAlpha = 0.3 + r() * 0.5; g.beginPath(); g.arc(x, y, 1 + r() * 1.7, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    vignette(g);
  },
};

/* ================= PLATE VII — MUSHROOM SHRINE FOREST ================= */
const plateShrine = {
  num: "VII", name: "Mushroom Shrine Forest", sub: "bow to the small gods; mind the spores",
  diffs: [
    { id: "foxshrine", x: 452, y: 404, r: 36, name: "The Shrine Fox", lore: "The fox keeps the shrine. In the copy, the post is vacant." },
    { id: "lanternlit", x: 196, y: 372, r: 32, name: "The Stone Lantern", lore: "Lit for travelers, or dark for the forest's own business." },
    { id: "spots", x: 112, y: 262, r: 44, name: "The Giant's Spots", lore: "Count the cream spots on the great cap. One went missing." },
    { id: "fireflies", x: 520, y: 220, r: 38, name: "The Firefly Court", lore: "A court of fireflies gathers right of the gate — or disperses." },
    { id: "bannercol", x: 320, y: 240, r: 36, name: "The Gate Banner", lore: "The shrine banner hangs crimson, or indigo for the rainy rite." },
    { id: "charms", x: 404, y: 300, r: 32, name: "The Hanging Charms", lore: "Wooden charms for luck: five in one plate, four in the other." },
    { id: "capstripe", x: 548, y: 352, r: 38, name: "The Striped Cap", lore: "The small mushroom wears a gold band — or plain violet." },
    { id: "frog", x: 148, y: 446, r: 32, name: "The Leaf Frog", lore: "A frog meditates on the lily leaf, when the copyist permits." },
    { id: "owlshrine", x: 84, y: 118, r: 32, name: "The Branch Owl", lore: "An owl in the high branch, present or flown." },
    { id: "stones", x: 300, y: 448, r: 34, name: "The Stepping Stones", lore: "Four stones cross the stream. Or three, and wet socks." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#0d2b2e"], [0.5, "#14403c"], [1, "#1a4a3a"]]);
    g.fillRect(0, 0, PW, PH);
    glow(g, 320, 130, 230, "rgba(190,255,210,.16)");
    // canopy silhouettes
    const r0 = rng(7);
    for (let i = 0; i < 26; i++) {
      const x = r0() * PW, y = r0() * 120 - 30, rr = 34 + r0() * 56;
      g.globalAlpha = 0.5; circ(g, x, y, rr, i % 2 ? "#0a2426" : "#10322c");
    }
    g.globalAlpha = 1;
    // light shafts
    for (let i = 0; i < 4; i++) {
      const x = 90 + i * 150 + Math.sin(t * 0.3 + i) * 8;
      const rg = grad(g, x, 0, x + 40, 420, [[0, "rgba(220,255,200,.13)"], [1, "rgba(220,255,200,0)"]]);
      poly(g, [[x, 0], [x + 36, 0], [x + 86, 430], [x + 16, 430]], rg);
    }
    // far mushrooms
    const mushroom = (x, y, s, cap, spotCol, nSpots, band) => {
      poly(g, [[x - 13 * s, y], [x + 13 * s, y], [x + 8 * s, y - 62 * s], [x - 8 * s, y - 62 * s]], "#e8ddc9");
      poly(g, [[x - 13 * s, y], [x - 2 * s, y], [x - 4 * s, y - 62 * s], [x - 8 * s, y - 62 * s]], "rgba(160,130,90,.35)");
      g.beginPath(); g.arc(x, y - 58 * s, 52 * s, Math.PI, 0); g.closePath();
      g.fillStyle = grad(g, x, y - 110 * s, x, y - 52 * s, [[0, cap], [1, cap]]); g.fill();
      ell(g, x, y - 58 * s, 52 * s, 9 * s, "rgba(0,0,0,.22)");
      if (band) {
        g.save(); g.beginPath(); g.arc(x, y - 58 * s, 52 * s, Math.PI, 0); g.closePath(); g.clip();
        g.fillStyle = band; g.fillRect(x - 54 * s, y - 74 * s, 108 * s, 9 * s); g.restore();
      }
      const r = rng(Math.round(x * 3 + y));
      for (let i = 0; i < nSpots; i++) {
        const a = Math.PI + r() * Math.PI, rr = (14 + r() * 32) * s;
        ell(g, x + Math.cos(a) * rr, y - 58 * s + Math.sin(a) * rr * 0.82, (4 + r() * 5) * s, (3 + r() * 3.6) * s, spotCol);
      }
      glow(g, x, y - 40 * s, 60 * s, "rgba(160,255,200,.10)");
    };
    mushroom(596, 420, 0.85, "#5d4480", "#e8ddc9", 6, null);
    mushroom(36, 428, 0.7, "#8a3a5a", "#f2d8e8", 5, null);
    // ground + stream
    g.fillStyle = grad(g, 0, 392, 0, PH, [[0, "#1e5a42"], [1, "#123a2a"]]);
    g.beginPath(); g.moveTo(0, 416);
    for (let x = 0; x <= PW; x += 32) g.lineTo(x, 412 + Math.sin(x * 0.02) * 6);
    g.lineTo(PW, PH); g.lineTo(0, PH); g.closePath(); g.fill();
    speckle(g, 53, 120, 0, 414, PW, PH, "#7fd4a8", 2);
    g.fillStyle = grad(g, 0, 436, 0, PH, [[0, "#2e8fa8"], [1, "#155e7d"]]);
    g.beginPath(); g.moveTo(0, 452);
    for (let x = 0; x <= PW; x += 26) g.lineTo(x, 448 + Math.sin(x * 0.03 + 2) * 5);
    g.lineTo(PW, PH); g.lineTo(0, PH); g.closePath(); g.fill();
    for (let i = 0; i < 7; i++) {
      const sx = 36 + i * 88 + Math.sin(t * 1.8 + i * 2.4) * 6;
      stroke(g, [[sx, 458 + (i % 2) * 10], [sx + 30, 458 + (i % 2) * 10]], "rgba(220,250,255,.6)", 2.4);
    }
    // stepping stones
    const stoneXs = d("stones") ? [238, 300, 366] : [232, 276, 322, 368];
    for (const sx of stoneXs) {
      ell(g, sx, 452, 24, 9, "#8a94a0");
      ell(g, sx, 449, 20, 7, "#a8b2bc");
      speckle(g, sx, 6, sx - 16, 444, sx + 16, 454, "#5d6a72", 1.8);
    }
    // lily + frog
    ell(g, 148, 458, 30, 9, "#2e8a5a");
    poly(g, [[148, 458], [176, 452], [172, 462]], "#1a4a3a");
    circ(g, 138, 452, 5, "#ff9ac4"); circ(g, 138, 452, 2.2, "#ffd97a");
    if (!d("frog")) {
      const fx = 156, fy = 450;
      ell(g, fx, fy, 13, 9, "#4ab86a");
      circ(g, fx - 6, fy - 8, 4.6, "#4ab86a"); circ(g, fx + 6, fy - 8, 4.6, "#4ab86a");
      circ(g, fx - 6, fy - 9, 2.4, "#fff8e8"); circ(g, fx + 6, fy - 9, 2.4, "#fff8e8");
      circ(g, fx - 6, fy - 9, 1.2, "#10131c"); circ(g, fx + 6, fy - 9, 1.2, "#10131c");
      g.beginPath(); g.arc(fx, fy - 2, 6, 0.25, Math.PI - 0.25);
      g.strokeStyle = "#1e5a34"; g.lineWidth = 2; g.stroke();
      ell(g, fx - 13, fy + 4, 7, 4, "#3a9a56"); ell(g, fx + 13, fy + 4, 7, 4, "#3a9a56");
    }
    // giant mushroom left
    mushroom(112, 416, 1.85, "#b83a4a", "#f7ead0", d("spots") ? 7 : 11, null);
    // striped mushroom right
    mushroom(548, 424, 1.05, "#7a5fd0", "#e8ddff", 6, d("capstripe") ? null : "#e8b34b");
    mushroom(470, 436, 0.55, "#39a8a0", "#e8fff8", 4, null);
    mushroom(212, 440, 0.5, "#e07a9a", "#fff0f6", 4, null);
    // torii gate
    const gx = 320;
    const verm = "#c73e2e", vermD = "#9a2e20";
    for (const px of [gx - 74, gx + 74]) {
      poly(g, [[px - 13, 424], [px + 13, 424], [px + 10, 208], [px - 10, 208]], verm);
      poly(g, [[px - 13, 424], [px - 2, 424], [px - 4, 208], [px - 10, 208]], "rgba(255,200,170,.25)");
      rrect(g, px - 17, 418, 34, 12, 3, "#5d6a72");
    }
    g.beginPath(); g.moveTo(gx - 128, 196);
    g.quadraticCurveTo(gx, 168, gx + 128, 196);
    g.lineTo(gx + 122, 222); g.quadraticCurveTo(gx, 196, gx - 122, 222);
    g.closePath(); g.fillStyle = vermD; g.fill();
    rrect(g, gx - 96, 246, 192, 17, 4, verm);
    rrect(g, gx - 9, 196, 18, 52, 3, verm);
    // banner
    const bannerCol = d("bannercol") ? "#3a4a9a" : "#b83a4a";
    poly(g, [[gx - 30, 216], [gx + 30, 216], [gx + 26, 292], [gx, 276], [gx - 26, 292]], bannerCol);
    g.strokeStyle = "#e8b34b"; g.lineWidth = 2.4; g.strokeRect(gx - 24, 222, 48, 52);
    circ(g, gx, 248, 13, null);
    g.strokeStyle = "#ffd97a"; g.lineWidth = 3; g.beginPath(); g.arc(gx, 248, 13, 0, 7); g.stroke();
    poly(g, [[gx, 238], [gx + 4, 248], [gx, 258], [gx - 4, 248]], "#ffd97a");
    // hanging charms on right pillar
    const nCharms = d("charms") ? 4 : 5;
    stroke(g, [[gx + 84, 262], [gx + 84, 262 + nCharms * 17]], "#e8d9b8", 2);
    for (let i = 0; i < nCharms; i++) {
      const cy = 272 + i * 17 + Math.sin(t * 1.6 + i) * 1.6;
      rrect(g, gx + 74, cy - 7, 20, 14, 3, i % 2 ? "#e8d9b8" : "#c9a24a");
      circ(g, gx + 84, cy, 2.6, "#8a3a2e");
    }
    // stone lanterns
    const lantern = (x, y, lit) => {
      rrect(g, x - 16, y + 34, 32, 10, 3, "#7a868e");
      rrect(g, x - 6, y + 4, 12, 32, 3, "#8a949c");
      rrect(g, x - 17, y - 4, 34, 9, 3, "#7a868e");
      rrect(g, x - 13, y - 30, 26, 27, 4, "#98a2aa");
      rrect(g, x - 8, y - 25, 16, 17, 3, lit ? "#ffd97a" : "#2c383e");
      if (lit) glow(g, x, y - 16, 42, "rgba(255,200,90,.5)");
      poly(g, [[x - 22, y - 30], [x + 22, y - 30], [x, y - 50]], "#6a767e");
      circ(g, x, y - 54, 5, "#8a949c");
      speckle(g, x, 10, x - 14, y - 28, x + 14, y + 40, "#4a7a5a", 2);
    };
    lantern(196, 386, !d("lanternlit"));
    lantern(444, 386, true);
    // fox statue / living fox
    if (!d("foxshrine")) {
      const fx = 452, fy = 424;
      ell(g, fx, fy - 14, 24, 15, "#d97a3a");
      poly(g, [[fx + 16, fy - 22], [fx + 34, fy - 30], [fx + 30, fy - 12]], "#d97a3a");
      poly(g, [[fx + 20, fy - 28], [fx + 23, fy - 38], [fx + 27, fy - 29]], "#b85c28");
      poly(g, [[fx - 20, fy - 18], [fx - 44, fy - 28], [fx - 38, fy - 2]], "#c96a30");
      poly(g, [[fx - 44, fy - 28], [fx - 34, fy - 22], [fx - 38, fy - 2]], "#fff3e2");
      for (const lx of [-13, 12]) stroke(g, [[fx + lx, fy - 4], [fx + lx, fy + 8]], "#8a4a20", 5);
      circ(g, fx + 29, fy - 24, 2, "#10131c");
      rrect(g, fx + 14, fy - 20, 12, 7, 3, "#b83a4a");
      circ(g, fx + 20, fy - 11, 3.4, "#e8b34b");
    }
    // branch owl
    stroke(g, [[0, 128], [120, 104]], "#2c2016", 11);
    stroke(g, [[60, 116], [96, 88]], "#2c2016", 7);
    for (let i = 0; i < 9; i++) ell(g, 16 + i * 13, 96 - (i % 3) * 12, 15, 9, i % 2 ? "#1e5a42" : "#2e7a56", 0.5);
    if (!d("owlshrine")) {
      ell(g, 84, 112, 12, 15, "#7a5a3e"); circ(g, 84, 99, 10.5, "#96714c");
      circ(g, 80, 98, 3.8, "#fff3d6"); circ(g, 88, 98, 3.8, "#fff3d6");
      circ(g, 80, 98, 1.9, "#10131c"); circ(g, 88, 98, 1.9, "#10131c");
      poly(g, [[81, 103], [87, 103], [84, 107]], "#e8b34b");
      poly(g, [[75, 91], [79, 97], [73, 97]], "#7a5a3e"); poly(g, [[93, 91], [89, 97], [95, 97]], "#7a5a3e");
      ell(g, 84, 116, 7, 9, "#c9ae84");
    }
    // ferns
    const fern = (x, y, s) => {
      for (let i = -3; i <= 3; i++) {
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + i * 9 * s, y - 22 * s, x + i * 15 * s, y - 12 * s);
        g.strokeStyle = i % 2 ? "#2e8a5a" : "#37a068"; g.lineWidth = 3.4 * s; g.lineCap = "round"; g.stroke();
      }
    };
    fern(258, 436, 1); fern(392, 440, 0.9); fern(70, 442, 1.1); fern(596, 446, 1);
    // fireflies
    const ff = (seed, n, x0, x1, y0, y1) => {
      const r = rng(seed);
      for (let i = 0; i < n; i++) {
        const bx = x0 + r() * (x1 - x0), by = y0 + r() * (y1 - y0), ph = r() * 7;
        const x = bx + Math.sin(t * 0.9 + ph) * 12, y = by + Math.cos(t * 1.15 + ph * 2) * 8;
        const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.7 + ph));
        g.globalAlpha = a; glow(g, x, y, 11, "rgba(255,240,150,.55)");
        circ(g, x, y, 2.1, "#fff3b0");
      }
      g.globalAlpha = 1;
    };
    ff(13, 16, 30, 250, 160, 380);
    if (!d("fireflies")) ff(29, 18, 452, 612, 150, 300);
    // drifting spores
    const r = rng(37);
    for (let i = 0; i < 30; i++) {
      const x = (r() * PW + t * 9) % PW, y = (r() * PH + Math.sin(t + i) * 8 + PH) % PH;
      g.globalAlpha = 0.16 + r() * 0.3; circ(g, x, y, 1 + r() * 1.8, "#dfffe8");
    }
    g.globalAlpha = 1;
    vignette(g);
  },
};

/* ================= PLATE VIII — LUNAR GREENHOUSE ================= */
const plateLunar = {
  num: "VIII", name: "Lunar Greenhouse", sub: "tomatoes, tended under a black sky",
  diffs: [
    { id: "earth", x: 112, y: 92, r: 38, name: "The Earth, Waning", lore: "Home hangs whole in one sky, bitten in the other." },
    { id: "flagmoon", x: 512, y: 360, r: 34, name: "The Planted Flag", lore: "Gold flag for the first tomato, rose for the second." },
    { id: "dish", x: 556, y: 292, r: 40, name: "The Listening Dish", lore: "The dish tilts toward Earth — or away, sulking." },
    { id: "flower", x: 320, y: 330, r: 36, name: "The Prize Flower", lore: "The great bloom opens rose, or gold. The gardener won't confirm." },
    { id: "satellite", x: 428, y: 92, r: 34, name: "The Passing Satellite", lore: "It crosses the black sky in one plate, elsewhere in the other." },
    { id: "panels", x: 128, y: 392, r: 38, name: "The Solar Wings", lore: "Panels angled to the sun, or folded for the long night." },
    { id: "roverlight", x: 196, y: 420, r: 34, name: "The Rover Lamp", lore: "The little rover's lamp burns — or its battery dreams." },
    { id: "footprints", x: 392, y: 446, r: 36, name: "The Footprint Trail", lore: "Bootprints lead to the dome in one plate. In the other, nobody walked." },
    { id: "domewin", x: 320, y: 262, r: 34, name: "The Dome Window", lore: "Warm light in the greenhouse window, or darkness and sleeping plants." },
    { id: "craterflag", x: 84, y: 404, r: 32, name: "The Crater Marker", lore: "A survey marker blinks on the crater rim — when it is there at all." },
  ],
  paint(g, D, t) {
    const d = (id) => D.has(id);
    g.fillStyle = grad(g, 0, 0, 0, PH, [[0, "#03040c"], [0.55, "#0a0e22"], [1, "#141a30"]]);
    g.fillRect(0, 0, PW, PH);
    stars(g, 131, 150, 330, t, "#eef3ff");
    // Earth
    glow(g, 112, 92, 84, "rgba(110,170,255,.4)");
    circ(g, 112, 92, 38, "#3a7bd9");
    g.save(); g.beginPath(); g.arc(112, 92, 38, 0, 7); g.clip();
    ell(g, 94, 76, 20, 12, "#3fae6a", 0.5); ell(g, 128, 104, 17, 11, "#35975c", -0.4);
    ell(g, 104, 112, 12, 8, "#4ab87a", 0.2); ell(g, 132, 72, 11, 7, "#3fae6a", 0.7);
    for (let i = 0; i < 6; i++) {
      g.globalAlpha = 0.75;
      ell(g, 84 + i * 12 + Math.sin(t * 0.24 + i) * 3, 70 + (i % 3) * 20, 15, 5.4, "#ffffff", 0.24);
    }
    g.globalAlpha = 1;
    const sh = grad(g, 74, 0, 150, 0, [[0, "rgba(0,0,20,0)"], [1, "rgba(0,0,20,.5)"]]);
    g.fillStyle = sh; g.fillRect(74, 54, 76, 76);
    g.restore();
    if (d("earth")) circ(g, 136, 80, 31, "#05070f");
    // satellite
    if (!d("satellite")) {
      const sx = 428 + Math.sin(t * 0.4) * 10, sy = 92 + Math.cos(t * 0.55) * 5;
      rrect(g, sx - 11, sy - 8, 22, 16, 3, "#c9d4de");
      rrect(g, sx - 44, sy - 6, 30, 12, 2, "#2e5a9a");
      rrect(g, sx + 14, sy - 6, 30, 12, 2, "#2e5a9a");
      for (let i = 0; i < 3; i++) {
        stroke(g, [[sx - 36 + i * 9, sy - 6], [sx - 36 + i * 9, sy + 6]], "rgba(160,200,255,.6)", 1.6);
        stroke(g, [[sx + 22 + i * 9, sy - 6], [sx + 22 + i * 9, sy + 6]], "rgba(160,200,255,.6)", 1.6);
      }
      circ(g, sx, sy + 13, 3.4, Math.sin(t * 4) > 0 ? "#ff6b81" : "#7a2e3a");
      glow(g, sx, sy, 30, "rgba(200,220,255,.25)");
    }
    ridge(g, 139, 372, 96, "#3a4054");
    ridge(g, 149, 404, 62, "#4a5064");
    // regolith
    g.fillStyle = grad(g, 0, 388, 0, PH, [[0, "#9aa2b2"], [1, "#6a7284"]]);
    g.beginPath(); g.moveTo(0, 410);
    for (let x = 0; x <= PW; x += 32) g.lineTo(x, 406 + Math.sin(x * 0.017 + 3) * 6);
    g.lineTo(PW, PH); g.lineTo(0, PH); g.closePath(); g.fill();
    speckle(g, 151, 150, 0, 412, PW, PH, "#c9d2de", 2.2);
    speckle(g, 157, 80, 0, 412, PW, PH, "#4a5064", 2.6);
    // craters
    for (const [x, y, rx] of [[84, 438, 46], [580, 452, 38], [300, 462, 30]]) {
      ell(g, x, y, rx, rx * 0.26, "#7a8296");
      ell(g, x, y - 3, rx * 0.82, rx * 0.2, "#5d6578");
      g.beginPath(); g.ellipse(x, y + 2, rx, rx * 0.26, 0, 0.15, Math.PI - 0.15);
      g.strokeStyle = "rgba(230,238,248,.7)"; g.lineWidth = 2.6; g.stroke();
    }
    if (!d("craterflag")) {
      stroke(g, [[84, 424], [84, 392]], "#c9d4de", 3);
      circ(g, 84, 388, 5, Math.sin(t * 3.4) > 0 ? "#ff6b81" : "#8a3a4a");
      glow(g, 84, 388, 20, "rgba(255,107,129,.5)");
      poly(g, [[84, 396], [102, 400], [84, 406]], "#e8b34b");
    }
    // greenhouse dome
    const gx = 320, gy = 402;
    glow(g, gx, gy - 70, 170, "rgba(140,255,190,.16)");
    g.beginPath(); g.arc(gx, gy, 118, Math.PI, 0); g.closePath();
    g.fillStyle = grad(g, gx, gy - 118, gx, gy, [[0, "rgba(170,230,255,.30)"], [1, "rgba(120,200,190,.14)"]]);
    g.fill();
    // plants inside
    const plant = (x, y, s, col) => {
      stroke(g, [[x, y], [x, y - 34 * s]], "#2e8a5a", 4 * s);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.62;
        ell(g, x + Math.cos(a) * 15 * s, y - 30 * s + Math.sin(a) * 13 * s, 11 * s, 5 * s, col, a);
      }
    };
    plant(gx - 74, gy - 4, 1.15, "#37a068");
    plant(gx + 76, gy - 4, 1.3, "#2e8a5a");
    plant(gx - 38, gy - 2, 0.85, "#4ab87a");
    plant(gx + 40, gy - 2, 0.8, "#37a068");
    // tomato vine + prize flower
    stroke(g, [[gx, gy], [gx - 6, gy - 56]], "#2e7a4a", 5);
    for (const [tx2, ty2] of [[-16, -44], [12, -58], [-4, -72]]) {
      circ(g, gx + tx2, gy + ty2, 7.4, "#e04a3a");
      circ(g, gx + tx2 - 2.4, gy + ty2 - 2.4, 2.2, "#ffb8a8");
    }
    const flowerCol = d("flower") ? "#e8b34b" : "#ff6b9a";
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.sin(t * 1.2) * 0.05;
      ell(g, gx + Math.cos(a) * 17, gy - 84 + Math.sin(a) * 17, 13, 7, flowerCol, a);
    }
    circ(g, gx, gy - 84, 9.5, "#ffd97a");
    speckle(g, 163, 8, gx - 6, gy - 90, gx + 6, gy - 78, "#b8762a", 1.8);
    glow(g, gx, gy - 84, 44, "rgba(255,180,200,.35)");
    // dome frame
    g.strokeStyle = "rgba(220,240,255,.75)"; g.lineWidth = 3;
    g.beginPath(); g.arc(gx, gy, 118, Math.PI, 0); g.stroke();
    for (const a of [-1.05, -0.52, 0, 0.52, 1.05]) {
      g.beginPath(); g.moveTo(gx + Math.sin(a) * 118, gy - Math.cos(a) * 118);
      g.quadraticCurveTo(gx + Math.sin(a) * 56, gy - 96, gx, gy - 118); g.stroke();
    }
    for (const rr of [44, 80]) {
      g.beginPath(); g.ellipse(gx, gy, 118, rr, 0, Math.PI, 0); g.stroke();
    }
    g.globalAlpha = 0.5;
    poly(g, [[gx - 88, gy - 30], [gx - 40, gy - 104], [gx - 18, gy - 104], [gx - 62, gy - 30]], "#ffffff");
    g.globalAlpha = 1;
    rrect(g, gx - 126, gy - 6, 252, 13, 5, "#8a94a8");
    // dome window pod
    rrect(g, gx - 19, gy - 152, 38, 30, 8, "#c9d4de");
    windowLit(g, gx - 12, gy - 146, 24, 18, !d("domewin"));
    circ(g, gx, gy - 158, 4.4, Math.sin(t * 2.6) > 0 ? "#39d0c4" : "#1f6a64");
    // habitat tube left
    rrect(g, 118, 356, 96, 44, 20, "#b8c2d2");
    rrect(g, 118, 356, 96, 13, 6, "#d5dde8");
    for (let i = 0; i < 3; i++) windowLit(g, 134 + i * 27, 370, 17, 17, i !== 1);
    stroke(g, [[214, 378], [240, 390]], "#8a94a8", 13);
    // solar panels
    const panel = (x, y, tilt) => {
      stroke(g, [[x, y + 26], [x, y]], "#8a94a8", 5);
      g.save(); g.translate(x, y); g.rotate(tilt);
      rrect(g, -42, -17, 84, 34, 3, "#1d3a6a");
      for (let i = 0; i < 4; i++) stroke(g, [[-42 + i * 21, -17], [-42 + i * 21, 17]], "rgba(140,190,255,.65)", 2);
      stroke(g, [[-42, 0], [42, 0]], "rgba(140,190,255,.65)", 2);
      g.strokeStyle = "#8ab8e8"; g.lineWidth = 2.4; g.strokeRect(-42, -17, 84, 34);
      g.restore();
    };
    panel(96, 392, d("panels") ? 0.02 : -0.34);
    panel(164, 404, d("panels") ? 0.02 : -0.34);
    // rover
    const rx = 216, ry = 434;
    ell(g, rx, ry + 18, 46, 6, "rgba(30,36,52,.4)");
    rrect(g, rx - 34, ry - 22, 68, 26, 7, "#c9a24a");
    rrect(g, rx - 34, ry - 22, 68, 9, 4, "#e8c97a");
    rrect(g, rx - 12, ry - 40, 26, 19, 4, "#8a94a8");
    circ(g, rx + 6, ry - 31, 5, "#39d0c4");
    stroke(g, [[rx + 18, ry - 22], [rx + 34, ry - 46]], "#8a94a8", 3.4);
    circ(g, rx + 36, ry - 48, 4, "#ffd97a");
    for (const wx of [-26, 0, 26]) {
      circ(g, rx + wx, ry + 10, 11, "#2c3242");
      circ(g, rx + wx, ry + 10, 4.4, "#8a94a8");
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + 0.4;
        stroke(g, [[rx + wx, ry + 10], [rx + wx + Math.cos(a) * 10, ry + 10 + Math.sin(a) * 10]], "#5d6578", 2.4);
      }
    }
    circ(g, rx - 38, ry - 12, 6, d("roverlight") ? "#5a6a7a" : "#ffd97a");
    if (!d("roverlight")) {
      glow(g, rx - 38, ry - 12, 28, "rgba(255,217,122,.6)");
      const bg = grad(g, rx - 38, ry - 12, rx - 130, ry + 16, [[0, "rgba(255,230,160,.4)"], [1, "rgba(255,230,160,0)"]]);
      poly(g, [[rx - 42, ry - 18], [rx - 138, ry - 2], [rx - 138, ry + 28], [rx - 42, ry - 6]], bg);
    }
    // astronaut + flag
    const ax = 470, ay = 402;
    ell(g, ax, ay + 26, 30, 6, "rgba(30,36,52,.4)");
    stroke(g, [[ax - 6, ay + 8], [ax - 9, ay + 24]], "#e8eef5", 9);
    stroke(g, [[ax + 7, ay + 8], [ax + 11, ay + 24]], "#d5dde8", 9);
    rrect(g, ax - 15, ay - 26, 30, 38, 11, "#f2f5f9");
    rrect(g, ax - 15, ay - 26, 30, 12, 6, "#c9d4de");
    circ(g, ax - 6, ay - 6, 3.4, "#ff6b81"); circ(g, ax + 4, ay - 6, 3.4, "#39d0c4");
    circ(g, ax, ay - 42, 15, "#e8eef5");
    g.beginPath(); g.arc(ax + 2, ay - 42, 11, -1.15, 1.15); g.closePath();
    g.fillStyle = "#1d2c44"; g.fill();
    g.globalAlpha = 0.65; ell(g, ax + 6, ay - 48, 5, 3, "#bfe8ff", -0.5); g.globalAlpha = 1;
    stroke(g, [[ax - 14, ay - 18], [ax - 28, ay - 2]], "#e8eef5", 8.4);
    stroke(g, [[ax + 14, ay - 18], [ax + 26, ay - 30]], "#f2f5f9", 8.4);
    rrect(g, ax - 24, ay - 24, 11, 30, 5, "#b8c2d2");
    stroke(g, [[ax + 30, ay + 24], [ax + 30, ay - 52]], "#c9d4de", 3.4);
    poly(g, [[ax + 30, ay - 52], [ax + 62, ay - 44 + Math.sin(t * 2.2) * 1.6], [ax + 30, ay - 34]],
      d("flagmoon") ? "#ff6b81" : "#e8b34b");
    circ(g, ax + 40, ay - 43, 4.6, "#fff8e8");
    // dish
    const dx = 556, dy = 300;
    stroke(g, [[dx, dy + 96], [dx, dy + 18]], "#8a94a8", 8);
    poly(g, [[dx - 22, dy + 98], [dx + 22, dy + 98], [dx + 8, dy + 60], [dx - 8, dy + 60]], "#6a7284");
    g.save(); g.translate(dx, dy); g.rotate(d("dish") ? 0.85 : -0.55);
    g.beginPath(); g.arc(0, 0, 46, Math.PI * 0.16, Math.PI * 0.84); g.closePath();
    g.fillStyle = grad(g, -46, 0, 46, 0, [[0, "#d5dde8"], [1, "#98a2b2"]]); g.fill();
    g.strokeStyle = "#6a7284"; g.lineWidth = 2.6; g.stroke();
    stroke(g, [[0, 6], [0, 34]], "#6a7284", 3.4);
    circ(g, 0, 37, 5, "#c73e4e");
    g.restore();
    if (!d("dish")) {
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = 0.5 - i * 0.13;
        g.beginPath(); g.arc(dx - 34, dy - 34, 15 + i * 15 + Math.sin(t * 2.4) * 3, Math.PI * 0.9, Math.PI * 1.5);
        g.strokeStyle = "#7fd4ff"; g.lineWidth = 2.6; g.stroke();
      }
      g.globalAlpha = 1;
    }
    // footprints
    if (!d("footprints")) {
      for (let i = 0; i < 7; i++) {
        const fx = 352 + i * 17, fy = 452 - i * 4 + (i % 2) * 7;
        ell(g, fx, fy, 8.4, 4.6, "rgba(70,78,96,.75)", -0.24);
        ell(g, fx - 2, fy - 1.4, 5.6, 2.8, "rgba(50,56,72,.8)", -0.24);
      }
    }
    vignette(g);
  },
};

const PLATES = [plateAurora, plateHarbor, plateCoral, plateOasis, plateAlley, plateAlpine, plateShrine, plateLunar];
