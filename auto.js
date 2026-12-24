window.renderAuto = function (lang) {
  const curLng = (lang === "ru" || lang === "ar" || lang === "en") ? lang : (window.lang || "en");
  const L = {
    en: {
      t: "🚗 Auto Helper (3 Tools)",
      m: ["1. OBD-II Error Code Decoder", "2. Fuel Cost & Consumption Calc", "3. Used Car Inspection Checklist"],
      phCode: "Enter error code (e.g. P0420, P0171, P0300)...", btnCode: "Decode Error",
      dist: "Distance (km)", cons: "Consumption (L / 100 km)", price: "Fuel Price (per 1 L)", btnFuel: "Calculate Trip",
      chk: ["Engine cold start (no smoke or knocking)", "Check all body panels for repaint / rust", "Test automatic/manual gearbox shifting smoothly", "Verify VIN code & legal documents", "Scan computer for hidden OBD errors"]
    },
    ru: {
      t: "🚗 Авто-Помощник (3 инструмента)",
      m: ["1. Расшифровка ошибок авто (OBD-II)", "2. Расчёт топлива и стоимости поездки", "3. Чек-лист проверки авто перед покупкой"],
      phCode: "Введите код ошибки (например: P0420, P0171, P0300)...", btnCode: "Расшифровать ошибку",
      dist: "Расстояние (км)", cons: "Расход (л на 100 км)", price: "Цена 1 литра топлива", btnFuel: "Рассчитать поездку",
      chk: ["Холодный запуск двигателя (без дыма и стуков)", "Проверка кузова и зазоров на следы ДТП и окраса", "Плавность переключения коробки передач (АКПП/МКПП)", "Сверка VIN-номера и юридическая чистота", "Компьютерная диагностика на скрытые ошибки"]
    },
    ar: {
      t: "🚗 مساعد السيارات (3 أدوات)",
      m: ["1. فحص أكواد أعطال السيارة (OBD-II)", "2. حاسبة استهلاك وتكلفة الوقود", "3. قائمة فحص السيارة المستعملة قبل الشراء"],
      phCode: "أدخل كود العطل (مثلاً: P0420, P0171)...", btnCode: "شرح العطل",
      dist: "المسافة (كم)", cons: "الاستهلاك (لتر لكل 100 كم)", price: "سعر لتر الوقود", btnFuel: "احسب التكلفة",
      chk: ["تشغيل المحرك وهو بارد (بدون دخان أو أصوات غريبة)", "فحص هيكل السيارة والدهان والتأكد من خلوها من الحوادث", "تجربة سلاسة ناقل الحركة (الجير)", "مطابقة رقم الشاصي (VIN) والأوراق الرسمية", "فحص كمبيوتر السيارة للكشف عن الأعطال المخفية"]
    }
  }[curLng];

  const numInp = (id, ph) => `<input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}">`;
  const opts = L.m.map((n, i) => `<option value="${i + 1}">${n}</option>`).join("");
  const chkHtml = L.chk.map(c => `<label style="display:flex;gap:10px;align-items:center;background:#0f172a;padding:12px;border-radius:10px;border:1px solid #334155;margin-bottom:8px;cursor:pointer;"><input type="checkbox" style="width:18px;height:18px;"><span>${c}</span></label>`).join("");

  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('aut-',3,this.value,'au-res')">${opts}</select>
    <div id="aut-1">
      <input id="au-code" class="inp" placeholder="${L.phCode}" style="text-transform:uppercase;">
      <button type="button" class="cbtn" onclick="runAutoCode()">${L.btnCode}</button>
    </div>
    <div id="aut-2" style="display:none">
      ${numInp("au-d", L.dist)}${numInp("au-c", L.cons)}${numInp("au-p", L.price)}
      <button type="button" class="cbtn" onclick="runAutoFuel()">${L.btnFuel}</button>
    </div>
    <div id="aut-3" style="display:none">${chkHtml}</div>
    <div id="au-res" class="resbox"></div>`;
};

window.runAutoCode = async function () {
  const curLng = (window.lang === "ru" || window.lang === "ar" || window.lang === "en") ? window.lang : "en";
  const codeEl = document.getElementById("au-code");
  const out = document.getElementById("au-res");
  const code = codeEl ? codeEl.value.trim().toUpperCase() : "";
  if (!code || !out) return;

  const ld = { en: "Decoding OBD error...", ru: "Расшифровываю код ошибки...", ar: "جاري فحص الكود..." }[curLng];
  out.style.display = "block";
  out.style.whiteSpace = "pre-wrap";
  out.textContent = ld;

  const sys = {
    en: `Explain car OBD-II diagnostic code ${code} clearly in English: 1) Meaning, 2) Main causes, 3) Is it safe to drive?`,
    ru: `Объясни автомобильный код ошибки OBD-II ${code} понятно на русском языке: 1) Что означает, 2) Главные причины, 3) Можно ли ехать дальше?`,
    ar: `اشرح كود عطل السيارة OBD-II ${code} بوضوح باللغة العربية: 1) المعنى، 2) الأسباب الرئيسية، 3) هل القيادة آمنة؟`
  }[curLng];

  try {
    if (typeof window.auraChat !== "function") throw new Error("No AI");
    const ans = await window.auraChat([
      { role: "system", content: sys },
      { role: "user", content: code }
    ], { temperature: 0.25, max_tokens: 1200 });
    out.textContent = ans || "Check code format (e.g. P0420).";
  } catch (e) {
    out.textContent = "Service busy. Try again.";
  }
};

window.runAutoFuel = function () {
  const curLng = (window.lang === "ru" || window.lang === "ar" || window.lang === "en") ? window.lang : "en";
  const gNum = (id) => { const el = document.getElementById(id); return el ? (parseFloat(el.value) || 0) : 0; };
  const d = gNum("au-d"), c = gNum("au-c"), p = gNum("au-p");
  if (d <= 0 || c <= 0) return;

  const liters = (d / 100) * c, cost = liters * p;
  const R = {
    en: ["Fuel needed:", "L", "Trip cost:"],
    ru: ["Понадобится топлива:", "л", "Стоимость поездки:"],
    ar: ["الوقود المطلوب:", "لتر", "تكلفة الرحلة:"]
  }[curLng];
  const out = document.getElementById("au-res");
  if (!out) return;
  out.style.display = "block";
  out.style.whiteSpace = "normal";
  out.innerHTML = `${R[0]} <b style="color:#38bdf8">${liters.toFixed(1)} ${R[1]}</b>` + (p > 0 ? `<br>${R[2]} <b style="color:#22c55e">${cost.toFixed(2)}</b>` : "");
};
