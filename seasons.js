/* The Task Meadow · seasonal falling effects
   spring: blossom petals · summer: floating sun motes · autumn: leaves · winter: snow · night: none.
   Light on purpose: one canvas, a few dozen particles, paused when the tab is hidden.
   Off by default for prefers-reduced-motion; visitors can switch it in the theme picker. */
(function () {
  "use strict";
  var root = document.documentElement, KEY = "swiss-fx";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function enabled() { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} return v ? v === "on" : !reduce; }

  var cv = document.createElement("canvas"); cv.id = "seasonFx"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = 1, parts = [], mode = "", raf = 0, last = 0;

  var CFG = {
    spring: { n: 26, colors: ["#f7b6c8", "#fbd3de", "#f39ab4", "#fff0f4"] },
    summer: { n: 28, colors: ["#ffd75e", "#ffe9a3", "#ffc23d"] },
    autumn: { n: 20, colors: ["#d2691e", "#c0392b", "#e0a03a", "#a0522d", "#b5651d"] },
    winter: { n: 70, colors: ["#ffffff"] }
  };
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function make(top) {
    var c = CFG[mode], p = { c: c.colors[(Math.random() * c.colors.length) | 0], x: rnd(0, W), ph: rnd(0, 6.28), rot: rnd(0, 6.28) };
    if (mode === "spring") { p.s = rnd(5, 9); p.vy = rnd(22, 42); p.vx = rnd(8, 22); p.sw = rnd(14, 30); p.vr = rnd(-1.4, 1.4); }
    else if (mode === "autumn") { p.s = rnd(8, 14); p.vy = rnd(30, 55); p.vx = rnd(-6, 14); p.sw = rnd(20, 45); p.vr = rnd(-2, 2); }
    else if (mode === "winter") { p.s = rnd(1.2, 3.6); p.vy = rnd(18, 48); p.vx = rnd(-6, 6); p.sw = rnd(6, 18); p.vr = 0; }
    else { p.s = rnd(1.5, 3.2); p.vy = -rnd(6, 16); p.vx = rnd(-4, 4); p.sw = rnd(8, 20); p.vr = 0; p.tw = rnd(1, 3); }
    p.y = top ? (p.vy > 0 ? -20 : H + 20) : rnd(0, H);
    return p;
  }

  function petal(p) {
    ctx.fillStyle = p.c; ctx.beginPath();
    ctx.ellipse(0, 0, p.s, p.s * .55, 0, 0, 6.283); ctx.fill();
  }
  function leaf(p) {
    var s = p.s; ctx.fillStyle = p.c; ctx.beginPath();
    ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * .9, -s * .2, 0, s); ctx.quadraticCurveTo(-s * .9, -s * .2, 0, -s); ctx.fill();
    ctx.strokeStyle = "rgba(80,40,10,.35)"; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, -s * .8); ctx.lineTo(0, s * 1.15); ctx.stroke();
  }
  function flake(p) {
    ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.strokeStyle = "rgba(100,140,180,.35)"; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fill(); ctx.stroke();
  }
  function mote(p, t) {
    var a = .45 + .45 * Math.sin(t * p.tw + p.ph);
    ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fill();
    ctx.globalAlpha = a * .25; ctx.beginPath(); ctx.arc(0, 0, p.s * 2.6, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min((now - (last || now)) / 1000, .05); last = now;
    var t = now / 1000;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y += p.vy * dt; p.x += (p.vx + Math.sin(t + p.ph) * p.sw) * dt; p.rot += p.vr * dt;
      if (p.y > H + 30 || p.y < -30 || p.x > W + 40 || p.x < -40) { parts[i] = make(true); continue; }
      ctx.save(); ctx.translate(p.x, p.y);
      if (mode === "summer") mote(p, t);
      else {
        ctx.rotate(p.rot);
        if (mode === "spring") { ctx.scale(1, .6 + .4 * Math.abs(Math.sin(t * 1.6 + p.ph))); petal(p); }
        else if (mode === "autumn") { ctx.scale(.55 + .45 * Math.abs(Math.cos(t * 1.2 + p.ph)), 1); leaf(p); }
        else flake(p);
      }
      ctx.restore();
    }
  }

  function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; ctx.clearRect(0, 0, W, H); }
  function start() {
    var t = root.getAttribute("data-theme");
    stop(); parts = [];
    mode = CFG[t] && enabled() ? t : "";
    cv.style.display = mode ? "" : "none";
    if (!mode) return;
    var n = Math.round(CFG[mode].n * (W < 760 ? .5 : 1));
    for (var i = 0; i < n; i++) parts.push(make(false));
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  resize(); start();
  window.addEventListener("resize", function () { resize(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (mode && !raf) { last = 0; raf = requestAnimationFrame(frame); } });
  new MutationObserver(start).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  // on/off switch at the bottom of the theme picker
  var pick = document.getElementById("tpick");
  if (pick) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tp-fx"; b.setAttribute("role", "switch");
    b.innerHTML = '<span><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Seasonal effects</span><span class="tp-sw2" aria-hidden="true"></span>';
    var sync = function () { b.setAttribute("aria-checked", enabled() ? "true" : "false"); };
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      try { localStorage.setItem(KEY, enabled() ? "off" : "on"); } catch (er) {}
      sync(); start();
    });
    pick.appendChild(b); sync();
  }
})();

/* ---------- Swiss season diorama: a linden tree beside a chalet ---------- */
(function () {
  "use strict";
  var root = document.documentElement, KEY = "swiss-diorama";
  var ORDER = ["spring", "summer", "autumn", "winter", "dark"];
  var INFO = {
    spring: ["Spring", "Lauterbrunnen", "fa-seedling"], summer: ["Summer", "Oeschinensee", "fa-sun"],
    autumn: ["Autumn", "Lavaux", "fa-leaf"], winter: ["Winter", "Grindelwald", "fa-snowflake"], dark: ["Night", "Lucerne", "fa-moon"]
  };
  function r(a, b) { return a + Math.random() * (b - a); }
  var canopy = [[70, 128, 22], [126, 126, 22], [98, 104, 26], [84, 146, 18], [112, 146, 18], [58, 146, 14], [138, 143, 14], [98, 128, 24], [78, 110, 16], [118, 108, 16]];
  var leaves = canopy.map(function (c, i) { return '<circle class="sd-leaf" style="--d:' + i + '" cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/>'; }).join("");
  var bl = "", ap = "", fl = "", st = "", ff = "", pp = "";
  for (var i = 0; i < 18; i++) { var c = canopy[i % canopy.length]; bl += '<circle class="sd-bl" style="--d:' + i + '" cx="' + (c[0] + r(-c[2] * .7, c[2] * .7)).toFixed(1) + '" cy="' + (c[1] + r(-c[2] * .7, c[2] * .6)).toFixed(1) + '" r="' + r(2.2, 3.6).toFixed(1) + '"/>'; }
  [[72, 132], [108, 118], [124, 138], [88, 150], [100, 136], [62, 140]].forEach(function (p) { ap += '<circle class="sd-apple" cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"/>'; });
  for (i = 0; i < 16; i++) fl += '<circle cx="' + r(8, 312).toFixed(0) + '" cy="' + r(200, 232).toFixed(0) + '" r="' + r(1.4, 2.4).toFixed(1) + '"/>';
  for (i = 0; i < 26; i++) st += '<circle cx="' + r(4, 316).toFixed(0) + '" cy="' + r(4, 96).toFixed(0) + '" r="' + r(.4, 1.2).toFixed(1) + '" opacity="' + r(.4, 1).toFixed(2) + '"/>';
  for (i = 0; i < 8; i++) ff += '<circle cx="' + r(20, 300).toFixed(0) + '" cy="' + r(175, 225).toFixed(0) + '" r="1.6"/>';
  for (i = 0; i < 14; i++) pp += '<ellipse cx="' + r(0, 320).toFixed(0) + '" cy="0" rx="' + r(1.8, 3.2).toFixed(1) + '" ry="' + r(1.4, 2.2).toFixed(1) + '" style="--t:' + r(5, 9).toFixed(1) + 's;--dl:-' + r(0, 9).toFixed(1) + 's;--dx:' + r(-10, 40).toFixed(0) + 'px"/>';
  var br = ["M94 160 C84 150 76 142 64 134", "M96 152 C104 140 114 134 126 128", "M95 168 C82 163 72 160 58 160", "M96 163 C110 158 122 153 136 150", "M95 150 C94 136 96 122 98 106", "M97 132 C104 124 110 118 118 110", "M95 138 C88 130 82 122 76 112"];
  var brs = br.map(function (d) { return '<path class="sd-br" d="' + d + '" stroke-width="3.2"/>'; }).join("");
  var bsnow = br.map(function (d) { return '<path class="sd-bsnow" d="' + d + '" transform="translate(0 -2)"/>'; }).join("");

  var svg = '<svg class="sd-svg" viewBox="0 0 320 240" role="img" aria-label="Swiss tree scene that changes with the season. Click to see the next season.">' +
    '<defs><linearGradient id="sdSky" x1="0" y1="0" x2="0" y2="1"><stop class="sd-s1" offset="0"/><stop class="sd-s2" offset="1"/></linearGradient></defs>' +
    '<rect width="320" height="240" fill="url(#sdSky)"/>' +
    '<g class="sd-stars">' + st + '</g>' +
    '<circle class="sd-glow" cx="252" cy="50" r="30"/><circle class="sd-sun" cx="252" cy="50" r="16"/>' +
    '<path class="sd-cloud" d="M20 60 a12 12 0 0 1 22 -6 a10 10 0 0 1 18 6 a8 8 0 0 1 -2 14 h-38 a8 8 0 0 1 0 -14z"/>' +
    '<path class="sd-cloud c2" d="M40 34 a9 9 0 0 1 16 -4 a8 8 0 0 1 14 5 a6 6 0 0 1 -2 10 h-28 a6 6 0 0 1 0 -11z"/>' +
    '<path class="sd-mt1" d="M0 150 L40 112 L70 128 L120 68 L165 120 L200 96 L245 58 L290 104 L320 88 L320 180 L0 180Z"/>' +
    '<path class="sd-cap1" d="M120 68 L106 86 L113 83 L120 90 L127 82 L134 86Z M245 58 L229 78 L237 75 L245 82 L252 74 L261 79Z"/>' +
    '<path class="sd-capw" d="M106 86 L92 102 L100 99 L108 104 L116 96 L124 102 L133 95 L140 99 L134 86 L127 82 L120 90 L113 83Z M229 78 L216 94 L224 92 L232 97 L240 90 L248 96 L256 89 L266 93 L261 79 L252 74 L245 82 L237 75Z M40 112 L30 122 L38 121 L44 125 L52 118 L40 112Z M200 96 L190 106 L198 105 L204 108 L210 102Z"/>' +
    '<path class="sd-mt2" d="M0 178 L50 142 L95 166 L150 132 L210 168 L262 146 L320 162 L320 205 L0 205Z"/>' +
    '<path class="sd-ground2" d="M0 196 Q90 176 170 188 T320 182 L320 240 L0 240Z"/>' +
    '<path class="sd-ground" d="M0 206 Q80 190 160 200 T320 198 L320 240 L0 240Z"/>' +
    '<g class="sd-fl">' + fl + '</g>' +
    /* chalet */
    '<g class="sd-chalet"><g class="sd-smoke"><circle cx="249" cy="146" r="4"/><circle cx="249" cy="146" r="4"/><circle cx="249" cy="146" r="4"/></g>' +
    '<rect class="sd-roof" x="246" y="146" width="6" height="12"/>' +
    '<rect class="sd-wall" x="212" y="164" width="46" height="32"/>' +
    '<rect class="sd-trim" x="209" y="177" width="52" height="3"/>' +
    '<path class="sd-roof" d="M203 166 L235 142 L267 166 L262 168 L235 148 L208 168Z"/>' +
    '<path class="sd-roofsnow" d="M203 165 L235 141 L267 165 L262 164 L235 145 L208 164Z"/>' +
    '<rect class="sd-win" x="218" y="166" width="9" height="9" rx="1"/><rect class="sd-win" x="243" y="166" width="9" height="9" rx="1"/>' +
    '<rect class="sd-box" x="217" y="175" width="11" height="2.5"/><rect class="sd-box" x="242" y="175" width="11" height="2.5"/>' +
    '<rect class="sd-win" x="218" y="183" width="8" height="8" rx="1"/><rect class="sd-door" x="231" y="182" width="9" height="14" rx="1"/><rect class="sd-win" x="244" y="183" width="8" height="8" rx="1"/>' +
    '<path class="sd-drift" d="M200 198 Q216 190 234 196 T270 196 L272 202 L198 202Z"/></g>' +
    /* flag */
    '<line x1="286" y1="150" x2="286" y2="200" stroke="#8a8f96" stroke-width="1.6"/>' +
    '<g class="sd-flag"><rect x="286" y="150" width="18" height="13" fill="#d52b1e"/><path d="M293.5 152.5h3v3h3v3h-3v3h-3v-3h-3v-3h3z" fill="#fff"/></g>' +
    /* tree */
    '<path class="sd-trunk" d="M86 212 C90 192 92 176 90 150 L100 150 C98 176 100 192 106 212 Z"/>' + brs + bsnow +
    '<g class="sd-canopy">' + leaves + '</g><g>' + bl + '</g><g>' + ap + '</g>' +
    '<path class="sd-drift" d="M60 212 Q96 202 132 212 Z"/>' +
    '<g class="sd-ff">' + ff + '</g>' +
    '<g class="sd-p">' + pp + '</g>' +
    '</svg>';

  var box = document.createElement("aside");
  box.className = "sd"; box.setAttribute("aria-label", "Season scene");
  box.innerHTML = '<div class="sd-top"><p class="sd-cap" aria-live="polite"></p><button type="button" class="sd-x" aria-label="Hide season scene"><i class="fa-solid fa-chevron-down"></i></button></div>' + svg +
    '<div class="sd-chips" role="group" aria-label="Choose a season">' + ORDER.map(function (t) {
      return '<button type="button" data-s="' + t + '" aria-label="' + INFO[t][0] + '" title="' + INFO[t][0] + '"><i class="fa-solid ' + INFO[t][2] + '"></i></button>';
    }).join("") + '</div>';
  var openBtn = document.createElement("button");
  openBtn.type = "button"; openBtn.className = "sd-open"; openBtn.setAttribute("aria-label", "Show season scene"); openBtn.innerHTML = '<i class="fa-solid fa-tree"></i>';
  document.body.appendChild(box); document.body.appendChild(openBtn);

  var cap = box.querySelector(".sd-cap"), chips = Array.prototype.slice.call(box.querySelectorAll(".sd-chips button"));
  function cur() { var t = root.getAttribute("data-theme"); return INFO[t] ? t : "spring"; }
  function sync() {
    var t = cur(); cap.innerHTML = "<b>" + INFO[t][0] + "</b> · " + INFO[t][1];
    chips.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-s") === t ? "true" : "false"); });
  }
  function go(t) {
    var o = document.querySelector('#tpick button[data-t="' + t + '"]');
    if (o) o.click(); else { root.setAttribute("data-theme", t); try { localStorage.setItem("swiss-theme", t); } catch (e) {} }
  }
  chips.forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); go(b.getAttribute("data-s")); }); });
  box.querySelector(".sd-svg").addEventListener("click", function (e) { e.stopPropagation(); go(ORDER[(ORDER.indexOf(cur()) + 1) % ORDER.length]); });
  function setMin(m) { root.classList.toggle("sd-min", m); try { localStorage.setItem(KEY, m ? "min" : "open"); } catch (e) {} }
  box.querySelector(".sd-x").addEventListener("click", function () { setMin(true); openBtn.focus(); });
  openBtn.addEventListener("click", function () { setMin(false); });
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  root.classList.toggle("sd-min", saved ? saved === "min" : window.innerWidth < 760);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  sync();
})();
