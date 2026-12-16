window.renderScan = function(lang) {
  const L = {
    en: {
      t: "📄 Doc Scanner & Translator (4 Tools)",
      m: ["1. Universal AI Translator", "2. Photo to Text Scanner (OCR)", "3. Contract & Risk Checker", "4. Official Letter / Claim Writer"],
      phTr: "Enter text to translate...", to: "Translate to:",
      langs: ["English", "Russian", "Arabic", "Turkish", "Spanish", "German", "French", "Chinese"],
      phDoc: "Paste contract or terms text here to find hidden risks...",
      phLet: "Describe your situation (e.g. refund request, landlord notice)...",
      btnTr: "Translate", btnChk: "Check Risks", btnLet: "Write Document",
      ocrHint: "Select photo of text (English / Russian / Arabic):"
    },
    ru: {
      t: "📄 Сканер и Переводчик (4 инструмента)",
      m: ["1. Умный переводчик (8 языков)", "2. Сканер текста с фото (OCR)", "3. Проверка договора на подвохи", "4. Генератор заявлений и писем"],
      phTr: "Введите текст для перевода...", to: "Перевести на:",
      langs: ["Русский", "Английский", "Арабский", "Турецкий", "Испанский", "Немецкий", "Французский", "Китайский"],
      phDoc: "Вставьте текст договора или правил мелким шрифтом...",
      phLet: "Опишите ситуацию (например: претензия на возврат денег или письмо арендодателю)...",
      btnTr: "Перевести", btnChk: "Проверить риски", btnLet: "Составить документ",
      ocrHint: "Выберите фото документа или вывески:"
    },
    ar: {
      t: "📄 ماسح المستندات والترجمة (4 أدوات)",
      m: ["1. المترجم الذكي (8 لغات)", "2. استخراج النص من الصور (OCR)", "3. فحص العقود وكشف المخاطر", "4. كتابة الرسائل والطلبات الرسمية"],
      phTr: "أدخل النص للترجمة...", to: "الترجمة إلى:",
      langs: ["العربية", "الإنجليزية", "الروسية", "التركية", "الإسبانية", "الألمانية", "الفرنسية", "الصينية"],
      phDoc: "الصق نص العقد أو الشروط لفحصها...",
      phLet: "اشرح طلبك (مثلاً: رسالة للمالك أو طلب استرجاع مبلغ)...",
      btnTr: "ترجمة", btnChk: "فحص المخاطر", btnLet: "كتابة المستند",
      ocrHint: "اختر صورة تحتوي على نص:"
    }
  }[lang];

  const opts = L.m.map((n, i) => `<option value="${i+1}">${n}</option>`).join("");
  const targetLangs = ["English", "Russian", "Arabic", "Turkish", "Spanish", "German", "French", "Chinese"];
  const lOpts = L.langs.map((name, i) => `<option value="${targetLangs[i]}">${name}</option>`).join("");

  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('sct-',4,this.value,'scn-res')">${opts}</select>
    <div id="sct-1">
      <textarea id="sc-tr-in" class="inp" rows="3" placeholder="${L.phTr}"></textarea>
      <div style="font-size:13px;color:#94a3b8;margin-bottom:6px;">${L.to}</div>
      <select id="sc-tr-to" class="inp">${lOpts}</select>
      <button class="cbtn" onclick="runScanTr()">${L.btnTr}</button>
    </div>
    <div id="sct-2" style="display:none">
      <div style="font-size:13px;color:#94a3b8;margin-bottom:8px;">${L.ocrHint}</div>
      <input type="file" accept="image/*" class="inp" onchange="runScanOcr(this)" />
    </div>
    <div id="sct-3" style="display:none">
      <textarea id="sc-chk-in" class="inp" rows="4" placeholder="${L.phDoc}"></textarea>
      <button class="cbtn" onclick="runScanDoc(3)">${L.btnChk}</button>
    </div>
    <div id="sct-4" style="display:none">
      <textarea id="sc-let-in" class="inp" rows="3" placeholder="${L.phLet}"></textarea>
      <button class="cbtn" onclick="runScanDoc(4)">${L.btnLet}</button>
    </div>
    <div id="scn-res" class="resbox"></div>`;
};

window.runScanTr = async function() {
  const txt = document.getElementById("sc-tr-in").value.trim(); if (!txt) return;
  const target = document.getElementById("sc-tr-to").value;
  const out = document.getElementById("scn-res");
  const ld = { en: "Translating...", ru: "Перевожу...", ar: "جاري الترجمة..." }[lang];
  const cp = { en: "📋 Copy", ru: "📋 Копировать", ar: "📋 نسخ" }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${ld}</span>`;
  try {
    const prompt = `Translate the following text accurately into ${target}. Output ONLY the translation without extra comments:\n` + txt;
    const u = atob("aHR0cHM6Ly90ZXh0LnBvbGxpbmF0aW9ucy5haS8=") + encodeURIComponent(prompt);
    const ans = await fetch(u).then(r => r.text());
    out.innerHTML = `<div id="tr-out-txt">${ans.replace(/\n/g, "<br>")}</div>
      <button class="cbtn" style="margin-top:12px;background:#334155;color:#fff;padding:8px;" onclick="navigator.clipboard.writeText(document.getElementById('tr-out-txt').innerText)">${cp}</button>`;
  } catch (e) { out.innerHTML = "Error. Try again."; }
};

window.runScanOcr = function(input) {
  const file = input.files && input.files[0]; if (!file) return;
  const out = document.getElementById("scn-res");
  const ld = { en: "Scanning image text (5-15 sec)...", ru: "Распознаю текст с фото (5-15 сек)...", ar: "جاري استخراج النص من الصورة..." }[lang];
  const cp = { en: "📋 Copy Text", ru: "📋 Скопировать текст", ar: "📋 نسخ النص" }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${ld}</span>`;
  const doOcr = () => {
    const ocrLang = lang === "ru" ? "rus+eng" : (lang === "ar" ? "ara+eng" : "eng");
    window.Tesseract.recognize(file, ocrLang).then(({ data: { text } }) => {
      const clean = text.trim() || "No text found.";
      out.innerHTML = `<div id="ocr-out">${clean.replace(/\n/g, "<br>")}</div>
        <button class="cbtn" style="margin-top:12px;background:#334155;color:#fff;padding:8px;" onclick="navigator.clipboard.writeText(document.getElementById('ocr-out').innerText)">${cp}</button>`;
    }).catch(() => { out.innerHTML = "Scan failed. Try clearer photo."; });
  };
  if (window.Tesseract) { doOcr(); }
  else {
    const s = document.createElement("script");
    s.src = atob("aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS90ZXNzZXJhY3QuanNAMC9kaXN0L3Rlc3NlcmFjdC5taW4uanM=");
    s.onload = doOcr;
    document.head.appendChild(s);
  }
};

window.runScanDoc = async function(mode) {
  const txt = document.getElementById(mode === 3 ? "sc-chk-in" : "sc-let-in").value.trim(); if (!txt) return;
  const out = document.getElementById("scn-res");
  const ld = { en: "Analyzing...", ru: "Анализирую...", ar: "جاري التحليل..." }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${ld}</span>`;
  const sys = {
    en: mode === 3 ? "Analyze this contract/text in English and list any hidden risks, penalties, or unfair clauses clearly:" : "Write a formal, polite official letter or claim in English for this situation:",
    ru: mode === 3 ? "Проверь этот договор или текст на русском языке: выдели скрытые риски, штрафы, автопродления и опасные для клиента пункты:" : "Составь грамотное официальное заявление, претензию или деловое письмо на русском языке по ситуации:",
    ar: mode === 3 ? "افحص هذا العقد أو النص باللغة العربية وحدد أي مخاطر خفية أو غرامات أو شروط غير عادلة بوضوح:" : "اكتب خطاباً رسمياً أو طلباً مهذباً باللغة العربية لهذه الحالة:"
  }[lang];
  try {
    const u = atob("aHR0cHM6Ly90ZXh0LnBvbGxpbmF0aW9ucy5haS8=") + encodeURIComponent(sys + "\n" + txt);
    const ans = await fetch(u).then(r => r.text());
    out.innerHTML = ans.replace(/\n/g, "<br>");
  } catch (e) { out.innerHTML = "Error. Try again."; }
};
