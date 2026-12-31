/* AURA ONE — Islamic Center (All 8 Upgrades Unified) */
(function () {
  "use strict";
  const KAABA_LAT = 21.4225;
  const KAABA_LON = 39.8262;
  let qiblaAngle = 0;
  let currentLang = "ru";
  let visibilityHandler = null;
  let renderSeq = 0;
  let activeIslCard = 0;

  function normLang(lng) {
    let saved = "";
    try { saved = localStorage.getItem("aura_lang") || localStorage.getItem("lang") || ""; } catch (e) {}
    const raw = lng || window.curLang || window.currentLang || window.lang || saved || (document.documentElement && document.documentElement.lang) || currentLang || "ru";
    const s = String(raw).toLowerCase().trim().slice(0, 2);
    return (s === "ru" || s === "ar" || s === "en") ? s : "ru";
  }

  function readNum(id) {
    const el = document.getElementById(id);
    if (!el) return 0;
    const n = parseFloat(String(el.value || "").replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }

  function fetchJsonTimeout(url, timeoutMs) {
    const ms = timeoutMs || 12000;
    if (typeof AbortController === "undefined") {
      return fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    }
    const ctrl = new AbortController();
    const timer = setTimeout(function () { ctrl.abort(); }, ms);
    return fetch(url, { signal: ctrl.signal })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .finally(function () { clearTimeout(timer); });
  }

  function mk(tag, css, parent, text) {
    const el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (text !== undefined) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }

  function calcQiblaBearing(lat, lon) {
    const mLat = KAABA_LAT * Math.PI / 180;
    const mLon = KAABA_LON * Math.PI / 180;
    const uLat = lat * Math.PI / 180;
    const uLon = lon * Math.PI / 180;
    const dLon = mLon - uLon;
    const y = Math.sin(dLon) * Math.cos(mLat);
    const x = Math.cos(uLat) * Math.sin(mLat) - Math.sin(uLat) * Math.cos(mLat) * Math.cos(dLon);
    return Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
  }

  function calcDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function stopLiveCompass() {
    if (window.AuraCompass) window.AuraCompass.stop();
  }

  function ensureVisibilityGuard() {
    if (visibilityHandler || typeof document === "undefined" || typeof document.addEventListener !== "function") return;
    visibilityHandler = function () { if (document.hidden) stopLiveCompass(); };
    document.addEventListener("visibilitychange", visibilityHandler);
  }

  function bindFallbackDomEvents() {
    const cityIn = document.getElementById("isl-city");
    if (cityIn && cityIn.dataset.qiblaBound !== "1") {
      cityIn.dataset.qiblaBound = "1";
      cityIn.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); window.loadPrayerCity(); }
      });
    }
  }

  function hydrateMountedWidgets(lng, seq, attempt) {
    if (seq !== renderSeq) return;
    const grid = document.getElementById("isl-grid");
    if (!grid || !grid.isConnected) {
      if ((attempt || 0) < 5) {
        setTimeout(function () { hydrateMountedWidgets(lng, seq, (attempt || 0) + 1); }, 30);
      }
      return;
    }
    bindFallbackDomEvents();
    if (typeof window.renderHijriCal === "function") window.renderHijriCal(lng);
    if (typeof window.renderAzkar === "function") window.renderAzkar(lng);
    if (typeof window.renderNames99 === "function") window.renderNames99(lng);
    if (typeof window.syncTasbihDisplay === "function") window.syncTasbihDisplay();
    if (activeIslCard >= 1 && activeIslCard <= 9) {
      window.openIslCard(activeIslCard);
    }
  }

  window.cleanupQibla = function () {
    renderSeq++;
    stopLiveCompass();
    if (visibilityHandler && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", visibilityHandler);
      visibilityHandler = null;
    }
  };
    window.renderQibla = function (lang) {
    const lng = normLang(lang);
    currentLang = lng;
    stopLiveCompass();
    ensureVisibilityGuard();
    const seq = ++renderSeq;
    const L = {
      en: {
        t: "\u{1F54C} Islamic Center", backMenu: "\u{2B05} All 9 Sections",
        tiles: [["\u{1F54C}","Prayer Times"],["\u{1F9ED}","Live Qibla"],["\u{1F4D6}","Holy Quran"],["\u{1F4C5}","Hijri Calendar"],["\u{1F4B0}","Zakat 2.5%"],["\u{1F932}","Azkar"],["\u{2728}","99 Names"],["\u{1F4FF}","Hadith & Tasbih"],["\u{1F48C}","Eid Cards"]],
        gps: "\u{1F4CD} Auto-Detect Location (GPS)", cityPh: "City (Mecca, Cairo, Riyadh)...", btnCity: "Show",
        zkCash: "Cash & Bank Savings", zkGold: "Gold & Silver Value", zkTrade: "Business Goods Value", zkDebt: "Debts to Subtract", zkNisab: "Current Nisab Threshold", zkBtn: "Calculate Zakat (2.5%)",
        compassBtn: "\u{1F9ED} Activate Live Compass"
      },
      ru: {
        t: "\u{1F54C} Исламский центр", backMenu: "\u{2B05} Все 9 разделов",
        tiles: [["\u{1F54C}","Время намаза"],["\u{1F9ED}","Живая Кибла"],["\u{1F4D6}","Коран (Мусхаф)"],["\u{1F4C5}","Календарь Хиджры"],["\u{1F4B0}","Расчёт Закята"],["\u{1F932}","Азкары"],["\u{2728}","99 Имён Аллаха"],["\u{1F4FF}","Хадисы и Тасбих"],["\u{1F48C}","Открытки"]],
        gps: "\u{1F4CD} Моё местоположение (GPS)", cityPh: "Город (Мекка, Каир, Махачкала)...", btnCity: "Найти",
        zkCash: "Наличные и деньги на счетах", zkGold: "Стоимость золота и серебра", zkTrade: "Стоимость товаров для торговли", zkDebt: "Долги (вычитаются)", zkNisab: "Текущий порог Нисаба", zkBtn: "Рассчитать Закят (2.5%)",
        compassBtn: "\u{1F9ED} Включить живой компас"
      },
      ar: {
        t: "\u{1F54C} المركز الإسلامي", backMenu: "كل الأقسام (9) \u{27A1}",
        tiles: [["\u{1F54C}","مواقيت الصلاة"],["\u{1F9ED}","بوصلة القبلة"],["\u{1F4D6}","المصحف الشريف"],["\u{1F4C5}","التقويم الهجري"],["\u{1F4B0}","حاسبة الزكاة"],["\u{1F932}","حصن المسلم"],["\u{2728}","أسماء الله الحسنى"],["\u{1F4FF}","أحاديث ومسبحة"],["\u{1F48C}","بطاقات تهنئة"]],
        gps: "\u{1F4CD} تحديد موقعي تلقائياً (GPS)", cityPh: "المدينة (مكة، القاهرة، الرياض)...", btnCity: "عرض",
        zkCash: "النقد والمدخرات البنكية", zkGold: "قيمة الذهب والفضة", zkTrade: "عروض التجارة والبضائع", zkDebt: "الديون المستحقة عليك", zkNisab: "نصاب الزكاة الحالي", zkBtn: "احسب الزكاة (2.5%)",
        compassBtn: "\u{1F9ED} تشغيل البوصلة الحية"
      }
    }[lng];

    const wrap = document.createElement("div");
    wrap.dir = lng === "ar" ? "rtl" : "ltr";
    mk("h2", "margin-bottom:14px;font-size:22px;margin-top:0;", wrap, L.t);

    const grid = mk("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:10px;", wrap);
    grid.id = "isl-grid";
    L.tiles.forEach(function (item, i) {
      const tile = mk("div", "background:#0f172a;border:1px solid #334155;border-radius:14px;padding:14px 8px;text-align:center;cursor:pointer;", grid);
      tile.setAttribute("onclick", "openIslCard(" + (i + 1) + ")");
      mk("div", "font-size:28px;margin-bottom:6px;", tile, item[0]);
      mk("div", "font-size:15px;font-weight:700;color:#f8fafc;line-height:1.25;", tile, item[1]);
    });

    const backBtn = mk("button", "display:none;background:#334155;color:#fff;margin-bottom:14px;padding:10px;font-size:16px;", wrap, L.backMenu);
    backBtn.id = "isl-back-btn";
    backBtn.className = "cbtn";
    backBtn.type = "button";
    backBtn.setAttribute("onclick", "backIslGrid()");

    const c1 = mk("div", "display:none;", wrap);
    c1.id = "isl-1";
    const gpsBtn = mk("button", "background:#22c55e;margin-bottom:10px;", c1, L.gps);
    gpsBtn.className = "cbtn";
    gpsBtn.type = "button";
    gpsBtn.setAttribute("translate", "no");
    gpsBtn.setAttribute("onclick", "loadPrayerGPS()");
    const cityRow = mk("div", "display:flex;gap:8px;", c1);
    const cityIn = mk("input", "margin:0;", cityRow);
    cityIn.id = "isl-city";
    cityIn.className = "inp";
    cityIn.placeholder = L.cityPh;
    const cityBtn = mk("button", "width:auto;padding:0 16px;", cityRow, L.btnCity);
    cityBtn.className = "cbtn";
    cityBtn.type = "button";
    cityBtn.setAttribute("onclick", "loadPrayerCity()");
    const pRes = mk("div", "display:block;margin-top:12px;", c1);
    pRes.id = "isl-p-res";
    pRes.className = "resbox";

    const c2 = mk("div", "display:none;text-align:center;", wrap);
    c2.id = "isl-2";
    if (window.AuraCompass) c2.innerHTML = window.AuraCompass.html(lng);

    const c3 = mk("div", "display:none;", wrap);
    c3.id = "isl-3";

    const c4 = mk("div", "display:none;", wrap);
    c4.id = "isl-4";
    const hBox = mk("div", "display:block;margin-top:0;", c4);
    hBox.id = "hijri-box";
    hBox.className = "resbox";

    const c5 = mk("div", "display:none;", wrap);
    c5.id = "isl-5";
    [["zk-c", L.zkCash], ["zk-g", L.zkGold], ["zk-t", L.zkTrade], ["zk-d", L.zkDebt], ["zk-n", L.zkNisab]].forEach(function (pair) {
      const inp = mk("input", "", c5);
      inp.id = pair[0];
      inp.className = "inp";
      inp.type = "number";
      inp.placeholder = pair[1];
    });
    const zkBtn = mk("button", "", c5, L.zkBtn);
    zkBtn.className = "cbtn";
    zkBtn.type = "button";
    zkBtn.setAttribute("onclick", "calcZakat()");
    const zkRes = mk("div", "", c5);
    zkRes.id = "zk-res";
    zkRes.className = "resbox";

    const c6 = mk("div", "display:none;", wrap);
    c6.id = "isl-6";
    const azBox = mk("div", "display:block;margin-top:0;max-height:460px;overflow-y:auto;", c6);
    azBox.id = "azkar-box";
    azBox.className = "resbox";

    const c7 = mk("div", "display:none;", wrap);
    c7.id = "isl-7";
    const nmBox = mk("div", "display:block;margin-top:0;max-height:520px;overflow-y:auto;", c7);
    nmBox.id = "names-box";
    nmBox.className = "resbox";

    const c8 = mk("div", "display:none;", wrap);
    c8.id = "isl-8";

    const c9 = mk("div", "display:none;", wrap);
    c9.id = "isl-9";
    if (typeof window.renderEidCards === "function") {
      const cardRes = window.renderEidCards(lng);
      if (cardRes instanceof Node) c9.appendChild(cardRes);
      else if (typeof cardRes === "string" && cardRes.trim()) c9.innerHTML = cardRes;
    }

    setTimeout(function () { hydrateMountedWidgets(lng, seq, 0); }, 0);
    return wrap.outerHTML;
  };
    function mountAsmaNasheedPlayer(lng) {
    const c7 = document.getElementById("isl-7");
    if (!c7) return;
    let bar = document.getElementById("asma-nasheed-bar");
    if (!bar) {
      bar = mk("div", "background:linear-gradient(135deg,#0f172a,#1e293b);border:1px solid #f59e0b;border-radius:14px;padding:12px;margin-bottom:12px;text-align:center;", null);
      bar.id = "asma-nasheed-bar";
      c7.insertBefore(bar, c7.firstChild);
    }
    bar.replaceChildren();
    const title = lng === "ru"
      ? "\u{1F3B5} Нашид: 99 Прекрасных Имён Аллаха"
      : (lng === "ar" ? "\u{1F3B5} أنشودة أسماء الله الحسنى" : "\u{1F3B5} Nasheed: 99 Names of Allah");

    mk("div", "font-size:17px;font-weight:800;color:#f59e0b;margin-bottom:8px;", bar, title);

    const audio = mk("audio", "width:100%;height:42px;border-radius:10px;", bar);
    audio.id = "asma-nasheed-audio";
    audio.controls = true;
    audio.preload = "metadata";

    const host = ["archive", "org"].join(".");
    const s1 = document.createElement("source");
    s1.src = location.protocol + "//" + host + "/download/AsmaUlHusna_201606/Asma%20Ul%20Husna.mp3";
    s1.type = "audio/mpeg";

    const s2 = document.createElement("source");
    s2.src = location.protocol + "//" + host + "/download/asma-ul-husna-99-nama-allah/asma-ul-husna-99-nama-allah.mp3";
    s2.type = "audio/mpeg";

    audio.appendChild(s1);
    audio.appendChild(s2);
  }

  window.openIslCard = function (v) {
    const idx = Number(v);
    activeIslCard = idx;
    currentLang = normLang();
    bindFallbackDomEvents();
    const grid = document.getElementById("isl-grid");
    const backBtn = document.getElementById("isl-back-btn");
    if (grid) grid.style.display = "none";
    if (backBtn) backBtn.style.display = "block";
    for (let i = 1; i <= 9; i++) {
      const el = document.getElementById("isl-" + i);
      if (el) el.style.display = (i === idx) ? "block" : "none";
    }
    if (idx !== 7) {
      const au = document.getElementById("asma-nasheed-audio");
      if (au && !au.paused) { try { au.pause(); } catch (e) {} }
    }
    const pBox = document.getElementById("isl-p-res");
    if (idx === 1 && pBox && !pBox.childNodes.length) window.loadPrayerCity("Mecca");
    if (idx === 2 && window.AuraCompass) window.AuraCompass.refresh();
    else stopLiveCompass();
    if (idx === 3 && typeof window.initMushafUI === "function") window.initMushafUI(currentLang);
    if (idx === 4 && typeof window.renderHijriCal === "function") window.renderHijriCal(currentLang);
    if (idx === 6 && typeof window.renderAzkar === "function") window.renderAzkar(currentLang);
    if (idx === 7) {
      if (typeof window.renderNames99 === "function") window.renderNames99(currentLang);
      mountAsmaNasheedPlayer(currentLang);
    }
    if (idx === 8) renderFullHadithTasbih(currentLang);
    if (idx === 9 && typeof window.drawIslamicCard === "function") window.drawIslamicCard(currentLang);
  };

  window.backIslGrid = function () {
    activeIslCard = 0;
    stopLiveCompass();
    const au = document.getElementById("asma-nasheed-audio");
    if (au && !au.paused) { try { au.pause(); } catch (e) {} }
    const c8 = document.getElementById("isl-8");
    if (c8) c8.style.cssText = "display:none;";
    for (let i = 1; i <= 9; i++) {
      const el = document.getElementById("isl-" + i);
      if (el) el.style.display = "none";
    }
    const backBtn = document.getElementById("isl-back-btn");
    const grid = document.getElementById("isl-grid");
    if (backBtn) backBtn.style.display = "none";
    if (grid) grid.style.display = "grid";
  };

  window.loadPrayerGPS = function () {
    currentLang = normLang();
    const box = document.getElementById("isl-p-res");
    if (!box) return;
    box.textContent = currentLang === "ru"
      ? "\u{1F4E1} Определение города и GPS..."
      : (currentLang === "ar" ? "\u{1F4E1} جاري تحديد المدينة والموقع..." : "\u{1F4E1} Detecting city & GPS...");
    if (!navigator.geolocation) {
      box.textContent = currentLang === "ru" ? "GPS недоступен" : (currentLang === "ar" ? "نظام تحديد المواقع غير متاح" : "GPS unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async function (pos) {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        qiblaAngle = calcQiblaBearing(lat, lon);
        const degEl = document.getElementById("qibla-deg");
        if (degEl) degEl.textContent = "\u{1F54B} " + qiblaAngle + "°";
        const coordsStr = lat.toFixed(4) + ", " + lon.toFixed(4);
        let placeLabel = "GPS (" + coordsStr + ")";
        try {
          const geoHost = ["api", "bigdatacloud", "net"].join(".");
          const geoUrl = location.protocol + "//" + geoHost + "/data/reverse-geocode-client?latitude=" + encodeURIComponent(lat) + "&longitude=" + encodeURIComponent(lon) + "&localityLanguage=" + encodeURIComponent(currentLang);
          const geo = await fetchJsonTimeout(geoUrl, 6000);
          if (geo) {
            const parts = [geo.locality || geo.city, geo.principalSubdivision, geo.countryName].filter(Boolean);
            const uniqueParts = parts.filter(function (item, idx) { return parts.indexOf(item) === idx; });
            if (uniqueParts.length) {
              placeLabel = uniqueParts.slice(0, 2).join(", ") + " (" + coordsStr + ")";
              const cityInp = document.getElementById("isl-city");
              if (cityInp) cityInp.value = uniqueParts[0];
            }
          }
        } catch (e) {}
        const url = location.protocol + "//" + ["api", "aladhan", "com"].join(".") + "/v1/timings?latitude=" + encodeURIComponent(lat) + "&longitude=" + encodeURIComponent(lon) + "&method=4";
        renderPrayerData(url, placeLabel);
      },
      function () { window.loadPrayerCity("Mecca"); },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  window.loadPrayerCity = function (defCity) {
    currentLang = normLang();
    const inp = document.getElementById("isl-city");
    const c = (typeof defCity === "string" && defCity.trim())
      ? defCity.trim()
      : (inp && inp.value.trim() ? inp.value.trim() : "Mecca");
    const url = location.protocol + "//" + ["api", "aladhan", "com"].join(".") + "/v1/timingsByCity?city=" + encodeURIComponent(c) + "&country=&method=4";
    renderPrayerData(url, c);
  };

  async function renderPrayerData(url, label) {
    const box = document.getElementById("isl-p-res");
    if (!box) return;
    box.textContent = "\u{23F3}...";
    try {
      const d = await fetchJsonTimeout(url, 12000);
      if (!box.isConnected) return;
      if (!d || !d.data || !d.data.timings || !d.data.date || !d.data.date.hijri) {
        box.textContent = currentLang === "ru" ? "Город не найден" : (currentLang === "ar" ? "لم يتم العثور على المدينة" : "City not found");
        return;
      }
      const t = d.data.timings;
      const h = d.data.date.hijri;
      if (d.data.meta && Number.isFinite(Number(d.data.meta.latitude)) && Number.isFinite(Number(d.data.meta.longitude))) {
        qiblaAngle = calcQiblaBearing(Number(d.data.meta.latitude), Number(d.data.meta.longitude));
        const degEl = document.getElementById("qibla-deg");
        if (degEl) degEl.textContent = "\u{1F54B} " + qiblaAngle + "°";
      }
      const mObj = h.month && typeof h.month === "object" ? h.month : {};
      const monthLabel = currentLang === "ar" ? (mObj.ar || mObj.en || "") : (mObj.en || mObj.ar || "");
      const eraLabel = currentLang === "ru" ? "г. х." : (currentLang === "ar" ? "هـ" : "AH");
      const hijriStr = [h.day || "", monthLabel, h.year || "", eraLabel].filter(Boolean).join(" ");
      const names = currentLang === "ru"
        ? ["Фаджр", "Восход", "Зухр", "Аср", "Магриб", "Иша"]
        : (currentLang === "ar" ? ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"] : ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]);
      const rows = [
        ["\u{1F305}", names[0], t.Fajr],
        ["\u{2600}\u{FE0F}", names[1], t.Sunrise],
        ["\u{1F55B}", names[2], t.Dhuhr],
        ["\u{1F324}\u{FE0F}", names[3], t.Asr],
        ["\u{1F307}", names[4], t.Maghrib],
        ["\u{1F319}", names[5], t.Isha]
      ];
      box.replaceChildren();
      mk("div", "color:#f59e0b;font-weight:800;margin-bottom:6px;", box, "\u{1F4C5} " + hijriStr);
      mk("div", "color:#38bdf8;font-size:15px;margin-bottom:10px;", box, "\u{1F4CD} " + label);
      rows.forEach(function (item) {
        const row = mk("div", "", box);
        row.appendChild(document.createTextNode(item[0] + " " + item[1] + ": "));
        mk("b", "", row, String(item[2] || ""));
      });
    } catch (e) {
      if (box.isConnected) box.textContent = currentLang === "ru" ? "Ошибка сети" : (currentLang === "ar" ? "خطأ في الشبكة" : "Network error");
    }
  }

  window.startLiveCompass = function () {
    if (window.AuraCompass) window.AuraCompass.start();
  };

    function findGregorianForHijri(hMonth, hDay, lang) {
    try {
      const partFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" });
      const gregFmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : (lang === "ru" ? "ru-RU" : "en-US"), { day: "numeric", month: "long", year: "numeric" });
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
      for (let i = 0; i < 400; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const parts = partFmt.formatToParts(d);
        let m = 0, day = 0, yr = 0;
        parts.forEach(function (p) {
          if (p.type === "month") m = Number(p.value);
          if (p.type === "day") day = Number(p.value);
          if (p.type === "year") yr = Number(p.value);
        });
        if (m === hMonth && day === hDay) {
          return { greg: gregFmt.format(d), hYear: yr };
        }
      }
    } catch (e) {}
    return null;
  }

  window.renderHijriCal = function (lng) {
    const box = document.getElementById("hijri-box");
    if (!box || !box.isConnected) return;
    const lang = normLang(lng);
    const now = new Date();
    const iconMoon = "\u{1F319} ";
    const iconCal = "\u{1F4C5} ";
    let hijriToday = "Hijri Calendar";
    let gregToday = "";
    try {
      const rawFmt = new Intl.DateTimeFormat(
        lang === "ar" ? "ar-SA-u-ca-islamic-umalqura" : (lang === "ru" ? "ru-RU-u-ca-islamic-umalqura" : "en-US-u-ca-islamic-umalqura"),
        { day: "numeric", month: "long", year: "numeric" }
      ).format(now);
      if (lang === "ru") {
        hijriToday = rawFmt.replace(/г\.\s*до\s*н\.\s*э\.|г\./gi, "").trim() + " г. по Хиджре";
      } else if (lang === "en") {
        hijriToday = rawFmt.replace(/AH/gi, "").trim() + " AH";
      } else {
        hijriToday = rawFmt;
      }
      gregToday = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : (lang === "ru" ? "ru-RU" : "en-US"), { day: "numeric", month: "long", year: "numeric" }).format(now);
    } catch (e) {}
    const events = [
      { m: 1, d: 1, ic: "\u{1F319}", h: { en: "1 Muharram", ru: "1 Мухаррам", ar: "\u0661 \u0645\u062D\u0631\u0645" }, t: { en: "Islamic New Year", ru: "Исламский Новый год", ar: "\u0631\u0623\u0633 \u0627\u0644\u0633\u0646\u0629 \u0627\u0644\u0647\u062C\u0631\u064A\u0629" } },
      { m: 1, d: 10, ic: "\u{1F54C}", h: { en: "10 Muharram", ru: "10 Мухаррам", ar: "\u0661\u0660 \u0645\u062D\u0631\u0645" }, t: { en: "Day of Ashura", ru: "День Ашура", ar: "\u064A\u0648\u0645 \u0639\u0627\u0634\u0648\u0631\u0627\u0621" } },
      { m: 3, d: 12, ic: "\u{2728}", h: { en: "12 Rabi al-Awwal", ru: "12 Раби аль-Авваль", ar: "\u0661\u0662 \u0631\u0628\u064A\u0639 \u0627\u0644\u0623\u0648\u0644" }, t: { en: "Mawlid an-Nabi", ru: "Мавлид ан-Наби", ar: "\u0627\u0644\u0645\u0648\u0644\u062F \u0627\u0644\u0646\u0628\u0648\u064A \u0627\u0644\u0634\u0631\u064A\u0641" } },
      { m: 7, d: 27, ic: "\u{1F320}", h: { en: "27 Rajab", ru: "27 Раджаб", ar: "\u0662\u0667 \u0631\u062C\u0628" }, t: { en: "Al-Isra wal-Mi'raj", ru: "Ночь Исра и Мирадж", ar: "\u0644\u064A\u0644\u0629 \u0627\u0644\u0625\u0633\u0631\u0627\u0621 \u0648\u0627\u0644\u0645\u0639\u0631\u0627\u062C" } },
      { m: 8, d: 15, ic: "\u{1F932}", h: { en: "15 Sha'ban", ru: "15 Шаабан", ar: "\u0661\u0665 \u0634\u0639\u0628\u0627\u0646" }, t: { en: "Laylat al-Bara'at", ru: "Ночь Бараат", ar: "\u0644\u064A\u0644\u0629 \u0627\u0644\u0646\u0635\u0641 \u0645\u0646 \u0634\u0639\u0628\u0627\u0646" } },
      { m: 9, d: 1, ic: "\u{1F319}", h: { en: "1 Ramadan", ru: "1 Рамадан", ar: "\u0661 \u0631\u0645\u0636\u0627\u0646" }, t: { en: "Start of Holy Ramadan", ru: "Начало священного Рамадана", ar: "\u0628\u062F\u0627\u064A\u0629 \u0634\u0647\u0631 \u0631\u0645\u0636\u0627\u0646 \u0627\u0644\u0645\u0628\u0627\u0631\u0643" } },
      { m: 9, d: 27, ic: "\u{2B50}", h: { en: "27 Ramadan", ru: "27 Рамадан", ar: "\u0662\u0667 \u0631\u0645\u0636\u0627\u0646" }, t: { en: "Laylat al-Qadr", ru: "Ночь предопределения (Ляйлятуль-Кадр)", ar: "\u0644\u064A\u0644\u0629 \u0627\u0644\u0642\u062F\u0631" } },
      { m: 10, d: 1, ic: "\u{1F389}", h: { en: "1 Shawwal", ru: "1 Шавваль", ar: "\u0661 \u0634\u0648\u0627\u0644" }, t: { en: "Eid al-Fitr", ru: "Ид аль-Фитр (Ураза-байрам)", ar: "\u0639\u064A\u062F \u0627\u0644\u0641\u0637\u0631 \u0627\u0644\u0645\u0628\u0627\u0631\u0643" } },
      { m: 12, d: 9, ic: "\u{26F0}\u{FE0F}", h: { en: "9 Dhul Hijjah", ru: "9 Зуль-Хиджа", ar: "\u0669 \u0630\u0648 \u0627\u0644\u062D\u062C\u0629" }, t: { en: "Day of Arafah", ru: "День Арафа", ar: "\u064A\u0648\u0645 \u0639\u0631\u0641\u0629" } },
      { m: 12, d: 10, ic: "\u{1F54B}", h: { en: "10 Dhul Hijjah", ru: "10 Зуль-Хиджа", ar: "\u0661\u0660 \u0630\u0648 \u0627\u0644\u062D\u062C\u0629" }, t: { en: "Eid al-Adha", ru: "Ид аль-Адха (Курбан-байрам)", ar: "\u0639\u064A\u062F \u0627\u0644\u0623\u0636\u062D\u0649 \u0627\u0644\u0645\u0628\u0627\u0631\u0643" } }
    ];
    box.replaceChildren();
    mk("div", "font-size:18px;font-weight:800;color:#f59e0b;margin-bottom:4px;", box, iconMoon + hijriToday);
    if (gregToday) {
      mk("div", "font-size:14px;color:#94a3b8;margin-bottom:14px;", box, iconCal + gregToday);
    }
    events.forEach(function (ev, idx) {
      const border = idx < events.length - 1 ? "border-bottom:1px solid #334155;" : "";
      const row = mk("div", "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;" + border, box);
      const left = mk("div", "flex-shrink:0;", row);
      const found = findGregorianForHijri(ev.m, ev.d, lang);
      const era = lang === "ru" ? " г. х." : (lang === "ar" ? " \u0647\u0640" : " AH");
      const hijriFull = ev.h[lang] + (found ? (" " + found.hYear + era) : "");
      mk("div", "color:#38bdf8;font-weight:800;font-size:16px;white-space:nowrap;", left, ev.ic + " " + hijriFull);
      if (found) {
        mk("div", "color:#22c55e;font-weight:700;font-size:14px;white-space:nowrap;margin-top:3px;", left, iconCal + found.greg);
      }
      mk("div", "color:#f8fafc;font-size:16px;font-weight:600;line-height:1.35;text-align:" + (lang === "ar" ? "left" : "right") + ";", row, ev.t[lang]);
    });
  };

  window.calcZakat = function () {
    const out = document.getElementById("zk-res");
    if (!out) return;
    const lng = normLang(currentLang);
    const cash = readNum("zk-c");
    const gold = readNum("zk-g");
    const trade = readNum("zk-t");
    const debt = readNum("zk-d");
    const nisab = readNum("zk-n");
    const net = Math.max(0, cash + gold + trade - debt);
    const T = {
      en: { net: "Net Zakatable Wealth:", below: "Below Nisab threshold — Zakat is not obligatory.", due: "Zakat Due (2.5%):" },
      ru: { net: "Чистое облагаемое имущество:", below: "Ниже порога Нисаба — Закят не обязателен.", due: "Закят к выплате (2.5%):" },
      ar: { net: "\u0635\u0627\u0641\u064A \u0627\u0644\u0645\u0627\u0644 \u0627\u0644\u062E\u0627\u0636\u0639 \u0644\u0644\u0632\u0643\u0627\u0629:", below: "\u0627\u0644\u0645\u0628\u0644\u063A \u0623\u0642\u0644 \u0645\u0646 \u0627\u0644\u0646\u0635\u0627\u0628 — \u0644\u0627 \u062A\u062C\u0628 \u0641\u064A\u0647 \u0627\u0644\u0632\u0643\u0627\u0629.", due: "\u0645\u0642\u062F\u0627\u0631 \u0627\u0644\u0632\u0643\u0627\u0629 \u0627\u0644\u0648\u0627\u062C\u0628\u0629 (2.5%):" }
    }[lng];
    out.style.display = "block";
    out.replaceChildren();
    const row1 = mk("div", "", out);
    row1.appendChild(document.createTextNode(T.net + " "));
    mk("b", "", row1, net.toFixed(2));
    if (nisab > 0 && net < nisab) {
      mk("div", "color:#94a3b8;margin-top:6px;", out, T.below);
    } else {
      const zakat = net * 0.025;
      const row2 = mk("div", "margin-top:6px;", out);
      row2.appendChild(document.createTextNode(T.due + " "));
      mk("b", "color:#22c55e;font-size:20px;", row2, zakat.toFixed(2));
    }
  };
    const HADITH_BOOK = [
    {
      ar: "\u0625\u0650\u0646\u0651\u064E\u0645\u064E\u0627 \u0627\u0644\u0623\u064E\u0639\u0652\u0645\u064E\u0627\u0644\u064F \u0628\u0650\u0627\u0644\u0646\u0651\u0650\u064A\u0651\u064E\u0627\u062A\u0650\u060C \u0648\u064E\u0625\u0650\u0646\u0651\u064E\u0645\u064E\u0627 \u0644\u0650\u0643\u064F\u0644\u0651\u0650 \u0627\u0645\u0652\u0631\u0650\u0626\u064D \u0645\u064E\u0627 \u0646\u064E\u0648\u064E\u0649",
      ru: "Поистине, дела оцениваются только по намерениям, и, поистине, каждому человеку достанется лишь то, что он намеревался обрести.",
      en: "Actions are judged by intentions, and every person will get the reward according to what they intended.",
      src: { ar: "\u0631\u0648\u0627\u0647 \u0627\u0644\u0628\u062E\u0627\u0631\u064A \u0648\u0645\u0633\u0644\u0645", ru: "Аль-Бухари и Муслим", en: "Sahih al-Bukhari & Muslim" }
    },
    {
      ar: "\u062E\u064E\u064A\u0652\u0631\u064F\u0643\u064F\u0645\u0652 \u0645\u064E\u0646\u0652 \u062A\u064E\u0639\u064E\u0644\u0651\u064E\u0645\u064E \u0627\u0644\u0652\u0642\u064F\u0631\u0652\u0622\u0646\u064E \u0648\u064E\u0639\u064E\u0644\u0651\u064E\u0645\u064E\u0647\u064F",
      ru: "Лучший из вас тот, кто изучает Коран и обучает ему других.",
      en: "The best among you are those who learn the Quran and teach it.",
      src: { ar: "\u0631\u0648\u0627\u0647 \u0627\u0644\u0628\u062E\u0627\u0631\u064A", ru: "Сахих аль-Бухари", en: "Sahih al-Bukhari" }
    },
    {
      ar: "\u0644\u064E\u0627 \u064A\u064F\u0624\u0652\u0645\u0650\u0646\u064F \u0623\u064E\u062D\u064E\u062F\u064F\u0643\u064F\u0645\u0652 \u062D\u064E\u062A\u0651\u064E\u0649 \u064A\u064F\u062D\u0650\u0628\u0651\u064E \u0644\u0650\u0623\u064E\u062E\u0650\u064A\u0647\u0650 \u0645\u064E\u0627 \u064A\u064F\u062D\u0650\u0628\u0651\u064F \u0644\u0650\u0646\u064E\u0641\u0652\u0633\u0650\u0647\u0650",
      ru: "Не уверует никто из вас до тех пор, пока не станет желать своему брату того же, чего желает самому себе.",
      en: "None of you truly believes until he loves for his brother what he loves for himself.",
      src: { ar: "\u0631\u0648\u0627\u0647 \u0627\u0644\u0628\u062E\u0627\u0631\u064A \u0648\u0645\u0633\u0644\u0645", ru: "Аль-Бухари и Муслим", en: "Sahih al-Bukhari & Muslim" }
    },
    {
      ar: "\u0643\u064E\u0644\u0650\u0645\u064E\u062A\u064E\u0627\u0646\u0650 \u062E\u064E\u0641\u0650\u064A\u0641\u064E\u062A\u064E\u0627\u0646\u0650 \u0639\u064E\u0644\u064E\u0649 \u0627\u0644\u0644\u0651\u0650\u0633\u064E\u0627\u0646\u0650\u060C \u062B\u064E\u0642\u0650\u064A\u0644\u064E\u062A\u064E\u0627\u0646\u0650 \u0641\u0650\u064A \u0627\u0644\u0652\u0645\u0650\u064A\u0632\u064E\u0627\u0646\u0650\u060C \u062D\u064E\u0628\u0650\u064A\u0628\u064E\u062A\u064E\u0627\u0646\u0650 \u0625\u0650\u0644\u064E\u0649 \u0627\u0644\u0631\u0651\u064E\u062D\u0652\u0645\u064E\u0646\u0650: \u0633\u064F\u0628\u0652\u062D\u064E\u0627\u0646\u064E \u0627\u0644\u0644\u0651\u064E\u0647\u0650 \u0648\u064E\u0628\u0650\u062D\u064E\u0645\u0652\u062F\u0650\u0647\u0650\u060C \u0633\u064F\u0628\u0652\u062D\u064E\u0627\u0646\u064E \u0627\u0644\u0644\u0651\u064E\u0647\u0650 \u0627\u0644\u0652\u0639\u064E\u0638\u0650\u064A\u0645\u0650",
      ru: "Есть два слова, лёгкие для языка, тяжёлые на Весах и любимые Милостивым: «Слава Аллаху и хвала Ему, Слава Аллаху Великому».",
      en: "Two words are light on the tongue, heavy on the Scales, and beloved to the Most Merciful: 'SubhanAllahi wa bihamdihi, SubhanAllahil-Azim.'",
      src: { ar: "\u0631\u0648\u0627\u0647 \u0627\u0644\u0628\u062E\u0627\u0631\u064A \u0648\u0645\u0633\u0644\u0645", ru: "Аль-Бухари и Муслим", en: "Sahih al-Bukhari & Muslim" }
    },
    {
      ar: "\u0645\u064E\u0646\u0652 \u0633\u064E\u0644\u064E\u0643\u064E \u0637\u064E\u0631\u0650\u064A\u0642\u064B\u0627 \u064A\u064E\u0644\u0652\u062A\u064E\u0645\u0650\u0633\u064F \u0641\u0650\u064A\u0647\u0650 \u0639\u0650\u0644\u0652\u0645\u064B\u0627 \u0633\u064E\u0647\u0651\u064E\u0644\u064E \u0627\u0644\u0644\u0651\u064E\u0647\u064F \u0644\u064E\u0647\u064F \u0628\u0650\u0647\u0650 \u0637\u064E\u0631\u0650\u064A\u0642\u064B\u0627 \u0625\u0650\u0644\u064E\u0649 \u0627\u0644\u0652\u062C\u064E\u0646\u0651\u064E\u0629\u0650",
      ru: "Тому, кто вступил на путь поиска знаний, Аллах облегчит путь в Рай.",
      en: "Whoever treads a path in search of knowledge, Allah will make easy for him the path to Paradise.",
      src: { ar: "\u0631\u0648\u0627\u0647 \u0645\u0633\u0644\u0645", ru: "Сахих Муслим", en: "Sahih Muslim" }
    }
  ];
    let curHadithIdx = 0;
  let tasbihCount = 0;
  let tasbihTarget = 33;

  function renderFullHadithTasbih(lng) {
    const c8 = document.getElementById("isl-8");
    if (!c8) return;
    const lang = normLang(lng);
    c8.style.cssText = "display:block;position:fixed;inset:0;z-index:9999;background:#090d16;overflow-y:auto;padding:14px 12px 28px;text-align:center;box-sizing:border-box;";
    c8.dir = lang === "ar" ? "rtl" : "ltr";
    c8.replaceChildren();

    const item = HADITH_BOOK[curHadithIdx % HADITH_BOOK.length];
    const T = {
      ru: { back: "\u{2B05} Назад в Исламский центр", title: "\u{1F4FF} Хадисы и Тасбих", prev: "\u{2B05} Пред.", next: "След. \u{27A1}", goal: "Цель:", reset: "Сбросить", done: "\u{2705} Цель достигнута!" },
      en: { back: "\u{2B05} Back to Islamic Center", title: "\u{1F4FF} Hadith & Tasbih", prev: "\u{2B05} Prev", next: "Next \u{27A1}", goal: "Target:", reset: "Reset", done: "\u{2705} Target Reached!" },
      ar: { back: "\u0627\u0644\u0639\u0648\u062F\u0629 \u0625\u0644\u0649 \u0627\u0644\u0645\u0631\u0643\u0632 \u0627\u0644\u0625\u0633\u0644\u0627\u0645\u064A \u{27A1}", title: "\u{1F4FF} \u0627\u0644\u0623\u062D\u0627\u062F\u064A\u062B \u0648\u0627\u0644\u0645\u0633\u0628\u062D\u0629", prev: "\u0627\u0644\u0633\u0627\u0628\u0642 \u{27A1}", next: "\u0627\u0644\u062A\u0627\u0644\u064A \u{2B05}", goal: "\u0627\u0644\u0647\u062F\u0641:", reset: "\u062A\u0635\u0641\u064A\u0631", done: "\u{2705} \u062A\u0645 \u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u0639\u062F\u062F!" }
    }[lang];

    const container = mk("div", "width:100%;max-width:680px;margin:0 auto;box-sizing:border-box;", c8);

    const backBtn = mk("button", "width:100%;padding:13px;border-radius:12px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:17px;font-weight:800;margin-bottom:12px;cursor:pointer;", container, T.back);
    backBtn.type = "button";
    backBtn.onclick = function () { window.backIslGrid(); };

    mk("div", "font-size:22px;font-weight:900;color:#38bdf8;margin-bottom:12px;", container, T.title + " (" + (curHadithIdx + 1) + " / " + HADITH_BOOK.length + ")");

    const hadithCard = mk("div", "background:#0f172a;border:2px solid #f59e0b;border-radius:18px;padding:18px 16px;margin-bottom:14px;", container);
        const arDiv = mk("div", "font-family:'MadaniMushaf1440',serif;font-size:30px;line-height:2.0;color:#fde047;font-weight:400;text-align:right;", hadithCard, item.ar);

    if (lang !== "ar") {
      mk("div", "font-size:21px;line-height:1.6;color:#f1f5f9;font-weight:600;margin-top:14px;padding-top:14px;border-top:1px solid #334155;text-align:left;", hadithCard, item[lang]);
    }
    mk("div", "font-size:16px;font-weight:700;color:#94a3b8;margin-top:12px;text-align:" + (lang === "ar" ? "left" : "right") + ";", hadithCard, "\u{1F4DA} " + item.src[lang]);

    const navRow = mk("div", "display:flex;gap:10px;margin-bottom:18px;", container);
    const prevBtn = mk("button", "flex:1;padding:14px;border-radius:12px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:18px;font-weight:800;cursor:pointer;", navRow, T.prev);
    prevBtn.type = "button";
    prevBtn.onclick = function () { window.stepHadith(-1); };

    const nextBtn = mk("button", "flex:1;padding:14px;border-radius:12px;border:none;background:#38bdf8;color:#0f172a;font-size:18px;font-weight:900;cursor:pointer;", navRow, T.next);
    nextBtn.type = "button";
    nextBtn.onclick = function () { window.stepHadith(1); };
        const tasbihCard = mk("div", "background:#0f172a;border:1px solid #334155;border-radius:18px;padding:16px;", container);
    const topControls = mk("div", "display:flex;gap:8px;align-items:center;margin-bottom:12px;", tasbihCard);

    const dhikrSelect = mk("select", "flex:1;padding:12px;border-radius:10px;background:#1e293b;color:#fff;border:1px solid #475569;font-size:18px;font-weight:800;", topControls);
    const dhikrs = [
      "\u0633\u064F\u0628\u0652\u062D\u064E\u0627\u0646\u064E \u0627\u0644\u0644\u0651\u064E\u0647\u0650 (SubhanAllah)",
      "\u0627\u0644\u0652\u062D\u064E\u0645\u0652\u062F\u064F \u0644\u0650\u0644\u0651\u064E\u0647\u0650 (Alhamdulillah)",
      "\u0627\u0644\u0644\u0651\u064E\u0647\u064F \u0623\u064E\u0643\u0652\u0628\u064E\u0631\u064F (Allahu Akbar)",
      "\u0623\u064E\u0633\u0652\u062A\u064E\u063A\u0652\u0641\u0650\u0631\u064F \u0627\u0644\u0644\u0651\u064E\u0647\u064E (Astaghfirullah)",
      "\u0644\u064E\u0627 \u0625\u0650\u0644\u064E\u0670\u0647\u064E \u0625\u0650\u0644\u0651\u064E\u0627 \u0627\u0644\u0644\u0651\u064E\u0647\u064F (La ilaha illallah)"
    ];
    dhikrs.forEach(function (optText) {
      const opt = document.createElement("option");
      opt.textContent = optText;
      dhikrSelect.appendChild(opt);
    });

    const goalWrap = mk("div", "display:flex;align-items:center;gap:6px;color:#94a3b8;font-size:16px;font-weight:800;", topControls, T.goal);
    const goalSelect = mk("select", "padding:11px;border-radius:10px;background:#1e293b;color:#f59e0b;border:1px solid #475569;font-size:18px;font-weight:900;", goalWrap);
    goalSelect.onchange = function () { window.setTasbihTarget(this.value); };
    const goals = new Array(33, 99, 100, 0);
    goals.forEach(function (v) {
      const opt = document.createElement("option");
      opt.value = String(v);
      opt.textContent = v === 0 ? "\u{221E}" : String(v);
      if (tasbihTarget === v) opt.selected = true;
      goalSelect.appendChild(opt);
    });

    const isGoalHit = tasbihTarget > 0 && tasbihCount >= tasbihTarget;
    mk("div", "font-size:60px;font-weight:900;color:" + (isGoalHit ? "#22c55e" : "#38bdf8") + ";margin:8px 0;", tasbihCard, tasbihCount + (tasbihTarget > 0 ? (" / " + tasbihTarget) : ""));

    if (isGoalHit) {
      mk("div", "font-size:18px;color:#22c55e;font-weight:800;margin-bottom:10px;", tasbihCard, T.done);
    }

    const tapBtn = mk("button", "width:100%;height:90px;border-radius:16px;border:none;background:linear-gradient(135deg,#22c55e,#16a34a);color:#0f172a;font-size:28px;font-weight:900;margin-bottom:10px;cursor:pointer;", tasbihCard, "\u{1F4FF} +1");
    tapBtn.type = "button";
    tapBtn.onclick = function () { window.tapFullTasbih(); };

    const resetBtn = mk("button", "width:100%;padding:13px;border-radius:12px;border:none;background:#334155;color:#fff;font-size:17px;font-weight:800;cursor:pointer;", tasbihCard, T.reset);
    resetBtn.type = "button";
    resetBtn.onclick = function () { window.resetFullTasbih(); };
  }

  window.stepHadith = function (delta) { curHadithIdx = (curHadithIdx + delta + HADITH_BOOK.length) % HADITH_BOOK.length; renderFullHadithTasbih(normLang()); };
  window.setTasbihTarget = function (val) { tasbihTarget = Number(val) || 0; renderFullHadithTasbih(normLang()); };
  window.tapFullTasbih = function () { tasbihCount++; if (navigator.vibrate) { try { navigator.vibrate(tasbihTarget > 0 && tasbihCount === tasbihTarget ? 120 : 25); } catch (e) {} } renderFullHadithTasbih(normLang()); };
  window.resetFullTasbih = function () { tasbihCount = 0; renderFullHadithTasbih(normLang()); };

  (function injectNames99Style() {
    if (document.getElementById("names99-big-css")) return;
    const st = document.createElement("style");
    st.id = "names99-big-css";
    st.textContent = "#names-box,#names-box div,#names-box span,#names-box p{font-size:19px!important;line-height:1.55!important;}#names-box b,#names-box strong{font-size:24px!important;color:#f59e0b!important;}";
    document.head.appendChild(st);
  })();

  (function autoCleanDiamonds() {
    const clean = function (r) {
      if (!r) return;
      const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, null);
      let n;
      while ((n = w.nextNode())) {
        if (n.nodeValue && n.nodeValue.indexOf("\uFFFD") !== -1) {
          n.nodeValue = n.nodeValue.replace(/\uFFFD+/g, "\u{2728}");
        }
      }
    };
    if (document.body) clean(document.body);
    if (document.documentElement) {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          m.addedNodes.forEach(function (x) {
            if (x.nodeType === 1) clean(x);
          });
        });
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  })();

  document.addEventListener("click", function (e) {
    const btn = e.target && e.target.closest ? e.target.closest("[data-lang], .lang-btn, button") : null;
    if (!btn) return;
    const txt = (btn.getAttribute("data-lang") || btn.textContent || "").trim().toUpperCase();
    const nextLng = { RU: "ru", "\u0420\u0423": "ru", EN: "en", AR: "ar", "\u0639\u0631\u0628\u064A": "ar", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629": "ar" }[txt];
    const grid = document.getElementById("isl-grid");
    if (nextLng && grid && grid.parentElement) {
      e.stopImmediatePropagation();
      e.preventDefault();
      try { localStorage.setItem("lang", nextLng); localStorage.setItem("aura_lang", nextLng); } catch (err) {}
      window.lang = nextLng;
      window.curLang = nextLng;
      const host = grid.parentElement.parentElement;
      if (host) host.innerHTML = window.renderQibla(nextLng);
    }
  }, true);
})();
