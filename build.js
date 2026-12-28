window.bldLang = "en";
window.bldDraft = window.bldDraft || {};

// расход на 1 м³ (примерный): цемент, песок, щебень в кг, вода в литрах
// порядок кнопок: М400 без щебня, М500 без щебня, М400 с щебнем, М500 с щебнем
window.bldMixes = [
  { c: 450, s: 1350, g: 0, w: 220 },    // М400, без щебня, 1:3
  { c: 360, s: 1440, g: 0, w: 200 },    // М500, без щебня, 1:4
  { c: 300, s: 780, g: 1100, w: 180 },  // М400, с щебнем
  { c: 250, s: 830, g: 1100, w: 180 }   // М500, с щебнем
];
window.bldMix = window.bldMix || 0;

// штукатурка и шпаклёвка: кг на 1 м² при слое 1 мм
window.bldPlaster = [0.9, 1.6, 1.2]; // гипсовая, цементная, шпаклёвка
window.bldType = window.bldType || 0;

window.bldSetType = function (i) {
  window.bldType = i;
  document.querySelectorAll("#bld-win [data-type]").forEach((b) => {
    const on = Number(b.dataset.type) === i;
    b.style.background = on ? "#38bdf8" : "#1e293b";
    b.style.color = on ? "#0f172a" : "#fff";
  });
  const box = document.getElementById("bld-box");
  if (box) box.style.display = "none";
};

window.bldReset = function () {
  document.querySelectorAll("#bld-win input").forEach((f) => { f.value = ""; });
  document.getElementById("bld-box").style.display = "none";
};

window.bldShare = function () {
  const title = document.querySelector("#bld-win b").textContent;
  const data = Array.from(document.querySelectorAll("#bld-win input")).filter((f) => f.value)
    .map((f) => f.dataset.name + ": " + f.value);
  const picked = Array.from(document.querySelectorAll("#bld-win [data-mix], #bld-win [data-type]"))
    .filter((b) => b.style.color !== "rgb(255, 255, 255)").map((b) => b.textContent);
  const text = [title].concat(picked, data, "", document.getElementById("bld-res").innerText).join("\n");
  if (navigator.share) navigator.share({ text: text }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => alert(window.bldL.copied), () => {});
};

// системная кнопка «Назад» закрывает расчёт, а не всё приложение
if (window.addEventListener) window.addEventListener("popstate", () => window.bldClose && window.bldClose());
window.bldBack = function () {
  if (history.state && history.state.bld) history.back();
  else window.bldClose();
};

window.bldSetMix = function (i) {
  window.bldMix = i;
  document.querySelectorAll("#bld-win [data-mix]").forEach((b) => {
    const on = Number(b.dataset.mix) === i;
    b.style.background = on ? "#38bdf8" : "#1e293b";
    b.style.color = on ? "#0f172a" : "#fff";
  });
  const box = document.getElementById("bld-box");
  if (box) box.style.display = "none";
};

window.renderBuildModule = function (lang) {
  const curLng = (lang === "ru" || lang === "ar" || lang === "en") ? lang : (window.lang || "en");
  window.bldLang = curLng;

  const L = {
    en: {
      t: "🏗️ Construction & Repair",
      m: ["Room Area & Walls", "Paint Calculator", "Tiles / Laminate (+10%)", "Plaster / Putty", "Concrete / Floor Screed"],
      mix: ["M400, no gravel", "M500, no gravel", "M400 with gravel", "M500 with gravel"],
      types: ["Gypsum plaster", "Cement plaster", "Putty"], open: "Windows + doors (m²)", pPaint: "Price per litre", pPack: "Price per pack", pBag: "Price per bag", pCem: "Price per cement bag", clear: "Clear", share: "Share", copied: "Copied",
      hint: ["Windows and doors are optional.", "0.13 L per m² per coat. Default: 2 coats.", "Includes 10% for cutting.", "25 kg bags. Check the rate on your bag.", "Approximate rates, no reserve. Add water gradually."],
      len: "Length (m)", wid: "Width (m)", hei: "Wall Height (m)", area: "Area (m²)",
      layers: "Coats / Layers", pack: "Pack Size (m²)", thick: "Thickness (mm)", calc: "Calculate",
      fill: "Fill in the fields with numbers above zero."
    },
    ru: {
      t: "🏗️ Строительство",
      m: ["Площадь пола и стен", "Расчёт краски", "Плитка / Ламинат (+10%)", "Штукатурка / Шпаклёвка", "Бетон и стяжка пола"],
      mix: ["М400 без щебня", "М500 без щебня", "М400 с щебнем", "М500 с щебнем"],
      types: ["Гипсовая штукатурка", "Цементная штукатурка", "Шпаклёвка"], open: "Окна и двери (м²)", pPaint: "Цена за 1 литр", pPack: "Цена за упаковку", pBag: "Цена за мешок", pCem: "Цена мешка цемента", clear: "Очистить", share: "Поделиться", copied: "Скопировано",
      hint: ["Окна и двери можно не заполнять.", "0,13 л на м² в один слой. Если слои не указаны, считаются 2.", "Учтён запас 10% на подрезку.", "Мешки по 25 кг. Сверьте расход с надписью на мешке.", "Нормы примерные, без запаса. Воду добавляйте постепенно."],
      len: "Длина (м)", wid: "Ширина (м)", hei: "Высота потолка (м)", area: "Площадь (м²)",
      layers: "Количество слоёв", pack: "В 1 упаковке (м²)", thick: "Толщина слоя (мм)", calc: "Рассчитать",
      fill: "Заполните поля числами больше нуля."
    },
    ar: {
      t: "🏗️ البناء والترميم",
      m: ["مساحة الأرضية والجدران", "حاسبة الطلاء", "البلاط / الباركيه (+10%)", "اللياسة والمعجون", "الخرسانة وصبة الأرضية"],
      mix: ["M400 بدون حصى", "M500 بدون حصى", "M400 مع حصى", "M500 مع حصى"],
      types: ["لياسة جبسية", "لياسة إسمنتية", "معجون"], open: "النوافذ والأبواب (م²)", pPaint: "سعر اللتر", pPack: "سعر الكرتون", pBag: "سعر الكيس", pCem: "سعر كيس الأسمنت", clear: "مسح", share: "مشاركة", copied: "تم النسخ",
      hint: ["النوافذ والأبواب اختيارية.", "0.13 لتر لكل م² للطبقة. الافتراضي طبقتان.", "يشمل 10% احتياطي القص.", "أكياس 25 كجم. راجع المعدل على الكيس.", "معدلات تقريبية بدون احتياطي. أضف الماء تدريجياً."],
      len: "الطول (متر)", wid: "العرض (متر)", hei: "ارتفاع السقف (متر)", area: "المساحة (م²)",
      layers: "عدد الطبقات", pack: "مساحة الكرتون (م²)", thick: "السماكة (ملم)", calc: "احسب",
      fill: "املأ الحقول بأرقام أكبر من صفر."
    }
  }[curLng];

  window.bldL = L;
  window.bldClose(); // если экран был открыт (например, при смене языка)

  const icons = ["📐", "🎨", "🧱", "🪣", "🏗️"];
  const tiles = L.m.map((name, i) => `<button type="button" onclick="bldOpen(${i + 1})" style="background:#1e293b;border:1px solid #475569;border-radius:14px;padding:12px 6px;color:#fff;font-weight:800;font-family:inherit;line-height:1.25;cursor:pointer;${i === 4 ? "grid-column:1 / -1;" : ""}"><div style="font-size:30px;margin-bottom:4px;">${icons[i]}</div>${name}</button>`).join("");

  return `<h2 style="margin-bottom:12px;">${L.t}</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${tiles}</div>`;
};

window.bldOpen = function (id) {
  const L = window.bldL;
  window.bldClose();

  const fields = {
    1: [["b1-l", L.len], ["b1-w", L.wid], ["b1-h", L.hei], ["b1-o", L.open]],
    2: [["b2-a", L.area], ["b2-l", L.layers], ["b2-c", L.pPaint]],
    3: [["b3-a", L.area], ["b3-p", L.pack], ["b3-c", L.pPack]],
    4: [["b4-a", L.area], ["b4-t", L.thick], ["b4-c", L.pBag]],
    5: [["b5-l", L.len], ["b5-w", L.wid], ["b5-t", L.thick], ["b5-c", L.pCem]]
  }[id];

  const inputs = fields.map(([fid, name]) => `<div style="display:flex;flex-direction:column;justify-content:flex-end;margin-bottom:10px;"><div style="font-size:18px;color:#cbd5e1;margin-bottom:4px;">${name}</div><input id="${fid}" data-name="${name}" type="number" inputmode="decimal" style="width:100%;box-sizing:border-box;height:56px;padding:6px 14px;border-radius:12px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:28px;"></div>`).join("");

  const mixes = id === 5
    ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">${L.mix.map((n, i) => `<button type="button" data-mix="${i}" onclick="bldSetMix(${i})" style="padding:10px 4px;border-radius:10px;border:1px solid #475569;font-size:18px;font-weight:800;font-family:inherit;cursor:pointer;">${n}</button>`).join("")}</div>`
    : "";

  const types = id === 4
    ? `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px;">${L.types.map((n, i) => `<button type="button" data-type="${i}" onclick="bldSetType(${i})" style="padding:10px 2px;border-radius:10px;border:1px solid #475569;font-size:16px;font-weight:800;font-family:inherit;cursor:pointer;">${n}</button>`).join("")}</div>`
    : "";

  const win = document.createElement("div");
  win.id = "bld-win";
  win.dir = window.bldLang === "ar" ? "rtl" : "ltr";
  win.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;background:#0f172a;color:#fff;overflow-y:auto;box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px));";
  win.innerHTML = `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
      <button type="button" onclick="bldBack()" aria-label="Back" style="background:#1e293b;border:1px solid #334155;border-radius:10px;color:#fff;font-size:24px;padding:6px 16px;cursor:pointer;">${window.bldLang === "ar" ? "→" : "←"}</button>
      <b style="font-size:22px;">${L.m[id - 1]}</b></div>
    ${mixes}
    ${types}
    <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:8px;">${inputs}</div>
    <div style="font-size:16px;color:#cbd5e1;margin-bottom:10px;">${L.hint[id - 1]}</div>
    <button type="button" onclick="runBld(${id})" style="width:100%;padding:14px;border-radius:12px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:24px;cursor:pointer;">${L.calc}</button>
    <div id="bld-box" style="display:none;">
      <div id="bld-res" style="margin-top:12px;padding:14px;border-radius:12px;background:#1e293b;border:1px solid #38bdf8;font-size:24px;line-height:1.5;"></div>
      <button type="button" onclick="bldShare()" style="width:100%;margin-top:10px;padding:12px;border-radius:12px;border:1px solid #38bdf8;background:none;color:#fff;font-size:20px;font-weight:800;font-family:inherit;cursor:pointer;">📤 ${L.share}</button>
    </div>
    <button type="button" onclick="bldReset()" style="width:100%;margin-top:10px;padding:10px;border:none;background:none;color:#cbd5e1;font-size:18px;font-family:inherit;cursor:pointer;">✕ ${L.clear}</button>`;
  document.body.appendChild(win);
  document.body.style.overflow = "hidden";
  if (id === 5) window.bldSetMix(window.bldMix);
  if (id === 4) window.bldSetType(window.bldType);
  if (!(history.state && history.state.bld)) history.pushState({ bld: 1 }, "");

  win.querySelectorAll("input").forEach((f) => {
    f.value = window.bldDraft[f.id] || "";
    // при изменении числа старый результат скрывается
    f.addEventListener("input", () => { document.getElementById("bld-box").style.display = "none"; });
  });
};

window.bldClose = function () {
  const win = document.getElementById("bld-win");
  if (!win) return;
  win.querySelectorAll("input[id]").forEach((f) => { window.bldDraft[f.id] = f.value; });
  win.remove();
  document.body.style.overflow = "";
};

window.runBld = function (id) {
  const out = document.getElementById("bld-res");
  if (!out) return;
  const val = (el) => {
    const node = document.getElementById(el);
    return node ? (parseFloat(node.value) || 0) : 0;
  };
  const R = {
    en: {
      fl: "Floor / Ceiling:", per: "Perimeter:", wl: "Walls Area:", m2: "m²", m: "m",
      pt: "Paint needed", coats: "coats", res: "With +10% reserve:", L: "L",
      ar10: "Area (+10% cut reserve):", pk: "Packs needed:", pcs: "pcs",
      mx: "Total Mix:", kg: "kg", bg25: "Bags (25 kg):", bgs: "bags",
      cv: "Concrete Volume:", m3: "m³", cm: "Cement (50 kg bags):", sd: "Sand:", gr: "Gravel:", wt: "Water:"
    },
    ru: {
      fl: "Площадь пола / потолка:", per: "Периметр:", wl: "Площадь стен:", m2: "м²", m: "м",
      pt: "Расход краски", coats: "сл.", res: "С запасом +10%:", L: "л",
      ar10: "Площадь (с запасом +10%):", pk: "Нужно упаковок:", pcs: "шт.",
      mx: "Всего смеси:", kg: "кг", bg25: "Мешков (по 25 кг):", bgs: "меш.",
      cv: "Объём бетона / стяжки:", m3: "м³", cm: "Цемент (мешки по 50 кг):", sd: "Песок:", gr: "Щебень:", wt: "Вода:"
    },
    ar: {
      fl: "مساحة الأرضية / السقف:", per: "المحيط:", wl: "مساحة الجدران:", m2: "م²", m: "متر",
      pt: "كمية الطلاء", coats: "طبقات", res: "مع احتياطي +10%:", L: "لتر",
      ar10: "المساحة (+10% احتياطي القص):", pk: "عدد الكراتين:", pcs: "كرتون",
      mx: "إجمالي الخليط:", kg: "كجم", bg25: "عدد الأكياس (25 كجم):", bgs: "كيس",
      cv: "حجم الخرسانة:", m3: "م³", cm: "الأسمنت (أكياس 50 كجم):", sd: "الرمل:", gr: "الحصى:", wt: "الماء:"
    }
  }[window.bldLang || window.lang || "en"];

  if (document.activeElement) document.activeElement.blur(); // убираем клавиатуру

  // защита от лишней упаковки из-за погрешности дробных чисел
  const ceil = (x) => Math.ceil(x - 1e-9);

  let html = "";
  const C = { en: "Cost:", ru: "Стоимость:", ar: "التكلفة:" }[window.bldLang] || "Cost:";
  const cost = (price, qty) => price > 0 && qty > 0 ? `<br>${C} <b style="color:#f59e0b">${(price * qty).toFixed(2)}</b>` : "";
  if (id === 1) {
    const l = val("b1-l"), w = val("b1-w"), h = val("b1-h");
    if (l > 0 && w > 0) {
      const floor = l * w, perim = 2 * (l + w), walls = Math.max(0, perim * h - Math.max(0, val("b1-o")));
      html = `${R.fl} <b style="color:#38bdf8">${floor.toFixed(2)} ${R.m2}</b><br>${R.per} <b>${perim.toFixed(2)} ${R.m}</b>` + (h > 0 ? `<br>${R.wl} <b style="color:#22c55e">${walls.toFixed(2)} ${R.m2}</b>` : "");
    }
  } else if (id === 2) {
    const a = val("b2-a"), layers = val("b2-l") > 0 ? val("b2-l") : 2;
    if (a > 0) {
      const liters = a * layers * 0.13;
      html = `${R.pt} (${layers} ${R.coats}): <b style="color:#38bdf8">${liters.toFixed(1)} ${R.L}</b><br>${R.res} <b style="color:#22c55e">${(liters * 1.1).toFixed(1)} ${R.L}</b>` + cost(val("b2-c"), liters * 1.1);
    }
  } else if (id === 3) {
    const a = val("b3-a"), p = val("b3-p");
    if (a > 0) {
      const totalA = a * 1.1;
      const packs = p > 0 ? ceil(totalA / p) : 0;
      html = `${R.ar10} <b style="color:#38bdf8">${totalA.toFixed(2)} ${R.m2}</b>` + (packs > 0 ? `<br>${R.pk} <b style="color:#22c55e">${packs} ${R.pcs}</b>` : "") + cost(val("b3-c"), packs);
    }
  } else if (id === 4) {
    const a = val("b4-a"), t = val("b4-t");
    if (a > 0 && t > 0) {
      const kg = a * t * window.bldPlaster[window.bldType];
      const bags = ceil(kg / 25);
      html = `${R.mx} <b style="color:#38bdf8">${kg.toFixed(1)} ${R.kg}</b><br>${R.bg25} <b style="color:#22c55e">${bags} ${R.bgs}</b>` + cost(val("b4-c"), bags);
    }
  } else if (id === 5) {
    const l = val("b5-l"), w = val("b5-w"), t = val("b5-t");
    if (l > 0 && w > 0 && t > 0) {
      const vol = l * w * (t / 1000);
      const mix = window.bldMixes[window.bldMix];
      const cement = vol * mix.c;
      const row = (name, value) => `<br>${name} <b>${Math.round(value)} ${R.kg}</b>`;
      html = `<b>${window.bldL.mix[window.bldMix]}</b><br>${R.cv} <b style="color:#38bdf8">${vol.toFixed(2)} ${R.m3}</b><br>${R.cm} <b style="color:#22c55e">${ceil(cement / 50)} ${R.bgs}</b> (${Math.round(cement)} ${R.kg})`
        + row(R.sd, vol * mix.s) + (mix.g ? row(R.gr, vol * mix.g) : "") + `<br>${R.wt} <b>${Math.round(vol * mix.w)} ${R.L}</b>` + cost(val("b5-c"), ceil(cement / 50));
    }
  }
  document.getElementById("bld-box").style.display = "block";
  out.innerHTML = html || window.bldL.fill;
  out.scrollIntoView({ block: "nearest" });
};
