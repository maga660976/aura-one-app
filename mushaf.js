/* AURA ONE — Full Quran Android Replica (Tabs: Surah / Juz / Bookmarks + 15-Line Mushaf Reader) */
(function () {
  "use strict";

  let mushafPage = Math.min(604, Math.max(1, parseInt(localStorage.getItem("aura_mushaf_page") || "1", 10)));
  let mushafTheme = localStorage.getItem("aura_mushaf_theme") || "day";
  let mushafReciter = localStorage.getItem("aura_mushaf_rec") || "0";
  let mushafMode = localStorage.getItem("aura_mushaf_mode") || "0";
  let surahList = [];
  let pageAyahs = [];
  let pageTrAyahs = [];
  let curAyahIdx = 0;
  let curSurahNum = 1;
  let touchStartX = 0;
  let touchStartY = 0;
  const pageCache = {};

  const SURAH_START_PAGES = [
    1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,
    322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,
    477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,
    551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,
    586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,
    600,600,601,601,601,602,602,602,603,603,603,604,604,604
  ];

  const JUZ_INFO = [
    [1, "الم", "Alif Lam Meem"], [22, "سَيَقُولُ", "Sayaqool"], [42, "تِلْكَ الرُّسُلُ", "Tilkal Rusull"],
    [62, "لَنْ تَنَالُوا", "Lan Tana Loo"], [82, "وَالْمُحْصَنَاتُ", "Wal Mohsanat"], [102, "لَا يُحِبُّ اللَّهُ", "La Yuhibbullah"],
    [121, "وَإِذَا سَمِعُوا", "Wa Iza Samiu"], [142, "وَلَوْ أَنَّنَا", "Wa Lau Annana"], [162, "قَالَ الْمَلَأُ", "Qalal Malao"],
    [182, "وَاعْلَمُوا", "Wa A'lamu"], [201, "يَعْتَذِرُونَ", "Yatazeroon"], [222, "وَمَا مِنْ دَابَّةٍ", "Wa Mamin Da'abat"],
    [242, "وَمَا أُبَرِّئُ", "Wa Ma Ubrioo"], [262, "رُبَمَا", "Rubama"], [282, "سُبْحَانَ الَّذِي", "Subhanallazi"],
    [302, "قَالَ أَلَمْ", "Qal Alam"], [322, "اقْتَرَبَ", "Aqtarabo"], [342, "قَدْ أَفْلَحَ", "Qadd Aflaha"],
    [362, "وَقَالَ الَّذِينَ", "Wa Qalallazina"], [382, "أَمَّنْ خَلَقَ", "A'man Khalaq"], [402, "اتْلُ مَا أُوحِيَ", "Utlu Ma Oohi"],
    [422, "وَمَنْ يَقْنُتْ", "Wa Manyaqnut"], [442, "وَمَا لِيَ", "Wa Mali"], [462, "فَمَنْ أَظْلَمُ", "Faman Azlam"],
    [482, "إِلَيْهِ يُرَدُّ", "Elahe Yuruddo"], [502, "حم", "Ha'a Meem"], [522, "قَالَ فَمَا خَطْبُكُمْ", "Qala Fama Khatbukum"],
    [542, "قَدْ سَمِعَ اللَّهُ", "Qadd Sami Allah"], [562, "تَبَارَكَ الَّذِي", "Tabarakallazi"], [582, "عَمَّ يَتَسَاءَلُونَ", "Amma Yatasa'aloon"]
  ];

  function getLng() {
    const l = window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "ru";
  }

  function getPageImgUrls(pg) {
    const p3 = String(pg).padStart(3, "0");
    const p4 = String(pg).padStart(4, "0");
    const h1 = ["cdn", "jsdelivr", "net"].join(".");
    const h2 = ["raw", "githubusercontent", "com"].join(".");
    const h3 = ["android", "quran", "com"].join(".");
    return [
      "https://" + h1 + "/gh/GovarJabbar/Quran-PNG@master/" + p3 + ".png",
      "https://" + h2 + "/GovarJabbar/Quran-PNG/master/" + p3 + ".png",
      "https://" + h3 + "/data/width_1024/page" + p3 + ".png",
      "https://" + h1 + "/gh/alheekmahlib/thekr@master/quran_pages/" + p4 + ".png"
    ];
  }

  function getBookmarks() {
    try { return JSON.parse(localStorage.getItem("aura_qa_bms") || "[]"); } catch (e) { return []; }
  }

  function saveBookmarks(arr) {
    localStorage.setItem("aura_qa_bms", JSON.stringify(arr));
  }
    window.initMushafUI = function() {
    const wrap = document.getElementById("isl-3");
    if (!wrap) return;
    const lng = getLng();

    const L = {
      en: {
        title: "Quran", tabS: "SURAH", tabJ: "JUZ", tabB: "BOOKMARKS",
        cont: "Continue Reading", pg: "Page", searchPh: "Search Surah or Page (1-604)...",
        backList: "← Surahs", settings: "⚙️ Settings", trans: "📖 Translation",
        rec: ["Abdul Basit (Mujawwad)", "Mishary Alafasy", "Maher Al Muaiqly", "Al-Husary"],
        modes: ["Full Surah", "Ayah by Ayah"], night: "Night Mode", day: "Day Paper",
        addBm: "Bookmark Page", del: "Delete"
      },
      ru: {
        title: "Коран", tabS: "СУРА", tabJ: "ДЖУЗ", tabB: "ЗАКЛАДКИ",
        cont: "Продолжить чтение", pg: "Стр.", searchPh: "Поиск суры или страницы (1-604)...",
        backList: "← К списку сур", settings: "⚙️ Настройки", trans: "📖 Перевод",
        rec: ["Абдул-Басит (Муджаввад)", "Мишари аль-Афаси", "Махер аль-Муайкли", "Аль-Хусари"],
        modes: ["Сура целиком", "По аятам"], night: "Ночной режим", day: "Дневной лист",
        addBm: "В закладки", del: "Удалить"
      },
      ar: {
        title: "القرآن", tabS: "السورة", tabJ: "الجزء", tabB: "العلامات",
        cont: "متابعة القراءة", pg: "صفحة", searchPh: "ابحث عن سورة أو صفحة (1-604)...",
        backList: "الفهرس →", settings: "⚙️ الإعدادات", trans: "📖 التفسير",
        rec: ["عبد الباسط (مجود)", "مشاري العفاسي", "ماهر المعيقلي", "الحصري"],
        modes: ["السورة كاملة", "آية بآية"], night: "الوضع الليلي", day: "الوضع النهاري",
        addBm: "حفظ علامة", del: "حذف"
      }
    }[lng];

    const recOpts = L.rec.map((r, i) => "<option value='" + i + "'" + (String(i) === mushafReciter ? " selected" : "") + ">" + r + "</option>").join("");
    const modeOpts = L.modes.map((m, i) => "<option value='" + i + "'" + (String(i) === mushafMode ? " selected" : "") + ">" + m + "</option>").join("");

    wrap.innerHTML =
      "<div id='qa-index' style='background:#121212;border-radius:14px;overflow:hidden;border:1px solid #2c2c2c;'>" +
        "<div style='background:#1f1f1f;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;'>" +
          "<span style='font-size:20px;font-weight:800;color:#fff;'>" + L.title + "</span>" +
          "<div style='display:flex;gap:14px;align-items:center;'>" +
            "<span onclick='openQaReader(" + mushafPage + ")' style='cursor:pointer;font-size:20px;' title='" + L.cont + "'>📖</span>" +
            "<span onclick='toggleQaSearch()' style='cursor:pointer;font-size:20px;'>🔍</span>" +
          "</div>" +
        "</div>" +
        "<div id='qa-search-box' style='display:none;padding:8px 12px;background:#1a1a1a;border-bottom:1px solid #2c2c2c;'>" +
          "<input id='qa-search-in' oninput='filterQaList()' placeholder='" + L.searchPh + "' style='width:100%;padding:10px;border-radius:8px;border:1px solid #444;background:#121212;color:#fff;font-size:16px;'>" +
        "</div>" +
        "<div style='display:flex;background:#1f1f1f;border-bottom:1px solid #2c2c2c;'>" +
          "<button id='qa-t-1' type='button' onclick='switchQaTab(1)' style='flex:1;padding:12px 4px;background:none;border:none;border-bottom:3px solid #eab308;color:#eab308;font-weight:800;font-size:14px;cursor:pointer;'>" + L.tabS + "</button>" +
          "<button id='qa-t-2' type='button' onclick='switchQaTab(2)' style='flex:1;padding:12px 4px;background:none;border:none;border-bottom:3px solid transparent;color:#9ca3af;font-weight:800;font-size:14px;cursor:pointer;'>" + L.tabJ + "</button>" +
          "<button id='qa-t-3' type='button' onclick='switchQaTab(3)' style='flex:1;padding:12px 4px;background:none;border:none;border-bottom:3px solid transparent;color:#9ca3af;font-weight:800;font-size:14px;cursor:pointer;'>" + L.tabB + "</button>" +
        "</div>" +
        "<div onclick='openQaReader(" + mushafPage + ")' style='background:#262318;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #332e1e;cursor:pointer;'>" +
          "<span style='color:#eab308;font-size:15px;font-weight:700;'>🔖 " + L.cont + "</span>" +
          "<span style='color:#eab308;font-size:15px;font-weight:800;'>" + L.pg + " " + mushafPage + " ➔</span>" +
        "</div>" +
        "<div id='qa-list-1' style='max-height:480px;overflow-y:auto;'></div>" +
        "<div id='qa-list-2' style='display:none;max-height:480px;overflow-y:auto;'></div>" +
        "<div id='qa-list-3' style='display:none;max-height:480px;overflow-y:auto;'></div>" +
      "</div>" +

      "<div id='qa-reader' style='display:none;'>" +
        "<div style='background:#1f1f1f;padding:8px 10px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;gap:6px;'>" +
          "<button type='button' onclick='closeQaReader()' style='background:#2c2c2c;color:#fff;border:none;border-radius:8px;padding:8px 10px;font-size:14px;font-weight:700;cursor:pointer;'>" + L.backList + "</button>" +
          "<div style='display:flex;gap:6px;'>" +
            "<button type='button' onclick='toggleQaPanel(\"qa-trans-panel\")' style='background:#2c2c2c;color:#38bdf8;border:none;border-radius:8px;padding:8px 10px;font-size:14px;font-weight:700;cursor:pointer;'>" + L.trans + "</button>" +
            "<button type='button' onclick='toggleQaPanel(\"qa-set-panel\")' style='background:#2c2c2c;color:#eab308;border:none;border-radius:8px;padding:8px 10px;font-size:14px;font-weight:700;cursor:pointer;'>" + L.settings + "</button>" +
          "</div>" +
        "</div>" +

        "<div id='qa-set-panel' style='display:none;background:#18181b;padding:12px;border-bottom:1px solid #333;'>" +
          "<div style='display:flex;gap:8px;margin-bottom:8px;'>" +
            "<button id='qa-theme-btn' type='button' onclick='toggleMushafTheme()' style='flex:1;padding:10px;border-radius:8px;border:1px solid #444;background:#27272a;color:#fff;font-size:14px;font-weight:700;cursor:pointer;'>" + (mushafTheme === "day" ? "🌙 " + L.night : "☀️ " + L.day) + "</button>" +
            "<button type='button' onclick='addQaBookmark()' style='flex:1;padding:10px;border-radius:8px;border:1px solid #eab308;background:#27272a;color:#eab308;font-size:14px;font-weight:700;cursor:pointer;'>🔖 " + L.addBm + "</button>" +
          "</div>" +
          "<div style='display:flex;gap:8px;'>" +
            "<select id='ms-rec' onchange='saveQaAudioPrefs(true)' style='flex:1;padding:9px;border-radius:8px;background:#27272a;color:#fff;border:1px solid #444;font-size:14px;'>" + recOpts + "</select>" +
            "<select id='ms-mode' onchange='saveQaAudioPrefs(true)' style='flex:1;padding:9px;border-radius:8px;background:#27272a;color:#22c55e;border:1px solid #444;font-size:14px;'>" + modeOpts + "</select>" +
          "</div>" +
          "<div id='qa-bm-toast' style='color:#22c55e;font-size:13px;font-weight:700;text-align:center;margin-top:6px;'></div>" +
        "</div>" +

        "<div id='qa-trans-panel' style='display:none;background:#111827;padding:12px;max-height:300px;overflow-y:auto;border-bottom:1px solid #334155;'></div>" +

        "<div id='ms-book' style='position:relative;user-select:none;overflow:hidden;'>" +
          "<div id='ms-head' style='display:flex;justify-content:space-between;padding:8px 14px;font-size:14px;font-weight:700;'></div>" +
          "<div style='min-height:430px;display:flex;align-items:center;justify-content:center;'>" +
            "<img id='ms-page-img' alt='Quran Page' style='width:100%;height:auto;display:block;' />" +
            "<div id='ms-text-fallback' style='display:none;padding:16px 12px;font-family:\"MadaniMushaf1440\",\"Amiri Quran\",serif;font-size:26px;line-height:2.2;text-align:justify;text-align-last:center;direction:rtl;'></div>" +
          "</div>" +
          "<div id='ms-foot' style='text-align:center;padding:8px;font-size:15px;font-weight:800;'></div>" +
        "</div>" +

        "<div style='background:#1f1f1f;padding:8px 10px;border-radius:0 0 12px 12px;'>" +
          "<div style='display:flex;gap:8px;margin-bottom:8px;align-items:center;'>" +
            "<button type='button' onclick='loadMushafPage(mushafPage+1)' style='flex:1;padding:10px;border-radius:8px;border:none;background:#b45309;color:#fff;font-weight:800;font-size:15px;cursor:pointer;'>◀ +1</button>" +
            "<input id='ms-pg-in' type='number' min='1' max='604' onchange='loadMushafPage(this.value)' style='width:74px;padding:9px;border-radius:8px;border:1px solid #444;background:#121212;color:#fff;text-align:center;font-size:15px;font-weight:800;'>" +
            "<button type='button' onclick='loadMushafPage(mushafPage-1)' style='flex:1;padding:10px;border-radius:8px;border:none;background:#334155;color:#fff;font-weight:800;font-size:15px;cursor:pointer;'>-1 ▶</button>" +
          "</div>" +
          "<audio id='ms-audio' controls style='width:100%;height:38px;'></audio>" +
        "</div>" +
      "</div>";

    setupReaderEvents();
    loadSurahDirectory();
    renderJuzDirectory();
    renderBookmarksDirectory();
  };
    function setupReaderEvents() {
    const book = document.getElementById("ms-book");
    if (book) {
      book.ontouchstart = (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      };
      book.ontouchend = (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        const dy = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(dy) > 45) return;
        if (dx > 50 && mushafPage < 604) loadMushafPage(mushafPage + 1);
        else if (dx < -50 && mushafPage > 1) loadMushafPage(mushafPage - 1);
      };
    }

    const au = document.getElementById("ms-audio");
    if (au) {
      au.onended = () => {
        if (mushafMode === "1") {
          if (curAyahIdx + 1 < pageAyahs.length) playMushafAyah(curAyahIdx + 1, true);
          else if (mushafPage < 604) loadMushafPage(mushafPage + 1, true);
        } else if (curSurahNum < 114) {
          const nextPg = SURAH_START_PAGES[curSurahNum] || (mushafPage + 1);
          curSurahNum++;
          loadMushafPage(nextPg, true);
        }
      };
    }
    applyMushafThemeStyles();
  }

  window.toggleQaSearch = function() {
    const box = document.getElementById("qa-search-box");
    const inp = document.getElementById("qa-search-in");
    if (!box) return;
    const show = box.style.display === "none";
    box.style.display = show ? "block" : "none";
    if (show && inp) inp.focus();
  };

  window.toggleQaPanel = function(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = (el.style.display === "none") ? "block" : "none";
  };

  window.switchQaTab = function(tab) {
    for (let i = 1; i <= 3; i++) {
      const btn = document.getElementById("qa-t-" + i);
      const list = document.getElementById("qa-list-" + i);
      if (btn) {
        btn.style.borderBottomColor = (i === tab) ? "#eab308" : "transparent";
        btn.style.color = (i === tab) ? "#eab308" : "#9ca3af";
      }
      if (list) list.style.display = (i === tab) ? "block" : "none";
    }
    if (tab === 3) renderBookmarksDirectory();
  };

  window.openQaReader = function(pg) {
    const idx = document.getElementById("qa-index");
    const rdr = document.getElementById("qa-reader");
    if (idx) idx.style.display = "none";
    if (rdr) rdr.style.display = "block";
    loadMushafPage(pg || mushafPage, false);
  };

  window.closeQaReader = function() {
    const au = document.getElementById("ms-audio");
    if (au) au.pause();
    const idx = document.getElementById("qa-index");
    const rdr = document.getElementById("qa-reader");
    if (rdr) rdr.style.display = "none";
    if (idx) idx.style.display = "block";
    renderBookmarksDirectory();
  };

  async function loadSurahDirectory() {
    const box = document.getElementById("qa-list-1");
    if (!box) return;
    box.innerHTML = "<div style='padding:24px;text-align:center;color:#9ca3af;'>⏳...</div>";
    try {
      const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/surah").then(r => r.json());
      if (d && d.data) {
        surahList = d.data;
        renderSurahDirectory("");
      }
    } catch (e) {
      box.innerHTML = "<div style='padding:20px;text-align:center;color:#f59e0b;'>Network error</div>";
    }
  }

  window.filterQaList = function() {
    const inp = document.getElementById("qa-search-in");
    const q = inp ? inp.value.trim() : "";
    if (/^\d+$/.test(q)) {
      const p = parseInt(q, 10);
      if (p >= 1 && p <= 604) {
        openQaReader(p);
        return;
      }
    }
    renderSurahDirectory(q.toLowerCase());
  };

  function renderSurahDirectory(q) {
    const box = document.getElementById("qa-list-1");
    if (!box || !surahList.length) return;
    const lng = getLng();
    const mec = lng === "ru" ? "Мекка" : (lng === "ar" ? "مكية" : "Meccan");
    const med = lng === "ru" ? "Медина" : (lng === "ar" ? "مدنية" : "Medinan");
    const ayW = lng === "ru" ? "аятов" : (lng === "ar" ? "آيات" : "verses");
    const juzW = lng === "ru" ? "джуз" : (lng === "ar" ? "الجزء" : "Juz");

    let html = "";
    let lastJuz = 0;

    surahList.forEach((s) => {
      const pg = SURAH_START_PAGES[s.number - 1] || 1;
      const match = !q || String(s.number) === q || s.englishName.toLowerCase().indexOf(q) !== -1 || s.name.indexOf(q) !== -1;
      if (!match) return;

      let juzNum = 1;
      for (let j = 0; j < JUZ_INFO.length; j++) {
        if (pg >= JUZ_INFO[j][0]) juzNum = j + 1;
      }
      if (!q && juzNum !== lastJuz) {
        lastJuz = juzNum;
        html += "<div style='background:#262626;padding:7px 14px;display:flex;justify-content:space-between;color:#9ca3af;font-size:13px;font-weight:700;'>" +
          "<span>" + juzW + " " + juzNum + "</span><span>" + JUZ_INFO[juzNum - 1][0] + "</span></div>";
      }

      const place = s.revelationType === "Meccan" ? mec : med;
      const titleLine = lng === "ar" ? s.name : (s.englishName + " — " + s.name);

      html += "<div onclick='openQaReader(" + pg + ")' style='padding:12px 14px;border-bottom:1px solid #242424;display:flex;align-items:center;justify-content:space-between;cursor:pointer;'>" +
        "<div style='display:flex;align-items:center;gap:12px;'>" +
          "<span style='color:#9ca3af;font-size:16px;font-weight:700;min-width:26px;'>" + s.number + "</span>" +
          "<div>" +
            "<div style='color:#f3f4f6;font-size:17px;font-weight:700;'>" + titleLine + "</div>" +
            "<div style='color:#9ca3af;font-size:13px;margin-top:2px;'>" + place + " - " + s.numberOfAyahs + " " + ayW + "</div>" +
          "</div>" +
        "</div>" +
        "<span style='color:#9ca3af;font-size:15px;font-weight:700;'>" + pg + "</span>" +
      "</div>";
    });

    box.innerHTML = html;
  }

  function renderJuzDirectory() {
    const box = document.getElementById("qa-list-2");
    if (!box) return;
    const lng = getLng();
    const juzW = lng === "ru" ? "Джуз" : (lng === "ar" ? "الجزء" : "Juz");
    box.innerHTML = JUZ_INFO.map((j, idx) =>
      "<div onclick='openQaReader(" + j[0] + ")' style='padding:13px 14px;border-bottom:1px solid #242424;display:flex;justify-content:space-between;align-items:center;cursor:pointer;'>" +
        "<div style='display:flex;align-items:center;gap:12px;'>" +
          "<span style='color:#eab308;font-size:16px;font-weight:800;min-width:26px;'>" + (idx + 1) + "</span>" +
          "<div>" +
            "<div style='color:#f3f4f6;font-size:17px;font-weight:700;'>" + juzW + " " + (idx + 1) + " — " + j[1] + "</div>" +
            "<div style='color:#9ca3af;font-size:13px;'>" + j[2] + "</div>" +
          "</div>" +
        "</div>" +
        "<span style='color:#9ca3af;font-size:15px;font-weight:700;'>" + j[0] + "</span>" +
      "</div>"
    ).join("");
  }

  function renderBookmarksDirectory() {
    const box = document.getElementById("qa-list-3");
    if (!box) return;
    const lng = getLng();
    const bms = getBookmarks();
    if (!bms.length) {
      box.innerHTML = "<div style='padding:30px 14px;text-align:center;color:#9ca3af;font-size:15px;'>" +
        (lng === "ru" ? "Нет сохранённых закладок. Откройте страницу и нажмите «⚙️ Настройки → В закладки»." : (lng === "ar" ? "لا توجد علامات محفوظة" : "No bookmarks saved yet.")) +
      "</div>";
      return;
    }
    const pgW = lng === "ru" ? "Страница" : (lng === "ar" ? "صفحة" : "Page");
    box.innerHTML = bms.map((b, i) =>
      "<div style='padding:12px 14px;border-bottom:1px solid #242424;display:flex;justify-content:space-between;align-items:center;'>" +
        "<div onclick='openQaReader(" + b.page + ")' style='cursor:pointer;flex:1;'>" +
          "<div style='color:#eab308;font-size:16px;font-weight:700;'>🔖 " + pgW + " " + b.page + "</div>" +
          "<div style='color:#9ca3af;font-size:13px;'>" + (b.surah || "") + "</div>" +
        "</div>" +
        "<button type='button' onclick='removeQaBookmark(" + i + ")' style='background:none;border:none;color:#ef4444;font-size:16px;font-weight:800;cursor:pointer;padding:4px 8px;'>✕</button>" +
      "</div>"
    ).join("");
  }
    window.addQaBookmark = function() {
    const bms = getBookmarks().filter(x => x.page !== mushafPage);
    const first = pageAyahs[0];
    bms.unshift({ page: mushafPage, surah: first ? first.surah.name : "" });
    saveBookmarks(bms);
    const lng = getLng();
    const toast = document.getElementById("qa-bm-toast");
    if (toast) {
      toast.textContent = lng === "ru" ? "✅ Страница " + mushafPage + " добавлена в закладки" : (lng === "ar" ? "✅ تم حفظ الصفحة" : "✅ Bookmarked");
      setTimeout(() => { if (toast) toast.textContent = ""; }, 2200);
    }
  };

  window.removeQaBookmark = function(idx) {
    const bms = getBookmarks();
    bms.splice(idx, 1);
    saveBookmarks(bms);
    renderBookmarksDirectory();
  };

  function applyMushafThemeStyles() {
    const book = document.getElementById("ms-book");
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const img = document.getElementById("ms-page-img");
    const fb = document.getElementById("ms-text-fallback");
    const btn = document.getElementById("ms-theme-btn");
    const lng = getLng();
    if (!book) return;

    if (mushafTheme === "night") {
      book.style.background = "#090d16";
      if (head) { head.style.background = "#121622"; head.style.color = "#d1d5db"; }
      if (foot) { foot.style.background = "#121622"; foot.style.color = "#d1d5db"; }
      if (img) img.style.filter = "invert(0.93) hue-rotate(180deg) contrast(1.08)";
      if (fb) fb.style.color = "#f8fafc";
      if (btn) btn.textContent = lng === "ru" ? "☀️ Дневной лист" : (lng === "ar" ? "☀️ الوضع النهاري" : "☀️ Day Paper");
    } else {
      book.style.background = "#fcf6e6";
      if (head) { head.style.background = "#f7efda"; head.style.color = "#374151"; }
      if (foot) { foot.style.background = "#f7efda"; foot.style.color = "#374151"; }
      if (img) img.style.filter = "none";
      if (fb) fb.style.color = "#111827";
      if (btn) btn.textContent = lng === "ru" ? "🌙 Ночной режим" : (lng === "ar" ? "🌙 الوضع الليلي" : "🌙 Night Mode");
    }
  }

  window.toggleMushafTheme = function() {
    mushafTheme = mushafTheme === "day" ? "night" : "day";
    localStorage.setItem("aura_mushaf_theme", mushafTheme);
    applyMushafThemeStyles();
  };

  window.saveQaAudioPrefs = function(autoPlay) {
    const rEl = document.getElementById("ms-rec");
    const mEl = document.getElementById("ms-mode");
    if (rEl) { mushafReciter = rEl.value; localStorage.setItem("aura_mushaf_rec", mushafReciter); }
    if (mEl) { mushafMode = mEl.value; localStorage.setItem("aura_mushaf_mode", mushafMode); }
    updateMushafAudio(autoPlay);
  };

  function loadPageImage(pg) {
    const img = document.getElementById("ms-page-img");
    const fb = document.getElementById("ms-text-fallback");
    if (!img) return;
    const urls = getPageImgUrls(pg);
    let i = 0;
    img.style.display = "block";
    if (fb) fb.style.display = "none";
    const next = () => {
      if (i >= urls.length) {
        img.style.display = "none";
        if (fb) fb.style.display = "block";
        return;
      }
      img.src = urls[i++];
    };
    img.onerror = next;
    img.onload = () => { if (img.naturalWidth < 100) next(); };
    next();
  }

  window.loadMushafPage = async function(p, autoPlay) {
    let pg = parseInt(p, 10) || 1;
    if (pg < 1) pg = 1;
    if (pg > 604) pg = 604;
    mushafPage = pg;
    curAyahIdx = 0;
    localStorage.setItem("aura_mushaf_page", String(pg));

    const pgIn = document.getElementById("ms-pg-in");
    if (pgIn) pgIn.value = pg;
    loadPageImage(pg);

    const lng = getLng();
    const ed = lng === "ru" ? "ru.kuliev" : (lng === "ar" ? "ar.muyassar" : "en.sahih");
    const key = pg + "_" + ed;

    if (pageCache[key]) {
      pageAyahs = pageCache[key].ar;
      pageTrAyahs = pageCache[key].tr;
      renderReaderHeaderAndTrans();
      updateMushafAudio(autoPlay);
      return;
    }

    try {
      const host = "https://" + ["api", "alquran", "cloud"].join(".");
      const [arRes, trRes] = await Promise.all([
        fetch(host + "/v1/page/" + pg + "/quran-uthmani").then(r => r.json()),
        fetch(host + "/v1/page/" + pg + "/" + ed).then(r => r.json())
      ]);
      if (arRes && arRes.data) {
        pageAyahs = arRes.data.ayahs || [];
        pageTrAyahs = (trRes && trRes.data) ? trRes.data.ayahs : [];
        pageCache[key] = { ar: pageAyahs, tr: pageTrAyahs };
        renderReaderHeaderAndTrans();
        updateMushafAudio(autoPlay);
      }
    } catch (e) {}
  };

  function renderReaderHeaderAndTrans() {
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const fb = document.getElementById("ms-text-fallback");
    const trPanel = document.getElementById("qa-trans-panel");
    const lng = getLng();
    const first = pageAyahs[0];

    if (first) curSurahNum = first.surah.number;
    const sObj = surahList[curSurahNum - 1];
    const sLabel = sObj ? (lng === "ar" ? sObj.name : sObj.englishName) : (first ? first.surah.name : "");
    const jNum = first ? first.juz : 1;
    const hNum = first ? Math.ceil(first.hizbQuarter / 4) : 1;
    const jLabel = lng === "ru" ? ("джуз " + jNum + ", Хизб " + hNum) : (lng === "ar" ? ("الجزء " + jNum + "، الحزب " + hNum) : ("Juz " + jNum + ", Hizb " + hNum));

    if (head) head.innerHTML = "<span>" + sLabel + "</span><span>" + jLabel + "</span>";
    if (foot) foot.textContent = String(mushafPage);

    if (fb && pageAyahs.length) {
      fb.innerHTML = pageAyahs.map(a => a.text + " ﴿" + a.numberInSurah + "﴾").join(" ");
    }

    if (trPanel) {
      trPanel.innerHTML = pageAyahs.map((a, idx) => {
        const t = pageTrAyahs[idx];
        return "<div id='ms-tr-row-" + idx + "' onclick='playMushafAyah(" + idx + ", true)' style='padding:8px 6px;border-bottom:1px solid #1f2937;cursor:pointer;border-radius:6px;'>" +
          "<div style='color:#eab308;font-family:\"Amiri Quran\",serif;font-size:20px;direction:rtl;text-align:right;'>" + a.text + "</div>" +
          "<div style='color:#e5e7eb;font-size:15px;margin-top:4px;'><b style='color:#38bdf8;'>[" + a.surah.number + ":" + a.numberInSurah + "]</b> " + (t ? t.text : "") + "</div>" +
        "</div>";
      }).join("");
    }
  }

  window.updateMushafAudio = function(autoPlay) {
    if (mushafMode === "1") {
      playMushafAyah(curAyahIdx, autoPlay);
      return;
    }
    const pad = String(curSurahNum).padStart(3, "0");
    const urls = [
      "https://" + ["server7", "mp3quran", "net"].join(".") + "/basit/Almusshaf-Al-Mojawwad/" + pad + ".mp3",
      "https://" + ["server8", "mp3quran", "net"].join(".") + "/afs/" + pad + ".mp3",
      "https://" + ["server12", "mp3quran", "net"].join(".") + "/maher/" + pad + ".mp3",
      "https://" + ["server13", "mp3quran", "net"].join(".") + "/husr/" + pad + ".mp3"
    ];
    const au = document.getElementById("ms-audio");
    if (au) {
      au.src = urls[mushafReciter] || urls[0];
      if (autoPlay) au.play().catch(() => {});
    }
  };

  window.playMushafAyah = function(idx, autoStart) {
    if (!pageAyahs[idx]) return;
    curAyahIdx = idx;
    mushafMode = "1";
    const mEl = document.getElementById("ms-mode");
    if (mEl) mEl.value = "1";

    for (let i = 0; i < pageAyahs.length; i++) {
      const row = document.getElementById("ms-tr-row-" + i);
      if (row) row.style.background = (i === idx) ? "rgba(234, 179, 8, 0.16)" : "transparent";
    }

    const num = pageAyahs[idx].number;
    const slugs = ["ar.abdulbasitmurattal", "ar.alafasy", "ar.mahermuaiqly", "ar.husary"];
    const au = document.getElementById("ms-audio");
    if (au) {
      au.src = "https://" + ["cdn", "islamic", "network"].join(".") + "/quran/audio/128/" + (slugs[mushafReciter] || slugs[0]) + "/" + num + ".mp3";
      if (autoStart) au.play().catch(() => {});
    }
  };
})();
