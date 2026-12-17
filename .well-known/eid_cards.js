window.renderEidCards = function(lng) {
  const L = {
    en: {
      occ: ["Eid al-Fitr Mubarak", "Eid al-Adha Mubarak", "Ramadan Kareem", "Jumu'ah Mubarak", "Blessed Nikah / Wedding"],
      arTitle: ["عِيدُ فِطْرٍ مُبَارَك", "عِيدُ أَضْحَى مُبَارَك", "رَمَضَانُ كَرِيم", "جُمُعَةٌ مُبَارَكَة", "بَارَكَ اللَّهُ لَكُمَا"],
      ph: "Recipient name (optional)...",
      btn: "📥 Download Card (PNG)"
    },
    ru: {
      occ: ["Ид аль-Фитр (Ураза-байрам)", "Ид аль-Адха (Курбан-байрам)", "Рамадан Карим", "Джума Мубарак (Благословенной пятницы)", "Никах / Свадьба (Баракаллаху лякума)"],
      arTitle: ["عِيدُ فِطْرٍ مُبَارَك", "عِيدُ أَضْحَى مُبَارَك", "رَمَضَانُ كَرِيم", "جُمُعَةٌ مُبَارَكَة", "بَارَكَ اللَّهُ لَكُمَا"],
      ph: "Имя получателя (необязательно)...",
      btn: "📥 Скачать открытку (PNG)"
    },
    ar: {
      occ: ["عيد فطر مبارك", "عيد أضحى مبارك", "رمضان كريم", "جمعة مباركة", "بارك الله لكما (زواج مبارك)"],
      arTitle: ["عِيدُ فِطْرٍ مُبَارَك", "عِيدُ أَضْحَى مُبَارَك", "رَمَضَانُ كَرِيم", "جُمُعَةٌ مُبَارَكَة", "بَارَكَ اللَّهُ لَكُمَا"],
      ph: "اكتب اسم المهدى إليه (اختياري)...",
      btn: "📥 تحميل البطاقة (PNG)"
    }
  }[lng];

  const opts = L.occ.map((x, i) => "<option value='" + i + "'>" + x + "</option>").join("");
  setTimeout(() => drawIslamicCard(lng), 50);

  return "<select id='ec-type' class='inp' onchange=\"drawIslamicCard('" + lng + "')\">" + opts + "</select>" +
    "<input id='ec-name' class='inp' placeholder='" + L.ph + "' oninput=\"drawIslamicCard('" + lng + "')\">" +
    "<canvas id='ec-canvas' width='600' height='600' style='width:100%;border-radius:16px;border:2px solid #f59e0b;margin-bottom:12px;'></canvas>" +
    "<a id='ec-dl' download='AURA_ONE_Card.png' class='cbtn' style='display:block;text-align:center;text-decoration:none;background:#f59e0b;'>" + L.btn + "</a>";
};

window.drawIslamicCard = function(lng) {
  const cv = document.getElementById("ec-canvas"); if (!cv) return;
  const ctx = cv.getContext("2d");
  const idx = parseInt(document.getElementById("ec-type").value, 10) || 0;
  const name = document.getElementById("ec-name").value.trim();

  const arTitles = ["عِيدُ فِطْرٍ مُبَارَك", "عِيدُ أَضْحَى مُبَارَك", "رَمَضَانُ كَرِيم", "جُمُعَةٌ مُبَارَكَة", "بَارَكَ اللَّهُ لَكُمَا"];
  const subTitles = {
    en: ["Eid al-Fitr Mubarak!", "Eid al-Adha Mubarak!", "Ramadan Kareem!", "Jumu'ah Mubarak!", "May Allah bless your union!"],
    ru: ["С праздником Ид аль-Фитр!", "С праздником Ид аль-Адха!", "Благословенного Рамадана!", "Благословенной пятницы!", "Баракаллаху лякума!"],
    ar: ["تقبل الله منا ومنكم صالح الأعمال", "كل عام وأنتم بخير", "مبارك عليكم الشهر الفضيل", "جمعة طيبة مباركة", "بارك الله لكما وبارك عليكما"]
  }[lng];

  const g = ctx.createLinearGradient(0, 0, 600, 600);
  g.addColorStop(0, "#064e3b"); g.addColorStop(1, "#0f172a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 600);

  ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 552, 552);
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 528, 528);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "64px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("☪️", 300, 135);

  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 46px serif";
  ctx.fillText(arTitles[idx], 300, 245);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(subTitles[idx], 300, 325);

  if (name) {
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(name, 300, 410);
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px sans-serif";
  ctx.fillText("AURA ONE", 300, 525);

  const dl = document.getElementById("ec-dl");
  if (dl) dl.href = cv.toDataURL("image/png");
};
