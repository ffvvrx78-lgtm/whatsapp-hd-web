/**
 * Service Worker：提供 100% 離線快取與 Android 系統分享選單（Web Share Target）接收功能。
 */

const CACHE_NAME = "wa-hd-clip-v2";
const SHARE_CACHE = "wa-hd-shared-image-v1";
const SHARE_KEY = "./__shared_image__";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./enhancer.js",
  "./app.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== SHARE_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // 接收 Android 系統分享過來的圖片（安裝 PWA 後可直接從系統分享選單點選本工具）
  if (event.request.method === "POST" && url.pathname.endsWith("/share-target")) {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          const file = formData.get("image");
          if (file && typeof file.arrayBuffer === "function") {
            const cache = await caches.open(SHARE_CACHE);
            const resp = new Response(file, {
              headers: {
                "Content-Type": file.type || "image/png",
                "X-Filename": encodeURIComponent(file.name || "shared.png"),
              },
            });
            await cache.put(SHARE_KEY, resp);
          }
        } catch (_err) {
          // 忽略異常並正常導回首頁
        }
        return Response.redirect("./index.html?shared=1", 303);
      })()
    );
    return;
  }

  // 僅快取同源 GET 靜態資源（Cache-First + 背景更新）
  if (event.request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((networkResp) => {
          if (networkResp && networkResp.status === 200 && networkResp.type === "basic") {
            const copy = networkResp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResp;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
