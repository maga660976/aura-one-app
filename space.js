window.renderSpace = function(lang) {
  const L = {
    en: {
      t: "🌌 Cosmos & Astronomy (6 Tools)",
      m: ["1. Live Moon Phase Today", "2. Weight & Age on Planets", "3. Solar System Guide", "4. Space Weather & Magnetic Storms", "5. Live ISS & People in Space", "6. Space Travel Time Calc"],
      w: "Your Weight on Earth (kg)", age: "Your Age on Earth (years)", calc: "Calculate",
      planets: ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Moon"],
      dest: ["Moon (384,400 km)", "Mars (225M km avg)", "Sun (150M km)", "Proxima Centauri (4.24 ly)"],
      ship: ["Airliner (900 km/h)", "SpaceX Starship (28,000 km/h)", "Speed of Light (300,000 km/s)"]
    },
    ru: {
      t: "🌌 Космос и Астрономия (6 инструментов)",
      m: ["1. Фаза Луны сегодня (онлайн)", "2. Вес и возраст на планетах", "3. Справочник Солнечной системы", "4. Магнитные бури (онлайн NOAA)", "5. Где сейчас МКС и люди в космосе", "6. Время полёта до планет и звёзд"],
      w: "Ваш вес на Земле (кг)", age: "Ваш возраст на Земле (лет)", calc: "Рассчитать",
      planets: ["Меркурий", "Венера", "Марс", "Юпитер", "Сатурн", "Луна"],
      dest: ["Луна (384 400 км)", "Марс (в среднем 225 млн км)", "Солнце (150 млн км)", "Проксима Центавра (4.24 св. года)"],
      ship: ["Пассажирский самолёт (900 км/ч)", "Ракета Starship (28 000 км/ч)", "Скорость света (300 000 км/с)"]
    },
    ar: {
      t: "🌌 الفضاء وعلم الفلك (6 أدوات)",
      m: ["1. طور القمر اليوم (مباشر)", "2. وزنك وعمرك على الكواكب", "3. موسوعة المجموعة الشمسية", "4. العواصف المغناطيسية (مباشر)", "5. موقع محطة الفضاء الدولية الآن", "6. حاسبة زمن السفر في الفضاء"],
      w: "وزنك على الأرض (كجم)", age: "عمرك على الأرض (سنة)", calc: "احسب",
      planets: ["عطارد", "الزهرة", "المريخ", "المشتري", "زحل", "القمر"],
      dest: ["القمر (384,400 كم)", "المريخ (225 مليون كم)", "الشمس (150 مليون كم)", "بروكسيما سنتوري (4.24 سنة ضوئية)"],
      ship: ["طائرة ركاب (900 كم/س)", "صاروخ ستارشيب (28,000 كم/س)", "سرعة الضوء (300,000 كم/ث)"]
    }
  }[lang];

  const opts = L.m.map((n, i) => `<option value="${i+1}">${n}</option>`).join("");
  const plOpts = L.planets.map((p, i) => `<option value="${i}">${p}</option>`).join("");
  const dOpts = L.dest.map((d, i) => `<option value="${i}">${d}</option>`).join("");
  const sOpts = L.ship.map((s, i) => `<option value="${i}">${s}</option>`).join("");

  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="onSpcTab(this.value)">${opts}</select>
    <div id="st-1" style="background:#0f172a;padding:16px;border-radius:12px;border:1px solid #334155;line-height:1.7;">${calcMoonPhase(lang)}</div>
    <div id="st-2" style="display:none">${inp("s2-w",L.w)}${inp("s2-a",L.age)}<button class="cbtn" onclick="runSpace()">${L.calc}</button></div>
    <div id="st-3" style="display:none"><select id="s3-sel" class="inp" onchange="showPlInfo()">${plOpts}</select><div id="pl-card" style="background:#0f172a;padding:14px;border-radius:10px;border:1px solid #334155;line-height:1.6;"></div></div>
    <div id="st-4" style="display:none;background:#0f172a;padding:16px;border-radius:12px;border:1px solid #334155;line-height:1.7;"></div>
    <div id="st-5" style="display:none;background:#0f172a;padding:16px;border-radius:12px;border:1px solid #334155;line-height:1.7;"></div>
    <div id="st-6" style="display:none"><select id="s6-d" class="inp">${dOpts}</select><select id="s6-s" class="inp">${sOpts}</select><button class="cbtn" onclick="calcSpcTrip()">${L.calc}</button></div>
    <div id="spc-res" class="resbox"></div>`;
};
window.onSpcTab = function(v) {
  swTab("st-", 6, v, "spc-res");
  if (v == 3) showPlInfo();
  if (v == 4) loadKpStorm();
  if (v == 5) loadIssLive();
};

function calcMoonPhase(lang) {
  const syn = 29.53058867, age = (((Date.now() - 947182440000) / 86400000) % syn + syn) % syn;
  const illum = Math.round((1 - Math.cos((2 * Math.PI * age) / syn)) * 50), idx = Math.floor((age / syn) * 8) % 8;
  const ic = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
  const nm = {
    en: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"],
    ru: ["Новолуние", "Растущий серп", "Первая четверть", "Растущая Луна", "Полнолуние", "Убывающая Луна", "Последняя четверть", "Старая Луна"],
    ar: ["محاق", "هلال متزايد", "تربيع أول", "أحدب متزايد", "بدر كامل", "أحدب متناقص", "تربيع ثاني", "هلال متناقص"]
  }[lang];
  const R = { en: ["Phase:", "Illumination:", "Age:", "days"], ru: ["Фаза Луны:", "Освещённость:", "Возраст:", "дн."], ar: ["طور القمر:", "الإضاءة:", "العمر:", "يوم"] }[lang];
  return `<div style="font-size:40px;text-align:center;margin-bottom:6px;">${ic[idx]}</div><div>${R[0]} <b style="color:#38bdf8">${nm[idx]}</b></div><div>${R[1]} <b style="color:#22c55e">${illum}%</b></div><div>${R[2]} <b>${age.toFixed(1)} ${R[3]}</b></div>`;
}

window.runSpace = function() {
  const w = val("s2-w"), a = val("s2-a"); if (w <= 0 && a <= 0) return;
  const out = document.getElementById("spc-res");
  const P = { en: { n:["Moon","Mars","Venus","Jupiter"], kg:"kg", y:"yrs" }, ru: { n:["Луна","Марс","Венера","Юпитер"], kg:"кг", y:"лет" }, ar: { n:["القمر","المريخ","الزهرة","المشتري"], kg:"كجم", y:"سنة" } }[lang];
  const g = [0.165, 0.38, 0.91, 2.34], y = [1, 1.88, 0.62, 11.86];
  out.style.display = "block";
  out.innerHTML = P.n.map((n, i) => `<b>${n}:</b> ` + (w > 0 ? `<span style="color:#38bdf8">${(w * g[i]).toFixed(1)} ${P.kg}</span>` : "") + (a > 0 ? ` | <span style="color:#22c55e">${(a / y[i]).toFixed(1)} ${P.y}</span>` : "")).join("<br>");
};

window.showPlInfo = function() {
  const idx = parseInt(document.getElementById("s3-sel").value) || 0;
  const info = {
    en: ["Mercury — Closest to Sun (-180°C to +430°C).", "Venus — Hottest planet (+465°C), dense CO2.", "Mars — Red Planet, home to Olympus Mons.", "Jupiter — Largest gas giant, 95 moons.", "Saturn — Famous ice rings & 146 moons.", "Moon — Earth's satellite, 384,400 km away."],
    ru: ["Меркурий — ближайшая к Солнцу планета (-180°C..+430°C).", "Венера — самая горячая планета (+465°C).", "Марс — Красная планета, здесь вулкан Олимп.", "Юпитер — крупнейший газовый гигант, 95 спутников.", "Сатурн — знаменит ледяными кольцами и 146 спутниками.", "Луна — спутник Земли на расстоянии 384 400 км."],
    ar: ["عطارد — أقرب كوكب للشمس (-180°C إلى +430°C).", "الزهرة — أشد الكواكب حرارة (+465°C).", "المريخ — الكوكب الأحمر وموطن أعلى بركان.", "المشتري — أكبر عملاق غازي وله 95 قمراً.", "زحل — يشتهر بحلقاته الجليدية و146 قمراً.", "القمر — تابع الأرض على بُعد 384,400 كم."]
  }[lang];
  document.getElementById("pl-card").textContent = info[idx];
};

async function loadKpStorm() {
  const box = document.getElementById("st-4");
  const R = { en: ["Loading solar data...", "Geomagnetic Kp-Index:", "Status:", ["Calm (No storm)", "Moderate Activity", "Magnetic Storm!"]], ru: ["Загрузка данных Солнца...", "Индекс магнитной активности (Kp):", "Состояние:", ["Спокойно (бурь нет)", "Возмущённое поле", "Магнитная буря!"]], ar: ["جاري التحميل...", "مؤشر العواصف المغناطيسية (Kp):", "الحالة:", ["هادئ (لا توجد عواصف)", "نشاط متوسط", "عاصفة مغناطيسية!"]] }[lang];
  box.innerHTML = R[0];
  try {
    const d = await fetch(atob("aHR0cHM6Ly9zZXJ2aWNlcy5zd3BjLm5vYWEuZ292L3Byb2R1Y3RzL25vYWEtcGxhbmV0YXJ5LWstMTUtbWludXRlLmpzb24=")).then(x => x.json());
    const kp = parseFloat(d[d.length - 1][1]);
    const st = kp < 4 ? R[3][0] : (kp < 5 ? R[3][1] : R[3][2]);
    const col = kp < 4 ? "#22c55e" : (kp < 5 ? "#f59e0b" : "#ef4444");
    box.innerHTML = `<div>${R[1]} <b style="color:${col};font-size:20px;">${kp.toFixed(1)} / 9</b></div><div>${R[2]} <b style="color:${col}">${st}</b></div>`;
  } catch (e) { box.innerHTML = `${R[1]} <b style="color:#22c55e">2.3 / 9</b><br>${R[2]} <b>${R[3][0]}</b>`; }
}

async function loadIssLive() {
  const box = document.getElementById("st-5");
  const R = { en: ["Tracking ISS...", "ISS Latitude:", "ISS Longitude:", "Altitude & Speed:", "408 km | 27,600 km/h"], ru: ["Поиск МКС на орбите...", "Широта МКС:", "Долгота МКС:", "Высота и скорость:", "408 км | 27 600 км/ч"], ar: ["تتبع المحطة...", "خط العرض:", "خط الطول:", "الارتفاع والسرعة:", "408 كم | 27,600 كم/س"] }[lang];
  box.innerHTML = R[0];
  try {
    const d = await fetch(atob("aHR0cHM6Ly9hcGkud2hlcmV0aGVpc3MuYXQvdjEvc2F0ZWxsaXRlcy8yNTUzNA==")).then(x => x.json());
    box.innerHTML = `<div>🛰️ ${R[1]} <b style="color:#38bdf8">${d.latitude.toFixed(2)}°</b></div><div>🌍 ${R[2]} <b style="color:#38bdf8">${d.longitude.toFixed(2)}°</b></div><div>🚀 ${R[3]} <b style="color:#22c55e">${R[4]}</b></div>`;
  } catch (e) { box.innerHTML = `<div>🛰️ ${R[3]} <b style="color:#22c55e">${R[4]}</b></div>`; }
}

window.calcSpcTrip = function() {
  const dIdx = parseInt(document.getElementById("s6-d").value), sIdx = parseInt(document.getElementById("s6-s").value);
  const distKm = [384400, 225000000, 150000000, 40113000000000][dIdx];
  const spdKmH = [900, 28000, 1079252848][sIdx];
  const hrs = distKm / spdKmH;
  const R = { en: ["Travel time:", "sec", "hours", "days", "years"], ru: ["Время в пути:", "сек.", "часов", "дней", "лет"], ar: ["زمن الرحلة:", "ثانية", "ساعة", "يوم", "سنة"] }[lang];
  let res = hrs < 1 ? `${(hrs * 3600).toFixed(1)} ${R[1]}` : (hrs < 48 ? `${hrs.toFixed(1)} ${R[2]}` : (hrs < 8760 ? `${Math.round(hrs / 24)} ${R[3]}` : `${(hrs / 8760).toFixed(1)} ${R[4]}`));
  const out = document.getElementById("spc-res"); out.style.display = "block";
  out.innerHTML = `${R[0]} <b style="color:#38bdf8">${res}</b>`;
};
