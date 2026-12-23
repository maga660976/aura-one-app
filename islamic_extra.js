window.renderAzkar = function(lng) {
  const box = document.getElementById("azkar-box"); if (!box) return;
  const list = [
    { ar: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", ru: "Утренний зикр: «Мы дожили до утра, и этим утром власть принадлежит Аллаху, и хвала Аллаху, нет бога, достойного поклонения, кроме Одного лишь Аллаха, у Которого нет сотоварища».", en: "Morning Dhikr: We have reached the morning and at this very time unto Allah belongs all sovereignty, and all praise is for Allah." },
    { ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ (3 مرات)", ru: "Защита (3 раза утром и вечером): «С именем Аллаха, с именем Которого ничто не причинит вреда ни на земле, ни на небе, ведь Он — Слышащий, Знающий!»", en: "Protection (3 times): In the name of Allah with whose name nothing is harmed on earth nor in the heavens, and He is The All-Hearing, The All-Knowing." },
    { ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ (سيد الاستغفار)", ru: "Господин покаяния (Саййид аль-Истигфар): «О Аллах, Ты — Господь мой, и нет бога, достойного поклонения, кроме Тебя; Ты создал меня, а я — Твой раб...»", en: "Master Supplication for Forgiveness: O Allah, You are my Lord, none has the right to be worshipped except You, You created me and I am Your servant." }
  ];
  box.innerHTML = list.map(z =>
    "<div style='padding:12px 0;border-bottom:1px solid #1e293b;'>" +
      "<div style='font-family:\"MadaniMushaf1440\",\"Amiri Quran\",serif;direction:rtl;font-size:24px;text-align:right;color:#38bdf8;line-height:2;margin-bottom:6px;'>" + z.ar + "</div>" +
      (lng !== "ar" ? "<div style='font-size:15px;color:#e2e8f0;line-height:1.5;'>" + (z[lng] || z.en) + "</div>" : "") +
    "</div>"
  ).join("");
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
  box.innerHTML = names.map((n, i) =>
    "<div style='padding:10px 0;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;gap:10px;'>" +
      "<span>" + (i + 1) + ". " + (lng === "ru" ? n[1] : (lng === "en" ? n[2] : "")) + "</span>" +
      "<b style='font-family:\"MadaniMushaf1440\",\"Amiri Quran\",serif;direction:rtl;font-size:26px;color:#f59e0b;line-height:1.8;'>" + n[0] + "</b>" +
    "</div>"
  ).join("");
};

const HADITHS = [
  { ar: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى", ru: "«Поистине, дела оцениваются только по намерениям, и, поистине, каждому человеку достанется лишь то, что он намеревался обрести». (Аль-Бухари, Муслим)", en: "“Actions are judged by intentions, and every person will get the reward according to what they intended.” (Bukhari & Muslim)" },
  { ar: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", ru: "«Лучшим из вас является тот, кто изучал Коран и обучал ему других». (Аль-Бухари)", en: "“The best among you are those who learn the Quran and teach it.” (Bukhari)" },
  { ar: "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ", ru: "«Доброе слово — это тоже милостыня (садака)». (Аль-Бухари, Муслим)", en: "“A good word is charity.” (Bukhari & Muslim)" }
];

let hIdx = 0;
window.showHadith = function(lng, idx) {
  const box = document.getElementById("hd-box"); if (!box) return;
  const curLang = lng || window.lang || "ru";
  const h = HADITHS[idx % HADITHS.length];
  box.innerHTML =
    "<div style='font-family:\"MadaniMushaf1440\",\"Amiri Quran\",serif;direction:rtl;font-size:24px;text-align:right;color:#f59e0b;line-height:2;margin-bottom:10px;'>" + h.ar + "</div>" +
    (curLang !== "ar" ? "<div style='font-size:16px;color:#f8fafc;line-height:1.6;'>" + (h[curLang] || h.en) + "</div>" : "");
};

window.nextHadith = function() {
  hIdx++;
  showHadith(window.lang || "ru", hIdx);
};

let tsCount = 0;
window.tapTasbih = function() {
  tsCount++;
  const el = document.getElementById("ts-num");
  if (el) el.textContent = tsCount;
  if (navigator.vibrate) navigator.vibrate(30);
};

window.resetTasbih = function() {
  tsCount = 0;
  const el = document.getElementById("ts-num");
  if (el) el.textContent = "0";
};
