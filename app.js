/* AURA ONE — Core App Shell */
(function () {
  "use strict";

  const dict = {
    en: {
      sub: "All 13 essential modules for life, business & AI", back: "← Back", calc: "Calculate",
      finT: "💰 Finance (7 Tools)", finM: ["1. Loan / Mortgage", "2. Deposit / Compound", "3. Margin & Profit", "4. Currency & Crypto", "5. Tax / Commission", "6. Savings Goal", "7. Break-Even Point"],
      amt: "Amount", rate: "Annual Rate (%)", mon: "Months", cost: "Cost Price", sell: "Selling Price", tax: "Tax / Fee (%)", goal: "Target Amount", perMon: "Monthly Saving", fix: "Fixed Costs / Month",
      mo: "Monthly payment:", tot: "Total payout:", ov: "Overpayment:", fin: "Final amount:", pr: "Profit:", mk: "Markup:", mg: "Margin:", ld: "Loading...", live: "● Live rate", off: "● Backup rate", fee: "Fee:", tm: "Time needed:", mos: "months", yrs: "yrs", be: "Break-Even Sales:", un: "units/mo", rev: "Revenue needed:"
    },
    ru: {
      sub: "Все 13 модулей для жизни, бизнеса и ИИ в одном месте", back: "← Назад", calc: "Рассчитать",
      finT: "💰 Финансы (7 калькуляторов)", finM: ["1. Кредит / Ипотека", "2. Вклад / Сложный %", "3. Наценка и Маржа", "4. Конвертер Валют и Крипты", "5. Налоги и Комиссии", "6. Цель накоплений", "7. Точка безубыточности"],
      amt: "Сумма", rate: "Ставка (% в год)", mon: "Срок (месяцев)", cost: "Себестоимость", sell: "Цена продажи", tax: "Налог / Комиссия (%)", goal: "Нужная сумма", perMon: "Откладывать в месяц", fix: "Постоянные расходы/мес",
      mo: "Платёж в месяц:", tot: "Общая выплата:", ov: "Переплата:", fin: "Итоговая сумма:", pr: "Прибыль:", mk: "Наценка:", mg: "Маржа:", ld: "Загрузка курса...", live: "● Рыночный курс", off: "● Резервный курс", fee: "Сумма %:", tm: "Понадобится времени:", mos: "мес.", yrs: "лет", be: "Точка безубыточности:", un: "шт./мес", rev: "Нужная выручка:"
    },
    ar: {
      sub: "جميع الوحدات الـ 13 الأساسية للحياة والأعمال والذكاء", back: "رجوع →", calc: "احسب",
      finT: "💰 المالية (7 حاسبات)", finM: ["1. القروض والتمويل", "2. الادخار والفائدة المركبة", "3. هامش الربح", "4. محول العملات والكريبتو", "5. الضرائب والعمولات", "6. هدف الادخار", "7. نقطة التعادل"],
      amt: "المبلغ", rate: "النسبة السنوية (%)", mon: "المدة (أشهر)", cost: "التكلفة", sell: "سعر البيع", tax: "الضريبة / العمولة (%)", goal: "المبلغ المطلوب", perMon: "الادخار الشهري", fix: "التكاليف الثابتة شهرياً",
      mo: "القسط الشهري:", tot: "إجمالي المدفوعات:", ov: "إجمالي الفائدة:", fin: "المبلغ النهائي:", pr: "الربح:", mk: "نسبة الزيادة:", mg: "هامش الربح:", ld: "جاري التحميل...", live: "● سعر السوق المباشر", off: "● سعر احتياطي", fee: "قيمة النسبة:", tm: "المدة المطلوبة:", mos: "شهر", yrs: "سنة", be: "نقطة التعادل:", un: "وحدة/شهر", rev: "الإيراد المطلوب:"
    }
  };

  const items = [
    { id: "ai", ic: "🤖", t: { en: "AI Studio", ru: "ИИ-Студия", ar: "استوديو الذكاء" }, d: { en: "Chat, Images, Voice", ru: "Чат, картинки, голос", ar: "دردشة، صور، صوت" } },
    { id: "finance", ic: "💰", t: { en: "Finance", ru: "Финансы", ar: "المالية" }, d: { en: "7 Calculators & Rates", ru: "7 расчётов и валюты", ar: "7 حاسبات وعملات" } },
    { id: "biz", ic: "💼", t: { en: "Business & Ads", ru: "Бизнес и Реклама", ar: "الأعمال والتسويق" }, d: { en: "Plans, Ads, ROI, Names", ru: "Бизнес-план, ROI, слоганы", ar: "خطط، إعلانات، أرباح" } },
    { id: "build", ic: "🏗️", t: { en: "Construction", ru: "Строительство", ar: "البناء" }, d: { en: "Area, Paint, Concrete", ru: "Площадь, краска, бетон", ar: "مساحة، طلاء، خرسانة" } },
    { id: "scan", ic: "📄", t: { en: "Translator & OCR", ru: "Перевод и Сканер", ar: "الترجمة والمسح" }, d: { en: "8 Languages, Photo, Docs", ru: "8 языков, фото, عقود", ar: "8 لغات، صور، عقود" } },
    { id: "fit", ic: "💪", t: { en: "Fitness & Health", ru: "Фитнес и Здоровье", ar: "اللياقة والصحة" }, d: { en: "BMI, Calories, Water", ru: "ИМТ, калории, вода", ar: "الوزن، السعرات، الماء" } },
    { id: "edu", ic: "🎓",
      
