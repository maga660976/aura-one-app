/* AURA ONE — Fullscreen Quran Android Clone (Auto-Highlight + Sync Translation + Pinch Zoom) */
(function () {
  "use strict";

  const MAX_CACHE_PAGES = 40;
  const MAX_BOOKMARKS = 50;

  let mushafPage = Math.min(604, Math.max(1, parseInt(safeGetStorage("aura_mushaf_page") || "1", 10) || 1));
  let mushafBg = safeGetStorage("aura_mushaf_bg") || "white";
  let mushafReciter = safeGetStorage("aura_mushaf_rec") || "0";
  let mushafMode = safeGetStorage("aura_mushaf_mode") || "1";
  let mushafTrEd = safeGetStorage("aura_mushaf_tr") || "";

  let surahList = [];
  let pageAyahs = [];
  let pageTrAyahs = [];
  let pageLinesMap = {};
  let pageLayout = {};
  let curAyahIdx = 0;
  let inkMap = null, fittedLayout = null, frameMissing = false;
  let curSurahNum = 1;
  let loadSeq = 0;
  let imgSeq = 0;
  let bmToastTimer = null;

  let wordEl = null, wordBoxes = [], wordCum = [], wordIdx = -1, hlRaf = 0, resizeBound = false;
  let zoomScale = 1, panX = 0, panY = 0, startDist = 0, startScale = 1;
  let touchStartX = 0, touchStartY = 0, lastPanX = 0, lastPanY = 0, isPinching = false;

  const pageCache = Object.create(null);
  const pageCacheOrder = [];

  const HL = { x0: 5, x1: 95, h: 5.0 };
  const PAD = 0.15;

  const PAGE_THEMES = {
    white: { bg: "#fdfcf4", bar: "#f1f5f9", txt: "#0f172a", filter: "none", hl: "rgba(56, 189, 248, 0.28)", hlw: "rgba(250, 204, 21, 0.60)" },
    cream: { bg: "#fcf6e6", bar: "#f3e8ce", txt: "#451a03", filter: "sepia(0.18) contrast(1.04)", hl: "rgba(245, 158, 11, 0.28)", hlw: "rgba(220, 38, 38, 0.32)" },
    gray:  { bg: "#e2e8f0", bar: "#cbd5e1", txt: "#0f172a", filter: "brightness(0.92) contrast(1.08)", hl: "rgba(14, 165, 233, 0.30)", hlw: "rgba(234, 88, 12, 0.40)" },
    night: { bg: "#090d16", bar: "#121826", txt: "#e2e8f0", filter: "invert(0.94) hue-rotate(180deg) contrast(1.08)", hl: "rgba(234, 179, 8, 0.28)", hlw: "rgba(56, 189, 248, 0.50)" }
  };

  const SURAH_START_PAGES = "1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604".split(",").map(Number);
  const JUZ_PAGES = "1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582".split(",").map(Number);

  function safeGetStorage(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeSetStorage(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }
  function clearBmToastTimer() {
    if (bmToastTimer) {
      clearTimeout(bmToastTimer);
      bmToastTimer = null;
    }
  }
  function cacheSetPage(key, val) {
    if (!pageCache[key]) {
      pageCacheOrder.push(key);
      while (pageCacheOrder.length > MAX_CACHE_PAGES) {
        const oldest = pageCacheOrder.shift();
        if (oldest) delete pageCache[oldest];
      }
    }
    pageCache[key] = val;
  }
  function fetchJsonTimeout(url, timeoutMs) {
    const ms = timeoutMs || 12000;
    if (typeof AbortController === "undefined") {
      return fetch(url).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .finally(() => clearTimeout(timer));
  }
  function getLng() {
    const l = window.lang || (document.documentElement && document.documentElement.lang) || "ru";
    const norm = String(l).toLowerCase().slice(0, 2);
    return (norm === "ru" || norm === "ar" || norm === "en") ? norm : "ru";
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
      const p = JSON.parse(safeGetStorage("aura_qa_bms") || "[]");
      return Array.isArray(p) ? p.slice(0, MAX_BOOKMARKS) : [];
    } catch (_) {
      return [];
    }
  }
  function saveBookmarks(arr) {
    safeSetStorage("aura_qa_bms", JSON.stringify((arr || []).slice(0, MAX_BOOKMARKS)));
  }
  function mk(tag, css, parent, text) {
    const el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (text !== undefined) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }

  window.closeFullscreenQuran = function () {
    exitFull();
    loadSeq++;
    imgSeq++;
    clearBmToastTimer();
    const au = document.getElementById("ms-audio");
    if (au) {
      au.pause();
      au.removeAttribute("src");
    }
    stopSyncLoop();
    if (resizeBound) {
      window.removeEventListener("resize", applyLayout);
      resizeBound = false;
    }
    const root = document.getElementById("qa-root");
    if (root) root.remove();
    allowSleep();
    const backBtn = document.getElementById("back-txt");
    if (backBtn) backBtn.click();
  };

  window.initMushafUI = function () {
    const oldRoot = document.getElementById("qa-root");
    if (oldRoot) oldRoot.remove();
    clearBmToastTimer();

    const lng = getLng();
    if (!safeGetStorage("aura_mushaf_tr") || safeGetStorage("aura_mushaf_tr_lng") !== lng) {
      mushafTrEd = lng === "ru" ? "ru.kuliev" : (lng === "ar" ? "ar.muyassar" : "en.sahih");
    }

    const L = {
      en: {
        title: "Quran", exit: "✕ Exit", tabS: "SURAH", tabJ: "JUZ", tabB: "BOOKMARKS",
        cont: "Continue Reading", pg: "Page", searchPh: "Search Surah or Page (1-604)...",
        backList: "← Surahs", settings: "⚙️ Settings", trans: "📖 Translation",
        rec: ["Mishary Alafasy", "Abdul Basit (Mujawwad)", "Maher Al Muaiqly", "Al-Husary"],
        modes: ["✨ Ayah by Ayah (ayah highlight)", "🎵 Continuous (word highlight)"],
        trEds: [["ru.kuliev", "Russian: Kuliev"], ["en.sahih", "English: Sahih Int."], ["ar.muyassar", "Arabic: Tafsir Muyassar"]],
        bgLbl: "Page Background Color:",
        colors: [["white", "⚪ White"], ["cream", "🟡 Cream"], ["gray", "🔘 Gray"], ["night", "🌙 Night"]],
        addBm: "🔖 Bookmark", zoomReset: "🔍 100%"
      },
      ru: {
        title: "Коран", exit: "✕ Выход", tabS: "СУРА", tabJ: "ДЖУЗ", tabB: "ЗАКЛАДКИ",
        cont: "Продолжить чтение", pg: "Стр.", searchPh: "Поиск суры или страницы (1-604)...",
        backList: "← К сурам", settings: "⚙️ Настройки", trans: "📖 Перевод",
        rec: ["Мишари аль-Афаси", "Абдул-Басит (Муджаввад)", "Махер аль-Муайкли", "Аль-Хусари"],
        modes: ["✨ По аятам (подсветка аята)", "🎵 Подряд (подсветка по словам)"],
        trEds: [["ru.kuliev", "Перевод: Кулиев (RU)"], ["en.sahih", "Перевод: Sahih Int. (EN)"], ["ar.muyassar", "Тафсир: аль-Муяссар (AR)"]],
        bgLbl: "Цвет фона страницы:",
        colors: [["white", "⚪ Белый"], ["cream", "🟡 Крем"], ["gray", "🔘 Серый"], ["night", "🌙 Ночь"]],
        addBm: "🔖 В закладки", zoomReset: "🔍 100%"
      },
      ar: {
        title: "القرآن", exit: "✕ خروج", tabS: "السورة", tabJ: "الجزء", tabB: "العلامات",
        cont: "متابعة القراءة", pg: "صفحة", searchPh: "ابحث عن سورة أو صفحة (1-604)...",
        backList: "الفهرس →", settings: "⚙️ الإعدادات", trans: "📖 التفسير",
        rec: ["مشاري العفاسي", "عبد الباسط (مجود)", "ماهر المعيقلي", "الحصري"],
        modes: ["✨ آية بآية (تظليل الآية)", "🎵 متواصل (تظليل الكلمات)"],
        trEds: [["ar.muyassar", "التفسير الميسر (AR)"], ["ru.kuliev", "الترجمة الروسية (RU)"], ["en.sahih", "الترجمة الإنجليزية (EN)"]],
        bgLbl: "لون خلفية الصفحة:",
        colors: [["white", "⚪ أبيض"], ["cream", "🟡 كريمي"], ["gray", "🔘 رمادي"], ["night", "🌙 ليلي"]],
        addBm: "🔖 حفظ علامة", zoomReset: "🔍 100%"
      }
    }[lng];

    const root = mk("div", "position:fixed;inset:0;z-index:9999;background:#121212;display:flex;flex-direction:column;overflow:hidden;", document.body);
    root.id = "qa-root";
    keepAwake();
    root.dir = lng === "ar" ? "rtl" : "ltr";

    const idxScreen = mk("div", "display:flex;flex-direction:column;height:100%;background:#121212;", root);
    idxScreen.id = "qa-index";
    const topHdr = mk("div", "background:#1f1f1f;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;", idxScreen);
    mk("span", "font-size:21px;font-weight:800;color:#fff;", topHdr, L.title);
    const hdrActs = mk("div", "display:flex;gap:12px;align-items:center;", topHdr);
    const bRead = mk("span", "cursor:pointer;font-size:21px;", hdrActs, "📖");
    bRead.onclick = () => openQaReader(mushafPage);
    const bSrch = mk("span", "cursor:pointer;font-size:21px;", hdrActs, "🔍");
    bSrch.onclick = () => toggleQaSearch();
    const bExit = mk("button", "background:#334155;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:14px !important;font-weight:700;cursor:pointer;", hdrActs, L.exit);
    bExit.type = "button";
    bExit.onclick = closeFullscreenQuran;

    const sBox = mk("div", "display:none;padding:8px 12px;background:#1a1a1a;border-bottom:1px solid #2c2c2c;", idxScreen);
    sBox.id = "qa-search-box";
    const sIn = mk("input", "width:100%;padding:10px;border-radius:8px;border:1px solid #444;background:#121212;color:#fff;font-size:16px !important;", sBox);
    sIn.id = "qa-search-in";
    sIn.placeholder = L.searchPh;
    sIn.setAttribute("enterkeyhint", "go");
    sIn.oninput = () => filterQaList();
    sIn.onkeydown = (e) => { if (e.key === "Enter") goQaSearchPage(); };

    const tabsRow = mk("div", "display:flex;background:#1f1f1f;border-bottom:1px solid #2c2c2c;", idxScreen);
    [L.tabS, L.tabJ, L.tabB].forEach((tName, i) => {
      const tb = mk("button", "flex:1;padding:12px 4px;background:none;border:none;border-bottom:3px solid " + (i === 0 ? "#eab308" : "transparent") + ";color:" + (i === 0 ? "#eab308" : "#9ca3af") + ";font-weight:800;font-size:14px !important;cursor:pointer;", tabsRow, tName);
      tb.id = "qa-t-" + (i + 1);
      tb.type = "button";
      tb.onclick = () => switchQaTab(i + 1);
    });

    const contBar = mk("div", "background:#262318;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #332e1e;cursor:pointer;", idxScreen);
    contBar.onclick = () => openQaReader(mushafPage);
    mk("span", "color:#eab308;font-size:15px;font-weight:700;", contBar, "🔖 " + L.cont);
    mk("span", "color:#eab308;font-size:15px;font-weight:800;", contBar, L.pg + " " + mushafPage + " ➔").id = "qa-cont-pg";

    [1, 2, 3].forEach(n => {
      const lst = mk("div", (n === 1 ? "display:flex;" : "display:none;") + "flex:1;overflow-y:auto;flex-direction:column;", idxScreen);
      lst.id = "qa-list-" + n;
    });

    const rdr = mk("div", "display:none;flex-direction:column;height:100%;", root);
    rdr.id = "qa-reader";
    const rTop = mk("div", "background:#1f1f1f;padding:6px 8px;display:flex;justify-content:space-between;align-items:center;gap:4px;z-index:20;", rdr);
    rTop.id = "qa-top";
    const bBack = mk("button", "background:#2c2c2c;color:#fff;border:none;border-radius:8px;padding:7px 9px;font-size:13px !important;font-weight:700;white-space:nowrap;cursor:pointer;", rTop, L.backList);
    bBack.type = "button";
    bBack.onclick = () => closeQaReader();
    const rActs = mk("div", "display:flex;gap:4px;align-items:center;", rTop);
    const bZ = mk("button", "background:#2c2c2c;color:#94a3b8;border:none;border-radius:8px;padding:7px 8px;font-size:13px !important;font-weight:700;white-space:nowrap;cursor:pointer;", rActs, L.zoomReset);
    bZ.type = "button";
    bZ.onclick = () => resetMushafZoom();
    const bTr = mk("button", "background:#2c2c2c;color:#38bdf8;border:none;border-radius:8px;padding:7px 9px;font-size:13px !important;font-weight:700;white-space:nowrap;cursor:pointer;", rActs, L.trans);
    bTr.type = "button";
    bTr.onclick = () => toggleQaPanel("qa-trans-panel");
    const bSet = mk("button", "background:#2c2c2c;color:#eab308;border:none;border-radius:8px;padding:7px 9px;font-size:13px !important;font-weight:700;white-space:nowrap;cursor:pointer;", rActs, L.settings);
    bSet.type = "button";
    bSet.onclick = () => toggleQaPanel("qa-set-panel");
    const bEx2 = mk("button", "background:#7f1d1d;color:#fff;border:none;border-radius:8px;padding:7px 10px;font-size:13px !important;font-weight:800;cursor:pointer;", rActs, "✕");
    bEx2.type = "button";
    bEx2.onclick = closeFullscreenQuran;

    const setPanel = mk("div", "display:none;background:#18181b;padding:10px;border-bottom:1px solid #333;z-index:20;", rdr);
    setPanel.id = "qa-set-panel";
    mk("div", "font-size:13px;color:#9ca3af;margin-bottom:6px;font-weight:700;", setPanel, L.bgLbl);
    const colRow = mk("div", "display:flex;gap:5px;margin-bottom:8px;", setPanel);
    L.colors.forEach(c => {
      const cb = mk("button", "flex:1;padding:8px 2px;border-radius:8px;border:1px solid #444;background:#27272a;color:#fff;font-size:13px !important;font-weight:700;white-space:nowrap;cursor:pointer;", colRow, c[1]);
      cb.id = "qa-col-" + c[0];
      cb.type = "button";
      cb.onclick = () => setMushafBg(c[0]);
    });

    const trSel = mk("select", "width:100%;padding:8px;margin-bottom:8px;border-radius:8px;background:#27272a;color:#38bdf8;border:1px solid #444;font-size:14px !important;font-weight:700;", setPanel);
    trSel.id = "ms-tr-ed";
    L.trEds.forEach(it => {
      const o = mk("option", "", trSel, it[1]);
      o.value = it[0];
      if (mushafTrEd === it[0]) o.selected = true;
    });
    trSel.onchange = () => setMushafTrEd(trSel.value);

    const auRow = mk("div", "display:flex;gap:6px;margin-bottom:6px;", setPanel);
    const recSel = mk("select", "flex:1;padding:8px;border-radius:8px;background:#27272a;color:#fff;border:1px solid #444;font-size:14px !important;", auRow);
    recSel.id = "ms-rec";
    L.rec.forEach((r, i) => {
      const o = mk("option", "", recSel, r);
      o.value = String(i);
      if (String(i) === mushafReciter) o.selected = true;
    });
    recSel.onchange = () => saveQaAudioPrefs(true);

    const modSel = mk("select", "flex:1;padding:8px;border-radius:8px;background:#27272a;color:#22c55e;border:1px solid #444;font-size:14px !important;", auRow);
    modSel.id = "ms-mode";
    L.modes.forEach((m, i) => {
      const v = i === 0 ? "1" : "0";
      const o = mk("option", "", modSel, m);
      o.value = v;
      if (v === mushafMode) o.selected = true;
    });
    modSel.onchange = () => saveQaAudioPrefs(true);

    const bmBtn = mk("button", "width:100%;padding:8px;border-radius:8px;border:1px solid #eab308;background:#27272a;color:#eab308;font-size:14px !important;font-weight:700;cursor:pointer;", setPanel, L.addBm);
    bmBtn.type = "button";
    bmBtn.onclick = () => addQaBookmark();
    const bmToast = mk("div", "color:#22c55e;font-size:13px;font-weight:700;text-align:center;margin-top:4px;", setPanel);
    bmToast.id = "qa-bm-toast";

    const trPanel = mk("div", "display:none;background:#111827;padding:10px;max-height:42vh;overflow-y:auto;border-bottom:1px solid #334155;z-index:20;", rdr);
    trPanel.id = "qa-trans-panel";

    const book = mk("div", "flex:1;display:flex;flex-direction:column;overflow:hidden;position:relative;", rdr);
    book.id = "ms-book";
    const head = mk("div", "display:flex;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top, 0px)) 22px 6px 10px;font-size:15px;z-index:5;", book);
    head.id = "ms-head";
    const vp = mk("div", "flex:1;min-height:0;overflow:hidden;position:relative;touch-action:none;", book);
    vp.id = "ms-viewport";
    const zw = mk("div", "width:100%;height:100%;transform-origin:center center;position:relative;", vp);
    zw.id = "ms-zoom-wrap";
    const page = mk("div", "position:absolute;left:0;top:0;width:100%;", zw);
    page.id = "ms-page";
    const pImg = mk("img", "width:100%;height:100%;display:block;pointer-events:none;mix-blend-mode:multiply;", page);
    pImg.id = "ms-page-img";
    pImg.alt = "Quran Page";
    const deco = mk("div", "position:absolute;inset:0;pointer-events:none;", page);
    deco.id = "ms-deco";
    const hl = mk("div", "position:absolute;inset:0;pointer-events:none;", page);
    hl.id = "ms-hl-layer";
    const foot = mk("div", "text-align:center;padding:4px;font-size:15px;z-index:5;", book);
    foot.id = "ms-foot";

    const np = mk("div", "background:#0f172a;padding:8px 12px calc(8px + env(safe-area-inset-bottom, 0px));border-top:1px solid #334155;display:none;z-index:10;", rdr);
    np.id = "qa-now-playing";
    const npTr = mk("div", "font-size:15px;color:#e2e8f0;line-height:1.45;max-height:92px;overflow-y:auto;", np);
    npTr.id = "qa-np-tr";

    const bot = mk("div", "background:#1f1f1f;padding:6px 8px;z-index:10;", rdr);
    bot.id = "qa-bot";
    const navRow = mk("div", "display:flex;gap:6px;margin-bottom:6px;align-items:center;", bot);
    const bNext = mk("button", "flex:1;padding:9px;border-radius:8px;border:none;background:#b45309;color:#fff;font-weight:800;font-size:15px !important;cursor:pointer;", navRow, "◀ +1");
    bNext.type = "button";
    bNext.onclick = () => loadMushafPage(mushafPage + 1);
    const pgIn = mk("input", "width:70px;padding:8px;border-radius:8px;border:1px solid #444;background:#121212;color:#fff;text-align:center;font-size:15px !important;font-weight:800;", navRow);
    pgIn.id = "ms-pg-in";
    pgIn.type = "number";
    pgIn.min = "1";
    pgIn.max = "604";
    pgIn.onchange = () => loadMushafPage(pgIn.value);
    const bPrev = mk("button", "flex:1;padding:9px;border-radius:8px;border:none;background:#334155;color:#fff;font-weight:800;font-size:15px !important;cursor:pointer;", navRow, "-1 ▶");
    bPrev.type = "button";
    bPrev.onclick = () => loadMushafPage(mushafPage - 1);
    const au = mk("audio", "width:100%;height:36px;", bot);
    au.id = "ms-audio";
    au.controls = true;

    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener("resize", applyLayout);
      if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => { applyLayout(); followHighlight(0); }).observe(vp);
    }
    setupReaderEvents();
    loadSurahDirectory();
    renderJuzDirectory();
    renderBookmarksDirectory();
  };

  /* --- Экран не гаснет, пока открыт Коран --- */
  let wakeLock = null, wakePending = false;
  function keepAwake() {
    if (!document.getElementById("qa-root") || !navigator.wakeLock || wakeLock || wakePending || document.visibilityState !== "visible") return;
    wakePending = true;
    navigator.wakeLock.request("screen").then(lock => {
      wakePending = false;
      // Коран успели закрыть, пока шёл запрос
      if (!document.getElementById("qa-root")) { lock.release().catch(() => {}); return; }
      wakeLock = lock;
      lock.addEventListener("release", () => { if (wakeLock === lock) wakeLock = null; });
    }).catch(() => { wakePending = false; });
  }
  function allowSleep() {
    if (wakeLock) wakeLock.release().catch(() => {});
    wakeLock = null;
  }
  // повторный запрос после возврата в приложение и при касании, если телефон отказал
  document.addEventListener("visibilitychange", keepAwake);
  document.addEventListener("touchend", keepAwake, { capture: true, passive: true });
  document.addEventListener("click", keepAwake, true);

  /* --- Полный экран, меню и поворот --- */
  let chromeOn = false;
  function is
