#!/usr/bin/env node
/*
 * woolmer.info static build.
 *
 *   node src/build.mjs                 live data from Supabase (CI)
 *   node src/build.mjs --fixture       data/fixture.json (local testing)
 *
 * Writes the whole site to _site/. Listings come from the wb_places table
 * (anon key, RLS only exposes listable rows). Reviews and questions are
 * loaded live in the browser, so they show as soon as they're approved.
 */
import { mockupPage, wantsMockup } from './mockup.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let REV = false; // reviews switched on in admin settings
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const SITE = 'https://woolmer.info';
const SB_URL = process.env.SUPABASE_URL || 'https://acdpgarasgfhvupzsbxf.supabase.co';
const SB_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_OWTVpDyadL1lITnCp4gfAQ_EZxVHldY';
const FIXTURE = process.argv.includes('--fixture');

// ------------------------------------------------------------------ data
async function sb(pathq) {
  const r = await fetch(`${SB_URL}/rest/v1/${pathq}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  if (!r.ok) throw new Error(`${pathq}: HTTP ${r.status} ${await r.text()}`);
  return r.json();
}
async function load() {
  if (FIXTURE) return JSON.parse(fs.readFileSync(path.join(ROOT, 'data/fixture.json'), 'utf8'));
  const cols = 'id,slug,name,category,address,postcode,area,hygiene_rating,rated_on,lat,lng,fhrs_id,claimed,featured_until,phone,website,email,description,hours,hours_special,menu,menu_url,photos,tags,brand';
  const since = new Date(Date.now() - 36e5 * 24 * 30).toISOString(); // keep 30 days of past events so their pages don't 404
  const [places, stats, settings, events, sport, newsletter] = await Promise.all([
    sb(`wb_places?select=${cols}&listable=eq.true&order=name`),
    sb('wb_place_stats?select=id,reviews,rating'),
    sb('wb_settings?select=key,value'),
    sb(`wb_events?select=id,title,place_id,venue,starts_at,ends_at,details,price,url,kind,lat,lng,town,tags&published=eq.true&starts_at=gte.${since}&order=starts_at&limit=1000`).catch(() => []),
    sb('wb_sport_clubs?select=*&published=eq.true&order=sort').catch(() => []),
    sb('rpc/wb_newsletter_latest').catch(() => []),
  ]);
  return { places, stats, settings: Object.fromEntries(settings.map(s => [s.key, s.value])), events, sport, newsletter: (newsletter || [])[0] || null };
}

// ------------------------------------------------------------------ helpers
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const slugify = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const today = new Date().toISOString().slice(0, 10);
const isFeatured = () => false; // woolmer is free for every business: no paid placement

// ------------------------------------------------------------------ events (times shown in UK time)
const TZ = 'Europe/London';
const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...o }).format(new Date(d));
const ukDay = d => fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-');
const evDateOnly = e => fmt(e.starts_at, { hour: '2-digit', minute: '2-digit', hour12: false }) === '00:00';
const evTime = e => evDateOnly(e) ? 'Times vary' : fmt(e.starts_at, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(':00', '').replace(' ', '') + (e.ends_at ? '–' + fmt(e.ends_at, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(':00', '').replace(' ', '') : '');
const evEnd = e => new Date(e.ends_at || new Date(e.starts_at).getTime() + 3 * 36e5);

// ---- event tags, distance and pages
const EV_TAGS = { free: ['Free', 'g'], kids: ['Good for kids', 't'], christmas: ['Christmas', 'r'], outdoor: ['Outdoors', 'g'], indoor: ['Indoors', 'n'], dogs: ['Dog friendly', 't'], access: ['Step-free', 'n'], book: ['Book ahead', 'o'], adults: ['Adults only', 'n'] };
const evTagList = e => {
  const t = new Set(e.tags || []);
  if (/^\s*free\b|free entry|\bfree\s*$/i.test(e.price || '')) t.add('free');
  if (e.kind === 'Family') t.add('kids');
  if (t.has('adults')) t.delete('kids');
  return Object.keys(EV_TAGS).filter(k => t.has(k));
};
const evTagsHtml = (e, cls = 'ev-tags') => { const l = evTagList(e); return l.length ? `<p class="${cls}">${l.map(k => `<span class="evt evt-${EV_TAGS[k][1]}">${EV_TAGS[k][0]}</span>`).join('')}</p>` : ''; };
const HOME_LL = [51.1125, -0.862];
const miles = (p, q) => { const r = Math.PI / 180, x = Math.sin((q.lat - p.lat) * r / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin((q.lng - p.lng) * r / 2) ** 2; return 3958.8 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); };
const evMiles = (e, pl) => { const la = e.lat ?? (pl && pl.lat), lo = e.lng ?? (pl && pl.lng); if (la == null || lo == null) return 0; const r = Math.PI / 180, a = Math.sin((la - HOME_LL[0]) * r / 2) ** 2 + Math.cos(HOME_LL[0] * r) * Math.cos(la * r) * Math.sin((lo - HOME_LL[1]) * r / 2) ** 2; return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); };
const evSlug = e => `${slugify(e.title).slice(0, 60)}-${ukDay(e.starts_at)}-${String(e.id).slice(0, 4)}`;
const evPath = e => `/whats-on/${evSlug(e)}/`;

const BUILD_DAY = ukDay(new Date());
const evRunning = e => ukDay(e.starts_at) < BUILD_DAY && evEnd(e) > new Date();
const evShowDay = e => evRunning(e) ? BUILD_DAY : ukDay(e.starts_at);
function evCard(e, bySlug) {
  const pl = e.place_id && bySlug[e.place_id];
  const venue = pl ? `<a href="/p/${pl.slug}/">${esc(pl.name)}</a>` : esc(e.venue || '');
  return `<article class="ev" data-start="${esc(e.starts_at)}" data-end="${esc(evEnd(e).toISOString())}" data-day="${evShowDay(e)}">
  <div class="ev-date"><span>${fmt(evShowDay(e) + 'T12:00:00Z', { weekday: 'short' })}</span><b>${fmt(evShowDay(e) + 'T12:00:00Z', { day: 'numeric' })}</b><span>${fmt(evShowDay(e) + 'T12:00:00Z', { month: 'short' })}</span></div>
  <div class="ev-body"><p class="ev-when"><span class="ev-flag" hidden></span>${evRunning(e) ? 'On until ' + fmt(evEnd(e), { weekday: 'short', day: 'numeric', month: 'short' }) : evTime(e)}${e.kind ? ` · ${esc(e.kind)}` : ''}</p><h3><a href="${evPath(e)}">${esc(e.title)}</a></h3>${evTagsHtml(e)}${venue ? `<p class="ev-venue">${venue}</p>` : ''}${e.details ? `<p class="ev-det">${esc(e.details)}</p>` : ''}${e.price ? `<p class="ev-price">${esc(e.price)}</p>` : ''}</div>
  <button class="ev-save" type="button" data-save-ev="${esc(e.id)}" aria-pressed="false" aria-label="Save ${esc(e.title)}">♡</button>
</article>`;
}


// Dated one-off hours (Christmas, New Year). Only dates from today onwards are shown, so they expire by themselves.
function specialHours(p) {
  const today = new Date().toISOString().slice(0, 10);
  const rows = (Array.isArray(p.hours_special) ? p.hours_special : []).filter(r => r && r.date && (r.until || r.date) >= today).sort((a, b) => a.date.localeCompare(b.date));
  if (!rows.length) return '';
  const fmtD = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/London' });
  return `<div class="panel"><h2 style="font-size:22px">Christmas and New Year opening</h2><table class="hours"><tbody>${rows.map(r => `<tr><td>${esc(r.label || '')} <span style="opacity:.7">(${fmtD(r.date)}${r.until ? ' to ' + fmtD(r.until) : ''})</span></td><td>${esc(r.hours || '')}${r.note ? `<br><small>${esc(r.note)}</small>` : ''}</td></tr>`).join('')}</tbody></table><p style="font-size:14px;opacity:.75;margin-top:8px">Taken from ${esc(p.name)}'s own website. Worth checking with them before you go.</p></div>`;
}

const CATS = [
  { name: 'Takeaways', blurb: 'Chippies, pizza, Chinese, Indian, kebabs and more', icon: 'bag' },
  { name: 'Pubs & bars', blurb: 'Locals, food pubs and clubs', icon: 'glass' },
  { name: 'Cafés & restaurants', blurb: 'Coffee, breakfasts, lunches and sit-down meals', icon: 'cup' },
  { name: 'Supermarkets', blurb: 'The big shops', icon: 'cart' },
  { name: 'Shops', blurb: 'Convenience stores, pharmacies and specialists', icon: 'shop' },
  { name: 'Food & catering', blurb: 'Caterers, street food and event food', icon: 'chef' },
  { name: 'Local producers', blurb: 'Wine, beer and food made here', icon: 'leaf' },
  { name: 'Delivered to your door', blurb: 'Veg boxes, milkmen, meat and fish vans and other rounds that deliver to Bordon', icon: 'van', open: true },
  { name: 'Places to stay', blurb: 'B&Bs and hotels', icon: 'bed' },
  { name: 'Doctors, dentists & vets', blurb: 'GP surgeries, Chase hospital, dentists, pharmacies, opticians, physios and vets', icon: 'health' },
  { name: 'Health & beauty', blurb: 'Massage, spas, nails, facials and beauty treatments', icon: 'spa' },
  { name: 'Hair & barbers', blurb: 'Hairdressers, barbers and tattoos', icon: 'scissors' },
  { name: 'Motoring', blurb: 'Garages, MOTs, tyres, petrol stations, valeting, driving lessons and bikes', icon: 'car' },
  { name: 'Sport & fitness', blurb: 'Gyms, the leisure centre and golf', icon: 'run' },
  { name: 'Trades & home services', blurb: 'Plumbers, electricians, builders, roofers, windows, pest control, cleaners, gardeners and handymen', icon: 'hammer', open: true },
  { name: 'Schools', blurb: 'Primary, secondary and special schools', icon: 'school' },
  { name: 'Kids & family', blurb: 'Parties and entertainers, cakes, tutors, classes, clubs and nurseries', icon: 'balloon', open: true },
  { name: 'Law firms', blurb: 'Solicitors for family law, wills, property, employment and business', icon: 'scales', open: true },
  { name: 'Accountants', blurb: 'Accountants, bookkeepers and tax advisers', icon: 'calc', open: true },
  { name: 'Estate agents', blurb: 'Selling, letting and valuing homes', icon: 'key', open: true },
  { name: 'Banks & advice', blurb: 'The banking hub, Citizens Advice and the Jobcentre', icon: 'info' },
  { name: 'Travel & transport', blurb: 'Coach, minibus and chauffeur hire, and taxis', icon: 'bus', open: true },
  { name: 'Pets', blurb: 'Dog groomers, walkers, sitters, trainers, daycare, boarding and pet shops', icon: 'paw', open: true },
  { name: 'Care & support', blurb: 'Care homes and care at home', icon: 'heart' },
  { name: 'Funeral directors', blurb: 'Local funeral services', icon: 'dove' },
  { name: 'Business space', blurb: 'Offices, workshops and units to rent', icon: 'building' },
  { name: 'Community', blurb: 'Village halls, churches, the library, post offices and the tip', icon: 'home' },
  { name: 'Parks & outdoors', blurb: 'Parks, play areas, woods and nature reserves', icon: 'tree' },
].map(c => ({ ...c, slug: slugify(c.name) }));
// Unique, factual summary for a category page, built from the listings themselves.
function catIntro(c, list) {
  if (!list.length) return '';
  const n = list.length, lc = c.name.toLowerCase();
  const byArea = {}; list.forEach(p => { if (p.area && AREAS.includes(p.area)) byArea[p.area] = (byArea[p.area] || 0) + 1; });
  const top = Object.entries(byArea).sort((a, b) => b[1] - a[1]);
  const areaTxt = top.length > 1 ? `Most are in ${top[0][0]} (${top[0][1]}), followed by ${top.slice(1, 3).map(([a, k]) => `${a} (${k})`).join(' and ')}.` : top.length ? `All of them are in ${top[0][0]}.` : '';
  const rated = list.filter(p => p.hygiene_rating != null && /^[0-5]$/.test(String(p.hygiene_rating)));
  const fives = rated.filter(p => String(p.hygiene_rating) === '5').length;
  const fsaTxt = rated.length >= 3 ? `Of these, ${rated.length} have a food hygiene rating from East Hampshire District Council, and ${fives} of those scored the top rating of 5.` : '';
  const withH = list.filter(p => p.hours && typeof p.hours === 'object');
  const sun = withH.filter(p => p.hours.sun && !/closed/i.test(p.hours.sun)).length;
  const hTxt = withH.length >= 3 ? `We have opening hours for ${withH.length}${sun ? `, and ${sun} open on Sundays` : ''}.` : '';
  const web = list.filter(p => p.website).length;
  const webTxt = n >= 4 ? `${web} of the ${n} have their own website or booking page linked.` : '';
  return `<p class="cat-intro">There ${n === 1 ? 'is' : 'are'} ${n} ${lc} listed in Whitehill, Bordon and the nearby villages. ${[areaTxt, fsaTxt, hTxt, webTxt].filter(Boolean).join(' ')} Details come from official records and the businesses themselves, and anyone can report a change from the listing page.</p>`;
}
const catBySlug = Object.fromEntries(CATS.map(c => [c.name, c]));
const AREAS = ['Bordon', 'Whitehill', 'Lindford', 'Headley', 'Headley Down', 'Kingsley', 'Oakhanger', 'Standford', 'Frith End', 'Blackmoor', 'Passfield', 'Conford'];

const ICONS = {
  tree: '<path d="M10 2l5 7h-3l4 5H4l4-5H5zM10 14v4"/>',
  bag: '<path d="M5 8h10l-1 9H6zM7.5 8V6a2.5 2.5 0 0 1 5 0v2"/>',
  glass: '<path d="M6 3h8l-1 7a3 3 0 0 1-6 0zM10 13v4M7 17h6"/>',
  cup: '<path d="M4 7h10v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM14 8h1.5a2 2 0 0 1 0 4H14"/>',
  cart: '<path d="M3 4h2l2 9h8l2-6H6M8 17h.01M14 17h.01"/>',
  shop: '<path d="M3 8l1.5-4h11L17 8M4 8v9h12V8M3 8h14"/>',
  chef: '<path d="M6 10a3 3 0 1 1 2-5 3 3 0 0 1 4 0 3 3 0 1 1 2 5v6H6z"/>',
  leaf: '<path d="M4 16C4 8 9 4 16 4c0 7-4 12-12 12zM4 16l7-7"/>',
  bed: '<path d="M3 15V6M3 11h14v4M17 15v-3a2 2 0 0 0-2-2H9v1"/>',
  spa: '<path d="M10 16c-3.5 0-6-2.2-6-5 2.5 0 4.5 1 6 3 1.5-2 3.5-3 6-3 0 2.8-2.5 5-6 5zM10 14c-1.6-1.8-1.6-5.2 0-8 1.6 2.8 1.6 6.2 0 8z"/>',
  hammer: '<path d="M11 4l5 5-2 2-5-5zM9.5 7.5L3 14l3 3 6.5-6.5"/>',
  balloon: '<path d="M10 3a5 5 0 0 1 5 5c0 3.5-3 6-5 6s-5-2.5-5-6a5 5 0 0 1 5-5zM10 14l-1 2h2zM10 16c0 1.5-1 2-2 2.5"/>',
  scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="14" r="2.5"/><path d="M8 7.5l9 7M8 12.5l9-7"/>',
  health: '<path d="M10 16.5s-6-3.6-6-8.2A3.3 3.3 0 0 1 10 6a3.3 3.3 0 0 1 6 2.3c0 4.6-6 8.2-6 8.2z"/>',
  car: '<path d="M3 13v-2l2-5h10l2 5v2zM3 13v2h2.5v-2M14.5 13v2H17v-2M6 10.5h.01M14 10.5h.01"/>',
  run: '<path d="M4 8v4M16 8v4M6 6v8M14 6v8M6 10h8"/>',
  tool: '<path d="M12.5 3.5a3.5 3.5 0 0 0-3.3 4.6L3.5 13.8 6.2 16.5l5.7-5.7a3.5 3.5 0 0 0 4.6-3.3l-2 2-2.2-.5-.5-2.2z"/>',
  home: '<path d="M3 9l7-5 7 5M5 8v8h10V8M8.5 16v-4h3v4"/>',
  scales: '<path d="M10 3v14M6 17h8M4 6h12M4 6l-2 5a2.5 2.5 0 0 0 4 0zM16 6l-2 5a2.5 2.5 0 0 0 4 0z"/>',
  key: '<circle cx="7" cy="12" r="3.5"/><path d="M9.5 9.5L16 3M13.5 5.5l2 2M12 7l1.5 1.5"/>',
  info: '<circle cx="10" cy="10" r="7"/><path d="M10 9v5M10 6.5h.01"/>',
  bus: '<path d="M4 4h12v10H4zM4 9h12M6.5 16.5h.01M13.5 16.5h.01M5 14v2.5M15 14v2.5"/>',
  paw: '<circle cx="6" cy="8" r="1.6"/><circle cx="10" cy="5.5" r="1.6"/><circle cx="14" cy="8" r="1.6"/><path d="M10 10c-2.5 0-4.5 2.5-4.5 4.5 0 1.5 1.5 2 2.5 1.6.8-.3 1.3-.6 2-.6s1.2.3 2 .6c1 .4 2.5-.1 2.5-1.6 0-2-2-4.5-4.5-4.5z"/>',
  van: '<path d="M2 6h10v8H2zM12 9h3.5l2.5 3v2h-6"/><circle cx="5.5" cy="15" r="1.5"/><circle cx="14.5" cy="15" r="1.5"/>',
  heart: '<path d="M10 17s-6-3.6-6-8a3.5 3.5 0 0 1 6-2.4A3.5 3.5 0 0 1 16 9c0 4.4-6 8-6 8z"/>',
  dove: '<path d="M10 17c-3-1.5-5-4-5-7a5 5 0 0 1 5-5 5 5 0 0 1 5 5c0 3-2 5.5-5 7zM10 5v12"/>',
  building: '<path d="M4 17V3h8v14M12 8h4v9M2 17h16M7 6h2M7 9h2M7 12h2"/>',
  calc: '<path d="M5 3h10v14H5zM7 6h6M7 10h.01M10 10h.01M13 10h.01M7 13h.01M10 13h.01M13 13h.01"/>',
  school: '<path d="M2 8l8-4 8 4-8 4zM5 9.5V14c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5V9.5M18 8v5"/>',
  pin: '<path d="M10 17s5-5 5-9a5 5 0 0 0-10 0c0 4 5 9 5 9z"/><circle cx="10" cy="8" r="1.8"/>',
};
const icon = (k, c = '#55C2C3', s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ICONS.pin}</svg>`;
const TREE = (s = 26, w = 2.2) => `<svg width="${s}" height="${s}" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 2.5 L8 8.5 M13 2.5 L18 8.5 M13 8 L5.5 15.5 M13 8 L20.5 15.5 M13 13.5 L3 23 M13 13.5 L23 23 M13 2.5 V23.5" stroke="#FF862F" stroke-width="${w}" stroke-linecap="round" fill="none"/></svg>`;

// "Atlantis Fish Bar 28 Petersfield Road, Whitehill, Bordon" -> "28 Petersfield Road, Whitehill, Bordon"
function cleanAddress(p) {
  let a = p.address || '';
  const n = p.name.replace(/\b(limited|ltd)\b\.?/ig, '').trim();
  for (const pre of [p.name, n, n.replace(/^the\s+/i, '')]) {
    if (pre && a.toLowerCase().startsWith(pre.toLowerCase() + ' ')) { a = a.slice(pre.length + 1); break; }
  }
  return a;
}
const DAYS = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];
const fsaBadge = p => {
  const r = p.hygiene_rating;
  if (!/^[0-5]$/.test(r || '')) return r === 'AwaitingInspection' ? '<span class="fsa">Food hygiene: awaiting inspection</span>' : '';
  return `<span class="fsa"><i class="${+r <= 2 ? 'lo' : ''}">${r}</i>Food hygiene rating</span>`;
};

// ------------------------------------------------------------------ layout
const TABS = [['Home', '/', 'home'], ['Near me', '/near/', 'pin'], ['Search', '/search/', 'search'], ['Saved', '/saved/', 'heart'], ['Account', '/account/', 'user']];
const ic = (d) => `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const TAB_ICONS = {
  home: ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
  pin: ic('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  search: ic('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  heart: ic('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'),
  user: ic('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>'),
};
const NAV = [['Takeaways', '/takeaways/'], ['Pubs & bars', '/pubs-and-bars/'], ['Cafés', '/cafes-and-restaurants/'], ['Shops', '/shops/'], ['Hair & beauty', '/hair-and-beauty/'], ["What's on", '/whats-on/'], ['Sport', '/sport/'], ['Ask the town', '/ask/']];
const DW_TILE = `<section class="dw-tile-wrap"><div class="wrap"><div class="dw-tile">
  <div class="dw-tile-art" aria-hidden="true"><span></span><span></span><span></span></div>
  <div class="dw-tile-txt"><p class="eyebrow">For local businesses</p><h2>See your new website before you pay a penny</h2><p>Every local business on woolmer has a free mock-up website waiting. Find yours and tap <b>See your mock-up site</b>. Dunnworks, the Bordon studio that built woolmer, can make it real from £750, with no monthly fees.</p></div>
  <div class="dw-tile-cta"><a class="btn btn-fountain" href="/search/">Find my business</a><a class="btn btn-ghost-l" href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=tile">dunnworks.io</a></div>
</div></div></section>`;

function page({ title, desc, path: p, body, head = '', scripts = '', noindex = false, jsonld = null }) {
  const url = SITE + p;
  const graph = [].concat(jsonld || []);
  const cm = !noindex && /<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/.exec(body);
  if (cm) {
    const parts = cm[1].split(/\s*\/\s*(?=<a |[^<\/]*$)/).map(x => x.trim()).filter(Boolean);
    const items = parts.map((x, i) => { const m = /<a href="([^"]+)">([\s\S]*?)<\/a>/.exec(x); const nm = (m ? m[2] : x).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim(); return { '@type': 'ListItem', position: i + 1, name: nm, item: m ? SITE + m[1] : url }; }).filter(x => x.name);
    if (items.length > 1) graph.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items });
  }
  jsonld = graph.length ? (graph.length === 1 ? graph[0] : graph) : null;
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="woolmer">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta name="theme-color" content="#0C243C">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${p === '/' ? '<link rel="preload" as="image" href="/assets/img/hero-broxhead-960.webp" media="(max-width:800px)"><link rel="preload" as="image" href="/assets/img/hero-broxhead-1920.webp" media="(min-width:801px)">' : ''}
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="woolmer">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
${head}
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-h">
  <div class="wrap">
    <a class="logo" href="/" aria-label="woolmer home">${TREE()}<b>woolmer</b><small>the W&amp;B guide</small></a>
    <nav class="nav" id="nav" aria-label="Main">${NAV.filter(([, h]) => REV || h !== "/ask/").map(([t, h]) => `<a href="${h}"${p.startsWith(h) ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
    <div class="h-actions">
      <a class="btn btn-ghost btn-sm" href="/account/" data-acct>Sign in</a>
      <a class="btn btn-navy btn-sm" href="/business/">List your business</a>
      <button class="menu-btn" type="button" aria-label="Menu" aria-controls="nav" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 5h12M3 9h12M3 13h12" stroke="#0C243C" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    </div>
  </div>
</header>
<script>(function(){try{var t=JSON.parse(localStorage.getItem(${JSON.stringify('sb-' + new URL(SB_URL).hostname.split('.')[0] + '-auth-token')})||'null');if(!t||!t.user)return;document.documentElement.classList.add('signed-in');var a=document.querySelector('[data-acct]');if(a){a.textContent='My profile';a.setAttribute('aria-label','My profile');var v=localStorage.getItem('wb_av');if(v&&/^https:\\/\\//.test(v)){var i=document.createElement('img');i.className='h-av';i.alt='';i.src=v;a.prepend(i);}}}catch(e){}})();</script>
<div class="evstrip" id="evstrip" hidden></div>
<main id="main">
${body}
${p.startsWith('/p/') || p.startsWith('/admin') || p.startsWith('/account') ? '' : DW_TILE}
</main>
<footer class="site-f">
  <div class="wrap">
    <div style="max-width:320px">
      <span class="logo">${TREE(22)}<b>woolmer</b></span>
      <p style="margin:12px 0 0">An independent guide to Whitehill &amp; Bordon, built by people who live here. Named after the <a href="/#why-woolmer">Royal Forest of Woolmer</a>.</p>
    </div>
    <div class="cols">
      <div><strong>Explore</strong>${CATS.slice(0, 5).map(c => `<a href="/${c.slug}/">${esc(c.name)}</a>`).join('')}<a href="/whats-on/">What's on</a><a href="/this-weekend/">This weekend</a><a href="/kids/">Things to do with kids</a><a href="/christmas/">Christmas events</a><a href="/free-things-to-do/">Free things to do</a><a href="/sport/">Local sport</a><a href="/newsletter/">The woolmer newsletter</a><a href="/local/">Bins, tip &amp; local info</a><a href="/search/">Search</a></div>
      <div><strong>Businesses</strong><a href="/business/">Claim your listing</a><a href="/add/">Add your business</a><a href="/account/">Owner sign in</a></div>
      <div><strong>Follow</strong><a href="https://www.facebook.com/woolmer.info" rel="me noopener" target="_blank">Facebook</a><a href="https://www.instagram.com/woolmer.info" rel="me noopener" target="_blank">Instagram</a><a href="https://www.tiktok.com/@woolmer.info" rel="me noopener" target="_blank">TikTok</a></div>
      <div><strong>woolmer</strong><a href="/guidelines/">Review guidelines</a><a href="/terms/">Terms</a><a href="/privacy/">Privacy</a><a href="mailto:info@woolmer.info">info@woolmer.info</a></div>
    </div>
    <div class="dw-credit"><span>Website by <a href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=footer">Dunnworks</a>, a Bordon web designer.</span> <a class="dw-cta" href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=footer">Need a website for your business? From £750 →</a></div>
    <p class="small">Food hygiene ratings and some business details come from the Food Standards Agency and contain public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>. Some other listings use data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, available under the <a href="https://opendatacommons.org/licenses/odbl/">Open Database Licence</a>. woolmer is free for every business and sells no placements: the order of listings is never paid for. © ${new Date().getFullYear()} woolmer</p>
  </div>
</footer>
<script>window.WB={url:${JSON.stringify(SB_URL)},key:${JSON.stringify(SB_KEY)}};</script>
<div class="install" id="install" hidden><span class="ico">${TREE(22)}</span><p>Get the free woolmer app on your phone.</p><button class="btn btn-fountain btn-sm" type="button" data-install hidden>Install</button><button class="x" type="button" data-close aria-label="Not now">×</button></div>
<nav class="tabbar" aria-label="App">${TABS.map(([t, h, ic]) => `<a href="${h}"${(h === '/' ? p === '/' : p.startsWith(h)) ? ' aria-current="page"' : ''}>${TAB_ICONS[ic]}<span${h === '/account/' ? ' data-acct-tab' : ''}>${t}</span></a>`).join('')}</nav>
<script src="/assets/site.js" defer></script>
<script src="/assets/app.js" defer></script>
<script src="/assets/events.js" defer></script>
<script>if(document.documentElement.classList.contains('signed-in'))document.querySelectorAll('[data-acct-tab]').forEach(function(x){x.textContent='Profile';});</script>
${scripts}
</body>
</html>`;
}

// ------------------------------------------------------------------ components
const photo1 = p => Array.isArray(p.photos) && p.photos[0] && /^https:\/\//.test(p.photos[0].src || '') ? p.photos[0] : null;
function artHtml(p) {
  const c = catBySlug[p.category], ph = photo1(p), ico = c && ICONS[c.icon];
  if (ph) return `<div class="art has-photo"><img src="${esc(ph.src)}" alt="${esc(ph.alt || p.name)}" loading="lazy" decoding="async">`;
  return `<div class="art art-c" data-cat="${esc(c ? c.slug : '')}">${ico ? `<svg class="art-ico" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ico}</svg>` : ''}<span class="initial" aria-hidden="true">${esc(p.name.replace(/^the\s+/i, '')[0] || '')}</span>`;
}
// cuisine tiles on the Takeaways page, worked out from each place's tags
const TAKEAWAY_TYPES = [
  ['pizza', 'Pizza', '🍕', /pizza/i], ['indian', 'Indian', '🍛', /indian|curry/i], ['chinese', 'Chinese', '🥡', /chinese/i],
  ['fish', 'Fish & chips', '🐟', /fish and chips|chippy/i], ['kebab', 'Kebab', '🥙', /kebab/i], ['burgers', 'Burgers', '🍔', /burger/i],
  ['chicken', 'Chicken', '🍗', /chicken|wings/i], ['asian', 'Thai & Japanese', '🍜', /thai|japanese|sushi/i], ['mexican', 'Mexican', '🌯', /mexican|burrito/i],
  ['bakery', 'Breakfast & bakes', '🥐', /bakery|breakfast|baguette|sandwich/i],
];
const placeTypes = p => TAKEAWAY_TYPES.filter(t => (p.tags || []).some(x => t[3].test(x))).map(t => t[0]);

function card(p, stat) {
  const c = catBySlug[p.category];
  const sub = [c ? c.name : p.category, p.area].filter(Boolean).join(' · ');
  return `<a class="card" href="/p/${p.slug}/" data-slug="${p.slug}" data-area="${esc(p.area || '')}" data-types="${placeTypes(p).join(' ')}" data-fsa="${/^[0-5]$/.test(p.hygiene_rating || '') ? p.hygiene_rating : ''}"${p.claimed ? ' data-v="1"' : ''} data-name="${esc(p.name.toLowerCase())}">
  ${artHtml(p)}${isFeatured(p) ? '<span class="badge badge-f">Featured</span>' : p.claimed ? '<span class="badge badge-v">Owner-verified</span>' : ''}</div>
  <div class="body">
    <h3>${esc(p.name)}</h3>
    <span class="meta">${esc(sub)}</span>
    ${stat && stat.reviews ? `<span class="meta"><span class="stars">★ ${stat.rating}</span> from ${stat.reviews} review${stat.reviews > 1 ? 's' : ''}</span>` : ''}
    <div class="tags">${fsaBadge(p)}${(p.tags || []).slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
  </div>
</a>`;
}
const sortPlaces = (a, b) => (isFeatured(b) - isFeatured(a)) || (b.claimed - a.claimed) || a.name.localeCompare(b.name);

const suMini = src => `<form class="su-mini" data-src="${src}" novalidate>
  <p class="su-mini-h"><strong>Get the woolmer newsletter</strong> Every local event for the month ahead, new places and a local spotlight, on the last Friday of each month. Free, and you can unsubscribe in one click.</p>
  <div class="su-mini-row"><label class="sr" for="su-mini-email">Email address</label><input id="su-mini-email" name="email" type="email" autocomplete="email" required maxlength="200" placeholder="Your email address"><button class="btn btn-navy" type="submit">Sign me up</button></div>
  <div class="su-lists"><label class="check"><input type="checkbox" name="want_monthly" checked><span>Monthly newsletter</span></label><label class="check"><input type="checkbox" name="want_weekly"><span>Weekly round-up on Thursdays too</span></label></div>
  <label class="check"><input type="checkbox" name="consent" required><span>I'm happy for woolmer to email me. <a href="/privacy/">Privacy</a></span></label>
  <label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>
  <p class="msg" role="status" aria-live="polite"></p>
</form>`;

const signupBlock = `<section class="sec" id="signup"><div class="wrap"><div class="panel" style="display:flex;flex-wrap:wrap;gap:36px">
  <div style="flex:1 1 280px;min-width:0"><h2>The woolmer newsletter</h2><p class="muted">On the last Friday of each month: every local event for the month ahead, new places, a local spotlight and news worth knowing. Want more? Add the short weekly round-up on Thursdays. Unsubscribe in one click. Run a local business? Tell us and we'll help you get your listing looking its best.</p></div>
  <form class="form" id="su-form" style="flex:2 1 400px;min-width:0" novalidate>
    <div class="seg" role="group" aria-label="I am"><button type="button" data-kind="resident" aria-pressed="true">I live locally</button><button type="button" data-kind="business" aria-pressed="false">I run a business</button></div>
    <div class="row2"><label>Your name<input name="name" autocomplete="name" maxlength="120"></label><label>Email<input name="email" type="email" autocomplete="email" required maxlength="200"></label></div>
    <div class="biz-only" hidden><div class="row2"><label>Business name<input name="business_name" autocomplete="organization" maxlength="160"></label><label>Phone (optional)<input name="phone" type="tel" autocomplete="tel" maxlength="40"></label></div></div>
    <label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>
    <div class="su-lists"><label class="check"><input type="checkbox" name="want_monthly" checked><span>Monthly newsletter (last Friday of the month)</span></label><label class="check"><input type="checkbox" name="want_weekly"><span>Weekly round-up (Thursdays)</span></label></div>
    <label class="check"><input type="checkbox" name="consent" required><span>I'm happy for woolmer to email me. You can ask us to delete your details any time. <a href="/privacy/">Privacy</a>.</span></label>
    <button class="btn btn-navy" type="submit" style="align-self:flex-start">Sign me up</button>
    <p class="msg" role="status" aria-live="polite"></p>
  </form>
</div></div></section>`;

const whyBlock = `<section class="sec" id="why-woolmer"><div class="wrap"><div class="why-card">
  <div class="why-l dk">${TREE(56, 1.8)}<div><p class="eyebrow">Why "woolmer"?</p><h2>Named after the forest we all live in.</h2></div></div>
  <div class="why-r">
    <p>Long before the Army arrived, before the regeneration and long before Bordon had a high street, this whole area was the <strong>Royal Forest of Woolmer</strong>, open heath and woodland where kings came to hunt deer. Edward I hunted here in the 13th century, and Gilbert White wrote about "Wolmer Forest", the old spelling, in his Natural History of Selborne.</p>
    <p>In the 1860s the forest was enclosed and turned into Army training land. That brought the camps at Bordon and Longmoor, and Bordon grew from a hamlet of about a hundred people into the town we know.</p>
    <p>The name never left. It's on Woolmer Road, the Woolmer Trading Estate and the Woolmer Forest Heritage Society, and the protected heathland is still on our doorstep. We chose it so the guide belongs to all of us, in Whitehill, Bordon, Lindford and Headley Down, and keeps the place's oldest name alive.</p>
  </div>
</div></div></section>`;

// ------------------------------------------------------------------ pages
function build(data) {
  const places = data.places.map(p => ({ ...p, address_clean: cleanAddress(p) }));
  const stats = Object.fromEntries((data.stats || []).map(s => [s.id, s]));
  const settings = data.settings || {};
  REV = settings.reviews_enabled === true;
  const files = {};
  const byId = Object.fromEntries(places.map(p => [p.id, p]));
  const upcoming = (data.events || []).filter(e => evEnd(e) > new Date()).sort((a, b) => a.starts_at < b.starts_at ? -1 : 1);
  const sitemap = ['/', '/whats-on/', '/search/', '/ask/', '/business/', '/guidelines/', '/terms/', '/privacy/'];

  // home
  const counts = Object.fromEntries(CATS.map(c => [c.name, places.filter(p => p.category === c.name).length]));
  const featured = places.filter(isFeatured);
  const showcase = (featured.length ? featured : places.filter(p => p.category === 'Takeaways')).sort(sortPlaces);
  files['index.html'] = page({
    title: 'woolmer: the free guide to Whitehill & Bordon',
    desc: `Every takeaway, pub, café and shop in Whitehill & Bordon, plus what's on, bin days and local sport: ${places.length} businesses with hygiene ratings and opening hours.`,
    path: '/',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'woolmer', url: SITE + '/', logo: SITE + '/icons/icon-512.png', email: 'info@woolmer.info', sameAs: ['https://www.facebook.com/woolmer.info', 'https://www.instagram.com/woolmer.info', 'https://www.tiktok.com/@woolmer.info'], areaServed: ['Whitehill', 'Bordon', 'Lindford', 'Headley', 'Headley Down', 'Kingsley', 'Passfield'], description: 'Free independent guide to Whitehill & Bordon, Hampshire' }, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'woolmer', alternateName: 'woolmer, the Whitehill & Bordon guide', url: SITE + '/', potentialAction: { '@type': 'SearchAction', target: SITE + '/search/?q={q}', 'query-input': 'required name=q' } }],
    body: `<section class="hero hero-photo dk"><div class="hero-bg" aria-hidden="true"></div><div class="wrap">
  <p class="eyebrow">Whitehill · Bordon · Lindford · Headley Down · Passfield</p>
  <h1>Everything local, finally in <span>one place.</span></h1>
  <p class="lead">${places.length} local takeaways, pubs, cafés and shops, with maps, food hygiene ratings, opening hours and menus${REV ? ', and answers from people who live here' : ''}.</p>
  <div class="live" id="live" aria-live="polite" hidden></div>
  <form class="search" action="/search/" role="search" autocomplete="off"><label class="sr" for="q">Search woolmer</label><input id="q" name="q" type="search" placeholder="Try &quot;chippy&quot;, &quot;pub Headley&quot; or &quot;Lidl&quot;" role="combobox" aria-autocomplete="list" aria-controls="suggest" aria-expanded="false"><button class="btn btn-fountain" type="submit">Search</button><div class="suggest" id="suggest" role="listbox" hidden></div></form>
  <div class="chips"><a class="chip" href="/near/">📍 Near me</a><a class="chip" href="/local/">🗑️ Bin day &amp; local info</a>${CATS.slice(0, 5).map(c => `<a class="chip" href="/${c.slug}/">${esc(c.name)}</a>`).join('')}</div>
</div><p class="hero-credit">Photo: <a href="https://commons.wikimedia.org/wiki/File:Pond_on_Broxhead_Common,_Hampshire_-_geograph.org.uk_-_5927349.jpg" rel="nofollow">Pond on Broxhead Common</a> by John P Reeves, <a href="https://creativecommons.org/licenses/by-sa/2.0/" rel="nofollow">CC BY-SA 2.0</a></p></section>
<section class="sec sec-band"><div class="wrap">
  <div class="sec-head"><h2>What are you after?</h2><a href="/search/">Search everything</a></div>
  <div class="cats">${CATS.filter(c => counts[c.name] || c.open).map((c, i) => `<a class="cat" style="--i:${i}" href="/${c.slug}/"><span class="ico">${icon(c.icon)}</span><span><b>${esc(c.name)}</b><span>${counts[c.name] ? `${counts[c.name]} place${counts[c.name] > 1 ? 's' : ''}` : 'New: add yours free'}</span></span></a>`).join('')}</div>
</div></section>
<section class="sec" id="deals-home" hidden><div class="wrap">
  <div class="sec-head"><div><p class="eyebrow" style="color:var(--teal-d)">From local businesses</p><h2>Local deals</h2></div><a href="/business/">Post a deal free</a></div>
  <div class="deals" id="deals-list"></div>
</div></section>
<section class="sec" id="wo-home"${upcoming.length ? '' : ' hidden'}><div class="wrap">
  <div class="sec-head"><div><p class="eyebrow" style="color:var(--teal-d)">Coming up</p><h2>What's on</h2></div><a href="/whats-on/">All events</a></div>
  <div class="evs" id="wo-list" data-limit="6">${upcoming.slice(0, 6).map(e => evCard(e, byId)).join('')}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">${suMini('home')}</div></section>
<section class="sec"><div class="wrap">
  <div class="sec-head"><div><p class="eyebrow" style="color:var(--teal-d)">${featured.length ? 'Featured' : '<span data-night>Tonight, sorted</span>'}</p><h2>${featured.length ? 'Featured local businesses' : 'Takeaways'}</h2></div><a href="/takeaways/">All takeaways</a></div>
  <div class="grid" data-split="${featured.length ? 'today' : 'tonight'}" data-limit="8">${showcase.map((p, i) => card(p, stats[p.id]).replace('<a class="card"', i >= 8 ? '<a hidden class="card"' : '<a class="card"')).join('')}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="panel panel-dk dk" style="display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between">
  <div style="flex:1 1 420px"><h2>Run a local business?</h2><p style="margin:8px 0 0">Your business is probably already here. Claim it free to add your menu, opening hours, photos and contact details${REV ? ', and reply to reviews' : ''}.</p></div>
  <a class="btn btn-fountain" href="/business/">Claim your listing</a>
</div></div></section>
${whyBlock}
${signupBlock}`,
  });

  // categories
  for (const c of CATS) {
    const list = places.filter(p => p.category === c.name).sort(sortPlaces);
    if (!list.length && !c.open) continue;
    const areas = [...new Set(list.map(p => p.area).filter(Boolean))].sort((a, b) => AREAS.indexOf(a) - AREAS.indexOf(b));
    const pins = list.filter(p => p.lat && p.lng).map(p => ({ n: p.name, s: p.slug, lat: p.lat, lng: p.lng }));
    sitemap.push(`/${c.slug}/`);
    files[`${c.slug}/index.html`] = page({
      title: `${c.name} in Bordon & Whitehill | woolmer`,
      jsonld: list.length ? { '@context': 'https://schema.org', '@type': 'ItemList', name: `${c.name} in Whitehill & Bordon`, numberOfItems: list.length, itemListElement: list.slice(0, 50).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/p/${p.slug}/`, name: p.name })) } : null,
      desc: list.length ? `${list.length} ${c.name.toLowerCase()} in Bordon, Whitehill, Lindford, Headley and nearby, with maps, food hygiene ratings, opening hours${REV ? ' and local reviews' : ''}. Free and independent.` : `${c.name} in Bordon, Whitehill and nearby villages. Local businesses can add themselves to woolmer free.`,
      path: `/${c.slug}/`,
      head: pins.length ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">' : '',
      scripts: pins.length ? '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="" defer></script>' : '',
      body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${esc(c.name)}</nav><h1>${esc(c.name)} in Whitehill &amp; Bordon</h1><p>${esc(c.blurb)}.${list.length ? ` ${list.length} place${list.length > 1 ? 's' : ''}.` : ''}</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap">
  ${catIntro(c, list)}
  ${c.name === 'Takeaways' ? (() => { const used = TAKEAWAY_TYPES.map(t => [t, list.filter(p => placeTypes(p).includes(t[0])).length]).filter(x => x[1]); return `<div class="ty-row" role="group" aria-label="Type of food">${used.map(([t, n]) => `<button class="ty" type="button" data-type="${t[0]}" aria-pressed="false"><span class="ty-i" aria-hidden="true">${t[2]}</span><span class="ty-l">${esc(t[1])}</span><span class="ty-n">${n}</span></button>`).join('')}</div>
  <div class="chips ty-tog" role="group" aria-label="Only show"><button class="chip chip-l" type="button" data-only="open" aria-pressed="false">Open now</button><button class="chip chip-l" type="button" data-only="fsa" aria-pressed="false">Hygiene 4 or 5</button><button class="chip chip-l" type="button" data-only="v" aria-pressed="false">Owner-verified</button><span class="ty-count" id="ty-count" aria-live="polite"></span></div>`; })() : ''}
  <div class="chips" role="group" aria-label="Filter by area" style="margin:0 0 20px"><button class="chip chip-l" type="button" data-area="" aria-pressed="true">Everywhere</button>${areas.map(a => `<button class="chip chip-l" type="button" data-area="${esc(a)}" aria-pressed="false">${esc(a)}</button>`).join('')}</div>
  ${pins.length ? `<div class="map map-lg" id="map" data-pins="${esc(JSON.stringify(pins))}" role="region" aria-label="Map of ${esc(c.name.toLowerCase())}" style="margin-bottom:24px"></div>` : ''}
  ${list.length ? `<div class="grid" id="list" data-split="${c.name === 'Takeaways' ? 'tonight' : 'today'}">${list.map(p => card(p, stats[p.id])).join('')}</div>` : `<div class="panel empty-cat"><h2>Just opened</h2><p>We only list businesses that add themselves or that we can check from official records, so this section starts empty. Local ${esc(c.name.toLowerCase())} businesses can add themselves free in two minutes.</p></div>`}
  <div class="cat-ctas"><a class="panel cta-add" href="/add/?c=${encodeURIComponent(c.name)}"><b>Run a business like this?</b><span>Add it to woolmer free →</span></a><a class="panel cta-ask" href="/ask/"><b>Need a recommendation?</b><span>Ask the town and locals will answer →</span></a></div>
</div></section>`,
    });
  }

  // ---- hair & beauty: one menu page for hairdressers, barbers, nails, beauty and massage
  {
    const groups = [['Hair & barbers', 'Hairdressers, barbers and tattoos'], ['Health & beauty', 'Nails, beauty salons, aesthetics, massage and spas']].map(([n, b]) => [catBySlug[n], b, places.filter(p => p.category === n).sort(sortPlaces)]).filter(([c, , l]) => c && l.length);
    const all = groups.flatMap(([, , l]) => l);
    const pins = all.filter(p => p.lat && p.lng).map(p => ({ n: p.name, s: p.slug, lat: p.lat, lng: p.lng }));
    sitemap.push('/hair-and-beauty/');
    files['hair-and-beauty/index.html'] = page({
      title: 'Hair & beauty in Bordon & Whitehill: hairdressers, barbers, nails and salons | woolmer',
      desc: `${all.length} hairdressers, barbers, nail bars, beauty salons and massage therapists in Bordon, Whitehill, Lindford and nearby, with maps and opening hours.`,
      path: '/hair-and-beauty/',
      jsonld: { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Hair & beauty in Whitehill & Bordon', numberOfItems: all.length, itemListElement: all.slice(0, 50).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/p/${p.slug}/`, name: p.name })) },
      head: pins.length ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">' : '',
      scripts: pins.length ? '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="" defer></script>' : '',
      body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Hair &amp; beauty</nav><h1>Hair &amp; beauty in Whitehill &amp; Bordon</h1><p>Hairdressers, barbers, nail bars, beauty salons and massage. ${all.length} places.</p><div class="chips" style="margin-top:14px">${groups.map(([c, b, l]) => `<a class="chip" href="#${c.slug}">${esc(c.name === 'Health & beauty' ? 'Nails, beauty & massage' : c.name)} (${l.length})</a>`).join('')}</div></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap">
  ${pins.length ? `<div class="map map-lg" id="map" data-pins="${esc(JSON.stringify(pins))}" role="region" aria-label="Map of hair and beauty places" style="margin-bottom:24px"></div>` : ''}
  ${groups.map(([c, b, l]) => `<div class="sec-head" id="${c.slug}" style="margin-top:8px"><h2>${esc(c.name === 'Health & beauty' ? 'Nails, beauty & massage' : c.name)}</h2><a href="/${c.slug}/">See all</a></div><p class="muted" style="margin:-6px 0 16px">${esc(b)}</p><div class="grid" style="margin-bottom:32px">${l.map(p => card(p, stats[p.id])).join('')}</div>`).join('')}
  <div class="cat-ctas"><a class="panel cta-add" href="/add/?c=${encodeURIComponent('Health & beauty')}"><b>Run a salon or barbers?</b><span>Add it to woolmer free →</span></a><a class="panel cta-ask" href="/ask/"><b>Need a recommendation?</b><span>Ask the town and locals will answer →</span></a></div>
</div></section>`,
    });
  }

  // ---- landing pages for what local people actually search for
  {
    const londonDay = d => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d).slice(0, 10);
    const now = new Date(), base = new Date(londonDay(now) + 'T12:00:00Z'), dow = base.getUTCDay();
    const fri = new Date(base); fri.setUTCDate(base.getUTCDate() + (dow === 6 ? -1 : dow === 0 ? -2 : 5 - dow));
    const sun = new Date(fri); sun.setUTCDate(fri.getUTCDate() + 2);
    const wkStart = londonDay(fri), wkEnd = londonDay(sun);
    const mi = e => evMiles(e, e.place_id && byId[e.place_id]);
    const itemList = (name, evs) => ({ '@context': 'https://schema.org', '@type': 'ItemList', name, itemListElement: evs.slice(0, 30).map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + evPath(e), name: e.title })) });
    const dayGroups = evs => {
      const g = {}; evs.forEach(e => { (g[evShowDay(e)] = g[evShowDay(e)] || []).push(e); });
      return Object.keys(g).sort().map(d => `<h2 class="wo-h">${fmt(d + 'T12:00:00Z', { weekday: 'long', day: 'numeric', month: 'long' })}</h2><div class="evs">${g[d].map(e => evCard(e, byId)).join('')}</div>`).join('');
    };
    const LP = [
      { slug: 'this-weekend', h1: 'Things to do in Bordon this weekend', title: 'Things to do in Bordon this weekend | woolmer',
        desc: `What's on in Whitehill, Bordon and nearby this weekend (${fmt(wkStart + 'T12:00:00Z', { day: 'numeric', month: 'short' })}–${fmt(wkEnd + 'T12:00:00Z', { day: 'numeric', month: 'short' })}): shows, markets, family days, quizzes and live music within 15 miles.`,
        intro: 'Everything on this Friday, Saturday and Sunday in Whitehill &amp; Bordon and within about 15 miles, updated every hour.',
        pick: e => { const d = ukDay(e.starts_at); return d >= wkStart && d <= wkEnd && mi(e) <= 15; }, link: '/whats-on/?when=weekend&miles=15' },
      { slug: 'kids', h1: 'Things to do with kids in and around Bordon', title: 'Things to do with kids near Bordon | woolmer',
        desc: 'Family days out, kids’ shows, toddler groups, parks and play areas in Whitehill, Bordon and within 30 miles, updated every day.',
        intro: 'Toddler groups, family shows, holiday activities and days out, from the Phoenix to Birdworld. Everything here is marked good for kids by the organiser.',
        pick: e => evTagList(e).includes('kids'), link: '/whats-on/?only=kids', places: p => ['Kids & family', 'Parks & outdoors'].includes(p.category) },
      { slug: 'christmas', h1: `Christmas events near Bordon ${now.getFullYear()}`, title: `Christmas events near Bordon ${now.getFullYear()} | woolmer`,
        desc: 'Christmas markets, pantos, carols, Santa visits and festive days out in Whitehill, Bordon and within 30 miles.',
        intro: 'Pantos, Christmas markets, carol services, grottos and festive family days within half an hour of Bordon.',
        pick: e => evTagList(e).includes('christmas') || /christmas|festive|santa|panto|carol|nativity|grotto|winter wonderland/i.test(e.title), link: '/whats-on/' },
      { slug: 'free-things-to-do', h1: 'Free things to do in and around Bordon', title: 'Free things to do near Bordon | woolmer',
        desc: 'Free events, markets, walks, parks and family days in Whitehill, Bordon and within 30 miles. No tickets, no cost.',
        intro: 'Free events, plus the parks, commons and woods on our doorstep that cost nothing to enjoy.',
        pick: e => evTagList(e).includes('free'), link: '/whats-on/?only=free', places: p => p.category === 'Parks & outdoors' },
    ];
    for (const L of LP) {
      const evs = upcoming.filter(L.pick).slice(0, 60);
      const pl = L.places ? places.filter(L.places).sort(sortPlaces) : [];
      sitemap.push(`/${L.slug}/`);
      files[`${L.slug}/index.html`] = page({
        title: L.title, desc: L.desc, path: `/${L.slug}/`, jsonld: itemList(L.h1, evs),
        body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/whats-on/">What's on</a> / ${esc(L.h1)}</nav><h1>${esc(L.h1)}</h1><p>${L.intro}</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap">
  ${evs.length ? dayGroups(evs) : '<div class="panel"><p>Nothing listed yet. New events are added every day, so check back soon or <a href="/whats-on/">see everything on</a>.</p></div>'}
  <p style="margin-top:20px"><a class="btn btn-navy" href="${L.link}">Filter by distance and date</a></p>
</div></section>
${pl.length ? `<section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><h2>${L.slug === 'kids' ? 'Places to take the kids' : 'Parks, commons and woods'}</h2></div><div class="grid">${pl.map(p => card(p, stats[p.id])).join('')}</div></div></section>` : ''}
${signupBlock}`,
      });
    }
  }

  // areas
  for (const a of AREAS) {
    const list = places.filter(p => p.area === a).sort(sortPlaces);
    if (!list.length) continue;
    const slug = `area/${slugify(a)}`;
    sitemap.push(`/${slug}/`);
    const groups = CATS.map(c => [c, list.filter(p => p.category === c.name)]).filter(([, l]) => l.length);
    files[`${slug}/index.html`] = page({
      title: `${a}: local businesses and what's on | woolmer`,
      jsonld: { '@context': 'https://schema.org', '@type': 'ItemList', name: `Local businesses in ${a}`, itemListElement: list.slice(0, 50).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/p/${p.slug}/`, name: p.name })) },
      desc: `${list.length} takeaways, pubs, cafés, shops and services in ${a}, near Bordon, Hampshire, with maps, food hygiene ratings and opening hours.`,
      path: `/${slug}/`,
      body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${esc(a)}</nav><h1>${esc(a)}</h1><p>${list.length} local business${list.length > 1 ? 'es' : ''}.</p></div></section>
${groups.map(([c, l]) => `<section class="sec" style="padding-bottom:0"><div class="wrap"><div class="sec-head"><h2>${esc(c.name)}</h2><a href="/${c.slug}/">All ${esc(c.name.toLowerCase())}</a></div><div class="grid">${l.map(p => card(p, stats[p.id])).join('')}</div></div></section>`).join('')}
<div style="height:64px"></div>`,
    });
  }

  // places
  for (const p of places) {
    const c = catBySlug[p.category];
    const st = stats[p.id];
    sitemap.push(`/p/${p.slug}/`);
    const addr = [p.address_clean, p.postcode].filter(Boolean).join(', ');
    const hours = p.hours && typeof p.hours === 'object' ? p.hours : null;
    const menu = Array.isArray(p.menu) ? p.menu : null;
    const ld = {
      '@context': 'https://schema.org', '@type': p.category === 'Takeaways' || p.category === 'Cafés & restaurants' ? 'Restaurant' : p.category === 'Pubs & bars' ? 'BarOrPub' : p.category === 'Places to stay' ? 'LodgingBusiness' : 'LocalBusiness',
      name: p.name, url: `${SITE}/p/${p.slug}/`,
      address: { '@type': 'PostalAddress', streetAddress: p.address_clean || undefined, addressLocality: p.area || 'Bordon', postalCode: p.postcode || undefined, addressCountry: 'GB' },
      telephone: p.phone || undefined, sameAs: p.website ? [p.website] : undefined,
      geo: p.lat ? { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng } : undefined,
      aggregateRating: st && st.reviews ? { '@type': 'AggregateRating', ratingValue: st.rating, reviewCount: st.reviews } : undefined,
    };
    const near = p.lat ? places.filter(q => q.id !== p.id && q.category === p.category && q.lat).map(q => [q, miles(p, q)]).sort((a, b) => a[1] - b[1]).slice(0, 6) : [];
    const hrsFact = hours ? (() => { const open = DAYS.filter(([k]) => hours[k] && !/closed/i.test(hours[k])); return open.length ? `It's open ${open.length === 7 ? 'every day' : open.length + ' days a week'}${hours.mon && !/closed/i.test(hours.mon) ? `, with Monday hours of ${hours.mon}` : ''}.` : ''; })() : '';
    const intro = p.description ? '' : [`${p.name} is in ${p.area || 'Bordon'}, East Hampshire${addr ? `, at ${addr}` : ''}, and is listed on woolmer under ${(c ? c.name : p.category).replace(/&/g, 'and')}.`, hrsFact, /^[0-5]$/.test(p.hygiene_rating || '') ? `The Food Standards Agency gave it a food hygiene rating of ${p.hygiene_rating} out of 5${p.rated_on ? ` when it was inspected in ${new Date(p.rated_on).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}` : ''}.` : '', p.phone ? `You can call them on ${p.phone}.` : ''].filter(Boolean).join(' ');
    const dirUrl = p.lat ? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + addr)}`;
    if (wantsMockup(p)) files[`mockup/${p.slug}/index.html`] = mockupPage(p, { SITE, SB_URL, SB_KEY, iconSvg: c && ICONS[c.icon] ? `<svg viewBox="0 0 20 20" aria-hidden="true">${ICONS[c.icon]}</svg>` : '' });
    files[`p/${p.slug}/index.html`] = page({
      title: `${p.name}, ${p.area || 'Bordon'}: ${p.fhrs_id ? (menu && menu.length ? 'menu, opening hours and hygiene rating' : 'opening hours and food hygiene rating') : hours ? 'opening hours, phone and directions' : 'address, phone and directions'} | woolmer`,
      desc: p.description ? p.description.slice(0, 155) : (p.fhrs_id ? `${p.name} in ${p.area || 'Bordon'}${p.postcode ? ' (' + p.postcode + ')' : ''}: food hygiene rating ${/^[0-5]$/.test(p.hygiene_rating || '') ? p.hygiene_rating + ' out of 5' : 'pending'}, address and opening hours${REV ? ', plus local reviews' : ''}.` : `${p.name}, ${p.category.toLowerCase()} in ${p.area || 'Bordon'}${p.postcode ? ' (' + p.postcode + ')' : ''}: address, phone and opening hours${REV ? ', plus local reviews' : ''}.`),
      path: `/p/${p.slug}/`,
      jsonld: ld,
      head: p.lat ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">' : '',
      scripts: (p.lat ? '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="" defer></script>' : '') + '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js" defer></script><script src="/assets/place.js" defer></script>',
      body: `<section class="ph dk"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${c ? `<a href="/${c.slug}/">${esc(c.name)}</a>` : esc(p.category)} / ${esc(p.name)}</nav>
  <div class="pnav" id="pnav" hidden></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${isFeatured(p) ? '<span class="badge badge-f">Featured</span>' : ''}${p.claimed ? '<span class="badge badge-v">Owner-verified listing</span>' : ''}<span id="open-now"></span></div>
  <h1>${esc(p.name)}</h1>
  <p>${esc([c ? c.name : p.category, addr].filter(Boolean).join(' · '))}</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">${p.phone ? `<a class="btn btn-fountain" href="tel:${esc(p.phone.replace(/\s+/g, ''))}">Call ${esc(p.phone)}</a>` : ''}<a class="btn btn-line" href="${esc(dirUrl)}" rel="noopener">Directions</a><button class="btn btn-line" type="button" data-save="${esc(p.slug)}" aria-pressed="false">♡ Save</button>${(() => { const menuLink = p.menu_url || (p.category === 'Takeaways' ? p.website : null); return (menuLink ? `<a class="btn btn-line" href="${esc(menuLink)}" rel="noopener nofollow" target="_blank">${['Hair & barbers', 'Health & beauty', 'Doctors, dentists & vets', 'Sport & fitness'].includes(p.category) ? 'Book online' : 'Menu &amp; order'}</a>` : '') + (p.website && (p.category === 'Takeaways' || p.website !== p.menu_url) ? `<a class="btn btn-line" href="${esc(p.website)}" rel="noopener nofollow" target="_blank">Website</a>` : ''); })()}</div>
</div></section>
<section class="sec" style="padding-top:28px"><div class="wrap"><div class="place-grid" id="place" data-id="${p.id}" data-slug="${esc(p.slug)}" data-name="${esc(p.name)}" data-k="${esc(c ? c.slug : '')}" data-cn="${esc(c ? c.name : p.category)}" data-ty="${esc(JSON.stringify(placeTypes(p).map(k => [k, TAKEAWAY_TYPES.find(t => t[0] === k)[1]])))}" ${hours ? `data-hours='${esc(JSON.stringify(hours))}'` : ''}>
  <div class="place-main">
    <div id="deal-slot"></div>
    ${photo1(p) ? `<figure class="place-photo"><img src="${esc(photo1(p).src)}" alt="${esc(photo1(p).alt || p.name)}"><figcaption>${photo1(p).link ? `<a href="${esc(photo1(p).link)}" rel="nofollow noopener" target="_blank">Photo</a>` : 'Photo'}${photo1(p).credit ? ' by ' + esc(photo1(p).credit) : ''}${photo1(p).lic ? ', ' + esc(photo1(p).lic) : ''}</figcaption></figure>` : ''}
    ${p.description ? `<div class="panel"><h2>About</h2><p style="margin:0">${esc(p.description)}</p>${(p.tags || []).length ? `<div class="tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}</div>` : ''}
    ${intro ? `<div class="panel"><h2>About ${esc(p.name)}</h2><p style="margin:0">${esc(intro)}</p></div>` : ''}
    ${menu && menu.length ? `<div class="panel" id="menu"><h2>Menu</h2>${menu.map(s => `<div class="menu-sec"><h3>${esc(s.section)}</h3>${(s.items || []).map(i => `<div class="menu-item"><span>${esc(i.name)}${i.desc ? `<small>${esc(i.desc)}</small>` : ''}</span>${i.price ? `<strong>£${esc(String(i.price).replace(/^£/, ''))}</strong>` : ''}</div>`).join('')}</div>`).join('')}<p class="muted" style="font-size:13px;margin:14px 0 0">Prices set by the business.${p.fhrs_id ? ' Check allergens with them before you order.' : ' Check with them before you book.'}</p></div>` : ''}
    <div class="panel" id="reviews"><h2>Local reviews</h2><div id="reviews-list"><p class="muted">Loading reviews…</p></div><div id="review-cta"></div><div class="rv-else"><p class="meta">Read what people say elsewhere</p><div class="rv-links"><a class="rv-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(p.name + ' ' + (p.postcode || p.area || 'Bordon'))}" rel="noopener nofollow" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg><span>Google Maps</span></a><a class="rv-link" href="https://www.tripadvisor.co.uk/Search?q=${encodeURIComponent(p.name + ' ' + (p.postcode || p.area || 'Bordon'))}" rel="noopener nofollow" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/></svg><span>Tripadvisor</span></a></div></div></div>
    <div class="panel" id="questions"><h2>Questions</h2><div id="q-list"><p class="muted">Loading…</p></div><div id="q-cta"></div></div>
    ${near.length ? `<div class="panel"><h2>Nearby in ${esc(c ? c.name : p.category)}</h2><ul class="near-list" style="margin:0;padding-left:18px">${near.map(([q, d]) => `<li><a href="/p/${q.slug}/">${esc(q.name)}</a>, ${esc(q.area || 'Bordon')} <span class="muted">(${d < 0.1 ? 'next door' : d.toFixed(1) + ' miles'})</span></li>`).join('')}</ul></div>` : ''}
  </div>
  <aside class="place-side">
    <div class="panel pmore" id="pmore" hidden></div>
    ${specialHours(p)}${hours ? `<div class="panel"><h2 style="font-size:22px">Opening hours</h2><table class="hours"><tbody>${DAYS.map(([k, d]) => `<tr data-day="${k}"><td>${d}</td><td>${esc(hours[k] || 'Closed')}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <div class="panel"><div class="facts">
      ${addr ? `<div><strong>Address</strong><br>${esc(addr)}</div>` : ''}
      ${p.phone ? `<div><strong>Phone</strong><br><a href="tel:${esc(p.phone.replace(/\s+/g, ''))}">${esc(p.phone)}</a></div>` : ''}
      ${p.email ? `<div><strong>Email</strong><br><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></div>` : ''}
      ${p.hygiene_rating ? `<div><strong>Food hygiene</strong><br>${fsaBadge(p) || esc(p.hygiene_rating)}${p.rated_on ? `<br><span class="muted" style="font-size:13px">Inspected ${new Date(p.rated_on).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. <a href="https://ratings.food.gov.uk/business/${p.fhrs_id}" rel="noopener">See it on the FSA site</a></span>` : ''}</div>` : ''}
    </div></div>
    ${p.lat ? `<div class="map" id="map" data-pins="${esc(JSON.stringify([{ n: p.name, s: p.slug, lat: p.lat, lng: p.lng }]))}" role="region" aria-label="Map showing ${esc(p.name)}"></div>` : ''}
    ${p.claimed ? `<p class="muted" style="font-size:13px;margin:0">This listing is managed by the business. Spotted something wrong? <button class="linkish" type="button" data-report="listing" data-id="${p.id}">Report it</button></p>`
      : `<div class="panel accuracy"><h2 style="font-size:20px;margin:0 0 6px">Are these details right?</h2><p style="margin:0 0 12px">We gather these details from across the internet, including Google, the Food Standards Agency and the business's own pages. It's what customers see when they search for ${esc(p.name)}, so if anything here is wrong or out of date, it's probably wrong elsewhere too.</p><p style="margin:0 0 14px">Tell us and we'll fix it here for free. And if you run ${esc(p.name)}, Dunnworks, the Bordon studio behind woolmer, can build you a new website that gets your details right everywhere.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-navy btn-sm" type="button" data-report="listing" data-id="${p.id}">Tell us what's wrong</button><a class="btn btn-ghost btn-sm" href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=accuracy&utm_content=${encodeURIComponent(p.slug)}">Get a website that's right</a></div></div>
      <div class="panel panel-dk dk"><h2 style="font-size:24px">Is this your business?</h2><p>Claim it free to add your menu, opening hours, photos and phone number${REV ? ', and reply to reviews' : ''}.</p><a class="btn btn-fountain" href="/claim/?p=${esc(p.slug)}">Claim this listing</a></div>`}
    ${wantsMockup(p) ? `<div class="panel dw-nudge"><p class="eyebrow" style="color:var(--teal-d)">${p.website ? 'Is this your business?' : 'No website yet?'}</p><p style="margin:6px 0 14px">${p.website ? `Dunnworks, the Bordon studio that built woolmer, has made a free concept of a fresh website for ${esc(p.name)}.` : `${esc(p.name)} doesn't have a website listed. Dunnworks, the Bordon studio that built woolmer, has made a free mock-up of what it could look like.`} Built for real from £750, with no monthly fees.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-navy btn-sm" href="/mockup/${esc(p.slug)}/">See your mock-up site</a><a class="btn btn-ghost btn-sm" href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=listing&utm_content=${encodeURIComponent(p.slug)}">Talk to Dunnworks</a></div></div>` : ''}
    ${suMini('listing')}
  </aside>
</div></div></section>`,
    });
  }

  // old category URLs
  for (const [from, to] of [['health-and-care', 'doctors-dentists-and-vets'], ['services', '']]) {
    const u = to ? `/${to}/` : '/';
    files[`${from}/index.html`] = `<!doctype html><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="https://woolmer.info${u}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${u}"><a href="${u}">This page has moved</a>`;
  }

  // Google Search Console verification (keep)
  files['googlea4112adde4b70e99.html'] = 'google-site-verification: googlea4112adde4b70e99.html';

  // local info
  {
    const byName = n => places.find(p => p.name === n);
    const L = (n, label) => { const p = byName(n); return p ? `<a href="/p/${p.slug}/">${esc(label || n)}</a>` : esc(label || n); };
  // local sport
  {
    const clubs = (data.sport || []).slice().sort((a, b) => (a.sort ?? 100) - (b.sort ?? 100));
    const sports = [...new Set(clubs.map(c => c.sport))];
    const ftLink = (code, label) => code ? `<div class="ft-embed" data-ft="${esc(code)}"><div id="lrep${esc(code)}">Loading ${esc(label.toLowerCase())}…</div></div>` : '';
    const card = c => {
      const pl = c.place_id && byId[c.place_id];
      const hasFt = c.ft_results || c.ft_fixtures || c.ft_table;
      const tabs = [['results', 'Results', c.ft_results], ['fixtures', 'Fixtures', c.ft_fixtures], ['table', 'Table', c.ft_table]].filter(t => t[2]);
      return `<article class="sp-club" data-sport="${esc(c.sport)}">
  <div class="sp-head"><span class="sp-badge sp-${slugify(c.sport)}">${esc(c.sport)}</span><span class="muted">${esc(c.area || '')}</span></div>
  <h2>${pl ? `<a href="/p/${pl.slug}/">${esc(c.name)}</a>` : esc(c.name)}</h2>
  ${c.league ? `<p class="sp-league">${esc(c.league)}</p>` : ''}
  ${c.blurb ? `<p class="muted">${esc(c.blurb)}</p>` : ''}
  ${hasFt ? `<div class="sp-tabs" role="tablist">${tabs.map((t, i) => `<button type="button" class="chip chip-l${i ? '' : ' on'}" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>${tabs.map((t, i) => `<div class="sp-pane" data-pane="${t[0]}"${i ? ' hidden' : ''}>${ftLink(t[2], t[1])}</div>`).join('')}<p class="sp-src">Live from <a href="https://fulltime.thefa.com" rel="noopener" target="_blank">FA Full-Time</a></p>`
        : `<p class="sp-wait">${c.sport === 'Cricket' ? 'Cricket results will show here when the season starts in April.' : 'Live results coming soon.'} Run this club? <a href="mailto:info@woolmer.info?subject=${encodeURIComponent('Results for ' + c.name)}">Send us your results feed</a> and they'll show here automatically, free.</p>`}
  <div class="sp-links">${c.results_url ? `<a class="btn btn-ghost btn-sm" href="${esc(c.results_url)}" rel="noopener" target="_blank">Fixtures &amp; results</a>` : ''}${c.website ? `<a class="btn btn-ghost btn-sm" href="${esc(c.website)}" rel="noopener" target="_blank">Club website</a>` : ''}</div>
</article>`;
    };
    files['sport/index.html'] = page({
      title: 'Local sport in Bordon: results and clubs | woolmer',
      desc: 'Latest results, fixtures and league tables for football and cricket clubs in Whitehill, Bordon, Headley, Liphook and Kingsley.',
      path: '/sport/',
      body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Sport</nav><h1>Local sport</h1><p>Results, fixtures and tables for the clubs on our doorstep, from Saturday's first team to Sunday's under-9s. Want to play? Every club here welcomes new members.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap">
  ${sports.length > 1 ? `<div class="chips sp-filter" role="group" aria-label="Sport"><button class="chip chip-l on" type="button" data-s="">All sports</button>${sports.map(s => `<button class="chip chip-l" type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
  <div class="sp-grid">${clubs.map(card).join('')}</div>
  <div class="panel sp-cta"><h2>Run a local club?</h2><p>Get your results, fixtures and league table on woolmer for free. For football, log in to FA Full-Time, go to <strong>Media &gt; Code snippets</strong>, and send us the codes for <strong>Club - Results</strong>, <strong>Club - Fixtures</strong> and your <strong>Table</strong>. They'll update here automatically every match day. Other sports: just email your results page.</p><a class="btn btn-navy" href="mailto:info@woolmer.info?subject=Club%20results%20on%20woolmer">Email info@woolmer.info</a></div>
  ${suMini('sport')}
</div></section>
<script>
(function(){
  document.querySelectorAll('.sp-filter [data-s]').forEach(function(b){b.onclick=function(){var s=b.dataset.s;document.querySelectorAll('.sp-filter [data-s]').forEach(function(x){x.classList.toggle('on',x===b);});document.querySelectorAll('.sp-club').forEach(function(c){c.hidden=!!s&&c.dataset.sport!==s;});};});
  document.querySelectorAll('.sp-club').forEach(function(card){card.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){card.querySelectorAll('[data-tab]').forEach(function(x){x.classList.toggle('on',x===b);});card.querySelectorAll('[data-pane]').forEach(function(p){p.hidden=p.dataset.pane!==b.dataset.tab;});};});});
  // FA Full-Time official embed: each snippet reads a global lrcode, so load them one at a time
  var q=[].slice.call(document.querySelectorAll('[data-ft]'));
  (function next(){var el=q.shift();if(!el)return;window.lrcode=el.dataset.ft;var s=document.createElement('script');s.src='https://fulltime.thefa.com/client/api/cs1.js';s.onload=s.onerror=function(){setTimeout(next,300);};document.body.appendChild(s);})();
})();
</script>`,
    });
    sitemap.push('/sport/');
  }
    sitemap.push('/local/');
    files['local/index.html'] = page({
      title: 'Bordon bin days, tip, buses and local info | woolmer', desc: 'Bin collection days, the Bordon tip, bus routes, GP surgeries, pharmacies and council contacts for Whitehill, Bordon and nearby villages.', path: '/local/',
      body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Local info</nav><h1>Local info</h1><p>The everyday stuff: bins, the tip, buses, doctors and who to call.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap info-grid">
  <div class="panel info"><span class="info-ico" aria-hidden="true">🗑️</span><h2>Bin day</h2>
    <p>East Hampshire District Council collects rubbish (green bin), recycling (black bin) and glass (glass box) every other week, and food waste every week. Put bins out by 6am on your collection day.</p>
    <p><a class="btn btn-navy btn-sm" href="https://www.easthants.gov.uk/bin-collections" rel="noopener" target="_blank">Find your bin day ↗</a></p>
    <ul class="info-list"><li><a href="https://www.easthants.gov.uk/your-bins" rel="noopener" target="_blank">What goes in which bin</a></li><li><a href="https://www.easthants.gov.uk/food-waste" rel="noopener" target="_blank">Food waste collections</a></li><li><a href="https://www.easthants.gov.uk/garden-waste" rel="noopener" target="_blank">Garden waste (paid service)</a></li><li>Missed bin? Report it by 4pm the next working day</li></ul></div>
  <div class="panel info"><span class="info-ico" aria-hidden="true">♻️</span><h2>The tip</h2>
    <p>${L('Bordon Recycling Centre (the tip)', 'Bordon Recycling Centre')}, Station Road. Open 7 days a week (closed Christmas Day, Boxing Day and New Year's Day). You must book a slot before you go.</p>
    <ul class="info-list"><li>9am to 4pm, October to February</li><li>9am to 5pm in March</li><li>9am to 6pm, April to September</li></ul>
    <p><a class="btn btn-navy btn-sm" href="https://www.hants.gov.uk/wasteandrecycling/recyclingcentres" rel="noopener" target="_blank">Book a tip slot ↗</a></p></div>
  <div class="panel info"><span class="info-ico" aria-hidden="true">🚌</span><h2>Buses</h2>
    <ul class="info-list"><li><b>13</b> Bordon, Alton, Basingstoke (now runs on Sundays too)</li><li><b>18</b> Bordon, Farnham, Aldershot</li><li><b>23</b> Liphook, Bordon, Haslemere</li><li><b>28</b> Bordon town service</li><li><b>418</b> and <b>737</b> college buses</li></ul>
    <p><a class="btn btn-navy btn-sm" href="https://www.stagecoachbus.com/" rel="noopener" target="_blank">Stagecoach timetables ↗</a> <a class="btn btn-ghost btn-sm" href="https://bustimes.org/" rel="noopener" target="_blank">Live times ↗</a></p></div>
  <div class="panel info"><span class="info-ico" aria-hidden="true">🩺</span><h2>Doctors and pharmacies</h2>
    <ul class="info-list"><li>${L('Woolmer Surgery')}, Forest Road</li><li>${L('Pinehill Surgery')}, Pinehill Road</li><li>${L('Forest Surgery')}, Forest Road</li><li>${L('Boots')}, Forest Centre</li><li>${L('Bordon Pharmacy')}, Forest Centre</li><li>${L('Nitespharma UK Limited', 'Nitespharma')}, High Street</li></ul>
    <p class="muted" style="font-size:14px;margin:0">Not an emergency but need help now? Call <b>111</b>. Emergency: <b>999</b>.</p></div>
  <div class="panel info"><span class="info-ico" aria-hidden="true">🏛️</span><h2>Councils</h2>
    <ul class="info-list"><li><a href="https://www.whitehilltowncouncil.gov.uk/" rel="noopener" target="_blank">Whitehill Town Council</a>: events, parks, allotments, Christmas lights</li><li><a href="https://www.easthants.gov.uk/" rel="noopener" target="_blank">East Hampshire District Council</a>: bins, council tax, planning, housing</li><li><a href="https://www.hants.gov.uk/" rel="noopener" target="_blank">Hampshire County Council</a>: roads, schools, libraries, the tip</li><li><a href="https://headleyparish.gov.uk/" rel="noopener" target="_blank">Headley Parish Council</a>: Headley, Headley Down, Lindford, Standford</li></ul></div>
  <div class="panel info"><span class="info-ico" aria-hidden="true">📞</span><h2>Useful numbers</h2>
    <ul class="info-list"><li>Police, non-emergency: <b>101</b></li><li>NHS non-emergency: <b>111</b></li><li>Power cut: <b>105</b></li><li>Gas emergency: <b>0800 111 999</b></li><li>${L('Citizens Advice')}, Pinehill Road</li><li>${L('Bordon Library')}, Forest Centre</li></ul></div>
</div>
<div class="wrap"><p class="muted" style="font-size:13px">Checked November 2026. Times and services change, so follow the links for the latest. Something wrong or missing? <a href="mailto:info@woolmer.info?subject=Local%20info">Tell us</a>.</p></div></section>`,
    });
  }

  // what's on
  const days = [...new Set(upcoming.map(evShowDay))].sort();
  files['whats-on/index.html'] = page({
    title: "What's on in Whitehill & Bordon — woolmer", desc: 'Live music, quizzes, markets, shows and family days in Whitehill & Bordon and within 30 miles, up to six months ahead.', path: '/whats-on/',
    jsonld: upcoming.length ? upcoming.slice(0, 30).map(e => { const pl = e.place_id && byId[e.place_id]; return { '@context': 'https://schema.org', '@type': 'Event', name: e.title, startDate: e.starts_at, endDate: evEnd(e).toISOString(), eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', description: e.details || undefined, location: { '@type': 'Place', name: pl ? pl.name : (e.venue || 'Whitehill & Bordon'), address: pl ? [pl.address_clean, pl.postcode].filter(Boolean).join(', ') || 'Whitehill & Bordon' : 'Whitehill & Bordon, Hampshire' } }; }) : null,
    body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / What's on</nav><h1>What's on</h1><p>Everything on in Whitehill &amp; Bordon, plus the best days out within 30 miles, up to six months ahead. Most of us will happily drive half an hour for a good show, market or family day, so we list those too. Use the distance buttons to keep it close to home.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap">
  <div class="chips wo-filter" role="group" aria-label="Show"><button class="chip chip-l on" data-f="all" type="button">Everything</button><button class="chip chip-l" data-f="today" type="button">Today</button><button class="chip chip-l" data-f="weekend" type="button">This weekend</button><button class="chip chip-l" data-f="week" type="button">Next 7 days</button><button class="chip chip-l" data-f="d15" type="button">Next 15 days</button><button class="chip chip-l" data-f="d30" type="button">Next 30 days</button><button class="chip chip-l" data-f="d60" type="button">Next 60 days</button></div>
  <div class="chips wo-dist" role="group" aria-label="How far"><span class="wo-dist-l">How far</span>${[5, 10, 15, 20, 25, 30].map(n => `<button class="chip chip-l${n === 30 ? ' on' : ''}" data-d="${n}" type="button">${n} miles</button>`).join('')}</div>
  <div class="chips wo-dist wo-only" role="group" aria-label="Only show"><span class="wo-dist-l">Only show</span><button class="chip chip-l" data-t="free" type="button">Free</button><button class="chip chip-l" data-t="kids" type="button">Good for kids</button></div>
  <div id="wo-all">${days.length ? days.map(d => `<div class="wo-day" data-day="${d}"><h2 class="wo-h">${fmt(d + 'T12:00:00Z', { weekday: 'long', day: 'numeric', month: 'long' })}</h2><div class="evs">${upcoming.filter(e => evShowDay(e) === d).map(e => evCard(e, byId)).join('')}</div></div>`).join('') : ''}</div>
  <p class="muted" id="wo-none"${days.length ? ' hidden' : ''}>Nothing listed yet. Running something? Email <a href="mailto:info@woolmer.info">info@woolmer.info</a> and we'll add it free.</p>
  ${suMini('whats-on')}
</div></section>`,
  });
  // one page per event
  for (const e of upcoming) {
    const pl = e.place_id && byId[e.place_id];
    const mi = evMiles(e, pl), where = pl ? pl.name : (e.venue || 'Whitehill & Bordon');
    const la = e.lat ?? (pl && pl.lat), lo = e.lng ?? (pl && pl.lng);
    const dirs = la != null && lo != null ? `https://www.google.com/maps/dir/?api=1&destination=${la},${lo}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([where, pl && pl.postcode, e.town].filter(Boolean).join(', '))}`;
    const st = new Date(e.starts_at), en = evEnd(e);
    const ics = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const icsEsc = x => String(x).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
    files[`whats-on/${evSlug(e)}/event.ics`] = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//woolmer//EN', 'BEGIN:VEVENT', `UID:${e.id}@woolmer.info`, `DTSTAMP:${ics(new Date())}`, ...(evDateOnly(e) ? [`DTSTART;VALUE=DATE:${ukDay(e.starts_at).replace(/-/g, '')}`, `DTEND;VALUE=DATE:${ukDay(new Date(new Date(e.ends_at || e.starts_at).getTime() + 864e5).toISOString()).replace(/-/g, '')}`] : [`DTSTART:${ics(st)}`, `DTEND:${ics(en)}`]), `SUMMARY:${icsEsc(e.title)}`, `LOCATION:${icsEsc([where, e.town].filter(Boolean).join(', '))}`, `DESCRIPTION:${icsEsc((e.details || '') + ' ' + SITE + evPath(e))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const more = upcoming.filter(x => x.id !== e.id && evMiles(x, x.place_id && byId[x.place_id]) <= Math.max(5, mi + 5)).slice(0, 4);
    const dateLine = fmt(e.starts_at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + (evDateOnly(e) ? 'times vary' : evTime(e)) + (e.ends_at && ukDay(e.ends_at) !== ukDay(e.starts_at) ? ` until ${fmt(e.ends_at, { weekday: 'short', day: 'numeric', month: 'short' })}` : '');
    const tl = evTagList(e);
    files[`whats-on/${evSlug(e)}/index.html`] = page({
      title: `${e.title}, ${fmt(e.starts_at, { day: 'numeric', month: 'short' })} — What's on near Bordon | woolmer`,
      desc: `${e.title} at ${where}${e.town ? ', ' + e.town : ''} on ${fmt(e.starts_at, { weekday: 'long', day: 'numeric', month: 'long' })}. ${e.details || ''}`.slice(0, 160),
      path: evPath(e),
      jsonld: { '@context': 'https://schema.org', '@type': 'Event', name: e.title, startDate: e.starts_at, endDate: en.toISOString(), eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', description: e.details || undefined, isAccessibleForFree: tl.includes('free') || undefined, url: SITE + evPath(e), location: { '@type': 'Place', name: where, address: pl ? [pl.address_clean, pl.postcode].filter(Boolean).join(', ') || 'Whitehill & Bordon' : [e.venue, e.town].filter(Boolean).join(', ') || 'Hampshire', ...(la != null ? { geo: { '@type': 'GeoCoordinates', latitude: la, longitude: lo } } : {}) } },
      body: `<section class="ph dk evp-hero"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/whats-on/">What's on</a></nav>
  <div class="evp-top"><div class="ev-date evp-date"><span>${fmt(e.starts_at, { weekday: 'short' })}</span><b>${fmt(e.starts_at, { day: 'numeric' })}</b><span>${fmt(e.starts_at, { month: 'short' })}</span></div>
  <div><p class="eyebrow" style="color:var(--fountain)">${esc(e.kind || 'Event')}${mi > 5 ? ` · ${Math.round(mi)} miles from Bordon` : ' · Bordon area'}</p><h1>${esc(e.title)}</h1>${evTagsHtml(e, 'ev-tags evp-tags')}</div></div></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap evp">
  <div class="evp-main">
    <dl class="evp-facts">
      <div><dt>When</dt><dd>${esc(dateLine)}</dd></div>
      <div><dt>Where</dt><dd>${pl ? `<a href="/p/${pl.slug}/">${esc(pl.name)}</a>` : esc(e.venue || 'Whitehill & Bordon')}${e.town ? `, ${esc(e.town)}` : ''}${mi > 5 ? `<br><span class="muted">About ${Math.round(mi)} miles from Bordon</span>` : ''}</dd></div>
      ${e.price ? `<div><dt>Price</dt><dd>${esc(e.price)}</dd></div>` : ''}
    </dl>
    ${e.details ? `<p class="evp-det">${esc(e.details)}</p>` : ''}
    <div class="evp-acts">${e.url ? `<a class="btn btn-navy" href="${esc(e.url)}" rel="nofollow noopener" target="_blank">${tl.includes('book') || /£/.test(e.price || '') ? 'Tickets and details' : 'More details'}</a>` : ''}<button class="btn btn-ghost" type="button" data-save-ev="${esc(e.id)}" aria-pressed="false">♡ Save</button><a class="btn btn-ghost" href="event.ics" rel="nofollow" download>Add to calendar</a><a class="btn btn-ghost" href="${esc(dirs)}" rel="noopener" target="_blank">Directions</a><button class="btn btn-ghost" type="button" data-share>Share</button></div>
    <p class="muted" style="font-size:13px;margin-top:18px">Details can change, so check with the organiser before you set off. Running this event? <a href="mailto:info@woolmer.info?subject=${encodeURIComponent('Event: ' + e.title)}">Tell us about changes</a>.</p>
    ${suMini('event')}
  </div>
  ${more.length ? `<aside class="evp-more"><h2 class="wo-h" style="font-size:22px">Also coming up</h2><div class="evs evs-1">${more.map(x => evCard(x, byId)).join('')}</div><a href="/whats-on/">See everything on</a></aside>` : ''}
</div></section>
<script>document.querySelectorAll('[data-share]').forEach(function(b){b.onclick=function(){var d={title:document.title,url:location.href};if(navigator.share)navigator.share(d).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){b.textContent='Link copied';});};});</script>`,
    });
    sitemap.push(evPath(e));
  }
  // past events (last 30 days): keep the page so links and searches don't hit a 404, but tell Google not to index it
  for (const e of (data.events || []).filter(x => evEnd(x) <= new Date())) {
    const pl = e.place_id && byId[e.place_id];
    const where = pl ? pl.name : (e.venue || 'Whitehill & Bordon');
    const mi = evMiles(e, pl);
    const next = upcoming.filter(x => evMiles(x, x.place_id && byId[x.place_id]) <= Math.max(10, mi + 5)).slice(0, 6);
    files[`whats-on/${evSlug(e)}/index.html`] = page({
      title: `${e.title} (finished) — What's on near Bordon | woolmer`,
      desc: `${e.title} at ${where} has finished. See what's on next around Whitehill & Bordon.`,
      path: evPath(e),
      noindex: true,
      body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/whats-on/">What's on</a></nav><h1>${esc(e.title)}</h1><p>This event at ${esc(where)}${e.town ? ', ' + esc(e.town) : ''} was on ${esc(fmt(e.starts_at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}. It has now finished.</p></div></section>
<section class="sec"><div class="wrap">${next.length ? `<h2 class="wo-h">Coming up instead</h2><div class="evs">${next.map(x => evCard(x, byId)).join('')}</div>` : ''}<p style="margin-top:20px"><a class="btn btn-navy" href="/whats-on/">See everything on</a></p></div></section>`,
    });
  }
  files['events.json'] = JSON.stringify(upcoming.map(e => { const pl = e.place_id && byId[e.place_id]; return { ...e, place: pl ? { slug: pl.slug, name: pl.name, lat: pl.lat, lng: pl.lng } : null }; }));

  // search
  files['search/index.html'] = page({
    title: 'Search Whitehill & Bordon — woolmer', desc: 'Search every local takeaway, pub, café and shop in Whitehill & Bordon.', path: '/search/',
    scripts: '<script src="/assets/search.js" defer></script>',
    body: `<section class="ph dk"><div class="wrap"><h1>Search</h1><form class="search" role="search" style="margin-top:20px" id="s-form"><label class="sr" for="s-q">Search woolmer</label><input id="s-q" name="q" type="search" placeholder="Name, type of food or village" autocomplete="off"><button class="btn btn-fountain" type="submit">Search</button></form></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap"><p class="muted" id="s-count" aria-live="polite"></p><div class="grid" id="s-results"></div></div></section>`,
  });
  files['places.json'] = JSON.stringify(places.map(p => ({ s: p.slug, n: p.name, c: p.category, a: p.area || '', t: (p.tags || []).join(' '), d: (p.description || '').slice(0, 160), h: p.hygiene_rating, f: isFeatured(p) ? 1 : 0, v: p.claimed ? 1 : 0, la: p.lat ? +(+p.lat).toFixed(5) : undefined, lo: p.lng ? +(+p.lng).toFixed(5) : undefined, o: p.hours && Object.values(p.hours).some(v => v && !/closed/i.test(v)) ? p.hours : undefined, ph: photo1(p) ? photo1(p).src : undefined, k: catBySlug[p.category] ? catBySlug[p.category].slug : undefined, y: placeTypes(p).length ? placeTypes(p) : undefined })));

  // add your business
  sitemap.push('/add/');
  files['add/index.html'] = page({
    title: 'Add your business to woolmer, free', desc: 'Add your Whitehill, Bordon, Lindford or Headley business to woolmer for free: trades, services, kids and family, shops and more.', path: '/add/',
    scripts: '<script src="/assets/add.js" defer></script>',
    body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/business/">For businesses</a> / Add your business</nav><h1>Add your business, free</h1><p>Plumber, cleaner, cake maker, tutor? If you work in or around Whitehill &amp; Bordon, put yourself in front of the town. We check every listing before it goes live.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap narrow"><form class="form panel" id="addf" novalidate>
  <label>Business name<input name="name" required maxlength="120"></label>
  <label>What kind of business?<select name="category" required><option value="">Choose one</option>${CATS.map(c => `<option>${esc(c.name)}</option>`).join('')}</select></label>
  <label>Area<select name="area"><option value="">Choose one</option>${AREAS.map(a => `<option>${esc(a)}</option>`).join('')}<option>Covers the whole area</option></select></label>
  <label>Address <span class="muted">(leave blank if you work from home or go to customers)</span><input name="address" maxlength="200"></label>
  <label>Postcode<input name="postcode" maxlength="10"></label>
  <label>Public phone number<input name="phone" type="tel" maxlength="30"></label>
  <label>Website <span class="muted">(starting https://)</span><input name="website" type="url" maxlength="300" placeholder="https://"></label>
  <label>Public email<input name="email" type="email" maxlength="200"></label>
  <label>What you do <span class="muted">(a couple of sentences)</span><textarea name="description" rows="4" maxlength="600"></textarea></label>
  <hr style="border:0;border-top:1px solid var(--ln);margin:6px 0">
  <p class="muted" style="margin:0;font-size:14px">Your details, so we can check the listing. These aren't shown on the site.</p>
  <label>Your name<input name="contact_name" required maxlength="100"></label>
  <label>Your email<input name="contact_email" type="email" required maxlength="200"></label>
  <label class="chk"><input type="checkbox" name="is_owner" checked> I own or run this business</label>
  <label class="chk"><input type="checkbox" name="dw_optin"> Also email me ideas from Dunnworks, the Bordon web designer who runs woolmer, about getting more customers online. Optional, and you can unsubscribe any time.</label>
  <label class="hp" aria-hidden="true">Leave this empty<input name="company_fax" tabindex="-1" autocomplete="off"></label>
  <button class="btn btn-navy" style="align-self:flex-start">Send for checking</button>
  <p class="msg" role="status"></p>
  <p class="muted" style="font-size:13px;margin:0">No website yet? <a href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=add">Dunnworks</a>, who built woolmer, makes fast websites for local businesses from £750.</p>
</form></div></section>`,
  });

  // ask the town
  files['ask/index.html'] = page({
    title: 'Ask the town — woolmer', desc: 'Ask a question and get answers from people who live in Whitehill & Bordon.', path: '/ask/',
    scripts: '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js" defer></script><script src="/assets/ask.js" defer></script>',
    body: `<section class="ph dk"><div class="wrap"><h1>Ask the town</h1><p>Need a plumber in Lindford? A cake for Saturday? Best chippy for a Monday? Ask, and people and businesses who are here will answer.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap narrow"><div id="ask-cta"></div><div id="ask-list" class="panel" style="margin-top:20px"><p class="muted">Loading…</p></div></div></section>`,
  });

  // business
  files['business/index.html'] = page({
    title: 'For local businesses — woolmer', desc: `Claim your free woolmer listing: add your menu, opening hours and photos${REV ? ', reply to reviews' : ''}, and post offers. Free for every local business.`, path: '/business/',
    body: `<section class="ph dk"><div class="wrap"><h1>Your business, in front of the whole town</h1><p>woolmer lists local businesses across Whitehill &amp; Bordon from public records, including the Food Standards Agency and OpenStreetMap. Claim yours to make it yours.</p></div></section>
<section class="sec"><div class="wrap"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
  <div class="panel"><p class="eyebrow" style="color:var(--teal-d)">Free, forever</p><h2>Claim your listing</h2><ul style="padding-left:18px;margin:12px 0 20px"><li>Add your opening hours, phone and website</li><li>Put your full menu online</li>${REV ? '<li>Reply to reviews and answer questions</li>' : ''}<li>Get the "Owner-verified" badge</li></ul><a class="btn btn-navy" href="/search/">Find your business</a><p class="muted" style="font-size:14px;margin:12px 0 0">Not listed? <a href="/add/">Add your business free</a>.</p></div>
  <div class="panel panel-dk dk" id="free"><p class="eyebrow">Free, no catch</p><h2>Everything else is free too</h2><ul style="padding-left:18px;margin:12px 0 20px;color:var(--od2)"><li>Post your own deals and offers, shown on the home page and your listing</li><li>Add your events to What's on</li><li>Photos, menu, ordering link and opening hours</li><li>No paid placements: nobody can pay to sit above you</li><li>No contract, no card details, nothing to cancel</li></ul><a class="btn btn-fountain" href="/search/">Claim your listing</a></div>
</div>
<div class="panel dw-panel" style="margin-top:20px" id="website"><div class="dw-grid"><div><p class="eyebrow" style="color:var(--teal-d)">From the people who built woolmer</p><h2>Need a proper website?</h2><p style="margin:8px 0 14px">woolmer was designed and built by <a href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=business">Dunnworks</a>, a web designer here in Bordon. If your business has no website, or one you're paying monthly for and don't love, Dunnworks can build you a fast one that you own.</p><ul style="padding-left:18px;margin:0 0 18px"><li>Hand-coded, quick on phones and good for Google</li><li>From £750, no monthly platform fees, and you own the files</li><li>Menus, online ordering, bookings and events if you need them</li><li>A free mock-up of your new site before you commit</li><li>Local: we can meet for a coffee in Bordon</li></ul><a class="btn btn-navy" href="https://dunnworks.io/?utm_source=woolmer&utm_medium=referral&utm_campaign=business">See Dunnworks</a> <a class="btn btn-ghost" href="mailto:info@woolmer.info?subject=Website%20for%20my%20business">Ask for a free mock-up</a></div></div></div>
</div></section>`,
  });

  // claim + account (client side)
  const SBJS = '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js" defer></script>';
  files['claim/index.html'] = page({
    title: 'Claim your listing — woolmer', desc: 'Claim your business listing on woolmer.', path: '/claim/', noindex: true,
    scripts: SBJS + '<script src="/assets/account.js" defer></script>',
    body: `<section class="ph dk"><div class="wrap"><h1>Claim your listing</h1><p>It's free. We check every claim, usually within a day, by ringing the business on its public number.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap narrow"><div class="panel" id="app" data-view="claim"><p class="muted">Loading…</p></div></div></section>`,
  });
  files['account/index.html'] = page({
    title: 'Your woolmer profile', desc: 'Sign in to woolmer.', path: '/account/', noindex: true,
    scripts: SBJS + '<script src="/assets/account.js" defer></script>',
    body: `<section class="ph dk"><div class="wrap"><h1 data-acct-h>Your profile</h1><p data-acct-p>Sign in with a link sent to your email. No passwords.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap narrow"><div class="panel" id="app" data-view="account"><p class="muted">Loading…</p></div></div></section>`,
  });

  // newsletter
  sitemap.push('/newsletter/');
  const nl = data.newsletter;
  files['newsletter/index.html'] = page({
    title: 'The woolmer newsletter: what\'s on in Whitehill & Bordon, by email',
    desc: 'A free monthly email with every local event for the month ahead in Whitehill, Bordon, Lindford and Headley, plus new places, a local spotlight and news. Optional weekly round-up too.',
    path: '/newsletter/',
    body: `<section class="ph dk"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Newsletter</nav><h1>The woolmer newsletter</h1><p>Everything on in Whitehill &amp; Bordon, in your inbox. Free, local and one click to unsubscribe.</p></div></section>
<section class="sec" style="padding-top:28px"><div class="wrap nl-grid">
  <div class="panel">
    <h2>What you get</h2>
    <h3 class="nl-h">Monthly newsletter</h3>
    <p class="muted" style="margin-top:0">Out on the last Friday of each month at 10.33am.</p>
    <ul class="nl-list">
      <li>Every local event from now to the end of next month, from quizzes and kids' groups to gigs, markets and church services</li>
      <li>A few picks worth the trip, up to half an hour away</li>
      <li>The Bordon Soapbox countdown and how to enter</li>
      <li>Local news worth knowing, like bin day changes</li>
      <li>A local spotlight on one business or club each month</li>
      <li>New places added to woolmer</li>
    </ul>
    <h3 class="nl-h">Weekly round-up (optional)</h3>
    <p class="muted" style="margin-top:0">A short email every Thursday at about 5pm with what's on that week, new places and local offers.</p>
    ${nl ? `<p style="margin-top:18px"><a class="btn btn-ghost" href="/newsletter/latest/">See ${nl.is_test ? 'a preview of the next issue' : 'the latest issue'}</a></p>` : ''}
  </div>
  <div>${suMini('newsletter-page')}
    <p class="meta" style="margin-top:14px">We only use your email to send what you chose. We never share it. <a href="/privacy/">Privacy</a></p>
  </div>
</div></section>`,
  });
  if (nl && nl.html) {
    files['newsletter/latest/index.html'] = nl.html
      .replace(/https:\/\/acdpgarasgfhvupzsbxf\.supabase\.co\/functions\/v1\/wb-monthly\?u=TEST(&amp;|&)?(all=1)?/g, '/newsletter/')
      .replace('<head>', '<head><meta name="robots" content="noindex"><link rel="canonical" href="' + SITE + '/newsletter/">')
      .replace(/(<body[^>]*>)/, '$1<div style="background:#0C243C;color:#fff;text-align:center;padding:10px;font:14px Inter,system-ui,sans-serif">' + (nl.is_test ? 'A preview of the next woolmer newsletter.' : 'The latest woolmer newsletter.') + ' <a href="/newsletter/" style="color:#FF862F">Get it by email, free</a></div>');
  }

  // legal pages
  const legal = (slug, title, html) => { files[`${slug}/index.html`] = page({ title: `${title} — woolmer`, desc: `${title} for woolmer.info`, path: `/${slug}/`, body: `<section class="ph dk"><div class="wrap"><h1>${title}</h1></div></section><section class="sec" style="padding-top:28px"><div class="wrap narrow"><div class="panel">${html}</div></div></section>` }); };
  for (const [slug, title] of [['terms', 'Terms of use'], ['guidelines', 'Review and Q&A guidelines'], ['privacy', 'Privacy']]) {
    legal(slug, title, fs.readFileSync(path.join(ROOT, 'content', `${slug}.html`), 'utf8'));
  }

  files['404.html'] = page({ title: 'Not found — woolmer', desc: 'Page not found', path: '/404', noindex: true, body: `<section class="ph dk"><div class="wrap"><h1>Lost in the forest</h1><p>That page isn't here. <a href="/" style="color:var(--fountain)">Head home</a> or <a href="/search/" style="color:var(--fountain)">search</a>.</p></div></section>` });
  // ---------------------------------------------------------------- app pages
  files['near/index.html'] = page({
    title: 'Near me — woolmer', desc: 'Takeaways, pubs, cafés and shops in Whitehill & Bordon, nearest first, and what\'s open right now.', path: '/near/',
    body: `<section class="ph dk"><div class="wrap"><h1>Near me</h1><p>Sorted by distance from where you are. Your location stays on your phone.</p>
  <div class="near-tools" id="near"><button class="btn btn-fountain btn-sm" type="button" id="near-locate">Use my location</button><button class="chip-t" type="button" id="near-open" aria-pressed="false">Open now</button><label class="sr" for="near-cat">Type of place</label><select id="near-cat"><option value="">Everything</option></select></div></div></section>
<section class="sec" style="padding-top:24px"><div class="wrap"><h2 class="sr">Places near you</h2><p class="muted" id="near-note" aria-live="polite">Loading places…</p><div class="grid" id="near-list"></div></div></section>`,
  });
  sitemap.push('/near/');
  files['saved/index.html'] = page({
    title: 'Saved — woolmer', desc: 'Your saved places on woolmer.', path: '/saved/', noindex: true,
    body: `<section class="ph dk"><div class="wrap"><h1>Saved</h1><p>Places and events you've saved. They work without signal, and <a href="/account/" style="color:#fff">sign in</a> to keep them on every device.</p></div></section>
<section class="sec" style="padding-top:24px"><div class="wrap"><h2 class="wo-h" style="font-size:22px">Places</h2><div class="grid" id="saved-list"></div>
<h2 class="wo-h" style="font-size:22px;margin-top:28px">Events</h2><div class="evs" id="saved-ev"></div>
<div class="panel" id="alerts" style="margin-top:28px;max-width:640px"><h2 style="font-size:22px">Local alerts</h2><p class="muted" style="margin:8px 0 14px">The odd alert worth having: new places opening, local events and offers from Whitehill &amp; Bordon businesses. No more than one or two a week.</p><button class="btn btn-navy btn-sm" type="button">Turn alerts on</button><p class="msg" role="status" aria-live="polite" style="margin:10px 0 0"></p></div>
</div></section>`,
  });
  files['offline/index.html'] = page({
    title: 'Offline — woolmer', desc: 'You are offline.', path: '/offline/', noindex: true,
    body: `<section class="ph dk"><div class="wrap"><h1>No signal right now</h1><p>Pages you've opened before and your <a href="/saved/" style="color:#fff">saved places</a> still work. Everything else will be back when you're online.</p></div></section>`,
  });
  files['manifest.webmanifest'] = JSON.stringify({
    name: 'woolmer: the Whitehill & Bordon guide', short_name: 'woolmer',
    description: 'Every takeaway, pub, café, shop and service in Whitehill, Bordon, Lindford and Headley, with what\'s open now and what\'s near you.',
    id: '/', start_url: '/?source=app', scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#F5F7F8', theme_color: '#0C243C', categories: ['food', 'lifestyle', 'shopping', 'travel'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Open now', url: '/near/?open=1', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Near me', url: '/near/', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Takeaways', url: '/takeaways/', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Saved', url: '/saved/', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  }, null, 2);
  files['sw.js'] = fs.readFileSync(path.join(ROOT, 'src/sw.template.js'), 'utf8').replace('__VERSION__', new Date().toISOString().replace(/\D/g, '').slice(0, 12));

  // old café URL from before accents were handled
  files['caf-s-and-restaurants/index.html'] = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Cafés & restaurants — woolmer</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/cafes-and-restaurants/"><meta http-equiv="refresh" content="0;url=/cafes-and-restaurants/"></head><body><p><a href="/cafes-and-restaurants/">Cafés & restaurants</a></p></body></html>\n`;
  // Split sitemaps with lastmod, plus an index: Google kept reporting "Couldn't fetch" for the single file.
  const today = new Date().toISOString().slice(0, 10);
  const xmlEsc = u => u.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const urlset = list => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(list)].map(u => `<url><loc>${xmlEsc(SITE + u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  const smPlaces = sitemap.filter(u => u.startsWith('/p/'));
  const smEvents = sitemap.filter(u => u.startsWith('/whats-on/') && u !== '/whats-on/');
  const smPages = sitemap.filter(u => !smPlaces.includes(u) && !smEvents.includes(u));
  files['sitemap-pages.xml'] = urlset(smPages);
  files['sitemap-places.xml'] = urlset(smPlaces);
  files['sitemap-events.xml'] = urlset(smEvents);
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['pages', 'places', 'events'].map(n => `<sitemap><loc>${SITE}/sitemap-${n}.xml</loc><lastmod>${today}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`;
  files['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /account/\nDisallow: /claim/\nDisallow: /admin/\nDisallow: /mockup/\nDisallow: /*.ics$\nSitemap: ${SITE}/sitemap.xml\n`;
  files['CNAME'] = 'woolmer.info\n';
  files['.nojekyll'] = '';
  return files;
}

// ------------------------------------------------------------------ write
const data = await load();
fs.rmSync(OUT, { recursive: true, force: true });
const files = build(data);
const ASSET_V = new Date().toISOString().replace(/\D/g, '').slice(0, 12);
for (const k of Object.keys(files)) if (k.endsWith('.html')) files[k] = files[k].replace(/(["'])(\/assets\/[\w-]+\.(?:css|js))\1/g, (m, q, u) => q + u + '?v=' + ASSET_V + q);
for (const [f, c] of Object.entries(files)) {
  const p = path.join(OUT, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, c);
}
for (const d of ['assets', 'admin', 'icons']) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true });
for (const f of ['favicon.svg']) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
fs.copyFileSync(path.join(ROOT, 'privacy.html'), path.join(OUT, 'privacy.html'));
console.log(`Built ${Object.keys(files).length} files for ${data.places.length} places${FIXTURE ? ' (fixture)' : ''}`);
