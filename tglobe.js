/* Tools globe (WebGL): one seamless 3D film ribbon carrying every tool flows through
   the page in a long sweeping loop around a lit, spinning Earth, the tools sliding
   along it like a reel. Click and the ribbon winds itself tightly around the globe,
   end first. Hover a tool to slow the reel and name it; click it (once wrapped) to
   open the tool desk on its pocket. "View all tools" swaps the globe for the tablet. */
(function () {
  "use strict";
  var box = document.getElementById("toolGlobe"), stage = document.getElementById("kioskStage"), sec = document.getElementById("tools");
  if (!box || !stage || !sec) return;
  var tiles = Array.prototype.slice.call(document.querySelectorAll("#ksGrid .ks-tile"));
  var N = tiles.length, btn = box.querySelector(".tg-open"), hint = box.querySelector(".tg-hint"), back = document.getElementById("tgBack");
  var holder = box.querySelector(".tg-stage"), cv = box.querySelector(".tg-gl");
  var root = document.documentElement, wrapped = false, hoverTool = -1;
  var HINT0 = hint ? hint.textContent : "";

  // ---------- tablet swap (shared with the buttons) ----------
  function setWrap(on) {
    wrapped = on; box.classList.toggle("wrapped", on);
    btn.querySelector("span").textContent = on ? "View all tools" : "Wrap the ribbon";
    btn.querySelector("i").className = on ? "fa-solid fa-tablet-screen-button" : "fa-solid fa-earth-europe";
    if (hint) hint.textContent = on ? "Hover a tool to read it, click it to open its pocket." : HINT0;
  }
  // globe -> tablet: the reel whips and unspools, the globe rushes at you and dissolves,
  // then the tablet rises and every tool bursts out of the spot where the Earth was
  var leaving = false, busy = false;
  function desk(tile) {
    if (busy) return; busy = true; leaving = true;
    var g = holder.getBoundingClientRect(), ox = g.left + g.width / 2, oy = g.top + g.height / 2;
    box.classList.add("leaving");
    setTimeout(function () {
      box.classList.remove("leaving"); leaving = false;
      sec.classList.add("tg-on");
      btn.setAttribute("aria-expanded", "true");
      stage.classList.remove("in");
      var c = document.querySelector('.ks-cat[data-f="' + (tile ? tile.dataset.cat : "all") + '"]');
      if (c) c.click();
      tiles.forEach(function (t) { t.classList.remove("tg-pick"); });
      burst(ox, oy, tile);
      setTimeout(function () {
        busy = false;
        var r = stage.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight + 40) stage.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 1100);
    }, 720);
  }
  function burst(ox, oy, pick) {
    if (!document.body.animate) { if (pick) pick.classList.add("tg-pick"); return; }
    var kiosk = document.getElementById("kiosk");
    kiosk.animate([{ opacity: 0, transform: "perspective(1600px) translate3d(0, 70px, -220px) rotateX(16deg) scale(.86)", filter: "blur(6px)" },
      { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "cubic-bezier(.2,.9,.25,1)" });
    document.querySelectorAll("#tools .ks-cat").forEach(function (b, i) {
      b.animate([{ opacity: 0, transform: "translate3d(-40px,0,0)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: 250 + i * 55, easing: "cubic-bezier(.2,.9,.25,1)", fill: "backwards" });
    });
    tiles.forEach(function (t) {
      var r = t.getBoundingClientRect(), dx = ox - (r.left + r.width / 2), dy = oy - (r.top + r.height / 2), d = Math.hypot(dx, dy);
      t.animate([
        { opacity: 0, transform: "translate3d(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px,0) scale(.15) rotate(" + (Math.random() * 60 - 30).toFixed(0) + "deg)" },
        { opacity: 1, offset: .35 },
        { opacity: 1, transform: "none" }
      ], { duration: 950, delay: 120 + d * .45, easing: "cubic-bezier(.2,1.15,.35,1)", fill: "backwards" });
    });
    if (pick) setTimeout(function () { pick.classList.add("tg-pick"); }, 1300);
  }
  btn.addEventListener("click", function () { if (!wrapped) setWrap(true); else desk(null); });
  if (back) back.addEventListener("click", function () {
    var k = document.getElementById("kiosk");
    function swap() { sec.classList.remove("tg-on"); btn.setAttribute("aria-expanded", "false"); box.scrollIntoView({ behavior: "smooth", block: "center" }); }
    if (!k.animate) return swap();
    k.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "perspective(1600px) translate3d(0,40px,-260px) rotateX(-12deg) scale(.8)", filter: "blur(8px)" }], { duration: 450, easing: "cubic-bezier(.5,0,.75,0)" }).onfinish = swap;
  });

  var gl = cv && (cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true }) || cv.getContext("experimental-webgl"));
  if (!gl) { box.classList.add("nogl"); return; }

  // ---------- matrices (column-major) ----------
  function mul(a, b) { var o = new Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function persp(f, a, n, fa) { var t = 1 / Math.tan(f / 2), nf = 1 / (n - fa); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) * nf, -1, 0, 0, 2 * fa * n * nf, 0]; }
  function rX(r) { var c = Math.cos(r), s = Math.sin(r); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
  function rY(r) { var c = Math.cos(r), s = Math.sin(r); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
  function rZ(r) { var c = Math.cos(r), s = Math.sin(r); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function tr(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; }
  function sc(s) { return [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]; }

  // ---------- shaders ----------
  function prog(vs, fs) {
    function sh(t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); return p;
  }
  var GLOBE = prog(
    "attribute vec3 p;attribute vec2 uv;uniform mat4 mv,pr;varying vec2 vUv;varying vec3 vN,vP;" +
    "void main(){vec4 q=mv*vec4(p,1.);vP=q.xyz;vN=mat3(mv)*normalize(p);vUv=uv;gl_Position=pr*q;}",
    "precision mediump float;uniform sampler2D tex;uniform float night,ready;varying vec2 vUv;varying vec3 vN,vP;" +
    "void main(){vec3 n=normalize(vN),v=normalize(-vP),L=normalize(vec3(-.55,.45,.7));" +
    "vec3 base=mix(vec3(.10,.28,.48),texture2D(tex,vUv).rgb,ready);" +
    "float d=max(dot(n,L),0.);float rim=pow(1.-max(dot(n,v),0.),2.6);" +
    "vec3 day=base*(.16+1.05*d)+vec3(.35,.62,1.)*rim*.85+pow(max(dot(reflect(-L,n),v),0.),28.)*.18;" +
    "vec3 nt=base*1.15+vec3(.55,.5,.95)*rim*.45;" +
    "gl_FragColor=vec4(mix(day,nt,night),1.);}");
  var RIB = prog(
    "attribute vec3 p,n;attribute vec3 t;uniform mat4 mv,pr;varying vec3 vT,vN,vP;" +
    "void main(){vec4 q=mv*vec4(p,1.);vP=q.xyz;vN=mat3(mv)*n;vT=t;gl_Position=pr*q;}",
    "precision mediump float;uniform sampler2D tex;uniform float hov,ready,cnt;varying vec3 vT,vN,vP;" +
    "void main(){float id=mod(floor(vT.x),cnt);vec2 cell=vec2(mod(id,6.),floor(id/6.));" +
    "vec2 uv=(cell+vec2(clamp(fract(vT.x),.002,.998),vT.y))/6.;" +
    "vec3 c=mix(vec3(.13,.15,.19),texture2D(tex,uv).rgb,ready);" +
    "vec3 nn=normalize(vN);if(!gl_FrontFacing)nn=-nn;vec3 v=normalize(-vP),L=normalize(vec3(-.4,.5,.8));" +
    "float lit=.62+.38*max(dot(nn,L),0.);float sp=pow(max(dot(reflect(-L,nn),v),0.),18.)*.22;" +
    "vec3 col=c*lit+sp;if(!gl_FrontFacing)col=vec3(.08,.09,.11)+c*.12;" +
    "if(abs(id-hov)<.5)col+=vec3(.10,.09,.05);" +
    "float a=smoothstep(0.,.06,vT.z)*smoothstep(1.,.94,vT.z);gl_FragColor=vec4(col*a,a);}");

  // ---------- globe mesh ----------
  var GR = 190, LAT = 48, LON = 96, gp = [], gi = [];
  for (var a = 0; a <= LAT; a++) for (var b = 0; b <= LON; b++) {
    var ph = a / LAT * Math.PI, th = b / LON * Math.PI * 2;
    gp.push(-GR * Math.cos(th) * Math.sin(ph), GR * Math.cos(ph), GR * Math.sin(th) * Math.sin(ph), b / LON, a / LAT);
  }
  for (a = 0; a < LAT; a++) for (b = 0; b < LON; b++) { var i0 = a * (LON + 1) + b, i1 = i0 + LON + 1; gi.push(i0, i1, i0 + 1, i0 + 1, i1, i1 + 1); }
  var gBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gp), gl.STATIC_DRAW);
  var gIdx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gIdx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(gi), gl.STATIC_DRAW);

  // ---------- textures ----------
  function texFrom(src, cb) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 30, 50, 255]));
    function up(img) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { return; }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      cb && cb();
    }
    if (typeof src === "string") { var im = new Image(); im.onload = function () { up(im); }; im.src = src; } else up(src);
    return t;
  }
  var earthReady = 0, earthSrc = "", earth = null;
  function loadEarth() {
    var s = root.getAttribute("data-theme") === "dark" ? "assets/earth-night-2k.jpg" : "assets/earth-2k.jpg";
    if (s === earthSrc) return; earthSrc = s;
    var t = texFrom(s, function () { earth = t; earthReady = 1; });
  }
  loadEarth();
  new MutationObserver(loadEarth).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  // the reel: one atlas cell per tool (6 x 6 grid of 320 x 140)
  var CW = 320, CH = 140, atlas = null, atlasReady = 0;
  function rr(x, y, w, h, r) { var c = ctx2; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var ac = document.createElement("canvas"); ac.width = CW * 6; ac.height = CH * 6; var ctx2 = ac.getContext("2d");
  function iconOf(t) {
    var ico = t.querySelector(".kt-ico"), cs = getComputedStyle(t);
    var c = (t.style.getPropertyValue("--c") || "#334").trim(), fg = (t.style.getPropertyValue("--fg") || "#fff").trim(), ring = (t.style.getPropertyValue("--ring") || "").trim();
    var o = { c: c, fg: fg, ring: ring, pad: ico.classList.contains("pad") };
    var use = ico.querySelector("use"), img = ico.querySelector("img"), fa = ico.querySelector("i");
    return new Promise(function (res) {
      function done(im) { o.img = im; res(o); }
      if (use) {
        var sym = document.getElementById((use.getAttribute("href") || "").slice(1));
        if (!sym) return res(o);
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + sym.getAttribute("viewBox") + '" style="color:' + fg + '" fill="' + fg + '">' + sym.innerHTML + "</svg>";
        var im = new Image(); im.onload = function () { done(im); }; im.onerror = function () { res(o); };
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      } else if (img) {
        var im2 = new Image(); im2.onload = function () { o.raster = true; done(im2); }; im2.onerror = function () { res(o); }; im2.src = img.src;
      } else if (fa) {
        var bs = getComputedStyle(fa, "::before"); o.glyph = (bs.content || "").replace(/["']/g, ""); o.font = getComputedStyle(fa).fontWeight + " 46px " + getComputedStyle(fa).fontFamily; res(o);
      } else res(o);
    });
  }
  function buildAtlas() {
    var nameFont = getComputedStyle(document.querySelector(".ks-tile .kt-txt b") || document.body).fontFamily;
    Promise.all(tiles.map(iconOf)).then(function (icons) {
      var c = ctx2;
      tiles.forEach(function (t, i) {
        var x = (i % 6) * CW, y = Math.floor(i / 6) * CH, ic = icons[i];
        var g = c.createLinearGradient(0, y, 0, y + CH); g.addColorStop(0, "#14171d"); g.addColorStop(.5, "#252a34"); g.addColorStop(1, "#14171d");
        c.fillStyle = g; c.fillRect(x, y, CW, CH);
        c.fillStyle = "rgba(255,255,255,.07)"; c.fillRect(x, y, 2, CH);
        c.fillStyle = "rgba(255,255,255,.88)";
        for (var k = 0; k < CW; k += 22) { rr(x + k + 6, y + 7, 11, 8, 2.5); c.fill(); rr(x + k + 6, y + CH - 15, 11, 8, 2.5); c.fill(); }
        // icon
        var ix = x + 22, iy = y + 32, s = 76;
        c.save(); rr(ix, iy, s, s, 18); c.fillStyle = ic.c; c.fill();
        if (ic.ring) { c.lineWidth = 4; c.strokeStyle = ic.ring; c.stroke(); }
        c.clip();
        if (ic.img && ic.raster) { var m = ic.pad ? s * .16 : 0; try { c.drawImage(ic.img, ix + m, iy + m, s - 2 * m, s - 2 * m); } catch (e) {} }
        else if (ic.img) c.drawImage(ic.img, ix + 17, iy + 17, s - 34, s - 34);
        else if (ic.glyph) { c.fillStyle = ic.fg; c.font = ic.font; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ic.glyph, ix + s / 2, iy + s / 2 + 2); c.textAlign = "left"; }
        c.restore();
        // words
        var name = t.querySelector(".kt-txt b").textContent;
        var pocket = ((document.querySelector('.ks-cat[data-f="' + t.dataset.cat + '"] b') || {}).textContent || "").toUpperCase();
        c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; c.font = "700 31px " + nameFont;
        var maxW = CW - 128 - 14; while (c.measureText(name).width > maxW && name.length > 4) name = name.slice(0, -2).trim() + "…";
        c.fillText(name, x + 116, y + 72);
        c.fillStyle = "rgba(255,255,255,.62)"; c.font = "700 16px " + nameFont;
        c.fillText(pocket.split("").join(String.fromCharCode(8202)), x + 117, y + 100);
      });
      atlas = texFrom(ac, function () { atlasReady = 1; });
    });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(buildAtlas);

  // ---------- the ribbon path ----------
  var M = 420, HW = 33, CELLW = HW * 2 * CW / CH; // world width of one tool on the ribbon
  var rbuf = gl.createBuffer(), ridx = gl.createBuffer(), data = new Float32Array((M + 1) * 2 * 9), idx = [];
  for (var q = 0; q < M; q++) { var v0 = q * 2; idx.push(v0, v0 + 1, v0 + 2, v0 + 2, v0 + 1, v0 + 3); }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ridx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  var C = new Float32Array((M + 1) * 3), U = new Float32Array(M + 1), SP = new Float32Array((M + 1) * 3);
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  // cylindrical (angle, radius, height): a loose sweeping turn, or ~3 tight turns hugging the globe
  function path(s, k, time, out) {
    var th0 = 2.7 - s * Math.PI * 2.15, r0 = 350 + 60 * Math.sin(s * Math.PI * 2 + .6), y0 = 175 - 360 * s + 45 * Math.sin(s * Math.PI * 3);
    var th1 = 2.7 - s * Math.PI * 2 * 3.2, r1 = 252, y1 = 128 - 256 * s;
    var th = th0 + (th1 - th0) * k, r = r0 + (r1 - r0) * k, y = y0 + (y1 - y0) * k;
    y += (1 - k * .75) * 10 * Math.sin(time * 1.1 + s * 11); // a gentle flutter, like film in the air
    out[0] = r * Math.cos(th); out[1] = y; out[2] = r * Math.sin(th);
  }
  var wrapT = 0, flow = 0, speed = .32;
  function buildRibbon(time) {
    var tmp = [0, 0, 0], kk;
    for (var i = 0; i <= M; i++) {
      var s = i / M;
      kk = ease(Math.min(1, Math.max(0, wrapT * 1.55 - (1 - s) * .55)));
      path(s, kk, time, tmp); C[i * 3] = tmp[0]; C[i * 3 + 1] = tmp[1]; C[i * 3 + 2] = tmp[2];
    }
    var len = 0;
    for (i = 0; i <= M; i++) {
      var a0 = Math.max(0, i - 1), a1 = Math.min(M, i + 1);
      var tx = C[a1 * 3] - C[a0 * 3], ty = C[a1 * 3 + 1] - C[a0 * 3 + 1], tz = C[a1 * 3 + 2] - C[a0 * 3 + 2], tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      if (i > 0) len += Math.hypot(C[i * 3] - C[i * 3 - 3], C[i * 3 + 1] - C[i * 3 - 2], C[i * 3 + 2] - C[i * 3 - 1]);
      // width direction: world-up made perpendicular to the tangent
      var bx = -ty * tx, by = 1 - ty * ty, bz = -ty * tz, bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
      var nx = ty * bz - tz * by, ny = tz * bx - tx * bz, nz = tx * by - ty * bx;
      var u = len / CELLW - flow; U[i] = u;
      for (var side = 0; side < 2; side++) {
        var sg = side ? -1 : 1, o = (i * 2 + side) * 9;
        data[o] = C[i * 3] + bx * HW * sg; data[o + 1] = C[i * 3 + 1] + by * HW * sg; data[o + 2] = C[i * 3 + 2] + bz * HW * sg;
        data[o + 3] = nx; data[o + 4] = ny; data[o + 5] = nz;
        data[o + 6] = u; data[o + 7] = side ? 1 : 0; data[o + 8] = i / M;
      }
    }
  }

  // ---------- render loop ----------
  var boost = 0, W = 0, H = 0, DPR = 1, live = false, running = false, last = 0, spin = 0, earthSpin = 0;
  var mx = 0, my = 0, tmx = 0, tmy = 0, px = -1, py = -1, MVP = null, MV = null, PR = null;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  function loc(p, n) { return gl.getAttribLocation(p, n); }
  function uni(p, n) { return gl.getUniformLocation(p, n); }
  function frame(now) {
    if (!live) { running = false; return; }
    var dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    var time = now / 1000;
    boost += ((leaving ? 1 : 0) - boost) * Math.min(1, dt * 3.2);
    wrapT += (wrapped && !leaving ? 1 : -1) * dt / (leaving ? .7 : 2.4); wrapT = Math.max(0, Math.min(1, wrapT));
    var want = leaving ? 4 : hoverTool >= 0 ? .04 : .32; speed += (want - speed) * Math.min(1, dt * 4);
    flow += speed * dt; spin += dt * (hoverTool >= 0 ? .01 : .06) + dt * boost * 2.2; earthSpin += dt * .12;
    mx += (tmx - mx) * .05; my += (tmy - my) * .05;
    if (!W) size();
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    var fov = 30 * Math.PI / 180, D = (H / 2) / Math.tan(fov / 2);
    var fit = Math.min(1, W / (W < 700 ? 820 : 1150), H / 600) * (1 + boost * boost * .9);
    PR = persp(fov, W / H, 50, D + 2000);
    var world = mul(tr(0, 0, -D), mul(rX(.2 + my * .18), mul(rZ(-.14), mul(rY(spin + mx * .35), sc(fit)))));
    // globe
    gl.useProgram(GLOBE); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gBuf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gIdx);
    var lp = loc(GLOBE, "p"), lu = loc(GLOBE, "uv");
    gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 20, 12);
    gl.uniformMatrix4fv(uni(GLOBE, "mv"), false, new Float32Array(mul(world, rY(earthSpin))));
    gl.uniformMatrix4fv(uni(GLOBE, "pr"), false, new Float32Array(PR));
    gl.uniform1f(uni(GLOBE, "night"), root.getAttribute("data-theme") === "dark" ? 1 : 0);
    gl.uniform1f(uni(GLOBE, "ready"), earthReady);
    gl.activeTexture(gl.TEXTURE0); if (earth) gl.bindTexture(gl.TEXTURE_2D, earth); gl.uniform1i(uni(GLOBE, "tex"), 0);
    gl.drawElements(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(lu);
    // ribbon
    buildRibbon(time);
    gl.useProgram(RIB); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, rbuf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ridx);
    var a0 = loc(RIB, "p"), a1 = loc(RIB, "n"), a2 = loc(RIB, "t");
    gl.enableVertexAttribArray(a0); gl.vertexAttribPointer(a0, 3, gl.FLOAT, false, 36, 0);
    gl.enableVertexAttribArray(a1); gl.vertexAttribPointer(a1, 3, gl.FLOAT, false, 36, 12);
    gl.enableVertexAttribArray(a2); gl.vertexAttribPointer(a2, 3, gl.FLOAT, false, 36, 24);
    gl.uniformMatrix4fv(uni(RIB, "mv"), false, new Float32Array(world)); MV = world;
    gl.uniformMatrix4fv(uni(RIB, "pr"), false, new Float32Array(PR));
    gl.uniform1f(uni(RIB, "hov"), hoverTool); gl.uniform1f(uni(RIB, "ready"), atlasReady); gl.uniform1f(uni(RIB, "cnt"), N);
    if (atlas) gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(uni(RIB, "tex"), 0);
    gl.drawElements(gl.TRIANGLES, M * 6, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(a1); gl.disableVertexAttribArray(a2);
    MVP = mul(PR, world);
    if (px >= 0) pick();
    requestAnimationFrame(frame);
  }
  // which tool is under the cursor: nearest front-most point of the ribbon's centre line
  function pick() {
    var best = -1, bestZ = -1e9, gx = W / 2, gy = H / 2, m = MVP;
    for (var i = 0; i <= M; i += 2) {
      var x = C[i * 3], y = C[i * 3 + 1], z = C[i * 3 + 2];
      var cw = m[3] * x + m[7] * y + m[11] * z + m[15];
      var sx = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / cw * .5 + .5) * W, sy = (1 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / cw * .5 + .5)) * H;
      var vz = MV[2] * x + MV[6] * y + MV[10] * z + MV[14]; // view-space depth (closer = larger)
      var rad = HW * (H / 2) / Math.tan(15 * Math.PI / 180) / -vz * 1.05;
      if (Math.hypot(sx - px, sy - py) < rad && vz > bestZ) {
        // hidden behind the globe?
        var behind = vz < MV[14] && Math.hypot(px - gx, py - gy) < GR * (H / 2) / Math.tan(15 * Math.PI / 180) / -MV[14];
        if (!behind) { bestZ = vz; best = i; }
      }
    }
    var t = best < 0 ? -1 : ((Math.floor(U[best]) % N) + N) % N;
    if (t !== hoverTool) {
      hoverTool = t; holder.classList.toggle("on-tool", t >= 0);
      if (hint) hint.textContent = t >= 0 ? tiles[t].querySelector(".kt-txt b").textContent + " · " + (wrapped ? "click to open its pocket" : "click to wrap the ribbon") : (wrapped ? "Hover a tool to read it, click it to open its pocket." : HINT0);
    }
  }
  holder.addEventListener("pointermove", function (e) {
    var b = cv.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top;
    tmx = (px / W - .5) * 2; tmy = (py / H - .5) * 2;
  });
  holder.addEventListener("pointerleave", function () { px = py = -1; tmx = tmy = 0; hoverTool = -1; holder.classList.remove("on-tool"); if (hint) hint.textContent = wrapped ? "Hover a tool to read it, click it to open its pocket." : HINT0; });
  holder.addEventListener("click", function () {
    if (wrapped && hoverTool >= 0) desk(tiles[hoverTool]);
    else setWrap(!wrapped);
  });
  window.addEventListener("resize", size);
  function start() { if (live && !running) { running = true; last = 0; size(); requestAnimationFrame(frame); } }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { live = es[0].isIntersecting; start(); }, { rootMargin: "100px 0px" }).observe(holder);
  else { live = true; start(); }
})();
