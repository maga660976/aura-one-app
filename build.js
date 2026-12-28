window.bldLang = "en";
window.bldDraft = window.bldDraft || {};

window.renderBuildModule = function (lang) {
  const curLng = (lang === "ru" || lang === "ar" || lang === "en") ? lang : (window.lang || "en");
  window.bldLang = curLng;

  const L = {
    en: {
      t: "🏗️ Construction & Repair",
      m: ["Room Area & Walls", "Paint Calculator", "Tiles / Laminate (+10%)", "Plaster / Putty", "Concrete / Floor Screed"],
      len: "Length (m)", wid: "Width (m)", hei: "Wall Height (m)", area: "Area (m²)",
      layers: "Coats / Layers", pack: "Pack Size (m²)", thick: "Thickness (mm)", calc: "Calculate",
      fill: "Fill in the fields with numbers above zero."
    },
    ru: {
      t: "🏗️ Строительство",
      m: ["Площадь пола и стен", "Расчёт краски", "Плитка / Ламинат (+10%)", "Штукатурка / Шпаклёвка", "Бетон и стяжка пола"],
      len: "Длина (м)", wid: "Ширина (м)", hei: "Высота потолка (м)", area: "Площадь (м²)",
      layers: "Количество слоёв", pack: "В 1 упаковке (м²)", thick: "Толщина слоя (мм)", calc: "Рассчитать",
      fill: "Заполните поля числами больше нуля."
    },
    ar: {
      t: "🏗️ البناء والترميم",
      m: ["مساحة الأرضية والجدران", "حاسبة الطلاء", "البلاط / الباركيه (+10%)", "اللياسة والمعجون", "الخرسانة وصبة الأرضية"],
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
    1: [["b1-l", L.len], ["b1-w", L.wid], ["b1-h", L.hei]],
    2: [["b2-a", L.area], ["b2-l", L.layers]],
    3: [["b3-a", L.area], ["b3-p", L.pack]],
    4: [["b4-a", L.area], ["b4-t", L.thick]],
    5: [["b5-l", L.len], ["b5-w", L.wid], ["b5-t", L.thick]]
  }[id];

  const inputs = fields.map(([fid, name]) => `<div style="margin-bottom:10px;"><div style="font-size:20px;color:#cbd5e1;margin-bottom:4px;">${name}</div><input id="${fid}" type="number" inputmode="decimal" style="width:100%;box-sizing:border-box;height:56px;padding:6px 14px;border-radius:12px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:28px;"></div>`).join("");

  const win = document.createElement("div");
  win.id = "bld-win";
  win.dir = window.bldLang === "ar" ? "rtl" : "ltr";
  win.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;background:#0f172a;color:#fff;overflow-y:auto;box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px));";
  win.innerHTML = `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
      <button type="button" onclick="bldClose()" aria-label="Back" style="background:#1e293b;border:1px solid #334155;border-radius:10px;color:#fff;font-size:24px;padding:6px 16px;cursor:pointer;">${window.bldLang === "ar" ? "→" : "←"}</button>
      <b style="font-size:22px;">${L.m[id - 1]}</b></div>
    ${inputs}
    <button type="button" onclick="runBld(${id})" style="width:100%;padding:14px;border-radius:12px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:24px;cursor:pointer;">${L.calc}</button>
    <div id="bld-res" style="margin-top:12px;padding:14px;border-radius:12px;background:#1e293b;border:1px solid #38bdf8;font-size:24px;line-height:1.5;display:none;"></div>`;
  document.body.appendChild(win);
  document.body.style.overflow = "hidden";

  win.querySelectorAll("input").forEach((f) => {
    f.value = window.bldDraft[f.id] || "";
    // при изменении числа старый результат скрывается
    f.addEventListener("input", () => { document.getElementById("bld-res").style.display = "none"; });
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
      cv: "Concrete Volume:", m3: "m³", cm: "Cement (~M250, 50kg bags):"
    },
    ru: {
      fl: "Площадь пола / потолка:", per: "Периметр:", wl: "Площадь стен:", m2: "м²", m: "м",
      pt: "Расход краски", coats: "сл.", res: "С запасом +10%:", L: "л",
      ar10: "Площадь (с запасом +10%):", pk: "Нужно упаковок:", pcs: "шт.",
      mx: "Всего смеси:", kg: "кг", bg25: "Мешков (по 25 кг):", bgs: "меш.",
      cv: "Объём бетона / стяжки:", m3: "м³", cm: "Цемент (~М250, мешки 50 кг):"
    },
    ar: {
      fl: "مساحة الأرضية / السقف:", per: "المحيط:", wl: "مساحة الجدران:", m2: "م²", m: "متر",
      pt: "كمية الطلاء", coats: "طبقات", res: "مع احتياطي +10%:", L: "لتر",
      ar10: "المساحة (+10% احتياطي القص):", pk: "عدد الكراتين:", pcs: "كرتون",
      mx: "إجمالي الخليط:", kg: "كجم", bg25: "عدد الأكياس (25 كجم):", bgs: "كيس",
      cv: "حجم الخرسانة:", m3: "م³", cm: "الأسمنت (أكياس 50 كجم):"
    }
  }[window.bldLang || window.lang || "en"];

  if (document.activeElement) document.activeElement.blur(); // убираем клавиатуру

  // защита от лишней упаковки из-за погрешности дробных чисел
  const ceil = (x) => Math.ceil(x - 1e-9);

  let html = "";
  if (id === 1) {
    const l = val("b1-l"), w = val("b1-w"), h = val("b1-h");
    if (l > 0 && w > 0) {
      const floor = l * w, perim = 2 * (l + w), walls = perim * h;
      html = `${R.fl} <b style="color:#38bdf8">${floor.toFixed(2)} ${R.m2}</b><br>${R.per} <b>${perim.toFixed(2)} ${R.m}</b>` + (h > 0 ? `<br>${R.wl} <b style="color:#22c55e">${walls.toFixed(2)} ${R.m2}</b>` : "");
    }
  } else if (id === 2) {
    const a = val("b2-a"), layers = val("b2-l") > 0 ? val("b2-l") : 2;
    if (a > 0) {
      const liters = a * layers * 0.13;
      html = `${R.pt} (${layers} ${R.coats}): <b style="color:#38bdf8">${liters.toFixed(1)} ${R.L}</b><br>${R.res} <b style="color:#22c55e">${(liters * 1.1).toFixed(1)} ${R.L}</b>`;
    }
  } else if (id === 3) {
    const a = val("b3-a"), p = val("b3-p");
    if (a > 0) {
      const totalA = a * 1.1;
      const packs = p > 0 ? ceil(totalA / p) : 0;
      html = `${R.ar10} <b style="color:#38bdf8">${totalA.toFixed(2)} ${R.m2}</b>` + (packs > 0 ? `<br>${R.pk} <b style="color:#22c55e">${packs} ${R.pcs}</b>` : "");
    }
  } else if (id === 4) {
    const a = val("b4-a"), t = val("b4-t");
    if (a > 0 && t > 0) {
      const kg = a * t * 1.2;
      const bags = ceil(kg / 25);
      html = `${R.mx} <b style="color:#38bdf8">${kg.toFixed(1)} ${R.kg}</b><br>${R.bg25} <b style="color:#22c55e">${bags} ${R.bgs}</b>`;
    }
  } else if (id === 5) {
    const l = val("b5-l"), w = val("b5-w"), t = val("b5-t");
    if (l > 0 && w > 0 && t > 0) {
      const vol = l * w * (t / 1000);
      const cementBags = ceil((vol * 320) / 50);
      html = `${R.cv} <b style="color:#38bdf8">${vol.toFixed(2)} ${R.m3}</b><br>${R.cm} <b style="color:#22c55e">${cementBags} ${R.bgs}</b>`;
    }
  }
  out.style.display = "block";
  out.innerHTML = html || window.bldL.fill;
  out.scrollIntoView({ block: "nearest" });
};
