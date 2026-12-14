// Certificates: cursor-following tilt + glare on the front card, and a flip with sparkles when a new card comes to the front.
(function () {
  var rail = document.querySelector("#certificates .certs"); if (!rail) return;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cards = [].slice.call(rail.querySelectorAll(".cert"));

  // tilt: only the front card, only with a mouse
  if (fine) rail.addEventListener("pointermove", function (e) {
    var c = e.target.closest(".cert.p0"); if (!c || c.classList.contains("dragging")) return;
    var img = c.querySelector(".cert-img"); if (!img) return;
    var r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < -.1 || x > 1.1 || y < -.1 || y > 1.1) return untilt(c);
    c.classList.add("tilt");
    c.style.setProperty("--rx", ((x - .5) * 14).toFixed(2) + "deg");
    c.style.setProperty("--ry", ((.5 - y) * 10).toFixed(2) + "deg");
    c.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); c.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
  });
  function untilt(c) { c.classList.remove("tilt"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
  rail.addEventListener("pointerleave", function () { cards.forEach(untilt); });
  rail.addEventListener("pointerdown", function () { cards.forEach(untilt); });

  // a card becoming the front one: flip in + a few sparkles
  var first = true;
  function arrive(c) {
    cards.forEach(function (o) { if (o !== c) { o.classList.remove("arrive"); untilt(o); } });
    if (first) { first = false; return; }
    if (rail.classList.contains("cg-ring")) return; // the round carousel does its own motion
    c.classList.remove("arrive"); void c.offsetWidth; c.classList.add("arrive");
    setTimeout(function () { c.classList.remove("arrive"); }, 900);
    var host = rail.getBoundingClientRect(), r = c.getBoundingClientRect();
    for (var i = 0; i < 10; i++) {
      var s = document.createElement("span"), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 70;
      s.className = "cert-spark";
      s.style.left = (r.left - host.left + r.width * (.15 + Math.random() * .7)) + "px";
      s.style.top = (r.top - host.top + r.height * (.1 + Math.random() * .5)) + "px";
      s.style.setProperty("--sx", (Math.cos(a) * d).toFixed(0) + "px"); s.style.setProperty("--sy", (Math.sin(a) * d - 20).toFixed(0) + "px");
      s.style.animationDelay = (Math.random() * .25).toFixed(2) + "s";
      if (Math.random() < .4) s.style.color = "#ffffff";
      rail.appendChild(s); setTimeout(s.remove.bind(s), 1300);
    }
  }
  var mo = new MutationObserver(function (ms) {
    ms.forEach(function (m) { var c = m.target; if (c.classList.contains("is-top") && m.oldValue && m.oldValue.indexOf("is-top") < 0) arrive(c); });
  });
  cards.forEach(function (c) { mo.observe(c, { attributes: true, attributeFilter: ["class"], attributeOldValue: true }); });
  first = false;
})();
