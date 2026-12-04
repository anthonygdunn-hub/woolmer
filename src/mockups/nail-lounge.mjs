// Nail Lounge Bordon, 24 Chalet Hill. Concept site built from nailloungebordon.co.uk (Dec 2026).
// Wordmark, photos, treatments, prices, hours and contact details are all from their own site.
// Brand from their site: warm taupe buttons and bar (#C2A28C, #AD8E78, #8C715E), near-black (#1B1B1B), soft white (#F7F7F7);
// spaced capital wordmark (Montserrat style), Lato for text.

const IMG = (f, w = 1200) => `https://img1.wsimg.com/isteam/ip/5a727fe2-93dd-492b-b90a-75a4494501a6/${f}/:/rs=w:${w}`;
const PHONE = '07498 205568';
const TEL = 'tel:07498205568';
const EMAIL = 'info@nailloungebordon.co.uk';
const BOOK = 'https://nailloungebordon.co.uk/book-an-appointment';
const MENU = [["BIAB", [["BIAB Extra Endurance Full Set (No Gel Polish)", "45 mins", "35", false], ["BIAB Extra Endurance Full Set (With Gel Polish/French tips)", "45 mins", "40", false], ["BIAB Infills (With Gel Polish)", "45 mins", "35", false], ["BIAB Infills (No Gel Polish)", "45 mins", "30", false], ["BIAB Infills & Spa Pedicure (Gel Polish)", "1 hr 10 mins", "73", false], ["BIAB Infills & Toes (Gel Polish)", "1 hr", "60", false], ["BIAB Removal and New Set (No Gel Polish)", "1 hr", "40", false], ["BIAB Removal and New Set (With Gel Polish/French tips)", "1 hr", "45", false]]], ["Acrylics & overlays", [["Acrylic Full Set", "50 mins", "35", false], ["Acrylic Full Set + DESIGN", "50 mins", "40", true], ["Acrylic Full Set (LONG)", "50 mins", "42", false], ["Acrylic Full Set (Normal Colour)", "50 mins", "30", false], ["Acrylic Remove & New Set - Gel Polish", "50 mins", "43", false], ["Acrylic Infills + DESIGN", "50 mins", "30", false], ["Acrylic Infills + Gels", "50 mins", "30", false], ["Acrylic Infills (LONG)", "50 mins", "37", false], ["Acrylic Ombré Full Set", "50 mins", "40", false], ["Ombre Acrylic Remove + New Set", "1 hr", "48", false], ["Natural Nail Overlays", "50 mins", "33", false], ["Natural Nail Overlays Remove + New Set", "45 mins", "38", false]]], ["Hands", [["Gel Manicure", "45 mins", "28", false], ["Redo Gels on Hands", "45 mins", "28", false], ["Gels on Hands", "30 mins", "25", false], ["Regular Manicure", "30 mins", "23", false], ["Regular Polish on Hands", "30 mins", "18", false]]], ["Feet", [["Gel Spa Pedicure", "45 mins", "38", true], ["Redo Gels on Feet", "40 mins", "28", false], ["Gels on Feet", "30 mins", "25", false], ["Regular Polish on Feet", "30 mins", "18", false], ["Regular Spa Pedicure", "45 mins", "32", false], ["Acrylic Toe Nails Full Set (10x)", "45 mins", "35", false], ["Acrylic Big Toe (x2)", "20 mins", "12", false]]], ["Packages", [["Acrylic Full Set & Gel Spa Pedicure", "1 hr 20 mins", "73", false], ["Acrylic Infills & Gel Spa Pedicure", "1 hr 5 mins", "68", false], ["Acrylic Infills + Gel Toes", "1 hr", "55", false], ["Gel Manicure & Gel Spa Pedicure", "1 hr 5 mins", "65", true], ["Regular Manicure & Pedicure", "1 hr 10 mins", "55", false], ["Redo Gel Polish Hands & Feet", "55 mins", "56", false], ["Gel Polish on Hands & Feet", "1 hr", "50", false], ["Regular Polish on Hands & Feet", "40 mins", "35", false]]], ["Brows, lashes & waxing", [["Eyebrow Wax, Shape & Tint", "30 mins", "20", false], ["Eyebrow Wax, Shape & Trim", "15 mins", "9", false], ["Eyelash Tint", "30 mins", "17", false], ["Upper Lip Wax", "15 mins", "6", false], ["Eyebrow Tint", "30 mins", "11", false], ["Eyebrow & Eyelash Tint", "30 mins", "25", false], ["Chin Wax", "15 mins", "8", false]]], ["Removals & repairs", [["1x Nail Repair", "30 mins", "5", false], ["BIAB Removal", "15 mins", "13", false], ["Gel Removal", "15 mins", "11", false], ["Acrylic Nail Removal", "30 mins", "15", false]]]];
const GALLERY = ['F49A10A2-E63F-47B2-BFB8-76320E004A8E.jpeg', '522064C1-C5B8-4E3B-80F9-1F12F1B9C03F.jpeg', 'IMG_5243.jpeg', 'IMG_5437.jpeg', 'IMG_5859.jpeg', 'IMG_5853.jpeg', 'IMG_5690.jpeg', 'IMG_5444.jpeg'];
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

export default function nailLounge(p, { chrome: C, esc }) {
  const lat = p.lat || 51.1117, lng = p.lng || -0.861866;
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${(lng - 0.005).toFixed(4)},${(lat - 0.0025).toFixed(4)},${(lng + 0.005).toFixed(4)},${(lat + 0.0025).toFixed(4)}&amp;layer=mapnik&amp;marker=${lat.toFixed(5)},${lng.toFixed(5)}`;
  const tabs = MENU.map(([s]) => `<a href="#t-${slug(s)}">${esc(s)}</a>`).join('');
  const list = MENU.map(([s, items]) => `
    <section class="tsec" id="t-${slug(s)}"><h3>${esc(s)}</h3>
      ${items.map(([n, d, pr, from]) => `<div class="tr"><div><b>${esc(n)}</b><small>${esc(d)}</small></div><div class="tp"><span>${from ? 'from ' : ''}£${pr}</span><button type="button" class="pick" data-n="${esc(n)}" data-d="${esc(d)}" data-p="${pr}">Book</button></div></div>`).join('')}
    </section>`).join('');
  const days = [['Monday', '10am–6pm'], ['Tuesday', '10am–6pm'], ['Wednesday', '10am–6pm'], ['Thursday', '10am–6pm'], ['Friday', '10am–6pm'], ['Saturday', '10am–6pm'], ['Sunday', '10am–4pm, by appointment']];
  return `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nail Lounge Bordon (website concept by Dunnworks)</title>
<meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700&family=Lato:wght@300;400;700&family=Cormorant+Garamond:ital,wght@1,500&display=swap" rel="stylesheet">
<style>
:root{--a:#C2A28C;--a2:#AD8E78;--a-d:#8C715E;--ink:#1B1B1B;--ink2:#5E5E5E;--paper:#fff;--soft:#F7F3EF;--line:#ECE4DD}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:100px}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 Lato,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}a{color:inherit}
h1,h2,h3{font-family:Lato,sans-serif;font-weight:400;line-height:1.15;margin:0}
.wm{font:600 20px Montserrat,sans-serif;letter-spacing:.24em;text-transform:uppercase;text-decoration:none;white-space:nowrap}
.wrap{max-width:1160px;margin:0 auto;padding:0 22px}
.eyebrow{font:600 12px Montserrat,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:var(--a-d);margin:0 0 12px}
.serif{font-family:'Cormorant Garamond',serif;font-style:italic;color:var(--a-d)}
.btn{display:inline-flex;align-items:center;gap:10px;background:var(--a);color:var(--ink);text-decoration:none;font:700 13px Montserrat,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:15px 28px;border-radius:999px;border:0;cursor:pointer;transition:background .2s,transform .2s}
.btn:hover{background:var(--a2);transform:translateY(-2px)}.btn.line{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.75)}
${C.css}
.strip{background:var(--a);color:var(--ink);font-size:14px;text-align:center}.strip .wrap{padding-top:8px;padding-bottom:8px}
header.site{position:sticky;top:42px;z-index:40;background:rgba(27,27,27,.94);color:#fff;backdrop-filter:blur(8px)}
header.site .wrap{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:76px;gap:16px}
header.site nav{display:flex;gap:26px;font:500 12.5px Montserrat,sans-serif;letter-spacing:.12em;text-transform:uppercase}header.site nav a{text-decoration:none;opacity:.9}header.site nav a:hover{color:var(--a)}
header.site nav.r{justify-content:flex-end;align-items:center}
.bk{display:inline-flex;gap:8px;align-items:center;border:0;background:var(--a);color:var(--ink);border-radius:999px;padding:8px 16px;font:700 12px Montserrat,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}.bk span{background:var(--ink);color:#fff;border-radius:999px;min-width:20px;height:20px;display:inline-grid;place-items:center;font-size:11px}
.hero{position:relative;color:#fff;min-height:78vh;display:grid;align-items:end;background:#222 url('${IMG('thumbnail_5a1a19d6-aa31-45a0-8b92-8c7a1b1016ed.jpg', 1600)}') center/cover}
.hero::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,18,16,.25),rgba(20,18,16,.78))}
.hero .wrap{position:relative;padding:120px 22px 80px;text-align:center}
.hero h1{font-size:clamp(40px,6vw,76px);font-weight:300;letter-spacing:-.01em}.hero h1 .serif{color:#E9D6C7}
.hero p.lead{font-size:19px;max-width:44ch;margin:18px auto 30px;opacity:.92}.cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.ribbon{background:var(--soft);border-bottom:1px solid var(--line)}.ribbon .wrap{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 34px;padding-top:16px;padding-bottom:16px;font:600 12px Montserrat,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--a-d)}
.block{padding:90px 0}.block.alt{background:var(--soft)}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}.duo img{border-radius:4px;aspect-ratio:4/3;object-fit:cover;width:100%}
.duo h2{font-size:clamp(30px,3.6vw,44px);font-weight:300;margin-bottom:16px}.duo p{color:var(--ink2);margin:0 0 14px}
.feat{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:40px}
.card{background:#fff;border:1px solid var(--line);border-radius:6px;overflow:hidden}.card img{aspect-ratio:4/3;object-fit:cover;width:100%}.card div{padding:22px}.card h3{font-size:22px;margin-bottom:8px}.card p{color:var(--ink2);font-size:15px;margin:0 0 14px}
.card .pr{font:600 13px Montserrat,sans-serif;letter-spacing:.08em;color:var(--a-d)}
.head{text-align:center;max-width:640px;margin:0 auto 34px}.head h2{font-size:clamp(32px,4vw,50px);font-weight:300}.head p{color:var(--ink2)}
.tabs{position:sticky;top:118px;z-index:30;display:flex;gap:8px;overflow-x:auto;padding:12px 0;background:var(--paper);justify-content:center;flex-wrap:wrap}
.tabs a{white-space:nowrap;text-decoration:none;font:600 11.5px Montserrat,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:9px 16px;border-radius:999px;border:1px solid var(--line)}.tabs a:hover{background:var(--a);border-color:var(--a)}
.tlist{columns:2 440px;column-gap:40px;margin-top:20px}
.tsec{break-inside:avoid;margin-bottom:34px}.tsec h3{font:600 14px Montserrat,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--a-d);padding-bottom:10px;border-bottom:1px solid var(--a)}
.tr{display:flex;justify-content:space-between;gap:16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.tr b{display:block;font-weight:700;font-size:15.5px}.tr small{color:var(--ink2);font-size:13px}
.tp{display:flex;align-items:center;gap:12px;white-space:nowrap}.tp span{font-weight:700}
.pick{border:1px solid var(--a);background:#fff;color:var(--ink);border-radius:999px;padding:7px 14px;font:700 11px Montserrat,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}.pick:hover,.pick.on{background:var(--a)}
.gal{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.gal img{aspect-ratio:1;object-fit:cover;width:100%;border-radius:4px}
.quotes{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:30px}.q{background:#fff;border-radius:6px;padding:26px;border:1px solid var(--line)}.q p{font:500 italic 21px/1.4 'Cormorant Garamond',serif;margin:0 0 12px}.q span{font:600 11px Montserrat,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--a-d)}
.find{display:grid;grid-template-columns:1fr 1fr;gap:44px;align-items:start}.find .map{width:100%;height:360px;border:0;border-radius:6px}
.hours{width:100%;border-collapse:collapse;font-size:15px;margin:10px 0 18px}.hours td{padding:8px 0;border-bottom:1px solid var(--line)}.hours td+td{text-align:right}.hours tr.today{font-weight:700;color:var(--a-d)}
footer.f{background:var(--ink);color:#cfc6bf;padding:46px 0 130px;font-size:14px}footer.f .wrap{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;align-items:center}footer.f .wm{color:#fff;font-size:16px}
.mobile-bar{display:none}
.drawer{position:fixed;inset:0;z-index:200;display:none}.drawer.on{display:block}body.ordering .float,body.ordering .mobile-bar{display:none}
.drawer .scrim{position:absolute;inset:0;background:rgba(20,18,16,.5)}
.drawer .panel{position:absolute;right:0;top:0;bottom:0;width:min(440px,100%);background:#fff;display:flex;flex-direction:column;box-shadow:-20px 0 50px -20px rgba(0,0,0,.5)}
.dhead{display:flex;justify-content:space-between;align-items:center;padding:18px 22px;border-bottom:1px solid var(--line)}.dhead h3{font-size:22px}
.x{border:0;background:var(--soft);width:36px;height:36px;border-radius:50%;font-size:20px;cursor:pointer}
.demo{background:#FFF4D6;color:#5A4300;font-size:13px;padding:10px 22px;line-height:1.45}
.dbody{flex:1;overflow:auto;padding:16px 22px}.dfoot{padding:16px 22px 22px;border-top:1px solid var(--line)}
.line{display:flex;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px dashed var(--line)}.line small{display:block;color:var(--ink2)}.rm{border:0;background:none;color:var(--a-d);cursor:pointer;font-size:13px}
.days{display:flex;gap:8px;overflow-x:auto;padding:6px 0 10px}.day{flex:none;border:1px solid var(--line);background:#fff;border-radius:12px;padding:8px 10px;text-align:center;cursor:pointer;font-size:13px;min-width:62px}.day b{display:block;font-size:18px}.day[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.times{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.time{border:1px solid var(--line);background:#fff;border-radius:10px;padding:9px 4px;cursor:pointer;font-size:14px}.time[aria-pressed=true]{background:var(--a);border-color:var(--a);font-weight:700}
.sum{display:flex;justify-content:space-between;font-weight:700;font-size:18px;margin-bottom:10px}
.go{width:100%;justify-content:center}.go[disabled]{opacity:.45;cursor:not-allowed;transform:none}
.ticket{background:var(--soft);border-radius:10px;padding:16px;font:14px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap}
.tick{width:64px;height:64px;border-radius:50%;background:#2F7D4A;color:#fff;display:grid;place-items:center;font-size:32px;margin:10px auto}
.toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--ink);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:90;opacity:0;transition:opacity .2s;pointer-events:none}.toast.on{opacity:1}
@media (max-width:900px){header.site .wrap{grid-template-columns:auto 1fr}header.site nav.l{display:none}header.site nav.r a{display:none}header.site{top:0}.tabs{top:76px;justify-content:flex-start;flex-wrap:nowrap}
.duo,.find{grid-template-columns:1fr}.feat,.quotes{grid-template-columns:1fr}.gal{grid-template-columns:repeat(2,1fr)}.block{padding:60px 0}.wm{font-size:15px;letter-spacing:.18em}
.mobile-bar{display:flex;position:fixed;left:14px;right:14px;bottom:14px;z-index:55}.mobile-bar .btn{flex:1;justify-content:center}.float{bottom:84px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style>
</head><body>
${C.bar}
<div class="strip"><div class="wrap">Monday to Saturday 10am–6pm · Sunday 10am–4pm by appointment · Same-day appointments available</div></div>
<header class="site"><div class="wrap">
  <nav class="l"><a href="#top">Home</a><a href="#treatments">Treatments</a></nav>
  <a class="wm" href="#top">Nail Lounge Bordon</a>
  <nav class="r"><a href="#about">About us</a><a href="#find">Contact</a><button type="button" class="bk" id="bkOpen">Booking <span id="bkCount">0</span></button></nav>
</div></header>

<main id="top">
<section class="hero"><div class="wrap">
  <p class="eyebrow" style="color:#E9D6C7">Nails &amp; beauty · 24 Chalet Hill, Bordon</p>
  <h1>Look good, <span class="serif">feel great.</span></h1>
  <p class="lead">A friendly, independent, family-run salon with over 20 years' experience. BIAB, acrylics, gels, spa pedicures, brows and lashes, with same-day appointments.</p>
  <div class="cta"><a class="btn" href="#treatments">Book a treatment</a><a class="btn line" href="${TEL}">Call ${PHONE}</a></div>
</div></section>
<div class="ribbon"><div class="wrap"><span>Same-day appointments</span><span>Walk-ins welcome</span><span>Off-street parking</span><span>Family-run, 20+ years</span></div></div>

<section class="block" id="about"><div class="wrap duo">
  <div><p class="eyebrow">Welcome</p><h2>Your <span class="serif">little lounge</span> on Chalet Hill</h2>
    <p>Whether you need a full day of pampering or just a relaxing pick-me-up, you'll find it here. Choose from a multitude of colours and treatments to match your style.</p>
    <p>Our nail technicians are passionate about their craft, with years of experience and ongoing training. We go above and beyond safety and sanitation rules, so you leave relaxed, refreshed and 100% happy.</p>
    <a class="btn" href="#treatments" style="margin-top:8px">See treatments &amp; prices</a></div>
  <img src="${IMG('thumbnail_5a1a19d6-aa31-45a0-8b92-8c7a1b1016ed.jpg', 1000)}" alt="Inside Nail Lounge Bordon" loading="lazy">
</div></section>

<section class="block alt"><div class="wrap">
  <div class="head"><p class="eyebrow">Signature treatments</p><h2>Most <span class="serif">loved</span></h2></div>
  <div class="feat">
    <article class="card"><img src="${IMG('2c8f51eb-e413-48db-9af1-a737fc366475-030ab22.jpeg', 800)}" alt="BIAB nails" loading="lazy"><div><h3>BIAB nails</h3><p>High-shine builder gel with a non-chip, long-lasting formula that keeps natural nails strong and helps them grow. Lasts up to 4 weeks.</p><span class="pr">From £30 · 45 mins</span></div></article>
    <article class="card"><img src="${IMG('IMG_5437.jpeg', 800)}" alt="Gel spa pedicure" loading="lazy"><div><h3>Hot stone &amp; steam pedicure</h3><p>Cuticle tidy, trim and shape, a mint collagen foot scrub and callus removal, then a hot stone oil massage and gentle steam to melt away tension.</p><span class="pr">Gel spa pedicure from £38</span></div></article>
    <article class="card"><img src="${IMG('treatment%20room.jpg', 800)}" alt="The beauty treatment room" loading="lazy"><div><h3>The beauty room</h3><p>Our newly opened treatment room for brows, lashes and waxing. Designed for your comfort, the perfect space to pamper yourself.</p><span class="pr">Brow wax &amp; shape from £9</span></div></article>
  </div>
</div></section>

<section class="block" id="treatments"><div class="wrap">
  <div class="head"><p class="eyebrow">Treatments &amp; prices</p><h2>Pick your <span class="serif">treatment</span></h2><p>Tap Book on anything you'd like, then choose a day and time. Arrive 5 to 10 minutes early if you need gels or acrylics soaking off.</p></div>
  <nav class="tabs" aria-label="Treatment types">${tabs}</nav>
  <div class="tlist">${list}</div>
</div></section>

<section class="block alt"><div class="wrap">
  <div class="head"><p class="eyebrow">Recent work</p><h2>Fresh from <span class="serif">the salon</span></h2></div>
  <div class="gal">${GALLERY.map((g) => `<img src="${IMG(g, 600)}" alt="Nails by Nail Lounge Bordon" loading="lazy">`).join('')}</div>
  <div class="quotes">
    <div class="q"><p>"My nails always last me 3–4 weeks, no chipping! Amazing service!"</p><span>Client review</span></div>
    <div class="q"><p>"Staff are friendly and professional, always able to fit me in!"</p><span>Tracy</span></div>
    <div class="q"><p>"Having just moved into the area, found this little gem."</p><span>Client review</span></div>
  </div>
</div></section>

<section class="block" id="find"><div class="wrap find">
  <div><p class="eyebrow">Visit us</p><h2 style="font-size:clamp(30px,4vw,44px);font-weight:300;margin-bottom:14px">24 Chalet Hill, <span class="serif">Bordon</span></h2>
    <p>24 Chalet Hill, Whitehill, Bordon GU35 0TQ, with plenty of off-street parking.</p>
    <table class="hours" id="hours">${days.map(([d, h], i) => `<tr data-d="${(i + 1) % 7}"><td>${d}</td><td>${h}</td></tr>`).join('')}</table>
    <p>📞 <a href="${TEL}">${PHONE}</a> · ✉️ <a href="mailto:${EMAIL}">${EMAIL}</a></p>
    <p style="color:var(--ink2);font-size:14px">Can't make it? Please call so we can give your slot to someone else.</p></div>
  <iframe class="map" title="Map of Nail Lounge Bordon" loading="lazy" src="${map}"></iframe>
</div></section>
</main>

<footer class="f"><div class="wrap"><span class="wm">Nail Lounge Bordon</span><span>© ${new Date().getFullYear()} Nail Lounge Bordon · 24 Chalet Hill, Bordon</span><span>Concept website by <a href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=mockup" style="color:#fff">Dunnworks</a> · Not the official Nail Lounge site</span></div></footer>

<div class="mobile-bar" id="mBar"><a class="btn" href="#treatments">Book a treatment</a></div>
<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="dTitle"><div class="scrim" data-close></div><div class="panel">
  <div class="dhead"><h3 id="dTitle">Your booking</h3><button type="button" class="x" data-close aria-label="Close">×</button></div>
  <div class="demo"><b>Demo booking.</b> This shows how online booking would work on Nail Lounge's own site. Nothing is booked and nothing is sent. To book for real, call ${PHONE} or use their booking page.</div>
  <div class="dbody" id="dBody"></div><div class="dfoot" id="dFoot"></div>
</div></div>
<div class="toast" id="toast"></div>
${C.float}
<script>(function(){try{var t=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short'}).format(new Date());var d={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[t];var r=document.querySelector('#hours tr[data-d="'+d+'"]');if(r)r.classList.add('today')}catch(e){}})();</script>
<script>(function(){
  var B=[],day=null,time=null,step='pick',$=function(i){return document.getElementById(i)};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},1600)}
  function total(){return B.reduce(function(t,l){return t+(+l.p)},0)}
  function sync(){$('bkCount').textContent=B.length;var m=$('mBar');m.innerHTML=B.length?'<button type="button" class="btn go" id="mBk">Choose a time · '+B.length+' treatment'+(B.length>1?'s':'')+'</button>':'<a class="btn" href="#treatments">Book a treatment</a>';if($('mBk'))$('mBk').onclick=open;if($('drawer').classList.contains('on'))render()}
  document.querySelectorAll('.pick').forEach(function(b){b.onclick=function(){if(B.some(function(x){return x.n===b.dataset.n})){open();return}B.push({n:b.dataset.n,d:b.dataset.d,p:b.dataset.p});b.classList.add('on');b.textContent='Added';toast(b.dataset.n+' added');sync();if(B.length===1)open()}});
  function open(){step='pick';render();$('drawer').classList.add('on');document.body.style.overflow='hidden';document.body.classList.add('ordering')}
  function close(){$('drawer').classList.remove('on');document.body.style.overflow='';document.body.classList.remove('ordering')}
  $('bkOpen').onclick=open;document.querySelectorAll('[data-close]').forEach(function(e){e.onclick=close});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  function dayList(){var o=[],n=new Date();for(var i=0;i<14;i++){var d=new Date(n.getFullYear(),n.getMonth(),n.getDate()+i);o.push(d)}return o}
  function timesFor(d){var end=d.getDay()===0?16:18,s=[];for(var h=10;h<end;h++){s.push(h+':00');s.push(h+':30')}return s.slice(0,-1)}
  function render(){var body=$('dBody'),foot=$('dFoot');
    if(step==='pick'){
      if(!B.length){body.innerHTML='<p style="text-align:center;opacity:.7;padding:30px 0">Tap Book on a treatment to start.</p>';foot.innerHTML='<button class="btn go" data-close type="button">See treatments</button>';foot.querySelector('[data-close]').onclick=close;return}
      var ds=dayList();if(!day)day=ds[0];
      body.innerHTML=B.map(function(l,i){return '<div class="line"><div><b>'+esc(l.n)+'</b><small>'+esc(l.d)+' · £'+l.p+'</small></div><button class="rm" type="button" data-i="'+i+'">Remove</button></div>'}).join('')+
        '<p class="eyebrow" style="margin-top:18px">Choose a day</p><div class="days">'+ds.map(function(d,i){return '<button type="button" class="day" data-i="'+i+'" aria-pressed="'+(d.toDateString()===day.toDateString())+'">'+d.toLocaleDateString('en-GB',{weekday:'short'})+'<b>'+d.getDate()+'</b>'+d.toLocaleDateString('en-GB',{month:'short'})+'</button>'}).join('')+'</div>'+
        '<p class="eyebrow" style="margin-top:10px">Choose a time</p><div class="times">'+timesFor(day).map(function(t){return '<button type="button" class="time" aria-pressed="'+(t===time)+'">'+t+'</button>'}).join('')+'</div>';
      body.querySelectorAll('.rm').forEach(function(b){b.onclick=function(){var n=B[+b.dataset.i].n;B.splice(+b.dataset.i,1);document.querySelectorAll('.pick').forEach(function(p){if(p.dataset.n===n){p.classList.remove('on');p.textContent='Book'}});sync();render()}});
      body.querySelectorAll('.day').forEach(function(b){b.onclick=function(){day=ds[+b.dataset.i];time=null;render()}});
      body.querySelectorAll('.time').forEach(function(b){b.onclick=function(){time=b.textContent;render()}});
      foot.innerHTML='<div class="sum"><span>Estimated total</span><span>£'+total()+'</span></div><button class="btn go" type="button" id="conf"'+(time?'':' disabled')+'>'+(time?'Confirm '+day.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+' at '+time:'Pick a time')+'</button><p style="font-size:12px;color:var(--ink2);margin:10px 0 0">Pay in the salon. No deposit taken in this demo.</p>';
      if(time)$('conf').onclick=function(){step='done';render()};
    } else {
      var when=day.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+' at '+time;
      body.innerHTML='<div class="tick">✓</div><h3 style="text-align:center;font-size:24px">See you soon!</h3><p style="text-align:center;color:var(--ink2);margin:6px 0 18px">In the real version you&#39;d get a confirmation text and a reminder the day before, and the salon&#39;s diary would update straight away.</p><p class="eyebrow">What the salon sees</p><div class="ticket">NAIL LOUNGE · NEW BOOKING\\n'+when+'\\n------------------------------\\n'+B.map(function(l){return esc(l.n)+'\\n  '+esc(l.d)+'  £'+l.p}).join('\\n')+'\\n------------------------------\\nESTIMATE  £'+total()+'</div>';
      foot.innerHTML='<button class="btn go" type="button" id="again">Done</button>';$('again').onclick=function(){B=[];day=null;time=null;document.querySelectorAll('.pick').forEach(function(p){p.classList.remove('on');p.textContent='Book'});sync();close()};
    }}
})();</script>
${C.script}
</body></html>`;
}
