const GROQ_KEY = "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;

const GROQ_KEY = "ВСТАВЬТЕ_КЛЮЧ_GROQ_СЮДА";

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
  if (!SR) { out.style.display = "block"; out.innerHTML = "Откройте в Chrome."; return; }
  const rec = new SR(); rec.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  out.style.display = "block"; out.innerHTML = "<span style='color:#22c55e'>● Говорите...</span>";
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

window.runAIText = async function(mode) {
  const q = document.getElementById("ai-q" + mode).value.trim(); if (!q) return;
  if (!window.useAuraGems(1)) return;
  const out = document.getElementById("ai-res"); out.style.display = "block";
  const key = (typeof GROQ_KEY !== "undefined" ? GROQ_KEY : "").trim();
  out.innerHTML = "<span style='color:#38bdf8'>Думаю...</span>";
  const wiki = (mode === 1 && window.fetchWikiFact) ? await fetchWikiFact(q, lang) : null;
  const prompts = {
    en: { 1: "Answer accurately in English:", 5: "Summarize in 5 points:", 6: "Write a sales ad:", 7: "Fix grammar:" },
    ru: { 1: "Отвечай грамотным русским языком, опираясь на справку ниже:", 5: "Сделай выжимку из 5 пунктов:", 6: "Напиши продающее объявление:", 7: "Исправь ошибки в тексте:" },
    ar: { 1: "أجب بالعربية الفصحى:", 5: "لخص في 5 نقاط:", 6: "اكتب إعلاناً:", 7: "صحح الأخطاء:" }
  }[lang];
  try {
    const mRes = await fetch("https://" + ["api", "groq", "com"].join(".") + "/openai/v1/models", { headers: { "Authorization": "Bearer " + key } }).then(r => r.json());
    const list = (mRes && mRes.data) ? mRes.data.map(m => m.id).filter(id => !id.includes("whisper") && !id.includes("guard") && !id.includes("tts") && !id.includes("playai") && !id.includes("8b")) : [];
    const modelId = list.find(id => id.includes("70b") || id.includes("120b") || id.includes("qwen") || id.includes("gpt")) || list[0] || "";
    const res = await fetch("https://" + ["api", "groq", "com"].join(".") + "/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model: modelId, temperature: 0.2, messages: [{ role: "system", content: prompts[mode] }, { role: "user", content: wiki ? (q + "\n\n" + wiki.text) : q }] })
    }).then(r => r.json());
    const ans = res && res.choices && res.choices[0] ? res.choices[0].message.content : "";
    out.innerHTML = ans ? ans.replace(/\n/g, "<br>") : "Ошибка ответа ИИ.";
    if (wiki && wiki.url) {
      const btn = document.createElement("a");
      btn.href = wiki.url; btn.target = "_blank"; btn.rel = "noopener noreferrer";
      btn.style.cssText = "display:block;margin-top:14px;padding-top:10px;border-top:1px solid #334155;color:#38bdf8;font-weight:700;text-decoration:none;";
      btn.textContent = { en: "📖 More on Wikipedia", ru: "📖 Подробнее в Википедии", ar: "📖 المزيد في ويكيبيديا" }[lang] + " (" + wiki.title + ") ↗";
      out.appendChild(btn);
    }
  } catch (e) { out.innerHTML = "Ошибка сети."; }
};
