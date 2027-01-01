/* AURA ONE — Core App Shell */
(function () {
  "use strict";

  const STORAGE_LANG = "aura_lang_v1";
  const STORAGE_GEMS = "aura_gems";
  const MAX_GEMS = 9999999;

  const UI_TEXT = {
    en: { sub: "All essential tools for life, business & AI", back: "← Back", noGems: "Not enough 💎! Tap 💎 at the top.", modErr: "Module unavailable." },
    ru: { sub: "Все главные инструменты для жизни, бизнеса и ИИ", back: "← Назад", noGems: "Недостаточно 💎! Нажмите на 💎 сверху.", modErr: "Модуль временно недоступен." },
    ar: { sub: "جميع الأدوات الأساسية للحياة والأعمال والذكاء", back: "رجوع →", noGems: "رصيد 💎 غير كافٍ! اضغط على 💎 في الأعلى.", modErr: "الوحدة غير متوفرة حالياً." }
  };

  const CALC_SVG = "<svg width='30' height='30' viewBox='0 0 24 24' fill='none' stroke='#38bdf8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='4' y='2' width='16' height='20' rx='3' fill='#0f172a'/><rect x='7' y='5' width='10' height='4' rx='1' fill='#38bdf8' stroke='none'/><circle cx='8.5' cy='13' r='1' fill='#f8fafc' stroke='none'/><circle cx='12' cy='13' r='1' fill='#f8fafc' stroke='none'/><circle cx='15.5' cy='13' r='1' fill='#f59e0b' stroke='none'/><circle cx='8.5' cy='17' r='1' fill='#f8fafc' stroke='none'/><circle cx='12' cy='17' r='1' fill='#f8fafc' stroke='none'/><circle cx='15.5' cy='17' r='1' fill='#22c55e' stroke='none'/></svg>";

  const MODULES = [
    { id: "ai", ic: "🤖", t: { en: "AI Studio", ru: "ИИ-Студия", ar: "استوديو الذكاء" }, d: { en: "Chat, Images, Voice", ru: "Чат, картинки, голос", ar: "دردشة، صور، صوت" } },
    { id: "qibla", ic: "🕌", t: { en: "Islamic Center", ru: "Исламский Центр", ar: "المركز الإسلامي" }, d: { en: "Prayer, Qibla, Quran, Cards", ru: "Намаз, Кибла, Коран, Открытки", ar: "صلاة، قبلة، قرآن، بطاقات" } },
    { id: "finance", ic: CALC_SVG, t: { en: "Finance & Calc", ru: "Финансы и Калькулятор", ar: "المالية والحاسبة" }, d: { en: "8 Tools & Engineering Calc", ru: "8 расчётов, валюты, инженерный", ar: "8 حاسبات وعملات وعلمية" } },
    { id: "biz", ic: "💼", t: { en: "Business & Ads", ru: "Бизнес и Реклама", ar: "الأعمال والتسويق" }, d: { en: "Plans, Ads, ROI, Names", ru: "Бизнес-план, ROI, слоганы", ar: "خطط، إعلانات، أرباح" } },
    { id: "build", ic: "🏗️", t: { en: "Construction", ru: "Строительство", ar: "البناء" }, d: { en: "Area, Paint, Concrete", ru: "Площадь, краска, бетон", ar: "مساحة، طلاء، خرسانة" } },
    { id: "scan", ic: "📄", t: { en: "Translator & OCR", ru: "Перевод и Сканер", ar: "الترجمة والمسح" }, d: { en: "8 Languages, Photo, Docs", ru: "8 языков, фото, документы", ar: "8 لغات، صور، عقود" } },
    { id: "fit", ic: "💪", t: { en: "Fitness & Health", ru: "Фитнес и Здоровье", ar: "اللياقة والصحة" }, d: { en: "Body mass index (BMI), calories, water", ru: "Индекс массы тела (ИМТ), калории, вода", ar: "الوزن، السعرات، الماء" } },
    { id: "edu", ic: "🎓", t: { en: "Study & Languages", ru: "Учёба и Языки", ar: "الدراسة واللغات" }, d: { en: "AI Tutor, Phrasebook, Math", ru: "ИИ-репетитор, словарь, счёт", ar: "معلم ذكي، محادثة، رياضيات" } },
    { id: "food", ic: "🍽️", t: { en: "Food & Kitchen", ru: "Еда и Кухня", ar: "الطعام والمطبخ" }, d: { en: "Recipes, Halal, Macros", ru: "Рецепты, халяль, КБЖУ", ar: "وصفات، حلال، سعرات" } },
    { id: "auto", ic: "🚗", t: { en: "Auto Helper", ru: "Авто-Помощник", ar: "مساعد السيارات" }, d: { en: "OBD Codes, Fuel, Check", ru: "Ошибки OBD, топливо, осмотр", ar: "أكواد، وقود، فحص" } },
    { id: "club", ic: "🤝", t: { en: "Family Club", ru: "Семейный Клуб", ar: "نادي الأسرة" }, d: { en: "Respectful Profiles", ru: "Серьёзные знакомства", ar: "تعارف جاد ومحترم" } }
  ];

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG);
      if (saved === "ru" || saved === "en" || saved === "ar") return saved;
    } catch (e) {}
    const nav = (navigator.language || "ru").toLowerCase().slice(0, 2);
    return nav === "ar" ? "ar" : (nav === "en" ? "en" : "ru");
  }

  let currentLang = detectInitialLang();
  let currentModule = null;
  window.lang = currentLang;

  function getGems() {
    try {
      const raw = localStorage.getItem(STORAGE_GEMS);
      if (raw === null) return 10;
      const n = parseInt(raw, 10);
      return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_GEMS) : 0;
    } catch (e) { return 10; }
  }

  function setGems(val) {
    const safe = Math.min(Math.max(0, Math.trunc(Number(val) || 0)), MAX_GEMS);
    try { localStorage.setItem(STORAGE_GEMS, String(safe)); } catch (e) {}
    const btn = document.getElementById("wallet-btn");
    if (btn) btn.textContent = "💎 " + safe;
    return safe;
  }

  window.useAuraGems = function (cost) {
    const need = Math.max(1, parseInt(cost, 10) || 1);
    const cur = getGems();
    if (cur < need) {
      const msg = (UI_TEXT[currentLang] || UI_TEXT.ru).noGems;
      if (typeof window.openWalletModal === "function") window.openWalletModal(currentLang);
      else alert(msg);
      return false;
    }
    setGems(cur - need);
    return true;
  };
  window.takeGems = window.useAuraGems;

  window.swTab = function (prefix, count, activeVal, resId) {
    const target = String(activeVal || "1");
    for (let i = 1; i <= count; i++) {
      const el = document.getElementById(prefix + i);
      if (el) el.style.display = (String(i) === target) ? "block" : "none";
    }
    if (resId) {
      const res = document.getElementById(resId);
      if (res) { res.style.display = "none"; res.textContent = ""; }
    }
  };

  function syncTgBackButton(show) {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg || !tg.BackButton) return;
    try {
      if (show) tg.BackButton.show();
      else tg.BackButton.hide();
    } catch (e) {}
  }

  function cleanupActiveModules() {
    if (typeof window.tmCleanup === "function") window.tmCleanup();
    if (typeof window.cleanupQibla === "function") window.cleanupQibla();
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function renderHome() {
    const lng = currentLang;
    document.documentElement.lang = lng;
    document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";

    ["en", "ru", "ar"].forEach(function (code) {
      const b = document.getElementById("b-" + code);
      if (b) b.classList.toggle("active", code === lng);
    });

    const sub = document.getElementById("sub-txt");
    if (sub) { sub.style.color = ""; sub.textContent = UI_TEXT[lng].sub; }

    const backBtn = document.getElementById("back-txt");
    if (backBtn) backBtn.textContent = UI_TEXT[lng].back;

    setGems(getGems());

    const grid = document.getElementById("grid");
    if (!grid) return;
    grid.replaceChildren();

    MODULES.forEach(function (m) {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.setAttribute("role", "button");
      tile.setAttribute("tabindex", "0");

      const ic = document.createElement("div");
      ic.className = "icon";
      if (m.ic.indexOf("<svg") === 0) ic.innerHTML = m.ic;
      else ic.textContent = m.ic;

      const title = document.createElement("div");
      title.className = "title";
      title.textContent = m.t[lng] || m.t.en;

      const desc = document.createElement("div");
      desc.className = "desc";
      desc.textContent = m.d[lng] || m.d.en;

      tile.appendChild(ic);
      tile.appendChild(title);
      tile.appendChild(desc);
      tile.onclick = function () { openModule(m.id); };
      grid.appendChild(tile);
    });
  }

  function openModule(id) {
    const lng = currentLang;
    if (id === "mushaf") {
      if (typeof window.initMushafUI === "function") {
        syncTgBackButton(true);
        window.initMushafUI(lng);
      }
      return;
    }

    cleanupActiveModules();
    const home = document.getElementById("home");
    const modScreen = document.getElementById("mod-screen");
    const modBox = document.getElementById("mod-box");
    if (!home || !modScreen || !modBox) return;

    currentModule = id;
    home.style.display = "none";
    modScreen.style.display = "block";
    modBox.dir = lng === "ar" ? "rtl" : "ltr";
    modBox.innerHTML = "";
    syncTgBackButton(true);

    let html = "";
    if (id === "ai" && typeof window.renderAI === "function") html = window.renderAI(lng, modBox);
    else if (id === "finance" && typeof window.renderFinanceModule === "function") html = window.renderFinanceModule(lng);
    else if (id === "biz" && typeof window.renderBiz === "function") html = window.renderBiz(lng);
    else if (id === "build" && typeof window.renderBuildModule === "function") html = window.renderBuildModule(lng);
    else if (id === "scan" && typeof window.renderScan === "function") html = window.renderScan(lng);
    else if (id === "fit" && typeof window.renderFit === "function") html = window.renderFit(lng);
    else if (id === "edu" && typeof window.renderEdu === "function") html = window.renderEdu(lng);
    else if (id === "food" && typeof window.renderFood === "function") html = window.renderFood(lng);
    else if (id === "auto" && typeof window.renderAuto === "function") html = window.renderAuto(lng);
    else if (id === "qibla" && typeof window.renderQibla === "function") html = window.renderQibla(lng);
    else if (id === "club" && typeof window.renderClub === "function") {
      modBox.innerHTML = window.renderClub(lng);
      if (typeof window.bindClubEvents === "function") window.bindClubEvents();
      if (typeof window.renderClubFeed === "function") window.renderClubFeed();
      window.scrollTo(0, 0);
      return;
    }

    if (typeof html === "string" && html.trim()) {
      modBox.innerHTML = html;
    } else if (!modBox.childNodes.length) {
      modBox.textContent = UI_TEXT[lng].modErr;
    }
    window.scrollTo(0, 0);
  }

  function closeModule() {
    cleanupActiveModules();
    if (currentModule === "qibla") showIslamicGrid(); // чтобы Коран не открывался сам при следующем входе
    currentModule = null;
    const home = document.getElementById("home");
    const modScreen = document.getElementById("mod-screen");
    const modBox = document.getElementById("mod-box");
    if (modBox) modBox.innerHTML = "";
    if (modScreen) modScreen.style.display = "none";
    if (home) home.style.display = "block";
    syncTgBackButton(false);
    window.scrollTo(0, 0);
  }

  /* ---------- «Назад» на один шаг ---------- */
  function islamicGridShown() {
    const grid = document.getElementById("isl-grid");
    return !!grid && grid.getClientRects().length > 0;
  }

  // qibla.js запоминает открытый раздел; backIslGrid сбрасывает его и показывает 9 значков
  function showIslamicGrid() {
    if (typeof window.backIslGrid === "function") window.backIslGrid();
  }

  function stepBack() {
    if (currentModule === "qibla" && !islamicGridShown()) showIslamicGrid();
    else closeModule();
  }

  /* Коран: «Назад» — на шаг, красная ✕ — на главный экран */
  function setupQuran() {
    const openOriginal = window.initMushafUI;
    const closeOriginal = window.closeFullscreenQuran;
    if (typeof openOriginal !== "function" || typeof closeOriginal !== "function") return;

    function closeQuran(toHome) {
      // mushaf.js сам нажимает общую «Назад», на это время отключаем её
      const btn = document.getElementById("back-txt");
      btn.onclick = null;
      // если в конце mushaf.js остался старый добавленный блок, не даём ему самому переключать экран
      const timer = window.setTimeout;
      window.setTimeout = function () { return 0; };
      try { closeOriginal(); } finally { window.setTimeout = timer; }
      btn.onclick = stepBack;
      showIslamicGrid();
      if (toHome) closeModule();
    }

    window.closeFullscreenQuran = function () {
      const reader = document.getElementById("qa-reader");
      if (reader && reader.style.display !== "none") {
        const toList = document.querySelector("#qa-top button");
        if (toList) toList.click();
      } else {
        closeQuran(false);
      }
    };

    window.initMushafUI = function (lng) {
      openOriginal(lng);
      const buttons = Array.from(document.querySelectorAll("#qa-root button"));
      const exit = buttons.find(function (b) { return /Выход|Exit|خروج|Назад|Back|رجوع/.test(b.textContent); });
      if (exit) {
        exit.onclick = window.closeFullscreenQuran;
        exit.textContent = UI_TEXT[currentLang].back;
        const red = document.createElement("button");
        red.type = "button";
        red.textContent = "✕";
        red.style.cssText = "background:#dc2626;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:800;cursor:pointer;";
        red.onclick = function () { closeQuran(true); };
        exit.after(red);
      }
      const readerRed = Array.from(document.querySelectorAll("#qa-top button")).find(function (b) { return b.textContent === "✕"; });
      if (readerRed) {
        readerRed.style.background = "#dc2626";
        readerRed.onclick = function () { closeQuran(true); };
      }
    };
  }

  function setLanguage(lng) {
    if (lng !== "en" && lng !== "ru" && lng !== "ar") return;
    currentLang = lng;
    window.lang = lng;
    try { localStorage.setItem(STORAGE_LANG, lng); } catch (e) {}
    const modScreen = document.getElementById("mod-screen");
    const isModOpen = modScreen && modScreen.style.display === "block";
    renderHome();
    if (isModOpen) closeModule();
  }

  function bootstrap() {
    ["en", "ru", "ar"].forEach(function (code) {
      const btn = document.getElementById("b-" + code);
      if (btn) btn.onclick = function () { setLanguage(code); };
    });
    const backBtn = document.getElementById("back-txt");
    if (backBtn) backBtn.onclick = stepBack;
    const walletBtn = document.getElementById("wallet-btn");
    if (walletBtn) {
      walletBtn.onclick = function () {
        if (typeof window.openWalletModal === "function") {
          currentModule = "wallet";
          syncTgBackButton(true);
          window.openWalletModal(currentLang);
        }
      };
    }
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.BackButton && typeof tg.BackButton.onClick === "function") {
      tg.BackButton.onClick(function () {
        if (document.getElementById("qa-root") && typeof window.closeFullscreenQuran === "function") {
          window.closeFullscreenQuran();
        } else {
          stepBack();
        }
      });
    }
    setupQuran();
    renderHome();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
