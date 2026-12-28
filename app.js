/* AURA ONE — Core App Shell (fixed) */
(function () {
  "use strict";

  const STORAGE_LANG = "aura_lang_v1";
  const STORAGE_GEMS = "aura_gems";
  const MAX_GEMS = 9999999;
  const DEFAULT_GEMS = 10;

  const UI_TEXT = {
    en: { sub: "All 13 essential modules for life, business & AI", back: "← Back", noGems: "Not enough 💎! Tap 💎 at the top.", modErr: "Module unavailable." },
    ru: { sub: "Все 13 модулей для жизни, бизнеса и ИИ в одном месте", back: "← Назад", noGems: "Недостаточно 💎! Нажмите на 💎 сверху.", modErr: "Модуль временно недоступен." },
    ar: { sub: "جميع الوحدات الـ 13 الأساسية للحياة والأعمال والذكاء", back: "رجوع →", noGems: "رصيد 💎 غير كافٍ! اضغط على 💎 في الأعلى.", modErr: "الوحدة غير متوفرة حالياً." }
  };

  const MODULES = [
    { id: "ai",      ic: "🤖", cost: 0, t: { en: "AI Studio",            ru: "ИИ-Студия",           ar: "استوديو الذكاء" },   d: { en: "Chat, Images, Voice",        ru: "Чат, картинки, голос",     ar: "دردشة، صور، صوت" } },
    { id: "finance", ic: "💰", cost: 0, t: { en: "Finance",              ru: "Финансы",             ar: "المالية" },          d: { en: "7 Calculators & Rates",      ru: "7 расчётов и валюты",      ar: "7 حاسبات وعملات" } },
    { id: "biz",     ic: "💼", cost: 0, t: { en: "Business & Ads",       ru: "Бизнес и Реклама",    ar: "الأعمال والتسويق" }, d: { en: "Plans, Ads, ROI, Names",     ru: "Бизнес-план, ROI, слоганы", ar: "خطط، إعلانات، أرباح" } },
    { id: "build",   ic: "🏗️", cost: 0, t: { en: "Construction",         ru: "Строительство",       ar: "البناء" },           d: { en: "Area, Paint, Concrete",      ru: "Площадь, краска, бетон",   ar: "مساحة، طلاء، خرسانة" } },
    { id: "scan",    ic: "📄", cost: 0, t: { en: "Translator & OCR",     ru: "Перевод и Сканер",    ar: "الترجمة والمسح" },   d: { en: "8 Languages, Photo, Docs",   ru: "8 языков, фото, عقود",     ar: "8 لغات، صور، عقود" } },
    { id: "fit",     ic: "💪", cost: 0, t: { en: "Fitness & Health",     ru: "Фитнес и Здоровье",   ar: "اللياقة والصحة" },   d: { en: "BMI, Calories, Water",       ru: "ИМТ, калории, вода",       ar: "الوزن، السعرات، الماء" } },
    { id: "edu",     ic: "🎓", cost: 0, t: { en: "Study & Languages",    ru: "Учёба и Языки",       ar: "الدراسة واللغات" },  d: { en: "AI Tutor, Phrasebook, Math", ru: "ИИ-репетитор, словарь, счёт", ar: "معلم ذكي، محادثة، رياضيات" } },
    { id: "food",    ic: "🍽️", cost: 0, t: { en: "Food & Kitchen",       ru: "Еда и Кухня",         ar: "الطعام والمطبخ" },   d: { en: "Recipes, Halal, Macros",     ru: "Рецепты, халяль, КБЖУ",    ar: "وصفات، حلال، سعرات" } },
    { id: "auto",    ic: "🚗", cost: 0, t: { en: "Auto Helper",          ru: "Авто-Помощник",       ar: "مساعد السيارات" },   d: { en: "OBD Codes, Fuel, Check",     ru: "Ошибки OBD, топливо, осмотр", ar: "أكواد، وقود، فحص" } },
    { id: "qibla",   ic: "🕌", cost: 0, t: { en: "Islamic Center",       ru: "Исламский Центр",     ar: "المركز الإسلامي" },  d: { en: "Prayer, Qibla, Quran, Zakat", ru: "Намаз, Кибла, Коран, Закят", ar: "صلاة، قبلة، قرآن، زكاة" } },
    { id: "mushaf",  ic: "📖", cost: 0, t: { en: "Holy Quran (1440)",    ru: "Коран (Мусхаф 1440)", ar: "المصحف الشريف" },    d: { en: "Full Mushaf, Audio & Tafsir", ru: "Полный мусхаф, аудио, перевод", ar: "مصحف كامل، تلاوة وتفسير" } },
    { id: "cards",   ic: "💌", cost: 0, t: { en: "Eid & Greeting Cards", ru: "Открытки",            ar: "بطاقات تهنئة" },     d: { en: "Create & Share PNG Cards",   ru: "Создать и отправить открытку", ar: "تصميم ومشاركة بطاقات" } },
    { id: "club",    ic: "🤝", cost: 0, t: { en: "Family Club",          ru: "Семейный Клуб",       ar: "نادي الأسرة" },      d: { en: "Respectful Profiles",        ru: "Серьёзные знакомства",     ar: "تعارف جاد ومحترم" } }
  ];

  const MODULE_BY_ID = Object.create(null);
  MODULES.forEach(function (m) { MODULE_BY_ID[m.id] = m; });

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG);
      if (saved === "ru" || saved === "en" || saved === "ar") return saved;
    } catch (e) {}
    const nav = (navigator.language || "ru").toLowerCase().slice(0, 2);
    return nav === "ar" ? "ar" : (nav === "en" ? "en" : "ru");
  }

  let currentLang = detectInitialLang();
  window.lang = currentLang;

  let currentModuleId = null;

  function getGems() {
    try {
      const raw = localStorage.getItem(STORAGE_GEMS);
      if (raw === null) return DEFAULT_GEMS;
      const n = parseInt(raw, 10);
      return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_GEMS) : 0;
    } catch (e) { return DEFAULT_GEMS; }
  }

  function setGems(val) {
    const safe = Math.min(Math.max(0, Math.trunc(Number(val) || 0)), MAX_GEMS);
    try { localStorage.setItem(STORAGE_GEMS, String(safe)); } catch (e) {}
    const btn = document.getElementById("wallet-btn");
    if (btn) btn.textContent = "💎 " + safe;
    return safe;
  }

  window.useAuraGems = function (cost) {
    const need = Math.max(0, parseInt(cost, 10) || 0);
    if (need === 0) return true;
    const cur = getGems();
    if (cur < need) {
      const msg = (UI_TEXT[currentLang] || UI_TEXT.ru).noGems;
      if (typeof window.openWalletModal === "function") {
        window.openWalletModal(currentLang);
      } else {
        alert(msg);
      }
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
    if (sub) { sub.style.color = ""; sub.textContent = (UI_TEXT[lng] || UI_TEXT.ru).sub; }

    const backBtn = document.getElementById("back-txt");
    if (backBtn) backBtn.textContent = (UI_TEXT[lng] || UI_TEXT.ru).back;

    setGems(getGems());

    const grid = document.getElementById("grid");
    if (!grid) return;
    grid.replaceChildren();

    MODULES.forEach(function (m) {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.setAttribute("role", "button");
      tile.setAttribute("tabindex", "0");
      tile.setAttribute("aria-label", (m.t[lng] || m.t.en));

      const ic = document.createElement("div");
      ic.className = "icon";
      ic.textContent = m.ic;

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
      tile.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          openModule(m.id);
        }
      };
      grid.appendChild(tile);
    });
  }

  function openModule(id) {
    const lng = currentLang;
    const m = MODULE_BY_ID[id];
    if (!m) return;

    // Centralized gem cost enforcement (0 = free, no deduction)
    if (m.cost && !window.useAuraGems(m.cost)) return;

    if (id === "mushaf") {
      if (typeof window.initMushafUI === "function") {
        cleanupActiveModules();
        currentModuleId = id;
        const home = document.getElementById("home");
        const modScreen = document.getElementById("mod-screen");
        if (home) home.style.display = "none";
        if (modScreen) modScreen.style.display = "block";
        window.initMushafUI(lng);
      }
      return;
    }

    cleanupActiveModules();
    const home = document.getElementById("home");
    const modScreen = document.getElementById("mod-screen");
    const modBox = document.getElementById("mod-box");
    if (!home || !modScreen || !modBox) return;

    currentModuleId = id;
    home.style.display = "none";
    modScreen.style.display = "block";
    modBox.dir = lng === "ar" ? "rtl" : "ltr";
    modBox.innerHTML = "";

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
    else if (id === "cards" && typeof window.renderEidCards === "function") {
      html = "<h2 style='margin-bottom:12px;font-size:21px;'>" + m.ic + " " + (m.t[lng] || m.t.en) + "</h2>" + window.renderEidCards(lng);
    } else if (id === "club" && typeof window.renderClub === "function") {
      modBox.innerHTML = window.renderClub(lng);
      if (typeof window.bindClubEvents === "function") window.bindClubEvents();
      if (typeof window.renderClubFeed === "function") window.renderClubFeed();
      window.scrollTo(0, 0);
      return;
    }

    if (typeof html === "string" && html.trim()) {
      modBox.innerHTML = html;
    } else if (!modBox.childNodes.length) {
      modBox.textContent = (UI_TEXT[lng] || UI_TEXT.ru).modErr;
    }
    window.scrollTo(0, 0);
  }

  function closeModule() {
    cleanupActiveModules();
    currentModuleId = null;
    const home = document.getElementById("home");
    const modScreen = document.getElementById("mod-screen");
    const modBox = document.getElementById("mod-box");
    if (modBox) {
      modBox.innerHTML = "";
      modBox.dir = "";
    }
    if (modScreen) modScreen.style.display = "none";
    if (home) home.style.display = "block";
    window.scrollTo(0, 0);
  }

  function setLanguage(lng) {
    if (lng !== "en" && lng !== "ru" && lng !== "ar") return;
    const wasOpen = currentModuleId;
    currentLang = lng;
    window.lang = lng;
    try { localStorage.setItem(STORAGE_LANG, lng); } catch (e) {}
    renderHome();
    if (wasOpen) {
      // Re-render currently open module in the new language
      openModule(wasOpen);
    }
  }

  function bootstrap() {
    ["en", "ru", "ar"].forEach(function (code) {
      const btn = document.getElementById("b-" + code);
      if (btn) btn.onclick = function () { setLanguage(code); };
    });
    const backBtn = document.getElementById("back-txt");
    if (backBtn) backBtn.onclick = closeModule;
    const walletBtn = document.getElementById("wallet-btn");
    if (walletBtn) {
      walletBtn.onclick = function () {
        if (typeof window.openWalletModal === "function") window.openWalletModal(currentLang);
      };
    }
    renderHome();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
