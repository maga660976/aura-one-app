window.renderBiz = function (lang) {
  const curLng = (lang === "ru" || lang === "ar" || lang === "en") ? lang : (window.lang || "en");
  const L = {
    en: {
      t: "💼 Business & Marketing (4 Tools)",
      m: ["1. AI Business Plan & Idea", "2. Sales Ad & Copywriter", "3. Advertising ROI & Profit Calc", "4. Product Name & Slogan Generator"],
      phIdea: "Describe your business idea or niche (e.g. coffee shop in Cairo)...",
      phAd: "Describe product/service to sell...",
      phName: "Describe your brand or shop...",
      btnGen: "Generate", spend: "Ad Budget ($)", rev: "Revenue from Ads ($)", btnRoi: "Calculate ROI",
      mic: "🎤 Speak", clr: "🗑 Clear"
    },
    ru: {
      t: "💼 Бизнес и Маркетинг (4 инструмента)",
      m: ["1. ИИ Бизнес-план и запуск", "2. Продающие тексты и реклама", "3. Калькулятор окупаемости рекламы (ROI)", "4. Генератор названий и слоганов"],
      phIdea: "Опишите идею бизнеса (например: кофейня или онлайн-магазин)...",
      phAd: "Какой товар или услугу нужно продать?",
      phName: "Опишите суть вашего бренда или магазина...",
      btnGen: "Сгенерировать", spend: "Бюджет на рекламу", rev: "Выручка с рекламы", btnRoi: "Рассчитать окупаемость",
      mic: "🎤 Сказать голосом", clr: "🗑 Очистить"
    },
    ar: {
      t: "💼 الأعمال والتسويق (4 أدوات)",
      m: ["1. خطة عمل ذكية للمشاريع", "2. كتابة الإعلانات التسويقية", "3. حاسبة عائد الإعلانات (ROI)", "4. ابتكار أسماء وشعارات تجارية"],
      phIdea: "صف فكرة مشروعك (مثلاً: مقهى أو متجر إلكتروني)...",
      phAd: "ما المنتج أو الخدمة التي تريد تسويقها؟",
      phName: "صف نشاطك التجاري لاقتراح أسماء...",
      btnGen: "إنشاء", spend: "ميزانية الإعلان", rev: "إيرادات الإعلان", btnRoi: "احسب العائد",
      mic: "🎤 تحدث", clr: "🗑 مسح"
    }
  }[curLng];

  const btnCss = "flex:1;cursor:pointer;font-weight:700;";
  const micBtn = (id) => `<div style="display:flex;gap:8px;"><button type="button" class="inp" data-label="${L.mic}" style="${btnCss}border-color:#38bdf8;" onclick="bizMic('${id}', this)">${L.mic}</button><button type="button" class="inp" style="${btnCss}border-color:#ef4444;" onclick="bizClear('${id}')">${L.clr}</button></div>`;
  const txt = (n, ph) => `<textarea id="bz-${n}" class="inp" rows="3" placeholder="${ph}"></textarea>${micBtn("bz-" + n)}<button type="button" class="cbtn" onclick="runBizAI(${n})">${L.btnGen}</button>`;
  const numInp = (id, ph) => `<input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}">${micBtn(id)}`;
  const opts = L.m.map((n, i) => `<option value="${i + 1}">${n}</option>`).join("");

  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('bzt-',4,this.value,'bz-res')">${opts}</select>
    <div id="bzt-1">${txt(1, L.phIdea)}</div>
    <div id="bzt-2" style="display:none">${txt(2, L.phAd)}</div>
    <div id="bzt-3" style="display:none">${numInp("bz-s", L.spend)}${numInp("bz-r", L.rev)}<button type="button" class="cbtn" onclick="runBizRoi()">${L.btnRoi}</button></div>
    <div id="bzt-4" style="display:none">${txt(4, L.phName)}</div>
    <div id="bz-res" class="resbox"></div>`;
};

window.bizClear = function (id) {
  // сначала отменяем запись, чтобы распознанный текст не вернулся в поле
  if (window.bizRec) {
    window.bizRec.rec.abort();
    window.bizRec = null;
  }
  const field = document.getElementById(id);
  if (field) field.value = "";
  const out = document.getElementById("bz-res");
  if (out) {
    out.textContent = "";
    out.style.display = "none";
  }
};

window.bizMic = function (id, btn) {
  const curLng = (window.lang === "ru" || window.lang === "ar" || window.lang === "en") ? window.lang : "en";
  const M = {
    en: { on: "⏹ Listening... tap to stop", no: "Voice input is not supported in this browser. Please type.", deny: "Allow microphone access in browser settings.", err: "Didn't catch that. Try again.", num: "No number heard. Say digits, e.g. 500." },
    ru: { on: "⏹ Слушаю... нажмите, чтобы остановить", no: "Этот браузер не поддерживает голосовой ввод. Напишите текстом.", deny: "Разрешите доступ к микрофону в настройках браузера.", err: "Не расслышал. Попробуйте ещё раз.", num: "Число не распознано. Назовите, например: 500." },
    ar: { on: "⏹ أستمع... اضغط للإيقاف", no: "هذا المتصفح لا يدعم الإدخال الصوتي. يرجى الكتابة.", deny: "اسمح بالوصول إلى الميكروفون من إعدادات المتصفح.", err: "لم أسمع جيداً. حاول مرة أخرى.", num: "لم يتم التعرف على رقم. قل مثلاً: 500." }
  }[curLng];

  // повторное нажатие на любой микрофон останавливает запись
  if (window.bizRec) {
    const same = window.bizRec.btn === btn;
    window.bizRec.rec.stop();
    window.bizRec = null;
    if (same) return;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert(M.no);

  const field = document.getElementById(id);
  const rec = new SR();
  rec.lang = { en: "en-US", ru: "ru-RU", ar: "ar-EG" }[curLng];
  rec.interimResults = false;

  rec.onresult = (e) => {
    const said = Array.from(e.results).map((r) => r[0].transcript).join(" ").trim();
    if (!field || !said) return;
    if (field.type !== "number") {
      field.value = (field.value ? field.value.trim() + " " : "") + said;
      return;
    }
    const n = bizNumber(said);
    if (n === null) alert(M.num);
    else field.value = n;
  };
  rec.onerror = (e) => {
    if (e.error === "aborted") return;
    alert(e.error === "not-allowed" || e.error === "service-not-allowed" ? M.deny : M.err);
  };
  rec.onend = () => {
    btn.textContent = btn.dataset.label;
    if (window.bizRec && window.bizRec.rec === rec) window.bizRec = null;
  };

  try {
    rec.start();
    window.bizRec = { rec, btn };
    btn.textContent = M.on;
  } catch (e) {
    alert(M.err);
  }
};

// "5 000", "5 тысяч", "٥٠٠", "2,5 миллиона" -> число
window.bizNumber = function (text) {
  const s = text.toLowerCase()
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/٫/g, ".")
    .replace(/(\d)[\s\u00a0٬](?=\d{3}(\D|$))/g, "$1")
    .replace(/(\d),(?=\d{3}(\D|$))/g, "$1")
    .replace(/(\d),(\d)/g, "$1.$2");
  const m = s.match(/\d+(\.\d+)?/);
  if (!m) return null;
  const tail = s.slice(m.index + m[0].length).trim();
  const k = /^(тыс|thousand|k\b|ألف|الف|آلاف)/.test(tail) ? 1e3 : /^(млн|миллион|million|مليون|ملايين)/.test(tail) ? 1e6 : 1;
  return parseFloat(m[0]) * k;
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
