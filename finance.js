/* AURA ONE — Finance Suite (7 Calculators + Engineering Calculator + Large Live Rates) */
(function () {
  "use strict";

  window.finLang = "en";
  let liveTimer = null;
  let initTimer = null;
  let boardSeq = 0;
  let calcDegMode = true;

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
      return fetch(url).then(function (x) { return x.ok ? x.json() : null; }).catch(function () { return null; });
    }
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, ms);
    return fetch(url, { signal: controller.signal })
      .then(function (x) { return x.ok ? x.json() : null; })
      .catch(function () { return null; })
      .finally(function () { clearTimeout(timer); });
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
        Object.keys(fxData.rates).forEach(function (code) {
          const rate = Number(fxData.rates[code]);
          if (isValidCode(code) && Number.isFinite(rate) && rate > 0) next[code] = rate;
        });
        ok = true;
      }
      if (cgData && typeof cgData === "object") {
        Object.keys(CRYPTO_IDS).forEach(function (sym) {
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
    lastUpdateStr = [now.getHours(), now.getMinutes(), now.getSeconds()].map(function (n) { return String(n).padStart(2, "0"); }).join(":");
    populateConverterSelects();
    return { rates: usdRates, isLive: isRatesLive };
  }

  function syncSelectOptions(selectEl, codes, fallbackVal) {
    if (!selectEl || document.activeElement === selectEl) return;
    const prev = selectEl.value || fallbackVal;
    const currentVals = Array.from(selectEl.options).map(function (o) { return o.value; });
    const same = currentVals.length === codes.length && codes.every(function (c, idx) { return currentVals[idx] === c; });
    if (!same) {
      selectEl.innerHTML = codes.map(function (c) { return "<option value='" + c + "'>" + c + "</option>"; }).join("");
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
    const sorted = priority.filter(function (c) { return usdRates[c]; }).concat(allCodes.filter(function (c) { return priority.indexOf(c) === -1; }));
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
    const allFiat = Object.keys(usdRates).filter(function (c) { return isValidCode(c) && cryptoSyms.indexOf(c) === -1; }).sort();
    const orderedFiat = popularFiat.filter(function (c) { return usdRates[c]; }).concat(allFiat.filter(function (c) { return popularFiat.indexOf(c) === -1; }));

    const filteredCrypto = cryptoSyms.filter(function (c) { return !q || c.indexOf(q) !== -1; });
    const filteredFiat = orderedFiat.filter(function (c) { return c !== base && (!q || c.indexOf(q) !== -1); });

    const card = function (label, valStr) {
      return "<div style='background:#1e293b;border:1px solid #334155;border-radius:12px;padding:12px 10px;display:flex;flex-direction:column;gap:4px;'>" +
        "<span style='font-size:19px;color:#cbd5e1;font-weight:800;line-height:1.2;'>" + label + "</span>" +
        "<span style='font-size:22px;color:#38bdf8;font-weight:900;line-height:1.2;word-break:break-all;'>" + valStr + "</span>" +
      "</div>";
    };

    let html = "";
    if (filteredCrypto.length) {
      html += "<div style='font-size:16px;color:#94a3b8;margin:8px 0;font-weight:800;'>" + T.crypto + "</div>";
      html += "<div style='display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px;'>";
      html += filteredCrypto.map(function (sym) {
        const rate = usdRates[sym] > 0 ? usdRates[sym] : 1;
        const usdPrice = 1 / rate;
        const formatted = usdPrice >= 100 ? "$" + Math.round(usdPrice).toLocaleString("en-US") : (usdPrice >= 1 ? "$" + usdPrice.toFixed(2) : "$" + usdPrice.toFixed(4));
        return card("🪙 " + sym, formatted);
      }).join("");
      html += "</div>";
    }
    if (filteredFiat.length) {
      html += "<div style='font-size:16px;color:#94a3b8;margin:8px 0;font-weight:800;'>" + T.fiat + " (1 " + base + ")</div>";
      html += "<div style='display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-height:360px;overflow-y:auto;padding-right:2px;'>";
      html += filteredFiat.map(function (code) {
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
    liveTimer = setInterval(function () {
      if (!document.getElementById("fin-rates-grid")) {
        clearInterval(liveTimer);
        liveTimer = null;
        return;
      }
      window.refreshAllRates();
    }, 30000);
  }
    function buildEngCalcHtml() {
    const calcBadgeSvg = "<svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#38bdf8' stroke-width='2' style='vertical-align:middle;margin-right:8px;'><rect x='4' y='2' width='16' height='20' rx='3' fill='#0f172a'/><rect x='7' y='5' width='10' height='4' rx='1' fill='#38bdf8' stroke='none'/><circle cx='8.5' cy='13' r='1' fill='#f8fafc' stroke='none'/><circle cx='12' cy='13' r='1' fill='#f8fafc' stroke='none'/><circle cx='15.5' cy='13' r='1' fill='#f59e0b' stroke='none'/><circle cx='8.5' cy='17' r='1' fill='#f8fafc' stroke='none'/><circle cx='12' cy='17' r='1' fill='#f8fafc' stroke='none'/><circle cx='15.5' cy='17' r='1' fill='#22c55e' stroke='none'/></svg>";
    const keys = [
      ["C", "#ef4444", "#fff"], ["⌫", "#334155", "#fff"], ["(", "#334155", "#38bdf8"], [")", "#334155", "#38bdf8"], ["÷", "#1e293b", "#f59e0b"],
      ["sin(", "#1e293b", "#38bdf8"], ["7", "#0f172a", "#fff"], ["8", "#0f172a", "#fff"], ["9", "#0f172a", "#fff"], ["×", "#1e293b", "#f59e0b"],
      ["cos(", "#1e293b", "#38bdf8"], ["4", "#0f172a", "#fff"], ["5", "#0f172a", "#fff"], ["6", "#0f172a", "#fff"], ["−", "#1e293b", "#f59e0b"],
      ["tan(", "#1e293b", "#38bdf8"], ["1", "#0f172a", "#fff"], ["2", "#0f172a", "#fff"], ["3", "#0f172a", "#fff"], ["+", "#1e293b", "#f59e0b"],
      ["√(", "#1e293b", "#38bdf8"], ["0", "#0f172a", "#fff"], [".", "#0f172a", "#fff"], ["%", "#1e293b", "#38bdf8"], ["=", "#22c55e", "#0f172a"],
      ["x²", "#1e293b", "#cbd5e1"], ["^", "#1e293b", "#cbd5e1"], ["ln(", "#1e293b", "#cbd5e1"], ["log(", "#1e293b", "#cbd5e1"], ["π", "#1e293b", "#f59e0b"]
    ];
    const btns = keys.map(function (k) {
      return "<button type='button' onclick=\"engKey('" + k[0] + "')\" style='padding:12px 2px;border-radius:10px;border:1px solid #334155;background:" + k[1] + ";color:" + k[2] + ";font-weight:800;font-size:18px !important;cursor:pointer;'>" + k[0] + "</button>";
    }).join("");

    return "<div dir='ltr' style='background:#090d16;border:1px solid #334155;border-radius:14px;padding:10px;'>" +
      "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;'>" +
        "<div style='display:flex;align-items:center;'>" +
          calcBadgeSvg +
          "<button type='button' id='eng-deg-btn' onclick='toggleEngDeg()' style='background:#1e293b;color:#f59e0b;border:1px solid #475569;border-radius:8px;padding:5px 12px;font-size:15px !important;font-weight:800;cursor:pointer;'>DEG</button>" +
        "</div>" +
        "<span id='eng-hist' style='font-size:15px;color:#94a3b8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:65%;'></span>" +
      "</div>" +
      "<input id='eng-disp' type='text' readonly value='0' style='width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#f8fafc;font-size:26px !important;font-weight:800;text-align:right;'>" +
      "<div style='display:grid;grid-template-columns:repeat(5,1fr);gap:6px;'>" + btns + "</div>" +
    "</div>";
  }

  function evalMathSafe(raw) {
    let s = String(raw || "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/√/g, "sqrt")
      .replace(/\s+/g, "");
    const openCount = (s.match(/\(/g) || new Array()).length;
    const closeCount = (s.match(/\)/g) || new Array()).length;
    if (openCount > closeCount) s += ")".repeat(openCount - closeCount);

    const tokens = new Array();
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/[0-9.]/.test(ch)) {
        let numStr = "";
        while (i < s.length && /[0-9.]/.test(s[i])) { numStr += s[i++]; }
        if ((numStr.match(/\./g) || new Array()).length > 1) throw new Error("Num");
        tokens.push({ t: "num", v: parseFloat(numStr) });
      } else if (/[a-zπ]/i.test(ch)) {
        let idStr = "";
        while (i < s.length && /[a-zπ]/i.test(s[i])) { idStr += s[i++]; }
        if (idStr === "π" || idStr === "pi") {
          tokens.push({ t: "num", v: Math.PI });
        } else if (["sin", "cos", "tan", "sqrt", "ln", "log"].indexOf(idStr) !== -1) {
          tokens.push({ t: "fn", v: idStr });
        } else {
          throw new Error("Id");
        }
      } else if ("+-*/^()%".indexOf(ch) !== -1) {
        tokens.push({ t: "op", v: ch });
        i++;
      } else {
        throw new Error("Char");
      }
    }

    const norm = new Array();
    for (let j = 0; j < tokens.length; j++) {
      const cur = tokens[j];
      const prev = norm[norm.length - 1];
      if (prev && (prev.t === "num" || (prev.t === "op" && (prev.v === ")" || prev.v === "%"))) &&
          (cur.t === "num" || cur.t === "fn" || (cur.t === "op" && cur.v === "("))) {
        norm.push({ t: "op", v: "*" });
      }
      norm.push(cur);
    }

    let pos = 0;
    function parseAdd() {
      let val = parseMul();
      while (pos < norm.length && norm[pos].t === "op" && (norm[pos].v === "+" || norm[pos].v === "-")) {
        const op = norm[pos++].v;
        const r = parseMul();
        val = (op === "+") ? (val + r) : (val - r);
      }
      return val;
    }
    function parseMul() {
      let val = parsePow();
      while (pos < norm.length && norm[pos].t === "op" && (norm[pos].v === "*" || norm[pos].v === "/")) {
        const op = norm[pos++].v;
        const r = parsePow();
        if (op === "/" && r === 0) throw new Error("Zero");
        val = (op === "*") ? (val * r) : (val / r);
      }
      return val;
    }
    function parsePow() {
      let base = parseUnary();
      if (pos < norm.length && norm[pos].t === "op" && norm[pos].v === "^") {
        pos++;
        const exp = parsePow();
        base = Math.pow(base, exp);
      }
      return base;
    }
    function parseUnary() {
      if (pos < norm.length && norm[pos].t === "op" && norm[pos].v === "+") { pos++; return parseUnary(); }
      if (pos < norm.length && norm[pos].t === "op" && norm[pos].v === "-") { pos++; return -parseUnary(); }
      return parsePostfix();
    }
    function parsePostfix() {
      let val = parsePrimary();
      while (pos < norm.length && norm[pos].t === "op" && norm[pos].v === "%") {
        pos++;
        val = val / 100;
      }
      return val;
    }
    function parsePrimary() {
      if (pos >= norm.length) throw new Error("End");
      const tk = norm[pos++];
      if (tk.t === "num") return tk.v;
      if (tk.t === "op" && tk.v === "(") {
        const v = parseAdd();
        if (pos >= norm.length || norm[pos].v !== ")") throw new Error("Paren");
        pos++;
        return v;
      }
      if (tk.t === "fn") {
        const arg = parsePrimary();
        const rad = calcDegMode ? (arg * Math.PI / 180) : arg;
        if (tk.v === "sin") return Math.sin(rad);
        if (tk.v === "cos") return Math.cos(rad);
        if (tk.v === "tan") {
          if (calcDegMode && Math.abs(arg % 180) === 90) throw new Error("Tan90");
          return Math.tan(rad);
        }
        if (tk.v === "sqrt") { if (arg < 0) throw new Error("Neg"); return Math.sqrt(arg); }
        if (tk.v === "ln") { if (arg <= 0) throw new Error("Log"); return Math.log(arg); }
        if (tk.v === "log") { if (arg <= 0) throw new Error("Log"); return Math.log10(arg); }
      }
      throw new Error("Syntax");
    }

    const result = parseAdd();
    if (pos !== norm.length || !Number.isFinite(result)) throw new Error("Invalid");
    return result;
  }
    window.toggleEngDeg = function () {
    calcDegMode = !calcDegMode;
    const btn = document.getElementById("eng-deg-btn");
    if (btn) btn.textContent = calcDegMode ? "DEG" : "RAD";
  };

  window.engKey = function (k) {
    const disp = document.getElementById("eng-disp");
    const hist = document.getElementById("eng-hist");
    if (!disp) return;
    const v = disp.value || "0";

    if (k === "C") {
      disp.value = "0";
      if (hist) hist.textContent = "";
      return;
    }
    if (k === "⌫") {
      disp.value = (v === "Error" || v.length <= 1) ? "0" : v.slice(0, -1);
      return;
    }
    if (k === "=") {
      try {
        const res = evalMathSafe(v);
        if (hist) hist.textContent = v + " =";
        disp.value = String(Number(res.toFixed(10)));
      } catch (e) {
        disp.value = "Error";
      }
      return;
    }

    const add = (k === "x²") ? "^2" : k;
    if (v === "0" || v === "Error") {
      disp.value = (add === "." || add === "^2" || add === "%" || add === "+" || add === "−" || add === "×" || add === "÷") ? ("0" + add) : add;
    } else {
      disp.value = v + add;
    }
  };

  window.renderFinanceModule = function (lang) {
    const curLng = getCurLang(lang);
    window.finLang = curLng;

    const L = {
      en: {
        t: "💰 Finance & Engineering (8 Tools)",
        m: ["1. 🏦 Loan / Mortgage", "2. 📈 Deposit / Compound", "3. 📊 Margin & Profit", "4. 💱 Currency & Crypto", "5. 🧾 Tax / Commission", "6. 🎯 Savings Goal", "7. ⚖️ Break-Even Point", "8. 🔢 Engineering Calculator"],
        amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price",
        tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month", calc: "Calculate",
        liveTitle: "📡 World Currencies & Crypto", searchPh: "Search (EUR, TRY, EGP, BTC)...", upd: "Refresh"
      },
      ru: {
        t: "💰 Финансы и Инженерный расчёт (8)",
        m: ["1. 🏦 Кредит / Ипотека", "2. 📈 Вклад / Сложный %", "3. 📊 Наценка и Маржа", "4. 💱 Конвертер Валют и Крипты", "5. 🧾 Налоги и Комиссии", "6. 🎯 Цель накоплений", "7. ⚖️ Точка безубыточности", "8. 🔢 Инженерный калькулятор"],
        amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи",
        tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес", calc: "Рассчитать",
        liveTitle: "📡 Курсы валют и крипты", searchPh: "Поиск (EUR, TRY, EGP, TON)...", upd: "Обновить"
      },
      ar: {
        t: "💰 المالية والحاسبة العلمية (8 أدوات)",
        m: ["1. 🏦 القروض والتمويل", "2. 📈 الادخار والفائدة المركبة", "3. 📊 هامش الربح", "4. 💱 محول العملات والكريبتو", "5. 🧾 الضرائب والعمولات", "6. 🎯 هدف الادخار", "7. ⚖️ نقطة التعادل", "8. 🔢 الحاسبة الهندسية والعلمية"],
        amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع",
        tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً", calc: "احسب",
        liveTitle: "📡 أسعار العملات والكريبتو", searchPh: "بحث (SAR, EGP, EUR, BTC)...", upd: "تحديث"
      }
    }[curLng];

    const mkInp = function (id, ph) { return "<input id='" + id + "' type='number' inputmode='decimal' placeholder='" + ph + "' style='width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:18px;'>"; };
    const mkBtn = function (fn) { return "<button type='button' onclick='" + fn + "' style='width:100%;padding:14px;border-radius:10px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:18px;cursor:pointer;'>" + L.calc + "</button>"; };
    const opts = L.m.map(function (name, i) { return "<option value='" + (i + 1) + "'>" + name + "</option>"; }).join("");
    const initCurs = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "KZT", "UZS", "USDT", "BTC", "ETH", "TON", "SOL"].map(function (c) { return "<option value='" + c + "'>" + c + "</option>"; }).join("");
    const baseOpts = ["USD", "EUR", "RUB", "EGP", "SAR", "AED"].map(function (c) { return "<option value='" + c + "'>" + c + "</option>"; }).join("");

    if (initTimer) clearTimeout(initTimer);
    initTimer = setTimeout(function () {
      initTimer = null;
      populateConverterSelects();
      startFinLiveLoop();
    }, 50);

    return "<h2 style='margin-bottom:12px;font-size:21px;'>" + L.t + "</h2>" +
      "<select id='fin-sel' onchange='switchFinTool(this.value)' style='width:100%;padding:12px;margin-bottom:16px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:18px;font-weight:700;'>" + opts + "</select>" +
      "<div id='ft-1'>" + mkInp("f1-a", L.amt) + mkInp("f1-r", L.rate) + mkInp("f1-m", L.mon) + mkBtn("runFin(1)") + "</div>" +
      "<div id='ft-2' style='display:none;'>" + mkInp("f2-a", L.amt) + mkInp("f2-r", L.rate) + mkInp("f2-m", L.mon) + mkBtn("runFin(2)") + "</div>" +
      "<div id='ft-3' style='display:none;'>" + mkInp("f3-c", L.cost) + mkInp("f3-s", L.sell) + mkBtn("runFin(3)") + "</div>" +
      "<div id='ft-4' style='display:none;'>" + mkInp("f4-a", L.amt) +
        "<div style='display:flex;gap:8px;margin-bottom:12px;'>" +
          "<select id='f4-from' style='flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:18px;'>" + initCurs + "</select>" +
          "<select id='f4-to' style='flex:1;padding:12px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:18px;'>" + initCurs + "</select>" +
        "</div>" + mkBtn("runFin(4)") + "</div>" +
      "<div id='ft-5' style='display:none;'>" + mkInp("f5-a", L.amt) + mkInp("f5-t", L.tax) + mkBtn("runFin(5)") + "</div>" +
      "<div id='ft-6' style='display:none;'>" + mkInp("f6-g", L.goal) + mkInp("f6-p", L.perMon) + mkInp("f6-r", L.rate) + mkBtn("runFin(6)") + "</div>" +
      "<div id='ft-7' style='display:none;'>" + mkInp("f7-f", L.fix) + mkInp("f7-s", L.sell) + mkInp("f7-c", L.cost) + mkBtn("runFin(7)") + "</div>" +
      "<div id='ft-8' style='display:none;'>" + buildEngCalcHtml() + "</div>" +
      "<div id='fin-res' style='margin-top:16px;padding:14px;border-radius:10px;background:#0f172a;border:1px solid #334155;font-size:18px;line-height:1.6;display:none;'></div>" +
      "<div style='margin-top:18px;padding:12px;border-radius:14px;background:#0f172a;border:1px solid #334155;'>" +
        "<div style='display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;'>" +
          "<span style='font-size:17px;font-weight:800;color:#f8fafc;'>" + L.liveTitle + "</span>" +
          "<button type='button' onclick='refreshAllRates()' style='background:#334155;color:#38bdf8;border:1px solid #475569;border-radius:10px;padding:8px 14px;font-size:15px !important;font-weight:800;cursor:pointer;flex-shrink:0;max-width:100%;'>🔄 " + L.upd + "</button>" +
        "</div>" +
        "<div id='fin-rates-status' style='font-size:15px;color:#22c55e;margin-bottom:10px;font-weight:700;'>⏳...</div>" +
        "<div style='display:flex;gap:8px;margin-bottom:12px;'>" +
          "<select id='fin-base-cur' onchange='updateLiveBoardUI()' style='width:105px;padding:10px;border-radius:10px;background:#1e293b;color:#38bdf8;border:1px solid #475569;font-size:17px;font-weight:800;'>" + baseOpts + "</select>" +
          "<input id='fin-rate-search' oninput='updateLiveBoardUI()' placeholder='" + L.searchPh + "' style='flex:1;padding:10px;border-radius:10px;background:#1e293b;color:#fff;border:1px solid #475569;font-size:17px;'>" +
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
    const getV = function (el) { const n = document.getElementById(el); return n ? (parseFloat(n.value) || 0) : 0; };
    const curLng = getCurLang();

    const R = {
      en: { mo: "Monthly payment:", tot: "Total payout:", ov: "Overpayment:", fin: "Final amount:", pr: "Profit:", mk: "Markup:", mg: "Margin:", ld: "Loading rates...", live: "● Live market rate", off: "● Backup rate", fee: "Fee:", tm: "Time needed:", mos: "months", yrs: "yrs", over50: "Over 50 years", be: "Break-Even Sales:", un: "units/mo", rev: "Revenue needed:" },
      ru: { mo: "Платёж в месяц:", tot: "Общая выплата:", ov: "Переплата:", fin: "Итоговая сумма:", pr: "Прибыль:", mk: "Наценка:", mg: "Маржа:", ld: "Загрузка курса...", live: "● Актуальный рыночный курс", off: "● Резервный курс", fee: "Сумма %:", tm: "Понадобится времени:", mos: "мес.", yrs: "лет", over50: "Более 50 лет", be: "Точка безубыточности:", un: "шт./мес", rev: "Нужная выручка:" },
      ar: { mo: "القسط الشهري:", tot: "إجمالي المدفوعات:", ov: "إجمالي الفائدة:", fin: "المبلغ النهائي:", pr: "الربح:", mk: "نسبة الزيادة:", mg: "هامش الربح:", ld: "جاري تحميل الأسعار...", live: "● سعر السوق المباشر", off: "● سعر احتياطي", fee: "قيمة النسبة:", tm: "المدة المطلوبة:", mos: "شهر", yrs: "سنة", over50: "أكثر من 50 سنة", be: "نقطة التعادل:", un: "وحدة/شهر", rev: "الإيراد المطلوب:" }
    }[curLng];

    const lines = new Array();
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
})();
