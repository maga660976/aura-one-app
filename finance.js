window.finLang = "en";
window.renderFinanceModule = function(lang) {
  window.finLang = lang;
  const L = {
    en: {
      t: "💰 Finance Suite (7 Tools)",
      m: ["1. Loan / Mortgage", "2. Deposit / Compound", "3. Margin & Profit", "4. Currency & Crypto", "5. Tax / Commission", "6. Savings Goal", "7. Break-Even Point"],
      amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price",
      tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month",
      calc: "Calculate"
    },
    ru: {
      t: "💰 Финансы (7 калькуляторов)",
      m: ["1. Кредит / Ипотека", "2. Вклад / Сложный %", "3. Наценка и Маржа", "4. Конвертер Валют и Крипты", "5. Налоги и Комиссии", "6. Цель накоплений", "7. Точка безубыточности"],
      amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи",
      tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес",
      calc: "Рассчитать"
    },
    ar: {
      t: "💰 المالية (7 حاسبات)",
      m: ["1. القروض والتمويل", "2. الادخار والفائدة المركبة", "3. هامش الربح", "4. محول العملات والكريبتو", "5. الضرائب والعمولات", "6. هدف الادخار", "7. نقطة التعادل"],
      amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع",
      tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً",
      calc: "احسب"
    }
  }[lang];

  const inp = (id, ph) => `<input id="${id}" type="number" inputmode="decimal" placeholder="${ph}" style="width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:16px;">`;
  const btn = (fn) => `<button onclick="${fn}" style="width:100%;padding:12px;border-radius:10px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:16px;cursor:pointer;">${L.calc}</button>`;
  const opts = L.m.map((name, i) => `<option value="${i + 1}">${name}</option>`).join("");
  const curs = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "USDT", "TON", "BTC"].map(c => `<option value="${c}">${c}</option>`).join("");

  return `
    <h2 style="margin-bottom:12px;font-size:19px;">${L.t}</h2>
    <select id="fin-sel" onchange="switchFinTool(this.value)" style="width:100%;padding:12px;margin-bottom:16px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:16px;font-weight:700;">${opts}</select>
    <div id="ft-1">${inp("f1-a", L.amt)}${inp("f1-r", L.rate)}${inp("f1-m", L.mon)}${btn("runFin(1)")}</div>
    <div id="ft-2" style="display:none;">${inp("f2-a", L.amt)}${inp("f2-r", L.rate)}${inp("f2-m", L.mon)}${btn("runFin(2)")}</div>
    <div id="ft-3" style="display:none;">${inp("f3-c", L.cost)}${inp("f3-s", L.sell)}${btn("runFin(3)")}</div>
    <div id="ft-4" style="display:none;">
      ${inp("f4-a", L.amt)}
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <select id="f4-from" style="flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:16px;">${curs}</select>
        <select id="f4-to" style="flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:16px;">${curs}</select>
      </div>
      ${btn("runFin(4)")}
    </div>
    <div id="ft-5" style="display:none;">${inp("f5-a", L.amt)}${inp("f5-t", L.tax)}${btn("runFin(5)")}</div>
    <div id="ft-6" style="display:none;">${inp("f6-g", L.goal)}${inp("f6-p", L.perMon)}${inp("f6-r", L.rate)}${btn("runFin(6)")}</div>
    <div id="ft-7" style="display:none;">${inp("f7-f", L.fix)}${inp("f7-s", L.sell)}${inp("f7-c", L.cost)}${btn("runFin(7)")}</div>
    <div id="fin-res" style="margin-top:16px;padding:14px;border-radius:10px;background:#0f172a;border:1px solid #334155;font-size:15px;line-height:1.6;display:none;"></div>
  `;
};

window.switchFinTool = function(v) {
  for (let i = 1; i <= 7; i++) {
    document.getElementById("ft-" + i).style.display = (i == v) ? "block" : "none";
  }
  document.getElementById("fin-res").style.display = "none";
};

window.runFin = async function(id) {
  const out = document.getElementById("fin-res");
  const val = (el) => parseFloat(document.getElementById(el).value) || 0;
  const R = {
    en: {
      mo: "Monthly payment:", tot: "Total payout:", ov: "Overpayment:",
      fin: "Final amount:", pr: "Profit:", mk: "Markup:", mg: "Margin:",
      ld: "Loading rates...", live: "● Live market rate", off: "● Backup rate",
      fee: "Fee:", tm: "Time needed:", mos: "months", yrs: "yrs",
      be: "Break-Even Sales:", un: "units/mo", rev: "Revenue needed:"
    },
    ru: {
      mo: "Платёж в месяц:", tot: "Общая выплата:", ov: "Переплата:",
      fin: "Итоговая сумма:", pr: "Прибыль:", mk: "Наценка:", mg: "Маржа:",
      ld: "Загрузка курса...", live: "● Актуальный рыночный курс", off: "● Резервный курс",
      fee: "Сумма %:", tm: "Понадобится времени:", mos: "мес.", yrs: "лет",
      be: "Точка безубыточности:", un: "шт./мес", rev: "Нужная выручка:"
    },
    ar: {
      mo: "القسط الشهري:", tot: "إجمالي المدفوعات:", ov: "إجمالي الفائدة:",
      fin: "المبلغ النهائي:", pr: "الربح:", mk: "نسبة الزيادة:", mg: "هامش الربح:",
      ld: "جاري تحميل الأسعار...", live: "● سعر السوق المباشر", off: "● سعر احتياطي",
      fee: "قيمة النسبة:", tm: "المدة المطلوبة:", mos: "شهر", yrs: "سنة",
      be: "نقطة التعادل:", un: "وحدة/شهر", rev: "الإيراد المطلوب:"
    }
  }[window.finLang || "en"];

  let html = "";
  if (id === 1) {
    const P = val("f1-a"), r = val("f1-r") / 100 / 12, n = val("f1-m");
    if (P <= 0 || n <= 0) return;
    const pay = (r === 0) ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    html = `${R.mo} <b style="color:#38bdf8">${pay.toFixed(2)}</b><br>${R.tot} <b>${(pay * n).toFixed(2)}</b><br>${R.ov} <b style="color:#f59e0b">${(pay * n - P).toFixed(2)}</b>`;
  } else if (id === 2) {
    const P = val("f2-a"), r = val("f2-r") / 100 / 12, n = val("f2-m");
    if (P <= 0 || n <= 0) return;
    const tot = P * Math.pow(1 + r, n);
    html = `${R.fin} <b style="color:#38bdf8">${tot.toFixed(2)}</b><br>${R.pr} <b style="color:#22c55e">+${(tot - P).toFixed(2)}</b>`;
  } else if (id === 3) {
    const c = val("f3-c"), s = val("f3-s");
    if (c <= 0 || s <= 0) return;
    const p = s - c;
    html = `${R.pr} <b style="color:#22c55e">${p.toFixed(2)}</b><br>${R.mk} <b>${((p / c) * 100).toFixed(1)}%</b> | ${R.mg} <b>${((p / s) * 100).toFixed(1)}%</b>`;
  } else if (id === 4) {
    const a = val("f4-a"), f = document.getElementById("f4-from").value, t = document.getElementById("f4-to").value;
    if (a <= 0) return;
    out.style.display = "block"; out.innerHTML = R.ld;
    let rates = { USD: 1, EUR: 0.92, RUB: 92, EGP: 50.5, SAR: 3.75, AED: 3.67, USDT: 1, TON: 0.19, BTC: 0.000011 };
    let isLive = false;
    try {
      const u = atob("aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9AZmF3YXphaG1lZDAvY3VycmVuY3ktYXBpQGxhdGVzdC92MS9jdXJyZW5jaWVzL3VzZC5qc29u");
      const data = await fetch(u).then(x => x.json());
      if (data && data.usd) {
        const d = data.usd;
        rates = {
          USD: 1, EUR: d.eur || 0.92, RUB: d.rub || 92, EGP: d.egp || 50.5,
          SAR: d.sar || 3.75, AED: d.aed || 3.67, USDT: d.usdt || 1,
          TON: d.ton || 0.19, BTC: d.btc || 0.000011
        };
        isLive = true;
      }
    } catch (e) {}
    const res = (a / rates[f]) * rates[t];
    const dec = (t === "BTC") ? 6 : 2;
    html = `<b>${a} ${f}</b> = <b style="color:#38bdf8">${res.toFixed(dec)} ${t}</b><br><span style="font-size:12px;color:#94a3b8">${isLive ? R.live : R.off}</span>`;
  } else if (id === 5) {
    const a = val("f5-a"), t = val("f5-t");
    if (a <= 0) return;
    const fee = a * (t / 100);
    html = `+${t}%: <b style="color:#38bdf8">${(a + fee).toFixed(2)}</b> (${R.fee} ${fee.toFixed(2)})<br>-${t}%: <b style="color:#f59e0b">${(a - fee).toFixed(2)}</b>`;
  } else if (id === 6) {
    const g = val("f6-g"), p = val("f6-p"), r = val("f6-r") / 100 / 12;
    if (g <= 0 || p <= 0) return;
    let sum = 0, m = 0;
    while (sum < g && m < 600) { sum = (sum + p) * (1 + r); m++; }
    html = `${R.tm} <b style="color:#38bdf8">${m} ${R.mos}</b> (${(m / 12).toFixed(1)} ${R.yrs})`;
  } else if (id === 7) {
    const f = val("f7-f"), s = val("f7-s"), c = val("f7-c");
    if (f <= 0 || s <= c) return;
    const units = Math.ceil(f / (s - c));
    html = `${R.be} <b style="color:#38bdf8">${units} ${R.un}</b><br>${R.rev} <b>${(units * s).toFixed(2)}</b>`;
  }
  out.style.display = "block";
  out.innerHTML = html;
};
