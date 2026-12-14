// Rates: a quick estimate written out like a receipt. Pick leads or hours, the kind of work, and the amount.
(function () {
  var box = document.querySelector("#rates .est"); if (!box) return;
  var tabs = box.querySelectorAll("[data-m]"), range = document.getElementById("calcR"), N = document.getElementById("calcN"), U = document.getElementById("calcU");
  var types = document.getElementById("calcT"), lines = document.getElementById("calcL"), tot = document.getElementById("calcTot"), fine = document.getElementById("calcFine");
  var WEEKS = 4.33;
  // the card ranges, made specific: what each kind of work costs
  var T = {
    leads: [
      { k: "basic", name: "Basic", rate: .75, what: "name, company, job title and work email" },
      { k: "verified", name: "Verified", rate: 1, what: "plus a verified email and LinkedIn URL" },
      { k: "premium", name: "Premium", rate: 1.5, what: "plus decision-maker check and a short research note" }
    ],
    hours: [
      { k: "admin", name: "Admin & inbox", rate: 5, part: 5, what: "inbox, calendar, data entry and files" },
      { k: "support", name: "Customer support", rate: 6, part: 5.5, what: "email and chat replies, refunds and order issues" },
      { k: "leads", name: "Lead research", rate: 7, part: 6.5, what: "finding and checking leads by the hour" }
    ]
  };
  var mode = "leads", pick = { leads: "verified", hours: "support" }, keep = { leads: 300, hours: 10 };
  var usd = function (x, d) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
  function row(l, r) { return "<li><span>" + esc(l) + "</span><i></i><b>" + esc(r) + "</b></li>"; }

  function drawTypes() {
    types.innerHTML = T[mode].map(function (t) {
      var on = t.k === pick[mode];
      return '<button type="button" role="radio" aria-checked="' + on + '" data-k="' + t.k + '">' + esc(t.name) + " <small>" + usd(t.rate, 2) + (mode === "leads" ? " / lead" : " / hr") + "</small></button>";
    }).join("");
  }
  function paint() {
    var v = +range.value, t = T[mode].filter(function (x) { return x.k === pick[mode]; })[0];
    keep[mode] = v; N.textContent = v;
    var html, total;
    if (mode === "leads") {
      U.textContent = "verified leads a month";
      total = v * t.rate;
      var perWeek = Math.round(v / WEEKS), hrs = Math.round(v / 12);
      html = row(v + " leads × " + usd(t.rate, 2) + " (" + t.name.toLowerCase() + ")", usd(total)) +
             row("Per week", "≈ " + perWeek + " leads") +
             row("My research time (estimate)", "≈ " + hrs + " hrs");
      fine.textContent = t.name + " leads include " + t.what + ". You only pay for leads that pass verification.";
    } else {
      var part = v >= 20, rate = part ? t.part : t.rate, month = v * WEEKS;
      U.textContent = "hours a week";
      total = Math.round(month) * rate;
      html = row(v + " hrs a week × " + WEEKS + " weeks", "≈ " + Math.round(month) + " hrs") +
             row(Math.round(month) + " hrs × " + usd(rate, 2) + (part ? " (part-time rate)" : " (hourly rate)"), usd(total)) +
             row("Per week", "≈ " + usd(total / WEEKS));
      fine.textContent = t.name + ": " + t.what + "." + (part ? " At 20 hours a week or more you get the lower part-time rate." : " Book 20 hours a week or more for the lower part-time rate (" + usd(t.part, 2) + " / hr).");
    }
    lines.innerHTML = html;
    tot.textContent = usd(total);
  }
  function setMode(m) {
    mode = m;
    Array.prototype.forEach.call(tabs, function (t) { t.setAttribute("aria-selected", t.getAttribute("data-m") === m ? "true" : "false"); });
    if (m === "leads") { range.min = 50; range.max = 1000; range.step = 50; } else { range.min = 5; range.max = 40; range.step = 5; }
    range.value = keep[m]; drawTypes(); paint();
    var p = box.querySelector(".est-paper"); p.classList.remove("print"); void p.offsetWidth; p.classList.add("print");
  }
  Array.prototype.forEach.call(tabs, function (t) { t.addEventListener("click", function () { setMode(t.getAttribute("data-m")); }); });
  types.addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (!b) return; pick[mode] = b.getAttribute("data-k"); drawTypes(); paint(); });
  range.addEventListener("input", paint);
  types.addEventListener("click", function () { var p = box.querySelector(".est-paper"); p.classList.remove("print"); void p.offsetWidth; p.classList.add("print"); });
  setMode("leads");
})();
