/* AURA ONE — Study & Languages. Lightweight, offline-friendly learning tools. */
(function () {
  "use strict";

  var phraseIndex = 0;
  var phrases = [
    { ru: "Здравствуйте!", en: "Hello!", ar: "مرحباً!", tr: "Hello / مرحباً" },
    { ru: "Как вас зовут?", en: "What is your name?", ar: "ما اسمك؟", tr: "What is your name? / ما اسمك؟" },
    { ru: "Сколько это стоит?", en: "How much does this cost?", ar: "كم سعر هذا؟", tr: "How much does this cost? / كم سعر هذا؟" },
    { ru: "Где находится ближайшая аптека?", en: "Where is the nearest pharmacy?", ar: "أين أقرب صيدلية؟", tr: "Where is the nearest pharmacy? / أين أقرب صيدلية؟" },
    { ru: "Помогите, пожалуйста.", en: "Please help me.", ar: "ساعدني من فضلك.", tr: "Please help me / ساعدني من فضلك" },
    { ru: "Я не понимаю.", en: "I don't understand.", ar: "أنا لا أفهم.", tr: "I don't understand / أنا لا أفهم" },
    { ru: "Говорите медленнее, пожалуйста.", en: "Please speak more slowly.", ar: "تحدث ببطء أكثر من فضلك.", tr: "Please speak more slowly / تحدث ببطء أكثر" },
    { ru: "Спасибо большое!", en: "Thank you very much!", ar: "شكراً جزيلاً!", tr: "Thank you very much / شكراً جزيلاً" }
  ];

  var words = {
    ru: ["Дом", "Вода", "Книга", "Друг", "Время", "Работа", "Семья", "Город"],
    en: ["House", "Water", "Book", "Friend", "Time", "Work", "Family", "City"],
    ar: ["بيت", "ماء", "كتاب", "صديق", "وقت", "عمل", "عائلة", "مدينة"]
  };

  var labels = {
    ru: { title:"🎓 Учёба и языки", intro:"Учитесь в своём темпе: практикуйте языки, задавайте вопросы ИИ и решайте задачи.", tutor:"🤖 ИИ-репетитор", phrase:"🌍 Разговорник", math:"➗ Математика", ask:"Задать вопрос", question:"Напишите тему или вопрос для объяснения…", answer:"Получить объяснение", from:"Язык оригинала", to:"Перевести на", text:"Введите текст…", translate:"Перевести", next:"Следующая фраза", word:"Слово дня", problem:"Введите пример, например: (25 + 15) × 3", solve:"Решить", result:"Результат", wait:"Готовлю объяснение…", empty:"Сначала введите текст.", err:"Не удалось выполнить запрос. Проверьте интернет и повторите попытку.", cost:"Для запроса к ИИ может потребоваться 1 💎." },
    en: { title:"🎓 Study & Languages", intro:"Learn at your own pace: practise languages, ask the AI tutor and solve problems.", tutor:"🤖 AI Tutor", phrase:"🌍 Phrasebook", math:"➗ Math", ask:"Ask a question", question:"Enter a topic or question to explain…", answer:"Explain", from:"From", to:"Translate to", text:"Enter text…", translate:"Translate", next:"Next phrase", word:"Word of the day", problem:"Enter a calculation, e.g. (25 + 15) × 3", solve:"Solve", result:"Result", wait:"Preparing an explanation…", empty:"Please enter some text first.", err:"The request failed. Check your connection and try again.", cost:"An AI request may use 1 💎." },
    ar: { title:"🎓 الدراسة واللغات", intro:"تعلّم حسب وتيرتك: تدرّب على اللغات واسأل المدرّس الذكي وحلّ المسائل.", tutor:"🤖 المدرّس الذكي", phrase:"🌍 كتاب المحادثة", math:"➗ الرياضيات", ask:"اكتب سؤالك", question:"اكتب موضوعاً أو سؤالاً لشرحه…", answer:"اشرح", from:"من اللغة", to:"الترجمة إلى", text:"اكتب النص…", translate:"ترجم", next:"العبارة التالية", word:"كلمة اليوم", problem:"اكتب عملية حسابية، مثال: (25 + 15) × 3", solve:"احسب", result:"النتيجة", wait:"جارٍ إعداد الشرح…", empty:"اكتب النص أولاً.", err:"تعذّر تنفيذ الطلب. تحقق من الإنترنت وحاول مرة أخرى.", cost:"قد يستهلك طلب الذكاء الاصطناعي 1 💎." }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c];
    });
  }

  function langOptions(selected) {
    return [ ["ru", "Русский"], ["en", "English"], ["ar", "العربية"] ].map(function (x) {
      return '<option value="' + x[0] + '"' + (selected === x[0] ? " selected" : "") + '>' + x[1] + '</option>';
    }).join("");
  }

  window.renderEdu = function (lang) {
    var L = labels[lang] || labels.en;
    var source = lang === "ar" ? "ar" : (lang === "en" ? "en" : "ru");
    return '<section class="edu-module">' +
      '<h2>' + L.title + '</h2><p style="color:var(--muted);line-height:1.5;margin:0 0 16px">' + L.intro + '</p>' +
      '<div class="edu-tabs" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-bottom:14px">' +
        '<button type="button" class="cbtn" style="padding:10px 4px;font-size:14px" onclick="eduShowTab(\'tutor\')">' + L.tutor + '</button>' +
        '<button type="button" class="cbtn" style="padding:10px 4px;font-size:14px" onclick="eduShowTab(\'phrase\')">' + L.phrase + '</button>' +
        '<button type="button" class="cbtn" style="padding:10px 4px;font-size:14px" onclick="eduShowTab(\'math\')">' + L.math + '</button>' +
      '</div>' +
      '<div id="edu-tutor" class="edu-panel">' +
        '<textarea id="edu-question" class="inp" rows="4" placeholder="' + L.question + '"></textarea>' +
        '<p style="font-size:13px;color:var(--muted);margin:-4px 0 10px">' + L.cost + '</p>' +
        '<button type="button" class="cbtn" onclick="eduAskTutor()">' + L.answer + '</button>' +
        '<div id="edu-answer" class="resbox" aria-live="polite"></div>' +
      '</div>' +
      '<div id="edu-phrase" class="edu-panel" style="display:none">' +
        '<div class="box" style="padding:16px;margin-bottom:12px"><div style="font-size:13px;color:var(--muted);margin-bottom:8px">' + L.word + '</div><div id="edu-word" style="font-size:25px;font-weight:800"></div><div id="edu-word-trans" style="margin-top:7px;color:var(--muted)"></div>' +
        '<button type="button" class="cbtn" style="margin-top:12px" onclick="nextEduWord()">' + L.next + '</button></div>' +
        '<label for="edu-from" style="display:block;margin-bottom:5px">' + L.from + '</label><select id="edu-from" class="inp">' + langOptions(source) + '</select>' +
        '<label for="edu-to" style="display:block;margin-bottom:5px">' + L.to + '</label><select id="edu-to" class="inp">' + langOptions(source === "ru" ? "en" : "ru") + '</select>' +
        '<textarea id="edu-translate-text" class="inp" rows="3" placeholder="' + L.text + '"></textarea>' +
        '<button type="button" class="cbtn" onclick="eduTranslate()">' + L.translate + '</button><div id="edu-translate-result" class="resbox" aria-live="polite"></div>' +
        '<div class="box" style="margin-top:14px;padding:16px"><div style="font-size:13px;color:var(--muted);margin-bottom:8px">' + L.phrase + '</div><div id="edu-phrase-text" style="font-size:18px;line-height:1.6"></div><div id="edu-phrase-sub" style="color:var(--muted);margin-top:6px"></div></div>' +
      '</div>' +
      '<div id="edu-math" class="edu-panel" style="display:none">' +
        '<input id="edu-math-input" class="inp" inputmode="decimal" placeholder="' + L.problem + '">' +
        '<button type="button" class="cbtn" onclick="eduSolveMath()">' + L.solve + '</button><div id="edu-math-result" class="resbox" aria-live="polite"></div>' +
      '</div>' +
      '</section>';
  };

  window.eduShowTab = function (tab) {
    ["tutor", "phrase", "math"].forEach(function (name) {
      var el = document.getElementById("edu-" + name);
      if (el) el.style.display = name === tab ? "block" : "none";
    });
    if (tab === "phrase") { nextEduWord(); eduShowPhrase(); }
  };

  window.nextEduWord = function () {
    var word = document.getElementById("edu-word");
    if (!word) return;
    var n = phraseIndex++ % words.ru.length;
    var current = words[(window.lang || document.documentElement.lang || "ru")] || words.ru;
    var others = ["ru", "en", "ar"].filter(function (x) { return x !== (window.lang || "ru"); });
    word.textContent = current[n];
    var trans = others.map(function (x) { return words[x][n]; }).join(" · ");
    var out = document.getElementById("edu-word-trans"); if (out) out.textContent = trans;
  };

  window.eduShowPhrase = function () {
    var a = document.getElementById("edu-phrase-text"), b = document.getElementById("edu-phrase-sub");
    if (!a || !b) return;
    var p = phrases[phraseIndex % phrases.length];
    a.textContent = p.ru;
    b.textContent = p.en + " · " + p.ar;
  };

  window.eduTranslate = async function () {
    var text = (document.getElementById("edu-translate-text") || {}).value || "";
    var from = (document.getElementById("edu-from") || {}).value || "ru";
    var to = (document.getElementById("edu-to") || {}).value || "en";
    var out = document.getElementById("edu-translate-result");
    var L = labels[document.documentElement.lang] || labels.en;
    if (!text.trim()) { out.style.display = "block"; out.textContent = L.empty; return; }
    out.style.display = "block"; out.textContent = L.wait;
    try {
      var url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text.trim()) + "&langpair=" + from + "|" + to;
      var data = await fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
      var result = data && data.responseData && data.responseData.translatedText;
      if (!result) throw new Error("No translation");
      out.textContent = result;
    } catch (e) { out.textContent = L.err; }
  };

  window.eduAskTutor = async function () {
    var input = document.getElementById("edu-question"), out = document.getElementById("edu-answer");
    var question = input && input.value.trim();
    var L = labels[document.documentElement.lang] || labels.en;
    if (!question) { out.style.display = "block"; out.textContent = L.empty; return; }
    if (typeof window.auraChat !== "function") { out.style.display = "block"; out.textContent = L.err; return; }
    if (typeof window.useAuraGems === "function" && !window.useAuraGems(1)) return;
    out.style.display = "block"; out.textContent = L.wait;
    try {
      var language = document.documentElement.lang || "ru";
      var system = language === "ru" ? "Ты терпеливый преподаватель. Объясняй на русском простыми словами, по шагам, с примерами и коротким итогом. Если это задача, покажи ход решения." :
        language === "ar" ? "أنت معلّم صبور. اشرح باللغة العربية ببساطة وخطوة بخطوة مع أمثلة وخلاصة قصيرة." :
        "You are a patient tutor. Explain in clear, simple English step by step, with examples and a short recap.";
      var answer = await window.auraChat([{ role:"system", content:system }, { role:"user", content:question }], { temperature:0.25, max_tokens:1800 });
      out.textContent = answer || L.err;
    } catch (e) { out.textContent = L.err; }
  };

  window.eduSolveMath = function () {
    var input = document.getElementById("edu-math-input"), out = document.getElementById("edu-math-result");
    var L = labels[document.documentElement.lang] || labels.en;
    var expr = input && input.value.trim();
    out.style.display = "block";
    if (!expr) { out.textContent = L.empty; return; }
    if (!/^[0-9+\-*/().,%\s]+$/.test(expr) || expr.length > 100) { out.textContent = L.err; return; }
    try {
      var tokens = expr.replace(/,/g, ".").match(/\d+(?:\.\d+)?|[()+\-*/%]/g) || [];
      if (tokens.join("") !== expr.replace(/,/g, ".").replace(/\s/g, "")) throw new Error("Invalid expression");
      var pos = 0;
      function factor() {
        var token = tokens[pos++];
        if (token === "+") return factor();
        if (token === "-") return -factor();
        if (token === "(") { var value = sum(); if (tokens[pos++] !== ")") throw new Error("Missing bracket"); return value; }
        if (!token || !/^\d+(?:\.\d+)?$/.test(token)) throw new Error("Expected number");
        var number = Number(token);
        if (tokens[pos] === "%") { pos++; number /= 100; }
        return number;
      }
      function product() {
        var value = factor();
        while (tokens[pos] === "*" || tokens[pos] === "/") {
          var op = tokens[pos++], right = factor();
          value = op === "*" ? value * right : value / right;
        }
        return value;
      }
      function sum() {
        var value = product();
        while (tokens[pos] === "+" || tokens[pos] === "-") {
          var op = tokens[pos++], right = product();
          value = op === "+" ? value + right : value - right;
        }
        return value;
      }
      var result = sum();
      if (pos !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid result");
      out.textContent = L.result + ": " + Number(result.toFixed(8));
    } catch (e) { out.textContent = L.err; }
  };
})();
