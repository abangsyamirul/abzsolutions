// Abang Syamirul HQ, phone app: reads the encrypted copy of HQ, to view, copy and share. It changes nothing in HQ.
(() => {
const $ = i => document.getElementById(i), app = $('app'), nav = $('nav');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('ashq-' + k)); localStorage.setItem('ashq-' + k, JSON.stringify(v)); } catch { return null; } };
const SITE = new URL('../', location.href).href;
let D = null, at = '', tab = 'home', filter = 'All', group = 'All', open = null, done = store('done') || {};
const today = () => new Date().toLocaleDateString('sv-SE'), nice = w => w ? new Date(w.length > 10 ? w : w + 'T00:00').toLocaleString('en-MY', { weekday: 'short', day: 'numeric', month: 'short', ...(w.length > 10 && { hour: 'numeric', minute: '2-digit' }) }) : '';
const rm = (l) => l.price ? (l.starting ? 'Starting from ' : '') + 'RM ' + Number(l.price).toLocaleString('en-MY') : '';
const parts = b => String(b || '').split(/\s*--- Balasan \d+ ---\s*/);
let tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 3000); };
async function copy(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast('Copied. Paste it in your app.'); }
// ---------- unlock ----------
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function unlock(key, file) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
  const aes = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(file.salt), iterations: 310000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(file.iv) }, aes, bytes(file.ct))));
}
function lockScreen(msg = '') {
  nav.hidden = true;
  app.innerHTML = `<header><h1>Abang Syamirul HQ<small>ABZ Solutions · Maxxan Realty</small></h1></header><h2>Enter your passcode</h2><p class="mut">You only need to do this once on this phone.</p><input id="key" type="password" autocomplete="current-password" autocapitalize="characters" aria-label="Passcode"><button class="pri" data-a="unlock" style="width:100%">Open my dashboard</button><p class="late" role="alert">${h(msg)}</p>`;
}
async function load(key, quiet) {
  let file; try { file = await (await fetch('data.enc', { cache: 'no-store' })).json(); } catch { if (!quiet) lockScreen('No connection. Try again when you are online.'); return false; }
  try { D = await unlock(key.trim().toUpperCase(), file); } catch { store('key', ''); lockScreen('That passcode is not right. Check it and try again.'); return false; }
  at = file.at; store('key', key.trim().toUpperCase()); draw(); return true;
}
// ---------- screens ----------
const due = () => D.items.filter(x => x.status === 'Approved' && !done[x.id] && !/brief|script/.test(x.platform) && x.when.slice(0, 10) <= today());
const row = x => `<button class="card" data-a="post" data-id="${h(x.id)}"><span class="pill">${h(x.platform)}</span>${x.status !== 'Approved' ? '<span class="pill w">Approve in HQ</span>' : ''}${done[x.id] ? '<span class="pill">Posted</span>' : ''}<b>${h(x.title)}</b><span class="${x.status === 'Approved' && !done[x.id] && x.when.slice(0, 10) < today() ? 'late' : 'mut'}">${h(nice(x.when))}${x.listing ? ' · ' + h(x.listing) : ''}</span></button>`;
const head = (title) => `<header><h1>${h(title)}<small>Updated from HQ: ${h(nice(at.replace(' ', 'T')))}</small></h1><button data-a="refresh">Refresh</button></header>`;
const listOr = (a, none) => a.length ? a.join('') : `<p class="mut">${none}</p>`;
const V = {
  home() {
    const d = due(), now = d.filter(x => x.when.slice(0, 10) === today()), wait = D.items.filter(x => x.status !== 'Approved'), hr = new Date().getHours();
    const next = D.items.filter(x => x.status === 'Approved' && !done[x.id] && !/brief|script/.test(x.platform) && x.when.slice(0, 10) > today()).slice(0, 6);
    return `${head(hr < 12 ? 'Good morning' : hr < 19 ? 'Good afternoon' : 'Good evening')}<div class="tiles"><button class="card" data-a="tab" data-v="home"><b>${now.length}</b><span>to post today</span></button><button class="card" data-a="tab" data-v="posts"><b>${d.length - now.length}</b><span>late posts</span></button><button class="card" data-a="tab" data-v="listings"><b>${D.listings.length}</b><span>live listings</span></button><button class="card" data-a="wait"><b>${wait.length}</b><span>to approve in HQ</span></button></div>
    <h2>Post now</h2>${listOr(d.slice(-12).reverse().map(row), 'Nothing is due. Well done.')}<h2>Coming next</h2>${listOr(next.map(row), 'No approved posts ahead.')}`;
  },
  posts() {
    const P = ['All', ...new Set(D.items.map(x => x.platform))], L = D.items.filter(x => filter === 'All' || filter === 'To approve' ? true : x.platform === filter).filter(x => filter !== 'To approve' || x.status !== 'Approved');
    return `${head('Posts')}<div class="chips">${[...P, 'To approve'].map(p => `<button data-a="filter" data-v="${h(p)}" aria-pressed="${p === filter}">${h(p)}</button>`).join('')}</div><h2>${L.length} posts</h2>${listOr(L.slice(0, 200).map(row), 'Nothing here.')}`;
  },
  listings() {
    const G = ['All', 'New projects', 'Subsales', 'Land'], L = D.listings.filter(l => group === 'All' || l.group === group);
    return `${head('Listings')}<div class="chips">${G.map(g => `<button data-a="group" data-v="${g}" aria-pressed="${g === group}">${g} ${D.listings.filter(l => g === 'All' || l.group === g).length}</button>`).join('')}</div><h2></h2>${L.map(l => `<button class="card" data-a="listing" data-id="${h(l.id)}"><span class="lc">${l.photos[0] ? `<img src="${h(SITE + l.photos[0])}" alt="" loading="lazy">` : '<span class="no"></span>'}<span><b>${h(rm(l))}</b>${h(l.title)}<br><span class="mut">${h([l.id, l.status].join(' · '))}</span></span></span></button>`).join('')}`;
  },
  more: () => `${head('More')}<h2>Change listings or approve posts</h2><p class="mut">Your records are kept in HQ. Open it, make the change, and this app follows at its next update.</p><div class="acts"><a class="btn dk full" href="https://claude.ai/artifact/LGhN1imp4U7MDcK4x2da5C" target="_blank" rel="noopener">Open HQ to edit and approve</a><a class="btn full" href="${h(SITE)}" target="_blank" rel="noopener">View my website</a></div>
    <h2>Add to your home screen</h2><div class="card"><p><b>iPhone or iPad:</b> in Safari tap Share, then Add to Home Screen.</p><p style="margin-top:8px"><b>Android:</b> in Chrome tap ⋮, then Add to Home screen or Install app.</p></div>
    <h2>This phone</h2><p class="mut">"Posted" marks are kept on this phone only. Also tap "I have posted it" in HQ to keep your records right.</p><div class="acts"><button class="full" data-a="lock">Lock and forget passcode</button></div>`
};
const photos = (l) => l?.photos.length ? `<h2>Photos</h2><p class="mut">Share sends them to another app. Or press and hold a photo to save it.</p><div class="ph">${l.photos.map(p => `<img src="${h(SITE + p)}" alt="" loading="lazy">`).join('')}</div><div class="acts"><button class="full dk" data-a="share" data-id="${h(l.id)}">Share photos</button></div>` : '';
const APPS = { Threads: ['Open Threads', t => 'https://www.threads.net/intent/post?text=' + encodeURIComponent(t)], 'WhatsApp Status': ['Open WhatsApp', t => 'https://wa.me/?text=' + encodeURIComponent(t)], 'Facebook post': ['Open Facebook', () => 'https://www.facebook.com/'], 'Facebook Group': ['Open Facebook groups', () => 'https://www.facebook.com/groups/feed/'], Marketplace: ['Open Marketplace', () => 'https://www.facebook.com/marketplace/create/item'], TikTok: ['Open TikTok', () => 'https://www.tiktok.com/upload'] };
function postScreen(x) {
  const l = D.listings.find(l => l.id === x.listing), P = parts(x.body), go = APPS[x.platform];
  return `<header><button data-a="back">‹ Back</button><h1>${h(x.platform)}<small>${h(nice(x.when))}</small></h1></header><h2>${h(x.title)}</h2>${x.status !== 'Approved' ? '<p class="late">Not approved yet. Approve it in HQ before posting.</p>' : ''}
  ${P.map((p, i) => `<div class="card">${P.length > 1 ? `<p class="mut">${i ? 'Reply ' + i : 'Main post'}</p>` : ''}<pre>${h(p)}</pre><div class="acts"><button class="pri ${!i && go ? '' : 'full'}" data-a="copy" data-i="${i}">Copy${P.length > 1 ? (i ? ' reply ' + i : ' post') : ' text'}</button>${!i && go ? `<a class="btn dk" href="${h(go[1](p))}" target="_blank" rel="noopener" data-a="open" data-i="0">${go[0]}</a>` : ''}</div></div>`).join('')}
  ${photos(l)}<div class="acts" style="margin-top:18px"><button class="full" data-a="done" data-id="${h(x.id)}">${done[x.id] ? 'Mark as not posted' : 'I have posted it'}</button></div>`;
}
function listingScreen(l) {
  const link = SITE + '#' + l.id.toLowerCase(), posts = D.items.filter(x => x.listing === l.id);
  return `<header><button data-a="back">‹ Back</button><h1>${h(l.id)}<small>${h(l.location)}</small></h1></header><h2>${h(l.title)}</h2><p><b>${h(rm(l))}</b> <span class="mut">${h([l.tenure, l.status].filter(Boolean).join(' · '))}</span></p>
  <div class="acts"><button data-a="copyt" data-t="link">Copy website link</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(l.title + '\n' + rm(l) + '\n' + link)}" target="_blank" rel="noopener">Send on WhatsApp</a></div>
  ${l.copy ? `<h2>Copywriting</h2><div class="card"><pre>${h(l.copy)}</pre><div class="acts"><button class="pri full" data-a="copyt" data-t="copy">Copy text</button></div></div>` : ''}${photos(l)}<h2>Posts for this listing</h2>${listOr(posts.map(row), 'No posts waiting for this listing.')}`;
}
function draw(keep) {
  if (!D) return; const y = scrollY;
  const x = open?.post && D.items.find(i => i.id === open.post), l = open?.listing && D.listings.find(i => i.id === open.listing);
  app.innerHTML = x ? postScreen(x) : l ? listingScreen(l) : V[tab]();
  nav.hidden = false; nav.innerHTML = [['home', 'Home'], ['posts', 'Posts'], ['listings', 'Listings'], ['more', 'More']].map(([k, t]) => `<button data-a="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  scrollTo(0, keep ? y : 0);
}
// Photos are fetched as soon as a screen with them opens, so sharing can start at the tap
let ready = { id: '', files: [] };
async function prepare(id) { const l = D.listings.find(i => i.id === id); if (!l || ready.id === id) return; ready = { id, files: [] }; const files = await Promise.all(l.photos.map(async (p, i) => { try { const b = await (await fetch(SITE + p)).blob(); return new File([b], `${id}-${i + 1}.jpg`, { type: 'image/jpeg' }); } catch { return null; } })); if (ready.id === id) ready.files = files.filter(Boolean); }
const current = () => open?.post ? D.items.find(i => i.id === open.post) : D.listings.find(i => i.id === open?.listing);
const go = o => { open = o; history.pushState({ o, tab }, ''); draw(); const l = o?.listing || D.items.find(i => i.id === o?.post)?.listing; if (l) prepare(l); };
const A = {
  unlock: () => load($('key').value), refresh: async () => { if (await load(store('key') || '', true)) toast('Up to date.'); else toast('No connection.'); },
  lock: () => { store('key', ''); D = null; lockScreen(); }, tab: d => { tab = d.v; open = null; draw(); }, filter: d => { filter = d.v; draw(true); }, group: d => { group = d.v; draw(true); }, wait: () => { tab = 'posts'; filter = 'To approve'; open = null; draw(); },
  post: d => go({ post: d.id }), listing: d => go({ listing: d.id }), back: () => history.back(),
  copy: d => copy(parts(current().body)[+d.i]), copyt: d => copy(d.t === 'link' ? SITE + '#' + current().id.toLowerCase() : current().copy),
  done: d => { if (done[d.id]) delete done[d.id]; else done[d.id] = today(); store('done', done); draw(true); toast(done[d.id] ? 'Marked as posted.' : 'Back on your list.'); },
  share: async d => { if (ready.id !== d.id || !ready.files.length) { prepare(d.id); toast('Getting the photos. Tap Share again in a moment.'); return; } const files = ready.files.slice(0, 10); if (!navigator.canShare?.({ files })) { toast('Sharing is not available here. Press and hold a photo to save it.'); return; } try { await navigator.share({ files }); } catch (e) { if (e.name !== 'AbortError') toast('Could not share. Press and hold a photo to save it.'); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.tagName === 'A') { if (b.dataset.a === 'open') copy(parts(current().body)[0]); return; } A[b.dataset.a]?.(b.dataset); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'key') A.unlock(); });
addEventListener('popstate', e => { open = e.state?.o || null; if (e.state?.tab) tab = e.state.tab; draw(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && D) load(store('key') || '', true); });
navigator.serviceWorker?.register('sw.js').catch(() => {});
const k = store('key'); if (k) load(k); else lockScreen();
})();
