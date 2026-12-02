// Service Worker exclusivo para /admin (AlquimiaTex Admin PWA)
// NO cachea peticiones a Supabase, Server Actions ni APIs para garantizar datos reales en vivo.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Nunca interceptar ni cachear Supabase, APIs internas ni Server Actions
  if (
    url.hostname.includes("supabase.co") ||
    url.pathname.startsWith("/api/") ||
    req.headers.has("Next-Action")
  ) {
    return;
  }

  // Estrategia network-only segura para evitar servir datos obsoletos del panel administrativo
  event.respondWith(fetch(req));
});
