/* AURA ONE — Finance Suite (7 Calculators + All World Currencies & Crypto Live) */
(function () {
  "use strict";

  window.finLang = "en";
  let liveTimer = null;
  let initTimer = null;
  let boardSeq = 0;

  const CRYPTO_IDS = {
    BTC: "bitcoin", ETH: "ethereum", TON: "the-open-network", SOL: "solana",
    USDT: "tether", BNB: "binancecoin", XRP: "ripple", TRX: "tron", DOGE: "dogecoin", LTC: "litecoin"
  };

  let usdRates = {
    USD: 1, EUR: 0.92, RUB: 85.0, EGP: 50.5, SAR: 3.75, AED: 3.67,
    TRY: 35.0, GBP: 0.79, CNY: 7.25, JPY: 155.0, KZT: 510.0, UZS: 12900.0,
    USDT: 1.0, TON: 0.35, SOL: 0.0065, ETH: 0.00035, BTC: 0.000011,
    BNB: 0.0016, XRP: 0.45, TRX: 4.2, DOGE: 3.1, LTC: 0.01
  };
  let isRatesLive = false;
  let lastUpdateStr = "--:--:--";

  function isValidCode(code) {
    return typeof code === "string" && /^[A-Z0-9]{2,8}$/.test(code);
  }

  function getCurLang(fallback) {
    const l = fallback || window.finLang || window.lang || document.documentElement.lang || "ru";
    return (l === "ru" || l === "ar" || l === "en") ? l : "en";
  }

  function fetchJsonWithTimeout(url, timeoutMs) {
    const ms = timeoutMs || 10000;
    if (typeof AbortController === "undefined") {
      return fetch(url).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    return fetch(url, { signal: controller.signal })
      .then((x) => (x.ok ? x.json() : null))
      .catch(() => null)
      .finally(() => clearTimeout(timer));
  }

  async function fetchAllMarketRates() {
    const next = Object.assign({}, usdRates);
    let ok = false;
    try {
      const fxHost = ["open", "er-api", "com"].join(".");
      const cgHost = ["api", "coingecko", "com"].join(".");
      const ids = Object.values(CRYPTO_IDS).join(",");
      const [fxData, cgData] = await Promise.all([
        fetchJsonWithTimeout("https://" + fxHost + "/v6/latest/USD", 10000),
        fetchJsonWithTimeout("https://" + cgHost + "/api/v3/simple/price?ids=" + ids + "&vs_currencies=usd", 10000)
      ]);
      if (fxData && fxData.rates && typeof fxData.rates === "object") {
        Object.keys(fxData.rates).forEach((code) => {
          const rate = Number(fxData.rates[code]);
          if (isValidCode(code) && Number.isFinite(rate) && rate > 0) next[code] = rate;
        });
        ok = true;
      }
      if (cgData && typeof cgData === "object") {
        Object.keys(CRYPTO_IDS).forEach((sym) => {
          const id = CRYPTO_IDS[sym];
          const usdPrice = cgData[id] && Number(cgData[id].usd);
          if (Number.isFinite(usdPrice) && usdPrice > 0) {
            next[sym] = 1 / usdPrice;
            ok = true;
          }
        });
      }
    } catch (e) {}
    usdRates = next;
    isRatesLive = ok;
    const now = new Date();
    lastUpdateStr = [now.getHours(), now.getMinutes(), now.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
    populateConverterSelects();
    return { rates: usdRates, isLive: isRatesLive };
  }

  function syncSelectOptions(selectEl, codes, fallbackVal) {
    if (!selectEl) return;
    if (document.activeElement === selectEl) return;
    const prev = selectEl.value || fallbackVal;
    const currentVals = Array.from(selectEl.options).map((o) => o.value);
    const same = currentVals.length === codes.length && codes.every((c, idx) => currentVals[idx] === c);
    if (!same) {
      selectEl.innerHTML = codes.map((c) => "<option value='" + c + "'>" + c + "</option>").join("");
    }
    const target = codes.indexOf(prev) !== -1 ? prev : (codes.indexOf(fallbackVal) !== -1 ? fallbackVal : codes[0]);
    if (target && selectEl.value !== target) selectEl.value = target;
  }

  function populateConverterSelects() {
    const fEl = document.getElementById("f4-from");
    const tEl = document.getElementById("f4-to");
    if (!fEl || !tEl) return;
    const priority = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "KZT", "UZS", "USDT", "BTC", "ETH", "TON", "SOL", "BNB", "XRP", "TRX", "DOGE", "LTC"];
    const allCodes = Object.keys(usdRates).filter(isValidCode).sort();
    const sorted = priority.filter((c) => usdRates[c]).concat(allCodes.filter((c) => priority.indexOf(c) === -1));
    syncSelectOptions(fEl, sorted, "USD");
    syncSelectOptions(tEl, sorted, "RUB");
  }

  window.updateLiveBoardUI = function () {
    const listEl = document.getElementById("fin-rates-grid");
    const statusEl = document.getElementById("fin-rates-status");
    const baseEl = document.getElementById("fin-base-cur");
    const searchEl = document.getElementById("fin-rate-search");
    if (!listEl) return;

    const curLng = getCurLang();
    const T = {
      en: { live: "● Live Market", off: "● Backup Rates", crypto: "Crypto (in USD)", fiat: "World Currencies" },
      ru: { live: "● Биржа онлайн", off: "● Резервный курс", crypto: "Криптовалюты (в USD)", fiat: "Мировые валюты" },
      ar: { live: "● أسعار السوق المباشرة", off: "● أسعار احتياطية", crypto: "العملات الرقمية (بالدولار)", fiat: "العملات العالمية" }
    }[curLng];

    if (statusEl) {
      statusEl.style.color = isRatesLive ? "#22c55e" : "#f59e0b";
      statusEl.textContent = (isRatesLive ? T.live : T.off) + " • " + lastUpdateStr;
    }

    const base = (baseEl && isValidCode(baseEl.value)) ? baseEl.value : "USD";
    const baseRate = usdRates[base] > 0 ? usdRates[base] : 1;
    const q = searchEl ? searchEl.value.trim().toUpperCase() : "";
    const cryptoSyms = Object.keys(CRYPTO_IDS);
    const popularFiat = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "JPY", "KZT", "UZS", "INR", "KWD", "QAR", "BHD", "OMR", "JOD", "CHF", "CAD", "AUD"];
    const allFiat = Object.keys(usdRates).filter((c) => isValidCode(c) && cryptoSyms.indexOf(c) === -1).sort();
    const orderedFiat = popularFiat.filter((c) => usdRates[c]).concat(allFiat.filter((c) => popularFiat.indexOf(c) === -1));

    const filteredCrypto = cryptoSyms.filter((c) => !q || c.indexOf(q) !== -1);
    const filteredFiat = orderedFiat.filter((c) => c !== base && (!q || c.indexOf(q) !== -1));

    const card = (label, valStr) =>
      "<div style='background:#1e293b;border:1px solid #334155;border-radius:10px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;'>" +
        "<span style='font-size:13px;color:#cbd5e1;font-weight:700;'>" + label + "</span>" +
        "<span style='font-size:14px;color:#38bdf8;font-weight:800;'>" + valStr + "</span>" +
      "</div>";

    let html = "";
    if (filteredCrypto.length) {
      html += "<div style='font-size:12px;color:#94a3b8;margin:6px 0;font-weight:700;'>" + T.crypto + "</div>";
      html += "<div style='display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:10px;'>";
      html += filteredCrypto.map((sym) => {
        const rate = usdRates[sym] > 0 ? usdRates[sym] : 1;
        const usdPrice = 1 / rate;
        const formatted = usdPrice >= 100 ? "$" + Math.round(usdPrice).toLocaleString("en-US") : (usdPrice >= 1 ? "$" + usdPrice.toFixed(2) : "$" + usdPrice.toFixed(4));
        return card("🪙 " + sym, formatted);
      }).join("");
      html += "</div>";
    }
    if (filteredFiat.length) {
      html += "<div style='font-size:12px;color:#94a3b8;margin:6px 0;font-weight:700;'>" + T.fiat + " (1 " + base + ")</div>";
      html += "<div style='display:grid;grid-template-columns:repeat(2,1fr);gap:6px;max-height:260px;overflow-y:auto;padding-right:2px;'>";
      html += filteredFiat.map((code) => {
        const val = ((usdRates[code] > 0 ? usdRates[code] : 1) / baseRate);
        const formatted = val >= 100 ? val.toFixed(2) : (val >= 1 ? val.toFixed(3) : val.toFixed(4));
        return card(code, formatted);
      }).join("");
      html += "</div>";
    }
    listEl.innerHTML = html;
  };

  window.refreshAllRates = async function () {
    const seq = ++boardSeq;
    const grid = document.getElementById("fin-rates-grid");
    if (!grid) return;
    grid.style.opacity = "0.6";
    await fetchAllMarketRates();
    const freshGrid = document.getElementById("fin-rates-grid");
    if (!freshGrid || seq !== boardSeq) return;
    freshGrid.style.opacity = "1";
    window.updateLiveBoardUI();
  };

  function startFinLiveLoop() {
    if (liveTimer) clearInterval(liveTimer);
    window.refreshAllRates();
    liveTimer = setInterval(() => {
      if (!document.getElementById("fin-rates-grid")) {
        clearInterval(liveTimer);
        liveTimer = null;
        return;
      }
      window.refreshAllRates();
    }, 30000);
  }

  window.renderFinanceModule = function (lang) {
    const curLng = getCurLang(lang);
    window.finLang = curLng;

    const L = {
      en: {
        t: "💰 Finance Suite (8 Tools)",
        m: ["1. 🏦 Loan / Mortgage", "2. 📈 Deposit / Compound", "3. 📊 Margin & Profit", "4. 💱 Currency & Crypto", "5. 🧾 Tax / Commission", "6. 🎯 Savings Goal", "7. ⚖️ Break-Even Point", "8. 🧮 Engineering Calculator"],
        amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price",
        tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month", calc: "Calculate",
        liveTitle: "📡 All World Currencies & Crypto (Live)", searchPh: "Search currency (EUR, TRY, EGP, BTC)...", upd: "Refresh"
      },
      ru: {
        t: "💰 Финансы (8 калькуляторов)",
        m: ["1. 🏦 Кредит / Ипотека", "2. 📈 Вклад / Сложный %", "3. 📊 Наценка и Маржа", "4. 💱 Конвертер Валют и Крипты", "5. 🧾 Налоги и Комиссии", "6. 🎯 Цель накоплений", "7. ⚖️ Точка безубыточности", "8. 🧮 Инженерный калькулятор"],
        amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи",
        tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес", calc: "Рассчитать",
        liveTitle: "📡 Курсы всех мировых валют и крипты", searchPh: "Поиск валюты (EUR, TRY, EGP, TON)...", upd: "Обновить"
      },
      ar: {
        t: "💰 المالية (8 حاسبات)",
        m: ["1. 🏦 القروض والتمويل", "2. 📈 الادخار والفائدة المركبة", "3. 📊 هامش الربح", "4. 💱 محول العملات والكريبتو", "5. 🧾 الضرائب والعمولات", "6. 🎯 هدف الادخار", "7. ⚖️ نقطة التعادل", "8. 🧮 الحاسبة الهندسية"],
        amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع",
        tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً", calc: "احسب",
        liveTitle: "📡 أسعار جميع العملات والكريبتو مباشرة", searchPh: "ابحث عن عملة (SAR, EGP, EUR, BTC)...", upd: "تحديث"
      }
    }[curLng];

    const mkInp = (id, ph) => "<input id='" + id + "' type='number' inputmode='decimal' placeholder='" + ph + "' style='width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:16px;'>";
    const mkBtn = (fn) => "<button type='button' onclick='" + fn + "' style='width:100%;padding:12px;border-radius:10px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:16px;cursor:pointer;'>" + L.calc + "</button>";
    const opts = L.m.map((name, i) => "<option value='" + (i + 1) + "'>" + name + "</option>").join("");
    const initCurs = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "KZT", "UZS", "USDT", "BTC", "ETH", "TON", "SOL"].map((c) => "<option value='" + c + "'>" + c + "</option>").join("");
    const baseOpts = ["USD", "EUR", "RUB", "EGP", "SAR", "AED"].map((c) => "<option value='" + c + "'>" + c + "</option>").join("");

    if (initTimer) clearTimeout(initTimer);
    initTimer = setTimeout(() => {
      initTimer = null;
      populateConverterSelects();
      startFinLiveLoop();
    }, 50);

    return "<h2 style='margin-bottom:12px;font-size:19px;'>" + L.t + "</h2>" +
      "<select id='fin-sel' onchange='switchFinTool(this.value)' style='width:100%;padding:12px;margin-bottom:16px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:16px;font-weight:700;'>" + opts + "</select>" +
      "<div id='ft-1'>" + mkInp("f1-a", L.amt) + mkInp("f1-r", L.rate) + mkInp("f1-m", L.mon) + mkBtn("runFin(1)") + "</div>" +
      "<div id='ft-2' style='display:none;'>" + mkInp("f2-a", L.amt) + mkInp("f2-r", L.rate) + mkInp("f2-m", L.mon) + mkBtn("runFin(2)") + "</div>" +
      "<div id='ft-3' style='display:none;'>" + mkInp("f3-c", L.cost) + mkInp("f3-s", L.sell) + mkBtn("runFin(3)") + "</div>" +
      "<div id='ft-4' style='display:none;'>" + mkInp("f4-a", L.amt) +
        "<div style='display:flex;gap:8px;margin-bottom:12px;'>" +
          "<select id='f4-from' style='flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:16px;'>" + initCurs + "</select>" +
          "<select id='f4-to' style='flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:16px;'>" + initCurs + "</select>" +
        "</div>" + mkBtn("runFin(4)") + "</div>" +
      "<div id='ft-5' style='display:none;'>" + mkInp("f5-a", L.amt) + mkInp("f5-t", L.tax) + mkBtn("runFin(5)") + "</div>" +
      "<div id='ft-6' style='display:none;'>" + mkInp("f6-g", L.goal) + mkInp("f6-p", L.perMon) + mkInp("f6-r", L.rate) + mkBtn("runFin(6)") + "</div>" +
      "<div id='ft-7' style='display:none;'>" + mkInp("f7-f", L.fix) + mkInp("f7-s", L.sell) + mkInp("f7-c", L.cost) + mkBtn("runFin(7)") + "</div>" +
      "<div id='ft-8' style='display:none;'>" +
        "<style>" +
        "#ft-8 .eng-panel{padding:10px;border-radius:16px;background:linear-gradient(145deg,#111c32,#172943);border:1px solid #334b6b;}" +
        "#ft-8 .eng-display{width:100%;box-sizing:border-box;min-height:68px;padding:14px 16px;border-radius:12px;background:#07111f;color:#f8fafc;border:1px solid #38516e;font-size:28px;text-align:right;margin-bottom:5px;overflow-wrap:anywhere;}" +
        "#ft-8 .eng-sub{min-height:18px;text-align:right;color:#9fb4cc;font-size:12px;margin:0 3px 8px;}" +
        "#ft-8 .eng-grid{display:flex;flex-direction:column;gap:5px;width:100%;}" +
        "#ft-8 .eng-group{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;width:100%;box-sizing:border-box;padding:0;margin:0;border:0;border-radius:0;background:transparent;align-items:stretch;}" +
        "#ft-8 .eng-group:before{display:none!important;content:none!important;}" +
        
        
        
        
        
        
        
        "#ft-8 .eng-danger-group{grid-template-columns:repeat(2,minmax(0,1fr));}" +
        "#ft-8 .eng-memory-group{grid-template-columns:repeat(4,minmax(0,1fr));}" +
        "#ft-8 .eng-trig-group{grid-template-columns:repeat(3,minmax(0,1fr));}" +
        "#ft-8 .eng-function-group{grid-template-columns:repeat(4,minmax(0,1fr));}" +
        "#ft-8 .eng-number-group{grid-template-columns:repeat(3,minmax(0,1fr));}" +
        "#ft-8 .eng-number-group .eng-btn:nth-child(10){grid-column:span 2;}" +
        "#ft-8 .eng-operator-group{grid-template-columns:repeat(4,minmax(0,1fr));}" +
        "#ft-8 .eng-equals-group{grid-template-columns:1fr;}" +
        "#ft-8 .eng-btn{appearance:none!important;-webkit-appearance:none!important;display:block!important;width:100%!important;min-width:0;min-height:36px;border:1px solid rgba(255,255,255,.14)!important;border-radius:7px!important;color:#fff!important;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.18);transition:transform .12s,filter .12s;padding:4px 2px!important;line-height:1.05;margin:0!important;}" +
        "#ft-8 .eng-number{min-height:62px!important;font-size:22px!important;border-radius:9px!important;}" +
        "#ft-8 .eng-equals{min-height:88px!important;font-size:42px!important;border-radius:10px!important;letter-spacing:.02em;}" +
        "#ft-8 .eng-btn:active{transform:scale(.96);filter:brightness(1.18);}" +
        "#ft-8 .eng-number{background:#2166d5!important;}" +
        "#ft-8 .eng-operator{background:#e87518!important;}" +
        "#ft-8 .eng-trig{background:#793acb!important;}" +
        "#ft-8 .eng-function{background:#087f8c!important;}" +
        "#ft-8 .eng-danger{background:#c9283e!important;}" +
        "#ft-8 .eng-memory{background:#087747!important;}" +
        "#ft-8 .eng-equals{background:#f2b51b!important;color:#172033!important;font-size:42px!important;}" +
        "#ft-8 .eng-mode{display:flex;gap:4px;margin:0 0 6px;}#ft-8 .eng-mode button{flex:1;padding:7px;border-radius:8px;border:1px solid #48617d;background:#243750;color:#fff;font-weight:800;}#ft-8 .eng-mode button.active{background:#0e9f9a;border-color:#5eead4;}" +
        "#ft-8 .eng-history{margin-top:8px;padding:10px;border-radius:10px;background:#0a1626;color:#a9bfd8;font-size:12px;max-height:110px;overflow:auto;white-space:pre-wrap;}" +
        "</style>" +
        "<div class='eng-panel'>" +
          "<div class='eng-mode'><button type='button' id='eng-deg' class='active' onclick=\"engSetMode('DEG')\">DEG</button><button type='button' id='eng-rad' onclick=\"engSetMode('RAD')\">RAD</button></div>" +
          "<div id='eng-display' class='eng-display'>0</div><div id='eng-result' class='eng-sub'>Готов к вычислениям</div>" +
          "<div class='eng-grid'>" +
          "<div class='eng-group eng-danger-group'>" +
          "<button class='eng-btn eng-danger' onclick=\"engClear()\">AC</button>" +
          "<button class='eng-btn eng-danger' onclick=\"engDelete()\">DEL</button>" +
          "</div>" +
          "<div class='eng-group eng-memory-group'>" +
          "<button class='eng-btn eng-memory' onclick=\"engMemory('MC')\">MC</button>" +
          "<button class='eng-btn eng-memory' onclick=\"engMemory('MR')\">MR</button>" +
          "<button class='eng-btn eng-memory' onclick=\"engMemory('M+')\">M+</button>" +
          "<button class='eng-btn eng-memory' onclick=\"engPress('Ans')\">Ans</button>" +
          "</div>" +
          "<div class='eng-group eng-trig-group'>" +
          "<button class='eng-btn eng-trig' onclick=\"engPress('sin(')\">sin</button>" +
          "<button class='eng-btn eng-trig' onclick=\"engPress('cos(')\">cos</button>" +
          "<button class='eng-btn eng-trig' onclick=\"engPress('tan(')\">tan</button>" +
          "<button class='eng-btn eng-trig' onclick=\"engPress('asin(')\">sin⁻¹</button>" +
          "<button class='eng-btn eng-trig' onclick=\"engPress('acos(')\">cos⁻¹</button>" +
          "<button class='eng-btn eng-trig' onclick=\"engPress('atan(')\">tan⁻¹</button>" +
          "</div>" +
          "<div class='eng-group eng-function-group'>" +
          "<button class='eng-btn eng-function' onclick=\"engPress('sqrt(')\">√</button>" +
          "<button class='eng-btn eng-function' onclick=\"engPress('log(')\">log</button>" +
          "<button class='eng-btn eng-function' onclick=\"engPress('ln(')\">ln</button>" +
          "<button class='eng-btn eng-function' onclick=\"engPress('(')\">(</button>" +
          "<button class='eng-btn eng-function' onclick=\"engPress(')')\">)</button>" +
          "<button class='eng-btn eng-function' onclick=\"engPress('pi')\">π</button>" +
          "<button class='eng-btn eng-function' onclick=\"engPress('e')\">e</button>" +
          "<button class='eng-btn eng-function' onclick=\"engPress('!')\">x!</button>" +
          "</div>" +
          "<div class='eng-group eng-number-group'>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('7')\">7</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('8')\">8</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('9')\">9</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('4')\">4</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('5')\">5</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('6')\">6</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('1')\">1</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('2')\">2</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('3')\">3</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('0')\">0</button>" +
          "<button class='eng-btn eng-number' onclick=\"engPress('.')\">.</button>" +
          "</div>" +
          "<div class='eng-group eng-operator-group'>" +
          "<button class='eng-btn eng-operator' onclick=\"engPress('^')\">xʸ</button>" +
          "<button class='eng-btn eng-operator' onclick=\"engPress('%')\">%</button>" +
          "<button class='eng-btn eng-operator' onclick=\"engPress('/')\">÷</button>" +
          "<button class='eng-btn eng-operator' onclick=\"engPress('*')\">×</button>" +
          "<button class='eng-btn eng-operator' onclick=\"engPress('-')\">−</button>" +
          "<button class='eng-btn eng-operator' onclick=\"engPress('+')\">+</button>" +
          "<button class='eng-btn eng-operator' onclick=\"engPress('±')\">±</button>" +
          "</div>" +
          "<div class='eng-group eng-equals-group'>" +
          "<button class='eng-btn eng-equals' onclick=\"engCalculate()\">=</button>" +
          "</div>" +
          "</div><div id='eng-history' class='eng-history'>История вычислений появится здесь.</div>" +
        "</div></div>" +
      "<div id='fin-res' style='margin-top:16px;padding:14px;border-radius:10px;background:#0f172a;border:1px solid #334155;font-size:15px;line-height:1.6;display:none;'></div>" +
      "<div style='margin-top:18px;padding:14px;border-radius:14px;background:#0f172a;border:1px solid #334155;'>" +
        "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;'>" +
          "<span style='font-size:14px;font-weight:800;color:#f8fafc;'>" + L.liveTitle + "</span>" +
          "<button type='button' onclick='refreshAllRates()' style='background:#334155;color:#38bdf8;border:none;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;'>🔄 " + L.upd + "</button>" +
        "</div>" +
        "<div id='fin-rates-status' style='font-size:12px;color:#22c55e;margin-bottom:10px;'>⏳...</div>" +
        "<div style='display:flex;gap:8px;margin-bottom:10px;'>" +
          "<select id='fin-base-cur' onchange='updateLiveBoardUI()' style='width:95px;padding:10px;border-radius:10px;background:#1e293b;color:#38bdf8;border:1px solid #475569;font-size:14px;font-weight:800;'>" + baseOpts + "</select>" +
          "<input id='fin-rate-search' oninput='updateLiveBoardUI()' placeholder='" + L.searchPh + "' style='flex:1;padding:10px;border-radius:10px;background:#1e293b;color:#fff;border:1px solid #475569;font-size:14px;'>" +
        "</div>" +
        "<div id='fin-rates-grid'></div>" +
      "</div>";
  };

  window.switchFinTool = function (v) {
    for (let i = 1; i <= 8; i++) {
      const el = document.getElementById("ft-" + i);
      if (el) el.style.display = (String(i) === String(v)) ? "block" : "none";
    }
    const res = document.getElementById("fin-res");
    if (res) res.style.display = "none";
  };

  window.runFin = async function (id) {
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
      lines.push(R.mo + " " + pay.toFixed(2), R.tot + " " + (pay * n).toFixed(2), R.ov + " " + Math.max(0, pay * n - P).toFixed(2));
    } else if (id === 2) {
      const P = getV("f2-a"), r = Math.max(0, getV("f2-r")) / 100 / 12, n = getV("f2-m");
      if (P <= 0 || n <= 0) return;
      const tot = P * Math.pow(1 + r, n);
      lines.push(R.fin + " " + tot.toFixed(2), R.pr + " +" + (tot - P).toFixed(2));
    } else if (id === 3) {
      const c = getV("f3-c"), s = getV("f3-s");
      if (c <= 0 || s <= 0) return;
      const p = s - c;
      lines.push(R.pr + " " + p.toFixed(2), R.mk + " " + ((p / c) * 100).toFixed(1) + "% | " + R.mg + " " + ((p / s) * 100).toFixed(1) + "%");
    } else if (id === 4) {
      const a = getV("f4-a"), fEl = document.getElementById("f4-from"), tEl = document.getElementById("f4-to");
      if (!fEl || !tEl || a <= 0) return;
      const f = fEl.value, t = tEl.value;
      out.style.display = "block"; out.textContent = R.ld;
      const { rates, isLive } = await fetchAllMarketRates();
      const targetOut = document.getElementById("fin-res");
      if (!targetOut) return;
      window.updateLiveBoardUI();
      const rateF = rates[f] > 0 ? rates[f] : 1;
      const rateT = rates[t] > 0 ? rates[t] : 1;
      const res = (a / rateF) * rateT;
      const dec = (t === "BTC" || t === "ETH") ? 6 : (CRYPTO_IDS[t] ? 4 : 2);
      lines.push(a + " " + f + " = " + (Number.isFinite(res) ? res.toFixed(dec) : "0.00") + " " + t, isLive ? R.live : R.off);
      targetOut.style.display = "block";
      targetOut.style.whiteSpace = "pre-wrap";
      targetOut.style.fontWeight = "700";
      targetOut.style.color = "#38bdf8";
      targetOut.textContent = lines.join("\n");
      return;
    } else if (id === 5) {
      const a = getV("f5-a"), t = getV("f5-t");
      if (a <= 0) return;
      const fee = a * (t / 100);
      lines.push("+" + t + "%: " + (a + fee).toFixed(2) + " (" + R.fee + " " + fee.toFixed(2) + ")", "-" + t + "%: " + (a - fee).toFixed(2));
    } else if (id === 6) {
      const g = getV("f6-g"), p = getV("f6-p"), r = Math.max(0, getV("f6-r")) / 100 / 12;
      if (g <= 0 || p <= 0) return;
      let sum = 0, m = 0;
      while (sum < g && m < 600) { sum = (sum + p) * (1 + r); m++; }
      lines.push(m >= 600 && sum < g ? R.tm + " " + R.over50 : R.tm + " " + m + " " + R.mos + " (" + (m / 12).toFixed(1) + " " + R.yrs + ")");
    } else if (id === 7) {
      const f = getV("f7-f"), s = getV("f7-s"), c = getV("f7-c");
      if (f <= 0 || s <= c) return;
      const units = Math.ceil(f / (s - c));
      lines.push(R.be + " " + units + " " + R.un, R.rev + " " + (units * s).toFixed(2));
    }

    if (!lines.length) return;
    out.style.display = "block";
    out.style.whiteSpace = "pre-wrap";
    out.style.fontWeight = "700";
    out.style.color = "#38bdf8";
    out.textContent = lines.join("\n");
  };
  // Engineering calculator: safe recursive-descent parser (no eval).
  window.engAngleMode = "DEG";
  window.engLastAnswer = 0;
  window.engMemoryValue = 0;
  window.engExpression = "";
  window.engHistory = [];

  function engDisplay() {
    const el = document.getElementById("eng-display");
    if (el) el.textContent = window.engExpression || "0";
  }
  window.engSetMode = function (mode) {
    window.engAngleMode = mode === "RAD" ? "RAD" : "DEG";
    const d = document.getElementById("eng-deg"), r = document.getElementById("eng-rad");
    if (d) d.classList.toggle("active", window.engAngleMode === "DEG");
    if (r) r.classList.toggle("active", window.engAngleMode === "RAD");
  };
  window.engPress = function (v) {
    if (v === "Ans") v = String(window.engLastAnswer);
    if (v === "±") {
      const m = window.engExpression.match(/(-?\d*\.?\d+)$/);
      if (m) window.engExpression = window.engExpression.slice(0, -m[0].length) + (m[0][0] === "-" ? m[0].slice(1) : "-" + m[0]);
      else window.engExpression += "-";
    } else {
      if (!window.engExpression && /^[+*/^%!]$/.test(v)) return;
      if (window.engExpression === "0" && /^[0-9.]$/.test(v)) window.engExpression = v;
      else window.engExpression += v;
    }
    engDisplay();
  };
  window.engClear = function () {
    window.engExpression = "";
    const r = document.getElementById("eng-result"); if (r) r.textContent = "Очищено";
    engDisplay();
  };
  window.engDelete = function () {
    window.engExpression = window.engExpression.slice(0, -1);
    engDisplay();
  };
  window.engMemory = function (action) {
    if (action === "MC") window.engMemoryValue = 0;
    if (action === "MR") window.engPress(String(window.engMemoryValue));
    if (action === "M+") window.engMemoryValue += window.engLastAnswer;
    const r = document.getElementById("eng-result");
    if (r) r.textContent = action === "MC" ? "Память очищена" : action === "MR" ? "Значение памяти вставлено" : "Добавлено в память: " + window.engMemoryValue;
  };
  function engParse(source) {
    const s = source.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s+/g, "");
    let i = 0;
    const peek = () => s[i] || "";
    const eat = (c) => { if (s.slice(i, i + c.length) === c) { i += c.length; return true; } return false; };
    const number = () => {
      const start = i;
      while (/[0-9.]/.test(peek())) i++;
      if (peek() === "e" || peek() === "E") { i++; if (peek() === "+" || peek() === "-") i++; while (/[0-9]/.test(peek())) i++; }
      const n = Number(s.slice(start, i));
      if (!Number.isFinite(n) || start === i) throw Error("Некорректное число");
      return n;
    };
    const primary = () => {
      if (eat("+")) return primary();
      if (eat("-")) return -primary();
      if (eat("(")) { const v = add(); if (!eat(")")) throw Error("Не закрыта скобка"); return v; }
      if (/[0-9.]/.test(peek())) return number();
      const idStart = i; while (/[a-z]/i.test(peek())) i++;
      if (i > idStart) {
        const id = s.slice(idStart, i).toLowerCase();
        if (id === "pi") return Math.PI;
        if (id === "e") return Math.E;
        if (id === "ans") return window.engLastAnswer;
        if (!eat("(")) throw Error("После функции нужны скобки");
        const x = add(); if (!eat(")")) throw Error("Не закрыта скобка");
        const a = window.engAngleMode === "DEG" ? x * Math.PI / 180 : x;
        let value;
        if (id === "sin") value = Math.sin(a);
        else if (id === "cos") value = Math.cos(a);
        else if (id === "tan") { if (Math.abs(Math.cos(a)) < 1e-12) throw Error("Тангенс не определён"); value = Math.tan(a); }
        else if (id === "asin") value = Math.asin(x) * (window.engAngleMode === "DEG" ? 180 / Math.PI : 1);
        else if (id === "acos") value = Math.acos(x) * (window.engAngleMode === "DEG" ? 180 / Math.PI : 1);
        else if (id === "atan") value = Math.atan(x) * (window.engAngleMode === "DEG" ? 180 / Math.PI : 1);
        else if (id === "sqrt") value = Math.sqrt(x);
        else if (id === "log") value = Math.log10(x);
        else if (id === "ln") value = Math.log(x);
        else if (id === "exp") value = Math.exp(x);
        else if (id === "abs") value = Math.abs(x);
        else throw Error("Неизвестная функция: " + id);
        if (!Number.isFinite(value)) throw Error("Недопустимое значение функции");
        return value;
      }
      throw Error("Ожидалось число или функция");
    };
    const postfix = () => {
      let v = primary();
      while (true) {
        if (eat("!")) { if (v < 0 || v > 170 || Math.floor(v) !== v) throw Error("Факториал доступен для целых от 0 до 170"); let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; }
        else if (eat("%")) v /= 100;
        else break;
      }
      return v;
    };
    const power = () => { let v = postfix(); if (eat("^")) v = Math.pow(v, power()); return v; };
    const mul = () => { let v = power(); while (true) { if (eat("*")) v *= power(); else if (eat("/")) { const d = power(); if (d === 0) throw Error("Деление на ноль"); v /= d; } else break; } return v; };
    const add = () => { let v = mul(); while (true) { if (eat("+")) v += mul(); else if (eat("-")) v -= mul(); else break; } return v; };
    const result = add();
    if (i !== s.length) throw Error("Лишний символ: " + s[i]);
    if (!Number.isFinite(result)) throw Error("Результат вне допустимого диапазона");
    return result;
  }
  window.engCalculate = function () {
    const expr = window.engExpression;
    const out = document.getElementById("eng-result");
    if (!expr) { if (out) out.textContent = "Введите выражение"; return; }
    try {
      const value = engParse(expr);
      window.engLastAnswer = value;
      const formatted = Number(value.toPrecision(12)).toString();
      window.engHistory.unshift(expr + " = " + formatted);
      window.engHistory = window.engHistory.slice(0, 8);
      const hist = document.getElementById("eng-history");
      if (hist) hist.textContent = window.engHistory.join("\n");
      if (out) out.textContent = "Результат: " + formatted;
      window.engExpression = formatted;
      engDisplay();
    } catch (e) {
      if (out) out.textContent = "Ошибка: " + (e && e.message ? e.message : "проверьте выражение");
    }
  };

})();
/* Новый калькулятор в разделе «Финансы» */
;(function () {
  const orig = window.renderFinanceModule;
  if (!orig) return;
  window.renderFinanceModule = function (lang) {
    const html = orig(lang);
    setTimeout(function () {
      const box = document.getElementById("ft-8");
      if (box) box.innerHTML = '<iframe src="calculator.html?v=1" title="Калькулятор" style="width:100%;height:800px;border:0;border-radius:16px;"></iframe>';
    }, 0);
    return html;
  };
})();
