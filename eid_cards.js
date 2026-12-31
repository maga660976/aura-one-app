/* AURA ONE — Clean Islamic & Greeting Cards */
(function () {
  "use strict";

  // Amiri правильно рисует огласовки обычного арабского текста
  const CARD_FONT = "'Amiri', 'Noto Naskh Arabic', serif";
  let cardFontReady = null;
  function loadCardFont() {
    if (!cardFontReady) {
      cardFontReady = new Promise(function (done) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap";
        link.onload = link.onerror = done;
        document.head.appendChild(link);
      }).then(function () {
        if (!document.fonts || !document.fonts.load) return null;
        return Promise.all([document.fonts.load("44px Amiri", "بِسْمِ"), document.fonts.load("bold 78px Amiri", "عِيدُ")]);
      });
    }
    return cardFontReady;
  }

  const OCCASIONS = [
    {
      id: "fitr",
      label: { en: "Eid al-Fitr", ru: "Ид аль-Фитр (Ураза-байрам)", ar: "عيد الفطر المبارك" },
      arTitle: "عِيدُ فِطْرٍ مُبَارَكٌ",
      sub: { en: "May Allah accept your fasting and good deeds", ru: "Да примет Аллах ваш пост и благие деяния", ar: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ صَالِحَ الْأَعْمَالِ" }
    },
    {
      id: "adha",
      label: { en: "Eid al-Adha", ru: "Ид аль-Адха (Курбан-байрам)", ar: "عيد الأضحى المبارك" },
      arTitle: "عِيدُ أَضْحَى مُبَارَكٌ",
      sub: { en: "Wishing you peace, blessings and joy", ru: "Мира, благословения и радости вашему дому", ar: "كُلُّ عَامٍ وَأَنْتُمْ بِخَيْرٍ وَصِحَّةٍ وَسَعَادَةٍ" }
    },
    {
      id: "ramadan",
      label: { en: "Ramadan Kareem", ru: "Рамадан Карим", ar: "رمضان كريم" },
      arTitle: "رَمَضَانُ كَرِيمٌ",
      sub: { en: "A month of mercy, forgiveness and light", ru: "Месяц милости, прощения и света", ar: "شَهْرُ الرَّحْمَةِ وَالْمَغْفِرَةِ وَالْعِتْقِ مِنَ النَّارِ" }
    },
    {
      id: "jumuah",
      label: { en: "Jumu'ah Mubarak", ru: "Благословенная пятница", ar: "جمعة مباركة" },
      arTitle: "جُمُعَةٌ مُبَارَكَةٌ",
      sub: { en: "May your Friday be filled with light and barakah", ru: "Пусть эта пятница будет наполнена светом и баракатом", ar: "أَنَارَ اللَّهُ جُمُعَتَكُمْ بِالْقُرْآنِ وَالذِّكْرِ" }
    },
    {
      id: "nikah",
      label: { en: "Nikah / Wedding", ru: "Никах / Свадьба", ar: "زواج مبارك" },
      arTitle: "بَارَكَ اللَّهُ لَكُمَا",
      sub: { en: "May Allah unite you in goodness and love", ru: "Да объединит вас Аллах во благе и любви", ar: "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ" }
    },
    {
      id: "baby",
      label: { en: "Newborn Blessing", ru: "Рождение ребёнка", ar: "مولود مبارك" },
      arTitle: "بُورِكَ لَكُمْ فِي الْمَوْهُوبِ",
      sub: { en: "May this child grow in faith and righteousness", ru: "Пусть малыш растёт здоровым и праведным", ar: "جَعَلَهُ اللَّهُ مِنْ الصَّالِحِينَ الْبَارِّينَ" }
    },
    {
      id: "hajj",
      label: { en: "Hajj / Umrah", ru: "Хадж / Умра", ar: "حج مبرور وعمرة مقبولة" },
      arTitle: "حَجٌّ مَبْرُورٌ وَسَعْيٌ مَشْكُورٌ",
      sub: { en: "May your pilgrimage be accepted and rewarded", ru: "Да примет Аллах ваше паломничество", ar: "تَقَبَّلَ اللَّهُ طَاعَتَكُمْ وَرَدَّكُمْ سَالِمِينَ" }
    },
    {
      id: "dua",
      label: { en: "Warm Dua & Barakah", ru: "Доброе пожелание", ar: "دعاء بالخير والبركة" },
      arTitle: "جَزَاكُمُ اللَّهُ خَيْرًا",
      sub: { en: "May Allah grant you health, peace and success", ru: "Да дарует вам Аллах здоровье, мир и благополучие", ar: "حَفِظَكُمُ اللَّهُ وَرَعَاكُمْ وَبَارَكَ فِي أَهْلِكُمْ" }
    }
  ];

  const STYLES = [
    { id: "mosque", name: { en: "1. 🕌 Midnight Mosque", ru: "1. 🕌 Ночная мечеть", ar: "1. 🕌 مسجد الليل" }, bg1: "#071324", bg2: "#123456", gold: "#f59e0b", txt: "#f8fafc", art: "mosque" },
    { id: "kaaba", name: { en: "2. 🕋 Kiswah Black & Gold", ru: "2. 🕋 Кисва Каабы", ar: "2. 🕋 كسوة الكعبة" }, bg1: "#09090b", bg2: "#1c1917", gold: "#eab308", txt: "#fefce8", art: "kaaba" },
    { id: "pearl", name: { en: "3. 🤍 Royal Pearl & Gold", ru: "3. 🤍 Жемчуг и золото", ar: "3. 🤍 لؤلؤ وذهب" }, bg1: "#fdfbf7", bg2: "#f3e8d2", gold: "#b45309", txt: "#292524", art: "arch" },
    { id: "emerald", name: { en: "4. 💚 Medina Emerald", ru: "4. 💚 Изумруд Медины", ar: "4. 💚 زمرد المدينة" }, bg1: "#042f2e", bg2: "#065f46", gold: "#fbbf24", txt: "#ecfdf5", art: "mandala" },
    { id: "lanterns", name: { en: "5. 🏮 Velvet & Lanterns", ru: "5. 🏮 Бордовый бархат", ar: "5. 🏮 فوانيس رمضان" }, bg1: "#2e0814", bg2: "#581329", gold: "#fcd34d", txt: "#fff1f2", art: "lanterns" },
    { id: "desert", name: { en: "6. 🌅 Desert Sunset", ru: "6. 🌅 Закат в пустыне", ar: "6. 🌅 غروب الصحراء" }, bg1: "#3b1507", bg2: "#9a3412", gold: "#fde047", txt: "#fffbeb", art: "desert" },
    { id: "turquoise", name: { en: "7. 🌊 Samarkand Turquoise", ru: "7. 🌊 Бирюза Самарканда", ar: "7. 🌊 فيروز سمرقند" }, bg1: "#083344", bg2: "#0e7490", gold: "#facc15", txt: "#ecfeff", art: "stars" },
    { id: "andalus", name: { en: "8. 📜 Andalusian Cream", ru: "8. 📜 Андалузский шёлк", ar: "8. 📜 حرير الأندلس" }, bg1: "#faf5eb", bg2: "#e7dcc8", gold: "#92400e", txt: "#1e293b", art: "mandala" },
    { id: "sapphire", name: { en: "9. 🌙 Sapphire Crescent", ru: "9. 🌙 Сапфир", ar: "9. 🌙 هلال الياقوت" }, bg1: "#0f172a", bg2: "#1e3a8a", gold: "#38bdf8", txt: "#f8fafc", art: "crescent" },
    { id: "olive", name: { en: "10. 🌿 Olive & Gold", ru: "10. 🌿 Олива и золото", ar: "10. 🌿 زيتون وذهب" }, bg1: "#1a2416", bg2: "#36492b", gold: "#eab308", txt: "#f7fee7", art: "arch" },
    { id: "dawn", name: { en: "11. 🌄 Morning Dawn", ru: "11. 🌄 Утренний рассвет", ar: "11. 🌄 إشراقة الفجر" }, bg1: "#1e1b4b", bg2: "#4c1d95", gold: "#f9a8d4", txt: "#fdf4ff", art: "crescent" },
    { id: "silver", name: { en: "12. 🌕 Moonlight Silver", ru: "12. 🌕 Лунное серебро", ar: "12. 🌕 فضة القمر" }, bg1: "#111827", bg2: "#374151", gold: "#e5e7eb", txt: "#f9fafb", art: "stars" }
  ];
    function getCurLang(fallback) {
    const l = fallback || window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "ru";
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = new Array();
    let line = "";
    for (let i = 0; i < words.length; i++) {
      const test = line ? (line + " " + words[i]) : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

    window.renderEidCards = function (lang) {
    const lng = getCurLang(lang);
    const L = {
      en: { occ: "Occasion:", stl: "Artistic Style (12 Designs):", rnd: "Random", namePh: "Recipient name (optional)...", notePh: "Personal message (optional)...", dl: "Save / Share Card" },
      ru: { occ: "Повод поздравления:", stl: "Дизайн открытки (12 стилей):", rnd: "Случайный", namePh: "Имя получателя (необязательно)...", notePh: "Своё пожелание (необязательно)...", dl: "Сохранить / Отправить" },
      ar: { occ: "المناسبة:", stl: "التصميم الفني (12 شكلاً):", rnd: "عشوائي", namePh: "اسم المُهدى إليه (اختياري)...", notePh: "رسالة إضافية (اختياري)...", dl: "حفظ / مشاركة البطاقة" }
    }[lng];

    const occOpts = OCCASIONS.map(function (o, i) { return "<option value='" + i + "'>" + (o.label[lng] || o.label.en) + "</option>"; }).join("");
    const stlOpts = STYLES.map(function (s, i) { return "<option value='" + i + "'>" + (s.name[lng] || s.name.en) + "</option>"; }).join("");

    setTimeout(function () {
      window.drawIslamicCard(lng);
      loadCardFont().then(function () { window.drawIslamicCard(lng); }).catch(function () {});
    }, 30);

    return "<div dir='" + (lng === "ar" ? "rtl" : "ltr") + "'>" +
      "<div style='font-size:14px;color:#94a3b8;margin-bottom:4px;'>" + L.occ + "</div>" +
      "<select id='ec-occ' class='inp' onchange='drawIslamicCard()'>" + occOpts + "</select>" +
      "<input id='ec-name' class='inp' maxlength='40' placeholder='" + L.namePh + "' oninput='drawIslamicCard()'>" +
      "<input id='ec-note' class='inp' maxlength='90' placeholder='" + L.notePh + "' oninput='drawIslamicCard()'>" +
      "<div style='text-align:center;margin:10px 0;'>" +
        "<canvas id='ec-canvas' width='1080' height='1350' style='width:100%;max-width:360px;height:auto;border-radius:16px;border:2px solid #334155;box-shadow:0 10px 25px rgba(0,0,0,0.45);'></canvas>" +
      "</div>" +
      "<button type='button' class='cbtn' style='background:#22c55e;' onclick='shareIslamicCard()'>" + L.dl + "</button>" +
      "<button type='button' class='cbtn' style='margin-top:10px;background:#334155;color:#f59e0b;' onclick='randomIslamicStyle()'>\u{1F3B2} " + L.rnd + "</button>" +
      "<div id='ec-gal' style='display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0;'></div>" +
      "<button type='button' class='cbtn' onclick='moreIslamicCards()'>" + ({ ru: "Показать ещё", en: "Show more", ar: "عرض المزيد" })[lng] + "</button>" +
    "</div>";
  };

  /* ---------- Галерея: сюжеты × цвета × рамки × пожелания ---------- */
  const SCENES = 12;
  const WISHES = [
    { ru: "Пусть в вашем доме всегда будут мир и достаток", en: "May your home always have peace and plenty", ar: "أَدَامَ اللَّهُ السَّلَامَ وَالْبَرَكَةَ فِي بَيْتِكُمْ" },
    { ru: "Здоровья вам и вашим близким, радости в каждом дне", en: "Health to you and your family, joy every day", ar: "مَتَّعَكُمُ اللَّهُ بِالصِّحَّةِ وَالْعَافِيَةِ" },
    { ru: "Пусть Всевышний примет ваши молитвы", en: "May the Almighty accept your prayers", ar: "تَقَبَّلَ اللَّهُ دُعَاءَكُمْ" },
    { ru: "Света в сердце, тепла в семье и успеха в делах", en: "Light in your heart, warmth at home, success in work", ar: "أَنَارَ اللَّهُ قُلُوبَكُمْ وَوَفَّقَكُمْ" }
  ];
  const PAGE = 24;
  let picked = 0, shown = PAGE, galKey = "";

  function config(n) {
    return { scene: n % SCENES, st: STYLES[(n + Math.floor(n / SCENES)) % STYLES.length], frame: Math.floor(n / 144) % 4, wish: Math.floor(n / 576) % (WISHES.length + 1), seed: n + 1 };
  }
  const TOTAL = SCENES * STYLES.length * 4 * (WISHES.length + 1);
  /* порядок перемешан, чтобы соседние карточки заметно различались */
  const cardAt = i => config((i * 727) % TOTAL);

  function rng(a) { return function () { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; }
  function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  function poly(c, p) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); }
  function star(c, x, y, r, n, k) { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? r * k : r; p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } poly(c, p); }
  function moon(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0.35 * Math.PI, 1.75 * Math.PI); c.quadraticCurveTo(x - r * 0.5, y, x + r * Math.cos(0.35 * Math.PI), y + r * Math.sin(0.35 * Math.PI)); c.fill(); }
  function dome(c, x, y, r) { c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.25, y - r, x - r * 0.1, y - r * 1.15, x, y - r * 1.6); c.bezierCurveTo(x + r * 0.1, y - r * 1.15, x + r * 1.25, y - r, x + r, y); c.fill(); c.fillRect(x - r, y, r * 2, 1350 - y); }
  function tower(c, x, top) { c.fillRect(x - 17, top, 34, 1350 - top); c.fillRect(x - 28, top + 70, 56, 14); dome(c, x, top, 22); }
  function lamp(c, x, y, s) { c.fillRect(x - 2, 60, 4, y - 60); poly(c, [[x, y], [x + 38 * s, y + 34 * s], [x + 25 * s, y + 105 * s], [x - 25 * s, y + 105 * s], [x - 38 * s, y + 34 * s]]); c.fillRect(x - 16 * s, y + 105 * s, 32 * s, 12 * s); }
  function flowerAt(c, x, y, r) { for (let i = 0; i < 6; i++) disc(c, x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r, r * 0.62); c.save(); c.globalAlpha = 1; c.fillStyle = "#fff"; disc(c, x, y, r * 0.45); c.restore(); }
  function palm(c, x, y, s) { c.lineWidth = 16 * s; c.beginPath(); c.moveTo(x, 1350); c.quadraticCurveTo(x + 30 * s, y + 150, x, y); c.stroke(); c.lineWidth = 9 * s; [-130, -85, -30, 40, 95, 135].forEach(d => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + d * s * 0.6, y - 80 * s, x + d * s * 1.3, y + 25 * s); c.stroke(); }); }

  function drawScene(c, cfg) {
    const R = rng(cfg.seed * 7919 + 13), W = 1080, H = 1350;
    c.save(); c.fillStyle = c.strokeStyle = cfg.st.gold;
    c.globalAlpha = 0.55;
    for (let i = 0; i < 35; i++) disc(c, 90 + R() * 900, 190 + R() * 220, 1.5 + R() * 3);
    c.globalAlpha = 0.8;
    const s = cfg.scene;
    if (s === 0) { dome(c, 540, 1140, 170); dome(c, 310, 1210, 85); dome(c, 770, 1210, 85); tower(c, 160, 970); tower(c, 920, 970); moon(c, 870, 290, 70); }
    else if (s === 1) { [150, 310, 770, 930].forEach((x, i) => lamp(c, x, 200 + R() * 90 + (i % 3 ? 60 : 0), 0.9 + R() * 0.3)); lamp(c, 540, 225, 1); for (let x = 100; x < 1000; x += 70) star(c, x, 1150 + Math.sin(x / 90) * 40, 18, 8, 0.45); }
    else if (s === 2) { disc(c, 250 + R() * 580, 1030, 110); c.globalAlpha = 0.9; c.beginPath(); c.moveTo(0, 1110); c.quadraticCurveTo(380, 990, 1080, 1180); c.lineTo(1080, H); c.lineTo(0, H); c.fill(); palm(c, 170, 960, 1); palm(c, 920, 1020, 0.8); moon(c, 220, 290, 55); }
    else if (s === 3) { for (let i = 0; i < 26; i++) { const left = i % 2; flowerAt(c, left ? 90 + R() * 260 : 730 + R() * 260, 1020 + R() * 220, 16 + R() * 24); } for (let i = 0; i < 8; i++) flowerAt(c, i < 4 ? 110 + R() * 190 : 780 + R() * 190, 180 + R() * 180, 12 + R() * 16); }
    else if (s === 4) { c.lineWidth = 3; for (let x = 108; x <= 980; x += 108) for (let y = 1010; y <= 1230; y += 108) { star(c, x, y, 48, 8, 0.6); c.strokeRect(x - 54, y - 54, 108, 108); } for (let x = 160; x < 960; x += 152) star(c, x, 260, 30, 8, 0.5); }
    else if (s === 5) { c.lineWidth = 4; const n = 10 + (cfg.seed % 7); for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; c.beginPath(); c.ellipse(540 + Math.cos(a) * 75, 1055 + Math.sin(a) * 75, 98, 38, a, 0, Math.PI * 2); c.stroke(); } star(c, 540, 1055, 65, n, 0.55); star(c, 540, 270, 55, n, 0.55); }
    else if (s === 6) { moon(c, 540, 300, 120); star(c, 600, 300, 38, 5, 0.45); for (let i = 0; i < 14; i++) star(c, 100 + R() * 880, 970 + R() * 260, 12 + R() * 24, 5, 0.45); }
    else if (s === 7) { c.globalAlpha = 0.45; poly(c, [[0, 1200], [270, 960], [520, 1200]]); poly(c, [[300, 1220], [700, 930], [1080, 1220]]); c.globalAlpha = 0.8; disc(c, 250, 930, 65); dome(c, 560, 1180, 90); tower(c, 430, 1040); tower(c, 690, 1040); c.fillRect(0, 1210, W, H); }
    else if (s === 8) { c.lineWidth = 5; for (let y = 1120; y < 1270; y += 38) { c.beginPath(); for (let x = 70; x <= 1010; x += 20) c.lineTo(x, y + Math.sin(x / 45 + y) * 9); c.stroke(); } dome(c, 540, 1050, 100); c.clearRect(0, 0, 0, 0); c.fillRect(380, 1090, 320, 14); moon(c, 210, 300, 75); }
    else if (s === 9) { for (let i = 0; i < 12; i++) { const x = 110 + R() * 860, y = i < 8 ? 990 + R() * 140 : 210 + R() * 90, r = 28 + R() * 20; c.beginPath(); c.ellipse(x, y, r, r * 1.3, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + r * 1.3); c.quadraticCurveTo(x + 25, y + r * 2.2, x, y + r * 3); c.stroke(); } }
    else if (s === 10) { c.lineWidth = 16; [0, 1].forEach(i => { c.beginPath(); c.arc(485 + i * 110, 1080, 90, 0, Math.PI * 2); c.stroke(); }); star(c, 485, 975, 28, 4, 0.4); for (let i = 0; i < 16; i++) flowerAt(c, i % 2 ? 100 + R() * 220 : 760 + R() * 220, 990 + R() * 240, 9 + R() * 14); }
    else { c.lineWidth = 6; for (let x = 100; x < 980; x += 176) { c.beginPath(); c.moveTo(x, 1270); c.lineTo(x, 1080); c.quadraticCurveTo(x + 10, 1010, x + 88, 970); c.quadraticCurveTo(x + 166, 1010, x + 176, 1080); c.lineTo(x + 176, 1270); c.stroke(); lamp(c, x + 88, 1040, 0.55); } moon(c, 540, 270, 60); }
    c.restore();
  }

  function drawFrame(c, cfg) {
    c.strokeStyle = c.fillStyle = cfg.st.gold;
    const box = (m, w) => { c.lineWidth = w; c.strokeRect(m, m, 1080 - 2 * m, 1350 - 2 * m); };
    if (cfg.frame === 0) { box(48, 6); box(68, 2); }
    else if (cfg.frame === 1) { box(52, 3); [[52, 52], [1028, 52], [52, 1298], [1028, 1298]].forEach(p => star(c, p[0], p[1], 36, 8, 0.6)); }
    else if (cfg.frame === 2) { for (let x = 48; x <= 1032; x += 41) { disc(c, x, 48, 7); disc(c, x, 1302, 7); } for (let y = 89; y < 1300; y += 41.8) { disc(c, 48, y, 7); disc(c, 1032, y, 7); } }
    else { box(40, 14); box(72, 3); }
  }

  function textsFor(cfg, occ, lng, note) {
    const w = cfg.wish ? WISHES[cfg.wish - 1] : occ.sub;
    return note || w[lng] || w.en;
  }

  function paint(cv, cfg, occ, lng, name, note) {
    const c = cv.getContext("2d");
    c.setTransform(cv.width / 1080, 0, 0, cv.height / 1350, 0, 0);
    const g = c.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, cfg.st.bg1); g.addColorStop(1, cfg.st.bg2);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
    drawScene(c, cfg.scene === 10 && occ.id !== "nikah" ? Object.assign({}, cfg, { scene: 5 }) : cfg);
    drawFrame(c, cfg);
    c.textAlign = "center"; c.fillStyle = cfg.st.gold;
    c.font = "44px " + CARD_FONT;
    c.fillText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", 540, 150);
    c.font = "bold 78px " + CARD_FONT;
    let y = 500;
    wrapLines(c, occ.arTitle, 900).forEach(t => { c.fillText(t, 540, y); y += 120; });
    c.fillStyle = cfg.st.txt;
    if (name) { c.font = "bold 54px " + CARD_FONT + ", system-ui, sans-serif"; c.fillText(name, 540, y + 10); y += 85; }
    const sub = textsFor(cfg, occ, lng, note);
    c.font = /[\u0600-\u06FF]/.test(sub) ? "46px " + CARD_FONT : "600 40px system-ui, -apple-system, sans-serif";
    y += 20;
    wrapLines(c, sub, 860).forEach(t => { c.fillText(t, 540, y); y += 56; });
    c.fillStyle = cfg.st.gold; c.font = "bold 26px system-ui, sans-serif";
    c.shadowColor = cfg.st.bg1; c.shadowBlur = 12; c.fillText("AURA ONE", 540, 1282); c.shadowBlur = 0;
  }

  function fillGallery(lng) {
    const gal = document.getElementById("ec-gal");
    if (!gal) return;
    const occI = parseInt((document.getElementById("ec-occ") || {}).value, 10) || 0;
    const key = occI + lng + document.fonts.status;
    if (gal.dataset.key !== key) { gal.innerHTML = ""; gal.dataset.key = key; }
    for (let i = gal.children.length; i < shown; i++) {
      const t = document.createElement("canvas");
      t.width = 216; t.height = 270;
      t.style.cssText = "width:100%;height:auto;border-radius:8px;cursor:pointer;border:3px solid transparent;";
      paint(t, cardAt(i + occI * 17), OCCASIONS[occI], lng, "", "");
      t.onclick = function () { picked = i; window.drawIslamicCard(); document.getElementById("ec-canvas").scrollIntoView({ behavior: "smooth", block: "center" }); };
      gal.appendChild(t);
    }
    Array.from(gal.children).forEach((t, i) => { t.style.borderColor = i === picked ? "#38bdf8" : "transparent"; });
  }

  window.moreIslamicCards = function () { shown += PAGE; fillGallery(getCurLang()); };

  window.randomIslamicStyle = function () { picked = Math.floor(Math.random() * TOTAL); window.drawIslamicCard(); };

  window.drawIslamicCard = function (lang) {
    const cv = document.getElementById("ec-canvas");
    if (!cv || !cv.getContext) return;
    const lng = getCurLang(lang);
    const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
    const occI = parseInt(val("ec-occ"), 10) || 0;
    if (galKey !== String(occI)) { galKey = String(occI); picked = 0; shown = PAGE; }
    paint(cv, cardAt(picked + occI * 17), OCCASIONS[occI], lng, val("ec-name"), val("ec-note"));
    fillGallery(lng);
  };

  window.shareIslamicCard = function () {
    const cv = document.getElementById("ec-canvas");
    if (!cv) return;
    cv.toBlob(function (blob) {
      if (!blob) return;
      const file = new File([blob], "AURA_ONE_Card.png", { type: "image/png" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: "AURA ONE" }).catch(function () {});
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "AURA_ONE_Card.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    }, "image/png");
  };
})();
