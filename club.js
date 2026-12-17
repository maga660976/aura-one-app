const PAY_CFG = {
  botUser: "AuraOneSuper_bot",
  tonWallet: "UQD_ВСТАВЬТЕ_ВАШ_TON_КОШЕЛЕК_ЗДЕСЬ",
  usdtTrc20: "T_ВСТАВЬТЕ_ВАШ_USDT_TRC20_КОШЕЛЕК",
  instaPay: "aura@instapay (или номер Vodafone Cash)"
};

window.renderClub = function(lang) {
  const L = {
    en: { t: "🤝 Respectful Family Club", sub: "Strict moderation: serious intentions only.", name: "Your Name", age: "Age (18+)", city: "City / Country", goal: ["Serious Marriage", "Family & Friendship"], bio: "About yourself...", btn: "Publish Profile", ok: "✅ Published!", bad: "⛔ Blocked by Safety Filter." },
    ru: { t: "🤝 Клуб серьёзных знакомств", sub: "Жёсткая авто-модерация: запрещены мат, пошлость и ссылки.", name: "Ваше имя", age: "Возраст (18+)", city: "Город / Страна", goal: ["Создание семьи / Брак", "Серьёзные отношения"], bio: "Расскажите о себе и ценностях...", btn: "Опубликовать анкету", ok: "✅ Анкета опубликована!", bad: "⛔ Отклонено фильтром безопасности." },
    ar: { t: "🤝 نادي التعارف الراقي والزواج", sub: "رقابة صارمة: للتعارف الجاد وبناء الأسرة فقط.", name: "الاسم", age: "العمر (+18)", city: "المدينة / الدولة", goal: ["الزواج وتكوين أسرة", "تعارف جاد ومحترم"], bio: "اكتب نبذة محترمة عن نفسك...", btn: "نشر الملف", ok: "✅ تم النشر بنجاح!", bad: "⛔ تم الرفض بواسطة الحماية." }
  }[lang];
  const gOpts = L.goal.map(g => `<option>${g}</option>`).join("");
  return `<h2 style='margin-bottom:8px;font-size:19px;'>${L.t}</h2>
    <p style='font-size:13px;color:#f59e0b;margin-bottom:14px;'>🛡️ ${L.sub}</p>
    <input id='cl-name' class='inp' placeholder='${L.name}'>
    <div style='display:flex;gap:8px;'><input id='cl-age' class='inp' type='number' placeholder='${L.age}'><input id='cl-city' class='inp' placeholder='${L.city}'></div>
    <select id='cl-goal' class='inp'>${gOpts}</select>
    <textarea id='cl-bio' class='inp' rows='3' placeholder='${L.bio}'></textarea>
    <button class='cbtn' onclick="submitClub('${L.ok}','${L.bad}')">${L.btn}</button>
    <div id='cl-res' class='resbox'></div><div id='cl-feed' style='margin-top:16px;'></div>`;
};

window.submitClub = function(okMsg, badMsg) {
  const n = document.getElementById("cl-name").value.trim(), a = parseInt(document.getElementById("cl-age").value) || 0;
  const c = document.getElementById("cl-city").value.trim(), g = document.getElementById("cl-goal").value, b = document.getElementById("cl-bio").value.trim();
  const out = document.getElementById("cl-res");
  if (!n || a < 18 || !c || !b) return;
  const full = (n + " " + c + " " + b).toLowerCase();
  const banned = /(http|www|\.ru|\.com|t\.me|@|sex|porn|nude|escort|хуй|пизд|бля|сук|еба|шлюх|секс|порно|интим|جنس|سكس|اباحي)/i;
  out.style.display = "block";
  if (banned.test(full)) { out.innerHTML = `<span style='color:#ef4444;font-weight:700;'>${badMsg}</span>`; return; }
  const list = JSON.parse(localStorage.getItem("aura_club") || "[]");
  list.unshift({ n, a, c, g, b });
  localStorage.setItem("aura_club", JSON.stringify(list));
  out.innerHTML = `<span style='color:#22c55e;font-weight:700;'>${okMsg}</span>`;
  renderClubFeed();
};

window.renderClubFeed = function() {
  const feed = document.getElementById("cl-feed"); if (!feed) return;
  const list = JSON.parse(localStorage.getItem("aura_club") || "[]");
  const base = [
    { n: "Амина", a: 27, c: "Каир / Египет", g: "Создание семьи / Брак", b: "Ценю уважение, семью и развитие." },
    { n: "Omar", a: 31, c: "Dubai / UAE", g: "Serious Marriage", b: "Architect, looking for a family-oriented partner." }
  ];
  feed.innerHTML = [...list, ...base].map(p =>
    `<div style='background:#0f172a;padding:12px;border-radius:12px;border:1px solid #334155;margin-bottom:8px;'>
      <div style='font-weight:700;color:#38bdf8;'>${p.n}, ${p.a} • <span style='color:#94a3b8;font-weight:400;'>${p.c}</span></div>
      <div style='font-size:12px;color:#22c55e;margin:4px 0;'>${p.g}</div>
      <div style='font-size:14px;color:#e2e8f0;'>${p.b}</div>
    </div>`
  ).join("");
};

window.openWalletModal = function(lang) {
  const L = {
    en: { t: "💎 AURA PRO & Top-Up", bal: "Balance:", pkg: "Choose Package (AI = 1💎, Image = 2💎):", p: ["100 💎 ($2 / 100 EGP)", "500 💎 ($7 / 350 EGP)", "2000 💎 ($20 / 1000 EGP)"], m: ["⭐ Telegram Stars", "🪙 Crypto (TON / USDT)", "💳 Bank Cards", "🇪🇬 InstaPay / Vodafone Cash"], copy: "📋 Copy", send: "✅ Activate in Bot", ph: "Promo code...", btn: "Apply" },
    ru: { t: "💎 Пополнение и PRO", bal: "Ваш баланс:", pkg: "Пакет (ИИ = 1💎, Картинка = 2💎):", p: ["100 💎 (190 ₽ / 100 EGP)", "500 💎 (650 ₽ / 350 EGP)", "2000 💎 (1900 ₽ / 1000 EGP)"], m: ["⭐ Telegram Stars (в 1 клик)", "🪙 Крипта (TON / USDT TRC20)", "💳 Карты (МИР / СБП / Visa)", "🇪🇬 Египет (InstaPay / Vodafone Cash)"], copy: "📋 Копировать", send: "✅ Я оплатил — В бот", ph: "Промокод...", btn: "Ввести" },
    ar: { t: "💎 شحن الرصيد", bal: "رصيدك:", pkg: "اختر الباقة (الذكاء = 1💎، الصورة = 2💎):", p: ["100 💎 (100 ج.م / $2)", "500 💎 (350 ج.م / $7)", "2000 💎 (1000 ج.م / $20)"], m: ["⭐ نجوم تيليجرام", "🪙 عملات رقمية (TON / USDT)", "💳 البطاقات البنكية", "🇪🇬 مصر (InstaPay / Vodafone Cash)"], copy: "📋 نسخ", send: "✅ تم الدفع — للبوت", ph: "كود الشحن...", btn: "تفعيل" }
  }[lang];
  const cur = parseInt(localStorage.getItem("aura_gems") || "10");
  const pOpts = L.p.map((x, i) => `<option value='${i}'>${x}</option>`).join("");
  const mOpts = L.m.map((x, i) => `<option value='${i+1}'>${x}</option>`).join("");
  document.getElementById("home").style.display = "none";
  document.getElementById("mod-screen").style.display = "block";
  document.getElementById("mod-box").innerHTML =
    `<h2 style='margin-bottom:10px;font-size:19px;'>${L.t}</h2>
    <div style='font-size:15px;margin-bottom:12px;'>${L.bal} <b style='color:#f59e0b;font-size:20px;'>💎 ${cur}</b></div>
    <div style='font-size:13px;color:#94a3b8;margin-bottom:6px;'>${L.pkg}</div>
    <select id='pay-pkg' class='inp'>${pOpts}</select>
    <select id='pay-meth' class='inp' style='border-color:#38bdf8;font-weight:700;' onchange='swPayMeth(this.value)'>${mOpts}</select>
    <div id='pm-1' style='background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;'><button class='cbtn' style='background:#f59e0b;' onclick="goBotPay('stars')">⭐ Telegram Stars</button></div>
    <div id='pm-2' style='display:none;background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;font-size:13px;'><div style='color:#94a3b8;'>TON:</div><div style='word-break:break-all;color:#38bdf8;margin:4px 0 8px;'>${PAY_CFG.tonWallet}</div><button class='cbtn' style='padding:8px;margin-bottom:10px;background:#334155;color:#fff;' onclick="navigator.clipboard.writeText('${PAY_CFG.tonWallet}')">${L.copy} TON</button><div style='color:#94a3b8;'>USDT TRC20:</div><div style='word-break:break-all;color:#22c55e;margin:4px 0 8px;'>${PAY_CFG.usdtTrc20}</div><button class='cbtn' style='padding:8px;margin-bottom:10px;background:#334155;color:#fff;' onclick="navigator.clipboard.writeText('${PAY_CFG.usdtTrc20}')">${L.copy} USDT</button><button class='cbtn' onclick="goBotPay('crypto')">${L.send}</button></div>
    <div id='pm-3' style='display:none;background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;'><button class='cbtn' style='background:#22c55e;' onclick="goBotPay('card')">💳 Visa / MC / МИР / СБП</button></div>
    <div id='pm-4' style='display:none;background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;font-size:14px;'><div style='color:#38bdf8;font-weight:700;margin-bottom:10px;'>${PAY_CFG.instaPay}</div><button class='cbtn' style='padding:8px;margin-bottom:10px;background:#334155;color:#fff;' onclick="navigator.clipboard.writeText('${PAY_CFG.instaPay}')">${L.copy}</button><button class='cbtn' onclick="goBotPay('local')">${L.send}</button></div>
    <div style='margin-top:16px;padding-top:14px;border-top:1px solid #334155;display:flex;gap:8px;'><input id='promo-in' class='inp' style='margin:0;text-transform:uppercase;' placeholder='${L.ph}'><button class='cbtn' style='width:auto;padding:0 16px;' onclick='applyPromo()'>${L.btn}</button></div><div id='promo-msg' style='margin-top:8px;font-size:13px;'></div>`;
};

window.swPayMeth = function(v) { for (let i = 1; i <= 4; i++) document.getElementById("pm-" + i).style.display = (i == v) ? "block" : "none"; };
window.goBotPay = function(m) { window.location.href = ["https:/", "t.me", PAY_CFG.botUser].join("/") + "?start=pay_" + m + "_" + document.getElementById("pay-pkg").value; };
window.applyPromo = function() {
  const code = document.getElementById("promo-in").value.trim().toUpperCase();
  const codes = { "AURA100": 100, "AURA500": 500, "AURAVIP": 2000 };
  const msg = document.getElementById("promo-msg");
  const used = JSON.parse(localStorage.getItem("aura_used_codes") || "[]");
  if (!codes[code]) {
    msg.innerHTML = "<span style='color:#ef4444'>" + { en: "Invalid code", ru: "Неверный код", ar: "كود غير صحيح" }[lang] + "</span>";
    return;
  }
  if (used.includes(code)) {
    msg.innerHTML = "<span style='color:#f59e0b'>" + { en: "Code already used", ru: "Этот код уже активирован", ar: "تم استخدام هذا الكود مسبقاً" }[lang] + "</span>";
    return;
  }
  used.push(code);
  localStorage.setItem("aura_used_codes", JSON.stringify(used));
  const cur = (parseInt(localStorage.getItem("aura_gems"), 10) || 0) + codes[code];
  localStorage.setItem("aura_gems", String(cur));
  document.getElementById("wallet-btn").textContent = "💎 " + cur;
  openWalletModal(lang);
};

  const code = document.getElementById("promo-in").value.trim().toUpperCase(), codes = { "AURA100": 100, "AURA500": 500, "AURAVIP": 2000 };
  if (!codes[code]) { document.getElementById("promo-msg").innerHTML = "<span style='color:#ef4444'>Invalid code</span>"; return; }
  const cur = parseInt(localStorage.getItem("aura_gems") || "10") + codes[code];
  localStorage.setItem("aura_gems", cur); document.getElementById("wallet-btn").textContent = "💎 " + cur; openWalletModal(lang);
};
