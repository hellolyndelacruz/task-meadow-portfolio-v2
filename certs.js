// Certificates: a swipeable glass rail, and a glass lightbox gallery (swipe, arrows, keys, thumbnails)
(function () {
  var rail = document.querySelector("#certificates .certs"); if (!rail) return;
  var cards = Array.prototype.slice.call(rail.querySelectorAll(".cert")); if (!cards.length) return;
  var n = cards.length, pad = function (x) { return (x < 10 ? "0" : "") + x; };

  // ---- the stack: one big card in front, the next ones blurred behind ----
  rail.classList.add("cg-stack");
  var order = cards.map(function (c, i) { return i; }), busy = false;
  var nav = document.createElement("div"); nav.className = "cg-nav";
  nav.innerHTML = '<button type="button" class="cg-prev" aria-label="Previous certificate"><i class="fa-solid fa-arrow-rotate-left"></i></button><span class="cg-count" aria-live="polite"></span><span class="cg-dots" aria-hidden="true">' +
    cards.map(function () { return "<i></i>"; }).join("") + '</span><button type="button" class="cg-next" aria-label="Next certificate"><i class="fa-solid fa-arrow-left"></i></button>';
  rail.parentNode.insertBefore(nav, rail.nextSibling);
  var dots = nav.querySelectorAll(".cg-dots i"), count = nav.querySelector(".cg-count");
  function paint() {
    order.forEach(function (ci, pos) {
      var c = cards[ci]; c.style.setProperty("--pos", Math.min(pos, 4)); c.style.zIndex = n - pos;
      c.classList.toggle("is-top", pos === 0); c.setAttribute("aria-hidden", pos ? "true" : "false");
      c.tabIndex = pos ? -1 : 0;
    });
    Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle("on", k === order[0]); });
    count.textContent = pad(order[0] + 1) + " / " + pad(n);
  }
  function next() {
    if (busy) return; busy = true;
    var top = cards[order[0]]; top.classList.add("fly-l");
    setTimeout(function () {
      order.push(order.shift()); top.classList.add("no-anim"); top.classList.remove("fly-l"); paint();
      void top.offsetWidth; top.classList.remove("no-anim"); busy = false;
    }, 420);
  }
  function prev() {
    if (busy) return; busy = true;
    order.unshift(order.pop()); var c = cards[order[0]];
    c.classList.add("no-anim", "fly-l"); paint(); void c.offsetWidth;
    c.classList.remove("no-anim", "fly-l"); setTimeout(function () { busy = false; }, 450);
  }
  nav.querySelector(".cg-next").addEventListener("click", next);
  nav.querySelector(".cg-prev").addEventListener("click", prev);
  rail.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") next(); if (e.key === "ArrowRight") prev(); });
  paint();

  // drag or swipe the front card: left = next, right = back
  var sx = null, sy = 0, dx = 0, moved = 0, dragEl = null;
  rail.addEventListener("pointerdown", function (e) {
    var c = e.target.closest(".cert"); if (!c || !c.classList.contains("is-top") || busy) return;
    sx = e.clientX; sy = e.clientY; dx = 0; moved = 0; dragEl = c; c.classList.add("dragging");
  });
  window.addEventListener("pointermove", function (e) {
    if (sx === null) return; dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    if (Math.abs(dx) > Math.abs(e.clientY - sy) || moved > 8) { dragEl.style.setProperty("--dx", dx + "px"); dragEl.style.setProperty("--rot", (dx * .05) + "deg"); }
  });
  window.addEventListener("pointerup", function () {
    if (sx === null) return; var c = dragEl; sx = null; dragEl = null; c.classList.remove("dragging");
    c.style.removeProperty("--dx"); c.style.removeProperty("--rot");
    if (dx < -90) { c.style.setProperty("--dx", dx + "px"); next(); setTimeout(function () { c.style.removeProperty("--dx"); }, 450); } else if (dx > 90) prev();
  });
  window.addEventListener("pointercancel", function () { if (dragEl) { dragEl.classList.remove("dragging"); dragEl.style.removeProperty("--dx"); dragEl.style.removeProperty("--rot"); } sx = null; dragEl = null; });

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
      if (moved > 8) { moved = 0; return; }
      if (!c.classList.contains("is-top")) { next(); return; }
      track.style.transition = "none"; go(i); void track.offsetWidth; track.style.transition = "";
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    });
  });
})();
