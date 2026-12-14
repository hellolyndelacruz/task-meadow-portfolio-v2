// Reviews cards: tilt toward the cursor with a moving shine, and play the entrance once they are on screen.
(function () {
  var grid = document.querySelector("#recommendations .rcms"); if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".rcm"));

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { grid.classList.add("in"); io.disconnect(); } }, { threshold: .25 });
    io.observe(grid);
  } else grid.classList.add("in");

  if (!(window.matchMedia && matchMedia("(hover: hover)").matches)) return;
  cards.forEach(function (c) {
    var raf = 0, px = 0, py = 0;
    function paint() {
      raf = 0;
      var r = c.getBoundingClientRect(), x = (px - r.left) / r.width, y = (py - r.top) / r.height;
      c.style.setProperty("--ry", ((x - .5) * 14).toFixed(2) + "deg");
      c.style.setProperty("--rx", ((.5 - y) * 10).toFixed(2) + "deg");
      c.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    }
    c.addEventListener("pointerenter", function () { c.classList.add("tilting"); });
    c.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); });
    c.addEventListener("pointerleave", function () {
      c.classList.remove("tilting");
      c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg");
    });
  });
})();
