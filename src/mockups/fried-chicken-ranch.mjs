// Fried Chicken Ranch, 7 High Street, Bordon GU35 0AY. Concept site, red / black / mustard.
// They have no website of their own. Dishes are the ones customers mention in public reviews.
// No phone, prices or hours are shown, because none could be checked against a source they run.

const DISHES = [
  ['Southern fried chicken', 'Crispy, seasoned and fried fresh. By the piece, in boxes or as a bucket for the table', '🍗'],
  ['Southern fried wraps', 'Fresh wraps with crispy fillet. The meal comes with chips and a can', '🌯'],
  ['Chicken burgers', 'Fillet burgers, original or spicy, in a toasted bun', '🍔'],
  ['Ribs', 'Sticky ribs for when chicken alone won’t do', '🍖'],
  ['Chips & sides', 'Proper chips, plus the extras that make the meal', '🍟'],
  ['Kids’ meals', 'Smaller portions for smaller appetites', '🧒'],
];

export default function friedChickenRanch(p, { chrome: C, esc }) {
  const map = p.lat ? `https://www.openstreetmap.org/export/embed.html?bbox=${(+p.lng - 0.005).toFixed(4)},${(+p.lat - 0.0025).toFixed(4)},${(+p.lng + 0.005).toFixed(4)},${(+p.lat + 0.0025).toFixed(4)}&amp;layer=mapnik&amp;marker=${(+p.lat).toFixed(5)},${(+p.lng).toFixed(5)}` : '';
  const dir = p.lat ? `https://www.google.com/maps/dir/?api=1&destination=${(+p.lat).toFixed(6)},${(+p.lng).toFixed(6)}` : '#find';
  const tiles = DISHES.map(([n, d, e]) => `<article class="dish"><span class="em" aria-hidden="true">${e}</span><h3>${esc(n)}</h3><p>${esc(d)}</p></article>`).join('');

  return `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fried Chicken Ranch, Bordon (website concept by Dunnworks)</title>
<meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
<style>
:root{--a:#D7261E;--a-d:#A91A14;--m:#F2B32A;--ink:#141414;--ink2:#555;--paper:#FFF8EC;--line:#EADFC8}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:90px}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.6 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}h1,h2,h3{font-family:'Bebas Neue',Inter,sans-serif;font-weight:400;letter-spacing:.02em;line-height:.95;margin:0}
.wrap{max-width:1140px;margin:0 auto;padding:0 22px}
.eyebrow{font:800 12px Inter,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--a);margin:0 0 10px}
.btn{display:inline-flex;align-items:center;gap:10px;background:var(--a);color:#fff;text-decoration:none;font-weight:800;padding:14px 26px;border-radius:6px;border:0;transition:transform .2s,background .2s}
.btn:hover{background:var(--a-d);transform:translateY(-2px)}.btn.m{background:var(--m);color:var(--ink)}
${C.css}
header.site{position:sticky;top:42px;z-index:40;background:var(--ink);color:#fff;border-bottom:4px solid var(--m)}
header.site .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:16px}
.brand{display:flex;align-items:center;gap:12px;text-decoration:none}.brand .b{width:42px;height:42px;border-radius:50%;background:var(--a);display:grid;place-items:center;font-size:22px;box-shadow:0 0 0 3px var(--m)}
.brand span{font:400 28px 'Bebas Neue',sans-serif;letter-spacing:.04em}.brand em{color:var(--m);font-style:normal}
nav.main{display:flex;gap:22px;font-weight:600;font-size:15px}nav.main a{text-decoration:none;opacity:.85}nav.main a:hover{opacity:1;color:var(--m)}
@media(max-width:700px){nav.main{display:none}}
.hero{background:radial-gradient(circle at 80% 30%,rgba(242,179,42,.25),transparent 45%),linear-gradient(135deg,#1b1b1b,#2a0d0b);color:#fff;padding:84px 0 92px;position:relative;overflow:hidden}
.hero:after{content:'';position:absolute;inset:auto 0 0 0;height:18px;background:repeating-linear-gradient(90deg,var(--a) 0 36px,#fff 36px 72px)}
.hero .wrap{display:grid;grid-template-columns:1.25fr .75fr;gap:40px;align-items:center}
@media(max-width:820px){.hero .wrap{grid-template-columns:1fr}}
.hero h1{font-size:clamp(56px,9vw,112px)}.hero h1 em{color:var(--m);font-style:normal;display:block}
.hero .lead{font-size:19px;max-width:560px;opacity:.9;margin:18px 0 28px}
.cta{display:flex;gap:12px;flex-wrap:wrap}
.badge{justify-self:center;width:min(320px,80vw);aspect-ratio:1;border-radius:50%;background:var(--a);display:grid;place-items:center;text-align:center;box-shadow:0 0 0 10px var(--m),0 0 0 22px rgba(255,255,255,.08);transform:rotate(-6deg)}
.badge div{font:400 44px/0.95 'Bebas Neue',sans-serif}.badge small{display:block;font:800 12px Inter;letter-spacing:.2em;margin-top:10px;color:var(--m)}.badge .big{font-size:96px;display:block}
.ribbon{background:var(--m);color:var(--ink);font-weight:800}.ribbon .wrap{display:flex;gap:28px;flex-wrap:wrap;justify-content:center;padding:14px 22px;font-size:15px}
.block{padding:76px 0}.block.dark{background:var(--ink);color:#fff}
.head{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:30px}.head h2{font-size:clamp(44px,6vw,68px)}.head p{max-width:460px;color:var(--ink2);margin:0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}
.dish{background:#fff;border:2px solid var(--ink);border-radius:10px;padding:24px;box-shadow:6px 6px 0 var(--a);transition:transform .2s,box-shadow .2s}
.dish:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 var(--a)}
.dish .em{font-size:40px}.dish h3{font-size:32px;margin:8px 0 6px}.dish p{margin:0;color:var(--ink2);font-size:15px}
.note{margin-top:28px;border:2px dashed var(--a);border-radius:10px;padding:18px 22px;background:#fff;display:flex;gap:14px;align-items:flex-start}
.quote{max-width:820px;margin:0 auto;text-align:center}.quote p{font:400 clamp(30px,4vw,44px)/1.1 'Bebas Neue',sans-serif;letter-spacing:.02em}.quote span{color:var(--m);font-weight:800}
.pitch{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px;margin-top:10px}
.pitch div{background:rgba(255,255,255,.06);border-left:5px solid var(--m);padding:18px 20px;border-radius:6px}.pitch b{display:block;font-size:17px;margin-bottom:4px;color:var(--m)}
.find{display:grid;grid-template-columns:1fr 1.2fr;gap:36px;align-items:center}@media(max-width:820px){.find{grid-template-columns:1fr}}
.find h2{font-size:clamp(44px,6vw,64px);margin-bottom:14px}.map{width:100%;height:340px;border:3px solid var(--ink);border-radius:10px}
footer.f{background:#0c0c0c;color:#bbb;font-size:14px;padding:30px 0}footer.f .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
</style></head>
<body>
${C.bar}
<header class="site"><div class="wrap">
  <a class="brand" href="#top"><span class="b" aria-hidden="true">🍗</span><span>Fried Chicken <em>Ranch</em></span></a>
  <nav class="main"><a href="#menu">Menu</a><a href="#about">About</a><a href="#find">Find us</a></nav>
</div></header>

<main id="top">
<section class="hero"><div class="wrap">
  <div>
    <p class="eyebrow" style="color:var(--m)">7 High Street · Bordon</p>
    <h1>Southern fried<em>done properly.</em></h1>
    <p class="lead">Crispy fried chicken, fresh wraps, burgers and ribs on Bordon High Street. Takeaway and delivery, and a favourite stop on the way home from the coast.</p>
    <div class="cta"><a class="btn" href="#menu">See the menu</a><a class="btn m" href="${dir}" rel="noopener">Get directions</a></div>
  </div>
  <div class="badge"><div><span class="big">🍗</span>Fried fresh<small>BORDON HIGH STREET</small></div></div>
</div></section>

<div class="ribbon"><div class="wrap"><span>🔥 Fried to order</span><span>🥡 Takeaway</span><span>🛵 Delivery</span><span>📍 7 High Street, GU35 0AY</span></div></div>

<section class="block" id="menu"><div class="wrap">
  <div class="head"><div><p class="eyebrow">What’s cooking</p><h2>The menu</h2></div><p>The dishes Bordon keeps coming back for.</p></div>
  <div class="grid">${tiles}</div>
  <div class="note"><span style="font-size:24px">🧾</span><div><b>This is where your full menu goes.</b> On the real site, every item would have its price, meal deals would sit at the top, and customers could order and pay ahead. It’s quick for you to update yourself.</div></div>
</div></section>

<section class="block dark" id="about"><div class="wrap">
  <div class="quote"><p>“The wraps are always fresh, the chips are <span>incredible</span>”</p><p style="font:600 15px Inter;opacity:.7;letter-spacing:0">A regular customer, from public Google reviews</p></div>
</div></section>

<section class="block" id="find"><div class="wrap find">
  <div><p class="eyebrow">Find us</p><h2>Come and collect</h2>
    <p>📍 7 High Street, Bordon GU35 0AY</p>
    <p><a class="btn" href="${dir}" rel="noopener">Get directions</a></p>
    <p style="color:var(--ink2);font-size:15px">Your opening hours would sit here, with a live “open now” badge.</p></div>
  ${map ? `<iframe class="map" title="Map of Fried Chicken Ranch" loading="lazy" src="${map}"></iframe>` : ''}
</div></section>

<section class="block dark"><div class="wrap">
  <p class="eyebrow" style="color:var(--m)">Why a site of your own</p>
  <h2 style="font-size:clamp(40px,5vw,60px);margin-bottom:12px">Right now, Google sends people elsewhere</h2>
  <p style="max-width:720px;opacity:.85">Search for Fried Chicken Ranch and you’ll find directory pages, including an auto-generated one at southern-chicken-bordon.edan.io with reviews you didn’t write and no menu. A proper site puts you back in charge of what people see.</p>
  <div class="pitch">
    <div><b>Your menu and prices</b>Up to date, and easy for you to change</div>
    <div><b>Order ahead</b>Customers pay online, so there are fewer missed calls at the rush</div>
    <div><b>Found on Google</b>Your own page ranks for “fried chicken Bordon”</div>
    <div><b>Your name, your look</b>Red, black and mustard, made to match the shop</div>
  </div>
</div></section>
</main>

<footer class="f"><div class="wrap"><span>© ${new Date().getFullYear()} Fried Chicken Ranch · 7 High Street, Bordon</span><span>Concept website by <a href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=mockup" style="color:#fff">Dunnworks</a> · Not an official Fried Chicken Ranch site</span></div></footer>
${C.float}
${C.script}
</body></html>`;
}
