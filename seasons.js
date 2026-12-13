/* The Task Meadow · seasonal falling effects
   spring: blossom petals · summer: floating sun motes · autumn: leaves · winter: snow · night: none.
   Light on purpose: one canvas, a few dozen particles, paused when the tab is hidden.
   Off by default for prefers-reduced-motion; visitors can switch it in the theme picker. */
(function () {
  "use strict";
  var root = document.documentElement, KEY = "swiss-fx";
  var reduce = false; // animations always play (site owner)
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
    dpr = 1;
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

  var heroOn = false, hero = document.getElementById("seasonStage");
  if (hero && "IntersectionObserver" in window) new IntersectionObserver(function (es) { heroOn = es[0].isIntersecting; if (heroOn) ctx.clearRect(0, 0, W, H); }).observe(hero);
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (heroOn) { last = 0; return; }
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
