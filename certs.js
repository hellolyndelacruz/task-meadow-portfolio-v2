// Certificates: a swipeable glass rail, and a glass lightbox gallery (swipe, arrows, keys, thumbnails)
(function () {
  var rail = document.querySelector("#certificates .certs"); if (!rail) return;
  var cards = Array.prototype.slice.call(rail.querySelectorAll(".cert")); if (!cards.length) return;
  var n = cards.length, pad = function (x) { return (x < 10 ? "0" : "") + x; };

  // ---- coverflow: the centre card raised in front, its neighbours blurred on each side ----
  rail.classList.add("cg-stack", "cg-fan");
  if ("IntersectionObserver" in window) { var cfIO = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { rail.classList.add("fan-open"); cfIO.disconnect(); } }, { threshold: .25 }); cfIO.observe(rail); } else rail.classList.add("fan-open");
  var cfCur = 0, cfBusy = false, cfTouched = false;
  var cfNav = document.createElement("div"); cfNav.className = "cg-nav";
  cfNav.innerHTML = '<button type="button" class="cg-prev" aria-label="Previous certificate"><i class="fa-solid fa-arrow-right"></i></button>' +
    '<span class="cg-mid"><span class="cg-count" aria-live="polite"></span><span class="cg-dots" aria-hidden="true">' + cards.map(function () { return "<i></i>"; }).join("") + '</span></span>' +
    '<button type="button" class="cg-next" aria-label="Next certificate"><i class="fa-solid fa-arrow-left"></i></button>';
  rail.parentNode.insertBefore(cfNav, rail.nextSibling);
  var cfHintEl = document.createElement("div"); cfHintEl.className = "cg-swipe"; cfHintEl.setAttribute("aria-hidden", "true");
  cfHintEl.innerHTML = '<span class="cg-hand"><i class="fa-regular fa-hand-pointer"></i></span><i class="fa-solid fa-chevron-left"></i><i class="fa-solid fa-chevron-left"></i><b>Swipe</b>';
  rail.appendChild(cfHintEl);
  var cfDots = cfNav.querySelectorAll(".cg-dots i"), cfCount = cfNav.querySelector(".cg-count");
  var cfPOS = { 0: "p0", 1: "pR", "-1": "pL", 2: "pHR", "-2": "pHL" };
  function cfPaint() {
    cards.forEach(function (c, i) {
      var d = (i - cfCur + n) % n, pos = d === 0 ? 0 : d === 1 ? 1 : d === n - 1 ? -1 : d <= n / 2 ? 2 : -2;
      c.classList.remove("p0", "pR", "pL", "pHR", "pHL"); c.classList.add(cfPOS[pos]);
      c.classList.toggle("is-top", pos === 0);
      var sd = d > n / 2 ? d - n : d; c.style.setProperty("--d", sd); c.style.setProperty("--ad", Math.abs(sd)); c.setAttribute("aria-hidden", pos ? "true" : "false"); c.tabIndex = pos ? -1 : 0;
    });
    Array.prototype.forEach.call(cfDots, function (d, k) { d.classList.toggle("on", k === cfCur); });
    cfCount.textContent = pad(cfCur + 1) + " / " + pad(n);
  }
  function cfSeen() { if (!cfTouched) { cfTouched = true; cfHintEl.classList.add("gone"); } }
  function cfGo(i) { if (cfBusy) return; cfBusy = true; cfCur = (i + n) % n; cfPaint(); cfSeen(); setTimeout(function () { cfBusy = false; }, 460); }
  function cfNext() { cfGo(cfCur + 1); }
  function cfPrev() { cfGo(cfCur - 1); }
  cfNav.querySelector(".cg-next").addEventListener("click", cfNext);
  cfNav.querySelector(".cg-prev").addEventListener("click", cfPrev);
  rail.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") cfNext(); if (e.key === "ArrowRight") cfPrev(); });
  cfPaint();

  // drag or swipe the centre card: left = next, right = back
  var cfSx = null, cfSy = 0, cfDx = 0, cfMoved = 0, cfDragEl = null, cfHoriz = false;
  rail.addEventListener("pointerdown", function (e) {
    var c = e.target.closest(".cert"); if (!c || !c.classList.contains("is-top") || cfBusy) return;
    cfSx = e.clientX; cfSy = e.clientY; cfDx = 0; cfMoved = 0; cfHoriz = false; cfDragEl = c; c.classList.add("dragging");
  });
  window.addEventListener("pointermove", function (e) {
    if (cfSx === null) return; cfDx = e.clientX - cfSx; cfMoved = Math.max(cfMoved, Math.abs(cfDx));
    if (!cfHoriz && Math.abs(cfDx) > 8 && Math.abs(cfDx) > Math.abs(e.clientY - cfSy)) cfHoriz = true;
    if (cfHoriz) { cfDragEl.style.setProperty("--dx", cfDx + "px"); cfDragEl.style.setProperty("--rot", (cfDx * .04) + "deg"); }
  }, { passive: true });
  function cfEnd() {
    if (cfSx === null) return; var c = cfDragEl; cfSx = null; cfDragEl = null; c.classList.remove("dragging");
    c.style.removeProperty("--dx"); c.style.removeProperty("--rot");
    if (cfHoriz && cfDx < -60) cfNext(); else if (cfHoriz && cfDx > 60) cfPrev();
  }
  window.addEventListener("pointerup", cfEnd); window.addEventListener("pointercancel", cfEnd);

  // ---- lightbox ----
  var data = cards.map(function (c) {
    var a = c.querySelector(".cert-img"), img = a && a.querySelector("img"), b = c.querySelector(".cert-body");
    var txt = function (s) { var el = b.querySelector(s); return el ? el.textContent.trim() : ""; };
    var date = txt(".date");
    return { href: a ? a.getAttribute("href") : "#", img: img ? img.getAttribute("src") : null, alt: img ? img.alt : "", paper: a ? a.querySelector(".cp-inner") : null,
      title: txt("h3"), from: txt(".from"), date: date, cid: txt(".cid"), pdf: /\.pdf$/i.test(a ? a.getAttribute("href") : ""),
      tags: Array.prototype.map.call(b.querySelectorAll(".tags span"), function (t) { return t.textContent.trim(); }) };
  });
  var dlg = document.createElement("dialog"); dlg.className = "cgl"; dlg.setAttribute("aria-label", "Certificate gallery");
  dlg.innerHTML = '<div class="cgl-panel"><button type="button" class="cgl-x" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><div class="cgl-stage"><div class="cgl-track"></div></div>' +
    '<div class="cgl-bar"><button type="button" class="cgl-arrow cgl-p" aria-label="Previous certificate"><i class="fa-solid fa-arrow-left"></i></button><div class="cgl-thumbs"></div><button type="button" class="cgl-arrow cgl-n" aria-label="Next certificate"><i class="fa-solid fa-arrow-right"></i></button></div></div>';
  document.body.appendChild(dlg);
  var track = dlg.querySelector(".cgl-track"), thumbs = dlg.querySelector(".cgl-thumbs"), cur = 0;
  data.forEach(function (d, i) {
    var s = document.createElement("article"); s.className = "cgl-slide"; s.setAttribute("aria-roledescription", "slide");
    var shot = d.img ? '<a class="cgl-shot" href="' + d.href + '" target="_blank" rel="noopener"><img src="' + d.img + '" alt="' + d.alt.replace(/"/g, "&quot;") + '" loading="lazy"></a>'
                     : '<a class="cgl-shot paper" href="' + d.href + '" target="_blank" rel="noopener">' + (d.paper ? d.paper.outerHTML : "") + "</a>";
    var meta = d.from + (d.date ? " · " + d.date : "");
    s.innerHTML = '<p class="cgl-kick">Certificate ' + (i + 1) + " of " + n + "</p>" + shot + '<h3 class="cgl-title">' + d.title + '</h3><p class="cgl-meta">' + meta + "</p>" +
      (d.tags.length ? '<ul class="cgl-tags">' + d.tags.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" : "") +
      (d.cid ? '<p class="cgl-cid">' + d.cid + "</p>" : "") +
      '<a class="cgl-go" href="' + d.href + '" target="_blank" rel="noopener">' + (d.pdf ? "Open the PDF certificate" : "View full certificate") + ' <span aria-hidden="true">↗</span></a>';
    track.appendChild(s);
    var t = document.createElement("button"); t.type = "button"; t.setAttribute("aria-label", "Show " + d.title);
    t.innerHTML = d.img ? '<img src="' + d.img + '" alt="" loading="lazy">' : '<span class="tp">' + d.title + "</span>";
    if (!d.img) t.classList.add("tp-btn");
    t.addEventListener("click", function () { go(i); });
    thumbs.appendChild(t);
  });
  var tbs = thumbs.querySelectorAll("button"), pP = dlg.querySelector(".cgl-p"), pN = dlg.querySelector(".cgl-n");
  function go(i) {
    cur = Math.max(0, Math.min(n - 1, i));
    track.style.transform = "translateX(" + (-cur * 100) + "%)";
    Array.prototype.forEach.call(tbs, function (b, k) { b.classList.toggle("on", k === cur); });
    tbs[cur].scrollIntoView({ block: "nearest", inline: "center" });
    pP.disabled = cur === 0; pN.disabled = cur === n - 1;
  }
  pP.addEventListener("click", function () { go(cur - 1); });
  pN.addEventListener("click", function () { go(cur + 1); });
  dlg.querySelector(".cgl-x").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") go(cur - 1); if (e.key === "ArrowRight") go(cur + 1); });
  // swipe inside the gallery
  var stage = dlg.querySelector(".cgl-stage"), tx = null, ty = 0, swiped = false;
  stage.addEventListener("pointerdown", function (e) { tx = e.clientX; ty = e.clientY; });
  stage.addEventListener("pointerup", function (e) {
    if (tx === null) return; var dx = e.clientX - tx, dy = e.clientY - ty; tx = null;
    swiped = Math.abs(dx) > 10;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { go(cur + (dx < 0 ? 1 : -1)); }
  });
  stage.addEventListener("click", function (e) { if (swiped && e.target.closest("a")) e.preventDefault(); swiped = false; });

  cards.forEach(function (c, i) {
    c.addEventListener("click", function (e) {
      e.preventDefault();
      if (cfMoved > 8) { cfMoved = 0; return; }
      if (!c.classList.contains("is-top")) { cfGo(i); return; }
      track.style.transition = "none"; go(i); void track.offsetWidth; track.style.transition = "";
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    });
  });
})();
