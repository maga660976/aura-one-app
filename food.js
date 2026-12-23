/* AURA ONE — Fitness & Health (BMI, Calories/Macros, Water, Workout Timer) */
(function () {
  "use strict";

  let tmInt = null;
  let tmSec = 0;

  function getCurLang(fallback) {
    const l = fallback || window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "en";
  }

  function makeInp(id, ph) {
    if (typeof window.inp === "function") return window.inp(id, ph);
    return "<input id='" + id + "' class='inp' type='number' inputmode='decimal' placeholder='" + ph + "'>";
  }

  function getVal(id) {
    if (typeof window.val === "function") return window.val(id);
    const el = document.getElementById(id);
    return el ? (parseFloat(el.value) || 0) : 0;
  }

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return m + ":" + s;
  }

  window.renderFit = function(lang) {
    const curLng = getCurLang(lang);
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
    }[curLng];

    const opts = L.m.map((n, i) => "<option value='" + (i + 1) + "'>" + n + "</option>").join("");
    return "<h2 style='margin-bottom:12px;font-size:19px;'>" + L.t + "</h2>" +
      "<select class='inp' style='border-color:#38bdf8;font-weight:700;' onchange=\"swTab('ht-',4,this.value,'fit-res')\">" + opts + "</select>" +
      "<div id='ht-1'>" + makeInp("h1-w", L.w) + makeInp("h1-h", L.h) + "<button type='button' class='cbtn' onclick='runFit(1)'>" + L.calc + "</button></div>" +
      "<div id='ht-2' style='display:none'>" + makeInp("h2-w", L.w) + makeInp("h2-h", L.h) + makeInp("h2-a", L.age) +
        "<select id='h2-g' class='inp'><option value='m'>" + L.g[0] + "</option><option value='f'>" + L.g[1] + "</option></select>" +
        "<select id='h2-act' class='inp'><option value='1.2'>" + L.act[0] + "</option><option value='1.55'>" + L.act[1] + "</option><option value='1.75'>" + L.act[2] + "</option></select>" +
        "<select id='h2-gl' class='inp'><option value='0.85'>" + L.goal[0] + "</option><option value='1'>" + L.goal[1] + "</option><option value='1.15'>" + L.goal[2] + "</option></select>" +
        "<button type='button' class='cbtn' onclick='runFit(2)'>" + L.calc + "</button></div>" +
      "<div id='ht-3' style='display:none'>" + makeInp("h3-w", L.w) + "<select id='h3-act' class='inp'><option value='30'>" + L.act[0] + "</option><option value='35'>" + L.act[1] + "</option><option value='40'>" + L.act[2] + "</option></select><button type='button' class='cbtn' onclick='runFit(3)'>" + L.calc + "</button></div>" +
      "<div id='ht-4' style='display:none;text-align:center;'>" +
        "<div id='tm-disp' style='font-size:44px;font-weight:800;color:#38bdf8;margin:16px 0;'>" + formatTimer(tmSec) + "</div>" +
        "<div style='display:flex;gap:8px;'><button type='button' class='cbtn' onclick='tmStart()'>" + L.start + "</button><button type='button' class='cbtn' style='background:#334155;color:#fff;' onclick='tmStop()'>" + L.stop + "</button><button type='button' class='cbtn' style='background:#ef4444;color:#fff;' onclick='tmReset()'>" + L.reset + "</button></div>" +
      "</div>" +
      "<div id='fit-res' class='resbox'></div>";
  };

  window.runFit = function(id) {
    const out = document.getElementById("fit-res");
    if (!out) return;
    const curLng = getCurLang();

    const R = {
      en: {
        bmi: "Your BMI (Body Mass Index):",
        cat: ["Underweight", "Normal weight", "Overweight", "Obesity"],
        idl: "Healthy weight range:", kg: "kg",
        cal: "Daily Calories:", kcal: "kcal",
        mac: "Protein / Fat / Carbs:", g: "g",
        wat: "Daily Water:", l: "L / day",
        badInput: "Please enter valid values (weight: 20–400 kg, height in cm: 50–260, age: 10–120)."
      },
      ru: {
        bmi: "Ваш ИМТ (индекс массы тела):",
        cat: ["Дефицит веса", "Нормальный вес", "Избыточный вес", "Ожирение"],
        idl: "Здоровый диапазон веса:", kg: "кг",
        cal: "Норма в день:", kcal: "ккал",
        mac: "Белки / Жиры / Углеводы:", g: "г",
        wat: "Норма воды:", l: "л / день",
        badInput: "Введите корректные данные (вес: 20–400 кг, рост в см: 50–260, возраст: 10–120)."
      },
      ar: {
        bmi: "مؤشر كتلة الجسم:",
        cat: ["نقص الوزن", "وزن طبيعي", "زيادة وزن", "سمنة"],
        idl: "الوزن الصحي المثالي:", kg: "كجم",
        cal: "السعرات اليومية:", kcal: "سعرة",
        mac: "بروتين / دهون / كربوهيدرات:", g: "جم",
        wat: "كمية الماء اليومية:", l: "لتر / يوم",
        badInput: "يرجى إدخال قيم صحيحة (الوزن: 20–400 كجم، الطول بالسنتيمتر: 50–260، العمر: 10–120)."
      }
    }[curLng];

    let h = "";
    if (id === 1) {
      const w = getVal("h1-w"), cm = getVal("h1-h");
      if (w === 0 && cm === 0) return;
      if (w < 20 || w > 400 || cm < 50 || cm > 260) {
        out.style.display = "block";
        out.innerHTML = "<span style='color:#f59e0b'>" + R.badInput + "</span>";
        return;
      }
      const m = cm / 100;
      const bmi = w / (m * m);
      const idx = bmi < 18.5 ? 0 : (bmi < 25 ? 1 : (bmi < 30 ? 2 : 3));
      const minW = (18.5 * m * m).toFixed(1);
      const maxW = (24.9 * m * m).toFixed(1);
      h = R.bmi + " <b style='color:#38bdf8'>" + bmi.toFixed(1) + "</b> (" + R.cat[idx] + ")<br>" +
          R.idl + " <b style='color:#22c55e'>" + minW + " – " + maxW + " " + R.kg + "</b>";
    } else if (id === 2) {
      const w = getVal("h2-w"), cm = getVal("h2-h"), a = getVal("h2-a");
      if (w === 0 && cm === 0 && a === 0) return;
      if (w < 20 || w > 400 || cm < 50 || cm > 260 || a < 10 || a > 120) {
        out.style.display = "block";
        out.innerHTML = "<span style='color:#f59e0b'>" + R.badInput + "</span>";
        return;
      }
      const gEl = document.getElementById("h2-g");
      const actEl = document.getElementById("h2-act");
      const glEl = document.getElementById("h2-gl");
      const g = gEl ? gEl.value : "m";
      const act = actEl ? parseFloat(actEl.value) : 1.2;
      const gl = glEl ? parseFloat(glEl.value) : 1;

      const bmr = (10 * w) + (6.25 * cm) - (5 * a) + (g === "m" ? 5 : -161);
      const minSafeKcal = g === "m" ? 1500 : 1200;
      const kcal = Math.max(minSafeKcal, Math.round(bmr * act * gl));
      const pr = Math.round((kcal * 0.3) / 4);
      const fat = Math.round((kcal * 0.25) / 9);
      const carb = Math.round((kcal * 0.45) / 4);

      h = R.cal + " <b style='color:#38bdf8'>" + kcal + " " + R.kcal + "</b><br>" +
          R.mac + " <b style='color:#22c55e'>" + pr + R.g + " / " + fat + R.g + " / " + carb + R.g + "</b>";
    } else if (id === 3) {
      const w = getVal("h3-w");
      if (w === 0) return;
      if (w < 20 || w > 400) {
        out.style.display = "block";
        out.innerHTML = "<span style='color:#f59e0b'>" + R.badInput + "</span>";
        return;
      }
      const actEl = document.getElementById("h3-act");
      const ml = actEl ? parseFloat(actEl.value) : 30;
      h = R.wat + " <b style='color:#38bdf8'>" + ((w * ml) / 1000).toFixed(2) + " " + R.l + "</b>";
    }

    out.style.display = "block";
    out.innerHTML = h;
  };

  window.tmStart = function() {
    if (tmInt) return;
    tmInt = setInterval(() => {
      const d = document.getElementById("tm-disp");
      if (!d) {
        tmStop();
        return;
      }
      tmSec++;
      d.textContent = formatTimer(tmSec);
    }, 1000);
  };

  window.tmStop = function() {
    if (tmInt) {
      clearInterval(tmInt);
      tmInt = null;
    }
  };

  window.tmReset = function() {
    tmStop();
    tmSec = 0;
    const d = document.getElementById("tm-disp");
    if (d) d.textContent = "00:00";
  };
})();
