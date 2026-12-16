window.renderBuildModule = function(lang) {
  const L = {
    en: {
      t: "🏗️ Construction & Repair (5 Tools)",
      m: ["1. Room Area & Walls", "2. Paint Calculator", "3. Tiles / Laminate (+10%)", "4. Plaster / Putty (25kg bags)", "5. Concrete / Floor Screed"],
      len: "Length (m)", wid: "Width (m)", hei: "Wall Height (m)", area: "Area (m²)",
      layers: "Coats / Layers", pack: "Pack Size (m²)", thick: "Thickness (mm)", calc: "Calculate"
    },
    ru: {
      t: "🏗️ Строительство (5 расчётов)",
      m: ["1. Площадь пола и стен", "2. Расчёт краски", "3. Плитка / Ламинат (+10%)", "4. Штукатурка / Шпаклёвка", "5. Бетон и Стяжка пола"],
      len: "Длина (м)", wid: "Ширина (м)", hei: "Высота потолка (м)", area: "Площадь (м²)",
      layers: "Количество слоёв", pack: "В 1 упаковке (м²)", thick: "Толщина слоя (мм)", calc: "Рассчитать"
    },
    ar: {
      t: "🏗️ البناء والترميم (5 حاسبات)",
      m: ["1. مساحة الأرضية والجدران", "2. حاسبة الطلاء", "3. البلاط / الباركيه (+10%)", "4. اللياسة والمعجون (أكياس 25 كجم)", "5. الخرسانة وصبة الأرضية"],
      len: "الطول (متر)", wid: "العرض (متر)", hei: "ارتفاع السقف (متر)", area: "المساحة (م²)",
      layers: "عدد الطبقات", pack: "مساحة الكرتون (م²)", thick: "السماكة (ملم)", calc: "احسب"
    }
  }[lang];

  const inp = (id, ph) => `<input id="${id}" type="number" inputmode="decimal" placeholder="${ph}" style="width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:16px;">`;
  const btn = (fn) => `<button onclick="${fn}" style="width:100%;padding:12px;border-radius:10px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:16px;cursor:pointer;">${L.calc}</button>`;
  const opts = L.m.map((name, i) => `<option value="${i + 1}">${name}</option>`).join("");

  return `
    <h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select id="bld-sel" onchange="switchBldTool(this.value)" style="width:100%;padding:12px;margin-bottom:16px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:16px;font-weight:700;">${opts}</select>
    <div id="bt-1">${inp("b1-l", L.len)}${inp("b1-w", L.wid)}${inp("b1-h", L.hei)}${btn("runBld(1)")}</div>
    <div id="bt-2" style="display:none;">${inp("b2-a", L.area)}${inp("b2-l", L.layers)}${btn("runBld(2)")}</div>
    <div id="bt-3" style="display:none;">${inp("b3-a", L.area)}${inp("b3-p", L.pack)}${btn("runBld(3)")}</div>
    <div id="bt-4" style="display:none;">${inp("b4-a", L.area)}${inp("b4-t", L.thick)}${btn("runBld(4)")}</div>
    <div id="bt-5" style="display:none;">${inp("b5-l", L.len)}${inp("b5-w", L.wid)}${inp("b5-t", L.thick)}${btn("runBld(5)")}</div>
    <div id="bld-res" style="margin-top:16px;padding:14px;border-radius:10px;background:#0f172a;border:1px solid #334155;font-size:15px;line-height:1.6;display:none;"></div>
  `;
};

window.switchBldTool = function(v) {
  for (let i = 1; i <= 5; i++) {
    document.getElementById("bt-" + i).style.display = (i == v) ? "block" : "none";
  }
  document.getElementById("bld-res").style.display = "none";
};

window.runBld = function(id) {
  const out = document.getElementById("bld-res");
  const val = (el) => parseFloat(document.getElementById(el).value) || 0;
  let html = "";

  if (id === 1) {
    const l = val("b1-l"), w = val("b1-w"), h = val("b1-h");
    if (l <= 0 || w <= 0) return;
    const floor = l * w, perim = 2 * (l + w), walls = perim * h;
    html = `Floor / Ceiling: <b style="color:#38bdf8">${floor.toFixed(2)} m²</b><br>Perimeter: <b>${perim.toFixed(2)} m</b>` + (h > 0 ? `<br>Walls Area: <b style="color:#22c55e">${walls.toFixed(2)} m²</b>` : "");
  } else if (id === 2) {
    const a = val("b2-a"), layers = val("b2-l") || 2;
    if (a <= 0) return;
    const liters = a * layers * 0.13;
    html = `Paint needed (${layers} coats): <b style="color:#38bdf8">${liters.toFixed(1)} L</b><br>With 10% reserve: <b style="color:#22c55e">${(liters * 1.1).toFixed(1)} L</b>`;
  } else if (id === 3) {
    const a = val("b3-a"), p = val("b3-p");
    if (a <= 0) return;
    const totalA = a * 1.1;
    const packs = p > 0 ? Math.ceil(totalA / p) : 0;
    html = `Area + 10% cut reserve: <b style="color:#38bdf8">${totalA.toFixed(2)} m²</b>` + (packs > 0 ? `<br>Packs needed: <b style="color:#22c55e">${packs} pcs</b>` : "");
  } else if (id === 4) {
    const a = val("b4-a"), t = val("b4-t");
    if (a <= 0 || t <= 0) return;
    const kg = a * t * 1.2;
    const bags = Math.ceil(kg / 25);
    html = `Total Mix: <b style="color:#38bdf8">${kg.toFixed(1)} kg</b><br>Bags (25 kg): <b style="color:#22c55e">${bags} bags</b>`;
  } else if (id === 5) {
    const l = val("b5-l"), w = val("b5-w"), t = val("b5-t");
    if (l <= 0 || w <= 0 || t <= 0) return;
    const vol = l * w * (t / 1000);
    const cementBags = Math.ceil((vol * 320) / 50);
    html = `Concrete Volume: <b style="color:#38bdf8">${vol.toFixed(2)} m³</b><br>Cement (~M250, 50kg bags): <b style="color:#22c55e">${cementBags} bags</b>`;
  }
  out.style.display = "block";
  out.innerHTML = html;
};
