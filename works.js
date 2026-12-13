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
// copy the Boolean search string
(function () {
  var b = document.querySelector(".wk-copy"); if (!b) return;
  b.addEventListener("click", function () {
    var t = b.parentNode.querySelector("code").textContent;
    var ok = function () { b.classList.add("done"); b.innerHTML = '<i class="fa-solid fa-check"></i>'; setTimeout(function () { b.classList.remove("done"); b.innerHTML = '<i class="fa-regular fa-copy"></i>'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () {}); 
  });
})();
// tabs between the sample works
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".wk-tabs [role=tab]")); if (!tabs.length) return;
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) {
        var on = x === t, p = document.getElementById(x.getAttribute("aria-controls"));
        x.setAttribute("aria-selected", on ? "true" : "false");
        if (!p) return;
        p.hidden = !on;
        if (on) { p.classList.add("in"); p.classList.remove("wk-show"); void p.offsetWidth; p.classList.add("wk-show");
          // replay the entrance animation of the rows or posts
          p.querySelectorAll(".sc-post, .wk-table tbody tr").forEach(function (el) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
        }
      });
    });
  });
})();
// "View original": open the real screenshot of the work in a lightbox
(function () {
  var lb = document.getElementById("wkLb"); if (!lb || !lb.showModal) return;
  var img = document.getElementById("wkLbImg"), cap = document.getElementById("wkLbCap"), body = lb.querySelector(".wk-lb-body");
  document.querySelectorAll(".wk-orig").forEach(function (b) {
    b.addEventListener("click", function () {
      img.src = b.dataset.src; img.alt = b.dataset.cap; cap.textContent = b.dataset.cap;
      body.classList.remove("zoom"); lb.showModal();
    });
  });
  img.addEventListener("click", function () { body.classList.toggle("zoom"); });
  lb.querySelector(".wk-lb-x").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
})();
