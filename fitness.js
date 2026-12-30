/* AURA ONE — Fitness & Health */
(function () {
  const T = {
    ru: ["Фитнес и Здоровье","ИМТ","Калории","Вода","Вес, кг","Рост, см","Возраст","Мужчина","Женщина","Рассчитать","Проверьте значения (возраст 18–100)","Ваш ИМТ","Ниже нормы","Норма","Выше нормы","Ожирение","ккал в день для поддержания веса","л воды в день (ориентир)","Оценка для взрослых, не медицинский совет.",["Мало движения","Тренировки 1–3 раза","Тренировки 3–5 раз","Тренировки 6–7 раз"]],
    en: ["Fitness & Health","BMI","Calories","Water","Weight, kg","Height, cm","Age","Male","Female","Calculate","Check the values (age 18–100)","Your BMI","Underweight","Normal","Overweight","Obesity","kcal a day to maintain weight","L of water a day (guide)","Estimate for adults, not medical advice.",["Little activity","Training 1–3 times","Training 3–5 times","Training 6–7 times"]],
    ar: ["اللياقة والصحة","مؤشر الكتلة","السعرات","الماء","الوزن، كغ","الطول، سم","العمر","ذكر","أنثى","احسب","تحقق من القيم (العمر 18–100)","مؤشر كتلتك","أقل من الطبيعي","طبيعي","أعلى من الطبيعي","سمنة","سعرة يومياً للحفاظ على الوزن","لتر ماء يومياً (تقريباً)","تقدير للبالغين وليس نصيحة طبية.",["نشاط قليل","تمرين 1–3 مرات","تمرين 3–5 مرات","تمرين 6–7 مرات"]]
  };
  // Подробные описания: [подпись под плиткой], [что это], [как считается / что важно]
  const I = {
    ru: { sub:["индекс массы тела","энергия в день","норма в день"],
      about:["ИМТ (индекс массы тела) показывает, соответствует ли вес росту. Введите вес в килограммах и рост в сантиметрах.",
             "Калории (килокалории, ккал) — это энергия из еды. Расчёт показывает, сколько энергии в день нужно, чтобы вес не менялся. Введите вес, рост, возраст, пол и активность.",
             "Примерное количество воды на день по вашему весу. Введите вес в килограммах."],
      how:["ИМТ = вес (кг) ÷ рост (м) ÷ рост (м).\nНиже 18,5 — ниже нормы\n18,5–24,9 — норма\n25–29,9 — выше нормы\n30 и больше — ожирение\nИМТ не отличает мышцы от жира и не подходит беременным и детям.",
           "Используется формула Миффлина — Сан-Жеора. Сначала считается основной обмен (энергия, которую тело тратит в покое), затем он умножается на коэффициент активности. Тренировки указаны за неделю.",
           "Расчёт: 30 мл на 1 кг веса. В жару и при нагрузке воды нужно больше. При болезнях сердца или почек норму назначает врач."],
      range:"Нормальный вес для вашего роста", bmr:"Основной обмен (в покое)", glass:"Это примерно стаканов по 250 мл", kg:"кг", kcal:"ккал" },
    en: { sub:["body mass index","daily energy","daily amount"],
      about:["BMI (body mass index) shows whether your weight matches your height. Enter weight in kilograms and height in centimetres.",
             "Calories (kilocalories, kcal) are the energy in food. This shows how much you need a day to keep your weight steady. Enter weight, height, age, sex and activity.",
             "An approximate daily amount of water based on your weight. Enter weight in kilograms."],
      how:["BMI = weight (kg) ÷ height (m) ÷ height (m).\nBelow 18.5: underweight\n18.5–24.9: normal\n25–29.9: overweight\n30 or more: obesity\nBMI can’t tell muscle from fat and isn’t meant for pregnancy or children.",
           "Uses the Mifflin–St Jeor formula. It first estimates basal metabolic rate (energy used at rest), then multiplies it by an activity factor. Training is counted per week.",
           "Calculated as 30 ml per kg of body weight. Heat and exercise raise the need. With heart or kidney disease, ask a doctor."],
      range:"Normal weight for your height", bmr:"Basal metabolic rate (at rest)", glass:"About this many 250 ml glasses", kg:"kg", kcal:"kcal" },
    ar: { sub:["مؤشر كتلة الجسم","طاقة اليوم","حاجة اليوم"],
      about:["مؤشر كتلة الجسم يبيّن مدى تناسب الوزن مع الطول. أدخل الوزن بالكيلوغرام والطول بالسنتيمتر.",
             "السعرات (كيلو كالوري) هي طاقة الطعام. يبيّن الحساب ما تحتاجه يومياً ليبقى وزنك ثابتاً. أدخل الوزن والطول والعمر والجنس والنشاط.",
             "كمية تقريبية من الماء يومياً حسب وزنك. أدخل الوزن بالكيلوغرام."],
      how:["المؤشر = الوزن (كغ) ÷ الطول (م) ÷ الطول (م).\nأقل من 18.5: أقل من الطبيعي\n18.5–24.9: طبيعي\n25–29.9: أعلى من الطبيعي\n30 فأكثر: سمنة\nلا يميز المؤشر العضلات عن الدهون ولا يصلح للحوامل والأطفال.",
           "تُستخدم معادلة ميفلين-سان جيور: يُحسب الأيض الأساسي (طاقة الجسم أثناء الراحة) ثم يُضرب في معامل النشاط. التمارين محسوبة أسبوعياً.",
           "الحساب: 30 مل لكل كيلوغرام. تزداد الحاجة في الحر ومع الرياضة. مرضى القلب أو الكلى يراجعون الطبيب."],
      range:"الوزن الطبيعي لطولك", bmr:"الأيض الأساسي (أثناء الراحة)", glass:"أي ما يقارب من أكواب 250 مل", kg:"كغ", kcal:"سعرة" }
  };
  const note = text => `<div style="font-size:15px;color:#cbd5e1;line-height:1.5;margin-bottom:12px;white-space:pre-line">${text}</div>`;
  let N = I.ru;
  let L = T.ru, mode = 1;
  const inp = (id, ph) => `<input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}">`;

  window.renderFit = function (lang) {
    L = T[lang] || T.ru;
    N = I[lang] || I.ru;
    const tiles = [["⚖️",1],["🔥",2],["💧",3]].map(([ic,i]) =>
      `<button type="button" class="aura-tile" onclick="fitOpen(${i})" style="background:#0f172a;border:1px solid #334155;color:#fff;cursor:pointer;aspect-ratio:1"><div class="ti">${ic}</div><div class="tt">${L[i]}</div><div style="font-size:12px;color:#94a3b8;line-height:1.25">${N.sub[i-1]}</div></button>`).join("");
    return `<h2>💪 ${L[0]}</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">${tiles}</div><div id="fit-form"></div><div id="fit-res" class="resbox"></div>`;
  };

  window.fitOpen = function (m) {
    mode = m;
    let h = `<h2>${m === 1 ? L[m] + " — " + N.sub[0] : L[m]}</h2>` + note(N.about[m-1]) + inp("fit-w", L[4]);
    if (m < 3) h += inp("fit-h", L[5]);
    if (m === 2) h += inp("fit-a", L[6]) +
      `<select id="fit-s" class="inp"><option value="5">${L[7]}</option><option value="-161">${L[8]}</option></select>` +
      `<select id="fit-k" class="inp">${[1.2,1.375,1.55,1.725].map((k,i)=>`<option value="${k}">${L[19][i]}</option>`).join("")}</select>`;
    document.getElementById("fit-form").innerHTML = h + `<button type="button" class="cbtn" onclick="fitCalc()">${L[9]}</button><div style="margin-top:14px">${note(N.how[m-1])}</div>`;
    document.getElementById("fit-res").style.display = "none";
  };

  window.fitCalc = function () {
    const val = id => parseFloat((document.getElementById(id) || {}).value);
    const w = val("fit-w"), h = val("fit-h"), a = val("fit-a"), res = document.getElementById("fit-res");
    const ok = w >= 30 && w <= 300 && (mode === 3 || (h >= 120 && h <= 230)) && (mode !== 2 || (a >= 18 && a <= 100));
    let text = L[10];
    if (ok && mode === 1) {
      const b = Math.round(w / Math.pow(h / 100, 2) * 10) / 10;
      text = `${L[11]}: ${b} — ${L[b < 18.5 ? 12 : b < 25 ? 13 : b < 30 ? 14 : 15]}\n${N.range}: ${(18.5*(h/100)**2).toFixed(1)}–${(24.9*(h/100)**2).toFixed(1)} ${N.kg}`;
    } else if (ok && mode === 2) {
      const bmr = 10 * w + 6.25 * h - 5 * a + Number(document.getElementById("fit-s").value);
      text = `≈ ${Math.round(bmr * val("fit-k"))} ${L[16]}\n${N.bmr}: ≈ ${Math.round(bmr)} ${N.kcal}`;
    } else if (ok) {
      text = `≈ ${(w * 0.03).toFixed(1)} ${L[17]}\n${N.glass}: ${Math.round(w * 0.03 / 0.25)}`;
    }
    res.textContent = text + (ok ? "\n" + L[18] : "");
    res.style.whiteSpace = "pre-line";
    res.style.display = "block";
  };
})();
