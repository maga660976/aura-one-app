/* AURA ONE — Finance Suite (7 Calculators + Live Market Ticker) */
(function () {
  "use strict";

  window.finLang = "en";
  let liveTimer = null;

  const FALLBACK_RATES = {
    USD: 1, EUR: 0.92, RUB: 85.0, EGP: 50.5, SAR: 3.75, AED: 3.67,
    USDT: 1.0, TON: 0.35, SOL: 0.0065, ETH: 0.00035, BTC: 0.000011
  };

  let cachedRates = Object.assign({}, FALLBACK_RATES);
  let lastIsLive = false;

  function getCurLang(fallback) {
    const l = fallback || window.finLang || window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "en";
  }

  async function fetchLiveMarketRates() {
    const next = Object.assign({}, cachedRates);
    let ok = false;

    try {
      const fxHost = ["open", "er-api", "com"].join(".");
      const cgHost = ["api", "coingecko", "com"].join(".");
      const [fxData, cgData] = await Promise.all([
        fetch("https://" + fxHost + "/v6/latest/USD").then(x => x.json()).catch(() => null),
        fetch("https://" + cgHost + "/api/v3/simple/price?ids=bitcoin,ethereum,the-open-network,solana,tether&vs_currencies=usd").then(x => x.json()).catch(() => null)
      ]);

      if (fxData && fxData.rates) {
        const r = fxData.rates;
        if (r.EUR) next.EUR = r.EUR;
        if (r.RUB) next.RUB = r.RUB;
        if (r.EGP) next.EGP = r.EGP;
        if (r.SAR) next.SAR = r.SAR;
        if (r.AED) next.AED = r.AED;
        ok = true;
      }

      if (cgData) {
        if (cgData.tether && cgData.tether.usd) next.USDT = 1 / cgData.tether.usd;
        if (cgData.bitcoin && cgData.bitcoin.usd) { next.BTC = 1 / cgData.bitcoin.usd; ok = true; }
        if (cgData.ethereum && cgData.ethereum.usd) { next.ETH = 1 / cgData.ethereum.usd; ok = true; }
        if (cgData["the-open-network"] && cgData["the-open-network"].usd) { next.TON = 1 / cgData["the-open-network"].usd; ok = true; }
        if (cgData.solana && cgData.solana.usd) { next.SOL = 1 / cgData.solana.usd; ok = true; }
      }
    } catch (e) {}

    cachedRates = next;
    lastIsLive = ok;
    return { rates: cachedRates, isLive: lastIsLive };
  }

  window.renderLiveBoard = async function(force) {
    const board = document.getElementById("fin-live-board");
    if (!board) {
      if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
      return;
    }

    const curLng = getCurLang();
    const T = {
      en: { title: "📡 Live Market Rates (USD)", upd: "Refresh", live: "● Live", off: "● Cached", fiat: "Currencies", crypto: "Crypto" },
      ru: { title: "📡 Курсы в реальном времени", upd: "Обновить", live: "● Онлайн", off: "● Кэш", fiat: "Валюты (к 1 USD)", crypto: "Криптовалюты (в USD)" },
      ar: { title: "📡 أسعار السوق المباشرة", upd: "تحديث", live: "● مباشر", off: "● مخزن", fiat: "العملات (مقابل 1 دولار)", crypto: "العملات الرقمية (بالدولار)" }
    }[curLng];

    if (force || !lastIsLive) {
      board.style.opacity = "0.75";
      await fetchLiveMarketRates();
      board.style.opacity = "1";
    }

    const r = cachedRates;
    const now = new Date();
    const timeStr = [now.getHours(), now.getMinutes(), now.getSeconds()].map(n => String(n).padStart(2, "0")).join(":");

    const fiatList = [
      ["🇪🇺 EUR", r.EUR.toFixed(3)],
      ["🇷🇺 RUB", r.RUB.toFixed(2)],
      ["🇪🇬 EGP", r.EGP.toFixed(2)],
      ["🇸🇦 SAR", r.SAR.toFixed(2)],
      ["🇦🇪 AED", r.AED.toFixed(2)]
    ];

    const cryptoList = [
      ["₿ BTC", "$" + Math.round(1 / r.BTC).toLocaleString("en-US")],
      ["Ξ ETH", "$" + Math.round(1 / r.ETH).toLocaleString("en-US")],
      ["💎 TON", "$" + (1 / r.TON).toFixed(2)],
      ["◎ SOL", "$" + (1 / r.SOL).toFixed(2)],
      ["💵 USDT", "$" + (1 / r.USDT).toFixed(3)]
    ];

    const cardHtml = (pair) =>
      "<div style='background:#1e293b;border:1px solid #334155;border-radius:10px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;'>" +
        "<span style='font-size:13px;color:#cbd5e1;font-weight:700;'>" + pair[0] + "</span>" +
        "<span style='font-size:14px;color:#38bdf8;font-weight:800;'>" + pair[1] + "</span>" +
      "</div>";

    board.innerHTML =
      "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;'>" +
        "<span style='font-size:14px;font-weight:800;color:#f8fafc;'>" + T.title + "</span>" +
        "<button type='button' onclick='renderLiveBoard(true)' style='background:#334155;color:#38bdf8;border:none;border-radius:8px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;'>🔄 " + T.upd + "</button>" +
      "</div>" +
      "<div style='font-size:12px;color:" + (lastIsLive ? "#22c55e" : "#f59e0b") + ";margin-bottom:10px;'>" +
        (lastIsLive ? T.live : T.off) + " • " + timeStr +
      "</div>" +
      "<div style='font-size:12px;color:#94a3b8;margin-bottom:6px;font-weight:700;'>" + T.fiat + "</div>" +
      "<div style='display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:10px;'>" +
        fiatList.map(cardHtml).join("") +
      "</div>" +
      "<div style='font-size:12px;color:#94a3b8;margin-bottom:6px;font-weight:700;'>" + T.crypto + "</div>" +
      "<div style='display:grid;grid-template-columns:repeat(2,1fr);gap:6px;'>" +
        cryptoList.map(cardHtml).join("") +
      "</div>";
  };

  function startLiveTicker() {
    if (liveTimer) clearInterval(liveTimer);
    renderLiveBoard(true);
    liveTimer = setInterval(() => {
      const ft4 = document.getElementById("ft-4");
      if (!ft4) { clearInterval(liveTimer); liveTimer = null; return; }
      if (ft4.style.display !== "none") renderLiveBoard(true);
    }, 30000);
  }
  window.renderFinanceModule = function(lang) {
    const curLng = getCurLang(lang);
    window.finLang = curLng;

    const L = {
      en: {
        t: "💰 Finance Suite (7 Tools)",
        m: ["1. 🏦 Loan / Mortgage", "2. 📈 Deposit / Compound", "3. 📊 Margin & Profit", "4. 💱 Currency & Crypto", "5. 🧾 Tax / Commission", "6. 🎯 Savings Goal", "7. ⚖️ Break-Even Point"],
        amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price",
        tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month", calc: "Calculate"
      },
      ru: {
        t: "💰 Финансы (7 калькуляторов)",
        m: ["1. 🏦 Кредит / Ипотека", "2. 📈 Вклад / Сложный %", "3. 📊 Наценка и Маржа", "4. 💱 Конвертер Валют и Крипты", "5. 🧾 Налоги и Комиссии", "6. 🎯 Цель накоплений", "7. ⚖️ Точка безубыточности"],
        amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи",
        tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес", calc: "Рассчитать"
      },
      ar: {
        t: "💰 المالية (7 حاسبات)",
        m: ["1. 🏦 القروض والتمويل", "2. 📈 الادخار والفائدة المركبة", "3. 📊 هامش الربح", "4. 💱 محول العملات والكريبتو", "5. 🧾 الضرائب والعمولات", "6. 🎯 هدف الادخار", "7. ⚖️ نقطة التعادل"],
        amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع",
        tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً", calc: "احسب"
      }
    }[curLng];

    const mkInp = (id, ph) => "<input id='" + id + "' type='number' inputmode='decimal' placeholder='" + ph + "' style='width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:16px;'>";
    const mkBtn = (fn) => "<button type='button' onclick='" + fn + "' style='width:100%;padding:12px;border-radius:10px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:16px;cursor:pointer;'>" + L.calc + "</button>";
    const opts = L.m.map((name, i) => "<option value='" + (i + 1) + "'>" + name + "</option>").join("");
    const curs = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "USDT", "TON", "SOL", "ETH", "BTC"].map(c => "<option value='" + c + "'>" + c + "</option>").join("");

    setTimeout(startLiveTicker, 50);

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
        "<div id='fin-live-board' style='margin-top:16px;padding:12px;border-radius:12px;background:#0f172a;border:1px solid #334155;'></div>" +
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
    if (v == 4 && window.renderLiveBoard) renderLiveBoard(true);
  };

  window.runFin = async function(id) {
    const out = document.getElementById("fin-res");
    if (!out) return;
    const getV = (el) => { const n = document.getElementById(el); return n ? (parseFloat(n.value) || 0) : 0; };
    const curLng = getCurLang();

    const R = {
      en: { mo: "Monthly payment:", tot: "Total payout:", ov: "Overpayment:", fin: "Final amount:", pr: "Profit:", mk: "Markup:", mg: "Margin:", ld: "Loading rates...", live: "● Live market rate", off: "● Backup rate", fee: "Fee:", tm: "Time needed:", mos: "months", yrs: "yrs", over50: "Over 50 years", be: "Break-Even Sales:", un: "units/mo", rev: "Revenue needed:" },
      ru: { mo: "Платёж в месяц:", tot: "Общая выплата:", ov: "Переплата:", fin: "Итоговая сумма:", pr: "Прибыль:", mk: "Наценка:", mg: "Маржа:", ld: "Загрузка курса...", live: "● Актуальный рыночный курс", off: "● Резервный курс", fee: "Сумма %:", tm: "Понадобится времени:", mos: "мес.", yrs: "лет", over50: "Более 50 лет", be: "Точка безубыточности:", un: "шт./мес", rev: "Нужная выручка:" },
      ar: { mo: "القسط الشهري:", tot: "إجمالي المدفوعات:", ov: "إجمالي الفائدة:", fin: "المبلغ النهائي:", pr: "الربح:", mk: "نسبة الزيادة:", mg: "هامش الربح:", ld: "جاري تحميل الأسعار...", live: "● سعر السوق المباشر", off: "● سعر احتياطي", fee: "قيمة النسبة:", tm: "المدة المطلوبة:", mos: "شهر", yrs: "سنة", over50: "أكثر من 50 سنة", be: "نقطة التعادل:", un: "وحدة/شهر", rev: "الإيراد المطلوب:" }
    }[curLng];

    const lines = [];
    if (id === 1) {
      const P = getV("f1-a"), r = Math.max(0, getV("f1-r")) / 100 / 12, n = getV("f1-m");
      if (P <= 0 || n <= 0) return;
      const pay = (r === 0) ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      lines.push(R.mo + " <span style='color:#38bdf8;font-weight:700'>" + pay.toFixed(2) + "</span>");
      lines.push(R.tot + " <span style='font-weight:700'>" + (pay * n).toFixed(2) + "</span>");
      lines.push(R.ov + " <span style='color:#f59e0b;font-weight:700'>" + Math.max(0, pay * n - P).toFixed(2) + "</span>");
    } else if (id === 2) {
      const P = getV("f2-a"), r = Math.max(0, getV("f2-r")) / 100 / 12, n = getV("f2-m");
      if (P <= 0 || n <= 0) return;
      const tot = P * Math.pow(1 + r, n);
      lines.push(R.fin + " <span style='color:#38bdf8;font-weight:700'>" + tot.toFixed(2) + "</span>");
      lines.push(R.pr + " <span style='color:#22c55e;font-weight:700'>+" + (tot - P).toFixed(2) + "</span>");
    } else if (id === 3) {
      const c = getV("f3-c"), s = getV("f3-s");
      if (c <= 0 || s <= 0) return;
      const p = s - c;
      lines.push(R.pr + " <span style='color:" + (p >= 0 ? "#22c55e" : "#ef4444") + ";font-weight:700'>" + p.toFixed(2) + "</span>");
      lines.push(R.mk + " <b>" + ((p / c) * 100).toFixed(1) + "%</b> | " + R.mg + " <b>" + ((p / s) * 100).toFixed(1) + "%</b>");
    } else if (id === 4) {
      const a = getV("f4-a"), fEl = document.getElementById("f4-from"), tEl = document.getElementById("f4-to");
      if (!fEl || !tEl || a <= 0) return;
      const f = fEl.value, t = tEl.value;
      out.style.display = "block";
      out.innerHTML = R.ld;
      const { rates, isLive } = await fetchLiveMarketRates();
      if (window.renderLiveBoard) renderLiveBoard(false);
      const res = (a / rates[f]) * rates[t];
      const dec = (t === "BTC" || t === "ETH") ? 6 : (t === "TON" || t === "SOL" ? 4 : 2);
      lines.push("<b>" + a + " " + f + "</b> = <span style='color:#38bdf8;font-weight:700'>" + res.toFixed(dec) + " " + t + "</span>");
      lines.push("<span style='font-size:12px;color:#94a3b8'>" + (isLive ? R.live : R.off) + "</span>");
    } else if (id === 5) {
      const a = getV("f5-a"), t = getV("f5-t");
      if (a <= 0) return;
      const fee = a * (t / 100);
      lines.push("+" + t + "%: <span style='color:#38bdf8;font-weight:700'>" + (a + fee).toFixed(2) + "</span> (" + R.fee + " " + fee.toFixed(2) + ")");
      lines.push("-" + t + "%: <span style='color:#f59e0b;font-weight:700'>" + (a - fee).toFixed(2) + "</span>");
    } else if (id === 6) {
      const g = getV("f6-g"), p = getV("f6-p"), r = Math.max(0, getV("f6-r")) / 100 / 12;
      if (g <= 0 || p <= 0) return;
      let sum = 0, m = 0;
      while (sum < g && m < 600) { sum = (sum + p) * (1 + r); m++; }
      lines.push(m >= 600 && sum < g ? R.tm + " <b>" + R.over50 + "</b>" : R.tm + " <span style='color:#38bdf8;font-weight:700'>" + m + " " + R.mos + "</span> (" + (m / 12).toFixed(1) + " " + R.yrs + ")");
    } else if (id === 7) {
      const f = getV("f7-f"), s = getV("f7-s"), c = getV("f7-c");
      if (f <= 0 || s <= c) return;
      const units = Math.ceil(f / (s - c));
      lines.push(R.be + " <span style='color:#38bdf8;font-weight:700'>" + units + " " + R.un + "</span>");
      lines.push(R.rev + " <b>" + (units * s).toFixed(2) + "</b>");
    }

    if (!lines.length) return;
    out.style.display = "block";
    out.innerHTML = lines.join("<br>");
  };
})();
