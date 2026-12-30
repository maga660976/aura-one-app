/* AURA ONE — компас Киблы */
(function () {
  "use strict";
  const KLAT = 21.4225, KLON = 39.8262, D = Math.PI / 180;
  const norm = a => ((a % 360) + 360) % 360;
  const diff = (a, b) => norm(a - b + 180) - 180;
  const $ = id => document.getElementById(id);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  const T = {
    ru: { start: "Включить компас", sun: "Сверить по солнцу", reset: "Сбросить поправку", card: ["С","В","Ю","З"], wait: "Ищем датчик компаса…", gps: "Определяем местоположение…", nogps: "Разрешите доступ к геолокации: без неё направление на Киблу не посчитать.", denied: "Разрешите доступ к датчикам движения.", nosensor: "Датчик компаса не отвечает. Откройте приложение на телефоне с компасом.", flat: "Держите телефон горизонтально", ok: "Вы смотрите точно на Киблу", r: "Поверните вправо на ", l: "Поверните влево на ", qibla: "Кибла", head: "Курс", km: " км до Мекки", tip: "Уберите магниты и металл рядом. Если стрелка врёт, нарисуйте телефоном восьмёрку в воздухе.", sunAsk: "Наведите верх телефона в сторону солнца, держа его горизонтально, и нажмите кнопку ещё раз. Не смотрите прямо на солнце.", sunNo: "Сверка возможна, когда солнце невысоко над горизонтом (от 3° до 60°).", sunBad: "Расхождение слишком большое. Откалибруйте компас восьмёркой и повторите.", done: "Поправка сохранена: " },
    en: { start: "Start compass", sun: "Check against the sun", reset: "Reset correction", card: ["N","E","S","W"], wait: "Looking for the compass sensor…", gps: "Finding your location…", nogps: "Allow location access: the Qibla direction can’t be calculated without it.", denied: "Allow access to motion sensors.", nosensor: "The compass sensor isn’t responding. Open the app on a phone with a compass.", flat: "Hold the phone flat", ok: "You are facing the Qibla", r: "Turn right ", l: "Turn left ", qibla: "Qibla", head: "Heading", km: " km to Mecca", tip: "Keep magnets and metal away. If the needle is off, wave the phone in a figure eight.", sunAsk: "Point the top of the phone toward the sun, keeping it flat, then tap again. Don’t look straight at the sun.", sunNo: "This works while the sun is between 3° and 60° above the horizon.", sunBad: "The gap is too large. Calibrate with a figure eight and try again.", done: "Correction saved: " },
    ar: { start: "تشغيل البوصلة", sun: "المعايرة بالشمس", reset: "إلغاء التصحيح", card: ["ش","ق","ج","غ"], wait: "جارٍ البحث عن حساس البوصلة…", gps: "جارٍ تحديد موقعك…", nogps: "اسمح بالوصول إلى الموقع لحساب اتجاه القبلة.", denied: "اسمح بالوصول إلى حساسات الحركة.", nosensor: "حساس البوصلة لا يستجيب. افتح التطبيق على هاتف فيه بوصلة.", flat: "أمسك الهاتف بشكل أفقي", ok: "أنت متجه نحو القبلة", r: "اتجه يميناً ", l: "اتجه يساراً ", qibla: "القبلة", head: "الاتجاه", km: " كم إلى مكة", tip: "أبعد المغناطيس والمعادن. إذا اختل المؤشر فحرّك الهاتف على شكل رقم 8.", sunAsk: "وجّه أعلى الهاتف نحو الشمس وهو أفقي ثم اضغط مرة أخرى. لا تنظر إلى الشمس مباشرة.", sunNo: "تصلح المعايرة عندما تكون الشمس بين 3° و60° فوق الأفق.", sunBad: "الفرق كبير جداً. عاير البوصلة ثم أعد المحاولة.", done: "تم حفظ التصحيح: " }
  };

  let lang = "ru", pos = null, raw = null, shown = null, target = null, flat = true;
  let running = false, raf = 0, timer = 0, gotAbs = false, sunArmed = false, buzzed = false, note = "";
  try { pos = JSON.parse(get("aura_qibla_pos")); } catch (e) {}
  let offset = parseFloat(get("aura_compass_off")) || 0;

  function bearing(lat, lon) {
    const a = lat * D, b = KLAT * D, d = (KLON - lon) * D;
    return norm(Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)) / D);
  }
  function distance(lat, lon) {
    const h = Math.sin((KLAT - lat) * D / 2) ** 2 + Math.cos(lat * D) * Math.cos(KLAT * D) * Math.sin((KLON - lon) * D / 2) ** 2;
    return Math.round(12742 * Math.asin(Math.sqrt(h)));
  }
  function sunPosition(date, lat, lon) {
    const n = date.getTime() / 86400000 - 10957.5;
    const L = norm(280.46 + 0.9856474 * n), g = norm(357.528 + 0.9856003 * n) * D;
    const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D, eps = (23.439 - 4e-7 * n) * D;
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const H = norm(280.46061837 + 360.98564736629 * n + lon) * D - ra, p = lat * D;
    return {
      el: Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H)) / D,
      az: norm(Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(p) - Math.sin(p) * Math.cos(H)) / D)
    };
  }

  function dialSvg(card) {
    const at = (a, r) => [(150 + r * Math.sin(a * D)).toFixed(1), (150 - r * Math.cos(a * D)).toFixed(1)];
    let s = "";
    for (let a = 0; a < 360; a += 5) {
      const big = a % 30 === 0, p = at(a, 136), q = at(a, big ? 122 : 129);
      s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${big ? "#e8c46a" : "#5f7d78"}" stroke-width="${big ? 2.2 : 1}"/>`;
      if (big && a % 90) s += `<text transform="rotate(${a} 150 150)" x="150" y="42" text-anchor="middle" font-size="10" fill="#8fb0aa">${a}</text>`;
    }
    card.forEach((c, i) => {
      s += `<text transform="rotate(${i * 90} 150 150)" x="150" y="52" text-anchor="middle" font-size="23" font-weight="800" fill="${i ? "#f4efe2" : "#ff6b5e"}">${c}</text>`;
    });
    let star = "";
    for (let i = 0; i < 16; i++) star += at(i * 22.5, i % 2 ? 30 : (i % 4 ? 52 : 74)).join(",") + " ";
    return `<svg viewBox="0 0 300 300" style="width:100%;height:100%;display:block">
      <defs><radialGradient id="cq-face"><stop offset="0" stop-color="#14534a"/><stop offset="1" stop-color="#062421"/></radialGradient></defs>
      <circle cx="150" cy="150" r="146" fill="url(#cq-face)" stroke="#c9a24b" stroke-width="5"/>
      <g id="cq-card">${s}
        <polygon points="${star}" fill="none" stroke="#c9a24b" stroke-opacity=".35"/>
        <g id="cq-mark" style="display:none">
          <line x1="150" y1="150" x2="150" y2="62" stroke="#f3d27a" stroke-width="5" stroke-linecap="round"/>
          <g transform="translate(134 58)"><rect width="32" height="32" rx="3" fill="#0b0b0b" stroke="#f3d27a" stroke-width="2"/><rect y="8" width="32" height="5" fill="#f3d27a"/><rect x="20" y="18" width="7" height="14" fill="#c9a24b"/></g>
        </g>
      </g>
      <circle cx="150" cy="150" r="9" fill="#f3d27a" stroke="#062421" stroke-width="3"/>
    </svg>`;
  }

  function markup(l) {
    const t = T[l];
    const btn = "width:100%;border-radius:12px;font-weight:800;cursor:pointer;padding:13px;margin-top:10px;";
    return `<div style="max-width:340px;margin:0 auto;text-align:center">
      <div id="cq-dist" style="font-size:15px;color:#94a3b8;min-height:20px"></div>
      <svg viewBox="0 0 30 20" style="width:30px;height:20px;display:block;margin:4px auto -4px;position:relative;z-index:2"><polygon id="cq-ptr" points="15,20 3,0 27,0" fill="#f3d27a"/></svg>
      <div id="cq-dial" style="width:min(300px,100%);aspect-ratio:1;margin:0 auto;border-radius:50%;transition:box-shadow .25s">${dialSvg(t.card)}</div>
      <div style="display:flex;justify-content:space-around;margin-top:12px">
        <div><div style="font-size:14px;color:#94a3b8">${t.qibla}</div><b id="cq-q" style="font-size:26px;color:#f3d27a">—</b></div>
        <div><div style="font-size:14px;color:#94a3b8">${t.head}</div><b id="cq-h" style="font-size:26px">—</b></div>
      </div>
      <div id="cq-msg" role="status" style="min-height:52px;margin-top:8px;font-size:17px;line-height:1.4"></div>
      <button type="button" id="cq-start" onclick="startLiveCompass()" style="${btn}border:none;background:#c9a24b;color:#062421">${t.start}</button>
      <button type="button" onclick="AuraCompass.sun()" style="${btn}border:1px solid #c9a24b;background:none;color:#f3d27a">${t.sun}</button>
      <button type="button" id="cq-reset" onclick="AuraCompass.reset()" style="${btn}border:none;background:none;color:#94a3b8;display:none">${t.reset}</button>
      <div style="font-size:13px;color:#94a3b8;margin-top:8px;line-height:1.4">${t.tip}</div>
    </div>`;
  }

  function info() {
    if ($("cq-reset")) $("cq-reset").style.display = offset ? "block" : "none";
    if (!pos || !$("cq-q")) return;
    const q = bearing(pos.lat, pos.lon);
    $("cq-q").textContent = Math.round(q) + "°";
    $("cq-dist").textContent = distance(pos.lat, pos.lon) + T[lang].km;
    $("cq-mark").style.display = "";
    $("cq-mark").setAttribute("transform", `rotate(${q.toFixed(1)} 150 150)`);
  }
  function say(text, color) {
    const m = $("cq-msg");
    if (m && m.textContent !== text) m.textContent = text;
    if (m) m.style.color = color || "#cbd5e1";
  }

  function frame() {
    if (!running) return;
    if (!$("cq-dial")) return stop();
    raf = requestAnimationFrame(frame);
    if (target === null) return;
    shown = shown === null ? target : shown + diff(target, shown) * 0.18;
    const h = norm(shown), t = T[lang];
    $("cq-card").setAttribute("transform", `rotate(${(-h).toFixed(2)} 150 150)`);
    $("cq-h").textContent = (Math.round(h) % 360) + "°";
    const d = pos ? diff(bearing(pos.lat, pos.lon), h) : null;
    const ok = flat && d !== null && Math.abs(d) <= (buzzed ? 5 : 3);
    $("cq-dial").style.boxShadow = ok ? "0 0 34px 8px rgba(52,211,153,.65)" : "0 8px 26px rgba(0,0,0,.45)";
    $("cq-ptr").setAttribute("fill", ok ? "#34d399" : "#f3d27a");
    if (ok && !buzzed && navigator.vibrate) { try { navigator.vibrate(60); } catch (e) {} }
    buzzed = ok;
    if (note) say(note);
    else if (!flat) say(t.flat, "#fbbf24");
    else if (d === null) say(t.gps);
    else if (ok) say(t.ok, "#34d399");
    else say((d > 0 ? t.r : t.l) + Math.round(Math.abs(d)) + "°");
  }

  function onOrient(e) {
    let h = null;
    if (Number.isFinite(e.webkitCompassHeading)) {
      if (e.webkitCompassAccuracy < 0) return;
      h = e.webkitCompassHeading;
    } else if ((e.type === "deviceorientationabsolute" || e.absolute === true) && Number.isFinite(e.alpha)) {
      h = 360 - e.alpha; // относительный alpha не годится: у него нет севера
    }
    if (h === null) return;
    flat = Math.abs(e.beta || 0) < 60 && Math.abs(e.gamma || 0) < 50;
    if (!flat && raw !== null) return;
    const so = window.screen && screen.orientation;
    raw = norm(h + (so && Number.isFinite(so.angle) ? so.angle : (window.orientation || 0)));
    target = norm(raw + offset);
  }

  function locate() {
    if (!navigator.geolocation) { if (!pos) say(T[lang].nogps, "#fca5a5"); return; }
    navigator.geolocation.getCurrentPosition(p => {
      pos = { lat: p.coords.latitude, lon: p.coords.longitude };
      put("aura_qibla_pos", JSON.stringify(pos));
      info();
    }, () => { if (!pos) { note = T[lang].nogps; say(note, "#fca5a5"); } }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }

  function listen() {
    running = true; raw = target = shown = null; note = ""; flat = true;
    window.addEventListener("deviceorientationabsolute", onOrient, true);
    window.addEventListener("deviceorientation", onOrient, true);
    if ($("cq-start")) $("cq-start").style.display = "none";
    say(T[lang].wait);
    timer = setTimeout(() => { if (raw === null) say(T[lang].nosensor, "#fca5a5"); }, 3500);
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false; sunArmed = false;
    cancelAnimationFrame(raf); clearTimeout(timer);
    window.removeEventListener("deviceorientationabsolute", onOrient, true);
    window.removeEventListener("deviceorientation", onOrient, true);
    if ($("cq-start")) $("cq-start").style.display = "block";
  }
  function start() {
    stop(); note = "";
    info(); locate();
    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      DOE.requestPermission(true).then(r => r === "granted" ? listen() : say(T[lang].denied, "#fca5a5"))
        .catch(() => say(T[lang].denied, "#fca5a5"));
    } else listen();
  }
  function flash(text) {
    note = text; say(text);
    setTimeout(() => { if (note === text) note = ""; }, 4000);
  }
  function sun() {
    const t = T[lang];
    if (!running || raw === null || !pos) return say(running ? t.wait : t.start + " ↑");
    const s = sunPosition(new Date(), pos.lat, pos.lon);
    if (s.el < 3 || s.el > 60) return flash(t.sunNo);
    if (!sunArmed) { sunArmed = true; note = t.sunAsk; return; }
    sunArmed = false;
    const off = diff(s.az, raw);
    if (!flat || Math.abs(off) > 35) return flash(t.sunBad);
    offset = off; put("aura_compass_off", off.toFixed(1)); target = norm(raw + offset);
    info(); flash(t.done + (off > 0 ? "+" : "") + Math.round(off) + "°");
  }
  function reset() { offset = 0; put("aura_compass_off", "0"); if (raw !== null) target = raw; info(); }

  window.AuraCompass = {
    html(l) { lang = T[l] ? l : "ru"; setTimeout(info, 60); return markup(lang); },
    refresh: info, start, stop, sun, reset
  };
})();
