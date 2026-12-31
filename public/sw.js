/* ==========================================================================
   Offline service worker for the portfolio and the Mars game.
   - Caches both pages, their scripts, styles, fonts, images, the resume and
     the background video on install.
   - Answers byte-range requests for the video from the cached copy, so the
     video plays offline.
   - Uses the current build's asset list as the cache version. A new
     deployment brings new asset URLs; the worker then builds a fresh cache
     and deletes the old one.
   ========================================================================== */

const CACHE_PREFIX = "event-horizon-";
const META_CACHE = "event-horizon-meta";
const VERSION_KEY = "/__version";
const PAGES = ["/", "/mars"];
const PUBLIC_FILES = [
  "/blackhole.mp4",
  "/blackhole.png",
  "/me-cutout.png",
  "/me-cutout-lifted.png",
  "/me.jpg",
  "/resume.pdf",
  "/icon.svg",
];
const VIDEO_PATH = "/blackhole.mp4";

/* ---------- helpers ------------------------------------------------------ */

function pageUrl(page) {
  return new URL(page, self.location.origin).href;
}

function fetchFresh(url) {
  return fetch(new Request(url, { cache: "reload" }));
}

/** FNV-1a hash of a string, as a short version tag. */
function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

function staticUrlsFromHtml(html) {
  const urls = new Set();
  const re = /\/_next\/static\/[^"'\s\\<>)]+/g;
  let match;
  while ((match = re.exec(html)) !== null) urls.add(match[0]);
  return urls;
}

function assetUrlsFromCss(css, cssUrl) {
  const urls = new Set();
  const re = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  let match;
  while ((match = re.exec(css)) !== null) {
    const ref = match[2];
    if (!ref || ref.startsWith("data:") || ref.startsWith("blob:")) continue;
    try {
      const resolved = new URL(ref, new URL(cssUrl, self.location.origin));
      if (resolved.origin === self.location.origin) urls.add(resolved.pathname + resolved.search);
    } catch {
      /* ignore bad url */
    }
  }
  return urls;
}

/** Fetch both pages and list every asset URL they reference. */
async function fetchPages() {
  const pages = [];
  const assets = new Set();
  for (const page of PAGES) {
    const res = await fetchFresh(pageUrl(page));
    if (!res.ok) throw new Error("Page fetch failed: " + page + " " + res.status);
    const html = await res.clone().text();
    pages.push({ page, res });
    for (const url of staticUrlsFromHtml(html)) assets.add(url);
  }
  return { pages, assets: [...assets].sort() };
}

function versionOf(assets) {
  return hash(assets.join("|"));
}

async function putIfOk(cache, key, response) {
  if (response && response.ok && response.status === 200) {
    await cache.put(key, response);
    return true;
  }
  return false;
}

/* Dynamic chunks (for example the 3D scene on /mars) are named inside other
   script files as "static/chunks/<name>.js", not in the HTML. */
const JS_CHUNK_RE = /["'](?:\.\/)?(static\/chunks\/[^"']+\.js)["']/g;

/** Fill `cache` with the pages, all their static assets, fonts and public files. */
async function fillCache(cache, pages, staticAssets) {
  for (const { page, res } of pages) {
    await putIfOk(cache, page, res);
  }

  const seen = new Set();
  const fetchAndStore = async (url) => {
    if (seen.has(url)) return null;
    seen.add(url);
    try {
      const res = await fetchFresh(url);
      if (!(await putIfOk(cache, url, res.clone()))) return null;
      return res;
    } catch {
      return null;
    }
  };

  const discovered = new Set(staticAssets);

  // Styles that the HTML names, and the fonts and images they point to.
  await Promise.all(
    [...discovered]
      .filter((url) => /\.css$/i.test(url))
      .map(async (url) => {
        const res = await fetchAndStore(url);
        if (!res) return;
        let css = "";
        try {
          css = await res.text();
        } catch {
          return;
        }
        for (const ref of assetUrlsFromCss(css, url)) discovered.add(ref);
      }),
  );

  // Scripts, plus the dynamic chunks they name (scanned until none are new).
  let queue = [...discovered].filter((url) => /\.js$/i.test(url));
  const jsSeen = new Set();
  while (queue.length > 0) {
    const next = [];
    await Promise.all(
      queue.map(async (url) => {
        if (jsSeen.has(url)) return;
        jsSeen.add(url);
        const res = await fetchAndStore(url);
        if (!res) return;
        let text = "";
        try {
          text = await res.text();
        } catch {
          return;
        }
        const re = new RegExp(JS_CHUNK_RE.source, "g");
        let match;
        while ((match = re.exec(text)) !== null) {
          const ref = "/_next/" + match[1];
          if (!discovered.has(ref)) {
            discovered.add(ref);
            next.push(ref);
          }
        }
      }),
    );
    queue = next;
  }

  // Fonts, images and any other static files.
  await Promise.all(
    [...discovered].filter((url) => !/\.(js|css)$/i.test(url)).map((url) => fetchAndStore(url)),
  );

  // Public files: video, images, resume. Fetched in full so range requests
  // can be answered from the cached bytes.
  await Promise.all(PUBLIC_FILES.map((url) => fetchAndStore(url)));
}

async function setActiveVersion(version) {
  const meta = await caches.open(META_CACHE);
  await meta.put(VERSION_KEY, new Response(version, { headers: { "Content-Type": "text/plain" } }));
}

async function getActiveCache() {
  try {
    const meta = await caches.open(META_CACHE);
    const res = await meta.match(VERSION_KEY);
    if (!res) return null;
    const version = (await res.text()).trim();
    if (!version) return null;
    const name = CACHE_PREFIX + version;
    if (!(await caches.has(name))) return null;
    return { name, cache: await caches.open(name) };
  } catch {
    return null;
  }
}

async function deleteOldCaches(keepVersion) {
  const keep = CACHE_PREFIX + keepVersion;
  const keys = await caches.keys();
  await Promise.all(
    keys.map((key) => {
      if (key === META_CACHE || key === keep) return null;
      if (key.startsWith(CACHE_PREFIX)) return caches.delete(key);
      return null;
    }),
  );
}

/** Build the cache for the deployment currently on the network. */
async function buildDeployment() {
  const { pages, assets } = await fetchPages();
  const version = versionOf(assets);
  const active = await getActiveCache();
  if (active && active.name === CACHE_PREFIX + version) return active;

  const name = CACHE_PREFIX + version;
  const cache = await caches.open(name);
  await fillCache(cache, pages, assets);
  await setActiveVersion(version);
  await deleteOldCaches(version);
  return { name, cache };
}

/* ---------- install / activate ------------------------------------------ */

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await buildDeployment();
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const active = await getActiveCache();
      if (active) await deleteOldCaches(active.name.slice(CACHE_PREFIX.length));
      await self.clients.claim();
    })(),
  );
});

/* ---------- byte ranges for the video ------------------------------------ */

async function rangeResponse(cached, rangeHeader) {
  const buffer = await cached.arrayBuffer();
  const size = buffer.byteLength;
  let start = 0;
  let end = size - 1;
  const match = /^bytes=(\d*)-(\d*)$/.exec((rangeHeader || "").trim());
  if (match) {
    if (match[1] === "" && match[2] !== "") {
      const suffix = parseInt(match[2], 10);
      start = Math.max(0, size - suffix);
    } else if (match[1] !== "") {
      start = parseInt(match[1], 10);
      if (match[2] !== "") end = Math.min(parseInt(match[2], 10), size - 1);
    }
  }
  if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start > end || start >= size) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: { "Content-Range": "bytes */" + size, "Accept-Ranges": "bytes" },
    });
  }
  const chunk = buffer.slice(start, end + 1);
  const headers = new Headers();
  headers.set("Content-Type", cached.headers.get("Content-Type") || "video/mp4");
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
  headers.set("Content-Length", String(chunk.byteLength));
  return new Response(chunk, { status: 206, statusText: "Partial Content", headers });
}

function fullResponse(cached) {
  const headers = new Headers(cached.headers);
  headers.set("Accept-Ranges", "bytes");
  return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers });
}

/* ---------- fetch -------------------------------------------------------- */

async function readCachedPage(request, responseIfMissing) {
  const active = await getActiveCache();
  if (active) {
    const path = new URL(request.url).pathname;
    const cached = (await active.cache.match(path)) || (await active.cache.match("/"));
    if (cached) return cached;
  }
  return responseIfMissing;
}

/** After a fresh online page load, store it. If its assets are new, rebuild. */
async function refreshCacheFor(request, response) {
  try {
    const html = await response.text();
    const assets = [...staticUrlsFromHtml(html)].sort();
    const version = versionOf(assets);
    const current = await getActiveCache();
    if (!current || current.name !== CACHE_PREFIX + version) {
      // A new deployment is online: build a fresh cache and drop the old one.
      await buildDeployment();
    } else {
      const path = new URL(request.url).pathname;
      await current.cache.put(path, response);
    }
  } catch {
    /* cache refresh is best effort */
  }
}

function offlinePage() {
  return new Response(
    "<!doctype html><meta charset=\"utf-8\"><title>Offline</title><body style=\"background:#020202;color:#ede6e0;font-family:sans-serif;padding:2rem\"><h1>You are offline</h1><p>Open this page once online to use it offline.</p></body>",
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

function handleNavigation(event) {
  const request = event.request;
  let refresh = null;
  const responsePromise = (async () => {
    try {
      const response = await fetch(request, { cache: "no-store" });
      if (response && response.ok) {
        refresh = refreshCacheFor(request, response.clone());
        return response;
      }
      return readCachedPage(request, response);
    } catch {
      return readCachedPage(request, offlinePage());
    }
  })();
  event.respondWith(responsePromise);
  // Keep the worker alive while the cache refresh runs.
  event.waitUntil(responsePromise.then(() => refresh).catch(() => {}));
}

async function handleAsset(event) {
  const request = event.request;
  const url = new URL(request.url);
  const key = url.pathname + url.search;
  const active = await getActiveCache();

  // Video: answer byte-range requests from the cached full file.
  if (url.pathname === VIDEO_PATH) {
    const cached = active ? await active.cache.match(VIDEO_PATH) : null;
    if (cached) {
      const range = request.headers.get("range");
      if (range) return rangeResponse(cached, range);
      return fullResponse(cached);
    }
    return fetch(request);
  }

  // Everything else: cached copy first, then the network. A versioned query
  // (for example /icon.svg?icon.xxxx.svg) falls back to the plain path.
  if (active) {
    const cached = (await active.cache.match(key)) || (await active.cache.match(url.pathname));
    if (cached) return cached;
  }

  try {
    const response = await fetch(request);
    if (response && response.ok && response.status === 200 && response.type === "basic") {
      if (active) {
        await active.cache.put(key, response.clone());
      }
    }
    return response;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Next.js client-side page data (flight) requests: let the network handle
  // them. Offline, the router falls back to a normal page load, which the
  // cached HTML answers.
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    handleNavigation(event);
    return;
  }
  event.respondWith(handleAsset(event));
});
