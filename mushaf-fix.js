/* AURA ONE — дополнение к mushaf.js (подключать после него) */
(function () {
  "use strict";
  const RU = "Аль-Фатиха,Аль-Бакара,Али Имран,Ан-Ниса,Аль-Маида,Аль-Анам,Аль-Араф,Аль-Анфаль,Ат-Тауба,Юнус,Худ,Юсуф,Ар-Рад,Ибрахим,Аль-Хиджр,Ан-Нахль,Аль-Исра,Аль-Кахф,Марьям,Та Ха,Аль-Анбия,Аль-Хадж,Аль-Муминун,Ан-Нур,Аль-Фуркан,Аш-Шуара,Ан-Намль,Аль-Касас,Аль-Анкабут,Ар-Рум,Лукман,Ас-Саджда,Аль-Ахзаб,Саба,Фатыр,Йа Син,Ас-Саффат,Сад,Аз-Зумар,Гафир,Фуссылят,Аш-Шура,Аз-Зухруф,Ад-Духан,Аль-Джасия,Аль-Ахкаф,Мухаммад,Аль-Фатх,Аль-Худжурат,Каф,Аз-Зарият,Ат-Тур,Ан-Наджм,Аль-Камар,Ар-Рахман,Аль-Вакиа,Аль-Хадид,Аль-Муджадила,Аль-Хашр,Аль-Мумтахана,Ас-Сафф,Аль-Джумуа,Аль-Мунафикун,Ат-Тагабун,Ат-Таляк,Ат-Тахрим,Аль-Мульк,Аль-Калям,Аль-Хакка,Аль-Мааридж,Нух,Аль-Джинн,Аль-Муззаммиль,Аль-Муддассир,Аль-Кыяма,Аль-Инсан,Аль-Мурсалят,Ан-Наба,Ан-Назиат,Абаса,Ат-Таквир,Аль-Инфитар,Аль-Мутаффифин,Аль-Иншикак,Аль-Бурудж,Ат-Тарик,Аль-Аля,Аль-Гашия,Аль-Фаджр,Аль-Баляд,Аш-Шамс,Аль-Лейль,Ад-Духа,Аш-Шарх,Ат-Тин,Аль-Аляк,Аль-Кадр,Аль-Баййина,Аз-Зальзаля,Аль-Адият,Аль-Кариа,Ат-Такасур,Аль-Аср,Аль-Хумаза,Аль-Филь,Курайш,Аль-Маун,Аль-Каусар,Аль-Кафирун,Ан-Наср,Аль-Масад,Аль-Ихляс,Аль-Фаляк,Ан-Нас".split(",");
  const MEAN = "Открывающая,Корова,Семейство Имрана,Женщины,Трапеза,Скот,Преграды,Трофеи,Покаяние,Юнус (Иона),Худ,Юсуф (Иосиф),Гром,Ибрахим (Авраам),Хиджр,Пчёлы,Ночной перенос,Пещера,Марьям (Мария),Та Ха,Пророки,Паломничество,Верующие,Свет,Различение,Поэты,Муравьи,Рассказ,Паук,Римляне,Лукман,Земной поклон,Союзники,Сава (Саба),Творец,Йа Син,Стоящие в ряд,Сад,Толпы,Прощающий,Разъяснены,Совет,Украшения,Дым,Коленопреклонённые,Барханы,Мухаммад,Победа,Комнаты,Каф,Рассеивающие,Гора,Звезда,Месяц,Милостивый,Событие,Железо,Препирающаяся,Сбор,Испытуемая,Ряды,Пятница,Лицемеры,Взаимное обделение,Развод,Запрещение,Власть,Письменная трость,Неминуемое,Ступени,Нух (Ной),Джинны,Закутавшийся,Завернувшийся,Воскресение,Человек,Посылаемые,Весть,Вырывающие,Нахмурился,Скручивание,Раскалывание,Обвешивающие,Разверзнется,Созвездия,Ночной путник,Всевышний,Покрывающее,Заря,Город,Солнце,Ночь,Утро,Раскрытие,Смоковница,Сгусток крови,Предопределение,Ясное знамение,Землетрясение,Скачущие,Великое бедствие,Страсть к приумножению,Предвечернее время,Хулитель,Слон,Курайшиты,Милостыня,Изобилие,Неверующие,Помощь,Пальмовые волокна,Искренность,Рассвет,Люди".split(",");
  const $ = id => document.getElementById(id);
  const rows = () => Array.from($("qa-list-1") ? $("qa-list-1").children : []).filter(r => r.dataset.search);

  const css = document.createElement("style");
  css.textContent = `
  #qa-root,#qa-root *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
  #qa-root input{-webkit-user-select:text!important;user-select:text!important}
  #qa-list-1>div{padding:15px 14px!important}
  #qa-list-1 span{font-size:17px!important;width:38px!important;height:38px!important;flex:none}
  #qa-list-1>div>div:first-child>div>div:first-child{font-size:19px!important}
  #qa-list-1>div>div:first-child>div>div:last-child{font-size:15px!important}
  #qa-list-1>div>div:last-child{font-size:25px!important}
  #qa-reader.aq-tr #ms-book,#qa-reader.aq-tr #qa-now-playing{display:none!important}
  #qa-reader.aq-tr #qa-trans-panel{flex:1;min-height:0;max-height:none!important}
  #qa-reader.aq-tr #qa-trans-panel div div:last-child{font-size:17px!important}`;
  document.head.appendChild(css);

  /* Рамка суры: зазор сверху и снизу, название строго внутри белой части */
  css.textContent += `
  .q4 .q4-head{flex:0 0 13vw!important;margin:14px 0!important;overflow:visible}
  .q4[data-pg="1"] .q4-head,.q4[data-pg="2"] .q4-head{margin-bottom:8vw!important}`;
  const ctx = document.createElement("canvas").getContext("2d");
  function fitTitle(row) {
    const spans = Array.from(row.children);
    if (!spans.length || !row.clientHeight) return;
    let width = 0, up = 0, down = 0, shift = 0;
    spans.forEach(s => {
      ctx.font = `100px "${s.style.fontFamily.replace(/["']/g, "")}"`;
      const m = ctx.measureText(s.textContent);
      width += Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      up = Math.max(up, m.actualBoundingBoxAscent);
      down = Math.max(down, m.actualBoundingBoxDescent);
      shift = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 || 0;
    });
    if (!width || up + down <= 0) return;
    const size = 100 * Math.min(row.clientWidth * 0.32 / width, row.clientHeight * 0.58 / (up + down));
    const dy = ((up - down) / 2 - shift) * size / 100;
    spans.forEach(s => {
      s.style.fontSize = size + "px";
      s.style.transform = `translateY(${dy}px)`;
    });
  }
  const sizes = new ResizeObserver(list => list.forEach(e => fitTitle(e.target)));
  function fixTitles() {
    document.querySelectorAll(".q4-head").forEach(row => {
      if (row.dataset.aq) return;
      row.dataset.aq = "1";
      sizes.observe(row);
      fitTitle(row);
    });
  }

  /* Бисмилля перед первым аятом (кроме сур 1 и 9) */
  let bas = null, basCode = "";
  const codeOf = url => (String(url).match(/(\d{6})\.mp3/) || [])[1] || "";
  function stopBas() { if (bas) { bas.pause(); bas = null; } }
  function hookAudio(au) {
    au.addEventListener("play", () => {
      const code = codeOf(au.src);
      if (bas) { stopBas(); return; } // повторное нажатие пропускает Бисмиллю
      if (code.slice(3) !== "001" || code.startsWith("001") || code.startsWith("009") || au.currentTime > 0.5 || basCode === code) return;
      basCode = code;
      au.pause();
      const folder = au.src.includes("Alafasy") ? "Alafasy_128kbps" : "Abdul_Basit_Mujawwad_128kbps";
      const page = $("ms-foot").getAttribute("data-ar") || $("ms-foot").textContent;
      const b = bas = new Audio(`https://everyayah.com/data/${folder}/001001.mp3`);
      const go = () => { if (bas !== b) return; bas = null; au.play().catch(() => {}); };
      b.onended = go;
      b.onerror = go;
      b.ontimeupdate = () => { const r = $("qa-reader"); const now = $("ms-foot") && ($("ms-foot").getAttribute("data-ar") || $("ms-foot").textContent);
        if (!r || r.style.display === "none" || now !== page) { stopBas(); basCode = ""; } };
      b.play().catch(go);
    });
    au.addEventListener("emptied", () => { if (codeOf(au.src) !== basCode) { stopBas(); basCode = ""; } });
    au.addEventListener("ended", () => { basCode = ""; });
  }

  /* Поиск суры по кнопке 🔍 */
  const norm = s => String(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ё/g, "е").replace(/[-'\s]/g, "");
  function addSearch(old) {
    const btn = old.cloneNode(false);
    btn.textContent = "🔍";
    old.replaceWith(btn);
    const panel = document.createElement("div");
    panel.style.cssText = "display:none;background:#18181b;padding:8px;z-index:30;";
    panel.innerHTML = '<input placeholder="Название или номер суры" style="width:100%;box-sizing:border-box;padding:11px;border-radius:8px;border:1px solid #555;background:#121212;color:#fff;font-size:17px"><div style="max-height:45vh;overflow-y:auto"></div>';
    $("qa-top").after(panel);
    const inp = panel.firstChild, list = panel.lastChild;
    const show = () => {
      list.innerHTML = "";
      const q = norm(inp.value);
      if (!q) return;
      rows().forEach((r, i) => {
        const hit = /^\d+$/.test(q) ? +q === i + 1 : norm(RU[i] + " " + r.dataset.search).includes(q);
        if (!hit) return;
        const item = document.createElement("div");
        item.textContent = `${i + 1}. ${RU[i]} («${MEAN[i]}») — ${r.lastElementChild.textContent}`;
        item.style.cssText = "padding:12px 8px;color:#fff;font-size:18px;border-bottom:1px solid #333;cursor:pointer";
        item.onclick = () => { panel.style.display = "none"; inp.blur(); basCode = ""; r.click(); };
        list.appendChild(item);
      });
    };
    inp.oninput = show;
    const top = $("qa-top");
    new MutationObserver(() => { if (top.style.display === "none" && document.activeElement !== inp) panel.style.display = "none"; })
      .observe(top, { attributes: true, attributeFilter: ["style"] });
    btn.onclick = () => {
      const open = panel.style.display === "none";
      panel.style.display = open ? "block" : "none";
      if (open) { inp.value = ""; list.innerHTML = ""; inp.focus(); }
    };
  }

  /* Нажатие на текст: весь аят от кружка до кружка, чтение с его начала */
  let lastCode = "";
  function playAt(row, x) {
    const au = $("ms-audio");
    // аят под пальцем: ближайшее по горизонтали слово в нажатой строке
    const dist = w => { const b = w.getBoundingClientRect(); return x < b.left ? b.left - x : x > b.right ? x - b.right : 0; };
    const word = Array.from(row.querySelectorAll("span[data-ayah]")).sort((m, n) => dist(m) - dist(n))[0];
    const item = $("qa-trans-panel").children[+word.dataset.ayah];
    if (!item || !item.onclick) return;
    const playing = !au.paused || !!bas;
    const same = word.classList.contains("aq-last") && codeOf(au.src) === lastCode;
    if (same && playing) { stopBas(); au.pause(); return; } // повторное нажатие: пауза
    document.querySelectorAll(".aq-last").forEach(w => w.classList.remove("aq-last"));
    row.closest(".q4").querySelectorAll(`span[data-ayah="${word.dataset.ayah}"]`).forEach(w => w.classList.add("aq-last"));
    stopBas();
    basCode = "";
    item.click(); // mushaf.js красит весь аят и читает его с начала
    lastCode = codeOf(au.src);
  }

  function hookTaps() {
    const reader = $("qa-reader"), vp = $("ms-viewport");
    let x = 0, y = 0, t = 0, single = false;
    reader.addEventListener("touchstart", e => {
      single = e.touches.length === 1;
      x = e.touches[0].clientX; y = e.touches[0].clientY; t = Date.now();
    }, { capture: true, passive: true });
    reader.addEventListener("touchend", e => {
      const p = e.changedTouches[0];
      if (!e.isTrusted || !single || !vp.contains(e.target) || Date.now() - t > 500 || Math.hypot(p.clientX - x, p.clientY - y) > 10) return;
      const row = Array.from(document.querySelectorAll("#ms-text .q4-row")).find(r => {
        const b = r.getBoundingClientRect();
        return p.clientY >= b.top && p.clientY < b.bottom;
      });
      if (!row || !row.querySelector("span[data-ayah]")) return; // не строка: обычное меню
      e.stopPropagation();
      playAt(row, p.clientX);
    }, { capture: true, passive: true });

    // меню: касание верхней надписи или номера страницы
    [$("ms-head"), $("ms-foot")].forEach(el => el.addEventListener("click", () => {
      const touch = new Touch({ identifier: 1, target: vp, clientX: 1, clientY: 1 });
      vp.dispatchEvent(new TouchEvent("touchstart", { touches: [touch], changedTouches: [touch], bubbles: true }));
      vp.dispatchEvent(new TouchEvent("touchend", { touches: [], changedTouches: [touch], bubbles: true }));
    }));
  }

  /* Перевод названия суры справа от арабского */
  css.textContent += `#ms-head span[data-mean]::before{content:attr(data-mean);display:inline-block;direction:ltr;margin-left:6px;max-width:23vw;white-space:normal;vertical-align:middle;font:600 12px/1.15 system-ui,sans-serif;color:#64748b}`;
  function showMeaning() {
    const head = $("ms-head"), first = $("qa-trans-panel") && $("qa-trans-panel").querySelector("div > div");
    if (!head || !head.firstElementChild || !first) return;
    const name = first.textContent.replace(/\s+\d+$/, "");
    const i = rows().findIndex(r => r.firstElementChild.lastElementChild.firstElementChild.textContent === name);
    if (i >= 0 && head.firstElementChild.dataset.mean !== MEAN[i]) head.firstElementChild.dataset.mean = MEAN[i];
  }

  function setup() {
    const root = $("qa-root");
    if (!root) return;
    if (!root.dataset.aq) {
      root.dataset.aq = "1";
      root.setAttribute("translate", "no");
      hookAudio($("ms-audio"));
      hookTaps();
      const mode = $("ms-mode");
      mode.options[0].value = "0";
      mode.options[1].value = "1";
      mode.value = "1"; // всегда подсвечивать весь аят
      mode.dispatchEvent(new Event("change"));
      const z = Array.from(root.querySelectorAll("#qa-top button")).find(b => b.textContent.includes("100%"));
      if (z) addSearch(z);
      const tr = $("qa-trans-panel");
      new MutationObserver(() => $("qa-reader").classList.toggle("aq-tr", tr.style.display === "block"))
        .observe(tr, { attributes: true, attributeFilter: ["style"] });
    }
    fixTitles();
    showMeaning();
  }
  new MutationObserver(setup).observe(document.documentElement, { childList: true, subtree: true });
  setup();
})();
