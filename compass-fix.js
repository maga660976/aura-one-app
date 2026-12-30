/* AURA ONE — дополнение к compass.js (подключать после него) */
(function () {
  "use strict";
  const C = window.AuraCompass;
  if (!C) return;
  const $ = id => document.getElementById(id);
  const orig = { html: C.html, start: C.start, sun: C.sun };
  const D = Math.PI / 180;
  const say = (text, color) => { const m = $("cq-msg"); if (m) { m.textContent = text; m.style.color = color || "#cbd5e1"; } };
  const noHeading = () => $("cq-h") && $("cq-h").textContent === "—";
  const BTN = "flex:1;min-width:0;padding:9px 4px;border-radius:10px;border:1px solid #c9a24b;background:none;color:#f3d27a;font-size:14px;font-weight:700;cursor:pointer";

  /* компас меньше, две маленькие кнопки в ряд сразу под ним */
  C.html = function (l) {
    const t = document.createElement("template");
    t.innerHTML = orig.html.call(C, l);
    const root = t.content.firstElementChild;
    const dial = root.querySelector("#cq-dial");
    const sun = root.querySelector('button[onclick="AuraCompass.sun()"]');
    const tip = root.lastElementChild;
    dial.style.width = "min(250px,32vh,100%)";
    tip.id = "cq-tip";
    tip.style.display = "none";
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;margin-top:10px";
    const help = document.createElement("button");
    help.type = "button";
    help.textContent = "💡 " + (l === "en" ? "Tips" : l === "ar" ? "نصائح" : "Подсказка");
    help.setAttribute("onclick", "AuraCompass.tip()");
    sun.textContent = "☀️ " + sun.textContent;
    sun.style.cssText = help.style.cssText = BTN;
    row.append(sun, help);
    dial.after(row, tip);
    const start = root.querySelector("#cq-start");
    start.style.marginTop = "8px";
    start.style.padding = "9px";
    row.before(start);
    root.querySelector("#cq-msg").style.minHeight = "24px";
    return root.outerHTML;
  };
  C.tip = () => { const t = $("cq-tip"); if (t) t.style.display = t.style.display === "none" ? "block" : "none"; };

  /* понятная причина, если датчик молчит */
  let timer = 0;
  C.start = function () {
    let relative = false;
    const probe = () => { relative = true; };
    window.addEventListener("deviceorientation", e => { if (e.alpha !== null) probe(); }, { once: true });
    orig.start.call(C);
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!noHeading()) return;
      say((relative ? "Телефон не сообщает, где север: нет магнитного датчика или доступа к нему." : "Датчики движения молчат. Разрешите их в Chrome: Настройки → Настройки сайтов → Датчики движения.") + " Пока нажмите «Сверить по солнцу».", "#fca5a5");
    }, 4000);
  };

  /* без датчика: верх телефона на солнце, стрелка показывает Киблу */
  C.sun = function () {
    if (!noHeading()) return orig.sun.call(C);
    let pos = null;
    try { pos = JSON.parse(localStorage.getItem("aura_qibla_pos")); } catch (e) {}
    if (!pos) return say("Сначала разрешите доступ к геолокации и нажмите «Включить компас».", "#fca5a5");
    const n = Date.now() / 86400000 - 10957.5;
    const g = (357.528 + 0.9856003 * n) * D;
    const lam = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D;
    const eps = (23.439 - 4e-7 * n) * D;
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const H = (280.46061837 + 360.98564736629 * n + pos.lon) * D - ra;
    const p = pos.lat * D;
    const el = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H)) / D;
    const az = (Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(p) - Math.sin(p) * Math.cos(H)) / D + 360) % 360;
    if (el < 3 || el > 70) return say("Сейчас солнце слишком низко или высоко. Попробуйте в другое время.", "#fbbf24");
    $("cq-card").setAttribute("transform", `rotate(${(-az).toFixed(1)} 150 150)`);
    say("Держите телефон ровно, верхом в сторону солнца. Стрелка с Каабой показывает Киблу. Не смотрите на солнце.", "#34d399");
  };
})();
