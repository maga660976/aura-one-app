window.fetchWikiFact = async function(query, lng) {
  try {
    const clean = query.replace(/^(где находится|что такое|кто такой|расскажи про|расскажи о|where is|what is|who is|أين تقع|ما هو)\s+/i, "").replace(/[?.,!]/g, "").trim();
    const host = lng + "." + ["wikipedia", "org"].join(".");
    const sData = await fetch("https://" + host + "/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(clean) + "&format=json&origin=*").then(r => r.json());
    if (!sData.query || !sData.query.search || !sData.query.search[0]) return null;
    const title = sData.query.search[0].title;
    const sumData = await fetch("https://" + host + "/api/rest_v1/page/summary/" + encodeURIComponent(title)).then(r => r.json());
    const pageUrl = (sumData && sumData.content_urls && sumData.content_urls.desktop) ? sumData.content_urls.desktop.page : ("https://" + host + "/wiki/" + encodeURIComponent(title.replace(/ /g, "_")));
    return sumData && sumData.extract ? { text: "Справка из Википедии (" + title + "): " + sumData.extract, url: pageUrl, title: title } : null;
  } catch (e) { return null; }
};

window.runAIImg = async function() {
  const raw = document.getElementById("ai-p").value.trim(); if (!raw) return;
  if (!window.useAuraGems(2)) return;
  const out = document.getElementById("ai-res"); out.style.display = "block"; out.innerHTML = "Рисую...";
  let enPrompt = raw;
  try {
    const trD = await fetch("https://" + ["translate", "googleapis", "com"].join(".") + "/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=" + encodeURIComponent(raw)).then(r => r.json());
    if (trD && trD[0]) enPrompt = trD[0].map(x => x[0]).join("");
  } catch (e) {}
  const img = document.createElement("img");
  img.src = "https://" + ["image", "pollinations", "ai"].join(".") + "/prompt/" + encodeURIComponent(enPrompt) + "?width=768&height=768&model=flux&nologo=true&seed=" + Math.floor(Math.random() * 999999);
  img.style.cssText = "width:100%;border-radius:12px;";
  img.onload = () => { out.innerHTML = ""; out.appendChild(img); };
};

window.runAITts = function() {
  const txt = document.getElementById("ai-v").value.trim(); if (!txt) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt); u.lang = lang === "ru" ? "ru-RU" : (lang === "ar" ? "ar-SA" : "en-US");
  window.speechSynthesis.speak(u);
};
