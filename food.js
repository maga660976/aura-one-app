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
    sugar: Object.freeze({ en: "Dates / mashed banana / stevia", ru: "Финики / пюре банана / стевия", ar: "تمر / مهروس الموز / ستيفيا" }),
    mayo: Object.freeze({ en: "Greek yogurt + lemon + mustard", ru: "Греческий йогурт + лимон + горчица", ar: "زبادي يوناني + ليمون + خردل" }),
    cream: Object.freeze({ en: "Evaporated milk or blended cashews", ru: "Молоко без сахара или взбитый кешью", ar: "حليب مبخر أو كاجو مطحون" }),
    soda: Object.freeze({ en: "Sparkling water + mint + lemon", ru: "Вода с газом, мятой и лимоном", ar: "ماء فوار مع نعناع وليمون" })
  });

  const I18N = Object.freeze({
    en: {
      title: "🍽️ Food & Kitchen (6 Tools)",
      menu: ["1. Recipes & Fridge Ideas (1 💎)", "2. Shopping List", "3. Portion Macros Calculator", "4. Ingredients & Halal Check (1 💎)", "5. Daily Meal Plan (1 💎)", "6. Smart Swaps & Hydration"],
      fridgePh: "What is in your fridge? (e.g. eggs, spinach, feta)...", fridgeBtn: "Suggest Recipes",
      shopPh: "Add item (e.g. milk, tomatoes, rice)...", addBtn: "Add", clearDone: "Clear checked", emptyShop: "Shopping list is empty.",
      presetLbl: "Product (per 100g):",
      presets: [["chicken", "Chicken breast"], ["rice", "Cooked rice"], ["eggs", "Boiled eggs"], ["oats", "Rolled oats"], ["beef", "Lean beef"], ["salmon", "Salmon"], ["yogurt", "Greek yogurt"], ["banana", "Banana"]],
      gramsPh: "Portion weight (grams, e.g. 200)", calcBtn: "Calculate Macros",
      chkPh: "Paste ingredient list or E-codes...", chkBtn: "Check Ingredients",
      planPh: "Goal & calories (e.g. 2000 kcal, halal)...", planBtn: "Generate Meal Plan",
      swapLbl: "Ingredient to replace:", swaps: [["sugar", "Sugar"], ["mayo", "Mayonnaise"], ["cream", "Heavy cream"], ["soda", "Sugary soda"]],
      wtPh: "Body weight (kg, e.g. 75)", swapBtn: "Show Swap & Water", badGrams: "Enter weight 1 to 5000 g.",
      kcalLbl: "Calories", macrosLbl: "Protein / Fat / Carbs", gUnit: "g", swapLblRes: "Smart swap", waterLblRes: "Daily water", lUnit: "L",
      noAi: "AI module not loaded.", loading: "Thinking...", emptyAi: "Empty AI response.", copy: "📋 Copy", copied: "✅ Copied!", aiErr: "AI Error: ", netErr: "network error"
    },
    ru: {
      title: "🍽️ Еда и Кухня (6 инструментов)",
      menu: ["1. Рецепты из холодильника (1 💎)", "2. Список покупок", "3. Калькулятор КБЖУ порции", "4. Разбор состава и халяль (1 💎)", "5. Рацион на день (1 💎)", "6. Замены продуктов и вода"],
      fridgePh: "Что есть в холодильнике? (яйца, шпинат, сыр)...", fridgeBtn: "Подобрать рецепты",
      shopPh: "Добавить продукт (молоко, помидоры, рис)...", addBtn: "Добавить", clearDone: "Убрать отмеченное", emptyShop: "Список покупок пуст.",
      presetLbl: "Продукт (на 100 г):",
      presets: [["chicken", "Куриная грудка"], ["rice", "Отварной рис"], ["eggs", "Яйца варёные"], ["oats", "Овсяные хлопья"], ["beef", "Говядина постная"], ["salmon", "Лосось"], ["yogurt", "Греческий йогурт"], ["banana", "Банан"]],
      gramsPh: "Вес порции в граммах (например: 200)", calcBtn: "Рассчитать КБЖУ",
      chkPh: "Вставьте состав с упаковки или Е-коды...", chkBtn: "Проверить состав",
      planPh: "Цель и калории (2000 ккал, халяль)...", planBtn: "Составить меню",
      swapLbl: "Что заменить:", swaps: [["sugar", "Сахар"], ["mayo", "Майонез"], ["cream", "Жирные сливки"], ["soda", "Сладкая газировка"]],
      wtPh: "Вес тела (кг, например: 75)", swapBtn: "Показать замену и воду", badGrams: "Введите вес от 1 до 5000 г.",
      kcalLbl: "Калории", macrosLbl: "Белки / Жиры / Углеводы", gUnit: "г", swapLblRes: "Замена", waterLblRes: "Примерно воды в день", lUnit: "л",
      noAi: "ИИ-модуль не загружен.", loading: "Подбираю...", emptyAi: "Пустой ответ ИИ.", copy: "📋 Копировать", copied: "✅ Скопировано!", aiErr: "Ошибка ИИ: ", netErr: "ошибка сети"
    },
    ar: {
      title: "🍽️ الطعام والمطبخ (6 أدوات)",
      menu: ["1. وصفات من الثلاجة (1 💎)", "2. قائمة التسوق", "3. حاسبة السعرات والماكروز", "4. فحص المكونات والحلال (1 💎)", "5. جدول وجبات يومي (1 💎)", "6. بدائل ذكية والماء"],
      fridgePh: "ماذا يوجد في الثلاجة؟ (بيض، سبانخ، جبن)...", fridgeBtn: "اقترح وصفات",
      shopPh: "أضف منتجاً (حليب، طماطم، أرز)...", addBtn: "إضافة", clearDone: "حذف المحدد", emptyShop: "قائمة التسوق فارغة.",
      presetLbl: "الصنف (لكل 100 جم):",
      presets: [["chicken", "صدور دجاج"], ["rice", "أرز مسلوق"], ["eggs", "بيض مسلوق"], ["oats", "شوفان"], ["beef", "لحم بقري"], ["salmon", "سلمون"], ["yogurt", "زبادي يوناني"], ["banana", "موز"]],
      gramsPh: "وزن الحصة بالجرام (مثال: 200)", calcBtn: "احسب الماكروز",
      chkPh: "الصق قائمة المكونات أو رموز E...", chkBtn: "فحص المكونات",
      planPh: "الهدف والسعرات (2000 سعرة، حلال)...", planBtn: "إنشاء جدول الوجبات",
      swapLbl: "المكون المراد استبداله:", swaps: [["sugar", "سكر"], ["mayo", "مايونيز"], ["cream", "كريمة ثقيلة"], ["soda", "مشروبات غازية"]],
      wtPh: "الوزن (كجم، مثال: 75)", swapBtn: "عرض البديل والماء", badGrams: "أدخل وزن الحصة بين 1 و5000 جم.",
      kcalLbl: "السعرات", macrosLbl: "بروتين / دهون / كربوهيدرات", gUnit: "جم", swapLblRes: "البديل", waterLblRes: "الماء اليومي التقريبي", lUnit: "لتر",
      noAi: "لم يتم تحميل وحدة الذكاء.", loading: "جاري التحضير...", emptyAi: "رد فارغ من الذكاء.", copy: "📋 نسخ", copied: "✅ تم النسخ!", aiErr: "خطأ: ", netErr: "خطأ في الشبكة"
    }
  });
  function getCurLang(fallback) {
    const raw = fallback || window.lang || (document.documentElement && document.documentElement.lang) || "ru";
    const norm = String(raw).toLowerCase().slice(0, 2);
    return (norm === "ru" || norm === "ar" || norm === "en") ? norm : "en";
  }

  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "'").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function loadShopItems() {
    try {
      const raw = localStorage.getItem(SHOP_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) { return item && typeof item.text === "string"; }).slice(0, MAX_SHOP_ITEMS).map(function (item) {
        return { text: item.text.trim().slice(0, MAX_ITEM_LEN), done: Boolean(item.done) };
      }).filter(function (item) { return item.text.length > 0; });
    } catch (e) { return []; }
  }

  function saveShopItems(items) {
    try { localStorage.setItem(SHOP_KEY, JSON.stringify(Array.isArray(items) ? items.slice(0, MAX_SHOP_ITEMS) : [])); } catch (e) {}
  }

  function makeCopyBtn(textToCopy, labelCopy, labelDone) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cbtn";
    btn.style.cssText = "margin-top:12px;background:#334155;color:#fff;padding:10px;font-size:15px;";
    btn.textContent = labelCopy;
    let resetTimer = null;
    btn.addEventListener("click", async function () {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(textToCopy);
      } catch (e) {}
      if (btn.isConnected) btn.textContent = labelDone;
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(function () { if (btn.isConnected) btn.textContent = labelCopy; }, 1500);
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
    if (typeof window.swTab === "function") window.swTab(prefix, count, val, resId);
    if (String(val) === "2") window.renderFoodList();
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
    items.forEach(function (item, idx) {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;margin-bottom:6px;border-radius:10px;background:#1e293b;border:1px solid #334155;";
      const label = document.createElement("button");
      label.type = "button";
      label.style.cssText = "flex:1;text-align:" + (isRtl ? "right" : "left") + ";background:none;border:none;color:" + (item.done ? "#64748b" : "#f8fafc") + ";text-decoration:" + (item.done ? "line-through" : "none") + ";font-size:15px;cursor:pointer;";
      label.textContent = (item.done ? "☑ " : "☐ ") + item.text;
      label.addEventListener("click", function () {
        const next = loadShopItems();
        if (next[idx]) next[idx].done = !next[idx].done;
        saveShopItems(next);
        window.renderFoodList();
      });
      const del = document.createElement("button");
      del.type = "button";
      del.style.cssText = "background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:13px;cursor:pointer;";
      del.textContent = "✕";
      del.addEventListener("click", function () {
        saveShopItems(loadShopItems().filter(function (_, i) { return i !== idx; }));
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
    next.push({ text: text, done: false });
    saveShopItems(next);
    inp.value = "";
    window.renderFoodList();
  };

  window.clearFoodShopDone = function () {
    saveShopItems(loadShopItems().filter(function (item) { return !item.done; }));
    window.renderFoodList();
  };

  window.renderFood = function (lang) {
    const curLng = getCurLang(lang);
    const L = I18N[curLng];
    const opts = L.menu.map(function (n, i) { return "<option value='" + (i + 1) + "'>" + escapeHtml(n) + "</option>"; }).join("");
    const pOpts = L.presets.map(function (item) { return "<option value='" + escapeHtml(item[0]) + "'>" + escapeHtml(item[1]) + "</option>"; }).join("");
    const sOpts = L.swaps.map(function (item) { return "<option value='" + escapeHtml(item[0]) + "'>" + escapeHtml(item[1]) + "</option>"; }).join("");
    setTimeout(function () {
      if (document.getElementById("fd-shop-list")) window.renderFoodList();
      const shopIn = document.getElementById("fd-shop-in");
      if (shopIn) {
        shopIn.onkeydown = function (e) {
          if (e.key === "Enter") { e.preventDefault(); window.addFoodShopItem(); }
        };
      }
    }, 0);

    return "<h2 style='margin-bottom:12px;font-size:19px;'>" + escapeHtml(L.title) + "</h2>" +
      "<select class='inp' style='border-color:#38bdf8;font-weight:700;' onchange=\"foodSwitchTab('fdt-',6,this.value,'food-res')\">" + opts + "</select>" +
      "<div id='fdt-1'><textarea id='fd-fridge-in' class='inp' rows='3' placeholder='" + escapeHtml(L.fridgePh) + "'></textarea><button type='button' class='cbtn' onclick='runFoodAi(1)'>" + escapeHtml(L.fridgeBtn) + "</button></div>" +
      "<div id='fdt-2' style='display:none'><div style='display:flex;gap:8px;margin-bottom:10px;'><input id='fd-shop-in' class='inp' style='margin-bottom:0;flex:1;' placeholder='" + escapeHtml(L.shopPh) + "'><button type='button' class='cbtn' style='width:auto;padding:0 16px;' onclick='addFoodShopItem()'>" + escapeHtml(L.addBtn) + "</button></div><div id='fd-shop-list'></div><button type='button' class='cbtn' style='background:#334155;color:#fff;margin-top:8px;' onclick='clearFoodShopDone()'>" + escapeHtml(L.clearDone) + "</button></div>" +
      "<div id='fdt-3' style='display:none'><div style='font-size:13px;color:#94a3b8;margin-bottom:6px;'>" + escapeHtml(L.presetLbl) + "</div><select id='fd-preset' class='inp'>" + pOpts + "</select><input id='fd-grams' class='inp' type='number' inputmode='decimal' placeholder='" + escapeHtml(L.gramsPh) + "'><button type='button' class='cbtn' onclick='runFoodCalc()'>" + escapeHtml(L.calcBtn) + "</button></div>" +
      "<div id='fdt-4' style='display:none'><textarea id='fd-chk-in' class='inp' rows='4' placeholder='" + escapeHtml(L.chkPh) + "'></textarea><button type='button' class='cbtn' onclick='runFoodAi(4)'>" + escapeHtml(L.chkBtn) + "</button></div>" +
      "<div id='fdt-5' style='display:none'><textarea id='fd-plan-in' class='inp' rows='3' placeholder='" + escapeHtml(L.planPh) + "'></textarea><button type='button' class='cbtn' onclick='runFoodAi(5)'>" + escapeHtml(L.planBtn) + "</button></div>" +
      "<div id='fdt-6' style='display:none'><div style='font-size:13px;color:#94a3b8;margin-bottom:6px;'>" + escapeHtml(L.swapLbl) + "</div><select id='fd-swap' class='inp'>" + sOpts + "</select><input id='fd-wt' class='inp' type='number' inputmode='decimal' placeholder='" + escapeHtml(L.wtPh) + "'><button type='button' class='cbtn' onclick='runFoodSwap()'>" + escapeHtml(L.swapBtn) + "</button></div>" +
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
      html += "<br>" + escapeHtml(L.waterLblRes) + ": <b style='color:#38bdf8'>" + (wt * 0.033).toFixed(2) + " " + escapeHtml(L.lUnit) + "</b>";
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
    const f = grams / 100;
    const html = escapeHtml(L.kcalLbl) + ": <b style='color:#38bdf8'>" + Math.round(base.kcal * f) + " kcal</b><br>" +
      escapeHtml(L.macrosLbl) + ": <b style='color:#22c55e'>" + (base.p * f).toFixed(1) + L.gUnit + " / " + (base.f * f).toFixed(1) + L.gUnit + " / " + (base.c * f).toFixed(1) + L.gUnit + "</b>";
    setResultHtml(out, lng, html);
  };

  window.runFoodAi = async function (mode) {
    if (isFoodBusy) return;
    const inEl = document.getElementById(mode === 4 ? "fd-chk-in" : (mode === 5 ? "fd-plan-in" : "fd-fridge-in"));
    const out = document.getElementById("food-res");
    if (!inEl || !out || !inEl.value.trim()) return;
    const txt = inEl.value.trim();
    const lng = getCurLang();
    const L = I18N[lng];
    if (typeof window.auraChat !== "function") { setResultText(out, lng, L.noAi); return; }
    if (typeof window.useAuraGems === "function" && !window.useAuraGems(1)) return;
    isFoodBusy = true;
    setResultHtml(out, lng, "<span style='color:#38bdf8'>" + escapeHtml(L.loading) + "</span>");
    const sys = {
      en: mode === 4 ? "Analyze ingredients & E-codes for halal compliance and allergens." : (mode === 5 ? "Create a 1-day halal meal plan with calories." : "Suggest 3 easy recipes from these ingredients."),
      ru: mode === 4 ? "Разбери состав и Е-коды на халяль и аллергены на русском." : (mode === 5 ? "Составь халяль-меню на 1 день с калориями на русском." : "Предложи 3 простых рецепта из этих продуктов на русском."),
      ar: mode === 4 ? "حلل المكونات ورموز E من حيث الحلال باللغة العربية." : (mode === 5 ? "أنشئ جدول وجبات حلال ليوم واحد بالعربية." : "اقترح 3 وصفات سهلة من هذه المكونات بالعربية.")
    }[lng];
    try {
      const ans = await window.auraChat([{ role: "system", content: sys }, { role: "user", content: txt }], { temperature: 0.35, max_tokens: 1800 });
      const clean = ans || L.emptyAi;
      setResultText(out, lng, clean);
      if (ans) out.appendChild(makeCopyBtn(clean, L.copy, L.copied));
    } catch (e) {
      setResultText(out, lng, L.aiErr + (e && e.message ? e.message : L.netErr));
    } finally {
      isFoodBusy = false;
    }
  };
})();
/* Значки для меню «Еда и кухня» */
(function () {
  "use strict";
  const render = window.renderFood;
  const ICONS = ["🍳", "🛒", "🧮", "🔍", "📅", "💧"];

  window.renderFood = function (lang) {
    return render(lang)
      .replace(/<option value='([1-6])'>\d\. /g,
        (m, n) => "<option value='" + n + "'>" + ICONS[n - 1] + " ")
      .replace("Калькулятор КБЖУ порции",
        "Калькулятор КБЖУ порции (калории, белки, жиры, углеводы)");
  };

  /* Рисунок калькулятора вместо 🧮 */
  const keys = [0, 1, 2].map(r => [0, 1, 2].map(c =>
    `<rect x='${15 + c * 12}' y='${30 + r * 9}' width='9' height='7' rx='2' fill='${c === 2 ? "#f59e0b" : "#f8fafc"}'/>`
  ).join("")).join("");
  const SVG = "data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>" +
    "<rect x='9' y='3' width='46' height='58' rx='9' fill='#2563eb'/>" +
    "<rect x='15' y='10' width='34' height='15' rx='3' fill='#bbf7d0'/>" +
    "<path d='M36 17h9' stroke='#14532d' stroke-width='3'/>" +
    keys + "</svg>");

  function drawIcon() {
    if (!document.getElementById("fd-preset")) return;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (n.nodeValue.includes("🧮") && n.parentNode.nodeName !== "OPTION") nodes.push(n);
    }
    nodes.forEach(n => {
      const img = document.createElement("img");
      img.src = SVG;
      img.alt = "";
      img.style.cssText = "width:1.3em;height:1.3em;vertical-align:middle;";
      const parts = n.nodeValue.split("🧮");
      n.replaceWith(parts[0], img, parts.slice(1).join(""));
    });
  }
  new MutationObserver(drawIcon).observe(document.documentElement, { childList: true, subtree: true });
})();

