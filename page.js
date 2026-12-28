// The address that never changes. START-ONLINE.bat writes the store's current address to link.json; this page sends people there.
// The visitor key travels after the #, so it is never sent to GitHub and is not in this public project.
const repo = 'timelessstore/timelessstore.github.io';
const say = (text) => { document.getElementById('say').textContent = text; };
const saved = { get() { try { return localStorage.getItem('key') || ''; } catch { return ''; } }, set(v) { try { localStorage.setItem('key', v); } catch { /* storage is off */ } } };
// #key opens the store, #key/admin the admin sign-in, #key/join/code a manager's invite. /admin does the same with the key this browser remembers.
const [, given, place, invite] = location.hash.match(/^#([\w-]{8,40})(?:\/(admin|join\/([\w-]{32})))?$/) || [];
const key = given || saved.get();
const path = invite ? `/admin/join?code=${invite}&key=${key}` : place || location.pathname.startsWith('/admin') ? `/admin/enter?key=${key}` : `/?key=${key}`;
const get = (url, headers) => fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(9000) }).then((r) => (r.ok ? r : Promise.reject(new Error(r.status))));
const current = () => get(`https://api.github.com/repos/${repo}/contents/link.json`, { accept: 'application/vnd.github.raw+json' }).catch(() => get('/link.json')).then((r) => r.json());
async function open() {
  try {
    const { url } = await current();
    if (!/^https:\/\/([a-z0-9-]+\.){1,3}trycloudflare\.com$/.test(url)) throw new Error('no address');
    await get(`${url}/healthz`);
    location.replace(url + path);
  } catch {
    say('The store is closed right now. This page opens it by itself as soon as it is back.');
    setTimeout(open, 70e3); // GitHub allows 60 questions an hour
  }
}
if (key) { saved.set(key); open(); } else say('This is a private demo. Ask the owner for the full link or the QR code.');
