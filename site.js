if (window.top !== window.self) { document.documentElement.hidden = true; throw new Error('This site does not run inside a frame.'); }
// Public behaviour: language, listing filters, details, enquiry, calculator. The owner's admin loads from admin.js.
{
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)], S = JSON.parse($('state').textContent);
// The phone number is stored scrambled and is put on screen only when a visitor asks for it: [shown, digits]
const contact = () => S.info.c ? atob(S.info.c).split('').reverse().join('').split('|') : [S.info.phone || '', S.info.wa || ''];
let en = false; try { en = localStorage.getItem('lang') === 'en'; } catch {}
const t = (b, e) => en ? (e || b) : (b || e), h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), rm = n => 'RM ' + Math.round(n).toLocaleString('en-MY'), num = s => +String(s).replace(/[^\d.]/g, '') || 0, wa = m => 'https://wa.me/' + contact()[1] + (m ? '?text=' + encodeURIComponent(m) : ''), src = p => /^(\/_blob\/|photos\/)[\w./-]+$/.test(p || '') ? p : '';
const TY = [['Teres', 'Terrace house'], ['Semi-D', 'Semi-detached house'], ['Banglo', 'Bungalow'], ['Rumah bandar', 'Townhouse'], ['Apartment / flat', 'Apartment / flat'], ['Kondominium', 'Condominium'], ['Tanah', 'Land'], ['Tanah pertanian', 'Agricultural land'], ['Tanah kediaman', 'Residential land'], ['Tanah komersial', 'Commercial land'], ['Tanah industri', 'Industrial land'], ['Kedai / pejabat', 'Shop / office'], ['Kilang / gudang', 'Factory / warehouse']];
const PY = [['Belum dipilih', 'Not specified'], ['Pinjaman bank', 'Bank loan'], ['LPPSA', 'LPPSA'], ['Tunai', 'Cash']], WH = [['Belum dipilih', 'Not specified'], ['Secepat mungkin', 'As soon as possible'], ['Dalam 1–3 bulan', 'Within 1–3 months'], ['Dalam 3–6 bulan', 'Within 3–6 months'], ['Selepas 6 bulan', 'After 6 months']];
const catOf = l => l.cat === 'land' || /^Tanah/.test(l.type) ? 'land' : l.cat === 'new' ? 'new' : 'subsale', CAT = { new: ['Projek baharu', 'New project'], subsale: ['Subsale', 'Subsale'], land: ['Tanah', 'Land'] }, HASH = { projek: 'new', subsale: 'subsale', tanah: 'land' };
const LIVE = S.listings.filter(l => l.show !== 'Hidden' && l.show !== 'Sold' && l.purpose !== 'Rent'), ty = x => t(...(TY.find(y => y[0] === x) || [x, x]));
let cat = 'subsale'; try { cat = sessionStorage.getItem('cat') || cat; } catch {} if (!CAT[cat]) cat = 'subsale';
const size = (v, u) => isNaN(v) ? String(v) : Number(v).toLocaleString('en-MY') + ' ' + u, land = l => l.landAcres ? l.landAcres + t(' ekar', l.landAcres == 1 ? ' acre' : ' acres') : l.landArea ? size(l.landArea, t('kaki persegi', 'sq ft')) : '';
const put = (id, a) => { const e = $(id), v = e.value; e.innerHTML = a.map(([k, x]) => `<option value="${h(k)}">${h(x)}</option>`).join(''); e.value = a.some(x => String(x[0]) === v) ? v : a[0][0]; };
const ld = ls => ls.map((x, i) => [i || '', t(...x)]);

// Filters work inside the category the visitor picked
const F = ['ft', 'fs', 'fm', 'fb', 'fo'];
function filters() {
  const any = t('Semua', 'All'), types = TY.map(x => x[0]).concat(LIVE.map(l => l.type)).filter((x, i, a) => x && a.indexOf(x) === i && /^Tanah/.test(x) === (cat === 'land'));
  put('ft', [['', any], ...types.map(x => [x, ty(x)])]);
  put('fs', [['', any], ...['Perak', 'Kuala Lumpur', 'Pulau Pinang'].concat(LIVE.map(l => l.state)).filter((x, i, a) => x && a.indexOf(x) === i).map(x => [x, x === 'Pulau Pinang' ? t(x, 'Penang') : x])]);
  put('fm', [['', t('Tiada had', 'No limit')], ...[150000, 200000, 300000, 500000, 800000, 1500000].map(n => [n, rm(n)])]); put('fb', [['', any], ...[1, 2, 3, 4, 5].map(n => [n, n + '+'])]);
  put('fo', [['', t('Terkini', 'Latest')], ['lo', t('Harga: rendah ke tinggi', 'Price: low to high')], ['hi', t('Harga: tinggi ke rendah', 'Price: high to low')]]);
}
let fresh = null, shown = ''; // fresh: gives newly listed cards their entrance, set by the motion code below
function draw() {
  const v = Object.fromEntries(F.map(i => [i, cat === 'land' && i === 'fb' ? '' : $(i).value])), q = $('fq').value.trim().toLowerCase(), all_ = LIVE.filter(l => catOf(l) === cat);
  let L = all_.filter(l => (!v.ft || l.type === v.ft) && (!v.fs || l.state === v.fs) && (!v.fm || (l.price && l.price <= +v.fm)) && (!v.fb || l.beds >= +v.fb) && (!q || [l.id, l.title, l.titleEn, l.location, l.state, l.desc, l.descEn, l.near, l.nearEn].join(' ').toLowerCase().includes(q)));
  if (v.fo) L = [...L].sort((a, b) => ((a.price || 1e12) - (b.price || 1e12)) * (v.fo === 'lo' ? 1 : -1));
  const on = !!(q || v.ft || v.fs || v.fm || v.fb); $('clr').hidden = !on; $('flt').hidden = !all_.length; $('l-fb').hidden = cat === 'land';
  const name = t(...CAT[cat]).toLowerCase(); $('cnt').textContent = all_.length ? (L.length === 1 ? t(`1 pilihan ${name}`, `1 ${name} listing`) : t(`${L.length} pilihan ${name}`, `${L.length} ${name} listings`)) : '';
  $('ls').innerHTML = L.map(card).join('') || `<div class="none"><h3>${on ? t('Tiada hartanah yang sepadan', 'No properties match your criteria') : cat === 'new' ? t('Belum ada projek baharu disenaraikan', 'No new projects are listed yet') : t('Senarai sedang dikemas kini', 'Listings are being updated')}</h3><p>${t('Nyatakan keperluan anda dan saya akan maklumkan apabila ada hartanah yang sesuai.', 'Share your requirements and I will inform you when a suitable property becomes available.')}</p><a class="btn" href="#cari">${t('Hantar pertanyaan', 'Submit an enquiry')}</a></div>`;
  const ids = cat + L.map(l => l.id); if (ids !== shown) fresh?.(); shown = ids;
}
function setCat(c) {
  if (!CAT[c]) return; cat = c; try { sessionStorage.setItem('cat', c); } catch {}
  all('[role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.cat === c)); all('#shot figure').forEach(f => f.classList.toggle('on', f.dataset.cat === c));
  all('#menu a[data-cat]').forEach(a => a.classList.toggle('on', a.dataset.cat === c)); $('ls').setAttribute('aria-labelledby', 't-' + c); $('fq').value = ''; F.forEach(i => { $(i).value = ''; }); filters(); draw();
}
const price = l => (l.price ? (catOf(l) === 'new' ? `<small class="from">${t('Harga bermula dari', 'Price starting from')}</small> ` : '') + rm(l.price) : t('Harga atas permintaan', 'Price on request')) + (l.nego ? ` <small>${t('boleh dirunding', 'negotiable')}</small>` : ''), tag = l => l.show === 'Reserved' ? t('Ditempah', 'Reserved') : t(...CAT[catOf(l)]);
const IC = { bed: 'M3 18v-6h18v6M3 15h18M5 12V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v5M8 12v-2h8v2', bath: 'M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2', size: 'M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6', type: 'M3 11l9-7 9 7M6 9v11h12V9M10 20v-6h4v6' }, sp1 = (k, x) => x ? `<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>${h(x)}</span>` : '';
const card = l => { const p = src(l.photos?.[0]); return `<button type="button" class="lot" data-id="${h(l.id)}"><span class="ph">${p ? `<img src="${h(p)}" alt="" loading="lazy">` : ''}<span class="tag">${tag(l)}</span></span><span class="tx"><span class="price">${price(l)}</span><h3>${h(t(l.title, l.titleEn))}</h3><p>${h(l.location)}</p><span class="sps">${sp1('type', ty(l.type)) + sp1('bed', l.beds && t(`${l.beds} bilik tidur`, `${l.beds} bedrooms`)) + sp1('bath', l.baths && t(`${l.baths} bilik air`, `${l.baths} bathrooms`)) + sp1('size', l.builtUp ? size(l.builtUp, t('kaki persegi', 'sq ft')) : land(l))}</span></span></button>`; };
function detail(id) {
  const l = LIVE.find(x => x.id.toLowerCase() === id); if (!l) return; const P = (l.photos || []).map(src).filter(Boolean), ti = t(l.title, l.titleEn);
  const sp = [[t('Jenis', 'Type'), ty(l.type)], [t('Bilik tidur', 'Bedrooms'), l.beds], [t('Bilik air', 'Bathrooms'), l.baths], [t('Keluasan binaan', 'Built-up area'), l.builtUp && size(l.builtUp, t('kaki persegi', 'sq ft'))], [t('Keluasan tanah', 'Land area'), land(l)], [t('Pegangan', 'Tenure'), l.tenure && t(l.tenure === 'Freehold' ? 'Hak milik kekal' : l.tenure === 'Leasehold' ? 'Pajakan' : l.tenure, l.tenure)], [t('Status tanah', 'Land status'), t(l.status, l.statusEn)], [t('Rujukan', 'Reference'), l.id]].filter(x => x[1]);
  $('dlg').innerHTML = `<div class="dt"><div class="gal"><div class="strip" tabindex="0" role="group" aria-label="${h(t('Gambar', 'Photographs'))}">${P.map((u, i) => `<img src="${h(u)}" alt="${h(ti)} (${i + 1}/${P.length})"${i ? ' loading="lazy"' : ''}>`).join('')}</div>${P.length > 1 ? `<button class="nv" type="button" data-d="-1" aria-label="${t('Gambar sebelumnya', 'Previous photograph')}">‹</button><button class="nv" type="button" data-d="1" aria-label="${t('Gambar seterusnya', 'Next photograph')}">›</button><span class="ct">1 / ${P.length}</span>` : ''}</div><div class="inf"><button type="button" class="txt x">${t('Tutup', 'Close')}</button><p class="price">${price(l)}</p><h2 id="dh">${h(ti)}</h2><p class="meta">${h(l.location)}</p><dl class="spec">${sp.map(x => `<dt>${h(x[0])}</dt><dd>${h(x[1])}</dd>`).join('')}</dl><p>${h(t(l.desc, l.descEn))}</p>${l.near ? `<p>${h(t(l.near, l.nearEn))}</p>` : ''}<button type="button" class="btn" data-ask="${h(l.id)}">${t('Tanya tentang hartanah ini', 'Enquire about this property')}</button></div></div>`;
  $('dlg').setAttribute('aria-labelledby', 'dh'); if (!$('dlg').open) $('dlg').showModal();
}

// Enquiry and calculator
const W = { beli: ['Saya ingin membeli hartanah.', 'I would like to buy a property.'], jual: ['Saya ingin menjual hartanah saya.', 'I would like to sell my property.'], refinance: ['Saya ingin membuat pembiayaan semula (refinance) hartanah saya.', 'I would like to refinance my property.'], nasihat: ['Saya ingin mendapatkan nasihat berkaitan hartanah.', 'I would like to seek advice on a property matter.'] };
let asked = null; // the listing a visitor pressed "Enquire" on
function msg() {
  const w = document.querySelector('[name=want]:checked').value, own = w === 'jual', re = w === 'refinance', buy = w === 'beli', g = i => $(i).value.trim(), pick = (i, a) => $(i).value ? t(...a[+$(i).value]) : ''; all('.q').forEach(e => e.hidden = !buy);
  $('al').textContent = own || re ? t('Lokasi hartanah', 'Property location') : t('Kawasan pilihan', 'Preferred area');
  $('bl').textContent = re ? t('Baki pinjaman (RM)', 'Outstanding loan (RM)') : own ? t('Harga diminta (RM)', 'Asking price (RM)') : t('Bajet (RM)', 'Budget (RM)');
  const m = [t('Salam Abang Syamirul,', 'Dear Abang Syamirul,'), (g('nm') ? t(`Nama saya ${g('nm')}. `, `My name is ${g('nm')}. `) : '') + t(...W[w]), w === 'beli' && asked && t('Hartanah: ', 'Property: ') + t(asked.title, asked.titleEn) + ' (' + asked.id + ')', $('ty').value && t('Jenis hartanah: ', 'Property type: ') + ty($('ty').value), g('ar') && (own || re ? t('Lokasi: ', 'Location: ') : t('Kawasan: ', 'Area: ')) + g('ar'), num(g('bu')) && $('bl').textContent.replace(' (RM)', '') + ': ' + rm(num(g('bu'))), buy && pick('py', PY) && t('Pembiayaan: ', 'Financing: ') + pick('py', PY), buy && pick('wh', WH) && t('Jangka masa: ', 'Timeframe: ') + pick('wh', WH), t('Terima kasih.', 'Thank you.')].filter(Boolean).join('\n');
  $('pv').textContent = m;
  // No consent, no WhatsApp link: the button cannot be opened any other way either
  if ($('ck').checked) $('go').href = wa(m); else $('go').removeAttribute('href');
}
// Each enquiry is saved to the owner's private Google Sheet, then WhatsApp opens
const LEADS = 'https://script.google.com/macros/s/AKfycbzjCBBR4QtLJD-nFvUa3jj-NBdEPqMIxEnYECzs_EfYr9zfpUoD7Y-RoZHAbqa-YVLBCw/exec';
let sent = ''; const er = m => { $('er').textContent = m; $('er').hidden = !m; };
$('f').addEventListener('input', () => er(''));
$('go').addEventListener('keydown', e => { if (e.key === 'Enter' && !$('go').hasAttribute('href')) $('go').click(); });
$('go').addEventListener('click', e => {
  const g = i => $(i).value.trim(), d = g('ph').replace(/\D/g, ''), stop = (i, m) => { e.preventDefault(); er(m); $(i).focus(); };
  if (!g('nm')) return stop('nm', t('Sila isi nama anda.', 'Please enter your name.'));
  if (d.length < 9 || d.length > 15) return stop('ph', t('Sila isi nombor telefon yang sah.', 'Please enter a valid phone number.'));
  if (!$('ck').checked) return stop('ck', t('Sila tandakan kotak persetujuan.', 'Please tick the consent box.'));
  er(''); const want = document.querySelector('[name=want]:checked').value, buy = want === 'beli', pk = (i, a) => buy && $(i).value ? a[+$(i).value][0] : '';
  const q = new URLSearchParams({ name: g('nm'), phone: g('ph'), want, type: $('ty').value, area: [buy && asked && asked.id, g('ar')].filter(Boolean).join(' · '), budget: num(g('bu')) || '', pay: pk('py', PY), when: pk('wh', WH), lang: en ? 'EN' : 'BM', consent: 'yes', website: g('hp') }), k = q.toString();
  if (k === sent) return; sent = k;
  const bad = () => { sent = ''; er(t('Maklumat anda tidak dapat disimpan. Sila tekan hantar di WhatsApp supaya saya menerima mesej anda.', 'Your details could not be saved. Please press send in WhatsApp so that I receive your message.')); };
  const post = b => fetch(LEADS, { method: 'POST', body: b, keepalive: true }).then(r => r.json());
  // If the sheet does not know the refinance choice yet, save it as advice, marked Refinance
  post(q).then(r => { if (r.ok || want !== 'refinance') return r; q.set('want', 'nasihat'); q.set('area', ('Refinance. ' + g('ar')).trim()); return post(q); }).then(r => { if (!r.ok) bad(); }).catch(bad);
});
// Home loan calculator: monthly reducing balance. It never guesses: a box it cannot read shows a message, not a figure.
// Prices may be typed as 350000, 350,000, 350.000, 350k or 1.2 juta
function money(v) {
  const m = String(v).trim().toLowerCase().replace(/^rm/, '').replace(/\s+/g, '').match(/^([\d.,]+)(k|ribu|j|jt|juta|m|mil|million)?$/); if (!m) return NaN;
  let n = m[1];
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(n)) n = n.replace(/,/g, ''); else if (!m[2] && /^\d{1,3}(\.\d{3})+$/.test(n)) n = n.replace(/\./g, ''); else if (/^\d+,\d{1,2}$/.test(n)) n = n.replace(',', '.');
  return /^\d+(\.\d+)?$/.test(n) ? Number(n) * (!m[2] ? 1 : /^(k|ribu)$/.test(m[2]) ? 1e3 : 1e6) : NaN;
}
const dec = v => { const n = String(v).trim().replace(/\s*%$/, '').replace(',', '.'); return /^(\d+(\.\d*)?|\.\d+)$/.test(n) ? Number(n) : NaN; };
const rm2 = n => 'RM ' + n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let dpRm = false, kept = null; // is the down payment in ringgit or %? kept holds the exact figure behind a rounded one after switching
function calc() {
  const raw = k => $(k).value.trim(), p = raw('cp') ? money(raw('cp')) : 0, x = !raw('cd') ? 0 : kept?.s === raw('cd') ? kept.v : (dpRm ? money : dec)(raw('cd')), a = raw('cr') ? dec(raw('cr')) : null, y = raw('cy') ? dec(raw('cy')) : 0;
  const priced = p >= 10000 && p <= 1e9, down = dpRm ? x : p * x / 100;
  // An empty or zero box is simply not filled in yet; only something that cannot be right gets a message
  const bad = p !== 0 && !priced ? ['cp', t('Masukkan harga penuh, contohnya 350,000 atau 350k.', 'Enter the full price, for example 350,000 or 350k.')]
    : !dpRm && !(x >= 0 && x < 100) ? ['cd', t('Wang pendahuluan mestilah antara 0% hingga 99%.', 'The down payment must be from 0% to 99%.')]
    : dpRm && !(x >= 0 && (!priced || x < p)) ? ['cd', t('Wang pendahuluan mestilah kurang daripada harga hartanah.', 'The down payment must be less than the property price.')]
    : a !== null && !(a >= 0 && a <= 15) ? ['cr', t('Masukkan kadar faedah antara 0% hingga 15%, contohnya 4.', 'Enter an interest rate from 0% to 15%, for example 4.')]
    : y !== 0 && !(y >= 1 && y <= 40 && Number.isInteger(y)) ? ['cy', t('Tempoh pinjaman mestilah 1 hingga 40 tahun.', 'The loan tenure must be 1 to 40 years.')] : null;
  const wait = !bad && (!priced || a === null || !y);
  for (const k of ['cp', 'cd', 'cr', 'cy']) $(k).setAttribute('aria-invalid', bad?.[0] === k);
  $('cerr').hidden = !bad && !wait; $('cerr').textContent = bad ? bad[1] : wait ? t('Isi harga, kadar faedah dan tempoh pinjaman untuk melihat ansuran.', 'Fill in the price, interest rate and loan tenure to see the instalment.') : '';
  $('cph').textContent = priced ? rm(p) : '';
  $('cdh').textContent = !priced || !raw('cd') || bad?.[0] === 'cd' ? '' : dpRm ? t(`= ${+(x / p * 100).toFixed(2)}% daripada harga`, `= ${+(x / p * 100).toFixed(2)}% of the price`) : '= ' + rm(down);
  $('cyh').textContent = y >= 1 && y <= 40 && Number.isInteger(y) ? t(`${y * 12} bulan`, `${y * 12} months`) : t('Maksimum 40 tahun', 'Maximum 40 years');
  if (bad || wait) { $('co').textContent = bad ? '—' : rm2(0); for (const k of ['cl', 'ci', 'ct', 'ce']) $(k).textContent = bad ? '—' : rm(0); $('cfx').textContent = ''; $('csch').innerHTML = ''; $('b1').style.width = $('b2').style.width = '0'; return; }
  const r = a / 1200, n = y * 12, l = p - down, m = r ? l * r / (1 - (1 + r) ** -n) : l / n, total = m * n, i = total - l;
  $('co').textContent = rm2(m); $('cl').textContent = rm(l); $('ci').textContent = rm(i); $('ct').textContent = rm(total); $('ce').textContent = rm(down);
  $('b1').style.width = l / total * 100 + '%'; $('b2').style.width = i / total * 100 + '%';
  $('cfx').textContent = t(`Pinjaman ${rm(l)} pada kadar ${a}% setahun (${a}% ÷ 12 setiap bulan), dibayar selama ${n} bulan. Ansuran = P × r ÷ (1 − (1 + r)^−n), dengan P ialah jumlah pinjaman, r kadar bulanan dan n bilangan bulan. Faedah dikira atas baki pinjaman yang tinggal setiap bulan.`, `A loan of ${rm(l)} at ${a}% a year (${a}% ÷ 12 each month), repaid over ${n} months. Instalment = P × r ÷ (1 − (1 + r)^−n), where P is the loan amount, r the monthly rate and n the number of months. Interest is charged each month on the balance still owed.`);
  $('csch').innerHTML = years(l, r, n, m);
}
// What is paid off each year, for both calculators
function years(l, r, n, m) {
  let bal = l, rows = '', pr = 0, it = 0;
  for (let k = 1; k <= n; k++) { const x = bal * r; it += x; pr += m - x; bal -= m - x; if (k % 12 === 0 || k === n) { rows += `<tr><td>${Math.ceil(k / 12)}</td><td>${rm(pr)}</td><td>${rm(it)}</td><td>${rm(Math.max(0, bal))}</td></tr>`; pr = it = 0; } }
  return rows;
}
// Loan eligibility: the instalment left after commitments within the DSR limit, turned back into a loan amount
function elig() {
  const raw = k => $(k).value.trim(), i = raw('kli') ? money(raw('kli')) : 0, c = raw('klc') ? money(raw('klc')) : 0, d = raw('kld') ? dec(raw('kld')) : 0, a = raw('klr') ? dec(raw('klr')) : null, y = raw('kly') ? dec(raw('kly')) : 0;
  const bad = !(i >= 0 && i <= 1e7) ? ['kli', t('Masukkan pendapatan bulanan dalam RM, contohnya 5,000.', 'Enter your monthly income in RM, for example 5,000.')]
    : !(c >= 0 && c <= 1e7) ? ['klc', t('Masukkan jumlah komitmen bulanan dalam RM, contohnya 800.', 'Enter your monthly commitments in RM, for example 800.')]
    : d !== 0 && !(d >= 1 && d <= 100) ? ['kld', t('Had DSR mestilah antara 1% hingga 100%.', 'The debt service ratio limit must be from 1% to 100%.')]
    : a !== null && !(a >= 0 && a <= 15) ? ['klr', t('Masukkan kadar faedah antara 0% hingga 15%, contohnya 4.2.', 'Enter an interest rate from 0% to 15%, for example 4.2.')]
    : y !== 0 && !(y >= 1 && y <= 40 && Number.isInteger(y)) ? ['kly', t('Tempoh pinjaman mestilah 1 hingga 40 tahun.', 'The loan tenure must be 1 to 40 years.')] : null;
  const wait = !bad && (!(i > 0) || !d || a === null || !y), limit = i * d / 100, m = limit - c, r = a / 1200, n = y * 12, ok = !bad && !wait && m > 0, full = !bad && !wait && !ok;
  const l = !ok ? 0 : r ? m * (1 - (1 + r) ** -n) / r : m * n;
  for (const k of ['kli', 'klc', 'kld', 'klr', 'kly']) $(k).setAttribute('aria-invalid', bad?.[0] === k);
  $('klih').textContent = i > 0 && i <= 1e7 ? rm(i) : ''; $('klch').textContent = raw('klc') && c >= 0 && c <= 1e7 ? rm(c) : t('Kereta, peribadi, kad kredit dan lain-lain', 'Car, personal, credit card and other loans');
  $('kldh').textContent = t('Biasanya 60% hingga 70%', 'Usually 60% to 70%'); $('klyh').textContent = y >= 1 && y <= 40 && Number.isInteger(y) ? t(`${n} bulan`, `${n} months`) : t('Maksimum 40 tahun', 'Maximum 40 years');
  $('klm').hidden = ok; $('klm').textContent = bad ? bad[1] : wait ? t('Isi pendapatan, had DSR, kadar faedah dan tempoh pinjaman untuk melihat anggaran.', 'Fill in your income, DSR limit, interest rate and loan tenure to see an estimate.')
    : full ? t('Komitmen semasa anda sudah mencapai had DSR ini, jadi tiada baki untuk ansuran baharu. Hubungi saya untuk membincangkan pilihan anda.', 'Your current commitments already reach this DSR limit, leaving no room for a new instalment. Contact me to discuss your options.') : '';
  const show = v => bad ? '—' : rm(wait ? 0 : v);
  $('kll').textContent = show(l); $('klk').textContent = show(c); $('klp').textContent = show(Math.max(0, m)); $('kls').textContent = show(limit); $('klh').textContent = show(l / .9);
  $('kb1').style.width = ok || full ? Math.min(100, c / limit * 100) + '%' : '0'; $('kb2').style.width = ok ? m / limit * 100 + '%' : '0';
  $('klf').textContent = ok ? t(`Had DSR ${d}% daripada pendapatan ${rm(i)} ialah ${rm(limit)} sebulan. Selepas tolak komitmen ${rm(c)}, baki ${rm(m)} boleh digunakan untuk ansuran. Pada kadar ${a}% setahun selama ${n} bulan, ansuran itu menampung pinjaman kira-kira ${rm(l)}.`, `A ${d}% DSR limit on an income of ${rm(i)} is ${rm(limit)} a month. After commitments of ${rm(c)}, ${rm(m)} is left for the instalment. At ${a}% a year over ${n} months, that instalment supports a loan of about ${rm(l)}.`) : '';
  $('klsch').innerHTML = ok ? years(l, r, n, m) : '';
}
// Switching between % and RM keeps the same down payment
document.querySelector('#c .unit').addEventListener('click', e => {
  const b = e.target.closest('[data-u]'); if (!b || (b.dataset.u === 'rm') === dpRm) return;
  const p = money($('cp').value), x = kept?.s === $('cd').value.trim() ? kept.v : (dpRm ? money : dec)($('cd').value); dpRm = !dpRm;
  const v = p >= 10000 && x > 0 ? (dpRm ? p * x / 100 : x / p * 100) : null;
  $('cd').value = v === null ? '' : dpRm ? Math.round(v).toLocaleString('en-MY') : String(+v.toFixed(2)); kept = v === null ? null : { s: $('cd').value, v };
  for (const o of b.parentElement.children) o.setAttribute('aria-pressed', o === b); calc(); $('cd').focus();
});
for (const k of ['cp', 'cd']) $(k).addEventListener('input', () => { kept = null; calc(); });
// A price typed in short form is written out in full once the visitor leaves the box
$('cp').addEventListener('blur', () => { const p = money($('cp').value); if (p >= 10000 && p <= 1e9) $('cp').value = Math.round(p).toLocaleString('en-MY'); });
function paint() {
  document.documentElement.lang = en ? 'en' : 'ms'; $('lang').textContent = en ? 'BM' : 'EN'; $('lang').setAttribute('aria-label', en ? 'Tukar ke Bahasa Melayu' : 'Switch to English');
  all('#site [data-en]').forEach(e => { e.dataset.bm ??= e.textContent; e.textContent = en ? e.dataset.en : e.dataset.bm; });
  put('ty', [['', t('Semua jenis', 'Any type')], ...TY.map(x => [x[0], t(...x)])]); put('py', ld(PY)); put('wh', ld(WH));
  filters(); draw(); msg(); calc(); elig(); words();
}
$('lang').onclick = () => { en = !en; try { localStorage.setItem('lang', en ? 'en' : 'bm'); } catch {} paint(); };
$('flt').addEventListener('input', () => { filters(); draw(); }); $('clr').onclick = () => { $('fq').value = ''; F.forEach(i => { $(i).value = ''; }); filters(); draw(); $('fq').focus(); };
for (const [f, fn] of [['f', msg], ['c', calc], ['kl', elig]]) { $(f).addEventListener('input', fn); $(f).addEventListener('change', fn); } for (const f of ['f', 'c', 'kl', 'flt']) $(f).onsubmit = e => e.preventDefault();
// Category tabs, and any link that names a category
document.addEventListener('click', e => { const w = e.target.closest('[data-want]'); if (w) { document.querySelector(`[name=want][value=${w.dataset.want}]`).checked = true; msg(); return; } const c = e.target.closest('[data-cat]'); if (c && c.matches('a,button')) { e.preventDefault(); setCat(c.dataset.cat); if (c.matches('a')) { menu(false); $('listing').scrollIntoView(); } return; } const l = e.target.closest('[data-l]'); if (l) { e.preventDefault(); detail(l.dataset.l); } });
document.querySelector('.cats').addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); const a = all('[role=tab]'), b = a[(a.indexOf(document.activeElement) + k + a.length) % a.length]; b.focus(); setCat(b.dataset.cat); });
$('ls').addEventListener('click', e => { const b = e.target.closest('.lot'); if (b) detail(b.dataset.id.toLowerCase()); });
const D = $('dlg'); D.addEventListener('click', e => { if (e.target === D || e.target.closest('.x')) return D.close(); const b = e.target.closest('.nv'); if (b) { const s = D.querySelector('.strip'), n = s.children.length, i = Math.round(s.scrollLeft / s.clientWidth); s.scrollTo({ left: (i + +b.dataset.d + n) % n * s.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } });
D.addEventListener('scroll', e => { const s = e.target, c = D.querySelector('.ct'); if (c && s.className === 'strip') c.textContent = Math.round(s.scrollLeft / s.clientWidth) + 1 + ' / ' + s.children.length; }, true);
D.addEventListener('close', () => { if (/^#as-/.test(location.hash)) history.replaceState(null, '', '#listing'); });

// Menu on small screens, and the current section marked in it
const M = $('menu'), B = $('mn'), menu = o => { M.classList.toggle('open', o); B.setAttribute('aria-expanded', o); $('hd').classList.toggle('open', o); document.body.classList.toggle('lock', o); };
B.onclick = () => menu(!M.classList.contains('open'));

// The number is shown by one button only, in the About section
function showNumber() {
  const [shown, digits] = contact();
  $('callnum').textContent = shown; $('callwa').href = wa(); $('calltel').href = 'tel:+' + digits; $('call').showModal();
}
document.addEventListener('click', e => { if (e.target.closest('[data-call]')) showNumber(); });
// Asking about a property, or offering one, goes to the enquiry form
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ask]'); if (!b) return;
  asked = LIVE.find(x => x.id === b.dataset.ask) || null; if ($('dlg').open) $('dlg').close();
  document.querySelector(`[name=want][value=${b.dataset.ask === 'owner' ? 'jual' : 'beli'}]`).checked = true; msg(); $('cari').scrollIntoView(); if (matchMedia('(pointer:fine)').matches) $('nm').focus({ preventScroll: true });
});
$('callx').onclick = () => $('call').close(); $('call').addEventListener('click', e => { if (e.target === $('call')) $('call').close(); });
$('call').addEventListener('close', () => { $('callnum').textContent = ''; $('callwa').removeAttribute('href'); $('calltel').removeAttribute('href'); });
 M.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && M.classList.contains('open')) { menu(false); B.focus(); } }); document.addEventListener('click', e => { if (!e.target.closest('header')) menu(false); });
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) all('#menu a:not([data-cat])').forEach(a => { const y = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', y); y ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }), { rootMargin: '-45% 0px -50%' });
all('main section[id]').forEach(x => seen.observe(x));

// Motion. All of it is extra: the page is complete without it, and it stops for visitors who ask for less motion
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const scroll = () => { const y = scrollY; $('bar').style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; $('hd').classList.toggle('solid', y > 40); $('stick').classList.toggle('up', y > innerHeight * .6); const s = $('say'), r = s.getBoundingClientRect(), p = calm ? 1 : Math.min(1, Math.max(0, (innerHeight * .9 - r.top) / (innerHeight * .55))), w = s.children; for (let i = 0; i < w.length; i++) w[i].classList.toggle('lit', i < p * w.length); };
function words() { const s = $('say'); s.innerHTML = s.textContent.split(' ').map(w => `<span>${h(w)}</span>`).join(' '); scroll(); }
addEventListener('scroll', scroll, { passive: true });
// Entrances: each part sweeps, flips or slides in the first time it is scrolled to, photographs open like a curtain, and cards catch a gold shine
if (!calm && 'IntersectionObserver' in window && Element.prototype.animate) {
  const end = { opacity: 1, transform: 'none', filter: 'none' }, FX = {
    title: [{ opacity: 0, clipPath: 'inset(-12% 100% -12% 0)', transform: 'translateX(-28px)' }, { opacity: 1, clipPath: 'inset(-12% -4% -12% 0)', transform: 'none' }],
    left: [{ opacity: 0, transform: 'translateX(-90%) skewX(8deg)' }, end], right: [{ opacity: 0, transform: 'translateX(90%) skewX(-8deg)' }, end],
    flip: [{ opacity: 0, transform: 'perspective(900px) rotateX(-70deg) translateY(70px)' }, end],
    zoom: [{ opacity: 0, transform: 'scale(.6)', filter: 'blur(12px)' }, end], rise: [{ opacity: 0, transform: 'translateY(60px)', filter: 'blur(8px)' }, end],
    curtain: [{ opacity: 0, clipPath: 'inset(0 50% 0 50%)', transform: 'scale(1.12)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', transform: 'none' }] };
  const plan = new WeakMap(), io = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return; const e = x.target, [k, delay] = plan.get(e); io.unobserve(e); e.style.opacity = '';
    e.animate(FX[k], { duration: 1300, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    if (e.matches('.lot,.sv,.shot')) for (const i of e.querySelectorAll('img')) i.animate([{ transform: 'scale(1.4)', filter: 'brightness(1.7)' }, { transform: 'scale(1)', filter: 'none' }], { duration: 2200, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    if (e.matches('.lot,.sv,.out,.eout')) setTimeout(() => e.classList.add('shine'), delay + 800);
  }), { rootMargin: '0px 0px -8% 0px' });
  const add = (q, k, step = 0) => all(q).forEach(e => { if (plan.has(e)) return; const n = [...e.parentNode.children].indexOf(e); plan.set(e, [typeof k === 'function' ? k(n) : k, step * n % 900]); e.style.opacity = 0; io.observe(e); });
  const turn = n => ['left', 'flip', 'right'][n % 3];
  add('main h2:not(#say), .big', 'title'); add('main .no', 'left'); add('main .orn, main .rule', 'zoom'); add('main .band .lead:not(.hero .lead), .agency .in>*', 'rise');
  add('.cats button', 'left', 110); add('.shot, .who', 'curtain'); add('.sv', turn, 140); add('.flt, #roll', 'rise');
  add('#f>*', 'flip', 70); add('#c>*, #kl>*', 'rise', 90); add('.out, .eout', 'zoom'); add('.need li', 'right', 110); add('.bio>*', 'right', 60);
  fresh = () => add('#ls .lot', turn, 140);
}
// The opening photographs change every five seconds, in step with the floating cards
const P = all('#bg img'), G = all('#float .gl'); let now = 0, play = !calm, hold = false;
const mark = c => { G.forEach(x => x === c ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); if (c) $('float').scrollTo({ left: c.offsetLeft - $('float').offsetLeft - 18, behavior: calm ? 'auto' : 'smooth' }); };
const go = i => { now = (i + P.length) % P.length; P.forEach((x, k) => x.classList.toggle('on', k === now)); mark(G.find(c => c.dataset.l === P[now].dataset.of)); };
if (P.length) mark(G.find(c => c.dataset.l === P[0].dataset.of));
if (P.length > 1) {
  const show = () => { $('pp').textContent = play ? '❚❚' : '▶'; $('pp').setAttribute('aria-label', play ? t('Hentikan gerakan', 'Pause motion') : t('Mainkan gerakan', 'Play motion')); $('site').classList.toggle('still', !play); };
  $('pp').onclick = () => { play = !play; show(); };
  G.forEach(c => { for (const a of ['pointerenter', 'focus']) c.addEventListener(a, () => { hold = true; const k = P.findIndex(x => x.dataset.of === c.dataset.l); if (k >= 0) go(k); else mark(c); }); for (const a of ['pointerleave', 'blur']) c.addEventListener(a, () => { hold = false; }); });
  setInterval(() => { if (play && !hold && scrollY < innerHeight * .7 && !document.hidden && !$('dlg').open) go(now + 1); }, 5000); show();
}
// Gallery: a second copy of the photographs lets the strip loop without a seam
const roll = $('roll')?.firstElementChild;
if (roll && !calm) { for (const a of [...roll.children]) { const c = a.cloneNode(true); c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); roll.append(c); } roll.parentElement.classList.add('go'); roll.style.animationDuration = roll.children.length * 4 + 's'; }
// Lobby music: calm classical piano (Satie, Debussy, Schumann; all long out of copyright), played from recordings of a real grand piano.
// The recordings and notes sit in the page's own "piano" block, below this script, so the listings never wait for them.
// Browsers do not allow sound before a visitor touches the page, so it begins with the first tap, click or key. The button turns it off, and that choice is remembered.
// Piano recordings: Salamander Grand Piano by Alexander Holm, CC BY 3.0. Scores: Mutopia Project, CC0.
function band(c, out, PIANO) {
  const R = c.sampleRate, key = {}, dry = c.createGain(), room = c.createConvolver(), wet = c.createGain(), tail = c.createBuffer(2, R * 2.6 | 0, R), soft = c.createBiquadFilter();
  for (let k = 0; k < 2; k++) { const d = tail.getChannelData(k); let y = 0, z = 0; for (let i = 0; i < d.length; i++) { const x = i / d.length; y += (Math.random() * 2 - 1 - y) * (.42 - .36 * x); z += (y - z) * .02; d[i] = (y - z) * (1 - x) ** 2.6 * Math.min(1, i / (R * .02)); } }
  soft.type = 'highshelf'; soft.frequency.value = 3200; soft.gain.value = -5; room.buffer = tail; wet.gain.value = .3; soft.connect(dry).connect(out); soft.connect(room).connect(wet).connect(out);
  const ready = Promise.all(Object.entries(PIANO).map(([m, s]) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return new Promise((y, n) => c.decodeAudioData(u.buffer, y, n)).then(x => { key[m] = x; }); })), have = Object.keys(PIANO).map(Number);
  const strike = ([, m, len, v], t) => { const near = have.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a), s = c.createBufferSource(), g = c.createGain(); s.buffer = key[near]; s.playbackRate.value = 2 ** ((m - near) / 12); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + len, .16); s.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = (m - 62) / 75; g.connect(p).connect(soft); } else g.connect(soft); s.start(t); s.stop(t + len + 1.2); };
  return { ready, strike };
}
// Each note is written in five or six characters: wait, key, length, touch
const notes = s => { const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', a = []; let i = 0, t = 0; const n = () => s[i] === '.' ? (i++, 64 + A.indexOf(s[i++])) : A.indexOf(s[i++]); while (i < s.length) { t += (A.indexOf(s[i++]) * 64 + A.indexOf(s[i++])) / 100; a.push([t, 21 + n(), (A.indexOf(s[i++]) / 63) ** 2 * 9.6, A.indexOf(s[i++]) / 40]); } return a; };
{
  const b = document.createElement('button'), GO = ['pointerup', 'keydown', 'touchend', 'click']; b.id = 'mus'; b.type = 'button'; b.innerHTML = '<span aria-hidden="true"><i></i><i></i><i></i></span><b></b>'; $('site').append(b);
  let on = true, c, vol, ready, strike, songs, song = 0, at = 0, begin = 0, timer; try { on = localStorage.getItem('music') !== 'off'; } catch {}
  const quiet = () => document.hidden || location.hash === '#admin', whole = () => document.readyState !== 'loading' ? null : new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
  const name = () => { b.classList.toggle('on', !!(on && timer && c?.state === 'running')); b.setAttribute('aria-pressed', on); b.title = on ? t('Tutup muzik', 'Turn music off') : t('Pasang muzik', 'Turn music on'); b.setAttribute('aria-label', b.title); b.lastChild.textContent = t('Muzik', 'Music'); };
  // Notes are handed over two seconds ahead; when a piece ends, the next begins after a short pause
  const tick = () => { for (;;) { const s = songs[song]; while (at < s.length) { if (begin + s[at][0] > c.currentTime + 2) return; strike(s[at], Math.max(c.currentTime, begin + s[at][0])); at++; } const l = s[s.length - 1]; begin += l[0] + l[2] + 2; song = (song + 1) % songs.length; at = 0; } };
  const load = async () => { await whole(); const d = JSON.parse($('piano').textContent), f = band(c, vol, d.keys); await f.ready; strike = f.strike; songs = d.pieces.map(notes); begin = c.currentTime + .2; };
  async function start() {
    if (!on || quiet()) return;
    if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); vol = c.createGain(); vol.gain.value = 0; vol.connect(c.destination); c.onstatechange = name; }
    c.resume(); await new Promise(r => setTimeout(r, 60)); if (c.state !== 'running') return;
    GO.forEach(e => removeEventListener(e, first, true)); try { await (ready ||= load()); } catch { ready = null; return; }
    if (!on || quiet()) return stop();
    vol.gain.cancelScheduledValues(c.currentTime); vol.gain.setTargetAtTime(.5, c.currentTime, .5); clearInterval(timer); tick(); timer = setInterval(tick, 500); name();
  }
  function stop() { clearInterval(timer); timer = 0; if (!c) return; vol.gain.cancelScheduledValues(c.currentTime); vol.gain.setTargetAtTime(0, c.currentTime, .12); setTimeout(() => { if (!on || quiet()) c.suspend(); }, 600); name(); }
  const first = e => { if (!e.target.closest?.('#mus')) start(); };
  GO.forEach(e => addEventListener(e, first, true));
  b.onclick = () => { on = !(on && timer); try { localStorage.setItem('music', on ? 'on' : 'off'); } catch {} on ? start() : stop(); name(); };
  document.addEventListener('visibilitychange', () => { if (c) document.hidden ? stop() : start(); }); addEventListener('hashchange', () => { if (c) quiet() ? stop() : start(); });
  const by = document.createElement('p'), credit = () => { by.textContent = t('Muzik: Satie, Debussy dan Schumann. Rakaman piano: Salamander Grand Piano oleh Alexander Holm, CC BY 3.0.', 'Music: Satie, Debussy and Schumann. Piano recordings: Salamander Grand Piano by Alexander Holm, CC BY 3.0.'); }; document.querySelector('.fn').parentElement.append(by);
  $('lang').addEventListener('click', () => { name(); credit(); }); name(); credit();
}
// Visitor count, on the public address only (not the copy inside Claude or HQ): one per device per day. Only a number is kept, in the owner's own Google account. Nothing shows until the counter answers.
{
  const p = document.createElement('p'), day = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' }); p.id = 'vis'; p.hidden = true; let v, seenDay = ''; try { seenDay = localStorage.getItem('visit') || ''; } catch {}
  const f = x => x.toLocaleString('en-MY'), say = () => { if (v) p.textContent = t(`${f(v.total)} pelawat · ${f(v.today)} hari ini`, `${f(v.total)} ${v.total === 1 ? 'visitor' : 'visitors'} · ${f(v.today)} today`); };
  document.querySelector('.fn').after(p); $('lang').addEventListener('click', say);
  if (!navigator.webdriver && window.top === window.self) fetch(`${LEADS}?visit=${seenDay === day ? 0 : 1}`, { cache: 'no-store' }).then(r => r.json()).then(r => { if (!Number.isInteger(r.total) || !Number.isInteger(r.today)) return; v = r; try { localStorage.setItem('visit', day); } catch {} say(); p.hidden = false; }).catch(() => {});
}
// Owner only: the admin link and page. Everyone else never sees or loads them.
let boss = false, adm;
function route() {
  const k = location.hash.slice(1), a = k === 'admin' && boss; $('site').hidden = a; $('admin').hidden = !a;
  if (a) { if (!adm) { adm = true; const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'admin.css'; document.head.append(css); let p = Promise.resolve(); for (const f of ['template.js', 'bm.js', 'proof.js', 'admin.js']) p = p.then(() => new Promise((y, n) => { const s = document.createElement('script'); s.src = f; s.onload = y; s.onerror = n; document.body.append(s); })); p.catch(() => { $('admin').textContent = 'The admin page did not load. Reload and try again.'; }); } scrollTo(0, 0); }
  else if (HASH[k]) { setCat(HASH[k]); $('listing').scrollIntoView(); }
  else if (LIVE.some(l => l.id.toLowerCase() === k)) { setCat(catOf(LIVE.find(l => l.id.toLowerCase() === k))); detail(k); }
}
paint(); setCat(cat); route(); addEventListener('hashchange', route);
(async () => {
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : null;
  const em = await use('embed'); em?.emit?.({ type: 'listings', listings: LIVE.map(({ photos, ...x }) => ({ ...x, photos: photos?.length || 0 })) });
  if (em?.input?.()?.admin) { // opened inside Abang Syamirul HQ, which also chooses the screen language
    window.HQLANG = em.input().lang; window.HQEMBED = em; if (location.hash !== '#admin') history.replaceState(null, '', '#admin');
    em.onInput?.(x => { if (x?.answer) window.HQANSWER?.(x.answer); if (x?.lang === window.HQLANG) return; window.HQLANG = x?.lang; window.HQPAGE?.(); window.HQBM?.set(x?.lang === 'bm', [$('admin'), document.getElementById('adg')].filter(Boolean)); });
  }
  const u = await use('user'); boss = !!(await u?.canEdit?.()); if (boss) { $('adl').hidden = false; try { if (sessionStorage.getItem('adm')) { sessionStorage.removeItem('adm'); if (location.hash !== '#admin') { location.hash = 'admin'; return; } } } catch {} route(); }
})();
}
