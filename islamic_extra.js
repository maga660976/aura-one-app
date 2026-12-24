/* AURA ONE — Islamic Extra (Azkar, 99 Names, Hadiths, Tasbih) */
(function () {
  "use strict";

  const TASBIH_KEY = "aura_tasbih_count_v1";
  const MAX_TASBIH = 999999;

  const AZKAR_LIST = Object.freeze([
    Object.freeze({
      ar: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
      ru: "Утренний зикр: «Мы дожили до утра, и этим утром власть принадлежит Аллаху, и хвала Аллаху, нет бога, достойного поклонения, кроме Одного лишь Аллаха, у Которого нет сотоварища».",
      en: "Morning Dhikr: We have reached the morning and at this very time unto Allah belongs all sovereignty, and all praise is for Allah."
    }),
    Object.freeze({
      ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ (3 مرات)",
      ru: "Защита (3 раза утром и вечером): «С именем Аллаха, с именем Которого ничто не причинит вреда ни на земле, ни на небе, ведь Он — Слышащий, Знающий!»",
      en: "Protection (3 times): In the name of Allah with whose name nothing is harmed on earth nor in the heavens, and He is The All-Hearing, The All-Knowing."
    }),
    Object.freeze({
      ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ (سيد الاستغفار)",
      ru: "Господин покаяния (Саййид аль-Истигфар): «О Аллах, Ты — Господь мой, и нет бога, достойного поклонения, кроме Тебя; Ты создал меня, а я — Твой раб...»",
      en: "Master Supplication for Forgiveness: O Allah, You are my Lord, none has the right to be worshipped except You, You created me and I am Your servant."
    })
  ]);

  const NAMES_99 = Object.freeze([
    Object.freeze(["الرَّحْمَنُ", "Ар-Рахман — Всемилостивый", "Ar-Rahman — The Entirely Merciful"]),
    Object.freeze(["الرَّحِيمُ", "Ар-Рахим — Милосердный", "Ar-Rahim — The Especially Merciful"]),
    Object.freeze(["الْمَلِكُ", "Аль-Малик — Царь всего сущего", "Al-Malik — The King and Owner of Dominion"]),
    Object.freeze(["الْقُدُّوسُ", "Аль-Куддус — Пресвятой", "Al-Quddus — The Absolutely Pure"]),
    Object.freeze(["السَّلَامُ", "Ас-Салям — Дарующий мир", "As-Salam — The Source of Peace"]),
    Object.freeze(["الْمُؤْمِنُ", "Аль-Муъмин — Оберегающий", "Al-Mu'min — The One Who gives Emaan and Security"]),
    Object.freeze(["الْعَزِيزُ", "Аль-Азиз — Могущественный", "Al-Aziz — The All Mighty"]),
    Object.freeze(["الْجَبَّارُ", "Аль-Джаббар — Могучий", "Al-Jabbar — The Compeller"]),
    Object.freeze(["الرَّزَّاقُ", "Ар-Раззак — Наделяющий уделом", "Ar-Razzaq — The Provider"]),
    Object.freeze(["الْغَفُورُ", "Аль-Гафур — Всепрощающий", "Al-Ghafur — The Great Forgiver"])
  ]);

  const HADITHS = Object.freeze([
    Object.freeze({
      ar: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
      ru: "«Поистине, дела оцениваются только по намерениям, и, поистине, каждому человеку достанется лишь то, что он намеревался обрести». (Аль-Бухари, Муслим)",
      en: "“Actions are judged by intentions, and every person will get the reward according to what they intended.” (Bukhari & Muslim)"
    }),
    Object.freeze({
      ar: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
      ru: "«Лучшим из вас является тот, кто изучал Коран и обучал ему других». (Аль-Бухари)",
      en: "“The best among you are those who learn the Quran and teach it.” (Bukhari)"
    }),
    Object.freeze({
      ar: "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ",
      ru: "«Доброе слово — это тоже милостыня (садака)». (Аль-Бухари, Муслим)",
      en: "“A good word is charity.” (Bukhari & Muslim)"
    })
  ]);

  function getCurLang(lng) {
    const raw = lng || window.lang || (document.documentElement && document.documentElement.lang) || "ru";
    const norm = String(raw).toLowerCase().slice(0, 2);
    return (norm === "ru" || norm === "ar" || norm === "en") ? norm : "ru";
  }

  function loadTasbihCount() {
    try {
      const v = parseInt(localStorage.getItem(TASBIH_KEY) || "0", 10);
      if (!Number.isFinite(v) || v < 0) return 0;
      return Math.min(v, MAX_TASBIH);
    } catch (_) {
      return 0;
    }
  }

  function saveTasbihCount(v) {
    try {
      const safe = Math.min(Math.max(0, Math.trunc(Number(v) || 0)), MAX_TASBIH);
      localStorage.setItem(TASBIH_KEY, String(safe));
    } catch (_) {}
  }

  let hIdx = 0;
  let tsCount = loadTasbihCount();

  function createArabicEl(text, sizePx, color, alignRight) {
    const el = document.createElement("div");
    el.dir = "rtl";
    el.textContent = text;
    el.style.fontFamily = '"MadaniMushaf1440","Amiri Quran",serif';
    el.style.fontSize = sizePx + "px";
    el.style.color = color;
    el.style.lineHeight = "1.9";
    if (alignRight) el.style.textAlign = "right";
    return el;
  }

  window.renderAzkar = function (lng) {
    const box = document.getElementById("azkar-box");
    if (!box || !box.isConnected) return;
    const curLang = getCurLang(lng);
    box.replaceChildren();

    AZKAR_LIST.forEach((z) => {
      const card = document.createElement("div");
      card.style.cssText = "padding:12px 0;border-bottom:1px solid #1e293b;";

      const ar = createArabicEl(z.ar, 24, "#38bdf8", true);
      ar.style.marginBottom = "6px";
      card.appendChild(ar);

      if (curLang !== "ar") {
        const tr = document.createElement("div");
        tr.dir = "ltr";
        tr.style.cssText = "font-size:15px;color:#e2e8f0;line-height:1.5;";
        tr.textContent = z[curLang] || z.en;
        card.appendChild(tr);
      }

      box.appendChild(card);
    });
  };

  window.renderNames99 = function (lng) {
    const box = document.getElementById("names-box");
    if (!box || !box.isConnected) return;
    const curLang = getCurLang(lng);
    box.replaceChildren();

    NAMES_99.forEach((n, i) => {
      const row = document.createElement("div");
      row.style.cssText = "padding:10px 0;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;gap:10px;";
      row.dir = curLang === "ar" ? "rtl" : "ltr";

      const label = document.createElement("span");
      const text = curLang === "ru" ? n[1] : (curLang === "en" ? n[2] : "");
      label.textContent = text ? ((i + 1) + ". " + text) : String(i + 1);
      label.style.cssText = "color:#e2e8f0;font-size:15px;";

      const ar = createArabicEl(n[0], 26, "#f59e0b", false);
      ar.style.fontWeight = "700";

      row.appendChild(label);
      row.appendChild(ar);
      box.appendChild(row);
    });
  };

  window.showHadith = function (lng, idx) {
    const box = document.getElementById("hd-box");
    if (!box || !box.isConnected) return;
    const curLang = getCurLang(lng);
    const rawIdx = Number.isFinite(Number(idx)) ? Number(idx) : hIdx;
    const safeIdx = ((Math.trunc(rawIdx) % HADITHS.length) + HADITHS.length) % HADITHS.length;
    hIdx = safeIdx;
    const h = HADITHS[safeIdx];

    box.replaceChildren();

    const ar = createArabicEl(h.ar, 24, "#f59e0b", true);
    ar.style.marginBottom = "10px";
    box.appendChild(ar);

    if (curLang !== "ar") {
      const tr = document.createElement("div");
      tr.dir = "ltr";
      tr.style.cssText = "font-size:16px;color:#f8fafc;line-height:1.6;";
      tr.textContent = h[curLang] || h.en;
      box.appendChild(tr);
    }
  };

  window.nextHadith = function () {
    hIdx = (hIdx + 1) % HADITHS.length;
    window.showHadith(getCurLang(), hIdx);
  };

  window.syncTasbihDisplay = function () {
    const el = document.getElementById("ts-num");
    if (el && el.isConnected) el.textContent = String(tsCount);
  };

  window.tapTasbih = function () {
    tsCount = tsCount >= MAX_TASBIH ? 1 : tsCount + 1;
    saveTasbihCount(tsCount);
    window.syncTasbihDisplay();
    if (navigator.vibrate) {
      try { navigator.vibrate(30); } catch (_) {}
    }
  };

  window.resetTasbih = function () {
    tsCount = 0;
    saveTasbihCount(tsCount);
    window.syncTasbihDisplay();
  };
})();
