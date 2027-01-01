/* AURA ONE — Islamic Center (qibla.js, полная версия) */
(function () {
  "use strict";
  var BUKHARI_MAX = 7563;
  var active = 0, seq = 0, visHandler = null;
  var num = 1, cache = {}, count = 0, target = 33, dhikr = 0;

  var $ = function (id) { return document.getElementById(id); };
  function normLang(l) {
    var s = "";
    try { s = localStorage.getItem("aura_lang") || localStorage.getItem("lang") || ""; } catch (e) {}
    s = String(l || window.curLang || window.currentLang || window.lang || s || document.documentElement.lang || "ru").toLowerCase().slice(0, 2);
    return (s === "en" || s === "ar") ? s : "ru";
  }
  function tr(ru, en, ar) { var l = normLang(); return l === "ru" ? ru : l === "en" ? en : ar; }
  function mk(tag, css, parent, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function button(parent, text, css, cls) {
    var b = mk("button", css, parent, text);
    b.type = "button";
    if (cls) b.className = cls;
    return b;
  }
  function getJson(url, ms) {
    var c = window.AbortController ? new AbortController() : null;
    var t = c && setTimeout(function () { c.abort(); }, ms || 12000);
    return fetch(url, c ? { signal: c.signal } : {})
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .finally(function () { clearTimeout(t); });
  }
  function stopCompass() { if (window.AuraCompass) window.AuraCompass.stop(); }

  /* ---------- Главный экран ---------- */
  var ICONS = ["🕌", "🧭", "📖", "📅", "💰", "🤲", "✨", "📿", "💌"];
  var UI = {
    ru: { t: "Исламский центр", back: "⬅ Все 9 разделов", tiles: ["Время намаза", "Живая Кибла", "Коран (Мусхаф)", "Календарь Хиджры", "Расчёт Закята", "Азкары", "99 Имён Аллаха", "Хадисы и Тасбих", "Открытки"],
      gps: "📍 Моё местоположение (GPS)", city: "Город (Мекка, Каир, Махачкала)...", find: "Найти", zk: ["Наличные и деньги на счетах", "Стоимость золота и серебра", "Стоимость товаров для торговли", "Долги (вычитаются)", "Текущий порог Нисаба"], calc: "Рассчитать Закят (2.5%)" },
    en: { t: "Islamic Center", back: "⬅ All 9 Sections", tiles: ["Prayer Times", "Live Qibla", "Holy Quran", "Hijri Calendar", "Zakat 2.5%", "Azkar", "99 Names", "Hadith & Tasbih", "Eid Cards"],
      gps: "📍 Auto-Detect Location (GPS)", city: "City (Mecca, Cairo, Riyadh)...", find: "Show", zk: ["Cash & Bank Savings", "Gold & Silver Value", "Business Goods Value", "Debts to Subtract", "Current Nisab Threshold"], calc: "Calculate Zakat (2.5%)" },
    ar: { t: "المركز الإسلامي", back: "كل الأقسام (9) ➡", tiles: ["مواقيت الصلاة", "بوصلة القبلة", "المصحف الشريف", "التقويم الهجري", "حاسبة الزكاة", "حصن المسلم", "أسماء الله الحسنى", "أحاديث ومسبحة", "بطاقات تهنئة"],
      gps: "📍 تحديد موقعي تلقائياً (GPS)", city: "المدينة (مكة، القاهرة، الرياض)...", find: "عرض", zk: ["النقد والمدخرات البنكية", "قيمة الذهب والفضة", "عروض التجارة والبضائع", "الديون المستحقة عليك", "نصاب الزكاة الحالي"], calc: "احسب الزكاة (2.5%)" }
  };

  window.renderQibla = function (lang) {
    var l = normLang(lang), L = UI[l], keep = $("isl-grid") ? active : 0, my = ++seq;
    active = 0;
    stopCompass();
    if (!visHandler) {
      visHandler = function () { if (document.hidden) stopCompass(); else if (active === 2) window.startLiveCompass(); };
      document.addEventListener("visibilitychange", visHandler);
    }
    var wrap = document.createElement("div");
    wrap.dir = l === "ar" ? "rtl" : "ltr";
    mk("h2", "margin:0 0 14px;font-size:22px;", wrap, "🕌 " + L.t);
    var grid = mk("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:10px;", wrap);
    grid.id = "isl-grid";
    L.tiles.forEach(function (name, i) {
      var t = mk("div", "background:#0f172a;border:1px solid #334155;border-radius:14px;padding:14px 6px;text-align:center;cursor:pointer;aspect-ratio:1;box-sizing:border-box;", grid);
      t.setAttribute("onclick", "openIslCard(" + (i + 1) + ")");
      mk("div", "font-size:28px;margin-bottom:6px;", t, ICONS[i]);
      mk("div", "font-size:14px;font-weight:700;color:#f8fafc;line-height:1.25;", t, name);
    });
    var back = button(wrap, L.back, "display:none;background:#334155;color:#fff;margin-bottom:14px;padding:10px;font-size:16px;", "cbtn");
    back.id = "isl-back-btn";
    back.setAttribute("onclick", "backIslGrid()");
    var c = [];
    for (var i = 1; i <= 9; i++) { c[i] = mk("div", "display:none;", wrap); c[i].id = "isl-" + i; }

    var gps = button(c[1], L.gps, "background:#22c55e;margin-bottom:10px;", "cbtn");
    gps.setAttribute("onclick", "loadPrayerGPS()");
    var row = mk("div", "display:flex;gap:8px;", c[1]);
    var city = mk("input", "margin:0;", row);
    city.id = "isl-city"; city.className = "inp"; city.setAttribute("placeholder", L.city);
    city.setAttribute("onkeydown", "if(event.key==='Enter'){event.preventDefault();loadPrayerCity()}");
    button(row, L.find, "width:auto;padding:0 16px;", "cbtn").setAttribute("onclick", "loadPrayerCity()");
    var ms = mk("select", "margin-top:8px;", c[1]);
    ms.className = "inp"; ms.id = "isl-method";
    ms.setAttribute("onchange", "setPrayerMethod(this.value)");
    ms.setAttribute("aria-label", tr("Метод расчёта", "Calculation method", "طريقة الحساب"));
    METHODS.forEach(function (m) {
      var o = mk("option", "", ms, tr("Расчёт: ", "Method: ", "الحساب: ") + m[l === "ru" ? 1 : l === "en" ? 2 : 3]);
      o.value = m[0];
      if (m[0] === method()) o.setAttribute("selected", "selected");
    });
    var res = mk("div", "display:block;margin-top:12px;", c[1]);
    res.id = "isl-p-res"; res.className = "resbox";

    c[2].style.textAlign = "center";
    if (window.AuraCompass) c[2].innerHTML = window.AuraCompass.html(l);

    [["hijri-box", 4, ""], ["azkar-box", 6, "max-height:460px;overflow-y:auto;"], ["names-box", 7, "max-height:520px;overflow-y:auto;"]].forEach(function (b) {
      var box = mk("div", "display:block;margin-top:0;" + b[2], c[b[1]]);
      box.id = b[0]; box.className = "resbox";
    });

    ["zk-c", "zk-g", "zk-t", "zk-d", "zk-n"].forEach(function (id, k) {
      var inp = mk("input", "", c[5]);
      inp.id = id; inp.className = "inp";
      inp.setAttribute("inputmode", "decimal");
      inp.setAttribute("placeholder", L.zk[k]);
    });
    button(c[5], L.calc, "", "cbtn").setAttribute("onclick", "calcZakat()");
    var zr = mk("div", "", c[5]);
    zr.id = "zk-res"; zr.className = "resbox";

    setTimeout(function () { if (my === seq && window.fetch) loadNasheed(); }, 1200);
    if (keep) setTimeout(function () { if (my === seq) window.openIslCard(keep); }, 30);
    return wrap.outerHTML;
  };

  function hideCards() {
    stopCompass();
    pauseNasheed();
    for (var i = 1; i <= 9; i++) {
      var c = $("isl-" + i);
      if (!c) continue;
      if (i === 8) c.style.cssText = "display:none;"; else c.style.display = "none";
    }
  }
  function mount(box, result) {
    if (result instanceof Node) box.replaceChildren(result);
    else if (typeof result === "string" && result.trim()) box.innerHTML = result;
  }
  function notReady(box) {
    if (box && !box.children.length && !box.textContent.trim())
      box.textContent = tr("Этот раздел пока не подключён.", "This section is not connected yet.", "هذا القسم غير متوفر بعد.");
  }
  /* Нашид «99 имён Аллаха»: запись загружается заранее целиком и играет из памяти без пауз.
     Если в репозитории есть файл asma.mp3, берётся он, иначе копии на archive.org. */
  var NASHEED = ["asma.mp3"].concat(["AsmaUlHusna99NamDownloadFromYTPak.com", "AsmaUlHusna99NamesofALLAH_201808"].map(function (id) {
    return "https://archive.org/download/" + id + "/Asma-ul-Husna-99Nam-Download-From-YTPak.com.mp3";
  }));
  var audioJob = null, audioPct = 0;
  async function download(url) {
    var r = await fetch(url);
    if (!r.ok || /text\/html/.test(r.headers.get("content-type") || "")) throw new Error("bad");
    var total = Number(r.headers.get("content-length")) || 3200000, got = 0, chunks = [];
    if (r.body && r.body.getReader) {
      var rd = r.body.getReader();
      for (;;) {
        var x = await rd.read();
        if (x.done) break;
        chunks.push(x.value); got += x.value.length;
        audioPct = Math.min(99, Math.round(got / total * 100));
      }
    } else chunks.push(await r.arrayBuffer());
    var blob = new Blob(chunks, { type: "audio/mpeg" });
    if (blob.size < 100000) throw new Error("too small");
    return blob;
  }
  function loadNasheed() {
    if (audioJob) return audioJob;
    audioJob = (async function () {
      var store = null, blob = null;
      try { store = await caches.open("aura-audio"); var hit = await store.match("nasheed"); if (hit) blob = await hit.blob(); } catch (e) {}
      for (var i = 0; !blob && i < NASHEED.length; i++) {
        try { blob = await download(NASHEED[i]); } catch (e) {}
        if (blob && store) try { await store.put("nasheed", new Response(blob, { headers: { "content-type": "audio/mpeg" } })); } catch (e) {}
      }
      if (!blob) { audioJob = null; return null; }
      return URL.createObjectURL(blob);
    })();
    return audioJob;
  }
  function pauseNasheed() { var a = $("asma-audio"); if (a) a.pause(); }
  function mountNasheed(card) {
    if ($("asma-bar")) return;
    var bar = mk("div", "border:1px solid #f59e0b;border-radius:14px;padding:12px;margin-bottom:12px;text-align:center;background:#0f172a;");
    bar.id = "asma-bar";
    mk("div", "font-size:17px;font-weight:800;color:#f59e0b;margin-bottom:8px;", bar, tr("🎵 Нашид: 99 имён Аллаха", "🎵 Nasheed: 99 Names of Allah", "🎵 أنشودة أسماء الله الحسنى"));
    var status = mk("div", "padding:10px;font-weight:800;", bar);
    status.id = "asma-status";
    var a = mk("audio", "width:100%;display:none;", bar);
    a.id = "asma-audio"; a.controls = true; a.preload = "auto";
    card.insertBefore(bar, card.firstChild);
    var timer = setInterval(function () {
      status.textContent = tr("⏳ Загрузка записи… ", "⏳ Loading… ", "⏳ جاري التحميل… ") + audioPct + "%";
    }, 200);
    loadNasheed().then(function (url) {
      clearInterval(timer);
      a.style.display = "block";
      if (url) { a.src = url; status.textContent = tr("✅ Готово — нажмите ▶", "✅ Ready — press ▶", "✅ جاهز — اضغط ▶"); return; }
      a.src = NASHEED[1];
      status.textContent = tr("Не удалось загрузить заранее. Нажмите ▶ — запись пойдёт из интернета и может прерываться.", "Could not preload. Press ▶ to stream; it may pause.", "تعذر التحميل المسبق. اضغط ▶ للتشغيل من الإنترنت.");
    });
  }

  window.openIslCard = function (n) {
    var grid = $("isl-grid"), card = $("isl-" + n), back = $("isl-back-btn"), l = normLang();
    if (!grid || !card) return;
    hideCards();
    active = n;
    grid.style.display = "none";
    if (back) back.style.display = "block";
    card.style.display = "block";
    try {
      if (n === 1) loadSaved();
      if (n === 2) { if (window.AuraCompass) window.startLiveCompass(); else notReady(card); }
      if (n === 3) { if (window.initMushafUI) window.initMushafUI(l); else notReady(card); }
      if (n === 4) window.renderHijriCal(l);
      if (n === 6) { if (window.renderAzkar) window.renderAzkar(l); notReady($("azkar-box")); }
      if (n === 7) { if (window.renderNames99) window.renderNames99(l); notReady($("names-box")); mountNasheed(card); }
      if (n === 8) renderHadith();
      if (n === 9) { if (window.renderEidCards) mount(card, window.renderEidCards(l)); else notReady(card); }
    } catch (e) {
      console.error(e);
      card.textContent = tr("Ошибка раздела: ", "Section error: ", "خطأ: ") + e.message;
    }
    window.scrollTo(0, 0);
  };
  window.backIslGrid = function () {
    hideCards();
    active = 0;
    if ($("isl-grid")) $("isl-grid").style.display = "grid";
    if ($("isl-back-btn")) $("isl-back-btn").style.display = "none";
  };
  window.cleanupQibla = function () {
    seq++; active = 0; stopCompass(); pauseNasheed();
    if (visHandler) { document.removeEventListener("visibilitychange", visHandler); visHandler = null; }
  };
  window.startLiveCompass = function () { if (window.AuraCompass) window.AuraCompass.start(); };

  /* ---------- Намаз ---------- */
  var API = "https://api.aladhan.com/v1/";
  function bearing(lat, lon) {
    var r = Math.PI / 180, a = 21.4225 * r, b = lat * r, d = (39.8262 - lon) * r;
    return Math.round((Math.atan2(Math.sin(d) * Math.cos(a), Math.cos(b) * Math.sin(a) - Math.sin(b) * Math.cos(a) * Math.cos(d)) / r + 360) % 360);
  }
  function showBearing(lat, lon) { if ($("qibla-deg")) $("qibla-deg").textContent = "🕋 " + bearing(lat, lon) + "°"; }

  /* Муфтият России — метод 14 в Aladhan */
  var METHODS = [[4, "Умм аль-Кура (Мекка)", "Umm al-Qura (Makkah)", "أم القرى"], [5, "Египет", "Egypt", "الهيئة المصرية"], [3, "Всемирная исламская лига", "Muslim World League", "رابطة العالم الإسلامي"], [14, "Россия", "Russia", "روسيا"], [13, "Турция", "Turkey", "تركيا"], [2, "Северная Америка (ISNA)", "North America (ISNA)", "أمريكا الشمالية"], [1, "Карачи", "Karachi", "كراتشي"]];
  var tick = null;
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function stored(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function method() { var m = stored("aura_method"); return METHODS.some(function (x) { return x[0] === m; }) ? m : 4; }
  function loadSaved() {
    var p = stored("aura_place");
    if (p && p.lat !== undefined) showPrayers(API + "timings?latitude=" + p.lat + "&longitude=" + p.lon + "&method=" + method(), p.label);
    else window.loadPrayerCity(p && p.city);
  }
  window.setPrayerMethod = function (v) { store("aura_method", Number(v)); loadSaved(); };
  function countdown(line, t, zone, names) {
    clearInterval(tick);
    function paint() {
      if (!line.isConnected) { clearInterval(tick); return; }
      var parts;
      try { parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":"); }
      catch (e) { line.textContent = ""; return; }
      var now = parts[0] * 60 + Number(parts[1]);
      var list = [["Fajr", 0], ["Dhuhr", 2], ["Asr", 3], ["Maghrib", 4], ["Isha", 5]].map(function (x) {
        var h = t[x[0]].split(":");
        return { name: names[x[1]], at: h[0] * 60 + parseInt(h[1], 10) };
      });
      var next = list.find(function (x) { return x.at > now; }), tomorrow = !next;
      if (tomorrow) next = list[0];
      var left = next.at - now + (tomorrow ? 1440 : 0);
      line.textContent = tr("До намаза «" + next.name + "»: ", "Until " + next.name + ": ", "المتبقي على " + next.name + ": ") +
        (tomorrow ? "≈ " : "") + Math.floor(left / 60) + tr(" ч ", " h ", " س ") + (left % 60) + tr(" мин", " min", " د");
    }
    paint();
    tick = setInterval(paint, 15000);
  }

  async function showPrayers(url, label, place) {
    var box = $("isl-p-res");
    if (!box) return;
    box.textContent = "⏳...";
    try {
      var d = (await getJson(url)).data, t = d.timings, h = d.date.hijri, l = normLang();
      if (!box.isConnected) return;
      if (d.meta) showBearing(Number(d.meta.latitude), Number(d.meta.longitude));
      if (place) store("aura_place", place);
      box.replaceChildren();
      mk("div", "color:#f59e0b;font-weight:800;margin-bottom:6px;", box, "📅 " + h.day + " " + (l === "ar" ? h.month.ar : h.month.en) + " " + h.year + tr(" г. х.", " AH", " هـ"));
      mk("div", "color:#38bdf8;margin-bottom:10px;", box, "📍 " + label);
      var names = tr(["Фаджр", "Восход", "Зухр", "Аср", "Магриб", "Иша"], ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"], ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"]);
      countdown(mk("div", "font-size:18px;font-weight:800;color:#22c55e;margin-bottom:8px;", box), t, d.meta && d.meta.timezone, names);
      var icons = ["🌅", "☀️", "🕛", "🌤️", "🌇", "🌙"];
      ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].forEach(function (k, i) {
        var row = mk("div", "display:flex;justify-content:space-between;padding:6px 0;", box);
        mk("span", "", row, icons[i] + " " + names[i]);
        mk("b", "", row, t[k]);
      });
    } catch (e) {
      box.textContent = tr("Не удалось получить время. Проверьте город и интернет.", "Could not load times. Check the city and connection.", "تعذر التحميل. تحقق من المدينة والاتصال.");
    }
  }
  window.loadPrayerCity = function (def) {
    var c = (typeof def === "string" && def) || ($("isl-city") && $("isl-city").value.trim()) || "Mecca";
    showPrayers(API + "timingsByAddress?address=" + encodeURIComponent(c) + "&method=" + method(), c, { city: c });
  };
  window.loadPrayerGPS = function () {
    var box = $("isl-p-res");
    if (!box) return;
    if (!navigator.geolocation) { box.textContent = tr("GPS недоступен", "GPS unavailable", "نظام الموقع غير متاح"); return; }
    box.textContent = tr("📡 Определение местоположения...", "📡 Detecting location...", "📡 جاري تحديد الموقع...");
    navigator.geolocation.getCurrentPosition(async function (p) {
      var lat = p.coords.latitude, lon = p.coords.longitude, label = "GPS (" + lat.toFixed(4) + ", " + lon.toFixed(4) + ")";
      showBearing(lat, lon);
      try {
        var g = await getJson("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + lat + "&longitude=" + lon + "&localityLanguage=" + normLang(), 6000);
        var name = g.locality || g.city;
        if (name) {
          label = name + (g.countryName ? ", " + g.countryName : "");
          if ($("isl-city")) $("isl-city").value = name;
        }
      } catch (e) {}
      showPrayers(API + "timings?latitude=" + lat + "&longitude=" + lon + "&method=" + method(), label, { lat: lat, lon: lon, label: label });
    }, function () {
      box.textContent = tr("Нет доступа к GPS. Разрешите доступ или введите город.", "No GPS access. Allow it or enter a city.", "لا يمكن الوصول إلى الموقع. أدخل المدينة.");
    }, { enableHighAccuracy: true, timeout: 10000 });
  };

  /* ---------- Календарь Хиджры (расчёт Умм аль-Кура) ---------- */
  var MONTHS = {
    ru: ["Мухаррам", "Сафар", "Раби аль-авваль", "Раби ас-сани", "Джумада аль-уля", "Джумада ас-сани", "Раджаб", "Шаабан", "Рамадан", "Шавваль", "Зуль-каада", "Зуль-хиджа"],
    en: ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah"],
    ar: ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"]
  };
  var EVENTS = [
    [1, 1, "🌙", "Исламский Новый год", "Islamic New Year", "رأس السنة الهجرية"],
    [1, 10, "🕌", "День Ашура", "Day of Ashura", "يوم عاشوراء"],
    [3, 12, "✨", "Мавлид ан-Наби", "Mawlid an-Nabi", "المولد النبوي الشريف"],
    [7, 27, "🌠", "Ночь Исра и Мирадж", "Al-Isra wal-Mi'raj", "ليلة الإسراء والمعراج"],
    [8, 15, "🤲", "Ночь Бараат", "Laylat al-Bara'at", "ليلة النصف من شعبان"],
    [9, 1, "🌙", "Начало Рамадана", "Start of Ramadan", "بداية شهر رمضان"],
    [9, 27, "⭐", "Ляйлятуль-Кадр (предположительно)", "Laylat al-Qadr (expected)", "ليلة القدر (تحرياً)"],
    [10, 1, "🎉", "Ураза-байрам", "Eid al-Fitr", "عيد الفطر المبارك"],
    [12, 9, "⛰️", "День Арафа", "Day of Arafah", "يوم عرفة"],
    [12, 10, "🕋", "Курбан-байрам", "Eid al-Adha", "عيد الأضحى المبارك"]
  ];
  window.renderHijriCal = function (lang) {
    var box = $("hijri-box");
    if (!box) return;
    var l = normLang(lang), loc = l === "ru" ? "ru-RU" : l === "ar" ? "ar-EG" : "en-GB";
    var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" });
    var long = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" });
    function hijri(date) {
      var o = {};
      parts.formatToParts(date).forEach(function (p) { if (p.type !== "literal") o[p.type] = parseInt(p.value, 10); });
      return o;
    }
    var now = new Date(); now.setHours(12, 0, 0, 0);
    var days = [];
    for (var i = -385; i <= 400; i++) {
      var d = new Date(now); d.setDate(d.getDate() + i);
      var h = hijri(d);
      days.push({ d: d, m: h.month, day: h.day, y: h.year });
    }
    var today = hijri(now), era = l === "ru" ? " г. х." : l === "en" ? " AH" : " هـ";
    box.replaceChildren();
    mk("div", "font-size:18px;font-weight:800;color:#f59e0b;", box, "🌙 " + today.day + " " + MONTHS[l][today.month - 1] + " " + today.year + era);
    mk("div", "font-size:14px;color:#94a3b8;margin-bottom:12px;", box, "📅 " + long.format(now));
    function hadiths(parent, key) {
      var d = window.AuraHadith && window.AuraHadith(key);
      if (!d) return;
      var det = mk("details", "margin-top:8px;", parent);
      mk("summary", "cursor:pointer;color:#f59e0b;font-weight:800;padding:8px 0;", det, tr("📖 Хадисы", "📖 Hadith", "📖 الأحاديث"));
      if (d.note && l === "ru") mk("div", "font-size:14px;color:#94a3b8;line-height:1.45;margin:4px 0;", det, d.note);
      d.list.forEach(function (h) {
        var x = mk("div", "border:1px solid #334155;border-radius:12px;padding:12px;margin-top:8px;background:#0f172a;", det);
        mk("div", "font-family:'MadaniMushaf1440',serif;font-size:23px;line-height:2;color:#fde047;text-align:right;", x, h[0]).dir = "rtl";
        if (l === "ru") mk("div", "font-size:17px;line-height:1.55;margin-top:8px;text-align:left;", x, h[1]);
        mk("div", "font-size:13px;color:#94a3b8;margin-top:8px;", x, "📚 " + h[2]);
      });
    }
    function block(title, sub, hl, key) {
      var b = mk("div", "padding:10px;border-bottom:1px solid #334155;" + (hl ? "background:#1e3a5f;border-radius:10px;" : ""), box);
      mk("div", "font-weight:800;font-size:16px;color:#f8fafc;line-height:1.35;", b, title);
      mk("div", "font-size:14px;color:#22c55e;margin-top:4px;line-height:1.4;", b, sub);
      hadiths(b, key);
    }
    mk("h3", "margin:12px 0 4px;color:#38bdf8;", box, tr("Месяцы ", "Months of ", "أشهر ") + today.year + era);
    MONTHS[l].forEach(function (name, i) {
      var list = days.filter(function (x) { return x.y === today.year && x.m === i + 1; });
      if (list.length) block((i + 1) + ". " + name + " — " + list.length + tr(" дн.", " days", " يوماً"), long.format(list[0].d) + " — " + long.format(list[list.length - 1].d), today.month === i + 1, i + 1);
    });
    mk("h3", "margin:16px 0 4px;color:#38bdf8;", box, tr("Ближайшие даты", "Upcoming dates", "المناسبات القادمة"));
    EVENTS.map(function (e) {
      return { e: e, x: days.find(function (x) { return x.d >= now && x.m === e[0] && x.day === e[1]; }) };
    }).filter(function (o) { return o.x; }).sort(function (a, b) { return a.x.d - b.x.d; }).forEach(function (o) {
      var e = o.e;
      block(e[2] + " " + e[l === "ru" ? 3 : l === "en" ? 4 : 5], e[1] + " " + MONTHS[l][e[0] - 1] + " " + o.x.y + era + " · " + long.format(o.x.d), false, e[0] + "-" + e[1]);
    });
    mk("div", "font-size:13px;color:#94a3b8;margin-top:10px;", box, tr("Даты расчётные и могут отличаться на 1–2 дня по наблюдению луны.", "Calculated dates; moon sighting may differ by 1–2 days.", "التواريخ حسابية وقد تختلف بيوم أو يومين حسب رؤية الهلال."));
  };

  /* ---------- Закят ---------- */
  window.calcZakat = function () {
    var out = $("zk-res");
    if (!out) return;
    var v = ["zk-c", "zk-g", "zk-t", "zk-d", "zk-n"].map(function (id) { return parseFloat(String($(id).value).replace(/\s/g, "").replace(",", ".")) || 0; });
    var net = Math.max(0, v[0] + v[1] + v[2] - v[3]);
    out.style.display = "block";
    out.replaceChildren();
    mk("div", "", out, tr("Чистое облагаемое имущество: ", "Net zakatable wealth: ", "صافي المال الخاضع للزكاة: ") + net.toFixed(2));
    var msg = v[4] > 0 && net < v[4]
      ? tr("Ниже порога Нисаба — Закят не обязателен.", "Below Nisab — Zakat is not obligatory.", "المبلغ أقل من النصاب — لا تجب فيه الزكاة.")
      : tr("Закят к выплате (2.5%): ", "Zakat due (2.5%): ", "مقدار الزكاة (2.5%): ") + (net * 0.025).toFixed(2);
    mk("div", "margin-top:6px;font-size:18px;font-weight:800;color:#22c55e;", out, msg);
    if (!v[4]) mk("div", "margin-top:6px;color:#94a3b8;", out, tr("Введите нисаб, чтобы проверить, обязателен ли закят.", "Enter the Nisab to check whether Zakat is due.", "أدخل النصاب للتحقق من وجوب الزكاة."));
  };

  /* ---------- Хадисы и Тасбих ---------- */
  var DHIKR = ["سُبْحَانَ اللَّهِ (SubhanAllah)", "الْحَمْدُ لِلَّهِ (Alhamdulillah)", "اللَّهُ أَكْبَرُ (Allahu Akbar)", "أَسْتَغْفِرُ اللَّهَ (Astaghfirullah)", "لَا إِلَٰهَ إِلَّا اللَّهُ (La ilaha illallah)"];
  async function hadith(n) {
    if (cache[n]) return cache[n];
    var base = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/";
    var r = await Promise.all(["ara", "rus", "eng"].map(function (p) {
      return getJson(base + p + "-bukhari/" + n + ".json", 10000).then(function (j) { return j.hadiths[0].text || ""; }).catch(function () { return ""; });
    }));
    if (!r[0] && !r[1] && !r[2]) return null;
    var o = { ar: r[0], ru: r[1], en: r[2] };
    if (r[0] && r[1] && r[2]) cache[n] = o;
    return o;
  }
  async function renderHadith() {
    var c = $("isl-8");
    if (!c) return;
    var l = normLang();
    c.style.cssText = "display:block;position:fixed;inset:0;z-index:9999;background:#090d16;overflow-y:auto;padding:14px 12px 28px;text-align:center;box-sizing:border-box;color:#f8fafc;";
    c.replaceChildren();
    var btn = "padding:13px;border-radius:12px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:17px;font-weight:800;cursor:pointer;";
    var field = "padding:11px;border-radius:10px;background:#1e293b;color:#fff;border:1px solid #475569;font-size:17px;min-width:0;";
    var w = mk("div", "max-width:680px;margin:0 auto;", c);
    button(w, tr("⬅ Назад в Исламский центр", "⬅ Back to Islamic Center", "العودة إلى المركز الإسلامي ➡"), btn + "width:100%;").onclick = window.backIslGrid;
    mk("div", "font-size:21px;font-weight:900;color:#38bdf8;margin:12px 0;", w, tr("📿 Сахих аль-Бухари", "📿 Sahih al-Bukhari", "📿 صحيح البخاري") + " (" + num + " / " + BUKHARI_MAX + ")");
    var row = mk("div", "display:flex;gap:8px;margin-bottom:12px;", w);
    var inp = mk("input", field + "flex:1;text-align:center;", row);
    inp.type = "number"; inp.value = num;
    inp.onkeydown = function (e) { if (e.key === "Enter") window.jumpBukhari(inp.value); };
    button(row, tr("Открыть", "Open", "عرض"), btn).onclick = function () { window.jumpBukhari(inp.value); };
    var card = mk("div", "border:2px solid #f59e0b;border-radius:18px;padding:16px;margin-bottom:12px;background:#0f172a;", w, "⏳");
    var nav = mk("div", "display:flex;gap:10px;margin-bottom:16px;", w);
    button(nav, tr("⬅ Пред.", "⬅ Prev", "السابق ➡"), btn + "flex:1;").onclick = function () { window.stepHadith(-1); };
    button(nav, tr("След. ➡", "Next ➡", "⬅ التالي"), btn + "flex:1;").onclick = function () { window.stepHadith(1); };

    var controls = mk("div", "display:flex;gap:8px;", w);
    var sel = mk("select", field + "flex:1;", controls);
    DHIKR.forEach(function (t, i) { sel.add(new Option(t, i, false, i === dhikr)); });
    var goal = mk("select", field + "color:#f59e0b;", controls);
    [33, 99, 100, 0].forEach(function (v) { goal.add(new Option(v || "∞", v, false, v === target)); });
    var num_ = mk("div", "font-size:56px;font-weight:900;margin:8px 0;", w);
    function paint() {
      num_.textContent = count + (target ? " / " + target : "");
      num_.style.color = target && count >= target ? "#22c55e" : "#38bdf8";
    }
    sel.onchange = function () { dhikr = Number(sel.value); count = 0; paint(); };
    goal.onchange = function () { target = Number(goal.value); paint(); };
    button(w, "📿 +1", btn + "width:100%;height:90px;font-size:28px;background:#16a34a;margin-bottom:10px;").onclick = function () {
      count++; paint();
      if (navigator.vibrate) navigator.vibrate(count === target ? 120 : 25);
    };
    button(w, tr("Сбросить", "Reset", "تصفير"), btn + "width:100%;").onclick = function () { count = 0; paint(); };
    paint();

    var wanted = num, item = await hadith(wanted);
    if (!card.isConnected || wanted !== num) return;
    card.textContent = "";
    if (!item) { card.textContent = tr("Не удалось загрузить хадис. Проверьте интернет или откройте другой номер.", "Failed to load. Check the connection or try another number.", "تعذر التحميل. تحقق من الاتصال."); return; }
    if (item.ar) mk("div", "font-family:'MadaniMushaf1440',serif;font-size:30px;line-height:2;color:#fde047;text-align:right;", card, item.ar).dir = "rtl";
    if (l !== "ar") {
      var text = item[l] || item.en || tr("Перевода для этого номера нет в базе.", "No translation for this number.", "");
      mk("div", "font-size:20px;line-height:1.6;margin-top:14px;text-align:left;", card, text);
    }
    mk("div", "font-size:15px;color:#94a3b8;margin-top:12px;", card, tr("📚 Сахих аль-Бухари, № ", "📚 Sahih al-Bukhari #", "📚 صحيح البخاري - حديث ") + wanted);
  }
  window.jumpBukhari = function (v) { num = Math.max(1, Math.min(BUKHARI_MAX, parseInt(v, 10) || 1)); renderHadith(); };
  window.stepHadith = function (d) { num = ((num - 1 + d + BUKHARI_MAX) % BUKHARI_MAX) + 1; renderHadith(); };

  /* ---------- Стили, замена ромбиков, смена языка ---------- */
  if (!$("names99-big-css")) {
    var st = mk("style", "", document.head, "#names-box,#names-box div,#names-box span,#names-box p{font-size:19px!important;line-height:1.55!important}#names-box b,#names-box strong{font-size:24px!important;color:#f59e0b!important}");
    st.id = "names99-big-css";
  }
  function clean(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf("\uFFFD") !== -1) n.nodeValue = n.nodeValue.replace(/\uFFFD+/g, "✨");
  }
  clean(document.documentElement);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { m.addedNodes.forEach(function (x) { if (x.nodeType === 1) clean(x); }); });
  }).observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lang], .lang-btn, button");
    if (!b) return;
    var t = (b.getAttribute("data-lang") || b.textContent || "").trim().toUpperCase();
    var next = { RU: "ru", "РУ": "ru", EN: "en", AR: "ar", "عربي": "ar", "العربية": "ar" }[t];
    var grid = $("isl-grid");
    if (!next || !grid) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    try { localStorage.setItem("lang", next); localStorage.setItem("aura_lang", next); } catch (err) {}
    window.lang = window.curLang = next;
    var host = grid.parentElement.parentElement;
    if (host) host.innerHTML = window.renderQibla(next);
  }, true);
})();
