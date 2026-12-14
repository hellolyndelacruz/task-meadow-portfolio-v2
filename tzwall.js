// Contact: an airport-terminal clock wall. The first clock is the visitor's own time (from their browser), then the
// usual client time zones and Lyn's Manila time, with a line that turns the visitor's 9-to-5 into Manila time.
(function () {
  var host = document.getElementById("tzWall"); if (!host || !window.TMClock) return;
  var row = host.querySelector(".tzw-clocks"), note = host.querySelector(".tzw-note b");
  var mine = ""; try { mine = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  function off(tz, d) { // minutes ahead of UTC in a time zone, at date d
    try { var p = {}; new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      return Math.round((Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute) - d.getTime()) / 60000); } catch (e) { return null; }
  }
  var now = new Date(), MNL = "Asia/Manila";
  var myOff = mine ? off(mine, now) : null, inManila = myOff === off(MNL, now);
  var base = [
    { tz: "America/Los_Angeles", city: "Los Angeles", z: "PT" },
    { tz: "America/New_York", city: "New York", z: "ET" },
    { tz: "Europe/London", city: "London", z: "UK" },
    { tz: "Australia/Sydney", city: "Sydney", z: "AU" }
  ];
  var list = [];
  if (mine && !inManila) {
    var city = mine.split("/").pop().replace(/_/g, " ");
    list.push({ tz: mine, label: "Your time", extra: '<em><i></i>' + city + '</em>', cls: "wc-you" });
    // drop the preset that shows the same time as the visitor's own clock
    base = base.filter(function (c) { return off(c.tz, now) !== myOff; }).slice(0, 3);
  }
  base.forEach(function (c) { c.label = c.city + '<span class="wc-z"> · ' + c.z + "</span>"; list.push(c); });
  list.push({ tz: MNL, label: "Lyn · Manila", extra: '<em><i></i>Online</em>', cls: "wc-lyn" });
  list.forEach(function (c, i) { var el = TMClock.make(c); el.style.setProperty("--k", i); row.appendChild(el); });

  // the visitor's 9 AM to 5 PM, written in Manila time
  function hm(d, tz) { return new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(d).replace(":00", ""); }
  if (note) {
    if (mine && !inManila) {
      var a = new Date(); a.setHours(9, 0, 0, 0); var b = new Date(a.getTime() + 8 * 36e5);
      note.innerHTML = "Your 9 AM to 5 PM is " + hm(a, MNL) + " to " + hm(b, MNL) + " for me in Manila, and I can work those hours.";
    } else note.textContent = "US, UK or Australian hours: I can work whichever business day you keep.";
  }

  // tick only while the wall is on screen
  var iv = 0;
  function run(on) { clearInterval(iv); iv = 0; if (on) { TMClock.tick(list); iv = setInterval(function () { TMClock.tick(list); }, 1000); } }
  TMClock.tick(list);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    run(es[0].isIntersecting); if (es[0].isIntersecting) host.classList.add("on");
  }, { threshold: .15 }).observe(host); else { host.classList.add("on"); run(true); }
})();
