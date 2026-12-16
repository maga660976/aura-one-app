window.renderAI = function(lang) {
  const L = {
    en: {
      t: "🤖 AI Studio (6 Tools)",
      m: ["1. AI Chat & Advisor", "2. AI Image Generator", "3. Text to Voice (Speech)", "4. Text Summarizer (Key Points)", "5. Business Ad & Post Writer", "6. Grammar Fix & Business Tone"],
      ph: ["Ask AI anything...", "Describe image (e.g. modern villa by the sea)...", "Enter text to speak aloud...", "Paste long text or article to summarize...", "What are you selling or announcing?", "Paste text to fix grammar and polish..."],
      btn: ["Ask AI", "Generate Image", "Speak Text", "Summarize", "Write Post / Ad", "Improve Text"], stop: "Stop"
    },
    ru: {
      t: "🤖 ИИ-Студия (6 инструментов)",
      m: ["1. Умный ИИ-Чат и Советник", "2. Генератор картинок по тексту", "3. Озвучка текста в голос", "4. Краткий пересказ длинного текста", "5. Генератор объявлений и постов", "6. Исправление ошибок и деловой стиль"],
      ph: ["Напишите любой вопрос или задачу...", "Опишите картинку (например: футуристичный город)...", "Введите текст для озвучки...", "Вставьте длинный текст или статью для выжимки...", "Что продаёте или о чём написать пост?", "Вставьте текст для проверки ошибок..."],
      btn: ["Спросить ИИ", "Создать картинку", "Озвучить текст", "Сделать выжимку", "Написать текст", "Улучшить текст"], stop: "Стоп"
    },
    ar: {
      t: "🤖 استوديو الذكاء الاصطناعي (6 أدوات)",
      m: ["1. محادثة الذكاء الاصطناعي", "2. توليد الصور بالوصف", "3. تحويل النص إلى صوت", "4. تلخيص النصوص الطويلة", "5. كتابة الإعلانات والمنشورات", "6. تصحيح الأخطاء وتحسين الأسلوب"],
      ph: ["اكتب سؤالك أو طلبك...", "صف الصورة التي تريد إنشاءها...", "اكتب النص لتحويله إلى صوت...", "الصق النص الطويل لتلخيصه...", "ما المنتج أو الموضوع الذي تريد الكتابة عنه؟", "الصق النص لتصحيحه وتحسينه..."],
      btn: ["إرسال", "إنشاء صورة", "نطق النص", "تلخيص", "كتابة إعلان", "تحسين النص"], stop: "إيقاف"
    }
  }[lang];

  const opts = L.m.map((n, i) => `<option value="${i+1}">${n}</option>`).join("");
  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('ait-',6,this.value,'ai-res')">${opts}</select>
    <div id="ait-1"><textarea id="ai-q1" class="inp" rows="3" placeholder="${L.ph[0]}"></textarea><button class="cbtn" onclick="runAIText(1)">${L.btn[0]}</button></div>
    <div id="ait-2" style="display:none"><textarea id="ai-p" class="inp" rows="3" placeholder="${L.ph[1]}"></textarea><button class="cbtn" onclick="runAIImg()">${L.btn[1]}</button></div>
    <div id="ait-3" style="display:none"><textarea id="ai-v" class="inp" rows="3" placeholder="${L.ph[2]}"></textarea><div style="display:flex;gap:8px;"><button class="cbtn" onclick="runAITts()">${L.btn[2]}</button><button class="cbtn" style="background:#ef4444;color:#fff;" onclick="window.speechSynthesis.cancel()">${L.stop}</button></div></div>
    <div id="ait-4" style="display:none"><textarea id="ai-q4" class="inp" rows="4" placeholder="${L.ph[3]}"></textarea><button class="cbtn" onclick="runAIText(4)">${L.btn[3]}</button></div>
    <div id="ait-5" style="display:none"><textarea id="ai-q5" class="inp" rows="3" placeholder="${L.ph[4]}"></textarea><button class="cbtn" onclick="runAIText(5)">${L.btn[4]}</button></div>
    <div id="ait-6" style="display:none"><textarea id="ai-q6" class="inp" rows="3" placeholder="${L.ph[5]}"></textarea><button class="cbtn" onclick="runAIText(6)">${L.btn[5]}</button></div>
    <div id="ai-res" class="resbox"></div>`;
};
window.runAIText = async function(mode) {
  const q = document.getElementById("ai-q" + mode).value.trim(); if (!q) return;
  const out = document.getElementById("ai-res");
  const ld = { en: "AI is working...", ru: "ИИ работает...", ar: "جاري المعالجة..." }[lang];
  const err = { en: "Server busy, try again.", ru: "Сервер перегружен, попробуйте ещё раз.", ar: "الخادم مشغول، حاول مرة أخرى." }[lang];
  out.style.display = "block"; out.innerHTML = `<span style="color:#38bdf8">${ld}</span>`;

  const prompts = {
    en: { 1: "Answer clearly and helpfully in English.", 4: "Summarize the following text into 5 short bullet points in English:", 5: "Write a catchy, professional sales ad or social media post in English based on:", 6: "Fix grammar and rewrite this text in polite, professional English:" },
    ru: { 1: "Отвечай кратко, точно и по делу на русском языке.", 4: "Сделай краткую выжимку из 5 главных пунктов на русском языке по тексту:", 5: "Напиши продающее объявление или пост для соцсетей на русском языке по описанию:", 6: "Исправь все ошибки и красиво перепиши текст в грамотном деловом стиле на русском языке:" },
    ar: { 1: "أجب بوضوح واختصار باللغة العربية.", 4: "لخص النص التالي في 5 نقاط رئيسية باللغة العربية:", 5: "اكتب إعلاناً تسويقياً احترافياً أو منشوراً باللغة العربية بناءً على:", 6: "صحح الأخطاء اللغوية وأعد صياغة النص بأسلوب احترافي مهذب باللغة العربية:" }
  }[lang];

  try {
    const full = prompts[mode] + "\n" + q;
    const u = atob("aHR0cHM6Ly90ZXh0LnBvbGxpbmF0aW9ucy5haS8=") + encodeURIComponent(full);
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
