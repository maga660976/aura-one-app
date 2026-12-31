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

  function drawArtLayer(ctx, w, h, st) {
    ctx.save();
    ctx.strokeStyle = st.gold;
    ctx.fillStyle = st.gold;

    if (st.art === "mosque") {
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(w / 2, h - 240, 210, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(w / 2 - 210, h - 240, 420, 240);
      ctx.fillRect(150, h - 430, 42, 430);
      ctx.fillRect(w - 192, h - 430, 42, 430);
      ctx.beginPath();
      ctx.moveTo(w / 2, h - 490);
      ctx.lineTo(w / 2 - 16, h - 445);
      ctx.lineTo(w / 2 + 16, h - 445);
      ctx.closePath();
      ctx.fill();
    } else if (st.art === "kaaba") {
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 4;
      ctx.strokeRect(110, 250, w - 220, 75);
      ctx.strokeRect(110, 338, w - 220, 18);
      for (let x = 150; x < w - 150; x += 95) {
        ctx.beginPath();
        ctx.arc(x, 287, 22, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (st.art === "lanterns") {
      ctx.globalAlpha = 0.30;
      ctx.lineWidth = 4;
      const xs = new Array(220, w / 2, w - 220);
      const ys = new Array(230, 190, 230);
      for (let i = 0; i < xs.length; i++) {
        ctx.beginPath();
        ctx.moveTo(xs[i], 60);
        ctx.lineTo(xs[i], ys[i]);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(xs[i], ys[i]);
        ctx.lineTo(xs[i] + 28, ys[i] + 45);
        ctx.lineTo(xs[i] + 18, ys[i] + 105);
        ctx.lineTo(xs[i] - 18, ys[i] + 105);
        ctx.lineTo(xs[i] - 28, ys[i] + 45);
        ctx.closePath();
        ctx.fill();
      }
    } else if (st.art === "desert") {
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.arc(w / 2, h - 320, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      ctx.moveTo(0, h - 220);
      ctx.quadraticCurveTo(w * 0.35, h - 340, w, h - 180);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    } else if (st.art === "mandala") {
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 3;
      for (let r = 120; r <= 380; r += 65) {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let a = 0; a < 12; a++) {
        const ang = (a * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(ang) * 120, h / 2 + Math.sin(ang) * 120);
        ctx.lineTo(w / 2 + Math.cos(ang) * 380, h / 2 + Math.sin(ang) * 380);
        ctx.stroke();
      }
    } else if (st.art === "arch") {
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(130, h - 110);
      ctx.lineTo(130, 390);
      ctx.quadraticCurveTo(130, 160, w / 2, 120);
      ctx.quadraticCurveTo(w - 130, 160, w - 130, 390);
      ctx.lineTo(w - 130, h - 110);
      ctx.stroke();
    } else if (st.art === "crescent") {
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(w / 2, 260, 105, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(w / 2 + 38, 240, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    } else {
      ctx.globalAlpha = 0.35;
      const pts = new Array(
        new Array(180, 200), new Array(890, 230), new Array(230, 420), new Array(840, 460),
        new Array(160, 940), new Array(910, 910), new Array(300, 1120), new Array(780, 1140)
      );
      for (let k = 0; k < pts.length; k++) {
        ctx.beginPath();
        ctx.arc(pts[k][0], pts[k][1], (k % 2 === 0 ? 6 : 4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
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
      "<div style='font-size:14px;color:#94a3b8;margin-bottom:4px;'>" + L.stl + "</div>" +
      "<div style='display:flex;flex-direction:column;gap:8px;margin-bottom:10px;'>" +
        "<select id='ec-stl' class='inp' style='margin-bottom:0;flex:1;' onchange='drawIslamicCard()'>" + stlOpts + "</select>" +
        "<button type='button' class='cbtn' style='width:100%;padding:13px;background:#334155;color:#f59e0b;font-size:15px !important;' onclick='randomIslamicStyle()'>" + L.rnd + "</button>" +
      "</div>" +
      "<input id='ec-name' class='inp' maxlength='40' placeholder='" + L.namePh + "' oninput='drawIslamicCard()'>" +
      "<input id='ec-note' class='inp' maxlength='90' placeholder='" + L.notePh + "' oninput='drawIslamicCard()'>" +
      "<div style='text-align:center;margin:10px 0;'>" +
        "<canvas id='ec-canvas' width='1080' height='1350' style='width:100%;max-width:360px;height:auto;border-radius:16px;border:2px solid #334155;box-shadow:0 10px 25px rgba(0,0,0,0.45);'></canvas>" +
      "</div>" +
      "<button type='button' class='cbtn' style='background:#22c55e;' onclick='shareIslamicCard()'>" + L.dl + "</button>" +
    "</div>";
  };

  window.randomIslamicStyle = function () {
    const sel = document.getElementById("ec-stl");
    if (!sel) return;
    const cur = parseInt(sel.value, 10) || 0;
    let next = Math.floor(Math.random() * STYLES.length);
    if (next === cur) next = (cur + 1) % STYLES.length;
    sel.value = String(next);
    window.drawIslamicCard();
  };

  window.drawIslamicCard = function (lang) {
    const cv = document.getElementById("ec-canvas");
    if (!cv || !cv.getContext) return;
    const lng = getCurLang(lang);
    const occEl = document.getElementById("ec-occ");
    const stlEl = document.getElementById("ec-stl");
    const nameEl = document.getElementById("ec-name");
    const noteEl = document.getElementById("ec-note");

    const occ = OCCASIONS[occEl ? (parseInt(occEl.value, 10) || 0) : 0] || OCCASIONS[0];
    const st = STYLES[stlEl ? (parseInt(stlEl.value, 10) || 0) : 0] || STYLES[0];
    const recName = nameEl ? nameEl.value.trim() : "";
    const extraNote = noteEl ? noteEl.value.trim() : "";

    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, st.bg1);
    grad.addColorStop(1, st.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    drawArtLayer(ctx, W, H, st);

    ctx.strokeStyle = st.gold;
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 68, W - 136, H - 136);

    ctx.textAlign = "center";
    ctx.fillStyle = st.gold;
    ctx.font = "44px " + CARD_FONT;
    ctx.fillText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", W / 2, 165);

    ctx.font = "bold 78px " + CARD_FONT;
    const arLines = wrapLines(ctx, occ.arTitle, W - 180);
    let y = 510;
    for (let i = 0; i < arLines.length; i++) {
      ctx.fillText(arLines[i], W / 2, y);
      y += 125;
    }

    ctx.fillStyle = st.txt;
    if (recName) {
      ctx.font = "bold 54px " + CARD_FONT + ", system-ui, sans-serif";
      ctx.fillText(recName, W / 2, y + 30);
      y += 95;
    }

    const mainSub = extraNote || (occ.sub[lng] || occ.sub.en);
    const isSubAr = /[\u0600-\u06FF]/.test(mainSub);
    ctx.font = isSubAr ? ("46px " + CARD_FONT) : "600 40px system-ui, -apple-system, sans-serif";
    const subLines = wrapLines(ctx, mainSub, W - 200);
    y += 30;
    for (let j = 0; j < subLines.length; j++) {
      ctx.fillText(subLines[j], W / 2, y);
      y += 64;
    }

    ctx.fillStyle = st.gold;
    ctx.globalAlpha = 0.85;
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.fillText("AURA ONE", W / 2, H - 95);
    ctx.globalAlpha = 1;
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
