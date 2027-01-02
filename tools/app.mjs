// Rebuilds the data for the phone app (app/data.enc) from HQ. Usage: node tools/app.mjs <content list file> <listings list file>  with APP_KEY set.
// The repository is public, so everything is encrypted with the owner's passcode. Leads, clients, owners and money are never included.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { webcrypto as crypto } from 'node:crypto';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [contentFile, listingsFile] = process.argv.slice(2), key = (process.env.APP_KEY || '').trim();
if (!contentFile || !listingsFile || key.length < 12) throw new Error('Need the two list files and APP_KEY');
const rows = f => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
const local = p => { const m = /^\/_blob\/([0-9a-f]+)$/.exec(p); const q = m ? `photos/${m[1]}.jpg` : p; return /^photos\/[\w.-]+$/.test(q) && fs.existsSync(path.join(ROOT, q)) ? q : null; };
const all = rows(listingsFile), posts = rows(contentFile);
const listings = all.filter(r => !r.data.sample && ['Available', 'Reserved', 'Booked'].includes(r.data.status)).map(({ id, data: d }) => ({ id, title: d.title, price: d.price, starting: d.category === 'New project', group: d.category === 'New project' ? 'New projects' : d.category === 'Land' || /land/i.test(d.type || '') ? 'Land' : 'Subsales', location: d.location, status: d.status, tenure: d.tenure, copy: d.copy || '', desc: d.desc || '', photos: (d.webPhotos || []).map(local).filter(Boolean), live: d.web === 'Live on website' })).sort((a, b) => a.id < b.id ? 1 : -1);
const items = posts.filter(r => !r.data.sample && ['Approved', 'Awaiting approval', 'Needs review'].includes(r.data.status)).map(({ id, data: d }) => ({ id, platform: d.platform, status: d.status, when: d.when || '', title: d.title || '', body: d.body || '', listing: d.listing || '' })).sort((a, b) => a.when < b.when ? -1 : a.when > b.when ? 1 : 0);
const data = { listings, items, published: posts.filter(r => r.data.status === 'Published').length };
const plain = new TextEncoder().encode(JSON.stringify(data));
// Nothing is rewritten when HQ has not changed, so the repository only moves when there is news
const hash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key + JSON.stringify(data)))).toString('hex').slice(0, 24), out = path.join(ROOT, 'app', 'data.enc');
if (fs.existsSync(out) && JSON.parse(fs.readFileSync(out, 'utf8')).hash === hash) { console.log('unchanged'); process.exit(0); }
const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
const aes = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 310000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, plain), b = x => Buffer.from(x).toString('base64');
const at = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' }).slice(0, 16);
fs.writeFileSync(out, JSON.stringify({ hash, at, salt: b(salt), iv: b(iv), ct: b(ct) }));
console.log(`app data written: ${listings.length} listings, ${items.length} posts`);
