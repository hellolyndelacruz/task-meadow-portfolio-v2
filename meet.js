// Meet Lyn: before and after. Drag the divider (or use the arrow keys) to wipe from the pencil sketch to the photo.
(function () {
  var frame = document.querySelector(".lynfilm .meet-frame"), bar = frame && frame.querySelector(".meet-div");
  if (!frame || !bar) return;
  var split = 100, touched = false, anim = 0;
  function set(v) {
    split = Math.max(0, Math.min(100, v));
    frame.style.setProperty("--split", split + "%");
    bar.setAttribute("aria-valuenow", Math.round(split));
  }
  function tween(to, ms, done) {
    cancelAnimationFrame(anim); var from = split, t0 = 0;
    function step(t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      set(from + (to - from) * k); if (k < 1) anim = requestAnimationFrame(step); else if (done) done();
    }
    anim = requestAnimationFrame(step);
  }
  function stop() { touched = true; cancelAnimationFrame(anim); frame.classList.remove("ba-hint"); }

  // first time it scrolls into view: the sketch wipes away to reveal the photo, then the divider rests mid-way
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  set(reduce ? 50 : 100);
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting || es[0].intersectionRatio < .45) return;
      io.disconnect();
      setTimeout(function () {
        if (touched) return;
        tween(8, 1700, function () { if (!touched) tween(50, 1100, function () { if (!touched) frame.classList.add("ba-hint"); }); });
      }, 900);
    }, { threshold: [0, .45] });
    io.observe(frame);
  } else set(50);

  // drag
  var dragging = false;
  function at(e) { var r = frame.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
  bar.addEventListener("pointerdown", function (e) {
    stop(); dragging = true; bar.classList.add("drag");
    try { bar.setPointerCapture(e.pointerId); } catch (er) {}
    at(e); e.preventDefault();
  });
  bar.addEventListener("pointermove", function (e) { if (dragging) at(e); });
  function up() { dragging = false; bar.classList.remove("drag"); }
  bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);

  // keys
  bar.addEventListener("keydown", function (e) {
    var k = e.key, d = e.shiftKey ? 10 : 4;
    if (k === "ArrowLeft" || k === "ArrowDown") { stop(); set(split - d); e.preventDefault(); }
    else if (k === "ArrowRight" || k === "ArrowUp") { stop(); set(split + d); e.preventDefault(); }
    else if (k === "Home") { stop(); set(0); e.preventDefault(); }
    else if (k === "End") { stop(); set(100); e.preventDefault(); }
  });
})();
