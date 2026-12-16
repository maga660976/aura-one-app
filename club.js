const PAY_CFG = {
  botUser: "AuraOneSuper_bot",
  tonWallet: "UQD_ВСТАВЬТЕ_ВАШ_TON_КОШЕЛЕК_ЗДЕСЬ",
  usdtTrc20: "T_ВСТАВЬТЕ_ВАШ_USDT_TRC20_КОШЕЛЕК",
  instaPay: "aura@instapay (или номер Vodafone Cash)"
};

window.renderClub = function(lang) {
  const L = {
    en: {
      t: "🤝 Respectful Family Club",
      sub: "Strict moderation: no profanity, no external links, serious intentions only.",
      name: "Your Name", age: "Age (18+)", city: "City / Country",
      goal: ["Serious Marriage", "Family & Friendship", "Cultural Exchange"],
      bio: "About yourself and your values...",
      btn: "Publish Profile (Moderated)",
      ok: "✅ Profile checked by AI Guard and published!",
      bad: "⛔ Blocked by Safety Filter: profanity, phone numbers or links are forbidden."
    },
    ru: {
      t: "🤝 Клуб серьёзных знакомств",
      sub: "Жёсткая авто-модерация: запрещены мат, пошлость, ссылки и спам. Только для создания семьи и уважительного общения.",
      name: "Ваше имя", age: "Возраст (18+)", city: "Город / Страна",
      goal: ["Создание семьи / Брак", "Серьёзные отношения", "Культурное общение"],
      bio: "Расскажите о себе, своих ценностях и целях...",
      btn: "Опубликовать анкету",
      ok: "✅ Анкета прошла проверку модерации и опубликована!",
      bad: "⛔ Отклонено фильтром безопасности: запрещены грубые слова, ссылки и контакты в открытом виде."
    },
    ar: {
      t: "🤝 نادي التعارف الراقي والزواج",
      sub: "رقابة صارمة: يُمنع منعاً باتاً أي ألفاظ غير لائقة أو روابط خارجية. للتعارف الجاد وبناء الأسرة فقط.",
      name: "الاسم", age: "العمر (+18)", city: "المدينة / الدولة",
      goal: ["الزواج وتكوين أسرة", "تعارف جاد ومحترم", "تبادل ثقافي"],
      bio: "اكتب نبذة محترمة عن نفسك وقيمك...",
      btn: "نشر الملف الشخصي",
      ok: "✅ تمت مراجعة الملف بنجاح ونشره!",
      bad: "⛔ تم الرفض بواسطة نظام الحماية: يُمنع نشر الروابط أو الألفاظ غير اللائقة."
    }
  }[lang];

  const gOpts = L.goal.map(g => `<option>${g}</option>`).join("");
  return `<h2 style="margin-bottom:8px;font-size:19px;">${L.t}</h2>
    <p style="font-size:13px;color:#f59e0b;margin-bottom:14px;line-height:1.4;">🛡️ ${L.sub}</p>
    <input id="cl-name" class="inp" placeholder="${L.name}">
    <div style="display:flex;gap:8px;">
      <input id="cl-age" class="inp" type="number" placeholder="${L.age}">
      <input id="cl-city" class="inp" placeholder="${L.city}">
    </div>
    <select id="cl-goal" class="inp">${gOpts}</select>
    <textarea id="cl-bio" class="inp" rows="3" placeholder="${L.bio}"></textarea>
    <button class="cbtn" onclick="submitClub('${L.ok}','${L.bad}')">${L.btn}</button>
    <div id="cl-res" class="resbox"></div>
    <div id="cl-feed" style="margin-top:16px;"></div>`;
};

window.submitClub = function(okMsg, badMsg) {
  const n = document.getElementById("cl-name").value.trim();
  const a = parseInt(document.getElementById("cl-age").value) || 0;
  const c = document.getElementById("cl-city").value.trim();
  const g = document.getElementById("cl-goal").value;
  const b = document.getElementById("cl-bio").value.trim();
  const out = document.getElementById("cl-res");
  if (!n || a < 18 || !c || !b) return;
  const full = (n + " " + c + " " + b).toLowerCase();
  const banned = /(http|www|\.ru|\.com|t\.me|@|sex|porn|nude|escort|хуй|пизд|бля|сук|еба|шлюх|секс|порно|интим|جنس|سكس|اباحي)/i;
  out.style.display = "block";
  if (banned.test(full)) { out.innerHTML = `<span style="color:#ef4444;font-weight:700;">${badMsg}</span>`; return; }
  const list = JSON.parse(localStorage.getItem("aura_club") || "[]");
  list.unshift({ n, a, c, g, b });
  localStorage.setItem("aura_club", JSON.stringify(list));
  out.innerHTML = `<span style="color:#22c55e;font-weight:700;">${okMsg}</span>`;
  renderClubFeed();
};

window.renderClubFeed = function() {
  const feed = document.getElementById("cl-feed"); if (!feed) return;
  const list = JSON.parse(localStorage.getItem("aura_club") || "[]");
  const base = [
    { n: "Амина", a: 27, c: "Каир / Египет", g: "Создание семьи / Брак", b: "Ценю уважение, семью и развитие. Изучаю языки и культуру." },
    { n: "Omar", a: 31, c: "Dubai / UAE", g: "Serious Marriage", b: "Architect, looking for a kind and family-oriented partner." }
  ];
  feed.innerHTML = [...list, ...base].map(p => `
    <div style="background:#0f172a;padding:12px;border-radius:12px;border:1px solid #334155;margin-bottom:8px;">
      <div style="font-weight:700;color:#38bdf8;">${p.n}, ${p.a} • <span style="color:#94a3b8;font-weight:400;">${p.c}</span></div>
      <div style="font-size:12px;color:#22c55e;margin:4px 0;">${p.g}</div>
      <div style="font-size:14px;color:#e2e8f0;">${p.b}</div>
    </div>`).join("");
};

window.openWalletModal = function(lang) {
  const L = {
    en: {
      t: "💎 AURA PRO & Top-Up", bal: "Your Balance:", pkg: "Choose PRO Package:",
      p: ["Starter: 100 💎 ($2 / 100 EGP / 190 ₽)", "PRO Unlimited: 500 💎 ($7 / 350 EGP / 650 ₽)", "VIP Lifetime: 2000 💎 ($20 / 1000 EGP / 1900 ₽)"],
      m: ["⭐ Telegram Stars (Apple/Google Pay)", "🪙 Crypto (USDT TRC20 / TON)", "💳 Bank Cards (Visa / MC / MIR / SBP)", "🇪🇬 Local Transfer (InstaPay / Vodafone Cash)"],
      copy: "📋 Copy", sendCheck: "✅ I Paid — Activate in Bot"
    },
    ru: {
      t: "💎 Пополнение баланса и PRO", bal: "Ваш баланс:", pkg: "1. Выберите пакет:",
      p: ["Старт: 100 💎 (190 ₽ / $2 / 100 EGP)", "PRO Безлимит: 500 💎 (650 ₽ / $7 / 350 EGP)", "VIP Навсегда: 2000 💎 (1900 ₽ / $20 / 1000 EGP)"],
      m: ["⭐ Telegram Stars (Оплата в 1 клик)", "🪙 Криптовалюта (USDT TRC20 / TON)", "💳 Банковские карты (РФ / МИР / СБП / Visa)", "🇪🇬 Переводы Египет (InstaPay / Vodafone Cash)"],
      copy: "📋 Скопировать", sendCheck: "✅ Я оплатил — Активировать в боте"
    },
    ar: {
      t: "💎 شحن الرصيد والاشتراك الاحترافي", bal: "رصيدك الحالي:", pkg: "1. اختر الباقة:",
      p: ["الباقة الأساسية: 100 💎 (100 ج.م / $2)", "باقة PRO بلا حدود: 500 💎 (350 ج.م / $7)", "باقة VIP مدى الحياة: 2000 💎 (1000 ج.م / $20)"],
      m: ["⭐ نجوم تيليجرام (دفع فوري)", "🪙 عملات رقمية (USDT TRC20 / TON)", "💳 البطاقات البنكية (Visa / MasterCard / MIR)", "🇪🇬 تحويل محلي مصر (InstaPay / Vodafone Cash)"],
      copy: "📋 نسخ", sendCheck: "✅ تم الدفع — تفعيل عبر البوت"
    }
  }[lang];

  const cur = parseInt(localStorage.getItem("aura_gems") || "10");
  const pOpts = L.p.map((x, i) => `<option value="${i}">${x}</option>`).join("");
  const mOpts = L.m.map((x, i) => `<option value="${i+1}">${x}</option>`).join("");

  document.getElementById("home").style.display = "none";
  document.getElementById("mod-screen").style.display = "block";
  document.getElementById("mod-box").innerHTML = `
    <h2 style="margin-bottom:10px;font-size:19px;">${L.t}</h2>
    <div style="font-size:15px;margin-bottom:12px;">${L.bal} <b style="color:#f59e0b;font-size:20px;">💎 ${cur}</b></div>
    <div style="font-size:13px;color:#94a3b8;margin-bottom:6px;">${L.pkg}</div>
    <select id="pay-pkg" class="inp">${pOpts}</select>
    <select id="pay-meth" class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swPayMeth(this.value)">${mOpts}</select>

    <div id="pm-1" style="background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;">
      <button class="cbtn" style="background:#f59e0b;" onclick="goBotPay('stars')">⭐ Telegram Stars</button>
    </div>

    <div id="pm-2" style="display:none;background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;font-size:13px;">
      <div style="color:#94a3b8;">TON Network:</div>
      <div style="word-break:break-all;color:#38bdf8;margin:4px 0 8px;">${PAY_CFG.tonWallet}</div>
      <button class="cbtn" style="padding:8px;margin-bottom:12px;background:#334155;color:#fff;" onclick="navigator.clipboard.writeText('${PAY_CFG.tonWallet}')">${L.copy} TON</button>
      <div style="color:#94a3b8;">USDT (TRC20):</div>
      <div style="word-break:break-all;color:#22c55e;margin:4px 0 8px;">${PAY_CFG.usdtTrc20}</div>
      <button class="cbtn" style="padding:8px;margin-bottom:12px;background:#334155;color:#fff;" onclick="navigator.clipboard.writeText('${PAY_CFG.usdtTrc20}')">${L.copy} USDT</button>
      <button class="cbtn" onclick="goBotPay('crypto')">${L.sendCheck}</button>
    </div>

    <div id="pm-3" style="display:none;background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;">
      <button class="cbtn" style="background:#22c55e;" onclick="goBotPay('card')">💳 Visa / Mastercard / МИР / СБП</button>
    </div>

    <div id="pm-4" style="display:none;background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;font-size:14px;">
      <div style="color:#94a3b8;margin-bottom:4px;">InstaPay / Vodafone Cash:</div>
      <div style="color:#38bdf8;font-weight:700;margin-bottom:10px;">${PAY_CFG.instaPay}</div>
      <button class="cbtn" style="padding:8px;margin-bottom:10px;background:#334155;color:#fff;" onclick="navigator.clipboard.writeText('${PAY_CFG.instaPay}')">${L.copy}</button>
      <button class="cbtn" onclick="goBotPay('local')">${L.sendCheck}</button>
    </div>`;
};

window.swPayMeth = function(v) {
  for (let i = 1; i <= 4; i++) document.getElementById("pm-" + i).style.display = (i == v) ? "block" : "none";
};

window.goBotPay = function(method) {
  const pkg = document.getElementById("pay-pkg").value;
  const domain = ["https:/", "t.me", PAY_CFG.botUser].join("/");
  window.location.href = domain + "?start=pay_" + method + "_" + pkg;
};
