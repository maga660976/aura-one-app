let qiblaAngle = 0;

window.renderQibla = function(lang) {
  const L = {
    en: {
      t: "🕌 Islamic Center", backMenu: "← All 9 Sections",
      tiles: [["🕌","Prayer Times"],["🧭","Live Qibla"],["📖","Holy Quran"],["📅","Hijri Calendar"],["💰","Zakat 2.5%"],["🤲","Azkar"],["✨","99 Names"],["📿","Hadith & Tasbih"],["💌","Eid Cards"]],
      gps: "📍 Detect My GPS", cityPh: "City (Mecca, Cairo, Riyadh)...", btnCity: "Show",
      reciters: ["Mishary Rashid Alafasy", "Abdul Basit Abdus Samad (Mujawwad)", "Maher Al Muaiqly"],
      zkCash: "Cash & Bank Savings", zkGold: "Gold & Silver Value", zkTrade: "Business Goods Value", zkDebt: "Debts to Subtract", zkNisab: "Current Nisab Threshold", zkBtn: "Calculate Zakat (2.5%)",
      hadithBtn: "Next Hadith ➔", reset: "Reset"
    },
    ru: {
      t: "🕌 Исламский центр", backMenu: "← Все 9 разделов",
      tiles: [["🕌","Время намаза"],["🧭","Живая Кибла"],["📖","Коран и Чтецы"],["📅","Календарь Хиджры"],["💰","Расчёт Закята"],["🤲","Азкары"],["✨","99 Имён Аллаха"],["📿","Хадисы и Тасбих"],["💌","Открытки"]],
      gps: "📍 Определить по GPS", cityPh: "Город (Мекка, Каир, Махачкала)...", btnCity: "Найти",
      reciters: ["Мишари Рашид аль-Афаси", "Абдул-Басит Абдус-Самад (Муджаввад)", "Махер аль-Муайкли"],
      zkCash: "Наличные и деньги на счетах", zkGold: "Стоимость золота и серебра", zkTrade: "Стоимость товаров для торговли", zkDebt: "Долги (вычитаются)", zkNisab: "Текущий порог Нисаба", zkBtn: "Рассчитать Закят (2.5%)",
      hadithBtn: "Следующий хадис ➔", reset: "Сбросить"
    },
    ar: {
      t: "🕌 المركز الإسلامي", backMenu: "كل الأقسام (9) →",
      tiles: [["🕌","مواقيت الصلاة"],["🧭","بوصلة القبلة"],["📖","القرآن الكريم"],["📅","التقويم الهجري"],["💰","حاسبة الزكاة"],["🤲","حصن المسلم"],["✨","أسماء الله الحسنى"],["📿","أحاديث ومسبحة"],["💌","بطاقات تهنئة"]],
      gps: "📍 تحديد موقعي GPS", cityPh: "المدينة (مكة، القاهرة، الرياض)...", btnCity: "عرض",
      reciters: ["مشاري راشد العفاسي", "عبد الباسط عبد الصمد (مجود)", "ماهر المعيقلي"],
      zkCash: "النقد والمدخرات البنكية", zkGold: "قيمة الذهب والفضة", zkTrade: "عروض التجارة والبضائع", zkDebt: "الديون المستحقة عليك", zkNisab: "نصاب الزكاة الحالي", zkBtn: "احسب الزكاة (2.5%)",
      hadithBtn: "الحديث التالي ➔", reset: "تصفير"
    }
  }[lang];

  const gridHtml = L.tiles.map((item, i) =>
    "<div onclick='openIslCard(" + (i + 1) + ")' style='background:#0f172a;border:1px solid #334155;border-radius:14px;padding:14px 8px;text-align:center;cursor:pointer;'>" +
    "<div style='font-size:28px;margin-bottom:6px;'>" + item[0] + "</div>" +
    "<div style='font-size:14px;font-weight:700;color:#f8fafc;line-height:1.2;'>" + item[1] + "</div></div>"
  ).join("");

  const recOpts = L.reciters.map((r, i) => "<option value='" + i + "'>" + r + "</option>").join("");
  setTimeout(() => { initQuranList(lang); renderHijriCal(lang); renderAzkar(lang); renderNames99(lang); showHadith(lang, 0); }, 50);

  return "<h2 style='margin-bottom:14px;font-size:22px;'>" + L.t + "</h2>" +
    "<div id='isl-grid' style='display:grid;grid-template-columns:repeat(3,1fr);gap:10px;'>" + gridHtml + "</div>" +
    "<button id='isl-back-btn' class='cbtn' style='display:none;background:#334155;color:#fff;margin-bottom:14px;padding:10px;font-size:15px;' onclick='backIslGrid()'>" + L.backMenu + "</button>" +

    "<div id='isl-1' style='display:none'>" +
      "<button class='cbtn' style='background:#22c55e;margin-bottom:10px;' onclick='loadPrayerGPS()'>" + L.gps + "</button>" +
      "<div style='display:flex;gap:8px;'><input id='isl-city' class='inp' style='margin:0;' placeholder='" + L.cityPh + "'><button class='cbtn' style='width:auto;padding:0 16px;' onclick='loadPrayerCity()'>" + L.btnCity + "</button></div>" +
      "<div id='isl-p-res' class='resbox' style='display:block;margin-top:12px;'></div>" +
    "</div>" +

    "<div id='isl-2' style='display:none;text-align:center;'>" +
      "<button class='cbtn' style='background:#f59e0b;margin-bottom:14px;' onclick='startLiveCompass()'>🧭 " + (lang === "ru" ? "Включить живой компас" : (lang === "ar" ? "تشغيل البوصلة الحية" : "Activate Live Compass")) + "</button>" +
      "<div id='qibla-deg' style='font-size:20px;font-weight:800;color:#38bdf8;margin-bottom:12px;'>Kaaba: 136°</div>" +
      "<div style='width:230px;height:230px;margin:0 auto;border-radius:50%;border:4px solid #38bdf8;background:#0f172a;position:relative;display:flex;align-items:center;justify-content:center;'>" +
        "<div style='position:absolute;top:8px;font-weight:800;color:#ef4444;'>N</div>" +
        "<div id='qibla-arrow' style='font-size:64px;transition:transform 0.15s ease-out;'>🕋</div>" +
      "</div>" +
      "<div id='compass-hint' style='margin-top:12px;font-size:14px;color:#94a3b8;'></div>" +
    "</div>" +

    "<div id='isl-3' style='display:none'>" +
      "<select id='qr-reciter' class='inp' onchange='playSurahAudio()'>" + recOpts + "</select>" +
      "<select id='qr-surah' class='inp' style='border-color:#f59e0b;' onchange='loadSurahText()'></select>" +
      "<audio id='qr-audio' controls style='width:100%;margin-bottom:12px;border-radius:10px;'></audio>" +
      "<div id='qr-text' class='resbox' style='display:block;max-height:380px;overflow-y:auto;'></div>" +
    "</div>" +

    "<div id='isl-4' style='display:none'><div id='hijri-box' class='resbox' style='display:block;margin-top:0;'></div></div>" +

    "<div id='isl-5' style='display:none'>" +
      "<input id='zk-c' class='inp' type='number' placeholder='" + L.zkCash + "'>" +
      "<input id='zk-g' class='inp' type='number' placeholder='" + L.zkGold + "'>" +
      "<input id='zk-t' class='inp' type='number' placeholder='" + L.zkTrade + "'>" +
      "<input id='zk-d' class='inp' type='number' placeholder='" + L.zkDebt + "'>" +
      "<input id='zk-n' class='inp' type='number' placeholder='" + L.zkNisab + "'>" +
      "<button class='cbtn' onclick='calcZakat()'>" + L.zkBtn + "</button>" +
      "<div id='zk-res' class='resbox'></div>" +
    "</div>" +

    "<div id='isl-6' style='display:none'><div id='azkar-box' class='resbox' style='display:block;margin-top:0;max-height:420px;overflow-y:auto;'></div></div>" +
    "<div id='isl-7' style='display:none'><div id='names-box' class='resbox' style='display:block;margin-top:0;max-height:420px;overflow-y:auto;'></div></div>" +

    "<div id='isl-8' style='display:none;text-align:center;'>" +
      "<div id='hd-box' class='resbox' style='display:block;margin-top:0;margin-bottom:12px;text-align:left;'></div>" +
      "<button class='cbtn' style='margin-bottom:18px;' onclick='nextHadith()'>" + L.hadithBtn + "</button>" +
      "<select id='ts-phrase' class='inp'><option>سُبْحَانَ اللَّهِ (SubhanAllah)</option><option>الْحَمْدُ لِلَّهِ (Alhamdulillah)</option><option>اللَّهُ أَكْبَرُ (Allahu Akbar)</option><option>أَسْتَغْفِرُ اللَّهَ (Astaghfirullah)</option><option>لَا إِلَٰهَ إِلَّا اللَّهُ (La ilaha illallah)</option></select>" +
      "<div id='ts-num' style='font-size:52px;font-weight:900;color:#38bdf8;margin:10px 0;'>0</div>" +
      "<button class='cbtn' style='height:80px;font-size:24px;background:#22c55e;margin-bottom:10px;' onclick='tapTasbih()'>📿 +1</button>" +
      "<button class='cbtn' style='background:#334155;color:#fff;' onclick='resetTasbih()'>" + L.reset + "</button>" +
    "</div>" +

    "<div id='isl-9' style='display:none'>" + (window.renderEidCards ? renderEidCards(lang) : "") + "</div>";
};
window.openIslCard = function(v) {
  document.getElementById("isl-grid").style.display = "none";
  document.getElementById("isl-back-btn").style.display = "block";
  for (let i = 1; i <= 9; i++) {
    const el = document.getElementById("isl-" + i);
    if (el) el.style.display = (i == v) ? "block" : "none";
  }
  if (v == 1 && !document.getElementById("isl-p-res").innerHTML) loadPrayerCity("Mecca");
  if (v == 9 && window.drawIslamicCard) drawIslamicCard(lang);
};

window.backIslGrid = function() {
  for (let i = 1; i <= 9; i++) {
    const el = document.getElementById("isl-" + i);
    if (el) el.style.display = "none";
  }
  document.getElementById("isl-back-btn").style.display = "none";
  document.getElementById("isl-grid").style.display = "grid";
};

function calcQiblaBearing(lat, lon) {
  const mLat = 21.4225 * Math.PI / 180, mLon = 39.8262 * Math.PI / 180;
  const uLat = lat * Math.PI / 180, uLon = lon * Math.PI / 180;
  const dLon = mLon - uLon;
  const y = Math.sin(dLon) * Math.cos(mLat);
  const x = Math.cos(uLat) * Math.sin(mLat) - Math.sin(uLat) * Math.cos(mLat) * Math.cos(dLon);
  return Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
}

window.loadPrayerGPS = function() {
  const box = document.getElementById("isl-p-res"); box.innerHTML = "GPS...";
  if (!navigator.geolocation) { box.innerHTML = "GPS unavailable"; return; }
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    qiblaAngle = calcQiblaBearing(lat, lon);
    document.getElementById("qibla-deg").textContent = "Kaaba: " + qiblaAngle + "°";
    renderPrayerData("https://" + ["api", "aladhan", "com"].join(".") + "/v1/timings?latitude=" + lat + "&longitude=" + lon + "&method=4", "GPS");
  }, () => { loadPrayerCity("Mecca"); });
};

window.loadPrayerCity = function(defCity) {
  const c = defCity || document.getElementById("isl-city").value.trim() || "Mecca";
  renderPrayerData("https://" + ["api", "aladhan", "com"].join(".") + "/v1/timingsByCity?city=" + encodeURIComponent(c) + "&country=&method=4", c);
};

async function renderPrayerData(url, label) {
  const box = document.getElementById("isl-p-res"); box.innerHTML = "⏳...";
  try {
    const d = await fetch(url).then(r => r.json());
    if (!d || !d.data) { box.innerHTML = "City not found"; return; }
    const t = d.data.timings, h = d.data.date.hijri;
    if (d.data.meta) {
      qiblaAngle = calcQiblaBearing(d.data.meta.latitude, d.data.meta.longitude);
      const degEl = document.getElementById("qibla-deg");
      if (degEl) degEl.textContent = "Kaaba: " + qiblaAngle + "°";
    }
    const hijriStr = h.day + " " + (lang === "ar" ? h.month.ar : h.month.en) + " " + h.year + " AH";
    const names = lang === "ru" ? ["Фаджр", "Восход", "Зухр", "Аср", "Магриб", "Иша"] : (lang === "ar" ? ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"] : ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]);
    box.innerHTML = "<div style='color:#f59e0b;font-weight:800;margin-bottom:6px;'>📅 " + hijriStr + "</div>" +
      "<div style='color:#38bdf8;font-size:15px;margin-bottom:10px;'>📍 " + label + "</div>" +
      "<div>🌅 " + names[0] + ": <b>" + t.Fajr + "</b></div><div>☀️ " + names[1] + ": <b>" + t.Sunrise + "</b></div>" +
      "<div>🕛 " + names[2] + ": <b>" + t.Dhuhr + "</b></div><div>🌤️ " + names[3] + ": <b>" + t.Asr + "</b></div>" +
      "<div>🌇 " + names[4] + ": <b>" + t.Maghrib + "</b></div><div>🌙 " + names[5] + ": <b>" + t.Isha + "</b></div>";
  } catch (e) { box.innerHTML = "Network error"; }
}

window.startLiveCompass = function() {
  const hint = document.getElementById("compass-hint");
  hint.textContent = lang === "ru" ? "Держите телефон ровно горизонтально..." : (lang === "ar" ? "أمسك الهاتف بشكل أفقي..." : "Hold phone flat...");
  const handler = (e) => {
    const heading = e.webkitCompassHeading || (e.alpha ? (360 - e.alpha) : 0);
    const arr = document.getElementById("qibla-arrow");
    if (arr) arr.style.transform = "rotate(" + ((qiblaAngle - heading + 360) % 360) + "deg)";
  };
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    DeviceOrientationEvent.requestPermission().then(res => { if (res === "granted") window.addEventListener("deviceorientation", handler, true); });
  } else {
    window.addEventListener("deviceorientationabsolute", handler, true);
    window.addEventListener("deviceorientation", handler, true);
  }
};

window.renderHijriCal = function(lng) {
  const box = document.getElementById("hijri-box"); if (!box) return;
  const now = new Date();
  let hijriToday = "";
  try { hijriToday = new Intl.DateTimeFormat(lng === "ar" ? "ar-SA-u-ca-islamic" : (lng === "ru" ? "ru-RU-u-ca-islamic" : "en-US-u-ca-islamic"), { day: "numeric", month: "long", year: "numeric" }).format(now); } catch (e) { hijriToday = "Hijri Calendar"; }
  const events = {
window.openIslCard = function(v) {
  document.getElementById("isl-grid").style.display = "none";
  document.getElementById("isl-back-btn").style.display = "block";
  for (let i = 1; i <= 9; i++) {
    const el = document.getElementById("isl-" + i);
    if (el) el.style.display = (i == v) ? "block" : "none";
  }
  if (v == 1 && !document.getElementById("isl-p-res").innerHTML) loadPrayerCity("Mecca");
  if (v == 3 && window.initMushafUI) initMushafUI(lang);
  if (v == 9 && window.drawIslamicCard) drawIslamicCard(lang);
};

window.backIslGrid = function() {
  for (let i = 1; i <= 9; i++) {
    const el = document.getElementById("isl-" + i);
    if (el) el.style.display = "none";
  }
  document.getElementById("isl-back-btn").style.display = "none";
  document.getElementById("isl-grid").style.display = "grid";
};

function calcQiblaBearing(lat, lon) {
  const mLat = 21.4225 * Math.PI / 180, mLon = 39.8262 * Math.PI / 180;
  const uLat = lat * Math.PI / 180, uLon = lon * Math.PI / 180;
  const dLon = mLon - uLon;
  const y = Math.sin(dLon) * Math.cos(mLat);
  const x = Math.cos(uLat) * Math.sin(mLat) - Math.sin(uLat) * Math.cos(mLat) * Math.cos(dLon);
  return Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
}

window.loadPrayerGPS = function() {
  const box = document.getElementById("isl-p-res"); box.innerHTML = "GPS...";
  if (!navigator.geolocation) { box.innerHTML = "GPS unavailable"; return; }
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    qiblaAngle = calcQiblaBearing(lat, lon);
    document.getElementById("qibla-deg").textContent = "Kaaba: " + qiblaAngle + "°";
    renderPrayerData("https://" + ["api", "aladhan", "com"].join(".") + "/v1/timings?latitude=" + lat + "&longitude=" + lon + "&method=4", "GPS");
  }, () => { loadPrayerCity("Mecca"); });
};

window.loadPrayerCity = function(defCity) {
  const c = defCity || document.getElementById("isl-city").value.trim() || "Mecca";
  renderPrayerData("https://" + ["api", "aladhan", "com"].join(".") + "/v1/timingsByCity?city=" + encodeURIComponent(c) + "&country=&method=4", c);
};

async function renderPrayerData(url, label) {
  const box = document.getElementById("isl-p-res"); box.innerHTML = "⏳...";
  try {
    const d = await fetch(url).then(r => r.json());
    if (!d || !d.data) { box.innerHTML = "City not found"; return; }
    const t = d.data.timings, h = d.data.date.hijri;
    if (d.data.meta) {
      qiblaAngle = calcQiblaBearing(d.data.meta.latitude, d.data.meta.longitude);
      const degEl = document.getElementById("qibla-deg");
      if (degEl) degEl.textContent = "Kaaba: " + qiblaAngle + "°";
    }
    const hijriStr = h.day + " " + (lang === "ar" ? h.month.ar : h.month.en) + " " + h.year + " AH";
    const names = lang === "ru" ? ["Фаджр", "Восход", "Зухр", "Аср", "Магриб", "Иша"] : (lang === "ar" ? ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"] : ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]);
    box.innerHTML = "<div style='color:#f59e0b;font-weight:800;margin-bottom:6px;'>📅 " + hijriStr + "</div>" +
      "<div style='color:#38bdf8;font-size:15px;margin-bottom:10px;'>📍 " + label + "</div>" +
      "<div>🌅 " + names[0] + ": <b>" + t.Fajr + "</b></div><div>☀️ " + names[1] + ": <b>" + t.Sunrise + "</b></div>" +
      "<div>🕛 " + names[2] + ": <b>" + t.Dhuhr + "</b></div><div>🌤️ " + names[3] + ": <b>" + t.Asr + "</b></div>" +
      "<div>🌇 " + names[4] + ": <b>" + t.Maghrib + "</b></div><div>🌙 " + names[5] + ": <b>" + t.Isha + "</b></div>";
  } catch (e) { box.innerHTML = "Network error"; }
}

window.startLiveCompass = function() {
  const hint = document.getElementById("compass-hint");
  hint.textContent = lang === "ru" ? "Держите телефон ровно горизонтально..." : (lang === "ar" ? "أمسك الهاتف بشكل أفقي..." : "Hold phone flat...");
  const handler = (e) => {
    const heading = e.webkitCompassHeading || (e.alpha ? (360 - e.alpha) : 0);
    const arr = document.getElementById("qibla-arrow");
    if (arr) arr.style.transform = "rotate(" + ((qiblaAngle - heading + 360) % 360) + "deg)";
  };
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    DeviceOrientationEvent.requestPermission().then(res => { if (res === "granted") window.addEventListener("deviceorientation", handler, true); });
  } else {
    window.addEventListener("deviceorientationabsolute", handler, true);
    window.addEventListener("deviceorientation", handler, true);
  }
};

window.renderHijriCal = function(lng) {
  const box = document.getElementById("hijri-box"); if (!box) return;
  const now = new Date();
  let hijriToday = "";
  try { hijriToday = new Intl.DateTimeFormat(lng === "ar" ? "ar-SA-u-ca-islamic" : (lng === "ru" ? "ru-RU-u-ca-islamic" : "en-US-u-ca-islamic"), { day: "numeric", month: "long", year: "numeric" }).format(now); } catch (e) { hijriToday = "Hijri Calendar"; }
  const events = {
    en: [["1 Muharram", "Islamic New Year"], ["10 Muharram", "Day of Ashura"], ["1 Ramadan", "Start of Holy Ramadan"], ["27 Ramadan", "Laylat al-Qadr"], ["1 Shawwal", "Eid al-Fitr"], ["9 Dhul Hijjah", "Day of Arafah"], ["10 Dhul Hijjah", "Eid al-Adha"]],
    ru: [["1 Мухаррам", "Исламский Новый год"], ["10 Мухаррам", "День Ашура"], ["1 Рамадан", "Начало поста Рамадан"], ["27 Рамадан", "Ночь Предопределения (Ляйлят аль-Кадр)"], ["1 Шавваль", "Ураза-байрам (Ид аль-Фитр)"], ["9 Зуль-Хиджа", "День Арафа"], ["10 Зуль-Хиджа", "Курбан-байрам (Ид аль-Адха)"]],
    ar: [["1 محرم", "رأس السنة الهجرية"], ["10 محرم", "يوم عاشوراء"], ["1 رمضان", "بداية شهر رمضان المبارك"], ["27 رمضان", "ليلة القدر"], ["1 شوال", "عيد الفطر المبارك"], ["9 ذو الحجة", "يوم عرفة"], ["10 ذو الحجة", "عيد الأضحى المبارك"]]
  }[lng];
  box.innerHTML = "<div style='color:#f59e0b;font-size:19px;font-weight:800;margin-bottom:12px;'>📅 " + hijriToday + "</div>" +
    events.map(ev => "<div style='padding:8px 0;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;'><b style='color:#38bdf8;'>" + ev[0] + "</b><span>" + ev[1] + "</span></div>").join("");
};

window.calcZakat = function() {
  const total = (val("zk-c") + val("zk-g") + val("zk-t")) - val("zk-d");
  const nisab = val("zk-n");
  const out = document.getElementById("zk-res"); out.style.display = "block";
  const T = {
    en: ["Net Zakatable Wealth:", "Zakat Due (2.5%):", "Below Nisab — Zakat is not obligatory."],
    ru: ["Чистое облагаемое имущество:", "Сумма Закята к выплате (2.5%):", "Ниже порога Нисаба — выплата Закята не обязательна."],
    ar: ["صافي المال الخاضع للزكاة:", "مقدار الزكاة الواجبة (2.5%):", "المبلغ أقل من النصاب — لا تجب فيه الزكاة."]
  }[lang];
  if (total <= 0 || (nisab > 0 && total < nisab)) {
    out.innerHTML = T[0] + " <b>" + Math.max(0, total).toFixed(2) + "</b><br><span style='color:#f59e0b'>" + T[2] + "</span>";
  } else {
    out.innerHTML = T[0] + " <b>" + total.toFixed(2) + "</b><br>" + T[1] + " <b style='color:#22c55e;font-size:21px;'>" + (total * 0.025).toFixed(2) + "</b>";
  }
};
  
};
async function initQuranList(lng) {
  const sel = document.getElementById("qr-surah");
  if (!sel || sel.options.length > 0) return;
  try {
    const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/surah").then(r => r.json());
    if (d && d.data) {
      sel.innerHTML = d.data.map(s => "<option value='" + s.number + "'>" + s.number + ". " + s.name + " (" + s.englishName + ")</option>").join("");
      loadSurahText();
    }
  } catch (e) {}
}

window.loadSurahText = async function() {
  const num = document.getElementById("qr-surah").value || "1";
  const box = document.getElementById("qr-text"); box.innerHTML = "⏳...";
  playSurahAudio();
  const ed = lang === "ru" ? "ru.kuliev" : (lang === "ar" ? "ar.muyassar" : "en.sahih");
  try {
    const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/surah/" + num + "/editions/quran-uthmani," + ed).then(r => r.json());
    if (d && d.data && d.data.length >= 2) {
      const arAyahs = d.data[0].ayahs, trAyahs = d.data[1].ayahs;
      box.innerHTML = arAyahs.map((a, i) =>
        "<div style='padding:14px 0;border-bottom:1px solid #1e293b;'>" +
        "<div style='font-family:\"Amiri Quran\",serif;font-size:28px;text-align:right;color:#fde68a;line-height:2.2;margin-bottom:8px;direction:rtl;'>" + a.text + " <span style='color:#38bdf8;font-size:18px;font-family:sans-serif;'>﴿" + a.numberInSurah + "﴾</span></div>" +
        (lang !== "ar" ? "<div style='font-size:16px;color:#e2e8f0;line-height:1.55;'>" + trAyahs[i].text + "</div>" : "") + "</div>"
      ).join("");
    }
  } catch (e) { box.innerHTML = "Error loading surah."; }
};

window.playSurahAudio = function() {
  const num = String(document.getElementById("qr-surah").value || "1").padStart(3, "0");
  const rec = document.getElementById("qr-reciter").value;
  const servers = [
    "https://" + ["server8", "mp3quran", "net"].join(".") + "/afs/" + num + ".mp3",
    "https://" + ["server7", "mp3quran", "net"].join(".") + "/basit/Almusshaf-Al-Mojawwad/" + num + ".mp3",
    "https://" + ["server12", "mp3quran", "net"].join(".") + "/maher/" + num + ".mp3"
  ];
  const au = document.getElementById("qr-audio");
  if (au) au.src = servers[rec] || servers[0];
};

window.renderAzkar = function(lng) {
  const box = document.getElementById("azkar-box"); if (!box) return;
  const list = [
    { ar: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", ru: "Утренний зикр: «Мы дожили до утра, и этим утром власть принадлежит Аллаху, и хвала Аллаху, нет бога, достойного поклонения, кроме Одного лишь Аллаха, у Которого нет сотоварища».", en: "Morning Dhikr: We have reached the morning and at this very time unto Allah belongs all sovereignty, and all praise is for Allah." },
    { ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ (3 مرات)", ru: "Защита (3 раза утром и вечером): «С именем Аллаха, с именем Которого ничто не причинит вреда ни на земле, ни на небе, ведь Он — Слышащий, Знающий!»", en: "Protection (3 times): In the name of Allah with whose name nothing is harmed on earth nor in the heavens, and He is The All-Hearing, The All-Knowing." },
    { ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ (سيد الاستغفار)", ru: "Господин покаяния (Саййид аль-Истигфар): «О Аллах, Ты — Господь мой, и нет бога, достойного поклонения, кроме Тебя; Ты создал меня, а я — Твой раб...»", en: "Master Supplication for Forgiveness: O Allah, You are my Lord, none has the right to be worshipped except You, You created me and I am Your servant." }
  ];
  box.innerHTML = list.map(z => "<div style='padding:10px 0;border-bottom:1px solid #1e293b;'><div style='font-size:21px;text-align:right;color:#38bdf8;line-height:1.8;margin-bottom:6px;'>" + z.ar + "</div>" + (lng !== "ar" ? "<div style='font-size:15px;color:#e2e8f0;'>" + z[lng] + "</div>" : "") + "</div>").join("");
};

window.renderNames99 = function(lng) {
  const box = document.getElementById("names-box"); if (!box) return;
  const names = [
    ["الرَّحْمَنُ", "Ар-Рахман — Всемилостивый", "Ar-Rahman — The Entirely Merciful"],
    ["الرَّحِيمُ", "Ар-Рахим — Милосердный", "Ar-Rahim — The Especially Merciful"],
    ["الْمَلِكُ", "Аль-Малик — Царь всего сущего", "Al-Malik — The King and Owner of Dominion"],
    ["الْقُدُّوسُ", "Аль-Куддус — Пресвятой", "Al-Quddus — The Absolutely Pure"],
    ["السَّلَامُ", "Ас-Салям — Дарующий мир", "As-Salam — The Source of Peace"],
    ["الْمُؤْمِنُ", "Аль-Муъмин — Оберегающий", "Al-Mu'min — The One Who gives Emaan and Security"],
    ["الْعَزِيزُ", "Аль-Азиз — Могущественный", "Al-Aziz — The All Mighty"],
    ["الْجَبَّارُ", "Аль-Джаббар — Могучий", "Al-Jabbar — The Compeller"],
    ["الرَّزَّاقُ", "Ар-Раззак — Наделяющий уделом", "Ar-Razzaq — The Provider"],
    ["الْغَفُورُ", "Аль-Гафур — Всепрощающий", "Al-Ghafur — The Great Forgiver"]
  ];
  box.innerHTML = names.map((n, i) => "<div style='padding:8px 0;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;'><span>" + (i + 1) + ". " + (lng === "ru" ? n[1] : (lng === "en" ? n[2] : "")) + "</span><b style='font-size:22px;color:#f59e0b;'>" + n[0] + "</b></div>").join("");
};

const HADITHS = [
  { ar: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى", ru: "«Поистине, дела оцениваются только по намерениям, и, поистине, каждому человеку достанется лишь то, что он намеревался обрести». (Аль-Бухари, Муслим)", en: "“Actions are judged by intentions, and every person will get the reward according to what they intended.” (Bukhari & Muslim)" },
  { ar: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", ru: "«Лучшим из вас является тот, кто изучал Коран и обучал ему других». (Аль-Бухари)", en: "“The best among you are those who learn the Quran and teach it.” (Bukhari)" },
  { ar: "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ", ru: "«Доброе слово — это тоже милостыня (садака)». (Аль-Бухари, Муслим)", en: "“A good word is charity.” (Bukhari & Muslim)" }
];
let hIdx = 0;
window.showHadith = function(lng, idx) {
  const box = document.getElementById("hd-box"); if (!box) return;
  const h = HADITHS[idx % HADITHS.length];
  box.innerHTML = "<div style='font-size:21px;text-align:right;color:#f59e0b;line-height:1.8;margin-bottom:10px;'>" + h.ar + "</div>" + (lng !== "ar" ? "<div style='font-size:16px;color:#f8fafc;line-height:1.6;'>" + h[lng] + "</div>" : "");
};
window.nextHadith = function() { hIdx++; showHadith(lang, hIdx); };

let tsCount = 0;
window.tapTasbih = function() { tsCount++; document.getElementById("ts-num").textContent = tsCount; if (navigator.vibrate) navigator.vibrate(30); };
window.resetTasbih = function() { tsCount = 0; document.getElementById("ts-num").textContent = "0"; };
