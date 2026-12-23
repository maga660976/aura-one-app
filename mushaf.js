let mushafPage = Math.min(604, Math.max(1, parseInt(localStorage.getItem("aura_mushaf_page") || "1", 10)));
let pageAyahs = [];
let pageTrAyahs = [];
let curAyahIdx = 0;
let curSurahNum = 1;
let mushafTheme = localStorage.getItem("aura_mushaf_theme") || "day";
const mushafCache = {};

const JUZ_PAGES = "1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582".split(",").map(Number);


function toArabicDigits(n) {
  return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
}

window.initMushafUI = function(lng) {
  const wrap = document.getElementById("isl-3");
  if (!wrap) return;
  const curLng = lng || window.lang || "ru";

  const L = {
    en: {
      rec: ["Abdul Basit Abdus Samad (Mujawwad)", "Mishary Rashid Alafasy", "Maher Al Muaiqly", "Mahmoud Khalil Al-Husary"],
      modes: ["🎵 Full Surah (Continuous / Mujawwad)", "✨ Ayah by Ayah (with Highlight)"],
      prev: "Next Page ➔", next: "← Prev Page", tr: "Full Page Translation",
      juz: "Juz", copy: "📋 Copy", copied: "✅ Copied!", bm: "🔖 Bookmark", bmSaved: "⭐ Saved!", goBm: "🔖 Bookmark"
    },
    ru: {
      rec: ["Абдул-Басит Абдус-Самад (Муджаввад)", "Мишари Рашид аль-Афаси", "Махер аль-Муайкли", "Махмуд Халиль аль-Хусари"],
      modes: ["🎵 Сура целиком (Муджаввад / Непрерывно)", "✨ По аятам (с подсветкой каждого аята)"],
      prev: "След. лист ➔", next: "← Пред. лист", tr: "Перевод всей страницы",
      juz: "Джуз", copy: "📋 Копия", copied: "✅ Скопировано!", bm: "🔖 Закладка", bmSaved: "⭐ Сохранено!", goBm: "🔖 Закладка"
    },
    ar: {
      rec: ["عبد الباسط عبد الصمد (مجود)", "مشاري راشد العفاسي", "ماهر المعيقلي", "محمود خليل الحصري"],
      modes: ["🎵 السورة كاملة (تلاوة متصلة / مجود)", "✨ آية بآية (مع التظليل)"],
      prev: "الصفحة التالية ➔", next: "← الصفحة السابقة", tr: "التفسير الميسر للصفحة",
      juz: "الجزء", copy: "📋 نسخ", copied: "✅ تم النسخ!", bm: "🔖 علامة", bmSaved: "⭐ تم الحفظ!", goBm: "🔖 العلامة"
    }
  }[curLng];

  const recOpts = L.rec.map((r, i) => "<option value='" + i + "'>" + r + "</option>").join("");
  const modeOpts = L.modes.map((m, i) => "<option value='" + i + "'>" + m + "</option>").join("");
  const juzOpts = JUZ_PAGES.map((pg, i) => "<option value='" + pg + "'>" + L.juz + " " + (i + 1) + "</option>").join("");
  const bmPage = localStorage.getItem("aura_mushaf_bm");

  wrap.innerHTML =
    "<select id='ms-rec' class='inp' style='margin-bottom:8px;' onchange='updateMushafAudio(true)'>" + recOpts + "</select>" +
    "<select id='ms-mode' class='inp' style='margin-bottom:8px;border-color:#22c55e;font-weight:700;' onchange='updateMushafAudio(true)'>" + modeOpts + "</select>" +
    "<div style='display:flex;gap:6px;margin-bottom:8px;'>" +
      "<select id='ms-surah' class='inp' style='margin:0;flex:2;border-color:#f59e0b;' onchange='jumpSurahPage(this.value)'></select>" +
      "<select id='ms-juz' class='inp' style='margin:0;flex:1;' onchange='loadMushafPage(this.value)'>" + juzOpts + "</select>" +
    "</div>" +
    "<div style='display:flex;gap:6px;margin-bottom:8px;align-items:center;'>" +
      "<input id='ms-pg-in' class='inp' type='number' min='1' max='604' style='margin:0;flex:1;text-align:center;' placeholder='1-604' onchange='loadMushafPage(this.value)'>" +
      "<button id='ms-theme-btn' type='button' class='cbtn' style='width:auto;padding:12px 14px;background:#334155;color:#fff;' onclick='toggleMushafTheme()'>" + (mushafTheme === "day" ? "🌙" : "☀️") + "</button>" +
      (bmPage ? "<button type='button' class='cbtn' style='width:auto;padding:12px 12px;background:#f59e0b;color:#0f172a;font-size:14px;' onclick='loadMushafPage(" + bmPage + ")'>" + L.goBm + " (" + bmPage + ")</button>" : "") +
    "</div>" +
    "<audio id='ms-audio' controls style='width:100%;height:42px;margin-bottom:10px;border-radius:10px;'></audio>" +
    "<div id='ms-popup' style='display:none;background:#0f172a;border:1px solid #38bdf8;border-radius:12px;padding:12px;margin-bottom:10px;'>" +
      "<div id='ms-pop-title' style='font-size:13px;color:#38bdf8;font-weight:700;margin-bottom:4px;'></div>" +
      "<div id='ms-pop-tr' style='font-size:15px;line-height:1.55;color:#f8fafc;margin-bottom:10px;'></div>" +
      "<div style='display:flex;gap:8px;align-items:center;'>" +
        "<button type='button' class='cbtn' style='padding:8px 12px;font-size:14px;width:auto;' onclick='copySelectedAyah()'>" + L.copy + "</button>" +
        "<button type='button' class='cbtn' style='padding:8px 12px;font-size:14px;width:auto;background:#f59e0b;' onclick='saveMushafBookmark()'>" + L.bm + "</button>" +
        "<span id='ms-toast' style='font-size:13px;color:#22c55e;font-weight:700;'></span>" +
      "</div>" +
    "</div>" +
    "<div id='ms-sheet' style='border-radius:14px;padding:16px 14px;transition:all .2s;'>" +
      "<div id='ms-head' style='display:flex;justify-content:space-between;font-size:13px;font-weight:800;padding-bottom:6px;margin-bottom:12px;'></div>" +
      "<div id='ms-body' style='font-family:\"MadaniMushaf1440\",\"Amiri Quran\",serif;font-size:28px;line-height:2.3;text-align:justify;text-align-last:center;direction:rtl;'></div>" +
      "<div id='ms-foot' style='text-align:center;font-size:14px;font-weight:800;padding-top:6px;margin-top:12px;'></div>" +
    "</div>" +
    "<div style='display:flex;gap:8px;margin-top:10px;'>" +
      "<button class='cbtn' style='background:#b45309;color:#fff;padding:12px;font-size:15px;' onclick='loadMushafPage(mushafPage+1)'>" + L.prev + "</button>" +
      "<button class='cbtn' style='background:#334155;color:#fff;padding:12px;font-size:15px;' onclick='loadMushafPage(mushafPage-1)'>" + L.next + "</button>" +
    "</div>" +
    "<details style='margin-top:10px;background:#0f172a;padding:10px;border-radius:10px;border:1px solid #334155;'>" +
      "<summary style='color:#38bdf8;font-weight:700;cursor:pointer;'>📖 " + L.tr + "</summary>" +
      "<div id='ms-trans' style='margin-top:8px;font-size:15px;line-height:1.6;color:#e2e8f0;'></div>" +
    "</details>";

  applyMushafThemeStyles();

  const au = document.getElementById("ms-audio");
  au.onended = () => {
    const mode = document.getElementById("ms-mode").value;
    if (mode === "1") {
      if (curAyahIdx + 1 < pageAyahs.length) playMushafAyah(curAyahIdx + 1, true);
      else if (mushafPage < 604) loadMushafPage(mushafPage + 1, true);
    } else if (curSurahNum < 114) {
      jumpSurahPage(curSurahNum + 1, true);
    }
  };

  initMushafSurahs();
  loadMushafPage(mushafPage);
};

function applyMushafThemeStyles() {
  const sheet = document.getElementById("ms-sheet");
  const head = document.getElementById("ms-head");
  const body = document.getElementById("ms-body");
  const foot = document.getElementById("ms-foot");
  const btn = document.getElementById("ms-theme-btn");
  if (!sheet) return;

  if (mushafTheme === "night") {
    sheet.style.background = "#0b1120";
    sheet.style.color = "#f8fafc";
    sheet.style.border = "2px solid #334155";
    sheet.style.boxShadow = "none";
    if (head) { head.style.color = "#fbbf24"; head.style.borderBottom = "1px solid #334155"; }
    if (body) body.style.color = "#f8fafc";
    if (foot) { foot.style.color = "#fbbf24"; foot.style.borderTop = "1px solid #334155"; }
    if (btn) btn.textContent = "☀️";
  } else {
    sheet.style.background = "#fdf6e3";
    sheet.style.color = "#1c1917";
    sheet.style.border = "4px double #b45309";
    sheet.style.boxShadow = "inset 0 0 24px rgba(180,83,9,0.18)";
    if (head) { head.style.color = "#92400e"; head.style.borderBottom = "2px solid #d97706"; }
    if (body) body.style.color = "#111827";
    if (foot) { foot.style.color = "#92400e"; foot.style.borderTop = "2px solid #d97706"; }
    if (btn) btn.textContent = "🌙";
  }
}

window.toggleMushafTheme = function() {
  mushafTheme = mushafTheme === "day" ? "night" : "day";
  localStorage.setItem("aura_mushaf_theme", mushafTheme);
  applyMushafThemeStyles();
  renderMushafSheetContent();
};
async function initMushafSurahs() {
  const sel = document.getElementById("ms-surah");
  if (!sel || sel.options.length > 0) return;
  try {
    const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/surah").then(r => r.json());
    if (d && d.data) {
      sel.innerHTML = d.data.map(s => "<option value='" + s.number + "'>" + s.number + ". " + s.name + " (" + s.englishName + ")</option>").join("");
      sel.value = String(curSurahNum);
    }
  } catch (e) {}
}

window.jumpSurahPage = async function(sNum, autoPlay) {
  curSurahNum = parseInt(sNum, 10) || 1;
  const sel = document.getElementById("ms-surah");
  if (sel) sel.value = String(curSurahNum);
  try {
    const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/ayah/" + curSurahNum + ":1").then(r => r.json());
    if (d && d.data && d.data.page) loadMushafPage(d.data.page, autoPlay);
  } catch (e) {}
};

window.loadMushafPage = async function(p, autoPlay) {
  let pg = parseInt(p, 10) || 1;
  if (pg < 1) pg = 1;
  if (pg > 604) pg = 604;
  mushafPage = pg;
  curAyahIdx = 0;
  localStorage.setItem("aura_mushaf_page", String(pg));

  const pgIn = document.getElementById("ms-pg-in");
  if (pgIn) pgIn.value = pg;
  const pop = document.getElementById("ms-popup");
  if (pop) pop.style.display = "none";

  const curLng = window.lang || "ru";
  const ed = curLng === "ru" ? "ru.kuliev" : (curLng === "ar" ? "ar.muyassar" : "en.sahih");
  const cKey = pg + "_" + ed;

  if (mushafCache[cKey]) {
    pageAyahs = mushafCache[cKey].ar;
    pageTrAyahs = mushafCache[cKey].tr;
    renderMushafSheetContent();
    updateMushafAudio(autoPlay);
    return;
  }

  const body = document.getElementById("ms-body");
  if (body) body.innerHTML = "<div style='text-align:center;font-family:sans-serif;font-size:16px;padding:30px 0;'>⏳...</div>";

  try {
    const apiHost = "https://" + ["api", "alquran", "cloud"].join(".");
    const [arRes, trRes] = await Promise.all([
      fetch(apiHost + "/v1/page/" + pg + "/quran-uthmani").then(r => r.json()),
      fetch(apiHost + "/v1/page/" + pg + "/" + ed).then(r => r.json())
    ]);
    if (!arRes || !arRes.data) return;

    pageAyahs = arRes.data.ayahs || [];
    pageTrAyahs = (trRes && trRes.data) ? trRes.data.ayahs : [];
    mushafCache[cKey] = { ar: pageAyahs, tr: pageTrAyahs };

    renderMushafSheetContent();
    updateMushafAudio(autoPlay);
  } catch (e) {
    if (body) body.textContent = "Network error";
  }
};

function renderMushafSheetContent() {
  const body = document.getElementById("ms-body");
  const transBox = document.getElementById("ms-trans");
  if (!body || !pageAyahs.length) return;

  const curLng = window.lang || "ru";
  const first = pageAyahs[0];
  if (first) {
    curSurahNum = first.surah.number;
    const sel = document.getElementById("ms-surah");
    if (sel) sel.value = String(curSurahNum);
    const juzSel = document.getElementById("ms-juz");
    if (juzSel && JUZ_PAGES[first.juz - 1]) juzSel.value = String(JUZ_PAGES[first.juz - 1]);
  }

  document.getElementById("ms-head").innerHTML =
    "<span>" + (first ? first.surah.name : "") + "</span>" +
    "<span>" + (curLng === "ru" ? "Джуз " : (curLng === "ar" ? "الجزء " : "Juz ")) + (first ? first.juz : 1) + "</span>";
  document.getElementById("ms-foot").textContent = "— " + mushafPage + " / 604 —";

  const isNight = mushafTheme === "night";
  const bannerBg = isNight ? "#1e293b" : "#fef3c7";
  const bannerCol = isNight ? "#fbbf24" : "#78350f";
  const numCol = isNight ? "#fbbf24" : "#b45309";

  let html = "";
  let lastSurah = 0;
  pageAyahs.forEach((a, i) => {
    if (a.surah.number !== lastSurah && a.numberInSurah === 1) {
      html += "<div style='background:" + bannerBg + ";border:2px solid #d97706;border-radius:10px;text-align:center;padding:6px;margin:10px 0;font-size:23px;color:" + bannerCol + ";font-weight:bold;'>" + a.surah.name + "</div>";
      if (a.surah.number !== 1 && a.surah.number !== 9) {
        html += "<div style='text-align:center;font-size:24px;color:" + bannerCol + ";margin-bottom:8px;'>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>";
      }
    }
    lastSurah = a.surah.number;
    let txt = a.text;
    if (a.numberInSurah === 1 && a.surah.number !== 1) {
      txt = txt.replace(/^بِسْمِ [ٱا]للَّهِ [ٱا]لرَّحْمَٰنِ [ٱا]لرَّحِيمِ\s*/, "").trim();
    }
    html += "<span id='ms-ay-" + i + "' onclick='tapAyahLine(" + i + ")' style='cursor:pointer;border-radius:6px;padding:0 2px;'>" +
      txt + " <span style='color:" + numCol + ";font-size:21px;'>﴿" + toArabicDigits(a.numberInSurah) + "﴾</span> </span>";
  });
  body.innerHTML = html;

  if (transBox) {
    transBox.innerHTML = pageTrAyahs.map(t =>
      "<div style='padding:6px 0;border-bottom:1px solid #1e293b;'><b style='color:#f59e0b;'>[" + t.surah.number + ":" + t.numberInSurah + "]</b> " + t.text + "</div>"
    ).join("");
  }
}

window.tapAyahLine = function(idx) {
  const modeSel = document.getElementById("ms-mode");
  if (modeSel) modeSel.value = "1";
  playMushafAyah(idx, true);

  const a = pageAyahs[idx];
  const t = pageTrAyahs[idx];
  const pop = document.getElementById("ms-popup");
  if (pop && a) {
    pop.style.display = "block";
    document.getElementById("ms-pop-title").textContent = a.surah.name + " • " + a.surah.number + ":" + a.numberInSurah;
    document.getElementById("ms-pop-tr").textContent = t ? t.text : "";
    const toast = document.getElementById("ms-toast");
    if (toast) toast.textContent = "";
  }
};

window.copySelectedAyah = function() {
  const a = pageAyahs[curAyahIdx];
  const t = pageTrAyahs[curAyahIdx];
  if (!a) return;
  const txt = a.text + (t ? "\n" + t.text : "") + "\n(" + a.surah.name + " " + a.surah.number + ":" + a.numberInSurah + ")";
  if (navigator.clipboard) navigator.clipboard.writeText(txt);
  const curLng = window.lang || "ru";
  const toast = document.getElementById("ms-toast");
  if (toast) toast.textContent = curLng === "ru" ? "✅ Скопировано!" : (curLng === "ar" ? "✅ تم النسخ!" : "✅ Copied!");
};

window.saveMushafBookmark = function() {
  localStorage.setItem("aura_mushaf_bm", String(mushafPage));
  const curLng = window.lang || "ru";
  const toast = document.getElementById("ms-toast");
  if (toast) toast.textContent = curLng === "ru" ? "⭐ Закладка сохранена!" : (curLng === "ar" ? "⭐ تم الحفظ!" : "⭐ Bookmark saved!");
};

window.updateMushafAudio = function(autoPlay) {
  const mode = document.getElementById("ms-mode") ? document.getElementById("ms-mode").value : "0";
  if (mode === "1") {
    playMushafAyah(curAyahIdx, autoPlay);
    return;
  }
  for (let i = 0; i < pageAyahs.length; i++) {
    const el = document.getElementById("ms-ay-" + i);
    if (el) el.style.background = "transparent";
  }
  const pad = String(curSurahNum).padStart(3, "0");
  const rec = document.getElementById("ms-rec") ? document.getElementById("ms-rec").value : "0";
  const urls = [
    "https://" + ["server7", "mp3quran", "net"].join(".") + "/basit/Almusshaf-Al-Mojawwad/" + pad + ".mp3",
    "https://" + ["server8", "mp3quran", "net"].join(".") + "/afs/" + pad + ".mp3",
    "https://" + ["server12", "mp3quran", "net"].join(".") + "/maher/" + pad + ".mp3",
    "https://" + ["server13", "mp3quran", "net"].join(".") + "/husr/" + pad + ".mp3"
  ];
  const au = document.getElementById("ms-audio");
  if (au) {
    au.src = urls[rec] || urls[0];
    if (autoPlay) au.play().catch(() => {});
  }
};

window.playMushafAyah = function(idx, autoStart) {
  if (!pageAyahs[idx]) return;
  curAyahIdx = idx;
  const hlColor = mushafTheme === "night" ? "rgba(245, 158, 11, 0.35)" : "#fde68a";
  for (let i = 0; i < pageAyahs.length; i++) {
    const el = document.getElementById("ms-ay-" + i);
    if (el) el.style.background = (i === idx) ? hlColor : "transparent";
  }
  const activeEl = document.getElementById("ms-ay-" + idx);
  if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", block: "nearest" });

  const num = pageAyahs[idx].number;
  const rec = document.getElementById("ms-rec") ? document.getElementById("ms-rec").value : "0";
  const slugs = ["ar.abdulbasitmurattal", "ar.alafasy", "ar.mahermuaiqly", "ar.husary"];
  const au = document.getElementById("ms-audio");
  if (au) {
    au.src = "https://" + ["cdn", "islamic", "network"].join(".") + "/quran/audio/128/" + (slugs[rec] || slugs[0]) + "/" + num + ".mp3";
    if (autoStart) au.play().catch(() => {});
  }
};
