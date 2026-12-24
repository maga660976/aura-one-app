/* AURA ONE — Doc Scanner, OCR & Universal Translator */
(function () {
  "use strict";

  let isScanBusy = false;

  function getCurLang(fallback) {
    const l = fallback || window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "en";
  }

  function fetchWithTimeout(url, timeoutMs) {
    const ms = timeoutMs || 12000;
    if (typeof AbortController === "undefined") {
      return fetch(url);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(timer));
  }

  function makeCopyBtn(textToCopy, labelCopy, labelDone) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cbtn";
    btn.style.cssText = "margin-top:12px;background:#334155;color:#fff;padding:10px;font-size:15px;";
    btn.textContent = labelCopy;
    let resetTimer = null;

    btn.onclick = async () => {
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(textToCopy);
          copied = true;
        }
      } catch (e) {
        copied = false;
      }

      if (!copied && document.body) {
        const tmp = document.createElement("textarea");
        tmp.value = textToCopy;
        tmp.setAttribute("readonly", "");
        tmp.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(tmp);
      }

      btn.textContent = labelDone;
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { btn.textContent = labelCopy; }, 1500);
    };
    return btn;
  }

  window.renderScan = function (lang) {
    const curLng = getCurLang(lang);
    const L = {
      en: {
        t: "📄 Doc Scanner & Translator (4 Tools)",
        m: ["1. Universal Translator (8 Languages)", "2. Photo to Text Scanner (OCR)", "3. Contract & Risk Checker (1 💎)", "4. Official Letter / Claim Writer (1 💎)"],
        phTr: "Enter text to translate...", to: "Translate to:",
        langs: [
          ["en", "English"], ["ru", "Russian"], ["ar", "Arabic"], ["tr", "Turkish"],
          ["es", "Spanish"], ["de", "German"], ["fr", "French"], ["zh-CN", "Chinese"]
        ],
        phDoc: "Paste contract or terms text here to find hidden risks...",
        phLet: "Describe your situation (e.g. refund request, landlord notice)...",
        btnTr: "Translate", btnChk: "Check Risks", btnLet: "Write Document",
        ocrHint: "Select photo of text (English / Russian / Arabic):"
      },
      ru: {
        t: "📄 Сканер и Переводчик (4 инструмента)",
        m: ["1. Умный переводчик (8 языков)", "2. Сканер текста с фото (OCR)", "3. Проверка договора на подвохи (1 💎)", "4. Генератор заявлений и писем (1 💎)"],
        phTr: "Введите текст для перевода...", to: "Перевести на:",
        langs: [
          ["en", "Английский"], ["ru", "Русский"], ["ar", "Арабский"], ["tr", "Турецкий"],
          ["es", "Испанский"], ["de", "Немецкий"], ["fr", "Французский"], ["zh-CN", "Китайский"]
        ],
        phDoc: "Вставьте текст договора или правил мелким шрифтом...",
        phLet: "Опишите ситуацию (например: претензия на возврат денег или письмо арендодателю)...",
        btnTr: "Перевести", btnChk: "Проверить риски", btnLet: "Составить документ",
        ocrHint: "Выберите фото документа или вывески:"
      },
      ar: {
        t: "📄 ماسح المستندات والترجمة (4 أدوات)",
        m: ["1. المترجم الذكي (8 لغات)", "2. استخراج النص من الصور (OCR)", "3. فحص العقود وكشف المخاطر (1 💎)", "4. كتابة الرسائل والطلبات الرسمية (1 💎)"],
        phTr: "أدخل النص للترجمة...", to: "الترجمة إلى:",
        langs: [
          ["ar", "العربية"], ["en", "الإنجليزية"], ["ru", "الروسية"], ["tr", "التركية"],
          ["es", "الإسبانية"], ["de", "الألمانية"], ["fr", "الفرنسية"], ["zh-CN", "الصينية"]
        ],
        phDoc: "الصق نص العقد أو الشروط لفحصها...",
        phLet: "اشرح طلبك (مثلاً: رسالة للمالك أو طلب استرجاع مبلغ)...",
        btnTr: "ترجمة", btnChk: "فحص المخاطر", btnLet: "كتابة المستند",
        ocrHint: "اختر صورة تحتوي على نص:"
      }
    }[curLng];

    const opts = L.m.map((n, i) => "<option value='" + (i + 1) + "'>" + n + "</option>").join("");
    const lOpts = L.langs.map((item) => "<option value='" + item[0] + "'>" + item[1] + "</option>").join("");

    return "<h2 style='margin-bottom:12px;font-size:19px;'>" + L.t + "</h2>" +
      "<select class='inp' style='border-color:#38bdf8;font-weight:700;' onchange=\"swTab('sct-',4,this.value,'scn-res')\">" + opts + "</select>" +
      "<div id='sct-1'>" +
        "<textarea id='sc-tr-in' class='inp' rows='3' placeholder='" + L.phTr + "'></textarea>" +
        "<div style='font-size:13px;color:#94a3b8;margin-bottom:6px;'>" + L.to + "</div>" +
        "<select id='sc-tr-to' class='inp'>" + lOpts + "</select>" +
        "<button type='button' class='cbtn' onclick='runScanTr()'>" + L.btnTr + "</button>" +
      "</div>" +
      "<div id='sct-2' style='display:none'>" +
        "<div style='font-size:13px;color:#94a3b8;margin-bottom:8px;'>" + L.ocrHint + "</div>" +
        "<input type='file' accept='image/*' class='inp' onchange='runScanOcr(this)' />" +
      "</div>" +
      "<div id='sct-3' style='display:none'>" +
        "<textarea id='sc-chk-in' class='inp' rows='4' placeholder='" + L.phDoc + "'></textarea>" +
        "<button type='button' class='cbtn' onclick='runScanDoc(3)'>" + L.btnChk + "</button>" +
      "</div>" +
      "<div id='sct-4' style='display:none'>" +
        "<textarea id='sc-let-in' class='inp' rows='3' placeholder='" + L.phLet + "'></textarea>" +
        "<button type='button' class='cbtn' onclick='runScanDoc(4)'>" + L.btnLet + "</button>" +
      "</div>" +
      "<div id='scn-res' class='resbox'></div>";
  };

  function splitTextChunks(text, maxLen) {
    const chunks = [];
    let rest = text;
    while (rest.length > maxLen) {
      let cut = rest.lastIndexOf("\n", maxLen);
      if (cut < maxLen * 0.5) cut = rest.lastIndexOf(" ", maxLen);
      if (cut <= 0) cut = maxLen;
      chunks.push(rest.slice(0, cut));
      rest = rest.slice(cut).trimStart();
    }
    if (rest) chunks.push(rest);
    return chunks;
  }

  window.runScanTr = async function () {
    if (isScanBusy) return;
    const inEl = document.getElementById("sc-tr-in");
    const toEl = document.getElementById("sc-tr-to");
    const out = document.getElementById("scn-res");
    if (!inEl || !toEl || !out) return;

    const txt = inEl.value.trim();
    if (!txt) return;
    const toCode = toEl.value;
    const lng = getCurLang();

    const ld = { en: "Translating...", ru: "Перевожу...", ar: "جاري الترجمة..." }[lng];
    const cp = { en: "📋 Copy", ru: "📋 Копировать", ar: "📋 نسخ" }[lng];
    const done = { en: "✅ Copied!", ru: "✅ Скопировано!", ar: "✅ تم النسخ!" }[lng];

    isScanBusy = true;
    out.style.display = "block";
    out.style.whiteSpace = "normal";
    out.innerHTML = "<span style='color:#38bdf8'>" + ld + "</span>";

    try {
      const host = ["translate", "googleapis", "com"].join(".");
      const chunks = splitTextChunks(txt, 1500);
      const translatedParts = [];

      for (let i = 0; i < chunks.length; i++) {
        const u = "https://" + host + "/translate_a/single?client=gtx&sl=auto&tl=" + encodeURIComponent(toCode) + "&dt=t&q=" + encodeURIComponent(chunks[i]);
        const data = await fetchWithTimeout(u, 12000).then((r) => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        });
        const part = (data && data[0]) ? data[0].map((item) => item[0]).join("") : "";
        if (!part) throw new Error("Empty translation");
        translatedParts.push(part);
      }

      const ans = translatedParts.join("\n");
      const targetOut = document.getElementById("scn-res");
      if (!targetOut) return;
      targetOut.innerHTML = "";
      const resDiv = document.createElement("div");
      resDiv.dir = (toCode === "ar") ? "rtl" : "ltr";
      resDiv.style.cssText = "font-size:17px;white-space:pre-wrap;line-height:1.6;";
      resDiv.textContent = ans;

      targetOut.appendChild(resDiv);
      targetOut.appendChild(makeCopyBtn(ans, cp, done));
    } catch (e) {
      const targetOut = document.getElementById("scn-res");
      if (targetOut) {
        targetOut.textContent = { en: "Translation error. Check connection.", ru: "Ошибка перевода. Проверьте интернет.", ar: "خطأ في الترجمة. تحقق من الاتصال." }[lng];
      }
    } finally {
      isScanBusy = false;
    }
  };

  window.runScanOcr = function (input) {
    if (isScanBusy) return;
    const file = input && input.files && input.files[0];
    const out = document.getElementById("scn-res");
    if (!file || !out) return;

    const lng = getCurLang();
    if (file.type && !file.type.startsWith("image/")) {
      out.style.display = "block";
      out.textContent = { en: "Please select an image file.", ru: "Пожалуйста, выберите файл изображения (фото).", ar: "يرجى اختيار ملف صورة." }[lng];
      input.value = "";
      return;
    }

    const ld = { en: "Scanning image text (5-15 sec)...", ru: "Распознаю текст с фото (5-15 сек)...", ar: "جاري استخراج النص من الصورة..." }[lng];
    const cp = { en: "📋 Copy Text", ru: "📋 Скопировать текст", ar: "📋 نسخ النص" }[lng];
    const done = { en: "✅ Copied!", ru: "✅ Скопировано!", ar: "✅ تم النسخ!" }[lng];
    const errLoad = { en: "Failed to load OCR engine. Check internet.", ru: "Не удалось загрузить модуль сканера. Проверьте интернет.", ar: "فشل تحميل محرك المسح. تحقق من الإنترنت." }[lng];
    const errScan = { en: "Scan failed. Try a clearer photo.", ru: "Не удалось распознать текст. Попробуйте более чёткое фото.", ar: "فشل المسح. جرب صورة أوضح." }[lng];

    isScanBusy = true;
    out.style.display = "block";
    out.style.whiteSpace = "normal";
    out.innerHTML = "<span style='color:#38bdf8'>" + ld + "</span>";

    let settled = false;
    let loadTimer = null;

    const finish = () => {
      if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
      isScanBusy = false;
      try { input.value = ""; } catch (e) {}
    };

    const doOcr = () => {
      if (settled) return;
      settled = true;
      if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
      const ocrLang = lng === "ru" ? "rus+eng" : (lng === "ar" ? "ara+eng" : "eng");
      window.Tesseract.recognize(file, ocrLang).then(({ data: { text } }) => {
        const clean = (text || "").trim() || (lng === "ru" ? "Текст не найден." : (lng === "ar" ? "لم يتم العثور على نص." : "No text found."));
        const targetOut = document.getElementById("scn-res");
        if (targetOut) {
          targetOut.innerHTML = "";
          const resDiv = document.createElement("div");
          resDiv.style.cssText = "font-size:16px;white-space:pre-wrap;line-height:1.6;";
          resDiv.textContent = clean;
          targetOut.appendChild(resDiv);
          targetOut.appendChild(makeCopyBtn(clean, cp, done));
        }
        finish();
      }).catch(() => {
        const targetOut = document.getElementById("scn-res");
        if (targetOut) targetOut.textContent = errScan;
        finish();
      });
    };

    if (window.Tesseract) {
      doOcr();
      return;
    }

    let s = document.getElementById("tesseract-lib");
    if (!s) {
      const host = ["cdn", "jsdelivr", "net"].join(".");
      s = document.createElement("script");
      s.id = "tesseract-lib";
      s.src = "https://" + host + "/npm/tesseract.js@4/dist/tesseract.min.js";
      document.head.appendChild(s);
    }

    const onLoad = () => doOcr();
    const onError = () => {
      if (settled) return;
      settled = true;
      try { s.remove(); } catch (e) {}
      const targetOut = document.getElementById("scn-res");
      if (targetOut) targetOut.textContent = errLoad;
      finish();
    };

    s.addEventListener("load", onLoad, { once: true });
    s.addEventListener("error", onError, { once: true });

    loadTimer = setTimeout(() => {
      if (window.Tesseract) {
        doOcr();
      } else {
        s.removeEventListener("load", onLoad);
        s.removeEventListener("error", onError);
        try { s.remove(); } catch (e) {}
        onError();
      }
    }, 20000);
  };

  window.runScanDoc = async function (mode) {
    if (isScanBusy) return;
    const inEl = document.getElementById(mode === 3 ? "sc-chk-in" : "sc-let-in");
    const out = document.getElementById("scn-res");
    if (!inEl || !out) return;

    const txt = inEl.value.trim();
    if (!txt) return;

    const lng = getCurLang();
    if (typeof window.auraChat !== "function") {
      out.style.display = "block";
      out.textContent = { en: "AI module not loaded. Reload page.", ru: "ИИ-модуль не загружен. Обновите страницу.", ar: "لم يتم تحميل وحدة الذكاء. أعد تحميل الصفحة." }[lng];
      return;
    }
    if (typeof window.useAuraGems === "function" && !window.useAuraGems(1)) return;

    const ld = { en: "Analyzing...", ru: "Анализирую...", ar: "جاري التحليل..." }[lng];
    const cp = { en: "📋 Copy", ru: "📋 Копировать", ar: "📋 نسخ" }[lng];
    const done = { en: "✅ Copied!", ru: "✅ Скопировано!", ar: "✅ تم النسخ!" }[lng];

    isScanBusy = true;
    out.style.display = "block";
    out.style.whiteSpace = "normal";
    out.innerHTML = "<span style='color:#38bdf8'>" + ld + "</span>";

    const sys = {
      en: mode === 3
        ? "You are a sharp legal analyst. Find hidden risks, penalties, auto-renewals, or unfair clauses in this contract in clear English."
        : "You are an expert legal writer. Write a formal, polite, well-structured official letter or claim in English based on the user's situation.",
      ru: mode === 3
        ? "Ты внимательный юрист. Найди скрытые риски, штрафы, автопродления и невыгодные пункты в этом договоре или правилах на русском языке."
        : "Ты опытный юрист. Составь грамотное, вежливое и структурированное официальное заявление, претензию или письмо на русском языке по описанной ситуации.",
      ar: mode === 3
        ? "أنت مستشار قانوني دقيق. حدد المخاطر الخفية والغرامات والبنود غير العادلة في هذا العقد باللغة العربية."
        : "أنت كاتب قانوني محترف. اكتب خطاباً رسمياً مهذباً ومنظماً باللغة العربية بناءً على وصف المستخدم."
    }[lng];

    try {
      const ans = await window.auraChat([
        { role: "system", content: sys },
        { role: "user", content: txt }
      ], { temperature: 0.25 });

      const cleanAns = ans || { en: "Empty AI response.", ru: "Пустой ответ ИИ.", ar: "رد فارغ من الذكاء الاصطناعي." }[lng];
      const targetOut = document.getElementById("scn-res");
      if (!targetOut) return;
      targetOut.innerHTML = "";
      const resDiv = document.createElement("div");
      resDiv.dir = (lng === "ar") ? "rtl" : "ltr";
      resDiv.style.cssText = "font-size:16px;white-space:pre-wrap;line-height:1.6;";
      resDiv.textContent = cleanAns;

      targetOut.appendChild(resDiv);
      if (ans) targetOut.appendChild(makeCopyBtn(cleanAns, cp, done));
    } catch (e) {
      const targetOut = document.getElementById("scn-res");
      if (targetOut) {
        targetOut.style.whiteSpace = "pre-wrap";
        targetOut.textContent = ({ en: "AI Error: ", ru: "Ошибка ИИ: ", ar: "خطأ: " }[lng]) + (e && e.message ? e.message : "network error");
      }
    } finally {
      isScanBusy = false;
    }
  };
})();
