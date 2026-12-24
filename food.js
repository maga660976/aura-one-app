/* AURA ONE — Food, Kitchen, Recipes, Shopping List & Health */
(function () {
  "use strict";

  const SHOP_KEY = "aura_food_shopping_v1";
  const MAX_SHOP_ITEMS = 300;
  const MAX_ITEM_LEN = 120;

  let isFoodBusy = false;

  const PRESETS = Object.freeze({
    chicken: Object.freeze({ kcal: 165, p: 31, f: 3.6, c: 0 }),
    rice: Object.freeze({ kcal: 130, p: 2.7, f: 0.3, c: 28 }),
    eggs: Object.freeze({ kcal: 155, p: 13, f: 11, c: 1.1 }),
    oats: Object.freeze({ kcal: 389, p: 16.9, f: 6.9, c: 66.3 }),
    beef: Object.freeze({ kcal: 250, p: 26, f: 15, c: 0 }),
    salmon: Object.freeze({ kcal: 208, p: 20, f: 13, c: 0 }),
    yogurt: Object.freeze({ kcal: 59, p: 10, f: 0.4, c: 3.6 }),
    banana: Object.freeze({ kcal: 89, p: 1.1, f: 0.3, c: 22.8 })
  });

  const SWAPS = Object.freeze({
    sugar: Object.freeze({
      en: "Dates / mashed banana / stevia (approx. 1:1 sweetness)",
      ru: "Финики / пюре банана / стевия (для выпечки — яблочное пюре)",
      ar: "تمر / مهروس الموز / ستيفيا"
    }),
    mayo: Object.freeze({
      en: "Greek yogurt + lemon juice + mustard (lighter, higher protein)",
      ru: "Греческий йогурт + лимонный сок + капля горчицы",
      ar: "زبادي يوناني + عصير ليمون + خردل"
    }),
    cream: Object.freeze({
      en: "Evaporated milk or blended silken tofu / cashews",
      ru: "Молоко без сахара / взбитый мягкий тофу или кешью",
      ar: "حليب مبخر أو كاجو منقوع ومطحون"
    }),
    soda: Object.freeze({
      en: "Sparkling water + mint + lime/lemon slices",
      ru: "Вода с газом, мятой и лимоном / напиток без сахара",
      ar: "ماء فوار مع نعناع وليمون"
    })
  });

  const I18N = Object.freeze({
    en: {
      title: "🍽️ Food & Kitchen (6 Tools)",
      menu: [
        "1. Recipes & Fridge Ideas (1 💎)",
        "2. Shopping List",
        "3. Portion Macros Calculator",
        "4. Ingredients & Halal Check (1 💎)",
        "5. Daily Meal Plan (1 💎)",
        "6. Smart Swaps & Hydration"
      ],
      fridgePh: "What is in your fridge? (e.g. eggs, spinach, feta)...",
      fridgeBtn: "Suggest Recipes",
      shopPh: "Add item (e.g. milk, tomatoes, rice)...",
      addBtn: "Add",
      clearDone: "Clear checked",
      emptyShop: "Shopping list is empty.",
      presetLbl: "Product (per 100g):",
      presets: [
        ["chicken", "Chicken breast"],
        ["rice", "Cooked rice"],
        ["eggs", "Boiled eggs"],
        ["oats", "Rolled oats"],
        ["beef", "Lean beef"],
        ["salmon", "Salmon"],
        ["yogurt", "Greek yogurt"],
        ["banana", "Banana"]
      ],
      gramsPh: "Portion weight (grams, e.g. 200)",
      calcBtn: "Calculate Macros",
      chkPh: "Paste ingredient list or E-codes...",
      chkBtn: "Check Ingredients",
      planPh: "Goal & calories (e.g. 2000 kcal, halal, high protein)...",
      planBtn: "Generate Meal Plan",
      swapLbl: "Ingredient to replace:",
      swaps: [
        ["sugar", "Sugar"],
        ["mayo", "Mayonnaise"],
        ["cream", "Heavy cream"],
        ["soda", "Sugary soda"]
      ],
      wtPh: "Body weight (kg, e.g. 75)",
      swapBtn: "Show Swap & Water",
      badGrams: "Enter a portion weight between 1 and 5000 g.",
      kcalLbl: "Calories",
      macrosLbl: "Protein / Fat / Carbs",
      gUnit: "g",
      swapLblRes: "Smart swap",
      waterLblRes: "Approx. daily water",
      lUnit: "L",
      noAi: "AI module not loaded. Reload page.",
      loading: "Thinking...",
      emptyAi: "Empty AI response.",
      copy: "📋 Copy",
      copied: "✅ Copied!",
      aiErr: "AI Error: ",
      netErr: "network error"
    },
    ru: {
      title: "🍽️ Еда и Кухня (6 инструментов)",
      menu: [
        "1. Рецепты из холодильника (1 💎)",
        "2. Список покупок",
        "3. Калькулятор КБЖУ порции",
        "4. Разбор состава и халяль (1 💎)",
        "5. Рацион на день (1 💎)",
        "6. Замены продуктов и вода"
      ],
      fridgePh: "Что есть в холодильнике? (например: яйца, шпинат, сыр)...",
      fridgeBtn: "Подобрать рецепты",
      shopPh: "Добавить продукт (например: молоко, помидоры, рис)...",
      addBtn: "Добавить",
      clearDone: "Убрать отмеченное",
      emptyShop: "Список покупок пуст.",
      presetLbl: "Продукт (на 100 г):",
      presets: [
        ["chicken", "Куриная грудка"],
        ["rice", "Отварной рис"],
        ["eggs", "Яйца варёные"],
        ["oats", "Овсяные хлопья"],
        ["beef", "Говядина постная"],
        ["salmon", "Лосось"],
        ["yogurt", "Греческий йогурт"],
        ["banana", "Банан"]
      ],
      gramsPh: "Вес порции в граммах (например: 200)",
      calcBtn: "Рассчитать КБЖУ",
      chkPh: "Вставьте состав с упаковки или Е-коды...",
      chkBtn: "Проверить состав",
      planPh: "Цель и калории (например: 2000 ккал, халяль, больше белка)...",
      planBtn: "Составить меню",
      swapLbl: "Что заменить:",
      swaps: [
        ["sugar", "Сахар"],
        ["mayo", "Майонез"],
        ["cream", "Жирные сливки"],
        ["soda", "Сладкая газировка"]
      ],
      wtPh: "Вес тела (кг, например: 75)",
      swapBtn: "Показать замену и воду",
      badGrams: "Введите вес порции от 1 до 5000 г.",
      kcalLbl: "Калории",
      macrosLbl: "Белки / Жиры / Углеводы",
      gUnit: "г",
      swapLblRes: "Замена",
      waterLblRes: "Примерно воды в день",
      lUnit: "л",
      noAi: "ИИ-модуль не загружен. Обновите страницу.",
      loading: "Подбираю...",
      emptyAi: "Пустой ответ ИИ.",
      copy: "📋 Копировать",
      copied: "✅ Скопировано!",
      aiErr: "Ошибка ИИ: ",
      netErr: "ошибка сети"
    },
    ar: {
      title: "🍽️ الطعام والمطبخ (6 أدوات)",
      menu: [
        "1. وصفات من الثلاجة (1 💎)",
        "2. قائمة التسوق",
        "3. حاسبة السعرات والماكروز",
        "4. فحص المكونات والحلال (1 💎)",
        "5. جدول وجبات يومي (1 💎)",
        "6. بدائل ذكية والماء"
      ],
      fridgePh: "ماذا يوجد في الثلاجة؟ (مثال: بيض، سبانخ، جبن)...",
      fridgeBtn: "اقترح وصفات",
      shopPh: "أضف منتجاً (مثال: حليب، طماطم، أرز)...",
      addBtn: "إضافة",
      clearDone: "حذف المحدد",
      emptyShop: "قائمة التسوق فارغة.",
      presetLbl: "الصنف (لكل 100 جم):",
      presets: [
        ["chicken", "صدور دجاج"],
        ["rice", "أرز مسلوق"],
        ["eggs", "بيض مسلوق"],
        ["oats", "شوفان"],
        ["beef", "لحم بقري قليل الدسم"],
        ["salmon", "سلمون"],
        ["yogurt", "زبادي يوناني"],
        ["banana", "موز"]
      ],
      gramsPh: "وزن الحصة بالجرام (مثال: 200)",
      calcBtn: "احسب الماكروز",
      chkPh: "الصق قائمة المكونات أو رموز E...",
      chkBtn: "فحص المكونات",
      planPh: "الهدف والسعرات (مثال: 2000 سعرة، حلال، عالي البروتين)...",
      planBtn: "إنشاء جدول الوجبات",
      swapLbl: "المكون المراد استبداله:",
      swaps: [
        ["sugar", "سكر"],
        ["mayo", "مايونيز"],
        ["cream", "كريمة ثقيلة"],
        ["soda", "مشروبات غازية"]
      ],
      wtPh: "الوزن (كجم، مثال: 75)",
      swapBtn: "عرض البديل والماء",
      badGrams: "أدخل وزن الحصة بين 1 و5000 جم.",
      kcalLbl: "السعرات",
      macrosLbl: "بروتين / دهون / كربوهيدرات",
      gUnit: "جم",
      swapLblRes: "البديل",
      waterLblRes: "الماء اليومي التقريبي",
      lUnit: "لتر",
      noAi: "لم يتم تحميل وحدة الذكاء. أعد تحميل الصفحة.",
      loading: "جاري التحضير...",
      emptyAi: "رد فارغ من الذكاء الاصطناعي.",
      copy: "📋 نسخ",
      copied: "✅ تم النسخ!",
      aiErr: "خطأ: ",
      netErr: "خطأ في الشبكة"
    }
  });

  function getCurLang(fallback) {
    const raw = fallback || window.lang || (document.documentElement && document.documentElement.lang) || "ru";
    const norm = String(raw).toLowerCase().slice(0, 2);
    return (norm === "ru" || norm === "ar" || norm === "en") ? norm : "en";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function loadShopItems() {
    try {
      const raw = localStorage.getItem(SHOP_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.text === "string")
        .slice(0, MAX_SHOP_ITEMS)
        .map((item) => ({
          text: item.text.trim().slice(0, MAX_ITEM_LEN),
          done: Boolean(item.done)
        }))
        .filter((item) => item.text.length > 0);
    } catch (_) {
      return [];
    }
  }

  function saveShopItems(items) {
    try {
      const clean = Array.isArray(items) ? items.slice(0, MAX_SHOP_ITEMS) : [];
      localStorage.setItem(SHOP_KEY, JSON.stringify(clean));
    } catch (_) {}
  }

  function makeCopyBtn(textToCopy, labelCopy, labelDone) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cbtn";
    btn.style.cssText = "margin-top:12px;background:#334155;color:#fff;padding:10px;font-size:15px;";
    btn.textContent = labelCopy;
    let resetTimer = null;

    btn.addEventListener("click", async () => {
      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(textToCopy);
          copied = true;
        }
      } catch (_) {
        copied = false;
      }

      if (!copied && document.body) {
        const tmp = document.createElement("textarea");
        tmp.value = textToCopy;
        tmp.setAttribute("readonly", "");
        tmp.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand("copy"); } catch (_) {}
        document.body.removeChild(tmp);
      }

      if (btn.isConnected) btn.textContent = labelDone;
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (btn.isConnected) btn.textContent = labelCopy;
      }, 1500);
    });

    return btn;
  }

  function setResultHtml(out, lng, html) {
    if (!out || !out.isConnected) return;
    out.dir = lng === "ar" ? "rtl" : "ltr";
    out.style.display = "block";
    out.style.whiteSpace = "normal";
    out.innerHTML = html;
  }

  function setResultText(out, lng, text) {
    if (!out || !out.isConnected) return;
    out.dir = lng === "ar" ? "rtl" : "ltr";
    out.style.display = "block";
    out.style.whiteSpace = "pre-wrap";
    out.textContent = text;
  }

  window.foodSwitchTab = function (prefix, count, val, resId) {
    if (typeof window.swTab === "function") {
      window.swTab(prefix, count, val, resId);
      if (val === "2") window.renderFoodList();
      return;
    }
    const target = String(val || "1");
    for (let i = 1; i <= count; i++) {
      const el = document.getElementById(prefix + i);
      if (el) el.style.display = (String(i) === target) ? "" : "none";
    }
    if (resId) {
      const res = document.getElementById(resId);
      if (res) {
        res.style.display = "none";
        res.textContent = "";
      }
    }
    if (target === "2") window.renderFoodList();
  };

  window.renderFoodList = function () {
    const box = document.getElementById("fd-shop-list");
    if (!box || !box.isConnected) return;

    const lng = getCurLang();
    const L = I18N[lng];
    const isRtl = lng === "ar";
    const items = loadShopItems();

    box.dir = isRtl ? "rtl" : "ltr";
    box.replaceChildren();

    if (!items.length) {
      const empty = document.createElement("div");
      empty.style.cssText = "color:#94a3b8;font-size:14px;padding:8px 0;";
      empty.textContent = L.emptyShop;
      box.appendChild(empty);
      return;
    }

    items.forEach((item, idx) => {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;margin-bottom:6px;border-radius:10px;background:#1e293b;border:1px solid #334155;";

      const label = document.createElement("button");
      label.type = "button";
      label.style.cssText = "flex:1;text-align:" + (isRtl ? "right" : "left") + ";background:none;border:none;color:" + (item.done ? "#64748b" : "#f8fafc") + ";text-decoration:" + (item.done ? "line-through" : "none") + ";font-size:15px;cursor:pointer;";
      label.textContent = (item.done ? "☑ " : "☐ ") + item.text;
      label.addEventListener("click", () => {
        const next = loadShopItems();
        if (next[idx]) next[idx].done = !next[idx].done;
        saveShopItems(next);
        window.renderFoodList();
      });

      const del = document.createElement("button");
      del.type = "button";
      del.style.cssText = "background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:13px;cursor:pointer;";
      del.textContent = "✕";
      del.addEventListener("click", () => {
        const next = loadShopItems().filter((_, i) => i !== idx);
        saveShopItems(next);
        window.renderFoodList();
      });

      row.appendChild(label);
      row.appendChild(del);
      box.appendChild(row);
    });
  };

  window.addFoodShopItem = function () {
    const inp = document.getElementById("fd-shop-in");
    if (!inp) return;
    const text = inp.value.trim().slice(0, MAX_ITEM_LEN);
    if (!text) return;
    const next = loadShopItems();
    next.push({ text, done: false });
    saveShopItems(next);
    inp.value = "";
    window.renderFoodList();
  };

  window.clearFoodShopDone = function () {
    const next = loadShopItems().filter((item) => !item.done);
    saveShopItems(next);
    window.renderFoodList();
  };

  window.renderFood = function (lang) {
    const curLng = getCurLang(lang);
    const L = I18N[curLng];

    const opts = L.menu.map((n, i) => "<option value='" + (i + 1) + "'>" + escapeHtml(n) + "</option>").join("");
    const pOpts = L.presets.map((item) => "<option value='" + escapeHtml(item[0]) + "'>" + escapeHtml(item[1]) + "</option>").join("");
    const sOpts = L.swaps.map((item) => "<option value='" + escapeHtml(item[0]) + "'>" + escapeHtml(item[1]) + "</option>").join("");

    queueMicrotask(() => {
      if (document.getElementById("fd-shop-list")) window.renderFoodList();
    });

    return "<h2 style='margin-bottom:12px;font-size:19px;'>" + escapeHtml(L.title) + "</h2>" +
      "<select class='inp' style='border-color:#38bdf8;font-weight:700;' onchange=\"foodSwitchTab('fdt-',6,this.value,'food-res')\">" + opts + "</select>" +
      "<div id='fdt-1'>" +
        "<textarea id='fd-fridge-in' class='inp' rows='3' placeholder='" + escapeHtml(L.fridgePh) + "'></textarea>" +
        "<button type='button' class='cbtn' onclick='runFoodAi(1)'>" + escapeHtml(L.fridgeBtn) + "</button>" +
      "</div>" +
      "<div id='fdt-2' style='display:none'>" +
        "<div style='display:flex;gap:8px;margin-bottom:10px;'>" +
          "<input id='fd-shop-in' class='inp' style='margin-bottom:0;flex:1;' placeholder='" + escapeHtml(L.shopPh) + "' onkeydown=\"if(event.key==='Enter'){event.preventDefault();addFoodShopItem();}\">" +
          "<button type='button' class='cbtn' style='width:auto;padding:0 16px;' onclick='addFoodShopItem()'>" + escapeHtml(L.addBtn) + "</button>" +
        "</div>" +
        "<div id='fd-shop-list'></div>" +
        "<button type='button' class='cbtn' style='background:#334155;color:#fff;margin-top:8px;' onclick='clearFoodShopDone()'>" + escapeHtml(L.clearDone) + "</button>" +
      "</div>" +
      "<div id='fdt-3' style='display:none'>" +
        "<div style='font-size:13px;color:#94a3b8;margin-bottom:6px;'>" + escapeHtml(L.presetLbl) + "</div>" +
        "<select id='fd-preset' class='inp'>" + pOpts + "</select>" +
        "<input id='fd-grams' class='inp' type='number' inputmode='decimal' min='1' max='5000' placeholder='" + escapeHtml(L.gramsPh) + "'>" +
        "<button type='button' class='cbtn' onclick='runFoodCalc()'>" + escapeHtml(L.calcBtn) + "</button>" +
      "</div>" +
      "<div id='fdt-4' style='display:none'>" +
        "<textarea id='fd-chk-in' class='inp' rows='4' placeholder='" + escapeHtml(L.chkPh) + "'></textarea>" +
        "<button type='button' class='cbtn' onclick='runFoodAi(4)'>" + escapeHtml(L.chkBtn) + "</button>" +
      "</div>" +
      "<div id='fdt-5' style='display:none'>" +
        "<textarea id='fd-plan-in' class='inp' rows='3' placeholder='" + escapeHtml(L.planPh) + "'></textarea>" +
        "<button type='button' class='cbtn' onclick='runFoodAi(5)'>" + escapeHtml(L.planBtn) + "</button>" +
      "</div>" +
      "<div id='fdt-6' style='display:none'>" +
        "<div style='font-size:13px;color:#94a3b8;margin-bottom:6px;'>" + escapeHtml(L.swapLbl) + "</div>" +
        "<select id='fd-swap' class='inp'>" + sOpts + "</select>" +
        "<input id='fd-wt' class='inp' type='number' inputmode='decimal' min='20' max='400' placeholder='" + escapeHtml(L.wtPh) + "'>" +
        "<button type='button' class='cbtn' onclick='runFoodSwap()'>" + escapeHtml(L.swapBtn) + "</button>" +
      "</div>" +
      "<div id='food-res' class='resbox'></div>";
  };

  window.runFoodSwap = function () {
    const out = document.getElementById("food-res");
    const swEl = document.getElementById("fd-swap");
    const wtEl = document.getElementById("fd-wt");
    if (!out || !swEl) return;

    const lng = getCurLang();
    const L = I18N[lng];
    const swapInfo = SWAPS[swEl.value] || SWAPS.sugar;
    const wt = wtEl ? parseFloat(wtEl.value) : 0;

    let html = escapeHtml(L.swapLblRes) + ": <b style='color:#22c55e'>" + escapeHtml(swapInfo[lng]) + "</b>";
    if (Number.isFinite(wt) && wt >= 20 && wt <= 400) {
      const liters = (wt * 0.033).toFixed(2);
      html += "<br>" + escapeHtml(L.waterLblRes) + ": <b style='color:#38bdf8'>" + liters + " " + escapeHtml(L.lUnit) + "</b>";
    }
    setResultHtml(out, lng, html);
  };

  window.runFoodCalc = function () {
    const out = document.getElementById("food-res");
    const prEl = document.getElementById("fd-preset");
    const grEl = document.getElementById("fd-grams");
    if (!out || !prEl || !grEl) return;

    const lng = getCurLang();
    const L = I18N[lng];
    const grams = parseFloat(grEl.value);

    if (!Number.isFinite(grams) || grams <= 0 || grams > 5000) {
      setResultHtml(out, lng, "<span style='color:#f59e0b'>" + escapeHtml(L.badGrams) + "</span>");
      return;
    }

    const base = PRESETS[prEl.value] || PRESETS.chicken;
    const factor = grams / 100;
    const kcal = Math.round(base.kcal * factor);
    const p = (base.p * factor).toFixed(1);
    const f = (base.f * factor).toFixed(1);
    const c = (base.c * factor).toFixed(1);

    const html = escapeHtml(L.kcalLbl) + ": <b style='color:#38bdf8'>" + kcal + " kcal</b><br>" +
      escapeHtml(L.macrosLbl) + ": <b style='color:#22c55e'>" + p + L.gUnit + " / " + f + L.gUnit + " / " + c + L.gUnit + "</b>";
    setResultHtml(out, lng, html);
  };

  window.runFoodAi = async function (mode) {
    if (isFoodBusy) return;
    const inputId = mode === 4 ? "fd-chk-in" : (mode === 5 ? "fd-plan-in" : "fd-fridge-in");
    const inEl = document.getElementById(inputId);
    const out = document.getElementById("food-res");
    if (!inEl || !out) return;

    const txt = inEl.value.trim();
    if (!txt) return;

    const lng = getCurLang();
    const L = I18N[lng];

    if (typeof window.auraChat !== "function") {
      setResultText(out, lng, L.noAi);
      return;
    }
    if (typeof window.useAuraGems === "function" && !window.useAuraGems(1)) return;

    isFoodBusy = true;
    setResultHtml(out, lng, "<span style='color:#38bdf8'>" + escapeHtml(L.loading) + "</span>");

    const sys = {
      en: mode === 4
        ? "Analyze food ingredients and E-codes for halal compliance, allergens, additives, and nutritional quality."
        : (mode === 5
          ? "Create a practical 1-day meal plan with approximate calories and macros. Respect halal/dietary constraints."
      
