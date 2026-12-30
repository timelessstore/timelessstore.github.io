// The address that never changes. It sends people to the store on Netlify. Only if that does not answer, it tries the
// laptop, whose current address START-ONLINE.bat writes to link.json.
// The visitor key travels after the #, so it is never sent to GitHub and is not in this public project.
const repo = 'timelessstore/timelessstore.github.io';
const home = 'https://timeless-watch-store.netlify.app';
const say = (text) => { document.getElementById('say').textContent = text; };
const saved = { get() { try { return localStorage.getItem('key') || ''; } catch { return ''; } }, set(v) { try { localStorage.setItem('key', v); } catch { /* storage is off */ } } };
// #key opens the store, #key/admin/secret the admin sign-in, #key/join/code a manager's invite. Only the first is remembered.
const [, given, place, code] = location.hash.match(/^#([\w-]{8,40})(?:\/(admin|join)\/([\w-]{32}))?$/) || [];
const key = given || saved.get();
const path = place === 'join' ? `/admin/join?code=${code}&key=${key}` : place === 'admin' ? `/admin/enter?door=${code}&key=${key}` : `/?key=${key}`;
const get = (url, headers, wait = 9000) => fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(wait) }).then((r) => (r.ok ? r : Promise.reject(new Error(r.status))));
const current = () => get(`https://api.github.com/repos/${repo}/contents/link.json`, { accept: 'application/vnd.github.raw+json' }).catch(() => get('/link.json')).then((r) => r.json());
const pause = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
let url = '', asked = 0;
async function open() {
  for (;;) {
    const slow = setTimeout(() => say('Still opening. Some internet connections need up to a minute. Please keep this page open.'), 6000);
    try {
      if (await get(`${home}/healthz`, undefined, 25e3).then(() => true, () => false)) { clearTimeout(slow); location.replace(home + path); return; }
      if (Date.now() - asked > 70e3) { asked = Date.now(); ({ url } = await current()); } // GitHub allows 60 questions an hour
      if (!/^https:\/\/([a-z0-9-]+\.){1,3}trycloudflare\.com$/.test(url)) throw new Error('no address');
      // Cloudflare has two addresses and some providers reach only one. The browser needs about 20 seconds to try the second.
      await get(`${url}/healthz`, undefined, 50e3);
      clearTimeout(slow);
      location.replace(url + path);
      return;
    } catch {
      clearTimeout(slow);
      say('The store is closed right now. This page opens it by itself as soon as it is back.');
      await pause(10e3);
    }
  }
}
if (key) { saved.set(key); open(); } else say('This is a private demo. Ask the owner for the full link or the QR code.');
