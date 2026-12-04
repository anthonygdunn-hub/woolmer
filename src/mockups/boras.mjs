// Bora's Fish & Chips, 96 Chalet Hill, Bordon. Concept site in the style of the New Town preview.
// Logo, photos, menu, prices and hours are all from borasfishandchips.co.uk and their ordering app (Dec 2026).
// Brand: sky blue logo and links (#4A90E2), charcoal (#252525), white; Raleway headings, Open Sans body.

const IMG = (f) => `https://borasfishandchips.co.uk/img/${f}`;
const PHONE = '01420 480038';
const TEL = 'tel:01420480038';
const ORDER = 'https://orders.borasfishandchips.co.uk/app/menu';

const DEALS = [
  { n: 'Meal Deal for 2', p: '27.99', d: '2 regular cod fillets, regular chips, onion rings and curry sauce', big: true },
  { n: 'Meal Deal for 4', p: '39.99', d: '2 regular cod fillets, regular and large chips, jumbo sausage, jumbo battered sausage, king prawns, calamari and 2 cans', big: true },
  { n: 'Codbites Meal', p: '8.50' }, { n: 'Chicken Fillet Burger Meal', p: '8.50' }, { n: 'Quarter Pounder Meal', p: '8.50' },
  { n: 'Half Pounder Meal', p: '9.50' }, { n: 'Chicken Nugget Meal', p: '8.50' }, { n: 'Pukka Pie Meal', p: '7.50' },
  { n: 'Jumbo Sausage Meal', p: '6.00' }, { n: 'Jumbo Battered Sausage Meal', p: '6.20' },
];
const MENU = [
  ['Fish', 'fish_1207479052.jpg', [
    ['Cod Fillet', 'With tartare sauce and a wedge of lemon', [['Regular', '8.00'], ['Large', '9.50']]],
    ['Cod Fillet & Chips', 'With tartare sauce and a wedge of lemon', [['Regular', '11.50'], ['Large', '12.50']]],
    ['Haddock Fillet', 'Large haddock with tartare sauce and lemon', [['', '9.50']]],
    ['Plaice Fillet', 'With tartare sauce and a wedge of lemon', [['', '8.00']]],
    ['5 Chunky Codbites', 'Skinless and boneless, with tartare sauce and lemon', [['', '7.00']]],
    ['10 Scampi', 'Wholetail scampi with tartare sauce and lemon', [['', '7.00']]],
  ]],
  ['Chips', 'fish_1137390596.jpg', [
    ['Chips', 'Fresh British potatoes, cut daily', [['Regular', '3.70'], ['Large', '4.70'], ['Large cheesy', '5.70']]],
  ]],
  ['Burgers', 'burger_1040760661.jpg', [
    ['Quarter Pounder', '100% British beef', [['Plain', '4.50'], ['Cheese', '4.80']]],
    ['Half Pounder', '100% British beef, 8oz', [['Plain', '5.90'], ['Cheese', '6.40']]],
    ['Chicken Fillet Burger', '3 tender inner fillets in crispy crumb', [['Plain', '5.90'], ['Cheese', '6.20']]],
    ['Cod Fillet Burger', 'Flaky cod in golden batter', [['Plain', '5.90'], ['Cheese', '6.20']]],
  ]],
  ['Chicken & wraps', 'chicken_161383256.jpg', [
    ['Chicken Strips', '5 chunky tender inner fillets in crispy crumb', [['', '5.90']]],
    ['Quarter Chicken Breast', 'Premium chicken breast quarter', [['', '5.90']]],
    ['8 Chicken Nuggets', '', [['', '5.20']]],
    ['Chicken Fillet Wrap', '3 chunky fillets in a tortilla wrap', [['Plain', '6.00'], ['Cheese', '6.90']]],
    ['Chips Wrap', 'Fresh chips in a tortilla wrap', [['Plain', '3.90'], ['Cheese', '4.90']]],
  ]],
  ['Sausages & pies', 'fish_1500502025.jpg', [
    ['Jumbo Sausage', 'Premium 70% pork', [['', '2.40']]],
    ['Jumbo Battered Sausage', 'Premium 70% pork', [['', '2.60']]],
    ['Jumbo Saveloy', 'Premium pork and chicken', [['', '2.40']]],
    ['Pukka Pie', 'Steak & kidney, chicken & mushroom or beef & onion', [['', '4.20']]],
  ]],
  ['Kids meals', 'fish_1045886686.jpg', [
    ['Kids Meal', 'Burger, fish fingers, codbites, sausage or nuggets, with chips and a carton of juice', [['', '5.50']]],
    ['Kids Beef Burger', '', [['', '3.00']]],
  ]],
  ['Sides & extras', 'fish_99698441.jpg', [
    ['Curry Sauce', '', [['', '2.20']]], ['Mushy Peas', '', [['', '2.20']]], ['Gravy', '', [['', '2.20']]], ['Baked Beans', '', [['', '2.20']]],
    ['10 Onion Rings', '', [['', '4.20']]], ['Fish Cakes', '', [['', '2.20']]], ['2 Pineapple Fritters', '', [['', '2.80']]], ['Cod Roe', '', [['', '2.90']]],
    ['5 King Panko Prawns', '', [['', '6.80']]], ['5 Calamari Rings', '', [['', '6.80']]], ['8 Salt & Pepper Squid', '', [['', '6.80']]],
    ['Buttered Roll', '', [['', '1.00']]], ['Pickled Gherkin, Onion or Egg', '', [['', '0.90']]],
  ]],
  ['Drinks', 'burger_1146199442.jpg', [
    ['Can (330ml)', 'Coke, Diet Coke, Rio, Fanta or Pepsi Max', [['', '1.60']]],
    ['Bottle (500ml)', 'Coke or Diet Coke', [['', '2.00']]],
  ]],
];

const money = (p) => '£' + p;
const optBtn = (name, label, price) => `<button type="button" class="add" data-n="${name}" data-s="${label || 'Each'}" data-p="${price}">+ ${label ? label + ' ' : 'Add '}${money(price)}</button>`;

export default function boras(p, { chrome: C, esc }) {
  const map = p.lat ? `https://www.openstreetmap.org/export/embed.html?bbox=${(+p.lng - 0.005).toFixed(4)},${(+p.lat - 0.0025).toFixed(4)},${(+p.lng + 0.005).toFixed(4)},${(+p.lat + 0.0025).toFixed(4)}&amp;layer=mapnik&amp;marker=${(+p.lat).toFixed(5)},${(+p.lng).toFixed(5)}` : '';
  const deals = DEALS.map((d) => `<article class="deal${d.big ? ' big' : ''}"><div><h3>${esc(d.n)}</h3><p>${esc(d.d || 'With chips and a can of drink')}</p></div><div class="dl"><b>${money(d.p)}</b>${optBtn(esc(d.n), '', d.p).replace('+ Add ', '+ Add')}</div></article>`).join('');
  const tabs = MENU.map(([s]) => `<a href="#m-${s.toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(s)}</a>`).join('');
  const menu = MENU.map(([s, img, items]) => `
    <section class="msec" id="m-${s.toLowerCase().replace(/[^a-z]+/g, '-')}">
      <div class="mban" style="background-image:linear-gradient(90deg,rgba(20,24,30,.82),rgba(20,24,30,.25)),url('${IMG(img)}')"><h3>${esc(s)}</h3></div>
      ${items.map(([n, d, opts]) => `<div class="row"><div class="rt"><b>${esc(n)}</b>${d ? `<small>${esc(d)}</small>` : ''}</div><div class="ro">${opts.map(([l, pr]) => optBtn(esc(n), l, pr)).join('')}</div></div>`).join('')}
    </section>`).join('');
  const days = [['Monday', 'Closed'], ['Tuesday', '11:45am–2pm · 4:30–9pm'], ['Wednesday', '11:45am–2pm · 4:30–9pm'], ['Thursday', '11:45am–2pm · 4:30–9pm'], ['Friday', '11:45am–2pm · 4:30–9pm'], ['Saturday', '11:45am–2pm · 4:30–9pm'], ['Sunday', '4:30–9pm']];

  return `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bora's Fish & Chips, Bordon (website concept by Dunnworks)</title>
<meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Raleway:wght@600;700;800&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>
:root{--a:#4A90E2;--a-d:#2F6FBF;--sky:#8EC1F0;--soft:#EAF3FC;--ink:#252525;--ink2:#555;--paper:#fff;--line:#E3E8EE;--navy:#1E2A38;--a2:#8EC1F0}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:120px}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.6 'Open Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}a{color:inherit}
h1,h2,h3{font-family:Raleway,'Open Sans',sans-serif;font-weight:800;line-height:1.1;margin:0;letter-spacing:-.01em}
.wrap{max-width:1160px;margin:0 auto;padding:0 22px}
.eyebrow{font:700 12px 'Open Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--a);margin:0 0 10px}
.btn{display:inline-flex;align-items:center;gap:10px;background:var(--a);color:#fff;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:999px;border:0;transition:transform .2s,background .2s}
.btn:hover{background:var(--a-d);transform:translateY(-2px)}.btn.line{background:transparent;box-shadow:inset 0 0 0 2px rgba(255,255,255,.7)}.btn svg{width:18px;height:18px}
${C.css}
.strip{background:var(--navy);color:#dfe8f2;font-size:14px}.strip .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:9px;padding-bottom:9px}
.strip a{color:#fff;font-weight:700;text-decoration:none}.status{display:inline-flex;align-items:center;gap:8px}.dot{width:9px;height:9px;border-radius:50%;background:#999}.dot.on{background:#3DCB76;box-shadow:0 0 0 4px rgba(61,203,118,.2)}
header.site{position:sticky;top:42px;z-index:40;background:rgba(255,255,255,.95);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
header.site .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;height:72px}
.logo img{height:44px;width:auto}
nav.main{display:flex;gap:22px;align-items:center;font-weight:600;font-size:15px}nav.main a{text-decoration:none}nav.main a:not(.btn):hover{color:var(--a)}
.hero{position:relative;color:#fff;background:#111 url('${IMG('fish_206517421.jpg')}') center/cover}
.hero::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(18,24,32,.9) 25%,rgba(18,24,32,.55) 60%,rgba(18,24,32,.25))}
.hero .wrap{position:relative;display:grid;grid-template-columns:1.15fr .85fr;gap:40px;align-items:center;padding:70px 22px 80px}
.hero .mark{width:210px;filter:drop-shadow(0 10px 24px rgba(0,0,0,.4));margin-bottom:10px}
.hero h1{font-size:clamp(38px,5.6vw,66px)}.hero h1 em{font-style:normal;color:var(--sky)}
.hero .lead{font-size:19px;opacity:.9;max-width:36ch;margin:18px 0 28px}.cta{display:flex;gap:12px;flex-wrap:wrap}
.hcard{background:#fff;color:var(--ink);border-radius:20px;padding:26px;box-shadow:0 30px 60px -30px rgba(0,0,0,.6)}
.hcard h2{font-size:24px;margin-bottom:6px}.now{display:flex;gap:8px;align-items:center;font-weight:700;margin:0 0 12px}
.hours{width:100%;border-collapse:collapse;font-size:14.5px}.hours td{padding:7px 0;border-bottom:1px solid var(--line)}.hours td+td{text-align:right}.hours tr.today{color:var(--a-d);font-weight:700}
.phone-big{display:block;margin-top:14px;background:var(--soft);border-radius:14px;padding:12px 16px;text-decoration:none}.phone-big span{display:block;font-size:13px;color:var(--ink2)}.phone-big b{font:800 24px Raleway,sans-serif;color:var(--a-d)}
.ribbon{background:var(--a);color:#fff}.ribbon .wrap{display:flex;flex-wrap:wrap;gap:10px 30px;justify-content:center;padding-top:14px;padding-bottom:14px;font-weight:600;font-size:15px}
.ribbon span{display:inline-flex;gap:8px;align-items:center}.ribbon svg{width:18px;height:18px}
.block{padding:84px 0}.block.alt{background:var(--soft)}
.head{display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap;margin-bottom:28px}.head h2{font-size:clamp(32px,4.4vw,48px)}.head>p{max-width:42ch;margin:0;color:var(--ink2)}
.deals{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.deal{background:#fff;border-radius:18px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;box-shadow:0 14px 30px -24px rgba(0,0,0,.5);border:1px solid var(--line)}
.deal.big{grid-column:span 2;background:linear-gradient(135deg,var(--navy),#2B3D52);color:#fff;border:0}.deal.big p{color:#cfdbe8}
.deal h3{font-size:20px;margin-bottom:6px}.deal p{margin:0;color:var(--ink2);font-size:14px}
.dl{display:flex;align-items:center;justify-content:space-between;gap:10px}.dl b{font:800 26px Raleway,sans-serif;color:var(--a)}.deal.big .dl b{color:var(--sky)}
.tabs{position:sticky;top:114px;z-index:30;display:flex;gap:8px;overflow-x:auto;padding:12px 0;background:var(--paper);margin-bottom:8px}
.tabs a{white-space:nowrap;text-decoration:none;font-weight:600;font-size:14px;padding:8px 16px;border-radius:999px;background:var(--soft)}.tabs a:hover{background:var(--a);color:#fff}
.menu{columns:2 460px;column-gap:28px}.msec{break-inside:avoid;margin-bottom:28px;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#fff}
.mban{background-size:cover;background-position:center;padding:30px 20px 18px;color:#fff}.mban h3{font-size:26px}
.row{display:flex;justify-content:space-between;gap:14px;align-items:center;padding:13px 18px;border-top:1px solid var(--line)}
.rt b{display:block;font-size:15.5px}.rt small{display:block;color:var(--ink2);font-size:13px;line-height:1.4}
.ro{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.ro .add,.dl .add{flex:none;padding:8px 14px;font-size:13px;white-space:nowrap}
.allergy{display:flex;gap:16px;align-items:flex-start;background:#FFF6E5;border-radius:16px;padding:18px 20px;margin-top:10px;color:#5b4300}.allergy b{display:block}
.find{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}.find .map{width:100%;height:340px;border:0;border-radius:18px}
.find p{margin:0 0 10px;font-size:17px}.find a{color:var(--a-d);font-weight:700}
footer.f{background:var(--navy);color:#cfdbe8;padding:46px 0 130px;font-size:14px}footer.f .wrap{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;align-items:center}
footer.f img{height:36px;background:#fff;border-radius:8px;padding:4px 8px}
.mobile-call{display:none}
/* online ordering (demo) */
.adds{display:flex;gap:8px;margin-top:14px}
.add{flex:1;border:0;border-radius:999px;padding:11px 10px;font:600 14px Inter,sans-serif;cursor:pointer;background:var(--soft);color:var(--ink);transition:background .2s,color .2s,transform .15s}
.add:hover{background:var(--a);color:#fff}.add:active{transform:scale(.97)}.add.done{background:#2F7D4A;color:#fff}
.bk-btn{display:inline-flex;align-items:center;gap:8px;border:0;background:var(--ink);color:#fff;border-radius:999px;padding:9px 16px;font:600 14px Inter,sans-serif;cursor:pointer}
.bk-btn svg{width:18px;height:18px}.bk-btn span{background:var(--a2);color:var(--ink);border-radius:999px;min-width:22px;height:22px;display:inline-grid;place-items:center;font-size:12px;font-weight:800}
.bk-btn.bump{animation:bump .35s}@keyframes bump{50%{transform:scale(1.08)}}
.drawer{position:fixed;inset:0;z-index:200;display:none}body.ordering .float,body.ordering .mobile-call{display:none}.drawer.on{display:block}
.drawer .scrim{position:absolute;inset:0;background:rgba(15,17,35,.5)}
.drawer .panel{position:absolute;right:0;top:0;bottom:0;width:min(440px,100%);background:var(--paper);display:flex;flex-direction:column;box-shadow:-20px 0 50px -20px rgba(0,0,0,.5);animation:slide .25s ease-out}
@keyframes slide{from{transform:translateX(40px);opacity:.4}}
.dhead{display:flex;justify-content:space-between;align-items:center;padding:18px 22px;border-bottom:1px solid color-mix(in srgb,var(--ink) 10%,transparent)}
.dhead h3{font-size:22px}.x{border:0;background:var(--soft);width:36px;height:36px;border-radius:50%;font-size:20px;cursor:pointer}
.demo{background:#FFF4D6;color:#5A4300;font-size:13px;padding:10px 22px;line-height:1.45}
.dbodyw{flex:1;overflow:auto;padding:16px 22px}
.line{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:12px 0;border-bottom:1px dashed color-mix(in srgb,var(--ink) 15%,transparent)}
.line b{font-size:15px}.line small{opacity:.65}.qty{display:flex;align-items:center;gap:8px}
.qty button{width:30px;height:30px;border-radius:50%;border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);background:#fff;font-size:16px;cursor:pointer}
.empty{text-align:center;opacity:.7;padding:40px 0}
.seg{display:grid;grid-template-columns:1fr 1fr;background:var(--soft);border-radius:999px;padding:4px;margin:16px 0}
.seg button{border:0;background:none;padding:10px;border-radius:999px;font:600 14px Inter,sans-serif;cursor:pointer;color:var(--ink)}.seg button[aria-pressed=true]{background:var(--ink);color:#fff}
.fld{display:grid;gap:6px;margin:12px 0;font-size:14px;font-weight:600}.fld input,.fld select,.fld textarea{font:15px Inter,sans-serif;padding:11px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);background:#fff}
.dfootw{padding:16px 22px 22px;border-top:1px solid color-mix(in srgb,var(--ink) 10%,transparent);background:#fff}
.sum{display:flex;justify-content:space-between;font-size:15px;margin:4px 0}.sum.t{font-weight:800;font-size:19px;margin-top:8px}
.go{width:100%;justify-content:center;border:0;cursor:pointer;font-size:16px;margin-top:12px}.go[disabled]{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}
.paybox{background:#fff;border-radius:16px;padding:18px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 10%,transparent);margin:14px 0}
.paybtn{width:100%;border:0;border-radius:12px;padding:14px;font:700 16px Inter,sans-serif;cursor:pointer;margin-top:10px}
.paybtn.ap{background:#000;color:#fff}.paybtn.card{background:var(--a);color:#fff}
.ticket{background:#fff;border-radius:16px;padding:18px;font:14px/1.5 ui-monospace,Menlo,monospace;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 12%,transparent);white-space:pre-wrap}
.tick{width:64px;height:64px;border-radius:50%;background:#2F7D4A;color:#fff;display:grid;place-items:center;font-size:32px;margin:10px auto}
.toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--ink);color:#fff;padding:10px 18px;border-radius:999px;font-weight:600;font-size:14px;z-index:90;opacity:0;transition:opacity .2s;pointer-events:none}.toast.on{opacity:1}
@media (max-width:900px){.open{display:none}}

.add{background:var(--soft);color:var(--a-d)}.add:hover{background:var(--a);color:#fff}
.bk-btn span{background:var(--sky)}
@media (max-width:900px){.hero .wrap,.find{grid-template-columns:1fr}.deals{grid-template-columns:1fr 1fr}.deal.big{grid-column:span 2}nav.main a:not(.bk-btn){display:none}header.site{top:0}.tabs{top:72px}
.row{flex-direction:column;align-items:flex-start}.ro{justify-content:flex-start}.block{padding:60px 0}.hero .mark{width:150px}
.mobile-call{display:flex;position:fixed;left:14px;right:14px;bottom:14px;z-index:55;justify-content:center}.float{bottom:84px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style>
</head><body>
${C.bar}
<div class="strip"><div class="wrap"><span class="status"><span class="dot" id="sdot"></span><span id="stext">Tue–Sat lunch &amp; evenings · Sun evenings</span></span><span>Order ahead and collect · <a href="${TEL}">${PHONE}</a></span></div></div>
<header class="site"><div class="wrap">
  <a class="logo" href="#top" aria-label="Bora's Fish and Chips, home"><img src="${IMG('logo_boras_bar.png')}" alt="Bora's Fish & Chips"></a>
  <nav class="main"><a href="#deals">Meal deals</a><a href="#menu">Menu</a><a href="#find">Find us</a>
  <button type="button" class="bk-btn" id="bkOpen" aria-label="Open basket"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span id="bkCount">0</span><b id="bkTotal">£0.00</b></button></nav>
</div></header>

<main id="top">
<section class="hero"><div class="wrap">
  <div>
    <img class="mark" src="${IMG('logo_boras.png')}" alt="Bora's Fish & Chips logo">
    <h1>Fish &amp; chips, <em>made when you order.</em></h1>
    <p class="lead">Cod, haddock and plaice in golden batter, flame-grilled burgers, fried chicken and Pukka Pies on Chalet Hill. Build your order below and pay ahead.</p>
    <div class="cta"><a class="btn" href="#menu">Start your order</a><a class="btn line" href="${TEL}">Call ${PHONE}</a></div>
  </div>
  <aside class="hcard" aria-labelledby="hrs">
    <h2 id="hrs">Opening hours</h2>
    <p class="now" id="now"><span class="dot"></span><span>Checking…</span></p>
    <table class="hours" id="hours">${days.map(([d, h], i) => `<tr data-d="${(i + 1) % 7}"><td>${d}</td><td>${h}</td></tr>`).join('')}</table>
    <a class="phone-big" href="${TEL}"><span>Phone orders welcome</span><b>${PHONE}</b></a>
  </aside>
</div></section>

<div class="ribbon"><div class="wrap">
  <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2c3 4 6 6.5 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4.5 3-6 0 2 1 3 2 3 0-3-1-5 1-8z"/></svg>Made to order</span>
  <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>Apple Pay &amp; Google Pay</span>
  <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Ready in 10–25 mins</span>
  <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>96 Chalet Hill, Bordon</span>
</div></div>

<section class="block alt" id="deals"><div class="wrap">
  <div class="head"><div><p class="eyebrow">Sorted for the table</p><h2>Meal deals</h2></div><p>Every meal deal comes with chips and a can, and the sharers feed the whole family for less.</p></div>
  <div class="deals">${deals}</div>
</div></section>

<section class="block" id="menu"><div class="wrap">
  <div class="head"><div><p class="eyebrow">Pick, tap, collect</p><h2>The menu</h2></div><p>Tap a price to add it to your order, then check out and pay ahead. It'll be hot and waiting when you arrive.</p></div>
  <nav class="tabs" aria-label="Menu sections">${tabs}</nav>
  <div class="menu">${menu}</div>
  <div class="allergy"><span style="font-size:26px">⚠️</span><div><b>Food allergy or intolerance?</b>Please phone us on <a href="${TEL}">${PHONE}</a> before you order. Don't order if you can't get the allergy information you need.</div></div>
</div></section>

<section class="block alt" id="find"><div class="wrap find">
  <div><p class="eyebrow">Find us</p><h2 style="font-size:clamp(30px,4vw,44px);margin-bottom:16px">Come and collect</h2>
    <p>📍 96 Chalet Hill, Bordon GU35 0DD</p><p>📞 <a href="${TEL}">${PHONE}</a></p>
    <p style="color:var(--ink2);font-size:15px">Hours may vary on bank holidays and special occasions.</p>
    <p><a href="https://maps.app.goo.gl/s5uyz2emBrxEt834A" rel="noopener">Enjoyed your meal? Leave us a Google review →</a></p></div>
  ${map ? `<iframe class="map" title="Map of Bora's Fish & Chips" loading="lazy" src="${map}"></iframe>` : ''}
</div></section>
</main>

<footer class="f"><div class="wrap"><img src="${IMG('logo_boras_bar.png')}" alt="Bora's Fish & Chips"><span>© ${new Date().getFullYear()} Bora's Fish &amp; Chips · 96 Chalet Hill, Bordon</span><span>Concept website by <a href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=mockup" style="color:#fff">Dunnworks</a> · Not the official Bora's site</span></div></footer>

<div class="mobile-call" id="mBar"><a class="btn" href="${TEL}">📞 Call ${PHONE}</a></div>
<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="dTitle">
  <div class="scrim" data-close></div>
  <div class="panel">
    <div class="dhead"><h3 id="dTitle">Your order</h3><button type="button" class="x" data-close aria-label="Close">×</button></div>
    <div class="demo"><b>Demo ordering.</b> This shows how online ordering would work on Bora's own site. No payment is taken and no order is sent. To order for real, call ${PHONE}.</div>
    <div class="dbodyw" id="dBody"></div>
    <div class="dfootw" id="dFoot"></div>
  </div>
</div>
<div class="toast" id="toast"></div>
${C.float}
<script>(function(){try{
  var t=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),o={};t.forEach(function(x){o[x.type]=x.value});
  var d={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[o.weekday],m=(+o.hour)*60+(+o.minute);
  var lunch=d>=2&&d<=6&&m>=705&&m<840,eve=d!==1&&m>=990&&m<1260,on=lunch||eve;
  var txt=on?'Open now · until '+(lunch?'2pm':'9pm'):(d===1?'Closed today · open Tue 11:45am':(m<705&&d>=2&&d<=6?'Opens 11:45am':(m<990&&d!==1?'Opens 4:30pm':'Closed · open again tomorrow')));
  ['sdot'].forEach(function(id){document.getElementById(id).classList.toggle('on',on)});
  document.getElementById('stext').textContent=txt;var n=document.getElementById('now');n.querySelector('.dot').classList.toggle('on',on);n.lastChild.textContent=txt;
  var r=document.querySelector('#hours tr[data-d="'+d+'"]');if(r)r.classList.add('today');
}catch(e){}})();</script>

<script>(function(){
  B=[], mode='collect', step='basket', $=function(id){return document.getElementById(id)};
  var money=function(n){return '£'+n.toFixed(2)}, sub=function(){return B.reduce(function(t,l){return t+l.p*l.q},0)}, cnt=function(){return B.reduce(function(t,l){return t+l.q},0)};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},1600)}
  function sync(){$('bkCount').textContent=cnt();$('bkTotal').textContent=money(sub());var b=$('bkOpen');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');
    var m=$('mBar');m.innerHTML=cnt()?'<button type="button" class="btn go" style="margin:0" id="mBk">View basket · '+cnt()+' item'+(cnt()>1?'s':'')+' · '+money(sub())+'</button>':'<a class="btn" href="${TEL}">📞 Call to order · ${PHONE}</a>';
    if($('mBk'))$('mBk').onclick=open; if($('drawer').classList.contains('on'))render();}
  document.querySelectorAll('.add').forEach(function(b){b.addEventListener('click',function(){
    var k=b.dataset.n+'|'+b.dataset.s,l=B.filter(function(x){return x.k===k})[0];
    if(l)l.q++;else B.push({k:k,n:b.dataset.n,s:b.dataset.s,p:+b.dataset.p,q:1});
    b.classList.add('done');var t=b.textContent;b.textContent='✓ Added';setTimeout(function(){b.classList.remove('done');b.textContent=t},900);
    toast(b.dataset.n+' ('+b.dataset.s.toLowerCase()+') added');sync();});});
  function open(){step='basket';render();$('drawer').classList.add('on');document.body.style.overflow='hidden';document.body.classList.add('ordering')}
  function close(){$('drawer').classList.remove('on');document.body.style.overflow='';document.body.classList.remove('ordering')}
  $('bkOpen').onclick=open;document.querySelectorAll('[data-close]').forEach(function(e){e.onclick=close});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  function slots(){var o=['As soon as possible'];['12:00','12:30','13:00','13:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30'].forEach(function(x){o.push(x)});return o.map(function(x){return '<option>'+x+'</option>'}).join('')}
  function render(){var body=$('dBody'),foot=$('dFoot');
    if(step==='basket'){
      $('dTitle').textContent='Your order';
      if(!B.length){body.innerHTML='<div class="empty"><p style="font-size:40px;margin:0">🥡</p><p>Your basket is empty.<br>Add a dish from the menu to get started.</p></div>';foot.innerHTML='<button class="btn go" data-close type="button">Browse the menu</button>';foot.querySelector('[data-close]').onclick=close;return}
      body.innerHTML=B.map(function(l,i){return '<div class="line"><div><b>'+esc(l.n)+'</b><br><small>'+l.s+' · '+money(l.p)+' each</small></div><div style="text-align:right"><b>'+money(l.p*l.q)+'</b><div class="qty" style="margin-top:6px"><button type="button" data-i="'+i+'" data-d="-1" aria-label="One less">−</button><span>'+l.q+'</span><button type="button" data-i="'+i+'" data-d="1" aria-label="One more">+</button></div></div></div>'}).join('')+
        '<p style="font-size:13px;opacity:.7;margin:12px 0 0">Collection from 96 Chalet Hill. Usually ready in 10 to 25 minutes, a bit longer at busy times.</p>'+
        '<label class="fld">When<select id="when">'+slots()+'</select></label><label class="fld">Allergies or requests<textarea id="note" rows="2" placeholder="e.g. no salt, extra vinegar"></textarea></label>';
      body.querySelectorAll('.qty button').forEach(function(b){b.onclick=function(){var l=B[+b.dataset.i];l.q+=+b.dataset.d;if(l.q<1)B.splice(+b.dataset.i,1);sync();render()}});
      
      foot.innerHTML='<div class="sum"><span>Subtotal</span><span>'+money(sub())+'</span></div><div class="sum t"><span>Total</span><span>'+money(sub())+'</span></div><button class="btn go" type="button" id="toPay">Continue to payment</button>';
      $('toPay').onclick=function(){window._o={when:$('when').value,note:$('note').value,area:''};step='pay';render()};
    } else if(step==='pay'){
      $('dTitle').textContent='Pay';
      body.innerHTML='<p style="margin:0 0 6px;opacity:.75">'+'Collection from 96 Chalet Hill'+' · '+esc(window._o.when)+'</p>'+
        '<div class="paybox"><b>'+cnt()+' item'+(cnt()>1?'s':'')+'</b><span style="float:right;font-weight:800">'+money(sub())+'</span>'+
        '<button type="button" class="paybtn ap" data-pay> Pay</button><button type="button" class="paybtn card" data-pay>Pay by card</button>'+
        '<p style="font-size:12px;opacity:.6;margin:12px 0 0">On the real site, payment would be handled securely by Stripe, with Apple Pay, Google Pay and cards. In this demo nothing is charged and no card details are asked for.</p></div>'+
        '<button type="button" class="btn ghost" id="back" style="background:none;color:var(--ink);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 25%,transparent)">← Back to basket</button>';
      foot.innerHTML='';$('back').onclick=function(){step='basket';render()};
      body.querySelectorAll('[data-pay]').forEach(function(b){b.onclick=function(){b.textContent='Processing…';setTimeout(function(){step='done';render()},900)}});
    } else {
      var no='IS-'+String(Math.floor(1000+Math.random()*9000));
      $('dTitle').textContent='Order placed (demo)';
      var lines=B.map(function(l){return l.q+' x '+l.n+' ('+l.s+')'+'\\n    '+money(l.p*l.q)}).join('\\n');
      body.innerHTML='<div class="tick">✓</div><h3 style="text-align:center;font-size:24px">Thank you!</h3><p style="text-align:center;opacity:.75;margin:6px 0 18px">In the real version you&#39;d get a confirmation text and email, and Bora&#39;s would get the ticket below straight away, by email and on their phone or kitchen printer.</p>'+
        '<p class="eyebrow">What Bora&#39;s receives</p><div class="ticket">BORA&#39;S · NEW ORDER '+no+'\\n'+'COLLECTION'+' · '+window._o.when+'\\n--------------------------------\\n'+esc(lines)+'\\n--------------------------------\\nTOTAL PAID  '+money(sub())+(window._o.note?'\\nNOTE: '+esc(window._o.note):'')+'</div>';
      foot.innerHTML='<button class="btn go" type="button" id="again">Start a new order</button>';
      $('again').onclick=function(){B=[];sync();step='basket';close()};
    }
  }
})();</script>
${C.script}
</body></html>`;
}
