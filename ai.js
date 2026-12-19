// Адрес прокси (Cloudflare Worker). Ключ Groq хранится только в нём.
window.AURA_AI_URL = "https://billowing-king-09fa.maga660976.workers.dev";
// Модель Groq. Если она перестанет работать, поменяйте название здесь.
window.AURA_AI_MODEL = "llama-3.3-70b-versatile";

// Общая функция для запросов к ИИ. Её можно использовать и в других файлах.
window.auraChat = async function(messages, opts) {
  opts = opts || {};
  const r = await fetch(window.AURA_AI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: opts.model || window.AURA_AI_MODEL,
      temperature: opts.temperature != null ? opts.temperature : 0.2,
      max_tokens: opts.max_tokens || 1024,
      messages: messages
    })
  });
  const data = await r.json().catch(() => null);
  if (!r.ok || !data || !data.choices || !data.choices[0]) {
    const msg = data && data.error && data.error.message ? data.error.message : "HTTP " + r.status;
    throw new Error(msg);
  }
  return data.choices[0].message.content;
};

window.renderAI = function(lang) {
  const L = {
    en: { t: "🤖 AI Studio", m: ["1. AI Chat & Voice (1 💎)", "2. Image Generator (2 💎)", "3. Text to Voice (Free)", "4. Voice to Text (Free)", "5. Summarizer (1 💎)", "6. Ad Writer (1 💎)", "7. Grammar Fix (1 💎)"], ph: "Type or tap 🎤...", btn: "Send", mic: "🎤", wiki: "📖 More on Wikipedia" },
    ru: { t: "🤖 ИИ-Студия", m: ["1. Умный ИИ-Чат + Голос (1 💎)", "2. Генератор картинок (2 💎)", "3. Озвучка текста (Бесплатно)", "4. Голос в текст (Бесплатно)", "5. Пересказ текста (1 💎)", "6. Генератор рекламы (1 💎)", "7. Исправление ошибок (1 💎)"], ph: "Напишите или нажмите 🎤...", btn: "Отправить", mic: "🎤", wiki: "📖 Подробнее в Википедии" },
    ar: { t: "🤖 استوديو الذكاء", m: ["1. محادثة وصوت (1 💎)", "2. توليد الصور (2 💎)", "3. النص لصوت (مجاني)", "4. الصوت لنص (مجاني)", "5. تلخيص (1 💎)", "6. إعلانات (1 💎)", "7. تصحيح (1 💎)"], ph: "اكتب أو اضغط 🎤...", btn: "إرسال", mic: "🎤", wiki: "📖 المزيد في ويكيبيديا" }
  }[lang];

  setTimeout(() => {
    const box = document.getElementById("mod-box");
    if (!box) return;
    box.innerHTML = "";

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

    const micBtn = document.createElement("button");
    micBtn.className = "cbtn";
    micBtn.style.width = "auto";
    micBtn.style.padding = "0 20px";
    micBtn.style.background = "#22c55e";
    micBtn.textContent = L.mic;
    micBtn.onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { out.style.display = "block"; out.textContent = "Откройте в Chrome."; return; }
      const r = new SR();
      r.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
      out.style.display = "block";
      out.textContent = "● Говорите в микрофон...";
      r.onresult = (e) => { ta.value = e.results[0][0].transcript; goBtn.click(); };
      r.start();
    };
    row.appendChild(micBtn);

    const goBtn = document.createElement("button");
    goBtn.className = "cbtn";
    goBtn.textContent = L.btn;
    row.appendChild(goBtn);
    box.appendChild(row);

    const out = document.createElement("div");
    out.className = "resbox";
    box.appendChild(out);

    goBtn.onclick = async () => {
      const q = ta.value.trim();
      const mode = parseInt(sel.value, 10);
      if (!q) return;

      if (mode === 3) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(q);
        u.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
        window.speechSynthesis.speak(u);
        return;
      }

      if (mode === 2) {
        if (window.runAIImg) {
          ta.id = "ai-p";
          out.id = "ai-res";
          runAIImg();
        }
        return;
      }

      if (!window.useAuraGems(1)) return;
      out.style.display = "block";
      out.textContent = "Ищу точные данные и думаю...";

      const wiki = (mode === 1 && window.fetchWikiFact) ? await fetchWikiFact(q, lang) : null;
      const sysMap = {
        en: { 1: "Answer accurately in English using the reference if relevant:", 4: "Clean up this voice transcript:", 5: "Summarize in 5 points:", 6: "Write a sales ad:", 7: "Fix grammar:" },
        ru: { 1: "Отвечай грамотным русским языком, опираясь на справку ниже:", 4: "Оформи и исправь голосовой текст:", 5: "Сделай выжимку из 5 пунктов:", 6: "Напиши продающее объявление:", 7: "Исправь ошибки в тексте:" },
        ar: { 1: "أجب بالعربية الفصحى بالاعتماد على المعلومة أدناه:", 4: "نسق النص الصوتي:", 5: "لخص في 5 نقاط:", 6: "اكتب إعلاناً:", 7: "صحح الأخطاء:" }
      }[lang];

      try {
        const ans = await window.auraChat([
          { role: "system", content: sysMap[mode] || sysMap[1] },
          { role: "user", content: wiki ? (q + "\n\n" + wiki.text) : q }
        ]);
        out.style.whiteSpace = "pre-wrap";
        out.textContent = ans || "Пустой ответ ИИ.";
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
        out.textContent = "Ошибка ИИ: " + (e && e.message ? e.message : "нет связи");
      }
    };
  }, 10);

  return "";
};
