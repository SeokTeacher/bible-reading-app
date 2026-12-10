/*
 * 오프라인 읽기(아이폰·아이패드 웹). 처음 열 때 화면과 본문 66권을 모두 받아 둔다.
 * 파일 목록과 지문은 빌드할 때 채워진다(vite.config.ts).
 * 본문은 따로 담아, 앱이 바뀌어도 본문을 다시 받지 않는다.
 */
const LIST = {"shell":["503797fe15",["./","assets/index-CYUxG9CK.css","assets/index-DXmtlbrz.js","fonts/MaruBuri.woff2","fonts/Pretendard-Regular.woff2","fonts/Pretendard-SemiBold.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","index.html","manifest.webmanifest"]],"text":["855e4047fa",["text/krv/01.json","text/krv/02.json","text/krv/03.json","text/krv/04.json","text/krv/05.json","text/krv/06.json","text/krv/07.json","text/krv/08.json","text/krv/09.json","text/krv/10.json","text/krv/11.json","text/krv/12.json","text/krv/13.json","text/krv/14.json","text/krv/15.json","text/krv/16.json","text/krv/17.json","text/krv/18.json","text/krv/19.json","text/krv/20.json","text/krv/21.json","text/krv/22.json","text/krv/23.json","text/krv/24.json","text/krv/25.json","text/krv/26.json","text/krv/27.json","text/krv/28.json","text/krv/29.json","text/krv/30.json","text/krv/31.json","text/krv/32.json","text/krv/33.json","text/krv/34.json","text/krv/35.json","text/krv/36.json","text/krv/37.json","text/krv/38.json","text/krv/39.json","text/krv/40.json","text/krv/41.json","text/krv/42.json","text/krv/43.json","text/krv/44.json","text/krv/45.json","text/krv/46.json","text/krv/47.json","text/krv/48.json","text/krv/49.json","text/krv/50.json","text/krv/51.json","text/krv/52.json","text/krv/53.json","text/krv/54.json","text/krv/55.json","text/krv/56.json","text/krv/57.json","text/krv/58.json","text/krv/59.json","text/krv/60.json","text/krv/61.json","text/krv/62.json","text/krv/63.json","text/krv/64.json","text/krv/65.json","text/krv/66.json"]]};
const NAMES = Object.entries(LIST).map(([kind, [mark]]) => `${kind}-${mark}`);

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      for (const [kind, [mark, files]] of Object.entries(LIST)) {
        const cache = await caches.open(`${kind}-${mark}`);
        const have = new Set((await cache.keys()).map((r) => r.url));
        const need = files.filter((f) => !have.has(new URL(f, self.registration.scope).href));
        await cache.addAll(need.map((f) => new Request(f, { cache: "reload" })));
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (!NAMES.includes(name)) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const wanted = request.mode === "navigate" ? self.registration.scope : request;
  e.respondWith(caches.match(wanted, { ignoreSearch: true }).then((hit) => hit ?? fetch(request)));
});
