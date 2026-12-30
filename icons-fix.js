/* AURA ONE — значки: раздел Закята и замена ромбиков во всём приложении */
(function () {
  "use strict";
  const RHOMB = /(?:\uFFFD|🔷|🔶|🔹|🔸|💠|◆|◇|♦️?|⬥|⬧)+/gu;
  const WORDS = [
    [/закят|закат|zakat|زكاة/i, "💰"], [/золот|серебр|gold|ذهب/i, "🥇"], [/долг|кредит|debt|دين|الديون/i, "💳"],
    [/наличн|деньг|счет|счёт|cash|money|نقد/i, "💵"], [/товар|торгов|trade|بضائع/i, "📦"], [/нисаб|порог|nisab|نصاب/i, "⚖️"],
    [/курс|валют|rate|финанс/i, "💱"], [/калькул|расч[её]т|смет|итог|сумм/i, "🧮"], [/бетон|цемент|кирпич|блок|стяжк|стро/i, "🧱"],
    [/крыш|кровл|шифер/i, "🏠"], [/электр|кабел/i, "⚡"], [/обои|краск|потол|плитк/i, "🎨"],
    [/фитнес|трениров|спорт|вес|имт/i, "💪"], [/еда|пита|калори|рецепт|блюд/i, "🍽️"], [/авто|машин|топлив/i, "🚗"],
    [/уч[её]б|язык|урок|школ/i, "📚"], [/бизнес|маркетинг|план/i, "📈"], [/коран|аят|сура/i, "📖"],
    [/намаз|мечет|молитв/i, "🕌"], [/открыт|поздрав|праздник|ид /i, "💌"], [/семь|клуб/i, "👨‍👩‍👧"]
  ];
  const pick = text => (WORDS.find(w => w[0].test(text)) || [null, "✨"])[1];

  function clean(root) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n = root.nodeType === 3 ? root : walk.nextNode();
    while (n) {
      const el = n.parentElement;
      if (el && !el.closest("script,style,textarea,#qa-root") && n.nodeValue.search(RHOMB) !== -1) {
        const around = (el.parentElement || el).textContent.slice(0, 200);
        n.nodeValue = n.nodeValue.replace(RHOMB, pick(n.nodeValue.trim().length > 2 ? n.nodeValue : around));
      }
      n = walk.nextNode();
    }
  }

  /* значки в полях Закята */
  const FIELDS = { "zk-c": "💵", "zk-g": "🥇", "zk-t": "📦", "zk-d": "💳", "zk-n": "⚖️" };
  function zakat() {
    Object.keys(FIELDS).forEach(id => {
      const el = document.getElementById(id);
      if (!el || el.dataset.icon) return;
      el.dataset.icon = "1";
      const label = document.createElement("label");
      label.htmlFor = id;
      label.textContent = FIELDS[id] + " " + el.placeholder;
      label.style.cssText = "display:block;margin:0 2px 5px;font-size:16px;font-weight:700;color:#f8fafc";
      el.before(label);
      el.placeholder = "0";
    });
    const box = document.getElementById("isl-5");
    const btn = box && box.querySelector("button");
    if (btn && !btn.dataset.icon) {
      btn.dataset.icon = "1";
      btn.textContent = "🧮 " + btn.textContent;
    }
  }

  new MutationObserver(list => {
    list.forEach(m => m.type === "characterData" ? clean(m.target) : m.addedNodes.forEach(x => { if (x.isConnected) clean(x); }));
    zakat();
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  clean(document.body);
  zakat();
})();
