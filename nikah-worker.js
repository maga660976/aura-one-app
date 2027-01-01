/* AURA Nikah — Telegram Mini App в одном файле (Cloudflare Worker).
   Нужно: D1 с привязкой DB, секреты BOT_TOKEN (от @BotFather) и ADMIN_KEY. Модерация: /admin */
const CONTACT = /(https?:|www\.|t\.me|@|\.(ru|com|me)\b|\d[\d\s()+-]{6,}\d)/i;
const FIELDS = { name: 40, city: 60, nation: 40, marital: 30, kids: 30, prayer: 30, about: 600, want: 600 };
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json" } });
const html = t => new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } });
const bad = (m, s = 400) => json({ error: m }, s);

async function hmac(key, text) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
}
// Проверка, что запрос действительно пришёл из Telegram от этого пользователя
async function tgUser(init, token) {
  const p = new URLSearchParams(init || ""), hash = p.get("hash");
  p.delete("hash");
  const check = [...p].map(([k, v]) => k + "=" + v).sort().join("\n");
  const secret = await hmac(new TextEncoder().encode("WebAppData"), token);
  const sign = [...await hmac(secret, check)].map(b => b.toString(16).padStart(2, "0")).join("");
  if (!hash || sign !== hash || Date.now() / 1000 - Number(p.get("auth_date")) > 86400) return null;
  try { return String(JSON.parse(p.get("user")).id); } catch (e) { return null; }
}
const notify = (env, ctx, id, text) => ctx.waitUntil(fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/sendMessage", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: id, text })
}).catch(() => {}));

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname, db = env.DB;
    const q = (sql, ...a) => db.prepare(sql).bind(...a);
    if (path === "/") return html(PAGE);
    // имя бота для кнопки в AURA ONE (токен наружу не выдаётся)
    if (path === "/bot") {
      let name = "";
      try { name = (await (await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/getMe")).json()).result.username || ""; } catch (e) {}
      return new Response(JSON.stringify({ username: name }), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
    }
    if (path === "/admin") return html(ADMIN);
    for (const t of [
      "users(id TEXT PRIMARY KEY, pid TEXT UNIQUE, sex INTEGER, age INTEGER, name TEXT, city TEXT, nation TEXT, marital TEXT, kids TEXT, prayer TEXT, about TEXT, want TEXT, ok INTEGER DEFAULT 0, reports INTEGER DEFAULT 0, t INTEGER)",
      "likes(a TEXT, b TEXT, PRIMARY KEY(a,b))",
      "chats(id TEXT PRIMARY KEY, man TEXT, woman TEXT, wali TEXT, link TEXT, UNIQUE(man,woman))",
      "msgs(n INTEGER PRIMARY KEY AUTOINCREMENT, chat TEXT, sex INTEGER, text TEXT, t INTEGER)"
    ]) await q("CREATE TABLE IF NOT EXISTS " + t).run();
    const drop = async id => {
      await q("DELETE FROM msgs WHERE chat IN (SELECT id FROM chats WHERE man=? OR woman=?)", id, id).run();
      await q("DELETE FROM chats WHERE man=? OR woman=?", id, id).run();
      await q("DELETE FROM likes WHERE a=? OR b=?", id, id).run();
      await q("DELETE FROM users WHERE id=?", id).run();
    };
    const history = async id => (await q("SELECT sex,text,t FROM msgs WHERE chat=? ORDER BY n DESC LIMIT 200", id).all()).results.reverse();

    // Ссылка для вали: только чтение
    const w = path.match(/^\/wali\/([\w-]+)$/);
    if (w) {
      const c = await q("SELECT id FROM chats WHERE link=?", w[1]).first();
      if (!c) return new Response("Ссылка не действует", { status: 404 });
      const esc = s => s.replace(/[&<>"]/g, x => "&#" + x.charCodeAt(0) + ";");
      return html('<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:17px system-ui;padding:14px"><h3>Переписка (просмотр для вали)</h3>' +
        (await history(c.id)).map(m => "<p><b>" + (m.sex ? "Сестра" : "Брат") + ":</b> " + esc(m.text) + "</p>").join(""));
    }

    if (path.startsWith("/admin/")) {
      if (!env.ADMIN_KEY || req.headers.get("X-Key") !== env.ADMIN_KEY) return bad("forbidden", 403);
      const [, , act, pid] = path.split("/");
      if (act === "list") return json((await q("SELECT pid,sex,age,name,city,nation,marital,kids,prayer,about,want,ok,reports FROM users WHERE ok=0 OR reports>0 ORDER BY reports DESC, t LIMIT 100").all()).results);
      if (act === "chats") return json((await q("SELECT a.name AS man, w.name AS woman, m.sex, m.text FROM msgs m JOIN chats c ON c.id=m.chat JOIN users a ON a.id=c.man JOIN users w ON w.id=c.woman ORDER BY m.n DESC LIMIT 300").all()).results);
      const u = await q("SELECT id FROM users WHERE pid=?", pid).first();
      if (!u || req.method !== "POST") return bad("not found", 404);
      if (act === "ok") { await q("UPDATE users SET ok=1, reports=0 WHERE id=?", u.id).run(); notify(env, ctx, u.id, "Ваша анкета одобрена."); }
      else if (act === "delete") await drop(u.id);
      return json({ ok: true });
    }

    if (!path.startsWith("/api/") || req.method !== "POST") return bad("not found", 404);
    const id = env.BOT_TOKEN && await tgUser(req.headers.get("X-Init"), env.BOT_TOKEN);
    if (!id) return bad("Откройте приложение через Telegram-бота", 401);
    let b = {}; try { b = await req.json(); } catch (e) {}
    const me = await q("SELECT * FROM users WHERE id=?", id).first();
    const op = path.slice(5);
    if (op === "me") return json({ me: me && { ...me, id: undefined } });
    if (op === "save") {
      const age = Number(b.age), sex = me ? me.sex : Number(b.sex);
      if (!Number.isInteger(age) || age < 18 || age > 90 || ![0, 1].includes(sex)) return bad("Только с 18 лет. Проверьте возраст и пол.");
      const v = Object.entries(FIELDS).map(([k, max]) => {
        const s = String(b[k] || "").trim();
        return s && s.length <= max && !CONTACT.test(s) ? s : null;
      });
      if (v.includes(null)) return bad("Заполните все поля. Телефоны, ники и ссылки запрещены.");
      const cols = Object.keys(FIELDS);
      if (me) await q("UPDATE users SET age=?," + cols.map(c => c + "=?").join() + ",ok=0 WHERE id=?", age, ...v, id).run();
      else await q("INSERT INTO users(id,pid,sex,age," + cols.join() + ",t) VALUES(?,?,?,?," + cols.map(() => "?").join() + ",?)", id, crypto.randomUUID(), sex, age, ...v, Date.now()).run();
      return json({ ok: true });
    }
    if (!me) return bad("Сначала заполните анкету");
    if (op === "delete") { await drop(id); return json({ ok: true }); }
    if (!me.ok) return bad("Анкета на проверке у модератора");

    if (op === "feed") return json((await q("SELECT pid,age,name,city,nation,marital,kids,prayer,about,want, EXISTS(SELECT 1 FROM likes WHERE a=? AND b=users.id) AS liked, EXISTS(SELECT 1 FROM likes WHERE a=users.id AND b=?) AS likesMe FROM users WHERE ok=1 AND sex=? ORDER BY likesMe DESC, t DESC LIMIT 200", id, id, 1 - me.sex).all()).results);
    if (op === "like" || op === "report") {
      const o = await q("SELECT id FROM users WHERE pid=? AND sex=? AND ok=1", String(b.pid), 1 - me.sex).first();
      if (!o) return bad("Анкета не найдена", 404);
      if (op === "report") { await q("UPDATE users SET reports=reports+1 WHERE id=?", o.id).run(); return json({ ok: true }); }
      const fresh = (await q("INSERT OR IGNORE INTO likes(a,b) VALUES(?,?)", id, o.id).run()).meta.changes;
      const mutual = !!await q("SELECT 1 AS x FROM likes WHERE a=? AND b=?", o.id, id).first();
      if (mutual) await q("INSERT OR IGNORE INTO chats(id,man,woman) VALUES(?,?,?)", crypto.randomUUID(), me.sex ? o.id : id, me.sex ? id : o.id).run();
      if (fresh) notify(env, ctx, o.id, mutual ? "Взаимный интерес! Откройте раздел «Переписка»." : "Кто-то проявил интерес к вашей анкете.");
      return json({ mutual });
    }
    if (op === "chats") return json((await q("SELECT c.id,u.name,u.age,u.city FROM chats c JOIN users u ON u.id=CASE WHEN c.man=? THEN c.woman ELSE c.man END WHERE c.man=? OR c.woman=?", id, id, id).all()).results);

    const c = await q("SELECT * FROM chats WHERE id=? AND (man=? OR woman=?)", String(b.chat), id, id).first();
    if (!c) return bad("Переписка не найдена", 404);
    const other = c.man === id ? c.woman : c.man;
    if (op === "messages") return json({ list: await history(c.id), wali: c.wali || "" });
    if (op === "send") {
      const text = String(b.text || "").trim();
      if (!text || text.length > 1000) return bad("Пустое или слишком длинное сообщение");
      if (CONTACT.test(text)) return bad("Контакты в переписке запрещены. Сестра передаёт контакт вали отдельной кнопкой.");
      await q("INSERT INTO msgs(chat,sex,text,t) VALUES(?,?,?,?)", c.id, me.sex, text, Date.now()).run();
      notify(env, ctx, other, "Новое сообщение в «Аура Никах».");
      return json({ ok: true });
    }
    if (op === "wali" && me.sex === 1) {
      const text = String(b.text || "").trim().slice(0, 200);
      if (!text) return bad("Укажите контакт вали");
      await q("UPDATE chats SET wali=? WHERE id=?", text, c.id).run();
      notify(env, ctx, other, "Вам передан контакт вали. Откройте переписку.");
      return json({ ok: true });
    }
    if (op === "link" && me.sex === 1) {
      const link = c.link || crypto.randomUUID();
      await q("UPDATE chats SET link=? WHERE id=?", link, c.id).run();
      return json({ url: url.origin + "/wali/" + link });
    }
    if (op === "end") {
      await q("DELETE FROM msgs WHERE chat=?", c.id).run();
      await q("DELETE FROM chats WHERE id=?", c.id).run();
      await q("DELETE FROM likes WHERE (a=? AND b=?) OR (a=? AND b=?)", id, other, other, id).run();
      return json({ ok: true });
    }
    return bad("not found", 404);
  }
};

const STYLE = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:12px;background:#10200a;color:#f1f5ec;font:16px/1.45 system-ui}input,select,textarea,button{width:100%;box-sizing:border-box;margin:5px 0;padding:12px;border-radius:12px;border:1px solid #3f5a2c;background:#1a2e12;color:#fff;font:inherit}button{background:#4d7c0f;font-weight:700}nav{display:flex;gap:6px}.card{border:1px solid #3f5a2c;border-radius:14px;padding:12px;margin:10px 0;white-space:pre-wrap;overflow-wrap:anywhere}.dim{color:#a8bd98;font-size:14px}</style>';

const PAGE = '<!doctype html>' + STYLE + String.raw`<script src="https://telegram.org/js/telegram-web-app.js"></script>
<h2>💕 Аура Никах</h2><div class="dim">Знакомство только с намерением никаха. 18+.</div>
<nav><button id="n1">Анкеты</button><button id="n2">Переписка</button><button id="n3">Моя анкета</button></nav><div id="view"></div>
<script>
var tg = window.Telegram && Telegram.WebApp, me = null, view = document.getElementById("view");
if (tg) { tg.ready(); tg.expand(); }
async function api(op, body) {
  var r = await fetch("/api/" + op, { method: "POST", headers: { "X-Init": tg ? tg.initData : "" }, body: JSON.stringify(body || {}) });
  var d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d;
}
function el(tag, text, parent, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; (parent || view).appendChild(e); return e; }
function btn(text, fn, parent) { var b = el("button", text, parent); b.onclick = async function () { b.disabled = true; try { await fn(b); } catch (e) { alert(e.message); } b.disabled = false; }; return b; }
function sure(text) { return confirm(text); }
async function run(fn) { view.textContent = "⏳"; try { await fn(); } catch (e) { view.textContent = e.message; } }

function form() {
  view.textContent = "";
  if (me) el("div", me.ok ? "✅ Анкета одобрена" : "⏳ Анкета на проверке", view, "card");
  var f = {};
  function field(key, label, options) {
    var e = el(options ? "select" : (key === "about" || key === "want" ? "textarea" : "input"));
    if (options) options.forEach(function (o, i) { e.add(new Option(o, key === "sex" ? i : o)); });
    else e.placeholder = label;
    if (me && me[key] !== undefined) e.value = me[key];
    f[key] = e;
    return e;
  }
  var s = field("sex", "", ["Я брат (ищу жену)", "Я сестра (ищу мужа)"]); if (me) s.disabled = true;
  field("name", "Имя"); field("age", "Возраст").type = "number"; field("city", "Город, страна"); field("nation", "Национальность");
  field("marital", "", ["Не был(а) в браке", "Разведён(а)", "Вдовец / вдова", "В браке (ищу вторую жену)"]);
  field("kids", "", ["Детей нет", "Есть дети"]);
  field("prayer", "", ["Совершаю все намазы", "Не все намазы", "Начинаю соблюдать"]);
  field("about", "О себе и своей религии"); field("want", "Кого ищу");
  el("div", "Анкету проверяет модератор. Переписка видна модератору. Телефоны и ссылки писать нельзя.", view, "dim");
  btn("Отправить на проверку", async function () {
    var body = {}; for (var k in f) body[k] = f[k].value;
    await api("save", body); await start();
  });
  if (me) btn("Удалить анкету и переписку", async function () { if (!sure("Удалить всё безвозвратно?")) return; await api("delete"); me = null; form(); });
}

function feed() {
  run(async function () {
    var list = await api("feed"); view.textContent = "";
    var city = el("input"); city.placeholder = "Поиск по городу или национальности";
    var from = el("input"); from.type = "number"; from.placeholder = "Возраст от";
    var to = el("input"); to.type = "number"; to.placeholder = "Возраст до";
    var box = el("div");
    function draw() {
      box.textContent = "";
      var s = city.value.toLowerCase();
      var shown = list.filter(function (p) { return (p.city + " " + p.nation).toLowerCase().includes(s) && p.age >= (Number(from.value) || 18) && p.age <= (Number(to.value) || 90); });
      if (!shown.length) el("div", "Пока нет подходящих анкет.", box, "dim");
      shown.forEach(function (p) {
        var c = el("div", "", box, "card");
        el("b", p.name + ", " + p.age + " · " + p.city, c);
        el("div", [p.nation, p.marital, p.kids, p.prayer].join(" · "), c, "dim");
        el("div", "О себе: " + p.about, c); el("div", "Ищу: " + p.want, c);
        if (p.likesMe) el("div", "💚 Проявил(а) к вам интерес", c);
        var like = btn(p.liked ? "Интерес отправлен" : "Проявить интерес", async function () {
          var r = await api("like", { pid: p.pid }); p.liked = 1; draw(); if (r.mutual) alert("Взаимный интерес! Откройте «Переписка».");
        }, c);
        if (p.liked) like.disabled = true;
        btn("⚠️ Пожаловаться", async function (b) { if (!sure("Отправить жалобу?")) return; await api("report", { pid: p.pid }); b.textContent = "Жалоба отправлена"; }, c);
      });
    }
    city.oninput = from.oninput = to.oninput = draw; draw();
  });
}

function chats() {
  run(async function () {
    var list = await api("chats"); view.textContent = "";
    if (!list.length) el("div", "Переписка открывается только при взаимном интересе.", view, "dim");
    list.forEach(function (c) { btn(c.name + ", " + c.age + " · " + c.city, async function () { chat(c.id); }); });
  });
}

function chat(id) {
  run(async function () {
    var d = await api("messages", { chat: id }); view.textContent = "";
    el("div", "Переписка идёт при свидетелях: её видит модератор и, по ссылке сестры, её вали.", view, "dim");
    if (d.wali) el("div", "Контакт вали: " + d.wali, view, "card");
    d.list.forEach(function (m) { el("div", (m.sex === me.sex ? "Вы: " : "Собеседник: ") + m.text, view, "card"); });
    var t = el("textarea"); t.placeholder = "Сообщение"; t.maxLength = 1000;
    btn("Отправить", async function () { await api("send", { chat: id, text: t.value }); chat(id); });
    btn("Обновить", async function () { chat(id); });
    if (me.sex === 1) {
      var w = el("input"); w.placeholder = "Имя и телефон вали"; w.value = d.wali;
      btn("Передать контакт вали", async function () { if (!sure("Передать этот контакт собеседнику?")) return; await api("wali", { chat: id, text: w.value }); chat(id); });
      btn("Ссылка для вали (только чтение)", async function () { var r = await api("link", { chat: id }); var i = el("input"); i.value = r.url; i.select(); });
    }
    btn("Завершить знакомство", async function () { if (!sure("Удалить эту переписку?")) return; await api("end", { chat: id }); chats(); });
  });
}

async function start() {
  await run(async function () { me = (await api("me")).me; if (me && me.ok) feed(); else form(); });
}
document.getElementById("n1").onclick = feed;
document.getElementById("n2").onclick = chats;
document.getElementById("n3").onclick = form;
start();
</script>`;

const ADMIN = '<!doctype html>' + STYLE + String.raw`<h3>Модерация</h3><input id="k" type="password" placeholder="ADMIN_KEY"><button id="go">Анкеты и жалобы</button><button id="ch">Переписки</button><div id="l"></div>
<script>
var k = document.getElementById("k"), l = document.getElementById("l");
function call(p, m) { return fetch("/admin/" + p, { method: m || "GET", headers: { "X-Key": k.value } }); }
async function load() {
  var r = await call("list");
  if (!r.ok) { l.textContent = "Неверный ключ"; return; }
  var a = await r.json(); l.textContent = a.length ? "" : "Новых анкет и жалоб нет";
  a.forEach(function (p) {
    var d = document.createElement("div"); d.className = "card";
    d.textContent = (p.reports ? "⚠️ Жалоб: " + p.reports + "\n" : "") + [p.sex ? "Сестра" : "Брат", p.name, p.age, p.city, p.nation, p.marital, p.kids, p.prayer].join(" · ") + "\nО себе: " + p.about + "\nИщу: " + p.want;
    [["Одобрить", "ok/"], ["Удалить", "delete/"]].forEach(function (x) {
      var b = document.createElement("button"); b.textContent = x[0];
      b.onclick = async function () { await call(x[1] + p.pid, "POST"); load(); };
      d.appendChild(b);
    });
    l.appendChild(d);
  });
}
document.getElementById("go").onclick = load;
document.getElementById("ch").onclick = async function () {
  var r = await call("chats");
  if (!r.ok) { l.textContent = "Неверный ключ"; return; }
  var a = await r.json(); l.textContent = a.length ? "" : "Сообщений нет";
  a.forEach(function (m) {
    var d = document.createElement("div"); d.className = "card";
    d.textContent = m.man + " ↔ " + m.woman + "\n" + (m.sex ? m.woman : m.man) + ": " + m.text;
    l.appendChild(d);
  });
};
</script>`;
