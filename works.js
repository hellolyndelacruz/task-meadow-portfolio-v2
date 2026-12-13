// Sample Work: filter each lead sheet (by company size, or by year founded)
document.querySelectorAll(".wk-filter").forEach(function (box) {
  var sheet = box.closest(".wk-sheet");
  var rows = Array.prototype.slice.call(sheet.querySelectorAll(".wk-table tbody tr"));
  var count = sheet.querySelector(".wk-count b");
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
});
// switch between the sheets inside a sample (lead lists, social media samples), like sheet tabs in Google Sheets
document.querySelectorAll(".wk").forEach(function (panel) {
  var sets = Array.prototype.slice.call(panel.querySelectorAll(".wk-set")); if (sets.length < 2) return;
  panel.querySelectorAll(".wk-sheets button").forEach(function (b) {
    b.addEventListener("click", function () {
      sets.forEach(function (s) {
        var on = s.dataset.set === b.dataset.set; s.hidden = !on;
        if (on) s.querySelectorAll(".wk-table tbody tr, .sc-post, .cp-post").forEach(function (r) { r.style.animation = "none"; void r.offsetWidth; r.style.animation = ""; r.classList.remove("wk-in"); void r.offsetWidth; r.classList.add("wk-in"); });
      });
    });
  });
});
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
// content creation: the Instagram carousel (arrows, thumbnails, swipe, keys)
(function () {
  var track = document.getElementById("ctTrack"); if (!track) return;
  var imgs = track.querySelectorAll("img"), n = imgs.length, i = 0;
  var car = track.parentNode, prev = car.querySelector(".ct-prev"), next = car.querySelector(".ct-next"), num = document.getElementById("ctNum"), dots = document.getElementById("ctDots");
  imgs.forEach(function (im, k) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Slide " + (k + 1));
    b.innerHTML = '<img src="' + im.getAttribute("src") + '" alt="">'; b.addEventListener("click", function () { go(k); }); dots.appendChild(b);
  });
  function go(k) {
    i = Math.max(0, Math.min(n - 1, k));
    track.style.transform = "translateX(" + (-100 * i) + "%)";
    num.textContent = (i + 1) + "/" + n; prev.disabled = i === 0; next.disabled = i === n - 1;
    dots.querySelectorAll("button").forEach(function (b, k2) { b.setAttribute("aria-current", k2 === i ? "true" : "false"); });
  }
  prev.addEventListener("click", function () { go(i - 1); });
  next.addEventListener("click", function () { go(i + 1); });
  car.tabIndex = 0;
  car.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") go(i - 1); if (e.key === "ArrowRight") go(i + 1); });
  var x0 = null;
  car.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
  car.addEventListener("pointerup", function (e) { if (x0 === null) return; var d = e.clientX - x0; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); x0 = null; });
  go(0);
})();
// calendar management: live world clocks
(function () {
  var els = document.querySelectorAll(".gc-clocks [data-tz]"); if (!els.length) return;
  function tick() { els.forEach(function (b) { try { b.textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: b.dataset.tz }); } catch (e) {} }); }
  tick(); setInterval(tick, 30000);
})();
