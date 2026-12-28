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
    const baseEl = document.getElementById("fin-base-cur");
    const priority = ["RUB", "USD", "EUR", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "KZT", "UZS", "USDT", "BTC", "ETH", "TON", "SOL", "BNB", "XRP", "TRX", "DOGE", "LTC"];
    const allCodes = Object.keys(usdRates).filter(isValidCode).sort();
    const sorted = priority.filter((c) => usdRates[c]).concat(allCodes.filter((c) => priority.indexOf(c) === -1));
    if (fEl) syncSelectOptions(fEl, sorted, "USD");
    if (tEl) syncSelectOptions(tEl, sorted, "RUB");
    if (baseEl) {
      const fiatPriority = ["RUB", "USD", "EUR", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "JPY", "KZT", "UZS"];
      const allFiat = allCodes.filter((c) => !CRYPTO_IDS[c]);
      const sortedFiat = fiatPriority.filter((c) => usdRates[c]).concat(allFiat.filter((c) => fiatPriority.indexOf(c) === -1));
      syncSelectOptions(baseEl, sortedFiat, "RUB");
    }
  }
  const CUR_INFO = {
    USD: { f: "🇺🇸", s: "$" }, EUR: { f: "🇪🇺", s: "€" }, RUB: { f: "🇷🇺", s: "₽" },
    EGP: { f: "🇪🇬", s: "ج.م" }, SAR: { f: "🇸🇦", s: "﷼" }, AED: { f: "🇦🇪", s: "د.إ" },
    TRY: { f: "🇹🇷", s: "₺" }, GBP: { f: "🇬🇧", s: "£" }, CNY: { f: "🇨🇳", s: "¥" },
    JPY: { f: "🇯🇵", s: "¥" }, KZT: { f: "🇰🇿", s: "₸" }, UZS: { f: "🇺🇿", s: "сўм" },
    INR: { f: "🇮🇳", s: "₹" }, KWD: { f: "🇰🇼", s: "د.ك" }, QAR: { f: "🇶🇦", s: "ر.ق" },
    BHD: { f: "🇧🇭", s: "د.ب" }, OMR: { f: "🇴🇲", s: "ر.ع" }, JOD: { f: "🇯🇴", s: "د.ا" },
    CHF: { f: "🇨🇭", s: "₣" }, CAD: { f: "🇨🇦", s: "C$" }, AUD: { f: "🇦🇺", s: "A$" },
    KRW: { f: "🇰🇷", s: "₩" }, BRL: { f: "🇧🇷", s: "R$" }, GEL: { f: "🇬🇪", s: "₾" },
    AZN: { f: "🇦🇿", s: "₼" }, AMD: { f: "🇦🇲", s: "֏" }, KGS: { f: "🇰🇬", s: "сом" },
    TJS: { f: "🇹🇯", s: "ЅМ" }, BYN: { f: "🇧🇾", s: "Br" }, UAH: { f: "🇺🇦", s: "₴" },
    PLN: { f: "🇵🇱", s: "zł" }, SEK: { f: "🇸🇪", s: "kr" }, NOK: { f: "🇳🇴", s: "kr" },
    THB: { f: "🇹🇭", s: "฿" }, VND: { f: "🇻🇳", s: "₫" }, IDR: { f: "🇮🇩", s: "Rp" },
    MYR: { f: "🇲🇾", s: "RM" }, SGD: { f: "🇸🇬", s: "S$" }, HKD: { f: "🇭🇰", s: "HK$" },
    ILS: { f: "🇮🇱", s: "₪" }, IQD: { f: "🇮🇶", s: "ع.د" }, IRR: { f: "🇮🇷", s: "﷼" },
    MAD: { f: "🇲🇦", s: "د.م" }, DZD: { f: "🇩🇿", s: "د.ج" }, TND: { f: "🇹🇳", s: "د.ت" },
    NGN: { f: "🇳🇬", s: "₦" }, ZAR: { f: "🇿🇦", s: "R" }, MXN: { f: "🇲🇽", s: "Mex$" },
    XAF: { f: "🇨🇲", s: "CFA" }, XOF: { f: "🇸🇳", s: "CFA" }, XCD: { f: "🇦🇬", s: "EC$" }
  };

  const CRYPTO_BADGES = {
    BTC: { ch: "₿", bg: "#f7931a", fg: "#fff" }, ETH: { ch: "Ξ", bg: "#627eea", fg: "#fff" },
    TON: { ch: "▼", bg: "#0098ea", fg: "#fff" }, SOL: { ch: "S", bg: "#9945ff", fg: "#14f195" },
    USDT: { ch: "₮", bg: "#26a17b", fg: "#fff" }, BNB: { ch: "❖", bg: "#f3ba2f", fg: "#181a20" },
    XRP: { ch: "✕", bg: "#23292f", fg: "#38bdf8" }, TRX: { ch: "◈", bg: "#ef0027", fg: "#fff" },
    DOGE: { ch: "Ð", bg: "#c2a633", fg: "#fff" }, LTC: { ch: "Ł", bg: "#345d9d", fg: "#fff" }
  };

  function getCountryFlag(code) {
    if (CUR_INFO[code]) return CUR_INFO[code].f;
    if (!code || code.length < 2) return "🏳️";
    const c1 = code.charCodeAt(0) - 65 + 0x1F1E6;
    const c2 = code.charCodeAt(1) - 65 + 0x1F1E6;
    return (c1 >= 0x1F1E6 && c1 <= 0x1F1FF && c2 >= 0x1F1E6 && c2 <= 0x1F1FF) ? String.fromCodePoint(c1, c2) : "🏳️";
  }

  function getCurSymbol(code) {
    if (CUR_INFO[code]) return CUR_INFO[code].s;
    if (code && code.endsWith("D")) return "$";
    if (code && code.endsWith("P")) return "£";
    if (code && code.endsWith("R")) return "R";
    if (code && code.endsWith("K")) return "kr";
    return code;
  }

  const renderFlagImg = (code) => "<span style='display:inline-block;font-size:7.5mm;line-height:1;margin-right:6px;vertical-align:middle;'>" + getCountryFlag(code) + "</span>";
  const renderBigSym = (sym) => "<span style='display:inline-block;font-size:7.5mm;line-height:1;font-weight:900;color:#f59e0b;vertical-align:middle;margin-left:3.5mm;'>" + sym + "</span>";
  const renderCryptoImg = (sym) => {
    const b = CRYPTO_BADGES[sym] || { ch: sym[0] || "C", bg: "#38bdf8", fg: "#0f172a" };
    return "<span style='display:inline-flex;align-items:center;justify-content:center;width:7.5mm;height:7.5mm;border-radius:50%;background:" + b.bg + ";color:" + b.fg + ";font-size:4.8mm;font-weight:900;margin-right:6px;flex-shrink:0;'>" + b.ch + "</span>";
  };

  function formatMoney(val, base, isCrypto) {
    const badge = "<span style='display:inline-flex;align-items:center;margin-left:3.5mm;'>" + renderFlagImg(base) + "<span style='font-size:7.5mm;line-height:1;font-weight:900;color:#f59e0b;'>" + getCurSymbol(base) + "</span></span>";
    if (!Number.isFinite(val) || val <= 0) return "0.00" + badge;
    const s = (isCrypto && val >= 100) ? Math.round(val).toLocaleString("ru-RU") : (val >= 1 ? val.toFixed(2) : (val >= 0.01 ? val.toFixed(4) : val.toFixed(5)));
    return s + badge;
  }

  window.updateLiveBoardUI = function () {
    const listEl = document.getElementById("fin-rates-grid");
    const statusEl = document.getElementById("fin-rates-status");
    const baseEl = document.getElementById("fin-base-cur");
    const searchEl = document.getElementById("fin-rate-search");
    if (!listEl) return;

    const curLng = getCurLang();
    const base = (baseEl && isValidCode(baseEl.value)) ? baseEl.value : "RUB";
    const baseRate = usdRates[base] > 0 ? usdRates[base] : 1;
    const T = {
      en: { live: "● Live Market", off: "● Backup Rates", fiat: "World Currencies (in " + base + ")", crypto: "Crypto (in " + base + ")" },
      ru: { live: "● Биржа онлайн", off: "● Резервный курс", fiat: "Мировые валюты (в " + base + ")", crypto: "Криптовалюты (в " + base + ")" },
      ar: { live: "● أسعار السوق المباشرة", off: "● أسعار احتياطية", fiat: "العملات العالمية (" + base + ")", crypto: "العملات الرقمية (" + base + ")" }
    }[curLng];

    if (statusEl) {
      statusEl.style.color = isRatesLive ? "#22c55e" : "#f59e0b";
      statusEl.textContent = (isRatesLive ? T.live : T.off) + " • " + lastUpdateStr;
    }

    const q = searchEl ? searchEl.value.trim().toUpperCase() : "";
    const cryptoSyms = Object.keys(CRYPTO_IDS);
    const popularFiat = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "JPY", "KZT", "UZS", "INR", "KWD", "QAR", "BHD", "OMR", "JOD", "CHF", "CAD", "AUD"];
    const allFiat = Object.keys(usdRates).filter((c) => isValidCode(c) && cryptoSyms.indexOf(c) === -1).sort();
    const orderedFiat = popularFiat.filter((c) => usdRates[c]).concat(allFiat.filter((c) => popularFiat.indexOf(c) === -1));
    const filteredCrypto = cryptoSyms.filter((c) => !q || c.indexOf(q) !== -1);
    const filteredFiat = orderedFiat.filter((c) => c !== base && (!q || c.indexOf(q) !== -1));

    const card = (lbl, val) => "<div style='background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;'><div style='font-size:19px;color:#cbd5e1;font-weight:800;display:flex;align-items:center;flex-wrap:wrap;'>" + lbl + "</div><div style='font-size:21px;color:#38bdf8;font-weight:900;display:flex;align-items:center;flex-wrap:wrap;word-break:break-word;'>" + val + "</div></div>";
    let html = "";
    if (filteredFiat.length) {
      html += "<div style='font-size:15px;color:#94a3b8;margin:8px 0;font-weight:800;'>" + T.fiat + "</div><div style='display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-height:380px;overflow-y:auto;padding-right:2px;margin-bottom:14px;'>";
      html += filteredFiat.map((code) => {
        const sym = getCurSymbol(code);
        return card(renderFlagImg(code) + "1 " + code + (sym !== code ? renderBigSym(sym) : ""), formatMoney(baseRate / (usdRates[code] > 0 ? usdRates[code] : 1), base, false));
      }).join("") + "</div>";
    }
    if (filteredCrypto.length) {
      html += "<div style='font-size:15px;color:#94a3b8;margin:8px 0;font-weight:800;'>" + T.crypto + "</div><div style='display:grid;grid-template-columns:repeat(2,1fr);gap:8px;'>";
      html += filteredCrypto.map((sym) => card(renderCryptoImg(sym) + sym, formatMoney((1 / (usdRates[sym] > 0 ? usdRates[sym] : 1)) * baseRate, base, true))).join("") + "</div>";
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
      if (!document.getElementById("fin-rates-grid")) { clearInterval(liveTimer); liveTimer = null; return; }
      window.refreshAllRates();
    }, 30000);
  }
    window.renderFinanceModule = function (lang) {
    const curLng = getCurLang(lang);
    window.finLang = curLng;

    const L = {
      en: {
        t: "💰 Finance Suite (8 Tools)",
        m: ["1. 🏦 Loan / Mortgage", "2. 📈 Deposit / Compound", "3. 📊 Margin & Profit", "4. 💱 Currency & Crypto", "5. 🧾 Tax / Commission", "6. 🎯 Savings Goal", "7. ⚖️ Break-Even Point", "8. 🔢 Engineering Calculator"],
        amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price",
        tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month", calc: "Calculate",
        liveTitle: "📡 All World Currencies & Crypto (Live)", searchPh: "Search currency (EUR, TRY, EGP, BTC)...", upd: "Refresh"
      },
      ru: {
        t: "💰 Финансы (8 калькуляторов)",
        m: ["1. 🏦 Кредит / Ипотека", "2. 📈 Вклад / Сложный %", "3. 📊 Наценка и Маржа", "4. 💱 Конвертер Валют и Крипты", "5. 🧾 Налоги и Комиссии", "6. 🎯 Цель накоплений", "7. ⚖️ Точка безубыточности", "8. 🔢 Инженерный калькулятор"],
        amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи",
        tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес", calc: "Рассчитать",
        liveTitle: "📡 Курсы всех мировых валют и крипты", searchPh: "Поиск валюты (EUR, TRY, EGP, TON)...", upd: "Обновить"
      },
      ar: {
        t: "💰 المالية (8 حاسبات)",
        m: ["1. 🏦 القروض والتمويل", "2. 📈 الادخار والفائدة المركبة", "3. 📊 هامش الربح", "4. 💱 محول العملات والكريبتو", "5. 🧾 الضرائب والعمولات", "6. 🎯 هدف الادخار", "7. ⚖️ نقطة التعادل", "8. 🔢 الحاسبة الهندسية"],
        amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع",
        tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً", calc: "احسب",
        liveTitle: "📡 أسعار جميع العملات والكريبتو مباشرة", searchPh: "ابحث عن عملة (SAR, EGP, EUR, BTC)...", upd: "تحديث"
      }
    }[curLng];

    const mkInp = (id, ph) => "<input id='" + id + "' type='number' inputmode='decimal' placeholder='" + ph + "' style='width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:16px;'>";
    const mkBtn = (fn) => "<button type='button' onclick='" + fn + "' style='width:100%;padding:12px;border-radius:10px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:16px;cursor:pointer;'>" + L.calc + "</button>";
    const opts = L.m.map((name, i) => "<option value='" + (i + 1) + "'>" + name + "</option>").join("");
    const initCurs = ["USD", "EUR", "RUB", "EGP", "SAR", "AED", "TRY", "GBP", "CNY", "KZT", "UZS", "USDT", "BTC", "ETH", "TON", "SOL"].map((c) => "<option value='" + c + "'>" + c + "</option>").join("");
    const baseOpts = ["RUB", "USD", "EUR", "EGP", "SAR", "AED"].map((c) => "<option value='" + c + "'>" + c + "</option>").join("");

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
      "<div id='ft-8' style='display:none;'></div>" +
      "<div id='fin-res' style='margin-top:16px;padding:14px;border-radius:10px;background:#0f172a;border:1px solid #334155;font-size:15px;line-height:1.6;display:none;'></div>" +
      "<div style='margin-top:18px;padding:14px;border-radius:14px;background:#0f172a;border:1px solid #334155;'>" +
        "<div style='display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;'>" +
          "<span style='font-size:16px;font-weight:800;color:#f8fafc;'>" + L.liveTitle + "</span>" +
          "<button type='button' onclick='refreshAllRates()' style='background:#334155;color:#38bdf8;border:1px solid #475569;border-radius:8px;padding:7px 12px;font-size:15px !important;font-weight:800;cursor:pointer;width:auto !important;max-width:100%;flex-shrink:0;'>🔄 " + L.upd + "</button>" +
        "</div>" +
        "<div id='fin-rates-status' style='font-size:14px;color:#22c55e;margin-bottom:10px;'>⏳...</div>" +
        "<div style='display:flex;gap:8px;margin-bottom:10px;'>" +
          "<select id='fin-base-cur' onchange='updateLiveBoardUI()' style='width:95px;padding:10px;border-radius:10px;background:#1e293b;color:#38bdf8;border:1px solid #475569;font-size:16px;font-weight:800;'>" + baseOpts + "</select>" +
          "<input id='fin-rate-search' oninput='updateLiveBoardUI()' placeholder='" + L.searchPh + "' style='flex:1;padding:10px;border-radius:10px;background:#1e293b;color:#fff;border:1px solid #475569;font-size:16px;'>" +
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

(function () {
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
