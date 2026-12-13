/* The Task Meadow · services image accordion + site-wide cursor spotlight */
(function () {
  "use strict";
  // ---------- image accordion ----------
  var panels = Array.prototype.slice.call(document.querySelectorAll(".iac-p"));
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function open(p) {
    panels.forEach(function (x) { var on = x === p; x.classList.toggle("on", on); x.setAttribute("aria-expanded", on ? "true" : "false"); });
  }
  panels.forEach(function (p, i) {
    if (fine) p.addEventListener("mouseenter", function () { open(p); });
    p.addEventListener("click", function (e) { if (!p.classList.contains("on")) { e.preventDefault(); open(p); } });
    p.addEventListener("focus", function () { open(p); });
    p.addEventListener("keydown", function (e) {
      var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (k) { e.preventDefault(); panels[(i + k + panels.length) % panels.length].focus(); }
    });
    p.addEventListener("pointermove", function (e) {
      var r = p.getBoundingClientRect();
      p.style.setProperty("--px", (e.clientX - r.left) + "px"); p.style.setProperty("--py", (e.clientY - r.top) + "px");
    });
  });

  // ---------- cursor spotlight + trailing ring ----------
  if (!fine || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  var spot = document.createElement("div"), ring = document.createElement("div"), dot = document.createElement("div");
  spot.className = "cur-spot"; ring.className = "cur-ring"; dot.className = "cur-dot"; dot.setAttribute("aria-hidden", "true");
  spot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
  document.body.appendChild(spot); document.body.appendChild(ring); document.body.appendChild(dot);
  var mx = -999, my = -999, rx = -999, ry = -999, raf = 0;
  var HOT = "a, button, [role='button'], .iac-p, input, textarea, select, label";
  function tick() {
    rx += (mx - rx) * .2; ry += (my - ry) * .2;
    ring.style.transform = "translate(" + rx + "px," + ry + "px)";
    spot.style.setProperty("--mx", mx + "px"); spot.style.setProperty("--my", my + "px");
    raf = Math.abs(mx - rx) + Math.abs(my - ry) > .3 ? requestAnimationFrame(tick) : 0;
  }
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    if (rx < -900) { rx = e.clientX; ry = e.clientY; }
    mx = e.clientX; my = e.clientY;
    dot.style.transform = "translate(" + mx + "px," + my + "px)";
    spot.classList.add("on"); ring.classList.add("on"); dot.classList.add("on");
    ring.classList.toggle("hot", !!(e.target.closest && e.target.closest(HOT)));
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", function () { spot.classList.remove("on"); ring.classList.remove("on"); dot.classList.remove("on"); });
})();
