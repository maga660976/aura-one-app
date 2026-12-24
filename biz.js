window.renderBiz = function (lang) {
  const curLng = (lang === "ru" || lang === "ar" || lang === "en") ? lang : (window.lang || "en");
  const L = {
    en: {
      t: "💼 Business & Marketing (4 Tools)",
      m: ["1. AI Business Plan & Idea", "2. Sales Ad & Copywriter", "3. Advertising ROI & Profit Calc", "4. Product Name & Slogan Generator"],
      phIdea: "Describe your business idea or niche (e.g. coffee shop in Cairo)...",
      phAd: "Describe product/service to sell...",
      phName: "Describe your brand or shop...",
      btnGen: "Generate", spend: "Ad Budget ($)", rev: "Revenue from Ads ($)", btnRoi: "Calculate ROI"
    },
    ru: {
      t: "💼 Бизнес и Маркетинг (4 инструмента)",
      m: ["1. ИИ Бизнес-план и запуск", "2. Продающие тексты и реклама", "3. Калькулятор окупаемости рекламы (ROI)", "4. Генератор названий и слоганов"],
      phIdea: "Опишите идею бизнеса (например: кофейня или онлайн-магазин)...",
      phAd: "Какой товар или услугу нужно продать?",
      phName: "Опишите суть вашего бренда или магазина...",
      btnGen: "Сгенерировать", spend: "Бюджет на рекламу", rev: "Выручка с рекламы", btnRoi: "Рассчитать окупаемость"
    },
    ar: {
      t: "💼 الأعمال والتسويق (4 أدوات)",
      m: ["1. خطة عمل ذكية للمشاريع", "2. كتابة الإعلانات التسويقية", "3. حاسبة عائد الإعلانات (ROI)", "4. ابتكار أسماء وشعارات تجارية"],
      phIdea: "صف فكرة مشروعك (مثلاً: مقهى أو متجر إلكتروني)...",
      phAd: "ما المنتج أو الخدمة التي تريد تسويقها؟",
      phName: "صف نشاطك التجاري لاقتراح أسماء...",
      btnGen: "إنشاء", spend: "ميزانية الإعلان", rev: "إيرادات الإعلان", btnRoi: "احسب العائد"
    }
  }[curLng];

  const numInp = (id, ph) => `<input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}">`;
  const opts = L.m.map((n, i) => `<option value="${i + 1}">${n}</option>`).join("");

  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('bzt-',4,this.value,'bz-res')">${opts}</select>
    <div id="bzt-1"><textarea id="bz-1" class="inp" rows="3" placeholder="${L.phIdea}"></textarea><button type="button" class="cbtn" onclick="runBizAI(1)">${L.btnGen}</button></div>
    <div id="bzt-2" style="display:none"><textarea id="bz-2" class="inp" rows="3" placeholder="${L.phAd}"></textarea><button type="button" class="cbtn" onclick="runBizAI(2)">${L.btnGen}</button></div>
    <div id="bzt-3" style="display:none">${numInp("bz-s", L.spend)}${numInp("bz-r", L.rev)}<button type="button" class="cbtn" onclick="runBizRoi()">${L.btnRoi}</button></div>
    <div id="bzt-4" style="display:none"><textarea id="bz-4" class="inp" rows="3" placeholder="${L.phName}"></textarea><button type="button" class="cbtn" onclick="runBizAI(4)">${L.btnGen}</button></div>
    <div id="bz-res" class="resbox"></div>`;
};

window.runBizAI = async function (mode) {
  const curLng = (window.lang === "ru" || window.lang === "ar" || window.lang === "en") ? window.lang : "en";
  const el = document.getElementById("bz-" + mode);
  const out = document.getElementById("bz-res");
  const q = el ? el.value.trim() : "";
  if (!q || !out) return;

  const ld = { en: "AI Strategist is working...", ru: "Бизнес-ИИ готовит расчёт...", ar: "مستشار الأعمال يجهز الخطة..." }[curLng];
  out.style.display = "block";
  out.style.whiteSpace = "pre-wrap";
  out.textContent = ld;

  const sys = {
    en: {
      1: "Write a concise 5-step startup launch plan with budget tips in English.",
      2: "Write a high-converting sales post with strong call-to-action in English.",
      4: "Suggest 7 catchy, modern brand names and slogans in English."
    },
    ru: {
      1: "Составь чёткий пошаговый план запуска бизнеса (5 шагов + советы по экономии) на русском языке.",
      2: "Напиши сильный продающий рекламный пост с призывом к действию на русском языке.",
      4: "Придумай 7 ярких, запоминающихся названий бренда и слоганов на русском языке."
    },
    ar: {
      1: "اكتب خطة عمل واضحة من 5 خطوات لبدء المشروع باللغة العربية.",
      2: "اكتب إعلاناً تسويقياً احترافياً جذاباً باللغة العربية.",
      4: "اقترح 7 أسماء تجارية مميزة وشعارات تسويقية باللغة العربية."
    }
  }[curLng][mode];

  try {
    if (typeof window.auraChat !== "function") throw new Error("No AI");
    const ans = await window.auraChat([
      { role: "system", content: sys },
      { role: "user", content: q }
    ], { temperature: 0.45, max_tokens: 1800 });
    out.textContent = ans || { en: "Service busy, try again.", ru: "Сервер перегружен, нажмите ещё раз.", ar: "الخادم مشغول، حاول مرة أخرى." }[curLng];
  } catch (e) {
    out.textContent = "Network error.";
  }
};

window.runBizRoi = function () {
  const curLng = (window.lang === "ru" || window.lang === "ar" || window.lang === "en") ? window.lang : "en";
  const gNum = (id) => { const el = document.getElementById(id); return el ? (parseFloat(el.value) || 0) : 0; };
  const s = gNum("bz-s"), r = gNum("bz-r");
  if (s <= 0) return;

  const profit = r - s, roi = ((profit / s) * 100).toFixed(1);
  const R = {
    en: ["Net Profit:", "Advertising ROI:", "Profitable!", "Loss!"],
    ru: ["Чистая прибыль:", "Окупаемость рекламы (ROI):", "Реклама окупается!", "Убыток!"],
    ar: ["صافي الربح:", "عائد الاستثمار الإعلاني:", "إعلان مربح!", "خسارة!"]
  }[curLng];
  const out = document.getElementById("bz-res");
  if (!out) return;
  out.style.display = "block";
  out.style.whiteSpace = "normal";
  const col = profit >= 0 ? "#22c55e" : "#ef4444";
  out.innerHTML = `${R[0]} <b style="color:${col}">${profit.toFixed(2)}</b><br>${R[1]} <b style="color:#38bdf8">${roi}%</b> (${profit >= 0 ? R[2] : R[3]})`;
};
