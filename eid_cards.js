/* AURA ONE — Исламские открытки: 10 поздравлений × 8 оформлений на каждую тему */
(function () {
  "use strict";

  const UI = {
    en: { occ: ["Eid al-Fitr", "Eid al-Adha", "Ramadan", "Jumu'ah", "Nikah / Wedding"], ph: "Recipient name (optional)...", btn: "📥 Download Card (PNG)", pick: "Choose a card" },
    ru: { occ: ["Ид аль-Фитр (Ураза-байрам)", "Ид аль-Адха (Курбан-байрам)", "Рамадан", "Джума (пятница)", "Никах / Свадьба"], ph: "Имя получателя (необязательно)...", btn: "📥 Скачать открытку (PNG)", pick: "Выберите открытку" },
    ar: { occ: ["عيد الفطر", "عيد الأضحى", "رمضان", "الجمعة", "الزواج"], ph: "اكتب اسم المهدى إليه (اختياري)...", btn: "📥 تحميل البطاقة (PNG)", pick: "اختر بطاقة" }
  };

  const TITLES = ["عِيدُ فِطْرٍ مُبَارَك", "عِيدُ أَضْحَى مُبَارَك", "رَمَضَانُ كَرِيم", "جُمُعَةٌ مُبَارَكَة", "بَارَكَ اللَّهُ لَكُمَا"];

  const TEXTS = {
    ru: [
      "С праздником Ид аль-Фитр!|Пусть Аллах примет ваш пост и молитвы|Мира и баракята вашему дому|Светлого и радостного Ураза-байрама!|Пусть радость этого дня останется с вами|Такаббаллаху минна ва минкум|Здоровья вам и вашим близким|Пусть Всевышний примет ваши добрые дела|Счастья, тепла и милости Аллаха|Пусть ваши дуа будут приняты",
      "С праздником Ид аль-Адха!|Пусть Аллах примет вашу жертву|Благословенного Курбан-байрама!|Мира и достатка вашей семье|Такаббаллаху минна ва минкум|Пусть Всевышний дарует вам хадж|Крепкой веры и доброго здоровья|Пусть милость Аллаха будет с вами|Радости вашему дому и родным|Пусть ваши добрые дела умножатся",
      "Благословенного Рамадана!|Пусть пост будет лёгким, а дуа принятыми|Месяца милости и прощения!|Пусть Коран озарит ваше сердце|Мира вашему дому в священный месяц|Пусть Аллах дарует вам Ночь предопределения|Благословенного сухура и ифтара|Пусть этот месяц очистит наши сердца|Рамадан Мубарак вам и вашей семье|Пусть Всевышний примет ваше поклонение",
      "Благословенной пятницы!|Пусть ваши дуа будут приняты|Мира и света вашему сердцу|Не забудьте прочесть суру «Аль-Кахф»|Побольше салаватов в этот день|Пусть Аллах простит наши грехи|Доброй и благодатной Джумы!|Пусть пятница принесёт облегчение|Здоровья и баракята вам и близким|Да хранит вас Всевышний",
      "Баракаллаху лякума!|Пусть Аллах благословит ваш союз|Любви и милосердия в вашей семье|Счастливой совместной жизни!|Пусть ваш дом наполнится миром|Да соединит вас Аллах в благом|Праведного и крепкого потомства|Пусть ваша любовь растёт с годами|С благословенным никахом!|Вместе к довольству Всевышнего"
    ],
    en: [
      "Eid al-Fitr Mubarak!|May Allah accept your fasting and prayers|Peace and barakah to your home|A joyful and blessed Eid!|May the joy of this day stay with you|Taqabbalallahu minna wa minkum|Health to you and your loved ones|May your good deeds be accepted|Happiness and the mercy of Allah|May your duas be answered",
      "Eid al-Adha Mubarak!|May Allah accept your sacrifice|A blessed Eid to you!|Peace and plenty to your family|Taqabbalallahu minna wa minkum|May Allah grant you Hajj|Strong faith and good health|May Allah's mercy be with you|Joy to your home and relatives|May your good deeds multiply",
      "Ramadan Kareem!|May your fasting be easy and duas accepted|A month of mercy and forgiveness!|May the Quran light your heart|Peace to your home this holy month|May you reach the Night of Decree|A blessed suhoor and iftar|May this month purify our hearts|Ramadan Mubarak to your family|May Allah accept your worship",
      "Jumu'ah Mubarak!|May your duas be answered|Peace and light to your heart|Remember to read Surah Al-Kahf|Send many salawat today|May Allah forgive our sins|A blessed Friday to you!|May this Friday bring you ease|Health and barakah to your loved ones|May Allah protect you",
      "Barakallahu lakuma!|May Allah bless your union|Love and mercy in your family|A happy life together!|May your home be filled with peace|May Allah join you in goodness|May you have righteous children|May your love grow with the years|Congratulations on your Nikah!|Together towards Allah's pleasure"
    ],
    ar: [
      "تقبل الله منا ومنكم|كل عام وأنتم بخير|عيدكم مبارك وأيامكم سعيدة|أعاده الله علينا وعليكم باليمن|تقبل الله صيامكم وقيامكم|عيد سعيد لكم ولأحبابكم|أدام الله أفراحكم|جعل الله عيدكم نوراً وسروراً|دمتم بصحة وعافية|استجاب الله دعاءكم",
      "كل عام وأنتم بخير|تقبل الله طاعاتكم|تقبل الله أضحيتكم|عيد أضحى سعيد عليكم|أعاده الله عليكم بالخير والبركات|رزقكم الله حج بيته الحرام|أدام الله عليكم الصحة والعافية|عيدكم مبارك وعساكم من عواده|جعل الله أيامكم أفراحاً|تقبل الله منا ومنكم",
      "مبارك عليكم الشهر الفضيل|تقبل الله صيامكم وقيامكم|شهر رحمة ومغفرة|جعل الله القرآن ربيع قلوبكم|بلغكم الله ليلة القدر|رمضان مبارك عليكم وعلى أهلكم|صوماً مقبولاً وإفطاراً شهياً|أهلّه الله علينا بالأمن والإيمان|كل عام وأنتم إلى الله أقرب|اللهم تقبل منا",
      "جمعة طيبة مباركة|استجاب الله دعاءكم|نوّر الله قلوبكم|لا تنسوا سورة الكهف|أكثروا من الصلاة على النبي|غفر الله لنا ولكم|جمعة خير وبركة|يسّر الله أموركم|حفظكم الله ورعاكم|اللهم اجعلها ساعة إجابة",
      "بارك الله لكما وبارك عليكما|وجمع بينكما في خير|زواج مبارك|جعل الله بينكما مودة ورحمة|دامت أفراحكم|رزقكم الله الذرية الصالحة|حياة سعيدة مليئة بالبركة|ألف مبروك|أسعد الله أيامكما|على طاعة الله ورضوانه"
    ]
  };

  // фон сверху, фон снизу, рамка, заголовок, текст, узор
  const DESIGNS = [
    ["#064e3b", "#0f172a", "#f59e0b", "#fde68a", "#f8fafc", "moon"],
    ["#1e1b4b", "#312e81", "#e9c468", "#fef3c7", "#e0e7ff", "stars"],
    ["#0b6b5c", "#06332c", "#e9c468", "#fff3d1", "#ecfdf5", "leaves"],
    ["#fdf6e3", "#f3e3bd", "#a9741c", "#0b6b5c", "#3f2d10", "flowers"],
    ["#4a0d2b", "#1f0614", "#f0b7c6", "#ffe4ec", "#fff1f5", "lanterns"],
    ["#f97316", "#4c1d95", "#fde68a", "#fffbeb", "#fff7ed", "mosque"],
    ["#e0f2fe", "#bae6fd", "#0369a1", "#075985", "#0c4a6e", "mosque"],
    ["#111111", "#2a2113", "#d4af37", "#f5d77a", "#f7efd8", "rosette"]
  ];
  const COUNT = 80;
  let selected = 0;

  function curLang(lng) {
    const l = lng || window.lang;
    return (l === "ru" || l === "ar" || l === "en") ? l : "en";
  }

  function oval(ctx, x, y, rx, ry, angle, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function star(ctx, x, y, r, color) {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, k = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function crescent(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.25, Math.PI * 1.75, false);
    ctx.quadraticCurveTo(x - r * 0.55, y, x + r * 0.707, y + r * 0.707);
    ctx.fillStyle = color;
    ctx.fill();
    star(ctx, x + r * 0.75, y, r * 0.3, color);
  }

  function decorate(ctx, kind, c) {
    crescent(ctx, 290, 112, 46, c);
    const corners = [[70, 70, 1, 1], [530, 70, -1, 1], [70, 530, 1, -1], [530, 530, -1, -1]];
    if (kind === "stars") {
      [[110, 100, 14], [180, 160, 8], [455, 95, 11], [500, 180, 16], [90, 230, 7], [420, 165, 6], [95, 470, 10], [505, 455, 12]].forEach(s => star(ctx, s[0], s[1], s[2], c));
    } else if (kind === "leaves") {
      corners.forEach(k => {
        for (let i = 0; i < 6; i++) {
          oval(ctx, k[0] + k[2] * i * 22, k[1] + k[3] * (i % 2) * 14, 17, 7, k[2] * k[3] * (i % 2 ? 0.8 : -0.5), c);
          oval(ctx, k[0] + k[2] * (i % 2) * 14, k[1] + k[3] * i * 22, 7, 17, k[2] * k[3] * (i % 2 ? -0.7 : 0.5), c);
        }
      });
    } else if (kind === "flowers") {
      corners.forEach(k => [[0, 0, 1], [58, 8, 0.6], [8, 58, 0.6]].forEach(f => {
        const x = k[0] + k[2] * f[0], y = k[1] + k[3] * f[1];
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          oval(ctx, x + Math.cos(a) * 17 * f[2], y + Math.sin(a) * 17 * f[2], 15 * f[2], 7 * f[2], a, c);
        }
        oval(ctx, x, y, 9 * f[2], 9 * f[2], 0, "#d9577a");
      }));
    } else if (kind === "lanterns") {
      [[105, 130], [165, 90], [435, 90], [495, 130]].forEach(p => {
        ctx.fillStyle = c;
        ctx.fillRect(p[0] - 1, 36, 2, p[1] - 36);
        ctx.fillRect(p[0] - 12, p[1], 24, 7);
        oval(ctx, p[0], p[1] + 30, 20, 25, 0, c);
        oval(ctx, p[0], p[1] + 30, 9, 16, 0, "#fff7c2");
        ctx.fillStyle = c;
        ctx.fillRect(p[0] - 12, p[1] + 52, 24, 7);
      });
    } else if (kind === "mosque") {
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(130, 500, 340, 45);
      [[300, 500, 62], [200, 512, 34], [400, 512, 34]].forEach(d => {
        ctx.beginPath(); ctx.arc(d[0], d[1], d[2], Math.PI, 0); ctx.fill();
      });
      [90, 494].forEach(x => {
        ctx.fillRect(x, 430, 16, 115);
        ctx.beginPath(); ctx.moveTo(x - 4, 430); ctx.lineTo(x + 8, 400); ctx.lineTo(x + 20, 430); ctx.fill();
      });
      ctx.globalAlpha = 1;
    } else if (kind === "rosette") {
      corners.forEach(k => {
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6;
          ctx.beginPath();
          ctx.arc(k[0] + Math.cos(a) * 24, k[1] + Math.sin(a) * 24, 20, 0, Math.PI * 2);
          ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.stroke();
        }
        star(ctx, k[0], k[1], 18, c);
      });
    }
  }

  // перенос длинного текста по строкам
  function lines(ctx, text, max) {
    const out = [""];
    text.split(" ").forEach(w => {
      const test = out[out.length - 1] ? out[out.length - 1] + " " + w : w;
      if (ctx.measureText(test).width > max && out[out.length - 1]) out.push(w);
      else out[out.length - 1] = test;
    });
    return out;
  }

  function paint(cv, occ, n, lng, name) {
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const d = DESIGNS[(n + Math.floor(n / 10)) % DESIGNS.length];
    ctx.setTransform(cv.width / 600, 0, 0, cv.width / 600, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, 600);
    g.addColorStop(0, d[0]); g.addColorStop(1, d[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 600);
    ctx.strokeStyle = d[2]; ctx.lineWidth = 6; ctx.strokeRect(20, 20, 560, 560);
    ctx.lineWidth = 2; ctx.strokeRect(32, 32, 536, 536);
    decorate(ctx, d[5], d[2]);

    ctx.textAlign = "center";
    ctx.fillStyle = d[3];
    ctx.font = "bold 54px 'Amiri Quran', serif";
    ctx.fillText(TITLES[occ], 300, 250, 500);

    ctx.fillStyle = d[4];
    ctx.font = "bold 29px sans-serif";
    lines(ctx, TEXTS[lng][occ].split("|")[n % 10], 460).forEach((t, i) => ctx.fillText(t, 300, 325 + i * 40, 500));

    if (name) {
      ctx.fillStyle = d[3];
      ctx.font = "bold 34px sans-serif";
      ctx.fillText(name, 300, 450, 480);
    }
    ctx.fillStyle = d[4];
    ctx.font = "16px sans-serif";
    ctx.fillText("AURA ONE", 300, 562);
  }

  function state() {
    const typeEl = document.getElementById("ec-type");
    const nameEl = document.getElementById("ec-name");
    if (!typeEl || !nameEl) return null;
    return { occ: Math.max(0, Math.min(4, parseInt(typeEl.value, 10) || 0)), name: nameEl.value.trim() };
  }

  function drawBig(lng) {
    const cv = document.getElementById("ec-canvas");
    const s = state();
    if (!cv || !s) return;
    paint(cv, s.occ, selected, lng, s.name);
    const dl = document.getElementById("ec-dl");
    if (dl) {
      try { dl.href = cv.toDataURL("image/png"); } catch (_) {}
    }
  }

  function drawGallery(lng) {
    const grid = document.getElementById("ec-grid");
    const s = state();
    if (!grid || !s) return;
    grid.textContent = "";
    for (let n = 0; n < COUNT; n++) {
      const c = document.createElement("canvas");
      c.width = c.height = 200;
      c.style.cssText = "width:100%;border-radius:8px;cursor:pointer;border:3px solid " + (n === selected ? "#38bdf8" : "transparent");
      c.onclick = () => {
        if (grid.children[selected]) grid.children[selected].style.borderColor = "transparent";
        selected = n;
        c.style.borderColor = "#38bdf8";
        drawBig(lng);
        const big = document.getElementById("ec-canvas");
        if (big) big.scrollIntoView({ behavior: "smooth", block: "center" });
      };
      grid.appendChild(c);
      paint(c, s.occ, n, lng, "");
    }
  }

  // вызывается при смене темы и при вводе имени
  window.drawIslamicCard = function (lng, themeChanged) {
    const l = curLang(lng);
    if (themeChanged) {
      selected = 0;
      drawGallery(l);
    }
    drawBig(l);
  };

  window.renderEidCards = function (lng) {
    const l = curLang(lng);
    const t = UI[l];
    const opts = t.occ.map((x, i) => "<option value='" + i + "'>" + x + "</option>").join("");
    setTimeout(() => window.drawIslamicCard(l, true), 50);

    return "<select id='ec-type' class='inp' onchange=\"drawIslamicCard('" + l + "',true)\">" + opts + "</select>" +
      "<input id='ec-name' class='inp' placeholder='" + t.ph + "' oninput=\"drawIslamicCard('" + l + "')\">" +
      "<canvas id='ec-canvas' width='600' height='600' style='width:100%;border-radius:16px;margin-bottom:12px;'></canvas>" +
      "<a id='ec-dl' download='AURA_ONE_Card.png' class='cbtn' style='display:block;text-align:center;text-decoration:none;background:#f59e0b;'>" + t.btn + "</a>" +
      "<div style='margin:14px 0 8px;font-weight:700;'>" + t.pick + " (" + COUNT + ")</div>" +
      "<div id='ec-grid' style='display:grid;grid-template-columns:repeat(3,1fr);gap:6px;'></div>";
  };
})();
