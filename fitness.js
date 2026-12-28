/* AURA ONE — Fitness & Health */
(function () {
  const T = {
    ru: ["Фитнес и Здоровье","ИМТ","Калории","Вода","Вес, кг","Рост, см","Возраст","Мужчина","Женщина","Рассчитать","Проверьте значения (возраст 18–100)","Ваш ИМТ","Ниже нормы","Норма","Выше нормы","Ожирение","ккал в день для поддержания веса","л воды в день (ориентир)","Оценка для взрослых, не медицинский совет.",["Мало движения","Тренировки 1–3 раза","Тренировки 3–5 раз","Тренировки 6–7 раз"]],
    en: ["Fitness & Health","BMI","Calories","Water","Weight, kg","Height, cm","Age","Male","Female","Calculate","Check the values (age 18–100)","Your BMI","Underweight","Normal","Overweight","Obesity","kcal a day to maintain weight","L of water a day (guide)","Estimate for adults, not medical advice.",["Little activity","Training 1–3 times","Training 3–5 times","Training 6–7 times"]],
    ar: ["اللياقة والصحة","مؤشر الكتلة","السعرات","الماء","الوزن، كغ","الطول، سم","العمر","ذكر","أنثى","احسب","تحقق من القيم (العمر 18–100)","مؤشر كتلتك","أقل من الطبيعي","طبيعي","أعلى من الطبيعي","سمنة","سعرة يومياً للحفاظ على الوزن","لتر ماء يومياً (تقريباً)","تقدير للبالغين وليس نصيحة طبية.",["نشاط قليل","تمرين 1–3 مرات","تمرين 3–5 مرات","تمرين 6–7 مرات"]]
  };
  let L = T.ru, mode = 1;
  const inp = (id, ph) => `<input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}">`;

  window.renderFit = function (lang) {
    L = T[lang] || T.ru;
    const tiles = [["⚖️",1],["🔥",2],["💧",3]].map(([ic,i]) =>
      `<button type="button" class="aura-tile" onclick="fitOpen(${i})" style="background:#0f172a;border:1px solid #334155;color:#fff;cursor:pointer;aspect-ratio:1"><div class="ti">${ic}</div><div class="tt">${L[i]}</div></button>`).join("");
    return `<h2>💪 ${L[0]}</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">${tiles}</div><div id="fit-form"></div><div id="fit-res" class="resbox"></div>`;
  };

  window.fitOpen = function (m) {
    mode = m;
    let h = `<h2>${L[m]}</h2>` + inp("fit-w", L[4]);
    if (m < 3) h += inp("fit-h", L[5]);
    if (m === 2) h += inp("fit-a", L[6]) +
      `<select id="fit-s" class="inp"><option value="5">${L[7]}</option><option value="-161">${L[8]}</option></select>` +
      `<select id="fit-k" class="inp">${[1.2,1.375,1.55,1.725].map((k,i)=>`<option value="${k}">${L[19][i]}</option>`).join("")}</select>`;
    document.getElementById("fit-form").innerHTML = h + `<button type="button" class="cbtn" onclick="fitCalc()">${L[9]}</button>`;
    document.getElementById("fit-res").style.display = "none";
  };

  window.fitCalc = function () {
    const val = id => parseFloat((document.getElementById(id) || {}).value);
    const w = val("fit-w"), h = val("fit-h"), a = val("fit-a"), res = document.getElementById("fit-res");
    const ok = w >= 30 && w <= 300 && (mode === 3 || (h >= 120 && h <= 230)) && (mode !== 2 || (a >= 18 && a <= 100));
    let text = L[10];
    if (ok && mode === 1) {
      const b = Math.round(w / Math.pow(h / 100, 2) * 10) / 10;
      text = `${L[11]}: ${b} — ${L[b < 18.5 ? 12 : b < 25 ? 13 : b < 30 ? 14 : 15]}`;
    } else if (ok && mode === 2) {
      const bmr = 10 * w + 6.25 * h - 5 * a + Number(document.getElementById("fit-s").value);
      text = `≈ ${Math.round(bmr * val("fit-k"))} ${L[16]}`;
    } else if (ok) {
      text = `≈ ${(w * 0.03).toFixed(1)} ${L[17]}`;
    }
    res.textContent = text + (ok ? "\n" + L[18] : "");
    res.style.whiteSpace = "pre-line";
    res.style.display = "block";
  };
})();
