window.bldLang = "en";
window.bldDraft = window.bldDraft || {};

// расход на 1 м³ (примерный): цемент, песок, щебень в кг, вода в литрах
// порядок кнопок: М400 без щебня, М500 без щебня, М400 с щебнем, М500 с щебнем
window.bldMixes = [
  { c: 450, s: 1350, g: 0, w: 220 },    // М400, без щебня, 1:3
  { c: 360, s: 1440, g: 0, w: 200 },    // М500, без щебня, 1:4
  { c: 300, s: 780, g: 1100, w: 180 },  // М400, с щебнем
  { c: 250, s: 830, g: 1100, w: 180 }   // М500, с щебнем
];
window.bldMix = window.bldMix || 0;

// каталог материалов: [ru, en, ar, расход, доп. значение]; последний пункт — «Другой», расход вводит клиент
window.bldCat = {
  2: [ // литров на 1 м² в один слой
    ["Водоэмульсионная","Water-based","طلاء مائي",0.13],["Латексная","Latex","لاتكس",0.11],["Эмаль / масляная","Enamel / oil","مينا / زيتي",0.1],
    ["Фасадная","Facade","واجهات",0.18],["Грунтовка","Primer","أساس (برايمر)",0.12],["Лак","Varnish","ورنيش",0.08],["Эпоксидная","Epoxy","إيبوكسي",0.2],["Другая (свой расход)","Other (own rate)","أخرى",0]],
  3: [ // запас на подрезку, %
    ["Керамическая плитка","Ceramic tile","سيراميك",10],["Керамогранит","Porcelain","بورسلين",10],["Мозаика","Mosaic","موزاييك",10],["Мрамор / гранит","Marble / granite","رخام / جرانيت",12],
    ["Ламинат","Laminate","لامينيت",7],["Паркет","Parquet","باركيه",10],["Кварцвинил / ПВХ","Vinyl (LVT/SPC)","فينيل",7],["Линолеум","Linoleum","مشمع",10],["Ковролин","Carpet","موكيت",10],["Другое (свой запас %)","Other (own reserve %)","أخرى",0]],
  4: [ // кг на 1 м² при слое 1 мм
    ["Гипсовая штукатурка","Gypsum plaster","لياسة جبسية",0.9],["Цементная штукатурка","Cement plaster","لياسة إسمنتية",1.6],["Известковая","Lime plaster","لياسة جيرية",1.4],
    ["Шпаклёвка","Putty","معجون",1.2],["Декоративная","Decorative","ديكورية",2.0],["Наливной пол","Self-levelling floor","أرضية ذاتية التسوية",1.6],["Плиточный клей","Tile adhesive","لاصق بلاط",1.4],["Другая смесь","Other mix","خلطة أخرى",0]],
  6: [ // штук на 1 м², м³ раствора или клея на 1 м²
    ["Кирпич, полкирпича","Brick, half","طوب نصف",51,0.023],["Кирпич, один кирпич","Brick, full","طوب كامل",102,0.059],["Блок 20 см","Block 20 cm","بلوك 20",5.3,0.01],
    ["Газоблок 10 см","AAC block 10 cm","بلوك خفيف 10",8.3,0.0018],["Газоблок 30 см","AAC block 30 cm","بلوك خفيف 30",8.3,0.0054],["Керамзито- / шлакоблок","LECA / cinder block","بلوك خفيف إسمنتي",12.6,0.016],
    ["Пазогребневая плита","Gypsum partition block","بلوك جبسي",3,0.0011],["Керамический блок 38 см","Ceramic block 38 cm","بلوك فخاري 38",17.3,0.045],["Другой (штук на м²)","Other (pcs per m²)","أخرى",0,0.02]],
  9: [ // площадь одного листа / панели, м² (0 = по площади)
    ["Гипсокартон","Drywall","جبس بورد",3],["Натяжной","Stretch","سقف مشدود",0],["Панели ПВХ","PVC panels","ألواح PVC",0.75],["Армстронг 60×60","Grid tiles 60×60","بلاطات 60×60",0.36],
    ["Реечный алюминиевый","Aluminium strip","شرائح ألمنيوم",0],["Деревянная вагонка","Wood lining","ألواح خشبية",0],["МДФ панели","MDF panels","ألواح MDF",0.62],["Другой (площадь листа)","Other (sheet area)","أخرى",-1]],
  10: [ // полезная площадь единицы, м²; минимальный угол
    ["Шифер асбестовый","Asbestos slate","ألواح أسبستية",1.6,12],["Металлошифер","Metal sheet","صاج مضلع",2,8],["Металлочерепица","Metal tile","قرميد معدني",2.3,14],["Гибкая черепица (пачка)","Shingles (pack)","قرميد مرن",3,12],
    ["Керамическая черепица","Clay tile","قرميد فخاري",0.075,22],["Цементная черепица","Concrete tile","قرميد إسمنتي",0.1,22],["Ондулин","Corrugated bitumen","ألواح بيتومينية",1.6,6],["Фальцевая (лист)","Standing seam","صاج بوصلات",1.2,7],
    ["Сэндвич-панель","Sandwich panel","ألواح ساندوتش",6,5],["Поликарбонат","Polycarbonate","بولي كربونات",12,6],["Рубероид (рулон)","Roofing felt (roll)","لفائف بيتومين",9,0],["ПВХ / ТПО мембрана","PVC / TPO membrane","غشاء PVC",40,0],["Другое (своя площадь)","Other (own area)","أخرى",0,0]]
};
window.bldPick = window.bldPick || {};
window.bldItem = function (id) { return window.bldCat[id][window.bldPick[id] || 0]; };
window.bldName = function (item) { return item[window.bldLang === "en" ? 1 : window.bldLang === "ar" ? 2 : 0]; };

window.bldSetMat = function (i, id) {
  window.bldPick[id] = i;
  document.querySelectorAll("#bld-win [data-mat]").forEach((b) => {
    const on = Number(b.dataset.mat) === i;
    b.style.background = on ? "#38bdf8" : "#1e293b";
    b.style.color = on ? "#0f172a" : "#fff";
  });
  const item = window.bldCat[id][i];
  document.getElementById("bld-mbtn").textContent = window.bldName(item) + " ▾";
  document.getElementById("bld-mlist").style.display = "none";
  const own = document.getElementById("b" + id + "-x"); // поле своего расхода
  if (own) own.closest("[data-field]").style.display = i === window.bldCat[id].length - 1 && id !== 10 ? "flex" : "none";
  const box = document.getElementById("bld-box");
  if (box) box.style.display = "none";
};

window.bldToggle = function () {
  const list = document.getElementById("bld-mlist");
  list.style.display = list.style.display === "none" ? "grid" : "none";
};

window.bldTypes = window.bldTypes || { 4: 0, 6: 0, 7: 0, 9: 0, 10: 1, 12: 0 };

window.bldSetType = function (i, id) {
  window.bldTypes[id] = i;
  document.querySelectorAll("#bld-win [data-type]").forEach((b) => {
    const on = Number(b.dataset.type) === i;
    b.style.background = on ? "#38bdf8" : "#1e293b";
    b.style.color = on ? "#0f172a" : "#fff";
  });
  const box = document.getElementById("bld-box");
  if (box) box.style.display = "none";
};

window.bldReset = function () {
  document.querySelectorAll("#bld-win input").forEach((f) => { f.value = ""; });
  document.getElementById("bld-box").style.display = "none";
};

window.bldInfo = function () {
  const data = Array.from(document.querySelectorAll("#bld-win input")).filter((f) => f.value)
    .map((f) => f.dataset.name + ": " + f.value);
  const picked = Array.from(document.querySelectorAll("#bld-win [data-mix], #bld-win [data-type], #bld-win [data-mat]"))
    .filter((b) => b.style.color !== "rgb(255, 255, 255)").map((b) => b.textContent);
  const text = picked.concat(data, "", document.getElementById("bld-res").innerText).join("\n");
  return text;
};

window.bldShare = function () {
  window.bldSend(document.querySelector("#bld-win b").textContent + "\n" + window.bldInfo());
};

window.bldSend = function (text) {
  if (navigator.share) navigator.share({ text: text }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => alert(window.bldL.copied), () => {});
};

// системная кнопка «Назад» закрывает расчёт, а не всё приложение
if (window.addEventListener) window.addEventListener("popstate", () => window.bldClose && window.bldClose());
window.bldBack = function () {
  if (history.state && history.state.bld) history.back();
  else window.bldClose();
};

window.bldSetMix = function (i) {
  window.bldMix = i;
  document.querySelectorAll("#bld-win [data-mix]").forEach((b) => {
    const on = Number(b.dataset.mix) === i;
    b.style.background = on ? "#38bdf8" : "#1e293b";
    b.style.color = on ? "#0f172a" : "#fff";
  });
  const box = document.getElementById("bld-box");
  if (box) box.style.display = "none";
};

window.renderBuildModule = function (lang) {
  const curLng = (lang === "ru" || lang === "ar" || lang === "en") ? lang : (window.lang || "en");
  window.bldLang = curLng;

  const L = {
    en: {
      t: "🏗️ Construction & Repair",
      m: ["Room Area & Walls", "Paint Calculator", "Flooring & Tiles", "Plaster / Putty", "Concrete / Floor Screed", "Bricks / Blocks", "Wallpaper", "Estimate", "Ceiling", "Roof", "Electrics", "Foundation"],
      mix: ["M400, no gravel", "M500, no gravel", "M400 with gravel", "M500 with gravel"],
      types: ["Gypsum plaster", "Cement plaster", "Putty"], open: "Windows + doors (m²)", pPaint: "Price per litre", pPack: "Price per pack", pBag: "Price per bag", pCem: "Price per cement bag", clear: "Clear", share: "Share", copied: "Copied",
      hint: ["Windows and doors are optional.", "Approximate rates, check the can. Default: 2 coats.", "Cutting reserve depends on the material.", "25 kg bags. Check the rate on your bag.", "Approximate rates, no reserve. Add water gradually.", "Includes 5% reserve. 10 mm mortar joint.", "10 cm per strip is added for trimming. Empty roll length = 10.05 m.", "", "Reserve 10% included. Rates are approximate.", "Same pitch on all slopes. Reserve: 1–2 slopes 10%, 3 slopes 13%, 4 slopes 15%.", "Rough estimate with 15% reserve. An electrician must confirm it.", "Strip foundation, 4 bars Ø12, stirrups every 0.4 m. An engineer must confirm it."],
      btypes: ["Half-brick", "One brick", "Block 20 cm"], rtypes: ["Roll 0.53 m", "Roll 1.06 m"], ctypes: ["Drywall", "Stretch", "PVC panels"], mats: ["Asbestos slate", "Metal sheet", "Metal tile"], nails: "Roofing nails:", rscrew: "Roofing screws:", low: "Slope is too low for this material. Minimum:", asb: "Asbestos: do not cut dry, wear a respirator.", ftypes: ["Shed (1 slope)", "Gable (2 slopes)", "3 slopes", "Hip (4 slopes)"], hips: "Hips:", eaves: "Eaves / gutters:", rise: "Roof rise:", raft: "Rafter length:", raftN: "Rafters:", fw: "Foundation width (m)", fd: "Foundation depth (m)", inner: "Inner walls (m)", pConc: "Price per cement bag", tape: "Strip length:", bar12: "Rebar Ø12:", bar8: "Stirrups Ø8:", price: "Price (sheet / m² / panel)", xPaint: "Litres per m² (1 coat)", xRes: "Reserve (%)", xMix: "kg per m² per 1 mm", xPcs: "Pieces per m²", xArea: "Sheet area (m²)", resv: "Reserve:", ang: "Slope angle (°)", over: "Overhang (m)", sheet: "Usable sheet area (m²)", pSheet: "Price per sheet / piece", glue: "Glue:", sock: "Sockets", sw: "Switches", lamp: "Lights", pCab: "Cable price per metre", sheets: "Sheets:", cd: "Ceiling profile:", ud: "Wall profile:", hang: "Hangers:", screw: "Screws:", panels: "Panels:", roofA: "Roof area:", mat: "Material with reserve:", film: "Membrane:", ridge: "Ridge:", cab25: "Cable 3×2.5 (sockets):", cab15: "Cable 3×1.5 (light):", boxes: "Back boxes:", brk: "Breakers:",
      wlen: "Wall length (m)", pPiece: "Price per piece", doors: "Door width (m)", roll: "Roll length (m)", rep: "Pattern repeat (cm)", pRoll: "Price per roll", add: "Add to estimate", added: "Added", total: "Total:", empty: "Estimate is empty. Make a calculation and press “Add to estimate”.", del: "Delete all?", pcsW: "Pieces:", mortar: "Mortar:", strips: "Strips:", rolls: "Rolls:", tooShort: "The roll is shorter than the wall.",
      len: "Length (m)", wid: "Width (m)", hei: "Wall Height (m)", area: "Area (m²)",
      layers: "Coats / Layers", pack: "Pack Size (m²)", thick: "Thickness (mm)", calc: "Calculate",
      fill: "Fill in the fields with numbers above zero."
    },
    ru: {
      t: "🏗️ Строительство",
      m: ["Площадь пола и стен", "Расчёт краски", "Пол и плитка", "Штукатурка / Шпаклёвка", "Бетон и стяжка пола", "Кирпич и блоки", "Обои", "Общая смета", "Потолок", "Крыша", "Электрика", "Фундамент"],
      mix: ["М400 без щебня", "М500 без щебня", "М400 с щебнем", "М500 с щебнем"],
      types: ["Гипсовая штукатурка", "Цементная штукатурка", "Шпаклёвка"], open: "Окна и двери (м²)", pPaint: "Цена за 1 литр", pPack: "Цена за упаковку", pBag: "Цена за мешок", pCem: "Цена мешка цемента", clear: "Очистить", share: "Поделиться", copied: "Скопировано",
      hint: ["Окна и двери можно не заполнять.", "Расход примерный, сверьте с банкой. Если слои не указаны, считаются 2.", "Запас на подрезку зависит от материала.", "Мешки по 25 кг. Сверьте расход с надписью на мешке.", "Нормы примерные, без запаса. Воду добавляйте постепенно.", "Учтён запас 5%. Шов раствора 10 мм.", "На подрезку каждой полосы добавлено 10 см. Пустая длина рулона = 10,05 м.", "", "Учтён запас 10%. Нормы примерные.", "Угол всех скатов одинаковый. Запас: 1–2 ската 10%, 3 ската 13%, 4 ската 15%.", "Прикидка с запасом 15%. Схему и сечение должен проверить электрик.", "Ленточный фундамент: 4 прутка Ø12, хомуты через 0,4 м. Проект должен проверить инженер."],
      btypes: ["В полкирпича", "В один кирпич", "Блок 20 см"], rtypes: ["Рулон 0,53 м", "Рулон 1,06 м"], ctypes: ["Гипсокартон", "Натяжной", "Панели ПВХ"], mats: ["Шифер асбестовый", "Металлошифер", "Металлочерепица"], nails: "Шиферные гвозди:", rscrew: "Кровельные саморезы:", low: "Угол мал для этого материала. Минимум:", asb: "Асбест: не резать всухую, работать в респираторе.", ftypes: ["Односкатная", "Двускатная", "Трёхскатная", "Четырёхскатная"], hips: "Рёбра (хребты):", eaves: "Карнизы / водосток:", rise: "Высота подъёма:", raft: "Длина стропила:", raftN: "Стропил:", fw: "Ширина ленты (м)", fd: "Высота ленты (м)", inner: "Внутренние стены (м)", pConc: "Цена мешка цемента", tape: "Длина ленты:", bar12: "Арматура Ø12:", bar8: "Хомуты Ø8:", price: "Цена (лист / м² / панель)", xPaint: "Литров на м² (1 слой)", xRes: "Запас (%)", xMix: "кг на м² при 1 мм", xPcs: "Штук на м²", xArea: "Площадь листа (м²)", resv: "Запас:", ang: "Угол ската (°)", over: "Свес (м)", sheet: "Полезная площадь листа (м²)", pSheet: "Цена за лист / штуку", glue: "Клей:", sock: "Розетки (шт.)", sw: "Выключатели (шт.)", lamp: "Светильники (шт.)", pCab: "Цена 1 м кабеля", sheets: "Листов:", cd: "Потолочный профиль:", ud: "Пристенный профиль:", hang: "Подвесы:", screw: "Саморезы:", panels: "Панелей:", roofA: "Площадь крыши:", mat: "Материал с запасом:", film: "Гидроизоляция:", ridge: "Конёк:", cab25: "Кабель 3×2,5 (розетки):", cab15: "Кабель 3×1,5 (свет):", boxes: "Подрозетники:", brk: "Автоматы:",
      wlen: "Длина стены (м)", pPiece: "Цена за 1 штуку", doors: "Ширина дверей (м)", roll: "Длина рулона (м)", rep: "Шаг рисунка (см)", pRoll: "Цена за рулон", add: "Добавить в смету", added: "Добавлено", total: "Итого:", empty: "Смета пустая. Сделайте расчёт и нажмите «Добавить в смету».", del: "Удалить всё?", pcsW: "Штук:", mortar: "Раствор:", strips: "Полос:", rolls: "Рулонов:", tooShort: "Рулон короче высоты стены.",
      len: "Длина (м)", wid: "Ширина (м)", hei: "Высота потолка (м)", area: "Площадь (м²)",
      layers: "Количество слоёв", pack: "В 1 упаковке (м²)", thick: "Толщина слоя (мм)", calc: "Рассчитать",
      fill: "Заполните поля числами больше нуля."
    },
    ar: {
      t: "🏗️ البناء والترميم",
      m: ["مساحة الأرضية والجدران", "حاسبة الطلاء", "الأرضيات والبلاط", "اللياسة والمعجون", "الخرسانة وصبة الأرضية", "الطوب والبلوك", "ورق الجدران", "المقايسة الإجمالية", "الأسقف", "السطح المائل", "الكهرباء", "الأساسات"],
      mix: ["M400 بدون حصى", "M500 بدون حصى", "M400 مع حصى", "M500 مع حصى"],
      types: ["لياسة جبسية", "لياسة إسمنتية", "معجون"], open: "النوافذ والأبواب (م²)", pPaint: "سعر اللتر", pPack: "سعر الكرتون", pBag: "سعر الكيس", pCem: "سعر كيس الأسمنت", clear: "مسح", share: "مشاركة", copied: "تم النسخ",
      hint: ["النوافذ والأبواب اختيارية.", "معدلات تقريبية، راجع العبوة. الافتراضي طبقتان.", "احتياطي القص حسب المادة.", "أكياس 25 كجم. راجع المعدل على الكيس.", "معدلات تقريبية بدون احتياطي. أضف الماء تدريجياً.", "يشمل 5% احتياطي. فاصل المونة 10 ملم.", "يضاف 10 سم لكل شريحة للقص. طول الرول الفارغ = 10.05 متر.", "", "يشمل 10% احتياطي. المعدلات تقريبية.", "زاوية كل الميول متساوية. الاحتياطي: ميل أو ميلان 10%، ثلاثة 13%، أربعة 15%.", "تقدير تقريبي مع 15% احتياطي. يجب أن يراجعه كهربائي.", "أساس شريطي: 4 قضبان Ø12 وكانات كل 0.4 م. يجب أن يراجعه مهندس."],
      btypes: ["نصف طوبة", "طوبة كاملة", "بلوك 20 سم"], rtypes: ["رول 0.53 م", "رول 1.06 م"], ctypes: ["جبس بورد", "سقف مشدود", "ألواح PVC"], mats: ["ألواح أسبستية", "صاج مضلع", "قرميد معدني"], nails: "مسامير الألواح:", rscrew: "براغي السطح:", low: "الميل قليل لهذه المادة. الحد الأدنى:", asb: "الأسبستوس: لا يُقص جافاً، استخدم كمامة.", ftypes: ["ميل واحد", "ميلان", "ثلاثة ميول", "أربعة ميول"], hips: "حواف الميل:", eaves: "الأفاريز / المزاريب:", rise: "ارتفاع السطح:", raft: "طول الرافدة:", raftN: "عدد الروافد:", fw: "عرض الأساس (متر)", fd: "ارتفاع الأساس (متر)", inner: "الجدران الداخلية (متر)", pConc: "سعر كيس الأسمنت", tape: "طول الأساس:", bar12: "حديد Ø12:", bar8: "كانات Ø8:", price: "السعر (لوح / م² / شريحة)", xPaint: "لتر لكل م² (طبقة)", xRes: "الاحتياطي (%)", xMix: "كجم لكل م² لسمك 1 ملم", xPcs: "قطع لكل م²", xArea: "مساحة اللوح (م²)", resv: "الاحتياطي:", ang: "زاوية الميل (°)", over: "البروز (متر)", sheet: "المساحة المفيدة للوح (م²)", pSheet: "سعر اللوح / القطعة", glue: "الغراء:", sock: "المقابس", sw: "المفاتيح", lamp: "وحدات الإنارة", pCab: "سعر متر السلك", sheets: "الألواح:", cd: "بروفيل السقف:", ud: "بروفيل الجدار:", hang: "العلاقات:", screw: "البراغي:", panels: "الشرائح:", roofA: "مساحة السطح:", mat: "المادة مع الاحتياطي:", film: "العزل المائي:", ridge: "قمة السطح:", cab25: "سلك 3×2.5 (مقابس):", cab15: "سلك 3×1.5 (إنارة):", boxes: "علب التثبيت:", brk: "القواطع:",
      wlen: "طول الجدار (متر)", pPiece: "سعر القطعة", doors: "عرض الأبواب (متر)", roll: "طول الرول (متر)", rep: "تكرار النقشة (سم)", pRoll: "سعر الرول", add: "أضف إلى المقايسة", added: "تمت الإضافة", total: "الإجمالي:", empty: "المقايسة فارغة. احسب ثم اضغط «أضف إلى المقايسة».", del: "حذف الكل؟", pcsW: "عدد القطع:", mortar: "المونة:", strips: "الشرائح:", rolls: "الرولات:", tooShort: "الرول أقصر من ارتفاع الجدار.",
      len: "الطول (متر)", wid: "العرض (متر)", hei: "ارتفاع السقف (متر)", area: "المساحة (م²)",
      layers: "عدد الطبقات", pack: "مساحة الكرتون (م²)", thick: "السماكة (ملم)", calc: "احسب",
      fill: "املأ الحقول بأرقام أكبر من صفر."
    }
  }[curLng];

  window.bldL = L;
  window.bldClose(); // если экран был открыт (например, при смене языка)

  const icons = ["📐", "🎨", "🔲", "🪣", "🏗️", "🧱", "🖼️", "🧾", "⬜", "🏠", "💡", "⛏️"];
  const tiles = [0, 1, 2, 3, 4, 11, 5, 6, 8, 9, 10, 7].map((i) => `<button type="button" onclick="bldOpen(${i + 1})" style="background:#1e293b;border:1px solid #475569;border-radius:14px;padding:8px 4px;color:#fff;font-weight:800;font-family:inherit;line-height:1.25;cursor:pointer;"><div style="font-size:26px;margin-bottom:2px;">${icons[i]}</div>${L.m[i]}</button>`).join("");

  return `<h2 style="margin-bottom:12px;">${L.t}</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${tiles}</div>`;
};

window.bldEstLoad = function () {
  try {
    const a = JSON.parse(localStorage.getItem("aura_bld_est") || "[]");
    if (Array.isArray(a)) window.bldEstMem = a;
  } catch (e) {}
  return window.bldEstMem || [];
};

window.bldEstSave = function (a) {
  window.bldEstMem = a;
  try { localStorage.setItem("aura_bld_est", JSON.stringify(a)); } catch (e) {}
};

window.bldAdd = function (btn) {
  const a = window.bldEstLoad();
  a.push({ name: document.querySelector("#bld-win b").textContent, text: window.bldInfo(), sum: window.bldSum || 0 });
  window.bldEstSave(a);
  btn.textContent = "✓ " + window.bldL.added;
  btn.disabled = true;
};

window.bldEstDelete = function (i) {
  const a = window.bldEstLoad();
  a.splice(i, 1);
  window.bldEstSave(a);
  window.bldEstDraw();
};

window.bldEstClear = function () {
  if (!confirm(window.bldL.del)) return;
  window.bldEstSave([]);
  window.bldEstDraw();
};

window.bldEstDraw = function () {
  const L = window.bldL, a = window.bldEstLoad(), box = document.getElementById("bld-est");
  if (!box) return;
  box.textContent = "";
  if (!a.length) { box.textContent = L.empty; return; }
  a.forEach((item, i) => {
    const card = document.createElement("div");
    card.style.cssText = "background:#1e293b;border:1px solid #334155;border-radius:12px;padding:12px;margin-bottom:10px;white-space:pre-wrap;";
    card.textContent = (i + 1) + ". " + item.name + "\n" + item.text;
    const x = document.createElement("button");
    x.type = "button";
    x.textContent = "✕";
    x.style.cssText = "display:block;margin-top:6px;background:#ef4444;border:0;border-radius:8px;color:#fff;font-size:18px;padding:4px 14px;cursor:pointer;";
    x.onclick = () => window.bldEstDelete(i);
    card.appendChild(x);
    box.appendChild(card);
  });
  const total = document.createElement("div");
  total.style.cssText = "font-size:28px;font-weight:800;color:#f59e0b;margin:12px 0;";
  total.textContent = L.total + " " + a.reduce((n, item) => n + (Number(item.sum) || 0), 0).toFixed(2);
  box.appendChild(total);
  [["📤 " + L.share, () => window.bldSend([L.m[7]].concat(a.map((item, i) => "\n" + (i + 1) + ". " + item.name + "\n" + item.text), "\n" + total.textContent).join("\n"))],
   ["✕ " + L.clear, window.bldEstClear]].forEach(([label, fn]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = fn;
    b.style.cssText = "width:100%;margin-bottom:10px;padding:12px;border-radius:12px;border:1px solid #38bdf8;background:none;color:#fff;font-size:20px;font-weight:800;font-family:inherit;cursor:pointer;";
    box.appendChild(b);
  });
};

window.bldOpen = function (id) {
  const L = window.bldL;
  window.bldClose();

  const fields = {
    1: [["b1-l", L.len], ["b1-w", L.wid], ["b1-h", L.hei], ["b1-o", L.open]],
    2: [["b2-a", L.area], ["b2-l", L.layers], ["b2-c", L.pPaint], ["b2-x", L.xPaint]],
    3: [["b3-a", L.area], ["b3-p", L.pack], ["b3-c", L.pPack], ["b3-x", L.xRes]],
    4: [["b4-a", L.area], ["b4-t", L.thick], ["b4-c", L.pBag], ["b4-x", L.xMix]],
    5: [["b5-l", L.len], ["b5-w", L.wid], ["b5-t", L.thick], ["b5-c", L.pCem]],
    6: [["b6-l", L.wlen], ["b6-h", L.hei], ["b6-o", L.open], ["b6-c", L.pPiece], ["b6-x", L.xPcs]],
    7: [["b7-l", L.len], ["b7-w", L.wid], ["b7-h", L.hei], ["b7-d", L.doors], ["b7-r", L.roll], ["b7-p", L.rep], ["b7-c", L.pRoll]],
    9: [["b9-l", L.len], ["b9-w", L.wid], ["b9-c", L.price], ["b9-x", L.xArea]],
    10: [["b10-l", L.len], ["b10-w", L.wid], ["b10-a", L.ang], ["b10-o", L.over], ["b10-s", L.sheet], ["b10-c", L.pSheet]],
    11: [["b11-l", L.len], ["b11-w", L.wid], ["b11-s", L.sock], ["b11-v", L.sw], ["b11-n", L.lamp], ["b11-c", L.pCab]],
    12: [["b12-l", L.len], ["b12-w", L.wid], ["b12-b", L.fw], ["b12-h", L.fd], ["b12-i", L.inner], ["b12-c", L.pConc]]
  }[id] || [];

  const inputs = fields.map(([fid, name]) => `<div data-field style="display:flex;flex-direction:column;justify-content:flex-end;margin-bottom:10px;"><div style="font-size:18px;color:#cbd5e1;margin-bottom:4px;">${name}</div><input id="${fid}" data-name="${name}" type="number" inputmode="decimal" style="width:100%;box-sizing:border-box;height:56px;padding:6px 14px;border-radius:12px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:28px;"></div>`).join("");

  const mixes = id === 5
    ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">${L.mix.map((n, i) => `<button type="button" data-mix="${i}" onclick="bldSetMix(${i})" style="padding:10px 4px;border-radius:10px;border:1px solid #475569;font-size:18px;font-weight:800;font-family:inherit;cursor:pointer;">${n}</button>`).join("")}</div>`
    : "";

  const list = id === 7 ? L.rtypes : id === 10 ? L.ftypes : id === 12 ? [L.mix[2], L.mix[3]] : null;
  const types = list
    ? `<div style="display:grid;grid-template-columns:repeat(${list.length === 3 ? 3 : 2},1fr);gap:8px;margin-bottom:10px;">${list.map((n, i) => `<button type="button" data-type="${i}" onclick="bldSetType(${i},${id})" style="padding:10px 2px;border-radius:10px;border:1px solid #475569;font-size:16px;font-weight:800;font-family:inherit;cursor:pointer;">${n}</button>`).join("")}</div>`
    : "";

  const mats = window.bldCat[id]
    ? `<button type="button" id="bld-mbtn" onclick="bldToggle()" style="width:100%;padding:12px;margin-bottom:8px;border-radius:12px;border:2px solid #38bdf8;background:#1e293b;color:#fff;font-size:20px;font-weight:800;font-family:inherit;cursor:pointer;"></button>
      <div id="bld-mlist" style="display:none;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">${window.bldCat[id].map((m, i) => `<button type="button" data-mat="${i}" onclick="bldSetMat(${i},${id})" style="padding:10px 4px;border-radius:10px;border:1px solid #475569;font-size:16px;font-weight:800;font-family:inherit;cursor:pointer;">${window.bldName(m)}</button>`).join("")}</div>`
    : "";

  const win = document.createElement("div");
  win.id = "bld-win";
  win.dir = window.bldLang === "ar" ? "rtl" : "ltr";
  win.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;background:#0f172a;color:#fff;overflow-y:auto;box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px));";
  win.innerHTML = `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
      <button type="button" onclick="bldBack()" aria-label="Back" style="background:#1e293b;border:1px solid #334155;border-radius:10px;color:#fff;font-size:24px;padding:6px 16px;cursor:pointer;">${window.bldLang === "ar" ? "→" : "←"}</button>
      <b style="font-size:22px;">${L.m[id - 1]}</b></div>
    ${mixes}
    ${types}
    ${mats}
    <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:8px;">${inputs}</div>
    <div style="font-size:16px;color:#cbd5e1;margin-bottom:10px;">${L.hint[id - 1]}</div>
    <button type="button" onclick="runBld(${id})" style="width:100%;padding:14px;border-radius:12px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;font-size:24px;cursor:pointer;">${L.calc}</button>
    <div id="bld-box" style="display:none;">
      <div id="bld-res" style="margin-top:12px;padding:14px;border-radius:12px;background:#1e293b;border:1px solid #38bdf8;font-size:24px;line-height:1.5;"></div>
      <button type="button" id="bld-add" onclick="bldAdd(this)" style="width:100%;margin-top:10px;padding:12px;border-radius:12px;border:none;background:#22c55e;color:#0f172a;font-size:20px;font-weight:800;font-family:inherit;cursor:pointer;">➕ ${L.add}</button>
      <button type="button" onclick="bldShare()" style="width:100%;margin-top:10px;padding:12px;border-radius:12px;border:1px solid #38bdf8;background:none;color:#fff;font-size:20px;font-weight:800;font-family:inherit;cursor:pointer;">📤 ${L.share}</button>
    </div>
    <button type="button" onclick="bldReset()" style="width:100%;margin-top:10px;padding:10px;border:none;background:none;color:#cbd5e1;font-size:18px;font-family:inherit;cursor:pointer;">✕ ${L.clear}</button>`;
  if (id === 8) {
    win.lastElementChild.remove();
    while (win.children.length > 1) win.lastElementChild.remove();
    win.insertAdjacentHTML("beforeend", '<div id="bld-est" style="font-size:20px;line-height:1.45;"></div>');
  }
  document.body.appendChild(win);
  if (id === 8) window.bldEstDraw();
  document.body.style.overflow = "hidden";
  if (id === 5) window.bldSetMix(window.bldMix);
  if (list) window.bldSetType(window.bldTypes[id], id);
  if (window.bldCat[id]) window.bldSetMat(window.bldPick[id] || 0, id);
  if (!(history.state && history.state.bld)) history.pushState({ bld: 1 }, "");

  win.querySelectorAll("input").forEach((f) => {
    f.value = window.bldDraft[f.id] || "";
    // при изменении числа старый результат скрывается
    f.addEventListener("input", () => { document.getElementById("bld-box").style.display = "none"; });
  });
};

window.bldClose = function () {
  const win = document.getElementById("bld-win");
  if (!win) return;
  win.querySelectorAll("input[id]").forEach((f) => { window.bldDraft[f.id] = f.value; });
  win.remove();
  document.body.style.overflow = "";
};

window.runBld = function (id) {
  const out = document.getElementById("bld-res");
  if (!out) return;
  const val = (el) => {
    const node = document.getElementById(el);
    return node ? (parseFloat(node.value) || 0) : 0;
  };
  const R = {
    en: {
      fl: "Floor / Ceiling:", per: "Perimeter:", wl: "Walls Area:", m2: "m²", m: "m",
      pt: "Paint needed", coats: "coats", res: "With +10% reserve:", L: "L",
      ar10: "Area (+10% cut reserve):", pk: "Packs needed:", pcs: "pcs",
      mx: "Total Mix:", kg: "kg", bg25: "Bags (25 kg):", bgs: "bags",
      cv: "Concrete Volume:", m3: "m³", cm: "Cement (50 kg bags):", sd: "Sand:", gr: "Gravel:", wt: "Water:"
    },
    ru: {
      fl: "Площадь пола / потолка:", per: "Периметр:", wl: "Площадь стен:", m2: "м²", m: "м",
      pt: "Расход краски", coats: "сл.", res: "С запасом +10%:", L: "л",
      ar10: "Площадь (с запасом +10%):", pk: "Нужно упаковок:", pcs: "шт.",
      mx: "Всего смеси:", kg: "кг", bg25: "Мешков (по 25 кг):", bgs: "меш.",
      cv: "Объём бетона / стяжки:", m3: "м³", cm: "Цемент (мешки по 50 кг):", sd: "Песок:", gr: "Щебень:", wt: "Вода:"
    },
    ar: {
      fl: "مساحة الأرضية / السقف:", per: "المحيط:", wl: "مساحة الجدران:", m2: "م²", m: "متر",
      pt: "كمية الطلاء", coats: "طبقات", res: "مع احتياطي +10%:", L: "لتر",
      ar10: "المساحة (+10% احتياطي القص):", pk: "عدد الكراتين:", pcs: "كرتون",
      mx: "إجمالي الخليط:", kg: "كجم", bg25: "عدد الأكياس (25 كجم):", bgs: "كيس",
      cv: "حجم الخرسانة:", m3: "م³", cm: "الأسمنت (أكياس 50 كجم):", sd: "الرمل:", gr: "الحصى:", wt: "الماء:"
    }
  }[window.bldLang || window.lang || "en"];

  if (document.activeElement) document.activeElement.blur(); // убираем клавиатуру

  // защита от лишней упаковки из-за погрешности дробных чисел
  const ceil = (x) => Math.ceil(x - 1e-9);

  let html = "";
  const C = { en: "Cost:", ru: "Стоимость:", ar: "التكلفة:" }[window.bldLang] || "Cost:";
  window.bldSum = 0;
  const cost = (price, qty) => price > 0 && qty > 0 ? (window.bldSum = price * qty, `<br>${C} <b style="color:#f59e0b">${(price * qty).toFixed(2)}</b>`) : "";
  if (id === 1) {
    const l = val("b1-l"), w = val("b1-w"), h = val("b1-h");
    if (l > 0 && w > 0) {
      const floor = l * w, perim = 2 * (l + w), walls = Math.max(0, perim * h - Math.max(0, val("b1-o")));
      html = `${R.fl} <b style="color:#38bdf8">${floor.toFixed(2)} ${R.m2}</b><br>${R.per} <b>${perim.toFixed(2)} ${R.m}</b>` + (h > 0 ? `<br>${R.wl} <b style="color:#22c55e">${walls.toFixed(2)} ${R.m2}</b>` : "");
    }
  } else if (id === 2) {
    const a = val("b2-a"), layers = val("b2-l") > 0 ? val("b2-l") : 2;
    if (a > 0) {
      const item = window.bldItem(2), rate = item[3] || val("b2-x");
      if (rate > 0) {
      const liters = a * layers * rate;
      html = `${R.pt} (${layers} ${R.coats}): <b style="color:#38bdf8">${liters.toFixed(1)} ${R.L}</b><br>${R.res} <b style="color:#22c55e">${(liters * 1.1).toFixed(1)} ${R.L}</b>` + cost(val("b2-c"), liters * 1.1);
      html = `<b>${window.bldName(item)}</b><br>` + html;
      }
    }
  } else if (id === 3) {
    const a = val("b3-a"), p = val("b3-p");
    if (a > 0) {
      const item = window.bldItem(3), pct = item[3] || Math.max(0, val("b3-x"));
      const totalA = a * (1 + pct / 100);
      const packs = p > 0 ? ceil(totalA / p) : 0;
      html = `<b>${window.bldName(item)}</b><br>${window.bldL.resv} ${pct}%<br>${window.bldL.mat} <b style="color:#38bdf8">${totalA.toFixed(2)} ${R.m2}</b>` + (packs > 0 ? `<br>${R.pk} <b style="color:#22c55e">${packs} ${R.pcs}</b>` : "") + cost(val("b3-c"), packs);
    }
  } else if (id === 4) {
    const a = val("b4-a"), t = val("b4-t");
    if (a > 0 && t > 0) {
      const item = window.bldItem(4), rate = item[3] || val("b4-x");
      if (rate > 0) {
      const kg = a * t * rate;
      const bags = ceil(kg / 25);
      html = `${R.mx} <b style="color:#38bdf8">${kg.toFixed(1)} ${R.kg}</b><br>${R.bg25} <b style="color:#22c55e">${bags} ${R.bgs}</b>` + cost(val("b4-c"), bags);
      html = `<b>${window.bldName(item)}</b><br>` + html;
      }
    }
  } else if (id === 5) {
    const l = val("b5-l"), w = val("b5-w"), t = val("b5-t");
    if (l > 0 && w > 0 && t > 0) {
      const vol = l * w * (t / 1000);
      const mix = window.bldMixes[window.bldMix];
      const cement = vol * mix.c;
      const row = (name, value) => `<br>${name} <b>${Math.round(value)} ${R.kg}</b>`;
      html = `<b>${window.bldL.mix[window.bldMix]}</b><br>${R.cv} <b style="color:#38bdf8">${vol.toFixed(2)} ${R.m3}</b><br>${R.cm} <b style="color:#22c55e">${ceil(cement / 50)} ${R.bgs}</b> (${Math.round(cement)} ${R.kg})`
        + row(R.sd, vol * mix.s) + (mix.g ? row(R.gr, vol * mix.g) : "") + `<br>${R.wt} <b>${Math.round(vol * mix.w)} ${R.L}</b>` + cost(val("b5-c"), ceil(cement / 50));
    }
  }
  const L = window.bldL;
  let note = "";
  if (id === 6) {
    const l = val("b6-l"), h = val("b6-h");
    const area = Math.max(0, l * h - Math.max(0, val("b6-o")));
    if (l > 0 && h > 0 && area > 0 && (window.bldItem(6)[3] || val("b6-x")) > 0) {
      const item = window.bldItem(6), per = item[3] || val("b6-x");
      const k = { n: per, m: item[4] }; // штук и м³ раствора на 1 м²
      const pcs = ceil(area * k.n * 1.05), mortar = area * k.m;
      html = `<b>${window.bldName(item)}</b><br>${R.wl} <b>${area.toFixed(2)} ${R.m2}</b><br>${L.pcsW} <b style="color:#38bdf8">${pcs}</b>` + ([3, 4, 6].includes(window.bldPick[6] || 0)
        ? `<br>${L.glue} <b style="color:#22c55e">${Math.ceil(mortar * 1400)} ${R.kg}</b>`
        : `<br>${L.mortar} <b>${mortar.toFixed(3)} ${R.m3}</b><br>${R.cm} <b style="color:#22c55e">${ceil(mortar * 350 / 50)} ${R.bgs}</b><br>${R.sd} <b>${Math.round(mortar * 1400)} ${R.kg}</b>`) + cost(val("b6-c"), pcs);
    }
  } else if (id === 7) {
    const l = val("b7-l"), w = val("b7-w"), h = val("b7-h");
    const t = window.bldTypes[7];
    const width = 2 * (l + w) - Math.max(0, val("b7-d"));
    if (l > 0 && w > 0 && h > 0 && width > 0) {
      const roll = val("b7-r") > 0 ? val("b7-r") : 10.05;
      const rep = Math.max(0, val("b7-p")) / 100;
      let strip = h + 0.1;
      if (rep > 0) strip = ceil(strip / rep) * rep;
      const perRoll = Math.floor(roll / strip + 1e-9);
      if (perRoll < 1) note = L.tooShort;
      else {
        const strips = ceil(width / [0.53, 1.06][t]), rolls = ceil(strips / perRoll);
        html = `<b>${L.rtypes[t]}</b><br>${L.strips} <b>${strips}</b><br>${L.rolls} <b style="color:#22c55e">${rolls}</b>` + cost(val("b7-c"), rolls);
      }
    }
  }
  if (id === 9) {
    const l = val("b9-l"), w = val("b9-w");
    const item = window.bldItem(9), size = item[3] < 0 ? val("b9-x") : item[3];
    if (l > 0 && w > 0 && (item[3] >= 0 || size > 0)) {
      const area = l * w, perim = 2 * (l + w), pick = window.bldPick[9] || 0;
      html = `<b>${window.bldName(item)}</b><br>${R.fl} <b>${area.toFixed(2)} ${R.m2}</b><br>${R.per} <b>${perim.toFixed(2)} ${R.m}</b>`;
      if (size > 0) {
        const units = ceil(area * 1.1 / size);
        html += `<br>${L.pcsW} <b style="color:#22c55e">${units}</b> (${size} ${R.m2})`;
        if (pick === 0) html += `<br>${L.cd} <b>${ceil(area * 2.9 * 1.1)} ${R.m}</b><br>${L.hang} <b>${ceil(area * 0.7)}</b><br>${L.screw} <b>${ceil(area * 23)}</b>`;
        html += `<br>${L.ud} <b>${ceil(perim * 1.1)} ${R.m}</b>` + cost(val("b9-c"), units);
      } else {
        const need = pick === 1 ? area : area * 1.1;
        html += `<br>${L.mat} <b style="color:#38bdf8">${need.toFixed(2)} ${R.m2}</b>` + cost(val("b9-c"), need);
      }
    }
  } else if (id === 10) {
    const l = val("b10-l"), w = val("b10-w"), a = val("b10-a"), o = Math.max(0, val("b10-o")), t = window.bldTypes[10];
    if (l > 0 && w > 0 && a > 0 && a < 80) {
      const rad = a * Math.PI / 180, cos = Math.cos(rad), tan = Math.tan(rad);
      let A = l + 2 * o, B = w + 2 * o;
      if (t >= 2 && B > A) [A, B] = [B, A]; // конёк идёт вдоль длинной стороны
      const area = A * B / cos; // при одинаковом угле площадь не зависит от числа скатов
      const need = area * [1.1, 1.1, 1.13, 1.15][t], sh = val("b10-s");
      const k = window.bldPick[10] || 0, item = window.bldItem(10), mat = { area: item[3], min: item[4] };
      const unit = sh > 0 ? sh : mat.area;
      const sheets = unit > 0 ? ceil(need / unit) : 0; // своя площадь листа важнее стандартной
      const run = t === 0 ? B : B / 2; // горизонтальная проекция стропила
      const ridge = t === 0 ? 0 : t === 1 ? A : t === 2 ? A - B / 2 : A - B;
      const hipCount = t === 2 ? 2 : t === 3 ? 4 : 0;
      const hip = Math.sqrt(2 * run * run + (run * tan) * (run * tan));
      const eaves = t === 0 ? A : t === 1 ? 2 * A : t === 2 ? 2 * A + B : 2 * (A + B);
      const m = (x) => `<b>${x.toFixed(1)} ${R.m}</b>`;
      html = `<b>${L.ftypes[t]}, ${window.bldName(item)}</b><br>${L.roofA} <b>${area.toFixed(1)} ${R.m2}</b><br>${L.mat} <b style="color:#38bdf8">${need.toFixed(1)} ${R.m2}</b>`
        + (sheets ? `<br>${L.pcsW} <b style="color:#22c55e">${sheets}</b> (${unit} ${R.m2})` : "")
        + (k === 0 ? `<br>${L.nails} <b>${sheets * 6}</b>` : [1, 2, 6, 8, 9].includes(k) ? `<br>${L.rscrew} <b>${ceil(area * 8)}</b>` : "")
        + `<br>${L.film} <b>${ceil(area * 1.15)} ${R.m2}</b>`
        + `<br>${L.rise} ${m(run * tan)}<br>${L.raft} ${m(run / cos)}`
        + (t < 2 ? `<br>${L.raftN} <b>${(ceil(A / 0.6) + 1) * (t + 1)}</b>` : "")
        + (ridge > 0.001 ? `<br>${L.ridge} ${m(ridge)}` : "")
        + (hipCount ? `<br>${L.hips} ${m(hip * hipCount)}` : "")
        + `<br>${L.eaves} ${m(eaves)}` + cost(val("b10-c"), sheets)
        + (a < mat.min ? `<br><b style="color:#f59e0b">⚠️ ${L.low} ${mat.min}°</b>` : "")
        + (k === 0 ? `<br><span style="color:#f59e0b">⚠️ ${L.asb}</span>` : "");
    }
  } else if (id === 12) {
    const l = val("b12-l"), w = val("b12-w"), b = val("b12-b"), h = val("b12-h");
    if (l > 0 && w > 0 && h > 0.1 && b > 0.1 && b < l && b < w) {
      const tape = 2 * (l + w) + Math.max(0, val("b12-i"));
      const vol = tape * b * h;
      const t = window.bldTypes[12], mix = window.bldMixes[2 + t];
      const bags = ceil(vol * mix.c / 50);
      const bar12 = tape * 4 * 1.1;
      const bar8 = (ceil(tape / 0.4) + 1) * (2 * ((b - 0.1) + (h - 0.1)) + 0.1);
      html = `<b>${L.mix[2 + t]}</b><br>${L.tape} <b>${tape.toFixed(1)} ${R.m}</b><br>${R.cv} <b style="color:#38bdf8">${vol.toFixed(2)} ${R.m3}</b><br>${R.cm} <b style="color:#22c55e">${bags}</b><br>${R.sd} <b>${Math.round(vol * mix.s)} ${R.kg}</b><br>${R.gr} <b>${Math.round(vol * mix.g)} ${R.kg}</b><br>${R.wt} <b>${Math.round(vol * mix.w)} ${R.L}</b><br>${L.bar12} <b>${ceil(bar12)} ${R.m} (${ceil(bar12 * 0.888)} ${R.kg})</b><br>${L.bar8} <b>${ceil(bar8)} ${R.m} (${ceil(bar8 * 0.395)} ${R.kg})</b>` + cost(val("b12-c"), bags);
    }
  } else if (id === 11) {
    const l = val("b11-l"), w = val("b11-w");
    const count = (x) => Math.max(0, Math.round(val(x)));
    const sock = count("b11-s"), sw = count("b11-v"), lamp = count("b11-n");
    if (l > 0 && w > 0 && sock + sw + lamp > 0) {
      const run = (l + w) / 2 + 1; // средняя длина кабеля на одну точку
      const c25 = ceil(sock * run * 1.15), c15 = ceil((sw + lamp) * run * 1.15);
      const br = [sock ? `${ceil(sock / 6)} × 16 A` : "", sw + lamp ? `${ceil(lamp / 10) || 1} × 10 A` : ""].filter(Boolean).join(", ");
      html = `${L.cab25} <b style="color:#38bdf8">${c25} ${R.m}</b><br>${L.cab15} <b style="color:#38bdf8">${c15} ${R.m}</b><br>${L.boxes} <b>${sock + sw}</b><br>${L.brk} <b>${br}</b>` + cost(val("b11-c"), c25 + c15);
    }
  }
  const add = document.getElementById("bld-add");
  if (add) {
    add.style.display = html ? "block" : "none";
    add.disabled = false;
    add.textContent = "➕ " + L.add;
  }
  document.getElementById("bld-box").style.display = "block";
  out.innerHTML = html || note || window.bldL.fill;
  out.scrollIntoView({ block: "nearest" });
};
