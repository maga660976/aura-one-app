const GROQ_KEY = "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";

let activeGroqModel = "";
async function pickGroqModel(key) {
  if (activeGroqModel) return activeGroqModel;
  const u = "https://" + ["api", "groq", "com"].join(".") + "/openai/v1/models";
  const d = await fetch(u, { headers: { "Authorization": "Bearer " + key } }).then(r => r.json());
  const list = (d && d.data) ? d.data.map(m => m.id).filter(id => !id.includes("whisper") && !id.includes("guard") && !id.includes("tts") && !id.includes("playai") && !id.includes("8b")) : [];
  activeGroqModel = list.find(id => id.includes("70b") || id.includes("120b") || id.includes("qwen") || id.includes("gpt") || id.includes("scout") || id.includes("maverick")) || list[0] || "";
  return activeGroqModel;
}

async function fetchWikiFact(query, lng) {
  try {
    const clean = query.replace(/^(где находится|что такое|кто такой|расскажи про|расскажи о|where is|what is|who is|أين تقع|ما هو)\s+/i, "").replace(/[?.,!]/g, "").trim();
    const host = lng + "." + ["wikipedia", "org"].join(".");
    const sUrl = "https://" + host + "/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(clean) + "&format=json&origin=*";
    const sData = await fetch(sUrl).then(r => r.json());
    if (!sData.query || !sData.query.search || !sData.query.search[0]) return null;
    const title = sData.query.search[0].title;
    const sumUrl = "https://" + host + "/api/rest_v1/page/summary/" + encodeURIComponent(title);
    const sumData = await fetch(sumUrl).then(r => r.json());
    const pageUrl = (sumData && sumData.content_urls && sumData.content_urls.desktop) ? sumData.content_urls.desktop.page : ("https://" + host + "/wiki/" + encodeURIComponent(title.replace(/ /g, "_")));
    return sumData && sumData.extract ? { text: "Справка из Википедии (" + title + "): " + sumData.extract, url: pageUrl, title: title } : null;
  } catch (e) { return null; }
}

window.runAIText = async function(mode) {
  const q = document.getElementById("ai-q" + mode).value.trim(); if (!q) return;
  if (!window.useAuraGems(1)) return;
  const out = document.getElementById("ai-res"); out.style.display = "block";
  const key = (typeof GROQ_KEY !== "undefined" ? GROQ_KEY : "").trim();
  out.innerHTML = "<span style='color:#38bdf8'>Ищу точные данные и думаю...</span>";

  let wiki = null;
  if (mode === 1) wiki = await fetchWikiFact(q, lang);

  const prompts = {
    en: { 1: "Answer clearly and accurately in flawless English using the provided factual reference if relevant:", 5: "Summarize in 5 clear points:", 6: "Write a compelling sales ad:", 7: "Fix grammar and polish:" },
    ru: { 1: "Отвечай безупречно грамотным русским языком, опираясь на проверенную справку ниже (если она подходит к вопросу):", 5: "Сделай краткую грамотную выжимку из 5 пунктов на русском языке:", 6: "Напиши грамотное продающее объявление на русском языке:", 7: "Исправь все орфографические и стилистические ошибки на русском языке:" },
    ar: { 1: "أجب بلغة عربية فصحى سليمة وواضحة بالاعتماد على المعلومة الموثقة أدناه:", 5: "لخص في 5 نقاط واضحة:", 6: "اكتب إعلاناً تسويقياً احترافياً:", 7: "صحح الأخطاء اللغوية والإملائية:" }
  }[lang];

  const userMsg = wiki ? (q + "\n\n" + wiki.text) : q;
  const wikiBtnLabel = { en: "📖 Read more on Wikipedia", ru: "📖 Подробнее в Википедии", ar: "📖 اقرأ المزيد في ويكيبيديا" }[lang];

  try {
    const modelId = await pickGroqModel(key);
    const api = "https://" + ["api", "groq", "com"].join(".") + "/openai/v1/chat/completions";
    const res = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model: modelId, temperature: 0.2, messages: [{ role: "system", content: prompts[mode] }, { role: "user", content: userMsg }] })
    }).then(r => r.json());
    if (res && res.error) { out.innerHTML = "<span style='color:#ef4444'>Ошибка сервиса ИИ: проверьте ключ Groq.</span>"; return; }
    const ans = res && res.choices && res.choices[0] ? res.choices[0].message.content : "";
    out.innerHTML = ans ? ans.replace(/\n/g, "<br>") : "Пустой ответ от сервера.";
    if (wiki && wiki.url) {
      const wrap = document.createElement("div");
      wrap.style.cssText = "margin-top:16px;padding-top:12px;border-top:1px solid #334155;";
      const link = document.createElement("a");
      link.href = wiki.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.style.cssText = "color:#38bdf8;font-weight:700;text-decoration:none;display:inline-block;";
      link.textContent = wikiBtnLabel + " (" + wiki.title + ") ↗";
      wrap.appendChild(link);
      out.appendChild(wrap);
    }
  } catch (e) { out.innerHTML = "<span style='color:#ef4444'>Ошибка сети. Проверьте интернет.</span>"; }
};

window.runAIImg = async function() {
  const raw = document.getElementById("ai-p").value.trim(); if (!raw) return;
  if (!window.useAuraGems(2)) return;
  const out = document.getElementById("ai-res"); out.style.display = "block";
  out.innerHTML = "<div style='color:#38bdf8;margin-bottom:8px;'>Рисую...</div>";
  let enPrompt = raw;
  try {
    const trU = "https://" + ["translate", "googleapis", "com"].join(".") + "/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=" + encodeURIComponent(raw);
    const trD = await fetch(trU).then(r => r.json());
    if (trD && trD[0]) enPrompt = trD[0].map(x => x[0]).join("");
  } catch (e) {}
  const seed = Math.floor(Math.random() * 999999);
  const imgUrl = "https://" + ["image", "pollinations", "ai"].join(".") + "/prompt/" + encodeURIComponent(enPrompt) + "?width=768&height=768&model=flux&nologo=true&seed=" + seed;
  const img = document.createElement("img");
  img.src = imgUrl; img.style.width = "100%"; img.style.borderRadius = "12px";
  img.onload = () => { out.innerHTML = ""; out.appendChild(img); };
};

window.runAITts = function() {
  const txt = document.getElementById("ai-v").value.trim(); if (!txt) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt); u.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  window.speechSynthesis.speak(u);
};
