/* AURA ONE — Quran Android Clone (White Default, Page Color Picker, Live Ayah Highlight) */
(function () {
  "use strict";

  let mushafPage = Math.min(604, Math.max(1, parseInt(localStorage.getItem("aura_mushaf_page") || "1", 10)));
  let mushafBg = localStorage.getItem("aura_mushaf_bg") || "white";
  let mushafReciter = localStorage.getItem("aura_mushaf_rec") || "0";
  let mushafMode = localStorage.getItem("aura_mushaf_mode") || "1";
  let mushafView = localStorage.getItem("aura_mushaf_view") || "page";
  let surahList = new Array();
  let pageAyahs = new Array();
  let pageTrAyahs = new Array();
  let curAyahIdx = 0;
  let curSurahNum = 1;
  let touchStartX = 0;
  let touchStartY = 0;
  const pageCache = {};

  const PAGE_THEMES = {
    white: { bg: "#ffffff", bar: "#f1f5f9", txt: "#0f172a", filter: "contrast(1.06)", hl: "rgba(56, 189, 248, 0.28)", border: "#cbd5e1" },
    cream: { bg: "#fcf6e6", bar: "#f3e8ce", txt: "#451a03", filter: "sepia(0.18) contrast(1.04)", hl: "rgba(245, 158, 11, 0.28)", border: "#d97706" },
    gray:  { bg: "#e2e8f0", bar: "#cbd5e1", txt: "#0f172a", filter: "brightness(0.92) contrast(1.08)", hl: "rgba(14, 165, 233, 0.30)", border: "#64748b" },
    night: { bg: "#090d16", bar: "#121826", txt: "#e2e8f0", filter: "invert(0.94) hue-rotate(180deg) contrast(1.08)", hl: "rgba(234, 179, 8, 0.28)", border: "#334155" }
  };

  const SURAH_START_PAGES = "1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604".split(",").map(Number);

  const JUZ_PAGES = "1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582".split(",").map(Number);

  function getLng() {
    const l = window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "ru";
  }

  function toArabicDigits(n) {
    return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩".charAt(Number(d)));
  }

  function getPageImgUrls(pg) {
    const p3 = String(pg).padStart(3, "0");
    const h1 = ["cdn", "jsdelivr", "net"].join(".");
    const h2 = ["raw", "githubusercontent", "com"].join(".");
    const h3 = ["android", "quran", "com"].join(".");
    return [
      "https://" + h1 + "/gh/GovarJabbar/Quran-PNG@master/" + p3 + ".png",
      "https://" + h2 + "/GovarJabbar/Quran-PNG/master/" + p3 + ".png",
      "https://" + h3 + "/data/width_1024/page" + p3 + ".png"
    ];
  }

  function getBookmarks() {
    try {
      const parsed = JSON.parse(localStorage.getItem("aura_qa_bms") || "[]");
      return Array.isArray(parsed) ? parsed : new Array();
    } catch (e) {
      return new Array();
    }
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
        backList: "← Surahs", settings: "⚙️ Settings", trans: "📖 Ayahs",
        rec: ["Mishary Alafasy", "Abdul Basit (Mujawwad)", "Maher Al Muaiqly", "Al-Husary"],
        modes: ["✨ Ayah by Ayah (Highlight)", "🎵 Full Surah"],
        views: ["📖 Mushaf Page (15 lines)", "📜 Interactive Text (Tap Ayah)"],
        bgLbl: "Page Background Color:",
        colors: [["white", "⚪ White"], ["cream", "🟡 Cream"], ["gray", "🔘 Gray"], ["night", "🌙 Night"]],
        addBm: "Bookmark"
      },
      ru: {
        title: "Коран", tabS: "СУРА", tabJ: "ДЖУЗ", tabB: "ЗАКЛАДКИ",
        cont: "Продолжить чтение", pg: "Стр.", searchPh: "Поиск суры или страницы (1-604)...",
        backList: "← К сурам", settings: "⚙️ Настройки", trans: "📖 Аяты",
        rec: ["Мишари аль-Афаси", "Абдул-Басит (Муджаввад)", "Махер аль-Муайкли", "Аль-Хусари"],
        modes: ["✨ По аятам (с подсветкой)", "🎵 Сура целиком"],
        views: ["📖 Лист Мусхафа (15 строк)", "📜 Текст с подсветкой аятов"],
        bgLbl: "Цвет фона страницы:",
        colors: [["white", "⚪ Белый"], ["cream", "🟡 Кремовый"], ["gray", "🔘 Серый"], ["night", "🌙 Ночной"]],
        addBm: "В закладки"
      },
      ar: {
        title: "القرآن", tabS: "السورة", tabJ: "الجزء", tabB: "العلامات",
        cont: "متابعة القراءة", pg: "صفحة", searchPh: "ابحث عن سورة أو صفحة (1-604)...",
        backList: "الفهرس →", settings: "⚙️ الإعدادات", trans: "📖 الآيات",
        rec: ["مشاري العفاسي", "عبد الباسط (مجود)", "ماهر المعيقلي", "الحصري"],
        modes: ["✨ آية بآية (تظليل)", "🎵 السورة كاملة"],
        views: ["📖 صفحة المصحف (15 سطراً)", "📜 نص تفاعلي مع التظليل"],
        bgLbl: "لون خلفية الصفحة:",
        colors: [["white", "⚪ أبيض"], ["cream", "🟡 كريمي"], ["gray", "🔘 رمادي"], ["night", "🌙 ليلي"]],
        addBm: "حفظ علامة"
      }
    }[lng];

    const recOpts = L.rec.map((r, i) => "<option value='" + i + "'" + (String(i) === mushafReciter ? " selected" : "") + ">" + r + "</option>").join("");
    const modeOpts = L.modes.map((m, i) => {
      const v = i === 0 ? "1" : "0";
      return "<option value='" + v + "'" + (v === mushafMode ? " selected" : "") + ">" + m + "</option>";
    }).join("");
    const viewOpts = L.views.map((m, i) => {
      const v = i === 0 ? "page" : "text";
      return "<option value='" + v + "'" + (v === mushafView ? " selected" : "") + ">" + m + "</option>";
    }).join("");
    const colorBtns = L.colors.map(c =>
      "<button type='button' id='qa-col-" + c.at(0) + "' onclick='setMushafBg(\"" + c.at(0) + "\")' style='flex:1;padding:8px 4px;border-radius:8px;border:1px solid #444;background:#27272a;color:#fff;font-size:13px;font-weight:700;cursor:pointer;'>" + c.at(1) + "</button>"
    ).join("");

    const parts = [
      "<div id='qa-index' style='background:#121212;border-radius:14px;overflow:hidden;border:1px solid #2c2c2c;'>",
      "<div style='background:#1f1f1f;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;'>",
      "<span style='font-size:20px;font-weight:800;color:#fff;'>" + L.title + "</span>",
      "<div style='display:flex;gap:14px;align-items:center;'>",
      "<span onclick='openQaReader(" + mushafPage + ")' style='cursor:pointer;font-size:20px;'>📖</span>",
      "<span onclick='toggleQaSearch()' style='cursor:pointer;font-size:20px;'>🔍</span></div></div>",
      "<div id='qa-search-box' style='display:none;padding:8px 12px;background:#1a1a1a;border-bottom:1px solid #2c2c2c;'>",
      "<input id='qa-search-in' oninput='filterQaList()' placeholder='" + L.searchPh + "' style='width:100%;padding:10px;border-radius:8px;border:1px solid #444;background:#121212;color:#fff;font-size:16px;'></div>",
      "<div style='display:flex;background:#1f1f1f;border-bottom:1px solid #2c2c2c;'>",
      "<button id='qa-t-1' type='button' onclick='switchQaTab(1)' style='flex:1;padding:12px 4px;background:none;border:none;border-bottom:3px solid #eab308;color:#eab308;font-weight:800;font-size:14px;cursor:pointer;'>" + L.tabS + "</button>",
      "<button id='qa-t-2' type='button' onclick='switchQaTab(2)' style='flex:1;padding:12px 4px;background:none;border:none;border-bottom:3px solid transparent;color:#9ca3af;font-weight:800;font-size:14px;cursor:pointer;'>" + L.tabJ + "</button>",
      "<button id='qa-t-3' type='button' onclick='switchQaTab(3)' style='flex:1;padding:12px 4px;background:none;border:none;border-bottom:3px solid transparent;color:#9ca3af;font-weight:800;font-size:14px;cursor:pointer;'>" + L.tabB + "</button></div>",
      "<div onclick='openQaReader(" + mushafPage + ")' style='background:#262318;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #332e1e;cursor:pointer;'>",
      "<span style='color:#eab308;font-size:15px;font-weight:700;'>🔖 " + L.cont + "</span>",
      "<span style='color:#eab308;font-size:15px;font-weight:800;'>" + L.pg + " " + mushafPage + " ➔</span></div>",
      "<div id='qa-list-1' style='max-height:480px;overflow-y:auto;'></div>",
      "<div id='qa-list-2' style='display:none;max-height:480px;overflow-y:auto;'></div>",
      "<div id='qa-list-3' style='display:none;max-height:480px;overflow-y:auto;'></div></div>"
    ];

    wrap.innerHTML = parts.join("");
        const readerParts = [
      "<div id='qa-reader' style='display:none;'>",
      "<div style='background:#1f1f1f;padding:8px 10px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;gap:6px;'>",
      "<button type='button' onclick='closeQaReader()' style='background:#2c2c2c;color:#fff;border:none;border-radius:8px;padding:8px 10px;font-size:14px;font-weight:700;cursor:pointer;'>" + L.backList + "</button>",
      "<div style='display:flex;gap:6px;'>",
      "<button type='button' onclick='toggleQaPanel(\"qa-trans-panel\")' style='background:#2c2c2c;color:#38bdf8;border:none;border-radius:8px;padding:8px 10px;font-size:14px;font-weight:700;cursor:pointer;'>" + L.trans + "</button>",
      "<button type='button' onclick='toggleQaPanel(\"qa-set-panel\")' style='background:#2c2c2c;color:#eab308;border:none;border-radius:8px;padding:8px 10px;font-size:14px;font-weight:700;cursor:pointer;'>" + L.settings + "</button></div></div>",
      "<div id='qa-set-panel' style='display:none;background:#18181b;padding:12px;border-bottom:1px solid #333;'>",
      "<div style='font-size:13px;color:#9ca3af;margin-bottom:6px;font-weight:700;'>" + L.bgLbl + "</div>",
      "<div style='display:flex;gap:5px;margin-bottom:10px;'>" + colorBtns + "</div>",
      "<div style='display:flex;gap:6px;margin-bottom:8px;'>",
      "<select id='ms-view' onchange='setMushafView(this.value)' style='flex:2;padding:9px;border-radius:8px;background:#27272a;color:#fff;border:1px solid #444;font-size:14px;'>" + viewOpts + "</select>",
      "<button type='button' onclick='addQaBookmark()' style='flex:1;padding:9px;border-radius:8px;border:1px solid #eab308;background:#27272a;color:#eab308;font-size:14px;font-weight:700;cursor:pointer;'>🔖 " + L.addBm + "</button></div>",
      "<div style='display:flex;gap:6px;'>",
      "<select id='ms-rec' onchange='saveQaAudioPrefs(true)' style='flex:1;padding:9px;border-radius:8px;background:#27272a;color:#fff;border:1px solid #444;font-size:14px;'>" + recOpts + "</select>",
      "<select id='ms-mode' onchange='saveQaAudioPrefs(true)' style='flex:1;padding:9px;border-radius:8px;background:#27272a;color:#22c55e;border:1px solid #444;font-size:14px;'>" + modeOpts + "</select></div>",
      "<div id='qa-bm-toast' style='color:#22c55e;font-size:13px;font-weight:700;text-align:center;margin-top:6px;'></div></div>",
      "<div id='qa-trans-panel' style='display:none;background:#111827;padding:10px;max-height:280px;overflow-y:auto;border-bottom:1px solid #334155;'></div>",
      "<div id='ms-book' style='position:relative;user-select:none;overflow:hidden;'>",
      "<div id='ms-head' style='display:flex;justify-content:space-between;padding:8px 14px;font-size:14px;font-weight:700;'></div>",
      "<div style='min-height:430px;display:flex;align-items:center;justify-content:center;position:relative;'>",
      "<img id='ms-page-img' alt='Quran Page' style='width:100%;height:auto;display:block;' />",
      "<div id='ms-text-flow' style='display:none;padding:14px 12px;font-family:\"MadaniMushaf1440\",\"Amiri Quran\",serif;font-size:27px;line-height:2.25;text-align:justify;text-align-last:center;direction:rtl;'></div></div>",
      "<div id='ms-foot' style='text-align:center;padding:8px;font-size:15px;font-weight:800;'></div></div>",
      "<div id='qa-now-playing' style='background:#0f172a;padding:10px 12px;border-top:1px solid #334155;display:none;'>",
      "<div id='qa-np-ar' style='font-family:\"Amiri Quran\",serif;font-size:21px;color:#fbbf24;direction:rtl;text-align:right;margin-bottom:4px;'></div>",
      "<div id='qa-np-tr' style='font-size:15px;color:#e2e8f0;line-height:1.45;'></div></div>",
      "<div style='background:#1f1f1f;padding:8px 10px;border-radius:0 0 12px 12px;'>",
      "<div style='display:flex;gap:8px;margin-bottom:8px;align-items:center;'>",
      "<button type='button' onclick='loadMushafPage(mushafPage+1)' style='flex:1;padding:10px;border-radius:8px;border:none;background:#b45309;color:#fff;font-weight:800;font-size:15px;cursor:pointer;'>◀ +1</button>",
      "<input id='ms-pg-in' type='number' min='1' max='604' onchange='loadMushafPage(this.value)' style='width:74px;padding:9px;border-radius:8px;border:1px solid #444;background:#121212;color:#fff;text-align:center;font-size:15px;font-weight:800;'>",
      "<button type='button' onclick='loadMushafPage(mushafPage-1)' style='flex:1;padding:10px;border-radius:8px;border:none;background:#334155;color:#fff;font-weight:800;font-size:15px;cursor:pointer;'>-1 ▶</button></div>",
      "<audio id='ms-audio' controls style='width:100%;height:38px;'></audio></div></div>"
    ];

    wrap.insertAdjacentHTML("beforeend", readerParts.join(""));
    setupReaderEvents();
    loadSurahDirectory();
    renderJuzDirectory();
    renderBookmarksDirectory();
  };
    function setupReaderEvents() {
    const book = document.getElementById("ms-book");
    if (book) {
      book.ontouchstart = (e) => {
        touchStartX = e.changedTouches.item(0).screenX;
        touchStartY = e.changedTouches.item(0).screenY;
      };
      book.ontouchend = (e) => {
        const dx = e.changedTouches.item(0).screenX - touchStartX;
        const dy = e.changedTouches.item(0).screenY - touchStartY;
        if (Math.abs(dy) > 45) return;
        if (dx > 50 && mushafPage < 604) loadMushafPage(mushafPage + 1);
        else if (dx < -50 && mushafPage > 1) loadMushafPage(mushafPage - 1);
      };
    }

    const au = document.getElementById("ms-audio");
    if (au) {
      au.onplay = () => highlightCurrentAyah(curAyahIdx);
      au.onended = () => {
        if (mushafMode === "1") {
          if (curAyahIdx + 1 < pageAyahs.length) {
            playMushafAyah(curAyahIdx + 1, true);
          } else if (mushafPage < 604) {
            loadMushafPage(mushafPage + 1, true);
          }
        } else if (curSurahNum < 114) {
          const nextPg = SURAH_START_PAGES.at(curSurahNum) || (mushafPage + 1);
          curSurahNum++;
          loadMushafPage(nextPg, true);
        }
      };
    }
    applyMushafBgStyles();
  }

  window.setMushafBg = function(bgKey) {
    if (!PAGE_THEMES[bgKey]) return;
    mushafBg = bgKey;
    localStorage.setItem("aura_mushaf_bg", bgKey);
    applyMushafBgStyles();
    highlightCurrentAyah(curAyahIdx);
  };

  window.setMushafView = function(v) {
    mushafView = v;
    localStorage.setItem("aura_mushaf_view", v);
    updatePageViewDisplay();
  };

  function updatePageViewDisplay() {
    const img = document.getElementById("ms-page-img");
    const flow = document.getElementById("ms-text-flow");
    if (!img || !flow) return;
    if (mushafView === "text") {
      img.style.display = "none";
      flow.style.display = "block";
    } else {
      flow.style.display = "none";
      img.style.display = "block";
    }
  }

  function applyMushafBgStyles() {
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    const book = document.getElementById("ms-book");
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const img = document.getElementById("ms-page-img");
    const flow = document.getElementById("ms-text-flow");

    if (book) { book.style.background = th.bg; book.style.border = "1px solid " + th.border; }
    if (head) { head.style.background = th.bar; head.style.color = th.txt; }
    if (foot) { foot.style.background = th.bar; foot.style.color = th.txt; }
    if (img) img.style.filter = th.filter;
    if (flow) flow.style.color = th.txt;

    Object.keys(PAGE_THEMES).forEach(k => {
      const b = document.getElementById("qa-col-" + k);
      if (b) b.style.borderColor = (k === mushafBg) ? "#38bdf8" : "#444";
    });
  }

  function highlightCurrentAyah(idx) {
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    for (let i = 0; i < pageAyahs.length; i++) {
      const sp = document.getElementById("ms-ay-span-" + i);
      if (sp) {
        sp.style.background = (i === idx) ? th.hl : "transparent";
        sp.style.borderRadius = "6px";
      }
      const row = document.getElementById("ms-tr-row-" + i);
      if (row) {
        row.style.background = (i === idx) ? "rgba(56, 189, 248, 0.22)" : "transparent";
      }
    }

    const activeSpan = document.getElementById("ms-ay-span-" + idx);
    if (activeSpan && mushafView === "text") {
      activeSpan.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    const npBox = document.getElementById("qa-now-playing");
    const npAr = document.getElementById("qa-np-ar");
    const npTr = document.getElementById("qa-np-tr");
    const a = pageAyahs.at(idx);
    const t = pageTrAyahs.at(idx);
    if (npBox && a) {
      npBox.style.display = "block";
      if (npAr) npAr.textContent = a.text + " ﴿" + toArabicDigits(a.numberInSurah) + "﴾";
      if (npTr) npTr.innerHTML = "<span style='color:#38bdf8;font-weight:700;'>(" + a.surah.number + ":" + a.numberInSurah + ")</span> " + (t ? t.text : "");
    }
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
      if (d && d.data) { surahList = d.data; renderSurahDirectory(""); }
    } catch (e) {
      box.innerHTML = "<div style='padding:20px;text-align:center;color:#f59e0b;'>Network error</div>";
    }
  }

  window.filterQaList = function() {
    const inp = document.getElementById("qa-search-in");
    const q = inp ? inp.value.trim() : "";
    if (/^\d+$/.test(q)) {
      const p = parseInt(q, 10);
      if (p >= 1 && p <= 604) { openQaReader(p); return; }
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
    let html = "", lastJuz = 0;

    surahList.forEach((s) => {
      const pg = SURAH_START_PAGES.at(s.number - 1) || 1;
      const match = !q || String(s.number) === q || s.englishName.toLowerCase().indexOf(q) !== -1 || s.name.indexOf(q) !== -1;
      if (!match) return;
      let juzNum = 1;
      for (let j = 0; j < JUZ_PAGES.length; j++) { if (pg >= JUZ_PAGES.at(j)) juzNum = j + 1; }
      if (!q && juzNum !== lastJuz) {
        lastJuz = juzNum;
        html += "<div style='background:#262626;padding:7px 14px;display:flex;justify-content:space-between;color:#9ca3af;font-size:13px;font-weight:700;'><span>" + juzW + " " + juzNum + "</span><span>" + JUZ_PAGES.at(juzNum - 1) + "</span></div>";
      }
      const place = s.revelationType === "Meccan" ? mec : med;
      const titleLine = lng === "ar" ? s.name : (s.englishName + " — " + s.name);
      html += "<div onclick='openQaReader(" + pg + ")' style='padding:12px 14px;border-bottom:1px solid #242424;display:flex;align-items:center;justify-content:space-between;cursor:pointer;'>" +
        "<div style='display:flex;align-items:center;gap:12px;'><span style='color:#9ca3af;font-size:16px;font-weight:700;min-width:26px;'>" + s.number + "</span>" +
        "<div><div style='color:#f3f4f6;font-size:17px;font-weight:700;'>" + titleLine + "</div><div style='color:#9ca3af;font-size:13px;margin-top:2px;'>" + place + " - " + s.numberOfAyahs + " " + ayW + "</div></div></div>" +
        "<span style='color:#9ca3af;font-size:15px;font-weight:700;'>" + pg + "</span></div>";
    });
    box.innerHTML = html;
  }

  function renderJuzDirectory() {
    const box = document.getElementById("qa-list-2");
    if (!box) return;
    const lng = getLng();
    const juzW = lng === "ru" ? "Джуз" : (lng === "ar" ? "الجزء" : "Juz");
    const pgW = lng === "ru" ? "Стр." : (lng === "ar" ? "صفحة" : "Page");
    box.innerHTML = JUZ_PAGES.map((pg, idx) =>
      "<div onclick='openQaReader(" + pg + ")' style='padding:13px 14px;border-bottom:1px solid #242424;display:flex;justify-content:space-between;align-items:center;cursor:pointer;'>" +
        "<div style='display:flex;align-items:center;gap:12px;'><span style='color:#eab308;font-size:16px;font-weight:800;min-width:26px;'>" + (idx + 1) + "</span>" +
        "<div style='color:#f3f4f6;font-size:17px;font-weight:700;'>" + juzW + " " + (idx + 1) + "</div></div>" +
        "<span style='color:#9ca3af;font-size:15px;font-weight:700;'>" + pgW + " " + pg + "</span></div>"
    ).join("");
  }

  function renderBookmarksDirectory() {
    const box = document.getElementById("qa-list-3");
    if (!box) return;
    const lng = getLng();
    const bms = getBookmarks();
    if (!bms.length) {
      box.innerHTML = "<div style='padding:30px 14px;text-align:center;color:#9ca3af;font-size:15px;'>" + (lng === "ru" ? "Нет сохранённых закладок" : (lng === "ar" ? "لا توجد علامات محفوظة" : "No bookmarks saved")) + "</div>";
      return;
    }
    const pgW = lng === "ru" ? "Страница" : (lng === "ar" ? "صفحة" : "Page");
    box.innerHTML = bms.map((b, i) =>
      "<div style='padding:12px 14px;border-bottom:1px solid #242424;display:flex;justify-content:space-between;align-items:center;'>" +
        "<div onclick='openQaReader(" + b.page + ")' style='cursor:pointer;flex:1;'><div style='color:#eab308;font-size:16px;font-weight:700;'>🔖 " + pgW + " " + b.page + "</div><div style='color:#9ca3af;font-size:13px;'>" + (b.surah || "") + "</div></div>" +
        "<button type='button' onclick='removeQaBookmark(" + i + ")' style='background:none;border:none;color:#ef4444;font-size:16px;font-weight:800;cursor:pointer;padding:4px 8px;'>✕</button></div>"
    ).join("");
  }
    window.addQaBookmark = function() {
    const bms = getBookmarks().filter(x => x.page !== mushafPage);
    const first = pageAyahs.at(0);
    bms.unshift({ page: mushafPage, surah: first ? first.surah.name : "" });
    saveBookmarks(bms);
    const lng = getLng();
    const toast = document.getElementById("qa-bm-toast");
    if (toast) {
      toast.textContent = lng === "ru" ? "✅ Страница " + mushafPage + " в закладках" : (lng === "ar" ? "✅ تم حفظ الصفحة" : "✅ Bookmarked");
      setTimeout(() => { if (toast) toast.textContent = ""; }, 2200);
    }
  };

  window.removeQaBookmark = function(idx) {
    const bms = getBookmarks();
    bms.splice(idx, 1);
    saveBookmarks(bms);
    renderBookmarksDirectory();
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
    const flow = document.getElementById("ms-text-flow");
    if (!img) return;
    if (mushafView === "text") {
      img.style.display = "none";
      if (flow) flow.style.display = "block";
      return;
    }
    const urls = getPageImgUrls(pg);
    let i = 0;
    img.style.display = "block";
    if (flow) flow.style.display = "none";
    const next = () => {
      if (i >= urls.length) {
        img.style.display = "none";
        if (flow) flow.style.display = "block";
        return;
      }
      img.src = urls.at(i++);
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
        pageAyahs = arRes.data.ayahs || new Array();
        pageTrAyahs = (trRes && trRes.data) ? trRes.data.ayahs : new Array();
        pageCache[key] = { ar: pageAyahs, tr: pageTrAyahs };
        renderReaderHeaderAndTrans();
        updateMushafAudio(autoPlay);
      }
    } catch (e) {}
  };

  function renderReaderHeaderAndTrans() {
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const flow = document.getElementById("ms-text-flow");
    const trPanel = document.getElementById("qa-trans-panel");
    const lng = getLng();
    const first = pageAyahs.at(0);

    if (first) curSurahNum = first.surah.number;
    const sObj = surahList.at(curSurahNum - 1);
    const sLabel = sObj ? (lng === "ar" ? sObj.name : sObj.englishName) : (first ? first.surah.name : "");
    const jNum = first ? first.juz : 1;
    const hNum = first ? Math.ceil(first.hizbQuarter / 4) : 1;
    const jLabel = lng === "ru" ? ("джуз " + jNum + ", Хизб " + hNum) : (lng === "ar" ? ("الجزء " + jNum + "، الحزب " + hNum) : ("Juz " + jNum + ", Hizb " + hNum));

    if (head) head.innerHTML = "<span>" + sLabel + "</span><span>" + jLabel + "</span>";
    if (foot) foot.textContent = String(mushafPage);

    if (flow && pageAyahs.length) {
      flow.innerHTML = pageAyahs.map((a, idx) =>
        "<span id='ms-ay-span-" + idx + "' onclick='playMushafAyah(" + idx + ", true)' style='cursor:pointer;padding:2px 4px;transition:background .2s;'>" +
          a.text + " ﴿" + toArabicDigits(a.numberInSurah) + "﴾" +
        "</span>"
      ).join(" ");
    }

    if (trPanel) {
      trPanel.innerHTML = pageAyahs.map((a, idx) => {
        const t = pageTrAyahs.at(idx);
        return "<div id='ms-tr-row-" + idx + "' onclick='playMushafAyah(" + idx + ", true)' style='padding:8px 6px;border-bottom:1px solid #1f2937;cursor:pointer;border-radius:6px;'>" +
          "<div style='color:#eab308;font-family:\"Amiri Quran\",serif;font-size:20px;direction:rtl;text-align:right;'>" + a.text + "</div>" +
          "<div style='color:#e5e7eb;font-size:15px;margin-top:4px;'><span style='color:#38bdf8;font-weight:700;'>(" + a.surah.number + ":" + a.numberInSurah + ")</span> " + (t ? t.text : "") + "</div>" +
        "</div>";
      }).join("");
    }

    highlightCurrentAyah(curAyahIdx);
  }

  window.updateMushafAudio = function(autoPlay) {
    if (mushafMode === "1") {
      playMushafAyah(curAyahIdx, autoPlay);
      return;
    }
    const pad = String(curSurahNum).padStart(3, "0");
    const urls = [
      "https://" + ["server8", "mp3quran", "net"].join(".") + "/afs/" + pad + ".mp3",
      "https://" + ["server7", "mp3quran", "net"].join(".") + "/basit/Almusshaf-Al-Mojawwad/" + pad + ".mp3",
      "https://" + ["server12", "mp3quran", "net"].join(".") + "/maher/" + pad + ".mp3",
      "https://" + ["server13", "mp3quran", "net"].join(".") + "/husr/" + pad + ".mp3"
    ];
    const au = document.getElementById("ms-audio");
    if (au) {
      au.src = urls.at(Number(mushafReciter)) || urls.at(0);
      if (autoPlay) au.play().catch(() => {});
    }
  };

  window.playMushafAyah = function(idx, autoStart) {
    const ay = pageAyahs.at(idx);
    if (!ay) return;
    curAyahIdx = idx;
    mushafMode = "1";
    const mEl = document.getElementById("ms-mode");
    if (mEl) mEl.value = "1";

    highlightCurrentAyah(idx);

    const num = ay.number;
    const slugs = ["ar.alafasy", "ar.abdulbasitmurattal", "ar.mahermuaiqly", "ar.husary"];
    const au = document.getElementById("ms-audio");
    if (au) {
      au.src = "https://" + ["cdn", "islamic", "network"].join(".") + "/quran/audio/128/" + (slugs.at(Number(mushafReciter)) || slugs.at(0)) + "/" + num + ".mp3";
      if (autoStart) au.play().catch(() => {});
    }
  };
})();
