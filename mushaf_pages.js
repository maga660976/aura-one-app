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
    ".q4-row span.q4-end::before,.q4-row span.q4-end::after{content:'';position:absolute;left:50%;margin-left:-2.5px;width:5px;height:5px;border-radius:50%;background:#e91e78}" +
    ".q4-row span.q4-end::before{top:calc(50% - .68em)}.q4-row span.q4-end::after{top:calc(50% + .58em)}" +
    ".q4-head{margin:2px 0;align-self:center;width:100%;border:1px solid #222;box-sizing:border-box;display:flex;justify-content:center;align-items:center}" +
    ".q4-head span{background:#fffdf4;color:#111;border:2px solid #222;border-radius:14px;width:52%;height:82%;justify-content:center;overflow:hidden}";
  document.head.appendChild(css);

  // цветной узор рамки суры
  var art = "";
  for (var x = 20; x < 420; x += 40) {
    art += "<g fill='none' stroke='#fff' stroke-width='2.5'><path d='M" + (x - 20) + " 30C" + (x - 14) + " 2 " + (x + 18) + " 6 " + x + " 22M" + (x - 20) + " 30C" + (x - 14) + " 58 " + (x + 18) + " 54 " + x + " 38'/></g>" +
      "<circle cx='" + x + "' cy='30' r='7' fill='#fff' stroke='#c2185b' stroke-width='2'/><circle cx='" + x + "' cy='30' r='3' fill='#e91e63'/>";
  }
  var FRAME = "url(\"data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 60' preserveAspectRatio='none'><rect width='400' height='60' fill='#29b6e8'/>" + art + "</svg>") + "\")";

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
          if (w.type === "end") s.className = "q4-end";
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
    var size = Math.min(100 * (w - 14) / max, height / rows.length * 0.68);
    box.style.fontSize = size + "px";
    var page = Number(box.dataset.pg);
    rows.forEach(function (r, i) {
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
        m.addedNodes.forEach(function (n) { if (n.id === "ms-peek") makeBox(n, Number(n.dataset.pg)); });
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

  new MutationObserver(attach).observe(document.body, { childList: true });
})();
