window.renderAI = function(lang) {
  const L = {
    en: {
      t: "🤖 AI Studio (7 Tools)",
      m: ["1. AI Chat & Advisor", "2. AI Image Generator", "3. Text to Voice (Speech)", "4. Voice to Text (Dictation)", "5. Text Summarizer (Key Points)", "6. Business Ad & Post Writer", "7. Grammar Fix & Business Tone"],
      ph: ["Ask AI anything...", "Describe image (e.g. modern villa by the sea)...", "Enter text to speak aloud...", "Paste long text or article to summarize...", "What are you selling or announcing?", "Paste text to fix grammar and polish..."],
      btn: ["Ask AI", "Generate Image", "Speak Text", "Summarize", "Write Post / Ad", "Improve Text"],
      stop: "Stop", recStart: "🎤 Start Recording", recStop: "⏹ Stop", copy: "📋 Copy Text"
    },
    ru: {
      t: "🤖 ИИ-Студия (7 инструментов)",
      m: ["1. Умный ИИ-Чат и Советник", "2. Генератор картинок по тексту", "3. Озвучка текста в голос", "4. Голос в текст (Диктофон)", "5. Краткий пересказ длинного текста", "6. Генератор объявлений и постов", "7. Исправление ошибок и деловой стиль"],
      ph: ["Напишите любой вопрос или задачу...", "Опишите картинку (например: футуристичный город)...", "Введите текст для озвучки...", "Вставьте длинный текст или статью для выжимки...", "Что продаёте или о чём написать пост?", "Вставьте текст для проверки ошибок..."],
      btn: ["Спросить ИИ", "Создать картинку", "Озвучить текст", "Сделать выжимку", "Написать текст", "Улучшить текст"],
      stop: "Стоп", recStart: "🎤 Начать запись", recStop: "⏹ Остановить", copy: "📋 Скопировать текст"
    },
    ar: {
      t: "🤖 استوديو الذكاء الاصطناعي (7 أدوات)",
      m: ["1. محادثة الذكاء الاصطناعي", "2. توليد الصور بالوصف", "3. تحويل النص إلى صوت", "4. تحويل الصوت إلى نص (إملاء)", "5. تلخيص النصوص الطويلة", "6. كتابة الإعلانات والمنشورات", "7. تصحيح الأخطاء وتحسين الأسلوب"],
      ph: ["اكتب سؤالك أو طلبك...", "صف الصورة التي تريد إنشاءها...", "اكتب النص لتحويله إلى صوت...", "الصق النص الطويل لتلخيصه...", "ما المنتج أو الموضوع الذي تريد الكتابة عنه؟", "الصق النص لتصحيحه وتحسينه..."],
      btn: ["إرسال", "إنشاء صورة", "نطق النص", "تلخيص", "كتابة إعلان", "تحسين النص"],
      stop: "إيقاف", recStart: "🎤 بدء التسجيل", recStop: "⏹ إيقاف", copy: "📋 نسخ النص"
    }
  }[lang];

  const opts = L.m.map((n, i) => `<option value="${i+1}">${n}</option>`).join("");
  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('ait-',7,this.value,'ai-res')">${opts}</select>
    <div id="ait-1"><textarea id="ai-q1" class="inp" rows="3" placeholder="${L.ph[0]}"></textarea><button class="cbtn" onclick="runAIText(1)">${L.btn[0]}</button></div>
    <div id="ait-2" style="display:none"><textarea id="ai-p" class="inp" rows="3" placeholder="${L.ph[1]}"></textarea><button class="cbtn" onclick="runAIImg()">${L.btn[1]}</button></div>
    <div id="ait-3" style="display:none"><textarea id="ai-v" class="inp" rows="3" placeholder="${L.ph[2]}"></textarea><div style="display:flex;gap:8px;"><button class="cbtn" onclick="runAITts()">${L.btn[2]}</button><button class="cbtn" style="background:#ef4444;color:#fff;" onclick="window.speechSynthesis.cancel()">${L.stop}</button></div></div>
    <div id="ait-4" style="display:none">
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <button class="cbtn" onclick="startStt()">${L.recStart}</button>
        <button class="cbtn" style="background:#ef4444;color:#fff;" onclick="stopStt()">${L.recStop}</button>
      </div>
      <textarea id="ai-stt" class="inp" rows="4" readonly></textarea>
      <button class="cbtn" style="background:#334155;color:#fff;" onclick="copyStt()">${L.copy}</button>
    </div>
    <div id="ait-5" style="display:none"><textarea id="ai-q5" class="inp" rows="4" placeholder="${L.ph[3]}"></textarea><button class="cbtn" onclick="runAIText(5)">${L.btn[3]}</button></div>
    <div id="ait-6" style="display:none"><textarea id="ai-q6" class="inp" rows="3" placeholder="${L.ph[4]}"></textarea><button class="cbtn" onclick="runAIText(6)">${L.btn[4]}</button></div>
    <div id="ait-7" style="display:none"><textarea id="ai-q7" class="inp" rows="3" placeholder="${L.ph[5]}"></textarea><button class="cbtn" onclick="runAIText(7)">${L.btn[5]}</button></div>
    <div id="ai-res" class="resbox"></div>`;
};
let sttRec = null;
window.startStt = function() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const out = document.getElementById("ai-res");
  if (!SR) {
    out.style.display = "block";
    out.innerHTML = { en: "Voice recognition not supported in this browser. Open in Chrome.", ru: "Распознавание голоса не поддерживается здесь. Откройте в Chrome.", ar: "التعرف على الصوت غير مدعوم هنا. افتح في Chrome." }[lang];
    return;
  }
  if (sttRec) sttRec.stop();
  sttRec = new SR();
  sttRec.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  sttRec.continuous = true;
  sttRec.interimResults = true;
  const box = document.getElementById("ai-stt");
  out.style.display = "block";
  out.innerHTML = `<span style="color:#22c55e">${{ en: "● Listening... Speak into mic", ru: "● Слушаю... Говорите в микрофон", ar: "● جاري الاستماع... تحدث الآن" }[lang]}</span>`;
  sttRec.onresult = (e) => {
    let txt = "";
    for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + " ";
    box.value = txt.trim();
  };
  sttRec.onerror = () => { out.innerHTML = { en: "Mic access denied or error.", ru: "Нет доступа к микрофону. Разрешите микрофон в браузере.", ar: "تعذر الوصول إلى الميكروفون." }[lang]; };
  sttRec.start();
};

window.stopStt = function() {
  if (sttRec) { sttRec.stop(); sttRec = null; }
  const out = document.getElementById("ai-res");
  out.innerHTML = `<span style="color:#38bdf8">${{ en: "Recording stopped.", ru: "Запись остановлена.", ar: "تم إيقاف التسجيل." }[lang]}</span>`;
};

window.copyStt = function() {
  const box = document.getElementById("ai-stt");
  if (!box.value) return;
  navigator.clipboard.writeText(box.value);
  const out = document.getElementById("ai-res");
  out.style.display = "block";
  out.innerHTML = `<span style="color:#22c55e">${{ en: "Copied!", ru: "Текст скопирован!", ar: "تم النسخ!" }[lang]}</span>`;
};

window.runAIText = async function(mode) {
  const q = document.getElementById("ai-q" + mode).value.trim(); if (!q) return;
  const out = document.getElementById("ai-res");
  const ld = { en: "AI is working...", ru: "ИИ работает...", ar: "جاري المعالجة..." }[lang];
  const err = { en: "Server busy, try again.", ru: "Сервер перегружен, попробуйте ещё раз.", ar: "الخادم مشغول، حاول مرة أخرى." }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${ld}</span>`;
  const prompts = {
    en: { 1: "Answer clearly and helpfully in English.", 5: "Summarize into 5 short bullet points in English:", 6: "Write a catchy sales ad or post in English based on:", 7: "Fix grammar and rewrite in polite business English:" },
    ru: { 1: "Отвечай кратко, точно и по делу на русском языке.", 5: "Сделай краткую выжимку из 5 главных пунктов на русском языке по тексту:", 6: "Напиши продающее объявление или пост на русском языке по описанию:", 7: "Исправь ошибки и перепиши текст в грамотном деловом стиле на русском языке:" },
    ar: { 1: "أجب بوضوح واختصار باللغة العربية.", 5: "لخص النص التالي في 5 نقاط رئيسية باللغة العربية:", 6: "اكتب إعلاناً احترافياً باللغة العربية بناءً على:", 7: "صحح الأخطاء وأعد صياغة النص بأسلوب مهذب باللغة العربية:" }
  }[lang];
  try {
    const u = atob("aHR0cHM6Ly90ZXh0LnBvbGxpbmF0aW9ucy5haS8=") + encodeURIComponent(prompts[mode] + "\n" + q);
    const ans = await fetch(u).then(r => r.text());
    out.innerHTML = ans ? ans.replace(/\n/g, "<br>") : err;
  } catch (e) { out.innerHTML = err; }
};

window.runAIImg = function() {
  const p = document.getElementById("ai-p").value.trim(); if (!p) return;
  const out = document.getElementById("ai-res");
  const ld = { en: "Drawing image (5-10 sec)...", ru: "Рисую картинку (5-10 сек)...", ar: "جاري رسم الصورة..." }[lang];
  const seed = Math.floor(Math.random() * 999999);
  const imgUrl = atob("aHR0cHM6Ly9pbWFnZS5wb2xsaW5hdGlvbnMuYWkvcHJvbXB0Lw==") + encodeURIComponent(p) + `?width=768&height=768&nologo=true&seed=${seed}`;
  out.style.display = "block";
  out.innerHTML = `<div id="img-ld" style="color:#38bdf8;margin-bottom:8px;">${ld}</div><img src="${imgUrl}" style="width:100%;border-radius:12px;display:none;" onload="this.style.display='block';document.getElementById('img-ld').style.display='none';" />`;
};

window.runAITts = function() {
  const txt = document.getElementById("ai-v").value.trim(); if (!txt) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt);
  u.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  window.speechSynthesis.speak(u);
};
