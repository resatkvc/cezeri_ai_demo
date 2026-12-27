// Service worker of the web demo; tools/web.mjs fills in the names. The free hosting answers "429, too many requests"
// when many visitors arrive in the same second. So the small files of the first screens come in one pack, every file is
// asked for once per device, and a refused request waits and tries again instead of failing.
const PACK = '__PACK__';
const FILES = new Set(__FILES__);
const CACHE = 'cezeri-__BUILD__';
const SHELL = '/__shell';
const DONE = '/__unpacked';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(req, tries = 9) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(req);
      if ((r.status !== 429 && r.status !== 503) || i >= tries) return r;
    } catch (e) {
      if (i >= 3) throw e;
    }
    // Spread out, so that the visitors of one moment do not come back together.
    await pause(Math.min(6000, 500 * 1.6 ** i) * (0.5 + Math.random()));
  }
}
const keep = async (path, res) => {
  try {
    await (await caches.open(CACHE)).put(path, res);
  } catch {
    // no room on the device: the file is simply asked for again next time
  }
};

/** Files become available one by one while the pack is still arriving. */
let pack = null;
function unpack() {
  const wait = {};
  for (const f of FILES) wait[f] = Promise.withResolvers ? Promise.withResolvers() : (() => { const d = {}; d.promise = new Promise((a, b) => { d.resolve = a; d.reject = b; }); return d; })();
  for (const f of FILES) wait[f].promise.catch(() => undefined);
  const done = (async () => {
    const res = await get(PACK);
    if (!res.ok) throw new Error('pack ' + res.status);
    const reader = res.body.getReader();
    let parts = [];
    let have = 0;
    const take = async (n) => {
      while (have < n) {
        const { value, done: end } = await reader.read();
        if (end) throw new Error('pack is cut off');
        parts.push(value);
        have += value.length;
      }
      const all = new Uint8Array(have);
      let at = 0;
      for (const p of parts) { all.set(p, at); at += p.length; }
      parts = [all.subarray(n)];
      have -= n;
      return all.slice(0, n);
    };
    const text = new TextDecoder();
    const head = JSON.parse(text.decode(await take(Number(text.decode(await take(8))))));
    for (const [path, type, size] of head) {
      const body = await take(size);
      const make = () => new Response(body, { headers: { 'Content-Type': type } });
      await keep(path, make());
      wait[path]?.resolve(make);
    }
    await keep(DONE, new Response('1'));
  })();
  done.catch((e) => { for (const f of FILES) wait[f].reject(e); });
  return { wait, done };
}

async function asset(event, path) {
  const hit = await caches.match(path).catch(() => undefined);
  if (hit) return hit;
  if (FILES.has(path) && !(await caches.match(DONE, { cacheName: CACHE }).catch(() => undefined))) {
    try {
      if (!pack) {
        pack = unpack();
        event.waitUntil(pack.done.catch(() => undefined));
      }
      return (await pack.wait[path].promise)();
    } catch {
      // the pack did not arrive: ask for the file on its own
    }
  }
  const res = await get(event.request);
  // An unknown address is answered with the page itself; that must not be kept under the name of a file.
  if (res.status === 200 && !(res.headers.get('content-type') ?? '').includes('text/html')) event.waitUntil(keep(path, res.clone()));
  return res;
}

/** The page always comes from the network, so a closed demo is closed; the kept copy helps only when there is no answer. */
async function page(event) {
  const old = await caches.match(SHELL).catch(() => undefined);
  try {
    const res = await get(new Request(event.request.url, { cache: 'no-store' }), old ? 2 : 9);
    if (res.ok) event.waitUntil(keep(SHELL, res.clone()));
    return old && (res.status === 429 || res.status === 503) ? old : res;
  } catch (e) {
    if (old) return old;
    throw e;
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  // The version before this one stays for pages that are still open.
  const names = (await caches.keys()).filter((n) => n.startsWith('cezeri-')).sort();
  await Promise.all(names.filter((n) => n < CACHE).slice(0, -1).map((n) => caches.delete(n)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range') || /\.(mp4|m4a)$/.test(url.pathname)) return;
  if (request.mode === 'navigate') event.respondWith(page(event));
  else if (/^\/(_expo|assets)\/|\.(png|ico|json)$/.test(url.pathname)) event.respondWith(asset(event, decodeURIComponent(url.pathname)));
});
