// Sample Work: filter the lead sheet by company size
(function () {
  var box = document.querySelector(".wk-filter"); if (!box) return;
  var rows = Array.prototype.slice.call(document.querySelectorAll(".wk-table tbody tr"));
  var count = document.getElementById("wkCount");
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var f = b.dataset.f, n = 0;
    box.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    rows.forEach(function (r) {
      var on = f === "all" || r.dataset.t === f;
      r.hidden = !on;
      if (on) { r.style.setProperty("--r", n); n++; r.classList.remove("wk-in"); void r.offsetWidth; r.classList.add("wk-in"); }
    });
    if (count) count.textContent = n;
  });
})();
