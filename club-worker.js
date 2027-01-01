/* Cloudflare Worker для «Семейного клуба».
   Нужно: база D1 с привязкой DB и секрет ADMIN_KEY (длинный пароль).
   Страница проверки анкет: https://ВАШ-WORKER/admin */
const ORIGIN = "https://maga660976.github.io";
const BANNED = /(http|www\.|\.ru\b|\.com\b|t\.me|@|\d[\d\s()-]{6,}\d|\bsex|porn|nude|escort|хуй|пизд|шлюх|секс|порно|интим|جنس|سكس|اباحي)/i;
const cors = { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,X-Token" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors } });

const ADMIN = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:17px system-ui;padding:12px">
<input id="k" type="password" placeholder="ADMIN_KEY"><button onclick="load()">Показать</button><div id="l"></div><script>
const h=()=>({"X-Token":k.value});
async function load(){const r=await fetch("/pending",{headers:h()});if(!r.ok){l.textContent="Неверный ключ";return}
l.textContent="";const a=await r.json();if(!a.length)l.textContent="Новых анкет нет";
a.forEach(p=>{const d=document.createElement("div");d.style="border:1px solid #999;padding:10px;margin-top:10px";d.textContent=[p.n,p.a,p.s?"ж":"м",p.c,["не был(а) в браке","в разводе","вдовец/вдова"][p.m],["детей нет","есть дети"][p.k],"О себе: "+p.b,"Ищу: "+(p.w||"—")].filter(Boolean).join(" · ");
(p.ph||[]).forEach(u=>{const i=document.createElement("img");i.src=u;i.style="width:120px;display:block;margin:6px 0";d.appendChild(i)});
[["Одобрить","POST","/approve/"],["Удалить","DELETE","/profiles/"]].forEach(x=>{const b=document.createElement("button");b.textContent=x[0];b.onclick=async()=>{await fetch(x[2]+p.id,{method:x[1],headers:h()});load()};d.appendChild(b)});l.appendChild(d)})}
</script>`;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, m = req.method;
    if (m === "OPTIONS") return new Response(null, { headers: cors });
    if (path === "/admin") return new Response(ADMIN, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, token TEXT, n TEXT, s INTEGER, a INTEGER, c TEXT, g INTEGER, b TEXT, ok INTEGER DEFAULT 0, t INTEGER)").run();
    // новые столбцы: добавляются и в уже созданную таблицу
    for (const col of ["w TEXT", "m INTEGER", "k INTEGER", "ph TEXT"]) {
      try { await env.DB.prepare("ALTER TABLE profiles ADD COLUMN " + col).run(); } catch (e) {}
    }
    const token = req.headers.get("X-Token") || "";
    const admin = !!env.ADMIN_KEY && token === env.ADMIN_KEY;
    const list = ok => env.DB.prepare("SELECT id,n,s,a,c,g,m,k,b,w,ph FROM profiles WHERE ok=? ORDER BY t DESC LIMIT 100").bind(ok).all()
      .then(r => json(r.results.map(p => ({ ...p, ph: JSON.parse(p.ph || "[]") }))));

    if (m === "GET" && path === "/profiles") return list(1);
    if (m === "GET" && path === "/pending") return admin ? list(0) : json({ error: "forbidden" }, 403);
    if (m === "POST" && path === "/profiles") {
      let p; try { p = await req.json(); } catch (e) { return json({ error: "bad json" }, 400); }
      const text = (v, max) => typeof v === "string" && v.trim() && v.length <= max;
      if (!p || !text(p.n, 40) || !text(p.c, 60) || !text(p.b, 400) || !Number.isInteger(p.a) || p.a < 18 || p.a > 100 || ![0, 1].includes(p.s) || ![0, 1].includes(p.g) || !text(p.w, 400) || ![0, 1, 2].includes(p.m) || ![0, 1].includes(p.k) || BANNED.test([p.n, p.c, p.b, p.w].join(" "))) return json({ error: "rejected" }, 400);
      const ph = Array.isArray(p.ph) ? p.ph : [];
      if (ph.length > 2 || !ph.every(x => typeof x === "string" && x.length <= 200000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(x))) return json({ error: "bad photo" }, 400);
      const queued = await env.DB.prepare("SELECT COUNT(*) AS k FROM profiles WHERE ok=0").first();
      if (queued.k >= 500) return json({ error: "queue full" }, 429);
      const id = crypto.randomUUID(), own = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO profiles (id,token,n,s,a,c,g,m,k,b,w,ph,t) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id, own, p.n.trim(), p.s, p.a, p.c.trim(), p.g, p.m, p.k, p.b.trim(), p.w.trim(), JSON.stringify(ph), Date.now()).run();
      return json({ id, token: own });
    }
    const hit = path.match(/^\/(approve|profiles)\/([\w-]+)$/);
    if (hit && m === "POST" && hit[1] === "approve" && admin) {
      await env.DB.prepare("UPDATE profiles SET ok=1 WHERE id=?").bind(hit[2]).run();
      return json({ ok: true });
    }
    if (hit && m === "DELETE" && hit[1] === "profiles") {
      const r = await env.DB.prepare("DELETE FROM profiles WHERE id=? AND (token=? OR ?=1)").bind(hit[2], token, admin ? 1 : 0).run();
      return r.meta.changes ? json({ ok: true }) : json({ error: "forbidden" }, 403);
    }
    return json({ error: "not found" }, 404);
  }
};
