let auraRenderSeq = 0;

window.renderAI = function (lang, targetBox) {
  const curLng = (lang === "ru" || lang === "ar" || lang === "en") ? lang : "en";
  const seq = ++auraRenderSeq;
  const L = {
    en: { t: "🤖 AI Studio", m: ["1. AI Chat & Voice (1 💎)", "2. Image Generator (2 💎)", "3. Text to Voice (Free)", "4. Voice to Text (Free)", "5. Summarizer (1 💎)", "6. Ad Writer (1 💎)", "7. Grammar Fix (1 💎)"], ph: "Type or tap 🎤...", btn: "Send", mic: "🎤", wiki: "📖 More on Wikipedia", thinking: "Searching for accurate data and thinking...", noMic: "Open in Chrome.", micErr: "No microphone access.", emptyResp: "Empty AI response.", aiErr: "AI error: ", noConn: "no connection" },
    ru: { t: "🤖 ИИ-Студия", m: ["1. Умный ИИ-Чат + Голос (1 💎)", "2. Генератор картинок (2 💎)", "3. Озвучка текста (Бесплатно)", "4. Голос в текст (Бесплатно)", "5. Пересказ текста (1 💎)", "6. Генератор рекламы (1 💎)", "7. Исправление ошибок (1 💎)"], ph: "Напишите или нажмите 🎤...", btn: "Отправить", mic: "🎤", wiki: "📖 Дополнительная информация в Википедии", thinking: "Ищу точные данные и думаю...", noMic: "Откройте в Chrome.", micErr: "Нет доступа к микрофону.", emptyResp: "Пустой ответ ИИ.", aiErr: "Ошибка ИИ: ", noConn: "нет связи" },
    ar: { t: "🤖 استوديو الذكاء", m: ["1. محادثة وصوت (1 💎)", "2. توليد الصور (2 💎)", "3. النص لصوت (مجاني)", "4. الصوت لنص (مجاني)", "5. تلخيص (1 💎)", "6. إعلانات (1 💎)", "7. تصحيح (1 💎)"], ph: "اكتب أو اضغط 🎤...", btn: "إرسال", mic: "🎤", wiki: "📖 المزيد في ويكيبيديا", thinking: "جاري البحث والتفكير...", noMic: "افتح في Chrome.", micErr: "لا يوجد إذن للميكروفون.", emptyResp: "رد فارغ من الذكاء.", aiErr: "خطأ: ", noConn: "لا يوجد اتصال" }
  }[curLng];

  const box = targetBox || document.getElementById("mod-box");
  if (!box) return "";
  if (seq !== auraRenderSeq) return "";
  box.innerHTML = "";

  const history = [];

  const h = document.createElement("h2");
  h.textContent = L.t;
  box.appendChild(h);

  const sel = document.createElement("select");
  sel.className = "inp";
  sel.style.borderColor = "#38bdf8";
  sel.style.fontWeight = "700";
  L.m.forEach((txt, i) => {
    const o = document.createElement("option");
    o.value = String(i + 1);
    o.textContent = txt;
    sel.appendChild(o);
  });
  box.appendChild(sel);

  const ta = document.createElement("textarea");
  ta.className = "inp";
  ta.rows = 3;
  ta.placeholder = L.ph;
  box.appendChild(ta);

  const row = document.createElement("div");
  row.style.display = "flex";
  row.style.gap = "8px";

  const out = document.createElement("div");
  out.className = "resbox";

  const micBtn = document.createElement("button");
  micBtn.type = "button";
  micBtn.className = "cbtn";
  micBtn.style.width = "auto";
  micBtn.style.padding = "0 20px";
  micBtn.style.background = "#22c55e";
  micBtn.textContent = L.mic;
  micBtn.onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { out.style.display = "block"; out.textContent = L.noMic; return; }
    const r = new SR();
    r.lang = curLng === "ru" ? "ru-RU" : (curLng === "ar" ? "ar-SA" : "en-US");
    out.style.display = "block";
    out.textContent = "● ...";
    r.onresult = (e) => {
      const resList = e.results && e.results[0];
      if (resList && resList[0]) {
        ta.value = resList[0].transcript;
        goBtn.click();
      }
    };
    r.onerror = () => {
      out.textContent = L.micErr;
    };
    r.start();
  };
  row.appendChild(micBtn);

  const goBtn = document.createElement("button");
  goBtn.type = "button";
  goBtn.className = "cbtn";
  goBtn.textContent = L.btn;
  row.appendChild(goBtn);
  box.appendChild(row);
  box.appendChild(out);

  goBtn.onclick = async () => {
    const q = ta.value.trim();
    const mode = parseInt(sel.value, 10);
    if (!q) return;

    if (mode === 3) {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(q);
        u.lang = curLng === "ru" ? "ru-RU" : (curLng === "ar" ? "ar-SA" : "en-US");
        window.speechSynthesis.speak(u);
      }
      return;
    }

    if (mode === 2) {
      if (window.runAIImg) {
        ta.id = "ai-p";
        out.id = "ai-res";
        window.runAIImg(false);
      }
      return;
    }

    const spend = typeof window.useAuraGems === "function" ? window.useAuraGems : window.takeGems;
    if (typeof spend === "function" && !spend(1)) return;

    out.style.display = "block";
    out.textContent = L.thinking;

    const wiki = (mode === 1 && typeof window.fetchWikiFact === "function") ? await window.fetchWikiFact(q, curLng) : null;
    const sysMap = {
      en: { 4: "Clean up this voice transcript:", 5: "Summarize in 5 points:", 6: "Write a sales ad:", 7: "Fix grammar:" },
      ru: { 4: "Оформи и исправь голосовой текст:", 5: "Сделай выжимку из 5 пунктов:", 6: "Напиши продающее объявление:", 7: "Исправь ошибки в тексте:" },
      ar: { 4: "نسق النص الصوتي:", 5: "لخص في 5 نقاط:", 6: "اكتب إعلاناً:", 7: "صحح الأخطاء:" }
    }[curLng];

    try {
      const system = mode === 1 ? AURA_CHAT_SYS[curLng] : (sysMap[mode] || AURA_CHAT_SYS[curLng]);
      const messages = [{ role: "system", content: system }];
      if (mode === 1) history.slice(-8).forEach((m) => messages.push(m));
      messages.push({ role: "user", content: wiki ? (q + "\n\n" + wiki.text) : q });

      const ans = await window.auraChat(messages, { temperature: mode === 1 ? 0.3 : 0.2 });
      if (seq !== auraRenderSeq) return;
      if (mode === 1 && ans) {
        history.push({ role: "user", content: q }, { role: "assistant", content: ans });
      }
      out.style.whiteSpace = "pre-wrap";
      out.textContent = ans || L.emptyResp;
      if (wiki && wiki.url) {
        const wrap = document.createElement("div");
        wrap.style.cssText = "margin-top:14px;padding-top:10px;border-top:1px solid #334155;";
        const link = document.createElement("a");
        link.href = wiki.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.style.cssText = "color:#38bdf8;font-weight:700;text-decoration:none;display:inline-block;";
        link.textContent = L.wiki + " (" + wiki.title + ") ↗";
        wrap.appendChild(link);
        out.appendChild(wrap);
      }
    } catch (e) {
      if (seq !== auraRenderSeq) return;
      out.textContent = L.aiErr + (e && e.message ? e.message : L.noConn);
    }
  };

  return "";
};
