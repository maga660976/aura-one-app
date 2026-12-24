/* AURA ONE — Wikipedia Fact Helper, HD Multilingual AI Image Generator & TTS */
(function () {
  "use strict";

  let isImgBusy = false;

  function getCurLang(fallback) {
    const l = fallback || window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "en";
  }

  window.fetchWikiFact = async function (query, lng) {
    try {
      const curLng = getCurLang(lng);
      const clean = String(query || "")
        .replace(/^(где находится|что такое|кто такой|расскажи про|расскажи о|where is|what is|who is|أين تقع|ما هو)\s+/i, "")
        .replace(/[?.,!]/g, "")
        .trim();
      if (!clean) return null;

      const host = curLng + "." + ["wikipedia", "org"].join(".");
      const sRes = await fetch("https://" + host + "/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(clean) + "&format=json&origin=*");
      if (!sRes.ok) return null;
      const sData = await sRes.json();
      if (!sData.query || !sData.query.search || !sData.query.search[0]) return null;

      const title = sData.query.search[0].title;
      const sumRes = await fetch("https://" + host + "/api/rest_v1/page/summary/" + encodeURIComponent(title));
      if (!sumRes.ok) return null;
      const sumData = await sumRes.json();

      const pageUrl = (sumData && sumData.content_urls && sumData.content_urls.desktop)
        ? sumData.content_urls.desktop.page
        : ("https://" + host + "/wiki/" + encodeURIComponent(title.replace(/ /g, "_")));

      return (sumData && sumData.extract)
        ? { text: "Справка из Википедии (" + title + "): " + sumData.extract, url: pageUrl, title: title }
        : null;
    } catch (e) {
      return null;
    }
  };

  function isBlockedTopic(text) {
    return /(порно|секс|обнажен|голая|голый|эротик|nsfw|porn|nude|naked|hentai|xxx|سكس|إباحي|عاري|عارية)/i.test(text);
  }

  async function buildMultilingualPrompt(raw) {
    if (typeof window.auraChat === "function") {
      try {
        const res = await window.auraChat([
          {
            role: "system",
            content: "You are an expert AI image prompt engineer. Translate and expand the user's request into a clear, vivid English prompt (25-45 words) for a high-resolution image generator. Keep the exact subject, mood, and cultural context of the user's language. If the user asks for text/signs in Russian, Arabic, or any language, keep that exact text inside quotes in the prompt. Add photorealistic lighting, sharp focus, and ultra-high quality details. Output ONLY the final prompt."
          },
          { role: "user", content: raw }
        ], { temperature: 0.7, max_tokens: 180 });
        if (res && res.trim().length > 6) {
          return res.trim().replace(/^["']|["']$/g, "");
        }
      } catch (e) {}
    }

    try {
      const trHost = ["translate", "googleapis", "com"].join(".");
      const trRes = await fetch("https://" + trHost + "/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=" + encodeURIComponent(raw));
      if (trRes.ok) {
        const trD = await trRes.json();
        if (trD && trD[0]) {
          const trText = trD[0].map(x => x[0]).join("").trim();
          if (trText) return trText + ", ultra-detailed, sharp focus, natural lighting, 8k photo";
        }
      }
    } catch (e) {}

    return raw;
  }

  async function downloadImageSafe(url, filename) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
    } catch (e) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  window.runAIImg = async function (isRetry) {
    if (isImgBusy) return;
    const inp = document.getElementById("ai-p");
    const out = document.getElementById("ai-res");
    if (!inp || !out) return;

    const raw = inp.value.trim();
    if (!raw) return;

    const lng = getCurLang();
    const T = {
      en: {
        blocked: "⚠️ Adult or explicit content is not allowed.",
        draw: "🎨 Creating HD image for your request...",
        err: "⚠️ Image server is busy. Tap retry (free).",
        dl: "💾 Download HD",
        retry: "🔄 New Variant"
      },
      ru: {
        blocked: "⚠️ Генерация изображений интимного или 18+ характера запрещена.",
        draw: "🎨 Создаю фото в высоком качестве по вашему запросу...",
        err: "⚠️ Сервер генерации перегружен. Нажмите «Повторить» (бесплатно).",
        dl: "💾 Скачать фото",
        retry: "🔄 Ещё вариант"
      },
      ar: {
        blocked: "⚠️ يُمنع توليد الصور الإباحية أو غير اللائقة.",
        draw: "🎨 جاري إنشاء صورة عالية الجودة حسب طلبك...",
        err: "⚠️ خادم الصور مشغول حالياً. اضغط إعادة المحاولة (مجاناً).",
        dl: "💾 تحميل الصورة",
        retry: "🔄 شكل آخر"
      }
    }[lng];

    if (isBlockedTopic(raw)) {
      out.style.display = "block";
      out.style.whiteSpace = "normal";
      out.innerHTML = "<span style='color:#f59e0b;font-weight:700;'>" + T.blocked + "</span>";
      return;
    }

    const spend = typeof window.useAuraGems === "function" ? window.useAuraGems : window.takeGems;
    if (!isRetry && typeof spend === "function" && !spend(2)) return;

    isImgBusy = true;
    out.style.display = "block";
    out.style.whiteSpace = "normal";
    out.innerHTML = "<span style='color:#38bdf8'>" + T.draw + "</span>";

    const renderSuccess = (imgUrl, seed) => {
      isImgBusy = false;
      out.innerHTML = "";
      const img = document.createElement("img");
      img.src = imgUrl;
      img.alt = raw;
      img.style.cssText = "width:100%;border-radius:12px;display:block;margin-bottom:10px;";

      const row = document.createElement("div");
      row.style.cssText = "display:flex;gap:8px;";

      const dl = document.createElement("button");
      dl.type = "button";
      dl.className = "cbtn";
      dl.style.cssText = "background:#22c55e;color:#0f172a;padding:12px;font-size:17px;";
      dl.textContent = T.dl;
      dl.onclick = () => downloadImageSafe(imgUrl, "aura-hd-" + seed + ".jpg");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cbtn";
      btn.style.cssText = "background:#334155;color:#fff;padding:12px;font-size:17px;";
      btn.textContent = T.retry;
      btn.onclick = () => window.runAIImg(false);

      row.appendChild(dl);
      row.appendChild(btn);
      out.appendChild(img);
      out.appendChild(row);
    };

    const renderError = () => {
      isImgBusy = false;
      out.innerHTML = "<div style='color:#f59e0b;margin-bottom:10px;'>" + T.err + "</div>";
      const retryFree = document.createElement("button");
      retryFree.type = "button";
      retryFree.className = "cbtn";
      retryFree.textContent = T.retry;
      retryFree.onclick = () => window.runAIImg(true);
      out.appendChild(retryFree);
    };

    try {
      const finalPrompt = await buildMultilingualPrompt(raw);
      const seed = Math.floor(Math.random() * 999999999) + 1;

      const h1 = ["image", "pollinations", "ai"].join(".");
      const h2 = ["gen", "pollinations", "ai"].join(".");
      const qStr = "/prompt/" + encodeURIComponent(finalPrompt) + "?width=1024&height=1024&model=flux&nologo=true&enhance=true&seed=" + seed;

      const url1 = "https://" + h1 + qStr;
      const url2 = "https://" + h2 + qStr;

      const tryLoad = (src, onFail) => {
        let done = false;
        const testImg = new Image();
        const tOut = setTimeout(() => {
          if (done) return;
          done = true;
          testImg.src = "";
          onFail();
        }, 18000);

        testImg.onload = () => {
          if (done) return;
          done = true;
          clearTimeout(tOut);
          if (testImg.naturalWidth === 0) {
            onFail();
            return;
          }
          renderSuccess(src, seed);
        };

        testImg.onerror = () => {
          if (done) return;
          done = true;
          clearTimeout(tOut);
          onFail();
        };

        testImg.src = src;
      };

      tryLoad(url1, () => {
        tryLoad(url2, renderError);
      });
    } catch (e) {
      renderError();
    }
  };

  window.runAITts = function () {
    const inp = document.getElementById("ai-v");
    if (!inp) return;
    const txt = inp.value.trim();
    if (!txt) return;
    const lng = getCurLang();
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = lng === "ru" ? "ru-RU" : (lng === "ar" ? "ar-SA" : "en-US");
      window.speechSynthesis.speak(u);
    }
  };
})();
