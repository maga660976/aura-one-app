/* AURA ONE — Fullscreen Quran Android Clone (Auto-Highlight + Sync Translation + Pinch Zoom) */
(function () {
  "use strict";

  const MAX_CACHE_PAGES = 40;
  const MAX_BOOKMARKS = 50;

  let mushafPage = Math.min(604, Math.max(1, parseInt(safeGetStorage("aura_mushaf_page") || "1", 10) || 1));
  let mushafBg = safeGetStorage("aura_mushaf_bg") || "white";
  let mushafReciter = safeGetStorage("aura_mushaf_rec2") || "0";
  let mushafMode = safeGetStorage("aura_mushaf_mode2") || "0";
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
  let vpObserver = null;
  let zoomScale = 1, panX = 0, panY = 0, startDist = 0, startScale = 1;
  let touchStartX = 0, touchStartY = 0, lastPanX = 0, lastPanY = 0, isPinching = false, isDragging = false;

  const pageCache = Object.create(null);
  const pageCacheOrder = [];

  const HL = { x0: 5, x1: 95, h: 5.0 };
  const PAD = 0.15;
  const RU_SURAHS = "Аль-Фатиха,Аль-Бакара,Али Имран,Ан-Ниса,Аль-Маида,Аль-Анам,Аль-Араф,Аль-Анфаль,Ат-Тауба,Юнус,Худ,Юсуф,Ар-Рад,Ибрахим,Аль-Хиджр,Ан-Нахль,Аль-Исра,Аль-Кахф,Марьям,Та Ха,Аль-Анбия,Аль-Хадж,Аль-Муминун,Ан-Нур,Аль-Фуркан,Аш-Шуара,Ан-Намль,Аль-Касас,Аль-Анкабут,Ар-Рум,Лукман,Ас-Саджда,Аль-Ахзаб,Саба,Фатыр,Йа Син,Ас-Саффат,Сад,Аз-Зумар,Гафир,Фуссылят,Аш-Шура,Аз-Зухруф,Ад-Духан,Аль-Джасия,Аль-Ахкаф,Мухаммад,Аль-Фатх,Аль-Худжурат,Каф,Аз-Зарият,Ат-Тур,Ан-Наджм,Аль-Камар,Ар-Рахман,Аль-Вакиа,Аль-Хадид,Аль-Муджадила,Аль-Хашр,Аль-Мумтахана,Ас-Сафф,Аль-Джумуа,Аль-Мунафикун,Ат-Тагабун,Ат-Таляк,Ат-Тахрим,Аль-Мульк,Аль-Калям,Аль-Хакка,Аль-Мааридж,Нух,Аль-Джинн,Аль-Муззаммиль,Аль-Муддассир,Аль-Кыяма,Аль-Инсан,Аль-Мурсалят,Ан-Наба,Ан-Назиат,Абаса,Ат-Таквир,Аль-Инфитар,Аль-Мутаффифин,Аль-Иншикак,Аль-Бурудж,Ат-Тарик,Аль-Аля,Аль-Гашия,Аль-Фаджр,Аль-Баляд,Аш-Шамс,Аль-Лейль,Ад-Духа,Аш-Шарх,Ат-Тин,Аль-Аляк,Аль-Кадр,Аль-Баййина,Аз-Зальзаля,Аль-Адият,Аль-Кариа,Ат-Такасур,Аль-Аср,Аль-Хумаза,Аль-Филь,Курайш,Аль-Маун,Аль-Каусар,Аль-Кафирун,Ан-Наср,Аль-Масад,Аль-Ихляс,Аль-Фаляк,Ан-Нас".split(",");

  const PAGE_THEMES = {
    white: { bg: "#fffdf4", bar: "#fffdf4", txt: "#111111", filter: "none", hl: "rgba(56, 189, 248, 0.28)", hlw: "rgba(250, 204, 21, 0.60)" },
    cream: { bg: "#f4e8c8", bar: "#f4e8c8", txt: "#2b1d0e", filter: "sepia(0.18) contrast(1.04)", hl: "rgba(245, 158, 11, 0.28)", hlw: "rgba(220, 38, 38, 0.32)" },
    gray:  { bg: "#e4e4e4", bar: "#e4e4e4", txt: "#111111", filter: "brightness(0.92) contrast(1.08)", hl: "rgba(14, 165, 233, 0.30)", hlw: "rgba(234, 88, 12, 0.40)" },
    night: { bg: "#000000", bar: "#000000", txt: "#d6d6d6", filter: "invert(0.94) hue-rotate(180deg) contrast(1.08)", hl: "rgba(234, 179, 8, 0.28)", hlw: "rgba(56, 189, 248, 0.50)" }
  };

  const RECITER_IDS = [1, 7]; // quran.com: Абдул-Басит Муджаввад, Афаси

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
  function tri(ru, en, ar) {
    const l = getLng();
    return l === "ru" ? ru : l === "ar" ? ar : en;
  }

  function getPageImgUrls(pg) {
    const p3 = String(pg).padStart(3, "0");
    const h1 = ["cdn", "jsdelivr", "net"].join(".");
    const h2 = ["raw", "githubusercontent", "com"].join(".");
    const h3 = ["android", "quran", "com"].join(".");
    return [
      "https://" + h3 + "/data/width_1920/page" + p3 + ".png",
      "https://" + h3 + "/data/width_1260/page" + p3 + ".png",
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
      try { au.load(); } catch (_) {}
    }
    stopSyncLoop();
    if (resizeBound) {
      window.removeEventListener("resize", applyLayout);
      resizeBound = false;
    }
    if (vpObserver) {
      vpObserver.disconnect();
      vpObserver = null;
    }
    unbindWakeListeners();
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
      safeSetStorage("aura_mushaf_tr", mushafTrEd);
      safeSetStorage("aura_mushaf_tr_lng", lng);
    }

    const L = {
      en: {
        title: "Quran", exit: "✕ Exit", tabS: "SURAH", tabJ: "JUZ", tabB: "BOOKMARKS",
        cont: "Continue Reading", pg: "Page", searchPh: "Search Surah or Page (1-604)...",
        backList: "← Surahs", settings: "⚙️ Settings", trans: "📖 Translation",
        rec: ["Abdul Basit (Mujawwad)", "Mishary Alafasy"],
        modes: ["📏 Line by line (follows the reciter)", "✨ Whole ayah"],
        trEds: [["ru.kuliev", "Russian: Kuliev"], ["en.sahih", "English: Sahih Int."], ["ar.muyassar", "Arabic: Tafsir Muyassar"]],
        bgLbl: "Page Background Color:",
        colors: [["white", "⚪ White"], ["cream", "🟡 Cream"], ["gray", "🔘 Gray"], ["night", "🌙 Night"]],
        addBm: "🔖 Bookmark", zoomReset: "🔍 100%"
      },
      ru: {
        title: "Коран", exit: "✕ Выход", tabS: "СУРА", tabJ: "ДЖУЗ", tabB: "ЗАКЛАДКИ",
        cont: "Продолжить чтение", pg: "Стр.", searchPh: "Поиск суры или страницы (1-604)...",
        backList: "← К сурам", settings: "⚙️ Настройки", trans: "📖 Перевод",
        rec: ["Абдул-Басит (Муджаввад)", "Мишари аль-Афаси"],
        modes: ["📏 По строке за чтецом", "✨ Весь аят целиком"],
        trEds: [["ru.kuliev", "Перевод: Кулиев (RU)"], ["en.sahih", "Перевод: Sahih Int. (EN)"], ["ar.muyassar", "Тафсир: аль-Муяссар (AR)"]],
        bgLbl: "Цвет фона страницы:",
        colors: [["white", "⚪ Белый"], ["cream", "🟡 Крем"], ["gray", "🔘 Серый"], ["night", "🌙 Ночь"]],
        addBm: "🔖 В закладки", zoomReset: "🔍 100%"
      },
      ar: {
        title: "القرآن", exit: "✕ خروج", tabS: "السورة", tabJ: "الجزء", tabB: "العلامات",
        cont: "متابعة القراءة", pg: "صفحة", searchPh: "ابحث عن سورة أو صفحة (1-604)...",
        backList: "الفهرس →", settings: "⚙️ الإعدادات", trans: "📖 التفسير",
        rec: ["عبد الباسط (مجود)", "مشاري العفاسي"],
        modes: ["📏 سطرًا بسطر مع القارئ", "✨ الآية كاملة"],
        trEds: [["ar.muyassar", "التفسير الميسر (AR)"], ["ru.kuliev", "الترجمة الروسية (RU)"], ["en.sahih", "الترجمة الإنجليزية (EN)"]],
        bgLbl: "لون خلفية الصفحة:",
        colors: [["white", "⚪ أبيض"], ["cream", "🟡 كريمي"], ["gray", "🔘 رمادي"], ["night", "🌙 ليلي"]],
        addBm: "🔖 حفظ علامة", zoomReset: "🔍 100%"
      }
    }[lng];

    const root = mk("div", "position:fixed;inset:0;z-index:9999;background:#121212;display:flex;flex-direction:column;overflow:hidden;", document.body);
    root.id = "qa-root";
    keepAwake();
    bindWakeListeners();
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
    const sIn = mk("input", "width:100%;padding:10px;border-radius:8px;border:1px solid #444;background:#121212;color:#fff;font-size:16px !important;box-sizing:border-box;", sBox);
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
    const head = mk("div", "display:flex;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top, 0px)) 22px 6px 10px;font-size:15px;font-weight:400;z-index:5;", book);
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
    const foot = mk("div", "text-align:center;padding:4px;font-size:15px;font-weight:400;z-index:5;", book);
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
      if (typeof ResizeObserver !== "undefined") {
        vpObserver = new ResizeObserver(() => {
          applyLayout();
          fitTextPage();
        });
        vpObserver.observe(vp);
      }
    }
    setupReaderEvents();
    setMushafBg(mushafBg);
    loadSurahDirectory();
    renderJuzDirectory();
    renderBookmarksDirectory();
  };

  /* --- Экран не гаснет, пока открыт Коран --- */
  let wakeLock = null, wakePending = false, wakeBound = false;
  function keepAwake() {
    if (!document.getElementById("qa-root") || !navigator.wakeLock || wakeLock || wakePending || document.visibilityState !== "visible") return;
    wakePending = true;
    navigator.wakeLock.request("screen").then(lock => {
      wakePending = false;
      if (!document.getElementById("qa-root")) { lock.release().catch(() => {}); return; }
      wakeLock = lock;
      lock.addEventListener("release", () => { if (wakeLock === lock) wakeLock = null; });
    }).catch(() => { wakePending = false; });
  }
  function allowSleep() {
    if (wakeLock) wakeLock.release().catch(() => {});
    wakeLock = null;
  }
  function bindWakeListeners() {
    if (wakeBound) return;
    wakeBound = true;
    document.addEventListener("visibilitychange", keepAwake);
    document.addEventListener("touchend", keepAwake, { capture: true, passive: true });
    document.addEventListener("click", keepAwake, true);
  }
  function unbindWakeListeners() {
    if (!wakeBound) return;
    wakeBound = false;
    document.removeEventListener("visibilitychange", keepAwake);
    document.removeEventListener("touchend", keepAwake, true);
    document.removeEventListener("click", keepAwake, true);
  }

  /* --- Полный экран, меню и поворот --- */
  let chromeOn = true;
  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function enterFull() {
    const el = document.getElementById("qa-root") || document.documentElement;
    if (!isFullscreen()) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) req.call(el).catch(() => {});
    }
  }
  function exitFull() {
    if (isFullscreen()) {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex) ex.call(document).catch(() => {});
    }
  }
  function setChrome(show) {
    chromeOn = show;
    const np = document.getElementById("qa-now-playing");
    if (np) np.style.visibility = show ? "visible" : "hidden", np.style.position = show ? "static" : "absolute";
    const top = document.getElementById("qa-top");
    const bot = document.getElementById("qa-bot");
    if (top) top.style.display = show ? "flex" : "none";
    if (bot) bot.style.display = show ? "block" : "none";
    if (!show) {
      const sp = document.getElementById("qa-set-panel");
      const tp = document.getElementById("qa-trans-panel");
      if (sp) sp.style.display = "none";
      if (tp) tp.style.display = "none";
    }
    setTimeout(applyLayout, 20);
  }
  function toggleQaPanel(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const otherId = id === "qa-set-panel" ? "qa-trans-panel" : "qa-set-panel";
    const other = document.getElementById(otherId);
    if (other) other.style.display = "none";
    el.style.display = el.style.display === "block" ? "none" : "block";
    setTimeout(applyLayout, 20);
  }

  function applyTransform() {
    const zw = document.getElementById("ms-zoom-wrap");
    if (!zw) return;
    zw.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoomScale})`;
  }
  function resetMushafZoom() {
    zoomScale = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  }
  let wasWide = false;
  function applyLayout() {
    if (document.getElementById("ms-viewport") && isWide() !== wasWide) {
      wasWide = isWide();
      try { window.Telegram.WebApp.unlockOrientation(); } catch (e) {}
      setChrome(false);
      fitTextPage();
    }
    const vp = document.getElementById("ms-viewport");
    const page = document.getElementById("ms-page");
    if (!vp || !page) return;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    if (!vw || !vh) return;
    const img = document.getElementById("ms-page-img");
    const ratio = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 0.618;
    const wide = vw > vh;
    const own = mushafPage < 3;
    const pw = own ? vw : vw * 0.97 / 0.852;
    const ph = wide ? pw / ratio : Math.min(pw / ratio, vh);
    if (img) img.style.objectFit = "fill";
    vp.style.overflowY = wide ? "auto" : "hidden";
    vp.style.touchAction = wide ? "pan-y" : "none";
    page.style.width = pw + "px";
    page.style.height = ph + "px";
    page.style.left = (own ? 0 : vw / 2 - pw * 0.504) + "px";
    page.style.top = Math.max(0, (vh - ph) / 2) + "px";
    fittedLayout = { pw, ph, left: (vw - pw) / 2, top: Math.max(0, (vh - ph) / 2) };
    fitTextPage();
    applyTransform();
  }

  /* --- Навигация и списки (Суры, Джузы, Закладки) --- */
  function switchQaTab(idx) {
    [1, 2, 3].forEach(n => {
      const tb = document.getElementById("qa-t-" + n);
      const lst = document.getElementById("qa-list-" + n);
      if (tb) {
        tb.style.borderBottomColor = n === idx ? "#eab308" : "transparent";
        tb.style.color = n === idx ? "#eab308" : "#9ca3af";
      }
      if (lst) lst.style.display = n === idx ? "flex" : "none";
    });
    if (idx === 3) renderBookmarksDirectory();
  }
  function toggleQaSearch() {
    const box = document.getElementById("qa-search-box");
    const inp = document.getElementById("qa-search-in");
    if (!box) return;
    const show = box.style.display === "none";
    box.style.display = show ? "block" : "none";
    if (show && inp) {
      inp.value = "";
      inp.focus();
      filterQaList();
    }
  }
  function filterQaList() {
    const inp = document.getElementById("qa-search-in");
    const q = (inp ? inp.value : "").trim().toLowerCase();
    const list1 = document.getElementById("qa-list-1");
    if (!list1) return;
    Array.from(list1.children).forEach(row => {
      const txt = (row.dataset.search || row.textContent || "").toLowerCase();
      row.style.display = !q || txt.includes(q) ? "flex" : "none";
    });
  }
  function goQaSearchPage() {
    const inp = document.getElementById("qa-search-in");
    if (!inp) return;
    const num = parseInt(inp.value.trim(), 10);
    if (num >= 1 && num <= 604) {
      openQaReader(num);
    }
  }

  function loadSurahDirectory() {
    const list1 = document.getElementById("qa-list-1");
    if (!list1) return;
    if (surahList.length === 114) {
      renderSurahList(surahList);
      return;
    }
    list1.innerHTML = '<div style="padding:20px;text-align:center;color:#9ca3af;">Загрузка списка сур...</div>';
    fetchJsonTimeout("https://api.alquran.cloud/v1/surah", 10000)
      .then(res => {
        if (res && Array.isArray(res.data)) {
          surahList = res.data;
          renderSurahList(surahList);
        }
      })
      .catch(() => {
        surahList = SURAH_START_PAGES.map((pg, i) => ({
          number: i + 1,
          name: "سورة " + (i + 1),
          englishName: "Surah " + (i + 1),
          numberOfAyahs: ""
        }));
        renderSurahList(surahList);
      });
  }

  function renderSurahList(list) {
    const list1 = document.getElementById("qa-list-1");
    if (!list1) return;
    list1.innerHTML = "";
    list.forEach((s, i) => {
      const pg = SURAH_START_PAGES[i] || 1;
      const row = mk("div", "display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #222;cursor:pointer;color:#fff;", list1);
      row.dataset.search = `${s.number} ${s.englishName} ${s.name} ${pg}`;
      row.onclick = () => openQaReader(pg);
      const left = mk("div", "display:flex;align-items:center;gap:10px;", row);
      mk("span", "background:#27272a;color:#eab308;font-weight:800;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;", left, String(s.number));
      const info = mk("div", "", left);
      mk("div", "font-weight:700;font-size:15px;", info, s.englishName);
      mk("div", "font-size:12px;color:#9ca3af;", info, (s.numberOfAyahs ? s.numberOfAyahs + " аятов · " : "") + "Стр. " + pg);
      mk("div", "font-size:18px;font-weight:700;color:#eab308;", row, s.name);
    });
  }

  function renderJuzDirectory() {
    const list2 = document.getElementById("qa-list-2");
    if (!list2) return;
    list2.innerHTML = "";
    JUZ_PAGES.forEach((pg, i) => {
      const row = mk("div", "display:flex;justify-content:space-between;align-items:center;padding:14px;border-bottom:1px solid #222;cursor:pointer;color:#fff;", list2);
      row.onclick = () => openQaReader(pg);
      mk("span", "font-weight:700;font-size:15px;", row, `Джуз ${i + 1}`);
      mk("span", "color:#eab308;font-weight:700;font-size:14px;", row, `Стр. ${pg} ➔`);
    });
  }

  function renderBookmarksDirectory() {
    const list3 = document.getElementById("qa-list-3");
    if (!list3) return;
    list3.innerHTML = "";
    const bms = getBookmarks();
    if (!bms.length) {
      mk("div", "padding:24px;text-align:center;color:#9ca3af;font-size:14px;", list3, "Закладок пока нет");
      return;
    }
    bms.forEach((bm, idx) => {
      const row = mk("div", "display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #222;color:#fff;", list3);
      const go = mk("div", "flex:1;cursor:pointer;", row);
      go.onclick = () => openQaReader(bm.page);
      mk("div", "font-weight:700;font-size:15px;color:#eab308;", go, bm.label || `Страница ${bm.page}`);
      mk("div", "font-size:12px;color:#9ca3af;", go, bm.date || "");
      const del = mk("button", "background:#3f1d1d;color:#fca5a5;border:none;border-radius:6px;padding:6px 10px;font-weight:700;cursor:pointer;", row, "✕");
      del.type = "button";
      del.onclick = () => {
        const arr = getBookmarks();
        arr.splice(idx, 1);
        saveBookmarks(arr);
        renderBookmarksDirectory();
      };
    });
  }

  function addQaBookmark() {
    const bms = getBookmarks();
    const sObj = surahList.find(s => s.number === curSurahNum);
    const label = (sObj ? sObj.englishName + " · " : "") + tri("Стр. ", "Page ", "صفحة ") + mushafPage;
    const filtered = bms.filter(b => b.page !== mushafPage);
    filtered.unshift({
      page: mushafPage,
      label,
      date: new Date().toLocaleDateString()
    });
    saveBookmarks(filtered);
    renderBookmarksDirectory();
    const toast = document.getElementById("qa-bm-toast");
    if (toast) {
      toast.textContent = tri("✓ Сохранено в закладки", "✓ Bookmark saved", "✓ تم حفظ العلامة");
      clearBmToastTimer();
      bmToastTimer = setTimeout(() => { toast.textContent = ""; }, 2200);
    }
  }

  /* --- Открытие и закрытие читалки --- */
  let tiltBound = false, tiltNow = "";
  function bindTilt() {
    if (tiltBound) return;
    tiltBound = true;
    window.addEventListener("deviceorientation", e => {
      if (!document.getElementById("ms-viewport") || e.gamma == null) return;
      const want = Math.abs(e.gamma) > 55 ? "landscape" : Math.abs(e.gamma) < 25 && e.beta > 40 ? "portrait" : "";
      if (!want || want === tiltNow) return;
      tiltNow = want;
      try { screen.orientation.lock(want).catch(() => { tiltNow = ""; }); } catch (err) {}
    });
  }

  function openQaReader(pg) {
    bindTilt();
    try { screen.orientation.unlock(); } catch (e) {}
    if (!document.getElementById("ms-big-css")) {
      const st = document.createElement("style");
      st.id = "ms-big-css";
      st.textContent = "#ms-back-list,#ms-zoom,#ms-tr-btn,#ms-set-btn,#qa-root button{font-size:17px!important}";
      document.head.appendChild(st);
    }
    setTimeout(() => setChrome(false), 60);
    const idx = document.getElementById("qa-index");
    const rdr = document.getElementById("qa-reader");
    if (idx) idx.style.display = "none";
    if (rdr) rdr.style.display = "flex";
    setChrome(true);
    enterFull();
    loadMushafPage(pg || mushafPage);
    setTimeout(applyLayout, 30);
  }

  function closeQaReader() {
    const au = document.getElementById("ms-audio");
    if (au) au.pause();
    stopSyncLoop();
    exitFull();
    const idx = document.getElementById("qa-index");
    const rdr = document.getElementById("qa-reader");
    if (rdr) rdr.style.display = "none";
    if (idx) idx.style.display = "flex";
    const contPg = document.getElementById("qa-cont-pg");
    if (contPg) contPg.textContent = "Стр. " + mushafPage + " ➔";
  }

  /* --- Темы оформления и настройки --- */
  function setMushafBg(themeKey) {
    if (!PAGE_THEMES[themeKey]) themeKey = "white";
    mushafBg = themeKey;
    safeSetStorage("aura_mushaf_bg", themeKey);
    const th = PAGE_THEMES[themeKey];
    const book = document.getElementById("ms-book");
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const pImg = document.getElementById("ms-page-img");
    if (book) {
      const dark = themeKey === "night";
      book.style.background = dark ? th.bg : `linear-gradient(90deg, rgba(0,0,0,.14), rgba(0,0,0,0) 17%), ${th.bg}`;
      book.style.borderRight = dark ? "0" : "9px solid #b9bcc0";
      book.style.borderImage = dark ? "none" : "repeating-linear-gradient(90deg,#8d9096 0 1px,#eee 1px 3px) 0 9 0 0";
    }
    if (head) { head.style.background = "transparent"; head.style.color = th.txt; }
    if (foot) { foot.style.background = "transparent"; foot.style.color = th.txt; }
    if (pImg) {
      pImg.style.filter = th.filter;
      pImg.style.mixBlendMode = themeKey === "night" ? "screen" : "multiply";
    }
    Object.keys(PAGE_THEMES).forEach(k => {
      const btn = document.getElementById("qa-col-" + k);
      if (btn) btn.style.borderColor = k === themeKey ? "#eab308" : "#444";
    });
    renderHighlightBoxes();
  }

  function setMushafTrEd(ed) {
    mushafTrEd = ed;
    safeSetStorage("aura_mushaf_tr", ed);
    safeSetStorage("aura_mushaf_tr_lng", getLng());
    loadMushafPage(mushafPage, true);
  }

  function saveQaAudioPrefs() {
    const recSel = document.getElementById("ms-rec");
    const modSel = document.getElementById("ms-mode");
    const au = document.getElementById("ms-audio");
    if (modSel) {
      mushafMode = modSel.value;
      safeSetStorage("aura_mushaf_mode2", mushafMode);
      paintAyah(); // режим меняется сразу, звук не прерывается
    }
    if (recSel && recSel.value !== mushafReciter) {
      const playing = au && !au.paused;
      mushafReciter = recSel.value;
      safeSetStorage("aura_mushaf_rec2", mushafReciter);
      if (pageAyahs.length) playAyahAt(curAyahIdx, playing);
    }
  }

  /* --- Загрузка страницы, текста, перевода и аудио --- */
  let autoNext = false;

  function loadMushafPage(rawPg, forceReload) {
    const pg = Math.min(604, Math.max(1, parseInt(rawPg, 10) || 1));
    mushafPage = pg;
    safeSetStorage("aura_mushaf_page", String(pg));

    const pgIn = document.getElementById("ms-pg-in");
    if (pgIn) pgIn.value = String(pg);
    const foot = document.getElementById("ms-foot");
    if (foot) foot.textContent = String(pg);

    resetMushafZoom();
    stopSyncLoop();
    const au = document.getElementById("ms-audio");
    if (au) au.pause();

    const old = document.getElementById("ms-text");
    if (old && old.dataset.pg !== String(pg)) { old.remove();  }

    const seq = ++loadSeq;
    pageAyahs = [];
    pageTrAyahs = [];
    loadPageImage(pg);

    const cacheKey = `${pg}_${mushafTrEd}`;
    if (!forceReload && pageCache[cacheKey]) {
      applyPageData(pageCache[cacheKey]);
      return;
    }

    const arUrl = `https://api.alquran.cloud/v1/page/${pg}/quran-uthmani`;
    const trUrl = `https://api.alquran.cloud/v1/page/${pg}/${mushafTrEd || "ru.kuliev"}`;

    Promise.all([
      fetchJsonTimeout(arUrl, 12000),
      fetchJsonTimeout(trUrl, 12000).catch(() => null)
    ]).then(([arRes, trRes]) => {
      if (seq !== loadSeq) return;
      const dataObj = {
        ayahs: (arRes && arRes.data && arRes.data.ayahs) ? arRes.data.ayahs : [],
        trAyahs: (trRes && trRes.data && trRes.data.ayahs) ? trRes.data.ayahs : []
      };
      cacheSetPage(cacheKey, dataObj);
      applyPageData(dataObj);
    }).catch(() => {
      if (seq !== loadSeq) return;
      pageAyahs = [];
      pageTrAyahs = [];
      renderTranslationPanel();
    });
  }

  function loadPageImage(pg) {
    const pImg = document.getElementById("ms-page-img");
    if (!pImg) return;
    const urls = getPageImgUrls(pg);
    const myImgSeq = ++imgSeq;
    let idx = 0;

    function tryNext() {
      if (myImgSeq !== imgSeq) return;
      if (idx >= urls.length) {
        const foot = document.getElementById("ms-foot");
        if (foot) foot.textContent = pg + " · " + tri("⚠️ Страница не загрузилась. Проверьте интернет.", "⚠️ Page did not load. Check your connection.", "⚠️ تعذر تحميل الصفحة. تحقق من الإنترنت.");
        return;
      }
      pImg.onload = () => {
        if (myImgSeq === imgSeq) applyLayout();
      };
      pImg.onerror = () => {
        idx++;
        tryNext();
      };
      pImg.src = urls[idx];
    }
    tryNext();
  }

  function applyPageData(dataObj) {
    pageAyahs = dataObj.ayahs || [];
    pageTrAyahs = dataObj.trAyahs || [];
    curAyahIdx = 0;

    if (pageAyahs.length) {
      const first = pageAyahs[0];
      curSurahNum = first.surah ? first.surah.number : 1;
      const head = document.getElementById("ms-head");
      if (head && first.surah) {
        const juz = first.juz || 1;
        const q = (first.hizbQuarter || 1) - 1;
        const name = getLng() === "ru" ? "Сура " + RU_SURAHS[first.surah.number - 1] : getLng() === "ar" ? first.surah.name : "Surah " + first.surah.englishName;
        const part = ["", "¼ ", "½ ", "¾ "][q % 4];
        const right = getLng() === "ru" ? `джуз ${juz}, ${part}Хизб ${Math.floor(q / 4) + 1}` : getLng() === "ar" ? `الجزء ${juz}، ${part}الحزب ${Math.floor(q / 4) + 1}` : `Juz ${juz}, ${part}Hizb ${Math.floor(q / 4) + 1}`;
        head.innerHTML = `<span>${name}</span><span>${right}</span>`;
      }
      buildPageLineMapping();
      prepareAyahAudio(0, autoNext);
      autoNext = false;
    }
    renderTranslationPanel();
    renderHighlightBoxes();
  }

  /* --- Расчет координат строк на странице (15 строк мединского мусхафа) --- */
  function buildPageLineMapping() {
    pageLinesMap = {};
    if (!pageAyahs.length) return;
    const startLine = (mushafPage === 1 || mushafPage === 2) ? 5 : 1;
    const endLine = (mushafPage === 1 || mushafPage === 2) ? 12 : 15;
    const totalLines = endLine - startLine + 1;

    const weights = pageAyahs.map(a => Math.max(10, (a.text || "").length));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);

    let accWeight = 0;
    pageAyahs.forEach((a, idx) => {
      const startFrac = accWeight / totalWeight;
      accWeight += weights[idx];
      const endFrac = accWeight / totalWeight;

      const lStart = startLine + Math.floor(startFrac * totalLines);
      const lEnd = Math.min(endLine, startLine + Math.floor((endFrac - 0.0001) * totalLines));
      const lines = [];
      for (let l = lStart; l <= Math.max(lStart, lEnd); l++) {
        lines.push(l);
      }
      pageLinesMap[idx] = lines;
    });
  }

  /* --- Страница текстом: подсветка точно по аяту --- */
  const textCache = Object.create(null);

  const textPending = Object.create(null);
  let curSeg = [], lastRow = null;

  function noMark(pg, code) {
    const foot = document.getElementById("ms-foot");
    if (foot && pg === mushafPage) foot.textContent = pg + " · " + tri("подсветка не загрузилась, код ", "highlight did not load, code ", "تعذر تحميل التظليل، الرمز ") + code;
  }

  function loadSegments(pg, rec, key) {
    fetchJsonTimeout(`https://api.quran.com/api/v4/recitations/${RECITER_IDS[rec]}/by_page/${pg}?fields=segments&per_page=50`, 12000)
      .then(r => {
        ((r && r.audio_files) || []).forEach(f => {
          const v = (textCache[key] || []).find(x => x.verse_key === f.verse_key);
          if (v) v.audio = { url: f.url, segments: f.segments || [] };
        });
        const au = document.getElementById("ms-audio");
        if (pg !== mushafPage || !au || !pageAyahs[curAyahIdx]) return;
        const at = au.currentTime, playing = !au.paused;
        setAyahSource(au, pageAyahs[curAyahIdx]);
        au.onloadedmetadata = () => { au.currentTime = at; au.onloadedmetadata = null; if (playing) au.play().catch(() => {}); };
      }).catch(() => {});
  }

  /* Ход чтения всей суры: номер аята плюс доля текущего аята */
  function surahProgress() {
    const au = document.getElementById("ms-audio"), a = pageAyahs[curAyahIdx];
    if (!au || !a || !a.surah) return;
    let bar = document.getElementById("ms-surah");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "ms-surah";
      bar.style.cssText = "padding:4px 0 8px;color:#fff;font-size:14px;text-align:center;";
      bar.innerHTML = '<div></div><div style="height:6px;background:#444;border-radius:3px"><div style="height:100%;width:0;background:#f59e0b;border-radius:3px"></div></div>';
      au.parentNode.insertBefore(bar, au);
    }
    const n = a.surah.numberOfAyahs || 1;
    const done = (a.numberInSurah - 1 + (au.duration ? au.currentTime / au.duration : 0)) / n;
    bar.firstChild.textContent = tri("Сура: аят ", "Surah: ayah ", "السورة: الآية ") + a.numberInSurah + " / " + n;
    bar.lastChild.firstChild.style.width = Math.min(100, done * 100) + "%";
  }

  function renderHighlightBoxes() {
    const wrap = document.getElementById("ms-zoom-wrap");
    if (!wrap || !pageAyahs.length) return;
    const pg = mushafPage;
    let box = document.getElementById("ms-text");
    const rec = parseInt(mushafReciter, 10) === 1 ? 1 : 0;
    const key = pg + "_" + rec;
    if (box && box.dataset.pg === String(pg)) paintAyah();
    else if (box) box.remove();
    if (textCache[key]) {
      if (!document.getElementById("ms-text")) drawPage(pg, textCache[key]);
      return;
    }
    if (textPending[key]) return;
    textPending[key] = true;
    fetchJsonTimeout(`https://api.quran.com/api/v4/verses/by_page/${pg}?words=true&mushaf=2&word_fields=code_v1,text_qpc_hafs,line_number&audio=${RECITER_IDS[rec]}&per_page=50`, 12000)
      .then(r => {
        textPending[key] = false;
        if (!r || !r.verses || !r.verses.length) return noMark(pg, 1);
        textCache[key] = r.verses;
        if (!r.verses.some(v => v.audio && v.audio.segments && v.audio.segments.length)) loadSegments(pg, rec, key);
        if (pg !== mushafPage) return;
        const au = document.getElementById("ms-audio");
        if (au && au.currentTime < 1.5 && pageAyahs[curAyahIdx]) {
          const playing = !au.paused;
          setAyahSource(au, pageAyahs[curAyahIdx]);
          if (playing) au.play().catch(() => {});
        }
        drawPage(pg, r.verses);
      }).catch(() => { textPending[key] = false; noMark(pg, 1); });
  }

  function drawPage(pg, verses) {
    const file = `/fonts/quran/hafs/v1/woff2/p${pg}.woff2`;
    const font = new FontFace("qcf" + pg, `url(https://verses.quran.foundation${file}), url(https://static.qurancdn.com${file})`);
    font.load().then(f => {
      document.fonts.add(f);
      if (pg === mushafPage) buildTextPage(pg, verses);
    }).catch(() => { if (pg === mushafPage) buildTextPage(pg, verses, true); });
  }

  /* Цветная боковая часть рамки: завитки и цветы, название в центре остаётся из страницы */
  function flower(x, y, r) {
    let petals = "";
    for (let i = 0; i < 6; i++) petals += `<circle cx='${(x + r * Math.cos(i * Math.PI / 3)).toFixed(1)}' cy='${(y + r * Math.sin(i * Math.PI / 3)).toFixed(1)}' r='${r * 0.62}'/>`;
    return `<g fill='#fff' stroke='#c2185b' stroke-width='1'>${petals}<circle cx='${x}' cy='${y}' r='${r * 0.55}' fill='#e91e63'/></g>`;
  }
  const SIDE = (() => {
    let art = "";
    for (let x = 20; x < 300; x += 52) {
      art += `<path d='M${x - 24} 50C${x - 20} 8 ${x + 22} 8 ${x + 14} 34C${x + 9} 48 ${x - 8} 36 ${x + 2} 29M${x - 24} 50C${x - 20} 92 ${x + 22} 92 ${x + 14} 66C${x + 9} 52 ${x - 8} 64 ${x + 2} 71' fill='none' stroke='#fff' stroke-width='3.5'/>`;
    }
    for (let x = 20; x < 300; x += 52) art += flower(x + 26, 50, 9) + flower(x, 19, 5) + flower(x, 81, 5);
    return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 100' preserveAspectRatio='none'><rect width='300' height='100' fill='#29b6e8'/>${art}<rect x='1' y='1' width='298' height='98' fill='none' stroke='#222' stroke-width='2'/></svg>`);
  })();

  function addFrame(box, line, num) {
    const own = +box.dataset.pg < 3;
    const f = mk("div", `position:absolute;left:${own ? 1 : 6.5}%;width:${own ? 98 : 88}%;top:${(line - 1.07) * 100 / 15}%;height:${114 / 15}%;display:flex;direction:ltr;background:#fffdf4;border:2px solid #222;box-sizing:border-box;`, box);
    f.className = "ms-frame";
    const side = () => { const i = mk("img", "flex:0 0 24%;width:24%;min-width:0;max-width:24%;height:100%;object-fit:fill;", f); i.src = SIDE; i.alt = ""; };
    const a = pageAyahs.find(x => x.surah && x.surah.number === num);
    side();
    mk("div", "flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;color:#111;font-size:0.75em;font-family:MadaniMushaf1440,serif;", f, a ? a.surah.name : "سورة " + num);
    side();
  }

  function buildTextPage(pg, verses, plain) {
    const page = document.getElementById("ms-page");
    if (!page || pg < 3 || document.getElementById("ms-text")) return;
    const box = mk("div", "position:absolute;inset:0;direction:rtl;pointer-events:none;color:transparent;overflow:hidden;", page);
    box.id = "ms-text";
    box.dataset.pg = String(pg);
    const img = document.getElementById("ms-page-img");
        const rows = {};
    let last = 0, surah = 0;
    verses.forEach(v => {
      const [su, ay] = v.verse_key.split(":").map(Number);
      surah = su;
      const ws = v.words || [];
      if (ay === 1 && ws.length) {
        const first = ws[0].line_number, gap = first - last - 1, bism = su !== 1 && su !== 9;
        if (gap >= 2) addFrame(box, first - (bism ? 2 : 1), su);
        else if (gap === 1 && (!bism || last > 0)) addFrame(box, first - 1, su);
      }
      if (ws.length) last = ws[ws.length - 1].line_number;
      const parts = v.verse_key.split(":").map(Number);
      const idx = pageAyahs.findIndex(a => a.surah && a.surah.number === parts[0] && a.numberInSurah === parts[1]);
      (v.words || []).forEach(w => {
        const n = w.line_number;
        if (!rows[n]) rows[n] = mk("div", `position:absolute;left:${pg < 3 ? 1 : 7.8}%;width:${pg < 3 ? 98 : 85.2}%;top:${(n - 1) * 100 / 15}%;height:${100 / 15}%;display:flex;justify-content:space-between;white-space:nowrap;overflow:hidden;font-family:${plain ? "serif" : "qcf" + pg};`, box);
        const el = mk("span", "height:100%;flex-grow:1;text-align:center;font-family:inherit;", rows[n], (plain ? w.text_qpc_hafs : w.code_v1) || w.text);
        el.dataset.pos = String(w.position);
        if (w.char_type_name === "end") el.dataset.end = "1";
        el.dataset.ayah = String(idx);
      });
    });
    if (pg > 2 && last > 0 && last < 15 && surah < 114) addFrame(box, last + 1, surah + 1); // следующая сура начинается внизу
    fitTextPage();
    paintAyah();
  }

  function fitTextPage() {
    const box = document.getElementById("ms-text");
    if (!box || !box.clientWidth) return;
    box.style.fontSize = "20px";
    let w = 0;
    Array.from(box.querySelectorAll(":scope > div:not(.ms-frame)")).forEach(r => {
      w = Math.max(w, Array.from(r.children).reduce((n, c) => { c.style.flexGrow = "0"; const x = c.offsetWidth; c.style.flexGrow = +box.dataset.pg < 3 ? "0" : "1"; return n + x; }, 0));
    });
    if (w) box.style.fontSize = 20 * box.clientWidth * (+box.dataset.pg < 3 ? 0.96 : 0.852) / w + "px";
  }

  function paintAyah() {
    const box = document.getElementById("ms-text");
    if (!box) return;
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    wordBoxes = Array.from(box.querySelectorAll(`span[data-ayah="${curAyahIdx}"]`));
    box.querySelectorAll("span[data-ayah]").forEach(el => {
      el.style.background = el.dataset.ayah === String(curAyahIdx) && !el.dataset.end ? th.hl : "transparent";
    });
    wordEl = null;
    if (isWide() && wordBoxes[0]) wordBoxes[0].scrollIntoView({ block: "center" });
  }

  const isWide = () => window.innerWidth > window.innerHeight;

  /* Полоса на строке, которую сейчас читает чтец (в пределах аята) */
  function followHighlight(ms) {
    if (mushafMode === "1" || !curSeg.length || !wordBoxes.length) return;
    let pos = 0;
    curSeg.forEach(g => { if (ms >= g[g.length - 2]) pos = g[g.length - 3]; });
    const word = wordBoxes.find(el => el.dataset.pos === String(pos)) || wordBoxes[0];
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    wordBoxes.forEach(el => { el.style.background = el.parentNode === word.parentNode && !el.dataset.end ? th.hl : "transparent"; });
    if (isWide() && word.parentNode !== lastRow) word.scrollIntoView({ block: "center" });
    lastRow = word.parentNode;
  }

  /* --- Аудиоплеер и синхронизация --- */
  function ayahSource(ayah) {
    const rec = parseInt(mushafReciter, 10) === 1 ? 1 : 0;
    const sNum = ayah.surah ? ayah.surah.number : curSurahNum;
    const file = String(sNum).padStart(3, "0") + String(ayah.numberInSurah).padStart(3, "0") + ".mp3";
    const backup = "https://everyayah.com/data/" + (rec ? "Alafasy_128kbps/" : "Abdul_Basit_Mujawwad_128kbps/") + file;
    const verse = (textCache[mushafPage + "_" + rec] || []).find(v => v.verse_key === sNum + ":" + ayah.numberInSurah);
    const au = verse && verse.audio;
    if (!au || !au.url) return { url: backup, backup, seg: [] };
    const url = /^https?:/.test(au.url) ? au.url : au.url.startsWith("//") ? "https:" + au.url : "https://verses.quran.foundation/" + au.url;
    return { url, backup, seg: au.segments || [] };
  }

  function setAyahSource(au, ayah) {
    const src = ayahSource(ayah);
    curSeg = src.seg;
    au.src = src.url;
    return src;
  }

  function prepareAyahAudio(idx, autoPlay) {
    if (!pageAyahs[idx]) return;
    curAyahIdx = idx;
    const ayah = pageAyahs[idx];
    const au = document.getElementById("ms-audio");
    const np = document.getElementById("qa-now-playing");
    const npTr = document.getElementById("qa-np-tr");

    renderHighlightBoxes();

    const trItem = pageTrAyahs[idx];
    if (np && npTr) {
      if (trItem && trItem.text) {
        np.style.display = "block";
        npTr.textContent = `(${ayah.surah ? ayah.surah.number : curSurahNum}:${ayah.numberInSurah}) ${trItem.text}`;
      } else {
        np.style.display = "none";
      }
    }

    if (!au) return;
    let wantPlay = !!autoPlay, triedBackup = false, source = null;
    au.onerror = () => {
      if (!triedBackup && source.url !== source.backup) {
        triedBackup = true;
        curSeg = []; // у запасной записи другие тайминги
        au.src = source.backup;
        if (wantPlay) au.play().catch(() => {});
      } else if (npTr && np) {
        np.style.display = "block";
        npTr.textContent = tri("⚠️ Звук не загрузился. Проверьте интернет или VPN.", "⚠️ Audio did not load. Check your connection or VPN.", "⚠️ تعذر تحميل الصوت. تحقق من الإنترنت.");
      }
    };
    source = setAyahSource(au, ayah);
    surahProgress();
    au.onended = () => {
      if (curAyahIdx + 1 < pageAyahs.length) {
        playAyahAt(curAyahIdx + 1, true);
      } else if (mushafPage < 604) {
        autoNext = true;
        loadMushafPage(mushafPage + 1);
      } else {
        stopSyncLoop();
      }
    };
    au.onplay = () => { wantPlay = true; startSyncLoop(); };
    au.onpause = () => stopSyncLoop();

    if (autoPlay) {
      au.play().catch(() => {});
    }
  }

  function playAyahAt(idx, autoPlay) {
    prepareAyahAudio(idx, autoPlay);
  }

  function startSyncLoop() {
    stopSyncLoop();
    function tick() {
      const au = document.getElementById("ms-audio");
      if (au && !au.paused && au.duration > 0) {
        followHighlight(au.currentTime * 1000);
        surahProgress();
      }
      hlRaf = requestAnimationFrame(tick);
    }
    hlRaf = requestAnimationFrame(tick);
  }

  function stopSyncLoop() {
    if (hlRaf) {
      cancelAnimationFrame(hlRaf);
      hlRaf = 0;
    }
  }

  function renderTranslationPanel() {
    const panel = document.getElementById("qa-trans-panel");
    if (!panel) return;
    panel.innerHTML = "";
    if (!pageAyahs.length) {
      mk("div", "color:#9ca3af;font-size:14px;", panel, tri("Перевод недоступен для этой страницы.", "Translation is not available for this page.", "الترجمة غير متوفرة لهذه الصفحة."));
      return;
    }
    pageAyahs.forEach((a, idx) => {
      const tr = pageTrAyahs[idx];
      const item = mk("div", "padding:8px 4px;border-bottom:1px solid #1e293b;cursor:pointer;", panel);
      item.onclick = () => playAyahAt(idx, true);
      mk("div", "color:#eab308;font-size:13px;font-weight:700;margin-bottom:2px;", item, `${a.surah ? a.surah.englishName : ""} ${a.numberInSurah}`);
      mk("div", "color:#f1f5f9;font-size:14px;line-height:1.45;", item, tr ? tr.text : a.text);
    });
  }

  /* --- Жесты: тап по экрану, свайп страниц, пинч-зум --- */
  function turnTo(x, smooth) {
    const zw = document.getElementById("ms-zoom-wrap");
    const page = document.getElementById("ms-page");
    if (!zw || !page) return;
    let peek = document.getElementById("ms-peek");
    const n = mushafPage + (x > 0 ? 1 : -1);
    if (x && n >= 1 && n <= 604 && (!peek || peek.dataset.pg !== String(n))) {
      if (peek) peek.remove();
      peek = mk("div", "position:absolute;overflow:hidden;pointer-events:none;", zw.parentNode);
      peek.id = "ms-peek";
      peek.dataset.pg = String(n);
      peek.dataset.side = x > 0 ? "-1" : "1";
      Object.assign(peek.style, { left: "0", top: "0", width: "100%", height: "100%", background: (PAGE_THEMES[mushafBg] || PAGE_THEMES.white).bg });
      const im = mk("img", "position:absolute;object-fit:fill;", peek);
      Object.assign(im.style, { left: page.style.left, top: page.style.top, width: page.style.width, height: page.style.height, filter: mushafBg === "night" ? "invert(1)" : "none" });
      im.src = getPageImgUrls(n)[0];
    }
    const t = smooth ? "transform .25s ease-out" : "none";
    zw.style.transition = t;
    zw.style.transform = `translate3d(${x}px,0,0) scale(1)`;
    if (peek) {
      peek.style.transition = t;
      peek.style.transform = `translate3d(${x + Number(peek.dataset.side) * zw.clientWidth}px,0,0)`;
      if (!x) setTimeout(() => peek.remove(), 260);
    }
  }

  function setupReaderEvents() {
    const vp = document.getElementById("ms-viewport");
    if (!vp) return;

    let tapTimer = 0;

    vp.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        isPinching = true;
        isDragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        startDist = Math.hypot(dx, dy);
        startScale = zoomScale;
      } else if (e.touches.length === 1) {
        isPinching = false;
        isDragging = true;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        lastPanX = panX;
        lastPanY = panY;
      }
    }, { passive: true });

    vp.addEventListener("touchmove", (e) => {
      if (isPinching && e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (startDist > 0) {
          zoomScale = Math.min(3.5, Math.max(1, startScale * (dist / startDist)));
          if (zoomScale === 1) { panX = 0; panY = 0; }
          applyTransform();
        }
      } else if (isDragging && e.touches.length === 1 && zoomScale <= 1.05) {
        const mx = e.touches[0].clientX - touchStartX;
        if (Math.abs(mx) > Math.abs(e.touches[0].clientY - touchStartY)) turnTo(mx, false);
      } else if (isDragging && e.touches.length === 1 && zoomScale > 1.05) {
        panX = lastPanX + (e.touches[0].clientX - touchStartX);
        panY = lastPanY + (e.touches[0].clientY - touchStartY);
        applyTransform();
      }
    }, { passive: true });

    vp.addEventListener("touchend", (e) => {
      if (isPinching) {
        if (e.touches.length < 2) isPinching = false;
        return;
      }
      if (!isDragging) return;
      isDragging = false;

      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;

      if (zoomScale <= 1.05 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        const next = mushafPage + (dx > 0 ? 1 : -1);
        if (next >= 1 && next <= 604) {
          turnTo(dx > 0 ? vp.clientWidth : -vp.clientWidth, true);
          setTimeout(() => {
            loadMushafPage(next);
            const zw = document.getElementById("ms-zoom-wrap");
            zw.style.transition = "none";
            zw.style.transform = "translate3d(0,0,0) scale(1)";
            const peek = document.getElementById("ms-peek");
            if (peek) setTimeout(() => peek.remove(), 250);
          }, 260);
          return;
        }
      }
      if (zoomScale <= 1.05) turnTo(0, true);

      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        if (tapTimer) {
          clearTimeout(tapTimer);
          tapTimer = 0;
          if (zoomScale > 1.1) {
            resetMushafZoom();
          } else {
            zoomScale = 2.0;
            applyTransform();
          }
        } else {
          tapTimer = setTimeout(() => {
            tapTimer = 0;
            setChrome(!chromeOn);
          }, 230);
        }
      }
    }, { passive: true });
  }
})();
