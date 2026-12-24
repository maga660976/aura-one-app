/* AURA ONE — Family Club & Wallet */
(function () {
  "use strict";

  const BOT_USER = "AuraOneSuper_bot";
  const MAX_GEMS = 9999999;

  function normLang(lng) {
    const raw = lng || window.lang || (document.documentElement && document.documentElement.lang) || "en";
    const s = String(raw).toLowerCase().slice(0, 2);
    return (s === "ru" || s === "ar" || s === "en") ? s : "en";
  }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function readJsonArray(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeJsonSafe(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function readGems() {
    try {
      const raw = localStorage.getItem("aura_gems");
      if (raw === null) return 10;
      const n = parseInt(raw, 10);
      return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_GEMS) : 0;
    } catch (_) {
      return 10;
    }
  }

  function writeGems(n) {
    const safe = Math.min(Math.max(0, Math.trunc(Number(n) || 0)), MAX_GEMS);
    try {
      localStorage.setItem("aura_gems", String(safe));
    } catch (_) {}
    return safe;
  }

  function mk(tag, css, parent, text) {
    const el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (text !== undefined) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }

  window.renderClub = function (lang) {
    const curLng = normLang(lang);
    const L = {
      en: {
        t: "🤝 Respectful Family Club",
        sub: "Strict moderation: serious intentions only.",
        name: "Your Name",
        age: "Age (18+)",
        city: "City / Country",
        goal: ["Serious Marriage", "Family & Friendship"],
        bio: "About yourself...",
        btn: "Publish Profile"
      },
      ru: {
        t: "🤝 Клуб серьёзных знакомств",
        sub: "Жёсткая авто-модерация: запрещены мат, пошлость и ссылки.",
        name: "Ваше имя",
        age: "Возраст (18+)",
        city: "Город / Страна",
        goal: ["Создание семьи / Брак", "Серьёзные отношения"],
        bio: "Расскажите о себе и ценностях...",
        btn: "Опубликовать анкету"
      },
      ar: {
        t: "🤝 نادي التعارف الراقي والزواج",
        sub: "رقابة صارمة: للتعارف الجاد وبناء الأسرة فقط.",
        name: "الاسم",
        age: "العمر (+18)",
        city: "المدينة / الدولة",
        goal: ["الزواج وتكوين أسرة", "تعارف جاد ومحترم"],
        bio: "اكتب نبذة محترمة عن نفسك...",
        btn: "نشر الملف"
      }
    }[curLng];

    const gOpts = L.goal.map(g => `<option value="${escHtml(g)}">${escHtml(g)}</option>`).join("");
    const dir = curLng === "ar" ? "rtl" : "ltr";

    return `<div dir="${dir}">
      <h2 style='margin-bottom:8px;font-size:22px;margin-top:0;'>${escHtml(L.t)}</h2>
      <p style='font-size:15px;color:#f59e0b;margin-bottom:14px;'>🛡️ ${escHtml(L.sub)}</p>
      <input id='cl-name' class='inp' maxlength='60' placeholder='${escHtml(L.name)}'>
      <div style='display:flex;gap:8px;'>
        <input id='cl-age' class='inp' type='number' min='18' max='120' placeholder='${escHtml(L.age)}'>
        <input id='cl-city' class='inp' maxlength='80' placeholder='${escHtml(L.city)}'>
      </div>
      <select id='cl-goal' class='inp'>${gOpts}</select>
      <textarea id='cl-bio' class='inp' rows='3' maxlength='400' placeholder='${escHtml(L.bio)}'></textarea>
      <button id='cl-submit' type='button' class='cbtn'>${escHtml(L.btn)}</button>
      <div id='cl-res' class='resbox'></div>
      <div id='cl-feed' style='margin-top:16px;'></div>
    </div>`;
  };

  window.bindClubEvents = function () {
    const curLng = normLang();
    const btn = document.getElementById("cl-submit");
    if (!btn) return;
    const msgs = {
      en: { ok: "✅ Published!", bad: "⛔ Blocked by Safety Filter.", ageErr: "⚠️ Age must be between 18 and 120.", fillErr: "⚠️ Please fill in all fields.", dupErr: "⚠️ Duplicate profile." },
      ru: { ok: "✅ Анкета опубликована!", bad: "⛔ Отклонено фильтром безопасности.", ageErr: "⚠️ Возраст должен быть от 18 до 120 лет.", fillErr: "⚠️ Заполните все поля анкеты.", dupErr: "⚠️ Такая анкета уже опубликована." },
      ar: { ok: "✅ تم النشر بنجاح!", bad: "⛔ تم الرفض بواسطة الحماية.", ageErr: "⚠️ يجب أن يكون العمر بين 18 و120.", fillErr: "⚠️ يرجى تعبئة جميع الحقول.", dupErr: "⚠️ الملف مكرر." }
    }[curLng];

    btn.onclick = function () {
      window.submitClub(msgs.ok, msgs.bad, msgs.ageErr, msgs.fillErr, msgs.dupErr);
    };
  };

  window.submitClub = function (okMsg, badMsg, ageErrMsg, fillErrMsg, dupErrMsg) {
    const nEl = document.getElementById("cl-name");
    const aEl = document.getElementById("cl-age");
    const cEl = document.getElementById("cl-city");
    const gEl = document.getElementById("cl-goal");
    const bEl = document.getElementById("cl-bio");
    const out = document.getElementById("cl-res");
    if (!nEl || !aEl || !cEl || !gEl || !bEl || !out) return;

    const n = nEl.value.trim();
    const a = parseInt(aEl.value, 10);
    const c = cEl.value.trim();
    const g = gEl.value;
    const b = bEl.value.trim();

    out.style.display = "block";
    out.replaceChildren();

    if (!n || !c || !b) {
      mk("span", "color:#f59e0b;font-weight:700;", out, fillErrMsg || "Fill all fields.");
      return;
    }
    if (!Number.isFinite(a) || a < 18 || a > 120) {
      mk("span", "color:#f59e0b;font-weight:700;", out, ageErrMsg || "18+");
      return;
    }

    const full = (n + " " + c + " " + b).toLowerCase();
    const banned = /(http|www|\.ru|\.com|t\.me|@|sex|porn|nude|escort|хуй|пизд|бля|сук|еба|шлюх|секс|порно|интим|جنس|سكس|اباحي)/i;
    if (banned.test(full)) {
      mk("span", "color:#ef4444;font-weight:700;", out, badMsg || "Blocked");
      return;
    }

    const list = readJsonArray("aura_club");
    const top = list[0];
    if (top && top.n === n && top.a === a && top.c === c && top.g === g && top.b === b) {
      mk("span", "color:#f59e0b;font-weight:700;", out, dupErrMsg || "Duplicate.");
      return;
    }

    list.unshift({ n, a, c, g, b });
    writeJsonSafe("aura_club", list.slice(0, 100));

    mk("span", "color:#22c55e;font-weight:700;", out, okMsg || "Published");
    nEl.value = "";
    aEl.value = "";
    cEl.value = "";
    bEl.value = "";
    window.renderClubFeed();
  };

  window.renderClubFeed = function () {
    const feed = document.getElementById("cl-feed");
    if (!feed || !feed.isConnected) return;
    const list = readJsonArray("aura_club");
    const base = [
      { n: "Амина", a: 27, c: "Каир / Египет", g: "Создание семьи / Брак", b: "Ценю уважение, семью и развитие." },
      { n: "Omar", a: 31, c: "Riyadh / Saudi Arabia", g: "Serious Marriage", b: "Architect, looking for a kind and family-oriented partner." }
    ];

    feed.replaceChildren();
    [...list, ...base].forEach((p) => {
      if (!p || typeof p !== "object") return;
      const card = mk("div", "background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;margin-bottom:10px;", feed);

      const head = mk("div", "font-weight:700;color:#38bdf8;", card);
      head.appendChild(document.createTextNode(String(p.n || "") + ", " + String(p.a || "") + " • "));
      mk("span", "color:#94a3b8;font-weight:400;", head, String(p.c || ""));

      mk("div", "font-size:14px;color:#22c55e;margin:4px 0;", card, String(p.g || ""));
      mk("div", "font-size:16px;color:#e2e8f0;", card, String(p.b || ""));
    });
  };

  window.openWalletModal = function (lang) {
    const curLng = normLang(lang);
    const L = {
      en: {
        t: "💎 AURA PRO & Top-Up",
        bal: "Balance:",
        pkg: "Choose Package (AI = 1💎, Image = 2💎):",
        p: ["100 💎 ($2 / 7.5 SAR / 190 ₽)", "500 💎 ($7 / 26 SAR / 650 ₽)", "2000 💎 ($20 / 75 SAR / 1900 ₽)"],
        b1: "⭐ Pay with Telegram Stars (1 Click)",
        b2: "🪙 Pay with Any Crypto (BTC, ETH, USDT, TON)",
        b3: "💳 Pay with Bank Card (Visa / MC / Mada / MIR)",
        ph: "Activation code...",
        btn: "Activate"
      },
      ru: {
        t: "💎 Пополнение и PRO",
        bal: "Ваш баланс:",
        pkg: "Пакет (ИИ = 1💎, Картинка = 2💎):",
        p: ["100 💎 ($2 / 7.5 SAR / 190 ₽)", "500 💎 ($7 / 26 SAR / 650 ₽)", "2000 💎 ($20 / 75 SAR / 1900 ₽)"],
        b1: "⭐ Telegram Stars (Оплата в 1 клик)",
        b2: "🪙 Любая крипта (BTC, ETH, USDT, TON, SOL)",
        b3: "💳 Банковская карта (Visa / MC / МИР / СБП)",
        ph: "Код активации...",
        btn: "Ввести"
      },
      ar: {
        t: "💎 شحن الرصيد والاشتراك",
        bal: "رصيدك:",
        pkg: "اختر الباقة (الذكاء = 1💎، الصورة = 2💎):",
        p: ["100 💎 ($2 / 7.5 ر.س / 100 ج.م)", "500 💎 ($7 / 26 ر.س / 350 ج.م)", "2000 💎 ($20 / 75 ر.س / 1000 ج.م)"],
        b1: "⭐ نجوم تيليجرام (دفع بنقرة واحدة)",
        b2: "🪙 أي عملة رقمية (BTC, ETH, USDT, TON)",
        b3: "💳 البطاقات البنكية (Visa / Mastercard / مدى)",
        ph: "كود التفعيل...",
        btn: "تفعيل"
      }
    }[curLng];

    const cur = readGems();
    const home = document.getElementById("home");
    const modScreen = document.getElementById("mod-screen");
    const modBox = document.getElementById("mod-box");
    if (home) home.style.display = "none";
    if (modScreen) modScreen.style.display = "block";
    if (!modBox) return;

    modBox.dir = curLng === "ar" ? "rtl" : "ltr";
    modBox.replaceChildren();

    mk("h2", "margin-bottom:10px;font-size:22px;margin-top:0;", modBox, L.t);

    const bal = mk("div", "font-size:17px;margin-bottom:12px;", modBox);
    bal.appendChild(document.createTextNode(L.bal + " "));
    mk("b", "color:#f59e0b;font-size:22px;", bal, "💎 " + cur);

    mk("div", "font-size:15px;color:#94a3b8;margin-bottom:6px;", modBox, L.pkg);

    const sel = mk("select", "", modBox);
    sel.id = "pay-pkg";
    sel.className = "inp";
    L.p.forEach((label, i) => {
      const opt = mk("option", "", sel, label);
      opt.value = String(i);
    });

    const payWrap = mk("div", "display:flex;flex-direction:column;gap:10px;margin-top:8px;", modBox);
    const methods = [
      ["stars", L.b1, "#f59e0b"],
      ["crypto", L.b2, "#38bdf8"],
      ["card", L.b3, "#22c55e"]
    ];
    methods.forEach(([mode, label, bg]) => {
      const b = mk("button", "background:" + bg + ";", payWrap, label);
      b.type = "button";
      b.className = "cbtn";
      b.addEventListener("click", () => window.goBotPay(mode));
    });

    const promoRow = mk("div", "margin-top:18px;padding-top:14px;border-top:1px solid #334155;display:flex;gap:8px;", modBox);
    const promoIn = mk("input", "margin:0;text-transform:uppercase;", promoRow);
    promoIn.id = "promo-in";
    promoIn.className = "inp";
    promoIn.maxLength = 32;
    promoIn.placeholder = L.ph;
    promoIn.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        window.applyPromo();
      }
    });

    const promoBtn = mk("button", "width:auto;padding:0 18px;", promoRow, L.btn);
    promoBtn.type = "button";
    promoBtn.className = "cbtn";
    promoBtn.addEventListener("click", () => window.applyPromo());

    const msg = mk("div", "margin-top:8px;font-size:15px;", modBox);
    msg.id = "promo-msg";
  };

  window.goBotPay = function (m) {
    const pkgEl = document.getElementById("pay-pkg");
    const pkg = pkgEl ? pkgEl.value : "0";
    const link = "https://t.me/" + BOT_USER + "?start=pay_" + encodeURIComponent(String(m || "stars")) + "_" + encodeURIComponent(String(pkg));
    if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.openTelegramLink === "function") {
      window.Telegram.WebApp.openTelegramLink(link);
    } else {
      window.location.href = link;
    }
  };

  window.applyPromo = function () {
    const curLng = normLang();
    const inpEl = document.getElementById("promo-in");
    const msg = document.getElementById("promo-msg");
    if (!inpEl || !msg) return;

    const code = inpEl.value.trim().toUpperCase();
    const codes = { AURA100: 100, AURA500: 500, AURAVIP: 2000 };
    const used = readJsonArray("aura_used_codes");

    const T = {
      en: { invalid: "Invalid code", used: "Code already used", ok: "Activated! +" },
      ru: { invalid: "Неверный код", used: "Код уже использован", ok: "Активировано! +" },
      ar: { invalid: "رمز غير صالح", used: "تم استخدام الرمز مسبقًا", ok: "تم التفعيل! +" }
    }[curLng];

    msg.replaceChildren();
    if (!Object.prototype.hasOwnProperty.call(codes, code)) {
      mk("span", "color:#ef4444;font-weight:700;", msg, T.invalid);
      return;
    }
    if (used.includes(code)) {
      mk("span", "color:#f59e0b;font-weight:700;", msg, T.used);
      return;
    }

    const reward = codes[code];
    used.push(code);
    writeJsonSafe("aura_used_codes", used.slice(-200));
    const nextGems = writeGems(readGems() + reward);

    const badge = document.getElementById("wallet-btn");
    if (badge) badge.textContent = "💎 " + nextGems;

    window.openWalletModal(curLng);
    const freshMsg = document.getElementById("promo-msg");
    if (freshMsg) {
      mk("span", "color:#22c55e;font-weight:700;", freshMsg, T.ok + reward + " 💎");
    }
  };
})();
