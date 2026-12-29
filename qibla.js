/* AURA ONE — Islamic Center, Prayer Times, Precision Qibla, Hijri, Zakat */
(function () {
  "use strict";

  const KAABA_LAT = 21.4225;
  const KAABA_LON = 39.8262;

  let qiblaAngle = 0;
  let currentLang = "ru";
  let compassActive = false;
  let compassHandler = null;
  let visibilityHandler = null;
  let renderSeq = 0;
  let smoothHeading = null;
  let qiblaAlignedVibrated = false;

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
    if (compassHandler) {
      window.removeEventListener("deviceorientationabsolute", compassHandler, true);
      window.removeEventListener("deviceorientation", compassHandler, true);
      compassHandler = null;
    }
    compassActive = false;
  }

  function ensureVisibilityGuard() {
    if (visibilityHandler || typeof document === "undefined" || typeof document.addEventListener !== "function") return;
    visibilityHandler = function () {
      if (document.hidden) stopLiveCompass();
    };
    document.addEventListener("visibilitychange", visibilityHandler);
  }

  function bindFallbackDomEvents() {
    const cityIn = document.getElementById("isl-city");
    if (cityIn && cityIn.dataset.qiblaBound !== "1") {
      cityIn.dataset.qiblaBound = "1";
      cityIn.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          window.loadPrayerCity();
        }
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
    if (typeof window.showHadith === "function") window.showHadith(lng, 0);
    if (typeof window.syncTasbihDisplay === "function") window.syncTasbihDisplay();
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
        t: "🕌 Islamic Center", backMenu: "← All 9 Sections",
        tiles: [["🕌","Prayer Times"],["🧭","Live Qibla"],["📖","Holy Quran"],["📅","Hijri Calendar"],["💰","Zakat 2.5%"],["🤲","Azkar"],["✨","99 Names"],["📿","Hadith & Tasbih"],["💌","Eid Cards"]],
        gps: "📍 Auto-Detect Location (GPS)", cityPh: "City (Mecca, Cairo, Riyadh)...", btnCity: "Show",
        zkCash: "Cash & Bank Savings", zkGold: "Gold & Silver Value", zkTrade: "Business Goods Value", zkDebt: "Debts to Subtract", zkNisab: "Current Nisab Threshold", zkBtn: "Calculate Zakat (2.5%)",
        hadithBtn: "Next Hadith ➔", reset: "Reset", compassBtn: "🧭 Activate Live Compass"
      },
      ru: {
        t: "🕌 Исламский центр", backMenu: "← Все 9 разделов",
        tiles: [["🕌","Время намаза"],["🧭","Живая Кибла"],["📖","Коран (Мусхаф)"],["📅","Календарь Хиджры"],["💰","Расчёт Закята"],["🤲","Азкары"],["✨","99 Имён Аллаха"],["📿","Хадисы и Тасбих"],["💌","Открытки"]],
        gps: "📍 Моё местоположение (GPS)", cityPh: "Город (Мекка, Каир, Махачкала)...", btnCity: "Найти",
        zkCash: "Наличные и деньги на счетах", zkGold: "Стоимость золота и серебра", zkTrade: "Стоимость товаров для торговли", zkDebt: "Долги (вычитаются)", zkNisab: "Текущий порог Нисаба", zkBtn: "Рассчитать Закят (2.5%)",
        hadithBtn: "Следующий хадис ➔", reset: "Сбросить", compassBtn: "🧭 Включить живой компас"
      },
      ar: {
        t: "🕌 المركز الإسلامي", backMenu: "كل الأقسام (9) →",
        tiles: [["🕌","مواقيت الصلاة"],["🧭","بوصلة القبلة"],["📖","المصحف الشريف"],["📅","التقويم الهجري"],["💰","حاسبة الزكاة"],["🤲","حصن المسلم"],["✨","أسماء الله الحسنى"],["📿","أحاديث ومسبحة"],["💌","بطاقات تهنئة"]],
        gps: "📍 تحديد موقعي تلقائياً (GPS)", cityPh: "المدينة (مكة، القاهرة، الرياض)...", btnCity: "عرض",
        zkCash: "النقد والمدخرات البنكية", zkGold: "قيمة الذهب والفضة", zkTrade: "عروض التجارة والبضائع", zkDebt: "الديون المستحقة عليك", zkNisab: "نصاب الزكاة الحالي", zkBtn: "احسب الزكاة (2.5%)",
        hadithBtn: "الحديث التالي ➔", reset: "تصفير", compassBtn: "🧭 تشغيل البوصلة الحية"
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
      mk("div", "font-size:14px;font-weight:700;color:#f8fafc;line-height:1.2;", tile, item[1]);
    });

    const backBtn = mk("button", "display:none;background:#334155;color:#fff;margin-bottom:14px;padding:10px;font-size:15px;", wrap, L.backMenu);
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
    const compBtn = mk("button", "background:#f59e0b;margin-bottom:14px;", c2, L.compassBtn);
    compBtn.className = "cbtn";
    compBtn.type = "button";
    compBtn.setAttribute("translate", "no");
    compBtn.setAttribute("onclick", "startLiveCompass()");
    const degEl = mk("div", "font-size:20px;font-weight:800;color:#38bdf8;margin-bottom:12px;", c2, "Kaaba: " + qiblaAngle + "°");
    degEl.id = "qibla-deg";
    const dial = mk("div", "width:230px;height:230px;margin:0 auto;border-radius:50%;border:4px solid #38bdf8;background:#0f172a;position:relative;display:flex;align-items:center;justify-content:center;transition:border-color 0.2s,box-shadow 0.2s;", c2);
    mk("div", "position:absolute;top:8px;font-weight:800;color:#ef4444;", dial, "N");
    const arr = mk("div", "font-size:64px;transition:transform 0.12s ease-out;", dial, "🕋");
    arr.id = "qibla-arrow";
    const hint = mk("div", "margin-top:12px;font-size:15px;color:#94a3b8;", c2);
    hint.id = "compass-hint";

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
    const azBox = mk("div", "display:block;margin-top:0;max-height:420px;overflow-y:auto;", c6);
    azBox.id = "azkar-box";
    azBox.className = "resbox";

    const c7 = mk("div", "display:none;", wrap);
    c7.id = "isl-7";
    const nmBox = mk("div", "display:block;margin-top:0;max-height:420px;overflow-y:auto;", c7);
    nmBox.id = "names-box";
    nmBox.className = "resbox";

    const c8 = mk("div", "display:none;text-align:center;", wrap);
    c8.id = "isl-8";
    const hdBox = mk("div", "display:block;margin-top:0;margin-bottom:12px;text-align:" + (lng === "ar" ? "right" : "left") + ";", c8);
    hdBox.id = "hd-box";
    hdBox.className = "resbox";
    const hdBtn = mk("button", "margin-bottom:18px;", c8, L.hadithBtn);
    hdBtn.className = "cbtn";
    hdBtn.type = "button";
    hdBtn.setAttribute("onclick", "if(window.nextHadith)nextHadith()");
    const sel = mk("select", "", c8);
    sel.id = "ts-phrase";
    sel.className = "inp";
    ["سُبْحَانَ اللَّهِ (SubhanAllah)", "الْحَمْدُ لِلَّهِ (Alhamdulillah)", "اللَّهُ أَكْبَرُ (Allahu Akbar)", "أَسْتَغْفِرُ اللَّهَ (Astaghfirullah)", "لَا إِلَٰهَ إِلَّا اللَّهُ (La ilaha illallah)"].forEach(function (txt) {
      const o = mk("option", "", sel, txt);
      o.value = txt;
    });
    const tsNum = mk("div", "font-size:52px;font-weight:900;color:#38bdf8;margin:10px 0;", c8, "0");
    tsNum.id = "ts-num";
    const tapBtn = mk("button", "height:80px;font-size:24px;background:#22c55e;margin-bottom:10px;", c8, "📿 +1");
    tapBtn.className = "cbtn";
    tapBtn.type = "button";
    tapBtn.setAttribute("onclick", "if(window.tapTasbih)tapTasbih()");
    const rstBtn = mk("button", "background:#334155;color:#fff;", c8, L.reset);
    rstBtn.className = "cbtn";
    rstBtn.type = "button";
    rstBtn.setAttribute("onclick", "if(window.resetTasbih)resetTasbih()");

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
   window.openIslCard = function (v) {
    const idx = Number(v);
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
    const pBox = document.getElementById("isl-p-res");
    if (idx === 1 && pBox && !pBox.childNodes.length) window.loadPrayerCity("Mecca");
    if (idx === 3 && typeof window.initMushafUI === "function") window.initMushafUI(currentLang);
    if (idx === 4 && typeof window.renderHijriCal === "function") window.renderHijriCal(currentLang);
    if (idx === 6 && typeof window.renderAzkar === "function") window.renderAzkar(currentLang);
    if (idx === 7 && typeof window.renderNames99 === "function") window.renderNames99(currentLang);
    if (idx === 8) {
      if (typeof window.showHadith === "function") window.showHadith(currentLang, 0);
      if (typeof window.syncTasbihDisplay === "function") window.syncTasbihDisplay();
    }
    if (idx === 9 && typeof window.drawIslamicCard === "function") window.drawIslamicCard(currentLang);
  };

  window.backIslGrid = function () {
    stopLiveCompass();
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
      ? "📡 Определение города и GPS..."
      : (currentLang === "ar" ? "📡 جاري تحديد المدينة والموقع..." : "📡 Detecting city & GPS...");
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
        if (degEl) degEl.textContent = "Kaaba: " + qiblaAngle + "°";

        const coordsStr = lat.toFixed(4) + ", " + lon.toFixed(4);
        let placeLabel = "GPS (" + coordsStr + ")";
        try {
          const geoHost = ["api", "bigdatacloud", "net"].join(".");
          const geoUrl = "https://" + geoHost + "/data/reverse-geocode-client?latitude=" + encodeURIComponent(lat) + "&longitude=" + encodeURIComponent(lon) + "&localityLanguage=" + encodeURIComponent(currentLang);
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

        const url = "https://" + ["api", "aladhan", "com"].join(".") + "/v1/timings?latitude=" + encodeURIComponent(lat) + "&longitude=" + encodeURIComponent(lon) + "&method=4";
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
    const url = "https://" + ["api", "aladhan", "com"].join(".") + "/v1/timingsByCity?city=" + encodeURIComponent(c) + "&country=&method=4";
    renderPrayerData(url, c);
  };

  async function renderPrayerData(url, label) {
    const box = document.getElementById("isl-p-res");
    if (!box) return;
    box.textContent = "⏳...";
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
        if (degEl) degEl.textContent = "Kaaba: " + qiblaAngle + "°";
      }
      const mObj = h.month && typeof h.month === "object" ? h.month : {};
      const monthLabel = currentLang === "ar" ? (mObj.ar || mObj.en || "") : (mObj.en || mObj.ar || "");
      const eraLabel = currentLang === "ru" ? "г. х." : (currentLang === "ar" ? "هـ" : "AH");
      const hijriStr = [h.day || "", monthLabel, h.year || "", eraLabel].filter(Boolean).join(" ");
      const names = currentLang === "ru"
        ? ["Фаджр", "Восход", "Зухр", "Аср", "Магриб", "Иша"]
        : (currentLang === "ar" ? ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"] : ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]);
      const rows = [
        ["🌅", names[0], t.Fajr],
        ["☀️", names[1], t.Sunrise],
        ["🕛", names[2], t.Dhuhr],
        ["🌤️", names[3], t.Asr],
        ["🌇", names[4], t.Maghrib],
        ["🌙", names[5], t.Isha]
      ];
      box.replaceChildren();
      mk("div", "color:#f59e0b;font-weight:800;margin-bottom:6px;", box, "📅 " + hijriStr);
      mk("div", "color:#38bdf8;font-size:15px;margin-bottom:10px;", box, "📍 " + label);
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
    currentLang = normLang();
    const hint = document.getElementById("compass-hint");
    const degEl = document.getElementById("qibla-deg");
    const arr = document.getElementById("qibla-arrow");
    const dial = arr ? arr.parentElement : null;

    if (hint) {
      hint.style.color = "#38bdf8";
      hint.textContent = currentLang === "ru"
        ? "📡 Определяем точный GPS и магнитный север..."
        : (currentLang === "ar" ? "📡 جاري تحديد الموقع بدقة والشمال المغناطيسي..." : "📡 Acquiring GPS & magnetic north...");
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          qiblaAngle = calcQiblaBearing(lat, lon);
          const dist = calcDistanceKm(lat, lon, KAABA_LAT, KAABA_LON);
          if (degEl) {
            degEl.textContent = "🕋 " + qiblaAngle + "° • " + dist + (currentLang === "ru" ? " км до Мекки" : (currentLang === "ar" ? " كم إلى مكة" : " km to Mecca"));
          }
        },
        function () {},
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    }

    if (compassActive) return;
    smoothHeading = null;
    qiblaAlignedVibrated = false;

    const handler = function (e) {
      let rawHeading = null;
      if (typeof e.webkitCompassHeading === "number" && Number.isFinite(e.webkitCompassHeading)) {
        rawHeading = e.webkitCompassHeading;
      } else if (e.absolute === true && typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        rawHeading = 360 - e.alpha;
      } else if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        rawHeading = 360 - e.alpha;
      }
      if (rawHeading === null) return;

      const screenAngle = (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === "number")
        ? window.screen.orientation.angle
        : (typeof window.orientation === "number" ? window.orientation : 0);
      rawHeading = (rawHeading + screenAngle + 360) % 360;

      if (smoothHeading === null) {
        smoothHeading = rawHeading;
      } else {
        let diff = rawHeading - smoothHeading;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        smoothHeading = (smoothHeading + diff * 0.22 + 360) % 360;
      }

      const rot = ((qiblaAngle - smoothHeading) % 360 + 360) % 360;
      const delta = rot > 180 ? 360 - rot : rot;
      const isAligned = delta <= 4;

      if (arr && arr.isConnected) {
        arr.style.transform = "rotate(" + rot.toFixed(1) + "deg)";
        arr.style.filter = isAligned ? "drop-shadow(0 0 14px #22c55e)" : "none";
      }
      if (dial && dial.isConnected) {
        dial.style.borderColor = isAligned ? "#22c55e" : "#38bdf8";
        dial.style.boxShadow = isAligned ? "0 0 24px rgba(34,197,94,0.45)" : "none";
      }
      if (hint && hint.isConnected) {
        if (isAligned) {
          hint.style.color = "#22c55e";
          hint.style.fontWeight = "800";
          hint.textContent = currentLang === "ru"
            ? "✅ Вы направлены точно на Киблу!"
            : (currentLang === "ar" ? "✅ أنت متجه نحو القبلة تماماً!" : "✅ Aligned with Qibla!");
          if (!qiblaAlignedVibrated && navigator.vibrate) {
            try { navigator.vibrate(45); } catch (err) {}
            qiblaAlignedVibrated = true;
          }
        } else {
          qiblaAlignedVibrated = false;
          hint.style.color = "#94a3b8";
          hint.style.fontWeight = "400";
          const turnDir = rot <= 180
            ? (currentLang === "ru" ? "Повернитесь правее ↻" : (currentLang === "ar" ? "اتجه يميناً ↻" : "Turn right ↻"))
            : (currentLang === "ru" ? "Повернитесь левее ↺" : (currentLang === "ar" ? "اتجه يساراً ↺" : "Turn left ↺"));
          hint.textContent = turnDir + " (" + Math.round(delta) + "°)";
        }
      }
    };

    const bind = function () {
      stopLiveCompass();
      compassHandler = handler;
      compassActive = true;
      window.addEventListener("deviceorientationabsolute", handler, true);
      window.addEventListener("deviceorientation", handler, true);
    };

    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission()
        .then(function (res) {
          if (res === "granted") bind();
          else if (hint) hint.textContent = currentLang === "ru" ? "Разрешите доступ к датчикам движения." : "Compass permission denied.";
        })
        .catch(function () {
          if (hint) hint.textContent = currentLang === "ru" ? "Ошибка доступа к компасу." : "Compass permission error.";
        });
    } else {
      bind();
    }
  };

  window.renderHijriCal = function (lng) {
    const box = document.getElementById("hijri-box");
    if (!box || !box.isConnected) return;
    const lang = normLang(lng);
    const now = new Date();
    let hijriToday = "Hijri Calendar";
    try {
      const rawFmt = new Intl.DateTimeFormat(
        lang === "ar" ? "ar-SA-u-ca-islamic" : (lang === "ru" ? "ru-RU-u-ca-islamic" : "en-US-u-ca-islamic"),
        { day: "numeric", month: "long", year: "numeric" }
      ).format(now);
      if (lang === "ru") {
        hijriToday = rawFmt.replace(/г\.\s*до\s*н\.\s*э\.|г\./gi, "").trim() + " г. по Хиджре";
      } else if (lang === "en") {
        hijriToday = rawFmt.replace(/AH/gi, "").trim() + " AH";
      } else {
        hijriToday = rawFmt;
      }
    } catch (e) {}

    const events = {
      en: [["1 Muharram", "Islamic New Year"], ["10 Muharram", "Day of Ashura"], ["1 Ramadan", "Start of Holy Ramadan"], ["27 Ramadan", "Laylat al-Qadr"], ["1 Shawwal", "Eid al-Fitr"], ["9 Dhul Hijjah", "Day of Arafah"], ["10 Dhul Hijjah", "Eid al-Adha"]],
      ru: [["1 Мухаррам", "Исламский Новый год"], ["10 Мухаррам", "День Ашура"], ["1 Рамадан", "Начало священного Рамадана"], ["27 Рамадан", "Ночь предопределения (Ляйлятуль-Кадр)"], ["1 Шавваль", "Ид аль-Фитр (Ураза-байрам)"], ["9 Зуль-Хиджа", "День Арафа"], ["10 Зуль-Хиджа", "Ид аль-Адха (Курбан-байрам)"]],
      ar: [["١ محرم", "رأس السنة الهجرية"], ["١٠ محرم", "يوم عاشوراء"], ["١ رمضان", "بداية شهر رمضان المبارك"], ["٢٧ رمضان", "ليلة القدر"], ["١ شوال", "عيد الفطر المبارك"], ["٩ ذو الحجة", "يوم عرفة"], ["١٠ ذو الحجة", "عيد الأضحى المبارك"]]
    }[lang];

    box.replaceChildren();
    mk("div", "font-size:18px;font-weight:800;color:#f59e0b;margin-bottom:12px;", box, "📅 " + hijriToday);
    events.forEach(function (ev, idx) {
      const border = idx < events.length - 1 ? "border-bottom:1px solid #334155;" : "";
      const row = mk("div", "display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:10px 0;" + border, box);
      mk("span", "color:#38bdf8;font-weight:800;font-size:16px;white-space:nowrap;flex-shrink:0;", row, ev[0]);
      mk("span", "color:#f8fafc;font-size:16px;line-height:1.35;text-align:" + (lang === "ar" ? "left" : "right") + ";", row, ev[1]);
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
      ar: { net: "صافي المال الخاضع للزكاة:", below: "المبلغ أقل من النصاب — لا تجب فيه الزكاة.", due: "مقدار الزكاة الواجبة (2.5%):" }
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
})();
