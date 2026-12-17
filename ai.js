const GROQ_KEY = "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";

window.renderAI = function(lang) {
  const L = {
    en: { t: "🤖 AI Studio (7 Tools)", m: ["1. AI Chat & Voice (1 💎)", "2. Image Generator (2 💎)", "3. Text to Voice (Free)", "4. Voice to Text (Free)", "5. Summarizer (1 💎)", "6. Ad Writer (1 💎)", "7. Grammar Fix (1 💎)"], ph: ["Type or tap 🎤 to ask AI...", "Describe image...", "Text to speak...", "Paste long text...", "Product to sell...", "Text to fix..."], btn: ["Ask (1 💎)", "Draw (2 💎)", "Speak", "Summarize (1 💎)", "Write (1 💎)", "Fix (1 💎)"], stop: "Stop", rec: "🎤 Start", stp: "⏹ Stop", cp: "📋 Copy" },
    ru: { t: "🤖 ИИ-Студия (7 инструментов)", m: ["1. Умный ИИ-Чат + Голос (1 💎)", "2. Генератор картинок (2 💎)", "3. Озвучка текста (Бесплатно)", "4. Голос в текст (Бесплатно)", "5. Пересказ текста (1 💎)", "6. Генератор рекламы (1 💎)", "7. Исправление ошибок (1 💎)"], ph: ["Напишите или нажмите 🎤 чтобы сказать...", "Опишите картинку...", "Текст для озвучки...", "Длинный текст...", "Что продаёте...", "Текст для проверки..."], btn: ["Спросить (1 💎)", "Создать (2 💎)", "Озвучить", "Выжимка (1 💎)", "Написать (1 💎)", "Улучшить (1 💎)"], stop: "Стоп", rec: "🎤 Запись", stp: "⏹ Стоп", cp: "📋 Копировать" },
    ar: { t: "🤖 استوديو الذكاء (7 أدوات)", m: ["1. محادثة صوتية ونصية (1 💎)", "2. توليد الصور (2 💎)", "3. النص لصوت (مجاني)", "4. الصوت لنص (مجاني)", "5. تلخيص (1 💎)", "6. إعلانات (1 💎)", "7. تصحيح (1 💎)"], ph: ["اكتب أو اضغط 🎤 للتحدث...", "صف الصورة...", "النص...", "النص الطويل...", "المنتج...", "النص للتصحيح..."], btn: ["إرسال (1 💎)", "رسم (2 💎)", "نطق", "تلخيص (1 💎)", "كتابة (1 💎)", "تصحيح (1 💎)"], stop: "إيقاف", rec: "🎤 تسجيل", stp: "⏹ إيقاف", cp: "📋 نسخ" }
  }[lang];
  const opts = L.m.map((n, i) => "<option value='" + (i+1) + "'>" + n + "</option>").join("");
  return "<h2 style='margin-bottom:12px;font-size:19px;'>" + L.t + "</h2>" +
    "<select class='inp' style='border-color:#38bdf8;font-weight:700;' onchange=\"swTab('ait-',7,this.value,'ai-res')\">" + opts + "</select>" +
    "<div id='ait-1'><textarea id='ai-q1' class='inp' rows='3' placeholder='" + L.ph[0] + "'></textarea>" +
    "<div style='display:flex;gap:8px;'><button class='cbtn' style='width:auto;padding:0 18px;background:#22c55e;' onclick='voiceToChat()'>🎤</button><button class='cbtn' onclick='runAIText(1)'>" + L.btn[0] + "</button></div></div>" +
    "<div id='ait-2' style='display:none'><textarea id='ai-p' class='inp' rows='3' placeholder='" + L.ph[1] + "'></textarea><button class='cbtn' onclick='runAIImg(true)'>" + L.btn[1] + "</button></div>" +
    "<div id='ait-3' style='display:none'><textarea id='ai-v' class='inp' rows='3' placeholder='" + L.ph[2] + "'></textarea><div style='display:flex;gap:8px;'><button class='cbtn' onclick='runAITts()'>" + L.btn[2] + "</button><button class='cbtn' style='background:#ef4444;color:#fff;' onclick='window.speechSynthesis.cancel()'>" + L.stop + "</button></div></div>" +
    "<div id='ait-4' style='display:none'><div style='display:flex;gap:8px;margin-bottom:10px;'><button class='cbtn' onclick='startStt()'>" + L.rec + "</button><button class='cbtn' style='background:#ef4444;color:#fff;' onclick='stopStt()'>" + L.stp + "</button></div><textarea id='ai-stt' class='inp' rows='4' readonly></textarea><button class='cbtn' style='background:#334155;color:#fff;' onclick='copyStt()'>" + L.cp + "</button></div>" +
    "<div id='ait-5' style='display:none'><textarea id='ai-q5' class='inp' rows='4' placeholder='" + L.ph[3] + "'></textarea><button class='cbtn' onclick='runAIText(5)'>" + L.btn[3] + "</button></div>" +
    "<div id='ait-6' style='display:none'><textarea id='ai-q6' class='inp' rows='3' placeholder='" + L.ph[4] + "'></textarea><button class='cbtn' onclick='runAIText(6)'>" + L.btn[4] + "</button></div>" +
    "<div id='ait-7' style='display:none'><textarea id='ai-q7' class='inp' rows='3' placeholder='" + L.ph[5] + "'></textarea><button class='cbtn' onclick='runAIText(7)'>" + L.btn[5] + "</button></div>" +
    "<div id='ai-res' class='resbox'></div>";
};
window.voiceToChat = function() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, out = document.getElementById("ai-res");
  if (!SR) { out.style.display = "block"; out.innerHTML = "Open in Chrome for voice."; return; }
  const rec = new SR();
  rec.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  out.style.display = "block";
  out.innerHTML = "<span style='color:#22c55e'>● " + { en: "Speak now...", ru: "Говорите в микрофон...", ar: "تحدث الآن..." }[lang] + "</span>";
  rec.onresult = (e) => {
    const txt = e.results[0][0].transcript;
    document.getElementById("ai-q1").value = txt;
    runAIText(1);
  };
  rec.onerror = () => { out.innerHTML = "<span style='color:#ef4444'>Mic error</span>"; };
  rec.start();
};

let sttRec = null;
window.startStt = function() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, out = document.getElementById("ai-res");
  if (!SR) { out.style.display = "block"; out.innerHTML = "Open in Chrome for voice."; return; }
  if (sttRec) sttRec.stop();
  sttRec = new SR(); sttRec.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  sttRec.continuous = true; sttRec.interimResults = true;
  out.style.display = "block"; out.innerHTML = "<span style='color:#22c55e'>● Listening...</span>";
  sttRec.onresult = (e) => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + " "; document.getElementById("ai-stt").value = t.trim(); };
  sttRec.start();
};
window.stopStt = function() { if (sttRec) { sttRec.stop(); sttRec = null; } };
window.copyStt = function() { const b = document.getElementById("ai-stt"); if (b.value) navigator.clipboard.writeText(b.value); };

let cachedGroqModel = "";
async function getGroqModel(key) {
  if (cachedGroqModel) return cachedGroqModel;
  const u = "https://" + ["api", "groq", "com"].join(".") + "/openai/v1/models";
  const d = await fetch(u, { headers: { "Authorization": "Bearer " + key } }).then(r => r.json());
  const list = (d && d.data) ? d.data.map(m => m.id).filter(id => !id.includes("whisper") && !id.includes("guard") && !id.includes("tts") && !id.includes("playai")) : [];
  cachedGroqModel = list.find(id => id.includes("llama") && id.includes("70b")) || list.find(id => id.includes("llama") || id.includes("qwen") || id.includes("gemma") || id.includes("gpt")) || list[0] || "llama-3.1-8b-instant";
  return cachedGroqModel;
}

window.runAIText = async function(mode) {
  const q = document.getElementById("ai-q" + mode).value.trim(); if (!q) return;
  const curGems = parseInt(localStorage.getItem("aura_gems") || "10");
  if (curGems < 1) {
    if (window.openWalletModal) openWalletModal(lang);
    return;
  }
  const out = document.getElementById("ai-res"); out.style.display = "block";
  const key = (typeof GROQ_KEY !== "undefined" ? GROQ_KEY : "").trim();
  if (!key || !key.startsWith("gsk_")) { out.innerHTML = "<span style='color:#f59e0b'>Check GROQ_KEY in ai.js</span>"; return; }
  out.innerHTML = "<span style='color:#38bdf8'>Думаю...</span>";
  const prompts = {
    en: { 1: "Answer clearly in English:", 5: "Summarize in 5 points:", 6: "Write a sales ad:", 7: "Fix grammar:" },
    ru: { 1: "Отвечай грамотно, кратко и по делу на русском языке:", 5: "Сделай выжимку из 5 главных пунктов на русском языке:", 6: "Напиши продающее объявление на русском языке:", 7: "Исправь ошибки и улучши текст на русском языке:" },
    ar: { 1: "أجب بوضوح بالعربية:", 5: "لخص في 5 نقاط:", 6: "اكتب إعلاناً تسويقياً:", 7: "صحح الأخطاء اللغوية:" }
  }[lang];
  try {
    const modelId = await getGroqModel(key);
    const api = "https://" + ["api", "groq", "com"].join(".") + "/openai/v1/chat/completions";
    const res = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model: modelId, messages: [{ role: "system", content: prompts[mode] }, { role: "user", content: q }] })
    }).then(r => r.json());
    if (res && res.error) { out.innerHTML = "<span style='color:#ef4444'>Groq: " + res.error.message + "</span>"; return; }
    const ans = res && res.choices && res.choices[0] ? res.choices[0].message.content : "";
    if (!ans) throw new Error();
    if (window.spendGems) spendGems(1);
    out.innerHTML = ans.replace(/\n/g, "<br>");
  } catch (e) { out.innerHTML = "<span style='color:#ef4444'>Ошибка сети: " + (e.message || "проверьте интернет") + "</span>"; }
};

window.runAIImg = async function(charge) {
  const raw = document.getElementById("ai-p").value.trim(); if (!raw) return;
  if (charge && window.spendGems && !spendGems(2)) return;
  const out = document.getElementById("ai-res"); out.style.display = "block";
  out.innerHTML = "<div id='img-ld' style='color:#38bdf8;margin-bottom:8px;'>Рисую...</div>";
  let enPrompt = raw;
  try {
    const trU = "https://" + ["translate", "googleapis", "com"].join(".") + "/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=" + encodeURIComponent(raw);
    const trD = await fetch(trU).then(r => r.json());
    if (trD && trD[0]) enPrompt = trD[0].map(x => x[0]).join("");
  } catch (e) {}
  const seed = Math.floor(Math.random() * 999999);
  const imgUrl = "https://" + ["image", "pollinations", "ai"].join(".") + "/prompt/" + encodeURIComponent(enPrompt) + "?width=768&height=768&model=flux&nologo=true&seed=" + seed;
  out.innerHTML = "<div id='img-ld' style='color:#38bdf8;margin-bottom:8px;'>Рисую...</div><img src='" + imgUrl + "' style='width:100%;border-radius:12px;display:none;' onload=\"this.style.display='block';document.getElementById('img-ld').style.display='none';\" />";
};

window.runAITts = function() {
  const txt = document.getElementById("ai-v").value.trim(); if (!txt) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt); u.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  window.speechSynthesis.speak(u);
};
