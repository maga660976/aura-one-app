/* AURA ONE — дополнение к mushaf.js (подключать после него) */
(function () {
  "use strict";
  const RU = "Аль-Фатиха,Аль-Бакара,Али Имран,Ан-Ниса,Аль-Маида,Аль-Анам,Аль-Араф,Аль-Анфаль,Ат-Тауба,Юнус,Худ,Юсуф,Ар-Рад,Ибрахим,Аль-Хиджр,Ан-Нахль,Аль-Исра,Аль-Кахф,Марьям,Та Ха,Аль-Анбия,Аль-Хадж,Аль-Муминун,Ан-Нур,Аль-Фуркан,Аш-Шуара,Ан-Намль,Аль-Касас,Аль-Анкабут,Ар-Рум,Лукман,Ас-Саджда,Аль-Ахзаб,Саба,Фатыр,Йа Син,Ас-Саффат,Сад,Аз-Зумар,Гафир,Фуссылят,Аш-Шура,Аз-Зухруф,Ад-Духан,Аль-Джасия,Аль-Ахкаф,Мухаммад,Аль-Фатх,Аль-Худжурат,Каф,Аз-Зарият,Ат-Тур,Ан-Наджм,Аль-Камар,Ар-Рахман,Аль-Вакиа,Аль-Хадид,Аль-Муджадила,Аль-Хашр,Аль-Мумтахана,Ас-Сафф,Аль-Джумуа,Аль-Мунафикун,Ат-Тагабун,Ат-Таляк,Ат-Тахрим,Аль-Мульк,Аль-Калям,Аль-Хакка,Аль-Мааридж,Нух,Аль-Джинн,Аль-Муззаммиль,Аль-Муддассир,Аль-Кыяма,Аль-Инсан,Аль-Мурсалят,Ан-Наба,Ан-Назиат,Абаса,Ат-Таквир,Аль-Инфитар,Аль-Мутаффифин,Аль-Иншикак,Аль-Бурудж,Ат-Тарик,Аль-Аля,Аль-Гашия,Аль-Фаджр,Аль-Баляд,Аш-Шамс,Аль-Лейль,Ад-Духа,Аш-Шарх,Ат-Тин,Аль-Аляк,Аль-Кадр,Аль-Баййина,Аз-Зальзаля,Аль-Адият,Аль-Кариа,Ат-Такасур,Аль-Аср,Аль-Хумаза,Аль-Филь,Курайш,Аль-Маун,Аль-Каусар,Аль-Кафирун,Ан-Наср,Аль-Масад,Аль-Ихляс,Аль-Фаляк,Ан-Нас".split(",");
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

  /* Название суры строго внутри белой части рамки */
  function fixTitles() {
    const box = $("ms-text"), info = window.AURA_AYAHINFO;
    if (!box || !info || box.dataset.aq || !rows().length) return;
    box.dataset.aq = "1";
    const [lines, heads] = info[box.dataset.pg];
    const night = localStorage.getItem("aura_mushaf_bg") === "night";
    heads.forEach(([cy, h]) => {
      const next = lines.find(l => l[0] + l[1] / 2 > cy && l[2].some(s => s[1] === 1));
      let su = next && next[2].find(s => s[1] === 1)[0];
      if (!su && lines.length) { const s = lines[lines.length - 1][2]; su = s[s.length - 1][0] + 1; }
      const row = rows()[su - 1];
      if (!row) return;
      const name = row.lastElementChild.textContent;
      const d = document.createElement("div");
      d.style.cssText = `position:absolute;left:27.4%;width:45.2%;top:${(cy - h * 0.55) / 16.56}%;height:${h * 1.1 / 16.56}%;background:${night ? "#000" : "#fff"};`;
      const fit = name.length > 18 ? "textLength='270' lengthAdjust='spacingAndGlyphs'" : "";
      d.innerHTML = `<svg viewBox="0 0 300 70" width="100%" height="100%"><rect x="2" y="3" width="296" height="64" rx="18" fill="none" stroke="#888" stroke-width="1.5"/><text x="150" y="37" text-anchor="middle" dominant-baseline="middle" direction="rtl" font-family="Amiri,serif" font-size="30" ${fit} fill="${night ? "#ddd" : "#111"}">${name}</text></svg>`;
      box.appendChild(d);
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
      const b = bas = new Audio(`https://everyayah.com/data/${folder}/001001.mp3`);
      const go = () => { if (bas !== b) return; bas = null; au.play().catch(() => {}); };
      b.onended = go;
      b.onerror = go;
      b.ontimeupdate = () => { const r = $("qa-reader"); if (!r || r.style.display === "none") { stopBas(); basCode = ""; } };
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
        item.textContent = `${i + 1}. ${RU[i]} — ${r.lastElementChild.textContent}`;
        item.style.cssText = "padding:12px 8px;color:#fff;font-size:18px;border-bottom:1px solid #333;cursor:pointer";
        item.onclick = () => { panel.style.display = "none"; inp.blur(); basCode = ""; r.click(); };
        list.appendChild(item);
      });
    };
    inp.oninput = show;
    btn.onclick = () => {
      const open = panel.style.display === "none";
      panel.style.display = open ? "block" : "none";
      if (open) { inp.value = ""; list.innerHTML = ""; inp.focus(); }
    };
  }

  function setup() {
    const root = $("qa-root");
    if (!root) return;
    if (!root.dataset.aq) {
      root.dataset.aq = "1";
      root.setAttribute("translate", "no");
      hookAudio($("ms-audio"));
      const z = Array.from(root.querySelectorAll("#qa-top button")).find(b => b.textContent.includes("100%"));
      if (z) addSearch(z);
      const tr = $("qa-trans-panel");
      new MutationObserver(() => $("qa-reader").classList.toggle("aq-tr", tr.style.display === "block"))
        .observe(tr, { attributes: true, attributeFilter: ["style"] });
    }
    fixTitles();
  }
  new MutationObserver(setup).observe(document.documentElement, { childList: true, subtree: true });
  setup();
})();
