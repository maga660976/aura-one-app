/* AURA ONE — Study & Languages: для школьников любого класса. */
(function () {
  "use strict";

  var cur = "ru";

  /* ---------- Данные: слова и фразы (ru | en | ar) ---------- */
  function parse(s) { return s.split(";").map(function (x) { var p = x.split("|"); return { ru: p[0].trim(), en: p[1].trim(), ar: p[2].trim() }; }); }

  var topicNames = {
    family: { ru: "Семья", en: "Family", ar: "العائلة" }, food: { ru: "Еда", en: "Food", ar: "الطعام" },
    school: { ru: "Школа", en: "School", ar: "المدرسة" }, numbers: { ru: "Числа", en: "Numbers", ar: "الأرقام" },
    colors: { ru: "Цвета", en: "Colors", ar: "الألوان" }, travel: { ru: "Путешествие", en: "Travel", ar: "السفر" }
  };
  var WORDS = {
    family: parse("Мама|Mother|أم;Папа|Father|أب;Брат|Brother|أخ;Сестра|Sister|أخت;Бабушка|Grandmother|جدة;Дедушка|Grandfather|جد;Дочь|Daughter|ابنة;Сын|Son|ابن"),
    food: parse("Хлеб|Bread|خبز;Молоко|Milk|حليب;Яблоко|Apple|تفاحة;Рис|Rice|أرز;Мясо|Meat|لحم;Рыба|Fish|سمك;Яйцо|Egg|بيضة;Чай|Tea|شاي"),
    school: parse("Школа|School|مدرسة;Учитель|Teacher|معلم;Ученик|Student|طالب;Тетрадь|Notebook|دفتر;Ручка|Pen|قلم;Урок|Lesson|درس;Экзамен|Exam|امتحان;Доска|Board|سبورة"),
    numbers: parse("Один|One|واحد;Два|Two|اثنان;Три|Three|ثلاثة;Четыре|Four|أربعة;Пять|Five|خمسة;Шесть|Six|ستة;Семь|Seven|سبعة;Десять|Ten|عشرة"),
    colors: parse("Красный|Red|أحمر;Синий|Blue|أزرق;Зелёный|Green|أخضر;Жёлтый|Yellow|أصفر;Белый|White|أبيض;Чёрный|Black|أسود;Оранжевый|Orange|برتقالي;Серый|Gray|رمادي"),
    travel: parse("Паспорт|Passport|جواز سفر;Билет|Ticket|تذكرة;Гостиница|Hotel|فندق;Аэропорт|Airport|مطار;Вокзал|Station|محطة;Карта|Map|خريطة;Чемодан|Suitcase|حقيبة;Такси|Taxi|سيارة أجرة")
  };

  var phraseNames = {
    greet: { ru: "Знакомство", en: "Greetings", ar: "التحية" }, shop: { ru: "Магазин", en: "Shopping", ar: "التسوق" },
    way: { ru: "Дорога", en: "Directions", ar: "الطريق" }, help: { ru: "Помощь", en: "Help", ar: "المساعدة" },
    study: { ru: "На уроке", en: "In class", ar: "في الدرس" }
  };
  var PHRASES = {
    greet: parse("Здравствуйте!|Hello!|مرحباً!;Как дела?|How are you?|كيف حالك؟;Меня зовут…|My name is…|اسمي…;Очень приятно познакомиться.|Nice to meet you.|تشرفت بمعرفتك.;До свидания!|Goodbye!|مع السلامة!"),
    shop: parse("Сколько это стоит?|How much is this?|كم سعر هذا؟;Можно скидку?|Can I have a discount?|هل يمكن تخفيض السعر؟;Я возьму это.|I will take this.|سآخذ هذا.;Где касса?|Where is the cashier?|أين الصندوق؟;Спасибо большое!|Thank you very much!|شكراً جزيلاً!"),
    way: parse("Где находится вокзал?|Where is the station?|أين المحطة؟;Как пройти к аптеке?|How do I get to the pharmacy?|كيف أصل إلى الصيدلية؟;Это далеко?|Is it far?|هل هو بعيد؟;Поверните налево.|Turn left.|انعطف يساراً.;Идите прямо.|Go straight.|امش إلى الأمام."),
    help: parse("Помогите, пожалуйста.|Please help me.|ساعدني من فضلك.;Мне нужен врач.|I need a doctor.|أحتاج إلى طبيب.;Позвоните в скорую.|Call an ambulance.|اتصل بالإسعاف.;Я потерялся.|I am lost.|لقد ضللت الطريق.;Я не понимаю.|I do not understand.|أنا لا أفهم."),
    study: parse("Повторите, пожалуйста.|Please repeat.|أعد من فضلك.;Говорите медленнее.|Please speak slowly.|تحدث ببطء من فضلك.;Как это пишется?|How do you spell it?|كيف تُكتب هذه الكلمة؟;Что это значит?|What does it mean?|ماذا يعني هذا؟;Можно вопрос?|May I ask a question?|هل يمكنني طرح سؤال؟")
  };

  var SUBJECTS = {
    ru: ["Любой предмет", "Математика", "Русский язык", "Английский язык", "Арабский язык", "Физика", "Химия", "Биология", "История", "География", "Информатика"],
    en: ["Any subject", "Math", "Russian", "English", "Arabic", "Physics", "Chemistry", "Biology", "History", "Geography", "Computer science"],
    ar: ["أي مادة", "الرياضيات", "اللغة الروسية", "اللغة الإنجليزية", "اللغة العربية", "الفيزياء", "الكيمياء", "الأحياء", "التاريخ", "الجغرافيا", "المعلوماتية"]
  };
  var SPEECH = { ru: "ru-RU", en: "en-US", ar: "ar-SA" };

  var labels = {
    ru: { title: "🎓 Учёба и языки", intro: "Выберите, что хотите сделать. Всё подходит ученикам любого класса: от 1-го до 11-го.",
      tabs: ["🤖 Репетитор", "🃏 Слова", "💬 Фразы", "➗ Математика"],
      grade: "Ваш класс", gradeOpt: function (n) { return n + " класс"; }, adult: "Студент / взрослый", subject: "Предмет",
      question: "Напишите тему или задачу. Репетитор объяснит по шагам и подстроится под ваш класс.", explain: "Объяснить", quiz: "Проверь меня: 5 вопросов",
      cost: "Один запрос к ИИ стоит 1 💎.", wait: "Готовлю ответ…", empty: "Сначала введите текст.", err: "Не получилось. Проверьте интернет и повторите.",
      topic: "Тема", from: "Показывать на языке", flip: "Нажмите на карточку, чтобы увидеть перевод", speak: "🔊 Произнести", prev: "← Назад", next: "Дальше →",
      startQuiz: "Начать викторину", quizQ: "Выберите перевод слова", right: "Верно!", wrong: "Неверно. Правильно: ", score: "Счёт", done: "Викторина закончена. Результат: ", again: "Играть ещё",
      tr: "Переводчик", to: "Перевести на", text: "Введите текст…", translate: "Перевести", trNote: "Для длинных текстов результат может быть неточным.",
      calc: "Калькулятор", calcIn: "Пример, например: (25 + 15) × 3", solve: "Посчитать", result: "Результат",
      train: "Тренажёр", level: "Уровень", levels: ["1–2 класс: сложение и вычитание", "3–4 класс: умножение и деление", "5–6 класс: проценты и десятичные дроби", "7–9 класс: уравнения"],
      newQ: "Новый пример", check: "Проверить", yourAns: "Ваш ответ", streak: "Верных подряд", hints: ["Складывайте по разрядам, десятки с десятками.", "Вспомните таблицу умножения. Деление — действие, обратное умножению.", "Процент — это сотая часть. Чтобы найти p% от числа, умножьте на p и разделите на 100.", "Перенесите число без x вправо с противоположным знаком, затем разделите на число перед x."] },
    en: { title: "🎓 Study & Languages", intro: "Pick what you want to do. Everything suits students of any grade, from 1st to 11th.",
      tabs: ["🤖 Tutor", "🃏 Words", "💬 Phrases", "➗ Math"],
      grade: "Your grade", gradeOpt: function (n) { return "Grade " + n; }, adult: "College / adult", subject: "Subject",
      question: "Write a topic or a problem. The tutor explains step by step at your grade level.", explain: "Explain", quiz: "Quiz me: 5 questions",
      cost: "One AI request costs 1 💎.", wait: "Preparing the answer…", empty: "Please enter some text first.", err: "That did not work. Check your connection and try again.",
      topic: "Topic", from: "Show in", flip: "Tap the card to see the translation", speak: "🔊 Say it", prev: "← Back", next: "Next →",
      startQuiz: "Start quiz", quizQ: "Choose the translation", right: "Correct!", wrong: "Not quite. Answer: ", score: "Score", done: "Quiz finished. Result: ", again: "Play again",
      tr: "Translator", to: "Translate to", text: "Enter text…", translate: "Translate", trNote: "Long texts may be translated less accurately.",
      calc: "Calculator", calcIn: "Enter a calculation, e.g. (25 + 15) × 3", solve: "Calculate", result: "Result",
      train: "Practice", level: "Level", levels: ["Grades 1–2: add and subtract", "Grades 3–4: multiply and divide", "Grades 5–6: percent and decimals", "Grades 7–9: equations"],
      newQ: "New problem", check: "Check", yourAns: "Your answer", streak: "Correct in a row", hints: ["Add by place value: tens with tens, ones with ones.", "Recall the times table. Division is the opposite of multiplication.", "A percent is one hundredth. To find p% of a number, multiply by p and divide by 100.", "Move the number without x to the other side with the opposite sign, then divide by the number in front of x."] },
    ar: { title: "🎓 الدراسة واللغات", intro: "اختر ما تريد فعله. كل شيء مناسب لطلاب جميع الصفوف من الأول إلى الحادي عشر.",
      tabs: ["🤖 المدرّس", "🃏 كلمات", "💬 عبارات", "➗ رياضيات"],
      grade: "صفك", gradeOpt: function (n) { return "الصف " + n; }, adult: "طالب جامعي / بالغ", subject: "المادة",
      question: "اكتب موضوعاً أو مسألة. سيشرح المدرّس خطوة بخطوة بما يناسب صفك.", explain: "اشرح", quiz: "اختبرني: 5 أسئلة",
      cost: "طلب الذكاء الاصطناعي الواحد يكلّف 1 💎.", wait: "جارٍ إعداد الإجابة…", empty: "اكتب النص أولاً.", err: "لم ينجح الطلب. تحقق من الإنترنت وحاول مرة أخرى.",
      topic: "الموضوع", from: "العرض بلغة", flip: "اضغط على البطاقة لرؤية الترجمة", speak: "🔊 انطق", prev: "→ السابق", next: "← التالي",
      startQuiz: "ابدأ الاختبار", quizQ: "اختر الترجمة الصحيحة", right: "صحيح!", wrong: "غير صحيح. الصواب: ", score: "النتيجة", done: "انتهى الاختبار. نتيجتك: ", again: "العب مرة أخرى",
      tr: "المترجم", to: "الترجمة إلى", text: "اكتب النص…", translate: "ترجم", trNote: "قد تكون ترجمة النصوص الطويلة أقل دقة.",
      calc: "الآلة الحاسبة", calcIn: "اكتب عملية، مثال: (25 + 15) × 3", solve: "احسب", result: "النتيجة",
      train: "تدريب", level: "المستوى", levels: ["الصف 1–2: الجمع والطرح", "الصف 3–4: الضرب والقسمة", "الصف 5–6: النسبة المئوية والكسور العشرية", "الصف 7–9: المعادلات"],
      newQ: "مسألة جديدة", check: "تحقق", yourAns: "إجابتك", streak: "صحيحة متتالية", hints: ["اجمع حسب المنازل: العشرات مع العشرات.", "تذكّر جدول الضرب. القسمة عكس الضرب.", "النسبة المئوية جزء من مئة. لإيجاد p% من عدد اضرب في p ثم اقسم على 100.", "انقل العدد الذي بلا x إلى الطرف الآخر بإشارة معاكسة ثم اقسم على العدد أمام x."] }
  };

  function getLang() {
    var l = window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "ru";
  }
  function Lb() { return labels[cur] || labels.ru; }
  function $(id) { return document.getElementById(id); }
  function opts(list, sel) { return list.map(function (x, i) { return '<option value="' + x[0] + '"' + (String(x[0]) === String(sel) ? " selected" : "") + ">" + x[1] + "</option>"; }).join(""); }
  function langOptions(sel) { return opts([["ru", "Русский"], ["en", "English"], ["ar", "العربية"]], sel); }
  function say(text, lng) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = SPEECH[lng] || "en-US"; u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- Разметка ---------- */
  window.renderEdu = function (lang) {
    cur = (lang === "ru" || lang === "ar" || lang === "en") ? lang : getLang();
    var L = Lb();
    var tabBtns = ["tutor", "words", "phrases", "math"].map(function (t, i) {
      return '<button type="button" id="edu-tab-' + t + '" class="cbtn" style="padding:10px 2px;font-size:15px !important" onclick="eduShowTab(\'' + t + '\')">' + L.tabs[i] + '</button>';
    }).join("");
    var gradeOpts = [];
    for (var g = 1; g <= 11; g++) gradeOpts.push([g, L.gradeOpt(g)]);
    gradeOpts.push([12, L.adult]);
    var subj = SUBJECTS[cur].map(function (s, i) { return [i, s]; });
    var wTopics = Object.keys(WORDS).map(function (k) { return [k, topicNames[k][cur]]; });
    var pTopics = Object.keys(PHRASES).map(function (k) { return [k, phraseNames[k][cur]]; });
    var lvls = L.levels.map(function (s, i) { return [i, s]; });
    var small = "font-size:14px;color:var(--muted);margin:0 0 6px;display:block";
    return '<section class="edu-module" dir="' + (cur === "ar" ? "rtl" : "ltr") + '">' +
      '<h2>' + L.title + '</h2><p style="color:var(--muted);line-height:1.5;margin:0 0 14px;font-size:18px">' + L.intro + '</p>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:16px">' + tabBtns + '</div>' +

      '<div id="edu-tutor" class="edu-panel">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          '<div><label style="' + small + '">' + L.grade + '</label><select id="edu-grade" class="inp">' + opts(gradeOpts, 5) + '</select></div>' +
          '<div><label style="' + small + '">' + L.subject + '</label><select id="edu-subj" class="inp">' + opts(subj, 0) + '</select></div>' +
        '</div>' +
        '<textarea id="edu-question" class="inp" rows="4" placeholder="' + L.question + '"></textarea>' +
        '<p style="font-size:14px;color:var(--muted);margin:-4px 0 10px">' + L.cost + '</p>' +
        '<button type="button" class="cbtn" onclick="eduAskTutor(false)">' + L.explain + '</button>' +
        '<button type="button" class="cbtn" style="margin-top:8px;background:#334155;color:#f59e0b" onclick="eduAskTutor(true)">' + L.quiz + '</button>' +
        '<div id="edu-answer" class="resbox" style="white-space:pre-wrap" aria-live="polite"></div>' +
      '</div>' +

      '<div id="edu-words" class="edu-panel" style="display:none">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          '<div><label style="' + small + '">' + L.topic + '</label><select id="edu-wtopic" class="inp" onchange="eduWordTopic()">' + opts(wTopics, "family") + '</select></div>' +
          '<div><label style="' + small + '">' + L.from + '</label><select id="edu-wfrom" class="inp" onchange="eduWordDraw(false)">' + langOptions("ru") + '</select></div>' +
        '</div>' +
        '<div id="edu-card" onclick="eduWordDraw(true)" style="cursor:pointer;background:#0f172a;border:2px solid #38bdf8;border-radius:18px;padding:26px 12px;text-align:center;min-height:150px;margin-bottom:8px">' +
          '<div id="edu-card-main" style="font-size:38px;font-weight:800;line-height:1.3"></div><div id="edu-card-sub" style="margin-top:10px;font-size:22px;color:var(--muted);line-height:1.5"></div></div>' +
        '<div id="edu-card-count" style="text-align:center;font-size:15px;color:var(--muted);margin-bottom:8px"></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' +
          '<button type="button" class="cbtn" style="background:#334155;color:#fff;padding:12px 2px;font-size:16px !important" onclick="eduWordStep(-1)">' + L.prev + '</button>' +
          '<button type="button" class="cbtn" style="background:#22c55e;padding:12px 2px;font-size:16px !important" onclick="eduWordSpeak()">' + L.speak + '</button>' +
          '<button type="button" class="cbtn" style="background:#334155;color:#fff;padding:12px 2px;font-size:16px !important" onclick="eduWordStep(1)">' + L.next + '</button>' +
        '</div>' +
        '<div style="font-size:14px;color:var(--muted);margin:8px 0 14px;text-align:center">' + L.flip + '</div>' +
        '<div class="box" style="padding:14px"><div id="edu-quiz"></div></div>' +
      '</div>' +

      '<div id="edu-phrases" class="edu-panel" style="display:none">' +
        '<label style="' + small + '">' + L.topic + '</label><select id="edu-ptopic" class="inp" onchange="eduPhraseDraw()">' + opts(pTopics, "greet") + '</select>' +
        '<div id="edu-plist"></div>' +
        '<h3 style="margin:18px 0 8px">' + L.tr + '</h3>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          '<div><select id="edu-from" class="inp">' + langOptions(cur) + '</select></div>' +
          '<div><label style="display:none">' + L.to + '</label><select id="edu-to" class="inp">' + langOptions(cur === "ru" ? "en" : "ru") + '</select></div>' +
        '</div>' +
        '<textarea id="edu-translate-text" class="inp" rows="3" placeholder="' + L.text + '"></textarea>' +
        '<button type="button" class="cbtn" onclick="eduTranslate()">' + L.translate + '</button>' +
        '<div id="edu-translate-result" class="resbox" aria-live="polite"></div>' +
        '<p style="font-size:14px;color:var(--muted);margin-top:8px">' + L.trNote + '</p>' +
      '</div>' +

      '<div id="edu-math" class="edu-panel" style="display:none">' +
        '<h3 style="margin:0 0 8px">' + L.train + '</h3>' +
        '<label style="' + small + '">' + L.level + '</label><select id="edu-level" class="inp" onchange="eduNewProblem()">' + opts(lvls, 0) + '</select>' +
        '<div id="edu-prob" style="font-size:34px;font-weight:800;text-align:center;margin:8px 0 12px"></div>' +
        '<input id="edu-ans" class="inp" inputmode="decimal" placeholder="' + L.yourAns + '">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="cbtn" onclick="eduCheck()">' + L.check + '</button>' +
        '<button type="button" class="cbtn" style="background:#334155;color:#fff" onclick="eduNewProblem()">' + L.newQ + '</button></div>' +
        '<div id="edu-feedback" class="resbox" aria-live="polite"></div>' +
        '<h3 style="margin:20px 0 8px">' + L.calc + '</h3>' +
        '<input id="edu-math-input" class="inp" inputmode="decimal" placeholder="' + L.calcIn + '">' +
        '<button type="button" class="cbtn" onclick="eduSolveMath()">' + L.solve + '</button><div id="edu-math-result" class="resbox" aria-live="polite"></div>' +
      '</div>' +
      '</section>';
  };

  var tabNow = "tutor";
  window.eduShowTab = function (tab) {
    tabNow = tab;
    ["tutor", "words", "phrases", "math"].forEach(function (n) {
      var el = $("edu-" + n), b = $("edu-tab-" + n);
      if (el) el.style.display = n === tab ? "block" : "none";
      if (b) { b.style.background = n === tab ? "#38bdf8" : "#334155"; b.style.color = n === tab ? "#0f172a" : "#fff"; }
    });
    if (tab === "words" && !$("edu-card-main").textContent) { wIdx = 0; window.eduWordDraw(false); eduQuizReset(); }
    if (tab === "phrases" && !$("edu-plist").children.length) window.eduPhraseDraw();
    if (tab === "math" && !$("edu-prob").textContent) window.eduNewProblem();
  };
  setInterval(function () { // подсветить вкладку после первого показа раздела
    var b = $("edu-tab-tutor");
    if (b && !b.dataset.ready) { b.dataset.ready = "1"; window.eduShowTab("tutor"); }
  }, 300);

  /* ---------- Карточки слов ---------- */
  var wIdx = 0, flipped = false;
  function wList() { return WORDS[($("edu-wtopic") || {}).value || "family"]; }
  window.eduWordTopic = function () { wIdx = 0; flipped = false; window.eduWordDraw(false); eduQuizReset(); };
  window.eduWordStep = function (d) { var n = wList().length; wIdx = (wIdx + d + n) % n; window.eduWordDraw(false); };
  window.eduWordDraw = function (toggle) {
    flipped = toggle ? !flipped : false;
    var w = wList()[wIdx], from = $("edu-wfrom").value;
    $("edu-card-main").textContent = w[from];
    $("edu-card-sub").innerHTML = "";
    if (flipped) {
      var out = ["ru", "en", "ar"].filter(function (x) { return x !== from; });
      $("edu-card-sub").textContent = out.map(function (x) { return w[x]; }).join("  ·  ");
    }
    $("edu-card-count").textContent = (wIdx + 1) + " / " + wList().length;
  };
  window.eduWordSpeak = function () { var w = wList()[wIdx], from = $("edu-wfrom").value; say(w[from], from); };

  /* ---------- Викторина по словам ---------- */
  var qz = null;
  function eduQuizReset() { qz = null; var L = Lb(); $("edu-quiz").innerHTML = '<button type="button" class="cbtn" style="background:#f59e0b" onclick="eduQuizStart()">' + L.startQuiz + '</button>'; }
  window.eduQuizStart = function () {
    var from = $("edu-wfrom").value, to = from === cur ? (cur === "en" ? "ru" : "en") : cur;
    qz = { list: shuffle(wList()).slice(0, 5), i: 0, ok: 0, from: from, to: to, locked: false };
    eduQuizAsk();
  };
  function eduQuizAsk() {
    var L = Lb(), box = $("edu-quiz");
    if (qz.i >= qz.list.length) {
      box.innerHTML = '<div style="font-size:24px;font-weight:800;text-align:center;margin-bottom:10px">' + L.done + qz.ok + ' / ' + qz.list.length + '</div><button type="button" class="cbtn" onclick="eduQuizStart()">' + L.again + '</button>';
      return;
    }
    var w = qz.list[qz.i], pool = wList().filter(function (x) { return x !== w; });
    var choices = shuffle([w].concat(shuffle(pool).slice(0, 3)));
    qz.cur = w; qz.locked = false;
    box.innerHTML = '<div style="font-size:15px;color:var(--muted)">' + L.score + ': ' + qz.ok + ' · ' + (qz.i + 1) + '/' + qz.list.length + '</div>' +
      '<div style="font-size:15px;color:var(--muted);margin-top:4px">' + L.quizQ + '</div>' +
      '<div style="font-size:32px;font-weight:800;margin:6px 0 12px;text-align:center">' + w[qz.from] + '</div>' +
      choices.map(function (c, k) { return '<button type="button" class="cbtn edu-opt" data-k="' + k + '" style="background:#334155;color:#fff;margin-bottom:8px;font-size:20px !important">' + c[qz.to] + '</button>'; }).join("") +
      '<div id="edu-qz-fb" style="text-align:center;font-weight:800;min-height:26px"></div>';
    Array.prototype.forEach.call(box.querySelectorAll(".edu-opt"), function (btn) {
      btn.onclick = function () {
        if (qz.locked) return; qz.locked = true;
        var good = btn.textContent === w[qz.to], fb = $("edu-qz-fb");
        if (good) qz.ok++;
        btn.style.background = good ? "#16a34a" : "#b91c1c";
        fb.style.color = good ? "#4ade80" : "#f87171";
        fb.textContent = good ? L.right : L.wrong + w[qz.to];
        setTimeout(function () { qz.i++; eduQuizAsk(); }, good ? 700 : 1600);
      };
    });
  }

  /* ---------- Разговорник ---------- */
  window.eduPhraseDraw = function () {
    var t = $("edu-ptopic").value, others = ["ru", "en", "ar"].filter(function (x) { return x !== cur; }), L = Lb();
    $("edu-plist").innerHTML = PHRASES[t].map(function (p, i) {
      return '<div class="box" style="padding:12px;margin-bottom:8px">' +
        '<div style="font-size:21px;font-weight:700;line-height:1.35">' + p[cur] + '</div>' +
        others.map(function (o) { return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px"><span dir="' + (o === "ar" ? "rtl" : "ltr") + '" style="color:var(--muted);font-size:19px">' + p[o] + '</span><button type="button" aria-label="' + L.speak + '" style="flex:none;background:#334155;border:none;color:#fff;border-radius:10px;padding:8px 12px;font-size:18px" onclick="eduSayPhrase(\'' + t + '\',' + i + ',\'' + o + '\')">🔊</button></div>'; }).join("") +
        '</div>';
    }).join("");
  };
  window.eduSayPhrase = function (t, i, lng) { say(PHRASES[t][i][lng], lng); };

  window.eduTranslate = async function () {
    var text = ($("edu-translate-text") || {}).value || "", from = $("edu-from").value, to = $("edu-to").value, out = $("edu-translate-result"), L = Lb();
    if (!out) return;
    out.style.display = "block";
    if (!text.trim()) { out.textContent = L.empty; return; }
    if (from === to) { out.textContent = text; return; }
    out.textContent = L.wait;
    try {
      var url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text.trim()) + "&langpair=" + from + "|" + to;
      var data = await fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
      var result = data && data.responseData && data.responseData.translatedText;
      if (!result) throw new Error("No translation");
      out.textContent = result;
    } catch (e) { out.textContent = L.err; }
  };

  /* ---------- Репетитор ---------- */
  window.eduAskTutor = async function (isQuiz) {
    var input = $("edu-question"), out = $("edu-answer"), L = Lb();
    var question = input && input.value.trim();
    if (!out) return;
    out.style.display = "block";
    if (!question) { out.textContent = L.empty; return; }
    if (typeof window.auraChat !== "function") { out.textContent = L.err; return; }
    if (typeof window.useAuraGems === "function" && !window.useAuraGems(1)) return;
    var g = Number($("edu-grade").value), subj = SUBJECTS[cur][Number($("edu-subj").value)];
    var who = {
      ru: g === 12 ? "Ученик: студент или взрослый." : "Ученик: " + g + " класс. Подбирай слова и примеры под этот возраст.",
      en: g === 12 ? "The learner is a college student or adult." : "The learner is in grade " + g + ". Match words and examples to that age.",
      ar: g === 12 ? "المتعلّم طالب جامعي أو بالغ." : "المتعلّم في الصف " + g + ". اختر الكلمات والأمثلة المناسبة لعمره."
    }[cur];
    var task = {
      ru: isQuiz ? "Составь ровно 5 вопросов по теме с вариантами ответа А, Б, В. Ответы с краткими пояснениями дай в самом конце под заголовком «Ответы»." : "Объясняй простыми словами, по шагам, с понятными примерами и коротким итогом. Если это задача, покажи ход решения и проверку.",
      en: isQuiz ? "Write exactly 5 questions on the topic with options A, B, C. Put the answers with short explanations at the very end under the heading Answers." : "Explain in simple words, step by step, with clear examples and a short recap. If it is a problem, show the solution and a check.",
      ar: isQuiz ? "اكتب 5 أسئلة بالضبط حول الموضوع مع خيارات أ وب وج. ضع الإجابات مع شرح موجز في النهاية تحت عنوان الإجابات." : "اشرح ببساطة وخطوة بخطوة مع أمثلة واضحة وخلاصة قصيرة. إذا كانت مسألة فاعرض الحل والتحقق."
    }[cur];
    var system = { ru: "Ты терпеливый школьный репетитор. Отвечай на русском. ", en: "You are a patient school tutor. Answer in English. ", ar: "أنت مدرّس صبور. أجب باللغة العربية. " }[cur] +
      who + " " + (SUBJECTS[cur].indexOf(subj) > 0 ? subj + ". " : "") + task + " Do not use markdown symbols like ** or #.";
    out.textContent = L.wait;
    try {
      var answer = await window.auraChat([{ role: "system", content: system }, { role: "user", content: question }], { temperature: 0.25, max_tokens: 1800 });
      out.textContent = answer || L.err;
    } catch (e) { out.textContent = L.err; }
  };

  /* ---------- Математика ---------- */
  var prob = null, streak = 0;
  window.eduNewProblem = function () {
    var lv = Number(($("edu-level") || {}).value || 0), a, b, c, x;
    if (lv === 0) {
      if (Math.random() < 0.5) { a = rnd(5, 60); b = rnd(5, 60); prob = { q: a + " + " + b, a: a + b }; }
      else { a = rnd(20, 99); b = rnd(1, a - 1); prob = { q: a + " − " + b, a: a - b }; }
    } else if (lv === 1) {
      a = rnd(2, 9); b = rnd(2, 12);
      prob = Math.random() < 0.5 ? { q: a + " × " + b, a: a * b } : { q: (a * b) + " ÷ " + a, a: b };
    } else if (lv === 2) {
      if (Math.random() < 0.5) { a = [5, 10, 20, 25, 50][rnd(0, 4)]; b = rnd(1, 15) * 20; prob = { q: a + "% × " + b, a: a * b / 100, pct: a + "% = " + b }; prob.q = a + "% " + ({ ru: "от", en: "of", ar: "من" }[cur]) + " " + b; }
      else { a = rnd(10, 99) / 10; b = rnd(10, 99) / 10; prob = { q: a.toFixed(1) + " + " + b.toFixed(1), a: Math.round((a + b) * 10) / 10 }; }
    } else {
      a = rnd(2, 9); x = rnd(1, 15); b = rnd(1, 20); c = a * x + b;
      prob = { q: a + "x + " + b + " = " + c + ",  x = ?", a: x };
    }
    prob.lv = lv;
    $("edu-prob").textContent = prob.q;
    $("edu-ans").value = ""; var f = $("edu-feedback"); if (f) f.style.display = "none";
  };
  window.eduCheck = function () {
    var L = Lb(), f = $("edu-feedback"), v = parseFloat(String($("edu-ans").value).replace(",", "."));
    if (!prob) return;
    f.style.display = "block";
    if (!Number.isFinite(v)) { f.style.color = "#fbbf24"; f.textContent = L.empty; return; }
    if (Math.abs(v - prob.a) < 0.001) {
      streak++; f.style.color = "#4ade80"; f.textContent = L.right + " " + L.streak + ": " + streak;
      setTimeout(window.eduNewProblem, 900);
    } else {
      streak = 0; f.style.color = "#f87171"; f.style.whiteSpace = "pre-line";
      f.textContent = L.wrong + prob.a + "\n" + L.hints[prob.lv];
    }
  };

  window.eduSolveMath = function () {
    var input = $("edu-math-input"), out = $("edu-math-result"), L = Lb();
    var expr = input && input.value.trim();
    if (!out) return;
    out.style.display = "block";
    if (!expr) { out.textContent = L.empty; return; }
    expr = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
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
