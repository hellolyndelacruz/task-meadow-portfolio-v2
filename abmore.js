// About: one card with tabs for core skills, remote setup and education (keyboard: arrow keys, Home, End).
(function () {
  var card = document.querySelector(".ab-more"); if (!card) return;
  var tabs = [].slice.call(card.querySelectorAll('[role="tab"]')), panes = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  var cur = 0;
  function show(i, focus) {
    cur = i;
    tabs.forEach(function (t, k) { var on = k === i; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; panes[k].hidden = !on; panes[k].classList.remove("in"); });
    card.classList.toggle("abm-on2", panes[i].classList.contains("ab-ready"));
    if (card.classList.contains("in")) { void panes[i].offsetWidth; panes[i].classList.add("in"); }
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(i); });
    t.addEventListener("keydown", function (e) {
      var n = tabs.length, j = e.key === "ArrowRight" ? (cur + 1) % n : e.key === "ArrowLeft" ? (cur + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
      if (j >= 0) { e.preventDefault(); show(j, true); }
    });
  });
  function arm() { panes[cur].classList.add("in"); }
  if (card.classList.contains("in")) arm();
  else new MutationObserver(function (m, o) { if (card.classList.contains("in")) { o.disconnect(); arm(); } }).observe(card, { attributes: true, attributeFilter: ["class"] });
})();
