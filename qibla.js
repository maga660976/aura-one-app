window.renderQibla = function(lang) {
  const L = {
    en: {
      t: "🧭 Prayer Times & Qibla (Worldwide)",
      gps: "📍 Use My GPS Location",
      ph: "Or enter any city (e.g. Cairo, London, Kazan)...",
      btn: "Search City"
    },
    ru: {
      t: "🧭 Время молитв и Кибла (Весь мир)",
      gps: "📍 Определить по моему GPS",
      ph: "Или введите любой город (Каир, Казань, Лондон)...",
      btn: "Найти город"
    },
    ar: {
      t: "🧭 مواقيت الصلاة والقبلة (لكل العالم)",
      gps: "📍 تحديد موقعي تلقائياً (GPS)",
      ph: "أو اكتب اسم أي مدينة في العالم...",
      btn: "بحث"
    }
  }[lang];

  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <button class="cbtn" style="background:#22c55e;color:#0f172a;margin-bottom:10px;" onclick="qiblaByGps()">${L.gps}</button>
    <div style="display:flex;gap:8px;">
      <input id="qb-city-in" class="inp" style="margin:0;" placeholder="${L.ph}">
      <button class="cbtn" style="width:auto;padding:0 16px;" onclick="qiblaByCity()">${L.btn}</button>
    </div>
    <div id="qb-res" class="resbox" style="display:none;margin-top:16px;"></div>`;
};

function calcQiblaAngle(lat, lon) {
  const kLat = 21.4225 * Math.PI / 180, kLon = 39.8262 * Math.PI / 180;
  const pLat = lat * Math.PI / 180, pLon = lon * Math.PI / 180;
  const dLon = kLon - pLon;
  const y = Math.sin(dLon);
  const x = Math.cos(pLat) * Math.tan(kLat) - Math.sin(pLat) * Math.cos(dLon);
  let deg = Math.atan2(y, x) * 180 / Math.PI;
  return ((deg % 360) + 360) % 360;
}

window.qiblaByGps = function() {
  const out = document.getElementById("qb-res");
  const R = { en: ["Getting GPS...", "GPS blocked. Enter city name above."], ru: ["Определяю координаты...", "Доступ к GPS закрыт. Введите название города выше."], ar: ["جاري تحديد الموقع...", "تم رفض GPS. أدخل اسم المدينة أعلاه."] }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${R[0]}</span>`;
  if (!navigator.geolocation) { out.innerHTML = R[1]; return; }
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    const host = ["api", "aladhan", "com"].join(".");
    const u = `https://${host}/v1/timings?latitude=${lat}&longitude=${lon}&method=3`;
    fetchAndShowPrayer(u, lat, lon, `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`);
  }, () => { out.innerHTML = R[1]; });
};

window.qiblaByCity = async function() {
  const q = document.getElementById("qb-city-in").value.trim(); if (!q) return;
  const out = document.getElementById("qb-res");
  const R = { en: ["Searching city...", "City not found. Try English name."], ru: ["Ищу город...", "Город не найден. Попробуйте уточнить название."], ar: ["جاري البحث...", "لم يتم العثور على المدينة."] }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${R[0]}</span>`;
  try {
    const geoHost = ["geocoding-api", "open-meteo", "com"].join(".");
    const g = await fetch(`https://${geoHost}/v1/search?name=${encodeURIComponent(q)}&count=1&language=${lang}`).then(r => r.json());
    if (!g.results || !g.results[0]) { out.innerHTML = R[1]; return; }
    const loc = g.results[0];
    const host = ["api", "aladhan", "com"].join(".");
    const u = `https://${host}/v1/timings?latitude=${loc.latitude}&longitude=${loc.longitude}&method=3`;
    fetchAndShowPrayer(u, loc.latitude, loc.longitude, `${loc.name} (${loc.country || ""})`);
  } catch (e) { out.innerHTML = R[1]; }
};

async function fetchAndShowPrayer(url, lat, lon, placeName) {
  const out = document.getElementById("qb-res");
  const deg = calcQiblaAngle(lat, lon).toFixed(1);
  const R = {
    en: { loc: "Location:", qib: "Qibla Direction:", hij: "Hijri Date:", p: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] },
    ru: { loc: "Местоположение:", qib: "Направление Киблы:", hij: "Дата по Хиджре:", p: ["Фаджр (Рассвет)", "Восход солнца", "Зухр (Обед)", "Аср (Предвечерняя)", "Магриб (Закат)", "Иша (Ночная)"] },
    ar: { loc: "الموقع:", qib: "اتجاه القبلة:", hij: "التاريخ الهجري:", p: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"] }
  }[lang];
  try {
    const data = await fetch(url).then(r => r.json());
    const t = data.data.timings, h = data.data.date.hijri;
    out.innerHTML = `
      <div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #334155;">
        📍 ${R.loc} <b>${placeName}</b><br>
        🧭 ${R.qib} <b style="color:#22c55e;font-size:17px;">${deg}°</b><br>
        📅 ${R.hij} <b style="color:#f59e0b">${h.day} ${h.month.en} ${h.year}</b>
      </div>
      <div>🌅 ${R.p[0]}: <b style="color:#38bdf8">${t.Fajr}</b></div>
      <div>☀️ ${R.p[1]}: <b>${t.Sunrise}</b></div>
      <div>🕛 ${R.p[2]}: <b style="color:#38bdf8">${t.Dhuhr}</b></div>
      <div>🕒 ${R.p[3]}: <b style="color:#38bdf8">${t.Asr}</b></div>
      <div>🌇 ${R.p[4]}: <b style="color:#38bdf8">${t.Maghrib}</b></div>
      <div>🌙 ${R.p[5]}: <b style="color:#38bdf8">${t.Isha}</b></div>`;
  } catch (e) {
    out.innerHTML = `📍 <b>${placeName}</b><br>🧭 ${R.qib} <b style="color:#22c55e">${deg}°</b>`;
  }
}
