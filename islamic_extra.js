/* AURA ONE — Islamic Extra (Azkar, 99 Names, Hadith, Tasbih) */
(function () {
  "use strict";

  const MUSHAF_FONT = "'MadaniMushaf1440', serif";
  const TASBIH_KEY = "aura_tasbih_count";
  let hadithIdx = 0;

  const AZKAR_DATA = [
    {
      t: { en: "Morning & Evening Dhikr", ru: "Утренний и вечерний зикр", ar: "أذكار الصباح والمساء" },
      ar: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
      tr: { en: "We have reached the morning, and all sovereignty belongs to Allah. Praise be to Allah. There is no god but Allah alone, without partner. His is the dominion and His is the praise, and He has power over all things.", ru: "Мы дожили до утра, и вся власть принадлежит Аллаху. Хвала Аллаху. Нет божества, кроме одного лишь Аллаха, у Которого нет сотоварища. Ему принадлежит власть, Ему хвала, и Он всё может.", ar: "يُقال صباحاً (أصبحنا) ومساءً (أمسينا)" }
    },
    {
      t: { en: "Protection & Safety (3 times)", ru: "Защита от всякого зла (3 раза)", ar: "الحفظ من كل سوء (٣ مرات)" },
      ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
      tr: { en: "In the name of Allah with whose name nothing is harmed on earth nor in the heavens.", ru: "С именем Аллаха, с именем Которого ничто не причинит вреда ни на земле, ни на небе, и Он — Слышащий, Знающий.", ar: "من قالها ثلاثاً لم يضره شيء" }
    },
    {
      t: { en: "Ayat al-Kursi", ru: "Аят аль-Курси (после намаза и перед сном)", ar: "آية الكرسي" },
      ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
      tr: { en: "Allah, there is no god but Him, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. His is all that is in the heavens and on earth. Who can intercede with Him except by His leave? He knows what is before them and what is behind them, while they grasp nothing of His knowledge except what He wills. His Kursi extends over the heavens and the earth, and guarding them does not tire Him. He is the Most High, the Most Great.", ru: "Аллах — нет божества, кроме Него, Живого, Вседержителя. Его не одолевают ни дремота, ни сон. Ему принадлежит всё, что на небесах и на земле. Кто станет заступаться перед Ним без Его дозволения? Он знает то, что перед ними, и то, что позади них, а они постигают из Его знания лишь то, что Он пожелает. Его Курси объемлет небеса и землю, и не тяготит Его их охранение. Он — Всевышний, Великий.", ar: "سورة البقرة - آية ٢٥٥" }
    },
    {
      t: { en: "Master Supplication for Forgiveness", ru: "Господин покаяния (Сайидуль-Истигфар)", ar: "سيد الاستغفار" },
      ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
      tr: { en: "O Allah, You are my Lord, there is no god but You. You created me and I am Your servant, and I keep my covenant and promise to You as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.", ru: "О Аллах, Ты — Господь мой, нет божества, кроме Тебя. Ты создал меня, и я — Твой раб, и я храню завет и обещание, данные Тебе, насколько могу. Прибегаю к Тебе от зла того, что я совершил. Признаю милость Твою ко мне и признаю свой грех. Прости же меня, ведь никто не прощает грехи, кроме Тебя.", ar: "من قالها موقناً بها فمات دخل الجنة" }
    },
    {
      t: { en: "Leaving the Home", ru: "При выходе из дома", ar: "دعاء الخروج من المنزل" },
      ar: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
      tr: { en: "In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.", ru: "С именем Аллаха, уповаю на Аллаха, и нет мощи и силы ни у кого, кроме Аллаха.", ar: "يُقال عند الخروج من البيت" }
    },
    {
      t: { en: "Dua for Parents", ru: "Мольба за родителей", ar: "الدعاء للوالدين" },
      ar: "رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
      tr: { en: "My Lord, have mercy upon them as they brought me up when I was small.", ru: "Господи! Помилуй их, ведь они растили меня ребёнком.", ar: "سورة الإسراء - آية ٢٤" }
    },
    {
      t: { en: "Before Sleep", ru: "Перед сном", ar: "أذكار النوم" },
      ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
      tr: { en: "In Your name, O Allah, I die and I live.", ru: "С именем Твоим, о Аллах, я умираю и оживаю.", ar: "يُقال عند النوم" }
    }
  ];

  const NAMES_99 = [
    ["الرَّحْمَٰنُ", "Ar-Rahman", "Милостивый"], ["الرَّحِيمُ", "Ar-Rahim", "Милосердный"],
    ["الْمَلِكُ", "Al-Malik", "Владыка"], ["الْقُدُّوسُ", "Al-Quddus", "Святой"],
    ["السَّلَامُ", "As-Salam", "Миротворящий"], ["الْمُؤْمِنُ", "Al-Mu'min", "Оберегающий"],
    ["الْمُهَيْمِنُ", "Al-Muhaymin", "Хранитель"], ["الْعَزِيزُ", "Al-Aziz", "Могущественный"],
    ["الْجَبَّارُ", "Al-Jabbar", "Могучий"], ["الْمُتَكَبِّرُ", "Al-Mutakabbir", "Превосходящий"],
    ["الْخَالِقُ", "Al-Khaliq", "Творец"], ["الْبَارِئُ", "Al-Bari'", "Создатель"],
    ["الْمُصَوِّرُ", "Al-Musawwir", "Дарующий облик"], ["الْغَفَّارُ", "Al-Ghaffar", "Всепрощающий"],
    ["الْقَهَّارُ", "Al-Qahhar", "Господствующий"], ["الْوَهَّابُ", "Al-Wahhab", "Дарующий"],
    ["الرَّزَّاقُ", "Ar-Razzaq", "Наделяющий уделом"], ["الْفَتَّاحُ", "Al-Fattah", "Открывающий"],
    ["الْعَلِيمُ", "Al-Alim", "Всезнающий"], ["الْقَابِضُ", "Al-Qabid", "Уменьшающий"],
    ["الْبَاسِطُ", "Al-Basit", "Увеличивающий"], ["الرَّافِعُ", "Ar-Rafi'", "Возвышающий"],
    ["الْمُعِزُّ", "Al-Mu'izz", "Дарующий величие"], ["السَّمِيعُ", "As-Sami'", "Всеслышащий"],
    ["الْبَصِيرُ", "Al-Basir", "Всевидящий"], ["الْحَكَمُ", "Al-Hakam", "Судья"],
    ["الْعَدْلُ", "Al-Adl", "Справедливый"], ["اللَّطِيفُ", "Al-Latif", "Проницательный"],
    ["الْخَبِيرُ", "Al-Khabir", "Сведущий"], ["الْحَلِيمُ", "Al-Halim", "Кроткий"],
    ["الْعَظِيمُ", "Al-Azim", "Величайший"], ["الْغَفُورُ", "Al-Ghafur", "Прощающий"],
    ["الشَّكُورُ", "Ash-Shakur", "Благодарный"], ["الْعَلِيُّ", "Al-Aliyy", "Всевышний"],
    ["الْكَبِيرُ", "Al-Kabir", "Великий"], ["الْحَفِيظُ", "Al-Hafiz", "Хранящий"],
    ["الْكَرِيمُ", "Al-Karim", "Щедрый"], ["الرَّقِيبُ", "Ar-Raqib", "Наблюдающий"],
    ["الْمُجِيبُ", "Al-Mujib", "Отзывчивый"], ["الْوَاسِعُ", "Al-Wasi'", "Всеобъемлющий"],
    ["الْحَكِيمُ", "Al-Hakim", "Мудрый"], ["الْوَدُودُ", "Al-Wadud", "Любящий"],
    ["الْمَجِيدُ", "Al-Majid", "Славный"], ["الْوَكِيلُ", "Al-Wakil", "Покровитель"],
    ["الْقَوِيُّ", "Al-Qawiyy", "Всесильный"], ["الْحَمِيدُ", "Al-Hamid", "Достохвальный"],
    ["الْحَيُّ", "Al-Hayy", "Живой"], ["الْقَيُّومُ", "Al-Qayyum", "Вечносущий"],
    ["الْوَاحِدُ", "Al-Wahid", "Единый"], ["الصَّمَدُ", "As-Samad", "Самодостаточный"],
    ["الْقَادِرُ", "Al-Qadir", "Всемогущий"], ["الْأَوَّلُ", "Al-Awwal", "Первый"],
    ["الْآخِرُ", "Al-Akhir", "Последний"], ["الظَّاهِرُ", "Az-Zahir", "Явный"],
    ["الْبَاطِنُ", "Al-Batin", "Скрытый"], ["الْبَرُّ", "Al-Barr", "Благостный"],
    ["التَّوَّابُ", "At-Tawwab", "Принимающий покаяние"], ["الْعَفُوُّ", "Al-Afuww", "Снисходительный"],
    ["الرَّءُوفُ", "Ar-Ra'uf", "Сострадательный"], ["ذُو الْجَلَالِ وَالْإِكْرَامِ", "Dhul-Jalali wal-Ikram", "Обладатель величия и щедрости"],
    ["الْغَنِيُّ", "Al-Ghaniyy", "Богатый"], ["النُّورُ", "An-Nur", "Свет"],
    ["الْهَادِي", "Al-Hadi", "Ведущий прямым путём"], ["الصَّبُورُ", "As-Sabur", "Терпеливый"]
  ];

  const HADITHS = [
    {
      ar: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
      tr: { en: "Actions are judged by intentions, and every person will get what they intended. (Bukhari & Muslim)", ru: "Поистине, дела оцениваются только по намерениям, и каждому человеку достанется лишь то, что он намеревался обрести. (аль-Бухари, Муслим)", ar: "متفق عليه" }
    },
    {
      ar: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
      tr: { en: "The best among you are those who learn the Quran and teach it. (Bukhari)", ru: "Лучший из вас тот, кто изучает Коран и обучает ему других. (аль-Бухари)", ar: "رواه البخاري" }
    },
    {
      ar: "الدُّعَاءُ هُوَ الْعِبَادَةُ",
      tr: { en: "Supplication (Dua) is the essence of worship. (Tirmidhi)", ru: "Мольба (дуа) — это и есть поклонение. (ат-Тирмизи)", ar: "رواه الترمذي" }
    },
    {
      ar: "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ",
      tr: { en: "Your smile for your brother is a charity. (Tirmidhi)", ru: "Твоя улыбка в лицо твоему брату — это милостыня (садака). (ат-Тирмизи)", ar: "رواه الترمذي" }
    },
    {
      ar: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
      tr: { en: "Whoever treads a path seeking knowledge, Allah will make easy for him a path to Paradise. (Muslim)", ru: "Тому, кто вступит на путь поиска знаний, Аллах облегчит путь в Рай. (Муслим)", ar: "رواه مسلم" }
    },
    {
      ar: "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
      tr: { en: "None of you truly believes until he loves for his brother what he loves for himself. (Bukhari & Muslim)", ru: "Не уверует никто из вас по-настоящему, пока не станет желать брату своему того же, чего желает самому себе. (аль-Бухари, Муслим)", ar: "متفق عليه" }
    }
  ];
    function normLang(lng) {
    const raw = lng || window.lang || (document.documentElement && document.documentElement.lang) || "ru";
    const s = String(raw).toLowerCase().slice(0, 2);
    return (s === "ru" || s === "ar" || s === "en") ? s : "ru";
  }

  window.renderAzkar = function (lng) {
    const box = document.getElementById("azkar-box");
    if (!box) return;
    const lang = normLang(lng);
    box.replaceChildren();
    AZKAR_DATA.forEach(function (item) {
      const card = document.createElement("div");
      card.style.cssText = "padding:12px;margin-bottom:10px;border-radius:12px;background:#1e293b;border:1px solid #334155;";

      const title = document.createElement("div");
      title.style.cssText = "font-size:14px;font-weight:800;color:#f59e0b;margin-bottom:6px;";
      title.textContent = item.t[lang] || item.t.en;

      const ar = document.createElement("div");
      ar.dir = "rtl";
      ar.style.cssText = "font-family:" + MUSHAF_FONT + ";font-size:23px;line-height:1.9;color:#f8fafc;margin-bottom:8px;text-align:right;";
      ar.textContent = item.ar;

      const tr = document.createElement("div");
      tr.style.cssText = "font-size:15px;color:#cbd5e1;line-height:1.45;";
      tr.textContent = item.tr[lang] || item.tr.en;

      card.appendChild(title);
      card.appendChild(ar);
      card.appendChild(tr);

      const goal = /\b3\b/.test(item.t.en) ? 3 : 1;
      let done = 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.style.cssText = "width:100%;margin-top:10px;padding:12px;border:none;border-radius:10px;font-size:17px;font-weight:800;color:#fff;cursor:pointer;";
      const paint = function () {
        btn.textContent = (done >= goal ? "✅ " : "📿 +1   ") + done + " / " + goal;
        btn.style.background = done >= goal ? "#16a34a" : "#334155";
      };
      btn.onclick = function () { done = done >= goal ? 0 : done + 1; paint(); };
      paint();
      card.appendChild(btn);
      box.appendChild(card);
    });
  };

  window.renderNames99 = function (lng) {
    const box = document.getElementById("names-box");
    if (!box) return;
    const lang = normLang(lng);
    box.replaceChildren();
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:8px;";
    NAMES_99.forEach(function (pair) {
      const card = document.createElement("div");
      card.style.cssText = "padding:10px;border-radius:10px;background:#1e293b;border:1px solid #334155;text-align:center;";

      const ar = document.createElement("div");
      ar.dir = "rtl";
      ar.style.cssText = "font-family:" + MUSHAF_FONT + ";font-size:24px;color:#f59e0b;margin-bottom:4px;";
      ar.textContent = pair[0];

      const tr = document.createElement("div");
      tr.style.cssText = "font-size:13px;font-weight:700;color:#38bdf8;";
      tr.textContent = pair[1];

      const desc = document.createElement("div");
      desc.style.cssText = "font-size:13px;color:#cbd5e1;margin-top:2px;";
      desc.textContent = (lang === "en") ? pair[1] : pair[2];

      card.appendChild(ar);
      card.appendChild(tr);
      if (lang !== "en") card.appendChild(desc);
      grid.appendChild(card);
    });
    box.appendChild(grid);
  };

  window.showHadith = function (lng, idx) {
    const box = document.getElementById("hd-box");
    if (!box) return;
    const lang = normLang(lng);
    if (typeof idx === "number") hadithIdx = idx % HADITHS.length;
    const item = HADITHS[hadithIdx];
    box.replaceChildren();

    const ar = document.createElement("div");
    ar.dir = "rtl";
    ar.style.cssText = "font-family:" + MUSHAF_FONT + ";font-size:23px;line-height:1.9;color:#f8fafc;margin-bottom:8px;text-align:right;";
    ar.textContent = item.ar;

    const tr = document.createElement("div");
    tr.style.cssText = "font-size:15px;color:#38bdf8;line-height:1.5;";
    tr.textContent = item.tr[lang] || item.tr.en;

    box.appendChild(ar);
    box.appendChild(tr);
  };

  window.nextHadith = function () {
    hadithIdx = (hadithIdx + 1) % HADITHS.length;
    window.showHadith(normLang(), hadithIdx);
  };

  window.syncTasbihDisplay = function () {
    const el = document.getElementById("ts-num");
    if (!el) return;
    let count = 0;
    try { count = parseInt(localStorage.getItem(TASBIH_KEY) || "0", 10) || 0; } catch (e) {}
    const cycle = count > 0 && count % 33 === 0 ? " (33 ✓)" : (count > 0 && count % 100 === 0 ? " (100 ✓)" : "");
    el.textContent = String(count) + cycle;
  };

  window.tapTasbih = function () {
    let count = 0;
    try {
      count = (parseInt(localStorage.getItem(TASBIH_KEY) || "0", 10) || 0) + 1;
      localStorage.setItem(TASBIH_KEY, String(count));
    } catch (e) {}
    window.syncTasbihDisplay();
    if (navigator.vibrate) {
      try {
        if (count % 33 === 0 || count % 100 === 0) navigator.vibrate([60, 40, 60]);
        else navigator.vibrate(25);
      } catch (e) {}
    }
  };

  window.resetTasbih = function () {
    try { localStorage.setItem(TASBIH_KEY, "0"); } catch (e) {}
    window.syncTasbihDisplay();
  };
})();
