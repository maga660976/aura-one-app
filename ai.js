const GROQ_KEY = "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";

window.renderAI = function(lang) {
  const L = {
    en: { t: "🤖 AI Studio (7 Tools)", m: ["1. AI Chat & Voice (1 💎)", "2. Image Generator (2 💎)", "3. Text to Voice (Free)", "4. Voice to Text (Free)", "5. Summarizer (1 💎)", "6. Ad Writer (1 💎)", "7. Grammar Fix (1 💎)"], ph: ["Type or tap 🎤 to ask AI...", "Describe image...", "Text to speak...", "Paste long text...", "Product to sell...", "Text to fix..."], btn: ["Ask (1 💎)", "Draw (2 💎)", "Speak", "Summarize (1 💎)", "Write (1 💎)", "Fix (1 💎)"], stop: "Stop", rec: "🎤 Start", stp: "⏹ Stop", cp: "📋 Copy" },
    ru: { t: "🤖 ИИ-Студия (7 инструментов)", m: ["1. Умный ИИ-Чат + Голос (1 💎)", "2. Генератор картинок (2 💎)", "3. Озвучка текста (Бесплатно)", "4. Голос в текст (Бесплатно)", "5. Пересказ текста (1 💎)", "6. Генератор рекламы (1 💎)", "7. Исправление ошибок (1 💎)"], ph: ["Напишите или нажмите 🎤 чтобы сказать...", "Опишите картинку...", "Текст для озвучки...", "Длинный текст...", "Что продаёте...", "Текст для проверки..."], btn: ["Спросить (1 💎)", "Создать (2 💎)", "Озвучить", "Выжимка (1 💎)", "Написать (1 💎)", "Улучшить (1 💎)"], stop: "Стоп", rec: "🎤 Запись", stp: "⏹ Стоп", cp: "📋 Копировать" },
    ar: { t: "🤖 استوديو الذكاء (7 أدوات)", m: ["1. محادثة صوتية ونصية (1 💎)", "2. توليد الصور (2 💎)", "3. النص لصوت (مجاني)", "4. الصوت لنص (مجاني)", "5. تلخيص (1 💎)", "6. إعلانات (1 💎)", "7. تصحيح (1 💎)"], ph: ["اكتب أو اضغط 🎤 للتحدث...", "صف الصورة...", "النص...", "النص الطويل...", "المنتج...", "النص للتصحيح..."], btn: ["إرسال (1 💎)", "رسم (2 💎)", "نطق", "تلخيص (1 💎)", "كتابة (1 💎)", "تصحيح (1 💎)"], stop: "إيقاف", rec: "🎤 تسجيل", stp: "⏹ إيقاف", cp: "📋 نسخ" }
  }[lang];
  const opts = L.m.map((n, i) => "<option value='" + (i+1) + "'>" + n + "</option>").join("");
  return "<h2 style='margin-bottom:14px;font-size:22px;'>" + L.t + "</h2>" +
    "<select class='inp' style='border-color:#38bdf8;font-weight:700;' onchange=\"swTab('ait-',7,this.value,'ai-res')\">" + opts + "</select>" +
    "<div id='ait-1'><textarea id='ai-q1' class='inp' rows='3' placeholder='" + L.ph[0] + "'></textarea>" +
    "<div style='display:flex;gap:8px;'><button class='cbtn' style='width:auto;padding:0 20px;background:#22c55e;' onclick='voiceToChat()'>🎤</button><button class='cbtn' onclick='runAIText(1)'>" + L.btn[0] + "</button></div></div>" +
    "<div id='ait-2' style='display:none'><textarea id='ai-p' class='inp' rows='3' placeholder='" + L.ph[1] + "'></textarea><button class='cbtn' onclick='runAIImg()'>" + L.btn[1] + "</button></div>" +
    "<div id='ait-3' style='display:none'><textarea id='ai-v' class='inp' rows='3' placeholder='" + L.ph[2] + "'></textarea><div style='display:flex;gap:8px;'><button class='cbtn' onclick='runAITts()'>" + L.btn[2] + "</button><button class='cbtn' style='background:#ef4444;color:#fff;' onclick='window.speechSynthesis.cancel()'>" + L.stop + "</button></div></div>" +
    "<div id='ait-4' style='display:none'><div style='display:flex;gap:8px;margin-bottom:10px;'><button class='cbtn' onclick='startStt()'>" + L.rec + "</button><button class='cbtn' style='background:#ef4444;color:#fff;' onclick='stopStt()'>" + L.stp + "</button></div><textarea id='ai-stt' class='inp' rows='4' readonly></textarea><button class='cbtn' style='background:#334155;color:#fff;' onclick='copyStt()'>" + L.cp + "</button></div>" +
    "<div id='ait-5' style='display:none'><textarea id='ai-q5' class='inp' rows='4' placeholder='" + L.ph[3] + "'></textarea><button class='cbtn' onclick='runAIText(5)'>" + L.btn[3] + "</button></div>" +
    "<div id='ait-6' style='display:none'><textarea id='ai-q6' class='inp' rows='3' placeholder='" + L.ph[4] + "'></textarea><button class='cbtn' onclick='runAIText(6)'>" + L.btn[4] + "</button></div>" +
    "<div id='ait-7' style='display:none'><textarea id='ai-q7' class='inp' rows='3' placeholder='" + L.ph[5] + "'></textarea><button class='cbtn' onclick='runAIText(7)'>" + L.btn[5] + "</button></div>" +
    "<div id='ai-res' class='resbox'></div>";
};

window.voiceToChat = function() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, out = document.getElementById("ai-res");
  if (!SR) { out.style.display = "block"; out.innerHTML = "Откройте в Chrome для голосового ввода."; return; }
  const rec = new SR(); rec.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  out.style.display = "block"; out.innerHTML = "<span style='color:#22c55e'>● Говорите в микрофон...</span>";
  rec.onresult = (e) => { document.getElementById("ai-q1").value = e.results[0][0].transcript; runAIText(1); };
  rec.start();
};

let sttRec = null;
window.startStt = function() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, out = document.getElementById("ai-res");
  if (!SR) { out.style.display = "block"; out.innerHTML = "Откройте в Chrome."; return; }
  if (sttRec) sttRec.stop();
  sttRec = new SR(); sttRec.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  sttRec.continuous = true; sttRec.interimResults = true;
  out.style.display = "block"; out.innerHTML = "<span style='color:#22c55e'>● Слушаю...</span>";
  sttRec.onresult = (e) => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + " "; document.getElementById("ai-stt").value = t.trim(); };
  sttRec.start();
};
window.stopStt = function() { if (sttRec) { sttRec.stop(); sttRec = null; } };
window.copyStt = function() { const b = document.getElementById("ai-stt"); if (b.value) navigator.clipboard.writeText(b.value); };
