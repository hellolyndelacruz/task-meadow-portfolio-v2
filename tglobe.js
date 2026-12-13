/* Tools globe: three film ribbons of tool chips orbit a spinning Earth.
   Clicking the globe opens the tool desk on "All tools"; clicking a chip opens
   it straight to that tool's pocket and rings the tool. */
(function () {
  "use strict";
  var box = document.getElementById("toolGlobe"), stage = document.getElementById("kioskStage"), sec = document.getElementById("tools");
  if (!box || !stage || !sec) return;
  var tiles = Array.prototype.slice.call(document.querySelectorAll("#ksGrid .ks-tile"));
  var world = box.querySelector(".tg-world"), btn = box.querySelector(".tg-open");
  // equator band + two smaller bands above and below, spinning opposite ways
  var RINGS = [{ y: -118, r: 258, n: 10, dur: 54, rev: true }, { y: 0, r: 318, n: 13, dur: 64 }, { y: 118, r: 258, n: 10, dur: 50, rev: true }];
  var k = 0, html = "";
  RINGS.forEach(function (R) {
    var w = Math.floor(2 * Math.PI * R.r / R.n) + 1;
    html += '<div class="tg-ring' + (R.rev ? " rev" : "") + '" style="translate:0 ' + R.y + 'px;--wd:' + (7 + Math.abs(R.y) / 30) + 's"><div class="tg-spin" style="--dur:' + R.dur + 's">';
    for (var i = 0; i < R.n && k < tiles.length; i++, k++) {
      var t = tiles[k], ico = t.querySelector(".kt-ico"), name = t.querySelector(".kt-txt b").textContent;
      var pocket = (document.querySelector('.ks-cat[data-f="' + t.dataset.cat + '"] b') || {}).textContent || "";
      html += '<div class="tg-chip" data-i="' + k + '" style="' + (t.getAttribute("style") || "") + ';--a:' + (i * 360 / R.n).toFixed(2) + 'deg;--r:' + R.r + 'px;--w:' + w + 'px">' +
        '<div class="tg-f">' + ico.outerHTML + '<span><b>' + name + '</b><small>' + pocket + '</small></span></div><div class="tg-b"></div></div>';
    }
    html += "</div></div>";
  });
  world.insertAdjacentHTML("beforeend", html);

  function open(tile) {
    var first = !sec.classList.contains("tg-on");
    sec.classList.add("tg-on");
    btn.setAttribute("aria-expanded", "true");
    btn.querySelector("span").textContent = "Show all tools";
    // replay the desk's tile cascade
    stage.classList.remove("in"); void stage.offsetWidth; stage.classList.add("in");
    var cat = tile ? tile.dataset.cat : "all";
    var c = document.querySelector('.ks-cat[data-f="' + cat + '"]');
    if (c) c.click();
    tiles.forEach(function (t) { t.classList.remove("tg-pick"); });
    if (tile) { void tile.offsetWidth; tile.classList.add("tg-pick"); }
    setTimeout(function () { stage.scrollIntoView({ behavior: "smooth", block: "center" }); }, first ? 250 : 60);
  }
  box.querySelector(".tg-stage").addEventListener("click", function (e) {
    var chip = e.target.closest(".tg-chip");
    open(chip ? tiles[+chip.dataset.i] : null);
  });
  btn.addEventListener("click", function () { open(null); });

  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { box.classList.toggle("live", es[0].isIntersecting); }).observe(box);
  else box.classList.add("live");
})();
