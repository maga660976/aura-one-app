window.renderFood = function(lang) {
  const L = {
    en: {
      t: "🍽️ Food & Kitchen (3 Tools)",
      m: ["1. AI Recipe from Fridge", "2. Smart Shopping List", "3. Kitchen Unit Converter"],
      phRec: "Enter products you have (e.g. chicken, rice, tomatoes)...",
      btnRec: "Find Recipe", phShop: "Add product (e.g. Milk, Bread)...", btnAdd: "+ Add",
      amt: "Amount (grams / ml)", convBtn: "Convert to Spoons / Cups"
    },
    ru: {
      t: "🍽️ Еда и Кухня (3 инструмента)",
      m: ["1. ИИ-Рецепт из продуктов в холодильнике", "2. Умный список покупок", "3. Кухонный конвертер мер (граммы/ложки)"],
      phRec: "Напишите, какие продукты есть (например: курица, рис, помидоры)...",
      btnRec: "Подобрать рецепт", phShop: "Добавить товар (например: Молоко, Хлеб)...", btnAdd: "+ Добавить",
      amt: "Вес / Объём (в граммах)", convBtn: "Перевести в ложки и стаканы"
    },
    ar: {
      t: "🍽️ الطعام والمطبخ (3 أدوات)",
      m: ["1. وصفات ذكية من مكونات الثلاجة", "2. قائمة التسوق الذكية", "3. محول مقادير المطبخ"],
      phRec: "اكتب المكونات المتوفرة لديك (مثلاً: دجاج، أرز، طماطم)...",
      btnRec: "اقترح وصفة", phShop: "أضف منتجاً (مثلاً: حليب، خبز)...", btnAdd: "+ إضافة",
      amt: "الكمية (بالجرام)", convBtn: "تحويل إلى ملاعق وأكواب"
    }
  }[lang];

  const opts = L.m.map((n, i) => `<option value="${i+1}">${n}</option>`).join("");
  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('fdt-',3,this.value,'fd-res')">${opts}</select>
    <div id="fdt-1">
      <textarea id="fd-in" class="inp" rows="3" placeholder="${L.phRec}"></textarea>
      <button class="cbtn" onclick="runFoodRec()">${L.btnRec}</button>
    </div>
    <div id="fdt-2" style="display:none">
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <input id="sh-in" class="inp" style="margin:0;" placeholder="${L.phShop}">
        <button class="cbtn" style="width:auto;padding:0 16px;" onclick="addShopItem()">${L.btnAdd}</button>
      </div>
      <div id="sh-list"></div>
    </div>
    <div id="fdt-3" style="display:none">
      ${inp("fd-g", L.amt)}
      <button class="cbtn" onclick="runFoodConv()">${L.convBtn}</button>
    </div>
    <div id="fd-res" class="resbox"></div>`;
};

window.runFoodRec = async function() {
  const q = document.getElementById("fd-in").value.trim(); if (!q) return;
  const out = document.getElementById("fd-res");
  const ld = { en: "Chef AI is creating a recipe...", ru: "Шеф-ИИ придумывает рецепт...", ar: "الشيف الذكي يحضر الوصفة..." }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${ld}</span>`;

  const sys = {
    en: "Write a short, delicious step-by-step recipe in English using these ingredients: ",
    ru: "Напиши грамотный, вкусный пошаговый рецепт на русском языке из этих продуктов: ",
    ar: "اكتب وصفة لذيذة وسهلة خطوة بخطوة باللغة العربية باستخدام هذه المكونات: "
  }[lang];

  const fallback = {
    en: `<b>Quick Homemade Dish</b><br><i>Ingredients: ${q}</i><br><br>1. Wash and prepare all selected ingredients, cutting large pieces into bite-sized portions.<br>2. Heat 1–2 tbsp of olive or vegetable oil in a pan over medium heat.<br>3. Cook the ingredients for 10–15 minutes until tender, adding salt, pepper, and spices to taste.<br>4. Simmer covered on low heat for 5–7 minutes. Serve hot!`,
    ru: `<b>Быстрое домашнее блюдо</b><br><i>Ингредиенты: ${q}</i><br><br>1. Подготовьте и промойте выбранные продукты, при необходимости нарежьте их удобными кусочками.<br>2. Разогрейте сковороду с 1–2 ст. ложками растительного или сливочного масла.<br>3. Обжарьте ингредиенты на среднем огне 10–15 минут до румяной корочки, добавив соль, перец и любимые специи.<br>4. Накройте крышкой и потомите на слабом огне ещё 5–7 минут (если в составе есть крупа, добавьте немного воды). Подавайте горячим!`,
    ar: `<b>طبق منزلي سريع ولذيذ</b><br><i>المكونات: ${q}</i><br><br>1. اغسل وجهّز المكونات المختارة وقطّعها إلى قطع متوسطة الحجم.<br>2. سخّن ملعقة أو ملعقتين من الزيت في مقلاة على نار متوسطة.<br>3. قلّب المكونات لمدة 10–15 دقيقة مع إضافة الملح والفلفل والبهارات حسب الرغبة.<br>4. غطِّ المقلاة واتركها على نار هادئة لمدة 5–7 دقائق، ثم قدّمها ساخنة!`
  }[lang];

  try {
    const host = ["text", "pollinations", "ai"].join(".");
    const u = "https://" + host + "/" + encodeURIComponent(sys + q) + "?model=openai";
    const ans = await fetch(u).then(r => r.text());
    if (ans && ans.length > 20 && !ans.trim().startsWith("{") && !ans.includes("404") && !ans.includes("BAD_REQUEST")) {
      out.innerHTML = ans.replace(/\n/g, "<br>");
    } else {
      out.innerHTML = fallback;
    }
  } catch (e) {
    out.innerHTML = fallback;
  }
};

window.renderShop = function() {
  const list = JSON.parse(localStorage.getItem("aura_shop") || "[]");
  const el = document.getElementById("sh-list"); if (!el) return;
  el.innerHTML = list.map((item, idx) => `
    <div style="display:flex;justify-content:space-between;align-items:center;background:#0f172a;padding:10px 12px;border-radius:10px;border:1px solid #334155;margin-bottom:6px;">
      <span onclick="toggleShop(${idx})" style="cursor:pointer;text-decoration:${item.d ? 'line-through' : 'none'};color:${item.d ? '#64748b' : '#fff'};">${item.d ? '✅' : '⬜'} ${item.t}</span>
      <button onclick="delShop(${idx})" style="background:none;border:none;color:#ef4444;font-weight:800;cursor:pointer;">✕</button>
    </div>`).join("");
};

window.addShopItem = function() {
  const inp = document.getElementById("sh-in"); const v = inp.value.trim(); if (!v) return;
  const list = JSON.parse(localStorage.getItem("aura_shop") || "[]");
  list.push({ t: v, d: false });
  localStorage.setItem("aura_shop", JSON.stringify(list));
  inp.value = ""; renderShop();
};

window.toggleShop = function(i) {
  const list = JSON.parse(localStorage.getItem("aura_shop") || "[]");
  list[i].d = !list[i].d; localStorage.setItem("aura_shop", JSON.stringify(list)); renderShop();
};

window.delShop = function(i) {
  const list = JSON.parse(localStorage.getItem("aura_shop") || "[]");
  list.splice(i, 1); localStorage.setItem("aura_shop", JSON.stringify(list)); renderShop();
};

window.runFoodConv = function() {
  const g = val("fd-g"); if (g <= 0) return;
  const out = document.getElementById("fd-res"); out.style.display = "block";
  const R = {
    en: ["Cups (250 ml):", "Tablespoons (15 g):", "Teaspoons (5 g):"],
    ru: ["Стаканов (250 мл):", "Столовых ложек (15 г):", "Чайных ложек (5 г):"],
    ar: ["أكواب (250 مل):", "ملاعق كبيرة (15 جم):", "ملاعق صغيرة (5 جم):"]
  }[lang];
  out.innerHTML = `${R[0]} <b style="color:#38bdf8">${(g / 250).toFixed(2)}</b><br>${R[1]} <b style="color:#22c55e">${(g / 15).toFixed(1)}</b><br>${R[2]} <b>${(g / 5).toFixed(1)}</b>`;
};
