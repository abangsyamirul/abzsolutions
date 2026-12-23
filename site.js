// Public behaviour: language, listing filters, details, enquiry, calculator. The owner's admin loads from admin.js.
{
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)], S = JSON.parse($('state').textContent), WA = 'https://wa.me/' + S.info.wa;
let en = false; try { en = localStorage.getItem('lang') === 'en'; } catch {}
const t = (b, e) => en ? (e || b) : (b || e), h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), rm = n => 'RM ' + Math.round(n).toLocaleString('en-MY'), num = s => +String(s).replace(/[^\d.]/g, '') || 0, wa = m => WA + '?text=' + encodeURIComponent(m), src = p => /^(\/_blob\/|photos\/)[\w./-]+$/.test(p || '') ? p : '';
const TY = [['Teres', 'Terrace house'], ['Semi-D', 'Semi-detached house'], ['Banglo', 'Bungalow'], ['Rumah bandar', 'Townhouse'], ['Apartment / flat', 'Apartment / flat'], ['Kondominium', 'Condominium'], ['Tanah', 'Land'], ['Kedai / pejabat', 'Shop / office'], ['Kilang / gudang', 'Factory / warehouse']];
const PY = [['Belum dipilih', 'Not specified'], ['Pinjaman bank', 'Bank loan'], ['Tunai', 'Cash']], WH = [['Belum dipilih', 'Not specified'], ['Secepat mungkin', 'As soon as possible'], ['Dalam 1–3 bulan', 'Within 1–3 months'], ['Dalam 3–6 bulan', 'Within 3–6 months'], ['Selepas 6 bulan', 'After 6 months']];
const SV = [['Hartanah Subsale', 'Subsale Properties', 'Semakan harga, lawatan, rundingan, pinjaman dan Perjanjian Jual Beli bagi kediaman siap.', 'Price assessment, viewings, negotiation, financing and the Sale and Purchase Agreement for completed homes.'], ['Projek Baharu', 'New Developments', 'Perbandingan pelan, harga dan syarat pemaju sebelum anda membuat tempahan.', 'Comparison of layouts, pricing and developer terms before you make a booking.'], ['Tanah', 'Land', 'Semakan geran, pegangan, keluasan dan akses sebelum tawaran dikemukakan.', 'Verification of title, tenure, area and access before an offer is submitted.'], ['Sewaan', 'Rentals', 'Padanan penyewa dan pemilik, lawatan, deposit dan perjanjian penyewaan.', 'Tenant and owner matching, viewings, deposits and tenancy agreements.'], ['Konsultasi Hartanah', 'Property Consultation', 'Perbincangan tentang bajet, kelayakan dan masa yang sesuai untuk membeli atau menjual.', 'Advice on budget, eligibility and timing for buyers and sellers.']];
const SI = ['M18 33l15-13 15 13M22 30v17h22V30M29 47V36h8v11', 'M19 47V25h12v22M31 47V18h16v29M16 47h34M23 30h4M23 35h4M23 40h4M36 24h6M36 30h6M36 36h6M36 42h6', 'M33 47c1-8 0-14-1-20M32 27c-6-5-12-3-14 3M32 27c-4-1-10 3-10 9M32 27c6-6 13-4 15 2M32 27c5-1 10 3 10 9M32 27c-1-5 1-8 4-10M17 47h32', 'M27 39a7 7 0 1 1 0-.01M26 33l20-14M41 22l4 6M36 26l3 4', 'M18 21h24v16H28l-6 6v-6h-4zM47 28v15h-3v5l-5-5h-7M24 27h12M24 31h8'];
const LIVE = S.listings.filter(l => l.show !== 'Hidden' && l.show !== 'Sold'), ty = x => t(...(TY.find(y => y[0] === x) || [x, x]));
const size = (v, u) => Number(v).toLocaleString('en-MY') + ' ' + u, land = l => l.landAcres ? l.landAcres + t(' ekar', l.landAcres == 1 ? ' acre' : ' acres') : l.landArea ? size(l.landArea, t('kaki persegi', 'sq ft')) : '';
const put = (id, a) => { const e = $(id), v = e.value; e.innerHTML = a.map(([k, x]) => `<option value="${h(k)}">${h(x)}</option>`).join(''); e.value = a.some(x => String(x[0]) === v) ? v : a[0][0]; };
const ld = ls => ls.map((x, i) => [i || '', t(...x)]);

// Filters
const F = ['fp', 'ft', 'fs', 'fm', 'fb', 'fo'];
function filters() {
  const any = t('Semua', 'All'), types = TY.map(x => x[0]).concat(LIVE.map(l => l.type)).filter((x, i, a) => x && a.indexOf(x) === i), rent = $('fp').value === 'Rent';
  put('fp', [['', any], ['Sale', t('Untuk dijual', 'For sale')], ['Rent', t('Untuk disewa', 'For rent')]]); put('ft', [['', any], ...types.map(x => [x, ty(x)])]);
  put('fs', [['', any], ...['Perak', 'Kuala Lumpur', 'Pulau Pinang'].concat(LIVE.map(l => l.state)).filter((x, i, a) => x && a.indexOf(x) === i).map(x => [x, x === 'Pulau Pinang' ? t(x, 'Penang') : x])]);
  put('fm', [['', t('Tiada had', 'No limit')], ...(rent ? [800, 1200, 2000, 3500] : [150000, 200000, 300000, 500000, 800000, 1500000]).map(n => [n, rm(n)])]); put('fb', [['', any], ...[1, 2, 3, 4, 5].map(n => [n, n + '+'])]);
  put('fo', [['', t('Terkini', 'Latest')], ['lo', t('Harga: rendah ke tinggi', 'Price: low to high')], ['hi', t('Harga: tinggi ke rendah', 'Price: high to low')]]);
}
function draw() {
  const v = Object.fromEntries(F.map(i => [i, $(i).value])), q = $('fq').value.trim().toLowerCase();
  let L = LIVE.filter(l => (!v.fp || l.purpose === v.fp) && (!v.ft || l.type === v.ft) && (!v.fs || l.state === v.fs) && (!v.fm || (l.price && l.price <= +v.fm)) && (!v.fb || l.beds >= +v.fb) && (!q || [l.id, l.title, l.titleEn, l.location, l.state, l.desc, l.descEn, l.near, l.nearEn].join(' ').toLowerCase().includes(q)));
  if (v.fo) L = [...L].sort((a, b) => ((a.price || 1e12) - (b.price || 1e12)) * (v.fo === 'lo' ? 1 : -1));
  const on = !!(q || v.fp || v.ft || v.fs || v.fm || v.fb); $('clr').hidden = !on; $('cnt').textContent = L.length === 1 ? t('1 hartanah', '1 property') : t(`${L.length} hartanah`, `${L.length} properties`);
  $('ls').innerHTML = L.map(card).join('') || `<div class="none"><h3>${on ? t('Tiada hartanah yang sepadan', 'No properties match your criteria') : t('Senarai sedang dikemas kini', 'Listings are being updated')}</h3><p>${t('Nyatakan keperluan anda dan saya akan maklumkan apabila ada hartanah yang sesuai.', 'Share your requirements and I will inform you when a suitable property becomes available.')}</p><a class="btn" href="#cari">${t('Hantar pertanyaan', 'Submit an enquiry')}</a></div>`;
}
const price = l => (l.price ? rm(l.price) + (l.purpose === 'Rent' ? t(' sebulan', ' per month') : '') : t('Harga atas permintaan', 'Price on request')) + (l.nego ? ` <small>${t('boleh dirunding', 'negotiable')}</small>` : ''), tag = l => l.show === 'Reserved' ? t('Ditempah', 'Reserved') : l.purpose === 'Rent' ? t('Untuk disewa', 'For rent') : t('Untuk dijual', 'For sale');
const IC = { bed: 'M3 18v-6h18v6M3 15h18M5 12V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v5M8 12v-2h8v2', bath: 'M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2', size: 'M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6', type: 'M3 11l9-7 9 7M6 9v11h12V9M10 20v-6h4v6' }, sp1 = (k, x) => x ? `<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>${h(x)}</span>` : '';
const card = l => { const p = src(l.photos?.[0]); return `<button type="button" class="lot" data-id="${h(l.id)}"><span class="ph">${p ? `<img src="${h(p)}" alt="" loading="lazy">` : ''}<span class="tag">${tag(l)}</span></span><span class="tx"><span class="price">${price(l)}</span><h3>${h(t(l.title, l.titleEn))}</h3><p>${h(l.location)}</p><span class="sps">${sp1('type', ty(l.type)) + sp1('bed', l.beds && t(`${l.beds} bilik tidur`, `${l.beds} bedrooms`)) + sp1('bath', l.baths && t(`${l.baths} bilik air`, `${l.baths} bathrooms`)) + sp1('size', l.builtUp ? size(l.builtUp, t('kaki persegi', 'sq ft')) : land(l))}</span></span></button>`; };
function detail(id) {
  const l = LIVE.find(x => x.id.toLowerCase() === id); if (!l) return; const P = (l.photos || []).map(src).filter(Boolean), ti = t(l.title, l.titleEn);
  const sp = [[t('Jenis', 'Type'), ty(l.type)], [t('Bilik tidur', 'Bedrooms'), l.beds], [t('Bilik air', 'Bathrooms'), l.baths], [t('Keluasan binaan', 'Built-up area'), l.builtUp && size(l.builtUp, t('kaki persegi', 'sq ft'))], [t('Keluasan tanah', 'Land area'), land(l)], [t('Pegangan', 'Tenure'), l.tenure && t(l.tenure === 'Freehold' ? 'Hak milik kekal' : l.tenure === 'Leasehold' ? 'Pajakan' : l.tenure, l.tenure)], [t('Status tanah', 'Land status'), t(l.status, l.statusEn)], [t('Rujukan', 'Reference'), l.id]].filter(x => x[1]);
  $('dlg').innerHTML = `<div class="dt"><div class="gal"><div class="strip" tabindex="0" role="group" aria-label="${h(t('Gambar', 'Photographs'))}">${P.map((u, i) => `<img src="${h(u)}" alt="${h(ti)} (${i + 1}/${P.length})"${i ? ' loading="lazy"' : ''}>`).join('')}</div>${P.length > 1 ? `<button class="nv" type="button" data-d="-1" aria-label="${t('Gambar sebelumnya', 'Previous photograph')}">‹</button><button class="nv" type="button" data-d="1" aria-label="${t('Gambar seterusnya', 'Next photograph')}">›</button><span class="ct">1 / ${P.length}</span>` : ''}</div><div class="inf"><button type="button" class="txt x">${t('Tutup', 'Close')}</button><p class="price">${price(l)}</p><h2 id="dh">${h(ti)}</h2><p class="meta">${h(l.location)}</p><dl class="spec">${sp.map(x => `<dt>${h(x[0])}</dt><dd>${h(x[1])}</dd>`).join('')}</dl><p>${h(t(l.desc, l.descEn))}</p>${l.near ? `<p>${h(t(l.near, l.nearEn))}</p>` : ''}<a class="btn" target="_blank" rel="noopener" href="${h(wa(t(`Salam Abang Syamirul,\nSaya berminat dengan ${l.title} (${l.id}). Adakah hartanah ini masih tersedia?`, `Dear Abang Syamirul,\nI am interested in ${ti} (${l.id}). Is this property still available?`)))}">${t('Tanya tentang hartanah ini', 'Enquire about this property')}</a></div></div>`;
  $('dlg').setAttribute('aria-labelledby', 'dh'); if (!$('dlg').open) $('dlg').showModal();
}

// Enquiry and calculator
const W = { beli: ['Saya ingin membeli hartanah.', 'I would like to buy a property.'], sewa: ['Saya ingin menyewa hartanah.', 'I would like to rent a property.'], jual: ['Saya ingin menjual hartanah saya.', 'I would like to sell my property.'], sewakan: ['Saya ingin menyewakan hartanah saya.', 'I would like to let my property.'], nasihat: ['Saya ingin mendapatkan nasihat berkaitan hartanah.', 'I would like to seek advice on a property matter.'] };
function msg() {
  const w = document.querySelector('[name=want]:checked').value, own = /^jual|sewakan/.test(w), buy = w === 'beli' || w === 'sewa', g = i => $(i).value.trim(), pick = (i, a) => $(i).value ? t(...a[+$(i).value]) : ''; all('.q').forEach(e => e.hidden = !buy);
  $('bl').textContent = own ? t('Harga diminta (RM)', 'Asking price (RM)') : t('Bajet (RM)', 'Budget (RM)');
  const m = [t('Salam Abang Syamirul,', 'Dear Abang Syamirul,'), (g('nm') ? t(`Nama saya ${g('nm')}. `, `My name is ${g('nm')}. `) : '') + t(...W[w]), $('ty').value && t('Jenis hartanah: ', 'Property type: ') + ty($('ty').value), g('ar') && t('Kawasan: ', 'Area: ') + g('ar'), num(g('bu')) && $('bl').textContent.replace(' (RM)', '') + ': ' + rm(num(g('bu'))), buy && pick('py', PY) && t('Pembiayaan: ', 'Financing: ') + pick('py', PY), buy && pick('wh', WH) && t('Jangka masa: ', 'Timeframe: ') + pick('wh', WH), t('Terima kasih.', 'Thank you.')].filter(Boolean).join('\n');
  $('pv').textContent = m; $('go').href = wa(m);
}
// Each enquiry is saved to the owner's private Google Sheet, then WhatsApp opens
const LEADS = 'https://script.google.com/macros/s/AKfycbzjCBBR4QtLJD-nFvUa3jj-NBdEPqMIxEnYECzs_EfYr9zfpUoD7Y-RoZHAbqa-YVLBCw/exec';
let sent = ''; const er = m => { $('er').textContent = m; $('er').hidden = !m; };
$('f').addEventListener('input', () => er(''));
$('go').addEventListener('click', e => {
  const g = i => $(i).value.trim(), d = g('ph').replace(/\D/g, ''), stop = (i, m) => { e.preventDefault(); er(m); $(i).focus(); };
  if (!g('nm')) return stop('nm', t('Sila isi nama anda.', 'Please enter your name.'));
  if (d.length < 9 || d.length > 15) return stop('ph', t('Sila isi nombor telefon yang sah.', 'Please enter a valid phone number.'));
  if (!$('ck').checked) return stop('ck', t('Sila tandakan kotak persetujuan.', 'Please tick the consent box.'));
  er(''); const want = document.querySelector('[name=want]:checked').value, buy = want === 'beli' || want === 'sewa', pk = (i, a) => buy && $(i).value ? a[+$(i).value][0] : '';
  const q = new URLSearchParams({ name: g('nm'), phone: g('ph'), want, type: $('ty').value, area: g('ar'), budget: num(g('bu')) || '', pay: pk('py', PY), when: pk('wh', WH), lang: en ? 'EN' : 'BM', consent: 'yes', website: g('hp') }), k = q.toString();
  if (k === sent) return; sent = k;
  const bad = () => { sent = ''; er(t('Maklumat anda tidak dapat disimpan. Sila tekan hantar di WhatsApp supaya saya menerima mesej anda.', 'Your details could not be saved. Please press send in WhatsApp so that I receive your message.')); };
  fetch(LEADS, { method: 'POST', body: q, keepalive: true }).then(r => r.json()).then(r => { if (!r.ok) bad(); }).catch(bad);
});
function calc() { const p = num($('cp').value), d = Math.min(90, Math.max(0, +$('cd').value || 0)), r = (+$('cr').value || 0) / 1200, n = Math.max(1, Math.min(35, +$('cy').value || 35)) * 12, l = p * (1 - d / 100), m = r ? l * r / (1 - (1 + r) ** (-n)) : l / n, i = m * n - l, s = l + i || 1; $('co').textContent = rm(m); $('cl').textContent = rm(l); $('ci').textContent = rm(i); $('ce').textContent = rm(p - l); $('b1').style.width = l / s * 100 + '%'; $('b2').style.width = i / s * 100 + '%'; }
function paint() {
  document.documentElement.lang = en ? 'en' : 'ms'; $('lang').textContent = en ? 'BM' : 'EN'; $('lang').setAttribute('aria-label', en ? 'Tukar ke Bahasa Melayu' : 'Switch to English');
  all('#site [data-en]').forEach(e => { e.dataset.bm ??= e.textContent; e.textContent = en ? e.dataset.en : e.dataset.bm; });
  put('ty', [['', t('Semua jenis', 'Any type')], ...TY.map(x => [x[0], t(...x)])]); put('py', ld(PY)); put('wh', ld(WH));
  $('sv').innerHTML = SV.map((s, i) => `<li><svg viewBox="0 0 66 66" aria-hidden="true"><path class="c" d="M33 1l9.400 9.400H55.600v13.200L65 33l-9.400 9.400v13.200H42.400L33 65l-9.400-9.400H10.400V42.400L1 33l9.400-9.400V10.400h13.200z"/><path d="${SI[i]}"/></svg><h3>${h(t(s[0], s[1]))}</h3><p>${h(t(s[2], s[3]))}</p></li>`).join('');
  $('ow').href = wa(t('Salam Abang Syamirul,\nSaya ingin memasarkan hartanah saya.\nAlamat: \nJenis: \nKeluasan: \nHarga diminta: \nMasa lawatan: ', 'Dear Abang Syamirul,\nI would like to market my property.\nAddress: \nType: \nArea: \nAsking price: \nViewing times: '));
  filters(); draw(); msg(); calc();
}
$('lang').onclick = () => { en = !en; try { localStorage.setItem('lang', en ? 'en' : 'bm'); } catch {} paint(); };
$('flt').addEventListener('input', () => { filters(); draw(); }); $('clr').onclick = () => { $('fq').value = ''; F.forEach(i => { $(i).value = ''; }); filters(); draw(); $('fq').focus(); };
for (const [f, fn] of [['f', msg], ['c', calc]]) { $(f).addEventListener('input', fn); $(f).addEventListener('change', fn); } for (const f of ['f', 'c', 'flt']) $(f).onsubmit = e => e.preventDefault();
$('ls').addEventListener('click', e => { const b = e.target.closest('.lot'); if (b) detail(b.dataset.id.toLowerCase()); });
const D = $('dlg'); D.addEventListener('click', e => { if (e.target === D || e.target.closest('.x')) return D.close(); const b = e.target.closest('.nv'); if (b) { const s = D.querySelector('.strip'), n = s.children.length, i = Math.round(s.scrollLeft / s.clientWidth); s.scrollTo({ left: (i + +b.dataset.d + n) % n * s.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } });
D.addEventListener('scroll', e => { const s = e.target, c = D.querySelector('.ct'); if (c && s.className === 'strip') c.textContent = Math.round(s.scrollLeft / s.clientWidth) + 1 + ' / ' + s.children.length; }, true);
D.addEventListener('close', () => { if (/^#as-/.test(location.hash)) history.replaceState(null, '', '#listing'); });

// Menu on small screens, and the current section marked in it
const M = $('menu'), B = $('mn'), menu = o => { M.classList.toggle('open', o); B.setAttribute('aria-expanded', o); };
B.onclick = () => menu(!M.classList.contains('open')); M.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && M.classList.contains('open')) { menu(false); B.focus(); } }); document.addEventListener('click', e => { if (!e.target.closest('header')) menu(false); });
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) all('#menu a').forEach(a => { const y = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', y); y ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }), { rootMargin: '-45% 0px -50%' });
all('main section[id]').forEach(x => seen.observe(x));

// Listing slides beside the headline: they move every five seconds unless the visitor is using them
const R = $('sl'), n = R?.children.length || 0;
if (n > 1) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let play = !calm, hold = false, inView = true;
  const at = () => Math.round(R.scrollLeft / R.clientWidth), to = i => R.scrollTo({ left: (i + n) % n * R.clientWidth, behavior: calm ? 'auto' : 'smooth' }), show = () => { $('pp').textContent = play ? '❚❚' : '▶'; $('pp').setAttribute('aria-label', play ? t('Hentikan slaid', 'Pause slides') : t('Mainkan slaid', 'Play slides')); };
  R.addEventListener('scroll', () => { const k = at(); [...$('dots').children].forEach((d, i) => i === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); }, { passive: true });
  $('show').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'pp') { play = !play; show(); } else to(b.dataset.to ? +b.dataset.to : at() + +b.dataset.go); });
  R.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); to(at() + (e.key === 'ArrowRight' ? 1 : -1)); } });
  for (const [a, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) $('show').addEventListener(a, () => { hold = v; });
  R.addEventListener('touchstart', () => { play = false; show(); }, { passive: true });
  const vis = new IntersectionObserver(e => { inView = e[0].isIntersecting; }); vis.observe(R); addEventListener('resize', () => R.scrollTo({ left: at() * R.clientWidth, behavior: 'auto' }));
  setInterval(() => { if (play && !hold && inView && !document.hidden && !$('dlg').open) to(at() + 1); }, 5000); show();
}

// Owner only: the admin link and page. Everyone else never sees or loads them.
let boss = false, adm;
function route() {
  const k = location.hash.slice(1), a = k === 'admin' && boss; $('site').hidden = a; $('admin').hidden = !a;
  if (a) { if (!adm) { adm = true; const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'admin.css'; document.head.append(css); let p = Promise.resolve(); for (const f of ['template.js', 'admin.js']) p = p.then(() => new Promise((y, n) => { const s = document.createElement('script'); s.src = f; s.onload = y; s.onerror = n; document.body.append(s); })); p.catch(() => { $('admin').textContent = 'The admin page did not load. Reload and try again.'; }); } scrollTo(0, 0); }
  else if (k !== 'admin' && LIVE.some(l => l.id.toLowerCase() === k)) detail(k);
}
paint(); route(); addEventListener('hashchange', route);
(async () => {
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : null;
  use('embed')?.then?.(e => e?.emit?.({ type: 'listings', listings: LIVE.map(({ photos, ...x }) => ({ ...x, photos: photos?.length || 0 })) }));
  const u = await use('user'); boss = !!(await u?.canEdit?.()); if (boss) { $('adl').hidden = false; try { if (sessionStorage.getItem('adm')) { sessionStorage.removeItem('adm'); if (location.hash !== '#admin') { location.hash = 'admin'; return; } } } catch {} route(); }
})();
}
