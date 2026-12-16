window.renderScan = function(lang) {
  const L = {
    en: {
      t: "📄 Doc Scanner & Translator (4 Tools)",
      m: ["1. Universal AI Translator", "2. Photo to Text Scanner (OCR)", "3. Contract & Risk Checker", "4. Official Letter / Claim Writer"],
      phTr: "Enter text to translate...", to: "Translate to:",
      langs: ["English", "Russian", "Arabic", "Turkish", "Spanish", "German", "French", "Chinese"],
      phDoc: "Paste contract or terms text here to find hidden risks...",
      phLet: "Describe your situation (e.g. refund request, landlord notice)...",
      btnTr: "Translate", btnChk: "Check Risks", btnLet: "Write Document", copy: "📋 Copy", speak: "🔊 Listen",
      ocrHint: "Select photo of text (English / Russian / Arabic):"
    },
    ru: {
      t: "📄 Сканер и Переводчик (4 инструмента)",
      m: ["1. Умный переводчик (8 языков)", "2. Сканер текста с фото (OCR)", "3. Проверка договора на подвохи", "4. Генератор заявлений и писем"],
      phTr: "Введите текст для перевода...", to: "Перевести на:",
      langs: ["Русский", "Английский", "Арабский", "Турецкий", "Испанский", "Немецкий", "Французский", "Китайский"],
      phDoc: "Вставьте текст договора или правил мелким шрифтом...",
      phLet: "Опишите ситуацию (например: претензия на возврат денег или письмо арендодателю)...",
      btnTr: "Перевести", btnChk: "Проверить риски", btnLet: "Составить документ", copy: "📋 Копировать", speak: "🔊 Озвучить",
      ocrHint: "Выберите фото документа или вывески:"
    },
    ar: {
      t: "📄 ماسح المستندات والترجمة (4 أدوات)",
      m: ["1. المترجم الذكي (8 لغات)", "2. استخراج النص من الصور (OCR)", "3. فحص العقود وكشف المخاطر", "4. كتابة الرسائل والطلبات الرسمية"],
      phTr: "أدخل النص للترجمة...", to: "الترجمة إلى:",
      langs: ["العربية", "الإنجليزية", "الروسية", "التركية", "الإسبانية", "الألمانية", "الفرنسية", "الصينية"],
      phDoc: "الصق نص العقد أو الشروط لفحصها...",
      phLet: "اشرح طلبك (مثلاً: رسالة للمالك أو طلب استرجاع مبلغ)...",
      btnTr: "ترجمة", btnChk: "فحص المخاطر", btnLet: "كتابة المستند", copy: "📋 نسخ", speak: "🔊 استماع",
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
<!DOCTYPE html>
<html lang="ru" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>AURA ONE</title>
  <style>
    :root { --bg:#0f172a; --card:#1e293b; --text:#f8fafc; --muted:#94a3b8; --accent:#38bdf8; --gold:#f59e0b; }
    * { box-sizing:border-box; margin:0; padding:0; font-family:system-ui,-apple-system,sans-serif; }
    body { background:var(--bg); color:var(--text); padding:16px; min-height:100vh; }
    .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; padding-bottom:12px; border-bottom:1px solid #334155; }
    .brand { font-size:20px; font-weight:800; color:var(--accent); }
    .controls { display:flex; gap:8px; align-items:center; }
    .badge { background:#292524; border:1px solid var(--gold); color:var(--gold); padding:5px 10px; border-radius:10px; font-size:13px; font-weight:700; cursor:pointer; }
    .langs { display:flex; background:var(--card); border-radius:8px; padding:2px; }
    .lbtn { background:none; border:none; color:var(--muted); padding:5px 8px; font-size:12px; font-weight:700; border-radius:6px; cursor:pointer; }
    .lbtn.active { background:var(--accent); color:#0f172a; }
    .sub { font-size:14px; color:var(--muted); margin-bottom:16px; }
    .grid { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; }
    .tile { background:var(--card); border:1px solid #334155; border-radius:16px; padding:16px; min-height:115px; display:flex; flex-direction:column; justify-content:space-between; cursor:pointer; }
    .tile:active { transform:scale(0.97); }
    .icon { font-size:28px; margin-bottom:8px; }
    .title { font-size:15px; font-weight:700; margin-bottom:4px; }
    .desc { font-size:12px; color:var(--muted); }
    #mod-screen { display:none; }
    .back { background:var(--card); border:1px solid #334155; color:var(--text); padding:10px 14px; border-radius:10px; font-size:14px; margin-bottom:16px; cursor:pointer; }
    .box { background:var(--card); border:1px solid #334155; border-radius:16px; padding:20px; }
    .inp { width:100%; padding:12px; margin-bottom:10px; border-radius:10px; border:1px solid #475569; background:#0f172a; color:#fff; font-size:16px; }
    .cbtn { width:100%; padding:12px; border-radius:10px; border:none; background:#38bdf8; color:#0f172a; font-weight:800; font-size:16px; cursor:pointer; }
    .resbox { margin-top:16px; padding:14px; border-radius:10px; background:#0f172a; border:1px solid #334155; font-size:15px; line-height:1.6; display:none; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">AURA ONE</div>
    <div class="controls">
      <div class="badge" id="wallet-btn">💎 10</div>
      <div class="langs">
        <button class="lbtn" id="b-en">EN</button>
        <button class="lbtn" id="b-ru">RU</button>
        <button class="lbtn" id="b-ar">AR</button>
      </div>
    </div>
  </div>
  <div id="home">
    <p class="sub" id="sub-txt"></p>
    <div class="grid" id="grid"></div>
  </div>
  <div id="mod-screen">
    <button class="back" id="back-txt"></button>
    <div class="box" id="mod-box"></div>
  </div>
  <script src="app.js?v=5"></script>
  <script src="fitness.js?v=3"></script>
  <script src="space.js?v=2"></script>
  <script src="ai.js?v=3"></script>
  <script src="scan.js?v=1"></script>
</body>
</html>
          
