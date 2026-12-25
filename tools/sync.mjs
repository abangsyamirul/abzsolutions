// Keeps this GitHub site and the owner's private HQ records in step with the website's admin page.
// Usage: node tools/sync.mjs plan IN   -> what photos are needed
//        node tools/sync.mjs apply IN  -> rebuilds this site and writes the HQ updates into IN/out
// IN holds: index.html, template.js, site.css, site.js (from the website), hq-listings.txt, hq-content.txt,
// hq-tasks.txt, hq-settings.txt, hq2-listings.txt (database exports) and map.json {photo source: HQ photo id}.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [, , mode, dir] = process.argv, IN = path.resolve(dir || '.'), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(IN, f), 'utf8');
const rows = f => fs.existsSync(path.join(IN, f)) ? rd(f).split('\n').filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l)).filter(r => r.id && r.data) : null;
const PAGE = createRequire(import.meta.url)(path.join(IN, 'template.js'));
const S = JSON.parse(rd('index.html').match(/<script type="application\/json" id="state">([\s\S]*?)<\/script>/)[1]);
if (!Array.isArray(S.listings) || S.listings.some(l => !/^AS-\d+$/.test(l.id))) throw new Error('The website data does not look right. Nothing was changed.');
const blob = p => /^\/_blob\/([0-9a-f]{16,64})$/.exec(p || '')?.[1], shown = l => l.show !== 'Hidden' && l.show !== 'Sold';
const hq = rows('hq-listings.txt'), byId = Object.fromEntries((hq || []).map(r => [r.id, r])), same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const map = fs.existsSync(path.join(IN, 'map.json')) ? JSON.parse(rd('map.json')) : {};
const needCopy = l => { const d = byId[l.id]?.data, P = l.photos || []; return d && (same(d.webPhotos, P) || (!d.webPhotos && (d.photos || []).length === P.length)) ? [] : P.filter(p => !map[p]); };

if (mode === 'plan') {
  const git = [...new Set([...S.listings.filter(shown).flatMap(l => l.photos || []), ...(S.slides || [])].map(blob).filter(Boolean))].filter(i => !fs.existsSync(path.join(ROOT, 'photos', i + '.jpg')));
  const cp = hq ? [...new Set(S.listings.flatMap(needCopy))] : [];
  console.log(JSON.stringify({ listings: S.listings.map(l => `${l.id} ${l.show || 'Available'} ${l.price || ''} ${l.title}`), savePhotosToGitHub: git, copyPhotosToHQ: { ids: cp.map(blob).filter(Boolean), paths: cp.filter(p => !blob(p)) } }, null, 1)); process.exit();
}

// 1. This GitHub site
const U = 'https://abangsyamirul.github.io/abzsolutions/', I = S.info, live = S.listings.filter(shown), towns = [...new Set(live.map(l => (l.location || '').split(',')[0].trim()).filter(Boolean))].slice(0, 4).join(', '), D = `Rumah baharu, subsale dan tanah untuk dijual di ${towns || I.areaMs} dan sekitarnya. Abang Syamirul, ABZ Solutions | Maxxan Realty.`, esc = s => s.replace(/[&"<>]/g, c => '&#' + c.charCodeAt(0) + ';');
const head = [['name="description"', D], ['property="og:type"', 'website'], ['property="og:title"', 'Abang Syamirul Hartanah | ABZ Solutions'], ['property="og:description"', D], ['property="og:url"', U], ['property="og:image"', U + 'photos/share.jpg?v=7'], ['property="og:image:width"', '1200'], ['property="og:image:height"', '630'], ['name="twitter:card"', 'summary_large_image']].map(([k, v]) => `<meta ${k} content="${esc(v)}">`).join('\n') + `\n<link rel="canonical" href="${U}">`;
// What Google reads: the page title, who runs the site and the areas served. GOOGLE is the Search Console verification code.
const GOOGLE = '', TITLE = `Abang Syamirul Hartanah | Rumah & Tanah Dijual${live.length && live.every(l => l.state === 'Perak') ? ' di Perak' : ''}`;
const ABOUT = { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Abang Syamirul Hartanah', alternateName: 'ABZ Solutions', url: U, image: U + 'photos/share.jpg', description: D, areaServed: String(I.areaMs || '').split(/,| dan /).map(x => x.trim()).filter(Boolean), memberOf: { '@type': 'Organization', name: 'Maxxan Realty' }, sameAs: Object.values(I.social || {}).filter(x => /^https:/.test(x)) };
const found = (GOOGLE ? `\n<meta name="google-site-verification" content="${esc(GOOGLE)}">` : '') + `\n<script type="application/ld+json">${JSON.stringify(ABOUT).replace(/</g, '\\u003c')}</script>`;
const local = p => blob(p) ? `photos/${blob(p)}.jpg` : p;
const G = { ...S, ...(S.slides ? { slides: S.slides.map(local) } : {}), listings: S.listings.filter(shown).map(l => ({ ...l, photos: (l.photos || []).map(local) })) };
const lost = [...G.listings.flatMap(l => l.photos), ...(G.slides || [])].filter(p => !fs.existsSync(path.join(ROOT, p))); if (lost.length) throw new Error('Photos missing from the GitHub folder: ' + lost.join(', '));
// Security, for the public GitHub site only. The policy lets the browser run nothing but this site's own script and talk only to
// the enquiry sheet; the guard stops another page from showing the site inside a frame (a common way to trick visitors).
const POLICY = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://script.google.com https://script.googleusercontent.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; upgrade-insecure-requests";
const GUARD = "if (window.top !== window.self) { document.documentElement.hidden = true; throw new Error('This site does not run inside a frame.'); }\n";
const css = rd('site.css'), js = GUARD + rd('site.js'), v = s => createHash('sha256').update(s).digest('hex').slice(0, 10);
let h = PAGE(G); const n = h.length; h = h.replace(/<meta name="claude:search"[^>]*>/, () => head); if (h.length === n) throw new Error('The page template has changed. Nothing was written.');
h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(TITLE)}</title>`).replace('<link rel="canonical"', () => found.slice(1) + '\n<link rel="canonical"');
h = h.replace('<meta charset="utf-8">', () => `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${POLICY}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`);
h = h.replace(/<a href="#admin"[^>]*>[^<]*<\/a>/, '').replace(/<script type="module">[\s\S]*?<\/script>\n/, '').replace('href="site.css"', `href="site.css?v=${v(css)}"`).replace('src="site.js"', `src="site.js?v=${v(js)}"`);
fs.writeFileSync(path.join(ROOT, 'index.html'), h); fs.writeFileSync(path.join(ROOT, 'site.css'), css); fs.writeFileSync(path.join(ROOT, 'site.js'), js);
const used = new Set([...G.listings.flatMap(l => l.photos), ...(G.slides || [])]); for (const f of fs.readdirSync(path.join(ROOT, 'photos'))) if (/^[0-9a-f]{16,64}\.jpg$/.test(f) && !used.has('photos/' + f)) fs.unlinkSync(path.join(ROOT, 'photos', f));

// 2. The private HQ records. Owner details, authority, terms, notes and deals are never touched.
const out = path.join(IN, 'out'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); const plan = { propertyHQ: [], hqAbangSyamirul: [], notes: [] };
const KL = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'short', timeStyle: 'short' }).format(new Date()).replace(' ', 'T'), today = KL.slice(0, 10), tomorrow = new Date(Date.parse(today + 'T00:00Z') + 864e5).toISOString().slice(0, 10);
const op = (list, o, p, data, ver) => { const f = path.join(out, `${list}-${p.replace(/\//g, '_')}.json`); fs.writeFileSync(f, JSON.stringify(data)); plan[list].push({ op: o, path: p, file_path: f, ...(ver ? { ifVersion: ver } : {}) }); };
const TY = { Teres: 'Terrace', 'Semi-D': 'Semi-D', Banglo: 'Bungalow', 'Rumah bandar': 'Townhouse', 'Apartment / flat': 'Apartment / flat', Kondominium: 'Condominium', Tanah: 'Residential land', 'Tanah pertanian': 'Agricultural land', 'Tanah kediaman': 'Residential land', 'Tanah komersial': 'Commercial land', 'Tanah industri': 'Industrial land', 'Kedai / pejabat': 'Shop / office', 'Kilang / gudang': 'Factory / warehouse' }, RS = { 'Rezab Melayu': 'Malay reserve', 'Lot Bumiputera': 'Bumi lot', 'Lot Bukan Bumiputera': 'None' }, rm = x => x ? 'RM ' + Number(x).toLocaleString('en-MY') : 'blank';
if (hq) {
  const tasks = rows('hq-tasks.txt') || [], set = (rows('hq-settings.txt') || []).find(r => r.id === 'main'), content = rows('hq-content.txt') || []; let tn = Math.max(0, set?.data.seq?.tasks || 0, ...tasks.map(t => +(/^T-(\d+)$/.exec(t.id)?.[1] || 0))); const t0 = tn;
  const task = d => op('propertyHQ', 'set', `tasks/T-${String(++tn).padStart(4, '0')}`, { priority: 'Normal', done: false, created: KL, ...d });
  for (const l of S.listings) {
    const r = byId[l.id], d = r?.data, land = l.landAcres ? Math.round(l.landAcres * 43560) : l.landArea, w = { title: l.title || l.titleEn, purpose: l.purpose === 'Rent' ? 'Rent' : 'Sale', location: (l.location || '').split(',')[0].trim(), state: l.state === 'Pulau Pinang' ? 'Penang' : l.state, price: l.price, tenure: l.tenure, restriction: RS[l.status], beds: l.beds, baths: l.baths, builtUp: l.builtUp, landArea: land, amenities: l.near, desc: l.desc, web: shown(l) ? 'Live on website' : 'Not on website', category: l.cat === 'land' || /^Tanah/.test(l.type) ? 'Land' : l.cat === 'new' ? 'New project' : 'Subsale' };
    if (!(d && l.type === 'Tanah' && /land/i.test(d.type || ''))) w.type = TY[l.type];
    w.titleEn = l.titleEn; const c = {}; for (const k in w) if (w[k] != null && w[k] !== '' && !same(d?.[k], w[k])) c[k] = w[k];
    const cur = d?.status || 'Available', want = l.show === 'Sold' ? (l.purpose === 'Rent' ? 'Rented' : 'Sold') : l.show === 'Reserved' ? 'Reserved' : 'Available';
    if (!d) c.status = want; else if (l.show !== 'Hidden' && cur !== want) { if (['Available', 'Reserved'].includes(cur) || (cur === 'Booked' && l.show === 'Sold')) c.status = want; else if (!(cur === 'Booked' && want === 'Reserved')) plan.notes.push(`${l.id}: HQ says ${cur}, the website says ${want}. Left as it is.`); }
    if (needCopy(l).length) throw new Error(`Copy these photos to HQ first: ${needCopy(l).join(', ')}`);
    if (!d || !same(d.webPhotos, l.photos || [])) { c.webPhotos = l.photos || []; if (!d || d.webPhotos || (d.photos || []).length !== c.webPhotos.length) c.photos = c.webPhotos.map(p => map[p]); }
    if (!d) { op('propertyHQ', 'set', `listings/${l.id}`, { titleType: '', video: '', notes: l.nego ? 'Price is negotiable.' : '', created: KL, updated: KL, ...c }); task({ title: `Prepare marketing for ${w.title}`, due: tomorrow, dept: 'Marketing Manager', ref: l.id }); plan.notes.push(`${l.id} added to Property HQ.`); }
    else if (Object.keys(c).length) { op('propertyHQ', 'merge', `listings/${l.id}`, { ...c, updated: KL }, r.version); plan.notes.push(`${l.id} updated in Property HQ: ${Object.keys(c).filter(k => k !== 'webPhotos').join(', ') || 'photo list'}.`); }
    if (d && c.price && d.price) for (const x of content) if (x.data.listing === l.id) { if (['Draft', 'Awaiting approval', 'Approved'].includes(x.data.status)) op('propertyHQ', 'merge', `content/${x.id}`, { status: 'Needs review', changed: `Price changed from ${rm(d.price)} to ${rm(c.price)}. Update the text.`, updated: KL }, x.version); else if (x.data.status === 'Published') task({ title: `Update the live ${x.data.platform} advert: ${w.title}, now ${rm(c.price)}`, due: today, priority: 'Urgent', dept: 'Social Media Manager' }); }
  }
  for (const r of hq) if (!r.data.sample && r.data.web === 'Live on website' && !S.listings.some(l => l.id === r.id)) { op('propertyHQ', 'merge', `listings/${r.id}`, { web: 'Not on website', updated: KL }, r.version); plan.notes.push(`${r.id} is no longer on the website. HQ keeps the record.`); }
  if (tn > t0) op('propertyHQ', 'merge', 'settings/main', { seq: { tasks: tn } }, set?.version);
}
const h2 = rows('hq2-listings.txt');
if (h2) for (const l of S.listings) {
  const r = h2.find(x => x.data.ref === l.id), st = { Available: 'active', Reserved: 'booked', Sold: 'closed', Hidden: 'hold' }[l.show || 'Available'], price = String(l.price || '');
  if (!r) op('hqAbangSyamirul', 'set', `listings/${l.id.toLowerCase()}`, { ref: l.id, title: l.title || l.titleEn, purpose: l.purpose === 'Rent' ? 'rent' : 'sale', status: st, type: { Teres: 'Teres', 'Semi-D': 'Semi-D', Banglo: 'Banglo', 'Rumah bandar': 'Teres', 'Apartment / flat': 'Apartment / kondo', Kondominium: 'Apartment / kondo', Tanah: 'Tanah' }[l.type] || 'Kedai / komersial', area: l.location || '', price, owner: '', ophone: '', docs: l.photos?.length ? ['photo'] : [], note: '', made: today });
  else { const c = {}; if (price && String(r.data.price || '') !== price) c.price = price; if (r.data.status !== st && !(r.data.status === 'booked' && st === 'active')) c.status = st; if (Object.keys(c).length) op('hqAbangSyamirul', 'merge', `listings/${r.id}`, c, r.version); }
}
fs.writeFileSync(path.join(out, 'plan.json'), JSON.stringify(plan, null, 1)); console.log(JSON.stringify(plan, null, 1));
