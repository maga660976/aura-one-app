/* AURA ONE — Family Club & Wallet */
(function () {
  "use strict";

  const BOT_USER = "AuraOneSuper_bot";
  const CLUB_API = "https://aura-club.maga660976.workers.dev"; // пока Worker не создан, клуб работает только на этом телефоне
  const NIKAH_API = "https://aura-nikah.maga660976.workers.dev";
  const NIKAH = {
    ru: { t: "💕 Аура Никах", d: "Знакомство с намерением никаха: проверка анкет, переписка при свидетелях, участие вали. Открывается в Telegram. Только 18+.", b: "Открыть Аура Никах" },
    en: { t: "💕 AURA Nikah", d: "Meet for marriage: moderated profiles, witnessed chat, wali involvement. Opens in Telegram, in Russian. 18+ only.", b: "Open AURA Nikah" },
    ar: { t: "💕 أورا نكاح", d: "تعارف بنية الزواج: مراجعة الملفات، محادثة بشهود، ومشاركة الولي. يفتح في تيليجرام بالروسية. للبالغين فقط.", b: "افتح أورا نكاح" }
  };
  async function showNikah() {
    const root = $("cl-root");
    if (!root) return;
    let name = "";
    try { name = (await (await fetch(NIKAH_API + "/bot")).json()).username; } catch (_) { return; }
    if (!/^[A-Za-z0-9_]{5,32}$/.test(name || "") || !root.isConnected) return;
    const X = NIKAH[normLang()];
    root.replaceChildren();
    mk("h2", "margin:0 0 10px;font-size:22px", root, X.t);
    mk("p", "line-height:1.5", root, X.d);
    const a = mk("a", "display:block;text-align:center;text-decoration:none;background:#4d7c0f;color:#fff;font-weight:800;font-size:18px;padding:16px;border-radius:14px", root, X.b);
    a.href = "https://t.me/" + name;
    a.target = "_blank";
    a.rel = "noopener";
    const p = mk("a", "display:block;margin-top:14px;color:#94a3b8;font-size:14px", root, "Конфиденциальность · Privacy");
    p.href = "privacy.html";
  }
  let online = false;          // true, когда сервер клуба ответил
  const SITE = "https://maga660976.github.io/aura-one-app/";
  const EXTRA = {
    ru: { inv: "📨 Пригласить друзей", text: "AURA ONE — клуб серьёзных знакомств и полезные инструменты", copied: "Ссылка скопирована", rep: "⚠️ Пожаловаться", sent: "Жалоба отправлена", priv: "Отправляя анкету, вы принимаете политику конфиденциальности" },
    en: { inv: "📨 Invite friends", text: "AURA ONE — family club and useful tools", copied: "Link copied", rep: "⚠️ Report", sent: "Report sent", priv: "By submitting you accept the privacy policy" },
    ar: { inv: "📨 ادعُ أصدقاءك", text: "AURA ONE — نادي التعارف وأدوات مفيدة", copied: "تم نسخ الرابط", rep: "⚠️ إبلاغ", sent: "تم إرسال البلاغ", priv: "بإرسال الإعلان فإنك تقبل سياسة الخصوصية" }
  };
  const NEW_PACKS = false;      // true — только после того, как бот начнёт выдавать 1/10/50/200
  const PACKS = NEW_PACKS ? [[1, 0.25], [10, 2], [50, 7], [200, 20]] : [[100, 2], [500, 7], [2000, 20]];
  const PAYMENTS = false;      // true — только когда приложение умеет проверять оплату и начислять кристаллы
  const SOON = {
    ru: "Пополнение пока недоступно: начисление кристаллов после оплаты ещё не готово. Пожалуйста, не переводите деньги.",
    en: "Top-up is not available yet: crediting gems after payment is not ready. Please do not send money.",
    ar: "الشحن غير متاح حالياً: إضافة الرصيد بعد الدفع ليست جاهزة بعد. يرجى عدم تحويل أي مال."
  };
  const FREE_PHOTOS = 2;
  const CUR = "RUB,EGP,SAR,AED,KZT,UZS,KGS,TJS,AZN,BYN,UAH,TRY,QAR,KWD,JOD,MAD,DZD,EUR,GBP,USD".split(",");
  const ZONES = { "Africa/Cairo": "EGP", "Asia/Riyadh": "SAR", "Asia/Dubai": "AED", "Asia/Qatar": "QAR", "Asia/Kuwait": "KWD", "Asia/Amman": "JOD", "Africa/Casablanca": "MAD", "Africa/Algiers": "DZD", "Europe/Istanbul": "TRY", "Europe/Minsk": "BYN", "Europe/Kyiv": "UAH", "Asia/Almaty": "KZT", "Asia/Tashkent": "UZS", "Asia/Bishkek": "KGS", "Asia/Dushanbe": "TJS", "Asia/Baku": "AZN", "Europe/London": "GBP", "Europe/Berlin": "EUR", "Europe/Paris": "EUR" };
  const RU_ZONES = /^(Europe\/(Moscow|Samara|Kaliningrad|Volgograd|Kirov|Saratov|Ulyanovsk|Astrakhan)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Vladivostok|Magadan|Sakhalin|Kamchatka))$/;
  const BANNED = /(http|www\.|\.ru\b|\.com\b|t\.me|@|\d[\d\s()-]{6,}\d|\bsex|porn|nude|escort|хуй|пизд|шлюх|секс|порно|интим|جنس|سكس|اباحي)/i;

  const TX = {
    ru: { t: "💕 Аура Никах", sub: "Только 18+ и серьёзные намерения. Без телефонов и ссылок. Не переводите деньги незнакомым людям.", name: "Ваше имя", age: "Возраст", city: "Город / Страна", sex: ["Я мужчина", "Я женщина"], goal: ["Создание семьи / Брак", "Серьёзные отношения"], fam: ["Не был(а) в браке", "В разводе", "Вдовец / вдова"], kids: ["Детей нет", "Есть дети"], bio: "О себе", want: "Кого ищу", ph: "Фото (до 2 бесплатно)", blur: "Размыть фото, чтобы лицо не узнали", consent: "Мне есть 18 лет, анкету могут видеть другие", btn: "Опубликовать анкету", all: "Все", men: "Мужчины", women: "Женщины", search: "Город", from: "Возраст от", to: "до", fav: "⭐ Только избранные", count: "Анкет: ", empty: "Анкет не найдено.", local: "Общая база не подключена: ваши анкеты видны только на этом телефоне.", ex: "Пример", hide: "🚫 Скрыть", del: "Удалить", sure: "Точно удалить?", ok: "✅ Анкета сохранена", pend: "✅ Отправлено на проверку", bad: "⛔ Мат, ссылки и контакты запрещены.", ageErr: "⚠️ Возраст от 18 до 100 лет.", fill: "⚠️ Заполните все поля и поставьте согласие.", full: "⚠️ Не хватает памяти. Уберите фото.", img: "⚠️ Фото не открылось. Выберите JPG или PNG.", net: "Нет связи с сервером.",
      wt: "💎 Пополнение", bal: "Ваш баланс:", b1: "⭐ Telegram Stars", b2: "🪙 Криптовалюта", b3: "💳 Банковская карта", usd: "Курс не загрузился, цены в долларах.", promo: "Коды активации временно недоступны." },
    en: { t: "💕 Aura Nikah", sub: "18+ with serious intentions only. No phones or links. Never send money to strangers.", name: "Your name", age: "Age", city: "City / Country", sex: ["I am a man", "I am a woman"], goal: ["Marriage", "Serious relationship"], fam: ["Never married", "Divorced", "Widowed"], kids: ["No children", "Has children"], bio: "About me", want: "Looking for", ph: "Photos (up to 2 free)", blur: "Blur photos to hide my face", consent: "I am over 18 and others may see my profile", btn: "Publish profile", all: "All", men: "Men", women: "Women", search: "City", from: "Age from", to: "to", fav: "⭐ Favorites only", count: "Profiles: ", empty: "No profiles found.", local: "No shared database yet: your profiles stay on this phone.", ex: "Example", hide: "🚫 Hide", del: "Delete", sure: "Delete for sure?", ok: "✅ Saved", pend: "✅ Sent for review", bad: "⛔ No profanity, links or contacts.", ageErr: "⚠️ Age 18–100.", fill: "⚠️ Fill in all fields and tick consent.", full: "⚠️ Not enough storage. Remove photos.", img: "⚠️ Use JPG or PNG.", net: "Can’t reach the server.",
      wt: "💎 Top-Up", bal: "Balance:", b1: "⭐ Telegram Stars", b2: "🪙 Crypto", b3: "💳 Bank card", usd: "Rate unavailable, prices in USD.", promo: "Activation codes are temporarily unavailable." },
    ar: { t: "💕 أورا نكاح", sub: "للبالغين الجادين فقط. بلا أرقام أو روابط. لا ترسل المال للغرباء.", name: "الاسم", age: "العمر", city: "المدينة / الدولة", sex: ["أنا رجل", "أنا امرأة"], goal: ["الزواج", "تعارف جاد"], fam: ["لم يسبق الزواج", "مطلق/ة", "أرمل/ة"], kids: ["بلا أطفال", "لديه أطفال"], bio: "عني", want: "أبحث عن", ph: "صور (حتى 2 مجاناً)", blur: "تمويه الصور لإخفاء الوجه", consent: "عمري فوق 18 ويمكن للآخرين رؤية ملفي", btn: "نشر الملف", all: "الكل", men: "رجال", women: "نساء", search: "المدينة", from: "العمر من", to: "إلى", fav: "⭐ المفضلة فقط", count: "الملفات: ", empty: "لا توجد ملفات.", local: "لا توجد قاعدة مشتركة بعد: ملفاتك على هذا الهاتف فقط.", ex: "مثال", hide: "🚫 إخفاء", del: "حذف", sure: "تأكيد الحذف؟", ok: "✅ تم الحفظ", pend: "✅ أُرسل للمراجعة", bad: "⛔ تمنع الإساءة والروابط ووسائل الاتصال.", ageErr: "⚠️ العمر بين 18 و100.", fill: "⚠️ املأ الحقول ووافق على الشرط.", full: "⚠️ الذاكرة ممتلئة. احذف الصور.", img: "⚠️ اختر صورة JPG أو PNG.", net: "تعذر الاتصال بالخادم.",
      wt: "💎 شحن الرصيد", bal: "رصيدك:", b1: "⭐ نجوم تيليجرام", b2: "🪙 عملة رقمية", b3: "💳 بطاقة بنكية", usd: "تعذر جلب السعر، الأسعار بالدولار.", promo: "رموز التفعيل غير متاحة مؤقتاً." }
  };

  const EXAMPLES = [
    { id: "ex1", ex: 1, s: 0, n: "Ахмад", a: 32, c: "Казань", g: 0, m: 0, k: 0, b: "Инженер, соблюдаю намаз.", w: "Добрую и скромную жену, 23–30 лет." },
    { id: "ex2", ex: 1, s: 1, n: "Амина", a: 27, c: "Каир", g: 0, m: 0, k: 0, b: "Учитель, люблю семью и книги.", w: "Ответственного мужа с серьёзными намерениями." }
  ];
  let shared = [];

  function normLang(lng) {
    const s = String(lng || window.lang || document.documentElement.lang || "ru").toLowerCase().slice(0, 2);
    return TX[s] ? s : "en";
  }
  const T = () => TX[normLang()];
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function read(key) {
    try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch (_) { return []; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
  }
  function mk(tag, css, parent, text) {
    const el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (text !== undefined) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }

  /* ---------- Клуб ---------- */
  window.renderClub = function (lang) {
    const lng = normLang(lang), L = TX[lng];
    const opt = arr => arr.map((v, i) => `<option value="${i}">${esc(v)}</option>`).join("");
    const inp = (id, ph, extra) => `<input id="${id}" class="inp" style="min-width:0" placeholder="${esc(ph)}" ${extra || ""}>`;
    const col = (id, title) => `<div style="flex:1;min-width:0"><b>${esc(title)}</b><textarea id="${id}" class="inp" rows="6" maxlength="400"></textarea></div>`;
    const check = (id, text, on) => `<label style="display:flex;gap:10px;margin-bottom:10px"><input id="${id}" type="checkbox" style="width:22px;height:22px;flex:none" ${on ? "checked" : ""}>${esc(text)}</label>`;
    const row = html => `<div style="display:flex;gap:8px">${html}</div>`;
    return `<div id="cl-root" dir="${lng === "ar" ? "rtl" : "ltr"}">
      <h2 style="margin:0 0 8px;font-size:22px">${esc(L.t)}</h2>
      <p style="font-size:15px;color:#f59e0b">🛡️ ${esc(L.sub)}</p>
      ${inp("cl-name", L.name, 'maxlength="40"')}
      <select id="cl-sex" class="inp">${opt(L.sex)}</select>
      ${row(inp("cl-age", L.age, 'type="number" min="18" max="100"') + inp("cl-city", L.city, 'maxlength="60"'))}
      <select id="cl-goal" class="inp">${opt(L.goal)}</select>
      ${row(`<select id="cl-fam" class="inp">${opt(L.fam)}</select><select id="cl-kids" class="inp">${opt(L.kids)}</select>`)}
      ${row(col("cl-bio", L.bio) + col("cl-want", L.want))}
      <div>📷 ${esc(L.ph)}</div>
      <input id="cl-photos" type="file" accept="image/*" multiple class="inp">
      ${check("cl-blur", L.blur, true)}
      <div id="cl-prev" style="display:flex;gap:6px;margin-bottom:10px"></div>
      ${check("cl-ok", L.consent)}
      <a href="privacy.html" style="display:block;color:#38bdf8;font-size:14px;margin-bottom:10px">${esc(EXTRA[lng].priv)}</a>
      <button id="cl-submit" type="button" class="cbtn">${esc(L.btn)}</button>
      <div id="cl-res" class="resbox"></div>
      <button id="cl-invite" type="button" class="cbtn" style="background:#22c55e;margin-top:10px">${esc(EXTRA[lng].inv)}</button>
      <div style="margin-top:18px">${row(`<select id="cl-f" class="inp"><option value="">${esc(L.all)}</option><option value="0">${esc(L.men)}</option><option value="1">${esc(L.women)}</option></select>` + inp("cl-q", L.search))}</div>
      ${row(inp("cl-min", L.from, 'type="number"') + inp("cl-max", L.to, 'type="number"'))}
      ${check("cl-fav", L.fav)}
      <div id="cl-feed"></div>
    </div>`;
  };

  async function api(path, options) {
    const r = await fetch(CLUB_API + path, options);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }

  // Размытие меняет саму картинку: чёткий оригинал не сохраняется
  function prepare(file, blur) {
    return new Promise((ok, fail) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = Math.min(480, img.width);
        c.height = Math.round(c.width * img.height / img.width);
        let src = img;
        if (blur) {
          src = document.createElement("canvas");
          src.width = 12;
          src.height = Math.max(1, Math.round(12 * img.height / img.width));
          src.getContext("2d").drawImage(img, 0, 0, src.width, src.height);
        }
        c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("img")); };
      img.src = url;
    });
  }
  const photos = () => Promise.all(Array.from($("cl-photos").files).slice(0, FREE_PHOTOS).map(f => prepare(f, $("cl-blur").checked)));
  function thumbs(list, box) {
    list.forEach(src => { mk("img", "width:31%;aspect-ratio:4/5;object-fit:cover;border-radius:8px", box).src = src; });
  }
  async function preview() {
    try {
      const list = await photos();
      $("cl-prev").replaceChildren();
      thumbs(list, $("cl-prev"));
    } catch (_) { say(T().img, "#f59e0b"); }
  }
  function say(text, color) {
    const out = $("cl-res");
    if (!out) return;
    out.style.display = "block";
    out.style.color = color;
    out.textContent = text;
  }

  window.bindClubEvents = async function () {
    if (!$("cl-submit")) return;
    $("cl-submit").onclick = () => window.submitClub();
    $("cl-photos").onchange = preview;
    $("cl-blur").onchange = preview;
    ["cl-f", "cl-q", "cl-min", "cl-max", "cl-fav"].forEach(id => { $(id).oninput = $(id).onchange = () => window.renderClubFeed(); });
    window.renderClubFeed();
    showNikah();
    $("cl-invite").onclick = async () => {
      const X = EXTRA[normLang()];
      try {
        if (navigator.share) await navigator.share({ title: "AURA ONE", text: X.text, url: SITE });
        else { await navigator.clipboard.writeText(SITE); say(X.copied, "#22c55e"); }
      } catch (e) { if (e.name !== "AbortError") say(SITE, "#38bdf8"); }
    };
    if (CLUB_API) {
      try { shared = await api("/profiles"); online = true; }
      catch (_) { online = false; }
      window.renderClubFeed();
    }
  };

  window.submitClub = async function () {
    const L = T(), val = id => $(id).value.trim(), num = id => Number($(id).value);
    const p = { n: val("cl-name"), s: num("cl-sex"), a: num("cl-age"), c: val("cl-city"), g: num("cl-goal"), m: num("cl-fam"), k: num("cl-kids"), b: val("cl-bio"), w: val("cl-want") };
    if (!p.n || !p.c || !p.b || !p.w || !$("cl-ok").checked) return say(L.fill, "#f59e0b");
    if (!Number.isInteger(p.a) || p.a < 18 || p.a > 100) return say(L.ageErr, "#f59e0b");
    if (BANNED.test([p.n, p.c, p.b, p.w].join(" "))) return say(L.bad, "#ef4444");
    const btn = $("cl-submit");
    btn.disabled = true;
    try {
      try { p.ph = await photos(); } catch (_) { return say(L.img, "#f59e0b"); }
      if (online) {
        try {
          const res = await api("/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
          save("aura_club_mine", read("aura_club_mine").concat([{ id: res.id, token: res.token }]));
          say(L.pend, "#22c55e");
        } catch (_) { return say(L.net, "#ef4444"); }
      } else {
        p.id = "l" + Date.now();
        if (!save("aura_club", [p].concat(read("aura_club")))) return say(L.full, "#f59e0b");
        say(L.ok, "#22c55e");
      }
      ["cl-name", "cl-age", "cl-city", "cl-bio", "cl-want", "cl-photos"].forEach(id => { $(id).value = ""; });
      $("cl-prev").replaceChildren();
      window.renderClubFeed();
    } finally { btn.disabled = false; }
  };

  window.renderClubFeed = function () {
    const feed = $("cl-feed");
    if (!feed) return;
    const L = T(), f = $("cl-f").value, q = $("cl-q").value.trim().toLowerCase();
    const min = Number($("cl-min").value) || 18, max = Number($("cl-max").value) || 100;
    const favs = read("aura_club_fav"), hidden = read("aura_club_hidden"), mine = read("aura_club_mine");
    const list = (online ? shared : read("aura_club").concat(EXAMPLES)).filter(p =>
      p && !hidden.includes(p.id) && (f === "" || String(p.s) === f) && String(p.c).toLowerCase().includes(q) &&
      p.a >= min && p.a <= max && (!$("cl-fav").checked || favs.includes(p.id)));
    feed.replaceChildren();
    if (!online) mk("div", "font-size:14px;color:#94a3b8;margin-bottom:8px", feed, L.local);
    mk("div", "font-weight:700;margin-bottom:8px", feed, list.length ? L.count + list.length : L.empty);
    list.forEach(p => {
      const card = mk("div", "background:#0f172a;padding:12px;border-radius:12px;border:1px solid #334155;margin-bottom:10px", feed);
      mk("div", "font-weight:700;color:#38bdf8", card, (p.s ? "👩 " : "👨 ") + p.n + ", " + p.a + " · " + p.c + (p.ex ? " · " + L.ex : ""));
      mk("div", "font-size:14px;color:#22c55e;margin:4px 0", card, [L.goal[p.g], L.fam[p.m], L.kids[p.k]].filter(Boolean).join(" · "));
      thumbs(p.ph || [], mk("div", "display:flex;gap:6px", card));
      const cols = mk("div", "display:flex;gap:8px;margin-top:8px", card);
      [[L.bio, p.b], [L.want, p.w || "—"]].forEach(([title, text]) => {
        const c = mk("div", "flex:1;min-width:0;overflow-wrap:anywhere;color:#e2e8f0", cols);
        mk("b", "color:#f59e0b", c, title);
        mk("div", "", c, text);
      });
      const acts = mk("div", "display:flex;gap:8px;margin-top:8px", card);
      const button = (text, fn) => {
        const b = mk("button", "background:#1e293b;color:#fff;border:1px solid #334155;border-radius:8px;padding:8px 12px", acts, text);
        b.type = "button";
        b.onclick = () => fn(b);
      };
      button(favs.includes(p.id) ? "★" : "☆", () => {
        save("aura_club_fav", favs.includes(p.id) ? favs.filter(x => x !== p.id) : favs.concat(p.id));
        window.renderClubFeed();
      });
      const own = mine.find(m => m.id === p.id);
      if (online ? own : !p.ex) {
        button(L.del, async b => {
          if (b.textContent !== L.sure) { b.textContent = L.sure; return; }
          if (online) {
            try { await api("/profiles/" + p.id, { method: "DELETE", headers: { "X-Token": own.token } }); shared = shared.filter(x => x.id !== p.id); }
            catch (_) { return say(L.net, "#ef4444"); }
          } else save("aura_club", read("aura_club").filter(x => x.id !== p.id));
          window.renderClubFeed();
        });
      } else {
        button(L.hide, () => { save("aura_club_hidden", hidden.concat(p.id)); window.renderClubFeed(); });
        if (online) button(EXTRA[normLang()].rep, async b => {
          try { await api("/report/" + p.id, { method: "POST" }); b.textContent = EXTRA[normLang()].sent; b.disabled = true; }
          catch (_) { say(L.net, "#ef4444"); }
        });
      }
    });
  };

  /* ---------- Кошелёк ---------- */
  function readGems() {
    try {
      const raw = localStorage.getItem("aura_gems");
      if (raw === null) return 10;
      const n = parseInt(raw, 10);
      return n >= 0 ? n : 0;
    } catch (_) { return 10; }
  }
  function myCurrency() {
    try { const s = localStorage.getItem("aura_cur"); if (CUR.includes(s)) return s; } catch (_) {}
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return ZONES[z] || (RU_ZONES.test(z) ? "RUB" : "USD");
  }
  async function showPrices(sel, cur, note) {
    let rate = 1, code = "USD";
    const fill = () => Array.from(sel.options).forEach((o, i) => {
      const sum = PACKS[i][1] * rate;
      o.textContent = PACKS[i][0] + " 💎 — " + new Intl.NumberFormat("ru", { style: "currency", currency: code, minimumFractionDigits: 0, maximumFractionDigits: sum < 10 ? 2 : 0 }).format(sum);
    });
    fill();
    note.textContent = "";
    if (cur === "USD") return;
    try {
      const r = await (await fetch("https://open.er-api.com/v6/latest/USD")).json();
      if (!r.rates || !r.rates[cur]) throw new Error("rate");
      rate = r.rates[cur];
      code = cur;
      fill();
    } catch (_) { note.textContent = T().usd; }
  }

  window.openWalletModal = function (lang) {
    const lng = normLang(lang), L = TX[lng];
    const home = $("home"), screenEl = $("mod-screen"), box = $("mod-box");
    if (home) home.style.display = "none";
    if (screenEl) screenEl.style.display = "block";
    if (!box) return;
    box.dir = lng === "ar" ? "rtl" : "ltr";
    box.replaceChildren();
    mk("h2", "margin:0 0 10px;font-size:22px", box, L.wt);
    mk("div", "font-size:19px;color:#f59e0b;margin-bottom:12px", box, L.bal + " 💎 " + readGems());
    if (!PAYMENTS) {
      mk("div", "padding:14px;border-radius:12px;border:1px solid #f59e0b;line-height:1.5", box, SOON[lng]);
      return;
    }
    const curSel = mk("select", "", box);
    curSel.className = "inp";
    CUR.forEach(c => curSel.add(new Option(c, c)));
    curSel.value = myCurrency();
    const sel = mk("select", "", box);
    sel.id = "pay-pkg";
    sel.className = "inp";
    PACKS.forEach((_, i) => sel.add(new Option("", String(i))));
    const note = mk("div", "font-size:13px;color:#f59e0b", box);
    const link = mk("a", "display:block;font-size:12px;color:#94a3b8;margin-bottom:10px", box, "Rates By Exchange Rate API");
    link.href = "https://www.exchangerate-api.com";
    curSel.onchange = () => {
      try { localStorage.setItem("aura_cur", curSel.value); } catch (_) {}
      showPrices(sel, curSel.value, note);
    };
    showPrices(sel, curSel.value, note);
    const wrap = mk("div", "display:flex;flex-direction:column;gap:10px", box);
    [["stars", L.b1, "#f59e0b"], ["crypto", L.b2, "#38bdf8"], ["card", L.b3, "#22c55e"]].forEach(([mode, label, bg]) => {
      const b = mk("button", "background:" + bg, wrap, label);
      b.type = "button";
      b.className = "cbtn";
      b.onclick = () => window.goBotPay(mode);
    });
    mk("div", "margin-top:16px;font-size:14px;color:#94a3b8", box, L.promo);
  };

  window.goBotPay = function (mode) {
    if (!PAYMENTS) return;
    const pkg = $("pay-pkg") ? $("pay-pkg").value : "0";
    const link = "https://t.me/" + BOT_USER + "?start=pay_" + encodeURIComponent(mode || "stars") + "_" + encodeURIComponent(pkg);
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && typeof tg.openTelegramLink === "function") tg.openTelegramLink(link);
    else window.location.href = link;
  };

  // Коды в открытом файле давали бесплатные кристаллы любому — проверку нужно делать на сервере
  window.applyPromo = function () {};
})();
