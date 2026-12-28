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
      t: "💼 Бизнес и маркетинг (4 инструмента)",
      m: ["1. Бизнес-план и запуск с ИИ", "2. Продающие тексты и реклама", "3. Калькулятор окупаемости рекламы (ROI)", "4. Генератор названий и слоганов"],
      phIdea: "Опишите идею бизнеса (например: кофейня или онлайн-магазин)...",
      phAd: "Какой товар или услугу нужно продать?",
      phName: "Опишите суть вашего бренда или магазина...",
      btnGen: "Сгенерировать", spend: "Бюджет на рекламу", rev: "Выручка от рекламы", btnRoi: "Рассчитать окупаемость"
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

  window.bizL = L;
  window.bizLng = curLng;
  window.bizClose(); // если экран был открыт (например, при смене языка)

  const icons = ["💼", "📢", "📢", "🏷️"];
  const cards = L.m.map((n, i) => `<button type="button" onclick="bizOpen(${i + 1})" style="background:#1e293b;border:1px solid #334155;border-radius:14px;padding:16px 8px;color:#fff;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer;"><div style="font-size:30px;margin-bottom:8px;">${icons[i]}</div>${n.replace(/^\d+\.\s*/, "")}</button>`).join("");

  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${cards}</div>`;
};

window.bizDraft = window.bizDraft || {};

window.bizOpen = function (mode) {
  const L = window.bizL;
  window.bizClose();

  const field = "width:100%;box-sizing:border-box;margin:0;font-size:18px;";
  const num = (id, ph) => `<div style="position:relative;margin-bottom:12px;flex-shrink:0;"><input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}" style="${field}height:64px;"></div>`;

  const body = mode === 3
    ? `<div style="flex:1;min-height:0;overflow-y:auto;">${num("bz-s", L.spend)}${num("bz-r", L.rev)}<div id="bz-res" class="resbox"></div></div>`
    : `<div style="position:relative;flex:1;min-height:30%;display:flex;"><style>#bz-win [data-ph]:empty::before{content:attr(data-ph);color:#94a3b8;}</style><div id="bz-${mode}" class="inp" contenteditable="true" role="textbox" aria-multiline="true" data-ph="${[L.phIdea, L.phAd, "", L.phName][mode - 1]}" style="${field}height:100%;resize:none;overflow-y:auto;white-space:pre-wrap;text-align:start;"></div></div>
       <div id="bz-res" class="resbox" onclick="bizFull()" style="max-height:45%;overflow-y:auto;flex-shrink:0;"></div>`;

  const win = document.createElement("div");
  win.id = "bz-win";
  win.dir = window.bizLng === "ar" ? "rtl" : "ltr";
  win.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;background:#0f172a;color:#fff;display:flex;flex-direction:column;gap:10px;box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px));";
  win.innerHTML = `<div style="display:flex;align-items:center;gap:12px;">
      <button type="button" onclick="bizClose()" aria-label="Back" style="background:#1e293b;border:1px solid #334155;border-radius:10px;color:#fff;font-size:20px;padding:6px 14px;cursor:pointer;">${window.bizLng === "ar" ? "→" : "←"}</button>
      <b style="font-size:16px;">${L.m[mode - 1].replace(/^\d+\.\s*/, "")}</b></div>
    <div style="position:absolute;left:12px;right:12px;top:calc(68px + env(safe-area-inset-top,0px));bottom:calc(84px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;">${body}</div>
    <div style="position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;">
      <button type="button" aria-label="✕" onclick="bizClear(window.bizActive)" style="width:34px;height:34px;flex-shrink:0;border-radius:50%;border:0;background:#ef4444;color:#fff;font-size:16px;cursor:pointer;">✕</button>
      <button type="button" data-own="1" aria-label="🎤" data-label="🎤" onclick="bizMic(window.bizActive, this)" style="width:52px;height:52px;flex-shrink:0;border-radius:50%;border:1px solid #334155;background:#1e293b;font-size:24px;cursor:pointer;">🎤</button>
      <button type="button" class="cbtn" style="margin:0;flex:1;width:auto;" onclick="${mode === 3 ? "runBizRoi()" : `runBizAI(${mode})`}">${mode === 3 ? L.btnRoi : L.btnGen}</button>
    </div>`;
  document.body.appendChild(win);
  // другой скрипт приложения добавляет свой микрофон в поля: прячем всё, кроме нашего
  const hideExtraMics = () => win.querySelectorAll("*:not([data-own])").forEach((el) => {
    const t = el.textContent.trim();
    if (t.includes("🎤") && t.length <= 3) el.style.setProperty("display", "none", "important");
  });
  new MutationObserver(hideExtraMics).observe(win, { childList: true, subtree: true });
  hideExtraMics();
  document.body.style.overflow = "hidden";

  window.bizActive = mode === 3 ? "bz-s" : "bz-" + mode;
  // поле-блок ведёт себя как обычное: у него есть value
  win.querySelectorAll("[contenteditable]").forEach((f) => {
    Object.defineProperty(f, "value", { get: () => f.innerText, set: (v) => { f.textContent = v; } });
    f.addEventListener("input", () => { if (!f.innerText.trim()) f.textContent = ""; });
    f.addEventListener("paste", (e) => {
      e.preventDefault();
      document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
    });
  });
  win.querySelectorAll("[contenteditable], input").forEach((f) => {
    f.value = window.bizDraft[f.id] || "";
    f.addEventListener("focus", () => {
      window.bizActive = f.id;
      if (mode === 3) markActive();
    });
  });
  function markActive() {
    win.querySelectorAll("input").forEach((f) => { f.style.borderColor = f.id === window.bizActive ? "#38bdf8" : "#334155"; });
  }
  if (mode === 3) markActive();
};

// результат на весь экран
window.bizFull = function () {
  const win = document.getElementById("bz-win");
  const out = document.getElementById("bz-res");
  if (!win || !out || document.getElementById("bz-full-close")) return;
  if (document.activeElement) document.activeElement.blur(); // убираем клавиатуру
  const small = out.style.cssText;
  Object.assign(out.style, {
    position: "fixed", top: "0", left: "0", right: "0", bottom: "0", zIndex: "2",
    margin: "0", maxHeight: "none", border: "0", borderRadius: "0", overflowY: "auto",
    paddingTop: "calc(68px + env(safe-area-inset-top,0px))",
    paddingBottom: "calc(24px + env(safe-area-inset-bottom,0px))"
  });
  const x = document.createElement("button");
  x.id = "bz-full-close";
  x.type = "button";
  x.textContent = "✕";
  x.setAttribute("aria-label", "Close");
  x.style.cssText = "position:fixed;top:calc(12px + env(safe-area-inset-top,0px));inset-inline-end:12px;z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid #334155;background:#1e293b;color:#fff;font-size:20px;cursor:pointer;";
  x.onclick = () => {
    out.style.cssText = small;
    x.remove();
  };
  win.appendChild(x);
};

// **жирный** и заголовки # вместо значков разметки
window.bizFormat = function (text) {
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/^#{1,6}\s*(.+)$/gm, "<b>$1</b>")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/^(\s*)\* /gm, "$1• ");
};

window.bizClose = function () {
  if (window.bizRec) {
    window.bizRec.rec.abort();
    window.bizRec = null;
  }
  const win = document.getElementById("bz-win");
  if (!win) return;
  win.querySelectorAll("[contenteditable], input").forEach((f) => { window.bizDraft[f.id] = f.value; });
  win.remove();
  document.body.style.overflow = "";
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
    en: { no: "Voice input is not supported in this browser. Please type.", deny: "Allow microphone access in browser settings.", err: "Didn't catch that. Try again.", num: "No number heard. Say digits, e.g. 500." },
    ru: { no: "Этот браузер не поддерживает голосовой ввод. Напишите текстом.", deny: "Разрешите доступ к микрофону в настройках браузера.", err: "Не расслышал. Попробуйте ещё раз.", num: "Число не распознано. Назовите, например: 500." },
    ar: { no: "هذا المتصفح لا يدعم الإدخال الصوتي. يرجى الكتابة.", deny: "اسمح بالوصول إلى الميكروفون من إعدادات المتصفح.", err: "لم أسمع جيداً. حاول مرة أخرى.", num: "لم يتم التعرف على رقم. قل مثلاً: 500." }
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
    btn.textContent = "⏹";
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
  window.bizFull(); // сразу на весь экран
  out.scrollTop = 0;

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
      { role: "system", content: sys + " " + {
        en: "Use flawless spelling, grammar and punctuation. Proofread before answering.",
        ru: "Пиши грамотным, естественным русским языком, без орфографических, пунктуационных и стилистических ошибок. Не вставляй слова на других языках без необходимости. Перед ответом перепроверь текст.",
        ar: "اكتب بلغة عربية فصحى سليمة خالية من الأخطاء الإملائية والنحوية، وراجع النص قبل الإرسال."
      }[curLng] },
      { role: "user", content: q }
    ], { temperature: 0.3, max_tokens: 1800 });
    if (ans) out.innerHTML = window.bizFormat(ans);
    else out.textContent = { en: "Service busy, try again.", ru: "Сервер перегружен. Нажмите ещё раз.", ar: "الخادم مشغول، حاول مرة أخرى." }[curLng];
  } catch (e) {
    out.textContent = { en: "Network error.", ru: "Ошибка сети.", ar: "خطأ في الشبكة." }[curLng];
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
