/* AURA ONE — Finance Suite (7 Calculators + Live Currency & Crypto) */
(function () {
  "use strict";

  window.finLang = "en";

  function getCurLang(fallback) {
    const l = fallback || window.finLang || window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "en";
  }

  window.renderFinanceModule = function(lang) {
    const curLng = getCurLang(lang);
    window.finLang = curLng;

    const L = {
      en: {
        t: "💰 Finance Suite (7 Tools)",
        m: [
          "1. 🏦 Loan / Mortgage",
          "2. 📈 Deposit / Compound",
          "3. 📊 Margin & Profit",
          "4. 💱 Currency & Crypto",
          "5. 🧾 Tax / Commission",
          "6. 🎯 Savings Goal",
          "7. ⚖️ Break-Even Point"
        ],
        amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price",
        tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month",
        calc: "Calculate"
      },
      ru: {
        t: "💰 Финансы (7 калькуляторов)",
        m: [
          "1. 🏦 Кредит / Ипотека",
          "2. 📈 Вклад / Сложный %",
          "3. 📊 Наценка и Маржа",
          "4. 💱 Конвертер Валют и Крипты",
          "5. 🧾 Налоги и Комиссии",
          "6. 🎯 Цель накоплений",
          "7. ⚖️ Точка безубыточности"
        ],
        amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи",
        tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес",
        calc: "Рассчитать"
      },
      ar: {
        t: "💰 المالية (7 حاسبات)",
        m: [
          "1. 🏦 القروض والتمويل",
          "2. 📈 الادخار والفائدة المركبة",
          "3. 📊 هامش الربح",
          "4. 💱 محول العملات والكريبتو",
          "5. 🧾 الضرائب والعمولات",
          "6. 🎯 هدف الادخار",
          "7. ⚖️ نقطة التعادل"
        ],
        amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع",
        tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً",
        calc: "احسب"
      }
    }[curLng];

    const mkInp = (id, ph) => "<input id='" + id + "' type='number' inputmode='decimal' placeholder='" + ph + "' style='width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:16px;'>";
    const mkBtn = (fn) => "<button type='button' onclick='" + fn + "' style='width:100%;padding:12px;border-radius:10px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:16px;cursor:pointer;'>" + L.calc + "</button>";
    const opts = L.m.map((name, i) => "<option value='" + (i + 1) + "'>" + name + "</option>").join("");
    const curs = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "USDT", "TON", "BTC"].map(c => "<option value='" + c + "'>" + c + "</option>").join("");

    return "<h2 style='margin-bottom:12px;font-size:19px;'>" + L.t + "</h2>" +
      "<select id='fin-sel' onchange='switchFinTool(this.value)' style='width:100%;padding:12px;margin-bottom:16px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:16px;font-weight:700;'>" + opts + "</select>" +
      "<div id='ft-1'>" + mkInp("f1-a", L.amt) + mkInp("f1-r", L.rate) + mkInp("f1-m", L.mon) + mkBtn("runFin(1)") + "</div>" +
      "<div id='ft-2' style='display:none;'>" + mkInp("f2-a", L.amt) + mkInp("f2-r", L.rate) + mkInp("f2-m", L.mon) + mkBtn("runFin(2)") + "</div>" +
      "<div id='ft-3' style='display:none;'>" + mkInp("f3-c", L.cost) + mkInp("f3-s", L.sell) + mkBtn("runFin(3)") + "</div>" +
      "<div id='ft-4' style='display:none;'>" +
        mkInp("f4-a", L.amt) +
        "<div style='display:flex;gap:8px;margin-bottom:12px;'>" +
          "<select id='f4-from' style='flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:16px;'>" + curs + "</select>" +
          "<select id='f4-to' style='flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:16px;'>" + curs + "</select>" +
        "</div>" +
        mkBtn("runFin(4)") +
      "</div>" +
      "<div id='ft-5' style='display:none;'>" + mkInp("f5-a", L.amt) + mkInp("f5-t", L.tax) + mkBtn("runFin(5)") + "</div>" +
      "<div id='ft-6' style='display:none;'>" + mkInp("f6-g", L.goal) + mkInp("f6-p", L.perMon) + mkInp("f6-r", L.rate) + mkBtn("runFin(6)") + "</div>" +
      "<div id='ft-7' style='display:none;'>" + mkInp("f7-f", L.fix) + mkInp("f7-s", L.sell) + mkInp("f7-c", L.cost) + mkBtn("runFin(7)") + "</div>" +
      "<div id='fin-res' style='margin-top:16px;padding:14px;border-radius:10px;background:#0f172a;border:1px solid #334155;font-size:15px;line-height:1.6;display:none;'></div>";
  };

  window.switchFinTool = function(v) {
    for (let i = 1; i <= 7; i++) {
      const el = document.getElementById("ft-" + i);
      if (el) el.style.display = (i == v) ? "block" : "none";
    }
    const res = document.getElementById("fin-res");
    if (res) res.style.display = "none";
  };
    window.runFin = async function(id) {
    const out = document.getElementById("fin-res");
    if (!out) return;
    const getV = (el) => {
      const node = document.getElementById(el);
      return node ? (parseFloat(node.value) || 0) : 0;
    };
    const curLng = getCurLang();

    const R = {
      en: {
        mo: "Monthly payment:", tot: "Total payout:", ov: "Overpayment:",
        fin: "Final amount:", pr: "Profit:", mk: "Markup:", mg: "Margin:",
        ld: "Loading rates...", live: "● Live market rate", off: "● Backup rate",
        fee: "Fee:", tm: "Time needed:", mos: "months", yrs: "yrs", over50: "Over 50 years (increase monthly saving)",
        be: "Break-Even Sales:", un: "units/mo", rev: "Revenue needed:"
      },
      ru: {
        mo: "Платёж в месяц:", tot: "Общая выплата:", ov: "Переплата:",
        fin: "Итоговая сумма:", pr: "Прибыль:", mk: "Наценка:", mg: "Маржа:",
        ld: "Загрузка курса...", live: "● Актуальный рыночный курс", off: "● Резервный курс",
        fee: "Сумма %:", tm: "Понадобится времени:", mos: "мес.", yrs: "лет", over50: "Более 50 лет (увеличьте ежемесячный взнос)",
        be: "Точка безубыточности:", un: "шт./мес", rev: "Нужная выручка:"
      },
      ar: {
        mo: "القسط الشهري:", tot: "إجمالي المدفوعات:", ov: "إجمالي الفائدة:",
        fin: "المبلغ النهائي:", pr: "الربح:", mk: "نسبة الزيادة:", mg: "هامش الربح:",
        ld: "جاري تحميل الأسعار...", live: "● سعر السوق المباشر", off: "● سعر احتياطي",
        fee: "قيمة النسبة:", tm: "المدة المطلوبة:", mos: "شهر", yrs: "سنة", over50: "أكثر من 50 سنة (زد الادخار الشهري)",
        be: "نقطة التعادل:", un: "وحدة/شهر", rev: "الإيراد المطلوب:"
      }
    }[curLng];

    let html = "";
    if (id === 1) {
      const P = getV("f1-a"), r = Math.max(0, getV("f1-r")) / 100 / 12, n = getV("f1-m");
      if (P <= 0 || n <= 0) return;
      const pay = (r === 0) ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      html = R.mo + " <b style='color:#38bdf8'>" + pay.toFixed(2) + "</b><br>" +
             R.tot + " <b>" + (pay * n).toFixed(2) + "</b><br>" +
             R.ov + " <b style='color:#f59e0b'>" + Math.max(0, pay * n - P).toFixed(2) + "</b>";
    } else if (id === 2) {
      const P = getV("f2-a"), r = Math.max(0, getV("f2-r")) / 100 / 12, n = getV("f2-m");
      if (P <= 0 || n <= 0) return;
      const tot = P * Math.pow(1 + r, n);
      html = R.fin + " <b style='color:#38bdf8'>" + tot.toFixed(2) + "</b><br>" +
             R.pr + " <b style='color:#22c55e'>+" + (tot - P).toFixed(2) + "</b>";
    } else if (id === 3) {
      const c = getV("f3-c"), s = getV("f3-s");
      if (c <= 0 || s <= 0) return;
      const p = s - c;
      const pCol = p >= 0 ? "#22c55e" : "#ef4444";
      html = R.pr + " <b style='color:" + pCol + "'>" + p.toFixed(2) + "</b><br>" +
             R.mk + " <b>" + ((p / c) * 100).toFixed(1) + "%</b> | " + R.mg + " <b>" + ((p / s) * 100).toFixed(1) + "%</b>";
    } else if (id === 4) {
      const a = getV("f4-a");
      const fEl = document.getElementById("f4-from");
      const tEl = document.getElementById("f4-to");
      if (!fEl || !tEl || a <= 0) return;
      const f = fEl.value;
      const t = tEl.value;

      if (f === t) {
        out.style.display = "block";
        out.innerHTML = "<b>" + a + " " + f + "</b> = <b style='color:#38bdf8'>" + a.toFixed(t === "BTC" ? 6 : 2) + " " + t + "</b>";
        return;
      }

      out.style.display = "block";
      out.innerHTML = R.ld;

      const rates = { USD: 1, EUR: 0.92, RUB: 85, EGP: 50.5, SAR: 3.75, AED: 3.67, USDT: 1, TON: 0.35, BTC: 0.000011 };
      let isLive = false;

      try {
        const fxHost = ["open", "er-api", "com"].join(".");
        const cgHost = ["api", "coingecko", "com"].join(".");
        const [fxData, cgData] = await Promise.all([
          fetch("https://" + fxHost + "/v6/latest/USD").then(x => x.json()).catch(() => null),
          fetch("https://" + cgHost + "/api/v3/simple/price?ids=bitcoin,the-open-network,tether&vs_currencies=usd").then(x => x.json()).catch(() => null)
        ]);

        if (fxData && fxData.rates) {
          const r = fxData.rates;
          if (r.EUR) rates.EUR = r.EUR;
          if (r.RUB) rates.RUB = r.RUB;
          if (r.EGP) rates.EGP = r.EGP;
          if (r.SAR) rates.SAR = r.SAR;
          if (r.AED) rates.AED = r.AED;
          isLive = true;
        }
        if (cgData) {
          if (cgData.tether && cgData.tether.usd) rates.USDT = 1 / cgData.tether.usd;
          if (cgData["the-open-network"] && cgData["the-open-network"].usd) {
            rates.TON = 1 / cgData["the-open-network"].usd;
            isLive = true;
          }
          if (cgData.bitcoin && cgData.bitcoin.usd) {
            rates.BTC = 1 / cgData.bitcoin.usd;
            isLive = true;
          }
        }
      } catch (e) {}

      const res = (a / rates[f]) * rates[t];
      const dec = (t === "BTC") ? 6 : (t === "TON" ? 4 : 2);
      html = "<b>" + a + " " + f + "</b> = <b style='color:#38bdf8'>" + res.toFixed(dec) + " " + t + "</b><br>" +
             "<span style='font-size:12px;color:#94a3b8'>" + (isLive ? R.live : R.off) + "</span>";
    } else if (id === 5) {
      const a = getV("f5-a"), t = getV("f5-t");
      if (a <= 0) return;
      const fee = a * (t / 100);
      html = "+" + t + "%: <b style='color:#38bdf8'>" + (a + fee).toFixed(2) + "</b> (" + R.fee + " " + fee.toFixed(2) + ")<br>" +
             "-" + t + "%: <b style='color:#f59e0b'>" + (a - fee).toFixed(2) + "</b>";
    } else if (id === 6) {
      const g = getV("f6-g"), p = getV("f6-p"), r = Math.max(0, getV("f6-r")) / 100 / 12;
      if (g <= 0 || p <= 0) return;
      let sum = 0, m = 0;
      while (sum < g && m < 600) {
        sum = (sum + p) * (1 + r);
        m++;
      }
      if (m >= 600 && sum < g) {
        html = R.tm + " <b style='color:#f59e0b'>" + R.over50 + "</b>";
      } else {
        html = R.tm + " <b style='color:#38bdf8'>" + m + " " + R.mos + "</b> (" + (m / 12).toFixed(1) + " " + R.yrs + ")";
      }
    } else if (id === 7) {
      const f = getV("f7-f"), s = getV("f7-s"), c = getV("f7-c");
      if (f <= 0 || s <= c) return;
      const units = Math.ceil(f / (s - c));
      html = R.be + " <b style='color:#38bdf8'>" + units + " " + R.un + "</b><br>" +
             R.rev + " <b>" + (units * s).toFixed(2) + "</b>";
    }

    out.style.display = "block";
    out.innerHTML = html;
  };
})();
