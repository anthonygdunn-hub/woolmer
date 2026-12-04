// Issaya — Thai & Japanese takeaway, Bordon. Concept site built from issaya.co.uk (Dec 2026).
// Logo and photos are Issaya's own, loaded from their existing site.
// Colours taken from Issaya's own site theme (Dec 2026): indigo navy, button blue, deep navy, soft greys.

const BRAND = {
  ink: '#1B1E3C',      // Issaya deep navy: text and dark bands
  paper: '#F6F6F8',    // clean off-white
  accent: '#384885',   // Issaya button blue
  accent2: '#C8E0FE',  // Issaya pale blue, for highlights on dark
  soft: '#E6E6EA',     // Issaya header grey, for soft panels
  navy: '#3A3B63',     // Issaya indigo
};

const WIX = (id, w, h, ext = 'png') => `https://static.wixstatic.com/media/${id}/v1/fill/w_${w},h_${h},al_c,q_82,enc_auto/issaya.${ext}`;
const IMG = {
  logo: WIX('5b9d47_47f80e914a5c4f89ae0014f2aebce5d8~mv2.jpg', 174, 212, 'jpg'),
  hero: WIX('d58553_01db504c03944a93a36da8f34c30868e~mv2.png', 1400, 1100),
  chef: WIX('d58553_735c0316e4cd4e62831c0a830e0b9f62~mv2.png', 900, 700),
  curry: WIX('d58553_2a94b455c05644f385d8e4d7bdaa2661~mv2.png', 900, 700),
  bags: WIX('d58553_6de364a3daf5420c873a9cab60e04762~mv2.png', 900, 700),
  stirfry: WIX('d58553_1c7266ac4e3e4d8393b4910b183f3ea7~mv2.png', 900, 700),
  wok: WIX('d58553_5f9a95d2abaf42b68fae5f7186124cf0~mv2.png', 900, 700),
  spread: WIX('d58553_5ad8819cc0e94587b372da8bf18ea8c4~mv2.png', 1400, 900),
};

const PHONE = '01420 358169';
const TEL = 'tel:01420358169';
const EMAIL = 'siamoishi.uk@gmail.com';
const AREAS = ['Whitehill', 'Lindford', 'Headley', 'Headley Down', 'Kingsley', 'Binsted', 'Selborne', 'Alton', 'Liphook', 'Grayshott'];

const MENU = [
  { n: 'Chicken Katsu Curry', jp: 'カツカレー', d: 'Panko-breaded chicken thighs with our signature aromatic curry sauce.', r: '10.25', l: '12.95', a: 'Wheat/gluten, soya, egg', tag: 'Japanese', img: 'spread' },
  { n: 'Sweet Chilli Chicken', d: 'Crispy battered chicken in a sticky sweet chilli glaze.', r: '10.95', l: '12.95', a: 'Soya, egg, wheat', tag: 'Thai', img: 'stirfry' },
  { n: 'Massaman Chicken Curry', d: 'Slow-cooked chicken with potatoes, onions and peanuts, finished with crispy shallots.', r: '11.95', l: '13.95', a: 'Peanuts', tag: 'Thai', img: 'curry' },
  { n: 'Authentic Thai Green Chicken Curry', d: 'Our aromatic green curry, naturally gluten-free.', r: '11.95', l: '13.95', a: 'None declared', tag: 'Thai', gf: true, img: 'curry' },
  { n: "Grandma's Beef Curry", d: 'Southern Thai-style beef, slow-cooked in coconut milk with homemade curry paste and herbs.', r: '12.95', l: '14.75', a: 'None declared', tag: 'Thai', star: true, img: 'wok' },
];

export default function issaya(p, { SITE, chrome: C, esc }) {
  const map = p.lat ? `https://www.openstreetmap.org/export/embed.html?bbox=${(+p.lng - 0.006).toFixed(4)},${(+p.lat - 0.003).toFixed(4)},${(+p.lng + 0.006).toFixed(4)},${(+p.lat + 0.003).toFixed(4)}&amp;layer=mapnik&amp;marker=${(+p.lat).toFixed(5)},${(+p.lng).toFixed(5)}` : '';
  const dishes = MENU.map((m) => `
      <article class="dish${m.star ? ' star' : ''}">
        <div class="dimg"><img src="${IMG[m.img]}" alt="" loading="lazy">${m.star ? '<span class="badge">House favourite</span>' : ''}</div>
        <div class="dbody">
          <p class="dtag">${m.tag}${m.gf ? ' · <span class="gf">Gluten-free</span>' : ''}</p>
          <h3>${esc(m.n)}${m.jp ? ` <span class="jp" lang="ja">${m.jp}</span>` : ''}</h3>
          <p class="ddesc">${esc(m.d)}</p>
          <div class="dfoot"><span class="price" data-r="${m.r}" data-l="${m.l}">£${m.r}</span><span class="alg">Allergens: ${esc(m.a)}</span></div>
          <div class="adds"><button type="button" class="add" data-n="${esc(m.n)}" data-s="Regular" data-p="${m.r}">+ Regular £${m.r}</button><button type="button" class="add" data-n="${esc(m.n)}" data-s="Large" data-p="${m.l}">+ Large £${m.l}</button></div>
        </div>
      </article>`).join('');

  return `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Issaya — Thai & Japanese takeaway, Bordon (website concept by Dunnworks)</title>
<meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--navy:${BRAND.navy};--ink:${BRAND.ink};--paper:${BRAND.paper};--a:${BRAND.accent};--a2:${BRAND.accent2};--soft:${BRAND.soft};--r:16px}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}a{color:inherit}
h1,h2,h3{font-family:Inter,system-ui,sans-serif;font-weight:700;line-height:1.08;margin:0;letter-spacing:-.025em}
.wrap{max-width:1160px;margin:0 auto;padding:0 22px}
.eyebrow{font:700 12px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--a);margin:0 0 12px;display:flex;align-items:center;gap:10px}
.eyebrow::before{content:"";width:22px;height:2px;background:currentColor}
.btn{display:inline-flex;align-items:center;gap:10px;background:var(--a);color:#fff;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:999px;transition:transform .2s,box-shadow .2s,background .2s}
.btn:hover{transform:translateY(-2px);box-shadow:0 14px 30px -14px var(--a)}
.btn.light{background:#fff;color:var(--ink)}.btn.line{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55)}
.btn svg{width:18px;height:18px}
${C.css}
/* header */
header.top{position:sticky;top:42px;z-index:40;background:color-mix(in srgb,var(--soft) 94%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid color-mix(in srgb,var(--ink) 8%,transparent)}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:18px;height:74px}
.brand{display:flex;align-items:center;gap:12px;text-decoration:none}
.brand img{width:46px;height:56px;object-fit:cover;mix-blend-mode:multiply}
.brand b{font:600 26px 'Cormorant Garamond',Georgia,serif;letter-spacing:.28em;text-transform:uppercase;color:var(--navy)}.brand small{display:block;font:500 11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.6}
nav.links{display:flex;gap:26px;font-weight:500;font-size:15px}nav.links a{text-decoration:none;opacity:.75}nav.links a:hover{opacity:1}
.open{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;padding:6px 12px;border-radius:999px;background:var(--soft)}
.open i{width:8px;height:8px;border-radius:50%;background:#9a9a9a}.open.on i{background:#2FA35A;box-shadow:0 0 0 4px rgba(47,163,90,.18)}
/* hero */
.hero{position:relative;color:#fff;background:var(--ink);overflow:hidden}
.hero .bg{position:absolute;inset:0;background:url("${IMG.hero}") center/cover no-repeat;opacity:.55;transform:scale(1.04)}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,var(--ink) 18%,color-mix(in srgb,var(--navy) 60%,transparent) 55%,transparent)}
.hero .wrap{position:relative;z-index:1;padding:110px 22px 120px;display:grid;grid-template-columns:1.15fr .85fr;gap:40px;align-items:end}
.hero h1{font-size:clamp(44px,7vw,88px)}.hero h1 em{font-style:normal;color:var(--a2)}
.hero .lead{font-size:20px;opacity:.88;max-width:34ch;margin:22px 0 32px}
.hero .ctas{display:flex;gap:12px;flex-wrap:wrap}
.hero .kanji{font:600 clamp(120px,18vw,220px)/.9 'Cormorant Garamond',serif;color:transparent;-webkit-text-stroke:1.2px color-mix(in srgb,var(--a2) 45%,transparent);text-align:right;user-select:none}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:0;background:#fff;border-radius:20px;box-shadow:0 30px 60px -36px rgba(0,0,0,.45);margin-top:-52px;position:relative;z-index:3;overflow:hidden}
.facts div{padding:22px 24px;border-right:1px solid color-mix(in srgb,var(--ink) 8%,transparent)}.facts div:last-child{border-right:0}
.facts b{display:block;font:800 26px Inter,serif;color:var(--a)}.facts span{font-size:14px;opacity:.7}
section.s{padding:96px 0;scroll-margin-top:110px}#top{scroll-margin-top:110px}section.s.alt{background:var(--soft)}
.s h2{font-size:clamp(32px,4.6vw,52px);margin-bottom:18px}
/* story */
.story{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.story .pics{position:relative;aspect-ratio:1/1}
.story .pics img{position:absolute;border-radius:20px;object-fit:cover;box-shadow:0 30px 60px -30px rgba(0,0,0,.5)}
.story .pics img:first-child{width:78%;height:78%;left:0;top:0}.story .pics img:last-child{width:52%;height:52%;right:0;bottom:0;border:8px solid var(--paper)}
.story p{font-size:18px;opacity:.86;margin:0 0 16px}
.story .quote{border-left:3px solid var(--a);padding:6px 0 6px 18px;font:600 22px/1.4 Inter,serif;opacity:1}
/* menu */
.mhead{display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap;margin-bottom:30px}
.size{display:inline-flex;background:#fff;border-radius:999px;padding:4px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 12%,transparent)}
.size button{border:0;background:none;font:600 14px Inter,sans-serif;padding:9px 18px;border-radius:999px;cursor:pointer;color:var(--ink)}
.size button[aria-pressed=true]{background:var(--ink);color:#fff}
.dishes{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:22px}
.dish{background:#fff;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s}
.dish:hover{transform:translateY(-4px);box-shadow:0 26px 50px -30px rgba(0,0,0,.45)}
.dimg{position:relative;aspect-ratio:16/10;background:var(--soft)}.dimg img{width:100%;height:100%;object-fit:cover}
.badge{position:absolute;left:14px;top:14px;background:var(--a2);color:var(--ink);font:700 12px Inter,sans-serif;padding:6px 10px;border-radius:999px}
.dbody{padding:20px 22px 22px;display:flex;flex-direction:column;flex:1}
.dtag{font:700 11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--a);margin:0 0 6px}.gf{color:#2F7D4A}
.btn:hover{background:var(--navy)}
.dish h3{font-size:23px;margin-bottom:8px}.jp{font-size:15px;opacity:.5;font-weight:600}
.ddesc{opacity:.78;margin:0 0 16px;flex:1}
.dfoot{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:14px;border-top:1px dashed color-mix(in srgb,var(--ink) 16%,transparent)}
.price{font:800 24px Inter,serif}.alg{font-size:12px;opacity:.6;text-align:right}
.note{margin-top:26px;font-size:14px;opacity:.72}
/* order */
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;counter-reset:s}
.steps div{background:#fff;border-radius:20px;padding:28px;position:relative}
.steps div::before{counter-increment:s;content:counter(s);font:800 44px Inter,serif;color:var(--a);display:block;margin-bottom:6px}
.steps h3{font-size:22px;margin-bottom:6px}.steps p{margin:0;opacity:.75}
.areas{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}.areas span{background:#fff;border-radius:999px;padding:8px 16px;font-weight:500;font-size:15px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 10%,transparent)}
/* band + gallery */
.band{position:relative;border-radius:28px;overflow:hidden;color:#fff;min-height:420px;display:flex;align-items:end}
.band img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.band::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.78),rgba(0,0,0,.1) 60%)}
.band div{position:relative;z-index:1;padding:44px;max-width:640px}.band h2{color:#fff}.band p{opacity:.9;font-size:18px;margin:0 0 22px}
.gallery{display:grid;grid-template-columns:2fr 1fr 1fr;grid-template-rows:220px 220px;gap:14px;margin-top:22px}
.gallery img{width:100%;height:100%;object-fit:cover;border-radius:18px}.gallery img:first-child{grid-row:span 2}
/* visit */
.visit{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}
.hrs{width:100%;border-collapse:collapse;font-size:16px;background:#fff;border-radius:18px;overflow:hidden}
.hrs th,.hrs td{padding:13px 20px;border-bottom:1px solid color-mix(in srgb,var(--ink) 7%,transparent)}.hrs th{text-align:left;font-weight:500}.hrs td{text-align:right;font-variant-numeric:tabular-nums}
.hrs tr.today{background:color-mix(in srgb,var(--a2) 55%,#fff);font-weight:700}
.contact{display:grid;gap:12px;margin:22px 0;font-size:17px}.contact a{font-weight:600;text-decoration:none;color:var(--a);border-bottom:2px solid var(--a2)}
.map{width:100%;height:300px;border:0;border-radius:18px;margin-top:8px}
.social{display:flex;gap:10px;margin-top:18px}.social a{width:44px;height:44px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center}.social svg{width:20px;height:20px}
footer.f{background:var(--ink);color:#fff;padding:54px 0 130px;font-size:14px}
footer.f .wrap{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap;align-items:center}footer.f .brand b{color:#fff}footer.f .brand img{mix-blend-mode:normal;background:#E6E6EA;border-radius:12px;padding:4px}footer.f p{margin:0;opacity:.65}
.mobile-call{display:none}
@media (max-width:900px){.hero .wrap{grid-template-columns:1fr;padding:70px 22px 100px}.hero .kanji{display:none}.facts{grid-template-columns:1fr 1fr}.facts div:nth-child(2){border-right:0}.facts div{border-bottom:1px solid color-mix(in srgb,var(--ink) 8%,transparent)}
nav.links{display:none}.story,.visit{grid-template-columns:1fr}.steps{grid-template-columns:1fr}.gallery{grid-template-columns:1fr 1fr;grid-template-rows:180px 180px 180px}.gallery img:first-child{grid-column:span 2;grid-row:auto}
section.s{padding:64px 0}.band div{padding:28px}header.top{top:0}
.mobile-call{display:flex;position:fixed;left:14px;right:14px;bottom:14px;z-index:55;justify-content:center}.float{bottom:84px}}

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
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style>
</head><body>
${C.bar}

<header class="top"><div class="wrap">
  <a class="brand" href="#top"><img src="${IMG.logo}" alt="Issaya logo"><span><b>Issaya</b><small>Thai &amp; Japanese · Bordon</small></span></a>
  <nav class="links"><a href="#story">Our story</a><a href="#menu">Menu</a><a href="#order">Order</a><a href="#visit">Hours &amp; contact</a></nav>
  <div style="display:flex;gap:10px;align-items:center"><span class="open" id="open"><i></i><span>Mon–Sat 11.30am–9pm</span></span>
  <button type="button" class="bk-btn" id="bkOpen" aria-label="Open basket"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span id="bkCount">0</span><b id="bkTotal">£0.00</b></button></div>
</div></header>

<section class="hero" id="top"><div class="bg" role="img" aria-label="Issaya curry, rice and katsu with takeaway bags"></div><div class="wrap">
  <div>
    <p class="eyebrow" style="color:var(--a2)">Thai &amp; Japanese takeaway · Bordon</p>
    <h1>Family recipes,<br><em>cooked fresh</em> in Bordon.</h1>
    <p class="lead">Six years of Thai curries and Japanese katsu, cooked in our own kitchen from family recipes and brought to your door by our own drivers.</p>
    <div class="ctas"><a class="btn" href="${TEL}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Order: ${PHONE}</a><a class="btn line" href="#menu">Order online</a></div>
  </div>
  <div class="kanji" aria-hidden="true">雨季</div>
</div></section>

<div class="wrap"><div class="facts">
  <div><b>6 years</b><span>cooking for Bordon</span></div>
  <div><b>Own drivers</b><span>delivered by our own team</span></div>
  <div><b>Thai + Japanese</b><span>mix both in one order</span></div>
  <div><b>Fresh menu</b><span>new dishes every three months</span></div>
</div></div>

<section class="s" id="story"><div class="wrap story">
  <div class="pics"><img src="${IMG.chef}" alt="Chef preparing spring onions in the Issaya kitchen" loading="lazy"><img src="${IMG.wok}" alt="Chicken and vegetables in a wok over the flame" loading="lazy"></div>
  <div>
    <p class="eyebrow">Our story</p>
    <h2>A name that means the rainy season</h2>
    <p>Issaya is an old Thai word for the rainy season. It's also our way of honouring the grandmother who taught our founder to cook, and whose recipes are still at the heart of everything we make.</p>
    <p>Everything is cooked here in our kitchen, from slow-cooked curries to crisp katsu. We refresh the menu roughly every three months, so there's always something new alongside the favourites.</p>
  </div>
</div></section>

<section class="s alt" id="menu"><div class="wrap">
  <div class="mhead">
    <div><p class="eyebrow">Takeaway menu</p><h2>This season's dishes</h2></div>
    <div class="size" role="group" aria-label="Portion size"><button type="button" data-s="r" aria-pressed="true">Regular</button><button type="button" data-s="l" aria-pressed="false">Large</button></div>
  </div>
  <div class="dishes">${dishes}
  </div>
  <p class="note">Photos are serving suggestions. Allergies, gluten-free or spice level questions? Call us on <a href="${TEL}">${PHONE}</a> before you order and we'll talk you through it.</p>
</div></section>

<section class="s" id="order"><div class="wrap">
  <p class="eyebrow">How to order</p><h2>Hot food, your way</h2>
  <div class="steps">
    <div><h3>Pick your dishes</h3><p>Choose from the menu, Thai and Japanese together if you like, in regular or large.</p></div>
    <div><h3>Order direct</h3><p>Call <a href="${TEL}">${PHONE}</a> or email us, and tell us if you'd like collection or delivery.</p></div>
    <div><h3>Collect or delivery</h3><p>Pick up from our Bordon kitchen, or our own drivers will bring it to your door.</p></div>
  </div>
  <p class="eyebrow" style="margin-top:44px">We deliver to</p>
  <div class="areas">${AREAS.map((a) => `<span>${a}</span>`).join('')}</div>
</div></section>

<div class="wrap"><div class="band"><img src="${IMG.spread}" alt="A spread of Issaya curry, katsu, rice and mango dessert" loading="lazy"><div><h2>Friday night, sorted.</h2><p>Curry, katsu and rice for the whole table, cooked fresh and delivered hot.</p><a class="btn" href="${TEL}">Call to order</a></div></div></div>

<section class="s" id="gallery"><div class="wrap">
  <p class="eyebrow">From our kitchen</p><h2>Made fresh, every order</h2>
  <div class="gallery">
    <img src="${IMG.curry}" alt="Thai curry and pad Thai with fresh ingredients" loading="lazy">
    <img src="${IMG.stirfry}" alt="Stir-fried chicken with vegetables and rice" loading="lazy">
    <img src="${IMG.chef}" alt="Prepping fresh spring onions" loading="lazy">
    <img src="${IMG.bags}" alt="Issaya delivery bags ready to go" loading="lazy">
    <img src="${IMG.wok}" alt="Cooking in the wok" loading="lazy">
  </div>
</div></section>

<section class="s alt" id="visit"><div class="wrap visit">
  <div>
    <p class="eyebrow">Opening hours</p><h2>When we're cooking</h2>
    <table class="hrs" id="hrs">
      ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => `<tr data-d="${(i + 1) % 7}"><th>${d}</th><td>${i < 6 ? '11.30am – 9pm' : 'Closed'}</td></tr>`).join('')}
    </table>
  </div>
  <div>
    <p class="eyebrow">Get in touch</p><h2>Order or ask us anything</h2>
    <div class="contact">
      <div>📞 <a href="${TEL}">${PHONE}</a></div>
      <div>✉️ <a href="mailto:${EMAIL}">${EMAIL}</a></div>
      <div>📍 Our kitchen in Bordon, Hampshire</div>
    </div>
    ${map ? `<iframe class="map" title="Map of Bordon" loading="lazy" src="${map}"></iframe>` : ''}
    <div class="social">
      <a href="https://www.instagram.com/issayagroup.uk" aria-label="Issaya on Instagram" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
      <a href="https://www.facebook.com/people/Issaya/100091575341186/" aria-label="Issaya on Facebook" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V7c0-1 .5-1.5 1.5-1.5H17V2h-2.5C11.5 2 10 4 10 6.5V9H7.5v3.5H10V22h4v-9.5h2.6L17 9z"/></svg></a>
      <a href="https://maps.app.goo.gl/q1nGcLKLcbYhsp8b7" aria-label="Issaya on Google" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg></a>
    </div>
  </div>
</div></section>

<footer class="f"><div class="wrap">
  <a class="brand" href="#top"><img src="${IMG.logo}" alt="Issaya logo"><span><b>Issaya</b><small style="color:#fff">Thai &amp; Japanese · Bordon</small></span></a>
  <p>© ${new Date().getFullYear()} Issaya · Siam Oishi Ltd, registered in England &amp; Wales no. 12968830</p>
  <p>Concept website by <a href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=mockup">Dunnworks</a> · Not the official Issaya site</p>
</div></footer>

<div class="mobile-call" id="mBar"><a class="btn" href="${TEL}">📞 Call to order · ${PHONE}</a></div>

<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="dTitle">
  <div class="scrim" data-close></div>
  <div class="panel">
    <div class="dhead"><h3 id="dTitle">Your order</h3><button type="button" class="x" data-close aria-label="Close">×</button></div>
    <div class="demo"><b>Demo ordering.</b> This shows how online ordering would work on Issaya's own site. No payment is taken and no order is sent. To order for real, call ${PHONE}.</div>
    <div class="dbodyw" id="dBody"></div>
    <div class="dfootw" id="dFoot"></div>
  </div>
</div>
<div class="toast" id="toast"></div>
${C.float}
<script>(function(){
  var sz=document.querySelectorAll('.size button');sz.forEach(function(b){b.addEventListener('click',function(){var s=b.dataset.s;sz.forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});document.querySelectorAll('.price').forEach(function(p){p.textContent='£'+p.dataset[s];});});});
  try{var t=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),o={};t.forEach(function(x){o[x.type]=x.value;});
    var days={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6},d=days[o.weekday],m=(+o.hour)*60+(+o.minute),on=d>=1&&d<=6&&m>=690&&m<1260;
    var el=document.getElementById('open');if(on){el.classList.add('on');el.lastChild.textContent='Open now · until 9pm';}else{el.lastChild.textContent=d===0||(d===6&&m>=1260)?'Closed · back Monday 11.30am':'Closed · opens '+(m<690?'today':'tomorrow')+' 11.30am';}
    var row=document.querySelector('#hrs tr[data-d="'+d+'"]');if(row)row.classList.add('today');}catch(e){}
})();</script>

<script>(function(){
  var AREAS=${JSON.stringify(AREAS)}, B=[], mode='collect', step='basket', $=function(id){return document.getElementById(id)};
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
  function slots(){var o=['As soon as possible'];for(var h=12;h<=20;h++){o.push(h+':00');o.push(h+':30')}return o.map(function(x){return '<option>'+x+'</option>'}).join('')}
  function render(){var body=$('dBody'),foot=$('dFoot');
    if(step==='basket'){
      $('dTitle').textContent='Your order';
      if(!B.length){body.innerHTML='<div class="empty"><p style="font-size:40px;margin:0">🥡</p><p>Your basket is empty.<br>Add a dish from the menu to get started.</p></div>';foot.innerHTML='<button class="btn go" data-close type="button">Browse the menu</button>';foot.querySelector('[data-close]').onclick=close;return}
      body.innerHTML=B.map(function(l,i){return '<div class="line"><div><b>'+esc(l.n)+'</b><br><small>'+l.s+' · '+money(l.p)+' each</small></div><div style="text-align:right"><b>'+money(l.p*l.q)+'</b><div class="qty" style="margin-top:6px"><button type="button" data-i="'+i+'" data-d="-1" aria-label="One less">−</button><span>'+l.q+'</span><button type="button" data-i="'+i+'" data-d="1" aria-label="One more">+</button></div></div></div>'}).join('')+
        '<div class="seg" role="group" aria-label="Collection or delivery"><button type="button" data-m="collect" aria-pressed="'+(mode==='collect')+'">Collection</button><button type="button" data-m="deliver" aria-pressed="'+(mode==='deliver')+'">Delivery</button></div>'+
        (mode==='deliver'?'<label class="fld">Delivering to<select id="area">'+AREAS.map(function(a){return '<option>'+a+'</option>'}).join('')+'</select></label><p style="font-size:13px;opacity:.7;margin:0">Delivered by Issaya&#39;s own drivers. Any delivery charge would be shown here before you pay.</p>':'<p style="font-size:13px;opacity:.7;margin:0">Collect from our Bordon kitchen.</p>')+
        '<label class="fld">When<select id="when">'+slots()+'</select></label><label class="fld">Allergies or requests<textarea id="note" rows="2" placeholder="e.g. extra spicy, no peanuts"></textarea></label>';
      body.querySelectorAll('.qty button').forEach(function(b){b.onclick=function(){var l=B[+b.dataset.i];l.q+=+b.dataset.d;if(l.q<1)B.splice(+b.dataset.i,1);sync();render()}});
      body.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){mode=b.dataset.m;render()}});
      foot.innerHTML='<div class="sum"><span>Subtotal</span><span>'+money(sub())+'</span></div><div class="sum t"><span>Total</span><span>'+money(sub())+'</span></div><button class="btn go" type="button" id="toPay">Continue to payment</button>';
      $('toPay').onclick=function(){window._o={when:$('when').value,note:$('note').value,area:mode==='deliver'&&$('area')?$('area').value:''};step='pay';render()};
    } else if(step==='pay'){
      $('dTitle').textContent='Pay';
      body.innerHTML='<p style="margin:0 0 6px;opacity:.75">'+(mode==='deliver'?'Delivery to '+esc(window._o.area):'Collection from Bordon')+' · '+esc(window._o.when)+'</p>'+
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
      body.innerHTML='<div class="tick">✓</div><h3 style="text-align:center;font-size:24px">Thank you!</h3><p style="text-align:center;opacity:.75;margin:6px 0 18px">In the real version you&#39;d get a confirmation text and email, and Issaya would get the ticket below straight away, by email and on their phone or kitchen printer.</p>'+
        '<p class="eyebrow">What Issaya receives</p><div class="ticket">ISSAYA · NEW ORDER '+no+'\\n'+(mode==='deliver'?'DELIVERY · '+window._o.area:'COLLECTION')+' · '+window._o.when+'\\n--------------------------------\\n'+esc(lines)+'\\n--------------------------------\\nTOTAL PAID  '+money(sub())+(window._o.note?'\\nNOTE: '+esc(window._o.note):'')+'</div>';
      foot.innerHTML='<button class="btn go" type="button" id="again">Start a new order</button>';
      $('again').onclick=function(){B=[];sync();step='basket';close()};
    }
  }
})();</script>
${C.script}
</body></html>`;
}
