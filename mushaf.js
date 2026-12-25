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
    const head = mk("div", "display:flex;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top, 0px)) 10px 6px;font-size:15px;z-index:5;", book);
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
  function isLandscape() { return window.innerWidth > window.innerHeight; }
  function setChrome(on) {
    chromeOn = on;
    const show = (id, val) => { const el = document.getElementById(id); if (el) el.style.display = on ? val : "none"; };
    show("qa-top", "flex");
    show("qa-bot", "block");
    show("qa-now-playing", pageAyahs.length ? "block" : "none");
    if (!on) { show("qa-set-panel", ""); show("qa-trans-panel", ""); }
    applyLayout();
  }
  function applyLayout() {
    const vp = document.getElementById("ms-viewport");
    const zw = document.getElementById("ms-zoom-wrap");
    const img = document.getElementById("ms-page-img");
    const page = document.getElementById("ms-page");
    const npTr = document.getElementById("qa-np-tr");
    if (!vp || !zw || !img || !page) return;
    const land = isLandscape();
    vp.style.overflowY = land ? "auto" : "hidden";
    vp.style.touchAction = land && zoomScale <= 1.05 ? "pan-y" : "none";
    if (npTr) npTr.style.maxHeight = land ? "44px" : "92px";
    if (!land) vp.scrollTop = 0;
    const nw = img.naturalWidth, nh = img.naturalHeight, vw = vp.clientWidth, vh = vp.clientHeight;
    if (!nw || !nh || !vw || !vh) return;
    // границы текста на картинке: пустые поля убираются за край экрана
    let l = 0, r = 1, t = 0, b = 1;
    if (inkMap) {
      let x0 = inkMap.W, x1 = 0;
      inkMap.lines.forEach(line => line.cols.forEach((v, x) => { if (v) { if (x < x0) x0 = x; if (x > x1) x1 = x; } }));
      if (x1 > x0) { l = x0 / inkMap.W; r = (x1 + 1) / inkMap.W; }
      t = inkMap.lines[0].top / inkMap.H;
      b = inkMap.lines[inkMap.lines.length - 1].bottom / inkMap.H;
    }
    const iw = (r - l) * nw, ih = (b - t) * nh;
    let sx = vw * 0.965 / iw, sy = sx;
    if (!land) {
      sy = Math.min(sx * 1.18, vh * 0.98 / ih);
      sx = Math.min(sx, sy / 0.85);
    }
    const W = Math.round(nw * sx), H = Math.round(nh * sy);
    page.style.width = W + "px";
    page.style.height = H + "px";
    page.style.left = Math.round((vw - (r - l) * W) / 2 - l * W) + "px";
    page.style.top = Math.round(land ? 6 - t * H : (vh - (b - t) * H) / 2 - t * H) + "px";
    zw.style.height = land ? ((b - t) * H + 12) + "px" : "100%";
    zw.style.overflow = land ? "hidden" : "visible";
    drawBanners(l, r, H);
  }
  // Своя векторная рамка: чёткая при любом увеличении
  function bannerSvg() {
    const flower = (x, y, k) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' +
      [0, 45, 90, 135, 180, 225, 270, 315].map(a => '<path transform="rotate(' + a + ')" d="M0 0C-7 -7 -6 -18 0 -21C6 -18 7 -7 0 0Z" fill="' + (a % 90 ? "#f7a8cc" : "#fff") + '" stroke="#14496b" stroke-width="1.2"/>').join("") +
      '<circle r="6" fill="#d6277c" stroke="#fff" stroke-width="2"/></g>';
    const vine = d => '<path d="' + d + '" fill="none" stroke="#14496b" stroke-width="5.5" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>';
    const leaf = (x, y, a) => '<path transform="translate(' + x + ' ' + y + ') rotate(' + a + ')" d="M0 0Q9 -10 22 0Q9 10 0 0Z" fill="#fff" stroke="#14496b" stroke-width="1.2"/><path transform="translate(' + x + ' ' + y + ') rotate(' + a + ')" d="M4 0H15" stroke="#d6277c" stroke-width="2.5"/>';
    let half = "";
    ["", "translate(0 110) scale(1 -1)"].forEach(t => {
      half += '<g transform="' + t + '">' +
        vine("M24 55C40 12 82 12 92 34C100 52 74 58 72 42") +
        vine("M92 34C112 62 150 58 158 30C164 12 188 18 180 34C174 42 166 36 170 29") +
        vine("M158 30C188 8 226 18 232 40C236 56 214 58 214 45") +
        vine("M232 40C250 22 274 20 294 30") +
        leaf(48, 27, -55) + leaf(112, 45, 70) + leaf(132, 47, -40) + leaf(196, 23, -30) + leaf(250, 27, 25) + '</g>';
    });
    half += flower(50, 55, 1.05) + flower(150, 74, .55) + flower(150, 36, .55) + flower(214, 72, .7) + flower(214, 38, .7) + flower(268, 55, .95);
    return '<svg viewBox="0 0 1000 110" preserveAspectRatio="none" shape-rendering="geometricPrecision" style="position:absolute;inset:0;width:100%;height:100%">' +
      '<rect x="1" y="1" width="998" height="108" fill="#fffdf6" stroke="#1c1c1c" stroke-width="2"/>' +
      '<rect x="8" y="7" width="984" height="96" fill="#1fb4e8" stroke="#1c1c1c" stroke-width="2"/>' +
      '<g>' + half + '</g><g transform="translate(1000 0) scale(-1 1)">' + half + '</g>' +
      '<path d="M292 55Q318 52 322 34Q344 34 350 14H650Q656 34 678 34Q682 52 708 55Q682 58 678 76Q656 76 650 96H350Q344 76 322 76Q318 58 292 55Z" fill="#fffdf6" stroke="#14496b" stroke-width="3"/></svg>';
  }
  function drawBanners(l, r, H) {
    const deco = document.getElementById("ms-deco");
    if (!deco) return;
    deco.innerHTML = "";
    if (!inkMap) return;
    const lines = {};
    Object.keys(pageLayout).forEach(vk => pageLayout[vk].forEach(o => { if (o.on) (lines[o.line] = lines[o.line] || []).push(o); }));
    const nums = Object.keys(lines).map(Number).sort((a, b) => a - b);
    if (!nums.length) return;
    const last = mushafPage <= 2 ? nums[nums.length - 1] : 15;
    const found = [];
    for (let n = 1; n <= last; n++) {
      if (lines[n]) continue;
      let end = n;
      while (end < last && !lines[end + 1]) end++;
      if (lines[end + 1]) {
        const start = lines[end + 1].find(o => o.pos === 1 && o.vk.split(":")[1] === "1");
        if (start) {
          const sura = Number(start.vk.split(":")[0]);
          if (sura === 1 || sura === 9) found.push([end, sura]);
          else if (end > n) found.push([end - 1, sura]);
        }
      } else {
        const prev = Math.max.apply(null, lines[nums[nums.length - 1]].map(o => Number(o.vk.split(":")[0])));
        if (prev < 114) found.push([n, prev + 1]);
      }
      n = end;
    }
    found.forEach(f => {
      const line = inkMap.lines[inkMap.lines.length - 1 - (last - f[0])];
      if (!line) return;
      const h = (line.bottom - line.top) / inkMap.H;
      const box = mk("div", "position:absolute;display:flex;align-items:center;justify-content:center;background:#fdfcf4;", deco);
      box.style.left = (l * 100) + "%";
      box.style.width = ((r - l) * 100) + "%";
      box.style.top = (line.top / inkMap.H * 100) + "%";
      box.style.height = (h * 100) + "%";
      box.innerHTML = bannerSvg();
      // своя картинка рамки (surah-frame.png рядом с index.html) заменяет нарисованную
      if (!frameMissing) {
        const pic = mk("img", "position:absolute;inset:0;width:100%;height:100%;", box);
        pic.onerror = () => { frameMissing = true; pic.remove(); };
        pic.src = "surah-frame.png";
      }
      const s = surahList[f[1] - 1];
      const name = mk("span", "position:relative;font-family:'Amiri Quran','Amiri',serif;color:#111;white-space:nowrap;line-height:1;", box, s ? s.name : "");
      name.style.fontSize = Math.round(h * H * 0.46) + "px";
    });
  }
  function followHighlight(p) {
    const vp = document.getElementById("ms-viewport");
    const layer = document.getElementById("ms-hl-layer");
    if (!vp || !layer || !isLandscape() || !layer.firstChild) return;
    const bars = Array.from(layer.children).filter(b => b !== wordEl);
    if (!bars.length) return;
    const a = bars[0].offsetTop, b = bars[bars.length - 1].offsetTop;
    const y = wordEl && wordEl.style.display !== "none" ? wordEl.offsetTop : a + (b - a) * p;
    const page = document.getElementById("ms-page");
    vp.scrollTop = Math.max(0, y + (page ? page.offsetTop : 0) - vp.clientHeight * 0.35);
  }
  function enterFull() {
    const root = document.getElementById("qa-root");
    if (!root || document.fullscreenElement || !root.requestFullscreen) return;
    root.requestFullscreen({ navigationUI: "hide" }).then(() => {
      // снимает запрет на поворот, если он задан в манифесте приложения
      if (screen.orientation && screen.orientation.lock) return screen.orientation.lock("any");
    }).catch(() => {});
  }
  function exitFull() {
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }

  function applyZoomTransform() {
    const zw = document.getElementById("ms-zoom-wrap");
    if (!zw) return;
    zw.style.transform = "translate(" + panX + "px, " + panY + "px) scale(" + zoomScale + ")";
    const vp = document.getElementById("ms-viewport");
    if (vp) vp.style.touchAction = isLandscape() && zoomScale <= 1.05 ? "pan-y" : "none";
  }
  window.resetMushafZoom = function () {
    zoomScale = 1;
    panX = 0;
    panY = 0;
    applyZoomTransform();
  };
  function getTouchDistance(t1, t2) {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function setupReaderEvents() {
    const vp = document.getElementById("ms-viewport");
    if (vp) {
      vp.ontouchstart = (e) => {
        if (e.touches.length === 2) {
          isPinching = true;
          startDist = getTouchDistance(e.touches.item(0), e.touches.item(1));
          startScale = zoomScale;
        } else if (e.touches.length === 1) {
          isPinching = false;
          touchStartX = e.touches.item(0).clientX;
          touchStartY = e.touches.item(0).clientY;
          lastPanX = panX;
          lastPanY = panY;
        }
      };
      vp.ontouchmove = (e) => {
        if (e.touches.length === 2 && startDist > 0) {
          e.preventDefault();
          const curDist = getTouchDistance(e.touches.item(0), e.touches.item(1));
          zoomScale = Math.min(4, Math.max(1, startScale * (curDist / startDist)));
          if (zoomScale === 1) { panX = 0; panY = 0; }
          applyZoomTransform();
        } else if (e.touches.length === 1 && zoomScale > 1.05 && !isPinching) {
          e.preventDefault();
          panX = lastPanX + (e.touches.item(0).clientX - touchStartX);
          panY = lastPanY + (e.touches.item(0).clientY - touchStartY);
          applyZoomTransform();
        }
      };
      vp.ontouchend = (e) => {
        const t = e.changedTouches.item(0);
        // короткое касание — показать или скрыть меню
        if (t && e.touches.length === 0 && !isPinching && Math.abs(t.clientX - touchStartX) < 10 && Math.abs(t.clientY - touchStartY) < 10) {
          e.preventDefault();
          enterFull();
          setChrome(!chromeOn);
          return;
        }
        if (e.touches.length === 0 && !isPinching && zoomScale <= 1.05) {
          const ch = e.changedTouches.item(0);
          if (!ch) return;
          const dx = ch.clientX - touchStartX;
          const dy = ch.clientY - touchStartY;
          if (Math.abs(dy) < 55 && Math.abs(dx) > 55) {
            if (dx > 0 && mushafPage < 604) loadMushafPage(mushafPage + 1);
            else if (dx < 0 && mushafPage > 1) loadMushafPage(mushafPage - 1);
          }
        }
        if (e.touches.length === 0) isPinching = false;
      };
    }
    const au = document.getElementById("ms-audio");
    if (au) {
      au.onplay = () => { highlightCurrentAyah(curAyahIdx); startSyncLoop(); };
      au.onpause = () => stopSyncLoop();
      au.ontimeupdate = () => { if (au.paused) syncToAudio(au); };
      au.onended = () => {
        stopSyncLoop();
        if (curAyahIdx + 1 < pageAyahs.length) {
          playMushafAyah(curAyahIdx + 1, true);
        } else if (mushafPage < 604) {
          loadMushafPage(mushafPage + 1, true);
        }
      };
    }
    applyMushafBgStyles();
  }

  window.setMushafBg = function (bgKey) {
    if (!PAGE_THEMES[bgKey]) return;
    mushafBg = bgKey;
    safeSetStorage("aura_mushaf_bg", bgKey);
    applyMushafBgStyles();
    highlightCurrentAyah(curAyahIdx);
  };
  window.setMushafTrEd = function (ed) {
    mushafTrEd = ed;
    safeSetStorage("aura_mushaf_tr", ed);
    safeSetStorage("aura_mushaf_tr_lng", getLng());
    loadMushafPage(mushafPage, false);
  };

  function applyMushafBgStyles() {
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    const book = document.getElementById("ms-book");
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const img = document.getElementById("ms-page-img");
    const night = mushafBg === "night";
    if (book) book.style.background = night ? th.bg
      : "linear-gradient(90deg, rgba(0,0,0,0.11), rgba(0,0,0,0) 16%, rgba(0,0,0,0) 96.5%, #8f9190 96.7%, #e8e8e2 97.6%, #8f9190 98.3%, #ecece6 99.2%, #222 100%) " + th.bg;
    if (head) { head.style.background = "transparent"; head.style.color = night ? "#aaa" : "#555"; }
    if (foot) { foot.style.background = "transparent"; foot.style.color = night ? "#aaa" : "#555"; }
    if (img) { img.style.filter = th.filter; img.style.mixBlendMode = night ? "screen" : "multiply"; }
    Object.keys(PAGE_THEMES).forEach(k => {
      const b = document.getElementById("qa-col-" + k);
      if (b) b.style.borderColor = (k === mushafBg) ? "#38bdf8" : "#444";
    });
  }

  function cleanArabicWidth(txt) {
    if (!txt) return 1;
    const base = String(txt).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").trim();
    return Math.max(1, base.length);
  }

  function buildWordLayout(verses, pg) {
    const all = [];
    let anyOnPage = false;
    (verses || []).forEach(v => (v.words || []).forEach(w => { if (w.page_number === pg) anyOnPage = true; }));
    (verses || []).forEach(v => (v.words || []).forEach(w => {
      const isEnd = w.char_type_name === "end";
      const on = !!w.line_number && (!anyOnPage || w.page_number === pg);
      const weight = isEnd ? 2.8 : cleanArabicWidth(w.text_uthmani || w.text);
      all.push({ vk: v.verse_key, pos: w.position, line: w.line_number, on: on, end: isEnd, wt: weight, box: null });
    }));

    const isFirstTwo = (pg === 1 || pg === 2);
    const x0 = pg === 1 ? 19.0 : (pg === 2 ? 17.5 : 5.5);
    const x1 = pg === 1 ? 81.0 : (pg === 2 ? 82.5 : 94.5);
    const span = x1 - x0;
    const GAP = isFirstTwo ? 0.95 : 0.75;

    const byLine = {};
    all.forEach(o => { if (o.on) (byLine[o.line] = byLine[o.line] || []).push(o); });

    const totals = {};
    let maxTotal = 0;
    Object.keys(byLine).forEach(ln => {
      const arr = byLine[ln];
      const t = arr.reduce((s, o) => s + o.wt, 0) + GAP * Math.max(0, arr.length - 1);
      totals[ln] = t;
      if (t > maxTotal) maxTotal = t;
    });

    Object.keys(byLine).forEach(ln => {
      const arr = byLine[ln];
      const total = totals[ln];
      const isFullLine = !isFirstTwo && (total >= maxTotal * 0.80);
      const width = isFullLine ? span : span * Math.min(1, total / Math.max(1, maxTotal));
      const right = x1 - (span - width) / 2;
      let cum = 0;
      arr.forEach(o => {
        const w = (o.wt / total) * width;
        o.box = { line: Number(ln), left: right - (cum / total) * width - w, width: w };
        cum += o.wt + GAP;
      });
    });

    const out = {};
    all.forEach(o => { (out[o.vk] = out[o.vk] || []).push(o); });
    Object.keys(out).forEach(vk => out[vk].sort((a, b) => a.pos - b.pos));
    return out;
  }

  /* --- Разметка по самой картинке --- */
  function analyzeInk(data, W, H, pg) {
    const ink = new Uint8Array(W * H), rows = new Float64Array(H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (data[i + 3] > 100 && data[i] + data[i + 1] + data[i + 2] < 384) { ink[y * W + x] = 1; rows[y]++; }
    }
    const first = pg <= 2;
    const sm = Array.from(rows, (_, y) => { let t = 0; for (let d = -3; d <= 3; d++) t += rows[y + d] || 0; return t / 7; });
    const minSep = first ? W * 0.065 : H * 0.045;
    const peaks = [];
    sm.map((v, y) => y).sort((a, b) => sm[b] - sm[a]).forEach(y => {
      if (sm[y] > W * 0.03 && peaks.every(p => Math.abs(p - y) >= minSep)) peaks.push(y);
    });
    peaks.sort((a, b) => a - b);
    if (!peaks.length) return false;
    const gaps = peaks.slice(1).map((p, i) => p - peaks[i]).sort((a, b) => a - b);
    const pitch = gaps.length ? gaps[gaps.length >> 1] : minSep * 1.4;
    const cuts = [Math.max(0, Math.round(peaks[0] - pitch * 0.55))];
    for (let i = 1; i < peaks.length; i++) {
      const a = peaks[i - 1], b = peaks[i];
      let best = Math.round((a + b) / 2), score = Infinity;
      for (let y = Math.round(a + (b - a) * 0.3); y <= a + (b - a) * 0.8; y++) {
        const v = sm[y] + Math.abs(y - (a + b) / 2) * 0.05;
        if (v < score) { score = v; best = y; }
      }
      cuts.push(best);
    }
    cuts.push(Math.min(H, Math.round(peaks[peaks.length - 1] + pitch * 0.5)));
    let lines = peaks.map((p, i) => ({ peak: p, top: cuts[i], bottom: cuts[i + 1] }));
    if (!first && lines.length !== 15) {
      const y0 = rows.findIndex(v => v > 0);
      let y1 = H - 1; while (y1 > y0 && !rows[y1]) y1--;
      const p = (y1 - y0) / 15;
      lines = Array.from({ length: 15 }, (_, i) => ({ peak: Math.round(y0 + p * (i + 0.55)), top: Math.round(y0 + p * i), bottom: Math.round(y0 + p * (i + 1)) }));
    }
    lines.forEach(l => {
      const h = l.bottom - l.top;
      l.cols = new Uint8Array(W);
      const from = Math.max(l.top, Math.round(l.peak - h * 0.4)), to = Math.min(l.bottom, Math.round(l.peak + h * 0.22));
      for (let y = from; y < to; y++) for (let x = 0; x < W; x++) if (ink[y * W + x]) l.cols[x] = 1;
    });
    return { W: W, H: H, lines: lines };
  }

  // Делит строку на слова (справа налево): разрезы по просветам, ближайшим к расчётным местам
  function fitLine(line, items, W) {
    let L = 0, R = W - 1;
    while (L < W && !line.cols[L]) L++;
    while (R > L && !line.cols[R]) R--;
    if (L >= R) return;
    const span = R - L, total = items.reduce((t, o) => t + o.wt, 0);
    const gaps = [];
    for (let x = L, start = -1; x <= R; x++) {
      if (!line.cols[x]) { if (start < 0) start = x; }
      else if (start >= 0) { gaps.push({ x: (start + x) / 2, w: x - start }); start = -1; }
    }
    let cum = 0, states = [{ x: R, cost: 0, path: [] }];
    for (let k = 0; k < items.length - 1; k++) {
      cum += items[k].wt;
      const want = R - span * cum / total;
      const cands = gaps.map(g => ({ x: g.x, pen: -1.5 * Math.min(g.w, W * 0.03) / span })).concat({ x: want, pen: 0.12 });
      states = cands.map(c => {
        let best = null;
        states.forEach(st => { if (st.x > c.x && (!best || st.cost < best.cost)) best = st; });
        if (!best) return null;
        const d = (c.x - want) / span;
        return { x: c.x, cost: best.cost + c.pen + Math.abs(d) + 4 * d * d, path: best.path.concat(c.x) };
      }).filter(Boolean);
      if (!states.length) return;
    }
    const best = states.reduce((a, b) => (b.cost < a.cost ? b : a));
    const edges = [R + 1].concat(best.path, L);
    items.forEach((o, i) => {
      let r = Math.min(W - 1, Math.floor(edges[i])), l = Math.max(0, Math.ceil(edges[i + 1]));
      while (r > l && !line.cols[r]) r--;
      while (l < r && !line.cols[l]) l++;
      o.box = { line: o.line, left: l / W * 100, width: (r - l + 1) / W * 100 };
    });
  }

  function fitLayout(layout, ink, pg) {
    const byLine = {};
    Object.keys(layout).forEach(vk => layout[vk].forEach(o => {
      o.box = null;
      if (o.on) (byLine[o.line] = byLine[o.line] || []).push(o);
    }));
    const nums = Object.keys(byLine).map(Number);
    const last = pg <= 2 ? Math.max.apply(null, nums) : 15;
    nums.forEach(n => {
      const line = ink.lines[ink.lines.length - 1 - (last - n)];
      if (!line) return;
      // порядок чтения: по суре, аяту и номеру слова
      const items = byLine[n].sort((a, b) => {
        const x = a.vk.split(":"), y = b.vk.split(":");
        return (x[0] - y[0]) || (x[1] - y[1]) || (a.pos - b.pos);
      });
      fitLine(line, items, ink.W);
      items.forEach(o => { if (o.box) { o.box.top = line.top / ink.H * 100; o.box.height = (line.bottom - line.top) / ink.H * 100; } });
    });
  }
  /* --- конец разметки --- */

  function ayahSegments(vk) {
    const words = pageLayout[vk];
    if (!words) return null;
    const m = {};
    words.forEach(o => {
      if (!o.box || o.end) return;
      const l = o.box.left;
      const r = o.box.left + o.box.width;
      const s = m[o.box.line] || (m[o.box.line] = { line: o.box.line, l: l, r: r, box: o.box });
      if (l < s.l) s.l = l;
      if (r > s.r) s.r = r;
    });
    const arr = Object.keys(m).map(k => m[k]).sort((a, b) => a.line - b.line);
    return arr.length ? arr : null;
  }

  function lineTopPct(ln) {
    if (mushafPage === 1) return 12.0 + (ln - 2) * 4.42;
    if (mushafPage === 2) return 11.9 + (ln - 2) * 4.25;
    return 3.85 + (ln - 1) * 6.12;
  }

  function addBar(layer, line, left, width, color, opacity, box) {
    const bar = document.createElement("div");
    bar.style.position = "absolute";
    bar.style.left = Math.max(0, left).toFixed(2) + "%";
    bar.style.width = Math.max(0.5, width).toFixed(2) + "%";
    bar.style.top = (box && box.height ? box.top : lineTopPct(line)).toFixed(2) + "%";
    bar.style.height = (box && box.height ? box.height : (mushafPage <= 2 ? 4.3 : 4.9)).toFixed(2) + "%";
    bar.style.background = color;
    bar.style.borderRadius = "4px";
    bar.style.opacity = String(opacity);
    layer.appendChild(bar);
    return bar;
  }

  function syncHlLayer() {
    applyLayout();
  }
  function clearHighlights() {
    stopSyncLoop();
    wordEl = null;
    wordBoxes = [];
    wordCum = [];
    wordIdx = -1;
    const layer = document.getElementById("ms-hl-layer");
    if (layer) layer.innerHTML = "";
  }
  function positionWord(i) {
    const o = wordBoxes[i];
    if (!wordEl) return;
    if (!o || !o.box) { wordEl.style.display = "none"; return; }
    wordEl.style.display = "block";
    wordEl.style.left = (o.box.left - PAD).toFixed(2) + "%";
    wordEl.style.width = (o.box.width + 2 * PAD).toFixed(2) + "%";
    wordEl.style.top = (o.box.height ? o.box.top : lineTopPct(o.box.line)).toFixed(2) + "%";
    wordEl.style.height = (o.box.height || HL.h) + "%";
  }
  function setupWordHighlight(layer, vk, th) {
    const entries = (pageLayout[vk] || []).filter(o => !o.end);
    if (!entries.length) return;
    const total = entries.reduce((s, o) => s + o.wt, 0);
    if (total <= 0) return;
    let c = 0;
    wordCum = entries.map(o => (c += o.wt) / total);
    wordBoxes = entries;
    wordEl = document.createElement("div");
    wordEl.style.position = "absolute";
    wordEl.style.background = th.hlw;
    wordEl.style.borderRadius = "4px";
    wordEl.style.transition = "left 0.08s linear, width 0.08s linear, top 0.08s linear";
    layer.appendChild(wordEl);
    wordIdx = -1;
  }
  function syncToAudio(au) {
    if (!au || !au.isConnected) return;
    const dur = au.duration;
    let p = (dur && Number.isFinite(dur) && dur > 0) ? au.currentTime / dur : 0;
    p = Math.min(1, Math.max(0, p));
    if (wordEl && wordBoxes.length) {
      let i = 0;
      while (i < wordCum.length - 1 && p > wordCum[i]) i++;
      if (i !== wordIdx) { wordIdx = i; positionWord(i); }
    }
    if (!au.paused) followHighlight(p);
    const npTr = document.getElementById("qa-np-tr");
    if (npTr && npTr.scrollHeight > npTr.clientHeight) {
      npTr.scrollTop = (npTr.scrollHeight - npTr.clientHeight) * p;
    }
  }
  function tickSync() {
    hlRaf = 0;
    const au = document.getElementById("ms-audio");
    if (!au || !au.isConnected || au.paused) return;
    syncToAudio(au);
    hlRaf = requestAnimationFrame(tickSync);
  }
  function startSyncLoop() {
    if (!hlRaf) hlRaf = requestAnimationFrame(tickSync);
  }
  function stopSyncLoop() {
    if (hlRaf) { cancelAnimationFrame(hlRaf); hlRaf = 0; }
  }

  function highlightCurrentAyah(idx) {
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    const layer = document.getElementById("ms-hl-layer");
    const a = pageAyahs[idx];
    const t = pageTrAyahs[idx];
    const wordMode = mushafMode === "0";
    stopSyncLoop();
    wordEl = null;
    wordBoxes = [];
    wordCum = [];
    wordIdx = -1;
    if (layer) {
      layer.innerHTML = "";
      syncHlLayer();
      // пока картинка не разобрана, полосу не рисуем
      if (inkMap && fittedLayout !== pageLayout) { fitLayout(pageLayout, inkMap, mushafPage); fittedLayout = pageLayout; }
      if (inkMap !== null && a && pageAyahs.length > 0) {
        const vKey = a.surah.number + ":" + a.numberInSurah;
        const segs = ayahSegments(vKey);
        if (segs) {
          segs.forEach(s => addBar(layer, s.line, s.l - PAD, (s.r - s.l) + 2 * PAD, th.hl, wordMode ? 0.55 : 1, s.box));
          if (wordMode) setupWordHighlight(layer, vKey, th);
        } else {
          let lines = pageLinesMap[vKey];
          if (!lines || !lines.length) {
            const total = pageAyahs.length;
            const startL = Math.max(1, Math.floor((idx / total) * 14) + 1);
            const endL = Math.min(15, Math.max(startL, Math.ceil(((idx + 1) / total) * 15)));
            lines = [];
            for (let l = startL; l <= endL; l++) lines.push(l);
          }
          lines.forEach(ln => addBar(layer, ln, HL.x0, HL.x1 - HL.x0, th.hl, 1));
        }
      }
    }
    for (let i = 0; i < pageAyahs.length; i++) {
      const row = document.getElementById("ms-tr-row-" + i);
      if (row) row.style.background = (i === idx) ? "rgba(56, 189, 248, 0.22)" : "transparent";
    }
    const npBox = document.getElementById("qa-now-playing");
    const npTr = document.getElementById("qa-np-tr");
    if (npBox && a) {
      npBox.style.display = chromeOn ? "block" : "none";
      if (npTr) {
        npTr.dir = mushafTrEd.indexOf("ar.") === 0 ? "rtl" : "ltr";
        npTr.textContent = "";
        const ref = document.createElement("span");
        ref.style.cssText = "color:#38bdf8;font-weight:700;";
        ref.textContent = "(" + a.surah.number + ":" + a.numberInSurah + ")";
        npTr.appendChild(ref);
        npTr.appendChild(document.createTextNode(" " + (t ? t.text : "")));
        npTr.scrollTop = 0;
      }
    }
    const au = document.getElementById("ms-audio");
    if (au) {
      syncToAudio(au);
      followHighlight(0);
      if (!au.paused) startSyncLoop();
    }
  }

  window.toggleQaSearch = function () {
    const box = document.getElementById("qa-search-box");
    const inp = document.getElementById("qa-search-in");
    if (!box) return;
    const show = box.style.display === "none";
    box.style.display = show ? "block" : "none";
    if (show && inp) inp.focus();
  };
  window.toggleQaPanel = function (id) {
    const el = document.getElementById(id);
    if (el) el.style.display = (el.style.display === "none") ? "block" : "none";
  };
  window.switchQaTab = function (tab) {
    for (let i = 1; i <= 3; i++) {
      const btn = document.getElementById("qa-t-" + i);
      const list = document.getElementById("qa-list-" + i);
      if (btn) { btn.style.borderBottomColor = (i === tab) ? "#eab308" : "transparent"; btn.style.color = (i === tab) ? "#eab308" : "#9ca3af"; }
      if (list) list.style.display = (i === tab) ? "flex" : "none";
    }
    if (tab === 3) renderBookmarksDirectory();
  };
  window.openQaReader = function (pg) {
    const idx = document.getElementById("qa-index");
    const rdr = document.getElementById("qa-reader");
    if (idx) idx.style.display = "none";
    if (rdr) rdr.style.display = "flex";
    enterFull();
    setChrome(false);
    loadMushafPage(pg || mushafPage, false);
  };
  window.closeQaReader = function () {
    exitFull();
    loadSeq++;
    clearBmToastTimer();
    const au = document.getElementById("ms-audio");
    if (au) au.pause();
    stopSyncLoop();
    resetMushafZoom();
    const cont = document.getElementById("qa-cont-pg");
    if (cont) cont.textContent = cont.textContent.replace(/\d+/, mushafPage);
    const idx = document.getElementById("qa-index");
    const rdr = document.getElementById("qa-reader");
    if (rdr) rdr.style.display = "none";
    if (idx) idx.style.display = "flex";
    renderBookmarksDirectory();
  };

  async function loadSurahDirectory() {
    const box = document.getElementById("qa-list-1");
    if (!box) return;
    box.innerHTML = "";
    mk("div", "padding:24px;text-align:center;color:#9ca3af;", box, "⏳...");
    try {
      const d = await fetchJsonTimeout("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/surah", 12000);
      if (!document.getElementById("qa-list-1")) return;
      if (!d || !d.data) throw new Error("No data");
      surahList = d.data;
      renderSurahDirectory("");
    } catch (_) {
      const curBox = document.getElementById("qa-list-1");
      if (!curBox) return;
      curBox.innerHTML = "";
      const retry = mk("div", "padding:20px;text-align:center;color:#f59e0b;cursor:pointer;", curBox, "Network error ↻");
      retry.onclick = () => loadSurahDirectory();
    }
  }
  window.filterQaList = function () {
    const inp = document.getElementById("qa-search-in");
    const q = inp ? inp.value.trim() : "";
    renderSurahDirectory(q.toLowerCase());
  };
  window.goQaSearchPage = function () {
    const inp = document.getElementById("qa-search-in");
    const q = inp ? inp.value.trim() : "";
    if (/^\d+$/.test(q)) {
      const p = parseInt(q, 10);
      if (p >= 1 && p <= 604) openQaReader(p);
    }
  };

  const RU_NAMES = "Аль-Фатиха,Аль-Бакара,Али Имран,Ан-Ниса,Аль-Маида,Аль-Анам,Аль-Араф,Аль-Анфаль,Ат-Тауба,Юнус,Худ,Юсуф,Ар-Ра'д,Ибрахим,Аль-Хиджр,Ан-Нахль,Аль-Исра,Аль-Кахф,Марьям,Та Ха,Аль-Анбия,Аль-Хадж,Аль-Муминун,Ан-Нур,Аль-Фуркан,Аш-Шуара,Ан-Намль,Аль-Касас,Аль-Анкабут,Ар-Рум,Лукман,Ас-Саджда,Аль-Ахзаб,Саба,Фатыр,Йа Син,Ас-Саффат,Сад,Аз-Зумар,Гафир,Фуссылат,Аш-Шура,Аз-Зухруф,Ад-Духан,Аль-Джасия,Аль-Ахкаф,Мухаммад,Аль-Фатх,Аль-Худжурат,Каф,Аз-Зарият,Ат-Тур,Ан-Наджм,Аль-Камар,Ар-Рахман,Аль-Вакиа,Аль-Хадид,Аль-Муджадила,Аль-Хашр,Аль-Мумтахана,Ас-Сафф,Аль-Джумуа,Аль-Мунафикун,Ат-Тагабун,Ат-Талак,Ат-Тахрим,Аль-Мульк,Аль-Калям,Аль-Хакка,Аль-Мааридж,Нух,Аль-Джинн,Аль-Муззаммиль,Аль-Муддассир,Аль-Кияма,Аль-Инсан,Аль-Мурсалят,Ан-Наба,Ан-Назиат,Абаса,Ат-Таквир,Аль-Инфитар,Аль-Мутаффифин,Аль-Иншикак,Аль-Бурудж,Ат-Тарик,Аль-Аля,Аль-Гашия,Аль-Фаджр,Аль-Баляд,Аш-Шамс,Аль-Лейл,Ад-Духа,Аш-Шарх,Ат-Тин,Аль-Аляк,Аль-Кадр,Аль-Баййина,Аз-Зальзаля,Аль-Адият,Аль-Кариа,Ат-Такасур,Аль-Аср,Аль-Хумаза,Аль-Филь,Курайш,Аль-Маун,Аль-Каусар,Аль-Кафирун,Ан-Наср,Аль-Масад,Аль-Ихлас,Аль-Фаляк,Ан-Нас".split(",");

  function normArabic(t) {
    return String(t).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/[\u0671\u0623\u0625\u0622]/g, "\u0627");
  }

  function renderSurahDirectory(q) {
    const box = document.getElementById("qa-list-1");
    if (!box || !surahList.length) return;
    box.innerHTML = "";
    const lng = getLng();
    const mec = lng === "ru" ? "Мекка" : (lng === "ar" ? "مكية" : "Meccan");
    const med = lng === "ru" ? "Медина" : (lng === "ar" ? "مدنية" : "Medinan");
    const ayW = lng === "ru" ? "аятов" : (lng === "ar" ? "آيات" : "verses");
    const juzW = lng === "ru" ? "джуз" : (lng === "ar" ? "الجزء" : "Juz");
    let lastJuz = 0;
    surahList.forEach(s => {
      const pg = SURAH_START_PAGES[s.number - 1] || 1;
      const match = !q || String(s.number) === q || s.englishName.toLowerCase().indexOf(q) !== -1 || normArabic(s.name).indexOf(normArabic(q)) !== -1;
      if (!match) return;
      let juzNum = 1;
      for (let j = 0; j < JUZ_PAGES.length; j++) { if (pg >= JUZ_PAGES[j]) juzNum = j + 1; }
      if (!q && juzNum !== lastJuz) {
        lastJuz = juzNum;
        const jBar = mk("div", "background:#262626;padding:7px 14px;display:flex;justify-content:space-between;color:#9ca3af;font-size:13px;font-weight:700;", box);
        mk("span", "", jBar, juzW + " " + juzNum);
        mk("span", "", jBar, String(JUZ_PAGES[juzNum - 1]));
      }
      const place = s.revelationType === "Meccan" ? mec : med;
      const titleLine = lng === "ar" ? s.name : (s.englishName + " — " + s.name);
      const row = mk("div", "padding:12px 14px;border-bottom:1px solid #242424;display:flex;align-items:center;justify-content:space-between;cursor:pointer;", box);
      row.onclick = () => openQaReader(pg);
      const left = mk("div", "display:flex;align-items:center;gap:12px;", row);
      mk("span", "color:#9ca3af;font-size:16px;font-weight:700;min-width:26px;", left, String(s.number));
      const info = mk("div", "", left);
      mk("div", "color:#f3f4f6;font-size:17px;font-weight:700;", info, titleLine);
      mk("div", "color:#9ca3af;font-size:13px;margin-top:2px;", info, place + " - " + s.numberOfAyahs + " " + ayW);
      mk("span", "color:#9ca3af;font-size:15px;font-weight:700;", row, String(pg));
    });
  }
  function renderJuzDirectory() {
    const box = document.getElementById("qa-list-2");
    if (!box) return;
    box.innerHTML = "";
    const lng = getLng();
    const juzW = lng === "ru" ? "Джуз" : (lng === "ar" ? "الجزء" : "Juz");
    const pgW = lng === "ru" ? "Стр." : (lng === "ar" ? "صفحة" : "Page");
    JUZ_PAGES.forEach((pg, idx) => {
      const row = mk("div", "padding:13px 14px;border-bottom:1px solid #242424;display:flex;justify-content:space-between;align-items:center;cursor:pointer;", box);
      row.onclick = () => openQaReader(pg);
      const left = mk("div", "display:flex;align-items:center;gap:12px;", row);
      mk("span", "color:#eab308;font-size:16px;font-weight:800;min-width:26px;", left, String(idx + 1));
      mk("div", "color:#f3f4f6;font-size:17px;font-weight:700;", left, juzW + " " + (idx + 1));
      mk("span", "color:#9ca3af;font-size:15px;font-weight:700;", row, pgW + " " + pg);
    });
  }
  function renderBookmarksDirectory() {
    const box = document.getElementById("qa-list-3");
    if (!box) return;
    box.innerHTML = "";
    const lng = getLng();
    const bms = getBookmarks();
    if (!bms.length) {
      mk("div", "padding:30px 14px;text-align:center;color:#9ca3af;font-size:15px;", box, lng === "ru" ? "Нет сохранённых закладок" : (lng === "ar" ? "لا توجد علامات محفوظة" : "No bookmarks saved"));
      return;
    }
    const pgW = lng === "ru" ? "Страница" : (lng === "ar" ? "صفحة" : "Page");
    bms.forEach((b, i) => {
      const row = mk("div", "padding:12px 14px;border-bottom:1px solid #242424;display:flex;justify-content:space-between;align-items:center;", box);
      const left = mk("div", "cursor:pointer;flex:1;", row);
      left.onclick = () => openQaReader(b.page);
      mk("div", "color:#eab308;font-size:16px;font-weight:700;", left, "🔖 " + pgW + " " + b.page);
      mk("div", "color:#9ca3af;font-size:13px;", left, b.surah || "");
      const del = mk("button", "background:none;border:none;color:#ef4444;font-size:16px;font-weight:800;cursor:pointer;padding:4px 8px;", row, "✕");
      del.type = "button";
      del.onclick = () => removeQaBookmark(i);
    });
  }
  window.addQaBookmark = function () {
    const bms = getBookmarks().filter(x => x.page !== mushafPage);
    const first = pageAyahs[0];
    bms.unshift({ page: mushafPage, surah: first && first.surah ? first.surah.name : "" });
    saveBookmarks(bms);
    const lng = getLng();
    const toast = document.getElementById("qa-bm-toast");
    if (toast) {
      clearBmToastTimer();
      toast.textContent = lng === "ru" ? "✅ Страница " + mushafPage + " в закладках" : (lng === "ar" ? "✅ تم حفظ الصفحة" : "✅ Bookmarked");
      bmToastTimer = setTimeout(() => {
        bmToastTimer = null;
        const curToast = document.getElementById("qa-bm-toast");
        if (curToast) curToast.textContent = "";
      }, 2200);
    }
  };
  window.removeQaBookmark = function (idx) {
    const bms = getBookmarks();
    bms.splice(idx, 1);
    saveBookmarks(bms);
    renderBookmarksDirectory();
  };
  window.saveQaAudioPrefs = function (autoPlay) {
    const rEl = document.getElementById("ms-rec");
    const mEl = document.getElementById("ms-mode");
    if (rEl) { mushafReciter = rEl.value; safeSetStorage("aura_mushaf_rec", mushafReciter); }
    if (mEl) { mushafMode = mEl.value; safeSetStorage("aura_mushaf_mode", mushafMode); }
    updateMushafAudio(autoPlay);
  };

  function loadPageImage(pg) {
    const img = document.getElementById("ms-page-img");
    if (!img) return;
    const seq = ++imgSeq;
    const urls = getPageImgUrls(pg);
    let i = 0;
    inkMap = null;
    fittedLayout = null;
    const next = () => {
      if (seq !== imgSeq) return;
      if (i >= urls.length) { img.onerror = null; img.onload = null; return; }
      // первые два сервера разрешают читать пиксели, третий — нет
      if (i < 2) img.crossOrigin = "anonymous";
      else img.removeAttribute("crossorigin");
      img.src = urls[i++];
    };
    img.onerror = next;
    img.onload = () => {
      if (seq !== imgSeq) return;
      if (img.naturalWidth < 100) { next(); return; }
      try {
        const c = document.createElement("canvas");
        c.width = 720;
        c.height = Math.round(720 * img.naturalHeight / img.naturalWidth);
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, c.width, c.height);
        inkMap = analyzeInk(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, pg);
      } catch (_) { inkMap = false; }
      applyLayout();
      highlightCurrentAyah(curAyahIdx);
    };
    next();
  }

  function resetPageData() {
    pageAyahs = [];
    pageTrAyahs = [];
    pageLinesMap = {};
    pageLayout = {};
    const au = document.getElementById("ms-audio");
    if (au) {
      au.pause();
      au.removeAttribute("src");
    }
    const npBox = document.getElementById("qa-now-playing");
    if (npBox) npBox.style.display = "none";
    const trPanel = document.getElementById("qa-trans-panel");
    if (trPanel) trPanel.innerHTML = "";
  }

  function showLoadError() {
    resetPageData();
    clearHighlights();
    const lng = getLng();
    const msg = lng === "ru" ? "Нет связи. Проверьте интернет и повторите."
      : (lng === "ar" ? "لا يوجد اتصال. تحقق من الإنترنت." : "No connection. Check your internet and try again.");
    setChrome(true);
    const head = document.getElementById("ms-head");
    if (head) { head.innerHTML = ""; mk("span", "", head, msg); }
    const foot = document.getElementById("ms-foot");
    if (foot) foot.textContent = String(mushafPage);
  }

  window.loadMushafPage = async function (p, autoPlay) {
    const pg = Math.min(604, Math.max(1, parseInt(p, 10) || 1));
    mushafPage = pg;
    curAyahIdx = 0;
    const seq = ++loadSeq;
    if (!autoPlay) { const au0 = document.getElementById("ms-audio"); if (au0) au0.pause(); }
    resetMushafZoom();
    clearHighlights();
    safeSetStorage("aura_mushaf_page", String(pg));
    const pgIn = document.getElementById("ms-pg-in");
    if (pgIn) pgIn.value = pg;
    loadPageImage(pg);

    const key = pg + "_" + mushafTrEd;
    if (pageCache[key]) {
      pageAyahs = pageCache[key].ar;
      pageTrAyahs = pageCache[key].tr;
      pageLinesMap = pageCache[key].lines || {};
      pageLayout = pageCache[key].layout || {};
      renderReaderHeaderAndTrans();
      updateMushafAudio(autoPlay);
      return;
    }

    resetPageData();

    try {
      const api1 = "https://" + ["api", "alquran", "cloud"].join(".");
      const api2 = "https://" + ["api", "quran", "com"].join(".");
      const [arRes, trRes, qdcRes] = await Promise.all([
        fetchJsonTimeout(api1 + "/v1/page/" + pg + "/quran-uthmani", 12000),
        fetchJsonTimeout(api1 + "/v1/page/" + pg + "/" + mushafTrEd, 12000),
        fetchJsonTimeout(api2 + "/api/v4/verses/by_page/" + pg + "?words=true&word_fields=line_number,text_uthmani&per_page=50", 12000).catch(() => null)
      ]);
      if (seq !== loadSeq) return;

      const linesMap = {};
      let layout = {};
      if (qdcRes && qdcRes.verses) {
        qdcRes.verses.forEach(v => {
          const set = new Set();
          (v.words || []).forEach(w => { if (w.line_number) set.add(w.line_number); });
          linesMap[v.verse_key] = Array.from(set);
        });
        try { layout = buildWordLayout(qdcRes.verses, pg); } catch (_) { layout = {}; }
      }
      if (arRes && arRes.data) {
        pageAyahs = arRes.data.ayahs || [];
        pageTrAyahs = (trRes && trRes.data) ? trRes.data.ayahs : [];
        pageLinesMap = linesMap;
        pageLayout = layout;
        if (qdcRes && qdcRes.verses) cacheSetPage(key, { ar: pageAyahs, tr: pageTrAyahs, lines: linesMap, layout: layout });
        renderReaderHeaderAndTrans();
        updateMushafAudio(autoPlay);
      } else {
        showLoadError();
      }
    } catch (_) {
      if (seq === loadSeq) showLoadError();
    }
  };

  function renderReaderHeaderAndTrans() {
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const trPanel = document.getElementById("qa-trans-panel");
    const lng = getLng();
    const first = pageAyahs[0];
    if (first && first.surah) curSurahNum = first.surah.number;
    const sObj = surahList[curSurahNum - 1];
    const sLabel = lng === "ru" ? "Сура " + RU_NAMES[curSurahNum - 1] : (sObj ? (lng === "ar" ? sObj.name : sObj.englishName) : (first && first.surah ? first.surah.name : ""));
    const jNum = first ? first.juz : 1;
    const q = first ? first.hizbQuarter - 1 : 0;
    const hNum = ["", "¼ ", "½ ", "¾ "][q % 4];
    const hz = Math.floor(q / 4) + 1;
    const jLabel = lng === "ru" ? ("джуз " + jNum + ", " + hNum + "Хизб " + hz) : (lng === "ar" ? ("الجزء " + jNum + "، " + hNum + "الحزب " + hz) : ("Juz " + jNum + ", " + hNum + "Hizb " + hz));
    if (head) {
      head.innerHTML = "";
      mk("span", "", head, sLabel);
      mk("span", "", head, jLabel);
    }
    if (foot) foot.textContent = String(mushafPage);
    if (trPanel) {
      trPanel.innerHTML = "";
      const trRtl = mushafTrEd.indexOf("ar.") === 0;
      pageAyahs.forEach((a, idx) => {
        const t = pageTrAyahs[idx];
        const row = mk("div", "padding:8px 6px;border-bottom:1px solid #1f2937;cursor:pointer;border-radius:6px;", trPanel);
        row.id = "ms-tr-row-" + idx;
        row.onclick = () => playMushafAyah(idx, true);
        mk("div", "color:#eab308;font-family:'Amiri Quran',serif;font-size:20px;direction:rtl;text-align:right;", row, a.text);
        const trLine = mk("div", "color:#e5e7eb;font-size:15px;margin-top:4px;text-align:" + (trRtl ? "right" : "left") + ";", row, "(" + a.surah.number + ":" + a.numberInSurah + ") " + (t ? t.text : ""));
        trLine.dir = trRtl ? "rtl" : "ltr";
      });
    }
    applyLayout();
    highlightCurrentAyah(curAyahIdx);
  }

  window.updateMushafAudio = function (autoPlay) {
    playMushafAyah(curAyahIdx, autoPlay);
  };
  window.playMushafAyah = function (idx, autoStart) {
    const ay = pageAyahs[idx];
    if (!ay || !ay.surah) return;
    curAyahIdx = idx;
    const sPad = String(ay.surah.number).padStart(3, "0");
    const aPad = String(ay.numberInSurah).padStart(3, "0");
    const folders = [
      "Alafasy_128kbps",
      "Abdul_Basit_Mujawwad_128kbps",
      "MaherAlMuaiqly128kbps",
      "Husary_128kbps"
    ];
    const folder = folders[Number(mushafReciter)] || folders[0];
    const au = document.getElementById("ms-audio");
    if (au) {
      au.src = "https://" + ["everyayah", "com"].join(".") + "/data/" + folder + "/" + sPad + aPad + ".mp3";
    }
    highlightCurrentAyah(idx);
    if (au && autoStart) au.play().catch(() => {});
  };
})();

/* AURA ONE — в главном меню «Исламский центр» стоит перед «Финансами» */
(function () {
  "use strict";
  function icons(emoji) {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.indexOf(emoji) !== -1) out.push(node.parentElement);
    }
    return out;
  }
  function moveCard() {
    if (!document.body || document.getElementById("qa-root")) return;
    const mosques = icons("🕌");
    for (const money of icons("💰")) {
      for (const mosque of mosques) {
        // ищем общую сетку меню: контейнер, где обе иконки лежат в разных плитках
        let grid = money.parentElement;
        while (grid && !grid.contains(mosque)) grid = grid.parentElement;
        if (!grid || grid.children.length < 8) continue;
        const cards = Array.from(grid.children);
        const fin = cards.find(c => c.contains(money));
        const isl = cards.find(c => c.contains(mosque));
        if (!fin || !isl || fin === isl) continue;
        if (cards.indexOf(isl) > cards.indexOf(fin)) grid.insertBefore(isl, fin);
        return;
      }
    }
  }
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; moveCard(); });
  }
  function start() {
    schedule();
    // меню может перерисоваться, например при смене языка
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
