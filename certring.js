// Certificates as a round 3D carousel on a turntable. It drifts slowly on its own, eases to a stop with the nearest
// card in front while hovered or focused, glides to a card picked with certs.js's buttons or dots, and can be
// dragged or swiped with momentum. Each frame writes only transform and opacity, and nothing runs off screen.
(function () {
  var rail = document.querySelector("#certificates .certs"); if (!rail || !rail.classList.contains("cg-stack")) return;
  var cards = [].slice.call(rail.querySelectorAll(".cert")), n = cards.length; if (n < 3) return;
  var step = 360 / n, spin = 200, vel = 0, target = 0, raf = 0, drag = null, cur = 0, R = 500, seen = true, opened = false;
  var DRIFT = 7, hold = 0, coast = false, hover = false, sync = false, last = 0;
  rail.classList.add("cg-ring");
  var floor = document.createElement("div"); floor.className = "cg-floor"; floor.setAttribute("aria-hidden", "true"); rail.insertBefore(floor, rail.firstChild);

  function measure() {
    var w = cards[0].offsetWidth || 440;
    R = Math.round((w / 2) / Math.tan(Math.PI / n) * 1.62 + 30);
    var fd = 2 * R + Math.min(120, w * .3);
    rail.style.setProperty("--fd", fd + "px");
    floor.style.top = (cards[0].offsetTop + cards[0].offsetHeight + 14) + "px";
    paint();
  }

  function paint() {
    for (var i = 0; i < n; i++) {
      var a = i * step + spin, w = ((a % 360) + 540) % 360 - 180, f = Math.cos(w * Math.PI / 180); // 1 front, -1 back
      var s = cards[i].style;
      s.setProperty("transform", "translateZ(" + -R + "px) rotateY(" + a.toFixed(2) + "deg) translateZ(" + R + "px)", "important");
      s.setProperty("opacity", (.32 + .68 * Math.pow((f + 1) / 2, 1.6)).toFixed(3), "important");
    }
    floor.style.transform = "translateZ(" + -R + "px) rotateX(90deg) rotateZ(" + (-spin).toFixed(2) + "deg)";
  }

  function nearest(s) { return ((Math.round(-s / step) % n) + n) % n; }
  // tell certs.js which card is in front, so the counter, dots and click-to-open follow the ring
  function front() {
    var i = nearest(spin); if (drag || cards[i].classList.contains("is-top")) return;
    sync = true; cards[i].click(); sync = false;
    if (cards[i].classList.contains("is-top")) cur = i;
  }

  function busy() { return hover || drag || performance.now() < hold || document.querySelector("dialog.cgl[open]") || rail.contains(document.activeElement); }

  function loop(t) {
    raf = 0; var dt = Math.min(.05, last ? (t - last) / 1000 : 1 / 60); last = t;
    if (coast) {
      // after a flick the ring keeps turning and slows down like a real turntable, then lands on a card
      spin += vel * dt; vel *= Math.exp(-dt * 1.6);
      if (Math.abs(vel) < 40) { coast = false; settle(); hold = performance.now() + 4000; }
    } else if (!drag) {
      if (!opened) { /* waits, turned away, until the section shows */ }
      else if (!busy() && Math.abs(target - spin) < 40) {
        // free: ease into a slow steady drift
        vel += (-DRIFT - vel) * (1 - Math.exp(-dt * 1.4)); spin += vel * dt; target = Math.round(spin / step) * step;
      } else {
        // settle on the target card with a soft critically damped spring (small slices keep slow frames stable)
        for (var left = dt; left > 0; left -= 1 / 120) { var h = Math.min(left, 1 / 120); vel += ((target - spin) * 36 - vel * 12) * h; spin += vel * h; }
      }
    }
    paint(); front();
    if (seen && !document.hidden) raf = requestAnimationFrame(loop); else last = 0;
  }
  function kick() { if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } }
  function settle() { target = -Math.round(-(spin + vel * .35) / step) * step; }

  // a card picked with certs.js's buttons or dots: glide there the short way round, then wait before drifting again
  new MutationObserver(function () {
    if (sync) return;
    var i = cards.findIndex(function (c) { return c.classList.contains("is-top"); });
    if (i < 0 || i === nearest(target)) return;
    var want = -i * step, diff = ((want - target) % 360 + 540) % 360 - 180;
    cur = i; target += diff; hold = performance.now() + 6000; kick();
  }).observe(rail, { subtree: true, attributes: true, attributeFilter: ["class"] });

  // hover or focus: ease to a stop with the nearest card straight in front
  rail.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hover = true; settle(); } });
  rail.addEventListener("pointerleave", function () { hover = false; });
  rail.addEventListener("focusin", settle);

  // drag / swipe to spin (capture phase, so the old flat swipe in certs.js stays out of the way)
  var moved = 0;
  rail.addEventListener("pointerdown", function (e) {
    if (e.button || !e.target.closest(".cert")) return;
    e.stopPropagation();
    drag = { x: e.clientX, y: e.clientY, s: spin, t: performance.now(), lx: e.clientX, h: false }; moved = 0; coast = false;
  }, true);
  addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
    if (!drag.h && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) { drag.h = true; vel = 0; rail.classList.add("spinning"); }
    if (!drag.h) return;
    var now = performance.now(), per = 360 / (2 * Math.PI * R) * 1.6;
    vel = vel * .6 + (e.clientX - drag.lx) * per / Math.max(.008, (now - drag.t) / 1000) * .4; drag.lx = e.clientX; drag.t = now;
    spin = drag.s + dx * per; kick();
  }, { passive: true });
  function end() {
    if (!drag) return; var was = drag.h, drag0 = drag.t; drag = null; rail.classList.remove("spinning");
    if (!was) return;
    if (performance.now() - drag0 > 120) vel = 0; // let go after holding still: no flick
    if (Math.abs(vel) > 60) coast = true; else { settle(); hold = performance.now() + 4000; }
    kick();
    var hint = rail.querySelector(".cg-swipe"); if (hint) hint.classList.add("gone");
  }
  addEventListener("pointerup", end); addEventListener("pointercancel", end);
  rail.addEventListener("click", function (e) { if (moved > 8) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);

  // entrance: the ring swings round into place when the section first shows
  function open() { if (opened) return; opened = true; vel = 0; target = 0; hold = performance.now() + 2600; kick(); }
  if (rail.classList.contains("fan-open")) open();
  else new MutationObserver(function (m, o) { if (rail.classList.contains("fan-open")) { o.disconnect(); open(); } }).observe(rail, { attributes: true, attributeFilter: ["class"] });

  // only animate while the ring is on screen and the tab is visible
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; kick(); }, { rootMargin: "120px" }).observe(rail);
  document.addEventListener("visibilitychange", kick);
  addEventListener("resize", measure);
  measure(); kick();
})();
