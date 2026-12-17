let mushafPage = parseInt(localStorage.getItem("aura_mushaf_page") || "1", 10);
let pageAyahs = [];
let curAyahIdx = 0;

window.initMushafUI = function(lng) {
  const wrap = document.getElementById("isl-3");
  if (!wrap) return;
  const L = {
    en: { rec: ["Mishary Rashid Alafasy", "Abdul Basit Abdus Samad (Mujawwad)", "Maher Al Muaiqly"], prev: "Next Page ➔", next: "← Prev Page", pg: "Page", juz: "Juz", tr: "Translation" },
    ru: { rec: ["Мишари Рашид аль-Афаси", "Абдул-Басит Абдус-Самад (Муджаввад)", "Махер аль-Муайкли"], prev: "След. лист ➔", next: "← Пред. лист", pg: "Лист", juz: "Джуз", tr: "Перевод аятов" },
    ar: { rec: ["مشاري راشد العفاسي", "عبد الباسط عبد الصمد (مجود)", "ماهر المعيقلي"], prev: "الصفحة التالية ➔", next: "← الصفحة السابقة", pg: "صفحة", juz: "جزء", tr: "التفسير الميسر" }
  }[lng];

  const recOpts = L.rec.map((r, i) => "<option value='" + i + "'>" + r + "</option>").join("");
  wrap.innerHTML =
    "<select id='ms-rec' class='inp' style='margin-bottom:8px;' onchange='playMushafAyah(curAyahIdx)'>" + recOpts + "</select>" +
    "<div style='display:flex;gap:6px;margin-bottom:8px;'>" +
      "<select id='ms-surah' class='inp' style='margin:0;flex:2;border-color:#f59e0b;' onchange='jumpSurahPage(this.value)'></select>" +
      "<input id='ms-pg-in' class='inp' type='number' min='1' max='604' style='margin:0;flex:1;text-align:center;' placeholder='1-604' onchange='loadMushafPage(this.value)'>" +
    "</div>" +
    "<audio id='ms-audio' controls style='width:100%;height:40px;margin-bottom:10px;border-radius:10px;'></audio>" +
    "<div id='ms-sheet' style='background:#fdf6e3;color:#1c1917;border:4px double #b45309;border-radius:14px;padding:16px 14px;box-shadow:inset 0 0 24px rgba(180,83,9,0.18);'>" +
      "<div id='ms-head' style='display:flex;justify-content:space-between;font-size:13px;font-weight:800;color:#92400e;border-bottom:2px solid #d97706;padding-bottom:6px;margin-bottom:12px;'></div>" +
      "<div id='ms-body' style='font-family:\"Amiri Quran\",serif;font-size:27px;line-height:2.25;text-align:justify;direction:rtl;color:#111827;'></div>" +
      "<div id='ms-foot' style='text-align:center;font-size:14px;font-weight:800;color:#92400e;border-top:2px solid #d97706;padding-top:6px;margin-top:12px;'></div>" +
    "</div>" +
    "<div style='display:flex;gap:8px;margin-top:10px;'>" +
      "<button class='cbtn' style='background:#b45309;color:#fff;padding:12px;font-size:15px;' onclick='loadMushafPage(mushafPage+1)'>" + L.prev + "</button>" +
      "<button class='cbtn' style='background:#334155;color:#fff;padding:12px;font-size:15px;' onclick='loadMushafPage(mushafPage-1)'>" + L.next + "</button>" +
    "</div>" +
    "<details style='margin-top:10px;background:#0f172a;padding:10px;border-radius:10px;border:1px solid #334155;'>" +
      "<summary style='color:#38bdf8;font-weight:700;cursor:pointer;'>📖 " + L.tr + "</summary>" +
      "<div id='ms-trans' style='margin-top:8px;font-size:15px;line-height:1.6;color:#e2e8f0;'></div>" +
    "</details>";

  const au = document.getElementById("ms-audio");
  au.onended = () => {
    if (curAyahIdx + 1 < pageAyahs.length) {
      playMushafAyah(curAyahIdx + 1);
    } else if (mushafPage < 604) {
      loadMushafPage(mushafPage + 1, true);
    }
  };
  initMushafSurahs();
  loadMushafPage(mushafPage);
};
async function initMushafSurahs() {
  const sel = document.getElementById("ms-surah");
  if (!sel || sel.options.length > 0) return;
  try {
    const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/surah").then(r => r.json());
    if (d && d.data) {
      sel.innerHTML = d.data.map(s => "<option value='" + s.number + "'>" + s.number + ". " + s.name + " (" + s.englishName + ")</option>").join("");
    }
  } catch (e) {}
}

window.jumpSurahPage = async function(sNum) {
  try {
    const d = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/ayah/" + sNum + ":1").then(r => r.json());
    if (d && d.data && d.data.page) loadMushafPage(d.data.page);
  } catch (e) {}
};

window.loadMushafPage = async function(p, autoPlay) {
  let pg = parseInt(p, 10) || 1;
  if (pg < 1) pg = 1;
  if (pg > 604) pg = 604;
  mushafPage = pg;
  localStorage.setItem("aura_mushaf_page", String(pg));
  const pgIn = document.getElementById("ms-pg-in");
  if (pgIn) pgIn.value = pg;

  const body = document.getElementById("ms-body");
  const transBox = document.getElementById("ms-trans");
  if (body) body.innerHTML = "<div style='text-align:center;font-family:sans-serif;font-size:16px;color:#92400e;'>⏳...</div>";

  const ed = lang === "ru" ? "ru.kuliev" : (lang === "ar" ? "ar.muyassar" : "en.sahih");
  try {
    const arRes = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/page/" + pg + "/quran-uthmani").then(r => r.json());
    const trRes = await fetch("https://" + ["api", "alquran", "cloud"].join(".") + "/v1/page/" + pg + "/" + ed).then(r => r.json());
    if (!arRes || !arRes.data) return;

    pageAyahs = arRes.data.ayahs || [];
    const trAyahs = (trRes && trRes.data) ? trRes.data.ayahs : [];
    const first = pageAyahs[0];

    document.getElementById("ms-head").innerHTML =
      "<span>" + (first ? first.surah.name : "") + "</span>" +
      "<span>" + (lang === "ru" ? "Джуз " : (lang === "ar" ? "الجزء " : "Juz ")) + (first ? first.juz : 1) + "</span>";
    document.getElementById("ms-foot").textContent = "— " + pg + " / 604 —";

    let html = "";
    let lastSurah = 0;
    pageAyahs.forEach((a, i) => {
      if (a.surah.number !== lastSurah && a.numberInSurah === 1) {
        html += "<div style='background:#fef3c7;border:2px solid #d97706;border-radius:10px;text-align:center;padding:6px;margin:10px 0;font-size:22px;color:#78350f;font-weight:bold;'>" + a.surah.name + "</div>";
        if (a.surah.number !== 1 && a.surah.number !== 9) {
          html += "<div style='text-align:center;font-size:23px;color:#78350f;margin-bottom:8px;'>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>";
        }
      }
      lastSurah = a.surah.number;
      let txt = a.text;
      if (a.numberInSurah === 1 && a.surah.number !== 1 && txt.startsWith("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ")) {
        txt = txt.replace("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", "").trim();
      }
      html += "<span id='ms-ay-" + i + "' onclick='playMushafAyah(" + i + ")' style='cursor:pointer;border-radius:6px;padding:0 2px;'>" +
        txt + " <span style='color:#b45309;font-size:20px;'>﴿" + a.numberInSurah + "﴾</span> </span>";
    });
    body.innerHTML = html;

    transBox.innerHTML = trAyahs.map((t, i) =>
      "<div style='padding:6px 0;border-bottom:1px solid #1e293b;'><b style='color:#f59e0b;'>[" + t.surah.number + ":" + t.numberInSurah + "]</b> " + t.text + "</div>"
    ).join("");

    playMushafAyah(0, autoPlay);
  } catch (e) {
    if (body) body.textContent = "Network error";
  }
};

window.playMushafAyah = function(idx, autoStart) {
  if (!pageAyahs[idx]) return;
  curAyahIdx = idx;
  for (let i = 0; i < pageAyahs.length; i++) {
    const el = document.getElementById("ms-ay-" + i);
    if (el) el.style.background = (i === idx) ? "#fde68a" : "transparent";
  }
  const num = pageAyahs[idx].number;
  const rec = document.getElementById("ms-rec") ? document.getElementById("ms-rec").value : "0";
  const editions = ["ar.alafasy", "ar.abdulbasitmurattal", "ar.mahermuaiqly"];
  const slug = rec == "1" ? "ar.abdulbasitmurattal" : (editions[rec] || "ar.alafasy");
  const au = document.getElementById("ms-audio");
  if (au) {
    au.src = "https://" + ["cdn", "islamic", "network"].join(".") + "/quran/audio/128/" + slug + "/" + num + ".mp3";
    if (autoStart) au.play().catch(() => {});
  }
};
