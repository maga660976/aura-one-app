/* AURA ONE: страницы мединского мусхафа (шрифт QCF4) поверх mushaf.js. Подключать ПОСЛЕ mushaf.js */
(function () {
  "use strict";
  var REPO = "MohamadHajjRabee/quran-qcf4@main";
  var CDN = "https://cdn.jsdelivr.net/gh/" + REPO + "/";
  var pages = {}, fonts = {};

  // пустая разметка: ayahinfo.js больше не нужен
  window.AURA_AYAHINFO = new Proxy({}, { get: function () { return [[], []]; } });

  var css = document.createElement("style");
  css.textContent =
    "#ms-page,#ms-peek img{display:none!important}" +
    ".q4{position:absolute;left:0;top:0;width:100%;direction:rtl;display:flex;flex-direction:column;padding:0 6px;box-sizing:border-box}" +
    ".q4-row{flex:1;display:flex;justify-content:center;align-items:stretch;white-space:nowrap;min-height:0}" +
    ".q4-row span{display:flex;align-items:center;flex:0 0 auto;line-height:1;position:relative}" +
    ".q4-row span.q4-end{color:transparent}" +
    ".q4-row span.q4-end svg{position:absolute;left:2%;width:96%;top:50%;transform:translateY(-50%);height:auto;overflow:visible}" +
    ".q4-head{align-self:center;width:100%;display:flex;justify-content:center;align-items:center}" +
    ".q4-head span{color:#111;justify-content:center;font-size:1.15em}";
  document.head.appendChild(css);

  // рамка суры: четверть узора, отражённая по горизонтали и вертикали
  function line(d, w) {
    return "<path d='" + d + "' fill='none' stroke='#222' stroke-width='" + (w + 2.4) + "' stroke-linecap='round'/><path d='" + d + "' fill='none' stroke='#fff' stroke-width='" + w + "' stroke-linecap='round'/>";
  }
  function petals(x, y, r) {
    var out = "";
    for (var i = 0; i < 5; i++) {
      var a = i * 1.2566 - 1.5708;
      out += "<circle cx='" + (x + r * Math.cos(a)).toFixed(1) + "' cy='" + (y + r * Math.sin(a)).toFixed(1) + "' r='" + (r * 0.68) + "' fill='#f48fc0' stroke='#222' stroke-width='1'/>";
    }
    return out + "<circle cx='" + x + "' cy='" + y + "' r='" + (r * 0.5) + "' fill='#fff' stroke='#d81b7a' stroke-width='1.5'/>";
  }
  // ветки с цветными листьями
  function leaf(x, y, angle, color, k) {
    return "<g transform='translate(" + x + " " + y + ") rotate(" + angle + ") scale(" + k + ")'><path d='M0 0Q11 -13 30 0Q11 13 0 0Z' fill='" + color + "' stroke='#222' stroke-width='1.3'/><path d='M2 0H23' stroke='#fff' stroke-width='1' fill='none'/></g>";
  }
  function twig(d) {
    return "<path d='" + d + "' fill='none' stroke='#14532d' stroke-width='3.5' stroke-linecap='round'/>";
  }
  var RED = "#e11d48", GREEN = "#22a447", PURPLE = "#8b3fd1", YELLOW = "#facc15";
  var quarter =
    twig("M18 62C55 62 60 34 95 36S140 62 175 52S225 24 262 36S290 56 316 62") +
    twig("M60 45Q58 28 44 22M122 45Q128 26 148 22M208 40Q200 24 182 22M262 36Q272 22 292 22") +
    leaf(44, 22, 200, RED, 1) + leaf(50, 30, -75, GREEN, 0.9) + leaf(30, 62, -50, PURPLE, 1) +
    leaf(80, 36, 120, YELLOW, 0.95) + leaf(95, 36, -60, PURPLE, 1) + leaf(148, 22, -10, YELLOW, 1) +
    leaf(122, 45, -95, RED, 0.9) + leaf(140, 56, -20, GREEN, 1) + leaf(182, 22, 185, GREEN, 1) +
    leaf(196, 44, 130, PURPLE, 0.85) + leaf(222, 33, -110, RED, 0.9) + leaf(236, 30, 20, YELLOW, 1) +
    leaf(292, 22, -5, PURPLE, 0.8) + leaf(268, 39, 55, GREEN, 0.9) + leaf(286, 54, -55, RED, 0.9);
  var half = quarter + "<g transform='matrix(1 0 0 -1 0 124)'>" + quarter + "</g>" +
    petals(100, 62, 8) + petals(215, 62, 8);
  var cart = "M352 14H672Q674 30 696 32Q692 48 712 62Q692 76 696 92Q674 94 672 110H352Q350 94 328 92Q332 76 312 62Q332 48 328 32Q350 30 352 14Z";
  var FRAME = "url(\"data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1024 124' preserveAspectRatio='none'>" +
    "<rect x='1' y='1' width='1022' height='122' fill='#fff' stroke='#222' stroke-width='2'/>" +
    "<rect x='9' y='9' width='1006' height='106' fill='#22b5ea' stroke='#222' stroke-width='2'/>" +
    half + "<g transform='matrix(-1 0 0 1 1024 0)'>" + half + "</g>" +
    "<path d='" + cart + "' fill='#fff' stroke='#222' stroke-width='7'/><path d='" + cart + "' fill='none' stroke='#fff' stroke-width='3.5'/></svg>") + "\")";

  // значок конца аята с номером
  function marker(n) {
    var num = String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; });
    var curl = "M80 46C70 30 44 34 40 52C40 64 58 64 58 54M80 46C90 30 116 34 120 52C120 64 102 64 102 54";
    var arc = "M42 50C10 72 10 142 42 164M118 50C150 72 150 142 118 164";
    function two(d) {
      return "<path d='" + d + "' fill='none' stroke='#222' stroke-width='10' stroke-linecap='round'/><path d='" + d + "' fill='none' stroke='#fff' stroke-width='5' stroke-linecap='round'/>";
    }
    return "<svg viewBox='0 0 160 214' xmlns='http://www.w3.org/2000/svg'>" +
      "<ellipse cx='80' cy='107' rx='64' ry='74' fill='#fff'/>" + two(arc) + two(curl) +
      "<g transform='matrix(1 0 0 -1 0 214)'>" + two(curl) + "</g>" +
      "<path d='M80 4Q92 4 94 14Q110 12 110 24Q124 30 112 40Q96 34 80 40Q64 34 48 40Q36 30 50 24Q50 12 66 14Q68 4 80 4Z' fill='#e8338f' stroke='#222' stroke-width='3'/>" +
      "<circle cx='80' cy='36' r='10' fill='#22b5ea' stroke='#222' stroke-width='3'/>" +
      "<path d='M46 176Q64 182 80 174Q96 182 114 176Q120 190 104 192Q102 206 80 208Q58 206 56 192Q40 190 46 176Z' fill='#f052a0' stroke='#222' stroke-width='3'/>" +
      "<text x='80' y='130' font-size='68' text-anchor='middle' fill='#111' font-family='serif'>" + num + "</text></svg>";
  }

  function font(name) {
    if (!fonts[name]) {
      var file = name === "QCF4_QBSML" ? name : name + "_W";
      var f = new FontFace(name, "url(" + CDN + "fonts-woff2/" + file + ".woff2)");
      fonts[name] = f.load().then(function (l) { document.fonts.add(l); }).catch(function (e) { delete fonts[name]; throw e; });
    }
    return fonts[name];
  }

  function getPage(pg) {
    if (!pages[pg]) {
      var url = "https://raw.githubusercontent.com/MohamadHajjRabee/quran-qcf4/main/pages/" + String(pg).padStart(3, "0") + ".json";
      pages[pg] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (data) {
        var need = {};
        data.lines.forEach(function (l) { l.words.forEach(function (w) { need[w.font] = 1; }); });
        return Promise.all(Object.keys(need).map(font)).then(function () { return data; });
      }).catch(function (e) { delete pages[pg]; throw e; });
    }
    return pages[pg];
  }

  function draw(box, data) {
    box.textContent = "";
    var keys = [];
    data.lines.forEach(function (line) {
      var row = document.createElement("div");
      row.className = "q4-row";
      line.words.forEach(function (w) {
        var s = document.createElement("span");
        s.textContent = w.char;
        s.style.fontFamily = w.font;
        if (w.verse_key) {
          if (keys.indexOf(w.verse_key) < 0) keys.push(w.verse_key);
          s.dataset.ayah = keys.indexOf(w.verse_key);
          s.dataset.pos = w.position;
          if (w.type === "end") { s.className = "q4-end"; s.insertAdjacentHTML("beforeend", marker(w.verse_key.split(":")[1])); }
        }
        if (w.type === "surah_header") {
          row.className = "q4-row q4-head";
          row.style.backgroundImage = FRAME;
          row.style.backgroundSize = "100% 100%";
        }
        row.appendChild(s);
      });
      box.appendChild(row);
    });
    fit(box);
  }

  // подбор размера букв: самая длинная строка на всю ширину
  function fit(box) {
    var host = box.parentNode;
    if (!host || !host.clientWidth) return;
    var w = host.clientWidth, h = host.clientHeight;
    var height = w > h ? w * 1.55 : h;
    box.style.height = height + "px";
    box.style.fontSize = "100px";
    var rows = Array.prototype.slice.call(box.children);
    var widths = rows.map(function (r) {
      if (r.classList.contains("q4-head")) return 0;
      return Array.prototype.reduce.call(r.children, function (sum, s) { s.style.flex = "0 0 auto"; return sum + s.offsetWidth; }, 0);
    });
    var max = Math.max.apply(null, widths);
    if (!max) return;
    var page = Number(box.dataset.pg), short = page > 0 && page < 3;
    var size = Math.min(100 * (w - 14) * (short ? 0.8 : 1) / max, height / rows.length * (short ? 0.55 : 0.68));
    box.style.fontSize = size + "px";
    box.style.justifyContent = short ? "center" : "";
    rows.forEach(function (r, i) {
      var head = r.classList.contains("q4-head");
      r.style.flex = short ? "0 0 " + size * 1.85 + "px" : "";
      if (head) { r.style.marginBottom = short ? size * 1.3 + "px" : ""; r.style.flex = "0 0 " + Math.min(height / rows.length, w * 0.121) + "px"; if (!short) r.style.margin = "auto 0"; }
      if (page > 2 && widths[i] > max * 0.85) {
        Array.prototype.forEach.call(r.children, function (s) { s.style.flex = "1 0 auto"; s.style.justifyContent = "center"; });
      }
    });
  }

  function repaint() {
    var mode = document.getElementById("ms-mode");
    if (mode) mode.dispatchEvent(new Event("change")); // mushaf.js заново ставит подсветку
  }

  function makeBox(host, pg, id) {
    var box = document.createElement("div");
    box.className = "q4";
    if (id) box.id = id;
    box.dataset.pg = pg;
    var head = document.getElementById("ms-head");
    box.style.color = (head && head.style.color) || "#111";
    host.appendChild(box);
    getPage(pg).then(function (data) {
      if (!box.isConnected) return;
      draw(box, data);
      if (id) repaint();
    }).catch(function () {
      box.textContent = "⚠️ Страница не загрузилась. Проверьте интернет и откройте ещё раз.";
      box.dataset.pg = "";
    });
  }

  function show() {
    var foot = document.getElementById("ms-foot"), zw = document.getElementById("ms-zoom-wrap");
    var pg = foot && parseInt(foot.textContent, 10);
    if (!pg || !zw) return;
    var old = document.getElementById("ms-text");
    if (old && old.dataset.pg === String(pg) && old.classList.contains("q4")) return;
    if (old) old.remove();
    makeBox(zw, pg, "ms-text");
    if (pg < 604) getPage(pg + 1).catch(function () {});
    if (pg > 1) getPage(pg - 1).catch(function () {});
  }

  function attach() {
    var foot = document.getElementById("ms-foot"), vp = document.getElementById("ms-viewport"), head = document.getElementById("ms-head");
    if (!foot || !vp || vp.dataset.q4) return;
    vp.dataset.q4 = "1";
    new MutationObserver(show).observe(foot, { childList: true });
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        m.addedNodes.forEach(function (n) { if (n.id === "ms-peek") { whiten(n); makeBox(n, Number(n.dataset.pg)); } });
      });
    }).observe(vp, { childList: true });
    new MutationObserver(function () {
      var t = document.getElementById("ms-text");
      if (t) t.style.color = head.style.color;
    }).observe(head, { attributes: true });
    new ResizeObserver(function () {
      var t = document.getElementById("ms-text");
      if (t && t.children.length) { fit(t); repaint(); }
    }).observe(vp);
  }

  // синяя полоса видна только во время звучания
  css.textContent += "#qa-root:not(.q4-playing) .q4 span{background:transparent!important}";
  ["playing", "pause", "ended", "emptied", "error"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var au = e.target, root = document.getElementById("qa-root");
      if (au && au.id === "ms-audio" && root) root.classList.toggle("q4-playing", type === "playing");
    }, true);
  });

  // чистый белый фон без тени слева; подписи на арабском
  css.textContent += "#ms-book{background-image:none!important}#ms-foot{font-size:0!important}#ms-foot::after{content:attr(data-ar);font-size:18px}";
  function arNum(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function whiten(el) {
    if (el && el.style.backgroundColor === "rgb(255, 253, 244)") el.style.backgroundColor = "#fff";
  }
  function arabic() {
    var foot = document.getElementById("ms-foot"), head = document.getElementById("ms-head");
    var pg = foot && parseInt(foot.textContent, 10);
    if (!pg || !head) return;
    foot.setAttribute("data-ar", arNum(pg));
    var parts = head.children;
    if (parts.length < 2 || parts[0].dataset.ar) return;
    parts[0].dataset.ar = "1";
    parts[0].dir = parts[1].dir = "rtl";
    var text = parts[1].textContent, nums = text.match(/\d+/g) || [], part = (text.match(/[¼½¾]/) || [""])[0];
    if (nums.length) parts[1].textContent = "الجزء " + arNum(nums[0]) + (nums[1] ? "، " + part + " الحزب " + arNum(nums[1]) : "");
    parts[0].style.visibility = "hidden";
    getPage(pg).then(function (data) {
      parts[0].textContent = "سورة " + data.surahs[0].name_arabic;
      parts[0].style.visibility = "";
    }).catch(function () { parts[0].style.visibility = ""; });
  }
  function extras() {
    var book = document.getElementById("ms-book"), foot = document.getElementById("ms-foot"), head = document.getElementById("ms-head");
    if (!book || !foot || !head || book.dataset.q4) return;
    book.dataset.q4 = "1";
    new MutationObserver(arabic).observe(foot, { childList: true });
    new MutationObserver(arabic).observe(head, { childList: true });
    new MutationObserver(function () { whiten(book); }).observe(book, { attributes: true, attributeFilter: ["style"] });
    whiten(book);
    arabic();
  }
  new MutationObserver(extras).observe(document.body, { childList: true });

  // крупные арабские подписи
  css.textContent += "#ms-head{font-size:26px!important;line-height:1.5;white-space:nowrap;font-family:'MadaniMushaf1440',serif;padding-left:14px!important;padding-right:14px!important}" +
    "#ms-head span{font-family:'MadaniMushaf1440',serif}#ms-foot::after{font-size:30px!important;line-height:1.2}";

  // Коран не поворачивается по наклону телефона (только системный автоповорот)
  var so = window.screen && window.screen.orientation;
  if (so && so.lock) {
    var realLock = so.lock.bind(so);
    try {
      Object.defineProperty(so, "lock", { configurable: true, value: function (mode) {
        return document.getElementById("qa-root") ? Promise.resolve() : realLock(mode);
      } });
    } catch (e) {}
  }

  new MutationObserver(attach).observe(document.body, { childList: true });
})();
