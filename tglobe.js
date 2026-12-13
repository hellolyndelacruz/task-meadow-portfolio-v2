/* Tools globe: one long film ribbon of every tool floats in a loose loop around a
   spinning Earth. Click and the ribbon winds itself tightly around the globe, chip
   by chip. "View all tools" then sends the globe away and the tool desk (tablet)
   takes its place; clicking a wrapped chip opens the desk on that tool's pocket. */
(function () {
  "use strict";
  var box = document.getElementById("toolGlobe"), stage = document.getElementById("kioskStage"), sec = document.getElementById("tools");
  if (!box || !stage || !sec) return;
  var tiles = Array.prototype.slice.call(document.querySelectorAll("#ksGrid .ks-tile"));
  var spin = box.querySelector(".tg-spin"), btn = box.querySelector(".tg-open"), hint = box.querySelector(".tg-hint"), back = document.getElementById("tgBack");
  var N = tiles.length, W = 150;
  // loose: a wide, stretched coil; wrapped: ~3 tight turns hugging the globe
  var LOOSE = { r: 430, turns: 0, h: 460 }, TIGHT = { r: 262, turns: 0, h: 250 };
  function place(S, i) {
    var r = S.r, step = S.turns ? S.turns * 360 / N : (W / r) * 180 / Math.PI; // wrapped: chips touch edge to edge
    var a = i * step, y = -S.h / 2 + S.h * i / (N - 1);
    var tilt = Math.atan2(S.h / (N - 1), W) * 180 / Math.PI;
    return "translateY(" + y.toFixed(1) + "px) rotateY(" + a.toFixed(2) + "deg) translateZ(" + r + "px) rotateZ(" + (-tilt).toFixed(2) + "deg)";
  }
  var html = "";
  tiles.forEach(function (t, i) {
    var ico = t.querySelector(".kt-ico"), name = t.querySelector(".kt-txt b").textContent;
    var pocket = (document.querySelector('.ks-cat[data-f="' + t.dataset.cat + '"] b') || {}).textContent || "";
    html += '<div class="tg-chip" data-i="' + i + '" style="' + (t.getAttribute("style") || "") + ';--w:' + W + 'px;--loose:' + place(LOOSE, i) + ';--tight:' + place(TIGHT, i) + ';--dl:' + ((N - 1 - i) * 45) + 'ms">' +
      '<div class="tg-f">' + ico.outerHTML + '<span><b>' + name + '</b><small>' + pocket + '</small></span></div><div class="tg-b"></div></div>';
  });
  spin.innerHTML = html;

  function wrap() {
    if (box.classList.contains("wrapped")) return;
    box.classList.add("wrapped");
    btn.querySelector("span").textContent = "View all tools";
    btn.querySelector("i").className = "fa-solid fa-tablet-screen-button";
    if (hint) hint.textContent = "Click a tool to open its pocket, or view them all on the tablet.";
  }
  function desk(tile) {
    box.classList.add("leaving");
    setTimeout(function () {
      box.classList.remove("leaving");
      sec.classList.add("tg-on");
      btn.setAttribute("aria-expanded", "true");
      stage.classList.remove("in"); void stage.offsetWidth; stage.classList.add("in"); // tile cascade
      var c = document.querySelector('.ks-cat[data-f="' + (tile ? tile.dataset.cat : "all") + '"]');
      if (c) c.click();
      tiles.forEach(function (t) { t.classList.remove("tg-pick"); });
      if (tile) tile.classList.add("tg-pick");
      stage.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 650);
  }
  box.querySelector(".tg-stage").addEventListener("click", function (e) {
    var chip = e.target.closest(".tg-chip");
    if (!box.classList.contains("wrapped")) wrap();
    else if (chip) desk(tiles[+chip.dataset.i]);
  });
  btn.addEventListener("click", function () { if (!box.classList.contains("wrapped")) wrap(); else desk(null); });
  if (back) back.addEventListener("click", function () {
    sec.classList.remove("tg-on");
    btn.setAttribute("aria-expanded", "false");
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { box.classList.toggle("live", es[0].isIntersecting); }).observe(box);
  else box.classList.add("live");
})();
