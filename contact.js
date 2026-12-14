// Luggage tag on a leather strap: drag it sideways to swing it, it settles back with a gentle sway.
// Runs even with reduced-motion settings (it only moves when the visitor moves it, plus a faint idle sway).
(function () {
  var el = document.querySelector("[data-tag]"); if (!el) return;
  var a = 0, v = 0, drag = false, sx = 0, a0 = 0, last = 0, lt = 0, run = false, prev = 0, seen = false, ph = Math.random() * 6;
  el.addEventListener("pointerdown", function (e) {
    if (e.button || e.target.closest("a, button, input, textarea")) return;
    drag = true; sx = e.clientX; a0 = a; last = a; lt = performance.now(); el.classList.add("grab");
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    wake();
  });
  el.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var len = Math.max(200, el.offsetHeight * .8), t = a0 + Math.atan2(e.clientX - sx, len) * 57.3;
    t = Math.max(-28, Math.min(28, t));
    var now = performance.now(), dt = Math.max(8, now - lt);
    v = (t - last) / dt * 1000 * .5; last = t; lt = now; a = t;
  });
  function up() { if (drag) { drag = false; el.classList.remove("grab"); } }
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  function tick(t) {
    var dt = Math.min(.033, (t - (prev || t)) / 1000) || .016; prev = t;
    if (!drag) { var rest = Math.sin(t / 1700 + ph) * 1; v += (-(a - rest) * 22 - v * 2.6) * dt; a += v * dt; }
    a = Math.max(-28, Math.min(28, a));
    if (el.classList.contains("in")) el.style.transform = "rotate(" + a.toFixed(2) + "deg)";
    if (seen || drag) requestAnimationFrame(tick); else run = false;
  }
  function wake() { if (!run) { run = true; prev = 0; requestAnimationFrame(tick); } }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) { v += 40; wake(); } }).observe(el);
  else { seen = true; wake(); }
})();
