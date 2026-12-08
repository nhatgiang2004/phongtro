/* Service worker tối giản: cho phép “Cài đặt ứng dụng” và mở được màn hình chờ khi mất mạng.
   Luôn lấy bản mới từ mạng trước (network-first) nên mỗi lần đẩy code lên GitHub là trang cập nhật ngay. */
const CACHE = "phongtro-v1";
const SHELL = ["./", "./index.html", "./manifest-phongtro.json", "./icon/phongtro-180.png", "./icon/phongtro-192.png", "./icon/phongtro-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return; // không chạm vào Google Apps Script
  if (/gas-bundle\.json|\/demo\//.test(u.pathname)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("./index.html")))
  );
});
