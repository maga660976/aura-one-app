const BOT_USER = "AuraOneSuper_bot";

window.renderClub = function(lang) {
  const L = {
    en: { t: "🤝 Respectful Family Club", sub: "Strict moderation: serious intentions only.", name: "Your Name", age: "Age (18+)", city: "City / Country", goal: ["Serious Marriage", "Family & Friendship"], bio: "About yourself...", btn: "Publish Profile", ok: "✅ Published!", bad: "⛔ Blocked by Safety Filter." },
    ru: { t: "🤝 Клуб серьёзных знакомств", sub: "Жёсткая авто-модерация: запрещены мат, пошлость и ссылки.", name: "Ваше имя", age: "Возраст (18+)", city: "Город / Страна", goal: ["Создание семьи / Брак", "Серьёзные отношения"], bio: "Расскажите о себе и ценностях...", btn: "Опубликовать анкету", ok: "✅ Анкета опубликована!", bad: "⛔ Отклонено фильтром безопасности." },
    ar: { t: "🤝 نادي التعارف الراقي والزواج", sub: "رقابة صارمة: للتعارف الجاد وبناء الأسرة فقط.", name: "الاسم", age: "العمر (+18)", city: "المدينة / الدولة", goal: ["الزواج وتكوين أسرة", "تعارف جاد ومحترم"], bio: "اكتب نبذة محترمة عن نفسك...", btn: "نشر الملف", ok: "✅ تم النشر بنجاح!", bad: "⛔ تم الرفض بواسطة الحماية." }
  }[lang];
  const gOpts = L.goal.map(g => `<option>${g}</option>`).join("");
  return `<h2 style='margin-bottom:8px;font-size:22px;'>${L.t}</h2>
    <p style='font-size:15px;color:#f59e0b;margin-bottom:14px;'>🛡️ ${L.sub}</p>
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
    { n: "Omar", a: 31, c: "Riyadh / Saudi Arabia", g: "Serious Marriage", b: "Architect, looking for a kind and family-oriented partner." }
  ];
  feed.innerHTML = [...list, ...base].map(p =>
    `<div style='background:#0f172a;padding:14px;border-radius:12px;border:1px solid #334155;margin-bottom:10px;'>
      <div style='font-weight:700;color:#38bdf8;'>${p.n}, ${p.a} • <span style='color:#94a3b8;font-weight:400;'>${p.c}</span></div>
      <div style='font-size:14px;color:#22c55e;margin:4px 0;'>${p.g}</div>
      <div style='font-size:16px;color:#e2e8f0;'>${p.b}</div>
    </div>`
  ).join("");
};

window.openWalletModal = function(lang) {
  const L = {
    en: { t: "💎 AURA PRO & Top-Up", bal: "Balance:", pkg: "Choose Package (AI = 1💎, Image = 2💎):", p: ["100 💎 ($2 / 7.5 SAR / 190 ₽)", "500 💎 ($7 / 26 SAR / 650 ₽)", "2000 💎 ($20 / 75 SAR / 1900 ₽)"], b1: "⭐ Pay with Telegram Stars (1 Click)", b2: "🪙 Pay with Any Crypto (BTC, ETH, USDT, TON)", b3: "💳 Pay with Bank Card (Visa / MC / Mada / MIR)", ph: "Activation code...", btn: "Activate" },
    ru: { t: "💎 Пополнение и PRO", bal: "Ваш баланс:", pkg: "Пакет (ИИ = 1💎, Картинка = 2💎):", p: ["100 💎 ($2 / 7.5 SAR / 190 ₽)", "500 💎 ($7 / 26 SAR / 650 ₽)", "2000 💎 ($20 / 75 SAR / 1900 ₽)"], b1: "⭐ Telegram Stars (Оплата в 1 клик)", b2: "🪙 Любая крипта (BTC, ETH, USDT, TON, SOL)", b3: "💳 Банковская карта (Visa / MC / МИР / СБП)", ph: "Код активации...", btn: "Ввести" },
    ar: { t: "💎 شحن الرصيد والاشتراك", bal: "رصيدك:", pkg: "اختر الباقة (الذكاء = 1💎، الصورة = 2💎):", p: ["100 💎 ($2 / 7.5 ر.س / 100 ج.م)", "500 💎 ($7 / 26 ر.س / 350 ج.م)", "2000 💎 ($20 / 75 ر.س / 1000 ج.م)"], b1: "⭐ نجوم تيليجرام (دفع بنقرة واحدة)", b2: "🪙 أي عملة رقمية (BTC, ETH, USDT, TON)", b3: "💳 البطاقات البنكية (Visa / Mastercard / مدى)", ph: "كود التفعيل...", btn: "تفعيل" }
  }[lang];
  const cur = parseInt(localStorage.getItem("aura_gems") || "10");
  const pOpts = L.p.map((x, i) => `<option value='${i}'>${x}</option>`).join("");
  document.getElementById("home").style.display = "none";
  document.getElementById("mod-screen").style.display = "block";
  document.getElementById("mod-box").innerHTML =
    `<h2 style='margin-bottom:10px;font-size:22px;'>${L.t}</h2>
    <div style='font-size:17px;margin-bottom:12px;'>${L.bal} <b style='color:#f59e0b;font-size:22px;'>💎 ${cur}</b></div>
    <div style='font-size:15px;color:#94a3b8;margin-bottom:6px;'>${L.pkg}</div>
    <select id='pay-pkg' class='inp'>${pOpts}</select>
    <div style='display:flex;flex-direction:column;gap:10px;margin-top:8px;'>
      <button class='cbtn' style='background:#f59e0b;' onclick="goBotPay('stars')">${L.b1}</button>
      <button class='cbtn' style='background:#38bdf8;' onclick="goBotPay('crypto')">${L.b2}</button>
      <button class='cbtn' style='background:#22c55e;' onclick="goBotPay('card')">${L.b3}</button>
    </div>
    <div style='margin-top:18px;padding-top:14px;border-top:1px solid #334155;display:flex;gap:8px;'><input id='promo-in' class='inp' style='margin:0;text-transform:uppercase;' placeholder='${L.ph}'><button class='cbtn' style='width:auto;padding:0 18px;' onclick='applyPromo()'>${L.btn}</button></div><div id='promo-msg' style='margin-top:8px;font-size:15px;'></div>`;
};

window.goBotPay = function(m) {
  const link = ["https:/", "t.me", BOT_USER].join("/") + "?start=pay_" + m + "_" + document.getElementById("pay-pkg").value;
  if (window.Telegram && window.Telegram.WebApp) { window.Telegram.WebApp.openTelegramLink(link); }
  else { window.location.href = link; }
};

window.applyPromo = function() {
  const code = document.getElementById("promo-in").value.trim().toUpperCase(), codes = { "AURA100": 100, "AURA500": 500, "AURAVIP": 2000 };
  const msg = document.getElementById("promo-msg"), used = JSON.parse(localStorage.getItem("aura_used_codes") || "[]");
  if (!codes[code]) { msg.innerHTML = "<span style='color:#ef4444'>Invalid code</span>"; return; }
  if (used.includes(code)) { msg.innerHTML = "<span style='color:#f59e0b'>Code already used</span>"; return; }
  used.push(code); localStorage.setItem("aura_used_codes", JSON.stringify(used));
  const cur = (parseInt(localStorage.getItem("aura_gems"), 10) || 0) + codes[code];
  localStorage.setItem("aura_gems", String(cur)); document.getElementById("wallet-btn").textContent = "💎 " + cur; openWalletModal(lang);
};
