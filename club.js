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
  if (banned.test(full)) {
    out.innerHTML = `<span style="color:#ef4444;font-weight:700;">${badMsg}</span>`;
    return;
  }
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
    en: { t: "💎 AURA Balance & Top-Up", bal: "Current Balance:", sub: "Choose payment method to buy credits for PRO AI & VIP tools:", p1: "⭐ Telegram Stars (Instant)", p2: "🪙 Crypto (USDT / TON / BTC)", p3: "💳 Bank Cards (Visa / MC / MIR)" },
    ru: { t: "💎 Баланс AURA и Пополнение", bal: "Ваш баланс:", sub: "Выберите способ пополнения кредитов для PRO-нейросетей и VIP-функций:", p1: "⭐ Telegram Stars (Мгновенно)", p2: "🪙 Криптовалюта (USDT / TON / BTC)", p3: "💳 Банковские карты (РФ / Мир / Visa)" },
    ar: { t: "💎 رصيد AURA والشحن", bal: "رصيدك الحالي:", sub: "اختر طريقة الدفع لشحن الرصيد:", p1: "⭐ نجوم تيليجرام (فوري)", p2: "🪙 عملات رقمية (USDT / TON)", p3: "💳 البطاقات البنكية (Visa / MasterCard)" }
  }[lang];
  const cur = parseInt(localStorage.getItem("aura_gems") || "10");
  document.getElementById("home").style.display = "none";
  document.getElementById("mod-screen").style.display = "block";
  document.getElementById("mod-box").innerHTML = `
    <h2 style="margin-bottom:10px;">${L.t}</h2>
    <div style="font-size:16px;margin-bottom:12px;">${L.bal} <b style="color:#f59e0b;font-size:20px;">💎 ${cur}</b></div>
    <p style="color:#94a3b8;font-size:13px;margin-bottom:14px;">${L.sub}</p>
    <button class="cbtn" style="margin-bottom:8px;background:#f59e0b;" onclick="addDemoGems(50)">${L.p1} (+50 💎)</button>
    <button class="cbtn" style="margin-bottom:8px;background:#22c55e;" onclick="addDemoGems(150)">${L.p2} (+150 💎)</button>
    <button class="cbtn" style="background:#38bdf8;" onclick="addDemoGems(500)">${L.p3} (+500 💎)</button>`;
};

window.addDemoGems = function(n) {
  const cur = parseInt(localStorage.getItem("aura_gems") || "10") + n;
  localStorage.setItem("aura_gems", cur);
  document.getElementById("wallet-btn").textContent = "💎 " + cur;
  openWalletModal(lang);
};
