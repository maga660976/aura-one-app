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

  // Адрес вашего Worker (см. club-worker.js). Пока пусто — анкеты видны только на этом телефоне.
  const CLUB_API = "";

  const TX = {
    ru: { t:"🤝 Клуб серьёзных знакомств", sub:"Только для взрослых с серьёзными намерениями. Не пишите в анкете телефон и ссылки.", name:"Ваше имя", age:"Возраст (18+)", city:"Город / Страна", sex:["Я мужчина","Я женщина"], goal:["Создание семьи / Брак","Серьёзные отношения"], bio:"Расскажите о себе и ценностях…", consent:"Мне есть 18 лет, и я согласен(на), чтобы мою анкету видели другие", btn:"Опубликовать анкету", all:"Все", men:"Мужчины", women:"Женщины", search:"Поиск по городу", count:"Анкет: ", empty:"Анкет пока нет. Станьте первым.", local:"Общая база пока не подключена: анкеты видны только на этом телефоне.", load:"Загрузка…", neterr:"Не удалось связаться с сервером. Попробуйте позже.", del:"Удалить мою анкету", ok:"✅ Анкета сохранена", pend:"✅ Анкета отправлена на проверку", bad:"⛔ Отклонено фильтром: мат, ссылки и контакты запрещены.", ageErr:"⚠️ Возраст должен быть от 18 до 100 лет.", fill:"⚠️ Заполните все поля и поставьте отметку о согласии." },
    en: { t:"🤝 Respectful Family Club", sub:"Adults with serious intentions only. Don’t put phone numbers or links in your profile.", name:"Your name", age:"Age (18+)", city:"City / Country", sex:["I am a man","I am a woman"], goal:["Marriage","Serious relationship"], bio:"About yourself and your values…", consent:"I am over 18 and agree that others can see my profile", btn:"Publish profile", all:"All", men:"Men", women:"Women", search:"Search by city", count:"Profiles: ", empty:"No profiles yet. Be the first.", local:"The shared database isn’t connected yet: profiles stay on this phone.", load:"Loading…", neterr:"Couldn’t reach the server. Try again later.", del:"Delete my profile", ok:"✅ Profile saved", pend:"✅ Profile sent for review", bad:"⛔ Blocked: no profanity, links or contacts.", ageErr:"⚠️ Age must be between 18 and 100.", fill:"⚠️ Fill in all fields and tick the consent box." },
    ar: { t:"🤝 نادي التعارف والزواج", sub:"للبالغين الجادين فقط. لا تكتب رقم الهاتف أو الروابط في ملفك.", name:"الاسم", age:"العمر (+18)", city:"المدينة / الدولة", sex:["أنا رجل","أنا امرأة"], goal:["الزواج وتكوين أسرة","تعارف جاد"], bio:"اكتب نبذة عن نفسك وقيمك…", consent:"عمري فوق 18 وأوافق على أن يرى الآخرون ملفي", btn:"نشر الملف", all:"الكل", men:"رجال", women:"نساء", search:"البحث بالمدينة", count:"الملفات: ", empty:"لا توجد ملفات بعد. كن الأول.", local:"قاعدة البيانات المشتركة غير متصلة بعد: الملفات تظهر على هذا الهاتف فقط.", load:"جارٍ التحميل…", neterr:"تعذر الاتصال بالخادم. حاول لاحقاً.", del:"حذف ملفي", ok:"✅ تم حفظ الملف", pend:"✅ أُرسل الملف للمراجعة", bad:"⛔ مرفوض: تمنع الألفاظ السيئة والروابط ووسائل الاتصال.", ageErr:"⚠️ يجب أن يكون العمر بين 18 و100.", fill:"⚠️ املأ كل الحقول ووافق على الشرط." }
  };
  const BANNED = /(http|www\.|\.ru\b|\.com\b|t\.me|@|\d[\d\s()-]{6,}\d|sex|porn|nude|escort|хуй|пизд|шлюх|секс|порно|интим|جنس|سكس|اباحي)/i;
  let shared = [];

  window.renderClub = function (lang) {
    const L = TX[normLang(lang)];
    const opt = arr => arr.map((v, i) => `<option value="${i}">${escHtml(v)}</option>`).join("");
    return `<div dir="${normLang(lang) === "ar" ? "rtl" : "ltr"}">
      <h2 style="margin:0 0 8px;font-size:22px">${escHtml(L.t)}</h2>
      <p style="font-size:15px;color:#f59e0b;margin-bottom:12px">🛡️ ${escHtml(L.sub)}</p>
      <input id="cl-name" class="inp" maxlength="40" placeholder="${escHtml(L.name)}">
      <select id="cl-sex" class="inp">${opt(L.sex)}</select>
      <div style="display:flex;gap:8px"><input id="cl-age" class="inp" type="number" min="18" max="100" placeholder="${escHtml(L.age)}"><input id="cl-city" class="inp" maxlength="60" placeholder="${escHtml(L.city)}"></div>
      <select id="cl-goal" class="inp">${opt(L.goal)}</select>
      <textarea id="cl-bio" class="inp" rows="3" maxlength="400" placeholder="${escHtml(L.bio)}"></textarea>
      <label style="display:flex;gap:10px;font-size:15px;margin-bottom:12px"><input id="cl-ok" type="checkbox" style="width:22px;height:22px;flex:none">${escHtml(L.consent)}</label>
      <button id="cl-submit" type="button" class="cbtn">${escHtml(L.btn)}</button>
      <div id="cl-res" class="resbox"></div>
      <div style="display:flex;gap:8px;margin-top:18px"><select id="cl-f" class="inp"><option value="">${L.all}</option><option value="0">${L.men}</option><option value="1">${L.women}</option></select><input id="cl-q" class="inp" placeholder="${escHtml(L.search)}"></div>
      <div id="cl-feed"></div>
    </div>`;
  };

  async function api(path, options) {
    const r = await fetch(CLUB_API + path, options);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }

  async function loadShared() {
    const feed = document.getElementById("cl-feed");
    if (!CLUB_API || !feed) return window.renderClubFeed();
    feed.textContent = TX[normLang()].load;
    try { shared = await api("/profiles"); window.renderClubFeed(); }
    catch (_) { feed.textContent = TX[normLang()].neterr; }
  }

  window.bindClubEvents = function () {
    const btn = document.getElementById("cl-submit");
    if (!btn) return;
    btn.onclick = () => window.submitClub();
    document.getElementById("cl-f").onchange = () => window.renderClubFeed();
    document.getElementById("cl-q").oninput = () => window.renderClubFeed();
    loadShared();
  };

  window.submitClub = async function () {
    const L = TX[normLang()], v = id => document.getElementById(id), out = v("cl-res");
    const p = { n: v("cl-name").value.trim(), s: Number(v("cl-sex").value), a: Number(v("cl-age").value), c: v("cl-city").value.trim(), g: Number(v("cl-goal").value), b: v("cl-bio").value.trim() };
    const say = (text, color) => { out.style.display = "block"; out.style.color = color; out.textContent = text; };
    if (!p.n || !p.c || !p.b || !v("cl-ok").checked) return say(L.fill, "#f59e0b");
    if (!Number.isInteger(p.a) || p.a < 18 || p.a > 100) return say(L.ageErr, "#f59e0b");
    if (BANNED.test(p.n + " " + p.c + " " + p.b)) return say(L.bad, "#ef4444");
    if (CLUB_API) {
      v("cl-submit").disabled = true;
      try {
        const res = await api("/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
        writeJsonSafe("aura_club_mine", readJsonArray("aura_club_mine").concat([{ id: res.id, token: res.token }]));
        say(L.pend, "#22c55e");
      } catch (_) { return say(L.neterr, "#ef4444"); }
      finally { v("cl-submit").disabled = false; }
    } else {
      p.id = "l" + Date.now();
      writeJsonSafe("aura_club", [p].concat(readJsonArray("aura_club")));
      say(L.ok, "#22c55e");
    }
    ["cl-name", "cl-age", "cl-city", "cl-bio"].forEach(id => { v(id).value = ""; });
    window.renderClubFeed();
  };

  window.renderClubFeed = function () {
    const feed = document.getElementById("cl-feed");
    if (!feed || !feed.isConnected) return;
    const L = TX[normLang()], f = document.getElementById("cl-f").value, q = document.getElementById("cl-q").value.trim().toLowerCase();
    const mine = readJsonArray("aura_club_mine");
    const list = (CLUB_API ? shared : readJsonArray("aura_club")).filter(p => p && (f === "" || String(p.s) === f) && String(p.c || "").toLowerCase().includes(q));
    feed.replaceChildren();
    if (!CLUB_API) mk("div", "font-size:14px;color:#94a3b8;margin-bottom:8px", feed, L.local);
    mk("div", "font-weight:700;margin-bottom:8px", feed, list.length ? L.count + list.length : L.empty);
    list.forEach(p => {
      const card = mk("div", "background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;margin-bottom:10px", feed);
      mk("div", "font-weight:700;color:#38bdf8", card, (p.s === 0 ? "👨 " : p.s === 1 ? "👩 " : "") + p.n + ", " + p.a + " · " + p.c);
      mk("div", "font-size:14px;color:#22c55e;margin:4px 0", card, typeof p.g === "number" ? L.goal[p.g] : String(p.g || ""));
      mk("div", "font-size:16px;color:#e2e8f0", card, p.b);
      const own = mine.find(m => m.id === p.id);
      if (!CLUB_API || own) {
        const del = mk("button", "margin-top:8px;background:#3f1d1d;color:#fca5a5;border:none;border-radius:8px;padding:8px 12px", card, L.del);
        del.type = "button";
        del.onclick = async () => {
          if (CLUB_API) {
            try { await api("/profiles/" + p.id, { method: "DELETE", headers: { "X-Token": own.token } }); shared = shared.filter(x => x.id !== p.id); }
            catch (_) { return; }
          } else writeJsonSafe("aura_club", readJsonArray("aura_club").filter(x => JSON.stringify(x) !== JSON.stringify(p)));
          window.renderClubFeed();
        };
      }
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
