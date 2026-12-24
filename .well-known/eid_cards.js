(function() {
  const MUSHAF_FONT = "'Madani Mushaf 1440', 'Madani Mushaf (1440)', serif";

  const CARD_DICTS = {
    en: {
      occ: [
        "Eid al-Fitr Mubarak",
        "Eid al-Adha Mubarak",
        "Ramadan Kareem",
        "Jumu'ah Mubarak",
        "Blessed Nikah / Wedding"
      ],
      sub: [
        "Eid al-Fitr Mubarak!",
        "Eid al-Adha Mubarak!",
        "Ramadan Kareem!",
        "Jumu'ah Mubarak!",
        "May Allah bless your union!"
      ],
      ph: "Recipient name (optional)...",
      btn: "📥 Download / Share Card (PNG)"
    },
    ru: {
      occ: [
        "Ид аль-Фитр (Ураза-байрам)",
        "Ид аль-Адха (Курбан-байрам)",
        "Рамадан Карим",
        "Джума Мубарак (Благословенной пятницы)",
        "Никах / Свадьба (Баракаллаху лякума)"
      ],
      sub: [
        "С праздником Ид аль-Фитр!",
        "С праздником Ид аль-Адха!",
        "Благословенного Рамадана!",
        "Благословенной пятницы!",
        "Баракаллаху лякума!"
      ],
      ph: "Имя получателя (необязательно)...",
      btn: "📥 Скачать / Поделиться (PNG)"
    },
    ar: {
      occ: [
        "عيد فطر مبارك",
        "عيد أضحى مبارك",
        "رمضان كريم",
        "جمعة مباركة",
        "بارك الله لكما (زواج مبارك)"
      ],
      sub: [
        "تقبل الله منا ومنكم صالح الأعمال",
        "كل عام وأنتم بخير",
        "مبارك عليكم الشهر الفضيل",
        "جمعة طيبة مباركة",
        "بارك الله لكما وبارك عليكما"
      ],
      ph: "اكتب اسم المهدى إليه (اختياري)...",
      btn: "📥 تحميل / مشاركة البطاقة (PNG)"
    }
  };

  const AR_TITLES = [
    "عِيدُ فِطْرٍ مُبَارَك",
    "عِيدُ أَضْحَى مُبَارَك",
    "رَمَضَانُ كَرِيم",
    "جُمُعَةٌ مُبَارَكَة",
    "بَارَكَ اللَّهُ لَكُمَا"
  ];

  function normalizeLang(lng) {
    const code = typeof lng === "string" ? lng.trim().toLowerCase() : "en";
    return Object.prototype.hasOwnProperty.call(CARD_DICTS, code) ? code : "en";
  }

  function isArabicText(str) {
    return /[\u0600-\u06FF]/.test(str);
  }

  window.renderEidCards = function(lng) {
    const safeLng = normalizeLang(lng);
    const L = CARD_DICTS[safeLng];
    const isAr = safeLng === "ar";
    const dirAttr = isAr ? "rtl" : "ltr";
    const fontStyle = isAr ? `font-family:${MUSHAF_FONT};` : "";

    const opts = L.occ
      .map((label, i) => `<option value="${i}">${label}</option>`)
      .join("");

    requestAnimationFrame(() => {
      window.drawIslamicCard(safeLng);

      if (document.fonts && document.fonts.load) {
        Promise.allSettled([
          document.fonts.load("50px 'Madani Mushaf 1440'"),
          document.fonts.load("50px 'Madani Mushaf (1440)'")
        ]).then(() => window.drawIslamicCard(safeLng));
      }
    });

    return `
      <select id="ec-type" class="inp" dir="${dirAttr}" style="${fontStyle}" onchange="window.drawIslamicCard('${safeLng}')">${opts}</select>
      <input id="ec-name" class="inp" dir="auto" style="${fontStyle}" maxlength="36" autocomplete="off" placeholder="${L.ph}" oninput="window.drawIslamicCard('${safeLng}')">
      <canvas id="ec-canvas" width="600" height="600" style="width:100%;max-width:600px;height:auto;display:block;margin:0 auto 12px;border-radius:16px;border:2px solid #f59e0b;"></canvas>
      <button type="button" id="ec-dl" onclick="window.downloadIslamicCard()" class="cbtn" style="display:block;width:100%;text-align:center;background:#f59e0b;border:none;cursor:pointer;${fontStyle}">${L.btn}</button>
    `;
  };

  window.drawIslamicCard = function(lng) {
    const cv = document.getElementById("ec-canvas");
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");

    const safeLng = normalizeLang(lng);
    const typeEl = document.getElementById("ec-type");
    const nameEl = document.getElementById("ec-name");

    let idx = typeEl ? parseInt(typeEl.value, 10) : 0;
    if (isNaN(idx) || idx < 0 || idx >= AR_TITLES.length) idx = 0;

    const name = nameEl ? nameEl.value.trim() : "";
    const subTitles = CARD_DICTS[safeLng].sub;

    ctx.save();

    // 1. Фон
    ctx.clearRect(0, 0, 600, 600);
    const g = ctx.createLinearGradient(0, 0, 600, 600);
    g.addColorStop(0, "#064e3b");
    g.addColorStop(1, "#0f172a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 600, 600);

    // 2. Двойная золотая рамка
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 552, 552);
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 528, 528);

    // 3. Полумесяц и звезда
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(294, 115, 28, 0.25 * Math.PI, 1.75 * Math.PI);
    ctx.arc(306, 115, 22, 1.65 * Math.PI, 0.35 * Math.PI, true);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(324, 98);
    ctx.lineTo(327, 106);
    ctx.lineTo(335, 109);
    ctx.lineTo(327, 112);
    ctx.lineTo(324, 120);
    ctx.lineTo(321, 112);
    ctx.lineTo(313, 109);
    ctx.lineTo(321, 106);
    ctx.closePath();
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // 4. Арабский заголовок (Madani Mushaf 1440)
    ctx.direction = "rtl";
    ctx.fillStyle = "#fde68a";
    ctx.font = `50px ${MUSHAF_FONT}`;
    ctx.fillText(AR_TITLES[idx], 300, 235, 500);

    // 5. Подзаголовок
    if (safeLng === "ar") {
      ctx.direction = "rtl";
      ctx.font = `32px ${MUSHAF_FONT}`;
    } else {
      ctx.direction = "ltr";
      ctx.font = "bold 28px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    }
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(subTitles[idx], 300, 318, 500);

    // 6. Имя получателя
    if (name) {
      if (isArabicText(name)) {
        ctx.direction = "rtl";
        ctx.font = `36px ${MUSHAF_FONT}`;
      } else {
        ctx.direction = "ltr";
        ctx.font = "bold 32px system-ui, -apple-system, sans-serif";
      }
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(name, 300, 405, 480);
    }

    // 7. Водяной знак
    ctx.direction = "ltr";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 18px system-ui, -apple-system, sans-serif";
    ctx.fillText("AURA ONE", 300, 525);

    ctx.restore();
  };

  window.downloadIslamicCard = function() {
    const cv = document.getElementById("ec-canvas");
    if (!cv) return;

    const triggerFallbackDownload = function(url, isBlobUrl) {
      const a = document.createElement("a");
      a.href = url;
      a.download = "AURA_ONE_Card.png";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (isBlobUrl) {
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
    };

    if (cv.toBlob) {
      cv.toBlob(async function(blob) {
        if (!blob) {
          triggerFallbackDownload(cv.toDataURL("image/png"), false);
          return;
        }

        try {
          if (typeof File !== "undefined" && navigator.canShare && navigator.share) {
            const file = new File([blob], "AURA_ONE_Card.png", { type: "image/png" });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: "AURA ONE"
              });
              return;
            }
          }
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }

        const blobUrl = URL.createObjectURL(blob);
        triggerFallbackDownload(blobUrl, true);
      }, "image/png");
    } else {
      triggerFallbackDownload(cv.toDataURL("image/png"), false);
    }
  };
})();
