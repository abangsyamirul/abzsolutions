// Weekly safety check of the live website. Reads only; changes nothing. Usage: node tools/check.mjs
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HOST = 'abangsyamirul.github.io/abzsolutions/', U = 'https://' + HOST;
const run = (cmd, a) => execFileSync(cmd, a, { cwd: ROOT, maxBuffer: 1 << 26 });
const get = u => run('curl', ['-sS', '--max-time', '30', '--fail', u]);
let bad = 0; const ok = (pass, what) => { console.log(`${pass ? 'OK  ' : 'FAIL'} ${what}`); if (!pass) bad++; };
// 1. What visitors get is exactly what is in the repository
for (const f of ['index.html', 'site.js', 'site.css', 'sitemap.xml']) { let same = false; try { same = get(`${U}${f}?c=${Date.now()}`).equals(fs.readFileSync(path.join(ROOT, f))); } catch {} ok(same, `live ${f} matches the repository`); }
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// 2. The protections are still in place
ok(/http-equiv="Content-Security-Policy"[^>]*script-src 'self';/.test(page), 'security policy present, only the site’s own script allowed');
ok(fs.readFileSync(path.join(ROOT, 'site.js'), 'utf8').startsWith('if (window.top !== window.self)'), 'frame guard present');
const scripts = [...page.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]).filter(a => !/type="application\/(ld\+)?json"/.test(a));
ok(scripts.length === 1 && /^ src="site\.js\?v=[0-9a-f]+"$/.test(scripts[0]), 'one script only, the site’s own');
ok(!/<(iframe|object|embed)\b|\son[a-z]+="|javascript:/i.test(page), 'no frames, plug-ins or inline event code');
// 3. No link or file from an address that is not expected
const known = ['abangsyamirul.github.io', 'fonts.googleapis.com', 'fonts.gstatic.com', 'www.facebook.com', 'www.threads.com', 'www.maxxan.com.my'];
const hosts = [...page.matchAll(/(?:href|src|action)="(?:https?:)?\/\/([^/"?#]+)/g)].map(m => m[1].toLowerCase());
const odd = [...new Set(hosts.filter(h => !known.includes(h)))]; ok(!odd.length, `no unexpected outside addresses${odd.length ? ': ' + odd.join(', ') : ''}`);
ok(!/408[ -]?3961|174083961/.test(page), 'phone number is not readable in the page');
// 4. Plain http is sent to https
let to = ''; try { to = run('curl', ['-sS', '--max-time', '30', '-o', '/dev/null', '-w', '%{http_code} %{redirect_url}', 'http://' + HOST]).toString(); } catch {} ok(/^30\d https:/.test(to), 'http is redirected to https');
// 5. Changes made in the last 8 days by anyone other than Claude, for the owner to recognise
const others = run('git', ['log', '--since=8 days ago', '--format=%ae|%ad|%s', '--date=short']).toString().split('\n').filter(l => l && !l.startsWith('noreply@anthropic.com|')).map(l => l.split('|').slice(1).join(' '));
console.log(others.length ? `NOTE changes not made by Claude:\n  ${others.join('\n  ')}` : 'OK   no changes by anyone else in the last 8 days');
console.log(bad ? `${bad} check(s) failed` : 'All checks passed'); process.exitCode = bad ? 1 : 0;
