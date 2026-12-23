const dict = {
  en: {
    sub: "All 13 essential modules for life, business & AI", back: "← Back", calc: "Calculate",
    finT: "💰 Finance (7 Tools)", finM: ["1. Loan / Mortgage", "2. Deposit / Compound", "3. Margin & Profit", "4. Currency & Crypto", "5. Tax / Commission", "6. Savings Goal", "7. Break-Even Point"],
    amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price", tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month",
    mo: "Monthly payment:", tot: "Total payout:", ov: "Overpayment:", fin: "Final amount:", pr: "Profit:", mk: "Markup:", mg: "Margin:", ld: "Loading...", live: "● Live rate", off: "● Backup rate", fee: "Fee:", tm: "Time needed:", mos: "months", yrs: "yrs", be: "Break-Even Sales:", un: "units/mo", rev: "Revenue needed:",
    bldT: "🏗️ Construction (5 Tools)", bldM: ["1. Room Area & Walls", "2. Paint Calculator", "3. Tiles / Laminate (+10%)", "4. Plaster / Putty (25kg)", "5. Concrete / Screed"],
    len: "Length (m)", wid: "Width (m)", hei: "Height (m)", area: "Area (m²)", layers: "Coats", pack: "Pack Size (m²)", thick: "Thickness (mm)",
    fl: "Floor / Ceiling:", per: "Perimeter:", wl: "Walls Area:", m2: "m²", m: "m", pt: "Paint needed", coats: "coats", res: "With +10% reserve:", L: "L", ar10: "Area (+10%):", pk: "Packs needed:", pcs: "pcs", mx: "Total Mix:", kg: "kg", bg25: "Bags (25 kg):", bgs: "bags", cv: "Concrete Volume:", m3: "m³", cm: "Cement (50kg bags):"
  },
  ru: {
    sub: "Все 13 модулей для жизни, бизнеса и ИИ в одном месте", back: "← Назад", calc: "Рассчитать",
    finT: "💰 Финансы (7 калькуляторов)", finM: ["1. Кредит / Ипотека", "2. Вклад / Сложный %", "3. Наценка и Маржа", "4. Конвертер Валют и Крипты", "5. Налоги и Комиссии", "6. Цель накоплений", "7. Точка безубыточности"],
    amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи", tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес",
    mo: "Платёж в месяц:", tot: "Общая выплата:", ov: "Переплата:", fin: "Итоговая сумма:", pr: "Прибыль:", mk: "Наценка:", mg: "Маржа:", ld: "Загрузка курса...", live: "● Рыночный курс", off: "● Резервный курс", fee: "Сумма %:", tm: "Понадобится времени:", mos: "мес.", yrs: "лет", be: "Точка безубыточности:", un: "шт./мес", rev: "Нужная выручка:",
    bldT: "🏗️ Строительство (5 расчётов)", bldM: ["1. Площадь пола и стен", "2. Расчёт краски", "3. Плитка / Ламинат (+10%)", "4. Штукатурка / Шпаклёвка", "5. Бетон и Стяжка пола"],
    len: "Длина (м)", wid: "Ширина (м)", hei: "Высота потолка (м)", area: "Площадь (м²)", layers: "Количество слоёв", pack: "В 1 упаковке (м²)", thick: "Толщина слоя (мм)",
    fl: "Площадь пола / потолка:", per: "Периметр:", wl: "Площадь стен:", m2: "м²", m: "м", pt: "Расход краски", coats: "сл.", res: "С запасом +10%:", L: "л", ar10: "Площадь (с запасом +10%):", pk: "Нужно упаковок:", pcs: "шт.", mx: "Всего смеси:", kg: "кг", bg25: "Мешков (по 25 кг):", bgs: "меш.", cv: "Объём бетона / стяжки:", m3: "м³", cm: "Цемент (мешки 50 кг):"
  },
  ar: {
    sub: "جميع الوحدات الـ 13 الأساسية للحياة والأعمال والذكاء", back: "رجوع →", calc: "احسب",
    finT: "💰 المالية (7 حاسبات)", finM: ["1. القروض والتمويل", "2. الادخار والفائدة المركبة", "3. هامش الربح", "4. محول العملات والكريبتو", "5. الضرائب والعمولات", "6. هدف الادخار", "7. نقطة التعادل"],
    amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع", tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً",
    mo: "القسط الشهري:", tot: "إجمالي المدفوعات:", ov: "إجمالي الفائدة:", fin: "المبلغ النهائي:", pr: "الربح:", mk: "نسبة الزيادة:", mg: "هامش الربح:", ld: "جاري التحميل...", live: "● سعر السوق المباشر", off: "● سعر احتياطي", fee: "قيمة النسبة:", tm: "المدة المطلوبة:", mos: "شهر", yrs: "سنة", be: "نقطة التعادل:", un: "وحدة/شهر", rev: "الإيراد المطلوب:",
    bldT: "🏗️ البناء والترميم (5 حاسبات)", bldM: ["1. مساحة الأرضية والجدران", "2. حاسبة الطلاء", "3. البلاط / الباركيه (+10%)", "4. اللياسة والمعجون (25 كجم)", "5. الخرسانة وصبة الأرضية"],
    len: "الطول (متر)", wid: "العرض (متر)", hei: "ارتفاع السقف (متر)", area: "المساحة (م²)", layers: "عدد الطبقات", pack: "مساحة الكرتون (م²)", thick: "السماكة (ملم)",
    fl: "مساحة الأرضية / السقف:", per: "المحيط:", wl: "مساحة الجدران:", m2: "م²", m: "متر", pt: "كمية الطلاء", coats: "طبقات", res: "مع احتياطي +10%:", L: "لتر", ar10: "المساحة (+10%):", pk: "عدد الكراتين:", pcs: "كرتون", mx: "إجمالي الخليط:", kg: "كجم", bg25: "عدد الأكياس (25 كجم):", bgs: "كيس", cv: "حجم الخرسانة:", m3: "م³", cm: "الأسمنت (أكياس 50 كجم):"
  }
};
const items = [
  { id:"ai", ic:"🤖", t:{en:"AI Studio",ru:"ИИ-Студия",ar:"استوديو الذكاء"}, d:{en:"Chat, Images, Voice",ru:"Чат, картинки, голос",ar:"دردشة، صور، صوت"} },
  { id:"finance", ic:"💰", t:{en:"Finance",ru:"Финансы",ar:"المالية"}, d:{en:"7 Calculators & Rates",ru:"7 расчётов и валюты",ar:"7 حاسبات وعملات"} },
  { id:"biz", ic:"💼", t:{en:"Business & Ads",ru:"Бизнес и Реклама",ar:"الأعمال والتسويق"}, d:{en:"Plans, Ads, ROI, Names",ru:"Бизнес-план, ROI, слоганы",ar:"خطط، إعلانات، أرباح"} },
  { id:"build", ic:"🏗️", t:{en:"Construction",ru:"Строительство",ar:"البناء"}, d:{en:"Area, Paint, Concrete",ru:"Площадь, краска, бетон",ar:"مساحة، طلاء، خرسانة"} },
  { id:"scan", ic:"📄", t:{en:"Translator & OCR",ru:"Перевод и Сканер",ar:"الترجمة والمسح"}, d:{en:"8 Languages, Photo, Docs",ru:"8 языков, фото, договоры",ar:"8 لغات، صور، عقود"} },
  { id:"fit", ic:"💪", t:{en:"Fitness & Health",ru:"Фитнес и Здоровье",ar:"اللياقة والصحة"}, d:{en:"BMI, Calories, Water",ru:"ИМТ, калории, вода",ar:"الوزن، السعرات، الماء"} },
  { id:"edu", ic:"🎓", t:{en:"Study & Languages",ru:"Учёба и Языки",ar:"الدراسة واللغات"}, d:{en:"Tutor, Phrasebook, Math",ru:"Репетитор, разговорник",ar:"معلم، محادثة، رياضيات"} },
  { id:"food", ic:"🍽️", t:{en:"Food & Kitchen",ru:"Еда и Кухня",ar:"الطعام والمطبخ"}, d:{en:"AI Recipes, Shopping List",ru:"Рецепты, список покупок",ar:"وصفات، قائمة تسوق"} },
  { id:"auto", ic:"🚗", t:{en:"Auto Helper",ru:"Авто-Помощник",ar:"مساعد السيارات"}, d:{en:"OBD Codes, Fuel, Check",ru:"Ошибки авто, топливо",ar:"أكواد الأعطال، الوقود"} },
  { id:"qibla", ic:"🧭", t:{en:"Prayer & Qibla",ru:"Молитвы и Кибла",ar:"الصلاة والقبلة"}, d:{en:"Worldwide GPS & Cities",ru:"Весь мир по GPS и городам",ar:"لكل العالم GPS ومدن"} },
  { id:"club", ic:"🤝", t:{en:"Family Club",ru:"Клуб знакомств",ar:"نادي التعارف"}, d:{en:"Safe Moderated Club",ru:"Безопасное общение",ar:"تعارف جاد ومحترم"} },
  { id:"wallet", ic:"💎", t:{en:"PRO & Balance",ru:"PRO и Баланс",ar:"الرصيد والاشتراك"}, d:{en:"Stars, Crypto, Cards",ru:"Stars, Крипта, Карты",ar:"نجوم، كريبتو، بطاقات"} },
  { id:"esim", ic:"📶", t:{en:"eSIM Sales",ru:"Продажа eSIM-карт",ar:"بيع شرائح eSIM"}, d:{en:"Coming soon",ru:"Скоро появится",ar:"قريباً"} }
];
let lang = localStorage.getItem("aura_lang") || (navigator.language.startsWith("ru") ? "ru" : (navigator.language.startsWith("ar") ? "ar" : "en"));
let activeMod = null;
const inp = (id, ph) => `<input id="${id}" class="inp" type="number" inputmode="decimal" placeholder="${ph}">`;
const btn = (fn) => `<button class="cbtn" onclick="${fn}">${dict[lang].calc}</button>`;
const val = (id) => parseFloat(document.getElementById(id).value) || 0;

window.getGems = function() {
  const raw = localStorage.getItem("aura_gems");
  if (raw === null) { localStorage.setItem("aura_gems", "10"); return 10; }
  return Math.max(0, parseInt(raw, 10) || 0);
};
window.takeGems = function(cost) {
  const cur = getGems();
  if (cur < cost) { if (window.openWalletModal) openWalletModal(lang); return false; }
  const next = cur - cost;
  localStorage.setItem("aura_gems", String(next));
  const badge = document.getElementById("wallet-btn");
  if (badge) badge.textContent = "💎 " + next;
  return true;
};
function renderFin() {
  const L = dict[lang], opts = L.finM.map((n, i) => `<option value="${i+1}">${n}</option>`).join("");
  const curs = ["USD","EUR","RUB","EGP","SAR","AED","USDT","TON","BTC"].map(c => `<option value="${c}">${c}</option>`).join("");
  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.finT}</h2><select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('ft-',7,this.value,'fin-res')">${opts}</select><div id="ft-1">${inp("f1-a",L.amt)}${inp("f1-r",L.rate)}${inp("f1-m",L.mon)}${btn("runFin(1)")}</div><div id="ft-2" style="display:none">${inp("f2-a",L.amt)}${inp("f2-r",L.rate)}${inp("f2-m",L.mon)}${btn("runFin(2)")}</div><div id="ft-3" style="display:none">${inp("f3-c",L.cost)}${inp("f3-s",L.sell)}${btn("runFin(3)")}</div><div id="ft-4" style="display:none">${inp("f4-a",L.amt)}<div style="display:flex;gap:8px;"><select id="f4-f" class="inp">${curs}</select><select id="f4-t" class="inp">${curs}</select></div>${btn("runFin(4)")}</div><div id="ft-5" style="display:none">${inp("f5-a",L.amt)}${inp("f5-t",L.tax)}${btn("runFin(5)")}</div><div id="ft-6" style="display:none">${inp("f6-g",L.goal)}${inp("f6-p",L.perMon)}${inp("f6-r",L.rate)}${btn("runFin(6)")}</div><div id="ft-7" style="display:none">${inp("f7-f",L.fix)}${inp("f7-s",L.sell)}${inp("f7-c",L.cost)}${btn("runFin(7)")}</div><div id="fin-res" class="resbox"></div>`;
}
function renderBld() {
  const L = dict[lang], opts = L.bldM.map((n, i) => `<option value="${i+1}">${n}</option>`).join("");
  return `<h2 style="margin-bottom:12px;font-size:19px;">${L.bldT}</h2><select class="inp" style="border-color:#38bdf8;font-weight:700;" onchange="swTab('bt-',5,this.value,'bld-res')">${opts}</select><div id="bt-1">${inp("b1-l",L.len)}${inp("b1-w",L.wid)}${inp("b1-h",L.hei)}${btn("runBld(1)")}</div><div id="bt-2" style="display:none">${inp("b2-a",L.area)}${inp("b2-l",L.layers)}${btn("runBld(2)")}</div><div id="bt-3" style="display:none">${inp("b3-a",L.area)}${inp("b3-p",L.pack)}${btn("runBld(3)")}</div><div id="bt-4" style="display:none">${inp("b4-a",L.area)}${inp("b4-t",L.thick)}${btn("runBld(4)")}</div><div id="bt-5" style="display:none">${inp("b5-l",L.len)}${inp("b5-w",L.wid)}${inp("b5-t",L.thick)}${btn("runBld(5)")}</div><div id="bld-res" class="resbox"></div>`;
}
function swTab(pref, max, v, resId) {
  for (let i = 1; i <= max; i++) document.getElementById(pref + i).style.display = (i == v) ? "block" : "none";
  document.getElementById(resId).style.display = "none";
  if (pref === "fdt-" && v == 2 && window.renderShop) renderShop();
}
async function runFin(id) {
  const R = dict[lang], out = document.getElementById("fin-res"); let h = "";
  if (id === 1) { const P=val("f1-a"), r=val("f1-r")/1200, n=val("f1-m"); if(P<=0||n<=0)return; const p=r===0?P/n:(P*r*Math.pow(1+r,n))/(Math.pow(1+r,n)-1); h=`${R.mo} <b style="color:#38bdf8">${p.toFixed(2)}</b><br>${R.tot} <b>${(p*n).toFixed(2)}</b><br>${R.ov} <b style="color:#f59e0b">${(p*n-P).toFixed(2)}</b>`; }
  else if (id === 2) { const P=val("f2-a"), r=val("f2-r")/1200, n=val("f2-m"); if(P<=0||n<=0)return; const tot=P*Math.pow(1+r,n); h=`${R.fin} <b style="color:#38bdf8">${tot.toFixed(2)}</b><br>${R.pr} <b style="color:#22c55e">+${(tot-P).toFixed(2)}</b>`; }
  else if (id === 3) { const c=val("f3-c"), s=val("f3-s"); if(c<=0||s<=0)return; const p=s-c; h=`${R.pr} <b style="color:#22c55e">${p.toFixed(2)}</b><br>${R.mk} <b>${((p/c)*100).toFixed(1)}%</b> | ${R.mg} <b>${((p/s)*100).toFixed(1)}%</b>`; }
  else if (id === 4) { const a=val("f4-a"), f=document.getElementById("f4-f").value, t=document.getElementById("f4-t").value; if(a<=0)return; out.style.display="block"; out.innerHTML=R.ld; let rates={USD:1,EUR:0.92,RUB:92,EGP:50.5,SAR:3.75,AED:3.67,USDT:1,TON:0.19,BTC:0.000011}, live=false; try { const data=await fetch(atob("aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9AZmF3YXphaG1lZDAvY3VycmVuY3ktYXBpQGxhdGVzdC92MS9jdXJyZW5jaWVzL3VzZC5qc29u")).then(x=>x.json()); if(data&&data.usd){const d=data.usd; rates={USD:1,EUR:d.eur||0.92,RUB:d.rub||92,EGP:d.egp||50.5,SAR:d.sar||3.75,AED:d.aed||3.67,USDT:1,TON:d.ton||0.19,BTC:d.btc||0.000011}; live=true;} } catch(e){} const res=(a/rates[f])*rates[t]; h=`<b>${a} ${f}</b> = <b style="color:#38bdf8">${res.toFixed(t==="BTC"?6:2)} ${t}</b><br><span style="font-size:12px;color:#94a3b8">${live?R.live:R.off}</span>`; }
  else if (id === 5) { const a=val("f5-a"), t=val("f5-t"); if(a<=0)return; const fee=a*(t/100); h=`+${t}%: <b style="color:#38bdf8">${(a+fee).toFixed(2)}</b> (${R.fee} ${fee.toFixed(2)})<br>-${t}%: <b style="color:#f59e0b">${(a-fee).toFixed(2)}</b>`; }
  else if (id === 6) { const g=val("f6-g"), p=val("f6-p"), r=val("f6-r")/1200; if(g<=0||p<=0)return; let s=0, m=0; while(s<g&&m<600){s=(s+p)*(1+r);m++;} h=`${R.tm} <b style="color:#38bdf8">${m} ${R.mos}</b> (${(m/12).toFixed(1)} ${R.yrs})`; }
  else if (id === 7) { const f=val("f7-f"), s=val("f7-s"), c=val("f7-c"); if(f<=0||s<=c)return; const u=Math.ceil(f/(s-c)); h=`${R.be} <b style="color:#38bdf8">${u} ${R.un}</b><br>${R.rev} <b>${(u*s).toFixed(2)}</b>`; }
  out.style.display="block"; out.innerHTML=h;
}
function runBld(id) {
  const R = dict[lang], out = document.getElementById("bld-res"); let h = "";
  if (id === 1) { const l=val("b1-l"), w=val("b1-w"), hi=val("b1-h"); if(l<=0||w<=0)return; const fl=l*w, p=2*(l+w), wl=p*hi; h=`${R.fl} <b style="color:#38bdf8">${fl.toFixed(2)} ${R.m2}</b><br>${R.per} <b>${p.toFixed(2)} ${R.m}</b>`+(hi>0?`<br>${R.wl} <b style="color:#22c55e">${wl.toFixed(2)} ${R.m2}</b>`:""); }
  else if (id === 2) { const a=val("b2-a"), ly=val("b2-l")||2; if(a<=0)return; const lt=a*ly*0.13; h=`${R.pt} (${ly} ${R.coats}): <b style="color:#38bdf8">${lt.toFixed(1)} ${R.L}</b><br>${R.res} <b style="color:#22c55e">${(lt*1.1).toFixed(1)} ${R.L}</b>`; }
  else if (id === 3) { const a=val("b3-a"), p=val("b3-p"); if(a<=0)return; const tot=a*1.1, pk=p>0?Math.ceil(tot/p):0; h=`${R.ar10} <b style="color:#38bdf8">${tot.toFixed(2)} ${R.m2}</b>`+(pk>0?`<br>${R.pk} <b style="color:#22c55e">${pk} ${R.pcs}</b>`:""); }
  else if (id === 4) { const a=val("b4-a"), t=val("b4-t"); if(a<=0||t<=0)return; const kg=a*t*1.2, bg=Math.ceil(kg/25); h=`${R.mx} <b style="color:#38bdf8">${kg.toFixed(1)} ${R.kg}</b><br>${R.bg25} <b style="color:#22c55e">${bg} ${R.bgs}</b>`; }
  else if (id === 5) { const l=val("b5-l"), w=val("b5-w"), t=val("b5-t"); if(l<=0||w<=0||t<=0)return; const v=l*w*(t/1000), cm=Math.ceil((v*320)/50); h=`${R.cv} <b style="color:#38bdf8">${v.toFixed(2)} ${R.m3}</b><br>${R.cm} <b style="color:#22c55e">${cm} ${R.bgs}</b>`; }
  out.style.display="block"; out.innerHTML=h;
}
function openActive() {
  if (!activeMod) return;
  const box = document.getElementById("mod-box");
  if (activeMod.id === "ai" && window.renderAI) box.innerHTML = window.renderAI(lang);
  else if (activeMod.id === "finance" && window.renderFinanceModule) box.innerHTML = window.renderFinanceModule(lang);    
  else if (activeMod.id === "biz" && window.renderBiz) box.innerHTML = window.renderBiz(lang);
  else if (activeMod.id === "build") box.innerHTML = renderBld();
  else if (activeMod.id === "scan" && window.renderScan) box.innerHTML = window.renderScan(lang);
  else if (activeMod.id === "fit" && window.renderFit) box.innerHTML = window.renderFit(lang);
  else if (activeMod.id === "edu" && window.renderEdu) { box.innerHTML = window.renderEdu(lang); nextEduWord(); }
  else if (activeMod.id === "food" && window.renderFood) box.innerHTML = window.renderFood(lang);
  else if (activeMod.id === "auto" && window.renderAuto) box.innerHTML = window.renderAuto(lang);
  else if (activeMod.id === "qibla" && window.renderQibla) box.innerHTML = window.renderQibla(lang);
  else if (activeMod.id === "club" && window.renderClub) { box.innerHTML = window.renderClub(lang); renderClubFeed(); }
  else if (activeMod.id === "wallet" && window.openWalletModal) openWalletModal(lang);
}
function setLang(l) {
  lang = l; localStorage.setItem("aura_lang", l);
  document.documentElement.lang = l; document.documentElement.dir = (l === "ar") ? "rtl" : "ltr";
  document.querySelectorAll(".lbtn").forEach(b => b.classList.remove("active"));
  document.getElementById("b-" + l).classList.add("active");
  document.getElementById("sub-txt").textContent = dict[l].sub;
  document.getElementById("back-txt").textContent = dict[l].back;
  const g = document.getElementById("grid"); g.innerHTML = "";
  items.forEach(m => {
    const c = document.createElement("div"); c.className = "tile";
    c.innerHTML = `<div class="icon">${m.ic}</div><div><div class="title">${m.t[l]}</div><div class="desc">${m.d[l]}</div></div>`;
    c.onclick = () => { if (m.id === "esim") { const notice = {ru:"Проект eSIM находится в разработке. Скоро появится!",en:"The eSIM project is under development. Coming soon!",ar:"مشروع eSIM قيد التطوير. سيظهر قريباً!"}; window.alert(notice[lang] || notice.en); return; } activeMod = m; document.getElementById("home").style.display="none"; document.getElementById("mod-screen").style.display="block"; openActive(); };
    g.appendChild(c);
  });
  openActive();
}
document.getElementById("b-en").onclick = () => setLang("en");
document.getElementById("b-ru").onclick = () => setLang("ru");
document.getElementById("b-ar").onclick = () => setLang("ar");
document.getElementById("back-txt").onclick = () => { activeMod = null; document.getElementById("mod-screen").style.display="none"; document.getElementById("home").style.display="block"; };
document.getElementById("wallet-btn").onclick = () => { if(window.openWalletModal) openWalletModal(lang); };
document.getElementById("wallet-btn").textContent = "💎 " + getGems();
setLang(lang);
window.useAuraGems = window.takeGems;
