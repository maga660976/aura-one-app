/* AURA ONE — Fullscreen Quran Android Clone */
(function () {
  "use strict";

  let mushafPage = Math.min(604, Math.max(1, parseInt(localStorage.getItem("aura_mushaf_page") || "1", 10)));
  let mushafBg = localStorage.getItem("aura_mushaf_bg") || "white";
  let mushafReciter = localStorage.getItem("aura_mushaf_rec") || "0";
  let mushafMode = localStorage.getItem("aura_mushaf_mode") || "1";
  let mushafTrEd = localStorage.getItem("aura_mushaf_tr") || "";
  let surahList = [];
  let pageAyahs = [];
  let pageTrAyahs = [];
  let pageLinesMap = {};
  let curAyahIdx = 0;
  let curSurahNum = 1;
  let zoomScale = 1, panX = 0, panY = 0, startDist = 0, startScale = 1;
  let touchStartX = 0, touchStartY = 0, lastPanX = 0, lastPanY = 0, isPinching = false;
  const pageCache = {};

  const PAGE_THEMES = {
    white: { bg: "#ffffff", bar: "#f1f5f9", txt: "#0f172a", filter: "contrast(1.06)", hl: "rgba(56, 189, 248, 0.28)" },
    cream: { bg: "#fcf6e6", bar: "#f3e8ce", txt: "#451a03", filter: "sepia(0.18) contrast(1.04)", hl: "rgba(245, 158, 11, 0.28)" },
    gray:  { bg: "#e2e8f0", bar: "#cbd5e1", txt: "#0f172a", filter: "brightness(0.92) contrast(1.08)", hl: "rgba(14, 165, 233, 0.30)" },
    night: { bg: "#090d16", bar: "#121826", txt: "#e2e8f0", filter: "invert(0.94) hue-rotate(180deg) contrast(1.08)", hl: "rgba(234, 179, 8, 0.28)" }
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
    try { const p = JSON.parse(localStorage.getItem("aura_qa_bms") || "[]"); return Array.isArray(p) ? p : []; } catch (e) { return []; }
  }

  function saveBookmarks(arr) { localStorage.setItem("aura_qa_bms", JSON.stringify(arr)); }

  function mk(tag, css, parent, text) {
    const el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (text !== undefined) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }
    window.closeFullscreenQuran = function() {
    const au = document.getElementById("ms-audio");
    if (au) au.pause();
    const root = document.getElementById("qa-root");
    if (root) root.remove();
    const backBtn = document.getElementById("back-txt");
    if (backBtn) backBtn.click();
  };

  window.initMushafUI = function() {
    const oldRoot = document.getElementById("qa-root");
    if (oldRoot) oldRoot.remove();
    const lng = getLng();
    if (!mushafTrEd) {
      mushafTrEd = lng === "ru" ? "ru.kuliev" : (lng === "ar" ? "ar.muyassar" : "en.sahih");
    }

    const L = {
      en: {
        title: "Quran", exit: "✕ Exit", tabS: "SURAH", tabJ: "JUZ", tabB: "BOOKMARKS",
        cont: "Continue Reading", pg: "Page", searchPh: "Search Surah or Page (1-604)...",
        backList: "← Surahs", settings: "⚙️ Settings", trans: "📖 Translation",
        rec: ["Mishary Alafasy", "Abdul Basit (Mujawwad)", "Maher Al Muaiqly", "Al-Husary"],
        modes: ["✨ Ayah by Ayah (Highlight)", "🎵 Full Surah"],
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
        modes: ["✨ По аятам (подсветка)", "🎵 Сура целиком"],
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
        modes: ["✨ آية بآية (تظليل)", "🎵 السورة كاملة"],
        trEds: [["ar.muyassar", "التفسير الميسر (AR)"], ["ru.kuliev", "الترجمة الروسية (RU)"], ["en.sahih", "الترجمة الإنجليزية (EN)"]],
        bgLbl: "لون خلفية الصفحة:",
        colors: [["white", "⚪ أبيض"], ["cream", "🟡 كريمي"], ["gray", "🔘 رمادي"], ["night", "🌙 ليلي"]],
        addBm: "🔖 حفظ علامة", zoomReset: "🔍 100%"
      }
    }[lng];

    const root = mk("div", "position:fixed;inset:0;z-index:9999;background:#121212;display:flex;flex-direction:column;overflow:hidden;", document.body);
    root.id = "qa-root";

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
    sIn.oninput = () => filterQaList();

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
    mk("span", "color:#eab308;font-size:15px;font-weight:800;", contBar, L.pg + " " + mushafPage + " ➔");

    [1, 2, 3].forEach(n => {
      const lst = mk("div", (n === 1 ? "display:flex;" : "display:none;") + "flex:1;overflow-y:auto;flex-direction:column;", idxScreen);
      lst.id = "qa-list-" + n;
    });

    const rdr = mk("div", "display:none;flex-direction:column;height:100%;", root);
    rdr.id = "qa-reader";

    const rTop = mk("div", "background:#1f1f1f;padding:6px 8px;display:flex;justify-content:space-between;align-items:center;gap:4px;z-index:20;", rdr);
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
      const cb = mk("button", "flex:1;padding:8px 2px;border-radius:8px;border:1px solid #444;background:#27272a;color:#fff;font-size:13px !important;font-weight:700;white-space:nowrap;cursor:pointer;", colRow, c.at(1));
      cb.id = "qa-col-" + c.at(0);
      cb.type = "button";
      cb.onclick = () => setMushafBg(c.at(0));
    });

    const trSel = mk("select", "width:100%;padding:8px;margin-bottom:8px;border-radius:8px;background:#27272a;color:#38bdf8;border:1px solid #444;font-size:14px !important;font-weight:700;", setPanel);
    trSel.id = "ms-tr-ed";
    L.trEds.forEach(it => {
      const o = mk("option", "", trSel, it.at(1));
      o.value = it.at(0);
      if (mushafTrEd === it.at(0)) o.selected = true;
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
    const head = mk("div", "display:flex;justify-content:space-between;padding:6px 12px;font-size:14px;font-weight:700;z-index:5;", book);
    head.id = "ms-head";

    const vp = mk("div", "flex:1;overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center;touch-action:none;", book);
    vp.id = "ms-viewport";
    const zw = mk("div", "width:100%;transform-origin:center center;transition:transform 0.05s linear;position:relative;", vp);
    zw.id = "ms-zoom-wrap";
    const pImg = mk("img", "width:100%;height:auto;max-height:calc(100vh - 150px);object-fit:contain;display:block;pointer-events:none;", zw);
    pImg.id = "ms-page-img";
    pImg.alt = "Quran Page";
    const hl = mk("div", "position:absolute;inset:0;pointer-events:none;", zw);
    hl.id = "ms-hl-layer";

    const foot = mk("div", "text-align:center;padding:5px;font-size:15px;font-weight:800;z-index:5;", book);
    foot.id = "ms-foot";

    const np = mk("div", "background:#0f172a;padding:8px 12px;border-top:1px solid #334155;display:none;z-index:10;", rdr);
    np.id = "qa-now-playing";
    const npTr = mk("div", "font-size:15px;color:#e2e8f0;line-height:1.4;max-height:66px;overflow-y:auto;", np);
    npTr.id = "qa-np-tr";

    const bot = mk("div", "background:#1f1f1f;padding:6px 8px;z-index:10;", rdr);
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

    setupReaderEvents();
    loadSurahDirectory();
    renderJuzDirectory();
    renderBookmarksDirectory();
  };
    function applyZoomTransform() {
    const zw = document.getElementById("ms-zoom-wrap");
    if (!zw) return;
    zw.style.transform = "translate(" + panX + "px, " + panY + "px) scale(" + zoomScale + ")";
  }

  window.resetMushafZoom = function() {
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
      au.onplay = () => highlightCurrentAyah(curAyahIdx);
      au.onended = () => {
        if (mushafMode === "1") {
          if (curAyahIdx + 1 < pageAyahs.length) playMushafAyah(curAyahIdx + 1, true);
          else if (mushafPage < 604) loadMushafPage(mushafPage + 1, true);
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

  window.setMushafTrEd = function(ed) {
    mushafTrEd = ed;
    localStorage.setItem("aura_mushaf_tr", ed);
    loadMushafPage(mushafPage, false);
  };

  function applyMushafBgStyles() {
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    const book = document.getElementById("ms-book");
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const img = document.getElementById("ms-page-img");

    if (book) book.style.background = th.bg;
    if (head) { head.style.background = th.bar; head.style.color = th.txt; }
    if (foot) { foot.style.background = th.bar; foot.style.color = th.txt; }
    if (img) img.style.filter = th.filter;

    Object.keys(PAGE_THEMES).forEach(k => {
      const b = document.getElementById("qa-col-" + k);
      if (b) b.style.borderColor = (k === mushafBg) ? "#38bdf8" : "#444";
    });
  }

  function highlightCurrentAyah(idx) {
    const th = PAGE_THEMES[mushafBg] || PAGE_THEMES.white;
    const hlLayer = document.getElementById("ms-hl-layer");
    const a = pageAyahs.at(idx);
    const t = pageTrAyahs.at(idx);

    if (hlLayer) {
      hlLayer.innerHTML = "";
      if (a) {
        const vKey = a.surah.number + ":" + a.numberInSurah;
        const lines = pageLinesMap[vKey] || [];
        lines.forEach(ln => {
          const topPct = (3.4 + (ln - 1) * 6.18).toFixed(2);
          const bar = document.createElement("div");
          bar.style.cssText = "position:absolute;left:4%;width:92%;top:" + topPct + "%;height:6.0%;background:" + th.hl + ";border-radius:4px;";
          hlLayer.appendChild(bar);
        });
      }
    }

    for (let i = 0; i < pageAyahs.length; i++) {
      const row = document.getElementById("ms-tr-row-" + i);
      if (row) row.style.background = (i === idx) ? "rgba(56, 189, 248, 0.22)" : "transparent";
    }

    const npBox = document.getElementById("qa-now-playing");
    const npTr = document.getElementById("qa-np-tr");
    if (npBox && a && t) {
      npBox.style.display = "block";
      if (npTr) npTr.innerHTML = "<span style='color:#38bdf8;font-weight:700;'>(" + a.surah.number + ":" + a.numberInSurah + ")</span> " + t.text;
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
    if (el) el.style.display = (el.style.display === "none") ? "block" : "none";
  };

  window.switchQaTab = function(tab) {
    for (let i = 1; i <= 3; i++) {
      const btn = document.getElementById("qa-t-" + i);
      const list = document.getElementById("qa-list-" + i);
      if (btn) { btn.style.borderBottomColor = (i === tab) ? "#eab308" : "transparent"; btn.style.color = (i === tab) ? "#eab308" : "#9ca3af"; }
      if (list) list.style.display = (i === tab) ? "flex" : "none";
    }
    if (tab === 3) renderBookmarksDirectory();
  };

  window.openQaReader = function(pg) {
    const idx = document.getElementById("qa-index");
    const rdr = document.getElementById("qa-reader");
    if (idx) idx.style.display = "none";
    if (rdr) rdr.style.display = "flex";
    loadMushafPage(pg || mushafPage, false);
  };

  window.closeQaReader = function() {
    const au = document.getElementById("ms-audio");
    if (au) au.pause();
    resetMushafZoom();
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
      const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/surah").then(r => r.json());
      if (d && d.data) { surahList = d.data; renderSurahDirectory(""); }
    } catch (e) {
      box.innerHTML = "";
      mk("div", "padding:20px;text-align:center;color:#f59e0b;", box, "Network error");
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
    box.innerHTML = "";
    const lng = getLng();
    const mec = lng === "ru" ? "Мекка" : (lng === "ar" ? "مكية" : "Meccan");
    const med = lng === "ru" ? "Медина" : (lng === "ar" ? "مدنية" : "Medinan");
    const ayW = lng === "ru" ? "аятов" : (lng === "ar" ? "آيات" : "verses");
    const juzW = lng === "ru" ? "джуз" : (lng === "ar" ? "الجزء" : "Juz");
    let lastJuz = 0;

    surahList.forEach(s => {
      const pg = SURAH_START_PAGES.at(s.number - 1) || 1;
      const match = !q || String(s.number) === q || s.englishName.toLowerCase().indexOf(q) !== -1 || s.name.indexOf(q) !== -1;
      if (!match) return;
      let juzNum = 1;
      for (let j = 0; j < JUZ_PAGES.length; j++) { if (pg >= JUZ_PAGES.at(j)) juzNum = j + 1; }
      if (!q && juzNum !== lastJuz) {
        lastJuz = juzNum;
        const jBar = mk("div", "background:#262626;padding:7px 14px;display:flex;justify-content:space-between;color:#9ca3af;font-size:13px;font-weight:700;", box);
        mk("span", "", jBar, juzW + " " + juzNum);
        mk("span", "", jBar, String(JUZ_PAGES.at(juzNum - 1)));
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
    if (!img) return;
    const urls = getPageImgUrls(pg);
    let i = 0;
    const next = () => { if (i < urls.length) img.src = urls.at(i++); };
    img.onerror = next;
    img.onload = () => { if (img.naturalWidth < 100) next(); };
    next();
  }

  window.loadMushafPage = async function(p, autoPlay) {
    const pg = Math.min(604, Math.max(1, parseInt(p, 10) || 1));
    mushafPage = pg;
    curAyahIdx = 0;
    resetMushafZoom();
    localStorage.setItem("aura_mushaf_page", String(pg));

    const pgIn = document.getElementById("ms-pg-in");
    if (pgIn) pgIn.value = pg;
    loadPageImage(pg);

    const key = pg + "_" + mushafTrEd;
    if (pageCache[key]) {
      pageAyahs = pageCache[key].ar;
      pageTrAyahs = pageCache[key].tr;
      pageLinesMap = pageCache[key].lines || {};
      renderReaderHeaderAndTrans();
      updateMushafAudio(autoPlay);
      return;
    }

    try {
      const api1 = "https://" + ["api", "alquran", "cloud"].join(".");
      const api2 = "https://" + ["api", "quran", "com"].join(".");
      const [arRes, trRes, qdcRes] = await Promise.all([
        fetch(api1 + "/v1/page/" + pg + "/quran-uthmani").then(r => r.json()),
        fetch(api1 + "/v1/page/" + pg + "/" + mushafTrEd).then(r => r.json()),
        fetch(api2 + "/api/v4/verses/by_page/" + pg + "?words=true&word_fields=line_number&per_page=50").then(r => r.json()).catch(() => null)
      ]);
      const linesMap = {};
      if (qdcRes && qdcRes.verses) {
        qdcRes.verses.forEach(v => {
          const set = new Set();
          (v.words || []).forEach(w => { if (w.line_number) set.add(w.line_number); });
          linesMap[v.verse_key] = Array.from(set);
        });
      }
      if (arRes && arRes.data) {
        pageAyahs = arRes.data.ayahs || [];
        pageTrAyahs = (trRes && trRes.data) ? trRes.data.ayahs : [];
        pageLinesMap = linesMap;
        pageCache[key] = { ar: pageAyahs, tr: pageTrAyahs, lines: linesMap };
        renderReaderHeaderAndTrans();
        updateMushafAudio(autoPlay);
      }
    } catch (e) {}
  };

  function renderReaderHeaderAndTrans() {
    const head = document.getElementById("ms-head");
    const foot = document.getElementById("ms-foot");
    const trPanel = document.getElementById("qa-trans-panel");
    const lng = getLng();
    const first = pageAyahs.at(0);

    if (first) curSurahNum = first.surah.number;
    const sObj = surahList.at(curSurahNum - 1);
    const sLabel = sObj ? (lng === "ar" ? sObj.name : sObj.englishName) : (first ? first.surah.name : "");
    const jNum = first ? first.juz : 1;
    const hNum = first ? Math.ceil(first.hizbQuarter / 4) : 1;
    const jLabel = lng === "ru" ? ("джуз " + jNum + ", Хизб " + hNum) : (lng === "ar" ? ("الجزء " + jNum + "، الحزب " + hNum) : ("Juz " + jNum + ", Hizb " + hNum));

    if (head) {
      head.innerHTML = "";
      mk("span", "", head, sLabel);
      mk("span", "", head, jLabel);
    }
    if (foot) foot.textContent = String(mushafPage);

    if (trPanel) {
      trPanel.innerHTML = "";
      pageAyahs.forEach((a, idx) => {
        const t = pageTrAyahs.at(idx);
        const row = mk("div", "padding:8px 6px;border-bottom:1px solid #1f2937;cursor:pointer;border-radius:6px;", trPanel);
        row.id = "ms-tr-row-" + idx;
        row.onclick = () => playMushafAyah(idx, true);
        mk("div", "color:#eab308;font-family:'Amiri Quran',serif;font-size:20px;direction:rtl;text-align:right;", row, a.text);
        mk("div", "color:#e5e7eb;font-size:15px;margin-top:4px;", row, "(" + a.surah.number + ":" + a.numberInSurah + ") " + (t ? t.text : ""));
      });
    }
    highlightCurrentAyah(curAyahIdx);
  }

  window.updateMushafAudio = function(autoPlay) {
    if (mushafMode === "1") { playMushafAyah(curAyahIdx, autoPlay); return; }
    const pad = String(curSurahNum).padStart(3, "0");
    const urls = [
      "https://" + ["server8", "mp3quran", "net"].join(".") + "/afs/" + pad + ".mp3",
      "https://" + ["server7", "mp3quran", "net"].join(".") + "/basit/Almusshaf-Al-Mojawwad/" + pad + ".mp3",
      "https://" + ["server12", "mp3quran", "net"].join(".") + "/maher/" + pad + ".mp3",
      "https://" + ["server13", "mp3quran", "net"].join(".") + "/husr/" + pad + ".mp3"
    ];
    const au = document.getElementById("ms-audio");
    if (au) { au.src = urls.at(Number(mushafReciter)) || urls.at(0); if (autoPlay) au.play().catch(() => {}); }
  };

  window.playMushafAyah = function(idx, autoStart) {
    const ay = pageAyahs.at(idx);
    if (!ay) return;
    curAyahIdx = idx;
    mushafMode = "1";
    const mEl = document.getElementById("ms-mode");
    if (mEl) mEl.value = "1";
    highlightCurrentAyah(idx);

    const slugs = ["ar.alafasy", "ar.abdulbasitmurattal", "ar.mahermuaiqly", "ar.husary"];
    const au = document.getElementById("ms-audio");
    if (au) {
      au.src = "https://" + ["cdn", "islamic", "network"].join(".") + "/quran/audio/128/" + (slugs.at(Number(mushafReciter)) || slugs.at(0)) + "/" + ay.number + ".mp3";
      if (autoStart) au.play().catch(() => {});
    }
  };
})();
