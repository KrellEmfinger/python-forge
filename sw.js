/* Offline support for Python Forge.
 * - App files load fresh from the network when online (so updates show up at once) and from cache offline.
 * - curriculum.json is fetched fresh when online (new challenges appear) and served from cache offline.
 * - The Python engine (vendor/pyodide, ~10 MB) is cached once and reused.
 * Bump VERSION when the list of app files changes. */
const VERSION = "v6";
const CACHE = "forge-" + VERSION;
const ENGINE = "forge-engine-314.0.8";
const APP_FILES = ["./", "index.html", "app.css", "app.js", "worker.js", "manifest.webmanifest", "curriculum.json",
  "py/harness.py", "py/review.py", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png", "icons/favicon-64.png"];
const ENGINE_FILES = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"].map((f) => "vendor/pyodide/" + f);

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    await (await caches.open(CACHE)).addAll(APP_FILES);
    const engine = await caches.open(ENGINE);
    await Promise.all(ENGINE_FILES.map((f) => engine.add(f).catch(() => {}))); // absent in local dev: CDN fallback
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("forge-") && k !== CACHE && k !== ENGINE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req, { cache: "no-cache" });
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (e) {
    return (await cache.match(req, { ignoreSearch: true })) || (req.mode === "navigate" ? (await cache.match("index.html")) || Response.error() : Response.error());
  }
}
async function cacheFirst(req) {
  const cache = await caches.open(ENGINE);
  const hit = await cache.match(req);
  if (hit) return hit;
  try { const res = await fetch(req); if (res.ok) cache.put(req, res.clone()); return res; }
  catch (e) { return Response.error(); }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "cdn.jsdelivr.net" && url.pathname.includes("/pyodide")) { e.respondWith(cacheFirst(req)); return; }
  if (url.origin !== location.origin) return;               // local model servers etc. go straight to the network
  if (url.pathname.includes("/vendor/pyodide/")) { e.respondWith(cacheFirst(req)); return; }
  if (url.pathname.endsWith("/curriculum.json")) { e.respondWith(networkFirst(req)); return; }
  e.respondWith(networkFirst(req));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => "focus" in c);
    return open ? open.focus() : self.clients.openWindow("./#today");
  }));
});

/* Android background check-ins (Periodic Background Sync, installed app in Chrome).
 * The page keeps a small state file in the "pf-state" cache; this decides whether to nudge. */
self.addEventListener("periodicsync", (e) => {
  if (e.tag === "forge-daily") e.waitUntil(backgroundReminder());
});
async function backgroundReminder() {
  const cache = await caches.open("pf-state");
  const res = await cache.match("state.json");
  if (!res) return;
  const st = await res.json();
  if (!st.on) return;
  const now = new Date(), pad = (n) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (st.lastDone === today || st.notified === today) return;
  const [h, m] = String(st.time || "19:00").split(":").map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  await self.registration.showNotification("Python Forge", {
    body: st.title ? `Today's challenge: ${st.title}` : "Time for today's challenge.",
    icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "forge-daily",
  });
  st.notified = today;
  await cache.put("state.json", new Response(JSON.stringify(st), { headers: { "Content-Type": "application/json" } }));
}
