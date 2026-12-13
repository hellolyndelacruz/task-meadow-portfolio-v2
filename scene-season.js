/* The Task Meadow · "Wake up to <season>" Swiss tree scene.
   One illustrated SVG whose colours come from per-season CSS variables (seasons.css),
   so a season change animates the whole landscape. Hovering the tree sheds petals,
   leaves, snow or fireflies under the cursor. */
(function () {
  "use strict";
  var host = document.getElementById("seasonStage");
  if (!host) return;
  var root = document.documentElement;
  var ORDER = ["spring", "summer", "autumn", "winter", "dark"];
  var INFO = {
    spring: { word: "spring", place: "Lauterbrunnen in bloom" },
    summer: { word: "summer", place: "Oeschinensee in the sun" },
    autumn: { word: "autumn", place: "Lavaux in gold" },
    winter: { word: "winter", place: "Grindelwald under snow" },
    dark: { word: "starlight", place: "Lucerne at night" }
  };

  // seeded random so the painting looks the same on every visit
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function r(a, b) { return a + rnd() * (b - a); }
  function f(n) { return n.toFixed(1); }

  var TX = 930, CY = 250; // tree position
  // canopy: blobs spread over an ellipse
  var canopy = "", tex = "", bloom = "", snowTop = "";
  for (var i = 0; i < 64; i++) {
    var a = r(0, 6.283), d = Math.sqrt(rnd());
    var x = TX + Math.cos(a) * d * 290, y = CY + Math.sin(a) * d * 175 - 10;
    canopy += '<circle class="ss-leaf" style="--d:' + (i % 16) + '" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r(38, 66)) + '"/>';
  }
  for (i = 0; i < 170; i++) {
    a = r(0, 6.283); d = Math.sqrt(rnd());
    tex += '<circle cx="' + f(TX + Math.cos(a) * d * 300) + '" cy="' + f(CY + Math.sin(a) * d * 185 - 10) + '" r="' + f(r(3, 9)) + '"/>';
  }
  for (i = 0; i < 90; i++) {
    a = r(0, 6.283); d = Math.sqrt(rnd());
    bloom += '<circle style="--d:' + (i % 20) + '" cx="' + f(TX + Math.cos(a) * d * 280) + '" cy="' + f(CY + Math.sin(a) * d * 165 - 10) + '" r="' + f(r(5, 12)) + '"/>';
  }
  for (i = 0; i < 22; i++) {
    a = r(3.4, 6.0);
    snowTop += '<ellipse cx="' + f(TX + Math.cos(a) * r(120, 280)) + '" cy="' + f(CY + Math.sin(a) * r(80, 170)) + '" rx="' + f(r(16, 34)) + '" ry="' + f(r(5, 9)) + '"/>';
  }
  // branches (always drawn; visible through a sparse spring canopy and bare in winter)
  var BR = [
    "M905 440 C880 380 820 330 720 300", "M915 420 C900 330 880 260 840 170", "M945 420 C960 330 990 250 1060 180",
    "M955 440 C1010 390 1080 360 1170 340", "M930 410 C930 320 935 230 930 110", "M780 318 C760 280 740 250 700 230",
    "M860 230 C830 210 800 200 760 200", "M1010 230 C1040 200 1080 190 1120 200", "M1090 350 C1110 310 1130 280 1150 250",
    "M840 175 C820 140 800 120 770 100", "M1060 182 C1080 150 1100 130 1130 115"
  ];
  var branches = BR.map(function (p, k) { return '<path class="ss-br" d="' + p + '" stroke-width="' + (k < 5 ? 18 : 9) + '"/>'; }).join("");
  var bsnow = BR.map(function (p, k) { return '<path class="ss-bsnow" d="' + p + '" stroke-width="' + (k < 5 ? 6 : 4) + '" transform="translate(0 -' + (k < 5 ? 8 : 4) + ')"/>'; }).join("");

  // little trees on the hills
  var smallTrees = "";
  var spots = [[90, 470], [160, 455], [250, 500], [420, 440], [470, 470], [560, 430], [610, 470], [700, 450], [130, 560], [330, 560], [520, 540], [60, 520], [380, 480], [640, 520]];
  spots.forEach(function (p, k) {
    if (k % 3 === 2) { // pine
      smallTrees += '<g class="ss-pine"><rect x="' + (p[0] - 2) + '" y="' + (p[1] - 4) + '" width="4" height="10" fill="#5a4636"/><path d="M' + p[0] + ' ' + (p[1] - 34) + ' L' + (p[0] + 12) + ' ' + (p[1] - 2) + ' L' + (p[0] - 12) + ' ' + (p[1] - 2) + 'Z"/><path class="ss-pinesnow" d="M' + p[0] + ' ' + (p[1] - 34) + ' L' + (p[0] + 6) + ' ' + (p[1] - 18) + ' L' + (p[0] - 6) + ' ' + (p[1] - 18) + 'Z"/></g>';
    } else {
      smallTrees += '<g class="ss-tree' + (k % 2 ? " b" : "") + '"><rect x="' + (p[0] - 2) + '" y="' + (p[1] - 8) + '" width="4" height="12" fill="#6b4a32"/><circle cx="' + p[0] + '" cy="' + (p[1] - 16) + '" r="' + f(r(10, 15)) + '"/></g>';
    }
  });
  var flowers = "";
  for (i = 0; i < 60; i++) flowers += '<circle cx="' + f(r(0, 1200)) + '" cy="' + f(r(610, 700)) + '" r="' + f(r(2.5, 5)) + '"/>';
  var stars = "";
  for (i = 0; i < 70; i++) stars += '<circle cx="' + f(r(0, 1200)) + '" cy="' + f(r(0, 300)) + '" r="' + f(r(.6, 2)) + '" style="--d:' + f(r(0, 3)) + 's"/>';
  var flies = "";
  for (i = 0; i < 18; i++) flies += '<circle cx="' + f(r(500, 1200)) + '" cy="' + f(r(300, 640)) + '" r="3" style="--d:' + f(r(0, 3)) + 's"/>';
  var fall = "";
  for (i = 0; i < 46; i++) fall += '<ellipse cx="' + f(r(0, 1200)) + '" cy="0" rx="' + f(r(3, 6)) + '" ry="' + f(r(2.5, 4)) + '" style="--t:' + f(r(7, 14)) + 's;--dl:-' + f(r(0, 14)) + 's;--dx:' + f(r(-40, 120)) + 'px"/>';

  var svg = '<svg class="ss-svg" viewBox="0 0 1200 700" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="ssSky" x1="0" y1="0" x2="0" y2="1"><stop class="ss-s1" offset="0"/><stop class="ss-s2" offset=".75"/></linearGradient>' +
    '<radialGradient id="ssSunG"><stop class="ss-sg" offset="0"/><stop class="ss-sg0" offset="1"/></radialGradient></defs>' +
    '<rect width="1200" height="700" fill="url(#ssSky)"/>' +
    '<g class="ss-stars">' + stars + '</g>' +
    '<circle cx="560" cy="120" r="120" fill="url(#ssSunG)"/><circle class="ss-sun" cx="560" cy="120" r="44"/>' +
    '<g class="ss-clouds"><path class="ss-cloud" d="M60 150 a34 34 0 0 1 62 -16 a28 28 0 0 1 50 16 a22 22 0 0 1 -6 40 h-106 a22 22 0 0 1 0 -40z"/>' +
    '<path class="ss-cloud c2" d="M300 90 a26 26 0 0 1 46 -12 a22 22 0 0 1 40 12 a18 18 0 0 1 -4 32 h-82 a18 18 0 0 1 0 -32z"/></g>' +
    // alps
    '<path class="ss-mt1" d="M0 330 L90 250 L150 285 L260 170 L340 260 L420 215 L520 150 L620 250 L700 205 L800 280 L900 230 L1000 290 L1100 240 L1200 280 L1200 420 L0 420Z"/>' +
    '<path class="ss-cap" d="M260 170 L232 204 L248 199 L262 212 L276 198 L292 206Z M520 150 L488 190 L506 184 L520 198 L536 182 L556 190Z M90 250 L70 270 L84 268 L96 276 L110 262Z M700 205 L680 228 L694 225 L706 232 L718 222Z"/>' +
    '<path class="ss-capw" d="M232 204 L205 236 L222 231 L240 244 L258 228 L276 240 L296 226 L312 234 L292 206 L276 198 L262 212 L248 199Z M488 190 L458 226 L476 222 L494 234 L514 218 L532 232 L552 216 L574 226 L556 190 L536 182 L520 198 L506 184Z M150 285 L135 300 L150 298 L165 304Z M420 215 L400 238 L418 236 L432 242 L446 230Z M900 230 L880 252 L896 250 L910 256 L924 246Z"/>' +
    // hills
    '<path class="ss-h1" d="M0 400 C150 350 300 380 450 360 C600 340 720 380 900 360 C1020 348 1120 370 1200 360 L1200 520 L0 520Z"/>' +
    '<path class="ss-h2" d="M0 470 C120 430 260 450 400 440 C560 428 700 470 860 450 C1000 434 1100 460 1200 450 L1200 600 L0 600Z"/>' +
    '<g class="ss-smalls">' + smallTrees + '</g>' +
    // chalet on the hill
    '<g class="ss-chalet" transform="translate(300 400)"><g class="ss-smoke"><circle cx="46" cy="-10" r="7"/><circle cx="46" cy="-10" r="7"/><circle cx="46" cy="-10" r="7"/></g>' +
    '<rect class="ss-roof" x="42" y="-6" width="9" height="18"/><rect class="ss-wall" x="0" y="10" width="72" height="44"/>' +
    '<path class="ss-roof" d="M-10 14 L36 -18 L82 14 L74 16 L36 -10 L-2 16Z"/><path class="ss-roofsnow" d="M-10 12 L36 -20 L82 12 L74 11 L36 -14 L-2 11Z"/>' +
    '<rect class="ss-win" x="10" y="18" width="13" height="12" rx="2"/><rect class="ss-win" x="49" y="18" width="13" height="12" rx="2"/>' +
    '<rect class="ss-box" x="9" y="30" width="15" height="4"/><rect class="ss-box" x="48" y="30" width="15" height="4"/>' +
    '<rect class="ss-roof" x="30" y="34" width="12" height="20" rx="2"/>' +
    '<line x1="96" y1="-10" x2="96" y2="54" stroke="#8a8f96" stroke-width="2.5"/><g class="ss-flag"><rect x="96" y="-10" width="26" height="19" fill="#d52b1e"/><path d="M106.5 -6.5h5v5h5v5h-5v5h-5v-5h-5v-5h5z" fill="#fff"/></g></g>' +
    // river path winding to the front
    '<path class="ss-river" d="M560 455 C470 470 520 505 430 520 C320 540 380 585 250 600 C150 612 120 660 40 700" />' +
    '<path class="ss-h3" d="M0 590 C200 560 420 600 620 585 C800 572 980 600 1200 585 L1200 700 L0 700Z"/>' +
    '<g class="ss-flowers">' + flowers + '</g>' +
    // fence
    '<g class="ss-fence">' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<rect x="' + (600 + k * 34) + '" y="598" width="5" height="34" rx="1"/>'; }).join("") +
    '<rect x="598" y="606" width="180" height="4"/><rect x="598" y="620" width="180" height="4"/></g>' +
    // the tree
    '<g class="ss-treebig">' +
    '<path class="ss-trunk" d="M840 660 C880 640 885 560 880 470 C876 420 890 400 905 380 L960 380 C975 400 985 430 980 480 C975 560 985 640 1040 662 Z"/>' +
    '<path class="ss-trunkd" d="M905 400 C912 470 905 560 915 640 M955 410 C950 480 960 560 950 640" />' +
    branches + bsnow +
    '<g class="ss-canopy">' + canopy + '</g><g class="ss-tex">' + tex + '</g><g class="ss-bloom">' + bloom + '</g><g class="ss-snowtop">' + snowTop + '</g>' +
    // swing
    '<g class="ss-swing"><line x1="722" y1="302" x2="705" y2="520"/><line x1="752" y1="306" x2="757" y2="520"/><rect x="696" y="518" width="70" height="9" rx="3"/></g>' +
    // door and windows
    '<path class="ss-door" d="M912 640 L912 590 a18 18 0 0 1 36 0 L948 640Z"/><circle cx="940" cy="616" r="2.6" fill="#f2c14e"/>' +
    '<circle class="ss-win" cx="905" cy="520" r="10"/><circle class="ss-win" cx="958" cy="500" r="10"/>' +
    '<path d="M905 510v20M895 520h20M958 490v20M948 500h20" stroke="#6b4a32" stroke-width="2"/>' +
    '<ellipse class="ss-step" cx="930" cy="644" rx="26" ry="5"/>' +
    '</g>' +
    '<path class="ss-drift" d="M780 668 C860 640 1000 640 1100 668 Z"/>' +
    '<g class="ss-flies">' + flies + '</g>' +
    '<g class="ss-fall">' + fall + '</g>' +
    '</svg>';
  host.insertAdjacentHTML("afterbegin", svg);

  // ---------- headline + pills ----------
  var word = document.getElementById("ssWord"), place = document.getElementById("ssPlace");
  var pills = Array.prototype.slice.call(document.querySelectorAll(".ss-pills button"));
  function cur() { var t = root.getAttribute("data-theme"); return INFO[t] ? t : "spring"; }
  function sync() {
    var t = cur();
    if (word) { word.textContent = INFO[t].word + "."; word.classList.remove("pop"); void word.offsetWidth; word.classList.add("pop"); }
    if (place) place.textContent = INFO[t].place;
    pills.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-s") === t ? "true" : "false"); });
  }
  function go(t) {
    var o = document.querySelector('#tpick button[data-t="' + t + '"]');
    if (o) o.click(); else root.setAttribute("data-theme", t);
  }
  pills.forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-s")); }); });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  sync();

  // ---------- hover the tree: it sheds something seasonal under the cursor ----------
  var tree = host.querySelector(".ss-treebig"), last = 0, live = 0;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (tree && !calm) tree.addEventListener("pointermove", function (e) {
    var now = performance.now();
    if (now - last < 55 || live > 70) return; last = now;
    var box = host.getBoundingClientRect(), b = document.createElement("i");
    b.className = "ss-bit"; live++;
    b.style.left = (e.clientX - box.left) + "px"; b.style.top = (e.clientY - box.top) + "px";
    b.style.setProperty("--dx", f(r(-50, 50)) + "px"); b.style.setProperty("--dy", f(r(90, 220)) + "px"); b.style.setProperty("--rot", f(r(-260, 260)) + "deg");
    b.style.setProperty("--s", f(r(.7, 1.4)));
    host.appendChild(b);
    setTimeout(function () { b.remove(); live--; }, 2100);
  });
})();
