// The address that never changes. START-ONLINE.bat writes the store's current address to link.json; this page sends people there.
// The visitor key travels after the #, so it is never sent to GitHub and is not in this public project.
const repo = 'timelessstore/timelessstore.github.io';
const say = (text) => { document.getElementById('say').textContent = text; };
const saved = { get() { try { return localStorage.getItem('key') || ''; } catch { return ''; } }, set(v) { try { localStorage.setItem('key', v); } catch { /* storage is off */ } } };
const key = /^#[\w-]{8,40}$/.test(location.hash) ? location.hash.slice(1) : saved.get();
const get = (url, headers) => fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(9000) }).then((r) => (r.ok ? r : Promise.reject(new Error(r.status))));
const current = () => get(`https://api.github.com/repos/${repo}/contents/link.json`, { accept: 'application/vnd.github.raw+json' }).catch(() => get('link.json')).then((r) => r.json());
async function open() {
  try {
    const { url } = await current();
    if (!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url)) throw new Error('no address');
    await get(`${url}/healthz`);
    location.replace(`${url}/?key=${key}`);
  } catch {
    say('The store is closed right now. This page opens it by itself as soon as it is back.');
    setTimeout(open, 70e3); // GitHub allows 60 questions an hour
  }
}
if (key) { saved.set(key); open(); } else say('This is a private demo. Ask the owner for the full link or the QR code.');
