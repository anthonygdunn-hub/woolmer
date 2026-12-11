// wb-monthly: woolmer's monthly newsletter, sent on the last Friday of each month at 10:33 UK time.
// POST + x-cron header (matches wb_private.cron):
//   no params      -> scheduled run: sends only if it's the last Friday of the month, 10:30-10:59 London, and not sent yet this month
//   ?test=1        -> sends one copy to hello@woolmer.info (subject starts [Test]); ?force_date=YYYY-MM-DD pretends it's that day
//   ?preview=1     -> returns the HTML, sends nothing
// GET ?u=<token>   -> unsubscribe from the monthly (add &all=1 to stop every woolmer email)
import { createClient } from "npm:@supabase/supabase-js@2";

const FROM = "woolmer <hello@woolmer.info>";
const TEST_TO = "hello@woolmer.info";
const SITE = "https://woolmer.info";
const FN = "https://acdpgarasgfhvupzsbxf.supabase.co/functions/v1/wb-monthly";
const DW = "https://dunnworks.io/?utm_source=woolmer&utm_medium=email&utm_campaign=monthly";
const UTM = "utm_source=woolmer&utm_medium=email&utm_campaign=monthly";
const HOME = { lat: 51.1125, lng: -0.862 };
const LOCAL_MILES = 6;
const SOAPBOX = { date: "2027-07-18", earlyBirdUntil: "2026-12-31", slug: "bordon-soapbox" };
const NAVY = "#0C243C", ORANGE = "#FF862F", DEEP = "#C4550F", TEAL = "#1C7F80", MUTED = "#4A5D6C", LINE = "#EEF1F3", BG = "#F5F7F8";
const NO_SPOTLIGHT = ["Community", "Schools", "Parks & outdoors", "Doctors, dentists & vets", "Banks & advice", "Supermarkets", "Funeral directors", "Business space", "Care & support"];

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const link = (path: string) => `${SITE}${path}${path.includes("?") ? "&" : "?"}${UTM}`;
const TZ = "Europe/London";
const londonParts = (d: Date) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false }).formatToParts(d).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, min: +p.minute, wd: p.weekday };
};
const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const monthName = (y: number, m: number) => new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
// UTC instant for London midnight at the start of a date
const londonMidnight = (y: number, m: number, d: number) => {
  const guess = new Date(Date.UTC(y, m - 1, d, 0, 0));
  const off = londonParts(guess).h; // 0 in GMT, 1 in BST
  return new Date(guess.getTime() - off * 3600e3);
};
const fmtDay = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: TZ });
const fmtTime = (d: Date) => { const t = d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ }).replace(":00", "").replace(" ", ""); return t === "12am" ? "" : t; };
const miles = (lat: number, lng: number) => 3959 * Math.acos(Math.min(1, Math.cos(HOME.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * Math.cos((lng - HOME.lng) * Math.PI / 180) + Math.sin(HOME.lat * Math.PI / 180) * Math.sin(lat * Math.PI / 180)));

function page(title: string, inner: string) {
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:Inter,system-ui,sans-serif;background:${BG};color:${NAVY};display:flex;min-height:90vh;align-items:center;justify-content:center;padding:24px"><div style="max-width:460px;text-align:center"><div style="font-size:22px;margin-bottom:12px"><span style="color:${ORANGE}">&#9650;</span> woolmer</div>${inner}</div>`;
}

async function unsubscribe(tok: string, all: boolean) {
  const { data: row } = await db.from("wb_signups").select("email").eq("unsub_token", tok).maybeSingle();
  if (!row) return page("woolmer", `<p style="color:${MUTED}">That link didn't match anyone, so there's nothing to do. <a href="${SITE}">Back to woolmer</a>.</p>`);
  const now = new Date().toISOString();
  if (all) {
    await db.from("wb_signups").update({ want_monthly: false, want_weekly: false, unsubscribed_at: now }).ilike("email", row.email);
    return page("Unsubscribed", `<h1 style="font-size:22px;font-weight:500;color:${DEEP}">You're unsubscribed</h1><p style="color:${MUTED}">We won't send ${esc(row.email)} any more woolmer emails. You can still use <a href="${SITE}">woolmer.info</a> any time.</p>`);
  }
  await db.from("wb_signups").update({ want_monthly: false }).ilike("email", row.email);
  const { data: rest } = await db.from("wb_signups").select("want_weekly").ilike("email", row.email).is("unsubscribed_at", null).eq("want_weekly", true).limit(1);
  if (!rest?.length) await db.from("wb_signups").update({ unsubscribed_at: now }).ilike("email", row.email);
  const weekly = rest?.length ? `<p style="color:${MUTED}">You'll still get the short weekly email on Thursdays. <a href="${FN}?u=${encodeURIComponent(tok)}&all=1" style="color:${TEAL}">Stop that too</a>.</p>` : "";
  return page("Unsubscribed", `<h1 style="font-size:22px;font-weight:500;color:${DEEP}">You won't get the monthly newsletter any more</h1><p style="color:${MUTED}">${esc(row.email)} has been taken off the monthly list.</p>${weekly}`);
}

async function build(now: Date) {
  const L = londonParts(now);
  const nm = L.m === 12 ? 1 : L.m + 1, ny = L.m === 12 ? L.y + 1 : L.y;
  const endY = nm === 12 ? ny + 1 : ny, endM = nm === 12 ? 1 : nm + 1;
  const start = now, end = londonMidnight(endY, endM, 1); // to the end of next month
  const thisMonth = monthName(L.y, L.m), nextMonth = monthName(ny, nm);
  const nextMonthStart = londonMidnight(ny, nm, 1);
  const today = ymd(L.y, L.m, L.d);

  const [evR, newR, newsR, logR] = await Promise.all([
    db.from("wb_events").select("title,venue,town,starts_at,ends_at,price,kind,tags,lat,lng,place_id,wb_places(name,slug,lat,lng)").eq("published", true).gte("starts_at", start.toISOString()).lt("starts_at", end.toISOString()).order("starts_at").limit(2000),
    db.from("wb_places").select("name,slug,category,area,brand,created_at").eq("listable", true).gte("created_at", new Date(now.getTime() - 35 * 864e5).toISOString()).order("category").limit(500),
    db.from("wb_news").select("title,body,url,source").eq("published", true).lte("show_from", today).or(`show_until.is.null,show_until.gte.${today}`).order("show_from"),
    db.from("wb_newsletter_log").select("spotlight_place_id").eq("test", false).not("spotlight_place_id", "is", null),
  ]);

  // ---- events: local (all, recurring ones grouped) and further afield (highlights) ----
  type Ev = any;
  const evs: Ev[] = (evR.data || []).map((e: Ev) => {
    const lat = e.lat ?? e.wb_places?.lat, lng = e.lng ?? e.wb_places?.lng;
    return { ...e, mi: lat != null && lng != null ? miles(+lat, +lng) : (e.place_id ? 0 : 99) };
  });
  const local = evs.filter((e) => e.mi <= LOCAL_MILES), away = evs.filter((e) => e.mi > LOCAL_MILES && e.mi <= 30);
  const group = (list: Ev[]) => {
    const m = new Map<string, Ev[]>();
    list.forEach((e) => { const k = (e.title + "|" + (e.venue || e.wb_places?.name || "")).toLowerCase(); (m.get(k) || m.set(k, []).get(k)!).push(e); });
    return [...m.values()].sort((a, b) => a[0].starts_at < b[0].starts_at ? -1 : 1);
  };
  const evLink = (e: Ev) => e.wb_places?.slug ? link(`/p/${e.wb_places.slug}/`) : link("/whats-on/");
  const evRow = (g: Ev[]) => {
    const e = g[0], d = new Date(e.starts_at), where = e.venue || e.wb_places?.name || "";
    let when: string;
    if (g.length === 1) when = `${fmtDay(d)}${fmtTime(d) ? ", " + fmtTime(d) : ""}`;
    else {
      const wd = new Set(g.map((x) => new Date(x.starts_at).toLocaleDateString("en-GB", { weekday: "long", timeZone: TZ })));
      const t = fmtTime(d);
      when = wd.size === 1 ? `Every ${[...wd][0]}${t ? ", " + t : ""} (${g.length} dates, from ${fmtDay(d)})` : `${g.length} dates from ${fmtDay(d)}`;
    }
    const price = e.price ? ` &middot; ${esc(e.price)}` : (e.tags || []).includes("free") ? " &middot; Free" : "";
    return `<tr><td style="padding:9px 0;border-bottom:1px solid ${LINE}"><a href="${evLink(e)}" style="font-weight:600;color:${NAVY};text-decoration:none">${esc(e.title)}</a><div style="color:${MUTED};font-size:14px">${esc(when)}${where ? " &middot; " + esc(where) : ""}${price}</div></td></tr>`;
  };
  const table = (rows: string) => `<table role="presentation" style="width:100%;border-collapse:collapse">${rows}</table>`;
  const h2 = (t: string) => `<h2 style="margin:30px 0 8px;font-size:18px;font-weight:600;color:${NAVY}">${t}</h2>`;
  const h3 = (t: string) => `<h3 style="margin:18px 0 4px;font-size:15px;font-weight:600;color:${DEEP};text-transform:uppercase;letter-spacing:.04em">${t}</h3>`;
  const p = (t: string, extra = "") => `<p style="margin:0 0 10px;${extra}">${t}</p>`;

  let sections = "", soap = "";
  const localNow = group(local.filter((e) => new Date(e.starts_at) < nextMonthStart));
  const localNext = group(local.filter((e) => new Date(e.starts_at) >= nextMonthStart));
  if (localNow.length || localNext.length) {
    sections += h2(`What's on in and around Bordon`);
    if (localNow.length) sections += h3(`Rest of ${thisMonth}`) + table(localNow.map(evRow).join(""));
    if (localNext.length) sections += h3(nextMonth) + table(localNext.map(evRow).join(""));
  }
  // further afield: one-offs first (festivals, family, markets), max 15
  const rank = (e: Ev) => (["Festival", "Family", "Market"].includes(e.kind) ? 0 : 1);
  const awayG = group(away).sort((a, b) => (rank(a[0]) - rank(b[0])) || (a[0].starts_at < b[0].starts_at ? -1 : 1)).slice(0, 15).sort((a, b) => a[0].starts_at < b[0].starts_at ? -1 : 1);
  if (awayG.length) sections += h2("Worth the trip") + p(`A few picks further afield, all within half an hour or so.`, `color:${MUTED};font-size:14px`) + table(awayG.map(evRow).join(""));
  const totalEvents = evs.filter((e) => e.mi <= 30).length;
  sections += `<p style="margin:14px 0 0"><a href="${link("/whats-on/")}" style="color:${TEAL};font-weight:600">See all ${totalEvents} events on woolmer &rarr;</a></p>`;

  // ---- Bordon Soapbox countdown ----
  const race = new Date(SOAPBOX.date + "T12:00:00Z");
  const days = Math.ceil((race.getTime() - now.getTime()) / 864e5);
  if (days > 0) {
    const entry = today <= SOAPBOX.earlyBirdUntil
      ? `Early-bird entry is £175 per kart until ${new Date(SOAPBOX.earlyBirdUntil + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}, then £195.`
      : `Entry is £195 per kart. Entries close on 1 July or when the 50 places go.`;
    soap = `<div style="margin:22px 0 0;background:${NAVY};color:#fff;border-radius:14px;padding:18px 20px"><div style="font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:${ORANGE};font-weight:600">Bordon Soapbox</div><div style="font-size:26px;font-weight:600;margin:4px 0">${days} days to go</div><div style="font-size:15px;line-height:1.55">Up to 50 homemade karts race down Chalet Hill on Sunday 18 July 2027. ${esc(entry)} Teams are 18+.</div><p style="margin:12px 0 0"><a href="${link(`/p/${SOAPBOX.slug}/`)}" style="color:${ORANGE};font-weight:600">Find out more &rarr;</a></p></div>`;
  }

  // ---- local news ----
  const news = newsR.data || [];
  if (news.length) sections += h2("Local news and notices") + news.map((n: any) => `<div style="padding:10px 0;border-bottom:1px solid ${LINE}"><div style="font-weight:600">${esc(n.title)}</div><div style="font-size:14px;color:${MUTED};line-height:1.55">${esc(n.body || "")}${n.url ? ` <a href="${esc(n.url)}" style="color:${TEAL}">${esc(n.source || "More")} &rarr;</a>` : ""}</div></div>`).join("");

  // ---- business of the month ----
  const used = new Set((logR.data || []).map((x: any) => x.spotlight_place_id));
  const { data: cands } = await db.from("wb_places").select("id,name,slug,category,area,description,website,phone,claimed,brand").eq("listable", true).not("description", "is", null).is("brand", null).not("category", "in", `(${NO_SPOTLIGHT.map((c) => `"${c}"`).join(",")})`).limit(2000);
  const pool = (cands || []).filter((c: any) => !used.has(c.id) && (c.website || c.phone) && (c.description || "").length > 40);
  pool.sort((a: any, b: any) => (b.claimed ? 1 : 0) - (a.claimed ? 1 : 0));
  const claimedPool = pool.filter((c: any) => c.claimed);
  const pickFrom = claimedPool.length ? claimedPool : pool;
  const spot: any = pickFrom.length ? pickFrom[(L.y * 12 + L.m) % pickFrom.length] : null;
  if (spot) sections += h2("Local spotlight") + `<div style="border:1px solid #DDE2E5;border-radius:14px;padding:16px 18px"><div style="font-size:18px;font-weight:600">${esc(spot.name)}</div><div style="font-size:13px;color:${MUTED};margin:2px 0 8px">${esc(spot.category)}${spot.area ? " &middot; " + esc(spot.area) : ""}</div><div style="font-size:15px;line-height:1.55">${esc(spot.description)}</div><p style="margin:12px 0 0"><a href="${link(`/p/${spot.slug}/`)}" style="color:${TEAL};font-weight:600">See ${esc(spot.name)} on woolmer &rarr;</a></p></div>`;

  // ---- new on woolmer ----
  const fresh = (newR.data || []).filter((x: any) => !x.brand);
  if (fresh.length) {
    const byCat: Record<string, any[]> = {};
    fresh.forEach((x: any) => (byCat[x.category] ||= []).push(x));
    const cats = Object.entries(byCat).sort((a, b) => b[1].length - a[1].length);
    sections += h2(`New on woolmer`) + p(`${fresh.length} local businesses and places added in the last month, including:`, `color:${MUTED};font-size:14px`) +
      cats.slice(0, 8).map(([c, list]) => `<div style="margin:8px 0;font-size:14px;line-height:1.6"><strong>${esc(c)}:</strong> ${list.slice(0, 6).map((x) => `<a href="${link(`/p/${x.slug}/`)}" style="color:${NAVY}">${esc(x.name)}</a>`).join(", ")}${list.length > 6 ? ` and ${list.length - 6} more` : ""}</div>`).join("");
  }

  const nLocal = local.length;
  const subject = `What's on around Bordon in ${nextMonth}`;
  const preheader = `${nLocal} local events from now to the end of ${nextMonth}, plus our business of the month.`;
  const body = (hi: string, unsub: string, unsubAll: string) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head><body style="margin:0;padding:0;background:${BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<div style="background:${BG};padding:28px 14px;font-family:Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;border:1px solid #DDE2E5;overflow:hidden">
<div style="background:${NAVY};padding:20px 24px;color:#fff"><div style="font-size:22px"><span style="color:${ORANGE}">&#9650;</span> woolmer</div><div style="font-size:13px;color:#BFD3E0;margin-top:2px">The monthly newsletter for Whitehill &amp; Bordon &middot; ${esc(thisMonth)} ${L.y}</div></div>
<div style="padding:26px 24px;color:${NAVY};font-size:15px;line-height:1.6">
<h1 style="margin:0 0 6px;font-size:24px;font-weight:500;color:${DEEP}">Your ${esc(nextMonth)} in Whitehill &amp; Bordon</h1>
<p style="margin:0">${hi} here's everything coming up locally from now to the end of ${esc(nextMonth)}, with a few things worth knowing.</p>
${soap}${sections}
<p style="margin:30px 0 0"><a href="${link("/")}" style="display:inline-block;background:${NAVY};color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px">Open woolmer</a></p>
<p style="margin:22px 0 0;font-size:13px;color:${MUTED}">Know about something we've missed? Just reply to this email and tell us. Run a local business without a website? woolmer is built by <a href="${DW}" style="color:${TEAL}">Dunnworks</a> here in Bordon.</p>
</div>
<div style="padding:16px 24px;background:${BG};color:#8A99A6;font-size:12px;line-height:1.55">You're getting this because you signed up at woolmer.info. <a href="${unsub}" style="color:#8A99A6">Unsubscribe from the monthly newsletter</a> &middot; <a href="${unsubAll}" style="color:#8A99A6">Stop all woolmer emails</a>.<br>Event details come from organisers and venues; please check with them before you travel.</div>
</div></div></body></html>`;
  return { subject, body, spotlightId: spot?.id ?? null, issue: ymd(L.y, L.m, 1).slice(0, 7), counts: { local: nLocal, away: away.length, fresh: fresh.length, news: news.length } };
}

async function sendBatch(key: string, emails: any[]) {
  const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(emails) });
  if (!r.ok) { console.error("Resend refused", r.status, await r.text()); return 0; }
  return emails.length;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const tok = url.searchParams.get("u");
  if (tok || req.method === "GET") {
    if (!tok) return new Response(page("woolmer", "<p>Link not valid.</p>"), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    return new Response(await unsubscribe(tok, url.searchParams.get("all") === "1"), { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  const { data: sec } = await db.from("wb_private").select("v").eq("k", "cron").maybeSingle();
  if (!sec?.v || req.headers.get("x-cron") !== sec.v) return new Response("no", { status: 401 });

  const test = url.searchParams.get("test") === "1", preview = url.searchParams.get("preview") === "1";
  const fd = url.searchParams.get("force_date");
  const now = fd && (test || preview) ? new Date(fd + "T10:33:00Z") : new Date();
  const L = londonParts(now);

  if (!test && !preview) {
    const in7 = londonParts(new Date(now.getTime() + 7 * 864e5));
    if (L.wd !== "Fri" || in7.m === L.m) return new Response("not the last Friday");
    if (L.h !== 10) return new Response("not 10am London");
    const issue = ymd(L.y, L.m, 1).slice(0, 7);
    const { data: done } = await db.from("wb_newsletter_log").select("id").eq("issue", issue).eq("test", false).limit(1);
    if (done?.length) return new Response("already sent");
  }

  const nl = await build(now);
  const placeholder = `${FN}?u=TEST`;
  if (preview) return new Response(nl.body("Hi,", placeholder, placeholder + "&all=1"), { headers: { "Content-Type": "text/html; charset=utf-8" } });

  const key = Deno.env.get("WB_RESEND_KEY");
  if (!key) return new Response("no key", { status: 500 });

  if (test) {
    const sent = await sendBatch(key, [{ from: FROM, to: [TEST_TO], reply_to: "hello@woolmer.info", subject: `[Test] ${nl.subject}`, html: nl.body("Hi,", placeholder, placeholder + "&all=1") }]);
    await db.from("wb_newsletter_log").insert({ issue: nl.issue, test: true, recipients: sent, subject: nl.subject, html: nl.body("Hi,", placeholder, placeholder + "&all=1") });
    return new Response(JSON.stringify({ test: true, sent, ...nl.counts, subject: nl.subject }));
  }

  const { data: subsR } = await db.from("wb_signups").select("email,name,unsub_token,created_at").eq("consent", true).eq("want_monthly", true).is("unsubscribed_at", null).order("created_at").limit(20000);
  const seen = new Set<string>();
  const subs = (subsR || []).filter((s) => s.email && s.unsub_token && !seen.has(s.email.toLowerCase()) && seen.add(s.email.toLowerCase()));
  const emails = subs.map((s) => {
    const u = `${FN}?u=${encodeURIComponent(s.unsub_token)}`;
    const hi = s.name ? `Hi ${esc(String(s.name).split(" ")[0])},` : "Hi,";
    return { from: FROM, to: [s.email], reply_to: "hello@woolmer.info", subject: nl.subject, html: nl.body(hi, u, u + "&all=1"), headers: { "List-Unsubscribe": `<${u}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
  });
  let sent = 0;
  for (let i = 0; i < emails.length; i += 100) { sent += await sendBatch(key, emails.slice(i, i + 100)); await new Promise((r) => setTimeout(r, 600)); }
  await db.from("wb_newsletter_log").insert({ issue: nl.issue, test: false, recipients: sent, failed: emails.length - sent, subject: nl.subject, spotlight_place_id: nl.spotlightId, html: nl.body("Hi,", placeholder, placeholder + "&all=1") });
  return new Response(JSON.stringify({ sent, failed: emails.length - sent, ...nl.counts }));
});
