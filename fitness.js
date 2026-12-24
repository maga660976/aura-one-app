window.renderFit = function (lang) {
  const curLang = (lang === "ru" || lang === "ar" || lang === "en")
    ? lang
    : ((window.lang === "ru" || window.lang === "ar" || window.lang === "en") ? window.lang : "ru");
  window.fitLang = curLang;

  const L = {
    en: {
      t: "💪 Fitness & Health (4 Tools)",
      m: ["1. BMI (Body Mass Index) & Ideal Weight", "2. Daily Calories & Macros", "3. Daily Water Intake", "4. Workout Timer"],
      w: "Weight (kg)", h: "Height (cm)", age: "Age (years)", calc: "Calculate",
      g: ["Male", "Female"], goal: ["Lose Weight (-15%)", "Maintain Weight", "Gain Muscle (+15%)"],
      act: ["Low Activity", "Medium Activity (3x/wk)", "High Activity (Daily)"],
      start: "Start", stop: "Stop", reset: "Reset"
    },
    ru: {
      t: "💪 Фитнес и Здоровье (4 инструмента)",
      m: ["1. ИМТ (индекс массы тела) и вес", "2. Норма калорий и БЖУ", "3. Норма воды в день", "4. Таймер тренировки"],
      w: "Вес (кг)", h: "Рост (см)", age: "Возраст (лет)", calc: "Рассчитать",
      g: ["Мужчина", "Женщина"], goal: ["Похудение (-15%)", "Поддержание веса", "Набор массы (+15%)"],
      act: ["Низкая активность", "Средняя (3 трен./нед)", "Высокая (каждый день)"],
      start: "Старт", stop: "Пауза", reset: "Сброс"
    },
    ar: {
      t: "💪 اللياقة والصحة (4 أدوات)",
      m: ["1. مؤشر كتلة الجسم والوزن المثالي", "2. السعرات الحرارية والماكروز", "3. احتياج الماء اليومي", "4. مؤقت التمارين"],
      w: "الوزن (كجم)", h: "الطول (سم)", age: "العمر (سنة)", calc: "احسب",
      g: ["ذكر", "أنثى"], goal: ["إنقاص الوزن (-15%)", "تثبيت الوزن", "زيادة العضلات (+15%)"],
      act: ["نشاط منخفض", "نشاط متوسط (3 مرات)", "نشاط عالي (يومياً)"],
      start: "ابدأ", stop: "إيقاف", reset: "إعادة"
    }
  }[curLang];

  const fitInp = (id, ph) => (typeof window.inp === "function")
    ? window.inp(id, ph)
    : `<input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}">`;

  setTimeout(() => {
    if (typeof syncTimerDisp === "function") syncTimerDisp();
  }, 0);

  const opts = L.m.map((n, i) => `<option value="${i + 1}">${n}</option>`).join("");
  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('ht-',4,this.value,'fit-res')">${opts}</select>
    <div id="ht-1">${fitInp("h1-w", L.w)}${fitInp("h1-h", L.h)}<button type="button" class="cbtn" onclick="runFit(1)">${L.calc}</button></div>
    <div id="ht-2" style="display:none">${fitInp("h2-w", L.w)}${fitInp("h2-h", L.h)}${fitInp("h2-a", L.age)}
      <select id="h2-g" class="inp"><option value="m">${L.g[0]}</option><option value="f">${L.g[1]}</option></select>
      <select id="h2-act" class="inp"><option value="1.2">${L.act[0]}</option><option value="1.55">${L.act[1]}</option><option value="1.75">${L.act[2]}</option></select>
      <select id="h2-gl" class="inp"><option value="0.85">${L.goal[0]}</option><option value="1">${L.goal[1]}</option><option value="1.15">${L.goal[2]}</option></select>
      <button type="button" class="cbtn" onclick="runFit(2)">${L.calc}</button></div>
    <div id="ht-3" style="display:none">${fitInp("h3-w", L.w)}<select id="h3-act" class="inp"><option value="30">${L.act[0]}</option><option value="35">${L.act[1]}</option><option value="40">${L.act[2]}</option></select><button type="button" class="cbtn" onclick="runFit(3)">${L.calc}</button></div>
    <div id="ht-4" style="display:none;text-align:center;">
      <div id="tm-disp" style="font-size:44px;font-weight:800;color:#38bdf8;margin:16px 0;">00:00</div>
      <div style="display:flex;gap:8px;"><button type="button" class="cbtn" onclick="tmStart()">${L.start}</button><button type="button" class="cbtn" style="background:#334155;color:#fff;" onclick="tmStop()">${L.stop}</button><button type="button" class="cbtn" style="background:#ef4444;color:#fff;" onclick="tmReset()">${L.reset}</button></div>
    </div>
    <div id="fit-res" class="resbox"></div>`;
};

window.runFit = function (id) {
  const out = document.getElementById("fit-res");
  if (!out) return;
  const curLang = (window.fitLang === "ru" || window.fitLang === "ar" || window.fitLang === "en")
    ? window.fitLang
    : ((window.lang === "ru" || window.lang === "ar" || window.lang === "en") ? window.lang : "ru");
  const fitVal = (elId) => {
    if (typeof window.val === "function") return window.val(elId);
    const el = document.getElementById(elId);
    return el ? (parseFloat(el.value) || 0) : 0;
  };

  const R = {
    en: { bmi: "Your BMI (Body Mass Index):", cat: ["Underweight", "Normal weight", "Overweight", "Obesity"], idl: "Healthy weight range:", kg: "kg", cal: "Daily Calories:", kcal: "kcal", mac: "Protein / Fat / Carbs:", g: "g", wat: "Daily Water:", l: "L / day" },
    ru: { bmi: "Ваш ИМТ (индекс массы тела):", cat: ["Дефицит веса", "Нормальный вес", "Избыточный вес", "Ожирение"], idl: "Здоровый диапазон веса:", kg: "кг", cal: "Норма в день:", kcal: "ккал", mac: "Белки / Жиры / Углеводы:", g: "г", wat: "Норма воды:", l: "л / день" },
    ar: { bmi: "مؤشر كتلة الجسم:", cat: ["نقص الوزن", "وزن طبيعي", "زيادة وزن", "سمنة"], idl: "الوزن الصحي المثالي:", kg: "كجم", cal: "السعرات اليومية:", kcal: "سعرة", mac: "بروتين / دهون / كربوهيدرات:", g: "جم", wat: "كمية الماء اليومية:", l: "لتر / يوم" }
  }[curLang];

  let h = "";
  if (id === 1) {
    const w = fitVal("h1-w"), cm = fitVal("h1-h");
    if (!Number.isFinite(w) || !Number.isFinite(cm) || w <= 0 || cm <= 0) return;
    const m = cm / 100, bmi = w / (m * m), idx = bmi < 18.5 ? 0 : (bmi < 25 ? 1 : (bmi < 30 ? 2 : 3));
    const minW = (18.5 * m * m).toFixed(1), maxW = (24.9 * m * m).toFixed(1);
    h = `${R.bmi} <b style="color:#38bdf8">${bmi.toFixed(1)}</b> (${R.cat[idx]})<br>${R.idl} <b style="color:#22c55e">${minW} – ${maxW} ${R.kg}</b>`;
  } else if (id === 2) {
    const w = fitVal("h2-w"), cm = fitVal("h2-h"), a = fitVal("h2-a");
    if (!Number.isFinite(w) || !Number.isFinite(cm) || !Number.isFinite(a) || w <= 0 || cm <= 0 || a <= 0) return;
    const gEl = document.getElementById("h2-g"), actEl = document.getElementById("h2-act"), glEl = document.getElementById("h2-gl");
    if (!gEl || !actEl || !glEl) return;
    const g = gEl.value, act = parseFloat(actEl.value) || 1.2, gl = parseFloat(glEl.value) || 1;
    const bmr = (10 * w) + (6.25 * cm) - (5 * a) + (g === "m" ? 5 : -161);
    const kcal = Math.max(0, Math.round(bmr * act * gl));
    const pr = Math.round((kcal * 0.3) / 4), fat = Math.round((kcal * 0.25) / 9), carb = Math.round((kcal * 0.45) / 4);
    h = `${R.cal} <b style="color:#38bdf8">${kcal} ${R.kcal}</b><br>${R.mac} <b style="color:#22c55e">${pr}${R.g} / ${fat}${R.g} / ${carb}${R.g}</b>`;
  } else if (id === 3) {
    const w = fitVal("h3-w"), actEl = document.getElementById("h3-act");
    if (!Number.isFinite(w) || w <= 0 || !actEl) return;
    const ml = parseFloat(actEl.value) || 30;
    h = `${R.wat} <b style="color:#38bdf8">${((w * ml) / 1000).toFixed(2)} ${R.l}</b>`;
  }
  if (!h) return;
  out.style.display = "block";
  out.innerHTML = h;
};

let tmInt = null, tmSec = 0;
function syncTimerDisp() {
  const d = document.getElementById("tm-disp");
  if (!d || !d.isConnected) return false;
  const m = String(Math.floor(tmSec / 60)).padStart(2, "0");
  const s = String(tmSec % 60).padStart(2, "0");
  d.textContent = m + ":" + s;
  return true;
}
window.tmStart = function () {
  if (tmInt) return;
  syncTimerDisp();
  tmInt = setInterval(() => {
    tmSec++;
    if (!syncTimerDisp()) {
      clearInterval(tmInt);
      tmInt = null;
    }
  }, 1000);
};
window.tmStop = function () {
  if (tmInt) clearInterval(tmInt);
  tmInt = null;
};
window.tmReset = function () {
  window.tmStop();
  tmSec = 0;
  syncTimerDisp();
};
window.tmCleanup = function () {
  window.tmStop();
};
